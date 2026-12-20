export type Locale = "ar" | "en";
export type City = "DXB" | "AUH";
export type Category = "ac" | "swim" | "padel" | "cafe";
export type Text = Record<Locale, string>;
export type Parking = "basement" | "covered" | "free" | "street";

export type Venue = {
  id: string;
  city: City;
  cat: Category;
  at: [number, number];
  name: Text;
  /** The short form set in giant type over the artwork. */
  title: Text;
  area: Text;
  line: Text;
  /** Minutes after midnight. `close` runs past 1440 when the doors shut after midnight. Omit both for round the clock. */
  open?: number;
  close?: number;
  hours: Text;
  ac: boolean;
  lifeguard?: boolean;
  parking: Parking;
  parkingNote: Text;
  tip: Text;
  featured?: boolean;
  route?: [number, number][];
  /** Published length in metres, when there is one. Otherwise it is measured off the route. */
  metres?: number;
  /** The line shows the idea of the walk rather than a surveyed path. */
  indicative?: boolean;
  /** Where the hours came from. "confirm" means no published source was found. */
  source: "official" | "press" | "booking" | "osm" | "confirm";
  glow: string;
};

const h = (hour: number, min = 0) => hour * 60 + min;
const CYAN = "56 189 248", GOLD = "245 158 11", TEAL = "45 212 191", BLUE = "96 145 255";

