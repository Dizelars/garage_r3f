import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { button, useControls } from "leva";
import type { SceneConfig } from "entities/model/types";
import { lightFadeSeconds } from "shared/scene/garage/garageTune";
import { copyJson, round } from "../debug/copyJson";
import { setEnvProjection } from "./envProjection";

const environmentYaw: [number, number, number] = [0, Math.PI / 2, 0];
const groundScale = 50;
export const envIntensityMin = 0.1;
export const envIntensityMax = 0.85;

type GroundTune = {
  files: string;
  height: number;
  radius: number;
  scale: number;
  lightsOn: boolean;
  baseIntensity: number;
};

function clampEnvIntensity(value: number) {
  return Math.min(envIntensityMax, Math.max(envIntensityMin, value));
}

// fade 0 → min (свет выкл), fade 1 → base (свет вкл). В ноль не уходим.
function resolveEnvIntensity(base: number, fade: number) {
  const capped = clampEnvIntensity(base);
  return envIntensityMin + (capped - envIntensityMin) * fade;
}

function EnvironmentIntensity({ lightsOn, base }: { lightsOn: boolean; base: number }) {
  const scene = useThree((state) => state.scene);
  // fade — множитель кнопки света (0..1), анимируется линейно.
  const fade = useRef(lightsOn ? 1 : 0);
  const intensity = useRef(clampEnvIntensity(base));
  intensity.current = clampEnvIntensity(base);
  const lightsOnRef = useRef(lightsOn);
  lightsOnRef.current = lightsOn;

  useLayoutEffect(() => {
    scene.environmentIntensity = resolveEnvIntensity(intensity.current, fade.current);
  });

  useFrame((_, delta) => {
    const destination = lightsOnRef.current ? 1 : 0;
    const distance = destination - fade.current;
    if (distance === 0) {
      return;
    }
    const step = delta / lightFadeSeconds;
    fade.current = Math.abs(distance) <= step
      ? destination
      : fade.current + Math.sign(distance) * step;
    scene.environmentIntensity = resolveEnvIntensity(intensity.current, fade.current);
  });

  return null;
}

function SceneEnvironmentView({ files, height, radius, scale, lightsOn, baseIntensity }: GroundTune) {
  useLayoutEffect(() => {
    setEnvProjection(radius, height, scale);
  }, [height, radius, scale]);

  return (
    <>
      <Environment
        files={files}
        environmentRotation={environmentYaw}
        background={false}
      />
      <EnvironmentIntensity lightsOn={lightsOn} base={baseIntensity} />
    </>
  );
}

function SceneEnvironmentDebug({ config, lightsOn }: { config: SceneConfig; lightsOn: boolean }) {
  const { высота, радиус, масштаб, интенсивность } = useControls("Окружение", {
    высота: { value: config.skyHeight, min: 0.1, max: 80, step: 0.1 },
    радиус: { value: config.skyRadius, min: 1, max: 400, step: 0.5 },
    масштаб: { value: groundScale, min: 10, max: 1000, step: 1 },
    интенсивность: {
      value: clampEnvIntensity(config.environmentIntensity),
      min: envIntensityMin,
      max: envIntensityMax,
      step: 0.01,
    },
    копировать: button((get) => {
      copyJson("окружение", {
        skyHeight: round(get("Окружение.высота")),
        skyRadius: round(get("Окружение.радиус")),
        scale: round(get("Окружение.масштаб")),
        environmentIntensity: round(get("Окружение.интенсивность")),
      });
    }),
  }, { collapsed: true });

  return (
    <SceneEnvironmentView
      files={config.environment}
      height={высота}
      radius={радиус}
      scale={масштаб}
      lightsOn={lightsOn}
      baseIntensity={интенсивность}
    />
  );
}

function SceneEnvironmentLive({ config, lightsOn }: { config: SceneConfig; lightsOn: boolean }) {
  const { интенсивность } = useControls("Окружение", {
    интенсивность: {
      value: clampEnvIntensity(config.environmentIntensity),
      min: envIntensityMin,
      max: envIntensityMax,
      step: 0.01,
    },
  }, { collapsed: true });

  return (
    <SceneEnvironmentView
      files={config.environment}
      height={config.skyHeight}
      radius={config.skyRadius}
      scale={groundScale}
      lightsOn={lightsOn}
      baseIntensity={интенсивность}
    />
  );
}

export function SceneEnvironment({ config, lightsOn }: { config: SceneConfig; lightsOn: boolean }) {
  // if (import.meta.env.DEV) {
  //   return <SceneEnvironmentDebug key={config.modelUrl} config={config} lightsOn={lightsOn} />;
  // }

  if (import.meta.env.DEV) {
    return <SceneEnvironmentLive key={config.modelUrl} config={config} lightsOn={lightsOn} />;
  }

  return (
    <SceneEnvironmentView
      files={config.environment}
      height={config.skyHeight}
      radius={config.skyRadius}
      scale={groundScale}
      lightsOn={lightsOn}
      baseIntensity={clampEnvIntensity(config.environmentIntensity)}
    />
  );
}
