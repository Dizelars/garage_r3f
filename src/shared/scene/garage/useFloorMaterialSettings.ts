import { useLayoutEffect } from "react";
import { Color, type MeshStandardMaterial } from "three";
import type { FloorMaterialSettings } from "./concreteFloorPreset";

export function useFloorMaterialSettings(
  materials: readonly MeshStandardMaterial[],
  { tint, roughness, metalness, normalStrength, flipNormalY }: FloorMaterialSettings,
  enabled: boolean,
): void {
  useLayoutEffect(() => {
    if (!enabled) {
      return;
    }

    const tintColor = new Color(tint);
    const restore = materials.map((material) => {
      const baseRoughness = material.roughness;
      const baseMetalness = material.metalness;
      const baseColor = material.color.clone();
      const baseNormalScale = material.normalScale.clone();

      material.roughness = roughness;
      material.metalness = metalness;
      material.color.multiply(tintColor);
      material.normalScale.multiplyScalar(normalStrength);
      if (flipNormalY) {
        material.normalScale.y *= -1;
      }

      return () => {
        material.roughness = baseRoughness;
        material.metalness = baseMetalness;
        material.color.copy(baseColor);
        material.normalScale.copy(baseNormalScale);
      };
    });

    return () => {
      restore.forEach((reset) => reset());
    };
  }, [enabled, flipNormalY, materials, metalness, normalStrength, roughness, tint]);
}
