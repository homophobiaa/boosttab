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
console.log(`
### Install

In PowerShell 7.4 or newer:

\`\`\`powershell
irm https://github.com/homophobiaa/boosttab/releases/latest/download/install.ps1 | iex
\`\`\`

Already installed? It updates itself.`);
