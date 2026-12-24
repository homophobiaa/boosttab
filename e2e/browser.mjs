// Starts a real browser with a throwaway profile and the extension loaded.
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const extensionPath = fileURLToPath(new URL("../extension", import.meta.url));
export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const KNOWN = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

export async function launch({ load = true } = {}) {
  const executablePath = process.env.BROWSER || KNOWN.find((path) => existsSync(path));
  if (!executablePath) throw new Error("No browser found. Set BROWSER to its path.");
  const profile = mkdtempSync(join(tmpdir(), "bt-"));
  // A copy, so a test can replace files as the updater does.
  const folder = mkdtempSync(join(tmpdir(), "bt-ext-"));
  cpSync(extensionPath, folder, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath,
    userDataDir: profile,
    enableExtensions: true,
    pipe: true,
    // Not --mute-audio: it silences captured tabs too. The test tone is too quiet to hear instead.
    ignoreDefaultArgs: ["--mute-audio"],
    args: [
      "--autoplay-policy=no-user-gesture-required",
      "--no-first-run",
      "--screen-info={1600x900}",
      "--window-size=700,500",
    ],
  });
  if (load) {
    // Developer mode, as every installation has it. Without it Chrome drops the extension on a reload.
    const page = await browser.newPage();
    await page.goto("chrome://extensions");
    await page.evaluate(() => chrome.developerPrivate.updateProfileConfiguration({ inDeveloperMode: true }));
    await page.close();
  }
  const id = load && (await browser.installExtension(folder));
  const extension = typeof id === "string" ? (await browser.extensions()).get(id) : id;

  const find = async (file) => (await browser.waitForTarget((t) => t.url().endsWith(file))).asPage();
  return {
    browser,
    folder,
    // Presses the toolbar button on `page`, as a person would. Only that grants access to the tab.
    async popup(page) {
      await page.bringToFront();
      await page.triggerExtensionAction(extension);
      const popup = await find("/popup.html");
      // Look on a timer. The default waits for a drawn frame, which a busy computer can hold up.
      const wait = popup.waitForFunction.bind(popup);
      popup.waitForFunction = (what, options) => wait(what, { polling: 100, ...options });
      await popup
        .waitForFunction("queue.then(() => tabId !== undefined)", { timeout: 10000 })
        .catch(async (error) => {
          // Say which call the popup is waiting for.
          const answer = popup.evaluate(async () => {
            const ask = (call) =>
              Promise.race([
                call.then(
                  (value) => JSON.stringify(value)?.slice(0, 80) ?? "done",
                  (e) => `error ${e.message}`,
                ),
                new Promise((done) => setTimeout(done, 1000, "NO ANSWER")),
              ]);
            return JSON.stringify({
              tabId,
              message: message.textContent,
              startup: await ask(queue),
              tab: await ask(
                chrome.tabs.query({ active: true, currentWindow: true }).then((t) => t.map((x) => x.id)),
              ),
              offscreen: await ask(offscreenExists()),
              get: await ask(send("get")),
            });
          });
          throw new Error(`Popup not ready: ${await Promise.race([answer, sleep(6000)])}`, { cause: error });
        });
      return popup;
    },
    offscreen: () => find("/offscreen.html"),
    async close() {
      await browser.close();
      for (const dir of [profile, folder]) {
        rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
      }
    },
  };
}

// A 440 Hz tone with the given peak (0 to 1).
function tone(peak) {
  const rate = 44100;
  const count = rate * 20;
  const wav = Buffer.alloc(44 + count * 2);
  wav.write("RIFF");
  wav.writeUInt32LE(36 + count * 2, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) {
    wav.writeInt16LE(Math.round(Math.sin((i * 2 * Math.PI * 440) / rate) * peak * 32767), 44 + i * 2);
  }
  return wav;
}

// A page playing a tone from another origin without CORS, which boosters that hook into the page can't boost.
export async function serve(peak) {
  const listen = (type, body) =>
    new Promise((done) => {
      const server = createServer((_request, response) => {
        response.setHeader("content-type", type);
        response.end(body);
      }).listen(0, () => done(server));
    });
  const sound = await listen("audio/wav", tone(peak));
  const page = await listen(
    "text/html",
    `<!doctype html><title>Tone</title><audio src="http://127.0.0.1:${sound.address().port}/" autoplay loop></audio>`,
  );
  return {
    url: `http://localhost:${page.address().port}/`,
    close() {
      for (const server of [sound, page]) {
        server.closeAllConnections();
        server.close();
      }
    },
  };
}
