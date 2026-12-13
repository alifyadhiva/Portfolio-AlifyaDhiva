"use client";
import { useEffect, useMemo, useRef } from "react";

export type DriftItem = { image: string; title: string; href?: string };

type Props = {
  items: DriftItem[];
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  gap?: number;
  tilt?: number; // deg, rotateX of the wall
  turn?: number; // deg, rotateZ of the wall
  roll?: number; // deg, rotateY of the wall
  perspective?: number;
  depth?: number; // px the wall sits behind the screen
  speed?: number; // px per second
  direction?: "up" | "down";
  variance?: number; // 0..1, speed difference between columns
  parallax?: number; // 0..1, how much the wall follows the pointer
  lift?: number; // px a tile rises toward you on hover
  fade?: number; // 0..1, share of the edge that fades out
  dim?: number; // 0..1, overlay opacity
  overlayColor?: string;
  radius?: number;
  pauseOnHover?: boolean;
  grayscale?: boolean;
  interactive?: boolean; // false when used as a background
};

/* A tilted 3D wall of tiles whose columns drift endlessly at slightly different speeds. */
export default function DriftWall({
  items, columns = 5, tileWidth = 200, tileHeight = 132, gap = 18,
  tilt = 16, turn = -14, roll = 0, perspective = 1200, depth = 120,
  speed = 42, direction = "up", variance = 0.45, parallax = 0.6, lift = 64,
  fade = 0.6, dim = 0.55, overlayColor = "#060010", radius = 14,
  pauseOnHover = false, grayscale = false, interactive = true,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);

  // spread the items over the columns, each column long enough to loop seamlessly
  const cols = useMemo(() => {
    if (!items.length) return [];
    const perCol = Math.max(6, Math.ceil(items.length / columns) + 2);
    return Array.from({ length: columns }, (_, c) => {
      const list = Array.from({ length: perCol }, (_, i) => items[(c * 3 + i * columns) % items.length]);
      // fixed pseudo-random speed per column so it renders the same on server and client
      const r = Math.sin((c + 1) * 12.9898) * 43758.5453;
      const jitter = (r - Math.floor(r)) * 2 - 1;
      const loop = list.length * (tileHeight + gap);
      const dur = loop / (speed * (1 + jitter * variance));
      return { list, dur, offset: -((c * 0.37) % 1) * dur };
    });
  }, [items, columns, tileHeight, gap, speed, variance]);

  useEffect(() => {
    const el = root.current, pl = plane.current;
    if (!el || !pl || !parallax || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        pl.style.setProperty("--px", `${x * 40 * parallax}px`);
        pl.style.setProperty("--py", `${y * 30 * parallax}px`);
      });
    };
    // listen on the section around the wall, so it reacts even when it is a background
    const host = el.parentElement ?? el;
    host.addEventListener("pointermove", move);
    return () => { host.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, [parallax]);

  const edge = `${Math.round(fade * 50)}%`;
  return (
    <div
      ref={root}
      className={`drift-wall ${pauseOnHover ? "pause-hover" : ""}`}
      aria-hidden={!interactive}
      style={{
        perspective: `${perspective}px`,
        pointerEvents: interactive ? "auto" : "none",
        WebkitMaskImage: `linear-gradient(to bottom, transparent, #000 ${edge}, #000 calc(100% - ${edge}), transparent)`,
        maskImage: `linear-gradient(to bottom, transparent, #000 ${edge}, #000 calc(100% - ${edge}), transparent)`,
      }}
    >
      <div
        ref={plane}
        className="drift-plane"
        style={{
          gap,
          transform: `translate3d(calc(-50% + var(--px, 0px)), var(--py, 0px), ${-depth}px) rotateX(${tilt}deg) rotateY(${roll}deg) rotateZ(${turn}deg)`,
        }}
      >
        {cols.map((col, c) => (
          <div
            key={c}
            className={`drift-col ${direction}`}
            style={{ gap, animationDuration: `${col.dur}s`, animationDelay: `${col.offset}s` }}
          >
            {[...col.list, ...col.list].map((it, i) => {
              const tile = (
                <img
                  src={it.image}
                  alt={interactive ? it.title : ""}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  style={{ width: tileWidth, height: tileHeight, borderRadius: radius, filter: grayscale ? "grayscale(1)" : undefined }}
                />
              );
              const style = { "--lift": `${lift}px`, borderRadius: radius } as React.CSSProperties;
              return interactive && it.href ? (
                <a key={i} className="drift-tile" href={it.href} target="_blank" rel="noreferrer" style={style} tabIndex={i < col.list.length ? 0 : -1}>{tile}</a>
              ) : (
                <div key={i} className="drift-tile" style={style}>{tile}</div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="drift-dim" style={{ background: overlayColor, opacity: dim }} />
    </div>
  );
}
