import { Quaternion, Vector3, type Vector3Tuple } from "three";

const cylinderAxis = new Vector3(0, 1, 0);

export type StrutTransform = {
  center: Vector3;
  quaternion: Quaternion;
  length: number;
};

export function getStrutTransform(from: Vector3Tuple, to: Vector3Tuple): StrutTransform {
  const start = new Vector3(...from);
  const end = new Vector3(...to);
  const direction = end.clone().sub(start);
  const length = direction.length();
  const center = start.add(end).multiplyScalar(0.5);
  const quaternion = new Quaternion().setFromUnitVectors(cylinderAxis, direction.normalize());
  return { center, quaternion, length };
}
