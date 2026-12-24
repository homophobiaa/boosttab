// Draws the icons and the social image from assets/mark.svg.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { launch } from "../e2e/browser.mjs";

const svg = readFileSync(new URL("../assets/mark.svg", import.meta.url), "utf8");
const app = await launch({ load: false });
const page = await app.browser.newPage();
mkdirSync("extension/icons", { recursive: true });
copyFileSync("assets/mark.svg", "extension/icons/mark.svg");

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

const bars = Array.from({ length: 64 }, (_, i) => {
  const size = Math.abs(0.62 * Math.sin(i * 0.9 + 1) * Math.cos(i * 0.23) + 0.38 * Math.sin(i * 2.3));
  const height = i < 46 ? 8 + size * 100 : 8;
  return `<i style="width:7px;height:${height}px;border-radius:4px;background:rgb(255 255 255/${i < 46 ? 88 : 20}%)"></i>`;
}).join("");
await draw(
  "docs/images/social.png",
  1280,
  640,
  `<div style="box-sizing:border-box;height:640px;padding:84px 90px;background:#17161a;color:#f5f3f7;font-family:'Segoe UI Variable Display',system-ui,sans-serif">
    <div style="display:flex;align-items:center;gap:36px">
      <div style="width:190px">${svg}</div>
      <div><div style="font-size:112px;font-weight:650;letter-spacing:-.04em;line-height:1">BoostTab</div>
      <div style="font-size:36px;color:#9c96a3;margin-top:14px">Volume booster. Any tab, up to 600%.</div></div>
    </div>
    <div style="position:relative;margin-top:92px;height:150px">
      <div style="position:absolute;inset:0;border-radius:54px;overflow:hidden;background:#29272e">
        <div style="position:absolute;inset:0;background:linear-gradient(90deg,#ffc03d,#ff8a3d 34%,#fb4b3f 72%,#e51e55);clip-path:inset(0 27% 0 0)"></div>
        <div style="position:absolute;inset:0 44px;display:flex;align-items:center;justify-content:space-between">${bars}</div>
      </div>
      <div style="position:absolute;top:-18px;bottom:-18px;left:calc(73% - 42px);width:84px;border-radius:42px;background:#fbf9fd;box-shadow:0 10px 30px rgb(0 0 0/40%)"></div>
    </div>
  </div>`,
);
await app.close();
