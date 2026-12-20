import { badges, statusText } from "@/lib/copy";
import type { Locale, Mode, Venue } from "@/lib/venues";

export function Badges({ v, locale, short }: { v: Venue; locale: Locale; short?: boolean }) {
  return (
    <ul className="badges">
      {badges(v, locale, short).map((b) => (
        <li key={b.key} className={`badge badge-${b.tone}`}><i className={b.icon} aria-hidden="true" />{b.text}</li>
      ))}
    </ul>
  );
}

export function StatusPill({ v, mode, locale }: { v: Venue; mode: Mode; locale: Locale }) {
  const s = statusText(v, mode, locale);
  return <span className={`status status-${s.status}`} key={s.text}>{s.text}</span>;
}
