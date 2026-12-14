import { PivotControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { button, useControls } from "leva";
import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Matrix4, type Vector3Tuple } from "three";
import { copyJson, round } from "shared/scene/debug/copyJson";
import { getLocalTransform, setLocalTransform, toDegrees, toRadians } from "./moveableItemTransform";

const origin: Vector3Tuple = [0, 0, 0];
const gizmoSize = 90;
const gizmoUserData = { pivot: true };

export function MoveableItem({
  path,
  position: initialPosition = origin,
  rotation: initialRotation = origin,
  scale: initialScale = 1,
  children,
}: {
  path: string;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  scale?: number;
  children: ReactNode | ((editing: boolean) => ReactNode);
}): ReactElement {
  const invalidate = useThree((state) => state.invalidate);
  const dragging = useRef(false);
  const scaleRef = useRef(initialScale);
  const [matrix] = useState(() => {
    const initialMatrix = new Matrix4();
    setLocalTransform(initialMatrix, initialPosition, initialRotation);
    return initialMatrix;
  });
  const [{ editing, position, rotation, scale }, set] = useControls(path, () => ({
    editing: { label: "Перемещение", value: false },
    position: { label: "Позиция", value: initialPosition, step: 0.001 },
    rotation: { label: "Поворот, °", value: toDegrees(initialRotation), step: 0.01 },
    scale: { label: "Масштаб", value: initialScale, min: 0.0001, max: 5, step: 0.0001 },
    "Сбросить трансформацию": button(() => {
      resetTransform();
    }),
    "Копировать трансформацию": button(() => {
      const current = getLocalTransform(matrix);
      copyJson(path, {
        position: current.position.map(round),
        rotation: current.rotation.map((radians) => Number(radians.toFixed(6))),
        scale: Number(scaleRef.current.toFixed(6)),
      });
    }),
  }), { collapsed: true }, [path, initialPosition, initialRotation, initialScale, matrix]);

  scaleRef.current = scale;

  useLayoutEffect(() => {
    if (!dragging.current) {
      setLocalTransform(matrix, position, toRadians(rotation));
      invalidate();
    }
  }, [invalidate, matrix, position, rotation]);

  useLayoutEffect(() => {
    invalidate();
  }, [invalidate, scale]);

  function resetTransform(): void {
    set({
      position: [...initialPosition],
      rotation: toDegrees(initialRotation),
      scale: initialScale,
    });
  }

  function commitTransform(): void {
    dragging.current = false;
    const current = getLocalTransform(matrix);
    set({ position: current.position, rotation: toDegrees(current.rotation) });
  }

  return (
    <PivotControls
      matrix={matrix}
      autoTransform={false}
      enabled={editing}
      disableScaling
      fixed
      scale={gizmoSize}
      depthTest={false}
      userData={gizmoUserData}
      onDragStart={() => {
        dragging.current = true;
      }}
      onDrag={(local) => {
        matrix.copy(local);
      }}
      onDragEnd={commitTransform}
    >
      <group scale={scale}>
        {typeof children === "function" ? children(editing) : children}
      </group>
    </PivotControls>
  );
}
