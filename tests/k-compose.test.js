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

// --- remote.js: polishing, and the script that runs on the terminal's machine ---
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { SCRIPT, encodeJob, polishPrompt, cleanAnswer, ownModels } from "../k-compose/mods/k-compose/remote.js";
import { PAGE } from "../k-compose/mods/k-compose/page.js";
import { diff } from "../k-compose/editor/src/diff.js";

const job = (o, env = {}) => {
  const r = spawnSync(process.execPath, ["-e", SCRIPT, encodeJob(o)], { encoding: "utf8", env: { ...process.env, ...env } });
  return JSON.parse(r.stdout);
};

test("job: any text survives the command line", () => {
  const o = { text: "中文😀 \"q\" 'x' %PATH% $HOME `a`\n\t\\" };
  assert.deepEqual(JSON.parse(Buffer.from(encodeJob(o), "base64").toString("utf8")), o);
  assert.ok(!SCRIPT.includes('"'));
});

test("prompt: the whole message only when a part is polished", () => {
  assert.ok(!polishPrompt({ text: "a" }).includes("whole message"));
  assert.match(polishPrompt({ text: "part", whole: "the part here" }), /the part here[\s\S]*part\n=====$/);
});

test("answer: marker lines go, the blank space around the original stays", () => {
  assert.equal(cleanAnswer("=====\nnew\n=====\n", "\n old \n"), "\n new \n");
  assert.equal(cleanAnswer(" \n", "old"), "");
});

test("ai.json: entries that aren't right are left out", () => {
  assert.deepEqual(ownModels("{oops"), []);
  assert.deepEqual(ownModels(JSON.stringify({ models: [{ name: "x", command: ["run", "{prompt}"] }, { name: "y", command: "rm" }, {}] })).map((m) => m.id), ["own:x"]);
});

test("diff: puts both texts back together", () => {
  const a = "那個 按鍵 dont work", b = "那個按鍵 don't work!", d = diff(a, b);
  assert.equal(d.filter((x) => x.op !== "ins").map((x) => x.text).join(""), a);
  assert.equal(d.filter((x) => x.op !== "del").map((x) => x.text).join(""), b);
});

test("page: one script element, small enough for WebView2", () => {
  assert.equal(PAGE.split("</script").length, 2);
  assert.ok(Buffer.byteLength(PAGE) < 1_900_000);
});

test("script: asks a copy of the terminal's session; without one, or when that fails, asks plainly", { skip: process.platform === "win32" }, () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "k-compose-test-"));
  try {
    const bin = path.join(home, "bin"), log = path.join(home, "log");
    fs.mkdirSync(bin); fs.mkdirSync(path.join(home, ".claude/sessions"), { recursive: true });
    fs.writeFileSync(path.join(home, ".claude/sessions/42.json"), JSON.stringify({ sessionId: "aaaaaaaa-1111", cwd: home }));
    fs.writeFileSync(path.join(bin, "claude"), `#!/bin/sh\necho "$@" >> "${log}"\ncase "$*" in *--resume*) [ -n "$FAIL" ] && { echo "No conversation found" >&2; exit 1; };; esac\nprintf '{"result":"%s","is_error":false}' "$(cat)"\n`, { mode: 0o755 });
    const env = { HOME: home, CLAUDE_CONFIG_DIR: "", PATH: `${bin}:${process.env.PATH}` };
    const ask = (pid, more) => job({ op: "polish", engine: "claude", model: "haiku", pid, cwd: home, prompts: { session: "S", plain: "P" } }, { ...env, ...more });
    assert.deepEqual(ask(42), { text: "S", used: "session" });
    const args = fs.readFileSync(log, "utf8");
    for (const a of ["--resume aaaaaaaa-1111", "--fork-session", "--no-session-persistence", "--model haiku"]) assert.ok(args.includes(a), a);
    assert.deepEqual([ask(7).text, ask(7).used], ["P", "plain"]);
    // This test's own process is the one above the script: a session file for a process below it is found.
    const below = spawn(process.execPath, ["-e", "setTimeout(() => {}, 20000)"]);
    try {
      fs.writeFileSync(path.join(home, `.claude/sessions/${below.pid}.json`), JSON.stringify({ sessionId: "bbbbbbbb-2222", cwd: home }));
      assert.equal(ask(process.pid).used, "session");
      assert.match(fs.readFileSync(log, "utf8"), /--resume bbbbbbbb-2222/);
    } finally { below.kill(); }
    const failed = ask(42, { FAIL: "1" });
    assert.deepEqual([failed.text, failed.used], ["P", "plain"]);
    assert.match(failed.note, /No conversation found/);
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});

test("script: d2 draws from stdin; not installed is said as such", { skip: process.platform === "win32" }, () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "k-compose-test-"));
  try {
    const d2 = path.join(home, "d2"), env = { HOME: home, PATH: `${home}:/usr/bin:/bin` };
    if (!["/usr/bin/d2", "/bin/d2"].some(fs.existsSync)) assert.deepEqual(job({ op: "d2", code: "a" }, env), { missing: true });
    fs.writeFileSync(d2, "#!/bin/sh\nprintf '<svg>%s</svg>' \"$(cat)\"\n", { mode: 0o755 });
    assert.deepEqual(job({ op: "d2", code: "a -> b: 查" }, env), { svg: "<svg>a -> b: 查</svg>" });
    fs.writeFileSync(d2, "#!/bin/sh\necho 'line 1: oops' >&2; exit 1\n", { mode: 0o755 });
    assert.match(job({ op: "d2", code: "a" }, env).error, /oops/);
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});

test("diagrams: the parts the page loads are there, and so is every part they load", () => {
  const dir = new URL("../k-compose/mods/k-compose/diagrams/", import.meta.url);
  for (const f of ["mermaid.js", "excalidraw.js", "gui.js", "gui.css"]) { assert.ok(fs.existsSync(new URL(f, dir)), f); }
  for (const f of fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".js"))) {
    const at = new URL(f.replaceAll("\\", "/"), dir);
    for (const [, name] of fs.readFileSync(at, "utf8").matchAll(/(?:from|import\(?)\s*"(\.{1,2}\/[^"]+\.js)"/g)) assert.ok(fs.existsSync(new URL(name, at)), `${f} → ${name}`);
  }
  assert.ok(!fs.readdirSync(dir, { recursive: true }).some((f) => /Xiaolai/.test(f)));
});

test("script: files of the folder, folders first; headings of a file", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "k-compose-test-"));
  try {
    fs.mkdirSync(path.join(dir, "z")); fs.mkdirSync(path.join(dir, ".git")); fs.writeFileSync(path.join(dir, "a.md"), "# One\ntext\n```\n# no\n```\n## Two\n");
    assert.deepEqual(job({ op: "ls", cwd: dir, path: "." }).items, [{ name: "z", dir: true }, { name: "a.md", dir: false }]);
    assert.deepEqual(job({ op: "read", cwd: dir, path: "a.md" }).lines, ["# One", "```", "# no", "```", "## Two"]);
    assert.ok(job({ op: "read", cwd: dir, path: "none.md" }).error);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
