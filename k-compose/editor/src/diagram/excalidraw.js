// Loaded when the text has an excalidraw block (diagram.js).
import { exportToSvg } from "@excalidraw/excalidraw";

export async function draw(code) {
  if (!code.trim()) return "";
  let d;
  try { d = JSON.parse(code); } catch { throw new Error("無效的 excalidraw JSON"); }
  if (!d.elements?.length) return "";
  const svg = await exportToSvg({ elements: d.elements, appState: { ...d.appState, exportBackground: true, exportWithDarkMode: false }, files: d.files ?? {} });
  return svg.outerHTML;
}
