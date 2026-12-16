// The editor: Markdown shown as it will look, except the lines the cursor is on (porthole's
// MarkdownEditor without React). Tables are grids, code blocks are coloured.
import { EditorView, Decoration, ViewPlugin, WidgetType, keymap, placeholder, drawSelection } from "@codemirror/view";
import { EditorState, StateField } from "@codemirror/state";
import { syntaxTree, ensureSyntaxTree, syntaxHighlighting, HighlightStyle, LanguageDescription, LanguageSupport, StreamLanguage } from "@codemirror/language";
import { markdown } from "@codemirror/lang-markdown";
import { Table, Strikethrough, TaskList } from "@lezer/markdown";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { autocompletion, completionKeymap } from "@codemirror/autocomplete";
import { tags as t } from "@lezer/highlight";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { json } from "@codemirror/lang-json";
import { rust } from "@codemirror/lang-rust";
import { go } from "@codemirror/lang-go";
import { sql } from "@codemirror/lang-sql";
import { yaml } from "@codemirror/lang-yaml";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { xml } from "@codemirror/lang-xml";
import { cpp } from "@codemirror/lang-cpp";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import { mentions } from "./complete.js";
import { TableWidget } from "./table.js";
import { blocks, canDraw, DiagramWidget, SAMPLES } from "./diagram.js";
import { menu, linkDialog } from "./pop.js";

const lang = (name, alias, make) => LanguageDescription.of({ name, alias, load: async () => make() });
const LANGUAGES = [
  lang("javascript", ["js", "jsx", "ts", "tsx", "typescript", "node"], () => javascript({ jsx: true, typescript: true })),
  lang("python", ["py"], python), lang("java", [], java), lang("json", [], json), lang("rust", ["rs"], rust), lang("go", [], go),
  lang("sql", [], sql), lang("yaml", ["yml"], yaml), lang("html", [], html), lang("css", [], css), lang("xml", [], xml),
  lang("cpp", ["c", "c++", "h", "hpp"], cpp),
  lang("shell", ["bash", "sh", "zsh", "shell-session", "console"], () => new LanguageSupport(StreamLanguage.define(shell))),
];
const colours = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword, t.modifier, t.operator], color: "#c678dd" },
  { tag: [t.atom, t.bool, t.null, t.labelName, t.typeName, t.namespace], color: "#56b6c2" },
  { tag: [t.literal, t.number, t.integer, t.float, t.inserted], color: "#d19a66" },
  { tag: [t.string, t.character, t.attributeValue], color: "#98c379" },
  { tag: [t.regexp, t.escape, t.className, t.tagName], color: "#e5c07b" },
  { tag: [t.variableName], color: "#e06c75" },
  { tag: [t.macroName, t.propertyName, t.attributeName], color: "#61afef" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "#7d97a5", fontStyle: "italic" },
  { tag: [t.meta], color: "#9aaab4" },
  { tag: [t.deleted, t.invalid], color: "#e2725b" },
], { themeType: "dark" });

const pictures = new Map(); // path → what was pasted, to show it without reading the file
class Picture extends WidgetType {
  constructor(src, alt) { super(); this.src = src; this.alt = alt; }
  eq(o) { return o.src === this.src && o.alt === this.alt; }
  ignoreEvent() { return false; }
  toDOM(view) {
    const name = document.createElement("span"), src = pictures.get(this.src) ?? (/^(https?|data):/i.test(this.src) ? this.src : null);
    name.textContent = `🖼 ${this.alt || this.src.split(/[\\/]/).pop()}`; name.title = this.src;
    if (!src) return name;
    const img = document.createElement("img");
    img.src = src; img.alt = this.alt; img.className = "cm-picture";
    img.onload = () => view.requestMeasure(); img.onerror = () => img.replaceWith(name);
    return img;
  }
}

