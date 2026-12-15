import { MathUtils, Vector3, type Object3D, type PerspectiveCamera } from "three";
import type { CameraLock, CameraShot } from "entities/model/types";
import { closestAzimuth } from "shared/scene/camera/azimuth";

export type ScreenSize = {
  width: number;
  height: number;
};

/** Доля кадра под экран: чуть меньше 1, чтобы оставалась рамка/стена как на референсе. */
const frameSlot = { width: 0.9, height: 0.86, x: 0.5, y: 0.5 };

export type ScreenView = {
  shot: CameraShot;
  lock: CameraLock;
};

/**
 * Камера строго по нормали экрана, экран по центру кадра.
 * В отличие от fitToBox, не сохраняет текущий боковой азимут.
 */
export function getScreenView(
  root: Object3D,
  size: ScreenSize,
  camera: PerspectiveCamera,
  currentAzimuth: number,
  surfaceZ: number,
): ScreenView {
  root.updateWorldMatrix(true, false);
  const center = root.localToWorld(new Vector3(0, 0, surfaceZ));
  const normal = new Vector3(0, 0, 1).transformDirection(root.matrixWorld).normalize();
  const scale = root.getWorldScale(new Vector3()).x;
  const aspect = camera.aspect > 0 ? camera.aspect : 16 / 9;
  const tanHalfFov = Math.tan(MathUtils.degToRad(camera.getEffectiveFOV()) / 2);

  const distance = scale * Math.max(
    size.width / (2 * tanHalfFov * aspect * frameSlot.width),
    size.height / (2 * tanHalfFov * frameSlot.height),
  );

  const halfHeight = distance * tanHalfFov;
  const right = camera.up.clone().cross(normal).normalize();
  // Если up почти параллелен normal (не должно), fallback.
  if (right.lengthSq() < 1e-8) {
    right.set(1, 0, 0).cross(normal).normalize();
  }
  const up = normal.clone().cross(right).normalize();
  const target = center.clone()
    .addScaledVector(right, (1 - 2 * frameSlot.x) * halfHeight * aspect)
    .addScaledVector(up, (2 * frameSlot.y - 1) * halfHeight);
  const position = target.clone().addScaledVector(normal, distance);

  const azimuth = closestAzimuth(currentAzimuth, Math.atan2(normal.x, normal.z));
  const polar = Math.acos(MathUtils.clamp(normal.y, -1, 1));

  return {
    shot: {
      position: position.toArray() as CameraShot["position"],
      target: target.toArray() as CameraShot["target"],
    },
    lock: {
      minAzimuthAngle: azimuth,
      maxAzimuthAngle: azimuth,
      minPolarAngle: polar,
      maxPolarAngle: polar,
      minDistance: distance,
      maxDistance: distance,
      enableRotate: false,
      enableZoom: false,
      enablePan: false,
    },
  };
}
