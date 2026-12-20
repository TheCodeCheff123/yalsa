"use client";
import { useEffect, useRef } from "react";
import type * as Leaflet from "leaflet";
import type { Map as GLMap } from "maplibre-gl";
import { catOf, statusText, T } from "@/lib/copy";
import { loadStyle, relabel, retone } from "@/lib/mapStyle";
import type { TripView } from "./Trip";
import { CITY_VIEW, type City, type Locale, type Mode, type Venue } from "@/lib/venues";

type Props = {
  venues: Venue[];
  city: City;
  mode: Mode;
  locale: Locale;
  activeId: string | null;
  open: boolean;
  trip: TripView | null;
  onPan: () => void;
  onPick: (id: string) => void;
};

const CREDIT = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://openfreemap.org">OpenFreeMap</a> · <a href="https://openmaptiles.org">OpenMapTiles</a>';
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function MapView({ venues, city, mode, locale, activeId, open, trip, onPan, onPick }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<{ L: typeof Leaflet; m: Leaflet.Map; pins: Leaflet.LayerGroup; lines: Leaflet.LayerGroup; way: Leaflet.LayerGroup } | null>(null);
  const gl = useRef<GLMap | null>(null);
  const pick = useRef(onPick);
  const state = useRef<Props>(null!);
  const shown = useRef<City | null>(null);
  useEffect(() => {
    pick.current = onPick;
    state.current = { venues, city, mode, locale, activeId, open, trip, onPan, onPick };
  });

  // Space the floating controls cover, so places land in the part of the map people can see.
  const padding = () => {
    const wide = innerWidth >= 1024;
    const tray = document.querySelector<HTMLElement>("[data-tray]")?.offsetHeight ?? 300;
    return { top: 96, bottom: wide ? tray + 20 : tray + 12, side: wide ? 90 : 44 };
  };
  const frame = (c: City, animate: boolean) => {
    const it = map.current;
    if (!it) return;
    const p = padding(), o = { paddingTopLeft: [p.side, p.top] as [number, number], paddingBottomRight: [p.side, p.bottom] as [number, number], maxZoom: 13 };
    if (animate && !calm()) it.m.flyToBounds(CITY_VIEW[c].bounds, { ...o, duration: 2.1, easeLinearity: 0.2 });
    else it.m.fitBounds(CITY_VIEW[c].bounds, { ...o, animate: false });
  };

  function draw() {
    const it = map.current, s = state.current;
    if (!it || !s) return;
    const { L } = it;
    it.pins.clearLayers();
    it.lines.clearLayers();
    for (const v of s.venues) {
      const st = statusText(v, s.mode, s.locale), on = v.id === s.activeId;
      if (v.route) {
        const cls = `route ${on ? "route-on" : ""} ${s.mode === "peak" ? "route-peak" : ""}`;
        const line = L.geoJSON({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: v.route.map(([a, b]) => [b, a]) } } as GeoJSON.Feature, { style: { className: `${cls} route-glow`, weight: 14, color: "#38BDF8" }, interactive: false });
        line.addTo(it.lines);
        L.polyline(v.route, { className: `${cls} route-core`, weight: 3.5, color: "#BAE6FD" }).on("click", () => pick.current(v.id)).addTo(it.lines);
        L.polyline(v.route, { className: `${cls} route-flow`, weight: 3.5, color: "#fff", interactive: false }).addTo(it.lines);
      }
      const icon = L.divIcon({
        className: "", iconSize: [48, 48], iconAnchor: [24, 24],
        html: `<span class="pin pin-${v.cat} ${on ? "pin-on" : ""} ${v.featured ? "pin-gold" : ""} is-${st.status}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l5.900 5.900h8.200v8.200L44 24l-5.900 5.900v8.200h-8.200L24 44l-5.900-5.900H9.900v-8.200L4 24l5.900-5.900V9.900h8.200z"/></svg><i class="${catOf(v).icon}"></i><b>${v.title[s.locale]}</b></span>`,
      });
      const mk = L.marker(v.at, { icon, title: `${v.name[s.locale]}, ${st.text}`, alt: v.name[s.locale], riseOnHover: true, zIndexOffset: on ? 1000 : 0, keyboard: true });
      mk.on("click", () => pick.current(v.id)).addTo(it.pins);
      const el = mk.getElement();
      el?.setAttribute("aria-label", `${v.name[s.locale]}, ${st.text}`);
    }
  }

  useEffect(() => {
    let dead = false, off = () => {};
    Promise.all([import("leaflet"), import("@maplibre/maplibre-gl-leaflet"), import("maplibre-gl")]).then(([mod, { maplibreGL }, { setWorkerUrl }]) => {
      if (dead || !box.current) return;
      // Copied there by `npm run mapworker`, because bundlers do not emit this file themselves.
      setWorkerUrl(new URL("/maplibre/maplibre-gl-worker.mjs", location.origin).href);
      const L = (mod as unknown as { default: typeof Leaflet }).default ?? mod;
      const m = L.map(box.current, { zoomControl: false, attributionControl: false, minZoom: 9, maxZoom: 18, zoomSnap: 0.25, maxBounds: [[23.4, 50.2], [26.6, 56.8]], maxBoundsViscosity: 0.6 });
      L.control.attribution({ position: "topleft", prefix: false }).addTo(m);
      loadStyle(state.current.mode, state.current.locale).then((style) => {
        if (dead) return;
        const layer = maplibreGL({ style, interactive: false, attributionControl: false, fadeDuration: 250 } as Parameters<typeof maplibreGL>[0]);
        m.attributionControl.addAttribution(CREDIT);
        layer.addTo(m);
        const g = layer.getMaplibreMap();
        g.once("load", () => {
          if (dead) return;
          gl.current = g;
          // The mode or language may have changed while the map was loading.
          retone(g, state.current.mode);
          relabel(g, state.current.locale);
        });
      }).catch((e) => console.warn("The map background could not load; places still work.", e));
      map.current = { L, m, way: L.layerGroup().addTo(m), lines: L.layerGroup().addTo(m), pins: L.layerGroup().addTo(m) };
      m.on("dragstart", () => state.current.onPan());
      frame(state.current.city, false);
      shown.current = state.current.city;
      draw();
      drawTrip();
      const ro = new ResizeObserver(() => m.invalidateSize({ pan: false }));
      ro.observe(box.current);
      off = () => { ro.disconnect(); m.remove(); };
    });
    return () => { dead = true; off(); map.current = null; gl.current = null; shown.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (gl.current) retone(gl.current, mode); }, [mode]);
  useEffect(() => { if (gl.current) relabel(gl.current, locale); }, [locale]);
  useEffect(draw, [venues, mode, locale, activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (map.current && shown.current !== city) { shown.current = city; frame(city, true); }
  }, [city]); // eslint-disable-line react-hooks/exhaustive-deps

  // Glide to the chosen place, keeping it in the clear area above the cards (or beside the drawer).
  useEffect(() => {
    const it = map.current, v = venues.find((x) => x.id === activeId);
    if (!it || !v || trip || v.city !== shown.current) return;
    const wide = innerWidth >= 1024, p = padding(), size = it.m.getSize();
    const zoom = Math.max(it.m.getZoom(), v.route ? 15 : 14);
    const at = v.route ? it.L.latLngBounds(v.route).getCenter() : it.L.latLng(v.at);
    const drawer = open && wide ? 460 : 0, rtl = document.documentElement.dir === "rtl";
    const midX = size.x / 2 + (rtl ? drawer / 2 : -drawer / 2), midY = open && !wide ? size.y * 0.16 : (p.top + size.y - p.bottom) / 2;
    const c = it.m.unproject(it.m.project(at, zoom).add([size.x / 2 - midX, size.y / 2 - midY]), zoom);
    if (calm()) it.m.setView(c, zoom, { animate: false });
    else it.m.flyTo(c, zoom, { duration: 1.25, easeLinearity: 0.22 });
  }, [activeId, open, !!trip]); // eslint-disable-line react-hooks/exhaustive-deps

  // The way there: the whole route first, then close behind the traveller once they set off.
  const framed = useRef<unknown>(null);
  const dot = useRef<Leaflet.Marker | null>(null);
  function drawTrip() {
    const it = map.current, t = state.current?.trip;
    if (!it) return;
    if (!t) { it.way.clearLayers(); dot.current = null; framed.current = null; return; }
    if (framed.current !== t.line) {
      it.way.clearLayers(); dot.current = null; framed.current = t.line;
      if (t.line.length) {
        it.L.polyline(t.line, { className: "way way-edge", weight: 11, color: "#070b14", interactive: false }).addTo(it.way);
        it.L.polyline(t.line, { className: "way", weight: 6, color: "#f9b040", interactive: false }).addTo(it.way);
        const wide = innerWidth >= 1024, sheet = document.querySelector<HTMLElement>("[data-trip]"), rtl = document.documentElement.dir === "rtl", side = wide ? 480 : 40;
        if (!t.follow) it.m.fitBounds(it.L.latLngBounds(t.line), { paddingTopLeft: [rtl ? side : 40, 70], paddingBottomRight: [rtl ? 40 : side, wide ? 60 : (sheet?.offsetHeight ?? 260) + 40], maxZoom: 17, animate: !calm() });
      }
    }
    if (!t.me) return;
    if (dot.current) dot.current.setLatLng(t.me);
    else dot.current = it.L.marker(t.me, { icon: it.L.divIcon({ className: "", iconSize: [26, 26], iconAnchor: [13, 13], html: '<span class="me"></span>' }), interactive: false, keyboard: false, zIndexOffset: 2000 }).addTo(it.way);
    if (t.follow) {
      const z = Math.max(it.m.getZoom(), 16.5), wide = innerWidth >= 1024, sheet = document.querySelector<HTMLElement>("[data-trip]")?.offsetHeight ?? 260;
      it.m.setView(it.m.unproject(it.m.project(t.me, z).add([0, wide ? 0 : sheet / 2 - 30]), z), z, { animate: !calm() });
    }
  }
  useEffect(drawTrip, [trip]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={box} className="map absolute inset-0" data-mode={mode} role="region" aria-label={T.map[locale]} dir="ltr" />;
}
