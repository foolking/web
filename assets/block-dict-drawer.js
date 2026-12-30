/* ==========================================================================
   南崁小天使（nkes_angel）全站共用外掛：浮動積木字典抽屜 ＋ 成對迷思急救卡
   - 100% 純前端離線、Shadow DOM 樣式完全隔離、零第三方依賴
   - 12 組小學生最常搞混的 Scratch 3.0 對照積木 ＋ 5 秒即時互動模擬器
   - 依目前課堂網址自動置頂「⭐ 本單元最常考」＋「🙋 問老師前 10 秒自助提問分流卡」
   - 支援兩種模式：全頁內嵌（#nkesBlockDictInlineRoot）與左下角浮動抽屜（Alt+D / Esc）
   ========================================================================== */
(() => {
  'use strict';
  if (window.__NKES_BLOCK_DICT_LOADED__) return;
  window.__NKES_BLOCK_DICT_LOADED__ = true;

  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // 計算從目前頁面到 nkes_angel/ 根目錄的相對前綴（確保各深度連結都有效）
  function getAngelPrefix() {
    const p = decodeURIComponent(location.pathname).replace(/\\/g, '/');
    const idx = p.lastIndexOf('/nkes_angel/');
    if (idx === -1) return './';
    const rest = p.slice(idx + '/nkes_angel/'.length);
    const slashCnt = (rest.match(/\//g) || []).length;
    return slashCnt === 0 ? './' : '../'.repeat(slashCnt);
  }
  const ANGEL_BASE = getAngelPrefix();

  // ==================== 12 組對照積木急救卡資料 ====================
  const CARDS = [
    {
      id: 'set-vs-change',
      cat: 'var', catLabel: '變數資料',
      title: '變數「設為」 vs 「改變」',
      motto: '設為＝歸零重寫；改變＝在原本數字上累加！',
      keywords: ['變數', '分數', '設為', '改變', '加分', '覆蓋', '造型名稱'],
      urlHints: ['變數設為造型名稱', 'hello_scratch', 'game-mechanics', 'scratch-10'],
      leftTitle: '❌ 常見地雷：設為 10',
      leftBlocks: '<div class="b var">變數 <span class="p">分數</span> 設為 <span class="p">10</span></div>',
      rightTitle: '✅ 正確作法：改變 10',
      rightBlocks: '<div class="b var">變數 <span class="p">分數</span> 改變 <span class="p">10</span></div>',
      tip: '綠旗初始化歸零才用「設為 0」；每次吃星星加分、扣血、計數一律要用「改變」！',
      lesson: { label: '變數設為造型名稱', rel: 'hello_scratch/變數設為造型名稱/學生版/變數設為造型名稱.html' },
      simType: 'set_change'
    },
    {
      id: 'bcast-vs-wait',
      cat: 'event', catLabel: '事件分身',
      title: '「廣播訊息」 vs 「廣播並等待」',
      motto: '廣播＝射後不理；並等待＝排隊等對方做完再交棒！',
      keywords: ['廣播', '訊息', '對話', '搶話', '並等待', '同步', '多幕'],
      urlHints: ['廣播應用', 'multi-scene-anim', 'worldmap'],
      leftTitle: '❌ 射後不理：同時搶話',
      leftBlocks: '<div class="b evt">廣播訊息 <span class="p">換B說</span></div><div class="b looks">說出 <span class="p">我也講！</span></div>',
      rightTitle: '✅ 排隊接力：說完才換下一句',
      rightBlocks: '<div class="b evt">廣播訊息 <span class="p">換B說</span> 並等待</div><div class="b looks">說出 <span class="p">輪我接話</span></div>',
      tip: '多角色對話、劇情過場、等待動畫演完才切下一幕，務必用「廣播並等待」，免手算等待秒數！',
      lesson: { label: '廣播應用', rel: 'hello_scratch/廣播應用/學生版/廣播應用.html' },
      simType: 'bcast_wait'
    },
    {
      id: 'hide-vs-delete',
      cat: 'event', catLabel: '事件分身',
      title: '「隱藏」 vs 「刪除此分身」',
      motto: '隱藏＝幽靈還活著佔名額；刪除此分身＝真正回收！',
      keywords: ['分身', '隱藏', '刪除', '300', '煙火', '灑花', '生不出來', '粒子'],
      urlHints: ['灑花', 'clone-magic', 'particles-8in1', '分身排隊'],
      leftTitle: '❌ 只隱藏：幽靈塞爆 300 上限',
      leftBlocks: '<div class="b looks">虛像增加 10</div><div class="b looks">隱藏</div>',
      rightTitle: '✅ 真正回收：永不爆量',
      rightBlocks: '<div class="b looks">虛像增加 10</div><div class="b ctrl">刪除此分身</div>',
      tip: 'Scratch 全場硬上限就是 300 個分身！粒子、子彈、灑花演完一定要放「刪除此分身」。',
      lesson: { label: '灑花粒子特效', rel: '灑花/灑花.html' },
      simType: 'hide_delete'
    },
    {
      id: 'move-vs-glide',
      cat: 'move', catLabel: '移動防抖',
      title: '「移動 10 點」 vs 「滑行 1 秒到」',
      motto: '滑行途中腳本會鎖死；分步移動隨時可閃避碰撞！',
      keywords: ['移動', '滑行', '鎖死', '碰撞', '轉向', '操作', '卡住'],
      urlHints: ['基本移動', 'platform-physics', 'game-mechanics', 'scratch-10'],
      leftTitle: '❌ 滑行：中途完全不能閃避',
      leftBlocks: '<div class="b mot">滑行 <span class="p">1</span> 秒到 x:<span class="p">180</span> y:<span class="p">0</span></div>',
      rightTitle: '✅ 分步移動：每幀皆可偵測轉彎',
      rightBlocks: '<div class="b ctrl">重複直到 碰到邊緣</div><div class="b mot ind">移動 <span class="p">8</span> 點（可隨時轉向）</div>',
      tip: '過場動畫可用「滑行」；但主角操控、閃躲子彈、中途要偵測「碰到牆壁」，請用迴圈＋分步移動！',
      lesson: { label: '基本移動與觸碰偵測', rel: 'hello_scratch/基本移動與觸碰偵測/學生版/基本移動與觸碰偵測.html' },
      simType: 'move_glide'
    },
    {
      id: 'global-vs-local',
      cat: 'var', catLabel: '變數資料',
      title: '「全域變數」 vs 「僅適用此角色（私有）」',
      motto: '全域＝大家共用一張白板；私有＝每個分身各有身分證！',
      keywords: ['全域', '私有', '_id', '身分', '分身', '一起動', '點名'],
      urlHints: ['廣播應用', '分身排隊', '221隻龍龍', '遊戲選單引擎', '賀圖波動文字'],
      leftTitle: '❌ 全域變數：全部共用最後號碼',
      leftBlocks: '<div class="b var">全域 _id ＝ 3（3隻全變3！）</div>',
      rightTitle: '✅ 私有變數：各自保留 1 / 2 / 3',
      rightBlocks: '<div class="b var">私有 _id：#1 / #2 / #3 獨立！</div>',
      tip: '建立分身編號 _id、各分身自己的速度 vy、血量 hp 時，建變數一定要勾「僅適用此角色」！',
      lesson: { label: '分身排隊', rel: 'Nested_loop/分身排隊/學生版/分身排隊.html' },
      simType: 'global_local'
    },
    {
      id: 'bounce-vs-rotstyle',
      cat: 'move', catLabel: '移動防抖',
      title: '「碰到邊緣反彈」 vs 「迴轉方式：左右翻轉」',
      motto: '沒設左右翻轉，角色一撞牆就頭下腳上倒立走路！',
      keywords: ['反彈', '倒立', '上下顛倒', '翻轉', '迴轉方式', '邊緣'],
      urlHints: ['基本移動', '反彈開始鍵', 'scratch-10'],
      leftTitle: '❌ 預設不設限：撞牆立刻倒立',
      leftBlocks: '<div class="b mot">移動 <span class="p">10</span> 點</div><div class="b mot">碰到邊緣就反彈</div>',
      rightTitle: '✅ 先設左右翻轉：優雅回頭',
      rightBlocks: '<div class="b mot">迴轉方式設為 <span class="p">左右翻轉</span></div><div class="b mot">碰到邊緣就反彈</div>',
      tip: '角色初始化必加「迴轉方式設為左右翻轉」，從此跟頭下腳上說掰掰！',
      lesson: { label: '反彈開始鍵', rel: 'cover/反彈開始鍵/學生版/反彈開始鍵.html' },
      simType: 'bounce_rot'
    },
    {
      id: 'two-if-vs-ifelse',
      cat: 'event', catLabel: '事件分身',
      title: '兩個連續「如果」 vs 「如果…那麼…否則」',
      motto: '兩個連續如果會瞬間改回來；二選一開關一定要用如果否則！',
      keywords: ['如果', '否則', '開關', '切換', '按鈕', '造型名稱', '沒反應'],
      urlHints: ['造型名稱當開關', '遊戲選單引擎', '彈簧按鈕'],
      leftTitle: '❌ 連續雙如果：點了立刻又關掉',
      leftBlocks: '<div class="b ctrl">如果 狀態=關 → 切開</div><div class="b ctrl">如果 狀態=開 → 切關！</div>',
      rightTitle: '✅ 如果否則：每次只走一條路',
      rightBlocks: '<div class="b ctrl">如果 狀態=關 → 切開</div><div class="b ctrl">否則 → 切關</div>',
      tip: '切換開關、黑白反轉、兩種模式交替，務必用單一「如果…那麼…否則」，絕不拆成兩個相鄰的「如果」！',
      lesson: { label: '造型名稱當開關', rel: 'hello_scratch/造型名稱當開關/學生版/造型名稱當開關.html' },
      simType: 'if_ifelse'
    },
    {
      id: 'storm-vs-throttle',
      cat: 'event', catLabel: '事件分身',
      title: '無限迴圈狂建分身 vs 「等待 0.08 秒」節流',
      motto: '重複無限次每秒跑 30 幀，不加等待 10 秒就撞爆上限！',
      keywords: ['風暴', '節流', '等待', '卡頓', '重複無限次', '分身', '連發'],
      urlHints: ['灑花', 'clone-magic', 'particles-8in1'],
      leftTitle: '❌ 無節流：擠成一團秒撞上限',
      leftBlocks: '<div class="b ctrl">重複無限次</div><div class="b ctrl ind">建立 <span class="p">自己</span> 的分身</div>',
      rightTitle: '✅ 節流閥：均勻連發超流暢',
      rightBlocks: '<div class="b ctrl">重複無限次</div><div class="b ctrl ind">建立分身 ＋ 等待 <span class="p">0.08</span> 秒</div>',
      tip: '在重複無限次裡發射子彈或粒子時，加上「等待 0.05～0.15 秒」即可節流，畫面更美更不卡！',
      lesson: { label: '九大分身粒子特效', rel: 'clone-magic/index.html' },
      simType: 'storm_throttle'
    },
    {
      id: 'float-eq-vs-flag',
      cat: 'loop', catLabel: '迴圈數學',
      title: '「重複直到 x座標 = 0」 vs 「旗標 / 範圍判斷」',
      motto: '移動常帶小數，精準等於 0 容易一跨跳過永遠停不下來！',
      keywords: ['浮點', '小數', '重複直到', '停不下來', '旗標', '旋渦', '等於'],
      urlHints: ['旋渦吸入'],
      leftTitle: '❌ 精準等於：-1.5 跳到 +2.0 錯過 0',
      leftBlocks: '<div class="b ctrl">重複直到 <span class="h">x 座標 = 0</span></div>',
      rightTitle: '✅ 範圍判斷：只要 >= 0 立刻剎車',
      rightBlocks: '<div class="b ctrl">重複直到 <span class="h">x 座標 &gt; -2</span>（或旗標=0）</div>',
      tip: '判斷座標、計時器或縮小尺寸時，改用「> / <」區間或布林狀態旗標，徹底告別無窮迴圈！',
      lesson: { label: '旋渦吸入', rel: 'hello_scratch/旋渦吸入/學生版/旋渦吸入.html' },
      simType: 'float_flag'
    },
    {
      id: 'jitter-vs-threshold',
      cat: 'move', catLabel: '移動防抖',
      title: '「距離 > 5 走 10 步」 vs 「門檻 ≥ 步長防抖」',
      motto: '防抖黃金不等式：停步門檻一定要 ≥ 單步移動點數！',
      keywords: ['抖動', '發抖', '抽搐', '滑鼠跟隨', '距離', '門檻', '防抖'],
      urlHints: ['基本移動'],
      leftTitle: '❌ 門檻 5 < 步長 10：瘋狂抽搐',
      leftBlocks: '<div class="b ctrl">如果 距離 &gt; <span class="p">5</span> → 移動 <span class="p">10</span> 點</div>',
      rightTitle: '✅ 門檻 12 ≥ 步長 10：平穩停住',
      rightBlocks: '<div class="b ctrl">如果 距離 &gt; <span class="p">12</span> → 移動 <span class="p">10</span> 點</div>',
      tip: '只要一步跨得比停步半徑大，就會跨過滑鼠又回頭狂抖；加大門檻或改走「距離 ÷ 6」立即根治！',
      lesson: { label: '基本移動與觸碰偵測', rel: 'hello_scratch/基本移動與觸碰偵測/學生版/基本移動與觸碰偵測.html' },
      simType: 'jitter_fix'
    },
    {
      id: 'nested-add-vs-mul',
      cat: 'loop', catLabel: '迴圈數學',
      title: '巢狀迴圈「加法誤解 (3+4)」 vs 「乘法排陣 (3×4)」',
      motto: '外層管「幾排」、內層管「每排幾個」，總數一律是相乘！',
      keywords: ['巢狀', '迴圈', '重複', '乘法', '排隊', '矩陣', '221'],
      urlHints: ['Nested_loop', '分身排隊', '221隻龍龍', '漸層調色盤', '飄揚地毯'],
      leftTitle: '❌ 常見誤解：以為 3 + 4 = 7 個',
      leftBlocks: '<div class="b ctrl">外層 3 次 ＋ 內層 4 次 ＝ 7？（錯！）</div>',
      rightTitle: '✅ 真實執行：3 排 × 4 格 ＝ 12 個',
      rightBlocks: '<div class="b ctrl">重複 <span class="p">3</span> 次</div><div class="b ctrl ind">重複 <span class="p">4</span> 次 → 建分身</div>',
      tip: '內層會在外層「每跑 1 次」就完整重新跑完 1 輪！所以 17 列 × 13 欄才會出現 221 隻龍龍。',
      lesson: { label: '221隻龍龍', rel: 'Nested_loop/221隻龍龍/學生版/221隻龍龍.html' },
      simType: 'nested_mul'
    },
    {
      id: 'linear-vs-lerp',
      cat: 'loop', catLabel: '迴圈數學',
      title: '「等速移動」 vs 「平滑趨近 (目標 - x) ÷ 5」',
      motto: '每幀只走剩餘距離的 1/5，自然產生先快後慢的絲滑煞車！',
      keywords: ['平滑', '緩動', '趨近', '視差', '手感', '動畫', '攝影機', 'sin'],
      urlHints: ['cover', 'sin', 'camera-movement', 'cinema-camera', 'intro-outro', '彈性對照平滑', '風景視差'],
      leftTitle: '📏 等速直線：撞點急煞較生硬',
      leftBlocks: '<div class="b mot">x 改變 <span class="p">6</span>（每步固定不變）</div>',
      rightTitle: '✨ 平滑趨近：遊戲級優雅緩動',
      rightBlocks: '<div class="b mot">x 改變 <span class="op">(目標x - x座標) ÷ 5</span></div>',
      tip: '除數越小追得越快（如 ÷3）、除數越大越柔和慢速（如 ÷10），視差背景就是靠不同除數拉出立體景深！',
      lesson: { label: '彈性對照平滑', rel: 'cover/彈性對照平滑/學生版/彈性對照平滑.html' },
      simType: 'linear_lerp'
    }
  ];

  const SYMPTOMS = [
    { label: '😵 角色靠近滑鼠一直發抖抽搐', cardId: 'jitter-vs-threshold', text: '角色跟隨滑鼠時一直來回抽搐抖動' },
    { label: '📢 送出廣播後，分身跟本尊全部一起動', cardId: 'global-vs-local', text: '送出廣播後全部角色／分身都一起反應' },
    { label: '🎆 煙火／粒子玩幾秒就生不出分身', cardId: 'hide-vs-delete', text: '分身跑到一半就突然再也生不出來' },
    { label: '🔢 吃到寶物分數沒有累加，一直停在同一個數字', cardId: 'set-vs-change', text: '得分變數沒有累加一直被覆蓋' },
    { label: '🙃 角色撞到邊緣反彈後頭下腳上倒立了', cardId: 'bounce-vs-rotstyle', text: '角色碰到邊緣反彈後變上下顛倒' },
    { label: '🔘 點擊按鈕開關沒反應，好像閃一下又關掉', cardId: 'two-if-vs-ifelse', text: '按鈕開關點擊後無法正常切換狀態' }
  ];

  const CARD_MYTH_MAP = {
    'set-vs-change': 'M-VAR-OVERWRITE',
    'bcast-vs-wait': 'M-BCAST-NOWAIT',
    'hide-vs-delete': 'M-CLONE-LEAK',
    'move-vs-glide': 'M-STEP-JITTER',
    'global-vs-local': 'M-CLONE-NO-ID',
    'bounce-vs-rotstyle': 'M-STEP-JITTER',
    'two-if-vs-ifelse': 'M-STATE-TOGGLE',
    'storm-vs-throttle': 'M-CLONE-LEAK',
    'float-eq-vs-flag': 'M-FLOAT-EQ',
    'jitter-vs-threshold': 'M-STEP-JITTER',
    'nested-add-vs-mul': 'M-NESTED-ADD',
    'linear-vs-lerp': 'M-LERP-CONST'
  };

  // 依網址判斷本頁最常考的對照卡 ID
  function getContextPriorityIds() {
    const p = decodeURIComponent(location.pathname);
    const hits = [];
    CARDS.forEach(c => {
      if (c.urlHints.some(h => p.includes(h))) hits.push(c.id);
    });
    return hits.slice(0, 3);
  }
  const PRIORITY_IDS = getContextPriorityIds();

  // ==================== 樣式（Shadow DOM 完全隔離） ====================
  const STYLE_TEXT = `
    :host { all: initial; font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif; }
    * { box-sizing: border-box; }

    /* 左下角浮動啟動鈕 */
    .fab-wrap {
      position: fixed; left: 16px; bottom: 16px; z-index: 99980;
      display: flex; align-items: center; gap: 6px;
    }
    .fab-btn {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 10px 16px; border-radius: 999px;
      background: linear-gradient(135deg, #FEF3C7 0%, #FDE047 100%);
      color: #1E293B; border: 2.5px solid #1E293B;
      font-weight: 900; font-size: 14px; font-family: inherit;
      cursor: pointer; box-shadow: 0 4px 0 #1E293B, 0 8px 20px rgba(0,0,0,0.18);
      transition: transform .14s ease, box-shadow .14s ease;
    }
    .fab-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 0 #1E293B, 0 10px 24px rgba(0,0,0,0.22); }
    .fab-btn.mini { padding: 10px 12px; }
    .fab-btn.mini .fab-txt { display: none; }
    .fab-min {
      width: 26px; height: 26px; border-radius: 50%; border: 2px solid #334155;
      background: #fff; color: #334155; font-weight: 900; font-size: 12px;
      cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 0 #334155;
    }

    /* 遮罩與滑出抽屜 */
    .backdrop {
      position: fixed; inset: 0; z-index: 99985;
      background: rgba(15, 23, 42, 0.48); backdrop-filter: blur(2px);
      opacity: 0; pointer-events: none; transition: opacity .2s ease;
    }
    .backdrop.open { opacity: 1; pointer-events: auto; }

    .drawer {
      position: fixed; top: 0; left: 0; bottom: 0; z-index: 99990;
      width: min(560px, 95vw); background: #FDF7E1;
      border-right: 3px solid #1E293B; box-shadow: 12px 0 36px rgba(15,23,42,0.25);
      display: flex; flex-direction: column;
      transform: translateX(-105%); transition: transform .24s cubic-bezier(.22,.61,.36,1);
    }
    .drawer.open { transform: translateX(0); }

    .drawer-head {
      background: linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%);
      border-bottom: 2.5px dashed #D97706; padding: 14px 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .drawer-head h2 { margin: 0; font-size: 1.08rem; font-weight: 900; color: #1E293B; }
    .drawer-head p { margin: 2px 0 0; font-size: 0.78rem; color: #78350F; font-weight: 700; }
    .close-btn {
      width: 34px; height: 34px; border-radius: 50%; border: 2px solid #1E293B;
      background: #fff; color: #1E293B; font-weight: 900; font-size: 16px;
      cursor: pointer; flex-shrink: 0;
    }
    .close-btn:hover { background: #FEE2E2; color: #DC2626; }

    .drawer-body { flex: 1; overflow-y: auto; padding: 14px 16px 24px; }

    /* 全頁內嵌容器模式 */
    .inline-shell { width: 100%; }
    .inline-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(460px, 1fr)); gap: 16px; }
    @media (max-width: 560px) { .inline-grid { grid-template-columns: 1fr; } }

    /* 分頁與搜尋列 */
    .tabs { display: flex; gap: 8px; margin-bottom: 12px; }
    .tab-btn {
      flex: 1; padding: 9px 12px; border-radius: 12px; border: 2px solid #CBD5E1;
      background: #fff; color: #1E293B; font-weight: 900; font-size: 0.88rem;
      cursor: pointer; font-family: inherit;
    }
    .tab-btn.active { background: #2563EB; color: #fff; border-color: #1E3A8A; box-shadow: 0 2px 0 #1E3A8A; }

    .ctrl-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
    .search-in {
      flex: 1 1 200px; padding: 9px 13px; border-radius: 12px;
      border: 2px solid #334155; background: #fff; color: #1E293B;
      font-size: 0.88rem; font-weight: 700; font-family: inherit;
    }
    .search-in:focus { outline: none; border-color: #2563EB; box-shadow: 0 0 0 3px rgba(37,99,235,0.16); }

    .cat-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
    .cat-chip {
      padding: 5px 12px; border-radius: 999px; border: 1.5px solid #CBD5E1;
      background: #fff; color: #334155; font-size: 0.78rem; font-weight: 800;
      cursor: pointer; font-family: inherit;
    }
    .cat-chip.active { background: #FDE047; border-color: #1E293B; color: #1E293B; }

    /* 對照卡片 */
    .cards-stack { display: flex; flex-direction: column; gap: 14px; }
    .d-card {
      background: #fff; border: 2px solid #334155; border-radius: 16px;
      overflow: hidden; box-shadow: 0 4px 14px rgba(30,41,59,0.08);
    }
    .d-card.priority { border-color: #D97706; box-shadow: 0 0 0 2.5px rgba(245,158,11,0.3); }
    .d-card.flash { animation: cardFlash 1.2s ease; }
    @keyframes cardFlash {
      0%, 100% { box-shadow: 0 0 0 0 rgba(37,99,235,0); }
      30% { box-shadow: 0 0 0 6px rgba(37,99,235,0.45); }
    }

    .d-head {
      background: #F8FAFC; border-bottom: 1.5px solid #E2E8F0;
      padding: 10px 14px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
    }
    .d-title { font-weight: 900; font-size: 0.96rem; color: #1E293B; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .d-badge { font-size: 0.7rem; font-weight: 900; padding: 2px 8px; border-radius: 999px; background: #DBEAFE; color: #1E40AF; }
    .d-pri { font-size: 0.7rem; font-weight: 900; padding: 2px 8px; border-radius: 999px; background: #FEF3C7; color: #92400E; border: 1px solid #F59E0B; }

    .d-body { padding: 12px 14px; }
    .motto {
      background: #FFFBEB; border-left: 4px solid #F59E0B; border-radius: 8px;
      padding: 7px 10px; font-size: 0.84rem; font-weight: 900; color: #78350F; margin-bottom: 10px;
    }

    .vs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
    @media (max-width: 460px) { .vs-grid { grid-template-columns: 1fr; } }
    .vs-col { border-radius: 10px; padding: 8px 10px; border: 1.5px solid #CBD5E1; }
    .vs-col.bad { background: #FEF2F2; border-color: #FCA5A5; }
    .vs-col.good { background: #F0FDF4; border-color: #86EFAC; }
    .vs-lbl { font-size: 0.76rem; font-weight: 900; margin-bottom: 6px; color: #1E293B; }

    /* Scratch 3.0 CSS 積木 */
    .b {
      display: inline-flex; align-items: center; flex-wrap: wrap; gap: 4px;
      padding: 4px 8px; border-radius: 7px; font-size: 0.76rem; font-weight: 800;
      color: #fff; margin: 2px 0; box-shadow: inset 0 -2px 0 rgba(0,0,0,0.2);
      max-width: 100%;
    }
    .b.var { background: #C2410C; }
    .b.evt { background: #D97706; }
    .b.ctrl { background: #EA580C; }
    .b.mot { background: #2563EB; }
    .b.looks { background: #7C3AED; }
    .b.ind { margin-left: 12px; }
    .p { background: #fff; color: #1E293B; border-radius: 999px; padding: 0 6px; font-size: 0.72rem; font-weight: 900; }
    .h, .op { background: #16A34A; color: #fff; border-radius: 999px; padding: 0 7px; font-size: 0.72rem; }

    /* 5 秒互動模擬區 */
    .sim-box {
      background: #F8FAFC; border: 1.5px dashed #94A3B8; border-radius: 12px;
      padding: 10px; margin-bottom: 8px;
    }
    .sim-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
    .sim-lbl { font-size: 0.76rem; font-weight: 900; color: #1E3A8A; }
    .sim-btn {
      padding: 5px 12px; border-radius: 999px; border: 1.5px solid #1E40AF;
      background: #2563EB; color: #fff; font-weight: 900; font-size: 0.76rem;
      cursor: pointer; font-family: inherit;
    }
    .sim-btn:hover { background: #1D4ED8; }
    .sim-btn.sec { background: #fff; color: #334155; border-color: #94A3B8; }
    .sim-stage {
      display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
      font-size: 0.78rem; font-weight: 800;
    }
    .sim-pane {
      background: #fff; border: 1.5px solid #CBD5E1; border-radius: 8px;
      padding: 8px; min-height: 58px; position: relative; overflow: hidden;
    }
    .sim-pane.bad { border-color: #FCA5A5; }
    .sim-pane.good { border-color: #86EFAC; }
    .sim-val { font-size: 1.15rem; font-weight: 900; margin-top: 2px; }
    .sim-track { position: relative; height: 28px; background: #F1F5F9; border-radius: 6px; margin-top: 4px; overflow: hidden; }
    .sim-dot {
      position: absolute; top: 4px; left: 4px; width: 20px; height: 20px;
      border-radius: 50%; display: flex; align-items: center; justify-content: center;
      font-size: 13px; transition: left .28s ease, transform .28s ease;
    }
    .mgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3px; margin-top: 4px; }
    .mcell { height: 14px; border-radius: 3px; background: #E2E8F0; transition: background .15s ease; }
    .mcell.on { background: #16A34A; }

    .d-foot {
      display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
      font-size: 0.78rem; color: #475569; font-weight: 700;
    }
    .d-link {
      color: #1D4ED8; font-weight: 900; text-decoration: none;
      background: #EFF6FF; border: 1px solid #93C5FD; padding: 3px 10px; border-radius: 999px;
      white-space: nowrap;
    }
    .d-link:hover { background: #2563EB; color: #fff; }

    /* 問老師前急救分頁 */
    .triage-card {
      background: #fff; border: 2px solid #334155; border-radius: 16px; padding: 14px;
      margin-bottom: 12px;
    }
    .triage-card h3 { margin: 0 0 8px; font-size: 0.96rem; color: #1E3A8A; }
    .sym-list { display: grid; gap: 7px; }
    .sym-btn {
      text-align: left; padding: 9px 12px; border-radius: 10px; border: 1.5px solid #CBD5E1;
      background: #F8FAFC; color: #1E293B; font-weight: 800; font-size: 0.84rem;
      cursor: pointer; font-family: inherit; display: flex; justify-content: space-between; align-items: center;
    }
    .sym-btn:hover { border-color: #2563EB; background: #EFF6FF; }
    .chk-row { display: flex; align-items: center; gap: 8px; margin: 6px 0; font-size: 0.84rem; font-weight: 800; color: #1E293B; cursor: pointer; }
    .ask-box {
      width: 100%; min-height: 76px; border: 2px solid #CBD5E1; border-radius: 10px;
      padding: 8px 10px; font-family: inherit; font-size: 0.84rem; font-weight: 700;
      color: #1E293B; background: #FFFBEB; margin-top: 8px;
    }
    .copy-ok { font-size: 0.8rem; font-weight: 900; color: #15803D; margin-left: 8px; }
  `;

  // ==================== 建立 5 秒即時互動模擬器 ====================
  function initCardSimulator(cardEl, card) {
    const host = cardEl.querySelector('.sim-box');
    if (!host) return;
    const t = card.simType;

    if (t === 'set_change') {
      let sLeft = 0, sRight = 0, clicks = 0;
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：連按吃星星看看分數怎麼變！</span>
          <div>
            <button type="button" class="sim-btn" data-act="go">⭐ 吃 1 顆星星 (+10)</button>
            <button type="button" class="sim-btn sec" data-act="rst">歸零</button>
          </div>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">設為 10（已吃 <span data-k="c">0</span> 顆）<div class="sim-val" style="color:#DC2626;" data-k="l">0 分</div></div>
          <div class="sim-pane good">改變 10（已吃 <span data-k="c2">0</span> 顆）<div class="sim-val" style="color:#15803D;" data-k="r">0 分</div></div>
        </div>`;
      const paint = () => {
        host.querySelector('[data-k="c"]').textContent = clicks;
        host.querySelector('[data-k="c2"]').textContent = clicks;
        host.querySelector('[data-k="l"]').textContent = sLeft + ' 分' + (clicks >= 2 ? ' (卡住!)' : '');
        host.querySelector('[data-k="r"]').textContent = sRight + ' 分';
      };
      host.querySelector('[data-act="go"]').addEventListener('click', () => { clicks++; sLeft = 10; sRight += 10; paint(); });
      host.querySelector('[data-act="rst"]').addEventListener('click', () => { clicks = 0; sLeft = 0; sRight = 0; paint(); });
    }
    else if (t === 'bcast_wait') {
      let timer = null;
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：按下開始對話看誰搶話！</span>
          <button type="button" class="sim-btn" data-act="go">▶ 開始對話</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">廣播（不等待）<div data-k="l" style="margin-top:4px;color:#475569;">按按鈕看結果</div></div>
          <div class="sim-pane good">廣播並等待<div data-k="r" style="margin-top:4px;color:#475569;">按按鈕看結果</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        clearTimeout(timer);
        host.querySelector('[data-k="l"]').innerHTML = '<span style="color:#DC2626;">A+B 同時喊：「你好！」「我好！」💥 搶話撞車</span>';
        host.querySelector('[data-k="r"]').innerHTML = '<span style="color:#2563EB;">Step 1：B 先說「你好！」（A 乖乖等）</span>';
        timer = setTimeout(() => {
          host.querySelector('[data-k="r"]').innerHTML = '<span style="color:#15803D;">Step 2：B 說完 → A 才接「輪我囉！」✅</span>';
        }, 700);
      });
    }
    else if (t === 'hide_delete') {
      let ghosts = 0, alive = 0;
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：連按發射看 300 分身上限！</span>
          <div>
            <button type="button" class="sim-btn" data-act="go">🎆 發射 60 顆粒子</button>
            <button type="button" class="sim-btn sec" data-act="rst">重置</button>
          </div>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">只隱藏（幽靈累積）<div class="sim-val" style="color:#DC2626;" data-k="l">0 / 300</div></div>
          <div class="sim-pane good">刪除此分身（回收）<div class="sim-val" style="color:#15803D;" data-k="r">0 / 300</div></div>
        </div>`;
      const paint = () => {
        host.querySelector('[data-k="l"]').textContent = ghosts >= 300 ? '300 / 300 💥 爆量卡死！' : `${ghosts} / 300`;
        host.querySelector('[data-k="r"]').textContent = `${alive} / 300 ✅ 健康回收`;
      };
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        ghosts = Math.min(300, ghosts + 60);
        alive = 12;
        paint();
        setTimeout(() => { alive = 0; paint(); }, 550);
      });
      host.querySelector('[data-act="rst"]').addEventListener('click', () => { ghosts = 0; alive = 0; paint(); });
    }
    else if (t === 'move_glide') {
      let stateTxt = 'ready';
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：按出發再按閃避！</span>
          <div>
            <button type="button" class="sim-btn" data-act="go">▶ 出發＋中途閃避</button>
          </div>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">滑行 1 秒（鎖死）<div class="sim-track"><div class="sim-dot" data-k="l" style="background:#FEE2E2;">🐱</div></div><div data-k="lt" style="font-size:0.72rem;color:#DC2626;margin-top:3px;">待命</div></div>
          <div class="sim-pane good">分步移動（可閃避）<div class="sim-track"><div class="sim-dot" data-k="r" style="background:#DCFCE7;">🐱</div></div><div data-k="rt" style="font-size:0.72rem;color:#15803D;margin-top:3px;">待命</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        const dl = host.querySelector('[data-k="l"]'), dr = host.querySelector('[data-k="r"]');
        dl.style.left = '4px'; dr.style.left = '4px'; dr.style.transform = 'translateY(0)';
        setTimeout(() => {
          dl.style.left = '78%';
          dr.style.left = '45%'; dr.style.transform = 'translateY(-6px) scale(1.1)';
          host.querySelector('[data-k="lt"]').textContent = '❌ 按閃避無效！硬衝撞牆';
          host.querySelector('[data-k="rt"]').textContent = '✅ 中途成功閃避轉向！';
        }, 60);
      });
    }
    else if (t === 'global_local') {
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：廣播點名「#2 號舉手」！</span>
          <button type="button" class="sim-btn" data-act="go">📢 點名 #2 舉手</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">全域 _id（全部變 3）<div data-k="l" style="margin-top:6px;">🐱(3) 🐱(3) 🐱(3)</div></div>
          <div class="sim-pane good">私有 _id（獨立編號）<div data-k="r" style="margin-top:6px;">🐱(1) 🐱(2) 🐱(3)</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        host.querySelector('[data-k="l"]').innerHTML = '<span style="color:#DC2626;">❌ 無人舉手或全體暴動（大家都是 3）</span>';
        host.querySelector('[data-k="r"]').innerHTML = '🐱(1) <strong style="color:#15803D;background:#DCFCE7;padding:2px 6px;border-radius:6px;">🙋‍♂️ 🐱(2) 有！</strong> 🐱(3)';
      });
    }
    else if (t === 'bounce_rot') {
      let flipped = false;
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：點一下看撞牆反彈姿勢！</span>
          <button type="button" class="sim-btn" data-act="go">▶ 撞牆反彈</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">預設不設限<div class="sim-track"><div class="sim-dot" data-k="l">🐱</div></div><div data-k="lt" style="font-size:0.72rem;color:#DC2626;">面向右</div></div>
          <div class="sim-pane good">左右翻轉<div class="sim-track"><div class="sim-dot" data-k="r">🐱</div></div><div data-k="rt" style="font-size:0.72rem;color:#15803D;">面向右</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        flipped = !flipped;
        const dl = host.querySelector('[data-k="l"]'), dr = host.querySelector('[data-k="r"]');
        dl.style.left = flipped ? '72%' : '8px';
        dl.style.transform = flipped ? 'rotate(180deg)' : 'rotate(0deg)';
        dr.style.left = flipped ? '72%' : '8px';
        dr.style.transform = flipped ? 'scaleX(-1)' : 'scaleX(1)';
        host.querySelector('[data-k="lt"]').textContent = flipped ? '❌ 頭下腳上倒立走路！' : '面向右';
        host.querySelector('[data-k="rt"]').textContent = flipped ? '✅ 優雅水平向左走！' : '面向右';
      });
    }
    else if (t === 'if_ifelse') {
      let on = false;
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：點擊按鈕切換燈泡開關！</span>
          <button type="button" class="sim-btn" data-act="go">🔘 點擊開關</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">雙連續如果<div class="sim-val" data-k="l" style="color:#64748B;">🌑 關燈</div></div>
          <div class="sim-pane good">如果…否則<div class="sim-val" data-k="r" style="color:#64748B;">🌑 關燈</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        on = !on;
        const l = host.querySelector('[data-k="l"]'), r = host.querySelector('[data-k="r"]');
        l.textContent = '💡 剛亮…'; l.style.color = '#D97706';
        setTimeout(() => { l.textContent = '🌑 又立刻變關！❌'; l.style.color = '#DC2626'; }, 200);
        r.textContent = on ? '💡 穩定開燈 ✅' : '🌑 穩定關燈 ✅';
        r.style.color = on ? '#15803D' : '#334155';
      });
    }
    else if (t === 'storm_throttle') {
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：比較 1 秒內的發射數量！</span>
          <button type="button" class="sim-btn" data-act="go">▶ 啟動發射器</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">無等待（每幀狂噴）<div class="sim-val" style="color:#DC2626;" data-k="l">待機</div></div>
          <div class="sim-pane good">等待 0.08 秒節流<div class="sim-val" style="color:#15803D;" data-k="r">待機</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        host.querySelector('[data-k="l"]').textContent = '💥 30 顆擠成一坨！';
        host.querySelector('[data-k="r"]').textContent = '✨ 12 顆等距連發 ✅';
      });
    }
    else if (t === 'float_flag') {
      let step = 0;
      const vals = [-5.0, -1.5, 2.0, 5.5];
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：從 x = -5 每次 +3.5！</span>
          <button type="button" class="sim-btn" data-act="go">▶ 執行一步 (+3.5)</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">重複直到 x = 0<div class="sim-val" style="color:#DC2626;" data-k="l">x = -5.0</div></div>
          <div class="sim-pane good">重複直到 x ≥ 0<div class="sim-val" style="color:#15803D;" data-k="r">x = -5.0</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        step = (step + 1) % vals.length;
        const v = vals[step];
        host.querySelector('[data-k="l"]').textContent = v > 0 ? `x = +${v} ❌ 錯過 0 停不下來` : `x = ${v}`;
        host.querySelector('[data-k="r"]').textContent = v >= 0 ? `x = +${v} ✅ 精準剎車！` : `x = ${v}`;
      });
    }
    else if (t === 'jitter_fix') {
      let tick = 0, iv = null;
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：讓貓咪靠近中間目標點！</span>
          <button type="button" class="sim-btn" data-act="go">▶ 開始靠近</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">門檻 5 &lt; 步長 10<div class="sim-track"><div class="sim-dot" data-k="l" style="left:42%;">🐱</div></div><div data-k="lt" style="font-size:0.72rem;color:#DC2626;">待命</div></div>
          <div class="sim-pane good">門檻 12 ≥ 步長 10<div class="sim-track"><div class="sim-dot" data-k="r" style="left:42%;">🐱</div></div><div data-k="rt" style="font-size:0.72rem;color:#15803D;">待命</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        clearInterval(iv); tick = 0;
        const dl = host.querySelector('[data-k="l"]'), dr = host.querySelector('[data-k="r"]');
        dr.style.left = '48%';
        host.querySelector('[data-k="rt"]').textContent = '✅ 穩穩停住不抖動！';
        host.querySelector('[data-k="lt"]').textContent = '❌ 跨過頭左右狂抖！';
        iv = setInterval(() => {
          tick++;
          dl.style.left = tick % 2 === 0 ? '36%' : '58%';
          if (tick >= 8) clearInterval(iv);
        }, 160);
      });
    }
    else if (t === 'nested_mul') {
      let iv = null;
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：逐格展開 3 排 × 4 格！</span>
          <button type="button" class="sim-btn" data-act="go">▶ 動畫展開</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">誤以為加法<div class="sim-val" style="color:#DC2626;">3 + 4 = 7 ❌</div></div>
          <div class="sim-pane good">真實乘法（<span data-k="cnt">0</span> / 12）<div class="mgrid">${Array.from({length:12}, (_,i)=>`<div class="mcell" data-ci="${i}"></div>`).join('')}</div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        clearInterval(iv);
        const cells = host.querySelectorAll('.mcell');
        cells.forEach(c => c.classList.remove('on'));
        let idx = 0;
        iv = setInterval(() => {
          if (idx < 12) {
            cells[idx].classList.add('on');
            idx++;
            host.querySelector('[data-k="cnt"]').textContent = idx;
          } else {
            clearInterval(iv);
          }
        }, 90);
      });
    }
    else if (t === 'linear_lerp') {
      let toggle = false;
      host.innerHTML = `
        <div class="sim-top">
          <span class="sim-lbl">⚡ 5 秒實測：雙球同起跑比手感！</span>
          <button type="button" class="sim-btn" data-act="go">🏁 雙軌起跑</button>
        </div>
        <div class="sim-stage">
          <div class="sim-pane bad">等速移動（生硬急煞）<div class="sim-track"><div class="sim-dot" data-k="l" style="transition:left .7s linear;">🔵</div></div></div>
          <div class="sim-pane good">平滑趨近 ÷5（絲滑煞停）<div class="sim-track"><div class="sim-dot" data-k="r" style="transition:left .9s cubic-bezier(.16,1,.3,1);">🟣</div></div></div>
        </div>`;
      host.querySelector('[data-act="go"]').addEventListener('click', () => {
        toggle = !toggle;
        host.querySelector('[data-k="l"]').style.left = toggle ? '78%' : '4px';
        host.querySelector('[data-k="r"]').style.left = toggle ? '78%' : '4px';
      });
    }
  }

  // ==================== 核心介面渲染器（抽屜與全頁共用） ====================
  function buildContentDOM(rootContainer, isInline) {
    let activeTab = 'dict'; // 'dict' | 'triage'
    let activeCat = 'all';
    let query = '';
    let selectedSymptom = SYMPTOMS[0].text;
    const checks = [false, false, false];

    const shell = document.createElement('div');
    shell.className = isInline ? 'inline-shell' : '';
    shell.innerHTML = `
      <div class="tabs">
        <button type="button" class="tab-btn active" data-t="dict">📖 12 組對照積木急救卡</button>
        <button type="button" class="tab-btn" data-t="triage">🙋 問老師前 10 秒急救</button>
      </div>
      <div data-pane="dict">
        <div class="ctrl-bar">
          <input type="search" class="search-in" placeholder="🔍 搜關鍵字：分身、廣播、抖動、設為、倒立、300…" aria-label="搜尋對照積木">
        </div>
        <div class="cat-row">
          <button type="button" class="cat-chip active" data-c="all">全部 (12)</button>
          <button type="button" class="cat-chip" data-c="var">變數資料</button>
          <button type="button" class="cat-chip" data-c="event">事件分身</button>
          <button type="button" class="cat-chip" data-c="move">移動防抖</button>
          <button type="button" class="cat-chip" data-c="loop">迴圈數學</button>
        </div>
        <div class="${isInline ? 'inline-grid' : 'cards-stack'}" data-cards-host></div>
      </div>
      <div data-pane="triage" style="display:none;">
        <div class="triage-card">
          <h3>步驟 1：你的作品遇到哪種症狀？（點一下直接跳對應急救卡）</h3>
          <div class="sym-list">
            ${SYMPTOMS.map((s, idx) => `<button type="button" class="sym-btn" data-sym="${idx}"><span>${esc(s.label)}</span><span style="color:#2563EB;">👉 看解法</span></button>`).join('')}
          </div>
        </div>
        <div class="triage-card">
          <h3>步驟 2：舉手前 10 秒三項自檢</h3>
          <label class="chk-row"><input type="checkbox" data-chk="0"> 積木最上方有接「當綠旗被點擊／當收到訊息／當分身產生」帽子？</label>
          <label class="chk-row"><input type="checkbox" data-chk="1"> 啟動時有做初始化（定位 x,y、顯示、尺寸 100%、分數歸零）？</label>
          <label class="chk-row"><input type="checkbox" data-chk="2"> 分身專用的 _id 或速度變數，有勾選「僅適用此角色（私有）」？</label>
        </div>
        <div class="triage-card">
          <h3>步驟 3：還是卡關？用這句精準提問小抄問老師！</h3>
          <textarea class="ask-box" data-ask-box readonly></textarea>
          <div style="margin-top:8px;display:flex;align-items:center;">
            <button type="button" class="sim-btn" data-copy-ask>📋 複製提問句型</button>
            <span class="copy-ok" data-copy-msg></span>
          </div>
        </div>
      </div>
    `;
    rootContainer.appendChild(shell);

    const cardsHost = shell.querySelector('[data-cards-host]');
    const searchIn = shell.querySelector('.search-in');
    const askBox = shell.querySelector('[data-ask-box]');

    function updateAskScript() {
      const doneList = ['事件帽子連接', '啟動初始化', '私有變數設定'].filter((_, i) => checks[i]);
      const checkedTxt = doneList.length ? `我已經先檢查過「${doneList.join('、')}」` : '我剛查完積木字典急救卡';
      const pageName = document.title.split('｜')[0].trim() || '這個單元';
      askBox.value = `老師，我在做《${pageName}》時遇到【${selectedSymptom}】的問題，${checkedTxt}，但還是沒解決，想請老師幫忙看一下！`;
    }
    updateAskScript();

    function renderCards(focusCardId = null) {
      const q = query.trim().toLowerCase();
      let list = CARDS.filter(c => {
        if (activeCat !== 'all' && c.cat !== activeCat) return false;
        if (!q) return true;
        return c.title.toLowerCase().includes(q)
          || c.motto.toLowerCase().includes(q)
          || c.tip.toLowerCase().includes(q)
          || c.keywords.some(k => k.toLowerCase().includes(q));
      });

      // 依目前課堂情境智慧置頂
      list.sort((a, b) => {
        const pa = PRIORITY_IDS.includes(a.id) ? 0 : 1;
        const pb = PRIORITY_IDS.includes(b.id) ? 0 : 1;
        return pa - pb;
      });

      if (list.length === 0) {
        cardsHost.innerHTML = `<div style="padding:20px;text-align:center;color:#64748B;font-weight:800;background:#fff;border-radius:14px;border:2px dashed #CBD5E1;">找不到符合「${esc(query)}」的積木卡片，試試看搜尋：分身、廣播、抖動、變數！</div>`;
        return;
      }

      cardsHost.innerHTML = '';
      list.forEach(c => {
        const isPri = PRIORITY_IDS.includes(c.id);
        const cardEl = document.createElement('article');
        cardEl.className = 'd-card' + (isPri ? ' priority' : '');
        cardEl.dataset.cardId = c.id;
        const lessonHref = ANGEL_BASE + c.lesson.rel;
        cardEl.innerHTML = `
          <div class="d-head">
            <div class="d-title">
              <span>${esc(c.title)}</span>
              ${isPri ? '<span class="d-pri">⭐ 本單元最常考</span>' : ''}
            </div>
            <span class="d-badge">${esc(c.catLabel)}</span>
          </div>
          <div class="d-body">
            <div class="motto">💡 口訣：${esc(c.motto)}</div>
            <div class="vs-grid">
              <div class="vs-col bad"><div class="vs-lbl">${esc(c.leftTitle)}</div>${c.leftBlocks}</div>
              <div class="vs-col good"><div class="vs-lbl">${esc(c.rightTitle)}</div>${c.rightBlocks}</div>
            </div>
            <div class="sim-box"></div>
            <div class="d-foot">
              <span>📌 ${esc(c.tip)}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                ${CARD_MYTH_MAP[c.id] ? `<a class="d-link" style="background:#FEF3C7;border-color:#F59E0B;color:#92400E;" href="${ANGEL_BASE}myth-remediation.html?myth=${CARD_MYTH_MAP[c.id]}" target="_blank" rel="noopener">🎯 30秒重測 ↗</a>` : ''}
                <a class="d-link" href="${lessonHref}" target="_blank" rel="noopener">👉 練《${esc(c.lesson.label)}》↗</a>
              </div>
            </div>
          </div>
        `;
        cardsHost.appendChild(cardEl);
        initCardSimulator(cardEl, c);
      });

      if (focusCardId) {
        const target = cardsHost.querySelector(`[data-card-id="${focusCardId}"]`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.classList.add('flash');
          setTimeout(() => target.classList.remove('flash'), 1300);
        }
      }
    }

    function setTab(t) {
      activeTab = t;
      shell.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.t === t));
      shell.querySelector('[data-pane="dict"]').style.display = t === 'dict' ? 'block' : 'none';
      shell.querySelector('[data-pane="triage"]').style.display = t === 'triage' ? 'block' : 'none';
    }

    shell.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => setTab(b.dataset.t)));
    shell.querySelectorAll('.cat-chip').forEach(b => b.addEventListener('click', () => {
      activeCat = b.dataset.c;
      shell.querySelectorAll('.cat-chip').forEach(x => x.classList.toggle('active', x === b));
      renderCards();
    }));
    searchIn.addEventListener('input', () => { query = searchIn.value; renderCards(); });

    shell.querySelectorAll('[data-sym]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sym = SYMPTOMS[Number(btn.dataset.sym)];
        if (!sym) return;
        selectedSymptom = sym.text;
        updateAskScript();
        activeCat = 'all';
        query = '';
        searchIn.value = '';
        shell.querySelectorAll('.cat-chip').forEach(x => x.classList.toggle('active', x.dataset.c === 'all'));
        setTab('dict');
        renderCards(sym.cardId);
      });
    });

    shell.querySelectorAll('[data-chk]').forEach(cb => {
      cb.addEventListener('change', () => {
        checks[Number(cb.dataset.chk)] = cb.checked;
        updateAskScript();
      });
    });

    shell.querySelector('[data-copy-ask]').addEventListener('click', async () => {
      const msg = shell.querySelector('[data-copy-msg]');
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(askBox.value);
        }
        msg.textContent = '✅ 已複製！舉手就能清楚問老師囉！';
      } catch (_) {
        msg.textContent = '✅ 已準備好上方句子，直接唸給老師聽吧！';
      }
      setTimeout(() => { msg.textContent = ''; }, 3000);
    });

    renderCards();
    return { setTab, focusCard: id => { setTab('dict'); activeCat = 'all'; query = ''; searchIn.value = ''; renderCards(id); } };
  }

  // ==================== 掛載入口：全頁模式 vs 浮動抽屜模式 ====================
  function mount() {
    const inlineTarget = document.getElementById('nkesBlockDictInlineRoot');
    if (inlineTarget) {
      const shadow = inlineTarget.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = STYLE_TEXT;
      shadow.appendChild(style);
      const wrap = document.createElement('div');
      shadow.appendChild(wrap);
      const ctrl = buildContentDOM(wrap, true);
      window.NKES_BLOCK_DICT = { mode: 'inline', cards: CARDS, open: id => ctrl.focusCard(id), close: () => {} };
      return;
    }

    // 浮動抽屜模式（Shadow DOM 完全隔離）
    const hostEl = document.createElement('div');
    hostEl.id = 'nkes-block-dict-host';
    document.body.appendChild(hostEl);
    const shadow = hostEl.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = STYLE_TEXT;
    shadow.appendChild(style);

    const ui = document.createElement('div');
    const decodedPath = decodeURIComponent(location.pathname);
    const stepUnitMap = [
      ['廣播應用', 'broadcast'],
      ['分身排隊', 'grid'],
      ['221隻龍龍', 'dragon'],
      ['旋渦吸入', 'vortex']
    ];
    const matchedStep = stepUnitMap.find(([kw]) => decodedPath.includes(kw));
    const stepFabHtml = matchedStep
      ? `<a class="fab-btn" id="stepDbgFab" href="${ANGEL_BASE}step-debugger.html?unit=${matchedStep[1]}" target="_blank" rel="noopener" style="background:linear-gradient(135deg,#DBEAFE 0%,#93C5FD 100%);text-decoration:none;" title="開啟本單元積木單步執行器／慢動作追蹤"><span>⏯️</span><span class="fab-txt">單步執行追蹤</span></a>`
      : '';
    ui.innerHTML = `
      <div class="fab-wrap">
        <button type="button" class="fab-btn" id="dictFab" title="開啟 Scratch 積木字典與迷思急救卡（快捷鍵 Alt+D）">
          <span>📖</span><span class="fab-txt">積木字典急救卡</span>
        </button>
        ${stepFabHtml}
        <button type="button" class="fab-min" id="dictMin" title="縮小／展開浮動鈕">−</button>
      </div>
      <div class="backdrop" id="dictBackdrop"></div>
      <aside class="drawer" id="dictDrawer" role="dialog" aria-label="Scratch 積木字典與成對迷思急救卡">
        <div class="drawer-head">
          <div>
            <h2>📖 積木字典抽屜 ＋ 成對迷思急救卡</h2>
            <p>12 組 5 秒互動對照・問老師前先查 10 秒（快捷鍵 Alt+D）</p>
          </div>
          <button type="button" class="close-btn" id="dictClose" aria-label="關閉積木字典">✕</button>
        </div>
        <div class="drawer-body" id="dictBody"></div>
      </aside>
    `;
    shadow.appendChild(ui);

    const fab = shadow.getElementById('dictFab');
    const minBtn = shadow.getElementById('dictMin');
    const backdrop = shadow.getElementById('dictBackdrop');
    const drawer = shadow.getElementById('dictDrawer');
    const closeBtn = shadow.getElementById('dictClose');
    const body = shadow.getElementById('dictBody');

    const ctrl = buildContentDOM(body, false);
    let isOpen = false;

    const openDrawer = (cardId = null) => {
      isOpen = true;
      backdrop.classList.add('open');
      drawer.classList.add('open');
      if (cardId) ctrl.focusCard(cardId);
    };
    const closeDrawer = () => {
      isOpen = false;
      backdrop.classList.remove('open');
      drawer.classList.remove('open');
    };

    fab.addEventListener('click', () => (isOpen ? closeDrawer() : openDrawer()));
    closeBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);
    minBtn.addEventListener('click', () => {
      const mini = fab.classList.toggle('mini');
      minBtn.textContent = mini ? '+' : '−';
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen) closeDrawer();
      if (e.altKey && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        isOpen ? closeDrawer() : openDrawer();
      }
    });

    window.NKES_BLOCK_DICT = { mode: 'drawer', cards: CARDS, open: openDrawer, close: closeDrawer, priorityIds: PRIORITY_IDS };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
