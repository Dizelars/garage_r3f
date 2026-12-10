import { Color, DoubleSide, MathUtils, Mesh, MeshBasicMaterial, type Object3D } from "three";

const faceName = "Led";
const faceDrop = 0.02;
const offColor = new Color("#555555");
const onColor = new Color("#ffffff");

export function createCeilingLampFace(): MeshBasicMaterial {
  return new MeshBasicMaterial({
    name: faceName,
    color: offColor,
    side: DoubleSide,
    toneMapped: false,
  });
}

export function attachCeilingLampFace(node: Object3D, face: MeshBasicMaterial): boolean {
  let attached = false;
  node.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return;
    }

    const materials = Array.isArray(child.material) ? child.material : [child.material];
    if (!materials.some((material) => material.name === faceName)) {
      return;
    }

    child.material = Array.isArray(child.material)
      ? materials.map((material) => material.name === faceName ? face : material)
      : face;
    if (child.userData.ledDropped !== true) {
      child.position.y -= faceDrop;
      child.userData.ledDropped = true;
    }
    attached = true;
  });
  return attached;
}

export function applyCeilingLampFace(face: MeshBasicMaterial, level: number, glow: number): void {
  face.color.copy(onColor).multiplyScalar(Math.max(glow, 0)).lerp(offColor, 1 - MathUtils.clamp(level, 0, 1));
}
