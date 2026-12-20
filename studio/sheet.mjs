// Contact sheet of the previews, for eyeballing a set at once.
import sharp from "sharp";
const n = process.argv.slice(2), W = 540, H = 405, cols = 2;
await sharp({ create: { width: W * cols, height: H * Math.ceil(n.length / cols), channels: 3, background: "#000" } })
  .composite(await Promise.all(n.map(async (x, i) => ({ input: await sharp(`studio/out/${x}.png`).resize(W, H, { fit: "cover" }).toBuffer(), left: (i % cols) * W, top: Math.floor(i / cols) * H })))).png().toFile("studio/out/sheet.png");
