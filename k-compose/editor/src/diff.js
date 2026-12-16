// What polishing changed, word by word (a Chinese character counts as a word): [{ op: "same" | "del" | "ins", text }].
const words = (s) => s.match(/[A-Za-z0-9_]+|\s+|[\s\S]/gu) ?? [];

export function diff(a, b) {
  const x = words(a), y = words(b), out = [];
  const put = (op, text) => { const last = out[out.length - 1]; if (!text) return; if (last?.op === op) last.text += text; else out.push({ op, text }); };
  let s = 0, e = 0;
  while (s < x.length && s < y.length && x[s] === y[s]) s++;
  while (e < x.length - s && e < y.length - s && x[x.length - 1 - e] === y[y.length - 1 - e]) e++;
  const m = x.slice(s, x.length - e), n = y.slice(s, y.length - e);
  put("same", x.slice(0, s).join(""));
  if (m.length * n.length > 4e6) { put("del", m.join("")); put("ins", n.join("")); } // too long to compare: all of it
  else {
    const w = n.length + 1, t = new Uint32Array((m.length + 1) * w);
    for (let i = m.length - 1; i >= 0; i--) for (let j = n.length - 1; j >= 0; j--) t[i * w + j] = m[i] === n[j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
    let i = 0, j = 0;
    while (i < m.length || j < n.length) {
      if (i < m.length && j < n.length && m[i] === n[j]) { put("same", m[i]); i++; j++; }
      else if (i < m.length && (j >= n.length || t[(i + 1) * w + j] >= t[i * w + j + 1])) put("del", m[i++]);
      else put("ins", n[j++]);
    }
  }
  put("same", x.slice(x.length - e).join(""));
  return out;
}
