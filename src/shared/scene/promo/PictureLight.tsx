import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Color,
  MeshStandardMaterial,
  Object3D,
  type SpotLight,
  type Vector3Tuple,
} from "three";
import { getGarageLightLevel } from "shared/scene/lights/sceneLightMaster";
import { Strut } from "./components/Strut";
import {
  lampAngle,
  lampBarRadius,
  lampColor,
  lampDecay,
  lampDistance,
  lampGlow,
  lampGlowColor,
  lampIntensity,
  lampLightColor,
  lampMountSize,
  lampPenumbra,
  lampReach,
  lampRise,
  lampStrutRadius,
} from "./promoFrameConfig";

const barSegments = 16;
const jointReachRatio = 0.45;
const strutSpreadRatio = 0.22;
const glowLengthRatio = 0.94;
const glowWidthRatio = 1.2;
const lightDrop = 0.01;

type LampLayout = {
  bar: Vector3Tuple;
  joint: Vector3Tuple;
  stemStart: Vector3Tuple;
  leftEnd: Vector3Tuple;
  rightEnd: Vector3Tuple;
  glowY: number;
  lightY: number;
};

function getLampLayout(barLength: number, reach: number, rise: number): LampLayout {
  const spread = barLength * strutSpreadRatio;
  return {
    bar: [0, rise, reach],
    joint: [0, rise, reach * jointReachRatio],
    stemStart: [0, 0, lampMountSize[2]],
    leftEnd: [-spread, rise, reach],
    rightEnd: [spread, rise, reach],
    glowY: rise - lampBarRadius - 0.0005,
    lightY: rise - lampBarRadius - lightDrop,
  };
}

/**
 * Начало координат — крепление на стене; `aim` задаётся в том же локальном пространстве.
 */
export function PictureLight({
  barLength,
  aim,
  position,
  reach = lampReach,
  rise = lampRise,
  on = true,
  intensity = lampIntensity,
  distance = lampDistance,
  glow = lampGlow,
  color = lampLightColor,
}: {
  barLength: number;
  aim: Vector3Tuple;
  position?: Vector3Tuple;
  reach?: number;
  rise?: number;
  on?: boolean;
  intensity?: number;
  distance?: number;
  glow?: number;
  color?: string;
}) {
  const [aimTarget] = useState(() => new Object3D());
  const lightRef = useRef<SpotLight>(null);
  const layout = useMemo(() => getLampLayout(barLength, reach, rise), [barLength, reach, rise]);
  const bodyMaterial = useMemo(() => new MeshStandardMaterial({
    color: lampColor,
    roughness: 0.35,
    metalness: 0.6,
  }), []);
  const glowMaterial = useMemo(() => new MeshStandardMaterial({
    color: new Color(0, 0, 0),
    emissive: lampGlowColor,
    toneMapped: false,
  }), []);

  useFrame(() => {
    const level = (on ? 1 : 0) * getGarageLightLevel();
    glowMaterial.emissiveIntensity = glow * level;
    const light = lightRef.current;
    if (light) {
      light.intensity = intensity * level;
    }
  });

  useEffect(() => {
    return () => {
      bodyMaterial.dispose();
      glowMaterial.dispose();
    };
  }, [bodyMaterial, glowMaterial]);

  return (
    <group position={position}>
      <mesh position={[0, 0, lampMountSize[2] / 2]} material={bodyMaterial}>
        <boxGeometry args={lampMountSize} />
      </mesh>
      <Strut from={layout.stemStart} to={layout.joint} radius={lampStrutRadius} material={bodyMaterial} />
      <Strut from={layout.joint} to={layout.leftEnd} radius={lampStrutRadius} material={bodyMaterial} />
      <Strut from={layout.joint} to={layout.rightEnd} radius={lampStrutRadius} material={bodyMaterial} />
      <mesh position={layout.bar} rotation={[0, 0, Math.PI / 2]} material={bodyMaterial}>
        <cylinderGeometry args={[lampBarRadius, lampBarRadius, barLength, barSegments]} />
      </mesh>
      <mesh
        position={[0, layout.glowY, reach]}
        rotation={[Math.PI / 2, 0, 0]}
        material={glowMaterial}
      >
        <planeGeometry args={[barLength * glowLengthRatio, lampBarRadius * glowWidthRatio]} />
      </mesh>
      <primitive object={aimTarget} position={aim} />
      <spotLight
        ref={lightRef}
        position={[0, layout.lightY, reach]}
        target={aimTarget}
        color={color}
        intensity={0}
        angle={lampAngle}
        penumbra={lampPenumbra}
        decay={lampDecay}
        distance={distance}
      />
    </group>
  );
}
