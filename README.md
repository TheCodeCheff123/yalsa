# Yalsa · يلسة

A mobile-first guide to cool walks, night beaches, indoor padel and late cafés in Dubai, Abu Dhabi and Doha. Arabic opens at `/`, English at `/en/`. *Yalsa* (يلسة) is how Emiratis say *jalsa*, a friendly gathering.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in out/
```

Builds use `https://yalsa.pages.dev` for the sitemap, canonical links and share pictures. If the site moves to another address, set `NEXT_PUBLIC_SITE_URL` before building, such as `NEXT_PUBLIC_SITE_URL=https://example.com npm run build`, or change the default in `lib/copy.ts`.

## Where things are

- `lib/venues.ts`: the 23 venues, routes, hours and the two heat modes. `week` holds the real hours behind "open now" on the pages.
- `lib/copy.ts`: every label in both languages, the comfort badges and the WhatsApp message.
- `lib/seo.ts`: page addresses, titles, descriptions and structured data. Change `UPDATED` when venue facts change and `REVISED` when the wording of the pages does.
- `lib/answers.ts`: the common questions on city and category pages, answered from `venues.ts`.
- `components/Guide.tsx`: the city, category and place pages, such as `/dubai/`, `/en/dubai/night-beaches/` and `/doha/karaki/`.
- `lib/directions.ts` and `components/Trip.tsx`: navigation inside the app.
- `lib/mapStyle.ts`: the map's night and midday colours. Tiles come from OpenFreeMap, which needs no key. CARTO's Dark Matter tiles now do.
- `studio/`: the artwork, path-traced from `scene.frag`. `npm run art -- --preview filli` makes a quick draft; `npm run art` renders the full set and needs Google Chrome. `npm run brand` remakes the tab icons and every share image from a running copy of the built site (`node studio/serve.mjs 3018`). Run it after adding a place, then build again.

## Before launch

- **Use your own routing server if you expect many visitors.** Navigation uses OpenStreetMap's shared server, which needs no key but allows one request a second and no heavy use. Set `NEXT_PUBLIC_ROUTER_URL` to another OSRM server with the same `/routed-car` and `/routed-foot` paths. Trip times ignore traffic.
- **Navigation needs HTTPS.** Browsers only share a location on a secure address or localhost.
- **Featured places are samples.** Casato Café, Padel Pro and The Galleria have not bought a placement.
- **Check hours with each venue.** `source` in `venues.ts` says where each set came from. Gate Avenue and the Metro Link are marked `confirm` because no published hours were found. Marsana Night Beach is seasonal, and its dates and prices are from 2025. Legtaifiya Night Beach in Doha was last listed in 2024, and no lifeguards could be confirmed there.
- **The time and temperature are two fixed scenes** (11:45 PM at 35°C and 2:30 PM at 46°C), not live weather. Both assume a Friday.
- The Galleria loop is drawn as a guide. The other routes follow OpenStreetMap.
- The artwork sets a mood. It does not show the real venues.
- The name has had no trademark check.
