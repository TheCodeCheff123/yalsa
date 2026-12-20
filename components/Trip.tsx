"use client";
import { useEffect, useRef, useState } from "react";
import { directionsUrl, T } from "@/lib/copy";
import { distanceText, findRoute, locate, metresBetween, stepText, timeText, type Point, type Route, type Travel } from "@/lib/directions";
import type { Locale, Venue } from "@/lib/venues";

export type TripView = { line: Point[]; me: Point | null; follow: boolean };
type Problem = "denied" | "lost" | "far" | "failed";
type Props = { v: Venue; locale: Locale; follow: boolean; setFollow: (f: boolean) => void; onView: (t: TripView) => void; onClose: () => void };

const FAR = 150_000;

/** Takes someone from where they stand to the venue without leaving the app. */
export function Trip({ v, locale, follow, setFollow, onView, onClose }: Props) {
  const [travel, setTravel] = useState<Travel | null>(null);
  const [me, setMe] = useState<{ at: Point; fuzz: number } | null>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [going, setGoing] = useState(false);
  const [list, setList] = useState(false);
  const [tries, setTries] = useState(0);
  const panel = useRef<HTMLElement>(null);
  const asked = useRef(0);
  const got = useRef(""); // the travel mode and try the current route answers

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    if (!navigator.geolocation) { setProblem("denied"); return; }
    const id = navigator.geolocation.watchPosition(
      (p) => { setProblem((x) => (x === "denied" || x === "lost" ? null : x)); setMe({ at: [p.coords.latitude, p.coords.longitude], fuzz: p.coords.accuracy }); },
      (e) => setProblem((x) => x ?? (e.code === e.PERMISSION_DENIED ? "denied" : "lost")),
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 20_000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [tries]);

  const crow = me ? metresBetween(me.at, v.at) : 0, far = crow > FAR;
  const mode: Travel = travel ?? (crow > 1500 ? "car" : "foot");
  const spot = me && route ? locate(route, me.at) : null;
  const arrived = going && !!me && crow < 45;
  // Off the line by more than the phone's own error means a missed turn.
  const strayed = going && !arrived && !!spot && !!me && spot.off > Math.max(60, me.fuzz * 1.5);

  const start = useRef<Point | null>(null);
  useEffect(() => { start.current = me?.at ?? null; });
  const ready = !!me && !far;
  useEffect(() => {
    const key = `${mode}${tries}`;
    if (!ready || !start.current || (got.current === key && !strayed)) return;
    const stop = new AbortController(), from = start.current;
    // The shared server allows one question a second, and a lost driver should not ask more than once in ten.
    const wait = Math.max(0, asked.current + (strayed ? 10_000 : 1100) - Date.now());
    const t = setTimeout(() => {
      asked.current = Date.now();
      findRoute(from, v.at, mode, stop.signal).then((r) => { got.current = key; setRoute(r); setProblem(null); }, () => { if (!stop.signal.aborted) setProblem("failed"); });
    }, wait);
    return () => { clearTimeout(t); stop.abort(); };
  }, [ready, mode, v, strayed, tries]);

  useEffect(() => { onView({ line: far ? [] : (route?.line ?? []), me: me?.at ?? null, follow: going && follow }); }, [route, me, going, follow, far]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the screen awake while someone is following the route.
  useEffect(() => {
    if (!going) return;
    let lock: WakeLockSentinel | null = null, over = false;
    const hold = () => { if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").then((l) => { if (over) l.release(); else lock = l; }, () => {}); };
    hold();
    document.addEventListener("visibilitychange", hold);
    return () => { over = true; document.removeEventListener("visibilitychange", hold); lock?.release(); };
  }, [going]);

  const total = route?.along.at(-1) || 1, share = spot ? spot.done / total : 0, done = route ? share * route.metres : 0;
  const left = route ? route.metres - done : 0, nextAt = route ? Math.max(1, route.steps.findIndex((s) => s.at > done + 8)) : 0;
  const next = route?.steps[route.steps.some((s) => s.at > done + 8) ? nextAt : route.steps.length - 1];
  const shown = problem ?? (far ? "far" : null);
  const say = { denied: T.tripDenied, lost: T.tripLost, far: T.tripFar, failed: T.tripFailed };
  const retry = () => { setProblem(null); setTries((n) => n + 1); };

  return (
    <section ref={panel} className="trip glass" data-trip role="region" aria-label={`${T.tripTo[locale]} ${v.name[locale]}`} tabIndex={-1} style={{ "--glow": v.glow } as React.CSSProperties} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <header className="trip-head">
        <div><small>{T.tripTo[locale]}</small><h2>{v.name[locale]}</h2></div>
        <button className="round trip-x" onClick={onClose} aria-label={T.tripEnd[locale]}><i className="ri-close-line" aria-hidden="true" /></button>
      </header>

      <div aria-live="polite">
        {shown ? (
          <p className="trip-note">{say[shown][locale]}</p>
        ) : arrived ? (
          <p className="trip-next"><i className="ri-map-pin-2-fill" aria-hidden="true" /><span><b>{T.tripArrived[locale]}</b>{v.tip[locale]}</span></p>
        ) : !route ? (
          <p className="trip-note trip-wait">{(me ? T.tripFinding : T.tripLocating)[locale]}<small>{T.tripPrivacy[locale]}</small></p>
        ) : going && next ? (
          <p className="trip-next"><i className={stepText(next, locale).icon} aria-hidden="true" /><span><b>{stepText(next, locale).text}</b>{strayed ? T.tripStrayed[locale] : distanceText(next.at - done, locale)}</span></p>
        ) : null}
      </div>

      {route && !shown && !arrived && (
        <>
          <div className="trip-sum">
            <p><b>{timeText(route.seconds * (1 - share), locale)}</b><span>{distanceText(left, locale)}{mode === "car" && ` · ${T.tripTraffic[locale]}`}</span></p>
            <div className="trip-mode" role="group" aria-label={T.tripMode[locale]}>
              {(["car", "foot"] as const).map((m) => <button key={m} aria-pressed={mode === m} aria-label={(m === "car" ? T.drive : T.walkMode)[locale]} onClick={() => { if (m !== mode) { setRoute(null); setTravel(m); } }}><i className={m === "car" ? "ri-car-line" : "ri-walk-line"} aria-hidden="true" /></button>)}
            </div>
          </div>
          {list && <ol className="trip-steps">{route.steps.map((s, i) => { const t = stepText(s, locale); return <li key={i} aria-current={going && s === next ? "step" : undefined} data-past={going && s.at < done}><i className={t.icon} aria-hidden="true" /><span>{t.text}</span><small>{i < route.steps.length - 1 && distanceText(route.steps[i + 1].at - s.at, locale)}</small></li>; })}</ol>}
        </>
      )}

      <footer className="trip-foot">
        {shown ? (shown !== "far" && <button className="btn-gold" onClick={retry}>{T.tripRetry[locale]}</button>)
          : arrived ? <button className="btn-gold" onClick={onClose}>{T.tripDone[locale]}</button>
          : route && (going
            ? <button className="btn-gold" disabled={follow} onClick={() => setFollow(true)}><i className="ri-focus-3-line" aria-hidden="true" />{(follow ? T.tripFollowing : T.tripCentre)[locale]}</button>
            : <button className="btn-gold" onClick={() => { setGoing(true); setFollow(true); }}><i className="ri-navigation-fill" aria-hidden="true" />{T.tripStart[locale]}</button>)}
        {route && !shown && !arrived && <button className="act" aria-expanded={list} onClick={() => setList(!list)}><i className="ri-list-check" aria-hidden="true" />{T.tripSteps[locale]}</button>}
        <a className={going && !arrived ? "act act-icon" : "act"} href={directionsUrl(v)} target="_blank" rel="noreferrer" aria-label={T.tripGoogle[locale]}><i className="ri-external-link-line" aria-hidden="true" />{(!going || arrived) && T.tripGoogleShort[locale]}</a>
      </footer>
      {route && !shown && <p className="trip-credit">{T.tripCredit[locale]} <a href="https://www.fossgis.de/arbeitsgruppen/osm-server/nutzungsbedingungen/" target="_blank" rel="noreferrer">OSRM, FOSSGIS</a> · <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">{T.tripFix[locale]}</a></p>}
    </section>
  );
}
