// k-compose: the page in the writing window (k-float). Data: { n, terminal, name, text, error };
// a new n means: show this (a new Alt+W, or a send that failed). Enter sends, Shift+Enter is a new line,
// Esc puts the text back into the terminal's input, not sent; both go by the clipboard (the app pastes it). No backticks or "${" in here: one template literal.
export const PAGE = `<!doctype html><meta charset="utf-8">
<style>
  html, body { margin: 0; height: 100%; background: #15171c; color: #e8e8ea; overflow: hidden;
    font: 15px/1.5 system-ui, "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif; }
  body { display: flex; flex-direction: column; }
  #head { display: flex; align-items: center; height: 30px; flex: none; padding: 0 6px 0 10px; gap: 8px; user-select: none; cursor: move;
    background: #23262e; border-bottom: 1px solid #3a3d46; font-size: 12px; color: #9a9ca3; }
  #to { color: #e8e8ea; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 50%; }
  #hint { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  button { background: none; border: 0; color: #9a9ca3; font: inherit; cursor: pointer; border-radius: 5px; padding: 2px 8px; }
  button:hover { background: #2a2d35; color: #fff; }
  #text { flex: 1; margin: 8px; padding: 8px 10px; resize: none; border-radius: 6px; border: 1px solid #3a3d46;
    background: #1f2229; color: #fff; font: inherit; outline: 0; }
  #text:focus { border-color: #6ea8fe; }
  #error { display: none; margin: 0 8px 8px; padding: 4px 8px; border-radius: 4px; background: #4a1f1f; color: #ffb4ab; font-size: 12px; word-break: break-word; }
</style>
<div id="head" data-float-drag title="拖這裡移動;邊緣可以拉大小，位置會記住"><span id="to"></span><span id="hint">Enter 送出 · Shift+Enter 換行 · Esc 放回 terminal(不送)</span><button id="away" title="放回 terminal(不送)">✕</button></div>
<textarea id="text" spellcheck="false" autofocus placeholder="寫給這個 terminal…"></textarea>
<div id="error"></div>
<script>
  const text = document.getElementById("text"), err = document.getElementById("error");
  let n = null, terminal = null, sending = false;
  const committed = (e) => e.key === "Enter" && !e.isComposing && e.keyCode !== 229;
  // Esc: the text goes back into the terminal's input (copied here, the app pastes it there).
  // On the clipboard: the app pastes it into the terminal (Esc, and Enter for Claude Code).
  const copy = () => {
    let copied = false;
    if (text.value.trim()) { text.select(); try { copied = document.execCommand("copy"); } catch (e) {} }
    text.selectionStart = text.selectionEnd = text.value.length;
    return copied;
  };
  const away = () => { if (terminal) float.send({ op: "away", terminal, text: text.value, copied: copy() }); };
  const draft = () => { if (terminal) float.send({ op: "draft", terminal, text: text.value }); };
  text.addEventListener("input", (e) => { if (!e.isComposing) draft(); });
  text.addEventListener("compositionend", draft);
  text.onkeydown = (e) => {
    if (committed(e) && !e.shiftKey) {
      e.preventDefault();
      if (!sending && !loading && terminal && text.value.trim()) { sending = true; err.style.display = "none"; float.send({ op: "send", terminal, text: text.value, copied: copy() }); }
    } else if (e.key === "Escape" && !e.isComposing) away();
  };
  document.getElementById("away").onclick = away;
  const hint = document.getElementById("hint"), HINT = hint.textContent;
  let loading = false;
  float.onData((d) => {
    if (!d) return;
    if (d.n !== n) {
      n = d.n; terminal = d.terminal; sending = false; loading = false;
      document.getElementById("to").textContent = "→ " + (d.name || d.terminal || "");
      document.getElementById("to").title = d.terminal || "";
      text.value = d.text || "";
      err.textContent = d.error || ""; err.style.display = d.error ? "block" : "none";
      text.focus(); text.selectionStart = text.selectionEnd = text.value.length;
    }
    // Same n, read done: what was typed in the terminal goes after what is here (typed meanwhile too).
    if (loading && !d.loading && d.add && !text.value.endsWith(d.add)) {
      text.value = text.value ? text.value.replace(/\\s+$/, "") + "\\n" + d.add : d.add;
      text.selectionStart = text.selectionEnd = text.value.length;
      draft();
    }
    loading = Boolean(d.loading);
    hint.textContent = loading ? "讀取 terminal 已打的字…(可以先打)" : HINT;
  });
  text.focus();
</script>`;
