# Security

Please report a vulnerability privately through
[GitHub security advisories](https://github.com/homophobiaa/boosttab/security/advisories/new). Only the latest
release is supported.

## What keeps it harmless

- **No network.** The extension never goes online; only the separate updater does. The content security policy in [manifest.json](extension/manifest.json) blocks requests from the
  extension's pages, and there is no code that tries to make one. A test confirms the popup can't.
- **Three permissions**, explained in [PRIVACY.md](PRIVACY.md). No host permissions and no content scripts, so it cannot
  read or change pages.
- **No outside code.** No libraries, no remote code, no `eval`. Development tools are never shipped.
- **A guard.** [scripts/validate.mjs](scripts/validate.mjs) runs on every change. It fails if a permission, a file or
  the policy changes, or if code appears that could reach the network, record or store.

## Check it yourself

1. Read [extension/](extension). It is three short scripts, `popup.js`, `offscreen.js` and `background.js`,
   and the manifest that limits them.
2. Confirm that a download was built from this repository, with the [GitHub CLI](https://cli.github.com):

   ```powershell
   gh attestation verify .\boosttab-1.0.0.zip --repo homophobiaa/boosttab
   ```

3. On the extensions page, open **Details**, then **Inspect views**, and watch the Network tab while you use it.

## What protects an update

1. **Fixed source.** The updater only accepts `https://github.com/homophobiaa/boosttab/releases/...`, and only follows
   redirects to GitHub's own download hosts. Nothing on the computer can point it elsewhere.
2. **Authenticity.** `release.json` carries an ECDSA P-256 signature. The matching public key was installed with the
   updater. A release that is not signed by that key is refused.
3. **Integrity.** The signed text contains the size and SHA-256 of the package.
4. **Shape.** Every path in the archive is checked before anything is written, and the extension must have the right
   name, version, ID and files.
5. **No downgrade**, and the previous version goes back if the new one cannot be put in place.

The updater runs as you, without administrator rights.

## What remains

- **Someone can edit release files.** They cannot sign, so installed copies refuse the result.
- **Someone can push version tags.** The signing key is in a GitHub environment that only version tags may use, so they
  could publish a signed release. This is the main remaining risk. Two-factor authentication on the account is the
  defence, and each release has a [build attestation](https://github.com/homophobiaa/boosttab/attestations) that shows
  which commit made it.
- **The first install** trusts GitHub over HTTPS, because no key is on the computer yet.
- Anyone who can already change files in your profile can change BoostTab too, as with any per-user program.
