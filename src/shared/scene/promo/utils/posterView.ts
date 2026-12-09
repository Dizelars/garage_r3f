import { MathUtils, Vector3, type Object3D, type PerspectiveCamera } from "three";
import type { CameraControls } from "@react-three/drei";
import type { CameraLock, CameraShot } from "entities/model/types";
import { closestAzimuth } from "shared/scene/camera/azimuth";
import {
  canvasSurfaceZ,
  posterMaxZoom,
  posterMinZoom,
  posterOrbitAzimuth,
  posterOrbitPolar,
  posterPadding,
  type FrameSize,
} from "../promoFrameConfig";

export type PosterView = {
  shot: CameraShot;
  lock: CameraLock;
};

function getFitDistance(size: FrameSize, scale: number, camera: PerspectiveCamera): number {
  const tanHalfFov = Math.tan(MathUtils.degToRad(camera.fov) / 2);
  const width = size.width * scale * posterPadding;
  const height = size.height * scale * posterPadding;
  const byHeight = height / 2 / tanHalfFov;
  const byWidth = width / 2 / (tanHalfFov * camera.aspect);
  return Math.max(byHeight, byWidth);
}

/**
 * `currentAzimuth` держит диапазон блокировки на том же обороте, что и камера,
 * иначе camera-controls зажимает theta со сдвигом на 2π и раскручивает вид.
 */
export function getPosterView(
  root: Object3D,
  size: FrameSize,
  camera: PerspectiveCamera,
  currentAzimuth: number,
): PosterView {
  root.updateWorldMatrix(true, false);
  const center = root.localToWorld(new Vector3(0, 0, canvasSurfaceZ));
  const normal = new Vector3(0, 0, 1).transformDirection(root.matrixWorld);
  const scale = root.getWorldScale(new Vector3()).x;
  const distance = getFitDistance(size, scale, camera);
  const position = center.clone().addScaledVector(normal, distance);

  const azimuth = closestAzimuth(currentAzimuth, Math.atan2(normal.x, normal.z));
  const polar = Math.acos(MathUtils.clamp(normal.y, -1, 1));

  return {
    shot: {
      position: position.toArray(),
      target: center.toArray(),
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
