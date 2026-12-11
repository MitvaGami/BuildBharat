/* Pure data for the skyline drawing. No Angular here, so it is easy to tweak. */
export interface Tower { d: string; lines: string; delay: number; dim: boolean; }

export const VIEW_W = 1440;
export const VIEW_H = 340;
const GROUND = 332;          // buildings end here, the front hill covers their bases
const MAX_HEIGHT = 235;      // tallest building in drawing units

/* Construction site on the right: crane, scaffolding building and hanging load. */
export const CRANE_X = 1098;
export const SITE = {
  scaffold: { x: 1178, y: 208, w: 104 },
  load: { x: CRANE_X - 134, y: 150, w: 24, h: 16 }
};

const n = (v: number) => Math.round(v * 10) / 10;
const bump = (p: number, c: number, s: number) => Math.exp(-Math.pow((p - c) / s, 2));

function seeded(seed: number): () => number {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Tall cluster on the left, a medium one next to it, low in the middle (under the buttons). */
function envelope(p: number): number {
  return 0.2 + 0.85 * bump(p, 0.19, 0.07) + 0.5 * bump(p, 0.35, 0.06) + 0.3 * bump(p, 0.62, 0.09)
    + 0.3 * bump(p, 0.93, 0.06) + 0.2 * bump(p, 0.05, 0.05);
}

interface Row { dim: boolean; wMin: number; wMax: number; gap: number; scale: number; skipFrom: number; seed: number; }
const ROWS: Row[] = [
  { dim: true, wMin: 22, wMax: 38, gap: 3, scale: 0.7, skipFrom: 1150, seed: 11 },   // back row, softer lines
  { dim: false, wMin: 26, wMax: 48, gap: 3, scale: 1, skipFrom: 1040, seed: 5 }        // front row
];
const SKIP_TO = 1300;        // empty space for the construction site

export function buildSkyline(): Tower[] {
  const towers: Tower[] = [];
  for (const row of ROWS) {
    const rand = seeded(row.seed);
    let x = -8;
    while (x < VIEW_W + 10) {
      if (x >= row.skipFrom && x < SKIP_TO) { x = SKIP_TO; continue; }
      const w = Math.round(row.wMin + rand() * (row.wMax - row.wMin));
      const cx = x + w / 2;
      const env = envelope(cx / VIEW_W);
      let h = MAX_HEIGHT * env * (0.45 + 0.55 * rand()) * row.scale;
      if (env > 0.6 && rand() < 0.08) h *= 1.2;
      h = Math.max(34, Math.round(h));
      const y = GROUND - h;
      const r = rand();

      let d: string;
      if (h > 90 && r < 0.3) {                      // stepped top
        const t = Math.round(14 + rand() * 18), inset = Math.round(w * 0.2);
        d = `M${x} ${GROUND}V${y + t}H${x + inset}V${y}H${x + w - inset}V${y + t}H${x + w}V${GROUND}Z`;
      } else if (h > 60 && r < 0.5) {                // sloped roof
        d = `M${x} ${GROUND}V${y + 10}L${x + w} ${y}V${GROUND}Z`;
      } else {                                      // flat roof
        d = `M${x} ${GROUND}V${y}H${x + w}V${GROUND}Z`;
      }

      let lines = '';
      if (h > 110 && rand() < 0.45) lines += `M${n(cx)} ${y}V${y - Math.round(14 + rand() * 26)}`;       // antenna
      if (h > 70) lines += `M${n(x + w / 3)} ${y + 8}V${GROUND}M${n(x + (2 * w) / 3)} ${y + 8}V${GROUND}`; // facade lines

      // buildings start on the left and the city grows toward the right
      towers.push({ d, lines, dim: row.dim, delay: +((cx / VIEW_W) * 3.4 + (row.dim ? 0.15 : 0)).toFixed(2) });
      x += w + row.gap;
    }
  }
  return towers;
}

/** Crane: mast, jib (long arm), counter-jib, apex ties, hook cable. */
export function craneLattice(): string {
  const cx = CRANE_X, top = 84, bottom = GROUND;
  let d = `M${cx - 7} ${bottom}V${top}M${cx + 7} ${bottom}V${top}`;                 // mast rails
  for (let y = bottom; y - 14 >= top; y -= 14) {                                   // mast zigzag
    const left = ((bottom - y) / 14) % 2 === 0;
    d += `M${cx + (left ? -7 : 7)} ${y}L${cx + (left ? 7 : -7)} ${y - 14}`;
  }
  const jibL = cx - 135, jibR = cx + 62;
  d += `M${jibL} ${top}H${jibR}M${jibL} ${top + 10}H${jibR}`;                      // jib chords
  for (let x = jibL, i = 0; x + 12 <= jibR; x += 12, i++) {                        // jib zigzag
    d += i % 2 === 0 ? `M${x} ${top + 10}L${x + 12} ${top}` : `M${x} ${top}L${x + 12} ${top + 10}`;
  }
  d += `M${cx} 40V${top}M${cx} 40L${jibL} ${top}M${cx} 40L${jibR} ${top}`;         // apex and ties
  d += `M${cx + 40} ${top + 10}h18v14h-18z`;                                       // counterweight
  d += `M${cx - 110} ${top + 10}V${SITE.load.y}`;                                  // hook cable
  return d;
}

/** Scaffolding grid for the unfinished building. */
export function scaffoldGrid(): string {
  const { x, y, w } = SITE.scaffold;
  let d = '';
  for (let gx = x + 13; gx < x + w; gx += 13) d += `M${gx} ${y}V${GROUND}`;
  for (let gy = y + 17; gy < GROUND; gy += 17) d += `M${x} ${gy}H${x + w}`;
  return d;
}

export const SCAFFOLD_H = GROUND - SITE.scaffold.y;
