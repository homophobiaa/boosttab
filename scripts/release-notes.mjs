// Prints the CHANGELOG.md section of a version.
import { readFileSync } from "node:fs";

const version = process.argv[2];
const sections = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8").split(/^## /m);
const section = sections.find((s) => s.startsWith(`${version} - `));
if (!section) {
  console.error(`CHANGELOG.md has no section for ${version}`);
  process.exit(1);
}
console.log(section.slice(section.indexOf("\n")).trim());
console.log(
  "\n### Install\n\nDownload the zip below, unpack it, and load the folder on your browser's extensions page. " +
    "[Step by step](https://github.com/homophobiaa/lucidvolume/blob/main/docs/INSTALLATION.md).",
);
