import { Float32BufferAttribute, type BufferGeometry } from "three";

export const floorUvChannel = 1;

export function cloneFloorGeometry(source: BufferGeometry): BufferGeometry {
  const geometry = source.clone();
  geometry.computeBoundingBox();
  const position = geometry.getAttribute("position");
  const bounds = geometry.boundingBox;
  if (!position || !bounds || bounds.isEmpty()) {
    return geometry;
  }

  const width = bounds.max.x - bounds.min.x || 1;
  const depth = bounds.max.z - bounds.min.z || 1;
  const uv = new Float32Array(position.count * 2);
  for (let index = 0; index < position.count; index += 1) {
    uv[index * 2] = (position.getX(index) - bounds.min.x) / width;
    uv[index * 2 + 1] = (position.getZ(index) - bounds.min.z) / depth;
  }

  geometry.setAttribute(`uv${floorUvChannel}`, new Float32BufferAttribute(uv, 2));
  return geometry;
}
