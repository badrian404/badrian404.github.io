#!/usr/bin/env node
// Puts the GoatCounter tag on every page in this repo that does not have it yet, so a new game is
// counted even if its own files forgot it. Runs in the update workflow; safe to run any time.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TAG = '<script data-goatcounter="https://badrian404.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>';

const pages = execFileSync("git", ["ls-files", "-z", "*.html"], { cwd: ROOT, encoding: "utf8" }).split("\0").filter(Boolean);
for (const page of pages) {
  if (/(^|\/)(vendor|node_modules)\//.test(page)) continue;
  const html = readFileSync(ROOT + page, "utf8");
  const end = html.lastIndexOf("</body>");
  if (end < 0 || html.includes("data-goatcounter=")) continue;
  writeFileSync(ROOT + page, html.slice(0, end) + "\n" + TAG + "\n" + html.slice(end));
  console.log(`Added the counter to ${page}`);
}
