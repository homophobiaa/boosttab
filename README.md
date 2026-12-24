<div align="center">

<img src="assets/mark.svg" alt="" width="104">

# BoostTab

**A volume booster for your browser. Any tab, up to 600%.**<br>
Small, open, and with no way to send your data anywhere.

[![Release](https://img.shields.io/github/v/release/homophobiaa/boosttab?color=fb5a3f&label=release)](https://github.com/homophobiaa/boosttab/releases/latest)
[![CI](https://github.com/homophobiaa/boosttab/actions/workflows/ci.yml/badge.svg)](https://github.com/homophobiaa/boosttab/actions/workflows/ci.yml)
[![License: GPL v3](https://img.shields.io/badge/license-GPLv3-ff8a3d)](LICENSE)

[Install](#install) · [What it does](#what-it-does) · [How loud](#how-loud-is-600) · [Why trust it](#why-trust-it) · [Questions](#questions)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/demo-dark.webp">
  <img src="docs/images/demo-light.webp" alt="Animation: the BoostTab button is pressed on a radio page, the slider is dragged from 100% to 400%, then 600% is picked, and the waves on the page grow with the sound. Reset brings it back to 100%." width="860">
</picture>

</div>

## Install

Windows 10 or 11, a Chromium browser, and [PowerShell 7.4 or newer](https://aka.ms/powershell). In PowerShell 7:

```powershell
irm https://github.com/homophobiaa/boosttab/releases/latest/download/install.ps1 | iex
```

The installer verifies the release and asks which of your browsers should have BoostTab. Each then needs one step by hand,
once: turn on **Developer mode**, choose **Load unpacked** and paste the folder. The installer copies what you need and
tells you when.

From then on, [updates arrive on their own](docs/UPDATES.md), each verified against a signature.

> [!TIP]
> A double-click installer, Mac and Linux, and how to remove it are in [docs/INSTALLATION.md](docs/INSTALLATION.md).

## What it does

| | |
|---|---|
| **Boosts the whole tab** | It works on the tab's sound rather than on the page, so players, embeds and games all count. |
| **A slider you want to grab** | Drag, scroll, use the arrow keys, or press a mark. 100% pulls gently, so you always find your way back. |
| **One volume per tab** | Turn the lecture up and the music down, at the same time. |
| **Shows the sound** | What is playing moves inside the slider. Light, dark and reduced motion follow your system. |
| **Mute and reset** | One click each. Mute remembers where you were. |
| **Full screen works** | Boosting a tab normally traps full screen video inside the window. BoostTab fixes that. |
| **Lets go** | At 100% it releases the tab completely. |

## How loud is 600%?

The percentage is how much the sound is amplified. How much louder it *feels* depends on how loud it was: nothing can go
past the full volume of your computer, and much modern music is made to sit right at it.

| At 600% | Gain | |
|---|---|---|
| Quiet sound | up to 15.6 dB | the full six times |
| A film-like mix | about 12 dB | |
| Speech | about 11 dB | |
| Loud, modern music | about 7 dB | close to the most that is possible |

Measured on test signals; 10 dB sounds roughly twice as loud. Instead of cutting the peaks off, which crackles, BoostTab
rounds them. [How that works](ARCHITECTURE.md#decisions).

> [!WARNING]
> Mind your ears. Turn it up gradually, especially with headphones.

## Why trust it

Volume boosters have a bad name: many ask to read every page you visit. This one can't.

- **No network access.** The extension is locked out of it by its own security policy, and a test proves it.
- **Three permissions**, none of them for reading pages. [What each one is for](PRIVACY.md#permissions).
- **Nothing stored, nothing recorded.** No account, no ads, no analytics.
- **Readable.** The files in [extension/](extension) are exactly what runs: plain JavaScript, no libraries, nothing minified.
- **Signed.** Every release is built in public from this repository. [Check one yourself](SECURITY.md#check-it-yourself).

## How it works

```mermaid
flowchart LR
  tab([Tab's sound]) --> gain[Volume]
  gain --> limiter[Limiter]
  limiter --> rounding[Rounds off peaks]
  rounding --> out([Speakers])
  popup[[Popup]] -. sets .-> gain
```

The browser hands the tab's sound to a small hidden page, which plays it at the volume you chose. That is why it keeps going
when the popup closes. The rest is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Questions

<details>
<summary><b>Why does the browser say the tab is being captured?</b></summary><br>

Because that is how this works: the browser passes the tab's sound through BoostTab. The sound never leaves your computer.
</details>

<details>
<summary><b>Why isn't it in the Chrome Web Store?</b></summary><br>

It isn't published there today. That is why it needs Developer mode, and why the browser may remind you about it.
</details>

<details>
<summary><b>Can it boost a site automatically?</b></summary><br>

No. The browser gives BoostTab a tab only after you press its button there. That limit is also what keeps it out of your other
tabs.
</details>

<details>
<summary><b>It says "This tab can't be boosted"</b></summary><br>

Only one extension can use a tab's sound at a time. Turn off other volume or recording extensions for that tab.
</details>

<details>
<summary><b>Which browsers does it work in?</b></summary><br>

It is tested in Chrome and Edge, version 159, and needs version 116 or newer. Brave, Vivaldi and Opera should work but have
not been tested. Firefox and Safari can't run it.
</details>

## Develop

Node 22 and Chrome or Edge. There is no build step: load `extension/` directly.

```powershell
npm ci
npm run check          # lint, and proof that permissions and files are what the docs say
npm run e2e            # a real browser with a throwaway profile
npm run test:windows   # the installer and updater
```

| Read | For |
|---|---|
| [Contributing](CONTRIBUTING.md) | Making a change |
| [Architecture](ARCHITECTURE.md) · [Design](DESIGN.md) | How it is built, and why it looks as it does |
| [Testing](docs/TESTING.md) · [Releasing](docs/RELEASE.md) | What is checked, and how a version goes out |
| [Privacy](PRIVACY.md) · [Security](SECURITY.md) | What it can do, and what protects you |
| [Changelog](CHANGELOG.md) | What changed |

## License

Free software under the [GNU General Public License, version 3](LICENSE). From the maker of
[LucidTab](https://github.com/homophobiaa/lucidtab). Not affiliated with any browser maker.
