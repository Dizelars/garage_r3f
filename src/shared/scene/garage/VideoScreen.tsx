import { useCallback, useEffect, useMemo, useRef, type ReactElement } from "react";
import { Html, useVideoTexture } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { Group, Vector3Tuple } from "three";
import type { ModelId } from "entities/model/pages";
import { clickTolerance } from "shared/scene/promo/promoFrameConfig";
import {
  VehicleSelectPanel,
  vehicleSelectCanvas,
} from "shared/ui/vehicleSelect/VehicleSelectPanel";
import { useVideoScreenFocus } from "./useVideoScreenFocus";

const defaultSrc = "media/video/main_desctop.mp4";
const defaultSize = { width: 2.2, height: 1.24 };
const bezel = 0.045;
const depth = 0.04;
const screenLift = 0.001;
const uiLift = 0.002;

function isDrag(event: ThreeEvent<MouseEvent>): boolean {
  return event.delta > clickTolerance;
}

export function VideoScreen({
  src = defaultSrc,
  width = defaultSize.width,
  height = defaultSize.height,
  position,
  rotation,
  interactive = true,
  modelId,
  onSelectVehicle,
}: {
  src?: string;
  width?: number;
  height?: number;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  interactive?: boolean;
  modelId: ModelId;
  onSelectVehicle: (id: ModelId) => void;
}): ReactElement {
  const rootRef = useRef<Group>(null);
  const texture = useVideoTexture(src, {
    unsuspend: "loadeddata",
    muted: true,
    loop: true,
    start: true,
    playsInline: true,
  });
  const chassis = useMemo(
    () => ({ width: width + bezel * 2, height: height + bezel * 2, depth }),
    [width, height],
  );
  const screenSize = useMemo(() => ({ width, height }), [width, height]);
  const surfaceZ = chassis.depth / 2 + screenLift;
  // drei Html transform: worldSize ≈ cssPx * distanceFactor / 400
  const uiDistanceFactor = (width * 400) / vehicleSelectCanvas.width;

  const { active, focus, release } = useVideoScreenFocus(
    rootRef,
    screenSize,
    surfaceZ,
    interactive,
  );

  useEffect(() => {
    const video = texture.image;
    if (!(video instanceof HTMLVideoElement)) {
      return;
    }
    if (active) {
      video.pause();
      return;
    }
    void video.play().catch(() => undefined);
  }, [active, texture]);

  const handleCall = useCallback((id: ModelId): void => {
    onSelectVehicle(id);
    release();
  }, [onSelectVehicle, release]);

  const rootEvents = interactive ? {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      document.body.style.cursor = "auto";
    },
  } : undefined;

  const handleClick = (event: ThreeEvent<MouseEvent>): void => {
    if (!interactive || isDrag(event) || active) {
      return;
    }
    event.stopPropagation();
    focus();
  };

  return (
    <group ref={rootRef} position={position} rotation={rotation} {...rootEvents}>
      <mesh>
        <boxGeometry args={[chassis.width, chassis.height, chassis.depth]} />
        <meshStandardMaterial color="#121212" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh
        position={[0, 0, surfaceZ]}
        onClick={interactive ? handleClick : undefined}
      >
        <planeGeometry args={[width, height]} />
        {active ? (
          <meshBasicMaterial color="#050605" toneMapped={false} />
        ) : (
          <meshBasicMaterial map={texture} toneMapped={false} />
        )}
      </mesh>

      {active ? (
        <Html
          transform
          center
          position={[0, 0, surfaceZ + uiLift]}
          distanceFactor={uiDistanceFactor}
          zIndexRange={[30, 20]}
          style={{
            width: vehicleSelectCanvas.width,
            height: vehicleSelectCanvas.height,
          }}
          pointerEvents="auto"
        >
          <VehicleSelectPanel
            open={active}
            initialId={modelId}
            onClose={release}
            onCall={handleCall}
          />
        </Html>
      ) : null}
    </group>
  );
}
