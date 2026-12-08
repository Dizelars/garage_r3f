import { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";
import { createScriptedShader, type ScriptedShader, type ShaderLayer } from "./scriptedShader";

const defaultSettleMs = 3000;
// A stopped renderer misses late media loads (images arrive async), so it is redrawn now and then.
const idleRenderIntervalMs = 1000;

type ShaderTextureState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "ready"; shader: ScriptedShader; texture: CanvasTexture };

export type ShaderTexture = {
  status: ShaderTextureState["status"];
  texture: CanvasTexture | null;
  movePointer: (u: number, v: number) => void;
  leavePointer: () => void;
};

function createShaderCanvasTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

/**
 * Runs a Shaders composition as a three.js texture. The shader sleeps (no animation, rare
 * texture uploads) until the pointer wakes it. `layers` must be memoized.
 */
export function useShaderTexture({
  width,
  height,
  layers,
  settleMs = defaultSettleMs,
}: {
  width: number;
  height: number;
  layers: ShaderLayer[];
  /** How long the shader keeps animating after the last pointer move; must cover any fade-out. */
  settleMs?: number;
}): ShaderTexture {
  const [state, setState] = useState<ShaderTextureState>({ status: "loading" });
  const settle = useRef(settleMs);
  settle.current = settleMs;
  const awakeUntil = useRef(0);
  const running = useRef(false);
  const lastIdleRender = useRef(0);
  const idleRenderPending = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let created: { shader: ScriptedShader; texture: CanvasTexture } | null = null;

    createScriptedShader({ width, height, layers })
      .then((shader) => {
        if (!shader) {
          if (!cancelled) {
            setState({ status: "unavailable" });
          }
          return;
        }
        if (cancelled) {
          shader.destroy();
          return;
        }
        created = { shader, texture: createShaderCanvasTexture(shader.canvas) };
        // The renderer starts its loop on init; the next frame puts it to sleep until the pointer comes.
        running.current = true;
        awakeUntil.current = 0;
        setState({ status: "ready", ...created });
      })
      .catch(() => {
        if (!cancelled) {
          setState({ status: "unavailable" });
        }
      });

    return () => {
      cancelled = true;
      if (created) {
        created.shader.destroy();
        created.texture.dispose();
      }
      setState({ status: "loading" });
    };
  }, [width, height, layers]);

  useFrame(() => {
    if (state.status !== "ready") {
      return;
    }
    const { shader, texture } = state;
    const now = performance.now();
    const awake = now < awakeUntil.current;
    if (awake !== running.current) {
      running.current = awake;
      if (awake) {
        shader.start();
      } else {
        shader.stop();
      }
    }
    if (awake) {
      texture.needsUpdate = true;
      return;
    }
    if (idleRenderPending.current || now - lastIdleRender.current < idleRenderIntervalMs) {
      return;
    }
    idleRenderPending.current = true;
    lastIdleRender.current = now;
    shader.renderOnce()
      .then(() => {
        texture.needsUpdate = true;
      })
      .finally(() => {
        idleRenderPending.current = false;
      });
  });

  const shader = state.status === "ready" ? state.shader : null;

  const movePointer = useCallback((u: number, v: number) => {
    if (!shader) {
      return;
    }
    // Shaders uv has y pointing down, three.js uv has it pointing up.
    shader.input.move(u, 1 - v);
    awakeUntil.current = performance.now() + settle.current;
  }, [shader]);

  const leavePointer = useCallback(() => {
    shader?.input.leave();
  }, [shader]);

  return {
    status: state.status,
    texture: state.status === "ready" ? state.texture : null,
    movePointer,
    leavePointer,
  };
}
