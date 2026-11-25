import {
  Camera,
  Color,
  HalfFloatType,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type IUniform,
  type Texture,
  type WebGLRenderer,
} from "three";
import type { FluidSettings } from "./fluidConfig";
import { getResolution, getSplatRadius, type Resolution } from "./fluidMath";
import {
  advectionFragment,
  baseVertex,
  curlFragment,
  divergenceFragment,
  fadeFragment,
  gradientSubtractFragment,
  pressureFragment,
  splatFragment,
  vorticityFragment,
} from "./fluidShaders";

export type FluidSplat = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: Color;
};

type DoubleTarget = {
  read: WebGLRenderTarget;
  write: WebGLRenderTarget;
};

type FluidPasses = {
  splat: ShaderMaterial;
  advection: ShaderMaterial;
  divergence: ShaderMaterial;
  curl: ShaderMaterial;
  vorticity: ShaderMaterial;
  pressure: ShaderMaterial;
  gradientSubtract: ShaderMaterial;
  fade: ShaderMaterial;
};

const maxVelocity = 1000;
const transparentBlack = new Color(0, 0, 0);
const savedClearColor = new Color();

function createTarget({ width, height }: Resolution): WebGLRenderTarget {
  return new WebGLRenderTarget(width, height, {
    type: HalfFloatType,
    format: RGBAFormat,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
  });
}

function createDoubleTarget(resolution: Resolution): DoubleTarget {
  return { read: createTarget(resolution), write: createTarget(resolution) };
}

function swap(target: DoubleTarget): void {
  const read = target.read;
  target.read = target.write;
  target.write = read;
}

function createPass(
  fragmentShader: string,
  texelSize: Vector2,
  uniforms: Record<string, IUniform>,
): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: baseVertex,
    fragmentShader,
    uniforms: { texelSize: { value: texelSize }, ...uniforms },
    depthTest: false,
    depthWrite: false,
  });
}

function createPasses(simTexel: Vector2, aspect: number, settings: FluidSettings): FluidPasses {
  return {
    splat: createPass(splatFragment, simTexel, {
      uTarget: { value: null },
      aspectRatio: { value: aspect },
      color: { value: new Vector3() },
      point: { value: new Vector2() },
      radius: { value: getSplatRadius(settings.splatRadius, aspect) },
      maxValue: { value: 0 },
    }),
    advection: createPass(advectionFragment, simTexel, {
      uVelocity: { value: null },
      uSource: { value: null },
      dt: { value: 0 },
      dissipation: { value: 0 },
    }),
    divergence: createPass(divergenceFragment, simTexel, {
      uVelocity: { value: null },
    }),
    curl: createPass(curlFragment, simTexel, {
      uVelocity: { value: null },
    }),
    vorticity: createPass(vorticityFragment, simTexel, {
      uVelocity: { value: null },
      uCurl: { value: null },
      curl: { value: settings.curl },
      dt: { value: 0 },
    }),
    pressure: createPass(pressureFragment, simTexel, {
      uPressure: { value: null },
      uDivergence: { value: null },
    }),
    gradientSubtract: createPass(gradientSubtractFragment, simTexel, {
      uPressure: { value: null },
      uVelocity: { value: null },
    }),
    fade: createPass(fadeFragment, simTexel, {
      uTexture: { value: null },
      value: { value: settings.pressure },
    }),
  };
}

/**
 * Stable-fluids solver (Jos Stam; shaders follow WebGL-Fluid-Simulation by Pavel Dobryakov, MIT).
 * Half-float targets need linear filtering, which WebGL2 provides natively.
 */
export class FluidSimulation {
  private readonly scene = new Scene();
  private readonly camera = new Camera();
  private readonly quad: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly passes: FluidPasses;
  private readonly velocity: DoubleTarget;
  private readonly dye: DoubleTarget;
  private readonly pressure: DoubleTarget;
  private readonly divergence: WebGLRenderTarget;
  private readonly curl: WebGLRenderTarget;

