import type { CameraControls } from "@react-three/drei";
import { Vector3 } from "three";
import type { CameraShot } from "entities/model/types";

export function readCameraShot(controls: CameraControls): CameraShot {
  return {
    position: controls.getPosition(new Vector3(), false).toArray() as CameraShot["position"],
    target: controls.getTarget(new Vector3(), false).toArray() as CameraShot["target"],
  };
}
