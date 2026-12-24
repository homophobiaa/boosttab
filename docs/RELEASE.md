# Releasing

1. Choose the version: patch for fixes, minor for features, major for something users must act on.
2. Set it in `package.json` (`npm version X.Y.Z --no-git-tag-version`) and in `extension/manifest.json`.
3. Add a `## X.Y.Z - date` section to `CHANGELOG.md`. It becomes the release notes.
4. Run `npm run check` and `npm run e2e`. Commit and push to `main`.
5. When CI is green: `git tag vX.Y.Z`, then `git push origin vX.Y.Z`.

The release workflow repeats every check and confirms that the tag, both versions and the changelog agree and that the
commit is on `main`. Then it zips `extension/` with the licence, attests and publishes.

The zip has `manifest.json` at its top level, as extension stores expect. Nothing is in a store today.
