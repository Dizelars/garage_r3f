import type { Texture } from "three";

type ImageSize = {
  width: number;
  height: number;
};

export function getTextureSize(aspect: number, longSide: number): ImageSize {
  if (aspect >= 1) {
    return { width: longSide, height: Math.round(longSide / aspect) };
  }
  return { width: Math.round(longSide * aspect), height: longSide };
}

export function applyCoverFit(texture: Texture, targetAspect: number): void {
  const image = texture.image as ImageSize;
  const imageAspect = image.width / image.height;

  if (imageAspect > targetAspect) {
    const scale = targetAspect / imageAspect;
    texture.repeat.set(scale, 1);
    texture.offset.set((1 - scale) / 2, 0);
    return;
  }

  const scale = imageAspect / targetAspect;
  texture.repeat.set(1, scale);
  texture.offset.set(0, (1 - scale) / 2);
}
