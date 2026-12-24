# Installation

## Needs

- Windows 10 (1809) or 11, and Edge, Chrome, Brave, Vivaldi, Opera or Opera GX, version 116 or newer.
- PowerShell 7.4 or newer. If you do not have it: `winget install --id Microsoft.PowerShell --source winget`
- No administrator rights.

## Install

**One line**, in PowerShell 7:

```powershell
irm https://github.com/homophobiaa/boosttab/releases/latest/download/install.ps1 | iex
```

**Or by double-click:** download `install.ps1` and `Install-BoostTab.bat` from the
[latest release](https://github.com/homophobiaa/boosttab/releases/latest) into one folder and open the `.bat` file.
Windows may warn about a file from the internet.

The installer downloads the release, checks its signature, puts it in `%LOCALAPPDATA%\BoostTab`, adds a scheduled task
for updates, and adds **Update BoostTab** and **Uninstall BoostTab** to the Start menu.

## The one step in each browser

Browsers only let a person load an extension from a folder, so this part is yours, once in each. The installer copies
the address and the folder for you.

1. Open the extensions page: `edge://extensions`, `chrome://extensions`, `brave://extensions`, `vivaldi://extensions` or
   `opera://extensions`.
2. Turn on **Developer mode**, and leave it on. Browsers disable unpacked extensions without it.
3. Choose **Load unpacked**.
4. Paste the folder into the address bar of the window, press Enter, then **Select Folder**. It is
   `%LOCALAPPDATA%\BoostTab\extension`.
5. Press the puzzle piece in the toolbar and pin BoostTab.

**Another browser or profile?** Run the installer again, or repeat these steps. They all share one updated folder.

## Mac and Linux

There is no installer and there are no automatic updates. Unpack `boosttab-X.Y.Z.zip` from the
[latest release](https://github.com/homophobiaa/boosttab/releases/latest) and load its `extension` folder as above.
To update, replace the folder and press the reload arrow on the extension's card.

## Use

Press the button on a tab that plays sound and drag. The volume stays when you close the popup, reload, or go to
another page in that tab. **Normal** ends it.

## Remove

1. On the extensions page of each browser, choose **Remove** on BoostTab.
2. Run **Uninstall BoostTab** from the Start menu. It removes the task, the Start menu entries and the folder.

## If something is wrong

| What you see | What to do |
|---|---|
| "This tab can't be boosted" | Turn off other volume or recording extensions for that tab, then try again |
| No change in loudness | Check that the site's own volume is up, and that the tab isn't muted |
| BoostTab is off after a restart | Turn **Developer mode** back on |
| BoostTab is listed with an error | Run the installer again. It repairs the files |
| It sounds harsh | The sound is at its limit. Lower the boost and raise the computer's volume |
| "running scripts is disabled" | Your organisation's policy blocks scripts, and the updater needs them |

The log is `%LOCALAPPDATA%\BoostTab\updater.log`.