export const VENUES: Venue[] = [
  {
    id: "gate-avenue", city: "DXB", cat: "ac", at: [25.21031, 55.2786], glow: CYAN,
    name: { en: "Gate Avenue Spine", ar: "ممشى جيت أفينيو" }, title: { en: "Gate Avenue", ar: "جيت أفينيو" },
    area: { en: "DIFC, Dubai", ar: "مركز دبي المالي، دبي" },
    line: { en: "The whole financial district under one cool roof, from The Gate to Central Park Towers.", ar: "الحي المالي كله تحت سقف بارد، من مبنى البوابة إلى أبراج سنترال بارك." },
    hours: { en: "Open 24 hours", ar: "مفتوح ٢٤ ساعة" }, ac: true, parking: "basement", source: "confirm",
    parkingNote: { en: "Paid basements under the DIFC towers. Follow the Gate Avenue signs.", ar: "مواقف سفلية مدفوعة تحت أبراج المركز. اتبع لوحات جيت أفينيو." },
    tip: { en: "Start at The Gate and walk south. The galleries are on the way.", ar: "ابدأ من البوابة وامشِ جنوباً، والمعارض الفنية على دربك." },
    metres: 880,
    route: [[25.21379, 55.28065], [25.21352, 55.28049], [25.21181, 55.27947], [25.21157, 55.27934], [25.21037, 55.2786], [25.21028, 55.27854], [25.21008, 55.27839], [25.20957, 55.27819], [25.20933, 55.27786], [25.20912, 55.27772], [25.20854, 55.27733], [25.20794, 55.277], [25.20763, 55.27673]],
  },
  {
    id: "metro-link", city: "DXB", cat: "ac", at: [25.19942, 55.27319], glow: CYAN,
    name: { en: "Dubai Mall Metro Link", ar: "جسر المترو إلى دبي مول" }, title: { en: "Metro Link", ar: "جسر المترو" },
    area: { en: "Downtown Dubai", ar: "وسط مدينة دبي" },
    line: { en: "A glass skybridge with ten travelators between the Metro and Dubai Mall. No pavement, no sun.", ar: "جسر زجاجي معلّق فيه عشرة ممرات متحركة بين المترو ودبي مول. لا رصيف ولا شمس." },
    open: h(5), close: h(25), hours: { en: "5 AM – 1 AM on Fridays, with the Metro", ar: "٥ ص – ١ ص يوم الجمعة، مع المترو" }, ac: true, parking: "covered", source: "confirm",
    parkingNote: { en: "Park under cover at Dubai Mall and walk the bridge from the inside.", ar: "أوقف في مواقف دبي مول المغطاة وادخل الجسر من الداخل." },
    tip: { en: "Allow 15 to 20 minutes end to end. The middle has the best Burj Khalifa view.", ar: "يحتاج ١٥ إلى ٢٠ دقيقة. أجمل إطلالة على برج خليفة من نصفه." },
    metres: 820,
    route: [[25.20148, 55.2698], [25.20134, 55.26998], [25.20097, 55.26969], [25.20009, 55.27103], [25.19993, 55.27155], [25.19991, 55.27163], [25.19942, 55.27319], [25.19989, 55.27521], [25.19984, 55.27527], [25.19908, 55.27617]],
  },
  {
    id: "jumeirah-2", city: "DXB", cat: "swim", at: [25.20696, 55.24152], glow: BLUE,
    name: { en: "Jumeirah 2 Night Beach", ar: "شاطئ جميرا ٢ الليلي" }, title: { en: "Jumeirah 2", ar: "جميرا ٢" },
    area: { en: "Jumeirah Beach Road, Dubai", ar: "شارع شاطئ جميرا، دبي" },
    line: { en: "Light towers over the water and lifeguards after dark, a few minutes from Mercato.", ar: "أبراج إنارة فوق الماء ومنقذون بعد الغروب، على دقائق من ميركاتو." },
    open: h(19), close: h(29, 30), hours: { en: "Sunset – sunrise", ar: "من الغروب إلى الشروق" }, ac: false, lifeguard: true, parking: "street", source: "press",
    parkingNote: { en: "Open-air beach parking. Come early at weekends.", ar: "مواقف مكشوفة على الشاطئ. بكّر في العطلة." },
    tip: { en: "Swim only inside the lit section, where the lifeguards are.", ar: "اسبح داخل المنطقة المضاءة فقط، حيث يوجد المنقذون." },
  },
  {
    id: "jumeirah-3", city: "DXB", cat: "swim", at: [25.1848, 55.22417], glow: BLUE,
    name: { en: "Jumeirah 3 Night Beach", ar: "شاطئ جميرا ٣ الليلي" }, title: { en: "Jumeirah 3", ar: "جميرا ٣" },
    area: { en: "Jumeirah 3, Dubai", ar: "جميرا ٣، دبي" },
    line: { en: "The long, quiet one, with a running track and a pier that reaches out over the water.", ar: "الأطول والأهدأ، فيه مضمار جري ومنصة ممتدة فوق البحر." },
    open: h(19), close: h(29, 30), hours: { en: "Sunset – sunrise", ar: "من الغروب إلى الشروق" }, ac: false, lifeguard: true, parking: "street", source: "press",
    parkingNote: { en: "Open-air parking along the beach track.", ar: "مواقف مكشوفة على امتداد المضمار." },
    tip: { en: "Walk the 125 metre pier first. The breeze is better at the end.", ar: "امشِ المنصة أولاً، ١٢٥ متراً، والهواء أطيب في آخرها." },
  },
  {
    id: "umm-suqeim", city: "DXB", cat: "swim", at: [25.16299, 55.20635], glow: BLUE,
    name: { en: "Umm Suqeim 1 Night Beach", ar: "شاطئ أم سقيم ١ الليلي" }, title: { en: "Umm Suqeim", ar: "أم سقيم" },
    area: { en: "Kite Beach, Dubai", ar: "كايت بيتش، دبي" },
    line: { en: "Night swimming with Burj Al Arab glowing down the shore.", ar: "سباحة ليلية وبرج العرب مضيء على طرف الشاطئ." },
    open: h(19), close: h(29, 30), hours: { en: "Sunset – sunrise", ar: "من الغروب إلى الشروق" }, ac: false, lifeguard: true, parking: "free", source: "press",
    parkingNote: { en: "Open-air lot behind Kite Beach, next to the food trucks.", ar: "مواقف مكشوفة خلف كايت بيتش بجانب عربات الطعام." },
    tip: { en: "Beach wheelchairs and an access path reach the water.", ar: "ممر وكراسٍ لأصحاب الهمم تصل إلى الماء." },
  },
  {
    id: "padel-x", city: "DXB", cat: "padel", at: [25.11112, 55.2341], glow: TEAL,
    name: { en: "Padel X", ar: "بادل إكس" }, title: { en: "Padel X", ar: "بادل إكس" },
    area: { en: "Al Quoz, Dubai", ar: "القوز، دبي" },
    line: { en: "Three indoor crystal courts, a café for the losers and lockers for the rest.", ar: "ثلاثة ملاعب داخلية زجاجية، ومقهى يجمع الفائز والخسران." },
    open: h(8), close: h(24), hours: { en: "8 AM – 12 AM", ar: "٨ ص – ١٢ ص" }, ac: true, parking: "free", source: "booking",
    parkingNote: { en: "Free parking at the door.", ar: "مواقف مجانية عند الباب." },
    tip: { en: "Bats are for hire, so bring only your shoes.", ar: "المضارب للإيجار، جيب حذاءك وبس." },
  },
  {
    id: "padel-pro", city: "DXB", cat: "padel", at: [25.12522, 55.24025], glow: TEAL, featured: true,
    name: { en: "Padel Pro Al Quoz", ar: "بادل برو القوز" }, title: { en: "Padel Pro", ar: "بادل برو" },
    area: { en: "Al Quoz Industrial 2, Dubai", ar: "القوز الصناعية ٢، دبي" },
    line: { en: "Four indoor courts that open at dawn and stay lit until midnight.", ar: "أربعة ملاعب داخلية تفتح مع الفجر وتبقى مضاءة لين نص الليل." },
    open: h(6), close: h(24), hours: { en: "6 AM – 12 AM", ar: "٦ ص – ١٢ ص" }, ac: true, parking: "street", source: "booking",
    parkingNote: { en: "Street parking on the warehouse block.", ar: "مواقف في الشارع حول المستودعات." },
    tip: { en: "Evening slots go first in summer, so book ahead.", ar: "أوقات المساء أول ما تخلص في الصيف، فاحجز بدري." },
  },
  {
    id: "filli", city: "DXB", cat: "cafe", at: [25.24997, 55.28931], glow: GOLD,
    name: { en: "Filli Café", ar: "فيلي كافيه" }, title: { en: "Filli", ar: "فيلي" },
    area: { en: "Bur Dubai", ar: "بر دبي" },
    line: { en: "Saffron karak in a paper cup, long after the city should be asleep.", ar: "كرك بالزعفران في كوب ورقي، والمدينة المفروض نايمة." },
    open: h(7, 30), close: h(28), hours: { en: "7:30 AM – 4 AM", ar: "٧:٣٠ ص – ٤ ص" }, ac: true, parking: "street", source: "osm",
    parkingNote: { en: "Street bays outside.", ar: "مواقف في الشارع قدّام المحل." },
    tip: { en: "Ask for the Zafran tea. It made their name.", ar: "اطلب شاي الزعفران، فهو سبب شهرتهم." },
  },
  {
    id: "casato", city: "DXB", cat: "cafe", at: [25.24472, 55.2769], glow: GOLD, featured: true,
    name: { en: "Casato Café", ar: "كازاتو كافيه" }, title: { en: "Casato", ar: "كازاتو" },
    area: { en: "Al Hudaiba, Dubai", ar: "الحضيبة، دبي" },
    line: { en: "Coffee by the old port until three in the morning, when everyone else has stacked the chairs.", ar: "قهوة قرب الميناء القديم لين الثالثة فجراً، والباقين رفعوا الكراسي." },
    open: h(8), close: h(27), hours: { en: "8 AM – 3 AM, Fri and Sat", ar: "٨ ص – ٣ ص، الجمعة والسبت" }, ac: true, parking: "street", source: "osm",
    parkingNote: { en: "Street bays nearby.", ar: "مواقف في الشارع قريبة." },
    tip: { en: "It closes at 2 AM from Sunday to Thursday.", ar: "من الأحد إلى الخميس يغلق الساعة ٢ ص." },
  },
  {
    id: "galleria", city: "AUH", cat: "ac", at: [24.50143, 54.38857], glow: CYAN, featured: true,
    name: { en: "Galleria Loop", ar: "ممشى الغاليريا" }, title: { en: "Galleria", ar: "الغاليريا" },
    area: { en: "Al Maryah Island, Abu Dhabi", ar: "جزيرة المارية، أبوظبي" },
    line: { en: "Both sides of The Galleria in one cool lap, with Rosewood and Four Seasons next door.", ar: "جانبا الغاليريا في جولة باردة وحدة، وبجوارها روزوود وفورسيزونز." },
    open: h(10), close: h(24), hours: { en: "10 AM – 12 AM at weekends", ar: "١٠ ص – ١٢ ص في العطلة" }, ac: true, parking: "basement", source: "official",
    parkingNote: { en: "Levels P3 and P4 have car washing. Tesla chargers are on P4.", ar: "في P3 وP4 غسيل سيارات، وشواحن تسلا في P4." },
    tip: { en: "Prayer rooms are on Level 4 by Sky Park and on L1 near L’ETO.", ar: "المصلى في الطابق الرابع بجانب سكاي بارك، وفي L1 قرب ليتو." },
    indicative: true,
    route: [[24.4999, 54.3879], [24.50143, 54.38857], [24.5029, 54.3886], [24.5030, 54.3897], [24.5018, 54.3907], [24.50097, 54.39065], [24.5000, 54.3903], [24.4999, 54.3879]],
  },
  {
    id: "yas-mall", city: "AUH", cat: "ac", at: [24.48613, 54.6079], glow: CYAN,
    name: { en: "Yas Mall to Ferrari World", ar: "ياس مول إلى عالم فيراري" }, title: { en: "Yas Mall", ar: "ياس مول" },
    area: { en: "Yas Island, Abu Dhabi", ar: "جزيرة ياس، أبوظبي" },
    line: { en: "Walk The Boulevard from the town square to the red roof without stepping outside.", ar: "امشِ البوليفارد من قلب المول إلى السقف الأحمر من غير ما تطلع برّا." },
    open: h(10), close: h(24), hours: { en: "10 AM – 12 AM at weekends", ar: "١٠ ص – ١٢ ص في العطلة" }, ac: true, parking: "covered", source: "press",
    parkingNote: { en: "Free covered parking. The Ferrari World side is the closest.", ar: "مواقف مغطاة ومجانية، والأقرب جهة عالم فيراري." },
    tip: { en: "Good for a step count in August. Two laps is about 2.5 km.", ar: "ممتاز للمشي في أغسطس. لفّتان تقريباً ٢٫٥ كم." },
    route: [[24.48368, 54.60686], [24.48456, 54.60724], [24.48502, 54.60749], [24.48548, 54.60766], [24.4858, 54.60777], [24.48613, 54.6079], [24.48717, 54.60828], [24.48751, 54.60841], [24.48783, 54.60916], [24.48817, 54.60995]],
  },
  {
    id: "marsana", city: "AUH", cat: "swim", at: [24.41302, 54.35007], glow: BLUE,
    name: { en: "Marsana Night Beach", ar: "شاطئ مرسانا الليلي" }, title: { en: "Marsana", ar: "مرسانا" },
    area: { en: "Hudayriyat Island, Abu Dhabi", ar: "جزيرة الحديريات، أبوظبي" },
    line: { en: "Abu Dhabi’s first night beach. Lit water, lifeguards and cafés behind you.", ar: "أول شاطئ ليلي في أبوظبي. ماء مضاء ومنقذون ومقاهٍ وراك." },
    open: h(19), close: h(24), hours: { en: "Sunset – 12 AM, Fri to Sun in summer", ar: "الغروب – ١٢ ص، الجمعة إلى الأحد صيفاً" }, ac: false, lifeguard: true, parking: "street", source: "official",
    parkingNote: { en: "Open-air parking at Marsana.", ar: "مواقف مكشوفة في مرسانا." },
    tip: { en: "Summer season only. Last year’s entry was AED 50 on weekdays and AED 100 at weekends.", ar: "موسم الصيف فقط. دخول العام الماضي ٥٠ درهماً وسط الأسبوع و١٠٠ في العطلة." },
  },
  {
    id: "active-maryah", city: "AUH", cat: "padel", at: [24.50636, 54.38838], glow: TEAL,
    name: { en: "Active Al Maryah", ar: "أكتف المارية" }, title: { en: "Active", ar: "أكتف" },
    area: { en: "Al Maryah Island, Abu Dhabi", ar: "جزيرة المارية، أبوظبي" },
    line: { en: "Seven air-conditioned courts at Gaby Reca’s academy, with showers after.", ar: "سبعة ملاعب مكيّفة في أكاديمية غابي ريكا، والدش بعدها." },
    open: h(7), close: h(24), hours: { en: "7 AM – 12 AM", ar: "٧ ص – ١٢ ص" }, ac: true, parking: "free", source: "booking",
    parkingNote: { en: "Free parking in front of the academy.", ar: "مواقف مجانية أمام الأكاديمية." },
    tip: { en: "Book an indoor court. Three of the ten are outside.", ar: "احجز ملعباً داخلياً، فثلاثة من العشرة في الخارج." },
  },
  {
    id: "padelmania", city: "AUH", cat: "padel", at: [24.348, 54.47462], glow: TEAL,
    name: { en: "Padelmania", ar: "بادلمينيا" }, title: { en: "Padelmania", ar: "بادلمينيا" },
    area: { en: "Musaffah M45, Abu Dhabi", ar: "مصفح م٤٥، أبوظبي" },
    line: { en: "Three panoramic indoor courts and a crowd that plays every week.", ar: "ثلاثة ملاعب بانورامية داخلية وربع يلعبون كل أسبوع." },
    open: h(11), close: h(23, 30), hours: { en: "11 AM – 11:30 PM", ar: "١١ ص – ١١:٣٠ م" }, ac: true, parking: "free", source: "booking",
    parkingNote: { en: "Free parking outside.", ar: "مواقف مجانية في الخارج." },
    tip: { en: "Short a player? Join one of their open matches.", ar: "ناقصكم لاعب؟ ادخل مباراة مفتوحة عندهم." },
  },
  {
    id: "zaafaran", city: "AUH", cat: "cafe", at: [24.43384, 54.43663], glow: GOLD,
    name: { en: "Al Zaafaran Refreshments", ar: "مرطبات الزعفران" }, title: { en: "Al Zaafaran", ar: "الزعفران" },
    area: { en: "Al Sa’adah, Abu Dhabi", ar: "السعادة، أبوظبي" },
    line: { en: "A neighbourhood cafeteria, the kind you visit in slippers for juice and karak.", ar: "كافتيريا الفريج على أصولها. عصير وكرك وأنت بالنعال." },
    open: h(6, 30), close: h(25, 30), hours: { en: "6:30 AM – 1:30 AM", ar: "٦:٣٠ ص – ١:٣٠ ص" }, ac: true, parking: "street", source: "osm",
    parkingNote: { en: "Pull up outside and stay in the AC.", ar: "أوقف قدّام المحل وخلك في التكييف." },
    tip: { en: "Keep small change for the karak.", ar: "خلّ معك خردة للكرك." },
  },
  {
    id: "filli-abudhabi", city: "AUH", cat: "cafe", at: [24.46394, 54.376], glow: GOLD,
    name: { en: "Filli Café Abu Dhabi", ar: "فيلي كافيه أبوظبي" }, title: { en: "Filli", ar: "فيلي" },
    area: { en: "Abu Dhabi Island", ar: "جزيرة أبوظبي" },
    line: { en: "The same saffron tea, for the end of a Corniche drive.", ar: "نفس شاي الزعفران، لآخر لفة على الكورنيش." },
    open: h(7, 30), close: h(26, 30), hours: { en: "7:30 AM – 2:30 AM, Fri to Sun", ar: "٧:٣٠ ص – ٢:٣٠ ص، الجمعة إلى الأحد" }, ac: true, parking: "street", source: "osm",
    parkingNote: { en: "Street bays. Try one block back when it is busy.", ar: "مواقف في الشارع. وقت الزحمة جرّب الشارع الخلفي." },
    tip: { en: "It closes an hour earlier from Monday to Thursday.", ar: "من الاثنين إلى الخميس يغلق قبلها بساعة." },
  },
];

