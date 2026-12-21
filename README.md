# IP LOCKERS 官網（舞團＋教室）

靜態網站，用 Next.js 製作。這份說明給人看；給 Claude 的版本在 `CLAUDE.md`。

## 夥伴可以改什麼
- `content/team/`：影片、里程碑、比賽紀錄、舞團頁文字
- `public/assets/img/`：圖片

## 不要改（請找 Tony）
`content/visibility.yaml`、`content/site.yaml`、`src/`、`scripts/`、`.github/`。
隱藏頁面的草稿不會放在這個 repo（這是公開 repo），由 Tony 另外保管。

## 怎麼新增內容
- **影片**：`content/team/videos.yaml` 加一行，YouTube 可直接貼整條網址。
- **里程碑／比賽紀錄**：照現有格式新增，**中文與英文必須成對**。
- **公告**：目前未開放，由 Tony 處理，請不要新增公告檔案。
- **圖片**：放進 `public/assets/img/`，寬度 ≤ 1800px、≤ 700KB，若要與網站底色融合，底色用米白 `#E8E5DF`。

## 上線步驟
1. 開新分支。
2. 修改內容。
3. 推送前在終端機執行 `npm run validate && npm run build`，確認沒有錯誤。
4. 推送並開 Pull Request（PR）。
5. 檢查（CI）通過，而且只改了夥伴範圍的檔案 → 自動合併、自動上線。若動到 Tony 負責的檔案，會等 Tony 核准。

## 做錯了怎麼辦
在 GitHub 找到那個 PR，按「Revert」，會產生一個回復用的 PR，合併即還原。

## 給維護者（Tony）的備註
- **Step 8 的硬性前提**：`main` 必須用 **ruleset**（Settings → Rules → Rulesets）保護，缺一不可，否則 `gh pr merge --auto` 會立刻合併，等於沒有把關：
  - Required approvals = 0，但開啟「Require review from Code Owners」
  - 開啟「Dismiss stale approvals when new commits are pushed」
  - 開啟「Require approval of the most recent reviewable push」
  - Required status check = CI 的 `build` job
  - 允許 auto-merge（Settings → General → Allow auto-merge）
  - 關閉「Allow GitHub Actions to create and approve pull requests」（Settings → Actions → General）
- 修改 `.github/workflows/*` 的 PR 會跑它自己版本的 workflow；真正擋住它的是分支保護加上 CODEOWNERS 的 `*` 規則（需 Tony 審核）。
- 本機測試：`npm test`；建置：`npm run build`（含 validate、prune-hidden、check:build）。
- CI 以 `CI=true` 建置，公開頁內容若含 `TODO(` 會報錯。**在 main 通過 CI 之前，Tony 必須先填完所有 `TODO(Tony)` 佔位內容。**
- 自動合併由 `.github/workflows/auto-merge.yml` 判斷（`scripts/guard-pr.ts`），僅在 base 分支程式碼執行，不執行 PR 自帶程式，也略過 fork 的 PR。
