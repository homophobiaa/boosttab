# Contributing

Issues and pull requests are welcome. BoostTab does one thing. Equalisers, accounts, telemetry, ads, and anything
that needs another permission or the network are out of scope.

By taking part you agree to the [code of conduct](CODE_OF_CONDUCT.md).

1. `npm ci`, then load `extension/` on your browser's extensions page with Developer mode on.
2. Make the change, with a check in `e2e/run.mjs` where behaviour changes.
3. Run `npm run check` and `npm run e2e`. If you touched `windows/`, run `npm run test:windows`.
4. For visual changes, read [DESIGN.md](DESIGN.md), run `npm run shots`, and look at light and dark.
5. Update the document that describes what you changed, and add a line to `CHANGELOG.md`.

Structure and conventions are in [AGENTS.md](AGENTS.md). Contributions are accepted under the project's licence, GPL
version 3.
