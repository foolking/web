# nkes_angel 互動教學網頁設計規則

凡建立、擴充或重構 `D:\fo01king\antigravity\web\nkes_angel\` 下的所有互動教學網頁（含 Scratch 3.0 互動教室、動畫與分鏡工具、程式演算法教學等），**一律以以下四大方向為核心設計標準**：

## 四大核心設計方向

1. **互動遊戲學習（玩遊戲就學會）**
   - 以遊戲化任務、闖關挑戰、即時操作回饋、計分／經驗值（XP）與勳章成就機制包裝學習目標。
   - 支援「親手觸發原版地雷 → 切換優化版驗證」或實作任務即時判定，讓學生在玩遊戲與除錯中自然內化程式觀念。

2. **程式流程圖**
   - 每個主題或核心角色皆須內建純離線標準 SVG 程式流程圖（推薦雙軌架構：本尊主控軌 ∥ 分身／事件平行軌）。
   - 使用標準流程圖符號：開始／事件膠囊、處理矩形、判斷菱形、子程序雙邊框、迴圈回跳箭頭與結束膠囊。
   - **滑鼠懸停積木泡泡**：每個流程圖節點在滑鼠停留（hover，手機版改點擊）時，以泡泡（tooltip）形式顯示該節點對應的 Scratch 彩色積木（依官方積木分類配色），讓流程圖與實際積木一一對照。

3. **重點整理的資訊圖片**
   - 產出並嵌入至少 1 張高解析度重點整理總覽資訊圖表（PNG），涵蓋知識架構、原版 vs 優化對照、核心公式與黃金法則。
   - 網頁內須支援點擊開啟全螢幕燈箱放大檢視與一鍵下載。

4. **相關參考網頁**
   - 設置「相關參考網頁與延伸資源」區塊，整理原版 Scratch 專案、Google 教學講義、Scratch Wiki 官方指南、參考教學影片與站內關聯教材連結（另開新分頁 `target="_blank" rel="noopener"`）。

## 視覺設計規範（可愛蛙雞手繪教育風）

- **全站統一風格**：一律採用 [DESIGN_SPEC.md](../DESIGN_SPEC.md) 定義之 **「可愛蛙雞風格（Hand-drawn EdTech Style）」**：
  - **配色**：暖和鵝黃背景 `#FDF7E1` 搭配淺藍色微型方格底紋、程式事件黃 `#FFD35E` 為主色、動作邏輯藍 `#6CA6FD` 為輔助色。
  - **版面與 IP 焦點**：中心焦點式構圖，將水彩手繪質感「配戴雞頭套與皇冠的青蛙 IP 角色（`assets/frog-chicken-mascot.png`）」居中，搭配環繞放射狀浮動 Scratch 彩色凹凸積木與圓角變量框。
  - **字型**：Google Fonts `Noto Sans TC`（標題 Bold 字距 `+2%`，內文 Regular 行高 `1.6`），並引入共用主題 `assets/frog-chicken-theme.css` 與 `assets/frog-chicken-theme.js`。
- **加密管理員筆記頁籤**：透過共用 `frog-chicken-theme.js` 自動掛載 `assets/admin-notes.js`，每頁皆具備「本頁互動教材 ∥ 管理員筆記（支援 `Ctrl+V` 直接貼截圖與文字）」雙頁籤，採零明文 PBKDF2 雜湊驗證、AES-256-GCM 靜態加密、Closed Shadow DOM 與 F12 自動上鎖保護。

## 發佈與同步規範

- 所有教材網頁維持純前端離線可用（0 Token、RWD 支援手機與桌機）。
- 新增或修改後，務必同步更新總站 `web/index.html` 與分類首頁 `web/nkes_angel/index.html` 卡片，並執行 `D:\fo01king\antigravity\scripts\sync_web_to_github.ps1` 推送至 GitHub。