export const CITY_VIEW: Record<City, { name: Text; bounds: [[number, number], [number, number]] }> = {
  DXB: { name: { en: "Dubai", ar: "دبي" }, bounds: [[25.105, 55.196], [25.256, 55.295]] },
  AUH: { name: { en: "Abu Dhabi", ar: "أبوظبي" }, bounds: [[24.34, 54.335], [24.512, 54.62]] },
};

export type Mode = "night" | "peak";
export const MODES: Record<Mode, { minute: number; temp: number; name: Text }> = {
  night: { minute: h(23, 45), temp: 35, name: { en: "Summer night", ar: "ليلة صيف" } },
  peak: { minute: h(14, 30), temp: 46, name: { en: "Peak heat", ar: "عزّ القايلة" } },
};

export type Status = "open" | "soon" | "closed";
export function statusAt(v: Venue, minute: number): Status {
  if (v.open === undefined || v.close === undefined) return "open";
  // A venue that closes at 4 AM is also open at 1 AM "yesterday", so look at both days.
  for (const m of [minute, minute + 1440]) if (m >= v.open && m < v.close) return v.close - m <= 30 ? "soon" : "open";
  return "closed";
}

export function routeMetres(v: Venue): number {
  if (v.metres) return v.metres;
  if (!v.route) return 0;
  let d = 0;
  for (let i = 1; i < v.route.length; i++) {
    const [a, b] = [v.route[i - 1], v.route[i]];
    d += Math.hypot((a[0] - b[0]) * 110_900, (a[1] - b[1]) * 111_320 * Math.cos((a[0] * Math.PI) / 180));
  }
  return Math.round(d / 10) * 10;
}