  constructor(aspect: number, private readonly settings: FluidSettings) {
    const simResolution = getResolution(settings.simResolution, aspect);
    const dyeResolution = getResolution(settings.dyeResolution, aspect);
    const simTexel = new Vector2(1 / simResolution.width, 1 / simResolution.height);

    this.velocity = createDoubleTarget(simResolution);
    this.pressure = createDoubleTarget(simResolution);
    this.dye = createDoubleTarget(dyeResolution);
    this.divergence = createTarget(simResolution);
    this.curl = createTarget(simResolution);
    this.passes = createPasses(simTexel, aspect, settings);

    this.quad = new Mesh(new PlaneGeometry(2, 2), this.passes.splat);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  get texture(): Texture {
    return this.dye.read.texture;
  }

  splat(renderer: WebGLRenderer, { x, y, dx, dy, color }: FluidSplat): void {
    const pass = this.passes.splat;
    pass.uniforms.point.value.set(x, y);

    this.offscreen(renderer, () => {
      pass.uniforms.uTarget.value = this.velocity.read.texture;
      pass.uniforms.color.value.set(dx, dy, 0);
      pass.uniforms.maxValue.value = maxVelocity;
      this.run(renderer, pass, this.velocity.write);
      swap(this.velocity);

      pass.uniforms.uTarget.value = this.dye.read.texture;
      pass.uniforms.color.value.set(color.r, color.g, color.b);
      pass.uniforms.maxValue.value = this.settings.maxDye;
      this.run(renderer, pass, this.dye.write);
      swap(this.dye);
    });
  }

  step(renderer: WebGLRenderer, dt: number): void {
    const { passes, settings } = this;

    this.offscreen(renderer, () => {
      passes.curl.uniforms.uVelocity.value = this.velocity.read.texture;
      this.run(renderer, passes.curl, this.curl);

      passes.vorticity.uniforms.uVelocity.value = this.velocity.read.texture;
      passes.vorticity.uniforms.uCurl.value = this.curl.texture;
      passes.vorticity.uniforms.dt.value = dt;
      this.run(renderer, passes.vorticity, this.velocity.write);
      swap(this.velocity);

      passes.divergence.uniforms.uVelocity.value = this.velocity.read.texture;
      this.run(renderer, passes.divergence, this.divergence);

      passes.fade.uniforms.uTexture.value = this.pressure.read.texture;
      passes.fade.uniforms.value.value = settings.pressure;
      this.run(renderer, passes.fade, this.pressure.write);
      swap(this.pressure);

      passes.pressure.uniforms.uDivergence.value = this.divergence.texture;
      for (let index = 0; index < settings.pressureIterations; index += 1) {
        passes.pressure.uniforms.uPressure.value = this.pressure.read.texture;
        this.run(renderer, passes.pressure, this.pressure.write);
        swap(this.pressure);
      }

      passes.gradientSubtract.uniforms.uPressure.value = this.pressure.read.texture;
      passes.gradientSubtract.uniforms.uVelocity.value = this.velocity.read.texture;
      this.run(renderer, passes.gradientSubtract, this.velocity.write);
      swap(this.velocity);

      passes.advection.uniforms.dt.value = dt;
      passes.advection.uniforms.uVelocity.value = this.velocity.read.texture;
      passes.advection.uniforms.uSource.value = this.velocity.read.texture;
      passes.advection.uniforms.dissipation.value = settings.velocityDissipation;
      this.run(renderer, passes.advection, this.velocity.write);
      swap(this.velocity);

      passes.advection.uniforms.uVelocity.value = this.velocity.read.texture;
      passes.advection.uniforms.uSource.value = this.dye.read.texture;
      passes.advection.uniforms.dissipation.value = settings.densityDissipation;
      this.run(renderer, passes.advection, this.dye.write);
      swap(this.dye);
    });
  }

  clear(renderer: WebGLRenderer): void {
    const clearAlpha = renderer.getClearAlpha();
    renderer.getClearColor(savedClearColor);
    renderer.setClearColor(transparentBlack, 0);

    this.offscreen(renderer, () => {
      this.getTargets().forEach((target) => {
        renderer.setRenderTarget(target);
        renderer.clear(true, false, false);
      });
    });

    renderer.setClearColor(savedClearColor, clearAlpha);
  }

  dispose(): void {
    this.getTargets().forEach((target) => {
      target.dispose();
    });
    Object.values(this.passes).forEach((pass) => {
      pass.dispose();
    });
    this.quad.geometry.dispose();
  }

  private getTargets(): WebGLRenderTarget[] {
    return [
      this.velocity.read,
      this.velocity.write,
      this.pressure.read,
      this.pressure.write,
      this.dye.read,
      this.dye.write,
      this.divergence,
      this.curl,
    ];
  }

  private offscreen(renderer: WebGLRenderer, draw: () => void): void {
    const previousTarget = renderer.getRenderTarget();
    const previousAutoClear = renderer.autoClear;
    renderer.autoClear = false;
    try {
      draw();
    } finally {
      renderer.autoClear = previousAutoClear;
      renderer.setRenderTarget(previousTarget);
    }
  }

  private run(renderer: WebGLRenderer, pass: ShaderMaterial, target: WebGLRenderTarget): void {
    this.quad.material = pass;
    renderer.setRenderTarget(target);
    renderer.render(this.scene, this.camera);
  }
}
