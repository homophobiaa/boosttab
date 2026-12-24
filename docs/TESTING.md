# Testing

| Command | Covers |
|---|---|
| `npm run check` | Lint, then the guard: permissions, policy, file list, versions, forbidden code |
| `npm run e2e` | The extension in a real browser, in four suites that run side by side |
| `npm run e2e -- sound` | One suite |
| `npm run shots` | Pictures for the README, no checks |

Suites: `sound` (measured loudness, popup, keyboard, dragging, quick clicks), `tabs` (several tabs, closing, reopening,
no network), `limits` (clipping, untouched normal sound, a tab that is taken), `fullscreen`.

The toolbar button is pressed for real, because only that grants access to a tab. The test tone is too quiet to hear.
Muting the browser is not an option: it silences captured tabs too. The tone comes from another origin, which is where
boosters that hook into the page fail.

Tests use Chrome, or Edge if there is no Chrome. Set `BROWSER` to another browser's path. Profiles are temporary.

## By hand

Not automated. Try them before a release that touches them:

- A real video on a site you use, by ear, in and out of full screen, from a maximised window.
- A screen reader.
- Brave, Vivaldi and Opera.
