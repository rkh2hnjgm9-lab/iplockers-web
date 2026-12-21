# 舊站轉址檔（給舊站維護者）

這個資料夾的 `_redirects` 是舊 Netlify 站（舞團官網）的 301 轉址表，把舊網址全部導向新站 `https://iplockers.net`。

## 步驟
1. 把 `_redirects` 放進舊站 repo 的發佈目錄。舊站發佈目錄是 repo 根目錄（publish `.`），所以放在 repo 根目錄，檔名就是 `_redirects`，沒有副檔名。
2. commit 並 push，等 Netlify 部署完成。
3. 用 curl 驗證，應看到 `301` 與 `location: https://iplockers.net/...`：

```
curl -sI https://iplockers.netlify.app/programs.html | head -5
curl -sI https://iplockers.netlify.app/en/about | head -5
```

`/programs.html` 應導向 `/team/funkdation/`，`/en/` 應導向 `/en/team/`。規則結尾的 `!` 表示即使舊檔還在也強制轉址。
