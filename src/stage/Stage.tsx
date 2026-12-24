"use client";
import { useEffect, useRef } from "react";
import type { Mine, View } from "./mine";
import { cellSize, createBackdrop, PIXELS, type Band } from "./backdrop";

const D = Math.PI / 180;
const V = (o: Partial<View>): View => ({ az: 45 * D, el: 24 * D, dist: 30, tx: 0, ty: -1.6, tz: 0, ox: 0, oy: 0, ex: 0, md: 0, ft: 0, fb: 0, hu: 0, ...o });

/** Camera positions. A section picks one with data-view="name". */
const VIEWS: Record<string, View> = {
  hero: V({ az: 38 * D, el: 27 * D, dist: 30, ox: -0.015, oy: 0.1, hu: 10.4 }),
  about: V({ az: 82 * D, el: 17 * D, dist: 25, ox: 0.23, hu: 9.5 }),
  bring: V({ az: 128 * D, el: 34 * D, dist: 23, ox: -0.23, hu: 11.5 }),
  closed: V({ az: 172 * D, el: 14 * D, dist: 30, ox: 0.14, oy: 0.06, hu: 9.5 }),
  open: V({ az: 225 * D, el: 13 * D, dist: 40, ty: -0.9, ex: 1, oy: 0.05, hu: 13.4 }),
  model: V({ az: 262 * D, el: 30 * D, dist: 24, ex: 1, md: 1, ty: -2.9, ox: 0.22, hu: 11 }),
  bench1: V({ az: 300 * D, el: 36 * D, dist: 21, tx: 0.4, ty: -1.3, ox: 0.23 }),
  bench2: V({ az: 330 * D, el: 37 * D, dist: 17.5, tx: 0.45, ty: -1.6, tz: 0.2, ox: 0.23 }),
  bench3: V({ az: 361 * D, el: 40 * D, dist: 14.5, tx: 0.5, ty: -2, tz: 0.3, ox: 0.23 }),
  bench4: V({ az: 392 * D, el: 44 * D, dist: 12, tx: 0.5, ty: -2.4, tz: 0.35, ox: 0.23 }),
  plan: V({ az: 450 * D, el: 88.5 * D, dist: 26, ox: 0.22, hu: 10.6 }),
};
/** scroll range, in screens from the top of the skills section, over which the layers light up */
const WALK = { from: 0.72, to: 3.1 };
const KEYS = Object.keys(VIEWS.hero) as (keyof View)[];

