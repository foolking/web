/* 可愛蛙雞手繪教育風格 — 全站共用 IP 焦點舞台與浮動學習小幫手 */
(function () {
  function getAssetsBase() {
    const sc = document.currentScript || document.querySelector('script[src*="frog-chicken-theme.js"]');
    if (sc && sc.getAttribute('src')) {
      return sc.getAttribute('src').replace(/frog-chicken-theme\.js(\?.*)?$/, '');
    }
    return './assets/';
  }
  const base = getAssetsBase();
  const mascotUrl = base + 'frog-chicken-mascot.png';

  // 自動載入全站加密管理員頁籤模組（支援直接貼上截圖與文字）
  if (!document.querySelector('script[src*="admin-notes.js"]')) {
    const adminSc = document.createElement('script');
    adminSc.src = base + 'admin-notes.js';
    adminSc.defer = true;
    document.head.appendChild(adminSc);
  }

  // 自動載入全站浮動積木字典抽屜與成對迷思急救卡
  if (!document.querySelector('script[src*="block-dict-drawer.js"]')) {
    const dictSc = document.createElement('script');
    dictSc.src = base + 'block-dict-drawer.js';
    dictSc.defer = true;
    document.head.appendChild(dictSc);
  }

  function mountFrogChicken() {
    // 1. 若頁面的 header / .hero 尚未內建 .fc-center-stage，自動在頂部注入中心焦點蛙雞 IP 與環繞積木
    const hero = document.querySelector('header, .hero');
    if (hero && !hero.querySelector('.fc-center-stage')) {
      const inner = hero.querySelector('.hero-in, .hero-inner') || hero;
      const stage = document.createElement('div');
      stage.className = 'fc-center-stage compact';
      stage.setAttribute('aria-hidden', 'true');
      stage.innerHTML = `
        <div class="fc-orbit-blocks">
          <div class="fc-pblk hat yellow fc-pos-1">🚩 當綠旗被點擊</div>
          <div class="fc-pblk blue fc-pos-2">➜ 移動 <span class="fc-vpill">10</span> 點</div>
          <div class="fc-pblk varbox fc-pos-3">創意能量 <span class="fc-vpill">+100</span></div>
          <div class="fc-pblk coral fc-pos-4">↻ 重複無限次</div>
          <div class="fc-pblk purple fc-pos-5">✨ 廣播 [動手玩]</div>
          <div class="fc-pblk green fc-pos-6">★ 除錯成功！</div>
        </div>
        <div class="fc-mascot-ring">
          <img src="${mascotUrl}" alt="可愛蛙雞皇冠學習主角">
        </div>`;
      inner.insertBefore(stage, inner.firstChild);
    }

    // 2. 右下角浮動「蛙雞學習小幫手」
    if (!document.querySelector('.fc-buddy-wrap')) {
      const tips = [
        '呱咕！歡迎來到蛙雞程式樂園～試著切換「原版地雷 vs 優化版」抓蟲吧！',
        '小秘訣：看到流程圖的紫色虛線，代表本尊正在跨軌呼叫分身或接力喔！',
        '遇到難題別怕！慢慢調整滑桿參數，玩遊戲就能自然學會背後的數學！',
        '每完成一個關卡就能累積 XP，一起收集蛙雞皇冠大勳章吧！👑',
        '點擊頁面上方的 .sb3 下載按鈕，就能匯入 Scratch 3.0 動手改造自己的作品！'
      ];
      let ti = 0;
      const wrap = document.createElement('div');
      wrap.className = 'fc-buddy-wrap';
      wrap.innerHTML = `
        <div class="fc-buddy-bubble" id="fcBuddyTip"></div>
        <button class="fc-buddy-btn" id="fcBuddyBtn" type="button" title="點我聽蛙雞小幫手提示！">
          <img src="${mascotUrl}" alt="蛙雞小幫手">
        </button>`;
      document.body.appendChild(wrap);
      const btn = document.getElementById('fcBuddyBtn');
      const tip = document.getElementById('fcBuddyTip');
      let hideT = null;
      btn.addEventListener('click', () => {
        tip.textContent = tips[ti % tips.length];
        ti++;
        tip.classList.add('open');
        clearTimeout(hideT);
        hideT = setTimeout(() => tip.classList.remove('open'), 5200);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountFrogChicken);
  else mountFrogChicken();
})();
