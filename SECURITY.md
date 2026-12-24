# Security

Please report a vulnerability privately through
[GitHub security advisories](https://github.com/homophobiaa/lucidvolume/security/advisories/new). Only the latest
release is supported.

## What keeps it harmless

- **No network.** The content security policy in [manifest.json](extension/manifest.json) blocks requests from the
  extension's pages, and there is no code that tries to make one. A test confirms the popup can't.
- **Three permissions**, explained in [PRIVACY.md](PRIVACY.md). No host permissions and no content scripts, so it cannot
  read or change pages.
- **No outside code.** No libraries, no remote code, no `eval`. The two development tools are never shipped.
- **No self-updating.** What you installed stays as it is until you replace it.
- **A guard.** [scripts/validate.mjs](scripts/validate.mjs) runs on every change. It fails if a permission, a file or
  the policy changes, or if code appears that could reach the network, record or store.

## Check it yourself

1. Read [extension/](extension). It is three short scripts, `popup.js`, `offscreen.js` and `background.js`,
   and the manifest that limits them.
2. Confirm that a download was built from this repository, with the [GitHub CLI](https://cli.github.com):

   ```powershell
   gh attestation verify .\lucidvolume-1.0.0.zip --repo homophobiaa/lucidvolume
   ```

3. On the extensions page, open **Details**, then **Inspect views**, and watch the Network tab while you use it.

## What remains

Someone who took over the GitHub account could publish a bad release. Installed copies would not change, because
nothing updates by itself. Anyone who can already change files on your computer can change this extension too.
