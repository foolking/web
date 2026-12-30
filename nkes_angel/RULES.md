# `nkes_angel` 互動教學網頁與全站生態規則總索引（v4.1 無資訊圖表極簡互動版）

本分類之設計與開發規則拆分為 **15 條單一職責的原子規則**，存放於 `.agents/rules/`（由 Antigravity 原生自動發現且**僅作用於 `nkes_angel/` 目錄**，不影響 `nkes_maker/`）。

> 凡於任何新對話中提供 **Scratch 專案網址**、**`.sb3` 檔案**、**Scratch 積木／舞台截圖**、**Scratch 教學 YouTube 網址** 或 **文字講解／`.md` 文件**（加輸入 `1` 即免詢問一鍵啟動），一律依本 v4.1 全套 15 條規則自動建立單元資料夾、優化 `.sb3`、互動 `index.html`（**嚴禁任何資訊圖表圖片、按鈕與分頁**），並完成全站首頁與生態模組串接後推送 GitHub Pages。

---

## 一、原子規則清單（共 15 條）

| 啟用 | 編號 | 規則檔 | 單一職責摘要 |
| :---: | :---: | :--- | :--- |
| `[x]` | **01** | [01-theme-frog-chicken.md](./.agents/rules/01-theme-frog-chicken.md) | 可愛蛙雞手繪教育風配色、方格紙底紋、IP 插畫與 `frog-chicken-theme.css/js` |
| `[x]` | **02** | [02-typography-and-contrast.md](./.agents/rules/02-typography-and-contrast.md) | `Noto Sans TC` 字型規範與高對比可讀性保底（修正舊暗色頁透明 `h1` 與白字淺底） |
| `[x]` | **03** | [03-clean-hero-header.md](./.agents/rules/03-clean-hero-header.md) | 極簡中心焦點頁首：`<header>` 只留蛙雞 IP 與置中 `<h1>`，移除標籤／副標／按鈕列 |
| `[x]` | **04** | [04-interactive-stage-480x360.md](./.agents/rules/04-interactive-stage-480x360.md) | 480×360 即時互動舞台、原版地雷 vs 優化標準切換、快捷鍵 `1~N` 與 XP 勳章 |
| `[x]` | **05** | [05-drag-block-quest-3level.md](./.agents/rules/05-drag-block-quest-3level.md) | 拖曳積木三關任務燈箱（3 階提示／拖曳排序含地雷／WYSIWYG 即時舞台／嚴格鎖關） |
| `[x]` | **06** | [06-svg-flowchart.md](./.agents/rules/06-svg-flowchart.md) | 純離線雙軌標準 SVG 程式流程圖（起點／處理／判斷／跨軌／結束符號） |
| `[x]` | **07** | [07-flowchart-hover-bubble.md](./.agents/rules/07-flowchart-hover-bubble.md) | 流程圖節點滑鼠懸停（手機點擊）智慧定位泡泡，顯示對應 Scratch 3.0 彩色積木 |
| `[x]` | **08** | [08-infographic-overview.md](./.agents/rules/08-infographic-overview.md) | **v4.1 版面禁令 C**：嚴禁產出任何資訊圖表圖片，並禁止放置下載資訊圖表或總覽資訊圖表按鈕與分頁 |
| `[x]` | **09** | [09-no-role-image-gallery.md](./.agents/rules/09-no-role-image-gallery.md) | 版面禁令 A：移除各單元下方「教學文件對應角色資訊圖片」區塊 |
| `[x]` | **10** | [10-no-reference-links.md](./.agents/rules/10-no-reference-links.md) | 版面禁令 B：移除頁面底部「相關參考網頁與延伸學習資源」區塊 |
| `[x]` | **11** | [11-admin-notes-tab.md](./.agents/rules/11-admin-notes-tab.md) | 加密管理員筆記頁籤（`admin-notes.js`：PBKDF2＋AES-256-GCM＋Closed Shadow DOM） |
| `[x]` | **12** | [12-offline-rwd-and-publish.md](./.agents/rules/12-offline-rwd-and-publish.md) | 純前端離線 0 Token、RWD、無頭瀏覽器 0 console error 驗收、首頁補卡與 GitHub 同步 |
| `[x]` | **13** | [13-multi-source-ingestion.md](./.agents/rules/13-multi-source-ingestion.md) | **v4.0 新增**：五大來源輸入（Scratch 網址／`.sb3`／截圖／YouTube 網址／文字講解與 `.md`）全自動建課與 `.sb3` 重建標準 |
| `[x]` | **14** | [14-ecosystem-linking-and-catalog.md](./.agents/rules/14-ecosystem-linking-and-catalog.md) | **v4.0 新增**：全站 8 大生態模組串接、分類首頁靜態卡片／護照／熱力圖／公布欄同步與零斷鏈檢查 |
| `[x]` | **15** | [15-privacy-and-zero-pii.md](./.agents/rules/15-privacy-and-zero-pii.md) | **v4.0 新增**：零學生個資、零鏡頭人臉影像、PBKDF2 零明文防護、禁假評量與禁 PenguinMod 擴充 |

