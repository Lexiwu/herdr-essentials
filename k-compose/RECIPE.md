# Compose

Write to a terminal in a window of its own. Press **Alt+W** in a terminal: a desktop window opens with the keyboard in it, wherever you left it last (in front of you, say, while the terminals sit on a side screen). Enter sends the text to that terminal and puts the keyboard back on it. Handy when the terminal is small, far away, or a remote one that answers slowly.

This file is the brief: enough to build Compose from an empty folder. The files next to it are one build of it.

## What you see

- A frameless k-float window (640 × 220 at first): a strip on top with `→ <agent · folder>` and the keys, a text box filling the rest, and a ✕.
- Enter sends; Shift+Enter is a new line; Esc (or ✕) puts the text back into the terminal's input without sending it.
- Drag the strip to move it, the edges to resize it: the place and size are remembered.
- While the terminal's screen is being read, the strip says so; you can type meanwhile.

## How it behaves

- **Alt+W** opens it for the terminal that has the keyboard (`focused()`). Pressed again for the same terminal (or held down) it only brings the keyboard back to the window.
- **Text already typed in Claude Code's input** comes along: the mod reads the screen (`hc read`), finds Claude Code's input box (a rule of `─`, a line starting `❯ `, another rule), and takes the text out of the terminal with Backspaces (`hc keys`). Claude Code's grey suggestion looks like typed text on a plain-text screen, so it presses one Backspace first: typed text loses one character, a suggestion doesn't. Not while Claude Code is asking something (keys would answer it), not for other programs.
- **Sending**: the window closes at once and the keyboard goes back to the terminal. Claude Code: the page has put the text on the clipboard, the app pastes it (`terminal.paste`), then Enter with `hc keys` (`hc send` would wait on Claude Code's grey suggestion, which looks like an unsent draft). Other programs: `hc send`.
- **Claude Code asking a question** (a list of choices): only sent if the cursor is on "Other" / "Type something" (with `--force`); otherwise the window comes back saying to pick Other first, text kept.
- Text not sent (closed, failed) is kept per terminal as a draft and comes back on the next Alt+W, with the reason if it failed.
- `<App home>/data/k-compose/last.json` keeps the last 20 steps (for a look from outside: terminal, folder, error output; of the text only its length).

## Built from

- **One mod**, `mods/k-compose/`: `main.js`, `page.js` (the window's HTML, one template literal), `screen.js` (reading Claude Code's screen, pure functions, `tests/k-compose.test.js`), `float.js` (a copy of `k-float/mods/k-float/float.js`), `mod.json` with `"place": "none"`.
- **A 1 px block** in the layout with `content.mod = "k-compose"`: a mod only gets its commands while it is in the layout. `install.sh` adds one to k-main, in the column that holds the terminals.
- **A key**: `keys.json` → `"terminal": { "alt-w": "k-compose.open" }` (`install.sh` adds it unless alt-w is bound to something else). A mod can't see the keys going to a terminal, so the key is what opens it.
- **herdr:** `focused()`, `hc` (`get`, `read`, `keys`, `send`), `nextCommand()`, `run("pane.focus")`, `run("terminal.paste")`, `appHome()`, `checking()`; `fs/promises`; `localStorage` for the place and the drafts.
- **The k-float package**: its helper opens the window (`focus: true` needs helper 0.3.0 or newer).

## Watch out

- Esc and sending to Claude Code go by the clipboard: what was on it is replaced.
- The screen reading knows Claude Code's input box only; other agents get `hc send` and nothing is pulled out of their input.
- The hints in the window are Chinese in this build.
