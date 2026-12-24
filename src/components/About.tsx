import { ABOUT, BRING } from "@/data/site";
import { PROJECTS } from "@/data/projects";
import { Reveal } from "@/lib/ui";

export function Stat({ k, v, u }: { k: string; v: string; u?: string }) {
  return <div className="stat"><dt>{k}</dt><dd>{v}{u && <small>{u}</small>}</dd></div>;
}

export default function About() {
  const e = ABOUT.education;
  return (
    <div id="about" className="night" data-tone="night">
      <section className="chapter" data-view="about">
        <Reveal className="copy">
          <p className="label">01 / About</p>
          <h2>geology background. <span className="nb">data-driven</span> mindset.</h2>
          <p className="body">{ABOUT.intro}</p>
          <div className="who">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/portrait.jpg" alt="Portrait of Alifya Awalia Dhiva" width={900} height={1125} loading="lazy" />
            <div>
              <b>{e.degree}, {e.school}</b>
              <p>Final project: {e.finalProject}</p>
            </div>
          </div>
          <dl className="stats">
            <Stat k="Documented projects" v={String(PROJECTS.length)} />
            <Stat k="Experience" v="3+" u="years" />
            <Stat k="GPA" v={e.gpa} />
          </dl>
        </Reveal>
      </section>
      <section className="chapter to-right" data-view="bring">
        <Reveal className="copy">
          <h2>what i bring.</h2>
          <p className="body">{ABOUT.summary}</p>
          <dl className="bring">
            {BRING.map((b) => <div key={b.t}><dt>{b.t}</dt><dd>{b.d}</dd></div>)}
          </dl>
        </Reveal>
      </section>
    </div>
  );
}
