import { num } from "./copy";
import type { Locale } from "./venues";

export type Point = [number, number];
export type Travel = "car" | "foot";
export type Step = { type: string; turn?: string; exit?: number; name: string; ref: string; /** Metres from the start of the trip to this turn. */ at: number };
export type Route = { line: Point[]; /** Metres from the start to each point of the line. */ along: number[]; metres: number; seconds: number; steps: Step[] };

/**
 * OpenStreetMap's shared routing server. It needs no key, but allows one request a second and no heavy use,
 * so point NEXT_PUBLIC_ROUTER_URL at your own OSRM server before a busy launch.
 */
const ROUTER = process.env.NEXT_PUBLIC_ROUTER_URL ?? "https://routing.openstreetmap.de";

export function metresBetween(a: Point, b: Point) {
  const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos(((a[0] + b[0]) / 2) * r), y = (b[0] - a[0]) * r;
  return Math.hypot(x, y) * 6_371_000;
}

type Osrm = { code: string; routes?: { distance: number; duration: number; geometry: { coordinates: Point[] }; legs: { steps: { distance: number; name?: string; ref?: string; maneuver: { type: string; modifier?: string; exit?: number } }[] }[] }[] };

export async function findRoute(from: Point, to: Point, travel: Travel, signal: AbortSignal): Promise<Route> {
  const p = ([a, b]: Point) => `${b.toFixed(5)},${a.toFixed(5)}`;
  const res = await fetch(`${ROUTER}/routed-${travel}/route/v1/driving/${p(from)};${p(to)}?overview=full&geometries=geojson&steps=true`, { signal });
  if (!res.ok) throw new Error(`Router answered ${res.status}`);
  const best = ((await res.json()) as Osrm).routes?.[0];
  if (!best) throw new Error("No route");
  const line = best.geometry.coordinates.map(([x, y]): Point => [y, x]), along = [0];
  for (let i = 1; i < line.length; i++) along.push(along[i - 1] + metresBetween(line[i - 1], line[i]));
  let at = 0;
  const steps = best.legs.flatMap((l) => l.steps).map((s) => {
    const step = { type: s.maneuver.type, turn: s.maneuver.modifier, exit: s.maneuver.exit, name: s.name ?? "", ref: s.ref ?? "", at };
    at += s.distance;
    return step;
  }).filter((s, i) => i === 0 || !(["new name", "notification"].includes(s.type) && (!s.turn || s.turn === "straight")) && !/^exit r/.test(s.type));
  return { line, along, metres: best.distance, seconds: best.duration, steps };
}

/** Where a person is on the route: metres covered, and metres away from the line. */
export function locate(route: Route, me: Point) {
  const k = Math.cos((me[0] * Math.PI) / 180), m = 111_320;
  let off = Infinity, done = 0;
  for (let i = 1; i < route.line.length; i++) {
    const a = route.line[i - 1], b = route.line[i];
    const ax = (a[1] - me[1]) * k * m, ay = (a[0] - me[0]) * m, dx = (b[1] - a[1]) * k * m, dy = (b[0] - a[0]) * m;
    const t = Math.min(1, Math.max(0, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < off) { off = d; done = route.along[i - 1] + t * (route.along[i] - route.along[i - 1]); }
  }
  return { off, done };
}

export function distanceText(m: number, l: Locale) {
  if (m < 950) return `${num(Math.max(10, Math.round(m / 10) * 10), l)} ${l === "ar" ? "م" : "m"}`;
  return `${num((m / 1000).toFixed(m < 20_000 ? 1 : 0), l)} ${l === "ar" ? "كم" : "km"}`;
}
export function timeText(s: number, l: Locale) {
  const min = Math.max(1, Math.round(s / 60)), h = Math.floor(min / 60), ar = l === "ar";
  if (!h) return `${num(min, l)} ${ar ? "د" : "min"}`;
  return `${num(h, l)} ${ar ? "س" : "h"}${min % 60 ? ` ${num(min % 60, l)} ${ar ? "د" : "min"}` : ""}`;
}

const TURN: Record<string, [string, string, string]> = {
  left: ["Turn left", "لف يسار", "ri-corner-up-left-line"], right: ["Turn right", "لف يمين", "ri-corner-up-right-line"],
  "slight left": ["Bear left", "خذ يسارك شوي", "ri-arrow-left-up-line"], "slight right": ["Bear right", "خذ يمينك شوي", "ri-arrow-right-up-line"],
  "sharp left": ["Turn sharp left", "لف يسار بقوة", "ri-corner-up-left-line"], "sharp right": ["Turn sharp right", "لف يمين بقوة", "ri-corner-up-right-line"],
  uturn: ["Make a U-turn", "ارجع للخلف", "ri-arrow-go-back-line"], straight: ["Go straight", "كمّل سيدا", "ri-arrow-up-line"],
};
export function stepText(s: Step, l: Locale): { icon: string; text: string } {
  const ar = l === "ar", side = /left/.test(s.turn ?? "") ? 0 : /right/.test(s.turn ?? "") ? 1 : -1;
  // Street names come from the map in Arabic. English readers get one only when it is in Latin letters.
  const road = !s.name || (!ar && /[؀-ۿ]/.test(s.name)) ? s.ref : s.name, on = road ? (ar ? ` على ${road}` : ` onto ${road}`) : "";
  if (s.type === "depart") return { icon: "ri-navigation-line", text: ar ? `ابدأ${road ? ` من ${road}` : " من هني"}` : road ? `Start on ${road}` : "Start here" };
  if (s.type === "arrive") return { icon: "ri-map-pin-2-fill", text: ar ? "وصلت" : "You have arrived" };
  if (/round|rotary/.test(s.type)) return { icon: "ri-restart-line", text: ar ? `عند الدوار خذ ${s.exit ? `المخرج ${num(s.exit, l)}` : "مخرجك"}${on}` : `At the roundabout take ${s.exit ? `exit ${s.exit}` : "your exit"}${on}` };
  if (s.type === "merge") return { icon: "ri-git-merge-line", text: ar ? `ادخل مع الشارع${on}` : `Merge${on}` };
  if (s.type === "off ramp" || s.type === "on ramp" || s.type === "fork") {
    const way = side === 0 ? (ar ? " يسار" : " left") : side === 1 ? (ar ? " يمين" : " right") : "", icon = side === 0 ? "ri-arrow-left-up-line" : side === 1 ? "ri-arrow-right-up-line" : "ri-arrow-up-line";
    if (s.type === "fork") return { icon, text: ar ? `خلّك${way || " سيدا"}${on}` : `Keep${way || " straight"}${on}` };
    return { icon, text: ar ? `${s.type === "off ramp" ? "خذ المخرج" : "ادخل الطريق"}${way}${on}` : `Take the ${s.type === "off ramp" ? "exit" : "ramp"}${way && ` on the${way}`}${on}` };
  }
  const t = TURN[s.turn ?? "straight"] ?? TURN.straight;
  return { icon: t[2], text: (ar ? t[1] : t[0]) + on };
}
