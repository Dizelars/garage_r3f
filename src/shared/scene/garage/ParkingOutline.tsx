import { useMemo, useState, type ReactElement } from "react";
import { Text } from "@react-three/drei";
import type { Mesh } from "three";
import moscowSans from "/fonts/MoscowSansRegular.ttf?url";
import type { ParkingOutlineConfig } from "entities/model/types";
import { createParkingOutlineShapes } from "./parkingOutlineShapes";

const lineWidthRatio = 0.03;
const maxLabelRatio = 1;
const floorOffset = 0.00015;
const paintLift = 0.00005;

export function ParkingOutline({ width, height, text, color }: ParkingOutlineConfig): ReactElement {
  const label = text.trim().replace(/\s+/g, " ");
  const [labelWidth, setLabelWidth] = useState(0);
  const lineWidth = Math.min(width, height) * lineWidthRatio;
  const fontScale = Math.min(lineWidth * 4, (height * maxLabelRatio) / (labelWidth || 1));
  const textGap = label ? labelWidth * fontScale + 2 * lineWidth : 0;
  const shapes = useMemo(
    () => createParkingOutlineShapes(width, height, lineWidth, textGap),
    [width, height, lineWidth, textGap],
  );

  function measureLabel(mesh: Mesh): void {
    const bounds = mesh.geometry.boundingBox;
    if (bounds) {
      setLabelWidth(bounds.max.x - bounds.min.x);
    }
  }

  return (
    <group rotation-x={-Math.PI / 2} position-y={floorOffset} visible={!label || labelWidth > 0}>
      <mesh renderOrder={1} position-z={paintLift}>
        <shapeGeometry args={[shapes]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.4}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>
      {label ? (
        <Text
          font={moscowSans}
          fontSize={1}
          scale={fontScale}
          whiteSpace="nowrap"
          position={[(width - lineWidth) / 2, 0, paintLift]}
          rotation-z={Math.PI / 2}
          strokeWidth="2%"
          strokeColor={color}
          renderOrder={2}
          onSync={measureLabel}
        >
          {label}
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.65}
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
