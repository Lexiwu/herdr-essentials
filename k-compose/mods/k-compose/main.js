// k-compose (herdr-essentials): write a terminal's input in a window of its own. Alt+W in a terminal
// (keys.json "terminal": { "alt-w": "k-compose.open" }, install.sh adds it) opens a desktop window
// with the keyboard in it, where you put it last (say, in front of you while the terminals are on a side screen).
// Ctrl+Enter sends the text to that terminal and puts the keyboard back on it; Esc puts the text back into
// the terminal's input without sending it. Alt+E (or Alt+P) polishes it with an AI (remote.js), by default in a copy of
// the terminal's own Claude Code session. Text already typed in Claude Code's input comes along on Alt+W.
// A mod can't see the keys going to a terminal, so typing alone can't open it: the key does. It runs
// from a 1 px block in the layout (install.sh puts one in k-main).
// One window per terminal (Alt+W in another terminal opens another one); its top line names the tab
// (the name another mod gave it in shared "k-agents.rows", as in the sidebar, else the tab's own) and a
// click on it goes there.
// The window is a k-float one (float.js, a copy of k-float/mods/k-float/float.js); its page is built from
// k-compose/editor.
import { View, div } from "gpui-kit";
import { focused, spaces, panes, shared, hc, exec, window, nextCommand, run, checking, appHome } from "herdr";
import * as fs from "fs/promises";
import { float } from "./float.js";
import { PAGE } from "./page.js";
import { inputText, backspaces, otherChosen } from "./screen.js";
import { SCRIPT, MAX_ARG, CLAUDE, encodeJob, polishPrompt, cleanAnswer, ownModels } from "./remote.js";
import { saveImage } from "./image.js";

const OLD = "k-compose"; // the one window of before: closed when the mod starts (drafts are kept anyway)
// A terminal's window ("back/t6n" → "k-compose.back_t6n").
const idOf = (terminal) => `k-compose.${terminal.replace(/[^A-Za-z0-9_-]/g, "_")}`.slice(0, 64);
const SIZE = { width: 720, height: 320 };
// What the page loads when there is a diagram (k-float 0.5.0): built from k-compose/editor too.
const files = () => `${appHome().replace(/[\\/]+$/, "")}/mods/k-compose/diagrams`;

const S = {
  reader: null, // the init whose loop reads the keys
  cx: null, listening: new Set(), // that init's, and the windows it listens to
  n: 0, // bumped when the page is to show new data (a new target / text)
  at: {}, // terminal -> { machine, cwd }, from when the window was opened for it
  models: {}, // machine ("" is this one) -> { at, list }
  replies: [], // the last answers to the page's questions (ask.js)
  marks: undefined, // window id -> last event handled: several copies of the mod read the same events
};

const keep = (name, value) => { try { localStorage.setItem(name, JSON.stringify(value)); } catch {} };
const kept = (name, fallback) => { try { return JSON.parse(localStorage.getItem(name) ?? "null") ?? fallback; } catch { return fallback; } };
const drafts = () => kept("drafts", {}); // terminal -> text not sent yet
const setDraft = (terminal, text) => { const d = drafts(); if (text) d[terminal] = text; else delete d[terminal]; keep("drafts", d); };
// Where and how big a window was before it grew for a drawing (size()), by window id.
const smallOf = (id) => kept("small", {})?.[id] ?? null;
const setSmall = (id, v) => { const all = kept("small", {}); if (typeof all !== "object" || Array.isArray(all)) return keep("small", v ? { [id]: v } : {}); if (v) all[id] = v; else delete all[id]; keep("small", all); };

// What happened last, for a look from outside (the app's console isn't visible on every machine):
// <App home>/data/k-compose/last.json, the last 20 steps.
const steps = [];
async function note(what, detail) {
  steps.push({ t: new Date().toISOString(), what, ...(detail === undefined ? {} : { detail }) });
  while (steps.length > 20) steps.shift();
  try {
    const dir = `${appHome().replace(/[\\/]+$/, "")}/data/k-compose`;
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(`${dir}/last.json`, JSON.stringify(steps, null, 1));
  } catch {}
}

// What the window shows, changed one after another: each change reads the file and writes it back.
let line = Promise.resolve();
const show = (patch, terminal) => (line = line.then(async () => {
  const id = idOf(terminal), now = await float.get(id);
  if (now?.html !== PAGE || now.data?.terminal !== terminal) return; // closed
  await float.update(id, { data: { ...now.data, ...patch } });
}).catch((e) => note("show failed", String(e?.message ?? e))));
const ai = () => ({ model: null, session: true, ...kept("ai", {}) });

