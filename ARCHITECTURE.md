# Architecture

```text
popup.js  --volume-->  offscreen.js  --sound-->  speakers
                            ^
background.js  --window-----+
```

| File | Job | Lives |
|---|---|---|
| `popup.js` | Shows the volume, asks the browser for the tab's sound | While the popup is open |
| `offscreen.js` | Plays the sound: source, gain, limiter, trim, speakers | From the first boost until the browser closes |
| `background.js` | Keeps full screen working | A moment, when the browser wakes it |

## Decisions

- **Capture the tab, not the page's players.** Hooking into `<audio>` and `<video>` needs access to every page, and goes
  silent when the sound comes from another site. Capturing works everywhere and needs no access to pages.
- **Plain JavaScript, no build.** What is in the repository is what runs, so anyone can check it.
- **Nothing is stored.** The hidden page holds the volumes. Saving them would need a permission and little else.
- **100% means hands off.** The sound is released, not passed through.
- **Full screen.** A captured tab's full screen stays inside the window. `background.js` hears about it from
  `tabCapture.onStatusChanged`, makes the window full screen, and restores it after. The earlier window state is kept by
  `offscreen.js`, because the browser may stop the background script in between.
- **Trim.** The browser's compressor adds makeup gain, 1.14 dB with these settings. The trim removes it. Change the
  limiter and the trim together; the `limits` tests check both.
- **One job at a time.** The popup queues its work, so quick clicks cannot overtake each other.
