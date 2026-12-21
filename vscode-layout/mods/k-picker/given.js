// k-picker: the names other mods give a terminal's row (shared "k-agents.rows", as in k-agents and
// k-spaces), and matching a typed text (pure, tested in tests/k-picker.test.js).

const text = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);

/** What other mods gave these terminals: [{ name, tag, color }], only the ones with a name or a tag. */
export function givenRows(rows, addresses) {
  if (!rows || typeof rows !== "object") return [];
  return addresses
    .map((a) => rows[a])
    .filter((g) => g && typeof g === "object")
    .map((g) => ({ name: text(g.name), tag: text(g.tag), color: text(g.color) }))
    .filter((g) => g.name || g.tag);
}

/** Every typed word is somewhere in the texts, in any order and case. */
export function matches(texts, typed) {
  const all = texts.filter(Boolean).join(" ").toLowerCase();
  return String(typed ?? "").toLowerCase().split(/\s+/).every((w) => all.includes(w));
}
