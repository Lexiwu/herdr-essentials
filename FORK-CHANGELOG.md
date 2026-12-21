# Fork Changelog

這份 fork（`Lexiwu/herdr-essentials`）相對於上游 [`kirinchen/herdr-essentials`](https://github.com/kirinchen/herdr-essentials) 的改動。上游本身的變更請看它的 commit 紀錄。

格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)，日期為台北時間。

## [Unreleased]

### Changed

- **k-spaces**：Spaces 列表展開後的 tab 名稱改成跟上方 tab 列（k-tabs）一樣：沒有人取過名的 agent tab 顯示 session 標題，不再只寫「Claude Code」；自己取的名字照舊。沒有程式在跑的 terminal 統一寫「Terminal」。邏輯是 k-tabs `label()` 的複本（mod 只能 import 自己資料夾的檔），`tests/k-spaces-label.test.js` 檢查兩份一致。（`vscode-layout/mods/k-spaces/main.js`）
- **k-spaces**：Spaces 列表的 tab 名稱前面加上**模型 icon**，跟 Agents 列表、pane 標頭同一套（Opus 寶石、Sonnet 羽毛、Haiku 葉子、Fable 書；Codex、GPT 等），底色深淺代表強度，滑鼠停在 icon 上看「模型 · 強度」。不知道模型的（一般 shell 等）顯示程式 icon。`model.js` 和 `m-*.svg` 是 k-agents 的複本，`tests/model.test.js` 檢查一致。

## 2026-12-21

基於上游 `5ec52cb`（Merge branch 'k-compose-ai'）。

### Changed

- **k-agents**：側欄 Agents 列表在「依優先序」排序和「釘選」的列裡，主名稱改成 **tab 標題**，Space 名稱放在後面當灰字（`IAM 控制台 · teamsync-frontend`）。原本是 Space 名稱在前、tab 標題擠在後面被截斷，同一個 Space 開好幾個 agent 時分不出誰是誰。tab 沒有可讀的標題（只是自動編號）時照舊只顯示 Space 名稱；「依 Space 分組」模式不受影響。（`vscode-layout/mods/k-agents/main.js`，`6fc16c7`）

### 已知限制（未改）

- **k-tabs**：新開的 Claude Code 視窗在送出第一句話之前，tab 只會顯示「Claude Code」。原因是這時 session 還沒有名稱（Claude Code 要到第一句話之後才產生 AI 標題，或用 `/rename`、`claude -n <名字>` 取名），沒有可拿的值，所以維持原狀。
