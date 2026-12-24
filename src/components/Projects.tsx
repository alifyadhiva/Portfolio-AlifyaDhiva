"use client";
import { useState } from "react";
import Link from "next/link";
import { CARDS, PROJECTS, type Card, type Cat } from "@/data/projects";
import { Reveal, click } from "@/lib/ui";
import { Stat } from "@/components/About";

const CAT: Record<Cat, string> = { data: "Data", ml: "Machine learning", gis: "GIS & mining" };
const FILTERS: { id: "all" | Cat; label: string }[] = [
  { id: "all", label: "All" },
  { id: "data", label: CAT.data },
  { id: "ml", label: CAT.ml },
  { id: "gis", label: CAT.gis },
];

// What a visitor can check for each card: a live demo, public code, or a case study only.
function evidenceOf(href?: string) {
  if (!href) return "In progress";
  const slug = href.split("/").filter(Boolean).pop();
  const links = PROJECTS.find((p) => p.slug === slug)?.links ?? [];
  const has = (k: string) => links.some((l) => l.kind === k);
  if (has("soon") && has("demo")) return "Case study + related demo";
  if (has("repo") && has("demo")) return "Code + live demo";
  if (has("demo")) return "Live demo";
  if (has("repo")) return "Public code";
  return "Case study, private code";
}

function Shot({ c }: { c: Card }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/img/${c.img}.jpg`} alt="" loading="lazy" />;
}

function Row({ c, on, show }: { c: Card; on: boolean; show: () => void }) {
  const inner = (
    <>
      <span className="row-shot"><Shot c={c} /></span>
      <span className="row-main">
        <b>{c.title}</b>
        <span className="row-text">{c.text}</span>
      </span>
      <span className="row-meta mono"><span>{CAT[c.cat]}</span><span>{evidenceOf(c.href)}</span></span>
    </>
  );
  const props = { className: `row ${on ? "on" : ""}`, onPointerEnter: show, onFocus: show };
  return (
    <li>
      {c.href ? <Link {...props} href={c.href} onClick={() => click()}>{inner}</Link> : <div {...props}>{inner}</div>}
    </li>
  );
}

export default function Projects() {
  const [f, setF] = useState<"all" | Cat>("all");
  const [id, setId] = useState(CARDS[0].id);
  const list = CARDS.filter((c) => f === "all" || c.cat === f);
  const cur = list.find((c) => c.id === id) ?? list[0];
  const live = PROJECTS.filter((p) => p.links.some((l) => l.kind === "demo") && !p.links.some((l) => l.kind === "soon")).length;

  return (
    <>
      <section id="projects" className="chapter day" data-tone="day" data-view="model">
        <Reveal className="copy">
          <p className="label">03 / Projects</p>
          <h2>from raw ground to a block model.</h2>
          <p className="body">A collection of my work in data engineering, machine learning, GIS analysis, geology and mining.</p>
          <dl className="stats">
            <Stat k="Case studies" v={String(PROJECTS.length)} />
            <Stat k="With a live demo" v={String(live)} />
          </dl>
        </Reveal>
      </section>
      <section className="solid day index" data-tone="day" data-solid aria-label="Project list">
        <div className="filters" role="group" aria-label="Filter projects">
          {FILTERS.map((x) => (
            <button key={x.id} aria-pressed={f === x.id} onClick={() => { setF(x.id); click("tick"); }}>
              {x.label} <sup>{x.id === "all" ? CARDS.length : CARDS.filter((c) => c.cat === x.id).length}</sup>
            </button>
          ))}
        </div>
        <div className="index-grid">
          <ul className="rows">
            {list.map((c) => <Row key={c.id} c={c} on={c.id === cur.id} show={() => setId(c.id)} />)}
          </ul>
          <div className="preview" aria-hidden>
            <figure key={cur.id}>
              <div className="preview-shot"><Shot c={cur} /></div>
              <figcaption className="titleblock mono">
                <p>{cur.title}</p>
                <p>{cur.tech.join(" / ")}</p>
                <p>{evidenceOf(cur.href)}</p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </>
  );
}
