// k-compose: what has to happen on the machine the terminal runs on: polishing with an AI's
// command-line program (Claude Code's own session is there), which models it has, and the files
// for @ / # completion. One node script, `node -e SCRIPT <base64 JSON>`, one line of JSON on stdout.
// The parts that build text are tested in tests/k-compose.test.js, and so is the script with a made-up claude.

/** The choices of Claude Code, fastest first: the first one is the default. */
export const CLAUDE = ["haiku", "sonnet", "opus", "fable"];
/** Windows takes 32,767 characters on a command line, script included; others 128 KB in one argument. */
export const MAX_ARG = { windows: 22000, other: 120000 };

const MARK = "=====";

/** What the model is asked. `whole`: all of the text when only `text`, a part of it, is to be polished.
 *  `screen`: the end of the terminal's screen, for a model that can't see the conversation. */
export function polishPrompt({ text, whole = null, screen = null, session = false }) {
  return [
    "Polish a message that a person is about to send to an AI coding agent. This is an editing job only: do not answer the message, do not do what it asks.",
    "- Same language as the message, same meaning, same tone. Fix typos and wrong words, make it clear and well ordered. Add no facts, requests or politeness that are not there.",
    "- Keep Markdown, code, commands, paths, URLs, @mentions and names exactly as they are, unless one is plainly a typo.",
    session ? "- The conversation so far is only for understanding names and terms." : null,
    whole != null ? "- Polish only the part given last. It goes back into the same place, so it has to fit what is around it. Do not repeat what is around it." : null,
    "- Output only the polished text: no quotes, no explanation, no marker lines.",
    screen ? `\nFor understanding only, the end of the agent's terminal:\n${MARK}\n${screen}\n${MARK}` : null,
    whole != null ? `\nFor understanding only, the whole message:\n${MARK}\n${whole}\n${MARK}` : null,
    `\nThe text to polish:\n${MARK}\n${text}\n${MARK}`,
  ].filter((l) => l != null).join("\n");
}

/** The answer without marker lines a model may have copied, with the blank space the original had at its ends. */
export function cleanAnswer(answer, original) {
  const body = String(answer ?? "").replace(/\r\n/g, "\n").replace(/^\s*=====[ \t]*\n/, "").replace(/\n=====\s*$/, "").trim();
  if (!body) return "";
  return /^\s*/.exec(original)[0] + body + /\s*$/.exec(original)[0];
}

/** ai.json's own models → [{ id, label, command }]; entries that aren't right are left out. */
export function ownModels(json) {
  let j = null;
  try { j = JSON.parse(json ?? "null"); } catch { return []; }
  return (Array.isArray(j?.models) ? j.models : []).filter((m) => typeof m?.name === "string" && m.name.trim()
    && Array.isArray(m.command) && m.command.length && m.command.every((a) => typeof a === "string"))
    .map((m) => ({ id: `own:${m.name.trim()}`, label: m.name.trim(), group: "ai.json", command: m.command }));
}

/** Base64 of a job, for the command line (no quotes for any shell to trip on). */
export function encodeJob(job) {
  // Mods have no TextEncoder and no btoa.
  const bytes = [];
  encodeURIComponent(JSON.stringify(job)).replace(/%(..)|(.)/g, (_, hex, c) => { bytes.push(hex ? parseInt(hex, 16) : c.charCodeAt(0)); return ""; });
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    out += abc[n >> 18] + abc[(n >> 12) & 63] + (i + 1 < bytes.length ? abc[(n >> 6) & 63] : "=") + (i + 2 < bytes.length ? abc[n & 63] : "=");
  }
  return out;
}

