// The page in the writing window (k-float). Data: { n, terminal, name, text, error, loading, add, models,
// ai, replies }; a new n means: show this (a new Alt+W, or a send that failed). Ctrl+Enter sends, Enter is a
// new line, Esc puts the text back into the terminal's input, not sent. Both go by the clipboard (the
// app pastes it). Alt+E (or Alt+P) polishes what is selected, or all of it.
import { completionStatus } from "@codemirror/autocomplete";
import { createEditor } from "./markdown.js";
import { flushTables } from "./table.js";
import { flushDiagrams, guiOpen, closeGui } from "./diagram.js";
import { closePop, el } from "./pop.js";
import { ask, answers, setTerminal } from "./ask.js";
import { diff } from "./diff.js";

const $ = (id) => document.getElementById(id);
const HINT = "Ctrl+Enter 送出 · Enter 換行 · Alt+E 潤稿 · Esc 放回(不送)";
let n = null, terminal = null, sending = false, loading = false, added = false, quiet = false;
let polish = null; // { from, to, before, after?, turn }: the part being polished follows what is typed around it
let turn = 0;

const fail = (text) => { $("error").textContent = text || ""; $("error").style.display = text ? "block" : "none"; };
const { view, reset } = createEditor($("edit"), {
  onChange: (u) => {
    if (polish) { polish.from = u.changes.mapPos(polish.from, 1); polish.to = Math.max(polish.from, u.changes.mapPos(polish.to, -1)); }
    if (!quiet && !view.composing) draft();
  },
  onLink: (url) => float.send({ op: "link", terminal, url }),
  saveImage: async () => (await ask("image", {}, 60000)).path,
  onError: fail,
});
const flush = () => { flushTables(); flushDiagrams(); };
const text = () => view.state.doc.toString();
const draft = () => { if (terminal) float.send({ op: "draft", terminal, text: text() }); };
view.contentDOM.addEventListener("compositionend", () => setTimeout(draft, 0));
const hint = () => { $("hint").textContent = loading ? "讀取 terminal 已打的字…(可以先打)" : polish && polish.after == null ? "潤稿中…(Esc 取消)" : HINT; };

// On the clipboard: the app pastes it into the terminal (Esc, and Ctrl+Enter for Claude Code).
function copy(value) {
  if (!value.trim()) return false;
  const t = el("textarea", { value });
  t.style.cssText = "position:fixed;opacity:0;top:0";
  document.body.append(t); t.select();
  let copied = false;
  try { copied = document.execCommand("copy"); } catch {}
  t.remove(); view.focus();
  return copied;
}
function away() { flush(); if (terminal) float.send({ op: "away", terminal, text: text(), copied: copy(text()) }); }
function send() {
  flush();
  const value = text();
  if (sending || loading || !terminal || !value.trim()) return;
  sending = true; stop(); fail("");
  float.send({ op: "send", terminal, text: value, copied: copy(value.replace(/\s+$/, "")) });
}

function stop() { polish = null; turn++; $("review").style.display = "none"; $("polish").disabled = false; hint(); }
async function start() {
  if (loading || sending || !terminal) return;
  flush(); stop(); fail("");
  const sel = view.state.selection.main, all = text();
  let from = sel.empty ? 0 : sel.from, to = sel.empty ? all.length : sel.to;
  const before = all.slice(from, to);
  if (!before.trim()) return;
  const mine = turn, part = from > 0 || to < all.length;
  polish = { from, to, before };
  $("polish").disabled = true; hint();
  try {
    const r = await ask("polish", { text: before, whole: part ? all : null, model: $("model").value, session: $("session").checked });
    if (mine !== turn) return;
    if (r.text === before) { stop(); $("hint").textContent = "不用改"; view.focus(); return; }
    polish.after = r.text;
    $("rtitle").textContent = `${part ? "潤選取的部分" : "潤全文"} · ${r.label}${r.used === "session" ? " · 接原對話" : ""}${r.note ? " · 沒接上原對話,只看了畫面" : ""}`;
    $("rtitle").title = r.note || "";
    $("diff").replaceChildren(...diff(before, r.text).map((d) => (d.op === "same" ? d.text : el(d.op, { textContent: d.text }))));
    $("review").style.display = "flex"; $("polish").disabled = false; hint();
  } catch (e) { if (mine === turn) { stop(); fail(`沒潤成:${e.message}`); } }
}
function apply() {
  flush();
  const p = polish;
  if (p?.after == null) return;
  if (view.state.sliceDoc(p.from, p.to) !== p.before) { stop(); fail("這段字在潤稿之後又改過,沒有套用。要的話再潤一次。"); return; }
  stop();
  view.dispatch({ changes: { from: p.from, to: p.to, insert: p.after }, selection: { anchor: p.from, head: p.from + p.after.length }, scrollIntoView: true, userEvent: "input.polish" });
  view.focus();
}

