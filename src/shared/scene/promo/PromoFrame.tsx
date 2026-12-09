import { useMemo, useRef, useState, type ReactNode } from "react";
import { useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { Group, Vector3Tuple } from "three";
import { openExternalLink } from "shared/dom/openExternalLink";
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
  href,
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
  href?: string;
  interactive?: boolean;
  children?: ReactNode;
}) {
  const rootRef = useRef<Group>(null);
  const size = useMemo<FrameSize>(() => ({ width, height }), [width, height]);
  const { focused, focus, release } = usePosterFocus(rootRef, size);
  const [frameHovered, setFrameHovered] = useState(false);
  const [canvasHovered, setCanvasHovered] = useState(false);

  const highlighted = interactive && frameHovered && !focused;
  const linkHovered = interactive && focused && canvasHovered && Boolean(href);
  useCursor(highlighted || linkHovered);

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
    onClick: (event: ThreeEvent<MouseEvent>) => {
      if (isDrag(event)) {
        return;
      }
      event.stopPropagation();
      if (!focused) {
        focus();
      }
    },
    onPointerMissed: () => {
      if (focused) {
        release();
      }
    },
  } : undefined;

  const canvasEvents = interactive ? {
    onPointerOver: () => {
      setCanvasHovered(true);
    },
    onPointerOut: () => {
      setCanvasHovered(false);
    },
    onClick: (event: ThreeEvent<MouseEvent>) => {
      if (isDrag(event)) {
        return;
      }
      event.stopPropagation();
      if (!focused) {
        focus();
        return;
      }
      if (href) {
        openExternalLink(href);
      }
    },
  } : undefined;

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale} {...rootEvents}>
      <PictureFrame
        width={width}
        height={height}
        highlighted={highlighted}
        canvasEvents={canvasEvents}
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
