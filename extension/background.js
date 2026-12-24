// Makes full screen work. While a tab's sound is boosted, the browser keeps a full screen video
// inside the window. So when that happens, make the window itself full screen, and put it back after.

let queue = Promise.resolve();

async function follow({ tabId, status, fullscreen }) {
  if (status === "active" && fullscreen) {
    const { windowId } = await chrome.tabs.get(tabId);
    const { state } = await chrome.windows.get(windowId);
    if (state === "fullscreen") return;
    await chrome.runtime.sendMessage({ type: "remember", tabId, before: { windowId, state } });
    await chrome.windows.update(windowId, { state: "fullscreen" });
  } else {
    const { before } = await chrome.runtime.sendMessage({ type: "recall", tabId });
    if (before) await chrome.windows.update(before.windowId, { state: before.state });
  }
}

chrome.tabCapture.onStatusChanged.addListener((info) => {
  // Fails harmlessly when the window or the audio page is already gone.
  queue = queue.then(() => follow(info)).catch(() => {});
});
