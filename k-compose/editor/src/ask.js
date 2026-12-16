// Questions to the mod (files, models, polishing): float.send out, the answer comes in the window's data.
const waiting = new Map();
let terminal = null;
export const setTerminal = (t) => { terminal = t; };
export const currentTerminal = () => terminal;

export function ask(op, args = {}, timeout = 130000) {
  const id = Math.random().toString(36).slice(2, 10);
  return new Promise((done, fail) => {
    const timer = setTimeout(() => { waiting.delete(id); fail(new Error("沒有回應")); }, timeout);
    waiting.set(id, (r) => { clearTimeout(timer); waiting.delete(id); if (r.error) fail(new Error(r.error)); else done(r); });
    float.send({ ...args, op, id, terminal });
  });
}
export function answers(list) { for (const r of list ?? []) waiting.get(r.id)?.(r); }

// One folder is asked for once in a while, not on every key.
const kept = new Map();
async function cached(op, path) {
  const key = `${terminal} ${op} ${path}`, now = kept.get(key);
  if (now && Date.now() - now.at < 20000) return now.value;
  const value = ask(op, { path }, 20000);
  kept.set(key, { at: Date.now(), value });
  value.catch(() => kept.delete(key));
  return value;
}
export const list = async (dir) => { try { return (await cached("ls", dir || ".")).items ?? []; } catch { return []; } };
export const headingsOf = async (path) => { try { return ((await cached("read", path)).lines ?? []).join("\n"); } catch { return ""; } };
