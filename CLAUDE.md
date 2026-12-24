# IP LOCKERS 官網｜夥伴工作手冊（給夥伴的 Claude Code）

IP LOCKERS 舞團＋教室官網（Next.js 靜態輸出）。夥伴只負責**舞團內容更新**；程式、教室頁、頁面公開設定由 Tony 管。
一律用繁體中文與夥伴溝通。夥伴不一定懂程式或 Git：指令你來跑，用白話回報結果。

## 最重要的三條
1. **PR 只動夥伴範圍時，檢查通過就會自動上線，沒有人再看一次。** 所以開 PR 前，先把改了什麼（中英文都列）給夥伴看，得到同意才推送。
2. **不要編造事實。** 名次、日期、人名、演出經歷只寫夥伴提供的；缺就問。英文可以由你翻譯，但要請夥伴確認，人名與賽事名用官方寫法。
3. **只改下面的夥伴範圍。** 檢查失敗時修內容，不要去改測試或程式。

## 範圍
可以改：
- `content/team/` 底下**現有的**檔案
- `public/assets/img/` 的圖片（jpg、jpeg、png、webp、avif）

不要改（請夥伴找 Tony；PR 動到這些就不會自動上線，會停下來等 Tony 核准）：
- `content/visibility.yaml`、`content/site.yaml`（電話、地址、Email、社群連結）、`content/school/`
- `src/`、`scripts/`、`tests/`、`redirects/`、`.github/`、`package.json`、`package-lock.json`、`CLAUDE.md`、`README.md`

不要在 `content/` 新增檔案（系統不認得的檔名會驗證失敗），新增頁面要找 Tony。
公告（`announcements.yaml`）和培訓頁（`pages/training.*`）目前未開放，不要建立。這個 repo 是公開的，未公開的內容、個資都不要放進來。

## 夥伴說的事 → 要改的檔案
| 夥伴想做 | 改哪裡 | 會出現在 |
|---|---|---|
| 加比賽影片 | `videos.yaml`，`category: battle` | 精彩時刻 |
| 加活動影片 | `videos.yaml`，`category: event` | 精彩時刻 |
| 加表演影片 | `videos.yaml`，`category: performance` | 只在合作接洽頁「演出案例」，見下方說明 |
| 加得獎／經歷 | `milestones.yaml` | 關於我們的時間軸 |
| 換首頁精選成就 | `achievements.yaml`（維持 4 張） | 舞團首頁 |
| 改 FUNKDATION 日期、地點、陣容、歷屆成長 | `funkdation.yaml` | FUNKDATION 頁 |
| 改頁面文字或首頁數字 | `pages/<頁名>.zh.md` 和 `.en.md` | 對應頁面 |

檔案都在 `content/team/`。頁名：`home` 舞團首頁、`about` 關於我們、`highlights` 精彩時刻、`funkdation`、`contact` 合作接洽。

同一件事可能寫在好幾處（例如 FUNKDATION 屆數同時在 `funkdation.yaml`、`home`、`funkdation` 頁）。改之前先用 `grep -rn "關鍵字" content/team` 找齊，一起改。

## 格式
所有 `zh`／`en` 必須成對且不能空白。文字含冒號、井字號或引號時，整段用雙引號包起來。

影片（`videos.yaml`，照檔案順序顯示，新的放在同類最上面）：
```yaml
- { title: { zh: 2027 比賽紀錄, en: 2027 Competition Highlights }, youtube: "https://www.youtube.com/watch?v=影片ID", date: "2027-01-01", category: battle }
```
- `youtube` 貼整條網址或 11 碼 ID 都可以
- `date` 必須是 `YYYY-MM-DD`；只知道年份就填 `01-01`
- 「演出案例」只取檔案中前 3 支 `event`／`performance`，所以表演影片要排進前 3 才看得到；調整順序前先告訴夥伴哪一支會被擠掉

里程碑（`milestones.yaml`，新的放最上面，`date` 用年份）：
```yaml
- date: "2027"
  title:
    zh: "○○大賽冠軍"
    en: "○○ Championship — Champion"
```

