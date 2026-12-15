import { useMemo, useRef, useState, type ReactElement } from "react";
import { useFrame } from "@react-three/fiber";
import { SpotLight } from "@react-three/drei";
import { button, useControls } from "leva";
import { Object3D, type SpotLight as SpotLightImpl, type Vector3Tuple } from "three";
import { MoveableItem } from "components/helpers/MoveableItem";
import type { HeadlightBeamConfig, HeadlightsConfig, Vec3 } from "entities/model/types";
import { copyJson, round } from "../debug/copyJson";
import { lightFadeSeconds } from "../garage/garageTune";

const defaultAngle = 0.3;
const defaultPenumbra = 0.3;
const defaultIntensity = 50;
const defaultDistance = 10;
const defaultOpacity = 0.05;
const defaultAttenuation = 5;
const defaultAnglePower = 2.5;
const defaultColor = "#cfe8ff";
const defaultRadiusTop = 0.03;
const defaultRadiusBottom = 3;
const defaultScale = 1;
const defaultRotation: Vec3 = [0, 0, 0];
const beamLabels = ["Левая", "Правая"] as const;

type VehicleHeadlightsProps = {
  lightsOn: boolean;
  headlights: HeadlightsConfig;
};

type BeamOptics = {
  angle: number;
  penumbra: number;
  intensity: number;
  distance: number;
  opacity: number;
  attenuation: number;
  anglePower: number;
  color: string;
  radiusTop: number;
  radiusBottom: number;
};

type BeamTune = BeamOptics & {
  position: Vec3;
  target: Vec3;
  rotation: Vec3;
  scale: number;
  label: string;
};

function resolveBeam(beam: HeadlightBeamConfig, index: number): BeamTune {
  return {
    position: beam.position,
    target: beam.target,
    rotation: beam.rotation ?? defaultRotation,
    scale: beam.scale ?? defaultScale,
    angle: beam.angle ?? defaultAngle,
    penumbra: beam.penumbra ?? defaultPenumbra,
    intensity: beam.intensity ?? defaultIntensity,
    distance: beam.distance ?? defaultDistance,
    opacity: beam.opacity ?? defaultOpacity,
    attenuation: beam.attenuation ?? defaultAttenuation,
    anglePower: beam.anglePower ?? defaultAnglePower,
    color: beam.color ?? defaultColor,
    radiusTop: beam.radiusTop ?? defaultRadiusTop,
    radiusBottom: beam.radiusBottom ?? defaultRadiusBottom,
    label: beamLabels[index] ?? `Луч ${index + 1}`,
  };
}

function HeadlightBeamLight({
  tune,
  optics,
  level,
  editing,
}: {
  tune: BeamTune;
  optics: BeamOptics;
  level: number;
  editing: boolean;
}): ReactElement {
  const [aimTarget] = useState(() => new Object3D());
  const lightRef = useRef<SpotLightImpl>(null);
  const intensity = optics.intensity * level;
  const opacity = optics.opacity * level;
  const active = level > 0.001;

  useFrame(() => {
    lightRef.current?.target.updateMatrixWorld();
  });

  return (
    <group visible={active || editing}>
      <primitive object={aimTarget} position={tune.target} />
      <SpotLight
        ref={lightRef}
        position={[0, 0, 0]}
        target={aimTarget}
        color={optics.color}
        intensity={intensity}
        distance={optics.distance}
        angle={optics.angle}
        penumbra={optics.penumbra}
        decay={2}
        castShadow={false}
        volumetric
        opacity={opacity}
        attenuation={optics.attenuation}
        anglePower={optics.anglePower}
        radiusTop={optics.radiusTop}
        radiusBottom={optics.radiusBottom}
      />
    </group>
  );
}

function HeadlightBeam({
  tune,
  optics,
  level,
  movable,
}: {
  tune: BeamTune;
  optics: BeamOptics;
  level: number;
  movable: boolean;
}): ReactElement {
  if (movable) {
    return (
      <MoveableItem
        path={`Фары.${tune.label}`}
        position={tune.position as Vector3Tuple}
        rotation={tune.rotation as Vector3Tuple}
        scale={tune.scale}
      >
        {(editing) => (
          <HeadlightBeamLight tune={tune} optics={optics} level={level} editing={editing} />
        )}
      </MoveableItem>
    );
  }

  return (
    <group
      position={tune.position as Vector3Tuple}
      rotation={tune.rotation as Vector3Tuple}
      scale={tune.scale}
    >
      <HeadlightBeamLight tune={tune} optics={optics} level={level} editing={false} />
    </group>
  );
}

function useHeadlightFade(lightsOn: boolean): number {
  const fade = useRef(lightsOn ? 0 : 1);
  const lightsOnRef = useRef(lightsOn);
  lightsOnRef.current = lightsOn;
  const [level, setLevel] = useState(fade.current);

  useFrame((_, delta) => {
    // Фары горят, когда гараж выключен.
    const destination = lightsOnRef.current ? 0 : 1;
    const distance = destination - fade.current;
    if (distance === 0) {
      return;
    }
    const step = delta / lightFadeSeconds;
    fade.current = Math.abs(distance) <= step
      ? destination
      : fade.current + Math.sign(distance) * step;
    setLevel(fade.current);
  });

  return level;
}

