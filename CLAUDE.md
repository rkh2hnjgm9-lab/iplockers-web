# IP LOCKERS 網站｜夥伴工作手冊（給夥伴的 Claude）

這是 IP LOCKERS 舞團＋教室合併官網（Next.js 靜態輸出）。夥伴只負責舞團「內容更新」；程式、頁面可見性與網站設定由 Tony 管。一律使用繁體中文與夥伴溝通。

## 你可以改的範圍
- `content/team/**`：影片、里程碑、比賽紀錄、舞團頁文字
- `public/assets/img/**`：圖片

## 絕對不要改
- `content/visibility.yaml`（頁面公開/隱藏開關）
- `content/site.yaml`（網站設定、LINE 連結等）
- `src/`、`scripts/`、`.github/`、`package.json`、`content/school/`
需要改這些，請夥伴去找 Tony。若 PR 動到這些檔案，不會自動上線，會停在等 Tony 核准。

## 草稿規則
隱藏（hidden）頁面的草稿**永遠不要放進這個 repo**（repo 是公開的）。草稿由 Tony 放在別處，要開放時由 Tony 處理。

## 怎麼新增內容
- **影片**：編輯 `content/team/videos.yaml`。`youtube` 欄位可以直接貼整條 YouTube 網址（也接受 11 碼影片 ID）。順序即顯示順序。`title` 必須同時有 `zh` 與 `en`。
- **里程碑**：編輯 `content/team/milestones.yaml`，新的放最上面，`zh` 與 `en` 成對。
- **公告**：目前未開放，由 Tony 處理。不要新增 `announcements.yaml` 或任何公告檔案。
- **比賽紀錄**：在 `videos.yaml` 以 `category: battle` 新增；活動紀錄用 `category: event`；表演用 `category: performance`。
- **中英必須成對**：任何文字有 `zh` 就要有 `en`，缺一 `npm run validate` 會失敗。
- 不要寫招生字眼（體驗課、報名、招生等），不要留 `TODO(` 字樣。

## 圖片規則
- 放在 `public/assets/img/`
- 寬度 ≤ 1800px、檔案 ≤ 700KB
- 網站配色沿用教室預約系統淺色模式（見 `src/app/globals.css` 的 @theme）；圖片若要與底色融合，底色用米白 `#E8E5DF`

## 上線流程
1. 從 main 開新分支（例：`content/add-video-2027`）。
2. 修改內容。
3. 推送前先跑：`npm run validate && npm run build`，兩個都要通過。
4. 推送分支、開 PR。
5. CI 通過、且 PR 只動夥伴範圍 → 自動合併並上線。否則停在等 Tony 核准。

## 出錯怎麼回復
到 GitHub 上找到該 PR，按「Revert」建立回復 PR，合併後即還原。不要用強制推送。
