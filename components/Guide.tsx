import { badges, CATS, DAYS, directionsUrl, num, SOURCE, T, weekLines, weekText, whatsappUrl } from "@/lib/copy";
import { metresBetween, distanceText } from "@/lib/directions";
import { catAnswers, cityAnswers, type Answer } from "@/lib/answers";
import { catDescription, catPath, catsIn, catWords, cityDescription, cityPath, cityWords, crumbData, jsonLd, listData, orgData, pageData, path, placeData, placeId, placePath, placeWords, siteData, UPDATED, venuesIn, CAT_SLUG } from "@/lib/seo";
import { CITIES, CITY_VIEW, routeMetres, type Category, type City, type Locale, type Text, type Venue } from "@/lib/venues";
import { Mark } from "./Mark";
import { OpenNow } from "./OpenNow";

const W = {
  map: { en: "See them on the map", ar: "شوفها على الخريطة" },
  onMap: { en: "See it on the map", ar: "شوفه على الخريطة" },
  trail: { en: "Breadcrumb", ar: "مسار الصفحة" },
  week: { en: "Hours through the week", ar: "الأوقات خلال الأسبوع" },
  near: { en: "Nearby", ar: "قريب منه" },
  more: { en: "More in", ar: "المزيد في" },
  asked: { en: "Common questions", ar: "أسئلة متكررة" },
  elsewhere: { en: "In other cities", ar: "في مدن أخرى" },
  illustration: { en: "Illustration of", ar: "رسم فني لـ" },
  cities: { en: "Other cities", ar: "مدن أخرى" },
  day: { en: "Day", ar: "اليوم" },
  area: { en: "Area", ar: "المنطقة" },
  cooling: { en: "Cooling", ar: "التبريد" },
  length: { en: "Length", ar: "الطول" },
  guards: { en: "Lifeguards", ar: "المنقذون" },
  indoor: { en: "Air-conditioned", ar: "مكيّف" },
  street: { en: "Cooled street, open to the sky", ar: "شارع مبرّد ومفتوح على السماء" },
  open: { en: "Open air", ar: "مكان مفتوح" },
  yes: { en: "Yes, in the lit area after dark", ar: "نعم، داخل المنطقة المضاءة بعد الغروب" },
  unsure: { en: "Not confirmed", ar: "غير مؤكد" },
  checked: { en: "Last checked", ar: "آخر مراجعة" },
  art: { en: "The pictures are illustrations, not photos of the venues.", ar: "الصور رسومات فنية وليست صوراً للأماكن." },
} satisfies Record<string, Text>;
type Crumb = { name: string; href: string };

function Frame({ l, parts, crumbs, data, children }: { l: Locale; parts: string[]; crumbs: Crumb[]; data: object[]; children: React.ReactNode }) {
  const other: Locale = l === "ar" ? "en" : "ar", here = parts[0];
  return (
    <div className="doc">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(siteData(l), orgData(l), crumbData(crumbs), ...data) }} />
      <header className="doc-top">
        <a className="doc-brand" href={path(l)}><Mark className="h-6" />{T.brand[l]}</a>
        <a className="doc-lang" href={path(other, ...parts)} lang={other} hrefLang={other}>{other === "ar" ? "عربي" : "English"}</a>
      </header>
      <nav className="doc-trail" aria-label={W.trail[l]}>
        <ol>{crumbs.map((c, i) => <li key={c.href}>{i < crumbs.length - 1 ? <a href={c.href}>{c.name}</a> : <span aria-current="page">{c.name}</span>}</li>)}</ol>
      </nav>
      <main>{children}</main>
      <footer className="doc-foot">
        <nav aria-label={W.cities[l]}>{CITIES.map((c) => <a key={c} href={cityPath(c, l)} aria-current={CITY_VIEW[c].slug === here ? "true" : undefined}>{cityWords(c).h1[l]}</a>)}</nav>
        <p>{W.checked[l]} <time dateTime={UPDATED}>{new Intl.DateTimeFormat(l === "ar" ? "ar-AE-u-nu-arab" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(UPDATED))}</time>. {T.ramadan[l]} {W.art[l]}</p>
      </footer>
    </div>
  );
}