function VehicleHeadlightsView({
  lightsOn,
  beams,
  optics,
  movable,
}: {
  lightsOn: boolean;
  beams: BeamTune[];
  optics: BeamOptics;
  movable: boolean;
}): ReactElement {
  const level = useHeadlightFade(lightsOn);

  return (
    <group>
      {beams.map((beam) => (
        <HeadlightBeam
          key={beam.label}
          tune={beam}
          optics={optics}
          level={level}
          movable={movable}
        />
      ))}
    </group>
  );
}

function VehicleHeadlightsLive({
  lightsOn,
  headlights,
}: VehicleHeadlightsProps): ReactElement {
  const baseBeams = useMemo(
    () => headlights.beams.map(resolveBeam),
    [headlights.beams],
  );
  const sample = baseBeams[0];

  const values = useControls("Фары.Общее", {
    "интенсивность": { value: sample.intensity, min: 0, max: 80, step: 0.5 },
    "угол": { value: sample.angle, min: 0.05, max: 1.2, step: 0.01 },
    "penumbra": { value: sample.penumbra, min: 0, max: 1, step: 0.01 },
    "дистанция": { value: sample.distance, min: 1, max: 20, step: 0.1 },
    "opacity луча": { value: sample.opacity, min: 0, max: 1, step: 0.01 },
    "attenuation": { value: sample.attenuation, min: 0.5, max: 20, step: 0.1 },
    "anglePower": { value: sample.anglePower, min: 1, max: 20, step: 0.1 },
    "радиус у фары": { value: sample.radiusTop, min: 0.001, max: 0.5, step: 0.001 },
    "радиус у пятна": { value: sample.radiusBottom, min: 0.05, max: 8, step: 0.01 },
    "цвет": sample.color,
    "L цель (лок.)": { value: [...baseBeams[0].target] as Vec3, step: 0.01 },
    "R цель (лок.)": {
      value: [...(baseBeams[1] ?? baseBeams[0]).target] as Vec3,
      step: 0.01,
    },
    "копировать оптику": button((get) => {
      copyJson("фары.оптика", {
        intensity: round(get("Фары.Общее.интенсивность") as number),
        distance: round(get("Фары.Общее.дистанция") as number),
        angle: round(get("Фары.Общее.угол") as number),
        penumbra: round(get("Фары.Общее.penumbra") as number),
        opacity: round(get("Фары.Общее.opacity луча") as number),
        attenuation: round(get("Фары.Общее.attenuation") as number),
        anglePower: round(get("Фары.Общее.anglePower") as number),
        radiusTop: round(get("Фары.Общее.радиус у фары") as number),
        radiusBottom: round(get("Фары.Общее.радиус у пятна") as number),
        color: get("Фары.Общее.цвет") as string,
        leftTarget: get("Фары.Общее.L цель (лок.)") as Vec3,
        rightTarget: get("Фары.Общее.R цель (лок.)") as Vec3,
      });
    }),
  }, { collapsed: false });

  const optics = useMemo((): BeamOptics => ({
    intensity: values["интенсивность"],
    angle: values["угол"],
    penumbra: values.penumbra,
    distance: values["дистанция"],
    opacity: values["opacity луча"],
    attenuation: values.attenuation,
    anglePower: values.anglePower,
    color: values["цвет"],
    radiusTop: values["радиус у фары"],
    radiusBottom: values["радиус у пятна"],
  }), [values]);

  const beams = useMemo((): BeamTune[] => baseBeams.map((beam, index) => ({
    ...beam,
    target: (index === 0 ? values["L цель (лок.)"] : values["R цель (лок.)"]) as Vec3,
  })), [baseBeams, values]);

  return (
    <VehicleHeadlightsView
      lightsOn={lightsOn}
      beams={beams}
      optics={optics}
      movable
    />
  );
}

export function VehicleHeadlights({
  lightsOn,
  headlights,
}: VehicleHeadlightsProps): ReactElement | null {
  if (headlights.beams.length === 0) {
    return null;
  }

  if (import.meta.env.DEV) {
    return <VehicleHeadlightsLive lightsOn={lightsOn} headlights={headlights} />;
  }

  const beams = headlights.beams.map(resolveBeam);
  const optics: BeamOptics = {
    intensity: beams[0].intensity,
    angle: beams[0].angle,
    penumbra: beams[0].penumbra,
    distance: beams[0].distance,
    opacity: beams[0].opacity,
    attenuation: beams[0].attenuation,
    anglePower: beams[0].anglePower,
    color: beams[0].color,
    radiusTop: beams[0].radiusTop,
    radiusBottom: beams[0].radiusBottom,
  };

  return (
    <VehicleHeadlightsView
      lightsOn={lightsOn}
      beams={beams}
      optics={optics}
      movable={false}
    />
  );
}
