import { useMemo } from "react";
import type { Material, Vector3Tuple } from "three";
import { getStrutTransform } from "../utils/strut";

const strutSegments = 10;

export function Strut({
  from,
  to,
  radius,
  material,
}: {
  from: Vector3Tuple;
  to: Vector3Tuple;
  radius: number;
  material: Material;
}) {
  const { center, quaternion, length } = useMemo(() => getStrutTransform(from, to), [from, to]);

  return (
    <mesh position={center} quaternion={quaternion} material={material}>
      <cylinderGeometry args={[radius, radius, length, strutSegments]} />
    </mesh>
  );
}
