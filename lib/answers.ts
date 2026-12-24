import { CITY_VIEW, routeMetres, type Category, type City, type Locale, type Text, type Venue } from "./venues";
import { num, weekText } from "./copy";
import { freeToPark, venuesIn } from "./seo";

/** Questions people search for, answered only from the facts in venues.ts. Change the venue and the answer follows. */
export type Answer = { q: Text; a: Text };

const both = (f: (l: Locale) => string): Text => ({ en: f("en"), ar: f("ar") });
const join = (items: string[], l: Locale) => new Intl.ListFormat(l === "ar" ? "ar" : "en-GB", { type: "conjunction" }).format(items);
const names = (vs: Venue[], l: Locale) => join(vs.map((v) => v.name[l]), l);
const withHours = (vs: Venue[], l: Locale) => join(vs.map((v) => `${v.name[l]} (${weekText(v, l)})`), l);
/** The latest closing time of the week, in minutes. Round the clock counts as the latest of all. */
const latest = (v: Venue) => (v.close === undefined ? 9999 : Math.max(v.close, ...(v.week ?? []).map(([, b]) => b)));
const byLatest = (vs: Venue[]) => [...vs].sort((a, b) => latest(b) - latest(a));

const freeParking = (vs: Venue[], where: Text): Answer[] => {
  const free = vs.filter(freeToPark);
  return free.length ? [{ q: { en: `Where is parking free ${where.en}?`, ar: `وين المواقف مجانية ${where.ar}؟` }, a: both((l) => join(free.map((v) => v.name[l]), l) + ".") }] : [];
};
function guards(vs: Venue[], l: Locale) {
  const yes = vs.filter((v) => v.lifeguard), no = vs.filter((v) => !v.lifeguard);
  return [
    yes.length && (l === "ar" ? `يوجد منقذون في الليل داخل المنطقة المضاءة في ${names(yes, l)}.` : `Lifeguards watch the lit area after dark at ${names(yes, l)}.`),
    no.length && (l === "ar" ? `ما قدرنا نتأكد من وجود منقذين في ${names(no, l)}.` : `We could not confirm lifeguards at ${names(no, l)}.`),
  ].filter(Boolean).join(" ");
}

export function cityAnswers(c: City): Answer[] {
  const { en, ar } = CITY_VIEW[c].name, all = venuesIn(c), swim = venuesIn(c, "swim");
  const deep = byLatest(all.filter((v) => v.source !== "confirm" && latest(v) > 26 * 60));
  return [
    ...(deep.length ? [{ q: { en: `What is open after 2 AM in ${en}?`, ar: `شو مفتوح بعد الساعة ٢ ص في ${ar}؟` }, a: both((l) => withHours(deep, l) + ".") }] : []),
    ...(swim.length ? [{ q: { en: `Where can you swim at night in ${en}?`, ar: `وين تسبح في الليل في ${ar}؟` }, a: both((l) => `${withHours(swim, l)}. ${guards(swim, l)}`) }] : []),
    ...freeParking(all, { en: `in ${en}`, ar: `في ${ar}` }),
  ];
}

export function catAnswers(c: City, cat: Category): Answer[] {
  const { en, ar } = CITY_VIEW[c].name, vs = venuesIn(c, cat), late = byLatest(vs);
  if (cat === "swim") return [
    { q: { en: `Are there lifeguards at night on ${en} beaches?`, ar: `هل يوجد منقذون في الليل على شواطئ ${ar}؟` }, a: both((l) => `${guards(vs, l)} ${l === "ar" ? "اسبح داخل المنطقة المضاءة فقط." : "Swim only inside the lit section."}`) },
    { q: { en: `What time do the night beaches open in ${en}?`, ar: `متى تفتح الشواطئ الليلية في ${ar}؟` }, a: both((l) => withHours(vs, l) + ".") },
    ...freeParking(vs, { en: "at the night beaches", ar: "عند الشواطئ الليلية" }),
  ];
  if (cat === "padel") return [
    { q: { en: `Which indoor padel club in ${en} stays open latest?`, ar: `أي نادي بادل داخلي في ${ar} يسهر أكثر؟` }, a: both((l) => withHours(late, l) + ".") },
    ...freeParking(vs, { en: `at padel clubs in ${en}`, ar: `عند نوادي البادل في ${ar}` }),
  ];
  if (cat === "cafe") {
    const cool = vs.filter((v) => v.ac);
    return [
      { q: { en: `Which café in ${en} is open latest?`, ar: `أي مقهى في ${ar} يسهر أكثر؟` }, a: both((l) => withHours(late, l) + ".") },
      { q: { en: `Which late cafés in ${en} are air-conditioned?`, ar: `أي مقاهي السهر في ${ar} مكيّفة؟` }, a: both((l) => names(cool, l) + ".") },
    ];
  }
  const long = [...vs].sort((a, b) => routeMetres(b) - routeMetres(a)), under = vs.filter((v) => v.parking === "basement" || v.parking === "covered");
  return [
    { q: { en: `How long are the cool walks in ${en}?`, ar: `كم طول الممرات الباردة في ${ar}؟` }, a: both((l) => join(long.map((v) => `${v.name[l]} (${l === "ar" ? `حوالي ${num(routeMetres(v), l)} متر` : `about ${routeMetres(v)} metres`})`), l) + ".") },
    ...(under.length ? [{ q: { en: `Where can you park out of the sun for a walk in ${en}?`, ar: `وين توقف سيارتك بعيد عن الشمس في ${ar}؟` }, a: both((l) => join(under.map((v) => v.name[l]), l) + ".") }] : []),
  ];
}
