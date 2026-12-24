<h1><img src="assets/mark.svg" alt="" height="36"> LucidVolume: Volume Booster</h1>

Turn any browser tab up to 600%, or down to a whisper. Small enough to read in one sitting, and it has no way to
send your data anywhere.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dark-400.png">
  <img src="docs/images/light-400.png" alt="The popup at 400%: a row of bars that grows with the volume, and four presets" width="300">
</picture>

## Install

Chrome, Edge or another Chromium browser, version 116 or newer.

1. Download `lucidvolume-X.Y.Z.zip` from the [latest release](https://github.com/homophobiaa/lucidvolume/releases/latest)
   and unpack it somewhere it can stay.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Choose **Load unpacked** and pick the folder.

Updating, removing and help: [docs/INSTALLATION.md](docs/INSTALLATION.md).

## What it does

- **Boosts the whole tab.** It works on the tab's sound rather than on the page, so players, embeds and games all count.
- **0 to 600%.** Drag, use the arrow keys, or press a preset. Each tab has its own volume.
- **Limits distortion.** A limiter holds back peaks that would otherwise clip.
- **Moves with the sound.** The bars follow what is playing. Reduced motion is respected.
- **Keeps full screen working**, which boosting a tab would otherwise break.
- **Lets go.** Press **Normal** and the extension stops touching the tab.

No ads, no account, no analytics, no network access. [What it can see, and why](PRIVACY.md).

## Why trust it

You don't have to. The files in [extension/](extension) are exactly what runs: plain JavaScript, no libraries, nothing
minified. [Check it yourself](SECURITY.md#check-it-yourself) in a few minutes.

## Known limitations

- The browser marks a boosted tab as being captured. That is the browser being honest about how this works.
- Only one extension can use a tab's sound at a time.
- Boosting can't add what isn't there: a very quiet recording gets its noise louder too.
- An unpacked extension needs **Developer mode** to stay on, and doesn't update itself.
- Tested in Chrome and Edge. Brave, Vivaldi and Opera should work but have not been tested.

**Mind your ears.** 600% is loud. Turn it up gradually, especially with headphones.

## Develop

Node 22 and Chrome or Edge. There is no build step: load `extension/` directly.

```powershell
npm ci
npm run check      # lint, and proof that permissions and files are what the docs say
npm run e2e        # a real browser with a throwaway profile
```

[Contributing](CONTRIBUTING.md) · [Architecture](ARCHITECTURE.md) · [Design](DESIGN.md) · [Testing](docs/TESTING.md) ·
[Releasing](docs/RELEASE.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

Free software under the [GNU General Public License, version 3](LICENSE). From the maker of [LucidTab](https://github.com/homophobiaa/lucidtab). Not affiliated with any
browser maker.
