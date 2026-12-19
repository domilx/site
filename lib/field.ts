// Each column is a stack of wave samples projected onto rows of type.
// Where several folds meet, the characters get denser.
const ink = "   ..,:;~-=+!*/rxoaXZ0%#@";
const { sin, cos, exp, abs, pow } = Math;

// Positions are fractions of the viewport, except the gutter in character cells.
export type WavePath = {
  top: number;
  bottom: number;
  gather: number;
  center: number;
  gutter: number;
  landing: boolean;
  // Scroll speed stretches the streams along the margins.
  stretch?: number;
};

export function field(
  columns: number,
  rows: number,
  time: number,
  focus = 0.5,
  height = 0.5,
  pulse = -1,
  path?: WavePath,
) {
  const cells = new Float32Array(columns * rows);
  const gather = path?.gather ?? 0;
  const gutter = path?.gutter ?? 0;
  const span = path ? path.bottom - path.top : 1;
  const layers =
    Math.max(16, Math.round(rows * span * (1 - gather) + 12 * gather)) * 2;
  // The tips draw together slowly, hold, then release a travelling crest.
  const phase = time % (2 * Math.PI);
  const reach = Math.min(1, phase / 1.8);
  const release = Math.max(0, phase - 2.12);
  const gap =
    1 / columns +
    0.058 * (1 + cos(Math.PI * reach)) +
    0.116 * (1 - exp(-2.5 * release ** 2));
  const crest = pulse < 0 ? (phase - 2.45) * 0.75 : pulse;
  // Tall, narrow screens spread the same number of samples over more rows.
  const intensityScale =
    1 + gather * (Math.min(1.8, (rows * 1.55) / columns) - 1);
  const opening = path?.landing ? gap * gather - 0.055 * (1 - gather) : gap;
  for (let col = 0; col < columns; col++) {
    const x = col / (columns - 1);
    const side = x < focus ? 1 : -1;
    const d = abs(x - focus) / (side > 0 ? focus : 1 - focus);
    const t = time + side * 1.7;
    const envelope = pow(d, 0.61) * (0.86 + 0.23 * cos(8 * d - time));
    const bend = side * (0.15 * sin(7 * d - time - side * 1.02) - 0.105);
    const center = (height - 0.5) * (1 - d) + bend * envelope;
    const front = exp(-46 * (d - crest) ** 2);
    const ripple = front * sin(17 * (d - crest));
    const width = envelope * 0.34 + front * 0.16;
    const edge = side > 0 ? 0 : columns - 1;
    const drift = 0.19 * sin(d * 9 + 2 * t) + 0.08 * sin(d * 17 + 3 * t);
    const ribbonY =
      (path?.center ?? 0.5) +
      (0.5 - d) * 0.57 * (1 + (path?.stretch ?? 0)) +
      0.035 * sin(d * 5 + t) +
      (height - 0.5) * 0.23;
    const pull = 0.16 * (focus - 0.5) * side;
    const driftWidth = (gutter - 1) * side;

    for (let layer = 0; layer < layers; layer++) {
      const z = layer / layers;
      const offset = d - opening - z * z * 0.35;
      if (offset <= 0) break;
      const wave =
        0.56 * sin(6.5 * z + d * 7 - t) +
        0.27 * sin(11 * z - d * 5 + time + side * 1.36) +
        0.18 * sin(4 * z + d * 12 + side * 0.612 + 0.45 * sin(time)) +
        0.042 * cos(25 * z + d * 9 - time) +
        (z - 0.5) * 0.67;
      const yy =
        center + side * (width * wave + ripple * (0.12 + 0.08 * cos(27 * z)));
      const v = 0.5 + 0.485 * Math.tanh(yy * 2.3);
      let px = col;
      let py = v;
      if (path) {
        // Curl both halves into vertical streams, then open them below the links.
        const across =
          0.5 + drift + pull + (v - 0.5) * 0.87 + 0.14 * sin(12 * z + t);
        const toward = edge + driftWidth * Math.min(1, Math.max(0, across));
        const along = ribbonY + 0.085 * (v - 0.5);
        const flat = path.top + span * v;
        py = flat + (along - flat) * gather;
        // Let each section of the stream round the corner as it reaches open space.
        const inside = Math.min(path.bottom - py, py - path.top);
        const spread =
          gather === 0
            ? 1
            : Math.min(1, Math.max(0, inside / (span * 0.28 * gather)));
        px = toward + (col - toward) * (1 - gather) * spread;
      }
      const y = py * (rows - 1);
      const row = Math.floor(y);
      if (row < 0 || row >= rows - 1) continue;
      const intensity =
        intensityScale *
        Math.min(1, offset * 28) *
        (1.38 - z) *
        (0.51 + 0.49 * cos(85 * z + 14 * d - t)) *
        (0.58 + 0.42 * sin(17 * z - t));
      const pos = row * columns + Math.round(px);
      cells[pos] += intensity * (1 - (y - row));
      cells[pos + columns] += intensity * (y - row);
    }
  }

  let result = "";
  for (let i = 0; i < cells.length; i++) {
    if (i && i % columns === 0) result += "\n";
    result +=
      ink[Math.min(ink.length - 1, Math.floor(11.8 * Math.sqrt(cells[i])))];
  }
  return result;
}
