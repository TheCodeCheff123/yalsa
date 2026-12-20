"use client";
import { useEffect, useState } from "react";
import { clock } from "@/lib/copy";
import { openNow, VENUES, type Locale } from "@/lib/venues";

/** The real clock in the venue's own city. The finished pages are static, so this is worked out on the reader's phone. */
export function OpenNow({ id, locale }: { id: string; locale: Locale }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t); }, []);
  const s = now === null ? null : openNow(VENUES.find((v) => v.id === id)!, now), ar = locale === "ar";
  if (!s) return null;
  const at = s.until ?? s.opens, time = at === undefined ? "" : clock(at, locale);
  const text = s.status === "closed" ? (ar ? `مغلق الآن، يفتح ${time}` : `Closed now, opens ${time}`) : s.until === undefined ? (ar ? "مفتوح الآن" : "Open now") : ar ? `مفتوح الآن لين ${time}` : `Open now until ${time}`;
  return <span className={`status status-${s.status}`}>{text}</span>;
}
