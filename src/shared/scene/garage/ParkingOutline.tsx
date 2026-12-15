import { useMemo, useRef, useState, type ReactElement } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { Color, type Mesh, type MeshStandardMaterial } from "three";
import moscowSans from "/fonts/MoscowSansRegular.ttf?url";
import type { ParkingOutlineConfig } from "entities/model/types";
import { envIntensityMax, envIntensityMin } from "../environment/SceneEnvironment";
import { lightFadeSeconds } from "./garageTune";
import { createParkingOutlineShapes } from "./parkingOutlineShapes";

const lineWidthRatio = 0.03;
const maxLabelRatio = 1;
const floorOffset = 0.00015;
const paintLift = 0.00005;
const shapeEmissiveOn = 0.4;
const textEmissiveOn = 0.65;
// Troika stroke — unlit; гасим до доли «свет выкл», как у env.
const lightsOffBrightness = envIntensityMin / envIntensityMax;

type TroikaText = Mesh & {
  color: Color | string | number;
  strokeColor: Color | string | number;
  material: MeshStandardMaterial;
};

export function ParkingOutline({
  width,
  height,
  text,
  color,
  lightsOn = true,
}: ParkingOutlineConfig & { lightsOn?: boolean }): ReactElement {
  const label = text.trim().replace(/\s+/g, " ");
  const [labelWidth, setLabelWidth] = useState(0);
  const lineWidth = Math.min(width, height) * lineWidthRatio;
  const fontScale = Math.min(lineWidth * 4, (height * maxLabelRatio) / (labelWidth || 1));
  const textGap = label ? labelWidth * fontScale + 2 * lineWidth : 0;
  const shapes = useMemo(
    () => createParkingOutlineShapes(width, height, lineWidth, textGap),
    [width, height, lineWidth, textGap],
  );
  const paintColor = useMemo(() => new Color(color), [color]);
  const fadedStroke = useMemo(() => new Color(), []);
  const shapeMaterial = useRef<MeshStandardMaterial>(null);
  const textMesh = useRef<TroikaText>(null);
  // Troika подменяет material на derived — правим только его.
  const textMaterial = useRef<MeshStandardMaterial | null>(null);
  const fade = useRef(lightsOn ? 1 : 0);
  const lightsOnRef = useRef(lightsOn);
  lightsOnRef.current = lightsOn;

  useFrame((_, delta) => {
    const destination = lightsOnRef.current ? 1 : 0;
    const distance = destination - fade.current;
    if (distance !== 0) {
      const step = delta / lightFadeSeconds;
      fade.current = Math.abs(distance) <= step
        ? destination
        : fade.current + Math.sign(distance) * step;
    }
    const level = fade.current;
    if (shapeMaterial.current) {
      shapeMaterial.current.emissiveIntensity = shapeEmissiveOn * level;
    }
    const derived = textMaterial.current;
    if (derived) {
      derived.emissiveIntensity = textEmissiveOn * level;
    }
    const troika = textMesh.current;
    if (troika) {
      const brightness = lightsOffBrightness + (1 - lightsOffBrightness) * level;
      fadedStroke.copy(paintColor).multiplyScalar(brightness);
      troika.strokeColor = fadedStroke;
    }
  });

  function onTextSync(mesh: Mesh): void {
    const bounds = mesh.geometry.boundingBox;
    if (bounds) {
      setLabelWidth(bounds.max.x - bounds.min.x);
    }
    textMaterial.current = mesh.material as MeshStandardMaterial;
  }

  return (
    <group rotation-x={-Math.PI / 2} position-y={floorOffset} visible={!label || labelWidth > 0}>
      <mesh renderOrder={1} position-z={paintLift}>
        <shapeGeometry args={[shapes]} />
        <meshStandardMaterial
          ref={shapeMaterial}
          color={color}
          emissive={color}
          emissiveIntensity={shapeEmissiveOn * fade.current}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>
      {label ? (
        <Text
          ref={textMesh}
          font={moscowSans}
          fontSize={1}
          scale={fontScale}
          whiteSpace="nowrap"
          position={[(width - lineWidth) / 2, 0, paintLift]}
          rotation-z={Math.PI / 2}
          strokeWidth="2%"
          strokeColor={color}
          renderOrder={2}
          onSync={onTextSync}
        >
          {label}
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={textEmissiveOn * fade.current}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
            polygonOffsetUnits={-2}
          />
        </Text>
      ) : null}
    </group>
  );
}