window.addEventListener("keydown", (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  if (guiOpen()) return; // the diagram editor has the keyboard
  const take = () => { e.preventDefault(); e.stopPropagation(); };
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { take(); if (e.repeat) return; if (polish?.after != null) apply(); else send(); }
  else if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === "KeyE" || e.code === "KeyP")) { take(); start(); }
  else if (e.key === "Escape") {
    if (closePop()) take();
    else if (completionStatus(view.state) === "active") return; // the editor closes its list
    else if (polish) { take(); stop(); view.focus(); }
    else { take(); away(); }
  }
}, true);
$("to").onclick = () => { if (terminal) float.send({ op: "goto", terminal }); };
$("away").onclick = away; $("polish").onclick = start; $("apply").onclick = apply; $("discard").onclick = () => { stop(); view.focus(); };
$("polish").onmousedown = (e) => e.preventDefault();
const choose = () => float.send({ op: "ai", terminal, model: $("model").value, session: $("session").checked });
$("model").onchange = () => { choose(); view.focus(); };
$("session").onchange = () => { choose(); view.focus(); };

let shown = "";
function models(list, ai) {
  const key = JSON.stringify([list, ai]);
  if (key === shown) return;
  shown = key;
  const groups = new Map();
  for (const m of list ?? []) { if (!groups.has(m.group)) groups.set(m.group, el("optgroup", { label: m.group })); groups.get(m.group).append(el("option", { value: m.id, textContent: m.label })); }
  $("model").replaceChildren(...groups.values());
  if (ai?.model) $("model").value = ai.model;
  if ($("model").selectedIndex < 0) $("model").selectedIndex = 0;
  $("session").checked = ai?.session !== false;
}

float.onData((d) => {
  if (!d) return;
  answers(d.replies);
  if (d.n !== n) {
    if (terminal) { flush(); closeGui(); } // another terminal: what was open is written to the old one's draft
    n = d.n; terminal = d.terminal; setTerminal(terminal); sending = false; loading = false; added = false;
    closePop(); stop(); fail(d.error);
    $("to").textContent = `→ ${d.name || d.terminal || ""}`; $("to").title = `${d.tip || d.terminal || ""}\n點一下:在 Herdr 跳到這個 tab`;
    quiet = true; reset(d.text || ""); quiet = false;
    view.focus();
  }
  models(d.models, d.ai);
  // Same n, read done: what was typed in the terminal goes after what is here (typed meanwhile too).
  // The page may be ready only after the reading is done, so not "when loading ends" but once.
  if (!d.loading && d.add && !added) {
    added = true;
    if (!text().endsWith(d.add)) {
      const now = text(), keep = now.replace(/\s+$/, "");
      view.dispatch({ changes: { from: keep.length, to: now.length, insert: (keep ? "\n" : "") + d.add } });
      view.dispatch({ selection: { anchor: view.state.doc.length } });
    }
  }
  loading = Boolean(d.loading);
  hint();
});
window.addEventListener("focus", () => { if (document.activeElement === document.body && !guiOpen()) view.focus(); });
view.focus();