// remote.js's script on the terminal's machine → its answer.
async function remote(terminal, job, timeout = 30000, at = S.at[terminal] ?? {}) {
  const arg = encodeJob({ cwd: at.cwd, ...job });
  const windows = /^[A-Za-z]:[\\/]/.test(at.cwd ?? "") || (!at.machine && window()?.platform === "windows");
  if (arg.length > (windows ? MAX_ARG.windows : MAX_ARG.other)) throw new Error(job.op === "polish" ? "字太多了,選一段來潤" : "字太多了");
  let r;
  try { r = await exec("node", ["-e", SCRIPT, arg], { on: at.machine ?? null, timeout }); }
  catch (e) { throw new Error(`${at.machine ?? "這台"} 跑不了 node:${e?.message ?? e}`); }
  let out = null;
  try { out = JSON.parse(r.stdout.trim().split("\n").pop()); } catch {}
  if (!out) throw new Error((r.stderr || r.stdout || `node ${r.code}`).trim().slice(-300));
  if (out.error) throw new Error(out.error);
  return out;
}

// The models to choose from on the terminal's machine, fastest first; asked again after ten minutes.
async function models(terminal) {
  const key = S.at[terminal]?.machine ?? "", now = S.models[key];
  if (now && Date.now() - now.at < 600000) return now.list;
  const r = await remote(terminal, { op: "models" });
  const quick = (id) => (/low|lite|flash/i.test(id) ? 0 : 1);
  let own = [];
  try { own = ownModels(await fs.readFile(`${appHome().replace(/[\\/]+$/, "")}/data/k-compose/ai.json`, "utf8")); } catch {}
  const list = [...(r.claude ? CLAUDE.map((m) => ({ id: `claude:${m}`, label: m, group: "Claude" })) : []),
    ...[...r.agy].sort((a, b) => quick(a.id) - quick(b.id)).map((m) => ({ id: `agy:${m.id}`, label: m.label, group: "Antigravity" })), ...own];
  S.models[key] = { at: Date.now(), list };
  return list;
}

async function polish(terminal, m) {
  const list = await models(terminal);
  const model = list.find((x) => x.id === m.model) ?? list[0];
  if (!model) throw new Error("這台沒有 claude 或 agy,也沒有在 ai.json 設定別的");
  const t = await info(terminal);
  const engine = model.command ? "own" : model.id.split(":")[0];
  const session = engine === "claude" && m.session !== false && t?.status?.app === "claude-code";
  // Without the conversation, the end of the screen says what it is about.
  const s = await hc(["read", terminal]).catch(() => null);
  const screen = s?.code === 0 ? s.stdout.replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim().slice(-3000) : null;
  const whole = typeof m.whole === "string" ? m.whole : null;
  const began = Date.now();
  const r = await remote(terminal, { op: "polish", engine, model: model.id.slice(engine.length + 1), command: model.command, pid: t?.foreground?.pid,
    prompts: { session: session ? polishPrompt({ text: m.text, whole, session: true }) : null, plain: polishPrompt({ text: m.text, whole, screen }) } }, 240000);
  const text = cleanAnswer(r.text, m.text);
  await note("polished", { model: model.id, used: r.used, note: r.note ?? null, ms: Date.now() - began, chars: [m.text.length, text.length] });
  if (!text) throw new Error("模型沒有回東西");
  return { text, label: model.label, used: r.used, note: r.note ?? null };
}

// The clipboard's picture as a file the terminal's program can read.
async function image(terminal) {
  const file = await saveImage();
  const machine = S.at[terminal]?.machine;
  if (!machine) return { path: file };
  const r = await hc(["put", terminal.includes("/") ? terminal : `${machine}/${terminal}`, file, "--json"]);
  if (r.code !== 0) throw new Error((r.stderr || r.stdout).trim().slice(0, 300));
  let path = r.stdout.trim();
  try { const j = JSON.parse(path); path = j.path ?? j.landed ?? j.file ?? Object.values(j).find((v) => typeof v === "string") ?? path; } catch {}
  return { path };
}

// d2 is a program, not something a page can run: this machine's, else the terminal's.
async function d2(terminal, m) {
  const job = { op: "d2", code: String(m.code ?? "") }, at = S.at[terminal] ?? {};
  let r = await remote(terminal, job, 30000, {}).catch((e) => { if (at.machine && /跑不了 node/.test(e.message)) return null; throw e; });
  if (!r?.svg && at.machine) r = await remote(terminal, job, 30000);
  if (!r?.svg) throw new Error("沒有 d2 這個程式(https://d2lang.com)");
  return r;
}

