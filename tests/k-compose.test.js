// k-compose: reading Claude Code's screen (mods/k-compose/screen.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { inputText, backspaces, otherChosen } from "../k-compose/mods/k-compose/screen.js";

const RULE = "─".repeat(69);
const box = (...rows) => ["✻ Worked for 3m", "", RULE, ...rows, RULE, "  ⏵⏵ bypass permissions on (shift+tab to cycle)"].join("\n");

test("input: empty box", () => {
  assert.equal(inputText(box("❯ ")), "");
  assert.equal(inputText(box("❯ ")), "");
});

test("input: one line, prompt with a no-break space (as hc read prints it)", () => {
  assert.equal(inputText(box("❯ 幫我看一下 README")), "幫我看一下 README");
});

test("input: lines typed with Shift+Enter keep their breaks", () => {
  assert.equal(inputText(box("❯ first", "  second", "  third")), "first\nsecond\nthird");
});

test("input: a line that fills the width went on in the next row: one line", () => {
  const cols = 20;
  const long = "❯ " + "a".repeat(18); // 20 columns
  assert.equal(inputText(box(long, "  bbb"), cols), "a".repeat(18) + "bbb");
  assert.equal(inputText(box("❯ short", "  next"), cols), "short\nnext");
});

test("input: no box (a shell), or a prompt without the closing rule", () => {
  assert.equal(inputText("$ ls\nREADME.md\n$ "), "");
  assert.equal(inputText(["x", RULE, "❯ half drawn"].join("\n")), "");
});

test("input: the last box counts (an older one in the history doesn't)", () => {
  const old = box("❯ old text");
  assert.equal(inputText(old + "\nmore output\n" + box("❯ new text")), "new text");
});

test("backspaces: one per character (wide ones too) and a margin", () => {
  assert.equal(backspaces("ab"), 4);
  assert.equal(backspaces("中文"), 4);
  assert.equal(backspaces("a\nb"), 5);
});

test("asking: the cursor on Other / Type something", () => {
  const ask = (cursor) => ["Which one?", "", ...["1. Alt+I", "2. F2", "3. Type something."].map((o, i) => (i === cursor ? "❯ " : "  ") + o), "", "Enter to select"].join("\n");
  assert.equal(otherChosen(ask(0)), false);
  assert.equal(otherChosen(ask(2)), true);
  assert.equal(otherChosen("❯ 4. Other"), true);
  assert.equal(otherChosen("❯ 3. 其他(自己打)"), true);
  assert.equal(otherChosen(box("❯ Other")), false); // the input box's prompt is not a choice
});