const tableAt = (state, index) => {
  let i = 0, found = null;
  (ensureSyntaxTree(state, state.doc.length, 2000) ?? syntaxTree(state)).iterate({ enter: (n) => {
    if (n.name !== "Table") return undefined;
    if (i++ === index) found = { from: state.doc.lineAt(n.from).from, to: state.doc.lineAt(n.to).to };
    return false;
  } });
  return found;
};
const writeTable = (view, index, code) => { const r = tableAt(view.state, index); if (r) view.dispatch({ changes: { ...r, insert: code } }); };
const tables = (state) => {
  const out = [];
  let i = 0;
  (ensureSyntaxTree(state, state.doc.length, 2000) ?? syntaxTree(state)).iterate({ enter: (n) => {
    if (n.name !== "Table") return undefined;
    const from = state.doc.lineAt(n.from).from, to = state.doc.lineAt(n.to).to;
    // Inside a quote or a list it stays text: the grid would lose what is in front of it.
    if (n.from === from) out.push(Decoration.replace({ widget: new TableWidget(state.doc.sliceString(from, to), i, writeTable), block: true }).range(from, to));
    i++;
    return false;
  } });
  return Decoration.set(out, true);
};
const tableField = StateField.define({ create: tables, update: (v, tr) => (tr.docChanged ? tables(tr.state) : v), provide: (f) => [EditorView.decorations.from(f), EditorView.atomicRanges.of((view) => view.state.field(f))] });

const diagrams = (state) => Decoration.set(canDraw() ? blocks(state).map((b, i) => Decoration.replace({ widget: new DiagramWidget(b, i), block: true }).range(b.from, b.to)) : [], true);
const diagramField = StateField.define({ create: diagrams, update: (v, tr) => (tr.docChanged ? diagrams(tr.state) : v), provide: (f) => [EditorView.decorations.from(f), EditorView.atomicRanges.of((view) => view.state.field(f))] });

const MARKS = { StrongEmphasis: "cm-strong", Emphasis: "cm-em", InlineCode: "cm-code", Link: "cm-link", Strikethrough: "cm-strike" };
const SYMBOLS = new Set(["HeaderMark", "EmphasisMark", "CodeMark", "LinkMark", "URL", "StrikethroughMark"]);
function dress(view) {
  const { doc, selection } = view.state, out = [], seen = new Set();
  const active = (pos) => { const l = doc.lineAt(pos); return selection.ranges.some((r) => r.from <= l.to && r.to >= l.from); };
  const line = (pos, cls) => { const l = doc.lineAt(pos), key = `${l.number}${cls}`; if (!seen.has(key)) { seen.add(key); out.push(Decoration.line({ class: cls }).range(l.from)); } };
  for (const { from, to } of view.visibleRanges) syntaxTree(view.state).iterate({ from, to, enter: (n) => {
    if (n.name === "Table") return false;
    if (n.name === "FencedCode") { for (let p = Math.max(n.from, from); p <= Math.min(n.to, to); p = doc.lineAt(p).to + 1) line(p, "cm-block"); return undefined; }
    if (n.name === "Image") {
      const m = active(n.from) ? null : /^!\[([^\]]*)\]\(\s*(<[^>]*>|[^)\s]+)(?:\s+"[^"]*")?\s*\)/.exec(doc.sliceString(n.from, n.to));
      if (m) out.push(Decoration.replace({ widget: new Picture(m[2].replace(/^<|>$/g, ""), m[1]) }).range(n.from, n.to));
      return false;
    }
    const h = /^ATXHeading([1-6])$/.exec(n.name);
    if (h) line(n.from, `cm-h${h[1]}`);
    else if (MARKS[n.name]) out.push(Decoration.mark({ class: MARKS[n.name] }).range(n.from, n.to));
    else if (n.name === "QuoteMark") { line(n.from, "cm-quote"); if (!active(n.from)) out.push(Decoration.replace({}).range(n.from, n.to)); }
    else if (SYMBOLS.has(n.name) && n.to > n.from && !active(n.from)) {
      // A bare address is all there is to see, and a code block's ``` stay: hiding them leaves an empty line.
      const up = n.node.parent?.name;
      if ((n.name === "URL" && up !== "Link") || up === "FencedCode") return undefined;
      const space = n.name === "HeaderMark" && doc.sliceString(n.to, n.to + 1) === " " ? 1 : 0;
      out.push(Decoration.replace({}).range(n.from, n.to + space));
    }
    return undefined;
  } });
  return Decoration.set(out, true);
}
const preview = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = dress(view); }
  update(u) { if (u.docChanged || u.viewportChanged || u.selectionSet || syntaxTree(u.startState) !== syntaxTree(u.state)) this.decorations = dress(u.view); }
}, { decorations: (v) => v.decorations });

