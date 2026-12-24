// Tests the extension in a real browser. Set BROWSER to test another one.
// Suites run side by side, each in its own browser: node e2e/run.mjs [suite...]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch, serve, sleep } from "./browser.mjs";

const PEAK = 0.002;
const near = (value, target, slack = 0.05) => Math.abs(value / target - 1) < slack;

const press = (popup, volume) => popup.click(`button[data-volume="${volume}"]`);
const text = async (popup) => {
  await popup.waitForFunction("queue.then(() => shown === wanted)");
  return popup.$eval("#value", (e) => e.textContent.trim());
};
// Peak of what comes out of the volume stage, compared with what the page plays.
const boost = async (offscreen, index = 0) =>
  (await offscreen.evaluate(async (n) => {
    const tab = [...tabs.values()][n];
    if (!tab) return -1;
    const probe = new AnalyserNode(tab.context, { fftSize: 8192 });
    tab.gain.connect(probe);
    await new Promise((done) => setTimeout(done, 500));
    const samples = new Float32Array(8192);
    probe.getFloatTimeDomainData(samples);
    return Math.max(...samples);
  }, index)) / PEAK;

const suites = {
  async sound({ app, page, check }) {
    const popup = await app.popup(page);
    await sleep(700);
    check("starts at 100%", (await text(popup)) === "100%");
    const contexts = () => popup.evaluate("offscreenExists()");
    check("does nothing until asked", (await contexts()) === false);

    // Windows Server asks for reduced motion, so don't depend on the computer's own setting.
    const motion = (value) => popup.emulateMediaFeatures([{ name: "prefers-reduced-motion", value }]);
    await motion("no-preference");

    await press(popup, 200);
    const offscreen = await app.offscreen();
    await popup.waitForFunction("boosting");
    await sleep(700);
    let level = await boost(offscreen);
    check("200% doubles sound from another origin", near(level, 2), level.toFixed(2));
    check("the popup shows 200%", (await text(popup)) === "200%");
    const moving = await popup.waitForFunction("!!bands && Math.max(...bands) > 0", { timeout: 8000 }).then(
      () => true,
      () => false,
    );
    check("bars follow the sound", moving);
    await motion("reduce");
    await sleep(300);
    check("bars keep still with reduced motion", (await popup.evaluate("bands")) === null);
    await motion("no-preference");

    await press(popup, 600);
    await sleep(500);
    level = await boost(offscreen);
    check("600% is six times as loud", near(level, 6), level.toFixed(2));

    await popup.focus("#slider");
    await popup.keyboard.press("ArrowLeft");
    await sleep(600);
    check("arrow keys work", (await text(popup)) === "595%", await text(popup));

    const box = await (await popup.$("#control")).boundingBox();
    await popup.mouse.move(box.x + box.width * 0.9, box.y + 30);
    await popup.mouse.down();
    await popup.mouse.move(box.x + box.width * 0.5, box.y + 30, { steps: 12 });
    await popup.mouse.up();
    await sleep(700);
    const dragged = Number.parseInt(await text(popup), 10);
    check("dragging follows the pointer", Math.abs(dragged - 300) <= 6, `${dragged}%`);

    // Letting go near 100% lands on it, and mute remembers where it was.
    await popup.mouse.move(box.x + box.width * 0.5, box.y + 30);
    await popup.mouse.down();
    await popup.mouse.move(box.x + 17 + ((box.width - 34) * 106) / 600, box.y + 30, { steps: 12 });
    await popup.mouse.up();
    await sleep(700);
    check("100% is easy to hit by dragging", (await text(popup)) === "100%", await text(popup));
    await press(popup, 300);
    await popup.click("#mute");
    await sleep(700);
    level = await boost(offscreen);
    check("mute is silent", (await text(popup)) === "0%" && level < 0.01, level.toFixed(2));
    await popup.click("#mute");
    await sleep(700);
    check("and goes back", (await text(popup)) === "300%", await text(popup));

    for (const volume of [100, 600, 100, 200, 100, 400, 200, 600]) {
      await popup.$eval(`button[data-volume="${volume}"]`, (b) => b.click());
    }
    await popup.waitForFunction("queue.then(() => true)");
    await sleep(700);
    level = await boost(offscreen);
    check("quick clicks end on the last one", near(level, 6), level.toFixed(2));

    await popup.close();
    await sleep(1000);
    level = await boost(offscreen);
    check("keeps going with the popup closed", near(level, 6), level.toFixed(2));

    await page.reload();
    await sleep(1500);
    level = await boost(offscreen);
    check("keeps going after a reload", near(level, 6), level.toFixed(2));
  },

  async tabs({ app, site, page, check }) {
    let popup = await app.popup(page);
    await press(popup, 600);
    await popup.waitForFunction("boosting");
    await popup.close();
    const offscreen = await app.offscreen();

    const second = await app.browser.newPage();
    await second.goto(site.url);
    popup = await app.popup(second);
    await sleep(700);
    check("another tab starts at 100%", (await text(popup)) === "100%");
    await popup.$eval("#slider", (s) => {
      s.value = 50;
      s.dispatchEvent(new Event("input"));
      s.dispatchEvent(new Event("change"));
    });
    await popup.waitForFunction("boosting");
    await sleep(700);
    const both = [await boost(offscreen, 0), await boost(offscreen, 1)];
    check(
      "each tab has its own volume",
      near(both[0], 6) && near(both[1], 0.5),
      both.map((b) => b.toFixed(2)),
    );
    await popup.close();
    await second.close();
    await sleep(700);
    check("closing a tab lets go of it", (await offscreen.evaluate("tabs.size")) === 1);

    popup = await app.popup(page);
    await sleep(700);
    check("remembers the volume when reopened", (await text(popup)) === "600%");
    const network = await popup.evaluate(
      (url) =>
        fetch(url, { mode: "no-cors" }).then(
          () => "reached",
          () => "blocked",
        ),
      site.url,
    );
    check("the popup cannot reach the network", network === "blocked");
    await press(popup, 100);
    await popup.waitForFunction("queue.then(() => !boosting)");
    await sleep(300);
    check("Normal lets go of the tab", (await offscreen.evaluate("tabs.size")) === 0);
    await popup.close();
  },

  async limits({ app, page, check }) {
    let popup = await app.popup(page);
    await press(popup, 200);
    await popup.waitForFunction("boosting");
    await popup.close();
    const offscreen = await app.offscreen();

    // Loud input at 600%, rendered silently: what would the speakers get?
    const peaks = await offscreen.evaluate(async () => {
      const run = async (peak, volume) => {
        const context = new OfflineAudioContext(1, 48000, 48000);
        const source = new OscillatorNode(context, { frequency: 440 });
        const input = new GainNode(context, { gain: peak });
        source.connect(input);
        connect(context, input, volume);
        source.start();
        const samples = (await context.startRendering()).getChannelData(0).slice(24000);
        return samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0);
      };
      return { normal: await run(0.5, 100), soft: await run(0.1, 600), full: await run(1, 600) };
    });
    check("the limiter keeps 600% below clipping", peaks.full < 1, peaks.full.toFixed(2));
    check("the limiter leaves normal sound alone", near(peaks.normal, 0.5, 0.02), peaks.normal.toFixed(3));
    check("the limiter leaves boosted quiet sound alone", near(peaks.soft, 0.6, 0.02), peaks.soft.toFixed(3));

    // Dense, loud sound, like modern music: the hardest to make louder. A limiter alone gains under 3 dB.
    const gained = await offscreen.evaluate(async () => {
      const run = async (volume) => {
        const context = new OfflineAudioContext(1, 96000, 48000);
        const buffer = context.createBuffer(1, 96000, 48000);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          const t = i / 48000;
          const beat = t % 0.5;
          const kick = Math.sin(2 * Math.PI * 55 * beat) * Math.exp(-beat * 9);
          let chord = 0;
          for (const f of [110, 220, 277, 330, 440, 660, 880]) chord += Math.sin(2 * Math.PI * f * t + f) / 5;
          samples[i] = 0.97 * Math.tanh(1.3 * (0.9 * kick + 0.7 * chord));
        }
        const source = new AudioBufferSourceNode(context, { buffer });
        connect(context, source, volume);
        source.start();
        const out = (await context.startRendering()).getChannelData(0).slice(24000);
        return { peak: Math.max(...out.map(Math.abs)), power: out.reduce((sum, x) => sum + x * x, 0) };
      };
      const [normal, full] = [await run(100), await run(600)];
      return { db: 10 * Math.log10(full.power / normal.power), peak: full.peak };
    });
    check("600% makes even loud music clearly louder", gained.db > 5, `${gained.db.toFixed(1)} dB`);
    check("without going past full volume", gained.peak < 1, gained.peak.toFixed(2));

    // Hold the tab's sound the way another extension would, then ask for it again.
    popup = await app.popup(page);
    await press(popup, 200);
    await popup.waitForFunction("boosting");
    await popup.close();
    await offscreen.evaluate("tabs.clear()");
    popup = await app.popup(page);
    await press(popup, 200);
    await popup.waitForFunction("message.textContent !== ''", { timeout: 5000 });
    await sleep(700);
    check("says so when the sound is taken", (await text(popup)) === "100%");
  },

  async fullscreen({ app, page, check }) {
    await page.setViewport(null);
    const size = () => page.evaluate(() => `${innerWidth}x${innerHeight}`);
    const screen = await page.evaluate(() => `${screen.width}x${screen.height}`);
    const before = await size();
    const popup = await app.popup(page);
    await press(popup, 200);
    await popup.waitForFunction("boosting");
    await popup.close();

    await page.bringToFront();
    await page.evaluate("document.onclick = () => document.documentElement.requestFullscreen()");
    await page.mouse.click(50, 50);
    await sleep(1500);
    const during = await size();
    check("full screen fills the screen while boosting", during === screen, `${before} to ${during}`);
    await page.evaluate("document.exitFullscreen()");
    await sleep(1500);
    const after = await size();
    check("the window goes back afterwards", after === before, after);
  },

  async update({ app, page, check }) {
    const running = (popup) => popup.evaluate("chrome.runtime.getManifest().version");
    let popup = await app.popup(page);
    const old = await running(popup);
    await press(popup, 200);
    await popup.waitForFunction("boosting");
    await popup.close();

    for (const file of ["manifest.json", "popup.html"]) {
      const path = join(app.folder, file);
      writeFileSync(path, readFileSync(path, "utf8").replace(`"${old}"`, '"99.0.0"'));
    }
    popup = await app.popup(page);
    await popup.close();
    await sleep(1500);
    popup = await app.popup(page);
    check("an update waits while a tab is boosted", (await running(popup)) === old);
    check("and the boost goes on", await popup.evaluate("boosting"));

    await press(popup, 100);
    await popup.waitForFunction("queue.then(() => !boosting)");
    await popup.close();
    await sleep(2500);
    popup = await app.popup(page);
    check("it is taken over once nothing is boosted", (await running(popup)) === "99.0.0");
    await press(popup, 200);
    await popup.waitForFunction("boosting");
    check("and boosting works after it", true);
  },
};

async function run(name) {
  const lines = [];
  let failed = 0;
  const check = (what, ok, detail = "") => {
    if (!ok) failed++;
    lines.push(`${ok ? "ok  " : "FAIL"} ${what}${detail === "" ? "" : ` (${detail})`}`);
  };
  const site = await serve(PEAK);
  const app = await launch();
  try {
    lines.push(`${name}, ${await app.browser.version()}`);
    const page = await app.browser.newPage();
    await page.goto(site.url);
    await page.waitForFunction("document.querySelector('audio').currentTime > 0.3");
    await suites[name]({ app, site, page, check });
  } catch (error) {
    check(`${name} stopped: ${error.stack}`, false);
  } finally {
    await app.close();
    site.close();
  }
  console.log(`${lines.join("\n")}\n`);
  return failed;
}

const chosen = process.argv.slice(2);
const results = await Promise.all((chosen.length ? chosen : Object.keys(suites)).map(run));
const failed = results.reduce((sum, n) => sum + n, 0);
console.log(failed ? `${failed} failed` : "All passed");
process.exit(failed ? 1 : 0);
