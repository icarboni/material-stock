/** Rounds up to a value that is clean on an axis, as is its half. */
export function niceCeiling(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 3, 4, 6, 8, 10].find((factor) => factor * power >= value) ?? 10;
  return step * power;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * An SVG path that curves through every point without rising above or falling
 * below its neighbours, so the curve never shows a value that was not there.
 */
export function smoothPath(points: Point[]): string {
  if (points.length === 0) return "";
  const slopes = points.slice(1).map((point, i) => (point.y - points[i].y) / (point.x - points[i].x));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? 0;
    const after = slopes[i] ?? 0;
    // Flat at both ends and at every peak and dip.
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  });

  return points
    .map((point, i) => {
      if (i === 0) return `M${round(point.x)} ${round(point.y)}`;
      const from = points[i - 1];
      const third = (point.x - from.x) / 3;
      return `C${[
        from.x + third,
        from.y + third * tangents[i - 1],
        point.x - third,
        point.y - third * tangents[i],
        point.x,
        point.y,
      ].map(round).join(" ")}`;
    })
    .join("");
}

const round = (value: number) => Math.round(value * 100) / 100;
