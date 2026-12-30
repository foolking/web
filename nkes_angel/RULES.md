# `nkes_angel` 互動教學網頁與全站生態規則總索引（v4.2 經典暖奶油三關版型 ＋ 首頁卡片示意 GIF）

本分類之設計與開發規則拆分為 **15 條單一職責的原子規則**，存放於 `.agents/rules/`（由 Antigravity 原生自動發現且**僅作用於 `nkes_angel/` 目錄**，不影響 `nkes_maker/`）。

> 凡於任何新對話中提供 **Scratch 專案網址**、**`.sb3` 檔案**、**Scratch 積木／舞台截圖**、**Scratch 教學 YouTube 網址** 或 **文字講解／`.md` 文件**（加輸入 `1` 即免詢問一鍵啟動），一律依本 **v4.2** 全套 15 條規則自動建立單元資料夾、優化 `.sb3`、**比照 `基本移動與觸碰偵測.html` 結構與暖奶油手繪風格**打造互動 `index.html`（共用 `nkes-classic-3level.css/js`，嚴禁資訊圖表），並同步產生 **320×180（16:9）動態示意 GIF**（`nkes_angel/previews/<單元名>.gif`）掛入 `nkes_angel/index.html` 卡片後完成全站串接與 GitHub Pages 推送。

---

## 一、原子規則清單（共 15 條）

| 啟用 | 編號 | 規則檔 | 單一職責摘要 |
| :---: | :---: | :--- | :--- |
| `[x]` | **01** | [01-theme-frog-chicken.md](./.agents/rules/01-theme-frog-chicken.md) | **v4.2 經典暖奶油手繪三關風格**（對齊 `基本移動與觸碰偵測.html`，共用 `nkes-classic-3level.css/js`、圓點奶油底紋、膠囊 `.topbar` 與內嵌蛙雞 SVG） |
| `[x]` | **02** | [02-typography-and-contrast.md](./.agents/rules/02-typography-and-contrast.md) | `Noto Sans TC` 字型規範與高對比可讀性保底（修正舊暗色頁透明 `h1` 與白字淺底） |
| `[x]` | **03** | [03-clean-hero-header.md](./.agents/rules/03-clean-hero-header.md) | 膠囊置頂 `.topbar`（首頁／第 1 關／第 2 關／第 3 關／📌 老師重點）＋ 左圖文右 480×360 舞台英雄區＋`.tw1` 本單元標籤 |
| `[x]` | **04** | [04-interactive-stage-480x360.md](./.agents/rules/04-interactive-stage-480x360.md) | 480×360 即時互動舞台、4 模式切換、即時數據讀表、參數滑桿與快捷鍵互動 |
| `[x]` | **05** | [05-drag-block-quest-3level.md](./.agents/rules/05-drag-block-quest-3level.md) | 經典三關結構（第 1 關流程與預測鎖定、第 2 關 Parsons 干擾題＋7 塊拖曳積木＋即時儀表、第 3 關錯誤對照＋3 題除錯＋Extend＋1200×850 結業證書） |
| `[x]` | **06** | [06-svg-flowchart.md](./.agents/rules/06-svg-flowchart.md) | 純離線標準 SVG 程式流程圖與雙向箭頭對應（點擊流程方塊高光對應積木） |
| `[x]` | **07** | [07-flowchart-hover-bubble.md](./.agents/rules/07-flowchart-hover-bubble.md) | 流程節點互動高光／懸停對應 Scratch 3.0 彩色積木說明 |
| `[x]` | **08** | [08-infographic-overview.md](./.agents/rules/08-infographic-overview.md) | **v4.1 版面禁令 C**：嚴禁產出任何資訊圖表圖片，並禁止放置下載資訊圖表或總覽資訊圖表按鈕與分頁 |
| `[x]` | **09** | [09-no-role-image-gallery.md](./.agents/rules/09-no-role-image-gallery.md) | 版面禁令 A：移除各單元下方「教學文件對應角色資訊圖片」區塊 |
| `[x]` | **10** | [10-no-reference-links.md](./.agents/rules/10-no-reference-links.md) | 版面禁令 B：移除頁面底部「相關參考網頁與延伸學習資源」區塊（改採 `next-unit-v1` ＋ `course-map-v1`） |
| `[x]` | **11** | [11-admin-notes-tab.md](./.agents/rules/11-admin-notes-tab.md) | 站內內嵌 `📌 老師重點` 頁籤（`teacher-board.html?embed=1`，PBKDF2＋AES-256-GCM＋Closed Shadow DOM） |
| `[x]` | **12** | [12-offline-rwd-and-publish.md](./.agents/rules/12-offline-rwd-and-publish.md) | 純前端離線 0 Token、RWD、無頭瀏覽器 0 console error 驗收、首頁補卡（含示意 GIF）與 GitHub 同步 |
| `[x]` | **13** | [13-multi-source-ingestion.md](./.agents/rules/13-multi-source-ingestion.md) | **v4.0**：五大來源輸入（Scratch 網址／`.sb3`／截圖／YouTube 網址／文字講解與 `.md`）全自動建課與 `.sb3` 重建標準 |
| `[x]` | **14** | [14-ecosystem-linking-and-catalog.md](./.agents/rules/14-ecosystem-linking-and-catalog.md) | **v4.2 升級**：全站生態模組串接、`ani_research` 分群、分類首頁靜態卡片**必附 320×180 動態示意 GIF**、護照／熱力圖／公布欄同步與零斷鏈檢查 |
| `[x]` | **15** | [15-privacy-and-zero-pii.md](./.agents/rules/15-privacy-and-zero-pii.md) | **v4.0**：零學生個資、零鏡頭人臉影像、PBKDF2 零明文防護、禁假評量與禁 PenguinMod 擴充 |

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
- **v4.2 經典暖奶油三關版型核心（新增網頁預設採用）**：`nkes-classic-3level.css`、`nkes-classic-3level.js`（完全對齊 `hello_scratch/基本移動與觸碰偵測/學生版/基本移動與觸碰偵測.html`；支援 `rootPrefix` 與 `teacherCourse` 以相容 `ani_research/` 等子分類層級，並自動寫入 `av3_mq_<slug>_v1` 同步學習護照）
- **v4.0 全站共用外掛**：`block-dict-drawer.js`（必載入於每頁底部）、`myth-remediation.js`、`class-telemetry.js`
- **舊版相容套件**：`frog-chicken-theme.css/js`、`angel-v3-kit.css/js`（保留供既有工具頁使用）
- **全站視覺設計規格**：[../DESIGN_SPEC.md](../DESIGN_SPEC.md)

