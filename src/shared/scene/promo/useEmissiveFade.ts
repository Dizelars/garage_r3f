import { useFrame } from "@react-three/fiber";
import { MathUtils, type MeshStandardMaterial } from "three";

const settleEpsilon = 0.001;

export function useEmissiveFade(
  material: MeshStandardMaterial,
  active: boolean,
  intensity: number,
  damping: number,
): void {
  useFrame((_, delta) => {
    const target = active ? intensity : 0;
    if (material.emissiveIntensity === target) {
      return;
    }
    const next = MathUtils.damp(material.emissiveIntensity, target, damping, delta);
    material.emissiveIntensity = Math.abs(next - target) < settleEpsilon ? target : next;
  });
}
