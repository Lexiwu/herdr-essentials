// A Markdown table as a grid (porthole's TableBlock without React). Typing stays in the grid; the text is
// written when the focus leaves it (or before sending): a change of the text makes the grid anew.
import { WidgetType } from "@codemirror/view";
import { parseTable, serializeTable, tableModelEqual, emptyTable } from "./mdTable.ts";
import { el, linkDialog } from "./pop.js";

const NEXT = { none: "left", left: "center", center: "right", right: "none" };
const SIGN = { none: "—", left: "L", center: "C", right: "R" };
const NAME = { none: "不指定", left: "靠左", center: "置中", right: "靠右" };
const open = new Set(); // grids on the page, for flushTables()
export function flushTables() { for (const g of [...open]) if (g.dom.isConnected) g.flush(); }

export class TableWidget extends WidgetType {
  constructor(code, index, write) { super(); this.code = code; this.index = index; this.write = write; }
  eq(o) { return o.code === this.code && o.index === this.index; }
  get estimatedHeight() { return 120; }
  ignoreEvent() { return true; }
  destroy(dom) { dom.grid.seen.disconnect(); open.delete(dom.grid); }

  toDOM(view) {
    const dom = el("div", { className: "tbl" });
    let model = parseTable(this.code) ?? emptyTable(), applied = model, raw = null;
    const apply = (m) => { model = m; if (tableModelEqual(m, applied)) return; applied = m; this.write(view, this.index, serializeTable(m)); };
    const bad = el("div", { className: "bad" });
    const flush = () => {
      if (!raw) { apply(model); return true; }
      const m = parseTable(raw.value);
      bad.textContent = m ? "" : "表格格式看不懂(要有標題列和 --- 分隔列)";
      if (m) apply(m);
      return Boolean(m);
    };
    const button = (text, title, act) => { const b = el("button", { textContent: text, title }); b.onmousedown = (e) => e.preventDefault(); b.onclick = act; return b; };
    const cell = (value, align, set) => {
      const t = el("textarea", { value, rows: 1, spellcheck: false });
      t.style.textAlign = align === "none" ? "left" : align;
      const fit = () => { t.style.height = "auto"; t.style.height = `${t.scrollHeight}px`; };
      t.oninput = () => { set(t.value); fit(); };
      t.oncontextmenu = (e) => {
        const a = t.selectionStart, b = t.selectionEnd;
        if (a === b) return;
        e.preventDefault();
        const m = /^\[([^\]]*)\]\(([^)]*)\)$/.exec(t.value.slice(a, b));
        linkDialog(e.clientX, e.clientY, { text: m ? m[1] : t.value.slice(a, b), url: m ? m[2] : "", current: () => view.state.doc.toString(),
          apply: (md) => { t.value = t.value.slice(0, a) + md + t.value.slice(b); set(t.value); t.focus(); fit(); } });
      };
      requestAnimationFrame(fit);
      return t;
    };
    const put = (list, i, v) => list.map((x, k) => (k === i ? v : x)), drop = (list, i) => list.filter((_, k) => k !== i);
    const draw = () => {
      raw = null;
      const { headers, aligns, rows } = model;
      const head = el("tr", {}, ...headers.map((h, c) => el("th", {}, el("div", { className: "tools" },
        button(SIGN[aligns[c]], `對齊:${NAME[aligns[c]]}(按一下換)`, () => change({ ...model, aligns: put(model.aligns, c, NEXT[aligns[c]]) })),
        headers.length > 1 ? button("✕", "刪除這一欄", () => change({ headers: drop(model.headers, c), aligns: drop(model.aligns, c), rows: model.rows.map((r) => drop(r, c)) })) : null),
      cell(h, aligns[c], (v) => { model = { ...model, headers: put(model.headers, c, v) }; }))),
      el("th", { className: "x" }, button("+", "新增一欄", () => change({ headers: [...model.headers, `欄位 ${headers.length + 1}`], aligns: [...model.aligns, "none"], rows: model.rows.map((r) => [...r, ""]) }))));
      const body = rows.map((row, r) => el("tr", {}, ...row.map((v, c) => el("td", {}, cell(v, aligns[c], (x) => { model = { ...model, rows: put(model.rows, r, put(model.rows[r], c, x)) }; }))),
        el("td", { className: "x" }, button("✕", "刪除這一列", () => change({ ...model, rows: drop(model.rows, r) })))));
      dom.replaceChildren(el("div", { className: "scroll" }, el("table", {}, head, ...body)),
        el("div", { className: "tools" }, button("+ 新增一列", "", () => change({ ...model, rows: [...model.rows, model.headers.map(() => "")] })), button("原始碼", "直接改 Markdown", source)));
    };
    const change = (m) => { apply(m); if (dom.isConnected) draw(); };
    const source = () => {
      raw = el("textarea", { className: "raw", value: serializeTable(model), spellcheck: false });
      dom.replaceChildren(raw, bad, el("div", { className: "tools" }, el("span"), button("表格", "", () => { if (flush() && dom.isConnected) draw(); })));
      raw.focus();
    };
    dom.addEventListener("focusout", (e) => { if (!(e.relatedTarget && dom.contains(e.relatedTarget)) && dom.isConnected) setTimeout(() => { if (dom.isConnected && !dom.contains(document.activeElement)) flush(); }, 0); });
    dom.grid = { dom, flush, seen: new ResizeObserver(() => view.requestMeasure()) };
    dom.grid.seen.observe(dom);
    open.add(dom.grid);
    draw();
    return dom;
  }
}
