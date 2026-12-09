import { ExtrudeGeometry, Path, Shape } from "three";
import { frameBevel, frameBorder, frameDepth, type FrameSize } from "../promoFrameConfig";

function traceRect<T extends Path>(path: T, halfWidth: number, halfHeight: number): T {
  path.moveTo(-halfWidth, -halfHeight);
  path.lineTo(halfWidth, -halfHeight);
  path.lineTo(halfWidth, halfHeight);
  path.lineTo(-halfWidth, halfHeight);
  path.closePath();
  return path;
}

export function createFrameGeometry({ width, height }: FrameSize): ExtrudeGeometry {
  // Фаска расширяет внешний контур наружу, а проём — внутрь, поэтому оба заранее уменьшены на её размер.
  const outer = traceRect(
    new Shape(),
    width / 2 + frameBorder - frameBevel,
    height / 2 + frameBorder - frameBevel,
  );
  const hole = traceRect(new Path(), width / 2 + frameBevel, height / 2 + frameBevel);
  outer.holes.push(hole);

  const geometry = new ExtrudeGeometry(outer, {
    depth: frameDepth - frameBevel * 2,
    bevelEnabled: true,
    bevelThickness: frameBevel,
    bevelSize: frameBevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geometry.translate(0, 0, frameBevel);
  return geometry;
}
