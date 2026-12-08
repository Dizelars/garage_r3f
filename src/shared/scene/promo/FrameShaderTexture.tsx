import { useEffect, useMemo, type ReactNode } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { ShaderLayer } from "shared/shaders/scriptedShader";
import { useShaderTexture } from "shared/shaders/useShaderTexture";
import { useFrameCanvas } from "./frameCanvasContext";
import { usePosterFocused } from "./posterFocusContext";
import { getTextureSize } from "./utils/textureFit";

const defaultResolution = 1024;

/**
 * Shows a Shaders composition on the frame canvas, with the pointer fed from the 3D raycast.
 * The pointer only reaches the shader once the camera is at the poster.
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

  // Dropping the handlers below means no pointerout follows, so the pointer is released here.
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

  // Without handlers the mesh is skipped by the raycaster, so a passing cursor costs nothing.
  const pointerEvents = focused ? { onPointerMove: handlePointerMove, onPointerOut: leavePointer } : undefined;

  return (
    <mesh {...pointerEvents}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={texture} roughness={roughness} metalness={0} />
    </mesh>
  );
}
