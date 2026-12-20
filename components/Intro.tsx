"use client";
import { useEffect, useRef, useState } from "react";
import { T } from "@/lib/copy";
import { cityPath } from "@/lib/seo";
import { CITIES, CITY_VIEW, type Locale } from "@/lib/venues";
import { LangSwitch } from "./LangSwitch";

/** The way in: an arcade at night. Entering walks the camera through the far arch and onto the map. */
export function Intro({ locale, setLocale, onEnter }: { locale: Locale; setLocale: (l: Locale) => void; onEnter: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (document.documentElement.dataset.in) { setGone(true); onEnter(); }
    else btn.current?.focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (gone) return null;
  const enter = () => {
    if (leaving) return;
    setLeaving(true);
    try { sessionStorage.yalsaIn = "1"; } catch {}
    onEnter();
    setTimeout(() => setGone(true), matchMedia("(prefers-reduced-motion: reduce)").matches ? 350 : 2000);
  };
  return (
    <section className={`intro ${leaving ? "intro-leaving" : ""}`} aria-label={T.brand[locale]} inert={leaving}>
      <picture>
        <source media="(min-aspect-ratio: 1/1)" srcSet="/art/intro.webp" />
        <img src="/art/intro-tall.webp" alt="" fetchPriority="high" className="intro-art" />
      </picture>
      <div className="intro-shade" />
      <div className="intro-top"><LangSwitch locale={locale} setLocale={setLocale} /></div>
      <div className="intro-word" key={`w-${locale}`}>
        <h1 lang={locale}>{T.brand[locale]}</h1>
        <p>{T.introMeaning[locale]}</p>
      </div>
      <div className="intro-foot" key={`f-${locale}`}>
        <p className="intro-line">{T.introLead[locale]} <em className="accent">{T.introAccent[locale]}</em></p>
        <p className="intro-body">{T.introBody[locale]}</p>
        <button ref={btn} className="btn-gold" onClick={enter}>{T.enter[locale]}<i className="ri-arrow-right-line rtl:-scale-x-100" aria-hidden="true" /></button>
        <nav className="intro-cities" aria-label={T.city[locale]}>{CITIES.map((c) => <a key={c} href={cityPath(c, locale)}>{CITY_VIEW[c].name[locale]}</a>)}</nav>
      </div>
    </section>
  );
}
