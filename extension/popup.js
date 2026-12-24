// The popup: shows the volume and tells offscreen.js how loud this tab should be.

const BARS = 48;
const MAX = 600;
const NORMAL = 100;

const byId = (id) => document.getElementById(id);
const slider = byId("slider");
const control = byId("control");
const message = byId("message");
const mute = byId("mute");
const reset = byId("reset");
const wave = byId("wave");

const marks = [0, 100, 200, 300, 400, 500, 600].map((volume) => {
  const mark = document.createElement("button");
  mark.type = "button";
  mark.dataset.volume = volume;
  mark.textContent = volume;
  mark.setAttribute("aria-label", `${volume}%`);
  mark.style.left = `${(volume / MAX) * 100}%`;
  byId("marks").append(mark);
  return mark;
});

let tabId;
let wanted = NORMAL; // the volume the person asked for, in percent
let audible = NORMAL; // what to go back to after muting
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
      else if (volume !== NORMAL) await start(volume);
      message.textContent = "";
    } catch (error) {
      console.warn(error);
      boosting = false;
      choose(NORMAL);
      message.textContent = "This tab can't be boosted. Another extension may already be using its sound.";
    }
    draw();
  });
}

// At exactly 100% there is nothing to do, so let go of the tab completely.
function release() {
  queue = queue.then(async () => {
    if (!boosting || wanted !== NORMAL) return;
    boosting = false;
    await send("stop");
  });
}

// ---- Picture ----

const still = matchMedia("(prefers-reduced-motion: reduce)");
const dark = matchMedia("(prefers-color-scheme: dark)");
let shown = 0; // the volume drawn right now; springs towards `wanted`
let speed = 0;
let last = 0;
let frame = 0;
let bands = null; // how loud each bar's slice of the sound is, 0 to 1
const heights = new Float32Array(BARS); // the bars as drawn, eased towards `bands`
let asking = false;
let dragging = false;

function choose(volume) {
  wanted = volume;
  if (volume > 0) audible = volume;
  slider.value = volume;
  slider.setAttribute("aria-valuetext", `${volume}%`);
  for (const mark of marks) mark.setAttribute("aria-pressed", String(Number(mark.dataset.volume) === volume));
  mute.dataset.level = volume === 0 ? 0 : volume <= NORMAL ? 1 : 2;
  mute.setAttribute("aria-pressed", String(volume === 0));
  reset.disabled = volume === NORMAL;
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

  if (dragging || still.matches) {
    // Under the pointer the handle must not lag.
    shown = wanted;
    speed = 0;
  }
  // Small fixed steps keep the spring stable when a frame is late.
  for (let left = Math.min(now - last, 64) / 1000; left > 0; left -= 0.004) {
    speed += ((wanted - shown) * 340 - speed * 30) * 0.004;
    shown += speed * 0.004;
  }
  last = now;
  if (Math.abs(wanted - shown) < 0.3 && Math.abs(speed) < 2) {
    shown = wanted;
    speed = 0;
  }

  const at = Math.min(Math.max(shown / MAX, 0), 1);
  const width = control.clientWidth;
  const thumb = byId("handle").offsetWidth;
  const x = thumb / 2 + at * (width - thumb);
  byId("number").textContent = Math.round(at * MAX);
  byId("handle").style.transform = `translateX(${x - thumb / 2}px)`;
  byId("fill").style.clipPath = `inset(0 ${width - x}px 0 0)`;
  const moving = drawWave(x, width);

  if (live || moving || shown !== wanted) draw();
}

// The sound inside the track: white where the volume reaches, faint dots beyond it.
function drawWave(x, width) {
  const scale = devicePixelRatio;
  const height = wave.clientHeight;
  if (wave.width !== Math.round(width * scale)) {
    wave.width = Math.round(width * scale);
    wave.height = Math.round(height * scale);
  }
  const pen = wave.getContext("2d");
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  pen.clearRect(0, 0, width, height);
  const gap = (width - 32) / (BARS - 1);
  const faint = dark.matches ? "rgb(255 255 255 / 20%)" : "rgb(28 26 31 / 18%)";
  let moving = false;
  for (let i = 0; i < BARS; i++) {
    const left = 16 + i * gap;
    const on = left < x;
    const target = on && bands ? bands[i] * Math.min(0.45 + wanted / 700, 1) : 0;
    const change = target - heights[i];
    heights[i] += still.matches ? change : change * (change > 0 ? 0.45 : 0.16);
    if (Math.abs(change) > 0.01) moving = true;
    const size = 3 + heights[i] * (height - 15);
    pen.fillStyle = on ? "rgb(255 255 255 / 88%)" : faint;
    pen.beginPath();
    pen.roundRect(left - 1.5, (height - size) / 2, 3, size, 1.5);
    pen.fill();
  }
  return moving;
}

// ---- Start ----

function go(volume) {
  choose(Math.min(Math.max(Math.round(volume), 0), MAX));
  apply();
  if (!dragging) release();
}

slider.addEventListener("input", () => {
  const volume = Number(slider.value);
  // The marks pull a little, 100% the most, so they are easy to hit while dragging.
  const near = Math.round(volume / 100) * 100;
  go(Math.abs(volume - near) <= (near === NORMAL ? 9 : 5) ? near : volume);
});

slider.addEventListener("pointerdown", () => {
  control.classList.add("held");
  // The first press glides to the pointer; from the first move on, the handle sticks to it.
  slider.addEventListener(
    "pointermove",
    () => {
      dragging = true;
    },
    { once: true },
  );
});
for (const end of ["pointerup", "pointercancel", "lostpointercapture"]) {
  slider.addEventListener(end, () => {
    dragging = false;
    control.classList.remove("held");
    release();
  });
}

slider.addEventListener("keydown", (event) => {
  const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 50, PageDown: -50 }[
    event.key
  ];
  if (!step) return; // Home and End already work
  event.preventDefault();
  go(wanted + (event.shiftKey ? Math.sign(step) : step));
});

document.addEventListener("wheel", (event) => go(wanted - Math.sign(event.deltaY) * 10), { passive: true });

for (const mark of marks) mark.addEventListener("click", () => go(Number(mark.dataset.volume)));
reset.addEventListener("click", () => {
  go(NORMAL);
  slider.focus({ focusVisible: false }); // the button is about to fade away
});
mute.addEventListener("click", () => go(wanted === 0 ? audible : 0));

async function init() {
  const active = await chrome.tabs.query({ active: true, currentWindow: true });
  // Right after a window opens, the popup may not be counted as part of it yet.
  const [tab] = active.length ? active : await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  tabId = tab.id;
  if (tab.title) byId("tab").textContent = tab.title;
  if (await offscreenExists()) {
    const { volume } = await send("get");
    if (volume !== null) {
      boosting = true;
      wanted = volume;
    }
  }
  choose(wanted);
}

// Ready for the arrow keys, but without an outline until a key is used.
slider.focus({ focusVisible: false });

// This file is newer than the running extension? Then an update is waiting; see background.js.
if (document.documentElement.dataset.version !== chrome.runtime.getManifest().version) {
  chrome.runtime.connect({ name: "updated" });
}

queue = init().catch((error) => {
  console.warn(error);
  message.textContent = "The browser did not say which tab this is. Close this and try again.";
  choose(NORMAL);
});
