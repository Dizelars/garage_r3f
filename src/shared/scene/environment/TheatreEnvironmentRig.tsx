import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { editable as e } from "@theatre/r3f";
import type { AmbientLight } from "three";
import { sceneLightMaster, theatreEnvIntensityMax } from "../lights/sceneLightMaster";

/**
 * Прокси интенсивности света для Theatre Studio (`environment.intensity`).
 * Значение абсолютное: 0 = темно, theatreEnvIntensityMax (0.8) = полная яркость.
 * Чёрный ambient не светит в сцену — только отдаёт значение на таймлайн.
 */
export function TheatreEnvironmentRig() {
  const lightRef = useRef<AmbientLight>(null);

  useFrame(() => {
    const light = lightRef.current;
    if (!light) {
      return;
    }
    // Theatre может проставить цвет в студии — гасим вклад в освещение.
    light.color.setRGB(0, 0, 0);
    sceneLightMaster.theatre = Math.min(
      theatreEnvIntensityMax,
      Math.max(0, light.intensity),
    );
  });

  return (
    <e.ambientLight
      ref={lightRef}
      theatreKey="environment"
      intensity={0}
      color="#000000"
    />
  );
}
