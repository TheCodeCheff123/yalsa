"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATS, T } from "@/lib/copy";
import { CITIES, CITY_VIEW, MODES, statusAt, VENUES, type Category, type City, type Locale, type Mode, type Venue } from "@/lib/venues";
import { Carousel } from "./Carousel";
import { Drawer } from "./Drawer";
import { Intro } from "./Intro";
import { LangSwitch } from "./LangSwitch";
import { MapView } from "./MapView";
import { Mark } from "./Mark";
import { Trip, type TripView } from "./Trip";
import { ThermalToggle } from "./ThermalToggle";

type Filter = "all" | Category | "saved";
const STORE = "yalsa.saved";

// One array per venue, so the map does not redraw its pin on every step.
const alone = new Map<string, Venue[]>();
const ONLY = (v: Venue) => alone.get(v.id) ?? alone.set(v.id, [v]).get(v.id)!;

export function App({ initialLocale }: { initialLocale: Locale }) {
  const [locale, setLang] = useState<Locale>(initialLocale);
  const [city, setCityState] = useState<City>("DXB");
  const [mode, setMode] = useState<Mode>("night");
  const [filter, setFilter] = useState<Filter>("all");
  const [activeId, setActive] = useState<string | null>(null);
  const [openId, setOpen] = useState<string | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [entered, setEntered] = useState(false);
  const [veil, setVeil] = useState(false);
  const [flight, setFlight] = useState(0);
  const [tripId, setTrip] = useState<string | null>(null);
  const [tripView, setTripView] = useState<TripView | null>(null);
  const [follow, setFollow] = useState(false);
  const chips = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(STORE) ?? "[]"); if (Array.isArray(s)) setSaved(s.filter((x) => VENUES.some((v) => v.id === x))); } catch {}
    // A place page can hand over straight to the map: ?place=casato, with &go=1 to start navigating.
    const q = new URLSearchParams(location.search), v = VENUES.find((x) => x.id === q.get("place")), c = CITIES.find((x) => CITY_VIEW[x].slug === q.get("city"));
    if (v) { setCityState(v.city); setActive(v.id); if (q.has("go")) setTrip(v.id); else setOpen(v.id); } else if (c) setCityState(c);
    if (v || c) history.replaceState(history.state, "", location.pathname);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  const venues = useMemo(() => {
    const now = MODES[mode].minute, rank = { open: 0, soon: 1, closed: 2 };
    return VENUES.filter((v) => v.city === city && (filter === "all" || (filter === "saved" ? saved.includes(v.id) : v.cat === filter)))
      // Open places first. In peak heat the cooled walks lead.
      .map((v, i) => ({ v, k: rank[statusAt(v, now)] * 100 + (mode === "peak" && v.route ? -50 : 0) + (v.featured ? -10 : 0) + i }))
      .sort((a, b) => a.k - b.k).map((x) => x.v);
  }, [city, filter, mode, saved]);

  const save = (id: string) => setSaved((s) => {
    const next = s.includes(id) ? s.filter((x) => x !== id) : [...s, id];
    try { localStorage.setItem(STORE, JSON.stringify(next)); } catch {}
    return next;
  });

  // The page dips into shadow while the layout mirrors, so nothing is seen jumping across.
  const setLocale = (l: Locale) => {
    if (l === locale || veil) return;
    const turn = () => {
      setLang(l);
      document.documentElement.lang = l;
      document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
      document.title = T.title[l];
      history.replaceState(history.state, "", l === "ar" ? "/" : "/en/");
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return turn();
    setVeil(true);
    setTimeout(() => { turn(); setTimeout(() => setVeil(false), 60); }, 240);
  };
  const setCity = (c: City) => {
    if (c === city) return;
    setActive(null); setOpen(null); setCityState(c); setFlight((n) => n + 1);
  };
  const choose = (f: Filter) => { setFilter(f); setActive(null); };
  const changeMode = (m: Mode) => { setMode(m); setActive(null); };
  useEffect(() => {
    const row = chips.current, on = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && on) { const a = row.getBoundingClientRect(), b = on.getBoundingClientRect(); row.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: "smooth" }); }
  }, [filter, locale]);

  const openIndex = venues.findIndex((v) => v.id === openId), shown = venues[openIndex] ?? VENUES.find((v) => v.id === openId);
  const step = (d: number) => {
    if (!venues.length) return;
    const v = venues[(openIndex + d + venues.length) % venues.length];
    setOpen(v.id); setActive(v.id);
  };
  const going = VENUES.find((v) => v.id === tripId);
  const go = (id: string) => { setOpen(null); setActive(id); setFollow(false); setTripView(null); setTrip(id); };
  const endTrip = () => { setTrip(null); setTripView(null); };
  const pick = (id: string) => { setActive(id); setOpen(id); };

  return (
    <>
      <main className="app" data-mode={mode} data-entered={entered} data-veil={veil} data-trip-on={!!going} inert={!entered}>
        <MapView venues={going ? ONLY(going) : venues} trip={going ? tripView : null} onPan={() => setFollow(false)} city={city} mode={mode} locale={locale} activeId={activeId} open={!!openId} onPick={pick} />
        <div className="sky" aria-hidden="true" />
        <div className="edges" aria-hidden="true" />
        {flight > 0 && <p className="city-title" key={flight} aria-hidden="true">{CITY_VIEW[city].name[locale]}</p>}

        <div className="ui" inert={!!openId || !!going}>
          <header className="topbar">
            <div className="brand glass"><Mark className="h-6" /><span>{T.brand[locale]}</span></div>
            <ThermalToggle mode={mode} setMode={changeMode} locale={locale} />
            <LangSwitch locale={locale} setLocale={setLocale} />
          </header>

          <div className="tray" data-tray>
            {venues.length ? (
              <Carousel venues={venues} activeId={activeId} mode={mode} locale={locale} saved={saved} onFocus={setActive} onOpen={pick} onSave={save} onGo={go} />
            ) : (
              <div className="empty glass">
                <i className="ri-bookmark-line" aria-hidden="true" />
                <p><b>{T.emptySaved[locale]}</b><span>{T.emptySavedBody[locale]}</span></p>
                <button className="act" onClick={() => choose("all")}>{T.seeAll[locale]}</button>
              </div>
            )}
            <div className="dock glass">
              <div className="cities" role="group" aria-label={T.city[locale]}>
                <span className="city-thumb" data-at={city} />
                {CITIES.map((c) => <button key={c} aria-pressed={city === c} onClick={() => setCity(c)} aria-label={CITY_VIEW[c].name[locale]}>{c}</button>)}
              </div>
              <div className="chips" ref={chips} role="group" aria-label={T.filters[locale]}>
                <button className="chip" aria-pressed={filter === "all"} onClick={() => choose("all")}>{T.all[locale]}</button>
                {CATS.map((c) => <button key={c.id} className={`chip chip-${c.id}`} aria-pressed={filter === c.id} onClick={() => choose(c.id)}><i className={c.icon} aria-hidden="true" />{c.name[locale]}</button>)}
                <button className="chip" aria-pressed={filter === "saved"} onClick={() => choose("saved")}><i className="ri-bookmark-line" aria-hidden="true" />{T.saved[locale]}</button>
              </div>
            </div>
          </div>
        </div>
        {shown && openId && <Drawer v={shown} index={Math.max(0, openIndex)} total={Math.max(1, venues.length)} mode={mode} locale={locale} saved={saved.includes(shown.id)} onStep={step} onClose={() => setOpen(null)} onSave={() => save(shown.id)} onGo={() => go(shown.id)} />}
        {going && <Trip key={going.id} v={going} locale={locale} follow={follow} setFollow={setFollow} onView={setTripView} onClose={endTrip} />}
        <div className="veil" aria-hidden="true" />
      </main>
      <Intro locale={locale} setLocale={setLocale} onEnter={() => setEntered(true)} />
    </>
  );
}
