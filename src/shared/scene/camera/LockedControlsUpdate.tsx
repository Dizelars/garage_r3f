import { useFrame } from "@react-three/fiber";
import { controlsUpdatePriority, sceneControls } from "./sceneControls";

// drei обновляет CameraControls только при enabled = true, а у нас enabled —
// это лишь пользовательский ввод: программные переходы (интро theatre,
// полёты CameraRig) должны применяться к камере и при выключенном вводе.
export function LockedControlsUpdate() {
  useFrame((_, delta) => {
    const controls = sceneControls.current;
    if (controls && !controls.enabled) {
      controls.update(delta);
    }
  }, controlsUpdatePriority);

  return null;
}
