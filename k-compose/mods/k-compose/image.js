// k-compose: the picture on the clipboard as a new PNG in the temp folder → its path (as k-attach's Paste shot does).
import { exec, window } from "herdr";

export async function saveImage() {
  const d = new Date(), two = (n) => String(n).padStart(2, "0");
  const name = `herdr-compose-${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.png`;
  const r = window()?.platform === "windows"
    ? await exec("powershell.exe", ["-NoProfile", "-STA", "-Command", "Add-Type -AssemblyName System.Windows.Forms, System.Drawing; [Console]::OutputEncoding = [Text.Encoding]::UTF8; "
      + "$i = [Windows.Forms.Clipboard]::GetImage(); if (-not $i) { exit 1 }; "
      + `$p = Join-Path ([IO.Path]::GetTempPath()) '${name}'; $i.Save($p, [Drawing.Imaging.ImageFormat]::Png); $p`])
    : await exec("sh", ["-c", `f="\${TMPDIR:-/tmp}"; f="\${f%/}/${name}"
if [ "$(uname)" = Darwin ]; then osascript -e "set fh to open for access POSIX file \\"$f\\" with write permission" -e 'write (the clipboard as «class PNGf») to fh' -e 'close access fh' >/dev/null
elif [ -n "$WAYLAND_DISPLAY" ] && command -v wl-paste >/dev/null; then wl-paste --type image/png > "$f"
else xclip -selection clipboard -t image/png -o > "$f"; fi
[ -s "$f" ] && echo "$f"`]);
  const file = r.stdout.trim();
  if (r.code !== 0 || !file) throw new Error("剪貼簿裡沒有讀得到的圖片(Linux 要有 xclip 或 wl-paste)");
  return file;
}
