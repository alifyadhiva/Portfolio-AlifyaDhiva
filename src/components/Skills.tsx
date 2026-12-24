import { ABOUT } from "@/data/site";

/** Each skill group is pinned to one layer of the block. */
const LAYERS = [
  { rock: "Overburden", key: "GIS & SPATIAL", title: "GIS & spatial", side: "left" },
  { rock: "Limonite", key: "TOOLS & TECHNOLOGIES", title: "Dashboards", side: "right" },
  { rock: "Saprolite", key: "DATA & ANALYTICS", title: "Data & analytics", side: "left" },
  { rock: "Bedrock", key: "DATABASE", title: "Database", side: "right" },
] as const;

export default function Skills() {
  return (
    <section id="skills" className="skills day" data-tone="day">
      <span className="anchor" data-view="closed" style={{ top: "30vh" }} />
      <span className="anchor" data-view="open" style={{ top: "118vh" }} />
      <span className="anchor" data-view="open" style={{ top: "362vh" }} />
      <div className="sheet-frame">
        <div className="skills-head">
          <p className="label">02 / Skills</p>
          <h2>my skills cover all layers.</h2>
        </div>
        <ul className="callouts">
          {LAYERS.map((l, i) => (
            <li key={l.key} className={`callout c${i} ${l.side}`} data-layer={i} data-side={l.side}>
              <span className="mono">{l.rock}<i>{i + 1} / {LAYERS.length}</i></span>
              <b>{l.title}</b>
              <span>{ABOUT.skills.find((s) => s.key === l.key)!.items.join(", ")}</span>
            </li>
          ))}
        </ul>
        <div className="titleblock mono" aria-hidden>
          <p>Drawing 02</p><p>Laterite profile, exploded</p><p>Not to scale</p>
        </div>
      </div>
    </section>
  );
}
