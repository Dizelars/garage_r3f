import { useEffect, useLayoutEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import type { MeshStandardMaterial } from "three";
import { applyConcreteUv, loadConcreteFloorMaps, type ConcreteFloorMaps } from "./concreteFloorMaps";
import { concreteFloorPreset, type ConcreteFloorSettings } from "./concreteFloorPreset";
import { useFloorMaterialSettings } from "./useFloorMaterialSettings";

function getMaterialMaps(material: MeshStandardMaterial): Pick<MeshStandardMaterial, keyof ConcreteFloorMaps> {
  const { map, normalMap, roughnessMap, metalnessMap, aoMap, bumpMap } = material;
  return { map, normalMap, roughnessMap, metalnessMap, aoMap, bumpMap };
}

export function ConcreteFloorPreview({ materials, settings }: {
  materials: readonly MeshStandardMaterial[];
  settings: ConcreteFloorSettings;
}): null {
  const anisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
  const [maps, setMaps] = useState<ConcreteFloorMaps | null>(null);
  const {
    repeatU, repeatV, offsetU, offsetV, rotation, relief,
    useRoughnessMap, useMetalnessMap, aoStrength, heightStrength,
  } = settings;

  useFloorMaterialSettings(materials, settings, maps !== null);

  useEffect(() => {
    let active = true;
    const request = loadConcreteFloorMaps(anisotropy, import.meta.env.DEV ? undefined : concreteFloorPreset.maps);

    void request.ready.then((loadedMaps) => {
      if (active) {
        setMaps(loadedMaps);
      }
    }, (error: unknown) => {
      request.dispose();
      if (active) {
        console.warn("Не удалось применить бетон. Оставлено исходное покрытие пола.", error);
      }
    });

    return () => {
      active = false;
      request.dispose();
    };
  }, [anisotropy]);

  useLayoutEffect(() => {
    if (maps) {
      applyConcreteUv(maps, { repeatU, repeatV, offsetU, offsetV, rotation });
    }
  }, [maps, offsetU, offsetV, repeatU, repeatV, rotation]);

  useLayoutEffect(() => {
    if (!maps) {
      return;
    }

    const originals = materials.map((material) => getMaterialMaps(material));
    const activeMaps = {
      map: maps.map,
      aoMap: maps.aoMap,
      roughnessMap: useRoughnessMap ? maps.roughnessMap : null,
      metalnessMap: useMetalnessMap ? maps.metalnessMap : null,
      normalMap: relief === "normal" ? maps.normalMap : null,
      // Three.js uses bump mapping only when no normal map is bound.
      bumpMap: relief === "height" ? maps.bumpMap : null,
    };

    materials.forEach((material) => {
      Object.assign(material, activeMaps);
      material.needsUpdate = true;
    });

    return () => {
      materials.forEach((material, index) => {
        Object.assign(material, originals[index]);
        material.needsUpdate = true;
      });
    };
  }, [maps, materials, relief, useMetalnessMap, useRoughnessMap]);

  useLayoutEffect(() => {
    if (!maps) {
      return;
    }

    const originals = materials.map(({ aoMapIntensity, bumpScale }) => ({ aoMapIntensity, bumpScale }));
    materials.forEach((material) => {
      material.aoMapIntensity = aoStrength;
      material.bumpScale = heightStrength;
    });

    return () => {
      materials.forEach((material, index) => {
        Object.assign(material, originals[index]);
      });
    };
  }, [aoStrength, heightStrength, maps, materials]);

  return null;
}
