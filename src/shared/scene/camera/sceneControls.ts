import type { CameraControls } from "@react-three/drei";

export const sceneControls: { current: CameraControls | null } = {
  current: null,
};

// Приоритет useFrame, с которым drei вызывает controls.update().
export const controlsUpdatePriority = -1;
// Источники позы камеры должны отработать до update() в том же кадре.
export const cameraDriverPriority = controlsUpdatePriority - 1;