---

## 二、全站 8 大核心生態模組與共用套件清單

### 獨立工具與教學模組（位於 `D:\fo01king\antigravity\web\nkes_angel\`）
| 模組 | 檔名 | 核心功能 |
| :--- | :--- | :--- |
| 📚 課程總覽首頁 | [index.html](./index.html) | 核心 24 課 ＋ 進階互動教室 ＋ 全部工具頂部導覽入口 |
| 📌 老師重點公布欄 | [teacher-board.html](./teacher-board.html) | 課程群組收攏、PBKDF2 零明文＋Closed Shadow DOM（取代 `muse.ai`） |
| 🩺 `.sb3` 作品健檢診所 | [sb3-clinic.html](./sb3-clinic.html) | 本機解壓、Dr. Scratch 六向度雷達、LitterBox 12 項處方、v1/v2 對比、全班批次 CSV |
| 🧭 入門診斷與學習護照 | [placement-passport.html](./placement-passport.html) | 10 題免開 Scratch 分流、38+ 單元自動同步集章、備份碼、1200×820 PNG 證書 |
| 📖 積木字典急救卡 | [block-dictionary.html](./block-dictionary.html) | 12 組對照積木 5 秒互動模擬＋問老師前 10 秒急救（亦由外掛掛載全站） |
| 🔥 全班熱力圖戰情室 | [class-heatmap.html](./class-heatmap.html) | 加密老師端紅黃綠熱力矩陣、Top 5 迷思排行、GAS（`gas-class-telemetry.gs`）與離線匯入 |
| 🎯 迷思補救重測營 | [myth-remediation.html](./myth-remediation.html) | 10 大迷思 × 30 秒三步驟微補救重測（與護照、健檢診所、積木字典閉環聯動） |
| ⏯️ 積木單步執行器 | [step-debugger.html](./step-debugger.html) | 4 大抽象單元雙軌單步倒帶、🔴 斷點、480×360 舞台、分身口袋、Why 因果跳轉 |
| 🎨 創作簡報與同儕互評 | [design-invent-studio.html](./design-invent-studio.html) | Design 改造單 → Invent 四軸 Brief 抽卡機 → 2 分鐘互評 ＋ 1200×840 簡報圖卡 |
| 🏆 競賽模擬與 AI 模型卡 | [contest-ai-lab.html](./contest-ai-lab.html) | 貓咪盃／縣市賽模擬抽題與說明書 ＋ 零人臉純本機 Naive Bayes AI 三關與模型卡 |

### 共用前端套件（位於 `D:\fo01king\antigravity\web\assets\`）
- **視覺與自動掛載核心**：`frog-chicken-theme.css`、`frog-chicken-theme.js`（**自動載入** `admin-notes.js` 與 `block-dict-drawer.js`）
- **v3.1 互動套件**：`angel-v3-kit.css`、`angel-v3-kit.js`（高對比、SVG 懸停積木泡泡、三關拖曳燈箱與 `av3_mq_<slug>_v1` 儲存）
- **v4.0 全站共用外掛**：`block-dict-drawer.js`、`myth-remediation.js`、`class-telemetry.js`
- **全站視覺設計規格**：[../DESIGN_SPEC.md](../DESIGN_SPEC.md)

---

## 三、建立新單元 6 步終極檢核表（建完必逐項打勾）

1. **[來源重建]** 依規則 13 從網址／`.sb3`／截圖／YouTube／文字講解或 `.md` 產出合法優化版 `.sb3`（無 BOM UTF-8、0 嚴重地雷），**不產出任何資訊圖表圖檔**。
2. **[網頁規範]** 建立 `nkes_angel/<slug>/index.html`，完整遵循規則 01～12 與 15（**零資訊圖表按鈕與分頁**），載入 `../../assets/frog-chicken-theme.css/js` 與 `../../assets/angel-v3-kit.css/js`。
3. **[分類首頁]** 更新 `nkes_angel/index.html`：於 `.grid` 新增 `<article class="card">` 並更新總項數與群組計數。
4. **[生態同步]** 更新 `placement-passport.html`（`COURSE_CATALOG`）與 `class-heatmap.html`（`UNITS`）；若屬核心主題亦同步 `teacher-board.html`（`COURSES`）。
5. **[自動驗收]** 以無頭 Edge 測試新單元與相關頁皆 **0 Console Error、0 斷鏈、0 資訊圖表殘留**，且用 `read_file` 目視檢查實機截圖無破版。
6. **[總站發布]** 執行 `D:\fo01king\antigravity\scripts\sync_web_to_github.ps1` 自動補上總站 `web/index.html` 卡片並推送至 GitHub Pages (`origin/main`)。
