import { statusAt, type Category, type Locale, type Mode, type Parking, type Status, type Text, type Venue, MODES } from "./venues";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3017";

export const T = {
  brand: { en: "Yalsa", ar: "يلسة" },
  title: { en: "Yalsa | Cool routes by day, long nights after", ar: "يلسة | برد النهار وسهر الليل" },
  description: {
    en: "Air-conditioned walks, floodlit night beaches, indoor padel and cafés open past midnight in Dubai and Abu Dhabi.",
    ar: "ممرات مكيّفة وشواطئ ليلية مضاءة وبادل داخلي ومقاهٍ تسهر بعد منتصف الليل في دبي وأبوظبي.",
  },
  introLead: { en: "Your cool,", ar: "بردك" },
  introAccent: { en: "your night out", ar: "وسهرتك" },
  introBody: {
    en: "Cool walks, lit beaches and late karak across Dubai and Abu Dhabi.",
    ar: "ممرات باردة وشواطئ مضاءة وكرك آخر الليل، في دبي وأبوظبي.",
  },
  introMeaning: { en: "A friendly gathering, the Emirati way.", ar: "اليلسة: لمّة الربع، بلهجة أهل الدار." },
  enter: { en: "Step inside", ar: "تفضّل" },
  saved: { en: "Saved", ar: "المحفوظة" },
  all: { en: "All", ar: "الكل" },
  featured: { en: "Featured", ar: "مميّز" },
  refuge: { en: "Peak heat refuge", ar: "ملاذ القايلة" },
  navigate: { en: "Navigate", ar: "خذني هناك" },
  share: { en: "Share to WhatsApp", ar: "أرسل على واتساب" },
  shareShort: { en: "WhatsApp", ar: "واتساب" },
  save: { en: "Save", ar: "احفظ" },
  unsave: { en: "Remove from saved", ar: "أزل من المحفوظة" },
  close: { en: "Close", ar: "إغلاق" },
  next: { en: "Next place", ar: "المكان التالي" },
  prev: { en: "Previous place", ar: "المكان السابق" },
  city: { en: "City", ar: "المدينة" },
  filters: { en: "Filter places", ar: "تصفية الأماكن" },
  places: { en: "Places", ar: "الأماكن" },
  language: { en: "Language", ar: "اللغة" },
  details: { en: "Details", ar: "التفاصيل" },
  hours: { en: "Hours", ar: "الأوقات" },
  parking: { en: "Parking", ar: "المواقف" },
  tip: { en: "Good to know", ar: "معلومة تفيدك" },
  walk: { en: "The walk", ar: "الممشى" },
  indicative: { en: "The line on the map is indicative.", ar: "الخط على الخريطة تقريبي." },
  minutes: { en: "min walk", ar: "دقيقة مشي" },
  metres: { en: "m, all indoors", ar: "متر، كله داخلي" },
  ramadan: { en: "Hours change in Ramadan. Check before suhoor.", ar: "الأوقات تتغير في رمضان، تأكد قبل السحور." },
  emptySaved: { en: "Nothing saved here yet", ar: "ما حفظت شي هني للحين" },
  emptySavedBody: { en: "Tap the bookmark on any place and it will wait for you here.", ar: "اضغط علامة الحفظ على أي مكان وبيكون في انتظارك هني." },
  seeAll: { en: "See all places", ar: "شوف كل الأماكن" },
  toNight: { en: "Switch to summer night, 11:45 PM, 35°C", ar: "حوّل إلى ليلة صيف، ١١:٤٥ م، ٣٥°" },
  toPeak: { en: "Switch to peak heat, 2:30 PM, 46°C", ar: "حوّل إلى عزّ القايلة، ٢:٣٠ م، ٤٦°" },
  invite: { en: "Let’s go to", ar: "شرايك نروح" },
  map: { en: "Map of places", ar: "خريطة الأماكن" },
} satisfies Record<string, Text>;

export const CATS: { id: Category; icon: string; name: Text }[] = [
  { id: "ac", icon: "ri-snowflake-line", name: { en: "AC routes", ar: "ممرات مكيّفة" } },
  { id: "swim", icon: "ri-moon-foggy-line", name: { en: "Night swim", ar: "سباحة ليلية" } },
  { id: "padel", icon: "ri-ping-pong-line", name: { en: "Indoor padel", ar: "بادل داخلي" } },
  { id: "cafe", icon: "ri-cup-line", name: { en: "Late cafés", ar: "مقاهي السهر" } },
];
export const catOf = (v: Venue) => CATS.find((c) => c.id === v.cat)!;

export const num = (n: number | string, l: Locale) =>
  l === "ar" ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]) : String(n);