// The window for drawing: most of its screen, and back to where and how big it was.
async function size(terminal, m) {
  // Kept, not only in memory: the mod may be loaded again (a layout switch) while the window is big.
  const id = idOf(terminal), was = smallOf(id);
  if (!m.big) {
    setSmall(id, null);
    if (was) await float.update(id, was);
    return;
  }
  const spec = await float.get(id);
  if (spec?.html !== PAGE || spec.data?.terminal !== terminal) return;
  const s = m.screen ?? {}, n = (v) => Number.isFinite(v);
  if (was || ![s.x, s.y, s.width, s.height].every(n) || !n(spec.x) || !n(spec.y)) return;
  setSmall(id, place(spec));
  const width = Math.max(spec.width, Math.min(1200, s.width - 40)), height = Math.max(spec.height, Math.min(800, s.height - 60));
  const into = (v, from, room) => Math.max(from, Math.min(v, from + Math.max(0, room)));
  await float.update(id, { width, height, x: into(spec.x, s.x, s.width - width), y: into(spec.y, s.y, s.height - height) });
}

const ASKS = {
  polish, image, d2,
  ls: (terminal, m) => remote(terminal, { op: "ls", path: String(m.path ?? ".") }),
  read: (terminal, m) => remote(terminal, { op: "read", path: String(m.path ?? "") }),
};
async function answer(terminal, m) {
  let r;
  try { r = await ASKS[m.op](terminal, m); } catch (e) { r = { error: String(e?.message ?? e).slice(0, 500) }; await note(`${m.op} failed`, r.error); }
  S.replies = [...S.replies, { id: m.id, ...r }].slice(-8);
  // A drawing can be big, and every change of the data writes all of it again.
  while (S.replies.length > 1 && JSON.stringify(S.replies).length > 600000) S.replies.shift();
  await show({ replies: S.replies }, terminal);
}