const linkAt = (state, pos) => {
  let n = syntaxTree(state).resolveInner(pos, 0);
  while (n && n.name !== "Link") n = n.parent;
  if (!n) return null;
  const url = n.getChild("URL"), all = state.doc.sliceString(n.from, n.to);
  return { from: n.from, to: n.to, text: /^\[([^\]]*)\]/.exec(all)?.[1] ?? all, url: url ? state.doc.sliceString(url.from, url.to) : "" };
};
const TABLE = "| 欄位 1 | 欄位 2 | 欄位 3 |\n| --- | --- | --- |\n| | | |";
const CODE = "```\n\n```";
const mouse = (onLink) => EditorView.domEventHandlers({
  mousedown(e, view) {
    if (e.button !== 0 || !e.target.closest?.(".cm-link")) return false;
    const pos = view.posAtCoords({ x: e.clientX, y: e.clientY });
    if (pos == null || view.state.doc.lineAt(pos).number === view.state.doc.lineAt(view.state.selection.main.head).number) return false;
    const link = linkAt(view.state, pos);
    if (!link || !/^https?:/i.test(link.url)) return false;
    e.preventDefault(); onLink(link.url);
    return true;
  },
  contextmenu(e, view) {
    if (e.target.closest?.(".tbl, .dia")) return false;
    const sel = view.state.selection.main, pos = view.posAtCoords({ x: e.clientX, y: e.clientY }, false);
    const link = linkAt(view.state, sel.empty ? pos : sel.from);
    const replace = (from, to, insert, at = insert.length) => { view.dispatch({ changes: { from, to, insert }, selection: { anchor: from + at } }); view.focus(); };
    if (!sel.empty || link) {
      const r = link ?? { from: sel.from, to: sel.to, text: view.state.sliceDoc(sel.from, sel.to), url: "" };
      e.preventDefault();
      const edit = () => linkDialog(e.clientX, e.clientY, { text: r.text, url: r.url, current: () => view.state.doc.toString(), apply: (md) => replace(r.from, r.to, md) }, () => view.focus());
      menu(e.clientX, e.clientY, [[link ? "🔗 編輯連結" : "🔗 連結", edit], ...(link && /^https?:/i.test(link.url) ? [["↗ 開啟連結", () => onLink(link.url)]] : [])]);
      return true;
    }
    const line = view.state.doc.lineAt(pos);
    if (line.text.trim()) return false;
    e.preventDefault();
    // A table needs an empty line before it, or it becomes part of the paragraph.
    const before = line.number > 1 && view.state.doc.line(line.number - 1).text.trim() ? "\n" : "";
    menu(e.clientX, e.clientY, [["+ 表格", () => replace(line.from, line.to, `${before}${TABLE}\n`)], ["+ 程式碼", () => replace(line.from, line.to, CODE, 4)],
      ...(canDraw() ? SAMPLES.map(([name, code]) => [`+ ${name}`, () => replace(line.from, line.to, `${before}${code}\n`)]) : [])]);
    return true;
  },
});