function Places({ venues, l, from }: { venues: Venue[]; l: Locale; from?: Venue }) {
  return (
    <ul className="places">
      {venues.map((v) => (
        <li key={v.id} className="place" style={{ "--glow": v.glow } as React.CSSProperties}>
          <img src={`/art/${v.id}.webp`} alt="" width={144} height={144} loading="lazy" decoding="async" />
          <div>
            <h3><a href={placePath(v, l)}>{v.name[l]}</a></h3>
            <p className="place-area">{from ? `${distanceText(metresBetween(from.at, v.at), l)} · ` : ""}{v.area[l]}</p>
            <p className="place-hours">{weekText(v, l)}</p>
            <OpenNow id={v.id} locale={l} />
            {!from && <p className="place-line">{v.line[l]}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Asked({ items, l }: { items: Answer[]; l: Locale }) {
  return items.length > 0 && (
    <section>
      <h2>{W.asked[l]}</h2>
      <div className="doc-asked">{items.map((x) => <div key={x.q.en}><h3>{x.q[l]}</h3><p>{x.a[l]}</p></div>)}</div>
    </section>
  );
}

export function CityGuide({ city, l }: { city: City; l: Locale }) {
  const w = cityWords(city), view = CITY_VIEW[city], venues = venuesIn(city), pages = catsIn(city);
  return (
    <Frame l={l} parts={[view.slug]} crumbs={[{ name: T.brand[l], href: path(l) }, { name: view.name[l], href: cityPath(city, l) }]} data={[pageData(l, [view.slug], w.title[l], cityDescription(city)[l], "CollectionPage"), listData(venues, w.h1[l], l)]}>
      <div className="doc-head">
        <h1>{w.h1[l]}</h1>
        <p>{w.intro[l]}</p>
        <a className="btn-gold" href={`${path(l)}?city=${view.slug}`}>{W.map[l]}</a>
      </div>
      {CATS.map((k) => {
        const some = venuesIn(city, k.id), h = catWords(city, k.id).h1[l];
        return some.length > 0 && <section key={k.id}><h2>{pages.includes(k) ? <a href={catPath(city, k.id, l)}>{h}</a> : h}</h2><Places venues={some} l={l} /></section>;
      })}
      <Asked items={cityAnswers(city)} l={l} />
    </Frame>
  );
}

export function CatGuide({ city, cat, l }: { city: City; cat: Category; l: Locale }) {
  const w = catWords(city, cat), view = CITY_VIEW[city], venues = venuesIn(city, cat), others = CITIES.filter((c) => c !== city && catsIn(c).some((k) => k.id === cat));
  return (
    <Frame l={l} parts={[view.slug, CAT_SLUG[cat]]} data={[pageData(l, [view.slug, CAT_SLUG[cat]], w.title[l], catDescription(city, cat)[l], "CollectionPage"), listData(venues, w.h1[l], l)]}
      crumbs={[{ name: T.brand[l], href: path(l) }, { name: view.name[l], href: cityPath(city, l) }, { name: CATS.find((c) => c.id === cat)!.name[l], href: catPath(city, cat, l) }]}>
      <div className="doc-head">
        <h1>{w.h1[l]}</h1>
        <p>{w.intro[l]}</p>
        <a className="btn-gold" href={`${path(l)}?city=${view.slug}`}>{W.map[l]}</a>
      </div>
      <section><Places venues={venues} l={l} /></section>
      <Asked items={catAnswers(city, cat)} l={l} />
      <section>
        <h2>{W.more[l]} {view.name[l]}</h2>
        <ul className="doc-links">{catsIn(city).filter((k) => k.id !== cat).map((k) => <li key={k.id}><a href={catPath(city, k.id, l)}>{catWords(city, k.id).h1[l]}</a></li>)}</ul>
      </section>
      {others.length > 0 && (
        <section>
          <h2>{W.elsewhere[l]}</h2>
          <ul className="doc-links">{others.map((c) => <li key={c}><a href={catPath(c, cat, l)}>{catWords(c, cat).h1[l]}</a></li>)}</ul>
        </section>
      )}
    </Frame>
  );
}

export function PlaceGuide({ v, l }: { v: Venue; l: Locale }) {
  const view = CITY_VIEW[v.city], hasCat = catsIn(v.city).some((k) => k.id === v.cat), metres = routeMetres(v), ar = l === "ar";
  const near = venuesIn(v.city).filter((x) => x.id !== v.id).sort((a, b) => metresBetween(v.at, a.at) - metresBetween(v.at, b.at)).slice(0, 3);
  const week = weekLines(v, l), words = placeWords(v), steady = !week || new Set(week).size === 1;
  return (
    <Frame l={l} parts={[view.slug, v.id]} data={[pageData(l, [view.slug, v.id], words.title[l], words.description[l], "WebPage", placeId(v, l)), placeData(v, l)]}
      crumbs={[{ name: T.brand[l], href: path(l) }, { name: view.name[l], href: cityPath(v.city, l) }, ...(hasCat ? [{ name: CATS.find((c) => c.id === v.cat)!.name[l], href: catPath(v.city, v.cat, l) }] : []), { name: v.name[l], href: placePath(v, l) }]}>
      <article style={{ "--glow": v.glow } as React.CSSProperties}>
        <div className="doc-hero">
          <img src={`/art/${v.id}.webp`} alt={ar ? `${W.illustration.ar}${v.name.ar}` : `${W.illustration.en} ${v.name.en}`} width={720} height={540} fetchPriority="high" />
          <h1>{v.name[l]}</h1>
        </div>
        <div className="doc-lead">
          <p className="doc-state"><OpenNow id={v.id} locale={l} /></p>
          <p className="drawer-line">{v.line[l]}</p>
          <ul className="badges">{badges(v, l).filter((b) => steady || b.key !== "late").map((b) => <li key={b.key} className={`badge badge-${b.tone}`}>{b.text}</li>)}</ul>
          <div className="doc-acts">
            <a className="btn-gold" href={`${path(l)}?place=${v.id}&go=1`}>{T.navigate[l]}</a>
            <a className="doc-act" href={`${path(l)}?place=${v.id}`}>{W.onMap[l]}</a>
            <a className="doc-act" href={directionsUrl(v)} target="_blank" rel="noreferrer">{T.tripGoogleShort[l]}</a>
            <a className="doc-act" href={whatsappUrl(v, l)} target="_blank" rel="noreferrer">{T.shareShort[l]}</a>
          </div>
        </div>
        <section>
          <h2>{T.hours[l]}</h2>
          {steady && <p>{v.hours[l]}</p>}
          {week && !steady && (
            <table><caption className="sr-only">{W.week[l]}</caption><thead className="sr-only"><tr><th scope="col">{W.day[l]}</th><th scope="col">{T.hours[l]}</th></tr></thead>
              <tbody>{DAYS.map((d, i) => <tr key={d.en}><th scope="row">{d[l]}</th><td>{week[i]}</td></tr>)}</tbody></table>
          )}
          <small>{SOURCE[v.source][l]}</small>
        </section>
        <section><h2>{T.parking[l]}</h2><p>{v.parkingNote[l]}</p></section>
        <section><h2>{T.tip[l]}</h2><p>{v.tip[l]}</p></section>
        <section>
          <h2>{T.details[l]}</h2>
          <dl>
            <div><dt>{W.area[l]}</dt><dd>{v.area[l]}</dd></div>
            <div><dt>{W.cooling[l]}</dt><dd>{(v.openAir ? W.street : v.ac ? W.indoor : W.open)[l]}</dd></div>
            {v.route && <div><dt>{W.length[l]}</dt><dd>{ar ? `حوالي ${num(metres, l)} متر، ${num(Math.max(1, Math.round(metres / 75)), l)} دقيقة مشي` : `About ${metres} metres, ${Math.max(1, Math.round(metres / 75))} minutes on foot`}</dd></div>}
            {v.cat === "swim" && <div><dt>{W.guards[l]}</dt><dd>{(v.lifeguard ? W.yes : W.unsure)[l]}</dd></div>}
          </dl>
        </section>
        <section><h2>{W.near[l]}</h2><Places venues={near} l={l} from={v} /></section>
      </article>
    </Frame>
  );
}
