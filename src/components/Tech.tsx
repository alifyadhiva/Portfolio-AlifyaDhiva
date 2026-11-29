import { techInfo, GROUP_ORDER, type TechInfo } from "@/data/stack";

export function TechIcon({ t, size = 18 }: { t: TechInfo; size?: number }) {
  if (t.path) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={t.name} style={{ flex: "none" }}>
        <path d={t.path} fill={t.color} />
      </svg>
    );
  }
  const L = t.lucide!;
  return <L size={size} color={t.color} strokeWidth={2} style={{ flex: "none" }} aria-label={t.name} />;
}

export function TechChip({ name }: { name: string }) {
  const t = techInfo(name);
  return (
    <span className="tech with-ico">
      <TechIcon t={t} size={13} />
      {name}
    </span>
  );
}

export function BuiltWith({ tech }: { tech: string[] }) {
  const items = tech.map(techInfo);
  const groups = GROUP_ORDER.map((g) => ({ g, list: items.filter((i) => i.group === g) })).filter((x) => x.list.length);
  return (
    <div className="builtwith">
      {groups.map(({ g, list }) => (
        <div className="bw-group sheet" key={g}>
          <h3>{g}</h3>
          <ul>
            {list.map((t) => (
              <li key={t.name}>
                <span className="bw-ico"><TechIcon t={t} size={26} /></span>
                <span className="bw-txt">
                  <b>{t.name}</b>
                  {t.note && <small>{t.note}</small>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
