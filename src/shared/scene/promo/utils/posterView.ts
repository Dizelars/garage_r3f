import { MathUtils, Vector3, type Object3D, type PerspectiveCamera } from "three";
import type { CameraControls } from "@react-three/drei";
import type { CameraLock, CameraShot } from "entities/model/types";
import { closestAzimuth } from "shared/scene/camera/azimuth";
import {
  canvasSurfaceZ,
  frameBorder,
  posterMaxZoom,
  posterMinZoom,
  posterOrbitAzimuth,
  posterOrbitPolar,
  posterPadding,
  type FrameSize,
} from "../promoFrameConfig";

type ViewportSize = { width: number; height: number };

// Keep in sync with the compact layout in projectInfoPanel.css.
const compactWidth = 720;
const desktopSlot = { width: 0.45, height: 1, x: 0.75, y: 0.5 };
const compactSlot = { width: 0.92, height: 0.42, x: 0.5, y: 0.29 };

function getOuterFrameSize({ width, height }: FrameSize): FrameSize {
  return { width: width + 2 * frameBorder, height: height + 2 * frameBorder };
}

export function getDesktopPosterLeft(size: FrameSize): string {
  const { width, height } = getOuterFrameSize(size);
  // Match the camera fit: the projected half-width is limited by the slot width or height.
  const heightLimitedHalfWidth = (width / height) * (desktopSlot.height / posterPadding) * 50;
  return `calc(${desktopSlot.x * 100}vw - min(${desktopSlot.width * 50}vw, ${heightLimitedHalfWidth}dvh))`;
}

export type PosterView = {
  shot: CameraShot;
  lock: CameraLock;
};

/**
 * `currentAzimuth` держит диапазон блокировки на том же обороте, что и камера,
 * иначе camera-controls зажимает theta со сдвигом на 2π и раскручивает вид.
 */
export function getPosterView(
  root: Object3D,
  size: FrameSize,
  camera: PerspectiveCamera,
  viewport: ViewportSize,
  currentAzimuth: number,
): PosterView {
  root.updateWorldMatrix(true, false);
  const center = root.localToWorld(new Vector3(0, 0, canvasSurfaceZ));
  const normal = new Vector3(0, 0, 1).transformDirection(root.matrixWorld);
  const scale = root.getWorldScale(new Vector3()).x;
  const compact = viewport.width <= compactWidth;
  const slot = compact ? compactSlot : desktopSlot;
  const aspect = viewport.width / viewport.height;
  const tanHalfFov = Math.tan(MathUtils.degToRad(camera.getEffectiveFOV()) / 2);
  const { width, height } = getOuterFrameSize(size);
  const padding = compact ? 1 : posterPadding;
  const distance = scale * Math.max(
    width / (2 * tanHalfFov * aspect * slot.width),
    height * padding / (2 * tanHalfFov * slot.height),
  );

  // Truck both ends of the shot so the frame stays front-on without tilting the camera.
  const halfHeight = distance * tanHalfFov;
  const right = camera.up.clone().cross(normal).normalize();
  const up = normal.clone().cross(right);
  const target = center.clone()
    .addScaledVector(right, (1 - 2 * slot.x) * halfHeight * aspect)
    .addScaledVector(up, (2 * slot.y - 1) * halfHeight);
  const position = target.clone().addScaledVector(normal, distance);

  const azimuth = closestAzimuth(currentAzimuth, Math.atan2(normal.x, normal.z));
  const polar = Math.acos(MathUtils.clamp(normal.y, -1, 1));

  return {
    shot: {
      position: position.toArray(),
      target: target.toArray(),
    },
    lock: {
      minAzimuthAngle: azimuth - posterOrbitAzimuth,
      maxAzimuthAngle: azimuth + posterOrbitAzimuth,
      minPolarAngle: polar - posterOrbitPolar,
      maxPolarAngle: polar + posterOrbitPolar,
      minDistance: distance * posterMinZoom,
      maxDistance: distance * posterMaxZoom,
      enableRotate: true,
      enableZoom: true,
      enablePan: false,
    },
  };
}

export function readCameraShot(controls: CameraControls): CameraShot {
  return {
    position: controls.getPosition(new Vector3(), false).toArray(),
    target: controls.getTarget(new Vector3(), false).toArray(),
  };
}
