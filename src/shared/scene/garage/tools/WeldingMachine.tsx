import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { Center, Float, Outlines, useCursor, useGLTF } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { MathUtils, Mesh, type Group, type Object3D } from "three";
import { patchEnvProjection } from "shared/scene/environment/envProjection";
import { garageTools } from "./toolPlaces";

const clickSlopPx = 2;
const outlineColor = "#ffffff";
const outlineThickness = 1;
const floatSpeed = 2;
const floatRotationIntensity = 0.45;
const floatBlendSeconds = 0.85;
// Локальный Y родителя. У welding_machine scale 0.4, поэтому 0.35–0.62 ≈ 14–25 см над полкой.
const floatLiftRange: [number, number] = [0.35, 0.62];

type LiftBlend = {
  weight: number;
  from: number;
  to: number;
  elapsed: number;
};

function aimLift(blend: LiftBlend, to: number): void {
  if (blend.to === to) {
    return;
  }
  blend.from = blend.weight;
  blend.to = to;
  blend.elapsed = 0;
}

function advanceLift(blend: LiftBlend, delta: number): number {
  if (blend.weight === blend.to) {
    return blend.weight;
  }
  blend.elapsed = Math.min(floatBlendSeconds, blend.elapsed + delta);
  const t = MathUtils.smoothstep(blend.elapsed / floatBlendSeconds, 0, 1);
  blend.weight = MathUtils.lerp(blend.from, blend.to, t);
  return blend.weight;
}

function weldingMachineModelUrl(): string {
  const tool = garageTools.find((item) => item.id === "welding_machine");
  if (!tool) {
    throw new Error("welding_machine is missing from garageTools");
  }
  return tool.url;
}

const weldingMachineUrl = weldingMachineModelUrl();

function findPrimaryMesh(root: Object3D): Mesh {
  let found: Mesh | null = null;
  let vertices = -1;
  root.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return;
    }
    const count = child.geometry.getAttribute("position")?.count ?? 0;
    if (count <= vertices) {
      return;
    }
    vertices = count;
    found = child;
  });
  if (!found) {
    throw new Error("welding_machine has no mesh");
  }
  return found;
}

function useReleaseOnOutsideClick(
  canvas: HTMLCanvasElement,
  floatingRef: { current: boolean },
  draggedRef: { current: boolean },
  onRelease: () => void,
): void {
  const onReleaseRef = useRef(onRelease);
  onReleaseRef.current = onRelease;

  useEffect(() => {
    const pointerDown = { x: 0, y: 0 };

    const onPointerDown = (event: PointerEvent) => {
      pointerDown.x = event.clientX;
      pointerDown.y = event.clientY;
      draggedRef.current = false;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.buttons === 0) {
        return;
      }
      const dx = event.clientX - pointerDown.x;
      const dy = event.clientY - pointerDown.y;
      if (dx * dx + dy * dy > clickSlopPx * clickSlopPx) {
        draggedRef.current = true;
      }
    };

    const onClick = (event: MouseEvent) => {
      if (event.target === canvas || !floatingRef.current || draggedRef.current) {
        return;
      }
      onReleaseRef.current();
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("click", onClick);
    };
  }, [canvas, draggedRef, floatingRef]);
}

export function WeldingMachine({ interactive = true }: { interactive?: boolean }): ReactElement {
  const gl = useThree((state) => state.gl);
  const gltf = useGLTF(weldingMachineUrl);
  const mesh = useMemo(() => {
    const clone = findPrimaryMesh(gltf.scene).clone(true);
    clone.castShadow = false;
    clone.receiveShadow = false;
    return clone;
  }, [gltf.scene]);
  const floatRef = useRef<Group>(null);
  const floatingRef = useRef(false);
  const draggedRef = useRef(false);
  const blend = useRef<LiftBlend>({ weight: 0, from: 0, to: 0, elapsed: 0 });
  const [hovered, setHovered] = useState(false);
  const [floating, setFloating] = useState(false);

  floatingRef.current = floating;
  useCursor(interactive && hovered);
  useReleaseOnOutsideClick(gl.domElement, floatingRef, draggedRef, () => {
    aimLift(blend.current, 0);
    setFloating(false);
  });

  useLayoutEffect(() => {
    patchEnvProjection(mesh);
  }, [mesh]);

  // Float каждый кадр пишет полную позу. Вес 0→1 и 1→0 сглаживает отрыв и посадку.
  useFrame((_, delta) => {
    const group = floatRef.current;
    if (!group) {
      return;
    }
    const weight = advanceLift(blend.current, delta);
    if (weight === 1) {
      return;
    }
    group.position.y *= weight;
    group.rotation.x *= weight;
    group.rotation.y *= weight;
    group.rotation.z *= weight;
    group.updateMatrix();
  });

  useEffect(() => {
    if (interactive) {
      return;
    }
    aimLift(blend.current, 0);
    setHovered(false);
    setFloating(false);
  }, [interactive]);

  const pointerEvents = interactive ? {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      setHovered(true);
    },
    onPointerOut: () => {
      setHovered(false);
    },
    onClick: (event: ThreeEvent<MouseEvent>) => {
      if (event.delta > clickSlopPx) {
        return;
      }
      event.stopPropagation();
      aimLift(blend.current, 1);
      setFloating(true);
    },
    onPointerMissed: () => {
      if (draggedRef.current) {
        return;
      }
      aimLift(blend.current, 0);
      setFloating(false);
    },
  } : undefined;

  return (
    <Float
      ref={floatRef}
      speed={floatSpeed}
      rotationIntensity={floatRotationIntensity}
      floatIntensity={1}
      floatingRange={floatLiftRange}
    >
      <Center bottom>
        <primitive object={mesh} {...pointerEvents}>
          {interactive && hovered ? (
            <Outlines
              color={outlineColor}
              thickness={outlineThickness}
              toneMapped={false}
            />
          ) : null}
        </primitive>
      </Center>
    </Float>
  );
}

useGLTF.preload(weldingMachineUrl);
