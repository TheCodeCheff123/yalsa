"use client";
import { useEffect, useRef, useState } from "react";
import { clock, num, T } from "@/lib/copy";
import { MODES, type Locale, type Mode } from "@/lib/venues";

/** One switch between the two faces of a summer day. The clock winds and the temperature climbs as it turns. */
export function ThermalToggle({ mode, setMode, locale }: { mode: Mode; setMode: (m: Mode) => void; locale: Locale }) {
  const [now, setNow] = useState({ minute: MODES[mode].minute, temp: MODES[mode].temp });
  const from = useRef(now);
  useEffect(() => {
    const a = from.current, b = MODES[mode];
    if (a.minute === b.minute && a.temp === b.temp) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now();
    let id = 0;
    const tick = (t: number) => {
      const k = still ? 1 : Math.min((t - t0) / 1300, 1), e = 1 - (1 - k) ** 3;
      const next = { minute: Math.round((a.minute + (b.minute - a.minute) * e) / (k < 1 ? 5 : 1)) * (k < 1 ? 5 : 1), temp: Math.round(a.temp + (b.temp - a.temp) * e) };
      from.current = next;
      setNow(next);
      if (k < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [mode]);
  const night = mode === "night";
  return (
    <button className="thermal glass" data-mode={mode} role="switch" aria-checked={!night} aria-label={night ? T.toPeak[locale] : T.toNight[locale]} onClick={() => setMode(night ? "peak" : "night")}>
      <span className="orb" aria-hidden="true"><i className="ri-sun-fill" /><i className="ri-moon-fill" /></span>
      <span className="thermal-text">
        <span className="thermal-name" key={`${mode}-${locale}`}>{MODES[mode].name[locale]}</span>
        <span className="thermal-now">{clock(now.minute, locale)}<i aria-hidden="true">•</i><b dir="ltr">{num(now.temp, locale)}°{locale === "en" ? "C" : ""}</b></span>
      </span>
    </button>
  );
}
