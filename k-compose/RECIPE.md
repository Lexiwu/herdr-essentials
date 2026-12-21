# Compose

Write to a terminal in a window of its own. Press **Alt+W** in a terminal: a desktop window opens with the keyboard in it, wherever you left it last (in front of you, say, while the terminals sit on a side screen). Ctrl+Enter sends the text to that terminal and puts the keyboard back on it. It is a Markdown editor with diagrams you can draw in, and an AI can polish the text before it goes. Handy when the terminal is small, far away, or a remote one that answers slowly.

This file is the brief: enough to build Compose from an empty folder. The files next to it are one build of it.

## What you see

- One window per terminal: Alt+W in another terminal opens another one (a little lower and to the right if one is already there), Alt+W again where one is open brings it to the front. Each keeps its own draft.
- A frameless k-float window (720 × 320 at first): a strip on top with `→ <tab>` (the name another mod gave the terminal in shared `k-agents.rows`, as the sidebar shows it, else the tab's name if someone named it, else `<address · agent · folder>`; hover for the address, click to go to the tab in Herdr), the keys, the model, "接原對話" (use the conversation), ✨ (polish) and a ✕; the editor fills the rest.
- Ctrl+Enter (Cmd+Enter) sends; Enter is a new line; Alt+E (or Alt+P) polishes; Esc (or ✕) puts the text back into the terminal's input without sending it.
- Drag the strip to move it, the edges to resize it: the place and size are remembered.
- **Markdown** is shown as it will look, except on the lines the cursor is on: headings, bold, links, quotes, pictures, code blocks in colour. A table is a grid: type in the cells, add and remove rows and columns, click `—` / `L` / `C` / `R` for the alignment, or edit its source. What is sent is the Markdown text.
- **Diagrams**: a closed ` ```mermaid `, ` ```d2 ` or ` ```excalidraw ` block is shown as its picture, with 原始碼 (its text) and 圖形編輯 (the graphical editor; a double click too). Editors: flowchart, state, ERD, class, sequence, architecture, mind map, D2, and the Excalidraw whiteboard. Meanwhile the window grows to at most 1200 × 800, and goes back after. 套用 or ✕ writes the diagram back as text, Ctrl+S writes and stays, 取消 drops it. Right-click an empty line to insert one to start from.
- **@** completes files from the terminal's folder, **#** the headings written here, `@file.md#` that file's. Right-click selected text for a link, an empty line for a table or a code block. Ctrl+V with a picture saves it as a PNG (copied to the terminal's machine) and writes `![](path)`.
- **Polishing** shows what would change, word by word; Ctrl+Enter applies it (Ctrl+Z takes it back), Esc drops it.
- While the terminal's screen is being read, the strip says so; you can type meanwhile.

## How it behaves

- **Alt+W** opens it for the terminal that has the keyboard (`focused()`). Pressed again for the same terminal (or held down) it only brings the keyboard back to the window.
- **Text already typed in Claude Code's input** comes along: the mod reads the screen (`hc read`), finds Claude Code's input box (a rule of `─`, a line starting `❯ `, another rule), and takes the text out of the terminal with Backspaces (`hc keys`). Claude Code's grey suggestion looks like typed text on a plain-text screen, so it presses one Backspace first: typed text loses one character, a suggestion doesn't. Not while Claude Code is asking something (keys would answer it), not for other programs.
- **Sending**: the window closes at once and the keyboard goes back to the terminal. Claude Code: the page has put the text on the clipboard, the app pastes it (`terminal.paste`), then Enter with `hc keys` (`hc send` would wait on Claude Code's grey suggestion, which looks like an unsent draft). Other programs: `hc send`.
- **Claude Code asking a question** (a list of choices): only sent if the cursor is on "Other" / "Type something" (with `--force`); otherwise the window comes back saying to pick Other first, text kept.
- **Polishing** takes the selection, or everything when nothing is selected. `remote.js` runs on the terminal's machine (`node -e`, through herdr-core for another one):
  - Claude Code's models, the fastest (haiku) by default, with the terminal's own conversation: `claude -p --resume <id> --fork-session --no-session-persistence --safe-mode --tools ""`. That is a copy: the session on screen doesn't change and nothing is kept. The id comes from `~/.claude/sessions/<pid>.json`. No session, or it fails: asked without it, with the end of the terminal's screen, and the window says so.
  - Antigravity's (`agy models`) if it is installed, and your own from `<App home>/data/k-compose/ai.json`: `{ "models": [{ "name": "My model", "command": ["my-cli", "--fast"] }] }`. The prompt goes to the program's stdin, or where an argument says `{prompt}`; the answer is its stdout. These get the end of the screen, not the conversation.
  - If the part was changed while the AI was at it, the answer isn't applied.
- Text not sent (closed, failed) is kept per terminal as a draft and comes back on the next Alt+W, with the reason if it failed.
- `<App home>/data/k-compose/last.json` keeps the last 20 steps (for a look from outside: terminal, folder, error output; of the text only its length).

## Built from

- **One mod**, `mods/k-compose/`: `main.js`, `page.js` (the window's page, built: see below), `remote.js` (what runs on the terminal's machine), `image.js` (the clipboard's picture), `screen.js` (reading Claude Code's screen, pure functions, `tests/k-compose.test.js`), `diagrams/` (what the page loads when there is a diagram, built too), `float.js` (a copy of `k-float/mods/k-float/float.js`), `mod.json` with `"place": "none"`.
- **The page**, `editor/`: CodeMirror 6, no framework; `npm ci && npm run build` writes `mods/k-compose/page.js`, which is checked in, so installing needs no build. It has to stay under 2 MB (WebView2's limit for a page given as text). The editor follows porthole's, and the graphical editors (`editor/src/diagram/`, React, antd, React Flow, dagre) are porthole's.
- **Diagrams** are too big for the page (8 MB): files in `mods/k-compose/diagrams/`, loaded from `float.files` the first time they are needed. Excalidraw's Chinese font (13 MB) is left out, and its way of getting it from a CDN too: Chinese is drawn in the system's font. d2 is a program: `remote.js` runs it, on this machine, else on the terminal's.
- **A 1 px block** in the layout with `content.mod = "k-compose"`: a mod only gets its commands while it is in the layout. `install.sh` adds one to k-main, in the column that holds the terminals.
- **A key**: `keys.json` → `"terminal": { "alt-w": "k-compose.open" }` (`install.sh` adds it unless alt-w is bound to something else). A mod can't see the keys going to a terminal, so the key is what opens it.
- **herdr:** `focused()`, `hc` (`get`, `read`, `keys`, `send`), `nextCommand()`, `run("pane.focus")`, `run("terminal.paste")`, `appHome()`, `checking()`; `fs/promises`; `localStorage` for the place and the drafts.
- **The k-float package**: its helper opens the window (`focus: true` needs helper 0.3.0 or newer, diagrams 0.5.0: with an older one they stay code blocks).

## Watch out

- Polishing with the conversation reads all of it each time: on a long one (150,000 tokens) about $0.14 with haiku and more with bigger models, against less than $0.001 without. Untick "接原對話" to leave it out; the choice is remembered.
- Polishing, @ and # need `node` on the terminal's machine. A pasted picture needs `xclip` or `wl-paste` on Linux.
- d2 blocks need `d2` installed. The terminal's program gets a diagram as its text, not as a picture; an Excalidraw one is JSON and can be long.
- WebKit types wherever the text cursor was last, also when the focus is elsewhere: while a graphical editor is open the text editor is `inert` and has no selection.
- Esc and sending to Claude Code go by the clipboard: what was on it is replaced.
- The screen reading knows Claude Code's input box only; other agents get `hc send` and nothing is pulled out of their input.
- The hints in the window are Chinese in this build.
