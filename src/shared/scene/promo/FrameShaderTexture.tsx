import { useEffect, useMemo, type ReactNode } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { ShaderLayer } from "shared/shaders/scriptedShader";
import { useShaderTexture } from "shared/shaders/useShaderTexture";
import { useFrameCanvas } from "./frameCanvasContext";
import { usePosterFocused } from "./posterFocusContext";
import { getTextureSize } from "./utils/textureFit";

const defaultResolution = 1024;

/**
 * Показывает композицию Shaders на холсте рамки; курсор берётся из 3D-рейкаста.
 * Курсор доходит до шейдера, только когда камера подлетела к постеру.
 */
export function FrameShaderTexture({
  layers,
  resolution = defaultResolution,
  roughness = 0.85,
  settleMs,
  fallback,
}: {
  layers: ShaderLayer[];
  resolution?: number;
  roughness?: number;
  settleMs?: number;
  fallback?: ReactNode;
}) {
  const { width, height } = useFrameCanvas();
  const size = useMemo(() => getTextureSize(width / height, resolution), [width, height, resolution]);
  const { texture, movePointer, leavePointer } = useShaderTexture({ ...size, layers, settleMs });
  const focused = usePosterFocused();

  // Когда обработчики ниже снимаются, pointerout уже не придёт, поэтому курсор отпускаем здесь.
  useEffect(() => {
    if (!focused) {
      leavePointer();
    }
  }, [focused, leavePointer]);

  if (!texture) {
    return <>{fallback}</>;
  }

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (event.uv) {
      movePointer(event.uv.x, event.uv.y);
    }
  };

  // Меш без обработчиков рейкастер пропускает, так что случайный пролёт курсора ничего не стоит.
  const pointerEvents = focused ? { onPointerMove: handlePointerMove, onPointerOut: leavePointer } : undefined;

  return (
    <mesh {...pointerEvents}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={texture} roughness={roughness} metalness={0} />
    </mesh>
  );
}