export default function Stage() {
  const bg = useRef<HTMLCanvasElement>(null);
  const gl = useRef<HTMLCanvasElement>(null);
  const lines = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const back = createBackdrop(bg.current!);
    let mine: Mine | null = null;
    let raf = 0, dead = false, last = 0, w = 0, h = 0;
    let spin = 0, spinTo = 0;
    const cur: View = { ...VIEWS.hero };
    let night = 0.5;
    const focus = [0, 0, 0, 0];
    let active = -1;

    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]"));
    const stops = Array.from(document.querySelectorAll<HTMLElement>("[data-view]"));
    const callouts = Array.from(document.querySelectorAll<HTMLElement>("[data-layer]"));
    const svgLines = Array.from(lines.current!.querySelectorAll("line"));
    const svgDots = Array.from(lines.current!.querySelectorAll("g rect"));
    const elbow = lines.current!.querySelector("polyline")!, tip = lines.current!.querySelector(".tip")!;

    const q = (s: string) => document.querySelector<HTMLElement>(s)!;
    const heroEl = q("#home"), word = q(".wordmark"), note = q(".hero-note");
    const skills = q("#skills"), sheet = q(".sheet-frame"), head = q(".skills-head"), cards = q(".callouts");
    let noteTop = 0;
    /** portrait: read where the text sits, so the block is always framed by it and never under it */
    const measure = () => {
      const y = (el: HTMLElement, from: HTMLElement) => el.getBoundingClientRect().top - from.getBoundingClientRect().top;
      noteTop = y(note, heroEl);
      const set = (name: string, ft: number, fb: number) => { VIEWS[name].ft = ft; VIEWS[name].fb = Math.max(ft + 120, fb); };
      set("hero", y(word, heroEl) + word.offsetHeight * 0.86, noteTop - 14);
      const top = y(head, sheet) + head.offsetHeight + 16, end = y(cards, sheet) - 22;
      set("closed", top, end);
      set("open", top, end);
      for (const el of stops) {
        const copy = el.querySelector<HTMLElement>(".copy");
        if (copy) set(el.dataset.view!, 78, parseFloat(getComputedStyle(el).paddingTop) - 14);
      }
    };

    const size = () => {
      // width only on phones: the address bar changes the height while scrolling
      const nw = root.clientWidth, nh = bg.current!.clientHeight;
      if (nw === w && nh === h) return;
      w = nw; h = nh;
      back.resize(w, h);
      mine?.resize(w, h);
      measure();
    };

    /** where the camera should be for the current scroll position */
    const target = (): View => {
      const mid = h / 2;
      let a: { y: number; v: View } | null = null, b: { y: number; v: View } | null = null;
      for (const el of stops) {
        const r = el.getBoundingClientRect();
        const p = { y: r.top + r.height / 2, v: VIEWS[el.dataset.view!] };
        if (p.y <= mid) a = p;
        else { b = p; break; }
      }
      if (!a) return b!.v;
      if (!b) return a.v;
      const t = Math.min(1, Math.max(0, ((mid - a.y) / (b.y - a.y) - 0.12) / 0.76));
      const s = t * t * (3 - 2 * t);
      const out = {} as View;
      for (const k of KEYS) out[k] = a.v[k] + (b.v[k] - a.v[k]) * s;
      return out;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      size();

      const bands: Band[] = [];
      let covered = false, over: Band["tone"] = "day", centre: Band["tone"] = "day";
      for (const el of sections) {
        const r = el.getBoundingClientRect();
        const b: Band = { top: r.top, bottom: r.bottom, tone: el.dataset.tone as Band["tone"] };
        if (b.tone === "split") b.edge = r.top + noteTop - cellSize(w) * (PIXELS + 0.6);
        bands.push(b);
        if (r.top <= 34) over = b.tone === "split" && h > w && b.edge! <= 34 ? "night" : b.tone;
        if (r.top <= h / 2) centre = b.tone;
        if (el.dataset.solid !== undefined && r.top <= 0 && r.bottom >= h) covered = true;
      }
      if (root.dataset.nav !== over) root.dataset.nav = over;
      const max = root.scrollHeight - h;
      root.style.setProperty("--progress", String(max > 0 ? window.scrollY / max : 0));

      // skills: once the block is open, scrolling walks down through the four layers
      const past = -skills.getBoundingClientRect().top / h;
      const step = past < WALK.from - 0.12 || past > WALK.to + 0.12 ? -1 : Math.min(3, Math.max(0, Math.floor(((past - WALK.from) / (WALK.to - WALK.from)) * 4)));
      if (step !== active) {
        active = step;
        skills.dataset.active = String(step);
        callouts.forEach((c, i) => c.classList.toggle("is-now", i === step));
        svgLines.forEach((l, i) => l.parentElement!.classList.toggle("is-now", i === step));
      }
      if (covered) return; // an opaque section hides the stage, so do not draw it

      back.draw(bands, dt);

      const k = reduce.matches ? 1 : 1 - Math.exp(-dt * 5.5);
      const to = target();
      for (const key of KEYS) cur[key] += (to[key] - cur[key]) * k;
      spinTo *= Math.exp(-dt * 0.25);
      spin += (spinTo - spin) * k;
      night += ((centre === "night" ? 1 : centre === "split" ? 0.35 : 0) - night) * k;
      if (!mine) return;

      const portrait = h > w * 0.95;
      const v = { ...cur, az: cur.az + spin };
      if (portrait) { v.oy = (v.ft + v.fb) / 2 / h - 0.5; v.ox = 0; }
      else v.ft = v.fb = 0;
      focus.forEach((f, i) => { focus[i] = f + ((i === active ? 1 : 0) - f) * k; });
      mine.render(v, reduce.matches ? 0 : now / 1000, night, focus);

      const show = Math.max(0, (cur.ex - 0.55) / 0.45) * (1 - Math.min(1, cur.md * 4));
      root.style.setProperty("--open", show.toFixed(3));
      if (show > 0 && portrait && active >= 0) {
        // one card at a time, tied to its layer by an elbow line down the right side
        const c = callouts[active].getBoundingClientRect();
        const p = mine.corner(active, "right");
        const x = Math.min(w - 12, p.x + 16);
        elbow.setAttribute("points", `${p.x},${p.y} ${x},${p.y} ${x},${c.top + 0.5}`);
        tip.setAttribute("x", String(p.x - 3.5)); tip.setAttribute("y", String(p.y - 3.5));
      }
      if (show > 0 && !portrait)
        callouts.forEach((c, i) => {
          const left = c.dataset.side === "left";
          const r = c.getBoundingClientRect();
          const p = mine!.corner(Number(c.dataset.layer), left ? "left" : "right");
          const x0 = left ? r.right : r.left, y0 = r.top + 0.5;
          const l = svgLines[i];
          l.setAttribute("x1", String(x0)); l.setAttribute("y1", String(y0));
          l.setAttribute("x2", String(x0 + (p.x - x0) * show)); l.setAttribute("y2", String(y0 + (p.y - y0) * show));
          svgDots[i].setAttribute("x", String(p.x - 3.5)); svgDots[i].setAttribute("y", String(p.y - 3.5));
        });
    };

    /* drag sideways to turn the block */
    let drag: number | null = null;
    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("a,button,summary,input,p,h1,h2,h3,li,dl,[role=dialog],[data-solid]")) return;
      drag = e.clientX;
      root.classList.add("is-dragging");
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !reduce.matches) back.poke(e.clientX, e.clientY);
      if (drag === null) return;
      spinTo -= ((e.clientX - drag) / w) * 5;
      drag = e.clientX;
    };
    const up = () => { drag = null; root.classList.remove("is-dragging"); };
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    size();
    document.fonts?.ready.then(() => { if (!dead) measure(); });
    raf = requestAnimationFrame(frame);
    // three.js is only fetched on the home page, after the text is already on screen
    import("./mine")
      .then(({ createMine }) => {
        if (dead) return;
        mine = createMine(gl.current!, window.innerWidth < 760);
        mine.resize(w, h);
        gl.current!.classList.add("is-ready");
      })
      .catch(() => { /* no WebGL: the page still reads fine on the backdrop alone */ });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      mine?.dispose();
      delete root.dataset.nav;
    };
  }, []);

  return (
    <>
      <canvas ref={bg} className="backdrop" aria-hidden />
      <canvas ref={gl} className="stage" aria-hidden />
      <svg ref={lines} className="leaders" aria-hidden>
        {[0, 1, 2, 3].map((i) => <g key={i}><line /><rect width="7" height="7" /></g>)}
        <polyline /><rect className="tip" width="7" height="7" />
      </svg>
    </>
  );
}
