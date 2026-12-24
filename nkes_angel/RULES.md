# `nkes_angel` 互動教學網頁設計規則總索引（v3.1 模組化原子規則版）

本分類之設計規則已拆分為 **12 條單一職責的超細原子規則**，存放於 `.agents/rules/`（由 Antigravity 原生自動發現且**僅作用於 `nkes_angel/` 目錄**，不影響 `nkes_maker/`）。

> 需要調整任一細節時，只需單獨修改對應的小規則檔案即可，互不干擾。

## 原子規則清單（共 12 條）

| 啟用 | 編號 | 規則檔 | 單一職責摘要 |
| :---: | :---: | :--- | :--- |
| `[x]` | **01** | [01-theme-frog-chicken.md](./.agents/rules/01-theme-frog-chicken.md) | 可愛蛙雞手繪教育風配色、方格紙底紋、IP 插畫與 `frog-chicken-theme.css/js` |
| `[x]` | **02** | [02-typography-and-contrast.md](./.agents/rules/02-typography-and-contrast.md) | `Noto Sans TC` 字型規範與高對比可讀性保底（修正舊暗色頁透明 `h1` 與白字淺底） |
| `[x]` | **03** | [03-clean-hero-header.md](./.agents/rules/03-clean-hero-header.md) | 極簡中心焦點頁首：`<header>` 只留蛙雞 IP 與置中 `<h1>`，移除標籤／副標／按鈕列 |
| `[x]` | **04** | [04-interactive-stage-480x360.md](./.agents/rules/04-interactive-stage-480x360.md) | 480×360 即時互動舞台、原版地雷 vs 優化標準切換、快捷鍵 `1~N` 與 XP 勳章 |
| `[x]` | **05** | [05-drag-block-quest-3level.md](./.agents/rules/05-drag-block-quest-3level.md) | 拖曳積木三關任務燈箱（3 階提示／拖曳排序含地雷／WYSIWYG 即時舞台／嚴格鎖關） |
| `[x]` | **06** | [06-svg-flowchart.md](./.agents/rules/06-svg-flowchart.md) | 純離線雙軌標準 SVG 程式流程圖（起點／處理／判斷／跨軌／結束符號） |
| `[x]` | **07** | [07-flowchart-hover-bubble.md](./.agents/rules/07-flowchart-hover-bubble.md) | 流程圖節點滑鼠懸停（手機點擊）智慧定位泡泡，顯示對應 Scratch 3.0 彩色積木 |
| `[x]` | **08** | [08-infographic-overview.md](./.agents/rules/08-infographic-overview.md) | 重點整理總覽資訊圖表（高解析 PNG 嵌入與一鍵下載） |
| `[x]` | **09** | [09-no-role-image-gallery.md](./.agents/rules/09-no-role-image-gallery.md) | 版面禁令 A：移除各單元下方「教學文件對應角色資訊圖片」區塊 |
| `[x]` | **10** | [10-no-reference-links.md](./.agents/rules/10-no-reference-links.md) | 版面禁令 B：移除頁面底部「相關參考網頁與延伸學習資源」區塊 |
| `[x]` | **11** | [11-admin-notes-tab.md](./.agents/rules/11-admin-notes-tab.md) | 加密管理員筆記頁籤（`admin-notes.js`：PBKDF2＋AES-256-GCM＋Closed Shadow DOM） |
| `[x]` | **12** | [12-offline-rwd-and-publish.md](./.agents/rules/12-offline-rwd-and-publish.md) | 純前端離線 0 Token、RWD、0 console error 驗收、首頁補卡與 GitHub 自動同步 |

## 對應共用前端套件

- 視覺與管理員筆記：`../../assets/frog-chicken-theme.css`、`../../assets/frog-chicken-theme.js`（自動載入 `admin-notes.js`）
- v3.1 互動與對比度增強：`../../assets/angel-v3-kit.css`、`../../assets/angel-v3-kit.js`
- 全站視覺設計規格：[../DESIGN_SPEC.md](../DESIGN_SPEC.md)
