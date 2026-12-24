<h1><img src="assets/mark.svg" alt="" height="44"> BoostTab: Volume Booster</h1>

Turn any browser tab up to 600%, or down to a whisper. Small enough to read in one sitting, and it has no way to
send your data anywhere.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dark-400.png">
  <img src="docs/images/light-400.png" alt="The popup at 400%: a wide slider with a handle, the sound moving inside it, and marks from 0 to 600" width="344">
</picture>

## Install

Windows 10 or 11, a Chromium browser (Edge, Chrome, Brave, Vivaldi, Opera or Opera GX), and
[PowerShell 7.4 or newer](https://aka.ms/powershell). In PowerShell 7:

```powershell
irm https://github.com/homophobiaa/boosttab/releases/latest/download/install.ps1 | iex
```

The installer verifies the release, sets up automatic updates and asks which of your browsers should have BoostTab.
Each then needs one step by hand, once: turn on **Developer mode**, choose **Load unpacked** and paste the folder.
The installer copies what you need and tells you when. A double-click installer, Mac and Linux, and removal are in
[docs/INSTALLATION.md](docs/INSTALLATION.md).

**Updates** arrive on their own from GitHub Releases, verified against a signature. See [docs/UPDATES.md](docs/UPDATES.md).

## What it does

- **Boosts the whole tab.** It works on the tab's sound rather than on the page, so players, embeds and games all count.
- **0 to 600%.** Drag, scroll, use the arrow keys, or press a mark. Mute and reset are one click. Each tab has its own volume.
- **Loud without the crackle.** Peaks are rounded off gently instead of being cut.
- **Moves with the sound.** What is playing moves inside the slider. Reduced motion is respected.
- **Keeps full screen working**, which boosting a tab would otherwise break.
- **Lets go.** Press **Normal** and the extension stops touching the tab.

No ads, no account, no analytics, and the extension has no network access. [What it can see, and why](PRIVACY.md).

## Why trust it

You don't have to. The files in [extension/](extension) are exactly what runs: plain JavaScript, no libraries, nothing
minified. [Check it yourself](SECURITY.md#check-it-yourself) in a few minutes.

## Known limitations

- The browser marks a boosted tab as being captured. That is the browser being honest about how this works.
- Only one extension can use a tab's sound at a time.
- The percentage is how much the sound is amplified. Quiet sound gets the full effect. Sound that is already as loud as
  the computer can play gains less, because nothing can go past full volume. That is true of every booster.
- Boosting a very quiet recording makes its noise louder too.
- Browsers require **Developer mode** to stay on for extensions that do not come from a store, and may remind you about it.
- The first **Load unpacked** cannot be automated without tampering with the browser, so it is not.
- Tested in Chrome and Edge. Brave, Vivaldi and Opera should work but have not been tested.

**Mind your ears.** 600% is loud. Turn it up gradually, especially with headphones.

## Develop

Node 22 and Chrome or Edge. There is no build step: load `extension/` directly.

```powershell
npm ci
npm run check      # lint, and proof that permissions and files are what the docs say
npm run e2e        # a real browser with a throwaway profile
npm run test:windows
```

[Contributing](CONTRIBUTING.md) · [Architecture](ARCHITECTURE.md) · [Design](DESIGN.md) · [Testing](docs/TESTING.md) ·
[Releasing](docs/RELEASE.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

Free software under the [GNU General Public License, version 3](LICENSE). From the maker of
[LucidTab](https://github.com/homophobiaa/lucidtab). Not affiliated with any browser maker.
