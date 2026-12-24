"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PERSON } from "@/data/site";
import { click } from "@/lib/ui";

const ITEMS = [
  ["about", "About"],
  ["skills", "Skills"],
  ["projects", "Projects"],
  ["experience", "Experience"],
  ["certificates", "Credentials"],
  ["contact", "Contact"],
] as const;

export default function Nav({ home = false }: { home?: boolean }) {
  const [open, setOpen] = useState(false);
  const [snd, setSnd] = useState(false);

  useEffect(() => setSnd(localStorage.getItem("snd") === "1"), []);
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open]);

  const goTop = (e: React.MouseEvent) => {
    setOpen(false);
    if (!home) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", "/");
  };
  const toggleSound = () => {
    const n = !snd;
    setSnd(n);
    localStorage.setItem("snd", n ? "1" : "0");
    if (n) click();
  };

  return (
    <>
      {home && <div className="progress" aria-hidden />}
      <header className={`nav ${home ? "nav-home" : ""} ${open ? "is-open" : ""}`}>
        <Link href="/" className="brand" aria-label={`${PERSON.name}, home`} onClick={goTop}>Alifya<span>.</span></Link>
        <nav id="site-menu" className="nav-links" aria-label="Primary">
          {ITEMS.map(([id, label]) => (
            <Link key={id} href={`/#${id}`} onClick={() => { click("tick"); setOpen(false); }}>{label}</Link>
          ))}
          <Link href="/cv/" prefetch={false} onClick={() => { click("tick"); setOpen(false); }}>CV</Link>
          {home && (
            <button className="sound" onClick={toggleSound} aria-pressed={snd} aria-label="Click sounds" title="Click sounds">
              <span className="sound-bars" aria-hidden><i /><i /><i /></span> <span className="sound-txt">Sound {snd ? "on" : "off"}</span>
            </button>
          )}
        </nav>
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu">{open ? "Close" : "Menu"}</button>
      </header>
    </>
  );
}
