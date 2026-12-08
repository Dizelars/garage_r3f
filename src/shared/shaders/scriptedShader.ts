import {
  createGpuUniformsMap,
  rootPassthrough,
  shaderRendererGPU,
  type GpuShaderDefinition,
  type NodeMetadata,
  type ScriptedInput,
} from "shaders/core";

export type ShaderLayer = {
  id: string;
  definition: GpuShaderDefinition;
  props?: Record<string, unknown>;
  visible?: boolean;
};

export type ScriptedShader = {
  canvas: HTMLCanvasElement;
  input: ScriptedInput;
  start: () => void;
  stop: () => void;
  /** Draws a single frame while the animation loop is stopped. */
  renderOnce: () => Promise<void>;
  destroy: () => void;
};

const rootId = "scripted-shader-root";

function getDefaultProps(definition: GpuShaderDefinition): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(definition.props).map(([name, config]) => [name, config.default]),
  );
}

function registerLayer(
  renderer: ReturnType<typeof shaderRendererGPU>,
  layer: ShaderLayer,
  renderOrder: number,
): void {
  const props = { ...getDefaultProps(layer.definition), ...layer.props };
  const metadata: NodeMetadata = {
    blendMode: "normal",
    opacity: undefined,
    visible: layer.visible,
    id: layer.id,
    renderOrder,
  };
  const uniforms = createGpuUniformsMap(layer.definition, props, layer.id);
  renderer.registerNode(layer.id, layer.definition.fragment, rootId, metadata, uniforms, layer.definition);
}

/**
 * Renders a Shaders composition into a detached canvas whose pointer is driven by code, not
 * by the window mouse — for effects shown as textures inside a WebGL scene.
 * Resolves to null when WebGPU is unavailable.
 */
export async function createScriptedShader({
  width,
  height,
  layers,
}: {
  width: number;
  height: number;
  layers: ShaderLayer[];
}): Promise<ScriptedShader | null> {
  const canvas = document.createElement("canvas");
  // The renderer multiplies the canvas size by devicePixelRatio, so it gets CSS-pixel dimensions.
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(width / pixelRatio));
  canvas.height = Math.max(1, Math.round(height / pixelRatio));

  const renderer = shaderRendererGPU();
  await renderer.initialize({
    canvas,
    colorSpace: "srgb",
    observeElement: false,
    capToViewport: false,
  });

  if (!renderer.isInitialized() || renderer.getFailureReason()) {
    renderer.cleanup();
    return null;
  }

  renderer.registerNode(rootId, rootPassthrough.fragment, null, null, {}, rootPassthrough);
  layers.forEach((layer, index) => {
    registerLayer(renderer, layer, index);
  });

  const input = renderer.beginScriptedInput();

  return {
    canvas,
    input,
    start: renderer.startAnimation,
    stop: renderer.stopAnimation,
    renderOnce: () => renderer.renderAndWait({ waitForGpu: false }),
    destroy: () => {
      input.end();
      renderer.cleanup();
    },
  };
}
