"use client";
import { useState } from "react";
import { BadgeCheck, CalendarDays, Maximize2 } from "lucide-react";
import { CERT_ITEMS, FEATURED_CERTS, type CertItem, type FeaturedCert } from "@/data/certs";
import DocViewer, { type Doc } from "./DocViewer";
import { toDoc } from "./CertGallery";
import { Reveal, click } from "@/lib/ui";

type Entry = FeaturedCert & { cert: CertItem };

const entries: Entry[] = FEATURED_CERTS.flatMap((f) => {
  const cert = CERT_ITEMS.find((c) => c.id === f.id);
  return cert ? [{ ...f, cert }] : [];
});

/** Highlighted credentials: the BNSP competency certificate as the lead card, GEOVIA courses stacked beside it. */
export default function FeaturedCerts() {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [lead, ...rest] = entries;
  if (!lead) return null;

  const open = (e: Entry) => { setDoc(toDoc(e.cert)); click(); };
  const thumb = (e: Entry) => `/certs/${e.cert.kind}/pages/${e.cert.id}-thumb.jpg`;

  return (
    <div className="featured">
      <div className="feat-head">
        <span className="eyebrow">Highlighted</span>
        <h3 className="engraved">Featured Credentials</h3>
      </div>
      <div className="feat-grid">
        <Reveal>
          <button className="feat-lead sheet stitch" onClick={() => open(lead)} aria-label={`View ${lead.cert.title}`}>
            <span className="ribbon">{lead.badge}</span>
            <span className="feat-thumb tall">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(lead)} alt="" loading="lazy" style={{ aspectRatio: String(lead.cert.ratio) }} />
            </span>
            <span className="feat-meta">
              <b>{lead.cert.title}</b>
              <small><BadgeCheck size={13} /> {lead.issuer}</small>
              <small><CalendarDays size={13} /> {lead.date}</small>
              <span className="feat-note">{lead.note}</span>
              <span className="feat-cta"><Maximize2 size={13} /> View certificate</span>
            </span>
          </button>
        </Reveal>
        <div className="feat-stack">
          {rest.map((e, n) => (
            <Reveal key={e.id} delay={(n + 1) * 90}>
              <button className="feat-row sheet" onClick={() => open(e)} aria-label={`View ${e.cert.title}`}>
                <span className="feat-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb(e)} alt="" loading="lazy" style={{ aspectRatio: String(e.cert.ratio) }} />
                </span>
                <span className="feat-meta">
                  <span className="tagline">{e.badge}</span>
                  <b>{e.cert.title}</b>
                  <small><BadgeCheck size={13} /> {e.issuer} · {e.date}</small>
                  <span className="feat-note">{e.note}</span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
      {doc && <DocViewer doc={doc} onClose={() => setDoc(null)} />}
    </div>
  );
}
