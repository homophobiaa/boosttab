// Films docs/images/demo-*.webp: the real popup, used by a real (scripted) pointer on a made-up page.
// Time is stepped by hand, so every frame is exact however slow the computer is.
// Only the browser's own functions are stand-ins, because a popup can't be filmed on its page.
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { launch } from "./browser.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const FPS = 25;
const LENGTH = 9.6;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

const server = createServer((request, response) => {
  try {
    const path = normalize(new URL(request.url, "http://x").pathname);
    const body = readFileSync(join(root, path));
    response.setHeader("content-type", TYPES[extname(path)] ?? "application/octet-stream");
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;

// Runs in the page and in the popup before anything else.
function prepare() {
  let now = 0;
  let waiting = [];
  performance.now = () => now;
  window.requestAnimationFrame = (callback) => waiting.push(callback);
  window.step = (ms) => {
    now += ms;
    const run = waiting;
    waiting = [];
    for (const callback of run) callback(now);
    for (const animation of document.getAnimations()) {
      animation.pause();
      const end = animation.effect.getComputedTiming().endTime;
      const next = (animation.currentTime ?? 0) + ms;
      if (next >= end) animation.finish();
      else animation.currentTime = next;
    }
  };
  if (!location.pathname.endsWith("/popup.html")) return;

  let volume = null;
  const music = (i) => {
    const t = now / 1000;
    const beat = Math.exp(-((t * 2.1) % 1) * 3.2);
    const low = Math.exp(-i / 9) * beat;
    const mid = 0.5 + 0.5 * Math.sin(i * 0.83 + t * 7.1) * Math.cos(i * 0.31 - t * 4.3);
    return Math.min(0.95 * low + 0.72 * mid * (1 - i / 90), 1);
  };
  window.chrome = {
    runtime: {
      getContexts: async () => [],
      getManifest: () => ({ version: document.documentElement.dataset.version }),
      sendMessage: async (request) => {
        if (request.type === "start" || request.type === "set") volume = request.volume;
        if (request.type === "stop") volume = null;
        if (request.type === "bands")
          return { bands: Array.from({ length: request.count }, (_, i) => music(i)) };
        return { volume };
      },
    },
    offscreen: { createDocument: async () => {} },
    tabCapture: { getMediaStreamId: async () => "demo" },
    tabs: { query: async () => [{ id: 1, title: "Late Night Radio" }] },
  };
  // biome-ignore lint/security/noGlobalEval: reads a variable of the popup's script; never shipped
  window.volumeNow = () => window.eval("shown");
}

// Where the pointer is: [second, x, y], eased between points.
const at = (volume) => 602 + 16 + 17 + (volume / 600) * (344 - 32 - 34);
const Y = 90 + 145;
const PATH = [
  [0, 520, 400],
  [0.5, 520, 400],
  [1.3, 928, 66],
  [1.9, 928, 66],
  [2.6, at(100), Y],
  [2.9, at(100), Y],
  [4.7, at(400), Y],
  [5.2, at(400), Y],
  [5.7, at(600), Y + 48],
  [6.6, at(600), Y + 48],
  [7.2, 602 + 308, 90 + 76],
  [7.9, 602 + 308, 90 + 76],
  [8.6, 520, 400],
  [LENGTH, 520, 400],
];
const CLICKS = { 1.45: "open", 2.75: "down", 4.95: "up", 5.85: "click", 7.35: "click", 8.45: "close" };

function pointer(time) {
  const next = PATH.findIndex(([t]) => t > time);
  if (next < 1) return PATH.at(next === 0 ? 0 : -1).slice(1);
  const [a, b] = [PATH[next - 1], PATH[next]];
  const p = (time - a[0]) / (b[0] - a[0]);
  const eased = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
  return [a[1] + (b[1] - a[1]) * eased, a[2] + (b[2] - a[2]) * eased];
}

async function film(scheme) {
  const app = await launch({ load: false });
  const page = await app.browser.newPage();
  await page.setViewport({ width: 960, height: 600, deviceScaleFactor: 1.25 });
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: scheme },
    { name: "prefers-reduced-motion", value: "no-preference" },
  ]);
  await page.evaluateOnNewDocument(prepare);
  await page.goto(`${origin}/e2e/demo/stage.html`);
  const started = Date.now();
  const frames = [];
  const todo = Object.entries(CLICKS).map(([t, what]) => [Number(t), what]);
  todo.sort((a, b) => a[0] - b[0]);
  let opened = 0;
  let closing = 0;
  for (let n = 0; n < LENGTH * FPS; n++) {
    const time = n / FPS;
    const [x, y] = pointer(time);
    await page.mouse.move(x, y);
    while (todo.length && todo[0][0] <= time) {
      const what = todo.shift()[1];
      if (what === "open") {
        opened = time;
        await page.evaluate(
          () =>
            new Promise((done) => {
              const frame = document.getElementById("popup");
              frame.onload = done;
              frame.src = "/extension/popup.html";
            }),
        );
      }
      if (what === "down" || what === "click") await page.mouse.down();
      if (what === "up" || what === "click") await page.mouse.up();
      if (what === "close") closing = time;
    }
    const grow = opened ? 1 - (1 - Math.min((time - opened) / 0.24, 1)) ** 3 : 0;
    const open = closing ? Math.max(1 - (time - closing) / 0.14, 0) : grow;
    for (const frame of page.frames()) {
      if (frame.url().startsWith(origin)) await frame.evaluate((ms) => window.step(ms), 1000 / FPS);
    }
    await page.evaluate((state) => window.scene(state), { time, length: LENGTH, x, y, open });
    frames.push(await page.screenshot({ omitBackground: true, optimizeForSpeed: true }));
  }
  await app.close();
  const filmed = Date.now();
  const path = join(root, `docs/images/demo-${scheme}.webp`);
  const { size } = await sharp(frames, { join: { animated: true } })
    .webp({ quality: 62, effort: 3, loop: 0, delay: frames.map(() => 1000 / FPS) })
    .toFile(path);
  console.log(
    `demo-${scheme}.webp: ${frames.length} frames, ${(size / 1e6).toFixed(1)} MB, filmed in ${Math.round((filmed - started) / 1000)} s, saved in ${Math.round((Date.now() - filmed) / 1000)} s`,
  );
  if (process.env.KEEP) {
    mkdirSync(join(root, ".tmp/frames"), { recursive: true });
    for (const s of [0.4, 1.6, 2.2, 3.8, 4.8, 6.2, 7.6, 8.5]) {
      await sharp(frames[Math.round(s * FPS)])
        .resize(600)
        .toFile(join(root, `.tmp/frames/${scheme}-${s}.png`));
    }
  }
}

rmSync(join(root, ".tmp/frames"), { recursive: true, force: true });
await Promise.all(["dark", "light"].map(film));
server.close();
process.exit(0);
