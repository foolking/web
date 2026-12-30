/* ==========================================================================
   nkes_angel v3.0 全站共用互動套件引擎 (angel-v3-kit.js)
   - 模組 A：全自動 SVG 流程圖節點「滑鼠懸停 Scratch 3.0 積木泡泡」
   - 模組 B：全 17 教材專屬客製化「拖曳積木三關任務燈箱 (WYSIWYG)」
   ========================================================================== */
(() => {
  'use strict';

  // 偵測目前教材資料夾 slug
  const pathParts = decodeURIComponent(location.pathname).replace(/\\/g, '/').split('/').filter(Boolean);
  let slug = '';
  const idxAngel = pathParts.lastIndexOf('nkes_angel');
  if (idxAngel !== -1 && pathParts[idxAngel + 1] && pathParts[idxAngel + 1] !== 'index.html') {
    slug = pathParts[idxAngel + 1];
  }

  // hello-scratch 已有內建精雕專屬版；分類首頁不掛載三關任務
  const isHelloScratch = slug === 'hello-scratch';
  const isCategoryIndex = !slug;

  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ==================== 模組 A：SVG 流程圖節點滑鼠懸停 Scratch 積木泡泡 ====================
  function classifyBlockCat(text) {
    const t = text || '';
    if (/^(當|廣播|收到|按下|綠旗|點擊|事件)/.test(t) || /廣播/.test(t)) return 'event';
    if (/(重複|如果|否則|等待|分身|停止|結束|刪除)/.test(t)) return 'control';
    if (/(筆跡|下筆|停筆|蓋章|畫筆|粗細|筆色)/.test(t)) return 'pen';
    if (/(變數|清單|設為|改變|替換|加入|計分|血量|分數|_id|_x|vy|vx|角度|暫存|MapX|MapY|深度|索引|總數|排序|比較|交換)/.test(t)) return 'var';
    if (/(造型|顯示|隱藏|尺寸|大小|說出|特效|虛像|顏色|背景|圖層|透明度|畫面|模糊|淡出|淡入|黑幕|轉場)/.test(t)) return 'looks';
    if (/(音效|播放|聲音|節拍)/.test(t)) return 'sound';
    if (/(碰到|距離|鼠標|按鍵|偵測|詢問)/.test(t)) return 'sensing';
    if (/(sin|cos|tan|餘數|隨機|運算|公式|平方|根號)/.test(t)) return 'operator';
    if (/(移動|滑行|定位|面朝|右轉|左轉|旋轉|翻轉|座標|反彈|前進|鏡頭|攝影機|視差|跳躍|落地|移動到|跟隨|追蹤|推軌)/.test(t)) return 'motion';
    return 'motion';
  }

  function buildScratchBlocksFromNode(title, sub, shapeType, fillHint) {
    const raw = (title || '').trim();
    const full = sub ? `${raw}｜${sub}` : raw;
    const isStart = shapeType === 'start' || /^(當|啟動|開始|事件)/.test(raw) || /#fef3c7|#fff7ed|254,\s*243/i.test(fillHint || '');
    const isDec = shapeType === 'polygon' || /[？?]$/.test(raw) || /^(如果|判斷|檢查|是否|重複直到)/.test(raw);
    const isEnd = shapeType === 'end' || /^(結束|完成|結算|等待下一次|停止)/.test(raw) || /#1e293b|#0f172a/i.test(fillHint || '');

    if (isStart) {
      let hatTxt = raw;
      if (!/^當/.test(hatTxt)) hatTxt = `當收到訊息 <span class="av3-oval">${esc(raw)}</span>`;
      else hatTxt = esc(raw).replace(/\[([^\]]+)\]/g, '<span class="av3-oval">$1</span>');
      const isCloneHat = /當分身產生/.test(raw);
      return {
        html: `<div class="av3-sb-stack">
          <div class="av3-sb ${isCloneHat ? 'control' : 'event'} hat">${hatTxt}</div>
          ${sub ? `<div class="av3-sb ${classifyBlockCat(sub)}">${esc(sub)}</div>` : ''}
        </div>`,
        tip: sub ? `事件起點：${sub}` : '此處為獨立事件或副軌起點，觸發後依序執行下方積木。'
      };
    }

    if (isDec) {
      const cond = esc(raw.replace(/^(如果|判斷|檢查|是否|重複直到)[:：\s]*/, '').replace(/[？?]$/, ''));
      const headWord = /重複/.test(raw) ? '重複直到' : '如果';
      const tailWord = headWord === '如果' ? ' 那麼' : '';
      const isSens = /(碰到|距離|按鍵|鼠標|滑鼠)/.test(raw);
      return {
        html: `<div class="av3-sb-stack"><div class="av3-sb-c">
          <div class="av3-sb-c-head">${headWord} <span class="av3-hex ${isSens ? 'sens' : ''}">${cond}</span>${tailWord}</div>
          <div class="av3-sb-c-body">
            <div class="av3-sb ${classifyBlockCat(sub || raw)}">${esc(sub || '條件成立時執行對應分支積木')}</div>
          </div>
          <div class="av3-sb-c-foot"></div>
        </div></div>`,
        tip: sub ? `條件判斷：${sub}` : '透過菱形條件分支或迴圈結束判斷，精準控制角色狀態流向。'
      };
    }

    if (isEnd) {
      const cat = /分身/.test(raw) ? 'control' : (/隱藏|清除|特效|說出/.test(raw) ? 'looks' : 'control');
      return {
        html: `<div class="av3-sb-stack">
          <div class="av3-sb ${cat}">${esc(raw).replace(/\[([^\]]+)\]/g, '<span class="av3-oval">$1</span>')}</div>
          ${sub ? `<div class="av3-sb looks">${esc(sub)}</div>` : ''}
        </div>`,
        tip: sub ? `收尾清理：${sub}` : '確保每次執行完畢徹底清理特效、分身或狀態，避免下次重播殘留 Bug。'
      };
    }

    // 拆解複合步驟（・ / → / ＋ / ;）成為多塊扣合的 Scratch 積木
    const parts = raw.split(/[・→＋+;；]/).map(p => p.trim()).filter(Boolean).slice(0, 4);
    const items = parts.length > 0 ? parts : [raw];
    let stackHtml = '<div class="av3-sb-stack">';
    items.forEach(p => {
      const cat = classifyBlockCat(p);
      const formatted = esc(p)
        .replace(/\[([^\]]+)\]/g, '<span class="av3-oval">$1</span>')
        .replace(/(-?\d+(?:\.\d+)?%?)/g, '<span class="av3-oval">$1</span>');
      stackHtml += `<div class="av3-sb ${cat}">${formatted}</div>`;
    });
    if (sub && items.length <= 2) {
      const subCat = classifyBlockCat(sub);
      stackHtml += `<div class="av3-sb ${subCat}">${esc(sub)}</div>`;
    }
    stackHtml += '</div>';
    return {
      html: stackHtml,
      tip: sub ? `核心動作：${sub}` : `依序執行「${raw}」對應的 Scratch 積木指令。`
    };
  }

  function initFlowchartHoverBubbles() {
    if (document.getElementById('flowPop')) return; // hello-scratch 已自帶

    const pop = document.createElement('div');
    pop.className = 'av3-flow-pop';
    pop.id = 'av3FlowPop';
    pop.setAttribute('role', 'tooltip');
    pop.innerHTML = `
      <div class="av3-flow-pop-head" id="av3FlowPopHead">🧱 對應 Scratch 3.0 積木</div>
      <div class="av3-flow-pop-body" id="av3FlowPopBody"></div>
      <div class="av3-flow-pop-tip" id="av3FlowPopTip"></div>
    `;
    document.body.appendChild(pop);

    const headEl = document.getElementById('av3FlowPopHead');
    const bodyEl = document.getElementById('av3FlowPopBody');
    const tipEl  = document.getElementById('av3FlowPopTip');

    function positionPop(cx, cy) {
      const pad = 14;
      const r = pop.getBoundingClientRect();
      const w = r.width || 330;
      const h = r.height || 135;
      let left = cx + 18;
      let top = cy - h * 0.45;
      if (left + w + pad > window.innerWidth) left = cx - w - 18;
      if (left < pad) left = pad;
      if (top + h + pad > window.innerHeight) top = window.innerHeight - h - pad;
      if (top < pad) top = pad;
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
    }

    function showPop(title, sub, shapeType, fill, cx, cy) {
      const built = buildScratchBlocksFromNode(title, sub, shapeType, fill);
      headEl.textContent = `🧱 對應積木：${title}`;
      bodyEl.innerHTML = built.html;
      tipEl.textContent = `💡 ${built.tip}`;
      pop.classList.add('show');
      positionPop(cx, cy);
    }

    function hidePop() {
      pop.classList.remove('show');
    }

    function enhanceSvg(svg) {
      if (!svg || svg.dataset.av3FlowBound === '1') return;
      // 隱藏分頁內的 SVG (display:none) getBBox() 會是 0，須等可見後再綁定！
      const rectVis = svg.getBoundingClientRect();
      if (!rectVis || rectVis.width < 120 || rectVis.height < 60) return;

      const vb = svg.viewBox && svg.viewBox.baseVal;
      if (vb && vb.width < 260) return;
      const shapes = Array.from(svg.querySelectorAll('rect, polygon, ellipse'));
      const texts = Array.from(svg.querySelectorAll('text'));
      if (shapes.length < 3 || texts.length < 3) return;

      // 取得每個 text 的中心點
      const textBoxes = texts.map(t => {
        try {
          const b = t.getBBox();
          return { el: t, txt: (t.textContent || '').trim(), cx: b.x + b.width / 2, cy: b.y + b.height / 2, y: b.y };
        } catch (_) {
          return null;
        }
      }).filter(Boolean);

      const usedTextEls = new Set();
      let boundCount = 0;

      shapes.forEach(sh => {
        if (sh.closest('.av3-flow-node') || sh.closest('.flow-node')) return;
        let b;
        try { b = sh.getBBox(); } catch (_) { return; }
        // 過濾掉容器外框、頂部軌道標題條、微小箭頭標籤
        if (b.width < 95 || b.height < 26) return;
        if (b.width > 460 || b.height > 150) return;

        // 找出落在此方塊內的所有 text
        const inside = textBoxes.filter(tb =>
          !usedTextEls.has(tb.el) &&
          tb.txt.length > 0 &&
          tb.cx >= b.x - 4 && tb.cx <= b.x + b.width + 4 &&
          tb.cy >= b.y - 4 && tb.cy <= b.y + b.height + 4
        ).sort((a, c) => a.y - c.y);

        if (inside.length === 0) return;
        // 跳過明顯的軌道標題 bar（通常 y < 44 且高度 <= 36）
        if (b.y < 36 && b.height <= 38) return;

        const title = inside[0].txt;
        const sub = inside.slice(1).map(x => x.txt).join(' · ');
        const tag = sh.tagName.toLowerCase();
        const rx = Number(sh.getAttribute('rx') || 0);
        const fill = sh.getAttribute('fill') || '';
        const shapeType = tag === 'polygon' ? 'polygon' : (rx >= 18 ? (/#1e293b|#0f172a/i.test(fill) ? 'end' : 'start') : 'rect');

        // 建立 <g class="av3-flow-node"> 包住形狀與文字，保留原本層次
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'av3-flow-node');
        sh.parentNode.insertBefore(g, sh);
        g.appendChild(sh);
        inside.forEach(tb => {
          usedTextEls.add(tb.el);
          if (tb.el.parentNode) g.appendChild(tb.el);
        });

        g.addEventListener('mouseenter', e => showPop(title, sub, shapeType, fill, e.clientX, e.clientY));
        g.addEventListener('mousemove', e => {
          if (pop.classList.contains('show')) positionPop(e.clientX, e.clientY);
        });
        g.addEventListener('mouseleave', hidePop);
        g.addEventListener('click', e => {
          e.stopPropagation();
          showPop(title, sub, shapeType, fill, e.clientX, e.clientY);
        });
        boundCount++;
      });

      if (boundCount > 0) {
        svg.dataset.av3FlowBound = '1';
        const parentCard = svg.closest('section, .card, .flow-sec, .panel, div');
        if (parentCard) {
          const bar = parentCard.querySelector('.card-bar, .sec-title, h3, h2');
          if (bar && !bar.querySelector('.av3-flow-hint-pill') && /流程圖/.test(bar.textContent || '')) {
            const pill = document.createElement('span');
            pill.className = 'av3-flow-hint-pill';
            pill.textContent = '💡 滑鼠移到方塊上可預覽對應 Scratch 積木';
            bar.appendChild(pill);
          }
        }
      }
    }

    function scanAllSvgs() {
      document.querySelectorAll('svg').forEach(enhanceSvg);
    }

    scanAllSvgs();
    let timer = null;
    const obs = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(scanAllSvgs, 100);
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    document.addEventListener('click', () => { hidePop(); setTimeout(scanAllSvgs, 60); });
    window.addEventListener('scroll', hidePop, { passive: true });
  }

  // ==================== 模組 B：17 頁專屬客製化三關拖曳積木任務資料庫 ====================
  // 每個關卡定義：{ shortName, title, desc, hat, simType, hints[3], blocks[{id,cat,html,trap?}], targetOrder[...], trapMsg, orderMsg, clearTitle, clearSub }
  const MISSION_CATALOG = {
    'bubble-sort-scratch': [
      {
        shortName: '第 1 關：相鄰比較', simType: 'sort',
        title: '第 1 關：相鄰兩數比大小',
        desc: '泡泡排序的第一步是讓指針 i 依序掃描清單，比較「第 i 項」與「第 i+1 項」！請排出正確的比較積木順序，讓右側舞台的橘色泡泡找到需要交換的逆序數對！',
        hat: '當收到訊息 [開始單趟比較]',
        hints: [
          '💡 提示 1：先把指針變數 i 初始化設為 1，才能從清單最左邊開始比喔！',
          '💡 提示 2：小心「清單長度」地雷！比到最後一項時 i+1 會超出範圍，應該重複「清單長度 - 1」次！',
          '💡 提示 3：正確順序：① 將 i 設為 1 → ② 重複 (清單長度 - 1) 次 → ③ 如果 第i項 > 第i+1項 則標記交換 → ④ 將 i 增加 1。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',     html: '將 <span class="av3-pill">i</span> 設為 <span class="av3-pill">1</span>' },
          { id: 'b2', cat: 'control', html: '重複 <span class="av3-pill">清單長度 - 1</span> 次' },
          { id: 'b3', cat: 'operator',html: '如果 <span class="av3-pill">第 i 項 &gt; 第 i+1 項</span> 則準備交換' },
          { id: 'b4', cat: 'var',     html: '將 <span class="av3-pill">i</span> 改變 <span class="av3-pill">1</span>' },
          { id: 'bt', cat: 'control', html: '重複 <span class="av3-pill">清單長度</span> 次 <span class="av3-trap-tag">會越界讀到空值</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3', 'b4'],
        trapMsg: '⚠️ 重複「清單長度」次會在最後一步比較到不存在的「第 i+1 項」（空值），造成排序錯亂！請改用「清單長度 - 1」。',
        orderMsg: '🔀 順序不對喔！請先「將 i 設為 1」，進入迴圈比較完才「將 i 改變 1」。',
        clearTitle: '🎉 第 1 關通關！精準掃描相鄰數對！', clearSub: '避開索引越界陷阱！第 2 關「三杯水交換」已解鎖！'
      },
      {
        shortName: '第 2 關：三杯水交換', simType: 'sort',
        title: '第 2 關：暫存空杯三步交換法',
        desc: '要把「第 i 項 (8)」和「第 i+1 項 (3)」互換位置，直接覆蓋會把 8 洗掉！請用經典的「三杯水暫存變數」排對 3 個交換步驟！',
        hat: '當需要交換 [第 i 項] 與 [第 i+1 項]',
        hints: [
          '💡 提示 1：一定要先把「第 i 項」備份倒進空杯子「暫存」，否則資料會被蓋掉消失！',
          '💡 提示 2：備份好之後，才能把「第 i+1 項」寫進「第 i 項」，最後再把「暫存」倒進「第 i+1 項」。',
          '💡 提示 3：標準順序：① 將 暫存 設為 第 i 項 → ② 第 i 項 替換為 第 i+1 項 → ③ 第 i+1 項 替換為 暫存。'
        ],
        blocks: [
          { id: 'b1', cat: 'var', html: '將 <span class="av3-pill">暫存</span> 設為 <span class="av3-pill">第 i 項</span>' },
          { id: 'b2', cat: 'var', html: '將清單 <span class="av3-pill">第 i 項</span> 替換為 <span class="av3-pill">第 i+1 項</span>' },
          { id: 'b3', cat: 'var', html: '將清單 <span class="av3-pill">第 i+1 項</span> 替換為 <span class="av3-pill">暫存</span>' },
          { id: 'bt', cat: 'var', html: '直接把 <span class="av3-pill">第 i+1 項</span> 替換為 <span class="av3-pill">第 i 項</span> <span class="av3-trap-tag">資料覆蓋消失</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '❌ 原版地雷重現！沒用「暫存」就直接互相覆蓋，兩個數字都變成同一個數，原本的值被洗掉了！',
        orderMsg: '🔀 三杯水順序顛倒了！必須先存入「暫存」→ 再覆寫「第 i 項」→ 最後把「暫存」放回「第 i+1 項」！',
        clearTitle: '🎉 第 2 關通關！三杯水無損交換成功！', clearSub: '零資料遺失！第 3 關「提前收工雙優化」已解鎖！'
      },
      {
        shortName: '第 3 關：雙重優化', simType: 'sort',
        title: '第 3 關：尾端縮減 ＋ 提前收工哨兵',
        desc: '終極優化！每跑完一輪最大值就會浮到最右邊，不用再重比；而且只要整輪完全沒交換就代表排好了！拼出雙重優化排序主流程！',
        hat: '當 🏴 綠旗被點擊（啟動優化泡泡排序）',
        hints: [
          '💡 提示 1：每一輪開始前先把旗標「已交換」歸零設為 0，只要發生交換才設為 1。',
          '💡 提示 2：跑完一輪比較後，要讓「未排序長度」減 1（尾端縮減），並檢查如果「已交換 = 0」就提早停止！',
          '💡 提示 3：順序：① 設 已交換 = 0 → ② 執行本輪比較與交換 → ③ 未排序長度減 1 → ④ 若 已交換 = 0 則提早完成！'
        ],
        blocks: [
          { id: 'b1', cat: 'var',     html: '將 <span class="av3-pill">已交換</span> 設為 <span class="av3-pill">0</span>（重置哨兵）' },
          { id: 'b2', cat: 'control', html: '執行單輪相鄰比較（有交換則設 <span class="av3-pill">已交換 = 1</span>）' },
          { id: 'b3', cat: 'var',     html: '將 <span class="av3-pill">未排序長度</span> 改變 <span class="av3-pill">-1</span>（尾端縮減）' },
          { id: 'b4', cat: 'control', html: '如果 <span class="av3-pill">已交換 = 0</span> 那麼 <span class="av3-pill">停止此程式</span>（提前收工）' },
          { id: 'bt', cat: 'control', html: '不管排好沒都強制跑滿 <span class="av3-pill">N×N</span> 次 <span class="av3-trap-tag">浪費效能</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3', 'b4'],
        trapMsg: '⚠️ 強制跑滿 N×N 次會對已經排好的數列做一堆白工！換成「尾端縮減＋已交換哨兵」立刻省下一大半步數！',
        orderMsg: '🔀 順序有誤！每一輪要先歸零「已交換 = 0」→ 執行比較 → 再縮減尾端並判斷是否提前收工！',
        clearTitle: '🏆 三關全破！泡泡排序演算法大師！', clearSub: '你已精通相鄰比較、三杯水交換與尾端縮減＋提前收工雙優化！'
      }
    ],

    'camera-movement-6': [
      {
        shortName: '第 1 關：鏡頭偏移', simType: 'camera',
        title: '第 1 關：2D 攝影機世界座標轉換',
        desc: 'Scratch 舞台只有 480×360，要做出大世界捲動，每個物件都要用「世界座標 − 攝影機座標」算出螢幕位置！拼出正確轉換公式！',
        hat: '當收到訊息 [更新所有物件畫面]',
        hints: [
          '💡 提示 1：角色往右走（CamX 增加）時，背景物件在螢幕上應該往左移動，所以是「減去 CamX」！',
          '💡 提示 2：如果誤用「加上 CamX」，世界會跟主角往同方向飛走，鏡頭直接錯亂！',
          '💡 提示 3：正確順序：① 計算螢幕座標 (ObjX - CamX, ObjY - CamY) → ② 定位到螢幕座標 → ③ 判斷是否在可視範圍顯示。'
        ],
        blocks: [
          { id: 'b1', cat: 'operator', html: '計算 <span class="av3-pill">螢幕X = 世界X - CamX</span>' },
          { id: 'b2', cat: 'motion',   html: '定位到 x:<span class="av3-pill">螢幕X</span> y:<span class="av3-pill">世界Y - CamY</span>' },
          { id: 'b3', cat: 'looks',    html: '超出螢幕邊界則 <span class="av3-pill">隱藏</span>，範圍內則 <span class="av3-pill">顯示</span>' },
          { id: 'bt', cat: 'operator', html: '計算 <span class="av3-pill">螢幕X = 世界X + CamX</span> <span class="av3-trap-tag">方向相反</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '❌ 用加號會讓鏡頭往右時背景也跟著往右飛走，整個世界反過來了！請改用減法 `世界X - CamX`！',
        orderMsg: '🔀 要先算出螢幕座標，才能定位，最後再決定顯示或隱藏喔！',
        clearTitle: '🎉 第 1 關通關！掌握 2D 攝影機投影公式！', clearSub: '螢幕座標 = 世界座標 − 攝影機座標！第 2 關已解鎖！'
      },
      {
        shortName: '第 2 關：緩動跟隨', simType: 'camera',
        title: '第 2 關：電影感平滑緩動跟拍（Lerp）',
        desc: '鏡頭直接死鎖主角會非常生硬！用「(目標X − CamX) ÷ 6」緩動公式，讓攝影機帶點慣性絲滑跟拍主角！',
        hat: '重複無限次（每幀更新攝影機位置）',
        hints: [
          '💡 提示 1：先讀取主角目前的世界座標「目標X」，再計算攝影機和主角的差距！',
          '💡 提示 2：每次讓 CamX 改變「(目標X - CamX) ÷ 6」，距離越近越慢，自然煞車超絲滑！',
          '💡 提示 3：順序：① 取得主角目標X → ② CamX 改變 (目標X - CamX) ÷ 6 → ③ 廣播更新世界物件。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '讀取主角世界位置 <span class="av3-pill">目標X</span>' },
          { id: 'b2', cat: 'operator', html: '將 <span class="av3-pill">CamX</span> 改變 <span class="av3-pill">(目標X - CamX) ÷ 6</span>' },
          { id: 'b3', cat: 'event',    html: '廣播訊息 <span class="av3-pill">更新所有物件畫面</span>' },
          { id: 'bt', cat: 'var',      html: '將 <span class="av3-pill">CamX</span> 直接設為 <span class="av3-pill">目標X</span> <span class="av3-trap-tag">生硬無緩衝</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 直接等於目標X 會沒有任何平滑慣性，鏡頭急停急煞！請換成緩動公式 `(目標X - CamX) ÷ 6`！',
        orderMsg: '🔀 先讀取目標位置 → 緩動更新 CamX → 最後才廣播所有物件重繪畫面！',
        clearTitle: '🎉 第 2 關通關！電影級平滑跟拍成功！', clearSub: '第 3 關「3D FOV 與深度排序」已解鎖！'
      },
      {
        shortName: '第 3 關：3D 深度排序', simType: 'camera',
        title: '第 3 關：3D 透視 FOV 縮放與圖層排序',
        desc: '在 3D 森林裡，近大遠小且近物一定要蓋住遠物！請排對「距離計算 → 透視縮放 → 依 Z 深度移到下層」三步！',
        hat: '當分身每幀更新 3D 畫面',
        hints: [
          '💡 提示 1：必須先算出物件離鏡頭的深度 `Z = 物件Z - CamZ`，且只顯示 `Z > 10` 在鏡頭前方的物件！',
          '💡 提示 2：再用 `FOV ÷ Z` 計算近大遠小的螢幕位置與尺寸，最後依深度移到對應圖層！',
          '💡 提示 3：順序：① 計算深度 Z 並裁剪鏡頭後方 → ② 套用 FOV ÷ Z 透視座標與尺寸 → ③ 依 Z 深度排序圖層。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '計算深度 <span class="av3-pill">Z = 物件Z - CamZ</span>（Z ≤ 10 隱藏防除以零）' },
          { id: 'b2', cat: 'operator', html: '尺寸設為 <span class="av3-pill">FOV ÷ Z</span> 並投影螢幕座標' },
          { id: 'b3', cat: 'looks',    html: '依深度 <span class="av3-pill">Z 大小</span> 排好前後圖層（近物在前）' },
          { id: 'bt', cat: 'looks',    html: '全部固定 <span class="av3-pill">移到最上層</span> <span class="av3-trap-tag">遠物穿幫蓋近物</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '❌ 沒做 Z 深度排序會導致遠方的樹直接蓋在近處角色臉上穿幫！請改用依 Z 深度排序圖層！',
        orderMsg: '🔀 要先算深度 Z 防止除以零 → 再用 FOV ÷ Z 縮放 → 最後排序圖層！',
        clearTitle: '🏆 三關全破！3D 攝影機運鏡引擎大師！', clearSub: '你已精通 2D 捲動、Lerp 緩動跟拍與 3D FOV 深度排序！'
      }
    ],

    'cinema-camera': [
      {
        shortName: '第 1 關：鏡頭震動', simType: 'camera',
        title: '第 1 關：Camera Shake 震動衰減引擎',
        desc: '爆炸時鏡頭要劇烈晃動再自然停下！請拼出「隨機偏移＋震動強度乘以 0.85 衰減」積木，避免無限抖停不下來！',
        hat: '當收到訊息 [鏡頭震動特效]',
        hints: [
          '💡 提示 1：先設初始震動強度（例如 20），接著每幀把鏡頭加上 `隨機 (-強度 ~ 強度)` 的偏移！',
          '💡 提示 2：每次震動完都要把強度乘以 `0.85` 讓震幅慢慢衰減，小於 0.5 時歸零停止！',
          '💡 提示 3：順序：① 設 震動強度 = 20 → ② 重複直到 強度 < 0.5 → ③ 鏡頭加隨機偏移 → ④ 強度乘以 0.85 衰減。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '將 <span class="av3-pill">震動強度</span> 設為 <span class="av3-pill">20</span>' },
          { id: 'b2', cat: 'operator', html: '鏡頭加上 <span class="av3-pill">隨機 -強度 到 +強度</span> 偏移' },
          { id: 'b3', cat: 'var',      html: '將 <span class="av3-pill">震動強度</span> 設為 <span class="av3-pill">強度 × 0.85</span>（指數衰減）' },
          { id: 'bt', cat: 'control',  html: '強度永遠保持 <span class="av3-pill">20</span> 不衰減 <span class="av3-trap-tag">停不下來</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '😵 沒做衰減會讓畫面永遠瘋狂地震停不下來，觀眾都頭暈啦！請改用 `× 0.85` 指數衰減！',
        orderMsg: '🔀 先設初始強度 → 產生隨機偏移 → 再乘以 0.85 衰減喔！',
        clearTitle: '🎉 第 1 關通關！電影級震動衰減完成！', clearSub: '第 2 關「Zoom 推軌變焦」已解鎖！'
      },
      {
        shortName: '第 2 關：推軌變焦', simType: 'camera',
        title: '第 2 關：Zoom In / Out 縮放推軌同步',
        desc: '電影鏡頭拉近特寫時，不只角色要變大，角色離鏡頭中心的距離也要「同比例乘以 Zoom」才不會破圖漂移！',
        hat: '當收到訊息 [更新變焦畫面]',
        hints: [
          '💡 提示 1：先用緩動更新鏡頭倍率 `CamZoom`，讓縮放過程像真實變焦鏡頭一樣流暢。',
          '💡 提示 2：螢幕座標必須是 `(世界X - CamX) × CamZoom`，並且尺寸也要設為 `100 × CamZoom`！',
          '💡 提示 3：順序：① 緩動更新 CamZoom → ② 螢幕座標乘以 CamZoom → ③ 角色尺寸設為 100 × CamZoom。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '緩動更新 <span class="av3-pill">CamZoom</span> 逼近目標倍率' },
          { id: 'b2', cat: 'motion',   html: '定位到 x:<span class="av3-pill">(世界X - CamX) × CamZoom</span>' },
          { id: 'b3', cat: 'looks',    html: '尺寸設為 <span class="av3-pill">100 × CamZoom</span> %' },
          { id: 'bt', cat: 'looks',    html: '只放大尺寸，座標 <span class="av3-pill">不乘 CamZoom</span> <span class="av3-trap-tag">物件互相重疊</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 只放大角色尺寸卻沒同步放大相對座標，拉近時所有建築物會擠成一團穿模！',
        orderMsg: '🔀 先更新 CamZoom → 再套用座標倍率 → 最後同步放大尺寸！',
        clearTitle: '🎉 第 2 關通關！專業推軌變焦完美同步！', clearSub: '第 3 關「安全邊界防穿幫」已解鎖！'
      },
      {
        shortName: '第 3 關：邊界鎖定', simType: 'camera',
        title: '第 3 關：Clamp 邊界鎖定防穿幫',
        desc: '主角走到地圖盡頭時，攝影機不能跟著跑出去拍到舞台外的白邊！請加上下限夾緊（Clamp）保護鏡頭！',
        hat: '當攝影機計算完新座標',
        hints: [
          '💡 提示 1：當 `CamX < 最小邊界` 時強制鎖在最小邊界；當 `CamX > 最大邊界` 時鎖在最大邊界！',
          '💡 提示 2：夾緊邊界一定要在「廣播更新畫面」之前完成，畫面才不會閃一下白邊！',
          '💡 提示 3：順序：① 緩動追蹤主角 CamX → ② 夾緊 CamX 在 [-240, 240] 內 → ③ 廣播重繪所有圖層。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',     html: '緩動計算新鏡頭座標 <span class="av3-pill">CamX</span>' },
          { id: 'b2', cat: 'control', html: '限制 <span class="av3-pill">CamX</span> 在安全邊界 <span class="av3-pill">-240 ~ 240</span> 內' },
          { id: 'b3', cat: 'event',   html: '廣播訊息 <span class="av3-pill">重繪所有鏡頭圖層</span>' },
          { id: 'bt', cat: 'motion',  html: '不限制鏡頭邊界 <span class="av3-trap-tag">拍到舞台外穿幫</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '❌ 沒限制邊界，主角一靠近地圖左右側，鏡頭就拍到背景外的空白穿幫區域了！',
        orderMsg: '🔀 算完 CamX 後要先做邊界夾緊，再廣播重繪畫面！',
        clearTitle: '🏆 三關全破！電影級 2D 運鏡大導演！', clearSub: '震動衰減、推軌變焦與防穿幫邊界鎖定全部通關！'
      }
    ],

    'clone-magic': [
      {
        shortName: '第 1 關：發射節流', simType: 'particles',
        title: '第 1 關：發射器節流防爆 300 分身上限',
        desc: 'Scratch 最多只能同時存在 300 隻分身！原版無限迴圈沒加等待，10 秒就把 300 上限塞爆導致全部粒子停擺！',
        hat: '當收到訊息 [啟動泡泡粒子發射器]',
        hints: [
          '💡 提示 1：本尊發射器要先隱藏，每次發射前先設定隨機座標與顏色，再建立分身！',
          '💡 提示 2：每建立 1 隻分身後必須加上「等待 0.08 秒」節流，絕不能無冷卻狂建！',
          '💡 提示 3：順序：① 隱藏本尊 → ② 設定分身初始座標 → ③ 建立自己的分身 → ④ 等待 0.08 秒節流。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',   html: '隱藏本尊並設定初始位置與顏色' },
          { id: 'b2', cat: 'control', html: '建立 <span class="av3-pill">自己</span> 的分身' },
          { id: 'b3', cat: 'control', html: '等待 <span class="av3-pill">0.08</span> 秒（節流防爆 300 上限）' },
          { id: 'bt', cat: 'control', html: '不等待每幀狂建 <span class="av3-pill">10</span> 隻分身 <span class="av3-trap-tag">3 秒爆 300 上限</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '💥 警報！分身數瞬間飆到 300 上限卡死，新粒子完全長不出來了！請換成「等待 0.08 秒」節流！',
        orderMsg: '🔀 先設定位置再建立分身，最後才等待冷卻時間喔！',
        clearTitle: '🎉 第 1 關通關！分身發射節流成功！', clearSub: '穩定控管分身總數！第 2 關「私有速度與正弦風場」已解鎖！'
      },
      {
        shortName: '第 2 關：私有物理', simType: 'particles',
        title: '第 2 關：分身私有速度與平滑淡出',
        desc: '想讓每顆泡泡／天燈用不同速度飄起並漸漸消失，一定要用「僅適用於當前角色」的私有變數，讓每隻分身互不干擾！',
        hat: '當分身產生（粒子生命週期開始）',
        hints: [
          '💡 提示 1：分身誕生後要先「顯示」，並初始化自己的私有速度 `vy`（隨機 2~5）！',
          '💡 提示 2：接著在迴圈裡每幀改變 Y 座標並增加「虛像特效」，就能飄浮兼淡出！',
          '💡 提示 3：順序：① 顯示分身 → ② 將私有變數 vy 設為隨機 2~5 → ③ 重複：y 改變 vy ＋ 虛像特效增加 3。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',   html: '顯示分身並清除圖像效果' },
          { id: 'b2', cat: 'var',     html: '將私有 <span class="av3-pill">_vy</span> 設為 <span class="av3-pill">隨機 2 到 5</span>' },
          { id: 'b3', cat: 'motion',  html: '重複執行：y 改變 <span class="av3-pill">_vy</span> ＋ 虛像增加 <span class="av3-pill">3</span>' },
          { id: 'bt', cat: 'var',     html: '使用全域共用速度 <span class="av3-pill">所有分身搶變數</span> <span class="av3-trap-tag">全部同步暴衝</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 用全域變數會讓新分身改寫掉所有舊分身的速度，全部粒子一起抽搐暴衝！請用私有變數 `_vy`！',
        orderMsg: '🔀 先顯示並設好私有初速 `_vy`，再進入移動與淡出迴圈！',
        clearTitle: '🎉 第 2 關通關！獨立分身粒子動畫超柔順！', clearSub: '第 3 關「分身回收防洩漏」已解鎖！'
      },
      {
        shortName: '第 3 關：回收刪除', simType: 'particles',
        title: '第 3 關：抵達邊緣務必「刪除此分身」',
        desc: '原版粒子飄到頂端只寫了「隱藏」卻沒「刪除此分身」，造成 300 隻幽靈分身佔滿記憶體！請完成正確的生命終結回收！',
        hat: '當分身結束飄浮淡出迴圈',
        hints: [
          '💡 提示 1：先用「重複直到 <虛像 ≥ 100 或 碰到邊緣>」控制粒子壽命！',
          '💡 提示 2：切記！離開迴圈後絕對不能只寫「隱藏」，一定要放「刪除此分身」釋放名額！',
          '💡 提示 3：順序：① 重複直到 淡出或碰邊緣 → ② 粒子總數 -1（選配監控）→ ③ 刪除此分身。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '重複直到 <span class="av3-pill">虛像 ≥ 100 或 碰到邊緣</span>' },
          { id: 'b2', cat: 'var',     html: '將 <span class="av3-pill">目前分身數</span> 改變 <span class="av3-pill">-1</span>' },
          { id: 'b3', cat: 'control', html: '刪除 <span class="av3-pill">此分身</span>（真正釋放記憶體！）' },
          { id: 'bt', cat: 'looks',   html: '只執行 <span class="av3-pill">隱藏</span> 不刪除分身 <span class="av3-trap-tag">幽靈分身塞爆</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '👻 幽靈分身警報！「隱藏」的分身依然佔著 300 上限名額，一下就滿載當機了！一定要用「刪除此分身」！',
        orderMsg: '🔀 要先等粒子跑完壽命迴圈，再扣計數，最後才執行「刪除此分身」（刪除後後面都不會執行囉）！',
        clearTitle: '🏆 三關全破！分身粒子特效宗師！', clearSub: '節流發射、私有物理變數與徹底刪除回收全部精通！'
      }
    ],

    'cover-ui-effects': [
      {
        shortName: '第 1 關：按鈕緩動', simType: 'ui',
        title: '第 1 關：滑鼠懸停按鈕彈性緩動放大',
        desc: '讓封面「開始遊戲」按鈕在滑鼠移過去時絲滑放大到 118%，移開時優雅縮回 100%，絕不瞬間跳變！',
        hat: '重複無限次（偵測滑鼠懸停按鈕）',
        hints: [
          '💡 提示 1：先判斷「如果 碰到鼠標？」決定目標尺寸是 118 還是 100！',
          '💡 提示 2：再用緩動公式「尺寸改變 (目標尺寸 - 尺寸) ÷ 5」平滑逼近，手感瞬間變 AAA 大作！',
          '💡 提示 3：順序：① 如果 碰到鼠標 設 目標尺寸=118 否則 100 → ② 尺寸改變 (目標 - 尺寸) ÷ 5 → ③ 亮度微調高亮。'
        ],
        blocks: [
          { id: 'b1', cat: 'control',  html: '如果 <span class="av3-pill">碰到鼠標?</span> 設目標尺寸 <span class="av3-pill">118</span> 否則 <span class="av3-pill">100</span>' },
          { id: 'b2', cat: 'looks',    html: '尺寸改變 <span class="av3-pill">(目標尺寸 - 尺寸) ÷ 5</span>（平滑彈性）' },
          { id: 'b3', cat: 'looks',    html: '懸停時將 <span class="av3-pill">亮度特效</span> 設為 <span class="av3-pill">15</span>' },
          { id: 'bt', cat: 'looks',    html: '尺寸瞬間設為 <span class="av3-pill">130%</span> <span class="av3-trap-tag">僵硬彈跳閃爍</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 直接瞬間設為 130% 會讓按鈕生硬閃跳，缺少高級 UI 的阻尼彈性！請換成緩動公式！',
        orderMsg: '🔀 先偵測鼠標決定目標尺寸，再用緩動公式改變尺寸！',
        clearTitle: '🎉 第 1 關通關！絲滑 UI 按鈕手感達成！', clearSub: '第 2 關「滑鼠立體視差背景」已解鎖！'
      },
      {
        shortName: '第 2 關：立體視差', simType: 'ui',
        title: '第 2 關：滑鼠前後景分層視差（Parallax）',
        desc: '想讓遊戲封面像 3D 立體卡片一樣跟著滑鼠晃動？秘訣是：遠景係數小（÷ 30）、前景係數大（÷ 8）！',
        hat: '重複無限次（計算視差圖層位置）',
        hints: [
          '💡 提示 1：用負號 `-鼠標X` 讓背景跟滑鼠反方向微移，立體景深感立刻浮現！',
          '💡 提示 2：遠景移動幅度要小（`÷ 30`），前景移動幅度要大（`÷ 8`），千萬別設成一樣！',
          '💡 提示 3：順序：① 遠景定位到 (-鼠標X ÷ 30) → ② 前景定位到 (-鼠標X ÷ 8) → ③ 加上平滑緩動過渡。'
        ],
        blocks: [
          { id: 'b1', cat: 'motion',   html: '遠景山脈定位到 x:<span class="av3-pill">-鼠標X ÷ 30</span>（移動慢）' },
          { id: 'b2', cat: 'motion',   html: '前景主角定位到 x:<span class="av3-pill">-鼠標X ÷ 8</span>（移動快）' },
          { id: 'b3', cat: 'operator', html: '套用 <span class="av3-pill">緩動濾波 ÷ 6</span> 讓視差不抖動' },
          { id: 'bt', cat: 'motion',   html: '遠景與前景都用 <span class="av3-pill">相同速度 ÷ 10</span> <span class="av3-trap-tag">完全變平面</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '📄 前景跟遠景速度一樣就完全沒有立體景深感，變回平面圖片了！遠慢近快才是視差秘訣！',
        orderMsg: '🔀 先設定遠景與前景的差異化速度比例，再套用緩動！',
        clearTitle: '🎉 第 2 關通關！裸眼 3D 封面視差成功！', clearSub: '第 3 關「按鈕轉場防連點」已解鎖！'
      },
      {
        shortName: '第 3 關：防連點轉場', simType: 'ui',
        title: '第 3 關：點擊「開始遊戲」防連點與清場轉場',
        desc: '玩家瘋狂連點開始按鈕容易重複觸發遊戲初始化！請加入狀態鎖＋淡出轉場＋廣播並等待！',
        hat: '當角色被點擊（開始遊戲按鈕）',
        hints: [
          '💡 提示 1：先檢查 `是否轉場中 = 0`，一進來立刻設為 `1` 上鎖，防止狂點重複觸發！',
          '💡 提示 2：播放確認音效並讓封面淡出隱藏，再執行「廣播 [進入遊戲] 並等待」清理封面！',
          '💡 提示 3：順序：① 檢查並上鎖 轉場中 = 1 → ② 封面虛像淡出並隱藏 → ③ 廣播 [進入遊戲] 並等待。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',   html: '檢查 <span class="av3-pill">轉場中 = 0</span> 並立即設為 <span class="av3-pill">1</span>（防連點鎖）' },
          { id: 'b2', cat: 'looks', html: '重複 10 次虛像增加 10 → <span class="av3-pill">隱藏</span> 封面元件' },
          { id: 'b3', cat: 'event', html: '廣播訊息 <span class="av3-pill">進入遊戲關卡</span> 並等待' },
          { id: 'bt', cat: 'event', html: '不上鎖直接 <span class="av3-pill">廣播進入遊戲</span> <span class="av3-trap-tag">連點會重疊生成</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '💥 沒加防連點鎖，玩家狂點兩下直接開出兩套重疊的敵人與音樂！請先上鎖再轉場！',
        orderMsg: '🔀 必須先上防連點鎖 → 淡出隱藏封面 → 最後才廣播進入遊戲！',
        clearTitle: '🏆 三關全破！AAA 級遊戲封面與 UI 大師！', clearSub: '彈性按鈕、立體視差與防連點轉場全都完美掌握！'
      }
    ],

    'game-mechanics-11': [
      {
        shortName: '第 1 關：迷宮防卡牆', simType: 'arcade',
        title: '第 1 關：迷宮碰牆回退演算法（防卡死）',
        desc: '做迷宮遊戲最常發生「撞牆後就永遠卡在牆壁裡動彈不得」！請排對「先試探移動 → 碰牆立刻退回原步數」的黃金模式！',
        hat: '當按下方向鍵移動時',
        hints: [
          '💡 提示 1：要先讓角色往前跨出一步（例如 `x 改變 6`），才能偵測下一步有沒有撞到牆壁！',
          '💡 提示 2：如果「碰到牆壁顏色」，立刻把剛剛跨出的步數反方向退回來（`x 改變 -6`）！',
          '💡 提示 3：順序：① x 座標改變 +6 → ② 如果 碰到牆壁 → ③ 立即退回 x 座標改變 -6。'
        ],
        blocks: [
          { id: 'b1', cat: 'motion',  html: 'x 座標改變 <span class="av3-pill">+6</span>（試探前進）' },
          { id: 'b2', cat: 'control', html: '如果 <span class="av3-pill">碰到牆壁顏色?</span> 那麼' },
          { id: 'b3', cat: 'motion',  html: 'x 座標改變 <span class="av3-pill">-6</span>（立刻等量退回！）' },
          { id: 'bt', cat: 'motion',  html: '碰到牆壁時 <span class="av3-pill">停止移動不退回</span> <span class="av3-trap-tag">直接卡死牆內</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🧱 卡牆啦！角色已經陷進牆壁 6px 卻沒退回，變成永遠卡死在牆裡動不了！一定要等量退回 `-6`！',
        orderMsg: '🔀 要先試探移動 `+6` → 判斷碰牆 → 再退回 `-6`！',
        clearTitle: '🎉 第 1 關通關！迷宮滑順貼牆絕不卡死！', clearSub: '第 2 關「動態血條比例連動」已解鎖！'
      },
      {
        shortName: '第 2 關：動態血條', simType: 'arcade',
        title: '第 2 關：畫筆動態血條 ＋ 零血量保護',
        desc: '角色扣血時血條長度要依「目前血量 ÷ 最大血量」即時縮短，而且血量不能扣成負數（如 -20）破圖！',
        hat: '當收到訊息 [玩家扣血並重繪血條]',
        hints: [
          '💡 提示 1：扣血後第一件事就是檢查「如果 HP < 0 設為 0」，防止血條往反方向畫出去！',
          '💡 提示 2：重繪血條前要「筆跡全部清除」，再依 `(HP ÷ 最大HP) × 滿格寬度` 畫出綠/紅血條！',
          '💡 提示 3：順序：① HP 扣減並夾緊 ≥ 0 → ② 筆跡全部清除 → ③ 依比例畫出血條長度。'
        ],
        blocks: [
          { id: 'b1', cat: 'var', html: '扣減 <span class="av3-pill">HP</span> 並限制 <span class="av3-pill">HP ≥ 0</span>（防負數破圖）' },
          { id: 'b2', cat: 'pen', html: '筆跡全部清除 → 定位到血條左端並 <span class="av3-pill">下筆</span>' },
          { id: 'b3', cat: 'pen', html: '移動 <span class="av3-pill">(HP ÷ MaxHP) × 120</span> 點 → 停筆' },
          { id: 'bt', cat: 'var', html: '允許 HP 扣到 <span class="av3-pill">-40</span> 繼續畫 <span class="av3-trap-tag">血條反向爆出</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🩸 破圖了！HP 變成負數後血條往左邊反向穿出外框啦！務必先夾緊 `HP ≥ 0`！',
        orderMsg: '🔀 先更新並保護 HP → 清空舊筆跡 → 再依比例重繪新血條！',
        clearTitle: '🎉 第 2 關通關！專業 HUD 血條完成！', clearSub: '第 3 關「無敵冷卻防秒殺」已解鎖！'
      },
      {
        shortName: '第 3 關：無敵幀冷卻', simType: 'arcade',
        title: '第 3 關：受傷無敵時間（i-Frames）防一碰秒殺',
        desc: '在每秒 30 幀的迴圈裡，碰到敵人如果不加無敵時間，短短 1 秒會扣血 30 次直接被秒殺！',
        hat: '重複無限次（偵測是否碰到敵人）',
        hints: [
          '💡 提示 1：必須同時滿足「碰到敵人」且「無敵中 = 0」才扣血！',
          '💡 提示 2：扣血後立刻把 `無敵中` 設為 1、閃爍 0.8 秒，結束後再把 `無敵中` 改回 0！',
          '💡 提示 3：順序：① 如果 碰到敵人 且 無敵中 = 0 → ② 扣 1 滴血並設 無敵中 = 1 → ③ 閃爍等待 0.8 秒後解除無敵。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '如果 <span class="av3-pill">碰到敵人 且 無敵中 = 0</span> 那麼' },
          { id: 'b2', cat: 'var',     html: 'HP 改變 <span class="av3-pill">-1</span> 並設 <span class="av3-pill">無敵中 = 1</span>' },
          { id: 'b3', cat: 'looks',   html: '閃爍 0.8 秒後將 <span class="av3-pill">無敵中</span> 設回 <span class="av3-pill">0</span>' },
          { id: 'bt', cat: 'var',     html: '每幀只要碰到敵人就立刻 <span class="av3-pill">HP - 1</span> <span class="av3-trap-tag">0.2 秒被秒殺</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '💀 一秒扣 30 滴血瞬間被秒殺了！經典動作遊戲必加「無敵幀冷卻」保護玩家！',
        orderMsg: '🔀 先判斷「無敵中 = 0」→ 扣血並開無敵 → 閃爍結束再關閉無敵！',
        clearTitle: '🏆 三關全破！經典街機機制大師！', clearSub: '迷宮防卡牆、比例血條與無敵幀冷卻全部過關！'
      }
    ],

    'intro-outro-lab': [
      {
        shortName: '第 1 關：片頭緩動進場', simType: 'ui',
        title: '第 1 關：Logo 緩動飛入與彈性放大',
        desc: '設計專業 YouTube 頻道片頭！讓 Logo 從畫面外平滑緩動飛到中心 (0,0)，同步解除虛像淡入！',
        hat: '當收到訊息 [播放片頭動畫]',
        hints: [
          '💡 提示 1：啟動前先初始化把 Logo 放到左側 (-240, 0)、虛像設 100（全透明）再顯示！',
          '💡 提示 2：重複 25 次用緩動公式 `(0 - x) ÷ 5` 飛向中央，同時虛像減少 4！',
          '💡 提示 3：順序：① 定位 (-240,0) 與 虛像 100 → ② 重複緩動逼近中心並淡入 → ③ 歸正到精準 (0,0) 與 虛像 0。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',   html: '定位到 (-240,0)・虛像設 <span class="av3-pill">100</span>・顯示' },
          { id: 'b2', cat: 'motion',  html: '重複 25 次：x 改變 <span class="av3-pill">(0 - x) ÷ 5</span> ＋ 虛像 -4' },
          { id: 'b3', cat: 'motion',  html: '精準定位到 <span class="av3-pill">(0, 0)</span> 並清除圖像效果' },
          { id: 'bt', cat: 'motion',  html: '用固定速度直接 <span class="av3-pill">瞬移定位 (0,0)</span> <span class="av3-trap-tag">毫無動畫感</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 直接瞬移就失去緩動飛入的專業片頭質感了！換上 `(0 - x) ÷ 5` 絲滑進場吧！',
        orderMsg: '🔀 先初始化到畫面外 → 緩動飛入 → 最後定格歸正！',
        clearTitle: '🎉 第 1 關通關！高質感片頭緩動完成！', clearSub: '第 2 關「雙軌平行閃光」已解鎖！'
      },
      {
        shortName: '第 2 關：雙軌閃光', simType: 'ui',
        title: '第 2 關：非阻塞廣播觸發平行掃光特效',
        desc: 'Logo 停在中央時要同時發射星芒掃光與文字字幕！請選用正確的「非阻塞廣播」讓兩條特效同步展開！',
        hat: '當 Logo 飛入定位完成',
        hints: [
          '💡 提示 1：要讓「星芒特效」跟「字幕彈出」同時發生，不能用會卡住的「廣播並等待」！',
          '💡 提示 2：先非阻塞「廣播 [星芒掃光]」，下一行立刻執行主文字脈動放大！',
          '💡 提示 3：順序：① 廣播 [星芒掃光]（不等待）→ ② 同步播放音效與字幕脈動 → ③ 等待 1.5 秒準備收尾。'
        ],
        blocks: [
          { id: 'b1', cat: 'event',   html: '廣播訊息 <span class="av3-pill">星芒掃光</span>（不等待，雙軌平行！）' },
          { id: 'b2', cat: 'looks',   html: '主標題同步彈跳放大並播 <span class="av3-pill">開場音效</span>' },
          { id: 'b3', cat: 'control', html: '停留展示 <span class="av3-pill">1.5</span> 秒供觀眾閱讀' },
          { id: 'bt', cat: 'event',   html: '廣播 <span class="av3-pill">星芒掃光</span> 並等待 <span class="av3-trap-tag">字幕被卡住延遲</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⏳ 用了「並等待」導致字幕卡住，等星芒整個播完才跳出來，節奏全斷掉了！請換不等待廣播！',
        orderMsg: '🔀 先發出非阻塞廣播 → 立刻同步做主標題彈跳 → 最後才停留展示！',
        clearTitle: '🎉 第 2 關通關！雙軌平行特效超吸睛！', clearSub: '第 3 關「黑幕淡出轉場片尾」已解鎖！'
      },
      {
        shortName: '第 3 關：片尾黑幕轉場', simType: 'ui',
        title: '第 3 關：兩段式黑幕淡出切換片尾',
        desc: '專業片頭接正片／片尾絕不硬切！請排對「黑幕移到最上層淡入 → 巔峰清場換幕 → 黑幕淡出隱藏」三部曲！',
        hat: '當收到訊息 [黑幕轉場]',
        hints: [
          '💡 提示 1：黑幕遮罩一定要「移到最上層」才能蓋住所有角色，再從透明淡入成全黑！',
          '💡 提示 2：全黑的那一瞬間才「廣播 [切換下一幕] 並等待」，最後再讓黑幕淡出並隱藏！',
          '💡 提示 3：順序：① 黑幕移到最上層並淡入全黑 → ② 全黑巔峰廣播切換場景 → ③ 黑幕淡出並隱藏。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks', html: '黑幕移到 <span class="av3-pill">最上層</span> → 虛像從 100 減至 0（全黑）' },
          { id: 'b2', cat: 'event', html: '全黑瞬間：廣播 <span class="av3-pill">切換下一幕</span> 並等待' },
          { id: 'b3', cat: 'looks', html: '黑幕虛像從 0 增至 100 → <span class="av3-pill">隱藏</span>' },
          { id: 'bt', cat: 'looks', html: '轉場完黑幕留在畫面上 <span class="av3-pill">不隱藏</span> <span class="av3-trap-tag">擋住點擊滑鼠</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⬛ 黑幕沒隱藏會變成隱形牆擋住下方所有按鈕點擊！淡出完一定要執行「隱藏」！',
        orderMsg: '🔀 兩段式轉場順序：淡入全黑 → 趁全黑換景 → 淡出並隱藏！',
        clearTitle: '🏆 三關全破！片頭片尾動態設計大師！', clearSub: '緩動進場、雙軌平行掃光與兩段式黑幕轉場全部通關！'
      }
    ],

    'multi-scene-anim': [
      {
        shortName: '第 1 關：導演清場', simType: 'ui',
        title: '第 1 關：換幕前「廣播重置全部並等待」',
        desc: '18 個角色的多幕劇最怕上一幕角色殘留穿幫！請建立導演總控「先清場並等待 → 換背景 → 啟動新幕」標準流程！',
        hat: '當導演切換到 [第 2 幕]',
        hints: [
          '💡 提示 1：換幕第一步一定要先「廣播 [重置全部] 並等待」，確保全部 18 個角色都停掉舊腳本、刪光分身並隱藏！',
          '💡 提示 2：清場完成後再切換對應背景，最後才廣播啟動「第 2 幕演出」！',
          '💡 提示 3：順序：① 廣播 [重置全部] 並等待 → ② 背景換成第 2 幕 → ③ 廣播 [第 2 幕開始] 並等待。'
        ],
        blocks: [
          { id: 'b1', cat: 'event', html: '廣播訊息 <span class="av3-pill">重置全部</span> 並等待（全部隱藏停腳本）' },
          { id: 'b2', cat: 'looks', html: '背景換成 <span class="av3-pill">Scene2_教室</span>' },
          { id: 'b3', cat: 'event', html: '廣播訊息 <span class="av3-pill">第 2 幕開始</span> 並等待' },
          { id: 'bt', cat: 'event', html: '不清場直接 <span class="av3-pill">廣播第 2 幕</span> <span class="av3-trap-tag">第 1 幕角色穿幫重疊</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '👻 穿幫啦！第 1 幕的角色與舊分身還留在螢幕上搶鏡頭！換幕必先「廣播 [重置全部] 並等待」！',
        orderMsg: '🔀 先徹底清場 → 切換新背景 → 再啟動第 2 幕演員登場！',
        clearTitle: '🎉 第 1 關通關！零穿幫導演清場架構完成！', clearSub: '第 2 關「對話接力零搶話」已解鎖！'
      },
      {
        shortName: '第 2 關：對話接力', simType: 'ui',
        title: '第 2 關：廣播並等待實現零搶話對話接力',
        desc: '原版劇本靠人工心算「等待 3.2 秒」排對話，只要改一句台詞整部劇就搶話大亂！請改用導演「廣播並等待」串聯角色台詞！',
        hat: '當收到訊息 [第 2 幕對話劇本]',
        hints: [
          '💡 提示 1：每個角色的台詞都用「廣播 [角色A說話] 並等待」觸發，自動等他講完才接下一句！',
          '💡 提示 2：絕不要用不等待廣播或亂猜秒數，否則兩位演員同時開口文字框直接撞車！',
          '💡 提示 3：順序：① 廣播 [主角開場] 並等待 → ② 廣播 [配角回應] 並等待 → ③ 廣播 [合體歡呼] 並等待。'
        ],
        blocks: [
          { id: 'b1', cat: 'event', html: '廣播訊息 <span class="av3-pill">主角說台詞</span> 並等待' },
          { id: 'b2', cat: 'event', html: '廣播訊息 <span class="av3-pill">配角接話回應</span> 並等待' },
          { id: 'b3', cat: 'event', html: '廣播訊息 <span class="av3-pill">全員合體歡呼</span> 並等待' },
          { id: 'bt', cat: 'event', html: '同時發送 3 個 <span class="av3-pill">不等待廣播</span> <span class="av3-trap-tag">全員搶話撞在一起</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '📢 全場大搶話！所有角色同時講話文字框重疊完全看不清楚！用「廣播並等待」一秒變整齊！',
        orderMsg: '🔀 請按劇情順序：主角開場 → 配角回應 → 全員歡呼！',
        clearTitle: '🎉 第 2 關通關！零搶話專業分鏡對話！', clearSub: '第 3 關「分身 _isClone 隔離」已解鎖！'
      },
      {
        shortName: '第 3 關：分身隔離', simType: 'ui',
        title: '第 3 關：用私有變數 _isClone 防止分身生分身',
        desc: '多幕動畫裡同一角色可能跨幕重複廣播，如果沒區分本尊 (`0`) 與分身 (`1`)，廣播會讓分身自己又生分身造成數量爆炸！',
        hat: '當收到訊息 [生成舞台配角群]',
        hints: [
          '💡 提示 1：先檢查 `如果 _isClone = 0`（確認是本尊）才允許建立分身！',
          '💡 提示 2：建立分身前先把 `_isClone` 設為 1，建完立刻把本尊的 `_isClone` 改回 0！',
          '💡 提示 3：順序：① 如果 _isClone = 0（本尊才執行）→ ② 設 _isClone = 1 並建立分身 → ③ 本尊 _isClone 歸零為 0。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '如果 <span class="av3-pill">_isClone = 0</span>（僅本尊執行）那麼' },
          { id: 'b2', cat: 'control', html: '設 <span class="av3-pill">_isClone = 1</span> → 建立 <span class="av3-pill">自己</span> 的分身' },
          { id: 'b3', cat: 'var',     html: '將本尊 <span class="av3-pill">_isClone</span> 設回 <span class="av3-pill">0</span>（隔離完成）' },
          { id: 'bt', cat: 'control', html: '不檢查直接 <span class="av3-pill">建立分身</span> <span class="av3-trap-tag">分身指數倍增爆炸</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '💥 分身大爆炸！每次廣播本尊＋分身一起生分身（1→2→4→8→16…）瞬間卡死舞台！',
        orderMsg: '🔀 先過濾本尊 `_isClone = 0` → 建分身時標記為 1 → 最後本尊立刻歸零！',
        clearTitle: '🏆 三關全破！18 角色多幕劇總導演！', clearSub: '清場重置、對話接力與 _isClone 防爆隔離全部通關！'
      }
    ],

    'nested-loop': [
      {
        shortName: '第 1 關：單排陣列', simType: 'pen',
        title: '第 1 關：內層迴圈畫出一整排方陣',
        desc: '巢狀迴圈的基礎是先寫好「內層迴圈」：把角色放到該列起點，重複 5 次「蓋章 → x 增加間距」，排出一條整齊的橫排！',
        hat: '當收到訊息 [繪製單排方陣]',
        hints: [
          '💡 提示 1：畫之前先「筆跡全部清除」並定位到左側起點 `x = -140`！',
          '💡 提示 2：在內層重複 5 次裡，先「蓋章」再「x 座標改變 70」才不會漏掉第一格！',
          '💡 提示 3：順序：① 清除筆跡並定位起點 → ② 重複 5 次 → ③ 蓋章並 x 改變 +70。'
        ],
        blocks: [
          { id: 'b1', cat: 'pen',     html: '筆跡全部清除 → 定位到 x:<span class="av3-pill">-140</span> y:<span class="av3-pill">80</span>' },
          { id: 'b2', cat: 'control', html: '內層迴圈：重複 <span class="av3-pill">5</span> 次' },
          { id: 'b3', cat: 'pen',     html: '蓋章 → x 座標改變 <span class="av3-pill">+70</span>' },
          { id: 'bt', cat: 'motion',  html: '忘記改變 x 座標 <span class="av3-trap-tag">5 個全部疊在同點</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 沒改變 x 座標，5 顆圖案全部疊在同一個點上，看起來只剩 1 顆啦！',
        orderMsg: '🔀 先清畫布定位起點 → 啟動內層迴圈 → 蓋章並右移！',
        clearTitle: '🎉 第 1 關通關！整齊單排陣列完成！', clearSub: '第 2 關「外層換行二維矩陣」已解鎖！'
      },
      {
        shortName: '第 2 關：換行矩陣', simType: 'pen',
        title: '第 2 關：外層換行（x 歸位 ＋ y 下移）畫出 4×5 矩陣',
        desc: '把單排變成 4 列 5 行的 2D 方陣！最關鍵的細節是：每畫完一橫排後，一定要「x 回到最左邊、y 往下移一格」！',
        hat: '當外層迴圈（重複 4 列）每執行完一列',
        hints: [
          '💡 提示 1：如果只讓 y 往下移卻忘了把 x 設回起點 `-140`，第二列會衝出舞台右邊消失！',
          '💡 提示 2：外層先將 `x 設為 -140`，接著跑完內層 5 格，然後 `y 改變 -60` 換下一列！',
          '💡 提示 3：順序：① 外層重複 4 次 → ② 將 x 設回起點 -140 → ③ 跑完內層 5 格蓋章 → ④ y 座標改變 -60 換行。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '外層迴圈：重複 <span class="av3-pill">4</span> 列' },
          { id: 'b2', cat: 'motion',  html: 'x 設為起點 <span class="av3-pill">-140</span>（歸回左邊界！）' },
          { id: 'b3', cat: 'pen',     html: '執行內層 5 格蓋章 → y 座標改變 <span class="av3-pill">-60</span> 換行' },
          { id: 'bt', cat: 'motion',  html: '不重設 x 直接 y - 60 <span class="av3-trap-tag">斜掉衝出右邊界</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '↘️ 跑偏衝出舞台了！沒把 x 歸回左邊界，每列都越畫越右邊變樓梯斜線啦！',
        orderMsg: '🔀 外層每列開始必先將 x 歸位 `-140`，畫完內層再 `y - 60` 換行！',
        clearTitle: '🎉 第 2 關通關！完美 4×5 二維矩陣達成！', clearSub: '第 3 關「零分身蓋章調色盤」已解鎖！'
      },
      {
        shortName: '第 3 關：彩虹萬花盤', simType: 'pen',
        title: '第 3 關：零分身蓋章鋪滿 200+ 格彩虹調色盤',
        desc: '要鋪滿超過 300 格的彩色地毯，用分身會直接爆上限！改用「零分身蓋章＋色相遞增」輕鬆畫出無限格繽紛藝術！',
        hat: '當繪製 10×10 彩虹漸層調色盤',
        hints: [
          '💡 提示 1：改用畫筆「蓋章」完全不消耗 300 分身額度，想畫 500 格都沒問題！',
          '💡 提示 2：每次蓋章後把「顏色特效增加 6」，整個矩陣自然呈現平滑彩虹漸層！',
          '💡 提示 3：順序：① 清除筆跡與圖像效果 → ② 雙層迴圈逐格定位 → ③ 顏色特效 +6 並零分身蓋章。'
        ],
        blocks: [
          { id: 'b1', cat: 'pen',     html: '筆跡全部清除並清除所有圖像效果' },
          { id: 'b2', cat: 'control', html: '雙層迴圈逐格掃描 <span class="av3-pill">(row, col)</span> 座標' },
          { id: 'b3', cat: 'pen',     html: '顏色特效增加 <span class="av3-pill">6</span> → 零分身 <span class="av3-pill">蓋章</span>' },
          { id: 'bt', cat: 'control', html: '每格都用 <span class="av3-pill">建立自己的分身</span> <span class="av3-trap-tag">超過 300 格直接消失</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '💥 用分身鋪大矩陣一下就撞到 300 上限破洞缺角！靜態圖案一律改用「零分身蓋章」才專業！',
        orderMsg: '🔀 先清除舊筆跡 → 雙層掃描座標 → 漸變顏色並蓋章！',
        clearTitle: '🏆 三關全破！巢狀迴圈架構大師！', clearSub: '單排迴圈、二維換行與零分身彩虹蓋章全部精通！'
      }
    ],

    'particles-8in1': [
      {
        shortName: '第 1 關：煙火升空爆炸', simType: 'particles',
        title: '第 1 關：電音煙火升空至頂點爆炸廣播',
        desc: '把煙火分成「升空火箭」與「爆炸火花」兩階段！火箭升空到隨機高度後，定位火花中心並生成 24 顆放射粒子！',
        hat: '當收到訊息 [發射一枚煙火]',
        hints: [
          '💡 提示 1：火箭先從底部 (隨機x, -160) 滑行到空中隨機高度 (y: 40~130)！',
          '💡 提示 2：抵達頂點後記下爆炸座標 `(爆X, 爆Y)`，再用迴圈建立 24 隻放射火花分身！',
          '💡 提示 3：順序：① 滑行升空至隨機頂點 → ② 記錄爆炸座標並播音效 → ③ 重複 24 次建立火花分身。'
        ],
        blocks: [
          { id: 'b1', cat: 'motion',  html: '從底部滑行到空中頂點 <span class="av3-pill">(爆X, 爆Y)</span>' },
          { id: 'b2', cat: 'var',     html: '記錄爆炸中心 <span class="av3-pill">爆X / 爆Y</span> 並播放爆炸音效' },
          { id: 'b3', cat: 'control', html: '重複 <span class="av3-pill">24</span> 次：建立放射火花分身' },
          { id: 'bt', cat: 'control', html: '未升空就在底部建立 <span class="av3-pill">150</span> 隻分身 <span class="av3-trap-tag">2 發就爆 300</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '💥 單發就建 150 隻分身，放兩發煙火直接撞爆 300 上限卡住！每發控管 24 顆最流暢！',
        orderMsg: '🔀 要先升空到頂點 → 記下座標 → 再建立爆炸火花喔！',
        clearTitle: '🎉 第 1 關通關！璀璨煙火準時綻放！', clearSub: '第 2 關「重力拋物線擴散」已解鎖！'
      },
      {
        shortName: '第 2 關：重力拋物線', simType: 'particles',
        title: '第 2 關：粒子隨機初速 ＋ 重力加速度下墜',
        desc: '要讓火花像真實煙火一樣優雅彎曲下墜，必須給每顆粒子私有初速 `(vx, vy)`，每幀再讓 `vy` 減去重力並加空氣阻力！',
        hat: '當火花分身產生',
        hints: [
          '💡 提示 1：誕生時將私有 `vx` 與 `vy` 設為 360° 隨機方向初速！',
          '💡 提示 2：迴圈每幀讓 `x 改變 vx`、`y 改變 vy`，並讓 `vy 改變 -0.25`（重力向下拉）！',
          '💡 提示 3：順序：① 設定私有隨機初速 (vx, vy) → ② 每幀移動 (vx, vy) → ③ vy 減重力 0.25 ＋ vx 乘 0.96 阻尼。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',    html: '設定私有初速 <span class="av3-pill">vx, vy</span>（360° 放射）' },
          { id: 'b2', cat: 'motion', html: '每幀：x 改變 <span class="av3-pill">vx</span>・y 改變 <span class="av3-pill">vy</span>' },
          { id: 'b3', cat: 'var',    html: '重力 <span class="av3-pill">vy - 0.25</span> ＋ 空氣阻力 <span class="av3-pill">vx × 0.96</span>' },
          { id: 'bt', cat: 'motion', html: '沒有重力，粒子永遠 <span class="av3-pill">等速直線飛走</span> <span class="av3-trap-tag">像雷射不像煙火</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 少了重力與空氣阻力，煙火會像死板直線雷射往外射出，完全沒有弧線美感！',
        orderMsg: '🔀 先給定初速 → 依速度移動 → 每幀施加重力與阻力！',
        clearTitle: '🎉 第 2 關通關！真實物理煙火弧線超美！', clearSub: '第 3 關「淡出回收防卡頓」已解鎖！'
      },
      {
        shortName: '第 3 關：淡出與回收', simType: 'particles',
        title: '第 3 關：粒子漸淡消失並「刪除此分身」',
        desc: '最後一步！確保每顆火花與雨滴在生命結束時漸漸透明並徹底刪除，讓 8 合 1 粒子引擎連放一小時都穩跑 60fps！',
        hat: '當火花粒子持續下墜時',
        hints: [
          '💡 提示 1：每幀讓虛像特效增加 4（漸漸變透明）並微幅縮小尺寸！',
          '💡 提示 2：重複直到虛像 ≥ 100（全透明）後，一定要執行「刪除此分身」！',
          '💡 提示 3：順序：① 重複 25 次：虛像 +4 且 尺寸 -2 → ② 粒子計數減 1 → ③ 刪除此分身。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',   html: '重複 25 次：虛像增加 <span class="av3-pill">4</span> ＋ 尺寸改變 <span class="av3-pill">-2</span>' },
          { id: 'b2', cat: 'var',     html: '將 <span class="av3-pill">存活粒子數</span> 改變 <span class="av3-pill">-1</span>' },
          { id: 'b3', cat: 'control', html: '刪除 <span class="av3-pill">此分身</span>（完整釋放額度）' },
          { id: 'bt', cat: 'looks',   html: '全透明後只寫 <span class="av3-pill">隱藏</span> <span class="av3-trap-tag">分身累積到 300 卡死</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '👻 隱藏不會刪除分身！幾發煙火後就塞滿 300 隻幽靈粒子卡死啦！請務必「刪除此分身」！',
        orderMsg: '🔀 先完整跑完淡出迴圈 → 扣計數 → 最後再刪除此分身！',
        clearTitle: '🏆 三關全破！粒子物理特效工程師！', clearSub: '兩段煙火、重力拋物線與零洩漏回收全部過關！'
      }
    ],

    'pen-art-6': [
      {
        shortName: '第 1 關：畫筆歸位', simType: 'pen',
        title: '第 1 關：畫筆啟動四步歸零（消除殘留斜線）',
        desc: '新手寫畫筆最常遇到「一開始就從角落拖出一條醜醜的直線」！請排對「停筆 → 清除 → 定位 → 下筆」黃金四步！',
        hat: '當 🏴 綠旗被點擊（準備畫圖）',
        hints: [
          '💡 提示 1：一定要在「定位到 (0,0)」之前先「停筆」！不然移動的瞬間就會拖出一條殘留線！',
          '💡 提示 2：停筆並清除舊畫布、定位到起點之後，最後一步才是「下筆」！',
          '💡 提示 3：順序：① 停筆 → ② 筆跡全部清除 → ③ 定位到 (0,0) 與設筆色 → ④ 下筆開始繪製。'
        ],
        blocks: [
          { id: 'b1', cat: 'pen',    html: '<span class="av3-pill">停筆</span>（先抬起筆尖防拖線！）' },
          { id: 'b2', cat: 'pen',    html: '筆跡全部清除 → 定位到 <span class="av3-pill">(0, 0)</span>' },
          { id: 'b3', cat: 'pen',    html: '設定筆色與粗細 → <span class="av3-pill">下筆</span>' },
          { id: 'bt', cat: 'pen',    html: '先 <span class="av3-pill">下筆</span> 再定位到 (0,0) <span class="av3-trap-tag">拖出一條醜斜線</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🖍️ 看畫布上拖出一條從上次殘留位置連到中心的大斜線了！必須「先停筆 → 定位 → 再下筆」！',
        orderMsg: '🔀 順序錯了！記得口訣：先「停筆」→ 清除並定位 → 最後才「下筆」！',
        clearTitle: '🎉 第 1 關通關！畫布潔淨零殘線！', clearSub: '第 2 關「正多邊形 360÷N 公式」已解鎖！'
      },
      {
        shortName: '第 2 關：正多邊形', simType: 'pen',
        title: '第 2 關：外角公式「右轉 360 ÷ 邊數」畫出正六邊形',
        desc: '畫任何正 N 邊形只要記住數學外角定理：轉一圈總共 360°，重複 N 次、每次轉 `360 ÷ N` 度！',
        hat: '當呼叫自訂積木 [畫正 N 邊形 (邊數=6)]',
        hints: [
          '💡 提示 1：要畫正六邊形，迴圈要重複 `邊數 (6)` 次！',
          '💡 提示 2：每走完一條邊（移動 70 點），要右轉 `360 ÷ 邊數` 度（也就是 60°），不能轉固定 90°！',
          '💡 提示 3：順序：① 重複 邊數(6) 次 → ② 移動 70 點畫邊 → ③ 右轉 360 ÷ 邊數 度。'
        ],
        blocks: [
          { id: 'b1', cat: 'control',  html: '重複 <span class="av3-pill">邊數 (N)</span> 次' },
          { id: 'b2', cat: 'motion',   html: '移動 <span class="av3-pill">70</span> 點（畫出一條邊）' },
          { id: 'b3', cat: 'operator', html: '右轉 <span class="av3-pill">360 ÷ 邊數</span> 度（外角公式！）' },
          { id: 'bt', cat: 'motion',   html: '固定右轉 <span class="av3-pill">90</span> 度 <span class="av3-trap-tag">只會畫正方形</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🟧 寫死右轉 90° 只會畫出正方形並重複覆蓋，畫不出正六邊形！請改用「右轉 360 ÷ 邊數」！',
        orderMsg: '🔀 啟動重複 N 次 → 往前移動畫邊 → 再轉外角 `360 ÷ N`！',
        clearTitle: '🎉 第 2 關通關！數學外角公式精準閉合！', clearSub: '第 3 關「旋轉萬花筒藝術」已解鎖！'
      },
      {
        shortName: '第 3 關：萬花筒疊加', simType: 'pen',
        title: '第 3 關：雙層旋轉 ＋ 筆色漸變萬花筒',
        desc: '把剛剛的正六邊形包進外層旋轉迴圈（重複 18 次、每次轉 20° 並改變筆色），瞬間綻放令人驚嘆的幾何萬花筒！',
        hat: '當收到訊息 [繪製幾何花瓣萬花筒]',
        hints: [
          '💡 提示 1：外層重複 18 次（`18 × 20° = 360°` 剛好轉滿一整圈對稱圖騰）！',
          '💡 提示 2：每次畫完一個花瓣正多邊形後，要「右轉 20 度」並讓「畫筆顏色增加 6」！',
          '💡 提示 3：順序：① 外層重複 18 次 → ② 呼叫畫正多邊形花瓣 → ③ 右轉 20 度 ＋ 筆色增加 6。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '外層重複 <span class="av3-pill">18</span> 次（18 × 20° = 360°）' },
          { id: 'b2', cat: 'pen',     html: '呼叫 <span class="av3-pill">畫正六邊形</span> 繪製一片花瓣' },
          { id: 'b3', cat: 'motion',  html: '右轉 <span class="av3-pill">20</span> 度 ＋ 畫筆顏色增加 <span class="av3-pill">6</span>' },
          { id: 'bt', cat: 'motion',  html: '畫完花瓣 <span class="av3-pill">不旋轉角度</span> <span class="av3-trap-tag">18 層疊成同一個</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 每次畫完花瓣沒旋轉角度，18 個六邊形全部疊在同一處看不出萬花筒！加上右轉 20° 吧！',
        orderMsg: '🔀 外層迴圈 → 畫出單片花瓣 → 旋轉 20° 並漸變筆色！',
        clearTitle: '🏆 三關全破！100% 畫筆生成藝術大師！', clearSub: '零殘線歸零、360÷N 外角與對稱萬花筒全都掌握！'
      }
    ],

    'platform-physics-3in1': [
      {
        shortName: '第 1 關：重力與落地', simType: 'physics',
        title: '第 1 關：重力加速度 `vy` 與落地防陷地',
        desc: '平台遊戲的靈魂是「垂直速度 `vy`」：在空中時 `vy` 每幀受重力遞減，碰到地板時立刻把 `vy` 歸零並推回地面上！',
        hat: '重複無限次（平台重力物理核心）',
        hints: [
          '💡 提示 1：每幀先施加重力 `將 vy 改變 -1.2`，再讓角色的 `y 座標改變 vy`！',
          '💡 提示 2：一旦偵測到碰到地板，立刻將 `vy` 設為 0 並將腳底貼齊地面，才不會陷進地底！',
          '💡 提示 3：順序：① 將 vy 改變 -1.2（重力）→ ② y 座標改變 vy → ③ 碰到地板則 vy 設為 0 並貼齊地面。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',     html: '將 <span class="av3-pill">vy</span> 改變 <span class="av3-pill">-1.2</span>（重力加速度）' },
          { id: 'b2', cat: 'motion',  html: 'y 座標改變 <span class="av3-pill">vy</span>' },
          { id: 'b3', cat: 'control', html: '如果 <span class="av3-pill">碰到地板?</span> 則設 <span class="av3-pill">vy = 0</span> 並貼齊地面' },
          { id: 'bt', cat: 'var',     html: '忘記歸零，落地後 <span class="av3-pill">vy 繼續負值累加</span> <span class="av3-trap-tag">直接穿地板掉下去</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🕳️ 穿模掉進地底了！落地時沒把 `vy` 歸零並推回地面，重力會一直把角色往下拉穿地板！',
        orderMsg: '🔀 先施加重力改 `vy` → 再移動 `y` → 最後偵測地板歸零！',
        clearTitle: '🎉 第 1 關通關！扎實平台重力引擎完成！', clearSub: '第 2 關「完美二段跳計數器」已解鎖！'
      },
      {
        shortName: '第 2 關：二段跳躍', simType: 'physics',
        title: '第 2 關：跳躍次數計數器 ＋ 防按住連發吞跳',
        desc: '原版二段跳只要按住上鍵就會在 0.03 秒內瞬間把兩次跳躍全吃光！請用「剩餘跳躍次數」＋「放開按鍵鎖」修復！',
        hat: '當按下 [上鍵 / 空白鍵] 觸發跳躍',
        hints: [
          '💡 提示 1：每次落地時把 `剩餘跳躍` 補滿為 `2`；起跳時檢查 `剩餘跳躍 > 0` 才能跳！',
          '💡 提示 2：起跳把 `vy` 設為 `+14` 且 `剩餘跳躍 - 1`，接著「等待直到 <未按下跳躍鍵>」防止按住連發吞掉二段跳！',
          '💡 提示 3：順序：① 判斷 剩餘跳躍 > 0 → ② 設 vy = +14 並 剩餘跳躍 - 1 → ③ 等待放開跳躍鍵（防吞跳）。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '如果 <span class="av3-pill">剩餘跳躍 &gt; 0</span> 那麼（落地時補回 2）' },
          { id: 'b2', cat: 'var',     html: '將 <span class="av3-pill">vy</span> 設為 <span class="av3-pill">+14</span> ＋ 剩餘跳躍 <span class="av3-pill">-1</span>' },
          { id: 'b3', cat: 'control', html: '等待直到 <span class="av3-pill">不成立 (按下跳躍鍵)</span>（防吞跳！）' },
          { id: 'bt', cat: 'control', html: '不等待放開按鍵 <span class="av3-trap-tag">按一次瞬間吞掉二段跳</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚡ 吞跳 Bug 重現！按住上鍵不到 0.06 秒，第 1 跳跟第 2 跳同時被吃光，空中根本無法二段跳！',
        orderMsg: '🔀 先檢查剩餘次數 → 設向上初速並扣 1 次 → 最後等待放開按鍵！',
        clearTitle: '🎉 第 2 關通關！手感滿分的二段跳完成！', clearSub: '第 3 關「牛頓拋物線彈道」已解鎖！'
      },
      {
        shortName: '第 3 關：拋物線彈道', simType: 'physics',
        title: '第 3 關：水平等速 × 垂直加速合成拋物線',
        desc: '將砲彈初速依仰角拆解成 `vx = 初速 × cos(角度)` 與 `vy = 初速 × sin(角度)`，精準命中遠方靶心！',
        hat: '當發射砲彈（仰角 45°・初速 14）',
        hints: [
          '💡 提示 1：發射瞬間先用三角函數把初速拆成水平速度 `vx` 與垂直速度 `vy`！',
          '💡 提示 2：飛行過程中水平 `vx` 維持等速，垂直 `vy` 每幀受重力遞減 `-0.5`，自然畫出完美拋物線！',
          '💡 提示 3：順序：① 拆解初速 vx = V·cosθ, vy = V·sinθ → ② 每幀移動 (vx, vy) 並扣重力 → ③ 命中目標或落地停止。'
        ],
        blocks: [
          { id: 'b1', cat: 'operator', html: '初速分解：<span class="av3-pill">vx = V·cosθ</span>、<span class="av3-pill">vy = V·sinθ</span>' },
          { id: 'b2', cat: 'motion',   html: '每幀：x 改 <span class="av3-pill">vx</span>・y 改 <span class="av3-pill">vy</span>・vy 減重力 <span class="av3-pill">0.5</span>' },
          { id: 'b3', cat: 'control',  html: '碰到 <span class="av3-pill">靶心或地板</span> 時停下並觸發命中特效' },
          { id: 'bt', cat: 'var',      html: '把重力也加在水平 <span class="av3-pill">vx - 0.5</span> <span class="av3-trap-tag">砲彈倒飛回來</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '😂 砲彈飛到一半往後倒飛回來砸自己了！重力只作用在垂直 `vy`，水平 `vx` 應該保持等速！',
        orderMsg: '🔀 先拆解初速分量 → 進行拋物線飛行更新 → 最後做命中判定！',
        clearTitle: '🏆 三關全破！平台物理引擎宗師！', clearSub: '重力落地、防吞跳二段跳與牛頓拋物線彈道全部征服！'
      }
    ],

    'scratch-10-games': [
      {
        shortName: '第 1 關：球拍反彈', simType: 'arcade',
        title: '第 1 關：Pong 彈球碰板反彈（防黏板卡球）',
        desc: '經典打磚塊／Pong 遊戲裡，球碰到球拍時要把方向反彈為 `180 - 方向`，並且立刻往上推離球拍防黏死！',
        hat: '重複無限次（彈球移動與碰撞）',
        hints: [
          '💡 提示 1：球每幀往前移動 8 點並「碰到邊緣就反彈」！',
          '💡 提示 2：當碰到球拍時，將方向設為 `180 - 方向`（鏡像反射），且立刻「y 座標改變 +10」脫離球拍！',
          '💡 提示 3：順序：① 移動 8 點並碰邊緣反彈 → ② 若碰到球拍設方向 180 - 方向 → ③ 立刻推離球拍並加 1 分。'
        ],
        blocks: [
          { id: 'b1', cat: 'motion',  html: '移動 <span class="av3-pill">8</span> 點 ＋ 碰到邊緣就反彈' },
          { id: 'b2', cat: 'control', html: '如果 <span class="av3-pill">碰到球拍?</span> 則面朝 <span class="av3-pill">180 - 方向</span> 度' },
          { id: 'b3', cat: 'motion',  html: '立刻移動 <span class="av3-pill">12</span> 點脫離球拍 ＋ 分數 <span class="av3-pill">+1</span>' },
          { id: 'bt', cat: 'motion',  html: '碰球拍只轉 180° <span class="av3-pill">不脫離球拍</span> <span class="av3-trap-tag">球黏在板子裡抽搐</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🏓 黏球 Bug 重現！球還卡在球拍判定範圍內，下一幀又反彈回來在板子裡狂抖！反彈後務必推離！',
        orderMsg: '🔀 先移動球體 → 偵測球拍轉向 → 再推離並加分！',
        clearTitle: '🎉 第 1 關通關！零黏球俐落反彈達成！', clearSub: '第 2 關「收集物重生與計分」已解鎖！'
      },
      {
        shortName: '第 2 關：接物計分', simType: 'arcade',
        title: '第 2 關：天降金幣計分 ＋ 動態加速曲線',
        desc: '讓接金幣遊戲越玩越刺激！每次接到金幣除了加分與隨機回到頂端，還要依分數微幅提升掉落速度！',
        hat: '當金幣往下掉落時',
        hints: [
          '💡 提示 1：每幀讓金幣 `y 座標改變 -掉落速度` 持續下墜！',
          '💡 提示 2：碰到玩家時分數 `+1`、播音效，並立刻把金幣傳送回頂端 `(隨機 -200~200, 170)`！',
          '💡 提示 3：順序：① y 座標改變 -速度 → ② 碰到玩家則分數 +1 → ③ 傳回頂端隨機 x 並微幅加速。'
        ],
        blocks: [
          { id: 'b1', cat: 'motion',  html: 'y 座標改變 <span class="av3-pill">-掉落速度</span>' },
          { id: 'b2', cat: 'control', html: '如果 <span class="av3-pill">碰到玩家?</span> 則分數 <span class="av3-pill">+1</span> 並播音效' },
          { id: 'b3', cat: 'motion',  html: '定位回頂端 <span class="av3-pill">(隨機 -200~200, 170)</span> 並加速' },
          { id: 'bt', cat: 'var',     html: '碰到玩家 <span class="av3-pill">不傳回頂端</span> <span class="av3-trap-tag">1 顆金幣連刷 20 分</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🤑 刷分外掛 Bug！金幣碰完玩家沒立刻傳回頂端，穿過身體的幾幀內連續加了十幾分！',
        orderMsg: '🔀 先掉落 → 偵測碰到玩家加分 → 立刻傳送回頂端重生！',
        clearTitle: '🎉 第 2 關通關！零刷分街機計分系統！', clearSub: '第 3 關「勝負廣播結算」已解鎖！'
      },
      {
        shortName: '第 3 關：勝負結算', simType: 'arcade',
        title: '第 3 關：達標獲勝廣播與停止所有敵人',
        desc: '分數達到目標或時間歸零時，必須安全停止所有敵人與計時器，並切換成結算畫面顯示最高分！',
        hat: '當計分更新時（檢查是否通關）',
        hints: [
          '💡 提示 1：檢查「如果 分數 ≥ 目標分數」立即更新最高分紀錄！',
          '💡 提示 2：接著「廣播 [遊戲通關] 並等待」讓全部敵人與子彈隱藏清理，再停止其他程式！',
          '💡 提示 3：順序：① 如果 分數 ≥ 10 → ② 若破紀錄則更新 最高分 → ③ 廣播 [遊戲通關] 並停止其他程式。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '如果 <span class="av3-pill">分數 ≥ 10</span>（達到通關門檻）' },
          { id: 'b2', cat: 'var',     html: '若 <span class="av3-pill">分數 &gt; 最高分</span> 則更新最高分' },
          { id: 'b3', cat: 'event',   html: '廣播 <span class="av3-pill">遊戲通關</span> → 停止角色其他程式' },
          { id: 'bt', cat: 'control', html: '通關後敵人仍繼續移動扣血 <span class="av3-trap-tag">贏了還會死掉</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '😱 明明已經顯示「你贏了！」結果沒停掉敵人腳本，下一秒還被敵人撞死變 Game Over！',
        orderMsg: '🔀 先判斷分數達標 → 更新最高分 → 再廣播通關並停止其他程式！',
        clearTitle: '🏆 三關全破！10 大街機遊戲架構大師！', clearSub: '防黏球反彈、零刷分重生與乾淨結算全部征服！'
      }
    ],

    'sin-wave': [
      {
        shortName: '第 1 關：sin 波浪懸浮', simType: 'sin',
        title: '第 1 關：用 `sin(角度)` 做出自然呼吸懸浮感',
        desc: '不用呆板的上下滑行！只要讓「角度」持續增加，把 `y 座標設為 45 × sin(角度)`，角色立刻擁有像浮在水面般的柔順波動！',
        hat: '重複無限次（三角函數呼吸引擎）',
        hints: [
          '💡 提示 1：要先讓變數「角度」每幀增加（例如 `+6`），`sin(角度)` 的數值才會連續在 -1 到 +1 間擺盪！',
          '💡 提示 2：把 `sin(角度)` 乘上振幅 `45`，角色就會在 y = -45 到 +45 之間絲滑上下浮動！',
          '💡 提示 3：順序：① 角度改變 +6 → ② y 座標設為 45 × sin(角度) → ③ 加上畫筆軌跡驗證波形。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '將 <span class="av3-pill">角度</span> 改變 <span class="av3-pill">+6</span>（推進相位）' },
          { id: 'b2', cat: 'operator', html: 'y 座標設為 <span class="av3-pill">45 × sin(角度)</span>' },
          { id: 'b3', cat: 'pen',      html: '同步紀錄軌跡點展現平滑正弦波' },
          { id: 'bt', cat: 'operator', html: '不乘振幅，直接 <span class="av3-pill">y = sin(角度)</span> <span class="av3-trap-tag">只動 1px 看不出來</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🔬 因為 sin 的值只在 -1 到 +1 之間，沒乘上振幅 45 角色幾乎黏在原地只動 1 像素！',
        orderMsg: '🔀 先推進角度 → 套用 `45 × sin(角度)` → 繪出波形！',
        clearTitle: '🎉 第 1 關通關！絲滑正弦懸浮動畫成功！', clearSub: '第 2 關「圓周軌道 cos × sin」已解鎖！'
      },
      {
        shortName: '第 2 關：圓周公轉', simType: 'sin',
        title: '第 2 關：用 `cos(角度)` 配 `sin(角度)` 繞行完美圓形軌道',
        desc: '想讓行星或護盾繞著中心轉圈圈？記住黃金雙胞胎公式：`x = 半徑 × cos(角度)`、`y = 半徑 × sin(角度)`！',
        hat: '重複無限次（行星軌道公轉）',
        hints: [
          '💡 提示 1：X 軸配 `cos(角度)`、Y 軸配 `sin(角度)`，兩者剛好差 90° 相位，合起來就是完美圓周！',
          '💡 提示 2：如果 X 和 Y 都寫成 `sin(角度)`，角色只會走一條 45° 斜直線喔！',
          '💡 提示 3：順序：① 角度改變 +5 → ② x 設為 95 × cos(角度) → ③ y 設為 95 × sin(角度)。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '將 <span class="av3-pill">角度</span> 改變 <span class="av3-pill">+5</span>' },
          { id: 'b2', cat: 'operator', html: 'x 座標設為 <span class="av3-pill">95 × cos(角度)</span>' },
          { id: 'b3', cat: 'operator', html: 'y 座標設為 <span class="av3-pill">95 × sin(角度)</span>' },
          { id: 'bt', cat: 'operator', html: 'x 和 y 都設為 <span class="av3-pill">95 × sin(角度)</span> <span class="av3-trap-tag">變成 45° 斜直線</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '📐 X 跟 Y 同步用 sin 會讓 x 永遠等於 y，軌道退化成一條斜直線！一定要 `cos` 配 `sin`！',
        orderMsg: '🔀 先遞增角度 → 設定 `x = R·cosθ` → 設定 `y = R·sinθ`！',
        clearTitle: '🎉 第 2 關通關！完美正圓公轉軌道達成！', clearSub: '第 3 關「Live2D 多圖層相位差呼吸」已解鎖！'
      },
      {
        shortName: '第 3 關：Live2D 呼吸', simType: 'sin',
        title: '第 3 關：多圖層相位差（身體 → 頭 → 髮絲延遲跟隨）',
        desc: 'Live2D 角色為什麼像活的一樣？秘訣是讓頭部與配件加上「相位差 `-40°`」，創造出自然的慣性延遲律動！',
        hat: '重複無限次（Live2D 多層次呼吸）',
        hints: [
          '💡 提示 1：先讓身體隨 `sin(角度)` 上下呼吸，頭部延遲相位 `sin(角度 - 30)` 微微點頭！',
          '💡 提示 2：配件／髮絲再多延遲一點 `sin(角度 - 60)`，柔軟慣性一秒出來！',
          '💡 提示 3：順序：① 推進全域呼吸角度 → ② 身體套用 sin(角度) → ③ 頭部與配件套用相位差 sin(角度 - 45)。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '全域呼吸 <span class="av3-pill">角度</span> 每幀改變 <span class="av3-pill">+5</span>' },
          { id: 'b2', cat: 'operator', html: '身體起伏：<span class="av3-pill">12 × sin(角度)</span>' },
          { id: 'b3', cat: 'operator', html: '頭部／髮絲加相位差：<span class="av3-pill">14 × sin(角度 - 45)</span>' },
          { id: 'bt', cat: 'operator', html: '所有部位零相位差 <span class="av3-pill">同步上下平移</span> <span class="av3-trap-tag">像僵硬紙板人</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🪵 沒有相位差就像整張硬紙板上下平移，缺少頭髮與身體的柔軟慣性！加上 `-45°` 相位差吧！',
        orderMsg: '🔀 先推進全域角度 → 計算身體基準 → 再套用頭部／配件相位差！',
        clearTitle: '🏆 三關全破！三角函數動畫美學大師！', clearSub: '正弦懸浮、cos/sin 圓周與 Live2D 相位差全部征服！'
      }
    ],

    'stamp-3d-lab': [
      {
        shortName: '第 1 關：3D 疊層蓋章', simType: 'stamp3d',
        title: '第 1 關：每幀清畫布 ＋ 由底而上 Y 軸蓋章疊出 3D 車身',
        desc: 'Scratch 沒有 3D 引擎也能做出立體計程車！秘訣是在「無螢幕刷新」自訂積木裡：先清筆跡，再從底層到頂層每換一層 `y + 3` 蓋章！',
        hat: '當每幀呼叫 [繪製 3D 層疊計程車]（無螢幕刷新）',
        hints: [
          '💡 提示 1：每幀開畫前一定要先「筆跡全部清除」，否則車子一開動背後會留下一整條糊掉的殘影！',
          '💡 提示 2：從第 1 個底盤造型開始，每層「蓋章 → y 座標改變 +3 → 下一個造型」往上堆疊！',
          '💡 提示 3：順序：① 筆跡全部清除 → ② 定位到底層中心與造型 1 → ③ 重複 8 層：蓋章、y + 3、下一個造型。'
        ],
        blocks: [
          { id: 'b1', cat: 'pen',     html: '<span class="av3-pill">筆跡全部清除</span>（清掉上一幀畫面）' },
          { id: 'b2', cat: 'motion',  html: '定位到車身基準點 → 造型換成 <span class="av3-pill">第 1 層底盤</span>' },
          { id: 'b3', cat: 'pen',     html: '重複 8 次：<span class="av3-pill">蓋章</span> → y 改 <span class="av3-pill">+3</span> → 下一個造型' },
          { id: 'bt', cat: 'pen',     html: '忘記 <span class="av3-pill">筆跡全部清除</span> <span class="av3-trap-tag">移動變整條毛毛蟲</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🐛 畫面糊成一條長長毛毛蟲了！每幀重繪 3D 堆疊前必須先「筆跡全部清除」！',
        orderMsg: '🔀 先清空上一幀 → 歸回底盤起點 → 再由底而上逐層蓋章！',
        clearTitle: '🎉 第 1 關通關！立體 3D 疊層車身誕生！', clearSub: '第 2 關「零分身白幕蓋章殘影」已解鎖！'
      },
      {
        shortName: '第 2 關：白幕殘影', simType: 'stamp3d',
        title: '第 2 關：零分身半透明白幕淡化拖尾殘影',
        desc: '想做出炫酷殘影又不想花半隻分身？只要每幀蓋上一層「虛像 85 的全螢幕白幕蓋章」，舊軌跡就會自動柔和淡出！',
        hat: '重複無限次（零分身殘影引擎）',
        hints: [
          '💡 提示 1：不要用「筆跡全部清除」，改用半透明白幕（虛像 85）在 (0,0) 蓋章一次，讓舊影慢慢變淡！',
          '💡 提示 2：接著移動主角並「蓋章」留下新軌跡，0 隻分身就能跑出無限長度殘影！',
          '💡 提示 3：順序：① 換成白幕設虛像 85 蓋章 → ② 換回主角造型移動並蓋章 → ③ 維持 0 分身極速 60fps。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',  html: '切白幕造型・虛像設 <span class="av3-pill">85</span> → 蓋章淡化舊影' },
          { id: 'b2', cat: 'pen',    html: '切回主角造型・移動到新位置 → <span class="av3-pill">蓋章</span>' },
          { id: 'b3', cat: 'looks',  html: '恢復虛像 <span class="av3-pill">0</span> 呈現清晰本體' },
          { id: 'bt', cat: 'pen',    html: '每幀都執行 <span class="av3-pill">筆跡全部清除</span> <span class="av3-trap-tag">殘影瞬間全滅</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '💨 用了「筆跡全部清除」把上一幀拖尾整個擦得一乾二淨，殘影完全看不見啦！請用虛像白幕蓋章！',
        orderMsg: '🔀 先蓋一層半透明白幕淡化舊影 → 再蓋主角新影 → 呈現清晰本體！',
        clearTitle: '🎉 第 2 關通關！零分身動態殘影達成！', clearSub: '第 3 關「300 株波浪草海」已解鎖！'
      },
      {
        shortName: '第 3 關：波浪草海', simType: 'stamp3d',
        title: '第 3 關：sin 風場驅動 300 株零分身搖曳草海',
        desc: '把「x 座標」加入 `sin(時間 + x × 2)` 就能讓整片草原隨風吹出真實波浪，並用蓋章一次畫完不卡頓！',
        hat: '當每幀更新風場波浪草海',
        hints: [
          '💡 提示 1：先清畫布並推進風場變數 `風時間 + 6`！',
          '💡 提示 2：每株草的傾斜角度設為 `90 + 18 × sin(風時間 + x × 2)`，不同位置就會有波浪傳遞感！',
          '💡 提示 3：順序：① 清畫布並推進 風時間 → ② 掃描每株草並設角度 sin(風時間 + x×2) → ③ 蓋章完成整片草海。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '清畫布並將 <span class="av3-pill">風時間</span> 改變 <span class="av3-pill">+6</span>' },
          { id: 'b2', cat: 'operator', html: '每株草面朝 <span class="av3-pill">90 + 18 × sin(風時間 + x×2)</span> 度' },
          { id: 'b3', cat: 'pen',      html: '零分身 <span class="av3-pill">蓋章</span> 繪製整片立體草海' },
          { id: 'bt', cat: 'operator', html: '全部草都面朝固定 <span class="av3-pill">90°</span> <span class="av3-trap-tag">草海凍住不會搖</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🧊 少了 `sin(風時間 + x×2)`，整片草原像塑膠假草完全不會隨風起波浪！',
        orderMsg: '🔀 先推進風場時間 → 計算每株草的波浪傾角 → 蓋章輸出！',
        clearTitle: '🏆 三關全破！畫筆蓋章 × 3D 層疊宗師！', clearSub: '3D 堆疊車身、白幕殘影與風場波浪草海全部精通！'
      }
    ],

    'vfx-confetti-blur-9in1': [
      {
        shortName: '第 1 關：彩紙慶祝', simType: 'particles',
        title: '第 1 關：物理彩紙噴射（旋轉 ＋ 緩降 ＋ 色相隨機）',
        desc: '打造派對紙吹雪！每片彩紙出生時給隨機顏色與向上噴射速度，空中加上旋轉與緩降阻力，超有儀式感！',
        hat: '當紙吹雪分身產生',
        hints: [
          '💡 提示 1：先設定隨機顏色特效 (0~200) 與向上初速 `(vx, vy)`！',
          '💡 提示 2：每幀移動時讓 `vy` 緩慢受重力拉下並左右旋轉翻面！',
          '💡 提示 3：順序：① 設隨機顏色與噴射初速 → ② 每幀旋轉飄落加空氣阻尼 → ③ 落到底部刪除分身。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',   html: '設隨機 <span class="av3-pill">顏色特效 0~200</span> 與噴射初速' },
          { id: 'b2', cat: 'motion',  html: '重複直到 y &lt; -175：飄落・<span class="av3-pill">右轉 12°</span>・加阻力' },
          { id: 'b3', cat: 'control', html: '落出底端後 <span class="av3-pill">刪除此分身</span>' },
          { id: 'bt', cat: 'control', html: '落到底部只停止 <span class="av3-pill">堆積不刪除</span> <span class="av3-trap-tag">塞滿 300 停擺</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🗑️ 彩紙堆在底部沒刪除，兩波噴射就撞到 300 上限卡住啦！落出底端一定要「刪除此分身」！',
        orderMsg: '🔀 先設顏色與初速 → 執行旋轉飄落迴圈 → 落地刪除分身！',
        clearTitle: '🎉 第 1 關通關！繽紛派對紙吹雪完成！', clearSub: '第 2 關「三環高斯散景模糊」已解鎖！'
      },
      {
        shortName: '第 2 關：三環模糊', simType: 'stamp3d',
        title: '第 2 關：圓周三環散景模糊（告別方格鋸齒）',
        desc: '用畫筆蓋章做背景景深模糊時，用方格掃描會出現十字鋸齒！改採「圓周等角偏移 ＋ 高虛像蓋章」立刻變電影散景！',
        hat: '當呼叫 [繪製三環散景模糊]（無螢幕刷新）',
        hints: [
          '💡 提示 1：先清除畫布並將角色設為高透明度（虛像 88），多層疊加才會自然柔焦！',
          '💡 提示 2：沿圓周每隔 30° 偏移 `(R·cosθ, R·sinθ)` 蓋章，絕不用硬生生的方格偏移！',
          '💡 提示 3：順序：① 清畫布並設虛像 88 → ② 依三環半徑沿圓周角度偏移蓋章 → ③ 恢復本體虛像 0。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',    html: '清畫布並將 <span class="av3-pill">虛像特效</span> 設為 <span class="av3-pill">88</span>' },
          { id: 'b2', cat: 'operator', html: '沿圓周 <span class="av3-pill">(R·cosθ, R·sinθ)</span> 多環柔和蓋章' },
          { id: 'b3', cat: 'looks',    html: '清除圖像效果並 <span class="av3-pill">歸回中心</span>' },
          { id: 'bt', cat: 'looks',    html: '虛像設為 <span class="av3-pill">0 (不透明)</span> 偏移蓋章 <span class="av3-trap-tag">變成硬邊重影</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '😵 不透明蓋章只會出現一堆生硬重影，完全不是柔焦散景！一定要把虛像設到 85~90 疊加！',
        orderMsg: '🔀 先設高虛像 → 沿圓周偏移蓋章 → 最後恢復狀態！',
        clearTitle: '🎉 第 2 關通關！電影鏡頭散景柔焦完成！', clearSub: '第 3 關「防殭屍迴圈停止控管」已解鎖！'
      },
      {
        shortName: '第 3 關：消滅殭屍迴圈', simType: 'particles',
        title: '第 3 關：切換特效時徹底清除舊迴圈與分身',
        desc: '9 合 1 特效最怕切換時舊特效的「重複無限次」還在背景偷跑（殭屍迴圈）！請建立統一清場協定！',
        hat: '當收到訊息 [重置全部特效]',
        hints: [
          '💡 提示 1：收到重置訊息時，先執行「停止 這個角色的其他程式」把舊的無限迴圈全關掉！',
          '💡 提示 2：接著清除圖像效果、清畫筆、隱藏本尊，最後「刪除此分身」清光全場分身！',
          '💡 提示 3：順序：① 停止這個角色的其他程式 → ② 清除特效與隱藏 → ③ 刪除此分身（本尊不受影響）。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '停止 <span class="av3-pill">這個角色的其他程式</span>（斬斷殭屍迴圈）' },
          { id: 'b2', cat: 'looks',   html: '清除所有圖像效果・清筆跡・<span class="av3-pill">隱藏</span>' },
          { id: 'b3', cat: 'control', html: '刪除 <span class="av3-pill">此分身</span>（清光所有殘留特效分身）' },
          { id: 'bt', cat: 'looks',   html: '只寫 <span class="av3-pill">隱藏</span> 不停其他程式 <span class="av3-trap-tag">背景偷跑超卡頓</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🧟 殭屍迴圈警報！舊特效的無限迴圈還在背景狂生隱形分身拖慢整個網頁！務必先「停止這個角色的其他程式」！',
        orderMsg: '🔀 先停其他程式 → 清特效隱藏 → 最後刪除此分身！',
        clearTitle: '🏆 三關全破！視覺特效與濾鏡演算法宗師！', clearSub: '物理彩紙、三環散景與零殭屍清場架構全部通關！'
      }
    ],

    'worldmap-transition': [
      {
        shortName: '第 1 關：3×3 區域座標', simType: 'worldmap',
        title: '第 1 關：3×3 大地圖編號公式 `MapX + MapY × 3`',
        desc: '把 9 張背景地圖編成 3×3 網格！只要用 `MapX (0~2)` 和 `MapY (0~2)` 兩變數，一行公式就能精準對應 9 張地圖造型！',
        hat: '當需要切換目前所在的世界地圖區域',
        hints: [
          '💡 提示 1：把角色往右走出邊界時讓 `MapX` 改變 +1；往上走出時讓 `MapY` 改變 +1！',
          '💡 提示 2：套用「餘數 3」就能讓世界變成無縫環狀地球，走到最右邊自動繞回最左邊！',
          '💡 提示 3：順序：① 依出界方向更新 MapX / MapY → ② 套用除以 3 的餘數環狀捲繞 → ③ 換成對應編號地圖背景。'
        ],
        blocks: [
          { id: 'b1', cat: 'var',      html: '更新區域座標 <span class="av3-pill">MapX / MapY</span>（±1）' },
          { id: 'b2', cat: 'operator', html: '套用 <span class="av3-pill">(座標 + 3) mod 3</span> 實現環狀無縫地球' },
          { id: 'b3', cat: 'looks',    html: '背景換成編號 <span class="av3-pill">MapY × 3 + MapX + 1</span>' },
          { id: 'bt', cat: 'var',      html: '不做邊界捲繞讓 MapX 變成 <span class="av3-pill">99</span> <span class="av3-trap-tag">切到錯誤背景</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🗺️ 座標超出 3×3 範圍變成亂碼了！加上 `mod 3` 就能完美環狀連接 9 宮格大地圖！',
        orderMsg: '🔀 先更新 MapX/MapY → 做 mod 3 捲繞 → 再換對應背景！',
        clearTitle: '🎉 第 1 關通關！3×3 環狀大地圖啟動！', clearSub: '第 2 關「跨界對側傳送防無限切圖」已解鎖！'
      },
      {
        shortName: '第 2 關：對側傳送', simType: 'worldmap',
        title: '第 2 關：跨出右邊界傳送到左邊界（防無限彈跳）',
        desc: '小貓走到最右邊 (`x > 225`) 切換下一張地圖後，如果忘了把小貓傳送回最左邊 (`x = -210`)，下一幀會瞬間再觸發切圖瘋狂鬼打牆！',
        hat: '重複無限次（偵測玩家跨越地圖邊界）',
        hints: [
          '💡 提示 1：偵測到 `x > 225` 時，先讓 `MapX` 加 1 切換到右側新地圖！',
          '💡 提示 2：關鍵一步：立刻將小貓的 `x 設為 -210`（稍微內縮，不能設成 -240 否則又立刻撞左邊界！）',
          '💡 提示 3：順序：① 如果 x > 225 → ② 更新 MapX 並切換地圖 → ③ 將小貓傳送回左側安全點 x = -210。'
        ],
        blocks: [
          { id: 'b1', cat: 'control', html: '如果 <span class="av3-pill">x 座標 &gt; 225</span>（抵達右邊界）' },
          { id: 'b2', cat: 'event',   html: 'MapX + 1 並廣播 <span class="av3-pill">切換地圖背景</span>' },
          { id: 'b3', cat: 'motion',  html: '將小貓 x 座標設為 <span class="av3-pill">-210</span>（安全內縮對側！）' },
          { id: 'bt', cat: 'motion',  html: '傳送到 <span class="av3-pill">x = -240</span> 緊貼邊線 <span class="av3-trap-tag">左右無限鬼打牆</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '🌀 鬼打牆啦！傳到 -240 瞬間又觸發左邊界切回原圖，畫面瘋狂左右閃爍！請內縮到 `-210`！',
        orderMsg: '🔀 先偵測出界 → 切換地圖 → 再將小貓傳送到對側安全內縮點！',
        clearTitle: '🎉 第 2 關通關！絲滑無縫跨區探險達成！', clearSub: '第 3 關「兩段式電影過場轉場」已解鎖！'
      },
      {
        shortName: '第 3 關：電影轉場', simType: 'worldmap',
        title: '第 3 關：舊景淡出 → 巔峰換圖 → 新景淡入',
        desc: '把硬生生的閃切升級成電影級過場特效！在遮罩全黑（不透明）的巔峰瞬間才換背景，轉場絲滑零破綻！',
        hat: '當收到訊息 [執行電影過場轉場]',
        hints: [
          '💡 提示 1：過場遮罩先移到最上層，從全透明淡入成 100% 全黑！',
          '💡 提示 2：趁畫面全黑的瞬間，執行「切換新地圖背景＋傳送角色」，觀眾完全看不到閃切！',
          '💡 提示 3：順序：① 遮罩移至最上層並淡入全黑 → ② 全黑巔峰切換背景與定位 → ③ 遮罩淡出並隱藏。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',  html: '過場遮罩移到最上層 → <span class="av3-pill">淡入至全黑</span>' },
          { id: 'b2', cat: 'looks',  html: '全黑巔峰瞬間：<span class="av3-pill">切換新地圖背景</span> 與主角定位' },
          { id: 'b3', cat: 'looks',  html: '過場遮罩 <span class="av3-pill">淡出至透明</span> 並執行隱藏' },
          { id: 'bt', cat: 'looks',  html: '先換新背景 <span class="av3-pill">才開始蓋黑幕</span> <span class="av3-trap-tag">先閃一下新圖穿幫</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚡ 穿幫閃切了！還沒黑幕就先換了背景，新畫面先閃出來才變黑！一定要在全黑巔峰瞬間才換圖！',
        orderMsg: '🔀 電影轉場黃金順序：淡入全黑 → 全黑換景 → 淡出隱藏！',
        clearTitle: '🏆 三關全破！世界地圖 × 電影過場引擎大師！', clearSub: '3×3 環狀座標、防鬼打牆對側傳送與兩段電影轉場全數征服！'
      }
    ],

    'crosswalk-camera': [
      {
        shortName: '第 1 關：虛擬攝影機公式', simType: 'camera',
        title: '第 1 關：打造「虛擬攝影機接收器」核心公式',
        desc: '在 Scratch 中沒有內建攝影機積木，但只要讓每個角色都用私有變數「世界X/Y」扣掉全域變數「鏡頭X/Y」，再乘上縮放比例，全場物件就會一起推近與橫搖！小心別把減號寫成加號喔！',
        hat: '當 🏴 綠旗被點擊（重複無限次執行運鏡接收器）',
        hints: [
          '💡 提示 1：超大背景放大到 250% 會被 Scratch 鎖死尺寸，記得先切換「突破點」小造型再設定尺寸喔！',
          '💡 提示 2：攝影機往右移 (+X) 時，畫面上的景物要往左移動，所以一定要用「世界X - 鏡頭X」（減號），不能用加號！',
          '💡 提示 3：正確順序：① 切換「突破點」並設尺寸為 基礎大小 × (縮放比例 ÷ 100) → ② 切回原造型 → ③ 定位到 (世界X - 鏡頭X) × (縮放比例 ÷ 100) + 震動X。'
        ],
        blocks: [
          { id: 'b1', cat: 'looks',    html: '切換造型為 <span class="av3-pill">突破點</span> → 尺寸設為 <span class="av3-pill">基礎大小 × (縮放比例 ÷ 100)</span> %' },
          { id: 'b2', cat: 'looks',    html: '切換造型為 <span class="av3-pill">異次元斑馬線</span>（突破縮放上限！）' },
          { id: 'b3', cat: 'motion',   html: '定位到 x:<span class="av3-pill">(世界X - 鏡頭X) × (縮放比例 ÷ 100) + 震動X</span> y:<span class="av3-pill">同理</span>' },
          { id: 'bt', cat: 'motion',   html: '定位到 x:<span class="av3-pill">(世界X + 鏡頭X) × (縮放比例 ÷ 100)</span> <span class="av3-trap-tag">運鏡方向相反</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3'],
        trapMsg: '⚠️ 原版地雷重現！寫成「世界X + 鏡頭X」會讓鏡頭往右移時景物也往右衝，整個橫搖方向顛倒穿幫！請改回減號「世界X - 鏡頭X」。',
        orderMsg: '🔀 順序不對喔！必須先用「突破點」設定好超大尺寸 → 切回「異次元斑馬線」造型 → 最後才精準定位！',
        clearTitle: '🎉 第 1 關通關！虛擬攝影機投影公式完美運作！', clearSub: '已解鎖第 2 關「阻尼鏡頭震動引擎」！'
      },
      {
        shortName: '第 2 關：阻尼震動引擎', simType: 'camera',
        title: '第 2 關：製作自然衰減的「鏡頭震動」特效',
        desc: '輪胎怪獸衝過來時，只要把「震動強度」設為 25，畫面就要劇烈搖晃並自然減弱停下！請拼出正確的「門檻判斷 → 隨機偏移 → 乘以 0.85 衰減 → 否則歸零」結構！',
        hat: '當 🏴 綠旗被點擊（導演角色：獨立震動迴圈）',
        hints: [
          '💡 提示 1：先用「如果 <震動強度 > 0.5> 那麼...否則」設下停振門檻，才不會永遠微微抖個不停！',
          '💡 提示 2：每次隨機取數 (-震動強度 到 震動強度) 之後，一定要把震動強度乘以 0.85 才會自然平靜下來！',
          '💡 提示 3：正確順序：① 如果 震動強度 > 0.5 → ② 震動X/Y 設為隨機 (-震動強度 到 震動強度) → ③ 震動強度 設為 震動強度 × 0.85 → ④ 否則 震動X 與 震動Y 設為 0。'
        ],
        blocks: [
          { id: 'b1', cat: 'control',  html: '如果 <span class="av3-pill">震動強度 &gt; 0.5</span> 那麼' },
          { id: 'b2', cat: 'var',      html: '震動X / 震動Y 設為 <span class="av3-pill">隨機取數 (-震動強度) 到 (震動強度)</span>' },
          { id: 'b3', cat: 'var',      html: '將 <span class="av3-pill">震動強度</span> 設為 <span class="av3-pill">震動強度 × 0.85</span>（阻尼衰減）' },
          { id: 'b4', cat: 'var',      html: '否則：將 <span class="av3-pill">震動X</span> 與 <span class="av3-pill">震動Y</span> 精準歸零設為 <span class="av3-pill">0</span>' },
          { id: 'bt', cat: 'var',      html: '不衰減一直維持 <span class="av3-pill">震動強度 = 25</span> <span class="av3-trap-tag">畫面永久狂晃</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3', 'b4'],
        trapMsg: '😵 頭暈啦！忘記把震動強度乘以 0.85 衰減，畫面會永遠以 25 級強震晃到天荒地老！請換成阻尼衰減積木。',
        orderMsg: '🔀 順序有誤！請先判斷「震動強度 > 0.5」→ 產生隨機震動X/Y → 強度 × 0.85 衰減 → 最後在「否則」分支歸零！',
        clearTitle: '🎉 第 2 關通關！電影級阻尼鏡頭震動誕生！', clearSub: '已解鎖第 3 關「導演 4 鏡時間軸與緩動追蹤」！'
      },
      {
        shortName: '第 3 關：導演分鏡與追蹤', simType: 'camera',
        title: '第 3 關：導演分鏡接力 ＋ 緩動跟拍飛出手機',
        desc: '最後一關！請讓導演在開拍前先「重置全部」歸位，接著觸發鏡 3 輪胎逼近＋震動，最後在鏡 4 廣播「手機飛出去」並用電影緩動公式緊盯手機的世界座標！',
        hat: '當 🏴 綠旗被點擊（導演分鏡總控時間軸）',
        hints: [
          '💡 提示 1：開拍第一步一定要先「廣播 [重置全部] 並等待」，確保主角、手機、輪胎和鏡頭全部回到原點！',
          '💡 提示 2：鏡 4 追蹤手機時，用緩動公式「鏡頭X 改變 ([世界X] 項目 ([手機]) - 鏡頭X) ÷ 5」會比生硬瞬移更有電影感！',
          '💡 提示 3：正確順序：① 廣播 [重置全部] 並等待 → ② 鏡 3：廣播 [輪胎出現並逼近] 並設 震動強度=25 → ③ 鏡 4：廣播 [手機飛出去] 且 縮放比例=120 → ④ 重複 60 次用緩動公式追蹤手機世界座標。'
        ],
        blocks: [
          { id: 'b1', cat: 'event',    html: '廣播訊息 <span class="av3-pill">重置全部</span> 並等待（全角色徹底初始化）' },
          { id: 'b2', cat: 'event',    html: '鏡 3：廣播 <span class="av3-pill">輪胎出現並逼近</span> ＋ 設 <span class="av3-pill">震動強度 = 25</span>' },
          { id: 'b3', cat: 'event',    html: '鏡 4：廣播 <span class="av3-pill">手機飛出去</span> ＋ <span class="av3-pill">縮放比例 = 120</span>' },
          { id: 'b4', cat: 'var',      html: '重複 60 次：鏡頭X/Y 改變 <span class="av3-pill">([世界X/Y] 項目 ([手機]) - 鏡頭) ÷ 5</span>' },
          { id: 'bt', cat: 'motion',   html: '不廣播直接讓導演移動 <span class="av3-pill">x 座標</span> <span class="av3-trap-tag">角色沒連動</span>', trap: true }
        ],
        targetOrder: ['b1', 'b2', 'b3', 'b4'],
        trapMsg: '💥 導演本身是隱藏角色，直接改導演的 x 座標不會影響鏡頭！必須透過全域變數「鏡頭X / 鏡頭Y」與廣播指揮全場！',
        orderMsg: '🔀 分鏡時間軸亂掉囉！請依序：重置全部 → 鏡 3 輪胎逼近與震動 → 鏡 4 手機飛出去 → 重複 60 次緩動追蹤手機！',
        clearTitle: '🏆 三關全破！異次元斑馬線金獎大導演！', clearSub: '世界座標、阻尼震動與電影緩動跟拍全部完美精通！'
      }
    ]
  };

  // ==================== 模組 B：WYSIWYG 10 種專屬舞台動畫渲染器 ====================
  function drawGridBg(ctx, dark = false) {
    ctx.fillStyle = dark ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, 480, 360);
    ctx.strokeStyle = dark ? 'rgba(148,163,184,0.14)' : '#e2e8f0';
    ctx.lineWidth = 1;
    for (let x = 40; x < 480; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 360); ctx.stroke(); }
    for (let y = 40; y < 360; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(480, y); ctx.stroke(); }
  }

  function drawBubble(ctx, cx, cy, text, bg = '#ffffff') {
    if (!text) return;
    ctx.save();
    ctx.font = 'bold 12.5px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    const w = Math.max(72, ctx.measureText(text).width + 20);
    const h = 28;
    const bx = Math.min(Math.max(cx - w / 2, 10), 470 - w);
    const by = Math.min(Math.max(cy - 44, 10), 320);
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + w / 2, by + h / 2);
    ctx.restore();
  }

  function renderWysiwygStage(ctx, sim) {
    const t = sim.t;
    const p = Math.min(1, t / 75);
    const mode = sim.state; // 'empty' | 'trap' | 'order' | 'partial' | 'pass'
    const type = sim.simType;

    if (type === 'sort') {
      drawGridBg(ctx, false);
      const base = [8, 3, 6, 2, 9];
      const sorted = [2, 3, 6, 8, 9];
      const arr = mode === 'pass' ? (p > 0.65 ? sorted : [3, 6, 2, 8, 9]) : (mode === 'trap' ? [8, 8, 6, 6, 9] : base);
      arr.forEach((v, i) => {
        const x = 75 + i * 72, h = v * 22, y = 300 - h;
        const wob = mode === 'trap' ? Math.sin(t * 0.4 + i) * 5 : 0;
        const active = mode === 'pass' && p < 0.7 && (i === Math.floor(t / 12) % 4 || i === (Math.floor(t / 12) % 4) + 1);
        ctx.fillStyle = mode === 'trap' ? '#ef4444' : (mode === 'pass' && p >= 0.7 ? '#10b981' : (active ? '#f59e0b' : '#4C97FF'));
        ctx.beginPath(); ctx.roundRect(x + wob, y, 48, h, [10, 10, 0, 0]); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 18px Consolas, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(v), x + 24 + wob, y + 24);
      });
      drawBubble(ctx, 240, 88, mode === 'pass' ? (p >= 0.7 ? '✅ 排序完成！[2, 3, 6, 8, 9]' : '⚡ 比較與三杯水交換中...') : (mode === 'trap' ? '❌ 數值覆蓋/越界出錯！' : (mode === 'order' ? '🔀 順序顛倒，步驟卡住了！' : '🫧 拖曳積木即時觀察柱狀圖排序')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else if (type === 'camera') {
      drawGridBg(ctx, false);
      const camX = mode === 'pass' ? Math.sin(t * 0.04) * 90 : (mode === 'trap' ? Math.sin(t * 0.6) * 28 : 0);
      const zoom = mode === 'pass' ? 1 + Math.sin(t * 0.04) * 0.18 : 1;
      // Trees in world
      [-140, -40, 60, 150].forEach((wx, i) => {
        const sx = 240 + (wx - (mode === 'trap' ? -camX : camX)) * zoom;
        ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#16a34a';
        ctx.beginPath(); ctx.arc(sx, 200, 24 * zoom, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#78350f'; ctx.fillRect(sx - 5 * zoom, 218, 10 * zoom, 32 * zoom);
      });
      // Camera frame
      ctx.strokeStyle = mode === 'trap' ? '#ef4444' : '#2563eb';
      ctx.lineWidth = 3; ctx.setLineDash([8, 5]);
      ctx.strokeRect(105, 75, 270, 200); ctx.setLineDash([]);
      ctx.fillStyle = '#1e3a8a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('🎥 REC 鏡頭取景框', 115, 96);
      drawBubble(ctx, 240, 62, mode === 'pass' ? '✅ 絲滑運鏡與深度投影正常！' : (mode === 'trap' ? '❌ 鏡頭方向/震動/穿幫異常！' : (mode === 'order' ? '🔀 計算與重繪順序錯了！' : '🎬 拖曳積木預覽攝影機運鏡')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else if (type === 'particles') {
      drawGridBg(ctx, true);
      const count = mode === 'trap' ? 42 : (mode === 'pass' ? 24 : 10);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (mode === 'trap' ? t * 0.05 : 0);
        const rad = mode === 'empty' ? 12 : ((t * (mode === 'trap' ? 4.5 : 2.2) + i * 7) % 130);
        const px = 240 + Math.cos(ang) * rad;
        const grav = mode === 'pass' ? (rad * rad) * 0.0045 : 0;
        const py = 165 + Math.sin(ang) * rad + grav;
        const alpha = mode === 'trap' ? 1 : Math.max(0.1, 1 - rad / 135);
        ctx.fillStyle = `hsla(${(i * 25 + t * 2) % 360}, 92%, 62%, ${alpha})`;
        ctx.beginPath(); ctx.arc(px, py, mode === 'trap' ? 6 : 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = mode === 'trap' ? '#f87171' : '#4ade80';
      ctx.font = 'bold 13px Consolas, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(mode === 'trap' ? '⚠️ CLONES: 300/300 (MAX!)' : `✨ CLONES: ${mode === 'pass' ? 24 : 0} / 300`, 464, 24);
      drawBubble(ctx, 240, 62, mode === 'pass' ? '✅ 粒子綻放＋優雅淡出回收！' : (mode === 'trap' ? '💥 分身爆 300 上限卡死了！' : (mode === 'order' ? '🔀 發射/淡出/刪除順序錯了！' : '🎆 拖曳積木啟動粒子特效')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else if (type === 'pen') {
      drawGridBg(ctx, false);
      ctx.save();
      ctx.translate(240, 185);
      if (mode === 'trap') {
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-210, -140); ctx.lineTo(0, 0); ctx.stroke();
        ctx.strokeRect(-45, -45, 90, 90);
      } else if (mode === 'pass') {
        const petals = Math.min(18, Math.floor(t / 4) + 1);
        for (let k = 0; k < petals; k++) {
          ctx.save(); ctx.rotate((k * 20 * Math.PI) / 180);
          ctx.strokeStyle = `hsl(${k * 20}, 82%, 48%)`; ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let s = 0; s <= 6; s++) {
            const a = (s * 60 * Math.PI) / 180;
            const px = Math.cos(a) * 58 + 38, py = Math.sin(a) * 58;
            if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke(); ctx.restore();
        }
      } else {
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 65, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.restore();
      drawBubble(ctx, 240, 56, mode === 'pass' ? '✅ 零殘線完美幾何萬花筒！' : (mode === 'trap' ? '❌ 出現殘留斜線/角度沒轉！' : (mode === 'order' ? '🔀 停筆/定位/迴圈順序不對！' : '🖍️ 拖曳積木即時繪製畫筆藝術')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else if (type === 'physics') {
      drawGridBg(ctx, false);
      // Ground & Platform
      ctx.fillStyle = '#16a34a'; ctx.fillRect(0, 295, 480, 65);
      ctx.fillStyle = '#854d0e'; ctx.fillRect(260, 210, 140, 18);
      // Trajectory / Jumper
      const cycle = (t % 90) / 90;
      let px = 80 + cycle * 260, py = 275;
      if (mode === 'pass') {
        py = cycle < 0.5 ? 275 - Math.sin(cycle * 2 * Math.PI) * 105 : 210 - 20 - Math.sin((cycle - 0.5) * 2 * Math.PI) * 75;
        ctx.strokeStyle = '#3b82f6'; ctx.setLineDash([4, 4]); ctx.beginPath();
        for (let s = 0; s <= 24; s++) {
          const c = s / 24;
          const tx = 80 + c * 260, ty = 275 - Math.sin(c * Math.PI) * 140;
          if (s === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
        }
        ctx.stroke(); ctx.setLineDash([]);
      } else if (mode === 'trap') {
        py = 275 + (t % 40) * 2.5; // Falls through floor!
      }
      ctx.fillStyle = mode === 'trap' ? '#ef4444' : '#f97316';
      ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🐱', px, py + 5);
      drawBubble(ctx, 240, 62, mode === 'pass' ? '✅ 完美跳躍落地與拋物線！' : (mode === 'trap' ? '🕳️ 穿模陷地／吞跳 Bug 重現！' : (mode === 'order' ? '🔀 重力與碰撞順序顛倒了！' : '🏃 拖曳積木測試物理引擎')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else if (type === 'sin') {
      drawGridBg(ctx, false);
      ctx.strokeStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(20, 180); ctx.lineTo(460, 180); ctx.stroke();
      ctx.strokeStyle = mode === 'trap' ? '#ef4444' : '#7c3aed'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 30; x <= 450; x += 4) {
        const y = mode === 'pass' ? 180 - Math.sin((x + t * 3) * 0.04) * 65 : (mode === 'trap' ? 180 - Math.sin(x * 0.04) * 3 : 180);
        if (x === 30) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const bx = mode === 'pass' ? 240 + Math.cos(t * 0.06) * 85 : 240;
      const by = mode === 'pass' ? 180 - Math.sin(t * 0.06) * 65 : 180;
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(bx, by, 16, 0, Math.PI * 2); ctx.fill();
      drawBubble(ctx, 240, 56, mode === 'pass' ? '✅ 絲滑 sin / cos 動態波形！' : (mode === 'trap' ? '⚠️ 振幅過小／軌道退化成直線！' : (mode === 'order' ? '🔀 角度與公式順序不對！' : '🌊 拖曳積木體驗三角函數動畫')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else if (type === 'stamp3d') {
      drawGridBg(ctx, false);
      const ang = t * 0.04;
      const layers = mode === 'empty' ? 1 : 9;
      for (let i = 0; i < layers; i++) {
        ctx.save();
        const ox = mode === 'trap' ? (i - 4) * 14 : 0;
        ctx.translate(240 + ox, 225 - i * (mode === 'pass' ? 7 : 2));
        ctx.rotate(mode === 'pass' ? Math.sin(ang) * 0.45 : 0);
        ctx.fillStyle = i < 2 ? '#1e293b' : (i < 6 ? '#facc15' : '#fef08a');
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-55, -24, 110, 48, 12); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      drawBubble(ctx, 240, 56, mode === 'pass' ? '✅ 零殘影立體 3D 層疊引擎！' : (mode === 'trap' ? '🐛 畫面糊成殘影/僵硬重影！' : (mode === 'order' ? '🔀 清除與逐層蓋章順序錯了！' : '🚕 拖曳積木疊出立體 3D 效果')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else if (type === 'worldmap') {
      drawGridBg(ctx, false);
      const activeCell = mode === 'pass' ? Math.floor(t / 24) % 9 : (mode === 'trap' ? (t % 8 < 4 ? 4 : 5) : 4);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const idx = r * 3 + c;
          const x = 105 + c * 90, y = 78 + r * 72;
          ctx.fillStyle = idx === activeCell ? (mode === 'trap' ? '#fee2e2' : '#dcfce7') : '#f8fafc';
          ctx.strokeStyle = idx === activeCell ? (mode === 'trap' ? '#ef4444' : '#16a34a') : '#cbd5e1';
          ctx.lineWidth = idx === activeCell ? 3 : 1.5;
          ctx.beginPath(); ctx.roundRect(x, y, 82, 64, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#334155'; ctx.font = 'bold 12px Consolas, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(`(${c},${r})`, x + 41, y + 24);
          if (idx === activeCell) { ctx.font = '20px sans-serif'; ctx.fillText('🐱', x + 41, y + 49); }
        }
      }
      drawBubble(ctx, 240, 46, mode === 'pass' ? '✅ 3×3 環狀地圖＋絲滑轉場！' : (mode === 'trap' ? '🌀 邊界鬼打牆閃切穿幫！' : (mode === 'order' ? '🔀 座標/轉場/傳送順序有誤！' : '🗺️ 拖曳積木啟動世界地圖')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else if (type === 'ui') {
      drawGridBg(ctx, false);
      const sc = mode === 'pass' ? 1 + Math.sin(t * 0.08) * 0.08 : (mode === 'trap' ? (t % 10 < 5 ? 1.25 : 0.9) : 1);
      ctx.save(); ctx.translate(240, 185); ctx.scale(sc, sc);
      ctx.fillStyle = mode === 'trap' ? '#ef4444' : '#2563eb';
      ctx.beginPath(); ctx.roundRect(-100, -34, 200, 68, 20); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 20px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('▶ START GAME', 0, 0);
      ctx.restore();
      drawBubble(ctx, 240, 72, mode === 'pass' ? '✅ 絲滑緩動與乾淨轉場完成！' : (mode === 'trap' ? '⚠️ 畫面閃爍／穿幫／搶話衝突！' : (mode === 'order' ? '🔀 事件與清場順序有誤！' : '✨ 拖曳積木預覽動畫與 UI')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    } else {
      // arcade
      drawGridBg(ctx, false);
      ctx.fillStyle = '#334155'; ctx.fillRect(40, 290, 400, 14);
      const bx = 240 + Math.sin(t * 0.07) * 140;
      const by = mode === 'trap' ? 286 + Math.sin(t * 0.9) * 4 : 180 + Math.abs(Math.sin(t * 0.08)) * 90;
      ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.roundRect(bx - 42, 278, 84, 14, 7); ctx.fill();
      ctx.fillStyle = mode === 'trap' ? '#ef4444' : '#f59e0b';
      ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();
      drawBubble(ctx, 240, 64, mode === 'pass' ? '✅ 街機防卡牆／反彈／計分完美！' : (mode === 'trap' ? '❌ 卡牆／黏球／秒殺 Bug 重現！' : (mode === 'order' ? '🔀 移動與碰撞判定順序不對！' : '🎮 拖曳積木實測街機核心')), mode === 'trap' ? '#fee2e2' : '#ffffff');
    }
  }

  // ==================== 模組 B：啟動三關拖曳積木任務燈箱 ====================
  function initThreeLevelMissionLightbox() {
    if (isHelloScratch || isCategoryIndex) return;
    const LEVELS = MISSION_CATALOG[slug];
    if (!LEVELS || LEVELS.length !== 3) return;

    const STORAGE_KEY = `av3_mq_${slug}_v1`;
    let unlockedMax = 0;
    const cleared = new Set();
    let currentLevel = 0;
    let hintTier = 0;
    const workspaces = [[], [], []];

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && Array.isArray(saved.cleared)) {
        saved.cleared.forEach(i => { if (i >= 0 && i < 3) cleared.add(i); });
        unlockedMax = Math.min(2, Math.max(0, Number(saved.unlockedMax) || 0));
      }
    } catch (_) {}

    function saveProgress() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ unlockedMax, cleared: Array.from(cleared) })); } catch (_) {}
      const badge = document.getElementById('av3LaunchBadge');
      if (badge) badge.textContent = cleared.size === 3 ? '🏆 3/3 全破' : `${cleared.size}/3`;
    }

    // 1. 在 <header> 與 <main> 之間插入顯眼的三關任務啟動橫幅
    const strip = document.createElement('div');
    strip.className = 'av3-launch-strip';
    strip.innerHTML = `
      <div class="av3-launch-info">
        <h4>🧩 玩遊戲就學會：本單元專屬「拖曳積木三關任務」（所見即所得燈箱）</h4>
        <p>親手拖曳 Scratch 3.0 積木排對順序、避開原版地雷，即時在燈箱舞台看執行結果，過關解鎖下一關！</p>
      </div>
      <button type="button" class="av3-launch-btn" id="av3OpenMqBtn">🧩 開啟三關任務燈箱 (<span id="av3LaunchBadge">0/3</span>)</button>
    `;
    const mainEl = document.querySelector('main, .container, .wrap');
    const navEl = document.querySelector('nav, .nav-shell, .tabs, .tab-bar');
    if (navEl && navEl.parentNode) {
      navEl.parentNode.insertBefore(strip, navEl.nextSibling);
    } else if (mainEl && mainEl.parentNode) {
      mainEl.parentNode.insertBefore(strip, mainEl);
    } else {
      const hdr = document.querySelector('header');
      if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(strip, hdr.nextSibling);
      else document.body.prepend(strip);
    }

    // 2. 建立燈箱視窗 DOM
    const modal = document.createElement('div');
    modal.className = 'av3-mq-overlay';
    modal.id = 'av3MqModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="av3-mq-dialog">
        <div class="av3-mq-top">
          <div class="av3-mq-title">🧩 拖曳積木三關任務挑戰（所見即所得 WYSIWYG）</div>
          <div class="av3-mq-stepper" id="av3Stepper"></div>
          <div class="av3-top-acts">
            <button type="button" class="av3-icon-btn" id="av3ResetAll">🔄 重置進度</button>
            <button type="button" class="av3-icon-btn" id="av3CloseMq">✕ 關閉 (Esc)</button>
          </div>
        </div>
        <div class="av3-toast" id="av3Toast"></div>
        <div class="av3-mq-body">
          <div class="av3-col">
            <div class="av3-brief">
              <div class="av3-brief-head">
                <h3 id="av3LvTitle"></h3>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="av3-act-btn hint" id="av3HintBtn">💡 觀看提示 (0/3)</button>
                  <button type="button" class="av3-act-btn" id="av3ClearWs">🧹 清空積木</button>
                </div>
              </div>
              <p id="av3LvDesc"></p>
              <div class="av3-checklist" id="av3Checklist"></div>
            </div>
            <div class="av3-hint-box" id="av3HintBox"></div>
            <div class="av3-box">
              <div class="av3-box-bar">
                <span>🧱 積木工具箱（拖曳到下方，或點擊加入）</span>
                <span style="font-size:0.74rem;color:#64748b;">⚡ 每次異動皆即時同步舞台結果</span>
              </div>
              <div class="av3-toolbox" id="av3Toolbox"></div>
            </div>
            <div class="av3-box">
              <div class="av3-box-bar">
                <span>🛠️ 程式拼圖區（可拖曳上下排序，點 ✕ 移除）</span>
                <span id="av3BlkCnt" style="font-size:0.75rem;color:#2563eb;">已放入 0 塊積木</span>
              </div>
              <div class="av3-ws-wrap" id="av3WsWrap">
                <div class="av3-hat" id="av3Hat"></div>
                <div class="av3-slot-list" id="av3SlotList"></div>
              </div>
            </div>
          </div>
          <div class="av3-col">
            <div class="av3-stage-card">
              <div class="av3-stage-head">
                <span>🎬 燈箱即時舞台（所見即所得 WYSIWYG）</span>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="av3-status-pill" id="av3Status">⏳ 等待拼裝</span>
                  <button type="button" class="av3-act-btn play" id="av3Replay">▶ 重播模擬</button>
                </div>
              </div>
              <div class="av3-stage-pad">
                <div class="av3-canvas-wrap"><canvas id="av3Canvas" width="480" height="360"></canvas></div>
                <div class="av3-hud-row" id="av3Hud"></div>
                <div class="av3-diag" id="av3Diag"></div>
                <div class="av3-clear-banner" id="av3ClearBanner">
                  <div>
                    <div style="font-weight:900;font-size:0.95rem;" id="av3ClearTitle"></div>
                    <div style="font-size:0.79rem;opacity:0.94;" id="av3ClearSub"></div>
                  </div>
                  <button type="button" class="av3-next-btn" id="av3NextBtn">🚀 前往下一關 →</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const stepperEl = document.getElementById('av3Stepper');
    const toastEl   = document.getElementById('av3Toast');
    const lvTitleEl = document.getElementById('av3LvTitle');
    const lvDescEl  = document.getElementById('av3LvDesc');
    const chkEl     = document.getElementById('av3Checklist');
    const hintBtn   = document.getElementById('av3HintBtn');
    const hintBox   = document.getElementById('av3HintBox');
    const tbEl      = document.getElementById('av3Toolbox');
    const wsWrapEl  = document.getElementById('av3WsWrap');
    const hatEl     = document.getElementById('av3Hat');
    const slotEl    = document.getElementById('av3SlotList');
    const blkCntEl  = document.getElementById('av3BlkCnt');
    const statusEl  = document.getElementById('av3Status');
    const hudEl     = document.getElementById('av3Hud');
    const diagEl    = document.getElementById('av3Diag');
    const clrBanEl  = document.getElementById('av3ClearBanner');
    const clrTitle  = document.getElementById('av3ClearTitle');
    const clrSub    = document.getElementById('av3ClearSub');
    const nextBtn   = document.getElementById('av3NextBtn');
    const canvas    = document.getElementById('av3Canvas');
    const ctx       = canvas.getContext('2d');

    let toastTimer = null;
    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
    }

    let sim = null;
    let confetti = [];
    function spawnConfetti() {
      confetti = [];
      const colors = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#a855f7', '#ec4899'];
      for (let i = 0; i < 60; i++) {
        confetti.push({
          x: 240 + (Math.random() - 0.5) * 160, y: 120,
          vx: (Math.random() - 0.5) * 8, vy: -Math.random() * 6 - 2,
          r: Math.random() * 5 + 3, c: colors[i % colors.length], life: 95 + Math.random() * 40
        });
      }
    }

    function openModal() {
      if (currentLevel > unlockedMax) currentLevel = unlockedMax;
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      renderLevel();
      runLiveEval();
    }
    function closeModal() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }

    document.getElementById('av3OpenMqBtn').addEventListener('click', openModal);
    document.getElementById('av3CloseMq').addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

    document.getElementById('av3ResetAll').addEventListener('click', () => {
      cleared.clear(); unlockedMax = 0; currentLevel = 0; hintTier = 0;
      workspaces[0] = []; workspaces[1] = []; workspaces[2] = [];
      saveProgress(); renderLevel(); runLiveEval();
      showToast('🔄 已重置三關進度，回到第 1 關重新挑戰！');
    });
    document.getElementById('av3ClearWs').addEventListener('click', () => {
      workspaces[currentLevel] = []; renderWorkspace(); runLiveEval();
    });
    document.getElementById('av3Replay').addEventListener('click', runLiveEval);
    hintBtn.addEventListener('click', () => {
      if (hintTier < LEVELS[currentLevel].hints.length) hintTier++;
      renderHints();
    });
    nextBtn.addEventListener('click', () => {
      if (currentLevel < 2) { currentLevel++; hintTier = 0; renderLevel(); runLiveEval(); }
      else closeModal();
    });

    function renderStepper() {
      stepperEl.innerHTML = LEVELS.map((lv, idx) => {
        const locked = idx > unlockedMax;
        const done = cleared.has(idx);
        const active = idx === currentLevel;
        const icon = locked ? '🔒' : (done ? '✅' : '⭐');
        const cls = ['av3-step-btn', active ? 'active' : '', done ? 'cleared' : '', locked ? 'locked' : ''].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-lv="${idx}">${icon} ${lv.shortName}</button>`;
      }).join('');
      stepperEl.querySelectorAll('.av3-step-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.lv);
          if (idx > unlockedMax) {
            btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
            showToast(`🔒 第 ${idx + 1} 關尚未解鎖！請先完成第 ${idx} 關任務才能進入下一關喔！`);
            return;
          }
          currentLevel = idx; hintTier = 0; renderLevel(); runLiveEval();
        });
      });
    }

    function renderHints() {
      const hints = LEVELS[currentLevel].hints;
      hintBtn.textContent = hintTier >= hints.length
        ? `💡 已顯示全部提示 (${hints.length}/${hints.length})`
        : `💡 觀看提示 (${hintTier}/${hints.length})`;
      if (hintTier === 0) { hintBox.classList.remove('show'); hintBox.innerHTML = ''; }
      else {
        hintBox.classList.add('show');
        hintBox.innerHTML = hints.slice(0, hintTier).map(h => `<div class="av3-hint-item">${h}</div>`).join('');
      }
    }

    let dragPayload = null;
    function clearIndicators() {
      slotEl.querySelectorAll('.insert-before').forEach(e => e.classList.remove('insert-before'));
      wsWrapEl.classList.remove('drag-over');
    }
    function addBlock(id, idx = null) {
      const ws = workspaces[currentLevel];
      if (ws.includes(id)) return;
      if (idx === null || idx < 0 || idx > ws.length) ws.push(id);
      else ws.splice(idx, 0, id);
      renderWorkspace(); runLiveEval();
    }
    function moveBlock(from, to) {
      const ws = workspaces[currentLevel];
      if (from < 0 || from >= ws.length) return;
      const [it] = ws.splice(from, 1);
      let d = to; if (from < d) d--;
      d = Math.max(0, Math.min(ws.length, d));
      ws.splice(d, 0, it);
      renderWorkspace(); runLiveEval();
    }
    function removeBlock(idx) {
      workspaces[currentLevel].splice(idx, 1);
      renderWorkspace(); runLiveEval();
    }

    function renderWorkspace() {
      const lv = LEVELS[currentLevel];
      const ws = workspaces[currentLevel];
      blkCntEl.textContent = `已放入 ${ws.length} 塊積木`;

      tbEl.innerHTML = '';
      lv.blocks.forEach(blk => {
        const used = ws.includes(blk.id);
        const el = document.createElement('div');
        el.className = `av3-block cat-${blk.cat} ${used ? 'used' : ''}`;
        el.draggable = !used;
        el.innerHTML = `<div class="av3-block-main"><span>⋮⋮</span><span>${blk.html}</span></div>${used ? '<span style="font-size:0.72rem;">✓ 已放入</span>' : ''}`;
        if (!used) {
          el.addEventListener('click', () => addBlock(blk.id));
          el.addEventListener('dragstart', e => {
            dragPayload = { source: 'tb', id: blk.id }; el.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'copyMove'; e.dataTransfer.setData('text/plain', blk.id);
          });
          el.addEventListener('dragend', () => { el.classList.remove('dragging'); clearIndicators(); dragPayload = null; });
        }
        tbEl.appendChild(el);
      });

      slotEl.innerHTML = '';
      if (ws.length === 0) {
        slotEl.innerHTML = '<div class="av3-empty-tip">👇 將上方彩色積木拖曳（或點擊）放到這裡<br>燈箱即時舞台將「所見即所得」立刻呈現結果！</div>';
      } else {
        ws.forEach((id, idx) => {
          const blk = lv.blocks.find(b => b.id === id); if (!blk) return;
          const el = document.createElement('div');
          el.className = `av3-block in-ws cat-${blk.cat}`;
          el.draggable = true;
          el.innerHTML = `
            <div class="av3-block-main"><span>☰</span><span style="opacity:0.8;font-size:0.73rem;">${idx + 1}.</span><span>${blk.html}</span></div>
            <div class="av3-ws-ctrls">
              <button type="button" class="av3-mini-btn" data-a="up">▲</button>
              <button type="button" class="av3-mini-btn" data-a="dn">▼</button>
              <button type="button" class="av3-mini-btn" data-a="rm">✕</button>
            </div>`;
          el.querySelector('[data-a="up"]').addEventListener('click', e => { e.stopPropagation(); if (idx > 0) moveBlock(idx, idx - 1); });
          el.querySelector('[data-a="dn"]').addEventListener('click', e => { e.stopPropagation(); if (idx < ws.length - 1) moveBlock(idx, idx + 2); });
          el.querySelector('[data-a="rm"]').addEventListener('click', e => { e.stopPropagation(); removeBlock(idx); });
          el.addEventListener('dragstart', e => {
            dragPayload = { source: 'ws', id, from: idx }; el.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id);
          });
          el.addEventListener('dragend', () => { el.classList.remove('dragging'); clearIndicators(); dragPayload = null; });
          el.addEventListener('dragover', e => { e.preventDefault(); clearIndicators(); wsWrapEl.classList.add('drag-over'); el.classList.add('insert-before'); });
          el.addEventListener('drop', e => {
            e.preventDefault(); e.stopPropagation(); clearIndicators();
            if (!dragPayload) return;
            if (dragPayload.source === 'tb') addBlock(dragPayload.id, idx);
            else moveBlock(dragPayload.from, idx);
            dragPayload = null;
          });
          slotEl.appendChild(el);
        });
      }
    }

    wsWrapEl.addEventListener('dragover', e => { e.preventDefault(); wsWrapEl.classList.add('drag-over'); });
    wsWrapEl.addEventListener('dragleave', e => { if (!wsWrapEl.contains(e.relatedTarget)) wsWrapEl.classList.remove('drag-over'); });
    wsWrapEl.addEventListener('drop', e => {
      e.preventDefault(); clearIndicators();
      if (!dragPayload) return;
      if (dragPayload.source === 'tb') addBlock(dragPayload.id, null);
      else moveBlock(dragPayload.from, workspaces[currentLevel].length);
      dragPayload = null;
    });
    tbEl.addEventListener('dragover', e => { if (dragPayload && dragPayload.source === 'ws') e.preventDefault(); });
    tbEl.addEventListener('drop', e => {
      if (dragPayload && dragPayload.source === 'ws') { e.preventDefault(); removeBlock(dragPayload.from); dragPayload = null; }
    });

    function renderLevel() {
      const lv = LEVELS[currentLevel];
      lvTitleEl.textContent = lv.title;
      lvDescEl.textContent = lv.desc;
      hatEl.textContent = lv.hat;
      renderStepper(); renderHints(); renderWorkspace();
    }

    function runLiveEval() {
      confetti = [];
      clrBanEl.classList.remove('show');
      const lv = LEVELS[currentLevel];
      const ws = workspaces[currentLevel];
      const hasTrap = ws.some(id => lv.blocks.find(b => b.id === id)?.trap);
      const target = lv.targetOrder;
      const allTargetPresent = target.every(id => ws.includes(id));
      const exactOrder = allTargetPresent && !hasTrap && target.every((id, i) => ws[i] === id);

      // Update checklist
      chkEl.innerHTML = target.map((id, i) => {
        const present = ws.includes(id);
        const rightPos = ws[i] === id;
        const cls = hasTrap ? 'bad' : (rightPos ? 'ok' : (present ? '' : ''));
        const icon = rightPos && !hasTrap ? '✅' : (present ? '🔶' : '⬜');
        return `<span class="av3-chk ${cls}">${icon} 步驟 ${i + 1}</span>`;
      }).join('') + (hasTrap ? '<span class="av3-chk bad">❌ 含有原版地雷</span>' : '');

      let state = 'empty';
      if (ws.length === 0) {
        state = 'empty';
        statusEl.className = 'av3-status-pill'; statusEl.textContent = '⏳ 等待拼裝';
        diagEl.className = 'av3-diag';
        diagEl.textContent = '👇 請將左側積木拖曳（或點擊）放入拼圖區，舞台會「所見即所得」立刻呈現結果！';
      } else if (hasTrap) {
        state = 'trap';
        statusEl.className = 'av3-status-pill warn'; statusEl.textContent = '⚠️ 偵測到原版地雷';
        diagEl.className = 'av3-diag warn';
        diagEl.textContent = lv.trapMsg;
      } else if (allTargetPresent && !exactOrder) {
        state = 'order';
        statusEl.className = 'av3-status-pill warn'; statusEl.textContent = '🔀 順序需要調整';
        diagEl.className = 'av3-diag warn';
        diagEl.textContent = lv.orderMsg;
      } else if (!allTargetPresent) {
        state = 'partial';
        statusEl.className = 'av3-status-pill run'; statusEl.textContent = '⚡ 繼續拼裝中';
        diagEl.className = 'av3-diag info';
        diagEl.textContent = `🔍 已放入 ${ws.length} / ${target.length} 塊正確積木，請繼續補齊其餘步驟（卡關可點上方「💡 觀看提示」喔）！`;
      } else {
        state = 'pass';
        statusEl.className = 'av3-status-pill run'; statusEl.textContent = '⚡ 即時驗證演出中';
        diagEl.className = 'av3-diag pass';
        diagEl.textContent = '🎉 積木配方與順序 100% 正確！正在燈箱舞台呈現完美執行結果...';
      }

      sim = { t: 0, state, simType: lv.simType, clearedFired: false };
      hudEl.innerHTML = `
        <div class="av3-mon blue">目前關卡 <span>第 ${currentLevel + 1} / 3 關</span></div>
        <div class="av3-mon purple">正確進度 <span>${target.filter(id => ws.includes(id)).length} / ${target.length}</span></div>
        <div class="av3-mon ${state === 'pass' ? 'green' : ''}">舞台狀態 <span>${state === 'pass' ? '完美達標 ✅' : (state === 'trap' ? '地雷出錯 ❌' : (state === 'order' ? '順序有誤 🔀' : '拼裝中'))}</span></div>
      `;
    }

    function loop() {
      if (modal.classList.contains('open') && sim) {
        sim.t++;
        renderWysiwygStage(ctx, sim);
        if (sim.state === 'pass' && sim.t >= 48 && !sim.clearedFired) {
          sim.clearedFired = true;
          const lv = LEVELS[currentLevel];
          const first = !cleared.has(currentLevel);
          cleared.add(currentLevel);
          if (currentLevel < 2 && unlockedMax < currentLevel + 1) unlockedMax = currentLevel + 1;
          saveProgress();
          renderStepper();
          if (first) spawnConfetti();
          statusEl.className = 'av3-status-pill pass'; statusEl.textContent = '🎉 任務通關！';
          clrTitle.textContent = lv.clearTitle;
          clrSub.textContent = lv.clearSub;
          nextBtn.textContent = currentLevel < 2 ? `🚀 前往第 ${currentLevel + 2} 關 →` : '🏆 完成全部挑戰（返回教室）';
          clrBanEl.classList.add('show');
          if (window.innerWidth <= 940) clrBanEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (confetti.length > 0) {
          confetti.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.life--;
            if (p.life > 0) {
              ctx.save(); ctx.fillStyle = p.c; ctx.translate(p.x, p.y); ctx.rotate(p.life * 0.14);
              ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore();
            }
          });
          confetti = confetti.filter(p => p.life > 0);
        }
      }
      requestAnimationFrame(loop);
    }

    saveProgress();
    requestAnimationFrame(loop);
  }

  function boot() {
    if (!isCategoryIndex) {
      initFlowchartHoverBubbles();
      initThreeLevelMissionLightbox();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
