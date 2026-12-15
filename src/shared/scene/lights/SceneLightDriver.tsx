import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { lightFadeSeconds } from "../garage/garageTune";
import { sceneLightMaster } from "./sceneLightMaster";

/** Гладко ведёт UI-множитель к lightsOn; Theatre пишет theatre отдельно. */
export function SceneLightDriver({ lightsOn }: { lightsOn: boolean }) {
  const lightsOnRef = useRef(lightsOn);
  lightsOnRef.current = lightsOn;

  useFrame((_, delta) => {
    const destination = lightsOnRef.current ? 1 : 0;
    const distance = destination - sceneLightMaster.ui;
    if (distance === 0) {
      return;
    }
    const step = delta / lightFadeSeconds;
    sceneLightMaster.ui = Math.abs(distance) <= step
      ? destination
      : sceneLightMaster.ui + Math.sign(distance) * step;
  });

  return null;
}
