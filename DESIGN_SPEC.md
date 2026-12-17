# 可愛蛙雞風格（Frog-Chicken Hand-drawn EdTech Style）全站設計規範

凡於 `D:\fo01king\antigravity\web\`（含總站、`nkes_angel`、`nkes_maker`、`fo01king` 及所有新建互動教材網頁）建置或更新任何網頁，**一律強制套用本「可愛蛙雞風格」視覺規範**，將剛性的程式邏輯轉化為柔性的手繪藝術，打造溫暖童趣、極度適合 K-12 教育的學習體驗。

---

## 一、核心設計定義（Design Specification）

```yaml
design_specification:
  style_definition:
    core_style: "手繪插畫教育風 (Hand-drawn EdTech Style)"
    visual_tone: "溫暖童趣、具親和力的學習氛圍"
    layout_aesthetic: "中心焦點式構圖 (Center-Focused Layout)"
  color_scheme:
    primary_color:
      name: "程式事件黃"
      hex_code: "#FFD35E"
      usage: "主要 UI 元件與視覺重點，傳遞啟動與活力的感受"
    secondary_color:
      name: "動作邏輯藍"
      hex_code: "#6CA6FD"
      usage: "引導行動的關鍵功能塊，建立專業與技術感的平衡"
    background_color:
      name: "暖和鵝黃"
      hex_code: "#FDF7E1"
      usage: "大面積底色，減輕視覺疲勞並營造溫馨感"
  visual_elements:
    imagery_content: "擬人化水彩質感青蛙角色，配戴雞頭套與皇冠，具備柔和邊緣與手繪筆觸"
    graphic_decoration: "淺藍色方格底紋、模仿 Scratch 邏輯的彩色拼接積木、柔和的元件投影"
    ui_components: "圓角矩形變量框、具備凹凸接口的邏輯控制塊、簡約的功能圖示 (如旗幟、旋轉箭頭)"
  layout_composition:
    composition_logic: "將核心 IP 角色居中，程式積木呈環繞放射狀分佈，創造出動態浮動感"
    alignment_grid: "基於微型方格網格系統 (Grid System)，確保雜而不亂的視覺層次"
  typography_system:
    source: "Google Fonts"
    title_font:
      name: "Noto Sans TC (Bold)"
      style: "粗體無襯線，字距調整 +2%，增加兒童讀物的親切感"
    body_font:
      name: "Noto Sans TC (Regular)"
      style: "標準無襯線，行高 1.6倍，確保程式語法在色塊內清晰易讀"
  atmosphere:
    keywords: ["創造力", "邏輯啟蒙", "溫柔感性"]
    impression: "將剛性的程式邏輯轉化為柔性的手繪藝術，極度適合 K-12 教育科技產品與教材"
```

---

## 二、全站共用視覺資源與引入方式

- **官方蛙雞皇冠 IP 主角插畫**：`web/assets/frog-chicken-mascot.png`
- **全站共用蛙雞風格主題樣式表**：`web/assets/frog-chicken-theme.css`
- **全站共用蛙雞浮動積木與 IP 強化腳本**：`web/assets/frog-chicken-theme.js`（自動載入 `admin-notes.js`）
- **全站共用加密管理員頁籤模組**：`web/assets/admin-notes.js`
  - 每頁自動掛載「`📑 本頁互動教材` ∥ `🔒 管理員筆記（貼圖／文字）`」頁籤列。
  - 管理員解鎖後可直接按 `Ctrl+V` 貼上剪貼簿截圖、拖曳圖片或輸入文字筆記，所有內容以 **PBKDF2-SHA256（120,000 次加鹽雜湊，程式碼零明文帳密）＋ AES-256-GCM 靜態加密** 存放於 `IndexedDB`，並封裝於 **Closed Shadow DOM** 且具備 F12 / DevTools 偵測自動上鎖與加密備份匯出／匯入功能。

新建網頁（依所在層級調整相對路徑 `./assets/`、`../assets/` 或 `../../assets/`）請於 `<head>` 引入：

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/frog-chicken-theme.css">
<script defer src="../../assets/frog-chicken-theme.js"></script>
```

> 即使處於完全離線環境，字型亦會平滑回退至 `"Microsoft JhengHei", "PingFang TC", sans-serif`，且所有底紋、積木介面、SVG 與蛙雞主角圖片皆採本機檔案，維持 100% 離線可用。
