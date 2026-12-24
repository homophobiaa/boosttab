// A hidden page that plays the boosted audio, so it keeps going after the popup closes.
// Nothing is recorded, stored or sent anywhere.

const tabs = new Map(); // tabId -> { stream, context, gain, meter, volume }
const windows = new Map(); // tabId -> how its window was before full screen, kept for background.js

const db = (value) => 10 ** (value / 20);

// The rounding curve: untouched up to 0.6, then bending ever more gently towards 0.94, never past it.
const RANGE = 8; // the loudest input the curve covers, as a multiple of full volume
const curve = Float32Array.from({ length: 16385 }, (_, i) => {
  const x = (i / 8192 - 1) * RANGE;
  const over = Math.abs(x) - 0.6;
  return over <= 0 ? x : Math.sign(x) * (0.6 + 0.34 * Math.tanh(over / 0.34));
});

// source -> gain (the volume) -> limiter -> rounding -> speakers
// The limiter alone would turn loud music straight back down. So it only steps in 6 dB above full
// volume, and the peaks in between are rounded off, which the ear hears as louder, not as broken.
function connect(context, source, volume) {
  const gain = new GainNode(context, { gain: volume / 100 });
  const before = new GainNode(context, { gain: db(-12) });
  const limiter = new DynamicsCompressorNode(context, {
    threshold: -6,
    knee: 0,
    ratio: 20,
    attack: 0.003,
    release: 0.1,
  });
  // Undoes `before`, and the 3.42 dB that the browser's compressor adds with these settings.
  const after = new GainNode(context, { gain: db(12 - 3.42) / RANGE });
  const rounding = new WaveShaperNode(context, { curve, oversample: "4x" });
  source
    .connect(gain)
    .connect(before)
    .connect(limiter)
    .connect(after)
    .connect(rounding)
    .connect(context.destination);
  return gain;
}

async function start({ tabId, streamId, volume }) {
  stop(tabId);

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { mandatory: { chromeMediaSource: "tab", chromeMediaSourceId: streamId } },
  });

  const context = new AudioContext();
  const source = context.createMediaStreamSource(stream);
  const gain = connect(context, source, volume);
  const meter = new AnalyserNode(context, { fftSize: 1024, smoothingTimeConstant: 0.75 });
  source.connect(meter); // only measures, for the moving bars in the popup

  tabs.set(tabId, { stream, context, gain, meter, volume });

  // Fires when the tab is closed.
  stream.getAudioTracks()[0].addEventListener("ended", () => {
    if (tabs.get(tabId)?.stream === stream) stop(tabId);
  });
}

function set({ tabId, volume }) {
  const tab = tabs.get(tabId);
  if (!tab) throw new Error("This tab is no longer being boosted.");
  tab.volume = volume;
  // A short glide avoids clicks while dragging.
  tab.gain.gain.setTargetAtTime(volume / 100, tab.context.currentTime, 0.015);
}

function stop(tabId) {
  const tab = tabs.get(tabId);
  if (!tab) return;
  tabs.delete(tabId);
  for (const track of tab.stream.getTracks()) track.stop();
  tab.context.close();
}

// The loudness of `count` slices of the sound, from low notes to high, each 0 to 1.
function bands({ tabId, count }) {
  const tab = tabs.get(tabId);
  if (!tab) return null;
  const levels = new Uint8Array(tab.meter.frequencyBinCount);
  tab.meter.getByteFrequencyData(levels);
  return Array.from({ length: count }, (_, i) => levels[Math.round(1 + 1.1 ** i)] / 255);
}

async function handle(request) {
  if (request.type === "start") await start(request);
  if (request.type === "set") set(request);
  if (request.type === "stop") stop(request.tabId);
  if (request.type === "remember") windows.set(request.tabId, request.before);
  if (request.type === "recall") {
    const before = windows.get(request.tabId);
    windows.delete(request.tabId);
    return { before };
  }
  if (request.type === "bands") return { bands: bands(request) };
  return { volume: tabs.get(request.tabId)?.volume ?? null };
}

chrome.runtime.onMessage.addListener((request, _sender, reply) => {
  handle(request).then(reply, (error) => reply({ error: error.message }));
  return true; // the reply comes later
});
