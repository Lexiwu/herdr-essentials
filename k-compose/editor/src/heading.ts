/**
 * heading — markdown 標題的 slug 與章節定位(GitHub 式錨點)共用工具。
 *
 * slug 規則與 mentionComplete 的 `#section` 自動完成一致(空白→`-`,保留中文等),
 * 讓「標題錨點 / `#slug` 連結 / `?sec=` deep-link / 自動完成插入的章節連結」四者互通。
 */

/**
 * 去除 inline markdown 標記(粗體 / 斜體 / 刪除線 / 行內 code / 連結 / 圖片),留純文字。
 * 讓「原始碼標題文字」與「react-markdown 渲染後文字」正規化到同一結果 —— 兩者都經此再
 * slugify,slug 才會一致(否則含 inline markdown 的標題,錨點與 #section 自動完成會對不上)。
 */
export function stripInlineMd(s: string): string {
  return s
    .replace(/`([^`]+)`/g, '$1') // `code`
    .replace(/\*\*([^*]+)\*\*/g, '$1') // **bold**
    .replace(/__([^_]+)__/g, '$1') // __bold__
    .replace(/\*([^*]+)\*/g, '$1') // *italic*
    .replace(/_([^_]+)_/g, '$1') // _italic_
    .replace(/~~([^~]+)~~/g, '$1') // ~~strike~~
    .replace(/!?\[([^\]]+)\]\([^)]*\)/g, '$1'); // [text](url) / ![alt](url)
}

/** 標題文字 → 單一 token slug(去 inline markdown、空白收成 `-`,其餘保留)。 */
export function slugifyHeading(h: string): string {
  return stripInlineMd(h.trim()).trim().replace(/\s+/g, '-');
}

/**
 * 同名 slug 去重(文件出現序):首個保持原樣,其後補 `-1` `-2`…(GitHub 式)。
 * Markdown 渲染與 mentionComplete 需以相同順序、相同 seen Map 呼叫,後綴才會對齊。
 */
export function dedupeSlug(base: string, seen: Map<string, number>): string {
  const n = seen.get(base) ?? 0;
  seen.set(base, n + 1);
  return n === 0 ? base : `${base}-${n}`;
}

/** 從 markdown 取 ATX 標題文字(h1–h6),跳過 fenced code 區塊(與預覽 / #自動完成的標題集對齊)。 */
export function headingsFromMarkdown(md: string): string[] {
  const out: string[] = [];
  let inFence = false;
  let fenceChar = '';
  for (const line of md.split('\n')) {
    const fm = /^\s*(```+|~~~+)/.exec(line);
    if (fm) {
      const ch = fm[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = ch;
      } else if (ch === fenceChar) {
        inFence = false;
      }
      continue;
    }
    if (inFence) continue;
    const m = /^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) out.push(m[1].trim());
  }
  return out;
}

/** markdown → `[{text, slug}]`(文件序 dedupe slug,與錨點 / `#` 自動完成 / `?sec=` 一致)。 */
export function headingSlugs(md: string): { text: string; slug: string }[] {
  const seen = new Map<string, number>();
  return headingsFromMarkdown(md).map((h) => ({ text: h, slug: dedupeSlug(slugifyHeading(h), seen) }));
}
