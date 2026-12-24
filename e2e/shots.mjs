// Takes the pictures in docs/images from the real popup, in light and dark.
import { launch, serve, sleep } from "./browser.mjs";

const site = await serve(0.002);
const app = await launch();
const page = await app.browser.newPage();
await page.goto(site.url);
const popup = await app.popup(page);
await popup.evaluate(() => Object.defineProperty(window, "devicePixelRatio", { value: 2 }));
for (const scheme of ["light", "dark"]) {
  await popup.emulateMediaFeatures([{ name: "prefers-color-scheme", value: scheme }]);
  for (const volume of [100, 400]) {
    await popup.click(`button[data-volume="${volume}"]`);
    await popup.mouse.move(1, 1);
    await sleep(1200);
    // The test tone is one quiet note, so draw the bars as music would.
    await popup.evaluate(() => {
      byId("tab").textContent = "Late Night Radio";
      listen = () => {};
      bands = Array.from({ length: BARS }, (_, i) =>
        Math.abs(0.62 * Math.sin(i * 0.9 + 1) * Math.cos(i * 0.23) + 0.38 * Math.sin(i * 2.3)),
      );
    });
    await sleep(500);
    const height = await popup.evaluate("document.documentElement.getBoundingClientRect().height");
    await popup.screenshot({
      path: `docs/images/${scheme}-${volume}.png`,
      clip: { x: 0, y: 0, width: 344, height, scale: 2 },
    });
  }
}
await app.close();
site.close();
process.exit(0);
