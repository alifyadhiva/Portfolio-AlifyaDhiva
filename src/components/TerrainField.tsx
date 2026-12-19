"use client";
import { useEffect, useRef } from "react";

/*
  A living topographic map behind the hero.
  - Contours: marching squares over a slowly drifting noise surface.
  - Pointer: a soft bulge follows the cursor and bends the contours.
  - Click/tap: drills a hole. Ripples spread through the terrain, a collar
    marker and a small lithology log appear, and the data particles that
    drift along the contours swarm to the new hole.
*/

type Hole = { x: number; y: number; t: number; id: number; depth: number; log: number[] };
type Ripple = { x: number; y: number; t: number };
type Dot = { x: number; y: number; vx: number; vy: number; life: number };
type Dust = { x: number; y: number; vx: number; vy: number; t: number };

// Timing of one drill, pose to pose: wind-up, drop, impact, settle (seconds).
const WIND = 0.12, DROP = 0.2, IMPACT = WIND + DROP;
const easeIn = (x: number) => x * x * x;
// damped spring from 0 to 1 with overshoot: follow-through
const spring = (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(11 * x));
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

const CELL = 12;
const LEVELS = 14;
const LITHO = [
  { name: "Soil", c: "#8a6f52" },
  { name: "Laterite", c: "#b0573a" },
  { name: "Saprolite", c: "#c9a35f" },
  { name: "Bedrock", c: "#5d6a5c" },
];

// small, fast value noise
function makeNoise(seed = 7) {
  const p = new Uint8Array(512);
  let s = seed;
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const g = (h: number, x: number, y: number) => ((h & 1 ? x : -x) + (h & 2 ? y : -y));
  const f = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x: number, y: number) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    x -= Math.floor(x); y -= Math.floor(y);
    const u = f(x), v = f(y);
    const a = p[X] + Y, b = p[X + 1] + Y;
    const l1 = g(p[a], x, y) + u * (g(p[b], x - 1, y) - g(p[a], x, y));
    const l2 = g(p[a + 1], x, y - 1) + u * (g(p[b + 1], x - 1, y - 1) - g(p[a + 1], x, y - 1));
    return l1 + v * (l2 - l1);
  };
}

