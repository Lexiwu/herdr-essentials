// k-compose: reading Claude Code's screen (hc read prints it as text). Pure functions, tested in
// tests/k-compose.test.js. Claude Code's input is a box: a rule of ─, lines starting "❯ " (the
// first) and two spaces (the rest), another rule. What is in it is what was typed and not sent yet.

const RULE = /^─{8,}\s*$/;
const PROMPT = /^❯[  ]?/;

/** The text typed in Claude Code's input box, or "" (none, or no box on the screen).
 *  `cols`: the terminal's width — a line that fills it went on in the next one (one long line, not two). */
export function inputText(screen, cols = 0) {
  const lines = String(screen ?? "").replace(/\r/g, "").split("\n");
  // The last box: a prompt line right under a rule.
  let at = -1;
  for (let i = lines.length - 1; i > 0; i--) if (PROMPT.test(lines[i]) && RULE.test(lines[i - 1])) { at = i; break; }
  if (at < 0) return "";
  const rows = [];
  for (let i = at; i < lines.length && !RULE.test(lines[i]); i++) rows.push(lines[i]);
  if (!rows.length || at + rows.length >= lines.length) return ""; // no closing rule: not the input box
  let text = "";
  rows.forEach((row, n) => {
    const raw = n === 0 ? row.replace(PROMPT, "") : row.replace(/^ {2}/, "");
    const wrapped = n > 0 && cols > 0 && [...rows[n - 1]].length >= cols - 1;
    text += (n === 0 ? "" : wrapped ? "" : "\n") + raw;
  });
  return text.replace(/[\s ]+$/, "");
}

/** How many Backspaces take `text` out of the input (one per character, one per line break; a few
 *  more do no harm: an empty input ignores them). */
export function backspaces(text) {
  return [...String(text ?? "")].length + 2;
}

/** Claude Code is asking (a list of choices): is the choice under the cursor the one to type into
 *  ("Other" / "Type something")? Then sending types the answer there. */
export function otherChosen(screen) {
  const lines = String(screen ?? "").replace(/\r/g, "").split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = /^\s*❯[  ]*(\d+\.\s*)?(.*)$/.exec(lines[i]);
    if (!m || !m[1]) continue; // the input box's prompt has no number
    return /\b(other|type something)\b|其他|自己(打|輸入|寫)/i.test(m[2]);
  }
  return false;
}
