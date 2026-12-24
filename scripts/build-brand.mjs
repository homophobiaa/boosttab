// Draws the icons and the social image from assets/mark.svg.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { launch } from "../e2e/browser.mjs";

const svg = readFileSync(new URL("../assets/mark.svg", import.meta.url), "utf8");
const app = await launch({ load: false });
const page = await app.browser.newPage();
mkdirSync("extension/icons", { recursive: true });

async function draw(path, width, height, html) {
  await page.setViewport({ width, height });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${html}`);
  await page.screenshot({ path, omitBackground: true });
}

for (const size of [16, 32, 48, 128]) {
  // Stores ask for some air around the largest icon.
  const mark = size === 128 ? 96 : size;
  await draw(
    `extension/icons/${size}.png`,
    size,
    size,
    `<div style="padding:${(size - mark) / 2}px;width:${mark}px">${svg}</div>`,
  );
}

// An .ico for the Start menu: a directory followed by the same pictures.
const pictures = [16, 32, 48].map((size) => [size, readFileSync(`extension/icons/${size}.png`)]);
const head = Buffer.alloc(6 + 16 * pictures.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(pictures.length, 4);
let offset = head.length;
pictures.forEach(([size, png], i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(png.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += png.length;
});
writeFileSync("extension/icons/boosttab.ico", Buffer.concat([head, ...pictures.map(([, png]) => png)]));

const bars = Array.from({ length: 60 }, (_, i) => {
  const x = i / 59;
  return `<i style="width:10px;border-radius:5px;height:${6 + 88 * x ** 1.25}%;background:${x < 0.72 ? "#fb8a4c" : "#3d3a43"}"></i>`;
}).join("");
await draw(
  "docs/images/social.png",
  1280,
  640,
  `<body style="background:#1b1a1d;color:#f1eff3;font-family:'Segoe UI',system-ui,sans-serif">
    <div style="padding:70px 80px;height:640px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between">
      <div><div style="font-size:84px;font-weight:600;letter-spacing:-.03em">BoostTab</div>
      <div style="font-size:32px;color:#a9a3b0;margin-top:6px">Volume booster. Any tab, up to 600%.</div></div>
      <div style="display:flex;align-items:center;justify-content:space-between;height:280px">${bars}</div>
    </div>`,
);
await app.close();
