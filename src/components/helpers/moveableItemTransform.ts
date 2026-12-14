import { Euler, MathUtils, Quaternion, Vector3, type Matrix4, type Vector3Tuple } from "three";

const unitScale = new Vector3(1, 1, 1);

export function toDegrees([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.radToDeg(x), MathUtils.radToDeg(y), MathUtils.radToDeg(z)];
}

export function toRadians([x, y, z]: Vector3Tuple): Vector3Tuple {
  return [MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z)];
}

export function setLocalTransform(matrix: Matrix4, position: Vector3Tuple, rotation: Vector3Tuple): void {
  const orientation = new Quaternion().setFromEuler(new Euler(...rotation));
  matrix.compose(new Vector3(...position), orientation, unitScale);
}

export function getLocalTransform(matrix: Matrix4): { position: Vector3Tuple; rotation: Vector3Tuple } {
  const position = new Vector3();
  const orientation = new Quaternion();
  matrix.decompose(position, orientation, new Vector3());
  const rotation = new Euler().setFromQuaternion(orientation);

  return { position: position.toArray(), rotation: [rotation.x, rotation.y, rotation.z] };
}
