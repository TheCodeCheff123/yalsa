import type { Metadata } from "next";
import { CATS, SITE_URL, T, weekText } from "./copy";
import { CITIES, CITY_VIEW, VENUES, type Category, type City, type Locale, type Text, type Venue } from "./venues";

/** Change this when venue facts change. It tells search engines when to look again. */
export const UPDATED = "2026-12-20";
/** Change this when the wording or layout of the pages changes. */
export const REVISED = "2026-12-24";

export const CAT_SLUG: Record<Category, string> = { ac: "cool-walks", swim: "night-beaches", padel: "indoor-padel", cafe: "late-cafes" };
export const path = (l: Locale, ...parts: string[]) => `${l === "ar" ? "/" : "/en/"}${parts.map((p) => `${p}/`).join("")}`;
export const cityPath = (c: City, l: Locale) => path(l, CITY_VIEW[c].slug);
export const placePath = (v: Venue, l: Locale) => path(l, CITY_VIEW[v.city].slug, v.id);
export const catPath = (c: City, cat: Category, l: Locale) => path(l, CITY_VIEW[c].slug, CAT_SLUG[cat]);

export const venuesIn = (c: City, cat?: Category) => VENUES.filter((v) => v.city === c && (!cat || v.cat === cat));
/** A list of one place would only repeat that place's own page, so it does not get one. */
export const catsIn = (c: City) => CATS.filter((k) => venuesIn(c, k.id).length > 1);
export const cityOf = (slug: string) => CITIES.find((c) => CITY_VIEW[c].slug === slug);

export const citySlugs = () => CITIES.map((c) => ({ city: CITY_VIEW[c].slug }));
export const innerSlugs = () => CITIES.flatMap((c) => [...catsIn(c).map((k) => CAT_SLUG[k.id]), ...venuesIn(c).map((v) => v.id)].map((slug) => ({ city: CITY_VIEW[c].slug, slug })));
export function resolve(citySlug: string, slug: string): { city: City; cat?: Category; venue?: Venue } | null {
  const city = cityOf(citySlug);
  if (!city) return null;
  const cat = catsIn(city).find((k) => CAT_SLUG[k.id] === slug)?.id, venue = venuesIn(city).find((v) => v.id === slug);
  return cat || venue ? { city, cat, venue } : null;
}

