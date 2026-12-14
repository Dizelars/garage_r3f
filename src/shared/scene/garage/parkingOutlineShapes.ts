import { Shape } from "three";

// Hazard-лента на левой стороне: две группы по 4 параллелограмма (5 разрывов).
const cutsPerGroup = 4;
const groupCenter = 0.3; // центр группы, доля от height
const segmentPitch = 0.045; // шаг между разрывами, доля от height
const gapRatio = 0.5; // halfCut / lineWidth — ширина щели
const slantRatio = 0.65; // slant / lineWidth — 1 ≈ 45°

function buildCutPositions(): number[] {
  const half = (cutsPerGroup - 1) / 2;
  const bottom = Array.from(
    { length: cutsPerGroup },
    (_, index) => -groupCenter + (index - half) * segmentPitch,
  );
  const top = Array.from(
    { length: cutsPerGroup },
    (_, index) => groupCenter + (index - half) * segmentPitch,
  );
  return [...bottom, ...top];
}

export function createParkingOutlineShapes(
  width: number,
  height: number,
  lineWidth: number,
  textGap: number,
): Shape[] {
  const left = -width / 2;
  const right = width / 2;
  const radius = Math.min(width, height) * 0.105;
  const innerRadius = radius - lineWidth;
  const cornerX = right - radius;
  const halfCut = lineWidth * gapRatio;
  const slant = lineWidth * slantRatio;
  const cuts = buildCutPositions().map((position) => position * height);

  // Обходим внешнюю и внутреннюю дуги с общими центрами, сохраняя толщину линии.
  function createEnd(direction: 1 | -1, cut: number): Shape {
    const cornerY = direction * (height / 2 - radius);
    const angle = direction * Math.PI / 2;
    const clockwise = direction < 0;
    const gapY = direction * textGap / 2;
    const cutY = cut + direction * halfCut;
    const shape = new Shape();
    shape.moveTo(right, gapY);
    shape.lineTo(right, cornerY);
    shape.absarc(cornerX, cornerY, radius, 0, angle, clockwise);
    shape.lineTo(-cornerX, direction * height / 2);
    shape.absarc(-cornerX, cornerY, radius, angle, angle * 2, clockwise);
    shape.lineTo(left, cutY - slant);
    shape.lineTo(left + lineWidth, cutY + slant);
    shape.lineTo(left + lineWidth, cornerY);
    shape.absarc(-cornerX, cornerY, innerRadius, angle * 2, angle, !clockwise);
    shape.lineTo(cornerX, cornerY + direction * innerRadius);
    shape.absarc(cornerX, cornerY, innerRadius, angle, 0, !clockwise);
    shape.lineTo(right - lineWidth, gapY);
    shape.closePath();
    return shape;
  }

  const shapes = [createEnd(-1, cuts[0]), createEnd(1, cuts[cuts.length - 1])];
  for (let index = 1; index < cuts.length; index += 1) {
    const start = cuts[index - 1] + halfCut;
    const end = cuts[index] - halfCut;
    const stripe = new Shape();
    stripe.moveTo(left, start - slant);
    stripe.lineTo(left + lineWidth, start + slant);
    stripe.lineTo(left + lineWidth, end + slant);
    stripe.lineTo(left, end - slant);
    stripe.closePath();
    shapes.push(stripe);
  }
  return shapes;
}
