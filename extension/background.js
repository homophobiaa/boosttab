// Two small jobs that need no window of their own.

// 1. Makes full screen work. While a tab's sound is boosted, the browser keeps a full screen video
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

// 2. Takes over an update. The updater replaces the files while the browser keeps running the old ones.
// The popup always comes fresh from disk, so it notices, and holds a connection open until it closes.
chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "updated") return;
  port.onDisconnect.addListener(async () => {
    const captures = await chrome.tabCapture.getCapturedTabs();
    // Reloading stops all boosts, so wait for a time when there are none.
    if (!captures.some((c) => c.status === "active" || c.status === "pending")) chrome.runtime.reload();
  });
});