/* ---------- words ---------- */
type Words = { h1: Text; title: Text; intro: Text };
/** Search results cut descriptions off at about this length, so whole sentences are added only while they fit. */
const fit = (parts: string[], max = 165) => parts.reduce((out, p) => (`${out} ${p}`.length <= max ? `${out} ${p}` : out));
export function cityWords(c: City): Words {
  const { en, ar } = CITY_VIEW[c].name, n = venuesIn(c).length;
  return {
    h1: { en: `Places open late in ${en}`, ar: `أماكن مفتوحة آخر الليل في ${ar}` },
    title: { en: `Places open late at night in ${en}`, ar: `أماكن مفتوحة الآن في ${ar} لين آخر الليل` },
    intro: {
      en: `${n} spots in ${en} for when the sun is too much or the night is too young: night beaches, indoor padel, late cafés and cool places to walk. Each one shows its hours, its parking and whether the doors are open right now.`,
      ar: `أماكن مختارة في ${ar} لعزّ الحر ولآخر الليل: شواطئ ليلية وبادل داخلي ومقاهي سهر وممرات باردة للمشي. ولكل مكان أوقاته ومواقفه، وهل هو مفتوح الآن.`,
    },
  };
}
export function catWords(c: City, cat: Category): Words {
  const { en, ar } = CITY_VIEW[c].name;
  const all: Record<Category, Words> = {
    ac: {
      h1: { en: `Cool places to walk in ${en}`, ar: `أماكن باردة للمشي في ${ar}` },
      title: { en: `Air-conditioned places to walk in ${en}`, ar: `ممرات مكيّفة للمشي في ${ar}` },
      intro: { en: `Get your steps in without the heat. These walks in ${en} are cooled from end to end, with the length, the hours and where to park.`, ar: `امشِ وخلّص خطواتك بعيد عن الحر. ممرات باردة في ${ar} من أولها لآخرها، مع الطول والأوقات والمواقف.` },
    },
    swim: {
      h1: { en: `Night beaches in ${en}`, ar: `شواطئ ليلية في ${ar}` },
      title: { en: `Night beaches in ${en}: where to swim after dark`, ar: `شواطئ ليلية في ${ar}: وين تسبح بعد الغروب` },
      intro: { en: `Swim after sunset, when the sand is cool enough to stand on. These ${en} beaches have light towers and lifeguards at night.`, ar: `اسبح بعد الغروب لما يبرد الرمل. شواطئ في ${ar} فيها أبراج إنارة ومنقذون في الليل.` },
    },
    padel: {
      h1: { en: `Indoor padel in ${en}`, ar: `بادل داخلي في ${ar}` },
      title: { en: `Indoor padel courts in ${en}, open late`, ar: `ملاعب بادل داخلية في ${ar} مفتوحة لوقت متأخر` },
      intro: { en: `Padel courts in ${en} with a roof, so an August match is still a good idea. See how late each club opens and where to park.`, ar: `ملاعب بادل مسقوفة في ${ar}، يعني مباراة أغسطس ما زالت فكرة حلوة. شوف لين متى يفتح كل نادي ووين توقف.` },
    },
    cafe: {
      h1: { en: `Late-night cafés in ${en}`, ar: `مقاهي سهر في ${ar}` },
      title: { en: `Late-night cafés and karak in ${en}`, ar: `مقاهي وكرك آخر الليل في ${ar}` },
      intro: { en: `Coffee and karak in ${en} long after midnight, with closing times for every night of the week where we have them.`, ar: `قهوة وكرك في ${ar} بعد نص الليل بكثير، مع وقت الإغلاق لكل ليلة إذا كان متوفراً.` },
    },
  };
  return all[cat];
}
export function cityDescription(c: City): Text {
  const { en, ar } = CITY_VIEW[c].name;
  return {
    en: `Night beaches, indoor padel, late cafés and cool walks in ${en}. Compare opening hours and parking, and see what is open right now.`,
    ar: `شواطئ ليلية وبادل داخلي ومقاهي سهر وممرات باردة في ${ar}. قارن أوقات العمل والمواقف وشوف المفتوح الآن.`,
  };
}
export function catDescription(c: City, cat: Category): Text {
  const intro = catWords(c, cat).intro, vs = venuesIn(c, cat);
  const names = (l: Locale) => new Intl.ListFormat(l === "ar" ? "ar" : "en-GB", { type: "conjunction" }).format(vs.map((v) => v.name[l]));
  const lead = (l: Locale) => intro[l].match(/^.*?\.(?=\s|$)/)?.[0] ?? intro[l];
  return { en: fit([lead("en"), `Hours and parking for ${names("en")}.`]), ar: fit([lead("ar"), `الأوقات والمواقف: ${names("ar")}.`]) };
}
/** "Filli Café Abu Dhabi" already says where it is. */
const named = (v: Venue, l: Locale) => { const city = CITY_VIEW[v.city].name[l]; return v.name[l].includes(city) ? v.name[l] : `${v.name[l]}${l === "ar" ? "، " : ", "}${city}`; };
/** Goes by the note as well, since covered parking can be free too and some is only reported to be. */
export const freeToPark = (v: Venue) => (v.parking === "free" || /\bfree\b/i.test(v.parkingNote.en)) && !/reported/i.test(v.parkingNote.en);
const isPadel = (v: Venue, l: Locale) => v.cat === "padel" && !v.name[l].toLowerCase().includes(l === "ar" ? "بادل" : "padel");
export const placeWords = (v: Venue): Omit<Words, "intro"> & { description: Text } => ({
  h1: v.name,
  title: { en: `${named(v, "en")}: ${isPadel(v, "en") ? "padel, " : named(v, "en").length > 28 ? "" : "opening "}hours and parking`, ar: `${named(v, "ar")}: ${isPadel(v, "ar") ? "بادل، " : ""}أوقات العمل والمواقف` },
  description: { en: fit([v.line.en, `Hours: ${weekText(v, "en")}.`, v.parkingNote.en]), ar: fit([v.line.ar, `الأوقات: ${weekText(v, "ar")}.`, v.parkingNote.ar]) },
});