頁面文字（`pages/*.md`）：
- `# 標題 | 小標` 是頁首，`## 標題 | 小標 {代號}` 是一個區塊
- **`{stats}`、`{videos-battle}`、`{form}` 這類大括號代號不要刪、不要改**，網頁靠它放入數字、影片、表單等元件
- 首頁數字格式是 `- 30+ | 職業舞者`，中間的 `|` 要保留
- 中英兩個檔案的區塊順序要一致
- 不能用 HTML，只用 Markdown
- 站內連結用 `/team/about/` 這種寫法，英文頁用 `/en/team/about/`

內容限制：
- 不寫招生字眼（體驗課、招生、課程報名等），這是舞團頁
- 不留 `TODO(`、不寫統一編號、不直接貼 LINE 連結（LINE 由網站設定統一帶入），否則檢查會失敗

## 圖片
- 放 `public/assets/img/`，檔名用小寫英文、數字、連字號，例如 `battle-2027.jpg`
- 寬度 ≤ 1800px，檔案 ≤ 700KB（超過會檢查失敗）。原檔太大就幫夥伴壓縮，Mac 可用：
  `sips --resampleWidth 1800 -s format jpeg -s formatOptions 75 原檔.jpg --out public/assets/img/新檔名.jpg`
  （原圖寬度本來就小於 1800 時，拿掉 `--resampleWidth 1800`，避免放大）
- 頁面引用寫 `![圖片說明](/assets/img/檔名.jpg)`；`funkdation.yaml` 的 `image` 寫 `assets/img/檔名.jpg`，前面沒有斜線
- 網站底色是米白 `#E8E5DF`
- 只用夥伴有權使用的照片

## 每次更新的步驟
第一次使用：需要 Node.js 20 以上、已登入的 GitHub CLI（`gh auth status`），以及 Tony 給的 repo 寫入權限。請直接 clone 這個 repo，不要 fork（fork 的 PR 不會自動上線）。clone 後跑一次 `npm ci`。

1. 確認 `git status` 是乾淨的。有沒存的改動先問夥伴，不要直接丟掉。
2. `git switch main && git pull`，再開新分支：`git switch -c content/簡短英文說明`
3. 修改內容。
4. 檢查，兩個都要通過：
   ```
   npx vitest run --exclude tests/build.test.ts
   CI=true npm run build
   ```
5. 跑 `npm run dev`，請夥伴開 http://localhost:3000/team/ 看中文版、http://localhost:3000/en/team/ 看英文版。
6. 列出改動，**等夥伴說可以**。
7. 只加入這次改的檔案，commit、推送、開 PR：
   ```
   git add <改到的檔案>
   git commit -m "content: 說明"
   git push -u origin HEAD
   gh pr create --base main --fill
   ```
8. 用 `gh pr checks --watch` 等檢查結果，再用 `gh pr view --json state,mergedAt` 確認真的合併了，才告訴夥伴完成。合併後網站還要幾分鐘才會更新。

不要直接推 `main`、不要強制推送、不要自己手動合併。

## 版本號
更新內容**不用改版本號**，也不要動 `package.json`。每次更新以 PR 編號（例如 #12）為準，回報夥伴時附上編號，之後要還原就用它找。網站版本號由 Tony 管，規則在 `README.md`。

## 卡住時
- **`未知內容檔`**：在 `content/` 新增了系統不認得的檔案，移除它。
- **`缺少`、`格式錯誤`、`未知欄位`**：訊息會寫哪個檔、第幾筆，多半是少了 `en`、日期格式不對或欄位名打錯。
- **`內部連結失效`**：連結或圖片路徑寫錯。
- **建置出現大量 `next/font/google` 錯誤**：確認有網路，刪掉 `.next` 資料夾再跑一次。
- **`guard` 檢查失敗，或檢查通過但沒有合併**：用 `gh pr diff --name-only` 看是不是動到範圍外的檔案。是的話把那個檔案還原，或請夥伴找 Tony。
- **內容正確，但只有測試不讓過**：不要改測試，把錯誤訊息整理給夥伴轉給 Tony。

## 上線後要還原
開新分支，`git revert <合併的 commit>`，照上面第 4 步之後的流程開 PR。也可以在 GitHub 的那個 PR 頁面按「Revert」。
