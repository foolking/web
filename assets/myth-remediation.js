/* ==========================================================================
   南崁小天使（nkes_angel）共用引擎：迷思診斷 → 30 秒微型補救重測引擎
   - 10 大標準迷思碼各含全新 3 步驟閉環（絕不重刷原題）：
     Step 1：10 秒破迷思（紅／綠彩色積木 ＋ 數字軌跡拆解）
     Step 2：15 秒微型腳手架小練習（換數字／簡化＋漸進提示）
     Step 3：全新情境遷移重測（通過即標記 🏆 已修復並寫入 nkes_remediation_v1）
   - Shadow DOM 樣式完全隔離、零第三方依賴、支援 .sb3 壞味道自動映射
   ========================================================================== */
(() => {
  'use strict';
  if (window.NKES_REMEDIATION) return;

  const STORAGE_KEY = 'nkes_remediation_v1';
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function getAngelPrefix() {
    const p = decodeURIComponent(location.pathname).replace(/\\/g, '/');
    const idx = p.lastIndexOf('/nkes_angel/');
    if (idx === -1) return './';
    const rest = p.slice(idx + '/nkes_angel/'.length);
    const slashCnt = (rest.match(/\//g) || []).length;
    return slashCnt === 0 ? './' : '../'.repeat(slashCnt);
  }
  const ANGEL_BASE = getAngelPrefix();

  // ==================== 1. 10 大迷思三步驟補救題庫（共 20 道全新變形題） ====================
  const BANK = [
    {
      code: 'M-STEP-JITTER',
      title: '滑鼠跟隨防抖不等式',
      short: '停步門檻 ≥ 單步距離',
      lesson: { label: '基本移動與觸碰偵測', rel: 'hello_scratch/基本移動與觸碰偵測/學生版/基本移動與觸碰偵測.html' },
      step1: {
        trapLabel: '❌ 為什麼會抽搐？',
        trapHtml: '<div class="b ctrl">如果 距離 &gt; <span class="p">5</span> → 移動 <span class="p">10</span> 點</div>',
        proLabel: '✅ 防抖黃金不等式',
        proHtml: '<div class="b ctrl">如果 距離 &gt; <span class="p">12</span> → 移動 <span class="p">10</span> 點</div>',
        trace: '數線追蹤：貓咪距滑鼠 6 點（>5）→ 往前跨 10 點 → 跑到滑鼠另一邊距離 4 點，下一幀又回頭跨過頭，永遠左右抽搐！只要「門檻 ≥ 步長」就穩穩停住。'
      },
      step2: {
        q: '【15 秒小練習】若貓咪每次「移動 15 點」，停步條件設成「與鼠標的距離 > 8」會發生什麼事？門檻至少改成多少才不會抖？',
        opts: ['不會抖，8 已經夠大了', '會狂抖！門檻至少要 ≥ 15（例如距離 > 16）', '貓咪會完全不動'],
        ans: 1,
        hint: '💡 小提示：比較「停步門檻 (8)」和「單步移動點數 (15)」，一步跨出去比門檻大就會衝過頭喔！'
      },
      step3: {
        q: '【全新情境重測】太空船每次追著星標「移動 12 點」，下面哪個條件能讓太空船到達星標時平穩煞停、絕不抖動？',
        opts: ['如果 <與星標的距離 > 5> 那麼 移動 12 點', '如果 <與星標的距離 > 14> 那麼 移動 12 點', '如果 <與星標的距離 > 1> 那麼 移動 12 點'],
        ans: 1
      }
    },
    {
      code: 'M-STATE-TOGGLE',
      title: '狀態開關「如果…否則」',
      short: '二選一絕不拆成雙如果',
      lesson: { label: '造型名稱當開關', rel: 'hello_scratch/造型名稱當開關/學生版/造型名稱當開關.html' },
      step1: {
        trapLabel: '❌ 雙連續如果（立刻改回）',
        trapHtml: '<div class="b ctrl">如果 狀態=關 → 設為 開</div><div class="b ctrl">如果 狀態=開 → 設為 關</div>',
        proLabel: '✅ 單一「如果…否則」',
        proHtml: '<div class="b ctrl">如果 狀態=關 → 設為 開</div><div class="b ctrl">否則 → 設為 關</div>',
        trace: '執行追蹤：原本「關」→ 第一個如果把它改成「開」→ 電腦緊接著檢查第二個如果「現在是開嗎？是！」→ 瞬間又改回「關」！改用「如果…否則」每次只會走一條路。'
      },
      step2: {
        q: '【15 秒小練習】電風扇原本是「關」，如果誤用兩個相鄰的「如果（關→開；開→關）」，按一下按鈕後最後電風扇會停在什麼狀態？',
        opts: ['停在「開」', '閃一下立刻又停回「關」', '同時又開又關'],
        ans: 1,
        hint: '💡 小提示：第一個如果把狀態改成「開」之後，電腦會繼續往下執行第二個「如果」喔！'
      },
      step3: {
        q: '【全新情境重測】你要做一顆「點一下靜音 🔇、再點一下恢復音樂 🔊」的切換按鈕，哪種積木寫法最正確？',
        opts: ['用一個「如果 <造型名稱 = 播放> 那麼換成靜音，否則換成播放」', '在「當角色被點擊」裡放「重複無限次」一直切造型', '放兩個獨立相鄰的「如果」積木上下接在一起'],
        ans: 0
      }
    },
    {
      code: 'M-VAR-OVERWRITE',
      title: '變數「設為」vs「改變」',
      short: '歸零用設為・累加用改變',
      lesson: { label: '變數設為造型名稱', rel: 'hello_scratch/變數設為造型名稱/學生版/變數設為造型名稱.html' },
      step1: {
        trapLabel: '❌ 設為＝直接覆蓋擦掉舊數字',
        trapHtml: '<div class="b var">變數 <span class="p">金幣</span> 設為 <span class="p">5</span></div>',
        proLabel: '✅ 改變＝在原本數字上加減',
        proHtml: '<div class="b var">變數 <span class="p">金幣</span> 改變 <span class="p">5</span></div>',
        trace: '數值追蹤：原本金幣=10 → 若用「設為 5」結果直接變成 5（舊分全沒了）；若用「改變 5」結果變成 10+5 = 15！'
      },
      step2: {
        q: '【15 秒小練習】英雄原本血量是 100，踩到陷阱要「扣 20 滴血（變成 80）」，應該放哪一塊積木？',
        opts: ['變數 [血量] 設為 -20', '變數 [血量] 改變 -20', '變數 [血量] 設為 20'],
        ans: 1,
        hint: '💡 小提示：「設為 -20」會讓血量直接變成負 20 瞬間陣亡！要從 100 減掉 20 必須用「改變」。'
      },
      step3: {
        q: '【全新情境重測】益智遊戲一開始「分數 = 0」，小明連續答對 4 題，每題執行「變數 分數 改變 5」，最後分數是多少？若誤寫成「設為 5」又是多少？',
        opts: ['改變 5 得 20 分；誤寫設為 5 永遠只剩 5 分', '兩者都會得到 20 分', '改變 5 得 9 分；設為 5 得 20 分'],
        ans: 0
      }
    },
    {
      code: 'M-FLOAT-EQ',
      title: '浮點小數「等於 0」陷阱',
      short: '改用 > / < 範圍或狀態旗標',
      lesson: { label: '旋渦吸入', rel: 'hello_scratch/旋渦吸入/學生版/旋渦吸入.html' },
      step1: {
        trapLabel: '❌ 精準等於：極易一跨跳過',
        trapHtml: '<div class="b ctrl">重複直到 <span class="h">計時器 = 3</span></div>',
        proLabel: '✅ 區間判斷：一到或超過就停',
        proHtml: '<div class="b ctrl">重複直到 <span class="h">計時器 &gt; 3</span></div>',
        trace: '數值追蹤：計時器常跑出 2.97 → 3.01（根本沒有剛好等於 3.00 的那一瞬間！）所以「= 3」永遠不成立，迴圈停不下來！'
      },
      step2: {
        q: '【15 秒小練習】變數從 0 開始每次「改變 0.3」，依序是 0 → 0.3 → 0.6 → 0.9 → 1.2。如果寫「重複直到 (變數 = 1)」，迴圈會停下來嗎？',
        opts: ['會，到 1.2 時自動停下', '不會！因為 0.9 直接跳到 1.2 剛好錯過 1，會永遠跑下去', '跑到第 2 次就停了'],
        ans: 1,
        hint: '💡 小提示：看看數列 0.9 → 1.2，中間有沒有任何一個瞬間剛好等於 1.0？'
      },
      step3: {
        q: '【全新情境重測】火箭倒數計時從 5 開始每次扣 0.4 秒，下面哪一個停止條件最安全、絕對不會卡死成無窮迴圈？',
        opts: ['重複直到 <倒數 = 0>', '重複直到 <倒數 < 0.1>（或 倒數 ≤ 0）', '重複直到 <倒數 = -0.1>'],
        ans: 1
      }
    },
    {
      code: 'M-BCAST-NOWAIT',
      title: '廣播 vs 廣播並等待',
      short: '排隊交棒一律用「並等待」',
      lesson: { label: '廣播應用', rel: 'hello_scratch/廣播應用/學生版/廣播應用.html' },
      step1: {
        trapLabel: '❌ 普通廣播：喊完立刻往下跑',
        trapHtml: '<div class="b evt">廣播 <span class="p">魔王登場</span></div><div class="b looks">背景換成 戰鬥</div>',
        proLabel: '✅ 廣播並等待：等演完才接下一步',
        proHtml: '<div class="b evt">廣播 <span class="p">魔王登場</span> 並等待</div><div class="b looks">背景換成 戰鬥</div>',
        trace: '時間軸：普通「廣播」在 0.00 秒喊完就立刻切背景，魔王根本還沒登場完！用「廣播並等待」會自動等對方腳本全部結束再切背景。'
      },
      step2: {
        q: '【15 秒小練習】A 角色要先讓 B 角色表演完 3 秒鐘的開場舞，A 再喊「比賽開始！」。A 應該用哪塊積木通知 B？',
        opts: ['廣播訊息 [開場舞]', '廣播訊息 [開場舞] 並等待', '等待 1 秒'],
        ans: 1,
        hint: '💡 小提示：需要「等對方全部做完」才輪到自己下一行，要選有哪三個字的廣播積木？'
      },
      step3: {
        q: '【全新情境重測】你要製作三幕動畫電影：第 1 幕播完才進第 2 幕、第 2 幕播完才進第 3 幕，就算以後把第 1 幕加長 5 秒也不用重算秒數，該怎麼寫主控腳本？',
        opts: ['依序接三塊「廣播並等待」：第1幕並等待 → 第2幕並等待 → 第3幕並等待', '三塊普通「廣播」直接疊在一起', '全部用普通廣播再猜測手寫「等待 8 秒」'],
        ans: 0
      }
    },
    {
      code: 'M-CLONE-NO-ID',
      title: '分身私有變數 _id 點名',
      short: '建 _id 必勾「僅適用此角色」',
      lesson: { label: '分身排隊', rel: 'Nested_loop/分身排隊/學生版/分身排隊.html' },
      step1: {
        trapLabel: '❌ 全域變數：全部共用最後號碼',
        trapHtml: '<div class="b var">全域 _id（全部 4 隻都讀到 4！）</div>',
        proLabel: '✅ 私有變數：每人獨立一張身分證',
        proHtml: '<div class="b var">僅適用此角色 _id（#1 / #2 / #3 / #4）</div>',
        trace: '原理拆解：勾選「僅適用此角色」後，每誕生一隻分身就會把當時的號碼「影印一份放進自己口袋」，之後本尊再改號碼也不會影響已出生的分身！'
      },
      step2: {
        q: '【15 秒小練習】建立了 4 顆氣球分身，號碼依序設為 1、2、3、4，但忘記勾選「僅適用此角色（私有）」。全部建立完後，第 1 顆氣球讀到的號碼會是幾號？',
        opts: ['還是 1 號', '會全部被覆蓋成最後的 4 號！', '變成 0 號'],
        ans: 1,
        hint: '💡 小提示：全域變數就像教室只有一塊白板，最後寫上 4 時，大家都只看得到 4！'
      },
      step3: {
        q: '【全新情境重測】射擊遊戲裡一次出現 5 隻史萊姆分身，想讓「打中第 2 隻時，只有第 2 隻自己扣血，別隻不受影響」，血量變數 hp 應該怎麼建立？',
        opts: ['建立「僅適用此角色（私有）」的變數 hp', '建立「適用所有角色（全域）」的變數 hp', '不需要變數，用計時器當血量'],
        ans: 0
      }
    },
    {
      code: 'M-NESTED-ADD',
      title: '巢狀迴圈乘法原理',
      short: '外層排數 × 內層個數＝總數',
      lesson: { label: '221隻龍龍', rel: 'Nested_loop/221隻龍龍/學生版/221隻龍龍.html' },
      step1: {
        trapLabel: '❌ 加法誤解：2 + 5 = 7',
        trapHtml: '<div class="b ctrl">誤把外層與內層次數相加</div>',
        proLabel: '✅ 真實執行：2 × 5 = 10',
        proHtml: '<div class="b ctrl">重複 <span class="p">2</span> 次（外層 2 排）</div><div class="b ctrl ind">重複 <span class="p">5</span> 次（每排 5 顆）</div>',
        trace: '展開追蹤：第 1 排畫 5 顆星星 ⭐⭐⭐⭐⭐ ＋ 第 2 排再畫 5 顆星星 ⭐⭐⭐⭐⭐ ＝ 共 2 × 5 = 10 顆！'
      },
      step2: {
        q: '【15 秒小練習】外層「重複 2 次」，裡面包著內層「重複 5 次 → 蓋章」，全部跑完舞台上共有幾個圖章？',
        opts: ['7 個（2 + 5）', '10 個（2 × 5）', '5 個'],
        ans: 1,
        hint: '💡 小提示：外層每跑 1 圈，內層都會完整蓋滿 5 個喔！跑 2 圈就是 5 + 5。'
      },
      step3: {
        q: '【全新情境重測】小畫家用巢狀迴圈種森林：外層重複 4 次（4 排），內層重複 6 次（每排種 6 棵樹），最後森林裡一共有幾棵樹？',
        opts: ['10 棵樹（4 + 6）', '24 棵樹（4 × 6）', '16 棵樹（4 × 4）'],
        ans: 1
      }
    },
    {
      code: 'M-PHASE-SYNC',
      title: 'sin 波浪與相位差錯開',
      short: '加上「_id × 間隔角」織出波浪',
      lesson: { label: '基礎波浪與擺動', rel: 'sin/基礎波浪與擺動/學生版/基礎波浪與擺動.html' },
      step1: {
        trapLabel: '❌ 沒加相位差：全體整齊上下跳',
        trapHtml: '<div class="b mot">y = sin(計時器 × 200) × 20</div>',
        proLabel: '✅ 加上 _id × 35：流暢海浪傳遞',
        proHtml: '<div class="b mot">y = sin(計時器 × 200 + <span class="p">_id × 35</span>) × 20</div>',
        trace: '物理直覺：大家同時看同一個時鐘會同步起跳；只要讓第 2 號比第 1 號多 35°、第 3 號多 70°，波峰就會像體育場人浪一樣滑過去！'
      },
      step2: {
        q: '【15 秒小練習】5 顆珠子排成一列，如果每個分身都算「sin(計時器 × 180)」，沒有加上 _id 相位差，畫面看起來會像什麼？',
        opts: ['像海浪一樣一左一右依序起伏', '5 顆珠子黏成一整條硬棍子同時上、同時下', '珠子會原地不動'],
        ans: 1,
        hint: '💡 小提示：如果 5 顆珠子算出的 y 座標在同一瞬間完全一樣，它們的高度就會一模一樣喔！'
      },
      step3: {
        q: '【全新情境重測】要做一面由 10 條垂直布條分身組成的「隨風飄揚旗幟」，想讓波紋從左邊一路飄向右邊，sin 括號裡最關鍵要加上哪一項？',
        opts: ['每條都加上同一個常數 +90', '加上「分身編號 _id × 角度間隔」讓左右相位錯開', '把 y 座標永遠設為 0'],
        ans: 1
      }
    },
    {
      code: 'M-LERP-CONST',
      title: '平滑趨近緩動公式',
      short: '(目標 - 目前) ÷ 除數＝絲滑煞車',
      lesson: { label: '彈性對照平滑', rel: 'cover/彈性對照平滑/學生版/彈性對照平滑.html' },
      step1: {
        trapLabel: '📏 等速移動：走到終點生硬急煞',
        trapHtml: '<div class="b mot">x 改變 <span class="p">5</span></div>',
        proLabel: '✨ 平滑趨近：先快後慢自然減速',
        proHtml: '<div class="b mot">x 改變 <span class="op">(目標x - x) ÷ 5</span></div>',
        trace: '數字追蹤：距離剩 100 時走 100÷5 = 20 點（超快！）→ 距離剩 10 時只走 10÷5 = 2 點（溫柔煞停！）。除數越大越柔和慢速。'
      },
      step2: {
        q: '【15 秒小練習】角色目前距離目標 100 點，套用公式「移動 (目標 - 目前) ÷ 5」，請問「第一步」會前進幾點？離目標越近會越快還是越慢？',
        opts: ['第一步走 20 點；越靠近目標越慢（絲滑減速）', '第一步走 5 點；全程等速', '第一步走 100 點；瞬間到達'],
        ans: 0,
        hint: '💡 小提示：100 ÷ 5 = 20；等距離縮成 10 時，10 ÷ 5 就只剩 2 點囉！'
      },
      step3: {
        q: '【全新情境重測】遊戲攝影機套用「(主角x - 鏡頭x) ÷ 4」追蹤主角，老師覺得鏡頭跟得太急了，想改成「更柔和緩慢的電影運鏡手感」，除數 4 應該改成哪個數字？',
        opts: ['改成更小的 ÷ 2', '改成更大的 ÷ 10（每幀只補 1/10 距離更柔和）', '改成 ÷ 1'],
        ans: 1
      }
    },
    {
      code: 'M-CLONE-LEAK',
      title: '分身生命週期回收',
      short: '結束務必「刪除此分身」防爆 300',
      lesson: { label: '灑花粒子特效', rel: '灑花/灑花.html' },
      step1: {
        trapLabel: '❌ 只用「隱藏」：幽靈塞滿 300 上限',
        trapHtml: '<div class="b looks">隱藏（分身仍活著佔名額！）</div>',
        proLabel: '✅ 真正回收名額：永不卡死',
        proHtml: '<div class="b ctrl">刪除此分身</div>',
        trace: '系統上限：Scratch 全舞台硬上限就是 300 個分身！每秒生 30 顆粒子只用隱藏，10 秒就塞爆 300 個幽靈分身，之後所有子彈、特效全都生不出來！'
      },
      step2: {
        q: '【15 秒小練習】雪花特效每秒產生 30 個分身，落地後只放「隱藏」沒放「刪除此分身」，大約幾秒後就會撞爆 Scratch 300 分身上限、再也不下雪？',
        opts: ['永遠不會撞爆，隱藏就不佔名額', '大約 10 秒（30 × 10 = 300）就會徹底停擺！', '要等 1 小時才會滿'],
        ans: 1,
        hint: '💡 小提示：總上限 300 ÷ 每秒 30 個 ＝ 只要幾秒鐘？'
      },
      step3: {
        q: '【全新情境重測】射擊遊戲的子彈分身飛出舞台邊緣（碰到邊緣）時，結尾最後一塊積木應該放什麼，才能保證遊戲玩 10 分鐘都照常發射子彈？',
        opts: ['放「隱藏」就好', '放「刪除此分身」回收分身名額', '放「虛像效果設為 100」'],
        ans: 1
      }
    }
  ];

  // .sb3 壞味道代碼 → 標準迷思碼對照表
  const SMELL_TO_MYTH = {
    CLONE_NO_DELETE: 'M-CLONE-LEAK',
    CLONE_STORM: 'M-CLONE-LEAK',
    FLOAT_EQUAL_UNTIL: 'M-FLOAT-EQ',
    ORPHAN_BROADCAST: 'M-BCAST-NOWAIT',
    FOREVER_IN_CLICK: 'M-STATE-TOGGLE',
    UNUSED_VAR: 'M-VAR-OVERWRITE',
    DEAD_CODE: 'M-STEP-JITTER',
    MISSING_INIT: 'M-STEP-JITTER',
    EMPTY_CONTROL: 'M-NESTED-ADD',
    DEFAULT_SPRITE_NAME: 'M-CLONE-NO-ID',
    LONG_SCRIPT: 'M-PHASE-SYNC'
  };

  const BANK_BY_CODE = Object.fromEntries(BANK.map(x => [x.code, x]));

  function resolveMyth(codeOrSmell) {
    if (!codeOrSmell) return null;
    if (BANK_BY_CODE[codeOrSmell]) return codeOrSmell;
    if (SMELL_TO_MYTH[codeOrSmell]) return SMELL_TO_MYTH[codeOrSmell];
    return null;
  }

  // ==================== 2. 本機精熟度儲存 (nkes_remediation_v1) ====================
  function loadRemData() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object' && raw.mastered && typeof raw.mastered === 'object') return raw;
    } catch (_) {}
    return { mastered: {} }; // { [mythCode]: '2026-12-30' }
  }
  function saveRemData(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
  }
  function getMastered() {
    return Object.keys(loadRemData().mastered);
  }
  function isMastered(codeOrSmell) {
    const c = resolveMyth(codeOrSmell);
    return !!(c && loadRemData().mastered[c]);
  }
  function markMastered(code) {
    const d = loadRemData();
    d.mastered[code] = new Date().toISOString().slice(0, 10);
    saveRemData(d);
    try { window.dispatchEvent(new CustomEvent('nkes:myth-mastered', { detail: { code } })); } catch (_) {}
  }

  // ==================== 3. Shadow DOM 三步驟微補救燈箱 ====================
  const MODAL_CSS = `
    :host { all: initial; font-family: "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif; color: #1E293B; }
    * { box-sizing: border-box; }
    .backdrop {
      position: fixed; inset: 0; z-index: 99995;
      background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(3px);
      display: flex; align-items: center; justify-content: center; padding: 14px;
    }
    .modal {
      width: min(640px, 96vw); max-height: 92vh; overflow-y: auto;
      background: #FDF7E1; border: 3px solid #1E293B; border-radius: 22px;
      box-shadow: 0 20px 50px rgba(15,23,42,0.35);
    }
    .m-head {
      background: linear-gradient(135deg, #FEF3C7 0%, #DBEAFE 100%);
      border-bottom: 2.5px dashed #D97706; padding: 14px 18px;
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
    }
    .m-head h2 { margin: 0; font-size: 1.08rem; font-weight: 900; color: #1E293B; }
    .m-head p { margin: 2px 0 0; font-size: 0.78rem; color: #475569; font-weight: 800; }
    .close-btn {
      width: 34px; height: 34px; border-radius: 50%; border: 2px solid #1E293B;
      background: #fff; font-weight: 900; font-size: 16px; cursor: pointer; flex-shrink: 0;
    }
    .close-btn:hover { background: #FEE2E2; color: #DC2626; }

    .m-body { padding: 18px; }
    .stepper { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px; }
    .st-pill {
      text-align: center; padding: 7px 6px; border-radius: 10px;
      border: 2px solid #CBD5E1; background: #fff; font-size: 0.78rem; font-weight: 900; color: #64748B;
    }
    .st-pill.active { background: #2563EB; border-color: #1E3A8A; color: #fff; }
    .st-pill.done { background: #DCFCE7; border-color: #16A34A; color: #14532D; }

    .panel {
      background: #fff; border: 2px solid #334155; border-radius: 16px; padding: 16px;
    }
    .vs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
    @media (max-width: 520px) { .vs-grid { grid-template-columns: 1fr; } }
    .vs-box { border-radius: 12px; padding: 10px 12px; border: 2px solid #CBD5E1; }
    .vs-box.bad { background: #FEF2F2; border-color: #FCA5A5; }
    .vs-box.good { background: #F0FDF4; border-color: #86EFAC; }
    .vs-lbl { font-size: 0.8rem; font-weight: 900; margin-bottom: 6px; }

    .b {
      display: inline-flex; align-items: center; flex-wrap: wrap; gap: 4px;
      padding: 5px 9px; border-radius: 7px; font-size: 0.8rem; font-weight: 800;
      color: #fff; margin: 2px 0; box-shadow: inset 0 -2px 0 rgba(0,0,0,0.2);
    }
    .b.var { background: #C2410C; } .b.evt { background: #D97706; }
    .b.ctrl { background: #EA580C; } .b.mot { background: #2563EB; }
    .b.looks { background: #7C3AED; } .b.ind { margin-left: 14px; }
    .p { background: #fff; color: #1E293B; border-radius: 999px; padding: 0 7px; font-size: 0.76rem; font-weight: 900; }
    .h, .op { background: #16A34A; color: #fff; border-radius: 999px; padding: 0 7px; font-size: 0.76rem; }

    .trace-box {
      background: #FFFBEB; border-left: 5px solid #F59E0B; border-radius: 10px;
      padding: 10px 12px; font-size: 0.88rem; font-weight: 800; color: #78350F;
      line-height: 1.6; margin-bottom: 14px;
    }
    .q-text { margin: 0 0 12px; font-size: 1rem; font-weight: 900; color: #1E293B; line-height: 1.55; }
    .opt-list { display: grid; gap: 9px; }
    .opt-btn {
      text-align: left; padding: 11px 14px; border-radius: 12px;
      border: 2px solid #CBD5E1; background: #F8FAFC; color: #1E293B;
      font-weight: 800; font-size: 0.9rem; cursor: pointer; font-family: inherit;
      transition: all .12s ease;
    }
    .opt-btn:hover { border-color: #2563EB; background: #EFF6FF; }
    .opt-btn.wrong { border-color: #DC2626; background: #FEE2E2; color: #991B1B; }
    .opt-btn.ok { border-color: #16A34A; background: #DCFCE7; color: #14532D; }

    .fb-box {
      display: none; margin-top: 12px; padding: 10px 12px; border-radius: 10px;
      font-size: 0.86rem; font-weight: 800;
    }
    .fb-box.show { display: block; }
    .fb-box.warn { background: #FEF3C7; border: 1.5px solid #F59E0B; color: #92400E; }
    .fb-box.ok { background: #DCFCE7; border: 1.5px solid #16A34A; color: #14532D; }

    .act-row {
      margin-top: 14px; display: flex; justify-content: flex-end; align-items: center; gap: 8px; flex-wrap: wrap;
    }
    .btn {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 9px 16px; border-radius: 999px; border: 2px solid #1E293B;
      background: #fff; color: #1E293B; font-weight: 900; font-size: 0.88rem;
      cursor: pointer; font-family: inherit; text-decoration: none;
      box-shadow: 0 2px 0 #1E293B;
    }
    .btn.blue { background: #2563EB; color: #fff; border-color: #1E3A8A; box-shadow: 0 2px 0 #1E3A8A; }
    .btn.green { background: #16A34A; color: #fff; border-color: #14532D; box-shadow: 0 2px 0 #14532D; }
    .win-box {
      text-align: center; padding: 18px 10px;
    }
    .win-box h3 { margin: 8px 0 6px; font-size: 1.3rem; color: #15803D; }
    .win-box p { margin: 0 0 14px; font-size: 0.9rem; color: #334155; font-weight: 700; }
  `;

  let activeModalHost = null;

  function closeModal() {
    if (activeModalHost) {
      activeModalHost.remove();
      activeModalHost = null;
    }
  }

  function open(codeOrSmell, opts = {}) {
    const code = resolveMyth(codeOrSmell);
    const item = code ? BANK_BY_CODE[code] : null;
    if (!item) return false;

    closeModal();
    const host = document.createElement('div');
    host.id = 'nkes-remediation-modal-host';
    document.body.appendChild(host);
    activeModalHost = host;

    const sr = host.attachShadow({ mode: 'open' });
    const st = document.createElement('style');
    st.textContent = MODAL_CSS;
    sr.appendChild(st);

    const wrap = document.createElement('div');
    wrap.className = 'backdrop';
    wrap.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-label="30 秒微型補救重測">
        <div class="m-head">
          <div>
            <h2>🎯 30 秒微型補救：${esc(item.title)}（${esc(item.code)}）</h2>
            <p>核心口訣：${esc(item.short)}・完成 3 步驟立刻消滅紅燈迷思！</p>
          </div>
          <button type="button" class="close-btn" id="remClose" aria-label="關閉補救視窗">✕</button>
        </div>
        <div class="m-body">
          <div class="stepper" id="remStepper"></div>
          <div class="panel" id="remPanel"></div>
        </div>
      </div>
    `;
    sr.appendChild(wrap);

    sr.getElementById('remClose').addEventListener('click', closeModal);
    wrap.addEventListener('click', e => { if (e.target === wrap) closeModal(); });

    let step = 1; // 1 =破迷思, 2 =微型小練習, 3 =遷移重測, 4 =通關

    function paintStep() {
      const labels = ['① 10秒破迷思', '② 15秒微型小練習', '③ 變形遷移重測'];
      sr.getElementById('remStepper').innerHTML = labels.map((lbl, idx) => {
        const sNum = idx + 1;
        const cls = step > sNum ? 'done' : (step === sNum ? 'active' : '');
        return `<div class="st-pill ${cls}">${step > sNum ? '✅ ' : ''}${lbl}</div>`;
      }).join('');

      const panel = sr.getElementById('remPanel');
      if (step === 1) {
        panel.innerHTML = `
          <div class="vs-grid">
            <div class="vs-box bad"><div class="vs-lbl">${esc(item.step1.trapLabel)}</div>${item.step1.trapHtml}</div>
            <div class="vs-box good"><div class="vs-lbl">${esc(item.step1.proLabel)}</div>${item.step1.proHtml}</div>
          </div>
          <div class="trace-box">🔎 ${esc(item.step1.trace)}</div>
          <div class="act-row">
            <button type="button" class="btn blue" id="btnToStep2">我懂原理了！做 15 秒微型小練習 ➡️</button>
          </div>
        `;
        panel.querySelector('#btnToStep2').addEventListener('click', () => { step = 2; paintStep(); });
      }
      else if (step === 2) {
        const letters = ['A', 'B', 'C'];
        panel.innerHTML = `
          <p class="q-text">${esc(item.step2.q)}</p>
          <div class="opt-list">
            ${item.step2.opts.map((o, i) => `<button type="button" class="opt-btn" data-s2="${i}">${letters[i]}. ${esc(o)}</button>`).join('')}
          </div>
          <div class="fb-box" id="fb2"></div>
          <div class="act-row" id="act2" style="display:none;">
            <button type="button" class="btn blue" id="btnToStep3">太棒了！進入最後變形重測驗證 ➡️</button>
          </div>
        `;
        panel.querySelectorAll('[data-s2]').forEach(btn => {
          btn.addEventListener('click', () => {
            const pick = Number(btn.dataset.s2);
            const fb = panel.querySelector('#fb2');
            if (pick === item.step2.ans) {
              panel.querySelectorAll('[data-s2]').forEach(b => b.disabled = true);
              btn.classList.add('ok');
              fb.textContent = '✅ 答對了！你已經抓住關鍵規律，接下來用一題全新情境確認真的學會！';
              fb.className = 'fb-box show ok';
              panel.querySelector('#act2').style.display = 'flex';
            } else {
              btn.classList.add('wrong');
              fb.textContent = item.step2.hint;
              fb.className = 'fb-box show warn';
            }
          });
        });
        panel.querySelector('#btnToStep3').addEventListener('click', () => { step = 3; paintStep(); });
      }
      else if (step === 3) {
        const letters = ['A', 'B', 'C'];
        panel.innerHTML = `
          <p class="q-text">${esc(item.step3.q)}</p>
          <div class="opt-list">
            ${item.step3.opts.map((o, i) => `<button type="button" class="opt-btn" data-s3="${i}">${letters[i]}. ${esc(o)}</button>`).join('')}
          </div>
          <div class="fb-box" id="fb3"></div>
        `;
        panel.querySelectorAll('[data-s3]').forEach(btn => {
          btn.addEventListener('click', () => {
            const pick = Number(btn.dataset.s3);
            const fb = panel.querySelector('#fb3');
            if (pick === item.step3.ans) {
              panel.querySelectorAll('[data-s3]').forEach(b => b.disabled = true);
              btn.classList.add('ok');
              markMastered(item.code);
              if (typeof opts.onMastered === 'function') {
                try { opts.onMastered(item.code); } catch (_) {}
              }
              setTimeout(() => { step = 4; paintStep(); }, 260);
            } else {
              btn.classList.add('wrong');
              fb.textContent = '⚠️ 再想一下口訣：「' + item.short + '」，換一個選項再試一次！';
              fb.className = 'fb-box show warn';
            }
          });
        });
      }
      else if (step === 4) {
        const lessonHref = ANGEL_BASE + item.lesson.rel;
        panel.innerHTML = `
          <div class="win-box">
            <div style="font-size:3rem;">🏆</div>
            <h3>恭喜！迷思「${esc(item.code)}」已成功修復！</h3>
            <p>你已經通過「破迷思 → 微型小練習 → 變形重測」完整驗證，系統已將這項迷思標記為 <strong>🏆 已精熟</strong> 並同步至你的學習護照！</p>
            <div class="act-row" style="justify-content:center;">
              <a class="btn" href="${lessonHref}" target="_blank" rel="noopener">🚀 順便練《${esc(item.lesson.label)}》↗</a>
              <button type="button" class="btn green" id="btnFinishRem">${opts.nextLabel || '✅ 完成並返回'}</button>
            </div>
          </div>
        `;
        panel.querySelector('#btnFinishRem').addEventListener('click', () => {
          closeModal();
          if (typeof opts.onCloseAfterPass === 'function') {
            try { opts.onCloseAfterPass(item.code); } catch (_) {}
          }
        });
      }
    }

    paintStep();
    return true;
  }

  window.NKES_REMEDIATION = {
    BANK,
    SMELL_TO_MYTH,
    resolveMyth,
    getMastered,
    isMastered,
    open,
    close: closeModal
  };
})();
