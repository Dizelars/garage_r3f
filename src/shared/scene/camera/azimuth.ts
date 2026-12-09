const fullTurn = Math.PI * 2;

export function closestAzimuth(current: number, next: number): number {
  const turn = (((next - current + Math.PI) % fullTurn) + fullTurn) % fullTurn - Math.PI;
  return current + turn;
}