const look = EditorView.theme({
  "&": { height: "100%", fontSize: "15px", backgroundColor: "transparent", color: "var(--text)" },
  "&.cm-focused": { outline: "none" },
  ".cm-cursor": { borderLeftColor: "var(--accent)" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "var(--accent-soft)" },
  ".cm-scroller": { fontFamily: "inherit", lineHeight: "1.6", overflow: "auto" },
  ".cm-content": { padding: "8px 0", caretColor: "var(--accent)" },
  ".cm-line": { padding: "0 10px" },
  ".cm-placeholder": { color: "var(--muted)" },
  ".cm-h1": { fontSize: "1.6em", fontWeight: "700" }, ".cm-h2": { fontSize: "1.4em", fontWeight: "700" }, ".cm-h3": { fontSize: "1.2em", fontWeight: "700" },
  ".cm-h4": { fontSize: "1.1em", fontWeight: "700" }, ".cm-h5": { fontWeight: "700" }, ".cm-h6": { fontWeight: "700", color: "var(--muted)" },
  ".cm-strong": { fontWeight: "700" }, ".cm-em": { fontStyle: "italic" }, ".cm-strike": { textDecoration: "line-through" },
  ".cm-code": { fontFamily: "var(--mono)", background: "var(--card)", borderRadius: "4px", padding: "0.1em 0.3em", fontSize: "0.9em" },
  ".cm-block": { fontFamily: "var(--mono)", background: "rgba(0,0,0,.25)", fontSize: "0.9em" },
  ".cm-link": { color: "var(--accent)", textDecoration: "underline", cursor: "pointer" },
  ".cm-quote": { borderLeft: "3px solid var(--line)", color: "var(--muted)" },
  ".cm-picture": { maxWidth: "100%", maxHeight: "240px", verticalAlign: "bottom", borderRadius: "4px" },
  ".cm-tooltip": { background: "var(--card)", border: "1px solid var(--line)", borderRadius: "6px" },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": { background: "var(--accent-soft)", color: "var(--text)" },
}, { dark: true });

/** `saveImage()`: the clipboard's picture as a file beside the terminal → its path. */
export function createEditor(parent, { onChange, onLink, saveImage, onError }) {
  let got = false;
  const picture = (view, file) => saveImage().then((path) => {
    if (file) pictures.set(path, URL.createObjectURL(file));
    view.dispatch(view.state.replaceSelection(`![](${/[\s()<>]/.test(path) ? `<${path}>` : path})`)); view.focus();
  }, (err) => { if (file) onError(`圖片沒貼上:${err.message}`); });
  const extensions = [
    history(), drawSelection(),
    keymap.of([...completionKeymap, ...defaultKeymap.filter((k) => k.key !== "Mod-Enter"), ...historyKeymap, indentWithTab]),
    markdown({ extensions: [Table, Strikethrough, TaskList], codeLanguages: LANGUAGES }),
    syntaxHighlighting(colours), autocompletion({ override: [mentions], icons: false }), EditorView.lineWrapping,
    placeholder("寫給這個 terminal…"), tableField, diagramField, mouse(onLink), preview, look,
    EditorView.domEventHandlers({
      // WebKitGTK tells a page nothing about a picture on the clipboard: Ctrl+V that brought nothing asks the mod.
      keydown(e, view) {
        if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.code !== "KeyV") return false;
        got = false;
        setTimeout(() => { if (!got) picture(view, null); }, 250);
        return false;
      },
      paste(e, view) {
        const items = [...(e.clipboardData?.items ?? [])], text = e.clipboardData?.getData("text/plain");
        const file = text ? null : items.find((i) => i.kind === "file" && i.type.startsWith("image/"))?.getAsFile();
        if (text || file) got = true;
        if (!file) return false;
        e.preventDefault();
        picture(view, file);
        return true;
      },
    }),
    EditorView.updateListener.of((u) => { if (u.docChanged) onChange(u); }),
  ];
  const make = (doc) => EditorState.create({ doc, extensions, selection: { anchor: doc.length } });
  const view = new EditorView({ state: make(""), parent });
  return { view, reset: (text) => view.setState(make(text.replace(/\r\n?/g, "\n"))) };
}
