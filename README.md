# Yalsa · يلسة

A mobile-first guide to cool walks, night beaches, indoor padel and late cafés in Dubai and Abu Dhabi. Arabic opens at `/`, English at `/en/`. *Yalsa* (يلسة) is how Emiratis say *jalsa*, a friendly gathering.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in out/
```

Set `NEXT_PUBLIC_SITE_URL` to the live address before building, such as `NEXT_PUBLIC_SITE_URL=https://example.com npm run build`. Without it, links shared on WhatsApp and social apps show no picture.

## Where things are

- `lib/venues.ts`: the 16 venues, routes, hours and the two heat modes.
- `lib/copy.ts`: every label in both languages, the comfort badges and the WhatsApp message.
- `lib/mapStyle.ts`: the map's night and midday colours. Tiles come from OpenFreeMap, which needs no key. CARTO's Dark Matter tiles now do.
- `studio/`: the artwork, path-traced from `scene.frag`. `npm run art -- --preview filli` makes a quick draft; `npm run art` renders the full set and needs Google Chrome. `npm run brand` remakes the tab icons and the two share images from a running copy of the site (`node studio/serve.mjs 3018`).

## Before launch

- **Featured places are samples.** Casato Café, Padel Pro and The Galleria have not bought a placement.
- **Check hours with each venue.** `source` in `venues.ts` says where each set came from. Gate Avenue and the Metro Link are marked `confirm` because no published hours were found. Marsana Night Beach is seasonal, and its dates and prices are from 2025.
- **The time and temperature are two fixed scenes** (11:45 PM at 35°C and 2:30 PM at 46°C), not live weather. Both assume a Friday.
- The Galleria loop is drawn as a guide. The other routes follow OpenStreetMap.
- The artwork sets a mood. It does not show the real venues.
- The name has had no trademark check.
