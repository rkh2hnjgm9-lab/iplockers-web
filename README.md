# IP LOCKERS 官網（舞團＋教室）

靜態網站，用 Next.js 製作。這份說明給人看；給 Claude 的版本在 `CLAUDE.md`。

程式碼：https://github.com/rkh2hnjgm9-lab/iplockers-web

## 夥伴可以改什麼
- `content/team/`：影片、里程碑、比賽紀錄、舞團頁文字
- `public/assets/img/`：圖片

## 不要改（請找 Tony）
`content/visibility.yaml`、`content/site.yaml`、`src/`、`scripts/`、`.github/`。
隱藏頁面的草稿不會放在這個 repo（這是公開 repo），由 Tony 另外保管。

## 怎麼更新內容
用 Claude Code 打開這個資料夾，直接用中文說想改什麼，例如：
- 「幫我加這支比賽影片：（YouTube 網址）」
- 「我們拿到○○大賽冠軍，加到經歷裡」
- 「關於我們的照片換成這張」

Claude 會照 `CLAUDE.md` 修改、檢查，給你看過之後再送出。**你同意送出後，檢查通過就會自動上線**，所以請先確認中英文內容都正確。若動到 Tony 負責的檔案，會等 Tony 核准。

第一次使用前：請 Tony 把你的 GitHub 帳號加入這個 repo，並在電腦安裝 Node.js 20 以上和 GitHub CLI（`gh`），再執行 `gh auth login` 登入。

## 做錯了怎麼辦
在 GitHub 找到那個 PR，按「Revert」，會產生一個回復用的 PR，合併即還原。

## 版本號規則
夥伴更新內容不編版本號，看 PR 編號（例如 #12）。版本號只用在網站本身的改版，由 Tony 管：

| 情況 | 版本號 | 例子 |
|---|---|---|
| 正式上線 | `1.0.0` | 第一次公開 |
| 大改版 | 第一碼加 1，後兩碼歸零 | 整站重新設計 → `2.0.0` |
| 新功能、新頁面 | 第二碼加 1，第三碼歸零 | 開放舞蹈課頁 → `1.1.0` |
| 修正、小調整 | 第三碼加 1 | 修跑版 → `1.0.1` |
| 夥伴更新內容 | 不變 | 加影片、改文字 |

上線前維持 `0.1.0`。改版時在該次 PR 執行 `npm version <版本號> --no-git-tag-version`（會同時更新 `package.json` 與 `package-lock.json`），合併後在 `main` 的那個 commit 加上標籤 `v<版本號>` 並推送。

## 給維護者（Tony）的備註
- **保護規則（2026-12-24 已設定，名稱 `protect-main`）**：`main` 必須用 **ruleset**（Settings → Rules → Rulesets）保護，缺一不可，否則 `gh pr merge --auto` 會立刻合併，等於沒有把關：
  - Required approvals = 0，但開啟「Require review from Code Owners」
  - 開啟「Dismiss stale approvals when new commits are pushed」
  - **不要**開「Require approval of the most recent reviewable push」：實測會連夥伴範圍的 PR 一起擋住，無法自動上線
  - Required status checks = `build`（CI）與 `guard`（範圍外的檔案會讓它失敗）
  - Bypass list 加入 Repository admin（僅限 PR），Tony 才能合併範圍外的 PR
  - 允許 auto-merge（Settings → General → Allow auto-merge）
  - 關閉「Allow GitHub Actions to create and approve pull requests」（Settings → Actions → General）
- 修改 `.github/workflows/*` 的 PR 會跑它自己版本的 workflow；真正擋住它的是分支保護加上 CODEOWNERS 的 `*` 規則（需 Tony 審核）。
- 合併範圍外的 PR：看過內容後執行 `gh pr merge <編號> --squash --admin`，或在 PR 頁面勾選略過規則再合併。
- 本機測試：`npm test`；建置：`npm run build`（含 validate、prune-hidden、check:build）。
- CI 以 `CI=true` 建置，公開頁內容若含 `TODO(` 會報錯。**在 main 通過 CI 之前，Tony 必須先填完所有 `TODO(Tony)` 佔位內容。**
- 自動合併由 `.github/workflows/auto-merge.yml` 判斷（`scripts/guard-pr.ts`），僅在 base 分支程式碼執行，不執行 PR 自帶程式，也略過 fork 的 PR。
