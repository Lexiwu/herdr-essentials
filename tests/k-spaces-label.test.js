// node --test tests/
// k-spaces names a tab the way the tab bar does: its main.js carries a copy of k-tabs' clean() and
// label() (a mod can only import files in its own folder). The two copies must stay the same.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { modDir } from "./paths.js";

const read = (mod) => readFileSync(join(modDir("vscode-layout", mod), "main.js"), "utf8");
const part = (src, start) => {
  const at = src.indexOf(start);
  assert.notEqual(at, -1, `missing: ${start}`);
  const end = start.startsWith("const") ? src.indexOf("\n", at) : src.indexOf("\n}\n", at) + 2;
  return src.slice(at, end);
};

test("k-spaces' clean() is k-tabs' clean()", () => {
  assert.equal(part(read("k-spaces"), "const clean = "), part(read("k-tabs"), "const clean = "));
});

test("k-spaces' label() is k-tabs' label()", () => {
  assert.equal(part(read("k-spaces"), "function label(tab, lead)"), part(read("k-tabs"), "function label(tab, lead)"));
});
