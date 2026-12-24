# BoostTab: guide for coding agents

| Path | What |
|---|---|
| `extension/` | Exactly what ships. No build step |
| `windows/` | Installer, updater, uninstaller |
| `scripts/` | Guard, packaging, signing key, release notes, brand |
| `e2e/`, `tests/` | Tests in real browsers; tests of the Windows scripts |
| `docs/` | Installation, updates, testing, releasing |

Commands: `npm run check`, `npm run e2e`, `npm run test:windows`, `npm run shots`, `npm run brand`. See [docs/TESTING.md](docs/TESTING.md).

## Rules that must hold

- **Simple:** it does one thing and stays readable. No library or build step in `extension/`.
- **Privacy:** no network, no storage, no recording, no new permission. If that ever changes, update PRIVACY.md and
  `scripts/validate.mjs` in the same commit.
- **Honest:** never claim something was verified unless you ran it.
- **Tests** use throwaway profiles. Never point them at a real one.
- **Security:** the updater's source and keys stay fixed in `core.ps1`. No secrets in the repository. Never change the
  manifest `key`.
- `windows/*.ps1` are ASCII, and `install.ps1` must parse in Windows PowerShell 5.1 so that it can explain itself.
- **Releases:** only by version tag, following [docs/RELEASE.md](docs/RELEASE.md).
- **Git:** small meaningful commits on `main`, no force-push, a noreply address as author.
- One fact lives in one document; others link to it. Documents change in the same commit as behaviour.

## Before you call something done

`npm run check`, `npm run e2e`, `npm run test:windows` for `windows/` or packaging, and for visual changes `npm run shots` and a look at the result.
