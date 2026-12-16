// "@" completes files and folders, "#" headings, "@file.md#" that file's headings (porthole's
// mentionComplete; paths start from the terminal's folder).
import { startCompletion } from "@codemirror/autocomplete";
import { list, headingsOf } from "./ask.js";
import { headingSlugs } from "./heading.ts";
import { normalizePath } from "./linkPath.ts";

const folder = (name) => (view, _c, from, to) => {
  view.dispatch({ changes: { from, to, insert: `${name}/` }, selection: { anchor: from + name.length + 1 } });
  startCompletion(view);
};
const sections = (from, md) => ({ from, options: headingSlugs(md).map((h) => ({ label: h.text, type: "property", apply: h.slug })), validFor: /^[^\s#@]*$/ });

export async function mentions(context) {
  const before = context.state.sliceDoc(Math.max(0, context.pos - 400), context.pos);
  let m = /(?:^|\s)@([^\s@#]+)#([^\s#@]*)$/.exec(before);
  if (m) return sections(context.pos - m[2].length, await headingsOf(normalizePath(m[1])));
  // One or more letters after a "#" at the start of a line: "#" alone is a heading about to be typed.
  m = /(?:^|\s)#([^\s#@]*)$/.exec(before);
  if (m) return m[1] || context.explicit ? sections(context.pos - m[1].length, context.state.doc.toString()) : null;
  m = /(?:^|\s)@([^\s@#]*)$/.exec(before);
  if (!m) return null;
  const cut = m[1].lastIndexOf("/") + 1, dir = normalizePath(m[1].slice(0, cut)), prefix = m[1].slice(cut);
  const options = (await list(dir)).map((i) => (i.dir ? { label: `${i.name}/`, type: "folder", boost: 1, apply: folder(i.name) } : { label: i.name, type: "file" }));
  if (dir) options.unshift({ label: "../", type: "folder", boost: 2, apply: folder("..") });
  return { from: context.pos - prefix.length, options, validFor: /^[^\s@#/]*$/ };
}
