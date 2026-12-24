"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { CERTS } from "@/data/site";
import { CERT_ITEMS } from "@/data/certs";
import CertGallery from "./CertGallery";
import FeaturedCerts from "./FeaturedCerts";
import { Stat } from "./About";
import { Portal, Reveal, click } from "@/lib/ui";

type Light = { img: string; title: string; sub: string } | null;

export default function Certificates() {
  const [lb, setLb] = useState<Light>(null);
  const [tab, setTab] = useState<"course" | "appreciation">("course");
  const count = (k: string) => String(CERT_ITEMS.filter((c) => c.kind === k).length);

  useEffect(() => {
    if (!lb) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && setLb(null);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [lb]);

  return (
    <>
      <section id="certificates" className="chapter day" data-tone="day" data-view="plan">
        <Reveal className="copy">
          <p className="label">05 / Credentials</p>
          <h2>certificates, honors and publications.</h2>
          <p className="body">Courses, awards, conference papers and peer-review activity, with the full certificates one click away.</p>
          <dl className="stats">
            <Stat k="Course certificates" v={count("course")} />
            <Stat k="Appreciation" v={count("appreciation")} />
            <Stat k="Papers" v={String(CERTS.papers.length)} />
          </dl>
        </Reveal>
      </section>

      <section className="solid day creds" data-tone="day" data-solid aria-label="Certificates and papers">
        <h3>Featured credentials</h3>
        <FeaturedCerts />

        <h3>Publications</h3>
        <ol className="papers">
          {CERTS.papers.map((p) => (
            <li key={p.title}>
              <p className="mono">{p.venue}</p>
              <div>
                <h4><a href={p.href} target="_blank" rel="noreferrer" onClick={() => click()}>{p.title}</a></h4>
                <p>{p.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <h3>Honors and awards</h3>
        <div className="honors">
          {CERTS.honors.map((h) => (
            <button key={h.event} onClick={() => { setLb({ img: h.img, title: h.event, sub: `${h.what}: ${h.detail}` }); click(); }} aria-label={`Open ${h.event}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="honor-img"><img src={`/img/${h.img}.jpg`} alt="" loading="lazy" /></span>
              <b>{h.event}</b>
              <small>{h.what}</small>
            </button>
          ))}
        </div>

        <h3>All certificates</h3>
        <CertGallery tab={tab} setTab={setTab} />
      </section>

      {lb && (
        <Portal>
          <div className="lightbox" onClick={() => setLb(null)} role="dialog" aria-modal="true" aria-label={lb.title}>
            <div className="lb-wrap" onClick={(e) => e.stopPropagation()}>
              <button className="iconkey lb-x" onClick={() => setLb(null)} aria-label="Close"><X size={18} /></button>
              <div className="lb-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/img/${lb.img}.jpg`} alt={lb.title} />
                <div className="t"><b>{lb.title}</b><span>{lb.sub}</span></div>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
