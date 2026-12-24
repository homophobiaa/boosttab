// Fails if the extension asks for more, or can do more, than the documentation promises.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const problems = [];
const expect = (ok, problem) => ok || problems.push(problem);

const manifest = JSON.parse(read("extension/manifest.json"));
const { version } = JSON.parse(read("package.json"));
const ID = "pglnalgjnhpbfgpdonfgknomnbmnbdid";

const PERMISSIONS = ["activeTab", "offscreen", "tabCapture"];
const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'";
const KEYS = [
  "action",
  "background",
  "content_security_policy",
  "description",
  "icons",
  "key",
  "manifest_version",
  "minimum_chrome_version",
  "name",
  "permissions",
  "version",
];
const FILES = [
  "background.js",
  "icons/128.png",
  "icons/16.png",
  "icons/32.png",
  "icons/48.png",
  "icons/boosttab.ico",
  "icons/mark.svg",
  "manifest.json",
  "offscreen.html",
  "offscreen.js",
  "popup.css",
  "popup.html",
  "popup.js",
];

const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
expect(same(manifest.permissions, PERMISSIONS), `permissions changed: ${manifest.permissions}`);
expect(same(Object.keys(manifest), KEYS), `manifest fields changed: ${Object.keys(manifest)}`);
expect(manifest.content_security_policy.extension_pages === CSP, "content security policy changed");
const id = [...createHash("sha256").update(Buffer.from(manifest.key, "base64")).digest("hex").slice(0, 32)]
  .map((c) => String.fromCharCode(97 + Number.parseInt(c, 16)))
  .join("");
expect(id === ID && read("windows/core.ps1").includes(`'${ID}'`), `extension ID changed: ${id}`);
expect(read("extension/popup.html").includes(`data-version="${version}"`), "popup.html has another version");
expect(manifest.version === version, `manifest ${manifest.version} but package.json ${version}`);
expect(read("CHANGELOG.md").includes(`\n## ${version} - `), `CHANGELOG.md has no section for ${version}`);

const root = new URL("../extension/", import.meta.url);
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => (f.parentPath.replaceAll("\\", "/").endsWith("/icons") ? `icons/${f.name}` : f.name));
expect(same(files, FILES), `files changed: ${files}`);
for (const icon of Object.values(manifest.icons)) expect(existsSync(new URL(icon, root)), `missing ${icon}`);

// Ways to reach the network, run downloaded code, record sound or keep data.
const FORBIDDEN =
  /\b(fetch|XMLHttpRequest|WebSocket|EventSource|WebTransport|RTCPeerConnection|sendBeacon|eval|Function|importScripts|MediaRecorder|localStorage|sessionStorage|indexedDB|innerHTML)\b|\bimport\b|https?:|chrome\.(storage|cookies|history|scripting|webRequest)/;
for (const file of files.filter((f) => /\.(js|html|css)$/.test(f))) {
  const found = read(`extension/${file}`).match(FORBIDDEN);
  expect(!found, `${file} contains "${found?.[0]}"`);
}

if (problems.length) {
  console.error(problems.map((p) => `FAIL ${p}`).join("\n"));
  process.exit(1);
}
console.log(`OK BoostTab ${version}: ${files.length} files, permissions ${PERMISSIONS.join(", ")}`);
