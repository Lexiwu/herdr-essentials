// Small floating things: menus, the link dialog. One at a time; Esc or a click outside closes it.
import { list, headingsOf } from "./ask.js";
import { headingSlugs } from "./heading.ts";
import { parseLinkPathQuery, applyLinkPathChoice, parseLinkSectionQuery, applyLinkSectionChoice, parentInsertBase } from "./linkPath.ts";

let open = null;
export const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children.filter((c) => c != null)); return e; };
export function closePop() { if (!open) return false; const was = open; open = null; was.box.remove(); was.after?.(); return true; }
document.addEventListener("mousedown", (e) => { if (open && !open.box.contains(e.target)) closePop(); }, true);

function show(box, x, y, after) {
  closePop();
  document.body.append(box);
  const r = box.getBoundingClientRect();
  box.style.left = `${Math.max(8, Math.min(x, innerWidth - r.width - 8))}px`;
  box.style.top = `${Math.max(8, Math.min(y, innerHeight - r.height - 8))}px`;
  open = { box, after };
}
const item = (label, act) => { const i = el("div", { className: "item", textContent: label }); i.onmousedown = (e) => { e.preventDefault(); closePop(); act(); }; return i; };
export const menu = (x, y, items) => show(el("div", { className: "pop" }, ...items.map(([label, act]) => item(label, act))), x, y);

/** Text and address of a link; `apply(markdown)` puts it where it came from. */
export function linkDialog(x, y, { text, url, apply, current }, after) {
  const t = el("input", { value: text, placeholder: "留空就用網址" }), u = el("input", { value: url, placeholder: "https://…,或 . / .. 起手選檔案、# 選章節" });
  const hints = el("div", { className: "hints" }), ok = el("button", { textContent: "套用" });
  let rows = [], on = 0, turn = 0;
  const paint = () => { hints.replaceChildren(...rows.map((r, i) => { const d = el("div", { className: "item" + (i === on ? " on" : ""), textContent: r.label }); d.onmousedown = (e) => { e.preventDefault(); take(r); }; return d; })); hints.children[on]?.scrollIntoView({ block: "nearest" }); };
  const take = (r) => { u.value = r.value; look(); };
  const look = async () => {
    const mine = ++turn, v = u.value, section = parseLinkSectionQuery(v, ""), path = section ? null : parseLinkPathQuery(v, "");
    let next = [];
    if (section) {
      const q = section.query.toLowerCase(), md = section.filePath == null ? current() : await headingsOf(section.filePath);
      next = headingSlugs(md).filter((h) => h.slug.toLowerCase().includes(q) || h.text.toLowerCase().includes(q)).map((h) => ({ label: `# ${h.text}`, value: applyLinkSectionChoice(section, h.slug) }));
      if (next.length === 1 && next[0].value === v) next = [];
    } else if (path) {
      const items = (await list(path.dir)).filter((i) => i.name.toLowerCase().startsWith(path.prefix.toLowerCase()) && i.name !== path.prefix);
      next = [...(path.dir ? [{ label: "../", value: parentInsertBase(path.insertBase) }] : []), ...items.slice(0, 60).map((i) => ({ label: i.name + (i.dir ? "/" : ""), value: applyLinkPathChoice(path, i.name, i.dir) }))];
    }
    if (mine === turn) { rows = next; on = 0; paint(); }
  };
  const done = () => { const a = u.value.trim(); if (!a) { u.focus(); return; } closePop(); apply(`[${t.value.trim() || a}](${a})`); };
  u.oninput = look; ok.onclick = done;
  const box = el("div", { className: "pop dialog" }, el("label", {}, "連結文字", t), el("label", {}, "網址", u), hints, el("div", { className: "row" }, ok));
  box.onkeydown = (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (rows.length && e.target === u && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); on = (on + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length; paint(); }
    else if (rows.length && e.target === u && e.key === "Tab") { e.preventDefault(); take(rows[on]); }
    else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); done(); }
  };
  show(box, x, y, after);
  (text ? u : t).focus();
  look();
}
