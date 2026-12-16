// k-compose (herdr-essentials): write a terminal's input in a window of its own. Alt+W in a terminal
// (keys.json "terminal": { "alt-w": "k-compose.open" }, install.sh adds it) opens a desktop window
// with the keyboard in it, where you put it last (say, in front of you while the terminals are on a side screen).
// Enter sends the text to that terminal and puts the keyboard back on it; Esc puts the text back into
// the terminal's input without sending it. Text already typed in Claude Code's input comes along on Alt+W.
// A mod can't see the keys going to a terminal, so typing alone can't open it: the key does. It runs
// from a 1 px block in the layout (install.sh puts one in k-main).
// The window is a k-float one (float.js, a copy of k-float/mods/k-float/float.js).
import { View, div } from "gpui-kit";
import { focused, hc, nextCommand, run, checking, appHome } from "herdr";
import * as fs from "fs/promises";
import { float } from "./float.js";
import { PAGE } from "./page.js";
import { inputText, backspaces, otherChosen } from "./screen.js";

const ID = "k-compose";
const SIZE = { width: 640, height: 220 };

const S = {
  reader: null, // the init whose loop reads the keys
  target: null, // the terminal the window writes to
  n: 0, // bumped when the page is to show new data (a new target / text)
  mark: undefined, // last window event handled: several copies of the mod read the same events
};

const keep = (name, value) => { try { localStorage.setItem(name, JSON.stringify(value)); } catch {} };
const kept = (name, fallback) => { try { return JSON.parse(localStorage.getItem(name) ?? "null") ?? fallback; } catch { return fallback; } };
const drafts = () => kept("drafts", {}); // terminal -> text not sent yet
const setDraft = (terminal, text) => { const d = drafts(); if (text) d[terminal] = text; else delete d[terminal]; keep("drafts", d); };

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

const place = (spec) => {
  const out = {};
  for (const k of ["x", "y", "width", "height"]) if (Number.isFinite(spec?.[k])) out[k] = spec[k];
  if (!("x" in out && "y" in out)) { delete out.x; delete out.y; }
  return out;
};

// Alt+W: the window, for the terminal that has the keyboard now.
async function open() {
  const f = focused();
  await note("open", { focused: f ? { terminal: f.terminal, pane: f.pane, agent: f.agent, cwd: f.cwd } : null });
  if (!f?.terminal) { await note("no terminal has the keyboard: nothing opened"); return; }
  const now = await float.get(ID);
  // Already open for this terminal (Alt+W held down repeats, or pressed again): just the keyboard back
  // in it. Reading the screen again would find the same text (the Backspaces not shown yet) and add it twice.
  if (now?.html === PAGE && S.target === f.terminal) {
    await float.update(ID, { focus: true, minimized: false });
    await note("already open: focused");
    return;
  }
  S.target = f.terminal;
  const name = [f.agent, f.cwd ? f.cwd.split(/[\\/]/).filter(Boolean).pop() : null].filter(Boolean).join(" · ") || f.terminal;
  // The window first (reading a remote terminal takes most of a second: no window meanwhile made people
  // press again and again), saying it is reading; what was typed in Claude Code's input comes after.
  const draft = drafts()[f.terminal] ?? "";
  const data = { n: ++S.n, terminal: f.terminal, name, text: draft, error: null, loading: true };
  if (now?.html === PAGE) await float.update(ID, { data, focus: true, minimized: false });
  else await float.open({ id: ID, title: "Compose", ...SIZE, ...place(kept("place", {})), ...place(now), frame: false, focus: true, html: PAGE, data });
  await note("window asked for", { terminal: f.terminal });
  // What was already typed comes along (the page adds it to what is in the window) and leaves the terminal.
  let pulled = "";
  try { pulled = await pull(f.terminal); } catch (e) { await note("pull failed", String(e?.message ?? e)); }
  if (pulled && !draft.endsWith(pulled)) setDraft(f.terminal, [draft, pulled].filter(Boolean).join("\n"));
  if ((await float.get(ID))?.html === PAGE && S.target === f.terminal) await float.update(ID, { data: { ...data, loading: false, add: pulled || null } });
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
  await float.close(ID);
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
    else why = "選單開著：先在 terminal 選到 Other 那一欄，再按 Enter 送(字留著)";
  }
  if (!why) {
    if (copied && t?.status?.app === "claude-code") {
      try { run("terminal.paste"); r = await call(["keys", terminal, "enter"]); }
      catch (e) { r = { code: -1, stderr: `貼上失敗:${e?.message ?? e}` }; }
    } else r = await call(["send", ...(asking ? ["--force"] : []), terminal, text]);
  }
  if (!why && r.code === 0) { setDraft(terminal, ""); await note("sent"); return; }
  await note("not sent", { code: r.code, why, out: (r.stderr || r.stdout || "").slice(0, 300) });
  const data = { n: ++S.n, terminal, name: terminal, text, error: why ?? `沒送出:${(r.stderr || r.stdout || "").trim() || "hc " + r.code}` };
  await float.open({ id: ID, title: "Compose", ...SIZE, ...place(kept("place", {})), frame: false, focus: true, html: PAGE, data });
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

async function event(e) {
  if (S.mark === undefined) S.mark = kept("mark", null);
  if (S.mark && (e.t < S.mark.t || (e.t === S.mark.t && e.seq <= S.mark.seq))) return;
  S.mark = { t: e.t, seq: e.seq }; keep("mark", S.mark);
  const m = e.data ?? {};
  if (e.type === "message") {
    const terminal = typeof m.terminal === "string" ? m.terminal : null;
    if (!terminal) return;
    if (m.op === "draft" && typeof m.text === "string") setDraft(terminal, m.text);
    else if (m.op === "away") await away(terminal, typeof m.text === "string" ? m.text : "", m.copied === true);
    else if (m.op === "send" && typeof m.text === "string" && m.text.trim()) await send(terminal, m.text.replace(/\s+$/, ""), m.copied === true);
  } else if (e.type === "moved" || e.type === "resized") {
    const spec = await float.get(ID);
    if (spec?.html === PAGE) keep("place", { ...place(kept("place", {})), ...place(spec) });
  }
}

export default class Compose extends View {
  init(_props, cx) {
    if (checking()) return;
    float.listen(cx, ID, (e) => event(e));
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
