export type FloorMaterialSettings = {
  tint: string;
  roughness: number;
  metalness: number;
  normalStrength: number;
  flipNormalY: boolean;
};

export type FloorUvSettings = {
  repeatU: number;
  repeatV: number;
  offsetU: number;
  offsetV: number;
  rotation: number;
};

type ConcreteMapSettings = {
  useRoughnessMap: boolean;
  useMetalnessMap: boolean;
  aoStrength: number;
  relief: "normal" | "height";
  heightStrength: number;
};

export type ConcreteFloorSettings = FloorMaterialSettings & FloorUvSettings & ConcreteMapSettings;

export const concreteFloorPreset = {
  surface: "concrete",
  material: {
    tint: "#e2e2e2",
    roughness: 1,
    metalness: 1,
    normalStrength: 1,
    flipNormalY: true,
  },
  uv: {
    repeatU: 3,
    repeatV: 6,
    offsetU: 1,
    offsetV: 0,
    rotation: 0,
  },
  maps: {
    useRoughnessMap: false,
    useMetalnessMap: false,
    aoStrength: 1,
    relief: "normal",
    heightStrength: 0.05,
  },
} satisfies { surface: "concrete"; material: FloorMaterialSettings; uv: FloorUvSettings; maps: ConcreteMapSettings };

export const concreteFloorSettings: ConcreteFloorSettings = {
  ...concreteFloorPreset.material,
  ...concreteFloorPreset.uv,
  ...concreteFloorPreset.maps,
};