export default function TerrainField({ onDrill }: { onDrill?: (n: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const noise = makeNoise();

    let W = 0, H = 0, cols = 0, rows = 0, dpr = 1;
    let field = new Float32Array(0);
    const pointer = { x: -9999, y: -9999, k: 0 };
    const holes: Hole[] = [];
    const ripples: Ripple[] = [];
    const dots: Dot[] = [];
    const dust: Dust[] = [];
    let raf = 0, visible = true, holeCount = 0;
    const host = cv.parentElement!;

    const resize = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / CELL) + 1; rows = Math.ceil(H / CELL) + 1;
      field = new Float32Array(cols * rows);
      dots.length = 0;
      const n = Math.round((W * H) / 7000);
      for (let i = 0; i < n; i++) dots.push({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, life: Math.random() });
    };

    const height = (x: number, y: number, t: number) => {
      let h = noise(x * 0.0024 + t * 0.012, y * 0.0024) * 1.0 + noise(x * 0.006, y * 0.006 - t * 0.02) * 0.35;
      const dx = x - pointer.x, dy = y - pointer.y;
      h += pointer.k * 0.45 * Math.exp(-(dx * dx + dy * dy) / 16000);
      for (const r of ripples) {
        const age = t - r.t; if (age < 0) continue;
        const d = Math.hypot(x - r.x, y - r.y), front = age * 160;
        if (d < front + 80 && d > front - 80) h += Math.sin((d - front) * 0.08) * 0.22 * Math.exp(-age * 0.9) * (1 - Math.abs(d - front) / 80);
      }
      for (const hole of holes) {
        if (t - hole.t < IMPACT) continue;
        const dx2 = x - hole.x, dy2 = y - hole.y;
        h -= 0.25 * Math.exp(-(dx2 * dx2 + dy2 * dy2) / 900);
      }
      return h;
    };

    const draw = (now: number) => {
      const t = now / 1000;
      pointer.k += ((pointer.x > -999 ? 1 : 0) - pointer.k) * 0.06;
      for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].t > 4) ripples.splice(i, 1);

      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) field[j * cols + i] = height(i * CELL, j * CELL, t);

      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      // contours via marching squares
      for (let L = 0; L < LEVELS; L++) {
        const iso = -0.9 + (L / (LEVELS - 1)) * 1.8;
        const index = L % 4 === 0;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const a = field[j * cols + i], b = field[j * cols + i + 1];
            const c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
            const code = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
            if (code === 0 || code === 15) continue;
            const x = i * CELL, y = j * CELL;
            const top = [x + CELL * ((iso - a) / (b - a)), y];
            const right = [x + CELL, y + CELL * ((iso - b) / (c - b))];
            const bottom = [x + CELL * ((iso - d) / (c - d)), y + CELL];
            const left = [x, y + CELL * ((iso - a) / (d - a))];
            const seg = (p: number[], q: number[]) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
            switch (code) {
              case 1: case 14: seg(left, bottom); break;
              case 2: case 13: seg(bottom, right); break;
              case 3: case 12: seg(left, right); break;
              case 4: case 11: seg(top, right); break;
              case 6: case 9: seg(top, bottom); break;
              case 7: case 8: seg(left, top); break;
              case 5: seg(left, top); seg(bottom, right); break;
              case 10: seg(top, right); seg(left, bottom); break;
            }
          }
        }
        ctx.strokeStyle = index ? "rgba(93, 74, 58, 0.42)" : "rgba(120, 98, 78, 0.2)";
        ctx.lineWidth = index ? 1.3 : 0.8;
        ctx.stroke();
      }

      // data particles drift along contours (perpendicular to the gradient)
      const target = holes[holes.length - 1];
      ctx.fillStyle = "rgba(185, 149, 92, 0.85)";
      for (const p of dots) {
        const i = Math.min(cols - 2, Math.max(0, Math.floor(p.x / CELL)));
        const j = Math.min(rows - 2, Math.max(0, Math.floor(p.y / CELL)));
        const gx = field[j * cols + i + 1] - field[j * cols + i];
        const gy = field[(j + 1) * cols + i] - field[j * cols + i];
        let ax = -gy * 22, ay = gx * 22;
        if (target && t - target.t > IMPACT && t - target.t < 6) {
          const dx = target.x - p.x, dy = target.y - p.y, d = Math.hypot(dx, dy) + 1;
          const pull = Math.min(1, (6 - (t - target.t)) / 2) * (d < 260 ? 0.9 : 0.25);
          // radial pull plus a sideways push: the dots spiral in along arcs
          ax += ((dx - dy * 0.8) / d) * pull * 2.2; ay += ((dy + dx * 0.8) / d) * pull * 2.2;
        }
        p.vx = p.vx * 0.9 + ax * 0.1; p.vy = p.vy * 0.9 + ay * 0.1;
        p.x += p.vx; p.y += p.vy; p.life += 0.004;
        if (p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10 || p.life > 1) {
          p.x = Math.random() * W; p.y = Math.random() * H; p.life = 0; p.vx = p.vy = 0;
        }
        const a = Math.sin(p.life * Math.PI);
        ctx.globalAlpha = a * 0.9;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // secondary action: dust kicked up on impact
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i], age = t - d.t;
        if (age < 0) continue;
        if (age > 0.7) { dust.splice(i, 1); continue; }
        d.x += d.vx; d.y += d.vy; d.vy += 0.12; d.vx *= 0.94;
        ctx.globalAlpha = 1 - age / 0.7;
        ctx.fillStyle = "#8a6f52";
        ctx.beginPath(); ctx.arc(d.x, d.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // drillholes, pose to pose: wind-up, drop on an arc, squash on impact, log springs out
      ctx.font = "600 11px ui-monospace, Menlo, monospace";
      for (const h of holes) {
        const age = reduce ? 9 : t - h.t;
        ctx.strokeStyle = "#3f3731"; ctx.lineWidth = 1.4;

        if (age < WIND) {
          // anticipation: target rings tighten before the bit drops
          const k = age / WIND;
          ctx.globalAlpha = 0.35 + k * 0.5;
          ctx.beginPath(); ctx.arc(h.x, h.y, 22 - k * 14, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
          continue;
        }

        let cx = h.x, cy = h.y, sx = 1, sy = 1;
        if (age < IMPACT) {
          // drop with slow-in, along a slight arc, stretched by speed
          const k = easeIn((age - WIND) / DROP);
          cx = h.x + Math.sin(k * Math.PI) * 10;
          cy = h.y - 46 * (1 - k);
          sx = 0.75; sy = 1.45;
        } else {
          // squash on impact, then settle
          const k = Math.min(1, (age - IMPACT) / 0.35);
          const s1 = Math.exp(-6 * k) * Math.cos(9 * k);
          sx = 1 + 0.4 * s1; sy = 1 - 0.4 * s1;
        }
        ctx.save(); ctx.translate(cx, cy); ctx.scale(sx, sy);
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.stroke();
        ctx.restore();
        if (age < IMPACT) continue;

        const label = `DH-${String(h.id).padStart(2, "0")}  ${h.depth.toFixed(1)} m`;
        const flip = h.x + 14 + ctx.measureText(label).width > W - 8;
        ctx.globalAlpha = Math.min(1, (age - IMPACT) / 0.15);
        ctx.fillStyle = "#3f3731";
        ctx.textAlign = flip ? "right" : "left";
        ctx.fillText(label, flip ? h.x - 14 : h.x + 14, h.y - 8);
        ctx.textAlign = "left";
        ctx.globalAlpha = 1;

        // solid core log: a small 3D cylinder that springs to length (follow-through)
        const lw = 12, rx = lw / 2, ry = 3;
        const lx = flip ? h.x - 14 - lw : h.x + 14, ly = h.y;
        const total = 64 * spring(reduce ? 1 : (age - IMPACT) * 1.6);
        let y = ly;
        h.log.forEach((frac, k) => {
          const hgt = frac * total;
          const g = ctx.createLinearGradient(lx, 0, lx + lw, 0);
          g.addColorStop(0, shade(LITHO[k].c, 0.7));
          g.addColorStop(0.4, shade(LITHO[k].c, 1.15));
          g.addColorStop(1, shade(LITHO[k].c, 0.6));
          ctx.fillStyle = g; ctx.fillRect(lx, y, lw, hgt);
          y += hgt;
        });
        ctx.fillStyle = shade(LITHO[h.log.length - 1].c, 0.75);
        ctx.beginPath(); ctx.ellipse(lx + rx, y, rx, ry, 0, 0, Math.PI); ctx.fill();
        ctx.fillStyle = shade(LITHO[0].c, 1.25);
        ctx.beginPath(); ctx.ellipse(lx + rx, ly, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(63,55,49,.55)"; ctx.lineWidth = 0.8; ctx.stroke();
      }

      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const move = (e: PointerEvent) => { const p = local(e); pointer.x = p.x; pointer.y = p.y; };
    const leave = () => { pointer.x = pointer.y = -9999; };
    const drillAt = (x: number, y: number) => {
      const t = performance.now() / 1000;
      const raw = [0.1 + Math.random() * 0.15, 0.2 + Math.random() * 0.3, 0.2 + Math.random() * 0.3, 0.2 + Math.random() * 0.2];
      const sum = raw.reduce((s, v) => s + v, 0);
      holeCount += 1;
      holes.push({ x, y, t, id: holeCount, depth: 18 + Math.random() * 40, log: raw.map((v) => v / sum) });
      if (holes.length > 6) holes.shift();
      ripples.push({ x, y, t: t + IMPACT });
      for (let i = 0; i < 14; i++) {
        const a = Math.PI + Math.random() * Math.PI, v = 1.5 + Math.random() * 2.5;
        dust.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: t + IMPACT });
      }
      onDrill?.(holeCount); // instant feedback, well under 400 ms
      if (reduce) draw(performance.now());
    };
    const down = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("a, button, input, [data-no-drill]")) return;
      const p = local(e);
      if (p.y < 0 || p.y > H) return;
      drillAt(p.x, p.y);
    };
    const key = (e: KeyboardEvent) => {
      if (e.target !== host || !["Enter", " ", "d", "D"].includes(e.key)) return;
      e.preventDefault();
      const side = Math.random() < 0.5 ? 0.08 + Math.random() * 0.22 : 0.7 + Math.random() * 0.22;
      drillAt(W * side, H * (0.25 + Math.random() * 0.5));
    };

    resize();
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", down);
    host.addEventListener("keydown", key);
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(performance.now()); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(cv);
    const vis = () => {
      visible = !document.hidden;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", vis);
    draw(performance.now());

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("keydown", key);
    };
  }, [onDrill]);

  return <canvas ref={ref} className="terrain" aria-hidden="true" />;
}

export { LITHO };