export function clock(minute: number, l: Locale) {
  const m = ((Math.round(minute) % 1440) + 1440) % 1440, hour = Math.floor(m / 60), min = m % 60;
  const t = `${hour % 12 || 12}${min ? `:${String(min).padStart(2, "0")}` : ""}`;
  return `${num(t, l)} ${l === "ar" ? (hour < 12 ? "ص" : "م") : hour < 12 ? "AM" : "PM"}`;
}

const PARKING: Record<Parking, { icon: string; name: Text }> = {
  basement: { icon: "ri-parking-box-line", name: { en: "Basement parking", ar: "مواقف سفلية" } },
  covered: { icon: "ri-parking-box-line", name: { en: "Covered parking", ar: "مواقف مغطاة" } },
  free: { icon: "ri-parking-line", name: { en: "Free parking", ar: "مواقف مجانية" } },
  street: { icon: "ri-parking-line", name: { en: "Outdoor parking", ar: "مواقف مكشوفة" } },
};

export type Badge = { key: string; icon: string; text: string; tone: "cool" | "gold" | "plain" };
/** The comfort pills: what matters before you leave the car. `short` is for cards, and skips parking that is no perk in the heat. */
export function badges(v: Venue, l: Locale, short = false): Badge[] {
  const out: Badge[] = [];
  if (v.route) out.push({ key: "ac", icon: "ri-snowflake-line", text: l === "ar" ? "١٠٠٪ مكيّف" : "100% AC link", tone: "cool" });
  else if (v.ac) out.push({ key: "ac", icon: "ri-snowflake-line", text: l === "ar" ? "مكيّف" : "Air-conditioned", tone: "cool" });
  if (v.lifeguard) out.push({ key: "guard", icon: "ri-lifebuoy-line", text: l === "ar" ? "إنارة ومنقذ" : short ? "Lit + lifeguard" : "Floodlit + lifeguard", tone: "cool" });
  if (v.close === undefined) out.push({ key: "late", icon: "ri-time-line", text: l === "ar" ? "٢٤ ساعة" : short ? "24 h" : "Open 24 hours", tone: "gold" });
  else if (v.lifeguard && v.close > 1700) out.push({ key: "late", icon: "ri-time-line", text: l === "ar" ? "لين الشروق" : short ? "Till sunrise" : "Open till sunrise", tone: "gold" });
  else out.push({ key: "late", icon: "ri-time-line", text: l === "ar" ? `لين ${clock(v.close, l)}` : `${short ? "Till" : "Open till"} ${clock(v.close, l)}`, tone: "gold" });
  const p = PARKING[v.parking];
  if (!short || v.parking !== "street") out.push({ key: "park", icon: p.icon, text: p.name[l], tone: "plain" });
  return out;
}

export function statusText(v: Venue, mode: Mode, l: Locale): { status: Status; text: string } {
  const now = MODES[mode].minute, status = statusAt(v, now);
  const ar = l === "ar";
  if (status === "soon") return { status, text: ar ? `يغلق ${clock(v.close!, l)}` : `Closes ${clock(v.close!, l)}` };
  if (status === "open") return { status, text: ar ? "مفتوح الآن" : "Open now" };
  if (v.lifeguard) return { status, text: ar ? "يفتح مع الغروب" : "Opens at sunset" };
  return { status, text: ar ? `يفتح ${clock(v.open!, l)}` : `Opens ${clock(v.open!, l)}` };
}

export const SOURCE: Record<Venue["source"], Text> = {
  official: { en: "Hours from the venue’s site", ar: "الأوقات من موقع المكان" },
  press: { en: "Hours from published guides", ar: "الأوقات من أدلة منشورة" },
  booking: { en: "Hours from the club’s booking page", ar: "الأوقات من صفحة حجز النادي" },
  osm: { en: "Hours from OpenStreetMap. Call ahead.", ar: "الأوقات من OpenStreetMap، واتصل قبل ما تروح." },
  confirm: { en: "Hours not confirmed. Check before you go.", ar: "الأوقات غير مؤكدة، تأكد قبل ما تروح." },
};

export const mapsUrl = (v: Venue) => `https://www.google.com/maps/search/?api=1&query=${v.at[0]},${v.at[1]}`;
export const directionsUrl = (v: Venue) => `https://www.google.com/maps/dir/?api=1&destination=${v.at[0]},${v.at[1]}`;
export function whatsappUrl(v: Venue, l: Locale) {
  const text = [
    `${T.invite[l]} *${v.name[l]}*${l === "ar" ? "؟" : "?"}`,
    v.area[l],
    "",
    ...badges(v, l).map((b) => `• ${b.text}`),
    `• ${v.hours[l]}`,
    "",
    mapsUrl(v),
  ].join("\n");
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
