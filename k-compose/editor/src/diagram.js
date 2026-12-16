// ```mermaid, ```d2 and ```excalidraw blocks as pictures, with their text and a graphical editor a click
// away (porthole's blocks). Drawing and editing are big: they are files beside the mod, loaded when needed
// from float.files (k-float 0.5.0; with an older one the blocks stay code).
import { WidgetType } from "@codemirror/view";
import { ensureSyntaxTree, syntaxTree } from "@codemirror/language";
import { ask, currentTerminal } from "./ask.js";
import { el } from "./pop.js";

export const LANGS = ["mermaid", "d2", "excalidraw"];
export const canDraw = () => Boolean(float.files);
const load = (name) => import(`${float.files}${name}.js`).catch((e) => { throw new Error(`圖表的程式沒載進來(重跑 install.sh 再試):${e.message}`); });

// What draws the picture came from outside (d2) or from the text (a scene's links): nothing that runs stays in.
export function clean(svg) {
  const root = new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
  if (root.nodeName.toLowerCase() !== "svg" || root.querySelector("parsererror")) throw new Error("畫出來的不是 SVG");
  root.querySelectorAll("script").forEach((e) => e.remove());
  for (const e of [root, ...root.querySelectorAll("*")]) for (const a of [...e.attributes]) {
    const name = a.name.toLowerCase(), value = a.value.trim();
    if (name.startsWith("on") || (/^(xlink:)?href$|^src$/.test(name) && (/^(javascript|vbscript):/i.test(value) || (/^data:/i.test(value) && !/^data:image\//i.test(value))))) e.removeAttribute(a.name);
  }
  return new XMLSerializer().serializeToString(root);
}
const DRAW = {
  mermaid: async (code) => (await load("mermaid")).draw(code), // its own "strict" cleans it
  excalidraw: async (code) => { window.EXCALIDRAW_ASSET_PATH = float.files; const svg = await (await load("excalidraw")).draw(code); return svg && clean(svg); },
  d2: async (code) => (code.trim() ? clean((await ask("d2", { code }, 60000)).svg) : ""),
};
const drawn = new Map(); // the last pictures: a change elsewhere in the text must not draw them again
function picture(lang, code) {
  const key = `${lang}\n${code}`;
  let p = drawn.get(key);
  if (!p) { p = DRAW[lang](code); p.catch(() => drawn.delete(key)); }
  drawn.delete(key); drawn.set(key, p);
  if (drawn.size > 30) drawn.delete(drawn.keys().next().value);
  return p;
}

/** The blocks to show as pictures: closed, and not inside a quote or a list (what is in front would be lost). */
export function blocks(state) {
  const out = [];
  (ensureSyntaxTree(state, state.doc.length, 2000) ?? syntaxTree(state)).iterate({ enter: (n) => {
    if (n.name !== "FencedCode") return undefined;
    const first = state.doc.lineAt(n.from), last = state.doc.lineAt(n.to);
    const open = /^(`{3,}|~{3,})\s*([\w-]+)\s*$/.exec(first.text);
    if (open && LANGS.includes(open[2]) && first.from === n.from && last.number > first.number && last.text.trim().startsWith(open[1])) {
      const from = first.to + 1, to = Math.max(from, last.from - 1);
      out.push({ lang: open[2], from: first.from, to: last.to, inner: { from, to: last.from }, code: last.from > from ? state.doc.sliceString(from, to) : "" });
    }
    return false;
  } });
  return out;
}
function write(view, index, code) {
  const b = blocks(view.state)[index], text = code.replace(/\s+$/, "");
  if (b && b.code !== text) view.dispatch({ changes: { ...b.inner, insert: text ? `${text}\n` : "" } });
}

// d2 gives no width: without one it would fill the window.
const natural = (svg) => { const w = svg?.viewBox?.baseVal?.width; if (w && !svg.getAttribute("width")) svg.style.maxWidth = `min(100%, ${w}px)`; };

const open = new Set();
export function flushDiagrams() { for (const f of [...open]) f(); if (gui) gui.save(); }

export class DiagramWidget extends WidgetType {
  constructor(block, index) { super(); this.lang = block.lang; this.code = block.code; this.index = index; }
  eq(o) { return o.lang === this.lang && o.code === this.code && o.index === this.index; }
  get estimatedHeight() { return 220; }
  ignoreEvent() { return true; }
  destroy(dom) { dom.seen.disconnect(); open.delete(dom.flush); }
  toDOM(view) {
    const dom = el("div", { className: "dia" }), { lang, code, index } = this;
    let raw = null;
    const button = (text, title, act) => { const b = el("button", { textContent: text, title }); b.onmousedown = (e) => e.preventDefault(); b.onclick = act; return b; };
    const tools = (...b) => el("div", { className: "tools" }, el("span", { textContent: lang }), ...b);
    const edit = () => openGui(view, lang, index, code);
    const draw = () => {
      raw = null;
      const pic = el("div", { className: "pic", textContent: "畫圖中…", title: "按兩下:圖形編輯" });
      pic.ondblclick = edit;
      dom.replaceChildren(tools(button("原始碼", "直接改文字", source), button("圖形編輯", "在畫布上改", edit)), pic);
      picture(lang, code).then((svg) => { if (svg) { pic.innerHTML = svg; natural(pic.querySelector("svg")); } else pic.textContent = "(空白,按「圖形編輯」開始畫)"; },
        (e) => { pic.className = "pic bad"; pic.textContent = `畫不出來:${e.message}`; });
    };
    const flush = () => { if (raw) write(view, index, raw.value); };
    const source = () => {
      raw = el("textarea", { className: "raw", value: code, spellcheck: false });
      dom.replaceChildren(tools(button("看圖", "", () => { flush(); if (dom.isConnected) draw(); })), raw);
      raw.focus();
    };
    dom.flush = flush; open.add(flush);
    dom.seen = new ResizeObserver(() => view.requestMeasure()); dom.seen.observe(dom);
    draw();
    return dom;
  }
}

// The graphical editor over the whole window, which is made bigger meanwhile (the mod does that).
let gui = null;
export const guiOpen = () => Boolean(gui);
export function closeGui() {
  if (!gui) return;
  const was = gui; gui = null;
  was.unmount?.(); was.box.remove(); was.view.dom.inert = false;
  float.send({ op: "size", terminal: was.terminal, big: false });
  was.view.focus();
}
async function openGui(view, lang, index, code) {
  if (gui) return;
  const host = el("div", { className: "guihost", textContent: "載入編輯器…" });
  const shut = el("button", { textContent: "✕", title: "寫回並關閉", onclick: () => { gui?.save(); closeGui(); } });
  const bar = el("div", { className: "guibar" }, el("span", { textContent: `${lang} · 套用、✕:寫回並關閉 · Ctrl+S:寫回並繼續 · 取消:不要這次的修改` }), shut);
  bar.dataset.floatDrag = "";
  const box = el("div", { className: "gui", tabIndex: -1 }, bar, host);
  // Every editor saves on Ctrl+S, wherever the keyboard is.
  const mine = gui = { view, box, terminal: currentTerminal(), save: () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "s", ctrlKey: true })) };
  document.body.append(box);
  // What is typed while it loads must not go into the text below. WebKit types wherever the cursor was
  // last, the focus elsewhere or not: so the cursor goes too.
  view.dom.inert = true; getSelection()?.removeAllRanges(); box.focus();
  const s = window.screen;
  float.send({ op: "size", terminal: mine.terminal, big: true, screen: { x: s.availLeft ?? 0, y: s.availTop ?? 0, width: s.availWidth, height: s.availHeight } });
  try {
    window.EXCALIDRAW_ASSET_PATH = float.files;
    if (!document.getElementById("guicss")) await new Promise((done) => { document.head.append(el("link", { id: "guicss", rel: "stylesheet", href: `${float.files}gui.css`, onload: done, onerror: done })); });
    const m = await load("gui");
    if (gui !== mine) return;
    host.textContent = "";
    const root = el("div", { className: "guiroot" }); host.append(root);
    mine.unmount = m.open(root, lang, { code, onClose: () => closeGui(), onSave: (text, o) => { write(view, index, text); if (!o?.stay) closeGui(); } });
    if (!mine.unmount) { mine.unmount = null; host.textContent = "這種圖沒有圖形編輯器,請用「原始碼」改。"; }
  } catch (e) { if (gui === mine) host.textContent = e.message; }
}

const mermaid = (...lines) => ["```mermaid", ...lines, "```"].join("\n");
/** For the menu on an empty line; each can be edited graphically. */
export const SAMPLES = [
  ["流程圖", mermaid("graph TD;", "    A[開始] --> B[處理];", "    A --> C[檢查];", "    B --> D[完成];", "    C --> D;")],
  ["狀態圖", mermaid("stateDiagram-v2", "    direction LR", "    [*] --> Idle", "    Idle --> Running : start", "    Running --> [*]")],
  ["ERD", mermaid("erDiagram", "    CUSTOMER {", "        string name", "        string email PK", "    }", "    ORDER {", "        int id PK", "    }", "    CUSTOMER ||--o{ ORDER : places")],
  ["類別圖", mermaid("classDiagram", "    class Animal {", "        +int age", "        +eat() void", "    }", "    class Dog {", "        +bark() void", "    }", "    Animal <|-- Dog")],
  ["循序圖", mermaid("sequenceDiagram", "    participant A as Alice", "    participant B as Bob", "    A->>B: Hello", "    B-->>A: Hi")],
  ["架構圖", mermaid("architecture-beta", "    group api(cloud)[API]", "    service db(database)[Database] in api", "    service server(server)[Server] in api", "    db:L -- R:server")],
  ["心智圖", mermaid("mindmap", "  root((主題))", "    分支A", "      子項1", "    分支B", "    分支C")],
  ["D2 架構圖", ["```d2", "api: API 層 {", "  server: 伺服器", "}", "data: 資料層 {", "  db: 資料庫", "}", "api -> data: 容器對容器", "api.server -> data.db", "```"].join("\n")],
  ["Excalidraw 白板", ["```excalidraw", '{"type":"excalidraw","version":2,"source":"k-compose","elements":[],"appState":{},"files":{}}', "```"].join("\n")],
];