async function openLink(url) {
  if (!/^https?:\/\/[^\s"'<>]+$/i.test(url)) return;
  const p = window()?.platform;
  if (p === "windows") await exec("rundll32.exe", ["url.dll,FileProtocolHandler", url]);
  else await exec(p === "macos" ? "open" : "xdg-open", [url]);
}

const place = (spec) => {
  const out = {};
  for (const k of ["x", "y", "width", "height"]) if (Number.isFinite(spec?.[k])) out[k] = spec[k];
  if (!("x" in out && "y" in out)) { delete out.x; delete out.y; }
  return out;
};

// What the window's top line says: the name the sidebar shows for the terminal's tab.
function label(terminal, tab) {
  const given = shared("k-agents.rows")?.[terminal]?.name;
  if (typeof given === "string" && given.trim()) return given.trim();
  tab ??= panes().find((p) => p.terminal === terminal)?.tab;
  const t = spaces().flatMap((s) => s.tabs ?? []).find((x) => x.id === tab);
  return t?.named ? t.name : null;
}
const about = (terminal, agent, cwd) => [terminal, agent !== terminal && agent, cwd ? cwd.split(/[\\/]/).filter(Boolean).pop() : null].filter(Boolean).join(" · ");

// The windows open now (one per terminal), with their specs.
async function windows() {
  let names = [];
  try { names = await fs.readdir(`${appHome().replace(/[\\/]+$/, "")}/data/k-float/windows`); } catch {}
  const out = [];
  for (const n of names) {
    const id = n.replace(/\.json$/, "");
    if (id !== n && id.startsWith("k-compose.")) { const spec = await float.get(id); if (spec) out.push({ id, spec }); }
  }
  return out;
}
function listen(id) {
  if (!S.cx || S.listening.has(id)) return;
  S.listening.add(id);
  float.listen(S.cx, id, (e, cx) => event(id, e, cx));
}
// A new window goes where the last one was moved to, a little lower and to the right of any there.
async function spot() {
  const at = place(kept("place", {}));
  if (!("x" in at)) return at;
  const taken = new Set((await windows()).map(({ spec }) => `${spec.x},${spec.y}`));
  for (let i = 0; i < 12 && taken.has(`${at.x},${at.y}`); i++) { at.x += 28; at.y += 28; }
  return at;
}

// Alt+W: the window, for the terminal that has the keyboard now.
async function open() {
  const f = focused();
  await note("open", { focused: f ? { terminal: f.terminal, pane: f.pane, agent: f.agent, cwd: f.cwd } : null });
  if (!f?.terminal) { await note("no terminal has the keyboard: nothing opened"); return; }
  const id = idOf(f.terminal), now = await float.get(id);
  // Already open for this terminal (Alt+W held down repeats, or pressed again): just the keyboard back
  // in it. Reading the screen again would find the same text (the Backspaces not shown yet) and add it twice.
  if (now?.html === PAGE) {
    await float.update(id, { focus: true, minimized: false });
    await note("already open: focused");
    return;
  }
  S.at[f.terminal] = { machine: spaces().find((s) => s.id === f.space)?.machine ?? null, cwd: f.cwd };
  const tip = about(f.terminal, f.agent, f.cwd);
  const name = label(f.terminal, f.tab) ?? tip;
  // The window first (reading a remote terminal takes most of a second: no window meanwhile made people
  // press again and again), saying it is reading; what was typed in Claude Code's input comes after.
  const draft = drafts()[f.terminal] ?? "";
  const data = { n: ++S.n, terminal: f.terminal, name, tip, text: draft, error: null, loading: true, models: S.models[S.at[f.terminal].machine ?? ""]?.list ?? null, ai: ai(), replies: [] };
  listen(id);
  await float.open({ id, title: "Compose", ...SIZE, ...(now ? smallOf(id) ?? place(now) : await spot()), frame: false, focus: true, html: PAGE, files: files(), data });
  setSmall(id, null); // a new page has no drawing open
  await note("window asked for", { terminal: f.terminal });
  models(f.terminal).then((list) => show({ models: list }, f.terminal), (e) => note("models failed", String(e?.message ?? e)));
  // What was already typed comes along (the page adds it to what is in the window) and leaves the terminal.
  let pulled = "";
  try { pulled = await pull(f.terminal); } catch (e) { await note("pull failed", String(e?.message ?? e)); }
  if (pulled && !draft.endsWith(pulled)) setDraft(f.terminal, [draft, pulled].filter(Boolean).join("\n"));
  await show({ loading: false, add: pulled || null }, f.terminal);
}

// The terminal's program and size (hc get), or null.
async function info(terminal) {
  try { const r = await hc(["get", terminal, "--json"]); return r.code === 0 ? JSON.parse(r.stdout) : null; } catch { return null; }
}

// Claude Code's typed-but-not-sent input: read off its screen, then taken out with Backspaces.
// Not while it asks something (keys would answer it), not for other programs.
// The screen comes as plain text: its grey suggestion (Tab takes it) looks like typed text. So one
// Backspace first: typed text loses its last character; a suggestion stays, or goes all at once.
async function pull(terminal) {
  const t = await info(terminal);
  if (t?.status?.app !== "claude-code" || t.status.state === "blocked") return "";
  const cols = Number(t.cols) || 0;
  const look = async () => { const s = await hc(["read", terminal]); return s.code === 0 ? inputText(s.stdout, cols) : null; };
  const text = await look();
  if (!text || /^Try "/.test(text)) return ""; // empty: its grey hint, not typed
  const one = await hc(["keys", terminal, "backspace"]);
  if (one.code !== 0) { await note("pull: keys failed", (one.stderr || one.stdout || "").slice(0, 200)); return ""; }
  const shorter = [...text].slice(0, -1).join("").replace(/[\s\u00a0]+$/, "");
  let now = text;
  for (let i = 0; i < 4 && now === text; i++) now = await look(); // a remote screen shows the key late
  const typed = now === shorter && (shorter !== "" || [...text].length === 1);
  if (!typed) { await note("pull: a suggestion, not typed", { chars: text.length, after: now === text ? "same" : now === "" ? "empty" : "other" }); return ""; }
  const r = shorter ? await hc(["keys", terminal, ...Array(backspaces(shorter)).fill("backspace")]) : { code: 0 };
  await note("pulled", { chars: text.length, cleared: r.code === 0 ? true : (r.stderr || r.stdout || "").slice(0, 200) });
  return r.code === 0 ? text : "";
}

async function back(terminal) {
  await float.close(idOf(terminal));
  setSmall(idOf(terminal), null);
  try { run("pane.focus", { terminal }); } catch {}
}

// The window goes at once (sending waits for a quiet moment in the terminal, seconds); the text is kept
// until it is sent, and comes back in the window with the reason if it isn't.
// Claude Code: pasted by the app (the page put the text on the clipboard), then Enter with hc keys.
// Not hc send: it waits while the input looks unsent, and Claude Code's grey suggestion looks so
// (30 s, then the call was stopped). Other programs: hc send.
async function send(terminal, text, copied) {
  setDraft(terminal, text);
  await back(terminal);
  await note("send", { terminal, chars: text.length, copied });
  const call = async (args) => { try { return await hc(args); } catch (e) { return { code: -1, stderr: String(e?.message ?? e) }; } };
  const t = await info(terminal);
  let r = { code: 0 }, why = null;
  const asking = t?.status?.state === "blocked";
  if (asking) {
    // It is asking: only the "Other" line takes typing, and only if the person put the cursor there.
    const screen = await hc(["read", terminal]);
    if (screen.code === 0 && otherChosen(screen.stdout)) await note("asking, Other chosen: typed into it");
    else why = "選單開著：先在 terminal 選到 Other 那一欄，再按 Ctrl+Enter 送(字留著)";
  }
  if (!why) {
    if (copied && t?.status?.app === "claude-code") {
      try { run("terminal.paste"); r = await call(["keys", terminal, "enter"]); }
      catch (e) { r = { code: -1, stderr: `貼上失敗:${e?.message ?? e}` }; }
    } else r = await call(["send", ...(asking ? ["--force"] : []), terminal, text]);
  }
  if (!why && r.code === 0) { setDraft(terminal, ""); await note("sent"); return; }
  await note("not sent", { code: r.code, why, out: (r.stderr || r.stdout || "").slice(0, 300) });
  const data = { n: ++S.n, terminal, name: label(terminal) ?? terminal, tip: terminal, text, models: S.models[S.at[terminal]?.machine ?? ""]?.list ?? null, ai: ai(), replies: [], error: why ?? `沒送出:${(r.stderr || r.stdout || "").trim() || "hc " + r.code}` };
  listen(idOf(terminal));
  await float.open({ id: idOf(terminal), title: "Compose", ...SIZE, ...(await spot()), frame: false, focus: true, html: PAGE, files: files(), data });
}

// Esc: the text goes back into the terminal's input, not sent (the page put it on the clipboard: there is
// no "type without Enter" in hc; the app pastes into the focused terminal). Kept as a draft if it couldn't.
async function away(terminal, text, copied) {
  await back(terminal);
  if (!text.trim()) { setDraft(terminal, ""); return; }
  if (!copied) { setDraft(terminal, text); await note("away: kept (not copied)"); return; }
  try { run("terminal.paste"); setDraft(terminal, ""); await note("away: pasted back", { chars: text.length }); }
  catch (e) { setDraft(terminal, text); await note("away: paste failed, kept", String(e?.message ?? e)); }
}

async function event(id, e, cx) {
  S.marks ??= kept("marks", {});
  const mark = S.marks[id];
  if (mark && (e.t < mark.t || (e.t === mark.t && e.seq <= mark.seq))) return;
  S.marks[id] = { t: e.t, seq: e.seq }; keep("marks", S.marks);
  const m = e.data ?? {};
  if (e.type === "message") {
    const terminal = typeof m.terminal === "string" ? m.terminal : null;
    if (!terminal) return;
    if (m.op === "draft" && typeof m.text === "string") setDraft(terminal, m.text);
    else if (m.op === "ai") keep("ai", { model: typeof m.model === "string" ? m.model : null, session: m.session !== false });
    else if (m.op === "size") await size(terminal, m);
    else if (m.op === "goto") { try { run("pane.focus", { terminal }); } catch (err) { await note("goto failed", String(err?.message ?? err)); } }
    else if (m.op === "link" && typeof m.url === "string") await openLink(m.url);
    // Not waited for: what is typed and sent meanwhile comes through here too.
    else if (Object.hasOwn(ASKS, m.op) && typeof m.id === "string") cx.spawn(async () => answer(terminal, m));
    else if (m.op === "away") await away(terminal, typeof m.text === "string" ? m.text : "", m.copied === true);
    else if (m.op === "send" && typeof m.text === "string" && m.text.trim()) await send(terminal, m.text.replace(/\s+$/, ""), m.copied === true);
  } else if (e.type === "moved" || e.type === "resized") {
    const spec = await float.get(id);
    if (spec?.html === PAGE && !smallOf(id)) keep("place", { ...place(kept("place", {})), ...place(spec) });
  }
}

export default class Compose extends View {
  init(_props, cx) {
    if (checking()) return;
    S.cx = cx; S.listening = new Set();
    float.close(OLD);
    windows().then((open) => open.forEach(({ id }) => listen(id)));
    // One key reader: the latest init's. A layout switch reloads the mod and drops the old reader's loop
    // while this module's state stays (a "started" flag here left Alt+W dead after a switch); an older
    // reader still alive hands over after one more key.
    const me = {};
    S.reader = me;
    note("started");
    cx.spawn(async () => {
      while (S.reader === me) {
        const c = await nextCommand();
        await note("command", c);
        try { if (c === "open") await open(); } catch (err) { console.log(`k-compose: ${err?.message ?? err}`); await note("error", String(err?.message ?? err)); }
      }
    });
  }

  render() { return div(); }
}
