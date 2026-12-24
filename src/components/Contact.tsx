import { LINKS } from "@/data/site";

const WAYS = [
  { l: "Email", v: LINKS.email, h: `mailto:${LINKS.email}` },
  { l: "LinkedIn", v: "in/alifyadhiva", h: LINKS.linkedin },
  { l: "GitHub", v: "alifyadhiva", h: LINKS.github },
  { l: "WhatsApp", v: LINKS.whatsappNumber, h: LINKS.whatsapp },
  { l: "Phone", v: LINKS.phone, h: "tel:+6285162800027" },
  { l: "Instagram", v: "@alifyaaw", h: LINKS.instagram },
];

export default function Contact() {
  return (
    <section id="contact" className="solid night outro" data-tone="night" data-solid>
      <p className="outro-ask">Have a data, GIS, or mining project in mind?</p>
      <h2 className="outro-mark">Alifya<span>.</span></h2>
      <ul className="ways">
        {WAYS.map((w) => (
          <li key={w.l}>
            <a href={w.h} target={w.h.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
              <span className="mono">{w.l}</span><b>{w.v}</b>
            </a>
          </li>
        ))}
      </ul>
      <footer>
        <p>© 2026 Alifya Awalia Dhiva</p>
        <p>The pit is an illustration, not a real site.</p>
        <a href="#home">Back to the start</a>
      </footer>
    </section>
  );
}
