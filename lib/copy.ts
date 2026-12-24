import { statusAt, type Category, type Locale, type Mode, type Parking, type Status, type Text, type Venue, MODES } from "./venues";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === "production" ? "https://yalsa.pages.dev" : "http://localhost:3017");

export const T = {
  brand: { en: "Yalsa", ar: "يلسة" },
  title: { en: "Yalsa | Places open late in Dubai, Abu Dhabi and Doha", ar: "يلسة | أماكن تسهر في دبي وأبوظبي والدوحة" },
  description: {
    en: "Air-conditioned walks, floodlit night beaches, indoor padel and cafés open past midnight in Dubai, Abu Dhabi and Doha.",
    ar: "ممرات مكيّفة وشواطئ ليلية مضاءة وبادل داخلي ومقاهٍ تسهر بعد منتصف الليل في دبي وأبوظبي والدوحة.",
  },
  introLead: { en: "Your cool,", ar: "بردك" },
  introAccent: { en: "your night out", ar: "وسهرتك" },
  introBody: {
    en: "Cool walks, lit beaches and late karak in Dubai, Abu Dhabi and Doha.",
    ar: "ممرات باردة وشواطئ مضاءة وكرك آخر الليل، في دبي وأبوظبي والدوحة.",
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
  metresAir: { en: "m, cooled street", ar: "متر من الهواء البارد" },
  minutes: { en: "min walk", ar: "دقيقة مشي" },
  metres: { en: "m, all indoors", ar: "متر، كله داخلي" },
  ramadan: { en: "Hours change in Ramadan. Check before suhoor.", ar: "الأوقات تتغير في رمضان، تأكد قبل السحور." },
  emptySaved: { en: "Nothing saved here yet", ar: "ما حفظت شي هني للحين" },
  emptySavedBody: { en: "Tap the bookmark on any place and it will wait for you here.", ar: "اضغط علامة الحفظ على أي مكان وبيكون في انتظارك هني." },
  seeAll: { en: "See all places", ar: "شوف كل الأماكن" },
  toNight: { en: "Switch to summer night, 11:45 PM, 35°C", ar: "حوّل إلى ليلة صيف، ١١:٤٥ م، ٣٥°" },
  toPeak: { en: "Switch to peak heat, 2:30 PM, 46°C", ar: "حوّل إلى عزّ القايلة، ٢:٣٠ م، ٤٦°" },
  invite: { en: "Let’s go to", ar: "شرايك نروح" },
  fullPage: { en: "Full page, with hours for the week", ar: "الصفحة الكاملة مع أوقات الأسبوع" },
  tripTo: { en: "On the way to", ar: "دربك إلى" },
  tripEnd: { en: "End the trip", ar: "إنهاء الرحلة" },
  tripLocating: { en: "Finding where you are…", ar: "نحدد موقعك…" },
  tripFinding: { en: "Finding your way…", ar: "ندوّر لك الدرب…" },
  tripPrivacy: { en: "Your location goes to a routing service to work out the way. Yalsa does not store it.", ar: "موقعك يُرسل إلى خدمة المسارات لحساب الدرب، ويلسة ما تحفظه." },
  tripDenied: { en: "Yalsa cannot see your location. Allow it for this site in your browser settings, then try again.", ar: "ما نقدر نشوف موقعك. اسمح للموقع من إعدادات المتصفح وجرّب مرة ثانية." },
  tripLost: { en: "Your phone could not find its location. Step into the open and try again.", ar: "جوالك ما قدر يحدد موقعه. اطلع مكان مفتوح وجرّب مرة ثانية." },
  tripFar: { en: "You are more than 150 km away. Come back here once you are in town.", ar: "أنت أبعد من ١٥٠ كم. ارجع لنا لما توصل المدينة." },
  tripFailed: { en: "The route did not load. Check your connection and try again.", ar: "الدرب ما حمّل. تأكد من الإنترنت وجرّب مرة ثانية." },
  tripArrived: { en: "You have arrived", ar: "وصلت" },
  tripStrayed: { en: "Finding a new way…", ar: "ندوّر درب ثاني…" },
  tripTraffic: { en: "without traffic", ar: "بدون حساب الزحمة" },
  tripMode: { en: "How you are going", ar: "كيف بتروح" },
  drive: { en: "Drive", ar: "بالسيارة" },
  walkMode: { en: "Walk", ar: "مشي" },
  tripStart: { en: "Start", ar: "ابدأ" },
  tripFollowing: { en: "Following", ar: "نتبعك" },
  tripCentre: { en: "Back to me", ar: "ارجع لموقعي" },
  tripSteps: { en: "Steps", ar: "الخطوات" },
  tripGoogle: { en: "Open in Google Maps", ar: "افتح في خرائط جوجل" },
  tripGoogleShort: { en: "Google Maps", ar: "خرائط جوجل" },
  tripRetry: { en: "Try again", ar: "جرّب مرة ثانية" },
  tripDone: { en: "Done", ar: "تم" },
  tripCredit: { en: "Route by", ar: "المسار من" },
  tripFix: { en: "Fix the map", ar: "صحّح الخريطة" },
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
  if (v.openAir) out.push({ key: "ac", icon: "ri-snowflake-line", text: l === "ar" ? "شارع مبرّد" : "Cooled street", tone: "cool" });
  else if (v.route) out.push({ key: "ac", icon: "ri-snowflake-line", text: l === "ar" ? "١٠٠٪ مكيّف" : "100% AC link", tone: "cool" });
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

export const DAYS: Text[] = [["Sunday", "الأحد"], ["Monday", "الاثنين"], ["Tuesday", "الثلاثاء"], ["Wednesday", "الأربعاء"], ["Thursday", "الخميس"], ["Friday", "الجمعة"], ["Saturday", "السبت"]].map(([en, ar]) => ({ en, ar }));
const ALL_DAY: Text = { en: "Open 24 hours", ar: "مفتوح ٢٤ ساعة" };

/** One line per weekday. A venue that runs past a full day, like a 24-hour café with a Friday break, spills into the next morning. */
export function weekLines(v: Venue, l: Locale): string[] | null {
  return v.week?.map(([a, b], d) => {
    const [pa, pb] = v.week![(d + 6) % 7], spill = pb - pa > 1440 ? `${clock(0, l)} – ${clock(pb, l)}${l === "ar" ? "، " : ", "}` : "";
    return a === 0 && b >= 1440 ? ALL_DAY[l] : `${spill}${clock(a, l)} – ${clock(b, l)}`;
  }) ?? null;
}
/** The whole week in one line, with equal neighbouring days joined. */
export function weekText(v: Venue, l: Locale): string {
  const lines = weekLines(v, l);
  if (!lines || v.week!.some(([a, b]) => b - a > 1440) || new Set(lines).size === 1) return v.hours[l];
  const runs: [number, number][] = [];
  lines.forEach((t, d) => { const r = runs.at(-1); if (r && lines[r[1]] === t) r[1] = d; else runs.push([d, d]); });
  return runs.map(([a, b]) => `${DAYS[a][l]}${b > a ? `${l === "ar" ? " إلى " : " to "}${DAYS[b][l]}` : ""} ${lines[a]}`).join(l === "ar" ? "، " : ", ");
}
