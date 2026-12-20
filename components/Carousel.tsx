"use client";
import { useEffect, useRef } from "react";
import { catOf, T, whatsappUrl } from "@/lib/copy";
import type { Locale, Mode, Venue } from "@/lib/venues";
import { placePath } from "@/lib/seo";
import { Badges, StatusPill } from "./Badges";

type Props = {
  venues: Venue[]; activeId: string | null; mode: Mode; locale: Locale; saved: string[];
  onFocus: (id: string) => void; onOpen: (id: string) => void; onSave: (id: string) => void; onGo: (id: string) => void;
};

export function Carousel({ venues, activeId, mode, locale, saved, onFocus, onOpen, onSave, onGo }: Props) {
  const rail = useRef<HTMLUListElement>(null);
  const settle = useRef(0);
  const steering = useRef(false); // true while the rail moves because the map asked it to
  const index = Math.max(0, venues.findIndex((v) => v.id === activeId));

  const nearest = () => {
    const el = rail.current!, mid = el.getBoundingClientRect().left + el.clientWidth / 2;
    let best = 0, gap = Infinity;
    [...el.children].forEach((c, i) => { const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < gap) { gap = d; best = i; } });
    return best;
  };
  const centre = (i: number, smooth = true) => {
    const el = rail.current, card = el?.children[i];
    if (!el || !card) return;
    const a = el.getBoundingClientRect(), b = card.getBoundingClientRect(), by = b.left + b.width / 2 - (a.left + a.width / 2);
    if (Math.abs(by) < 2) return;
    steering.current = true;
    el.scrollBy({ left: by, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" });
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => { steering.current = false; }, 700);
  };
  useEffect(() => { if (activeId) centre(index); }, [activeId]); // eslint-disable-line react-hooks/exhaustive-deps
  // A new city, filter or language starts the row again from its first card.
  const key = venues.map((v) => v.id).join() + locale;
  useEffect(() => { centre(index, false); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrolled = () => {
    if (steering.current) return;
    clearTimeout(settle.current);
    settle.current = window.setTimeout(() => { const v = venues[nearest()]; if (v && v.id !== activeId) onFocus(v.id); }, 130);
  };
  const step = (d: number) => { const v = venues[Math.min(venues.length - 1, Math.max(0, index + d))]; if (v) onFocus(v.id); };

  return (
    <div className="rail-wrap">
      <button className="rail-arrow rail-prev glass" onClick={() => step(-1)} disabled={index === 0} aria-label={T.prev[locale]}><i className="ri-arrow-left-s-line rtl:-scale-x-100" /></button>
      <ul className="rail" ref={rail} onScroll={scrolled} aria-label={T.places[locale]}>
        {venues.map((v, i) => {
          const isSaved = saved.includes(v.id);
          return (
            <li key={v.id} className={`card ${v.featured ? "card-gold" : ""} ${v.id === activeId ? "card-on" : ""}`} style={{ "--glow": v.glow, "--i": i } as React.CSSProperties}>
              <a className="card-hit" href={placePath(v, locale)} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onOpen(v.id); }} aria-label={`${v.name[locale]}, ${T.details[locale]}`} onFocus={(e) => e.currentTarget.matches(":focus-visible") && onFocus(v.id)}></a>
              <span className="card-art"><img src={`/art/${v.id}.webp`} alt="" loading={i < 3 ? "eager" : "lazy"} decoding="async" /></span>
              <div className="card-body">
                <div className="card-meta">
                  <StatusPill v={v} mode={mode} locale={locale} />
                  {mode === "peak" && v.route ? <span className="tag tag-cool">{T.refuge[locale]}</span> : v.featured ? <span className="tag tag-gold">{T.featured[locale]}</span> : null}
                </div>
                <h2>{v.name[locale]}</h2>
                <p className="card-area"><i className={catOf(v).icon} aria-hidden="true" />{v.area[locale]}</p>
              </div>
              <Badges v={v} locale={locale} short />
              <div className="card-actions">
                <button onClick={() => onGo(v.id)} aria-label={`${T.navigate[locale]}, ${v.name[locale]}`} className="act"><i className="ri-navigation-line" />{T.navigate[locale]}</button>
                <a href={whatsappUrl(v, locale)} target="_blank" rel="noreferrer" aria-label={`${T.share[locale]}, ${v.name[locale]}`} className="act act-wa"><i className="ri-whatsapp-line" />{T.shareShort[locale]}</a>
                <button className="act act-icon" aria-pressed={isSaved} onClick={() => onSave(v.id)} aria-label={`${isSaved ? T.unsave[locale] : T.save[locale]}, ${v.name[locale]}`}><i className={isSaved ? "ri-bookmark-fill" : "ri-bookmark-line"} /></button>
              </div>
            </li>
          );
        })}
      </ul>
      <button className="rail-arrow rail-next glass" onClick={() => step(1)} disabled={index >= venues.length - 1} aria-label={T.next[locale]}><i className="ri-arrow-right-s-line rtl:-scale-x-100" /></button>
    </div>
  );
}
