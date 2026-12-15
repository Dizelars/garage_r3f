import type { Vector3Tuple } from "three";

export type GarageToolPlace = {
  id: string;
  label: string;
  url: string;
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  scale: number;
};

const toolUrl = (folder: string): string => `models/tools/${folder}/scene.gltf`;

export const garageTools: readonly GarageToolPlace[] = [
  {
    id: "merkle_optimig",
    label: "MerkleOptimig",
    url: toolUrl("merkle_optimig"),
    position: [2.439, 0.411, -0.873],
    rotation: [-Math.PI, -0.526335, -Math.PI],
    scale: 0.002,
  },
  {
    id: "engine_crane",
    label: "EngineCrane",
    url: toolUrl("engine_crane"),
    position: [2.03, 1.099, -6.185],
    rotation: [0, -0.890852, 0],
    scale: 0.02,
  },
  {
    id: "tool_chest",
    label: "ToolChest",
    url: toolUrl("tool_chest"),
    position: [2.564, 0.407, -0.189],
    rotation: [-Math.PI, -0.016663, -Math.PI],
    scale: 0.35,
  },
  {
    id: "welding_machine",
    label: "WeldingMachine",
    url: toolUrl("welding_machine"),
    position: [2.558, 0.645, -0.024],
    rotation: [Math.PI, -1.116141, Math.PI],
    scale: 0.4,
  },
  {
    id: "whiteboard_low_poly",
    label: "Whiteboard",
    url: toolUrl("whiteboard_low_poly"),
    position: [2.757, 1.436, -1.693],
    rotation: [0, -Math.PI / 2, 0],
    scale: 0.6,
  },
  {
    id: "low_poly_sofa",
    label: "Sofa",
    url: toolUrl("low_poly_sofa"),
    position: [-2.143, 0.477, 2.61],
    rotation: [0, 0.689911, 0],
    scale: 0.8,
  },
  {
    id: "metal_and_glass_coffee_table",
    label: "CoffeeTable",
    url: toolUrl("metal_and_glass_coffee_table"),
    position: [-1.71, 0.175, 2.264],
    rotation: [0, -0.874707, 0],
    scale: 0.0003,
  },
];
