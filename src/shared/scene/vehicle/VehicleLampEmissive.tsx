import { useMemo, useRef, type ReactElement } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, MeshStandardMaterial, type Material, type Object3D } from "three";
import { lightFadeSeconds } from "../garage/garageTune";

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
 * Гасит emissive фар/стопов при включённом свете гаража (lightsOn),
 * включает обратно в тёмном режиме — синхронно с лучами фар.
 */
export function VehicleLampEmissive({
  model,
  materialNames,
  lightsOn,
}: {
  model: Object3D;
  materialNames: string[];
  lightsOn: boolean;
}): ReactElement | null {
  const lamps = useMemo(
    () => (materialNames.length > 0 ? collectLampMaterials(model, materialNames) : []),
    [model, materialNames],
  );
  const fade = useRef(lightsOn ? 0 : 1);
  const lightsOnRef = useRef(lightsOn);
  lightsOnRef.current = lightsOn;

  useFrame((_, delta) => {
    if (lamps.length === 0) {
      return;
    }
    const destination = lightsOnRef.current ? 0 : 1;
    const distance = destination - fade.current;
    if (distance !== 0) {
      const step = delta / lightFadeSeconds;
      fade.current = Math.abs(distance) <= step
        ? destination
        : fade.current + Math.sign(distance) * step;
    }
    const level = fade.current;
    for (const lamp of lamps) {
      lamp.material.emissiveIntensity = lamp.emissiveOn * level;
    }
  });

  return null;
}
