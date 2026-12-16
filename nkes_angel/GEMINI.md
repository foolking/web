# Scratch 教材包快速指令規則（nkes_angel 專屬）

- 當使用者提供 **Scratch 專案網址**（`scratch.mit.edu/projects/...`，可搭配 Google 教學文件連結）並輸入 **`1`**（同一訊息附上 `1` 或下一則回覆 `1` 皆可）時，**一律自動觸發並完整執行 `scratch-teaching-pack` 技能的七階段 SOP**（不需再逐項詢問）：
  1. 抓取 Scratch 專案與原始素材、解析全角色積木並全面除錯重構，打包優化版 `.sb3`。
  2. 製作 1 張高解析總覽資訊圖表 PNG。
  3. 若有附 Google 文件，讀取內容並擷取壓縮各角色對應資訊圖片嵌入網頁；若僅附 Scratch 網址未附文件，則額外新建並排版 1 份含資訊圖表的 Google 教學文件。
  4. 建立純前端離線互動教學網頁（含 480×360 即時模擬舞台、Scratch 彩色積木優化對照、各角色雙軌 SVG 程式流程圖、文件圖片燈箱藝廊、總覽圖表、`.sb3` 下載與除錯測驗）。
  5. 儲存目錄預設為 `D:\fo01king\antigravity\web\nkes_angel\<專案名>\`（若使用者明確指定 `nkes_maker` 或 `fo01king` 則依指定分類存放），完成視覺截圖驗收、補齊首頁卡片並直接執行 `D:\fo01king\antigravity\scripts\sync_web_to_github.ps1` 推送至 GitHub。