---

## 三、建立新單元 7 步終極檢核表（v4.2 建完必逐項打勾）

1. **[來源重建]** 依規則 13 從網址／`.sb3`／截圖／YouTube／文字講解或 `.md` 產出合法優化版 `.sb3`（無 BOM UTF-8、0 嚴重地雷），**不產出任何資訊圖表圖檔**。
2. **[經典版型網頁]** 依「暖奶油手繪三關經典版型」（對齊 `基本移動與觸碰偵測.html`）建立 `index.html`（動畫／運鏡研究類置於 `nkes_angel/ani_research/<slug>/`，其餘進階單元置於 `nkes_angel/<slug>/`），引入對應層級之 `assets/nkes-classic-3level.css`、`assets/nkes-classic-3level.js` 與 `assets/block-dict-drawer.js`，嚴守規則 08～10（零資訊圖表、零角色圖藝廊、零外部參考連結）。
3. **[首頁示意 GIF]** 產生專屬 **320×180（16:9）、12 幀、120ms 循環** 之動態示意圖存於 `nkes_angel/previews/<單元名>.gif`，確保視覺清晰且與首頁上方卡片風格一致。
4. **[分類首頁補卡]** 更新 `nkes_angel/index.html`：於 `.grid` 新增含 `<img src="previews/<單元名>.gif" alt="...預覽動畫" loading="lazy">` 的靜態 `<article class="card">`，並同步更新總項數與對應群組（`ani_research`／`進階教室` 等）計數。
5. **[生態同步]** 更新 `placement-passport.html`（`COURSE_CATALOG`）、`class-heatmap.html`（`UNITS`）與 `teacher-board.html`（`COURSES`），確保 `av3Slug` 與連結路徑完全一致。
6. **[自動驗收]** 以無頭 Edge 測試新單元與相關頁皆 **0 Console Error、0 斷鏈、0 資訊圖表殘留、GIF 正確載入**，且用 `read_file` 目視檢查實機截圖與 GIF 無破版、無缺字表情符號。
7. **[總站發布]** 執行 `D:\fo01king\antigravity\scripts\sync_web_to_github.ps1` 自動補上總站 `web/index.html` 卡片並推送至 GitHub Pages (`origin/main`)。
