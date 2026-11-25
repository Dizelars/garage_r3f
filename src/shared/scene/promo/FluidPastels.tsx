import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ShaderMaterial, Vector2 } from "three";
import { useFrameCanvas } from "./frameCanvasContext";
import { contentOffset } from "./promoFrameConfig";
import {
  defaultFluidSettings,
  fluidIdleSeconds,
  fluidMaxDt,
  fluidOpacity,
  pastelHueSpeed,
  type FluidSettings,
} from "./fluid/fluidConfig";
import { correctDelta, getPastelColor } from "./fluid/fluidMath";
import { overlayFragment, overlayVertex } from "./fluid/fluidShaders";
import { FluidSimulation } from "./fluid/FluidSimulation";

const minPointerShift = 1e-5;

type PointerStroke = {
  last: Vector2 | null;
  point: Vector2;
  shift: Vector2;
};

/**
 * Pointer-driven pastel fluid overlay. Must be rendered inside <PictureFrame> above the poster content.
 * Pointer motion is accumulated and splatted once per frame: high-rate mice would otherwise
 * deposit many splats per frame and saturate the dye to white.
 * The solver sleeps after `fluidIdleSeconds` without pointer movement, so an idle poster costs one draw call.
 */
export function FluidPastels({
  opacity = fluidOpacity,
  settings = defaultFluidSettings,
}: {
  opacity?: number;
  settings?: FluidSettings;
}) {
  const { width, height } = useFrameCanvas();
  const gl = useThree((state) => state.gl);
  const clock = useThree((state) => state.clock);
  const aspect = width / height;

  const simulation = useMemo(() => new FluidSimulation(aspect, settings), [aspect, settings]);
  const material = useMemo(() => new ShaderMaterial({
    vertexShader: overlayVertex,
    fragmentShader: overlayFragment,
    uniforms: {
      uDye: { value: null },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
  }), []);

  const stroke = useRef<PointerStroke>({ last: null, point: new Vector2(), shift: new Vector2() });
  const lastActivity = useRef(Number.NEGATIVE_INFINITY);
  const sleeping = useRef(true);
  const hueOffset = useMemo(() => Math.random(), []);

  useEffect(() => {
    material.uniforms.uOpacity.value = opacity;
  }, [material, opacity]);

  useEffect(() => {
    sleeping.current = true;
    return () => {
      simulation.dispose();
    };
  }, [simulation]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_, delta) => {
    const idle = clock.elapsedTime - lastActivity.current > fluidIdleSeconds;
    if (idle) {
      if (!sleeping.current) {
        simulation.clear(gl);
        sleeping.current = true;
      }
      return;
    }
    if (sleeping.current) {
      simulation.clear(gl);
      sleeping.current = false;
    }

    const { point, shift } = stroke.current;
    if (shift.lengthSq() > minPointerShift * minPointerShift) {
      const force = correctDelta(shift, aspect).multiplyScalar(settings.splatForce);
      const hue = (hueOffset + clock.elapsedTime * pastelHueSpeed) % 1;
      simulation.splat(gl, { x: point.x, y: point.y, dx: force.x, dy: force.y, color: getPastelColor(hue) });
      shift.set(0, 0);
    }
    simulation.step(gl, Math.min(delta, fluidMaxDt));
    material.uniforms.uDye.value = simulation.texture;
  });

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    const uv = event.uv;
    if (!uv) {
      return;
    }
    const current = stroke.current;
    if (current.last) {
      current.shift.x += uv.x - current.last.x;
      current.shift.y += uv.y - current.last.y;
      lastActivity.current = clock.elapsedTime;
    } else {
      current.last = new Vector2();
    }
    current.last.copy(uv);
    current.point.copy(uv);
  };

  const handlePointerOut = () => {
    stroke.current.last = null;
  };

  return (
    <mesh
      position={[0, 0, contentOffset]}
      material={material}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
    >
      <planeGeometry args={[width, height]} />
    </mesh>
  );
}
