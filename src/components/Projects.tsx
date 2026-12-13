"use client";
import { TechChip } from "@/components/Tech";
import { useRef, useState, useLayoutEffect } from "react";
import Link from "next/link";
import { ArrowRight, Database, Layers, Brain } from "lucide-react";
import { CARDS, PROJECTS, type Cat } from "@/data/projects";
import { Reveal, Tilt, click } from "@/lib/ui";
import { useRouter } from "next/navigation";
import CircularCarousel from "@/components/CircularCarousel";

const CAT_LABEL: Record<Cat, string> = { data: "Data", ml: "Machine Learning", gis: "GIS & Mining" };
const RING = CARDS.map((c) => ({
  src: `/img/${c.img}.jpg`,
  alt: c.title,
  title: c.title,
  subtitle: CAT_LABEL[c.cat],
  href: c.href,
}));

const FILTERS: { id: "all" | Cat; label: string }[] = [
  { id: "all", label: "All" },
  { id: "data", label: "Data" },
  { id: "ml", label: "ML" },
  { id: "gis", label: "GIS" },
];

const GROUPS: { id: Cat; title: string; icon: typeof Database; color: string }[] = [
  { id: "data", title: "Data Projects", icon: Database, color: "leather" },
  { id: "ml", title: "ML Analysis", icon: Brain, color: "leather" },
  { id: "gis", title: "GIS, Geology, and Mining Projects", icon: Layers, color: "leather" },
];

// What a visitor can check for each card: a live demo, public code, or a case study only.
function evidenceOf(href?: string): { label: string; tone: "live" | "code" | "case" } {
  const slug = href?.split("/").filter(Boolean).pop();
  const links = PROJECTS.find((p) => p.slug === slug)?.links ?? [];
  const repo = links.some((l) => l.kind === "repo");
  const demo = links.some((l) => l.kind === "demo");
  const priv = links.some((l) => l.kind === "soon");
  if (priv && demo) return { label: "Case study + related demo", tone: "case" };
  if (repo && demo) return { label: "Code + live demo", tone: "live" };
  if (demo) return { label: "Live demo", tone: "live" };
  if (repo) return { label: "Public code", tone: "code" };
  return { label: "Case study, private code", tone: "case" };
}

export default function Projects() {
  const [f, setF] = useState<"all" | Cat>("all");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [thumb, setThumb] = useState({ left: 6, width: 60 });
  const router = useRouter();
  const [ringAt, setRingAt] = useState(0);

  useLayoutEffect(() => {
    const el = refs.current[f];
    if (el) setThumb({ left: el.offsetLeft, width: el.offsetWidth });
  }, [f]);

  return (
    <section id="projects" className="section proj-section">
      <div className="wrap">
        <Reveal>
          <div className="shead">
            <div>
              <span className="eyebrow">Selected work</span>
              <h2 className="title-lg engraved">Projects</h2>
            </div>
            <div style={{ display: "grid", gap: 14, justifyItems: "end" }}>
              <p>A collection of my work in data engineering, GIS Analysis, Geology and Mining</p>
              <div className="switchbar inset" role="tablist" aria-label="Filter projects">
                <span className="sw-thumb" style={{ left: thumb.left, width: thumb.width }} />
                {FILTERS.map((x) => (
                  <button
                    key={x.id}
                    ref={(el) => { refs.current[x.id] = el; }}
                    role="tab"
                    aria-selected={f === x.id}
                    className={`sw-opt ${f === x.id ? "on" : ""}`}
                    onClick={() => { setF(x.id); click("tick"); }}
                  >
                    {x.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="proj-ring" aria-label="All projects, drag or use arrow keys to turn">
          <CircularCarousel
            items={RING}
            preset="cylinder"
            intro="rise"
            cardWidth={220}
            aspectRatio={1}
            speed={14}
            captions
            fadeColor="#ece3d8"
            onChange={setRingAt}
            onItemClick={(it, i) => { if (i === ringAt && typeof it.href === "string") { click(); router.push(it.href); } }}
          />
        </div>

        {GROUPS.filter((g) => f === "all" || f === g.id).map((g) => (
          <div key={g.id + f}>
            <div className="group-title">
              <span className={`chip ${g.color}`}><g.icon size={22} /></span>
              <h3 className="engraved">{g.title}</h3>
              <span className="rule" />
            </div>
            <div className="cards">
              {CARDS.filter((c) => c.cat === g.id).map((c, n) => (
                <Tilt key={c.id} className="card sheet" max={5}>
                  <div style={{ animationDelay: `${n * 60}ms`, display: "contents" }}>
                    <span className="pin" />
                    <div className="shot">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/img/${c.img}.jpg`} alt={c.title} loading="lazy" />
                    </div>
                    {c.href && (() => {
                      const e = evidenceOf(c.href);
                      return <span className={`evidence ${e.tone}`}>{e.label}</span>;
                    })()}
                    <h4>{c.title}</h4>
                    <p>{c.text}</p>
                    <div className="techs">{c.tech.map((t) => <TechChip key={t} name={t} />)}</div>
                    {c.href ? (
                      <Link href={c.href} className="key block" onClick={() => click()}>
                        View Projects <ArrowRight size={16} />
                      </Link>
                    ) : (
                      <span className="key block" aria-disabled="true" style={{ cursor: "default" }}>
                        <span className="led" /> Ongoing Projects
                      </span>
                    )}
                  </div>
                </Tilt>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
