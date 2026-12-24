# Testing

| Command | Covers |
|---|---|
| `npm run check` | Lint, then the guard: permissions, policy, file list, versions, forbidden code |
| `npm run e2e` | The extension in a real browser, in five suites that run side by side |
| `npm run e2e -- sound` | One suite |
| `npm run test:windows` | Lint, then install, update, tampering, rollback, locking, downloads. Needs PowerShell 7.4, Pester 5 and PSScriptAnalyzer |
| `npm run shots` | Still pictures of the popup, no checks |
| `npm run demo` | Films the animated demo in the README, frame by frame. Takes a few minutes |

Suites: `sound` (measured loudness, popup, keyboard, dragging, quick clicks), `tabs` (several tabs, closing, reopening,
no network), `limits` (clipping, loudness gained on loud music, untouched normal sound, a tab that is taken), `fullscreen`,
`update` (new files on disk are taken over, but never while a tab is boosted).

The toolbar button is pressed for real, because only that grants access to a tab. The test tone is too quiet to hear.
Muting the browser is not an option: it silences captured tabs too. The tone comes from another origin, which is where
boosters that hook into the page fail.

Every release also installs itself from GitHub on a throwaway Windows machine, checks for updates and uninstalls.

Tests use Chrome, or Edge if there is no Chrome. Set `BROWSER` to another browser's path. Profiles are temporary.

## By hand

Not automated. Try them before a release that touches them:

- A real video on a site you use, by ear, in and out of full screen, from a maximised window.
- The installer's questions and the *Load unpacked* step.
- The `.bat` launcher.
- A screen reader.
- Brave, Vivaldi and Opera.
