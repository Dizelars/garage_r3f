import { MathUtils, NoColorSpace, RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from "three";
import { floorUvChannel } from "./floorUv";
import type { ConcreteFloorSettings, FloorUvSettings } from "./concreteFloorPreset";

const concreteUrl = `${import.meta.env.BASE_URL}textures/beton/2K/Poliigon_ConcreteFloorPoured_7656_`;

export type ConcreteFloorMaps = {
  map: Texture;
  normalMap: Texture | null;
  roughnessMap: Texture | null;
  metalnessMap: Texture | null;
  aoMap: Texture;
  bumpMap: Texture | null;
};

type MapSelection = Pick<ConcreteFloorSettings, "relief" | "useRoughnessMap" | "useMetalnessMap">;

export function loadConcreteFloorMaps(anisotropy: number, selection?: MapSelection): {
  ready: Promise<ConcreteFloorMaps>;
  dispose: () => void;
} {
  const loader = new TextureLoader();
  const textures: Texture[] = [];

  function loadMap(file: string, colorSpace: Texture["colorSpace"] = NoColorSpace): Promise<Texture> {
    return new Promise((resolve, reject) => {
      const texture = loader.load(`${concreteUrl}${file}`, resolve, undefined, () => {
        reject(new Error(`Не удалось загрузить карту бетона: ${file}`));
      });
      texture.colorSpace = colorSpace;
      texture.channel = floorUvChannel;
      texture.flipY = false;
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      texture.anisotropy = anisotropy;
      textures.push(texture);
    });
  }

  const ready = Promise.all([
    loadMap("BaseColor.jpg", SRGBColorSpace),
    !selection || selection.relief === "normal" ? loadMap("Normal.png") : null,
    !selection || selection.useRoughnessMap ? loadMap("Roughness.jpg") : null,
    !selection || selection.useMetalnessMap ? loadMap("Metallic.jpg") : null,
    loadMap("AmbientOcclusion.jpg"),
    !selection || selection.relief === "height" ? loadMap("Displacement.png") : null,
  ]).then(([map, normalMap, roughnessMap, metalnessMap, aoMap, bumpMap]) => ({
    map, normalMap, roughnessMap, metalnessMap, aoMap, bumpMap,
  }));

  return {
    ready,
    dispose: () => {
      textures.splice(0).forEach((texture) => texture.dispose());
    },
  };
}

export function applyConcreteUv(maps: ConcreteFloorMaps, {
  repeatU, repeatV, offsetU, offsetV, rotation,
}: FloorUvSettings): void {
  const radians = MathUtils.degToRad(rotation);
  Object.values(maps).forEach((texture) => {
    if (!texture) {
      return;
    }

    texture.repeat.set(repeatU, repeatV);
    texture.offset.set(offsetU, offsetV);
    texture.center.set(0.5, 0.5);
    texture.rotation = radians;
  });
}
