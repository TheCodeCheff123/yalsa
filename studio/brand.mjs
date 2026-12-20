// Makes the tab icons and the two share images: `npm run brand`.
// Reads the fonts and artwork from a running site (default http://localhost:3018, see serve.mjs). Needs Google Chrome.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";

const root = join(import.meta.dirname, ".."), site = process.argv[2] ?? "http://localhost:3018";

/* ---------- tab icon: the arch drawn heavier than the in-app mark, so it holds at 16px ---------- */
const mark = (stroke, dot, box) => {
  const s = box / 56, d = (x) => `M${x} ${38 - dot}l${dot} ${dot}-${dot} ${dot}-${dot}-${dot}z`;
  return `<g transform="translate(${32 - 24 * s} ${32 - 28 * s}) scale(${s})" fill="none"><path d="M6 52V27C6 15 15 11 24 4c9 7 18 11 18 23v25" stroke="#f4ede1" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d(16.8)}${d(31.2)}" fill="#f59e0b"/></g>`;
};
const tile = (stroke, dot, box, radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#1b3261"/><stop offset="1" stop-color="#0a1122"/></linearGradient></defs><rect width="64" height="64" rx="${radius}" fill="url(#g)"/>${mark(stroke, dot, box)}</svg>`;

writeFileSync(join(root, "app/icon.svg"), tile(6, 5.2, 50, 14));
// 16px is drawn on the pixel grid: two-pixel legs, two-pixel dots, a clear pixel between them.
const tiny = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#13244a"/><path d="M3 14V8C3 5 6 4.400 8 2.200 10 4.400 13 5 13 8v6" fill="none" stroke="#f4ede1" stroke-width="2"/><path d="M5 9h2v2H5zM9 9h2v2H9z" fill="#f59e0b"/></svg>`;
const sizes = [[16, tiny], [32, tile(6, 5.2, 50, 14)], [48, tile(5.6, 5.8, 44, 14)]];
const pngs = await Promise.all(sizes.map(([px, svg]) => sharp(Buffer.from(svg), { density: 600 }).resize(px, px).png().toBuffer()));
const head = Buffer.alloc(6 + 16 * pngs.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
pngs.reduce((at, png, i) => {
  const e = 6 + 16 * i;
  head[e] = head[e + 1] = sizes[i][0];
  head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(png.length, e + 8); head.writeUInt32LE(at, e + 12);
  return at + png.length;
}, head.length);
writeFileSync(join(root, "app/favicon.ico"), Buffer.concat([head, ...pngs]));

/* ---------- share images: 1200×630, everything that matters inside the middle 630 for square crops ---------- */
const css = `
  .og { position: fixed; inset: 0; z-index: 9999; overflow: hidden; background: #070b14; color: #fff; text-align: center; }
  .og img { position: absolute; width: 1200px; height: 750px; left: 0; top: -78px; max-width: none; }
  .og i { position: absolute; inset: 0; background: radial-gradient(60% 70% at 50% 52%, transparent 40%, rgb(7 11 20 / 0.6)), linear-gradient(to top, #070b14 4%, rgb(7 11 20 / 0.72) 32%, transparent 62%); }
  .og p { position: absolute; inset-inline: 0; margin: 0; }
  .og .w { font-weight: 600; font-size: 224px; line-height: 1; letter-spacing: -0.06em; text-indent: -0.06em; top: 196px; text-shadow: 0 10px 70px rgb(0 0 0 / 0.6); }
  .og .t { font-size: 45px; font-weight: 500; line-height: 1.5; top: 452px; }
  .og em { color: #ffcf80; font-size: 1.14em; }
  .og .c { font-size: 25px; font-weight: 400; line-height: 1.6; top: 540px; color: rgb(255 255 255 / 0.82); }
  .og:lang(ar) .w { font-family: var(--font-ruqaa); font-weight: 700; font-size: 250px; line-height: 1.62; text-indent: 0; top: 58px; }
  .og:lang(ar) .t { font-size: 50px; top: 432px; }
  .og:lang(ar) .c { font-size: 28px; }`;
const words = {
  ar: ["(ar)", "يلسة", "بردك", "وسهرتك", "دبي وأبوظبي"],
  en: ["en", "Yalsa", "Your cool,", "your night out", "Dubai and Abu Dhabi"],
};
const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(Object.entries(words).map(async ([l, [dir, w, lead, accent, cities]]) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(site + (l === "ar" ? "/" : "/en/"));
  await page.addStyleTag({ content: css });
  await page.evaluate(async (html) => {
    document.body.insertAdjacentHTML("beforeend", html);
    await document.querySelector(".og img").decode();
    await document.fonts.ready;
  }, `<div class="og" lang="${l}"><img src="/art/intro.webp" alt=""><i></i><p class="w">${w}</p><p class="t">${lead} <em class="accent">${accent}</em></p><p class="c">${cities}</p></div>`);
  const shot = await page.screenshot();
  await sharp(shot).jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(join(root, "app", dir, "opengraph-image.jpg"));
}));
await browser.close();
console.log("tab icons and share images done");
