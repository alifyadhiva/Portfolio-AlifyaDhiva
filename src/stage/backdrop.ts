/**
 * The two-tone backdrop. Each section owns a tone (day or night) and the edge between two tones
 * breaks into pixels, so it always sits exactly where the section starts and text stays readable.
 */
export const DAY = "#eceeea";
export const NIGHT = "#0e1f1c";
const ACCENT = "#f04d12";
/** rows of loose pixels below a portrait split */
export const PIXELS = 3;
export const cellSize = (w: number) => (w < 760 ? 18 : 26);

export type Band = { top: number; bottom: number; tone: "day" | "night" | "split"; /** portrait: screen y where a split section turns to night */ edge?: number };

const rnd = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** contour lines of a small noise field, traced once with marching squares */
function contourTile(w: number, h: number, dpr: number) {
  const c = document.createElement("canvas");
  c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  g.strokeStyle = "rgba(190,225,214,.085)";
  g.lineWidth = 1;
  const bumps = Array.from({ length: 11 }, (_, i) => ({ x: rnd(i, 1) * w, y: rnd(i, 2) * h, r: (0.14 + rnd(i, 3) * 0.24) * Math.max(w, h), a: rnd(i, 4) * 2 - 0.7 }));
  const f = (x: number, y: number) => bumps.reduce((s, b) => s + b.a * Math.exp(-((x - b.x) ** 2 + (y - b.y) ** 2) / (b.r * b.r)), 0) + Math.sin(x * 0.011 + y * 0.006) * 0.06;
  const q = 12, nx = Math.ceil(w / q), ny = Math.ceil(h / q);
  const F = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => f(i * q, j * q)));
  g.beginPath();
  for (let l = -1.4; l < 2.6; l += 0.11)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = F[j][i], b = F[j][i + 1], c2 = F[j + 1][i + 1], d = F[j + 1][i];
        const p: [number, number][] = [];
        const x = i * q, y = j * q;
        if (a < l !== b < l) p.push([x + (q * (l - a)) / (b - a), y]);
        if (b < l !== c2 < l) p.push([x + q, y + (q * (l - b)) / (c2 - b)]);
        if (d < l !== c2 < l) p.push([x + (q * (l - d)) / (c2 - d), y + q]);
        if (a < l !== d < l) p.push([x, y + (q * (l - a)) / (d - a)]);
        for (let k = 0; k + 1 < p.length; k += 2) { g.moveTo(...p[k]); g.lineTo(...p[k + 1]); }
      }
  g.stroke();
  return c;
}

export function createBackdrop(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d", { alpha: false })!;
  let w = 0, h = 0, dpr = 1, cell = 24;
  let tile: HTMLCanvasElement | null = null;
  const trail: { x: number; y: number; life: number }[] = [];

  const night = (x: number, y: number, ww: number, hh: number) => {
    if (ww <= 0 || hh <= 0) return;
    g.fillStyle = NIGHT;
    g.fillRect(x, y, ww, hh);
    if (tile) g.drawImage(tile, x * dpr, y * dpr, ww * dpr, hh * dpr, x, y, ww, hh);
  };

  return {
    resize(W: number, H: number) {
      w = W; h = H;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cell = cellSize(W);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      tile = contourTile(w, h, dpr);
    },
    poke(x: number, y: number) {
      const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
      if (trail.some((t) => t.x === cx && t.y === cy && t.life > 0.7)) return;
      trail.push({ x: cx, y: cy, life: 1 });
      if (trail.length > 40) trail.shift();
    },
    draw(bands: Band[], dt: number) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = DAY;
      g.fillRect(0, 0, w, h);
      // survey grid on the day side
      g.fillStyle = "rgba(14,31,28,.045)";
      for (let x = 0; x < w; x += cell * 4) g.fillRect(x, 0, 1, h);
      for (let y = 0; y < h; y += cell * 4) g.fillRect(0, y, w, 1);

      const portrait = h > w;
      bands.forEach((b, n) => {
        const t = Math.max(0, b.top), bt = Math.min(h, b.bottom);
        if (bt <= t) return;
        if (b.tone === "night") night(0, t, w, bt - t);
        if (b.tone === "split") {
          const edge = b.edge ?? b.top + h * 0.6;
          if (portrait) night(0, Math.max(t, edge), w, bt - Math.max(t, edge));
          else night(Math.round(w / 2), t, w / 2, bt - t);
          const len = portrait ? w : h, base = portrait ? edge : w / 2;
          const deep = portrait ? PIXELS : 6; // in portrait the text starts right below the edge
          for (let i = 0; i < Math.ceil(len / cell); i++)
            for (let k = -6; k < deep; k++) {
              const isNight = k >= 0;
              const near = 1 - Math.abs(k + 0.5) / (isNight ? deep : 6);
              if (rnd(i, k + 40) > near * 0.72) continue;
              const along = i * cell, across = Math.round(base) + k * cell;
              const x = portrait ? along : across, y = portrait ? across : along + b.top;
              if (y + cell < t || y > bt) continue;
              if (!portrait && isNight && y < b.top + 72) continue; // keep the menu readable
              g.fillStyle = rnd(k, i + 9) > 0.965 ? ACCENT : isNight ? DAY : NIGHT;
              g.fillRect(x, y, cell + 0.5, Math.min(cell + 0.5, bt - y));
            }
        }
        // ragged start of this band, made of pixels of the band above it
        const prev = bands[n - 1];
        if (!prev || prev.tone === b.tone || b.top > h || b.top < -cell * 6) return;
        for (let i = 0; i < Math.ceil(w / cell); i++) {
          const from = prev.tone === "split" ? (portrait || i * cell >= w / 2 ? "night" : "day") : prev.tone;
          if (from === b.tone) continue;
          for (let k = 0; k < 6; k++) {
            if (rnd(i + n * 31, k + 3) > (1 - k / 6) * 0.72) continue;
            g.fillStyle = rnd(k + n, i + 5) > 0.975 ? ACCENT : from === "night" ? NIGHT : DAY;
            g.fillRect(i * cell, b.top + k * cell, cell + 0.5, cell + 0.5);
          }
        }
      });

      for (const t of trail) {
        t.life -= dt * 1.6;
        if (t.life <= 0) continue;
        g.fillStyle = `rgba(240,77,18,${(t.life * 0.22).toFixed(3)})`;
        g.fillRect(t.x * cell, t.y * cell, cell, cell);
      }
      while (trail.length && trail[0].life <= 0) trail.shift();
      return trail.length > 0;
    },
  };
}
