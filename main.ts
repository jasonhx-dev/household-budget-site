/**
 * HomeBudget — bounty entry builder.
 * Copies the static site in app/ to out/ so it can be served from out/.
 * Run with Node 22.18+ (Node 24 also works):  node main.ts
 * No dependencies, no network. The site itself is plain HTML/CSS/JS.
 */
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root: string = dirname(fileURLToPath(import.meta.url));
const appDir: string = join(root, "app");
const outDir: string = join(root, "out");

if (!existsSync(appDir)) {
  console.error("app/ directory not found at " + appDir);
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
cpSync(appDir, outDir, { recursive: true });

console.log("HomeBudget built.");
console.log("  source: " + appDir);
console.log("  output: " + outDir);
console.log("Open out/index.html in a browser, or serve it with any static server.");
console.log("The site works offline and stores data in localStorage.");
