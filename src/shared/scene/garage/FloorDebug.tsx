import { useMemo, type ReactElement } from "react";
import type { MeshStandardMaterial } from "three";
import { ConcreteFloorPreview } from "./ConcreteFloorPreview";
import { useFloorControls } from "./useFloorControls";
import { useFloorMaterialSettings } from "./useFloorMaterialSettings";

export function FloorDebug({ materials }: { materials: readonly MeshStandardMaterial[] }): ReactElement | null {
  const [marbleRoughness, marbleMetalness] = useMemo(
    () => [materials[0]?.roughness ?? 1, materials[0]?.metalness ?? 0],
    [materials],
  );
  const { surface, settings } = useFloorControls(marbleRoughness, marbleMetalness);
  useFloorMaterialSettings(materials, settings, surface === "marble");

  return surface === "concrete" ? <ConcreteFloorPreview materials={materials} settings={settings} /> : null;
}
