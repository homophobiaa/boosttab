// A hidden page that plays the boosted audio, so it keeps going after the popup closes.
// Nothing is recorded, stored or sent anywhere.

const tabs = new Map(); // tabId -> { stream, context, gain, meter, volume }
const windows = new Map(); // tabId -> how its window was before full screen, kept for background.js

// source -> gain (the volume) -> limiter (holds back peaks that would distort) -> trim -> speakers
function connect(context, source, volume) {
  const gain = new GainNode(context, { gain: volume / 100 });
  const limiter = new DynamicsCompressorNode(context, {
    threshold: -2,
    knee: 0,
    ratio: 20,
    attack: 0.003,
    release: 0.25,
  });
  // The browser's compressor makes everything 1.14 dB louder. Take that back, so 100% is exactly 100%.
  const trim = new GainNode(context, { gain: 10 ** (-1.14 / 20) });
  source.connect(gain).connect(limiter).connect(trim).connect(context.destination);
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
  return Array.from({ length: count }, (_, i) => levels[Math.round(1.5 * 1.14 ** i)] / 255);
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