export function pageMeta(l: Locale, parts: string[], title: Text, description: Text): Metadata {
  const url = path(l, ...parts), image = { url: `/og/${l}-${parts.join("-")}.jpg`, width: 1200, height: 630, alt: title[l] };
  return {
    title: `${title[l]} | ${T.brand[l]}`,
    description: description[l],
    alternates: { canonical: url, languages: { ar: path("ar", ...parts), en: path("en", ...parts), "x-default": path("en", ...parts) } },
    openGraph: { type: "website", siteName: T.brand[l], title: title[l], description: description[l], url, locale: l === "ar" ? "ar_AE" : "en_US", alternateLocale: l === "ar" ? "en_US" : "ar_AE", images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

/* ---------- structured data ---------- */
const abs = (p: string) => new URL(p, SITE_URL).href;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function hoursData(v: Venue) {
  const out: { day: string; opens: string; closes: string }[] = [];
  v.week?.forEach(([a, b], d) => {
    if (b - a < 1440) { out.push({ day: DAYS[d], opens: hhmm(a), closes: b === 1440 ? "23:59" : hhmm(b) }); return; }
    out.push({ day: DAYS[d], opens: "00:00", closes: "23:59" });
    if (b > 1440) out.push({ day: DAYS[(d + 1) % 7], opens: "00:00", closes: hhmm(b) });
  });
  return out.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${h.day}`, opens: h.opens, closes: h.closes }));
}
const KIND: Record<Category, string> = { ac: "TouristAttraction", swim: "Beach", padel: "SportsActivityLocation", cafe: "CafeOrCoffeeShop" };

export const placeId = (v: Venue, l: Locale) => `${abs(placePath(v, l))}#place`;
/** Pictures are left out on purpose: the artwork does not show the real place. */
export const placeData = (v: Venue, l: Locale) => ({
  "@type": KIND[v.cat], "@id": placeId(v, l), name: v.name[l], alternateName: v.name[l === "ar" ? "en" : "ar"], description: v.line[l], url: abs(placePath(v, l)),
  address: { "@type": "PostalAddress", streetAddress: v.area[l], addressLocality: CITY_VIEW[v.city].name[l], addressCountry: CITY_VIEW[v.city].country },
  geo: { "@type": "GeoCoordinates", latitude: v.at[0], longitude: v.at[1] },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${v.at.join(",")}`,
  amenityFeature: [
    v.ac && !v.openAir && ["Air conditioning", "تكييف"], v.lifeguard && ["Lifeguard after dark", "منقذ في الليل"], freeToPark(v) && ["Free parking", "مواقف مجانية"],
  ].filter((x) => !!x).map((x) => ({ "@type": "LocationFeatureSpecification", name: x[l === "ar" ? 1 : 0], value: true })),
  ...(v.week && { openingHoursSpecification: hoursData(v) }),
});
export const listData = (venues: Venue[], name: string, l: Locale) => ({
  "@type": "ItemList", name, numberOfItems: venues.length,
  itemListElement: venues.map((v, i) => ({ "@type": "ListItem", position: i + 1, url: abs(placePath(v, l)), name: v.name[l] })),
});
export const crumbData = (crumbs: { name: string; href: string }[]) => ({
  "@type": "BreadcrumbList", itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.href) })),
});
const SITE_ID = () => `${abs("/")}#website`, ORG_ID = () => `${abs("/")}#organization`;
export const orgData = (l: Locale) => ({ "@type": "Organization", "@id": ORG_ID(), name: T.brand[l], alternateName: T.brand[l === "ar" ? "en" : "ar"], url: abs("/"), logo: { "@type": "ImageObject", url: abs("/icon-512.png"), width: 512, height: 512 } });
export const pageData = (l: Locale, parts: string[], name: string, description: string, kind: "WebPage" | "CollectionPage" = "WebPage", about?: string) => ({
  "@type": kind, "@id": `${abs(path(l, ...parts))}#page`, url: abs(path(l, ...parts)), name, description, inLanguage: l, dateModified: REVISED,
  isPartOf: { "@id": SITE_ID() }, publisher: { "@id": ORG_ID() }, ...(about && { mainEntity: { "@id": about } }),
});
export const siteData = (l: Locale) => ({ "@type": "WebSite", "@id": SITE_ID(), publisher: { "@id": ORG_ID() }, name: T.brand[l], alternateName: T.brand[l === "ar" ? "en" : "ar"], url: abs("/"), inLanguage: ["ar", "en"], description: T.description[l] });
export const jsonLd = (...items: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": items }).replace(/</g, "\\u003c");
