"use client";
import { useEffect, useRef, useState } from "react";
import { clock, num, SOURCE, T, whatsappUrl } from "@/lib/copy";
import { MODES, routeMetres, type Locale, type Mode, type Venue } from "@/lib/venues";
import { placePath } from "@/lib/seo";
import { Badges, StatusPill } from "./Badges";

type Props = {
  v: Venue; index: number; total: number; mode: Mode; locale: Locale; saved: boolean;
  onStep: (d: number) => void; onClose: () => void; onSave: () => void; onGo: () => void;
};

/** A day from noon to noon, so the night sits in the middle where it belongs. */
function NightLine({ v, mode, locale }: { v: Venue; mode: Mode; locale: Locale }) {
  const at = (m: number) => (((m - 720) % 1440) + 1440) % 1440 / 14.4;
  const spans: [number, number][] = [];
  if (v.open === undefined || v.close === undefined) spans.push([0, 100]);
  else {
    const a = at(v.open), len = (v.close - v.open) / 14.4;
    spans.push([a, Math.min(100, a + len)]);
    if (a + len > 100) spans.push([0, a + len - 100]);
  }
  return (
    <div className="nightline" aria-hidden="true">
      <div className="nightline-bar">
        {spans.map(([a, b], i) => <span key={i} style={{ insetInlineStart: `${a}%`, width: `${b - a}%` }} />)}
        <b style={{ insetInlineStart: `${at(MODES[mode].minute)}%` }} />
      </div>
      <div className="nightline-scale">{[720, 1080, 1440, 1800, 2160].map((m) => <span key={m}>{clock(m, locale)}</span>)}</div>
    </div>
  );
}

export function Drawer({ v, index, total, mode, locale, saved, onStep, onClose, onSave, onGo }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null);
  const shut = () => { setClosing(true); setTimeout(onClose, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380); };
  const doShut = useRef(shut);
  useEffect(() => { doShut.current = shut; });
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") doShut.current();
      if (e.key === "Tab") {
        const f = [...panel.current!.querySelectorAll<HTMLElement>("a,button")], first = f[0], last = f[f.length - 1], a = document.activeElement;
        if (e.shiftKey && (a === first || a === panel.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
      }
    };
    addEventListener("keydown", key);
    return () => { removeEventListener("keydown", key); back?.focus?.({ preventScroll: true }); };
  }, []);
  useEffect(() => { panel.current?.querySelector(".drawer-scroll")?.scrollTo({ top: 0 }); }, [v.id]);

  // Pull the picture down to put the sheet away.
  const down = (e: React.PointerEvent) => {
    if (innerWidth >= 1024 || (e.target as HTMLElement).closest("button,a")) return;
    if (panel.current!.querySelector(".drawer-scroll")!.scrollTop > 0) return;
    drag.current = { y: e.clientY, t: e.timeStamp, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    drag.current.dy = dy;
    panel.current!.style.transition = "none";
    panel.current!.style.translate = `0 ${dy}px`;
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    panel.current!.style.transition = "";
    if (d.dy > 120 || d.dy / (e.timeStamp - d.t) > 0.6) { panel.current!.style.translate = "0 100%"; shut(); } else panel.current!.style.translate = "";
  };

  const metres = routeMetres(v);
  return (
    <div className={`drawer-wrap ${closing ? "is-closing" : ""}`}>
      <div className="scrim" onClick={shut} />
      <div ref={panel} className={`drawer ${v.featured ? "drawer-gold" : ""}`} role="dialog" aria-modal="true" aria-labelledby="place" tabIndex={-1} style={{ "--glow": v.glow } as React.CSSProperties}>
        <div className="drawer-scroll">
          <header className="hero" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <span className="grab" aria-hidden="true" />
            <img key={v.id} src={`/art/${v.id}.webp`} alt="" draggable={false} className="hero-art" />
            <div className="hero-shade" />
            <button className="round glass hero-close" onClick={shut} aria-label={T.close[locale]}><i className="ri-close-line" /></button>
            <p className="hero-title" key={`t-${v.id}-${locale}`} aria-hidden="true">{v.title[locale]}</p>
            <div className="hero-foot">
              <p className="count" aria-hidden="true"><b>{num(String(index + 1).padStart(2, "0"), locale)}</b> / {num(String(total).padStart(2, "0"), locale)}</p>
              <div className="flex gap-2">
                <button className="round glass" onClick={() => onStep(-1)} aria-label={T.prev[locale]}><i className="ri-arrow-left-line rtl:-scale-x-100" /></button>
                <button className="round glass" onClick={() => onStep(1)} aria-label={T.next[locale]}><i className="ri-arrow-right-line rtl:-scale-x-100" /></button>
              </div>
            </div>
          </header>
          <div className="drawer-body" key={`b-${v.id}-${locale}`}>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill v={v} mode={mode} locale={locale} />
              {v.featured && <span className="tag tag-gold">{T.featured[locale]}</span>}
              {mode === "peak" && v.route && <span className="tag tag-cool">{T.refuge[locale]}</span>}
            </div>
            <div>
              <h2 id="place">{v.name[locale]}</h2>
              <p className="drawer-area">{v.area[locale]}</p>
            </div>
            <Badges v={v} locale={locale} />
            <p className="drawer-line">{v.line[locale]}</p>
            {v.route && (
              <div className="walk">
                <p><b>{num(metres, locale)}</b><span>{(v.openAir ? T.metresAir : T.metres)[locale]}</span></p>
                <p><b>{num(Math.max(1, Math.round(metres / 75)), locale)}</b><span>{T.minutes[locale]}</span></p>
                {v.indicative && <small>{T.indicative[locale]}</small>}
              </div>
            )}
            <section>
              <h3>{T.hours[locale]}</h3>
              <p>{v.hours[locale]}</p>
              <NightLine v={v} mode={mode} locale={locale} />
              <small>{SOURCE[v.source][locale]} {T.ramadan[locale]}</small>
            </section>
            <section><h3>{T.parking[locale]}</h3><p>{v.parkingNote[locale]}</p></section>
            <section><h3>{T.tip[locale]}</h3><p>{v.tip[locale]}</p></section>
            <a className="drawer-more" href={placePath(v, locale)}>{T.fullPage[locale]}</a>
          </div>
        </div>
        <footer className="drawer-foot">
          <button className="btn-gold" onClick={onGo}><i className="ri-navigation-fill" aria-hidden="true" />{T.navigate[locale]}</button>
          <a className="btn-wa" href={whatsappUrl(v, locale)} target="_blank" rel="noreferrer" aria-label={T.share[locale]}><i className="ri-whatsapp-fill" aria-hidden="true" />{T.shareShort[locale]}</a>
          <button className="btn-save" aria-pressed={saved} onClick={onSave} aria-label={saved ? T.unsave[locale] : T.save[locale]}><i className={saved ? "ri-bookmark-fill" : "ri-bookmark-line"} /></button>
        </footer>
      </div>
    </div>
  );
}
