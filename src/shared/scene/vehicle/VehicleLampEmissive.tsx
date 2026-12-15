import { useMemo, type ReactElement } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, MeshStandardMaterial, type Material, type Object3D } from "three";
import { getHeadlightLevel } from "../lights/sceneLightMaster";

type LampMat = {
  material: MeshStandardMaterial;
  emissiveOn: number;
};

function collectLampMaterials(root: Object3D, names: string[]): LampMat[] {
  const match = new Set(names);
  const found: LampMat[] = [];
  const replacements = new Map<MeshStandardMaterial, MeshStandardMaterial>();

  function replace(material: Material): Material {
    if (!(material instanceof MeshStandardMaterial) || !match.has(material.name)) {
      return material;
    }
    let cloned = replacements.get(material);
    if (!cloned) {
      // Клон, чтобы не трогать кэш useGLTF.
      cloned = material.clone();
      replacements.set(material, cloned);
      found.push({ material: cloned, emissiveOn: cloned.emissiveIntensity });
    }
    return cloned;
  }

  root.traverse((child) => {
    if (!(child instanceof Mesh)) {
      return;
    }
    if (Array.isArray(child.material)) {
      child.material = child.material.map(replace);
      return;
    }
    child.material = replace(child.material);
  });

  return found;
}

/**
 * Emissive фар/стопов зеркалит уровень фар: ярко в темноте, гаснет при светлом гараже.
 */
export function VehicleLampEmissive({
  model,
  materialNames,
}: {
  model: Object3D;
  materialNames: string[];
}): ReactElement | null {
  const lamps = useMemo(
    () => (materialNames.length > 0 ? collectLampMaterials(model, materialNames) : []),
    [model, materialNames],
  );

  useFrame(() => {
    if (lamps.length === 0) {
      return;
    }
    const level = getHeadlightLevel();
    for (const lamp of lamps) {
      lamp.material.emissiveIntensity = lamp.emissiveOn * level;
    }
  });

  return null;
}
