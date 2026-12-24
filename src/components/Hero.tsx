import { LINKS, PERSON } from "@/data/site";

export default function Hero() {
  return (
    <section id="home" className="hero" data-tone="split" data-view="hero">
      <h1 className="wordmark">Alifya<span className="sr-only"> Awalia Dhiva</span></h1>
      <div className="id-mark">
        <b>{PERSON.name}</b>
        <span>Geospatial data engineer</span>
        <span>Geologist</span>
      </div>
      <div className="hero-note">
        <p>{PERSON.tagline}.</p>
        <p className="hero-links">
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href="#contact">Contact</a>
        </p>
        <p className="hint">Drag to turn the pit. Scroll to walk around it.</p>
      </div>
    </section>
  );
}
