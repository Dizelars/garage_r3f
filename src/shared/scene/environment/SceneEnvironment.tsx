import { useLayoutEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import type { SceneConfig } from "entities/model/types";
import {
  sceneLightMaster,
  theatreEnvIntensityMax,
} from "shared/scene/lights/sceneLightMaster";
import { setEnvProjection } from "./envProjection";

const environmentYaw: [number, number, number] = [0, Math.PI / 2, 0];
const groundScale = 50;
export const envIntensityMin = 0.1;
export const envIntensityMax = theatreEnvIntensityMax;

/** UI выкл → min; UI вкл → абсолютное значение из Theatre (0…0.8). */
function resolveEnvIntensity(): number {
  const lit = Math.min(
    theatreEnvIntensityMax,
    Math.max(0, sceneLightMaster.theatre),
  );
  return envIntensityMin * (1 - sceneLightMaster.ui) + lit * sceneLightMaster.ui;
}

function EnvironmentIntensity() {
  const scene = useThree((state) => state.scene);

  useLayoutEffect(() => {
    scene.environmentIntensity = resolveEnvIntensity();
  });

  useFrame(() => {
    scene.environmentIntensity = resolveEnvIntensity();
  });

  return null;
}

export function SceneEnvironment({ config }: { config: SceneConfig }) {
  useLayoutEffect(() => {
    setEnvProjection(config.skyRadius, config.skyHeight, groundScale);
  }, [config.skyHeight, config.skyRadius]);

  return (
    <>
      <Environment
        files={config.environment}
        environmentRotation={environmentYaw}
        background={false}
      />
      <EnvironmentIntensity />
    </>
  );
}
