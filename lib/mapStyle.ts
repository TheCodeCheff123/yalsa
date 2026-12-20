import type { LayerSpecification, Map as GLMap, StyleSpecification } from "maplibre-gl";
import type { Locale, Mode } from "./venues";

// OpenFreeMap's dark style is the open descendant of CARTO Dark Matter and needs no API key.
const STYLE_URL = "https://tiles.openfreemap.org/styles/dark";

type Tone = Record<"land" | "quarter" | "park" | "water" | "building" | "edge" | "minor" | "major" | "motorway" | "casing" | "label" | "sea" | "halo", string>;
const TONES: Record<Mode, Tone> = {
  night: { land: "#070b14", quarter: "#0a101d", park: "#0b1a22", water: "#0a2440", building: "#101a2e", edge: "#1a2944", minor: "#16213a", major: "#23345a", motorway: "#3b5282", casing: "#0a101d", label: "#93a4c6", sea: "#4f82b8", halo: "#070b14" },
  peak: { land: "#130d0a", quarter: "#19110c", park: "#1a1a10", water: "#0d2a3a", building: "#241810", edge: "#3a2717", minor: "#2c1e14", major: "#4d331d", motorway: "#7d5226", casing: "#160f0a", label: "#cdb08e", sea: "#6fa3b5", halo: "#130d0a" },
};

function paintFor(l: LayerSpecification, t: Tone): Record<string, string> {
  const { id, type } = l;
  if (type === "background") return { "background-color": t.land };
  if (type === "symbol") return id === "water_name" ? { "text-color": t.sea, "text-halo-color": t.water } : { "text-color": t.label, "text-halo-color": t.halo };
  if (type === "fill") {
    if (id === "water") return { "fill-color": t.water };
    if (id === "building") return { "fill-color": t.building, "fill-outline-color": t.edge };
    if (id.includes("residential")) return { "fill-color": t.quarter };
    if (id.includes("park") || id.includes("wood")) return { "fill-color": t.park };
    return { "fill-color": t.land };
  }
  if (type === "line") {
    if (id === "waterway") return { "line-color": t.water };
    if (id.includes("casing")) return { "line-color": t.casing };
    if (id.includes("motorway")) return { "line-color": t.motorway };
    if (id.includes("major")) return { "line-color": t.major };
    if (id.includes("boundary")) return { "line-color": t.edge };
    if (id.includes("dashline")) return { "line-color": t.land };
    return { "line-color": t.minor };
  }
  return {};
}
const nameIn = (l: Locale) => l === "ar"
  ? ["coalesce", ["get", "name:ar"], ["get", "name"]]
  : ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]];
const isNamed = (l: LayerSpecification) => l.type === "symbol" && "text-field" in (l.layout ?? {}) && l.id !== "highway_name_motorway";

export async function loadStyle(mode: Mode, locale: Locale): Promise<StyleSpecification> {
  const res = await fetch(STYLE_URL);
  if (!res.ok) throw new Error(`Map style: ${res.status}`);
  const s = (await res.json()) as StyleSpecification;
  return {
    ...s,
    transition: { duration: 1300, delay: 0 },
    layers: s.layers.map((l) => ({
      ...l,
      // "wood-pattern" is missing from the style's own sprite, so patterns give way to flat colour.
      paint: { ...Object.fromEntries(Object.entries(l.paint ?? {}).filter(([k]) => !k.endsWith("-pattern"))), ...paintFor(l, TONES[mode]) },
      ...(isNamed(l) ? { layout: { ...l.layout, "text-field": nameIn(locale) } } : {}),
    })) as LayerSpecification[],
  };
}

export function retone(map: GLMap, mode: Mode) {
  for (const l of map.getStyle().layers) for (const [k, v] of Object.entries(paintFor(l, TONES[mode]))) map.setPaintProperty(l.id, k as never, v as never);
}
export function relabel(map: GLMap, locale: Locale) {
  for (const l of map.getStyle().layers) if (isNamed(l)) map.setLayoutProperty(l.id, "text-field", nameIn(locale) as never);
}
