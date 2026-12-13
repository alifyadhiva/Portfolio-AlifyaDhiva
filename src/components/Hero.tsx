"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import TerrainField from "@/components/TerrainField";
import Link from "next/link";
import { ArrowRight, FileText, Database, FolderOpen, Github, Layers, Linkedin, Mail, MessageCircle, TrendingUp } from "lucide-react";
import { LINKS, PERSON, STATS } from "@/data/site";
import { Odometer, click } from "@/lib/ui";

const ICONS = { folder: FolderOpen, db: Database, layers: Layers, trend: TrendingUp } as const;

export default function Hero() {
  const [holes, setHoles] = useState(0);
  const onDrill = useCallback((n: number) => setHoles(n), []);
  const field = useRef<HTMLDivElement>(null);

  // parallax: the name floats up faster than the map as you scroll away
  useEffect(() => {
    const el = field.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, el.offsetHeight);
        el.style.setProperty("--sy", String(y));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section id="home" className="hero">
      <div className="hero-field" ref={field} tabIndex={0} aria-label="Interactive topographic map. Press Enter to drill a hole.">
        <TerrainField onDrill={onDrill} />
        <div className="hero-center">
          <span className="eyebrow">Geology · GIS · Data engineering</span>
          <h1 className="hero-name">{PERSON.name}</h1>
          <p className="role">{PERSON.roles}</p>
          <p className="lead">{PERSON.tagline}</p>
          <div className="hero-actions">
            <a href="#projects" className="key" onClick={() => click()}>
              View my projects <ArrowRight size={18} />
            </a>
            <Link href="/cv/" className="key light" onClick={() => click()}>
              <FileText size={18} /> View CV
            </Link>
          </div>
          <div className="social">
            <a className="iconkey" href={LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" onClick={() => click()}><Linkedin size={18} /></a>
            <a className="iconkey" href={LINKS.github} target="_blank" rel="noreferrer" aria-label="GitHub" onClick={() => click()}><Github size={18} /></a>
            <a className="iconkey" href={LINKS.emailCompose} target="_blank" rel="noreferrer" aria-label="Email" onClick={() => click()}><Mail size={18} /></a>
            <a className="iconkey" href={LINKS.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp" onClick={() => click()}><MessageCircle size={18} /></a>
          </div>
        </div>
        <p className="drill-hint" aria-live="polite">
          {holes === 0 ? "Click, tap or press Enter on the map to drill a hole" : `${holes} ${holes === 1 ? "hole" : "holes"} drilled · the data follows the newest one`}
        </p>
      </div>

      <div className="wrap">
        <div className="gauges raised">
          {STATS.map((s) => {
            const Icon = ICONS[s.icon as keyof typeof ICONS];
            return (
              <div className="gauge-cell" key={s.label}>
                <span className="gauge-ico leather"><Icon size={26} /></span>
                <div>
                  {s.text ? <div className="gauge-big">{s.text}</div> : <Odometer to={s.value} suffix={s.suffix} />}
                  <div className="gauge-sub">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
