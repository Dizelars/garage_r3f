import type { CameraControls } from "@react-three/drei";
import CameraControlsImpl from "camera-controls";

export const sceneControls: { current: CameraControls | null } = {
  current: null,
};

// Приоритет useFrame, с которым drei вызывает controls.update().
export const controlsUpdatePriority = -1;
// Источники позы камеры должны отработать до update() в том же кадре.
export const cameraDriverPriority = controlsUpdatePriority - 1;

const { ACTION } = CameraControlsImpl;

/** ПКМ / 2–3 пальца: pan (TRUCK) или только zoom. */
export function applyCameraPan(controls: CameraControls, enabled: boolean): void {
  controls.mouseButtons.right = enabled ? ACTION.TRUCK : ACTION.NONE;
  controls.touches.two = enabled ? ACTION.TOUCH_DOLLY_TRUCK : ACTION.TOUCH_DOLLY;
  controls.touches.three = enabled ? ACTION.TOUCH_TRUCK : ACTION.NONE;
}
