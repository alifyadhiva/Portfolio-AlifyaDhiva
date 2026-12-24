"use client";
import { useState } from "react";
import { CERT_ITEMS, FEATURED_CERTS, type CertItem, type FeaturedCert } from "@/data/certs";
import DocViewer, { type Doc } from "./DocViewer";
import { toDoc } from "./CertGallery";
import { click } from "@/lib/ui";

type Entry = FeaturedCert & { cert: CertItem };

const entries: Entry[] = FEATURED_CERTS.flatMap((f) => {
  const cert = CERT_ITEMS.find((c) => c.id === f.id);
  return cert ? [{ ...f, cert }] : [];
});

/** Highlighted credentials: the BNSP competency certificate leads, the GEOVIA courses sit beside it. */
export default function FeaturedCerts() {
  const [doc, setDoc] = useState<Doc | null>(null);
  return (
    <div className="featured">
      {entries.map((e, i) => (
        <button key={e.id} className={`feat ${i === 0 ? "lead" : ""}`} onClick={() => { setDoc(toDoc(e.cert)); click(); }} aria-label={`View ${e.cert.title}`}>
          <span className="feat-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/certs/${e.cert.kind}/pages/${e.cert.id}-${i === 0 ? "1" : "thumb"}.jpg`} alt="" loading="lazy" />
          </span>
          <span className="feat-txt">
            <span className="mono">{e.badge}</span>
            <b>{e.cert.title}</b>
            <span>{e.note}</span>
            <small>{e.issuer}, {e.date}</small>
          </span>
        </button>
      ))}
      {doc && <DocViewer doc={doc} onClose={() => setDoc(null)} />}
    </div>
  );
}
