import type { FloorConfig, SceneConfig } from "entities/model/types";

const draco = "/draco/";
// const garage = "/environmentMaps/jpg/garage.jpg";
const new_garage = "/environmentMaps/jpg/garage_logo_new.jpg";

function floor(
  tileMeters: number,
  slabs: number,
  normalScale: [number, number],
): FloorConfig {
  return {
    radius: 14,
    textureSize: 1024,
    tileMeters,
    slabs,
    y: 0.003,
    normalScale,
  };
}

const garageSky = {
  environment: new_garage,
  skyHeight: 2.5,
  skyRadius: 20,
  skyResolution: 17,
  environmentIntensity: 0.8,
  toneMappingExposure: 1.4,
  bloomEnabled: true,
  glow: 0.01,
  draco,
  reflection: null,
} as const;

export const sceneConfigs: Record<string, SceneConfig> = {
  moto: {
    ...garageSky,
    modelUrl: "models/moto/moto.gltf",
    modelScale: 1.1,
    modelPosition: [0, 0, 0],
    modelRotationY: -3.14,
    skyHeight: 2,
    skyRadius: 14,
    minDistance: 3.5,
    floor: {
      ...floor(6, 12, [0.5, 0.5]),
      parkingOutline: {
        width: 1.4,
        height: 2.5,
        text: "Мотопатруль",
        color: "#f7a808",
      },
    },
  },
  velo: {
    ...garageSky,
    modelUrl: "models/velo/bicycle.gltf",
    modelScale: 1.4,
    modelPosition: [0, 0, 0],
    modelRotationY: 0,
    minDistance: 2.5,
    floor: {
      ...floor(6, 12, [0.5, 0.5]),
      parkingOutline: {
        width: 1,
        height: 2,
        text: "Велопатруль",
        color: "#f7a808",
      },
    },
    // interestPoints: [
    //   {
    //     id: "сases",
    //     title: "Кофры",
    //     description: "Ремонтный комплект для велосипеда и Аптечка",
    //     position: [0, 0.38, -0.23],
    //   },
    // ],
  },
  bus: {
    ...garageSky,
    modelUrl: "models/bus/bus.gltf",
    modelScale: 2.5,
    modelPosition: [0, 0, 0],
    modelRotationY: 0,
    minDistance: 4.5,
    floor: {
      ...floor(6, 12, [0.5, 0.5]),
      parkingOutline: {
        width: 2.5,
        height: 6,
        text: "Мобильный ситуационный центр",
        color: "#f7a808",
      },
    },
    // interestPoints: [
    //   {
    //     id: "сamera_extension",
    //     title: "Камера на задней пристройке",
    //     description: "Цифровая телескопическая система",
    //     position: [0.2, 0.42, -1.28],
    //   },
    //   {
    //     id: "television_inspection_cameras",
    //     title: "Камеры по периметру",
    //     description: "Камеры телеобзора",
    //     position: [0.26, 0.55, 0],
    //   },
    //   {
    //     id: "thermal_camera",
    //     title: "Камера над лобовым",
    //     description: "Тепловизор",
    //     position: [0.1, 0.53, 0.93],
    //   },
    //   {
    //     id: "telecommunications_equipment",
    //     title: "Телекоммуникационное оборудование",
    //     description: "Комплекс аппаратных средств и сетевых систем, который обеспечивает сбор, передачу и обработку информации с улиц города в единый ситуационный центр",
    //     position: [0.06, 0.61, 0.45],
    //   },
    // ],
  },
  moskvich: {
    ...garageSky,
    modelUrl: "models/moskvich/moskvich.gltf",
    modelScale: 1.4,
    modelPosition: [0, 0, 0],
    modelRotationY: 0,
    minDistance: 3.5,
    floor: {
      ...floor(6, 12, [0.5, 0.5]),
      parkingOutline: {
        width: 1.4,
        height: 2.5,
        text: "Служба помощи",
        color: "#f7a808",
      },
    },
  },
  pickup: {
    ...garageSky,
    // modelUrl: "models/pickup/untitled.gltf",
    // modelUrl: "models/pickup_anim/Pickup.gltf",
    modelUrl: "models/pickup_anim_2/Pickup.gltf",
    animated: true,
    beacons: true,
    modelScale: 1.2,
    modelPosition: [0, 0, 0],
    modelRotationY: Math.PI,
    skyResolution: 32,
    minDistance: 2,
    floor: {
      ...floor(6, 12, [0.5, 0.5]),
      parkingOutline: {
        width: 1.4,
        height: 2.5,
        text: "Дорожный патруль",
        color: "#f7a808",
      },
    },
    // Локальные сокеты (нос ≈ -Z). Позицию/поворот/scale — MoveableItem в Leva «Фары.Левая/Правая».
    headlights: {
      lampMaterials: [
        "Авто_атлас_свет.003",
        "Авто_атлас_свет.004",
        "Авто_атлас_свет.005",
        "Фонарь_задний.001",
      ],
      beams: [
        {
          position: [-0.227, 0.356, -0.736],
          target: [0.05, -0.36, -4.5],
          rotation: [0, 0, 0],
          scale: 1,
          radiusTop: 0.03,
          radiusBottom: 3,
          intensity: 50,
          distance: 10,
          angle: 0.3,
          penumbra: 0.3,
          opacity: 0.05,
          attenuation: 5,
          anglePower: 2.5,
          color: "#cfe8ff",
        },
        {
          position: [0.23, 0.36, -0.74],
          target: [-0.05, -0.36, -4.5],
          rotation: [0, 0, 0],
          scale: 1,
          radiusTop: 0.03,
          radiusBottom: 3,
          intensity: 50,
          distance: 10,
          angle: 0.3,
          penumbra: 0.3,
          opacity: 0.05,
          attenuation: 5,
          anglePower: 2.5,
          color: "#cfe8ff",
        },
      ],
    },
    interestPoints: [
      {
        id: "roof_screen",
        title: "Экран на крыше",
        description: "Табло отображения информации",
        position: [0, 0.68, 0.73],
        camera: {
          position: [1.7, 1.6, -1.85],
          target: [0, 0.82, -0.88],
        },
      },
      {
        id: "winch",
        title: "Лебедка",
        description: "Тяговое устройство, предназначенное для самостоятельного вытаскивания застрявшего автомобиля и буксировки техники",
        position: [-0.06, 0.19, -0.89],
        camera: {
          position: [0.85, 0.72, 2.45],
          target: [0.07, 0.23, 1.07],
        },
      },
      {
        id: "flashing_beacons",
        title: "Проблесковые маячки",
        description: "Служит для предупреждения других участников движения об опасности и обозначения дорожных или коммунальных работ",
        position: [-0.02, 0.65, 0.07],
        camera: {
          position: [1.75, 1.4, 1.05],
          target: [0.02, 0.78, -0.08],
        },
      },
    ],
  },
  kamaz: {
    ...garageSky,
    modelUrl: "models/kamaz/kamaz.gltf",
    modelScale: 2.5,
    modelPosition: [0, 0, 0],
    modelRotationY: -0.02,
    toneMappingExposure: 2,
    minDistance: 3.5,
    floor: {
      ...floor(6, 12, [0.5, 0.5]),
      parkingOutline: {
        width: 2,
        height: 4,
        text: "Дорожный патруль",
        color: "#f7a808",
      },
    },
  },
  kater: {
    ...garageSky,
    modelUrl: "models/kater/kater.gltf",
    environment: "/environmentMaps/jpg/dok_kater.jpg",
    modelScale: 1,
    modelPosition: [0, -0.44, 0.18],
    modelRotationY: 0,
    metalness: 1.5,
    skyHeight: 2,
    skyRadius: 14,
    minDistance: 4.5,
    floor: null,
    reflection: {
      mirrorY: 0.001,
      strength: 0.2,
      scale: 0.3,
    },
    // interestPoints: [
    //   {
    //     id: "audible_warn_system",
    //     title: "Сигнальная громкоговорящая установка",
    //     description: "Подача звуковых и световых сигналов для привлечения внимания других судов, катеров, гидроциклов и пловцов",
    //     position: [0.02, 0.86, -0.08],
    //   },
    // ],
  },
};