// Plain CommonJS without double quotes: it travels as one argument, on Windows too.
// Claude Code writes ~/.claude/sessions/<pid>.json for each one on screen: its session id and folder.
// A copy of the session is asked (--fork-session --no-session-persistence): the one on screen stays as it
// is and nothing new is kept. --safe-mode: the person's hooks, plugins and MCP servers stay out of it.
export const SCRIPT = String.raw`
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const job = JSON.parse(Buffer.from(process.argv[1], 'base64').toString('utf8'));
const win = process.platform === 'win32';
const say = (o) => process.stdout.write(JSON.stringify(o) + '\n');
const env = Object.assign({}, process.env);
for (const k of Object.keys(env)) if (/^(TMUX|TMUX_PANE|CLAUDECODE|CLAUDE_CODE_(ENTRYPOINT|SSE_PORT|SESSION_ID|CHILD_SESSION)|HC_.*)$/.test(k)) delete env[k];
const find = (name) => {
  if (/[\\/]/.test(name)) return fs.existsSync(name) ? name : null;
  const dirs = (process.env.PATH || process.env.Path || '').split(path.delimiter).concat([path.join(os.homedir(), '.local', 'bin')]);
  for (const d of dirs) for (const e of win ? ['.exe', '.cmd', '.bat'] : ['']) { const f = path.join(d || '.', name + e); try { if (fs.statSync(f).isFile()) return f; } catch (x) {} }
  return null;
};
const run = (name, args, opt) => new Promise((done) => {
  const file = find(name);
  if (!file) return done({ code: -1, out: '', err: name + ': not found on this machine' });
  const q = String.fromCharCode(34), o = { cwd: opt.cwd, env: env, windowsHide: true };
  let child;
  if (/\.(cmd|bat)$/i.test(file)) {
    if (args.some((a) => /[\x22%\r\n]/.test(a))) return done({ code: -1, out: '', err: name + ': this text cannot go through a .cmd file' });
    child = cp.spawn('cmd.exe', ['/d', '/s', '/c', q + [file].concat(args).map((a) => q + a + q).join(' ') + q], Object.assign({ windowsVerbatimArguments: true }, o));
  } else child = cp.spawn(file, args, o);
  let out = '', err = '', late = false;
  const timer = setTimeout(() => { late = true; child.kill(); }, opt.timeout || 110000);
  child.stdout.setEncoding('utf8'); child.stderr.setEncoding('utf8');
  child.stdout.on('data', (d) => { out += d; }); child.stderr.on('data', (d) => { err += d; });
  child.on('error', (e) => { clearTimeout(timer); done({ code: -1, out: out, err: String(e.message || e) }); });
  child.on('close', (code) => { clearTimeout(timer); done({ code: late ? -2 : code, out: out, err: late ? name + ': no answer in time' : err }); });
  child.stdin.on('error', () => {}); child.stdin.end(opt.input || '');
});
const session = async () => {
  const dir = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'sessions'), top = Number(job.pid);
  const read = (pid) => { try { const s = JSON.parse(fs.readFileSync(path.join(dir, pid + '.json'), 'utf8')); return /^[0-9A-Za-z-]{8,64}$/.test(s.sessionId) ? s : null; } catch (e) { return null; } };
  if (!top || read(top)) return top ? read(top) : null;
  // Windows names the shell Claude Code was started from: look for the one below it.
  let pids = []; try { pids = fs.readdirSync(dir).map((f) => Number((/^(\d+)\.json$/.exec(f) || [])[1])).filter(Boolean); } catch (e) {}
  if (!pids.length) return null;
  const r = win ? await run('powershell', ['-NoProfile', '-Command', 'Get-CimInstance Win32_Process | % { [string]$_.ProcessId + [char]32 + $_.ParentProcessId }'], { timeout: 15000 })
    : await run('ps', ['-A', '-o', 'pid=,ppid='], { timeout: 15000 });
  const up = new Map(r.out.split('\n').map((l) => l.trim().split(/\s+/).map(Number)).filter((l) => l.length === 2));
  const below = pids.filter((pid) => { let p = pid; for (let i = 0; i < 12 && up.has(p); i++) { p = up.get(p); if (p === top) return true; } return false; });
  return below.length === 1 ? read(below[0]) : null;
};
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'k-compose-'));
const why = (r) => (r.err || r.out || 'exit ' + r.code).trim().slice(-400);
async function claude() {
  const args = ['-p', '--model', job.model, '--output-format', 'json', '--no-session-persistence', '--tools', ''];
  const fast = ['--safe-mode', '--effort', 'low'];
  const ask = async (extra, prompt, cwd) => {
    let r = await run('claude', args.concat(fast, extra), { cwd: cwd, input: prompt });
    if (r.code !== 0 && /unknown option/i.test(r.err)) r = await run('claude', args.concat(extra), { cwd: cwd, input: prompt });
    let j = null; try { j = JSON.parse(r.out); if (Array.isArray(j)) j = j[j.length - 1]; } catch (e) {}
    if (j && !j.is_error && typeof j.result === 'string') return { text: j.result };
    return { error: j && typeof j.result === 'string' && j.result ? j.result.slice(0, 400) : why(r) };
  };
  let note = null;
  if (job.prompts.session) {
    const s = await session();
    if (s) {
      const r = await ask(['--resume', s.sessionId, '--fork-session'], job.prompts.session, s.cwd && fs.existsSync(s.cwd) ? s.cwd : job.cwd || os.homedir());
      if (!r.error) return Object.assign(r, { used: 'session' });
      note = r.error;
    } else note = 'no session found for this terminal';
  }
  const dir = temp();
  try { return Object.assign(await ask([], job.prompts.plain, dir), { used: 'plain', note: note }); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
async function other() {
  const dir = temp();
  try {
    const own = job.command, prompt = job.prompts.plain;
    const inArgs = own && own.some((a) => a.includes('{prompt}'));
    const r = own ? await run(own[0], own.slice(1).map((a) => a.split('{prompt}').join(prompt)), { cwd: dir, input: inArgs ? '' : prompt })
      : await run('agy', ['--sandbox', '--disable-slash-commands', '--model', job.model, '--print=' + prompt], { cwd: dir });
    return r.code === 0 && r.out.trim() ? { text: r.out, used: 'plain' } : { error: why(r) };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const inside = (p) => path.resolve(job.cwd || os.homedir(), p || '.');
(async () => {
  if (job.op === 'polish') return say(job.engine === 'claude' ? await claude() : await other());
  if (job.op === 'models') {
    const r = find('agy') ? await run('agy', ['models'], { cwd: os.tmpdir(), timeout: 20000 }) : { out: '' };
    const agy = r.out.split('\n').map((l) => l.split('\t')).filter((c) => c.length > 1 && /^[A-Za-z0-9._-]{1,80}$/.test(c[0].trim())).map((c) => ({ id: c[0].trim(), label: c[1].trim() }));
    return say({ claude: Boolean(find('claude')), agy: agy });
  }
  if (job.op === 'd2') {
    if (!find('d2')) return say({ missing: true });
    const dir = temp();
    try {
      const r = await run('d2', ['--no-xml-tag', '--theme=200', '-', '-'], { cwd: dir, input: job.code, timeout: 20000 });
      return say(r.code === 0 && r.out.includes('<svg') ? { svg: r.out } : { error: why(r) });
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }
  if (job.op === 'ls') {
    const items = fs.readdirSync(inside(job.path), { withFileTypes: true }).filter((e) => e.name !== '.git').map((e) => {
      let dir = e.isDirectory(); if (e.isSymbolicLink()) { try { dir = fs.statSync(path.join(inside(job.path), e.name)).isDirectory(); } catch (x) {} }
      return { name: e.name, dir: dir };
    });
    items.sort((a, b) => b.dir - a.dir || a.name.localeCompare(b.name));
    return say({ items: items.slice(0, 1000) });
  }
  if (job.op === 'read') {
    const f = inside(job.path), st = fs.statSync(f);
    if (!st.isFile() || st.size > 1000000) return say({ lines: [] });
    return say({ lines: fs.readFileSync(f, 'utf8').split(/\r?\n/).filter((l) => /^\s*(#{1,6}\s|${"`".repeat(3)}|~~~)/.test(l)).map((l) => l.slice(0, 300)) });
  }
  say({ error: 'unknown op' });
})().catch((e) => say({ error: String(e && e.message || e).slice(0, 400) }));
`;
