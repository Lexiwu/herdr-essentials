// Loaded when the text has a mermaid block (diagram.js): the drawing only, not the graphical editors.
import mermaid from "mermaid";
import { withReadableText } from "./lib/mermaidFlow.ts";

// strict: no scripts and no clicks from what is written in the diagram.
mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "dark", suppressErrorRendering: true });
let n = 0;
export const draw = async (code) => (await mermaid.render(`mmd-${n++}`, withReadableText(code))).svg;
