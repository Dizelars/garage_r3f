import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { Group, Vector3Tuple } from "three";
import { PictureFrame } from "./PictureFrame";
import { PictureLight } from "./PictureLight";
import {
  canvasSurfaceZ,
  clickTolerance,
  defaultCanvasSize,
  frameBorder,
  lampAimDrop,
  lampDistance,
  lampGap,
  lampIntensity,
  lampWidthRatio,
  type FrameSize,
} from "./promoFrameConfig";
import { PosterFocusContext } from "./posterFocusContext";
import { usePosterFocus } from "./usePosterFocus";

function isDrag(event: ThreeEvent<MouseEvent>): boolean {
  return event.delta > clickTolerance;
}

export function PromoFrame({
  position,
  rotation,
  scale = 1,
  width = defaultCanvasSize.width,
  height = defaultCanvasSize.height,
  lightOn = true,
  lightIntensity = lampIntensity,
  projectId,
  onProjectFocusChange,
  interactive = true,
  children,
}: {
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  scale?: number;
  width?: number;
  height?: number;
  lightOn?: boolean;
  lightIntensity?: number;
  projectId: string;
  onProjectFocusChange: (projectId: string, close: (() => void) | null) => void;
  interactive?: boolean;
  children?: ReactNode;
}) {
  const rootRef = useRef<Group>(null);
  const size = useMemo<FrameSize>(() => ({ width, height }), [width, height]);
  const onFocusChange = useCallback((close: (() => void) | null) => {
    onProjectFocusChange(projectId, close);
  }, [onProjectFocusChange, projectId]);
  const { focused, focus, release } = usePosterFocus(rootRef, size, interactive, onFocusChange);
  const [frameHovered, setFrameHovered] = useState(false);

  const highlighted = interactive && frameHovered && !focused;

  const mountY = height / 2 + frameBorder + lampGap;
  const aim: Vector3Tuple = [0, -mountY - height * lampAimDrop, canvasSurfaceZ];

  const rootEvents = interactive ? {
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      setFrameHovered(true);
    },
    onPointerOut: () => {
      setFrameHovered(false);
    },
    onPointerMissed: () => {
      if (focused) {
        release();
      }
    },
  } : undefined;

  const handlePictureClick = (event: ThreeEvent<MouseEvent>): void => {
    if (isDrag(event)) {
      return;
    }
    event.stopPropagation();
    if (!focused) {
      focus();
    }
  };

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale} {...rootEvents}>
      <PictureFrame
        width={width}
        height={height}
        highlighted={highlighted}
        onClick={interactive ? handlePictureClick : undefined}
      >
        <PosterFocusContext.Provider value={focused}>
          {children}
        </PosterFocusContext.Provider>
      </PictureFrame>
      {/* Затухание света считается в мировых единицах, поэтому компенсируем его, чтобы вид не зависел от scale. */}
      <PictureLight
        position={[0, mountY, 0]}
        barLength={width * lampWidthRatio}
        aim={aim}
        on={lightOn}
        intensity={lightIntensity * scale * scale}
        distance={lampDistance * scale}
      />
    </group>
  );
}
