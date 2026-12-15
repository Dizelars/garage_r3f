import { button, folder, useControls } from "leva";
import { copyJson } from "shared/scene/debug/copyJson";
import {
  concreteFloorPreset,
  concreteFloorSettings,
  type ConcreteFloorSettings,
  type FloorMaterialSettings,
} from "./concreteFloorPreset";

const floorFolder = "Пол";
const surfacePath = `${floorFolder}.surface`;
const marblePath = `${floorFolder}.Мрамор`;
const concretePath = `${floorFolder}.Бетон (Poliigon)`;
const uvFolder = "Укладка";
const mapsFolder = "Карты бетона";

const { uv: uvDefaults, maps: mapDefaults } = concreteFloorPreset;

type FloorControls =
  | { surface: "marble"; settings: FloorMaterialSettings }
  | { surface: "concrete"; settings: ConcreteFloorSettings };

function getMarbleDefaults(roughness: number, metalness: number): FloorMaterialSettings {
  return { tint: "#ffffff", roughness, metalness, normalStrength: 1, flipNormalY: false };
}

function getMaterialSchema(defaults: FloorMaterialSettings) {
  return {
    tint: { label: "Оттенок", value: defaults.tint },
    roughness: { label: "Шероховатость", value: defaults.roughness, min: 0, max: 1, step: 0.01 },
    metalness: { label: "Металличность", value: defaults.metalness, min: 0, max: 1, step: 0.01 },
    normalStrength: { label: "Сила normal map", value: defaults.normalStrength, min: 0, max: 3, step: 0.01 },
    flipNormalY: { label: "Инвертировать normal Y", value: defaults.flipNormalY },
  };
}

function readSettings(get: (path: string) => unknown, path: string, defaults: object): Record<string, unknown> {
  return Object.fromEntries(Object.keys(defaults).map((key) => [key, get(`${path}.${key}`)]));
}

export function useFloorControls(defaultRoughness: number, defaultMetalness: number): FloorControls {
  const [marble, setMarble] = useControls(
    marblePath,
    () => getMaterialSchema(getMarbleDefaults(defaultRoughness, defaultMetalness)),
    { collapsed: true, render: (get) => get(surfacePath) === "marble", order: 1 },
    [defaultRoughness, defaultMetalness],
  );
  const [concrete, setConcrete] = useControls(concretePath, () => ({
    ...getMaterialSchema(concreteFloorPreset.material),
    [uvFolder]: folder({
      repeatU: { label: "Повторы U (поперёк)", value: uvDefaults.repeatU, min: 1, max: 32, step: 1 },
      repeatV: { label: "Повторы V (вдоль)", value: uvDefaults.repeatV, min: 1, max: 32, step: 1 },
      offsetU: { label: "Смещение U", value: uvDefaults.offsetU, min: -1, max: 1, step: 0.01 },
      offsetV: { label: "Смещение V", value: uvDefaults.offsetV, min: -1, max: 1, step: 0.01 },
      rotation: { label: "Поворот, °", value: uvDefaults.rotation, min: -180, max: 180, step: 1 },
    }, { collapsed: true }),
    [mapsFolder]: folder({
      useRoughnessMap: { label: "Карта шероховатости", value: mapDefaults.useRoughnessMap },
      useMetalnessMap: { label: "Карта металличности", value: mapDefaults.useMetalnessMap },
      aoStrength: { label: "Сила AO", value: mapDefaults.aoStrength, min: 0, max: 1, step: 0.01 },
      relief: {
        label: "Источник рельефа",
        value: mapDefaults.relief,
        options: { "Карта нормалей": "normal", "Карта высот (bump)": "height" },
      },
      heightStrength: {
        label: "Сила bump",
        value: mapDefaults.heightStrength,
        min: 0,
        max: 0.2,
        step: 0.001,
        render: (get: (path: string) => unknown) => get(`${concretePath}.${mapsFolder}.relief`) === "height",
      },
    }, { collapsed: true }),
  }), { collapsed: true, render: (get) => get(surfacePath) === "concrete", order: 1 });

  const [{ surface }] = useControls(floorFolder, () => ({
    surface: {
      label: "Покрытие",
      value: concreteFloorPreset.surface,
      options: { Мрамор: "marble", "Бетон (Poliigon)": "concrete" },
    },
    "Сбросить настройки": button((get) => {
      if (get(surfacePath) === "concrete") {
        setConcrete(concreteFloorSettings);
      } else {
        setMarble(getMarbleDefaults(defaultRoughness, defaultMetalness));
      }
    }),
    "Копировать настройки": button((get) => {
      const isConcrete = get(surfacePath) === "concrete";
      const path = isConcrete ? concretePath : marblePath;
      const defaults = isConcrete ? concreteFloorPreset.material : getMarbleDefaults(defaultRoughness, defaultMetalness);
      copyJson(floorFolder, {
        surface: isConcrete ? "concrete" : "marble",
        ...readSettings(get, path, defaults),
        ...(isConcrete ? {
          uv: readSettings(get, `${concretePath}.${uvFolder}`, uvDefaults),
          maps: readSettings(get, `${concretePath}.${mapsFolder}`, mapDefaults),
        } : {}),
      });
    }),
  }), { collapsed: true }, [defaultRoughness, defaultMetalness, setMarble, setConcrete]);

  if (surface === "marble") {
    return { surface, settings: marble };
  }
  return {
    surface: concreteFloorPreset.surface,
    settings: { ...concrete, relief: concrete.relief === "height" ? "height" : "normal" },
  };
}
