# LucidVolume: guide for coding agents

| Path | What |
|---|---|
| `extension/` | Exactly what ships. No build step |
| `scripts/` | `validate`, `release-notes`, `build-brand` |
| `e2e/` | Tests and screenshots in real browsers |
| `docs/` | Installation, testing, releasing |

Commands: `npm run check`, `npm run e2e`, `npm run shots`, `npm run brand`. See [docs/TESTING.md](docs/TESTING.md).

## Rules that must hold

- **Simple:** it does one thing and stays readable. No library or build step in `extension/`.
- **Privacy:** no network, no storage, no recording, no new permission. If that ever changes, update PRIVACY.md and
  `scripts/validate.mjs` in the same commit.
- **Honest:** never claim something was verified unless you ran it.
- **Tests** use throwaway profiles. Never point them at a real one.
- **Releases:** only by version tag, following [docs/RELEASE.md](docs/RELEASE.md).
- **Git:** small meaningful commits on `main`, no force-push, a noreply address as author.
- One fact lives in one document; others link to it. Documents change in the same commit as behaviour.

## Before you call something done

`npm run check`, `npm run e2e`, and for visual changes `npm run shots` and a look at the result.
