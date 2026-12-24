import { JOBS } from "@/data/site";
import { Reveal } from "@/lib/ui";

export default function Experience() {
  return (
    <div id="experience" className="night" data-tone="night">
      {JOBS.map((j, i) => (
        <section className="chapter job" key={j.id} data-view={`bench${i + 1}`}>
          <Reveal className="copy">
            {i === 0 && <p className="label">04 / Experience</p>}
            <p className="period mono">{j.period}</p>
            <h2>{j.title}</h2>
            <p className="org">{j.org}</p>
            <p className="body">{j.blurb}</p>
            <ul className="wins">{j.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
            <details>
              <summary>Responsibilities</summary>
              <ul>{j.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
            </details>
            <p className="stack mono">{j.stack.join(" / ")}</p>
          </Reveal>
        </section>
      ))}
    </div>
  );
}
