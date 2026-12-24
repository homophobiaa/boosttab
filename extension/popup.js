// The popup: shows the volume and tells offscreen.js how loud this tab should be.

const BARS = 36;
const MAX = 600;

const slider = document.getElementById("slider");
const output = document.getElementById("value");
const message = document.getElementById("message");
const playhead = document.getElementById("playhead");
const pill = document.getElementById("pill");
const presets = [...document.querySelectorAll("button")];
const bars = Array.from({ length: BARS }, () => document.createElement("i"));
document.getElementById("bars").append(...bars);

let tabId;
let wanted = 100; // the volume the person asked for, in percent
let boosting = false; // is this tab's audio going through us?

// ---- Sound ----

async function offscreenExists() {
  const pages = await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] });
  return pages.length > 0;
}

async function send(type, data) {
  const reply = await chrome.runtime.sendMessage({ type, tabId, ...data });
  if (reply?.error) throw new Error(reply.error);
  return reply;
}

async function start(volume) {
  if (!(await offscreenExists())) {
    await chrome.offscreen.createDocument({
      url: "offscreen.html",
      reasons: ["USER_MEDIA"],
      justification: "Play the tab's audio at the volume you chose.",
    });
  }
  const streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId });
  await send("start", { streamId, volume });
  boosting = true;
}

// One job at a time, in order, so quick clicks are never lost or mixed up.
let queue = Promise.resolve();

function apply() {
  queue = queue.then(async () => {
    const volume = wanted;
    try {
      if (boosting) await send("set", { volume });
      else if (volume !== 100) await start(volume);
      message.textContent = "";
    } catch (error) {
      console.warn(error);
      boosting = false;
      choose(100);
      message.textContent = "This tab can't be boosted. Another extension may already be using its sound.";
    }
    draw();
  });
}

// At exactly 100% there is nothing to do, so let go of the tab completely.
function release() {
  queue = queue.then(async () => {
    if (!boosting || wanted !== 100) return;
    boosting = false;
    await send("stop");
  });
}

// ---- Picture ----

const still = matchMedia("(prefers-reduced-motion: reduce)");
let shown = 0; // the volume drawn right now; springs towards `wanted`
let speed = 0;
let last = 0;
let frame = 0;
let bands = null; // how loud each bar's slice of the sound is, 0 to 1
let asking = false;

function choose(volume) {
  wanted = volume;
  slider.value = volume;
  slider.setAttribute("aria-valuetext", `${volume}%`);
  const index = presets.findIndex((b) => Number(b.dataset.volume) === volume);
  presets.forEach((b, i) => {
    b.setAttribute("aria-pressed", String(i === index));
  });
  pill.style.opacity = index < 0 ? 0 : 1;
  if (index >= 0) pill.style.transform = `translateX(${index * 100}%)`;
  draw();
}

function listen() {
  if (asking) return;
  asking = true;
  send("bands", { count: BARS })
    .then((reply) => {
      bands = reply.bands;
    })
    .catch(() => {
      bands = null;
    })
    .finally(() => {
      asking = false;
    });
}

function draw() {
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(paint);
  }
}

function paint(now) {
  frame = 0;
  const live = boosting && !still.matches;
  if (live) listen();
  else bands = null;

  // Small fixed steps keep the spring stable when a frame is late.
  for (let left = Math.min(now - last, 64) / 1000; left > 0; left -= 0.004) {
    speed += ((wanted - shown) * 320 - speed * 30) * 0.004;
    shown += speed * 0.004;
  }
  last = now;
  const settled = Math.abs(wanted - shown) < 0.3 && Math.abs(speed) < 2;
  if (settled || still.matches) {
    shown = wanted;
    speed = 0;
  }

  const at = Math.min(Math.max(shown, 0), MAX);
  output.textContent = `${Math.round(at)}%`;
  playhead.style.transform = `translateX(${(at / MAX) * 264}px)`;
  bars.forEach((bar, i) => {
    const position = i / (BARS - 1);
    const on = position <= at / MAX && at > 0;
    const size = 0.1 + 0.8 * position ** 1.25;
    // Bars under the volume move with the sound; the playhead lifts the ones around it.
    const sound = on && bands ? 0.55 + 0.6 * bands[i] : 1;
    const lift = 0.12 * Math.exp(-(((position - at / MAX) * 12) ** 2));
    bar.className = on ? "on" : "";
    bar.style.height = `${(Math.min(size * sound + lift, 1) * 100).toFixed(1)}%`;
  });

  if (live || shown !== wanted) frame = requestAnimationFrame(paint);
}

// ---- Start ----

slider.addEventListener("input", () => {
  choose(Number(slider.value));
  apply();
});
slider.addEventListener("change", release); // fires on letting go, not while dragging

for (const b of presets) {
  b.addEventListener("click", () => {
    choose(Number(b.dataset.volume));
    apply();
    release();
  });
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  tabId = tab.id;
  if (await offscreenExists()) {
    const { volume } = await send("get");
    if (volume !== null) {
      boosting = true;
      wanted = volume;
    }
  }
  choose(wanted);
}

// This file is newer than the running extension? Then an update is waiting; see background.js.
if (document.documentElement.dataset.version !== chrome.runtime.getManifest().version) {
  chrome.runtime.connect({ name: "updated" });
}

queue = init();
