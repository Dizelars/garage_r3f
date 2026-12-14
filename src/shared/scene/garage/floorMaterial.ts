import { Mesh, MeshStandardMaterial, type BufferGeometry, type Material, type Object3D } from "three";
import { cloneFloorGeometry } from "./floorUv";

const floorMaterialName = "Ground";

export function prepareFloor(root: Object3D): {
  materials: MeshStandardMaterial[];
  surfaceY: number | null;
  dispose: () => void;
} {
  const materials = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  const geometries = new Map<BufferGeometry, BufferGeometry>();
  let surfaceY: number | null = null;

  function cloneIfFloor(material: Material): Material {
    if (!(material instanceof MeshStandardMaterial) || material.name !== floorMaterialName) {
      return material;
    }

    let clone = materials.get(material);
    if (!clone) {
      clone = material.clone();
      // Ground's packed map is used for roughness; the slider owns metalness.
      clone.metalnessMap = null;
      materials.set(material, clone);
    }
    return clone;
  }

  root.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }

    const source = Array.isArray(object.material) ? object.material : [object.material];
    const next = source.map(cloneIfFloor);
    if (next.every((material, index) => material === source[index])) {
      return;
    }

    const sourceGeometry = object.geometry;
    let geometry = geometries.get(sourceGeometry);
    if (!geometry) {
      geometry = cloneFloorGeometry(sourceGeometry);
      geometries.set(sourceGeometry, geometry);
    }

    object.geometry = geometry;
    object.material = Array.isArray(object.material) ? next : next[0];

    if (geometry.boundingBox && !geometry.boundingBox.isEmpty()) {
      object.updateWorldMatrix(true, false);
      const bounds = geometry.boundingBox.clone().applyMatrix4(object.matrixWorld);
      surfaceY = Math.max(surfaceY ?? -Infinity, bounds.max.y);
    }
  });

  return {
    materials: [...materials.values()],
    surfaceY,
    dispose: () => {
      materials.forEach((material) => material.dispose());
      geometries.forEach((geometry) => geometry.dispose());
    },
  };
}
