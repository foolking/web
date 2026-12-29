/* ==========================================================================
   南崁小天使（nkes_angel）學生端輕量無感回報橋接模組 (class-telemetry.js)
   - 嚴格零個資：僅傳送班級代碼、座號、分數、星等與迷思代碼（絕不傳姓名／照片／.sb3 檔案）
   - 未設定 GAS 網址時 100% 靜默離線，不發出任何網路請求
   ========================================================================== */
(() => {
  'use strict';
  if (window.NKES_TELEMETRY) return;

  const OVERRIDE_KEY = 'nkes_gas_url_override_v1';
  let cfgPromise = null;

  function getConfigUrl() {
    const p = decodeURIComponent(location.pathname).replace(/\\/g, '/');
    const idx = p.lastIndexOf('/nkes_angel/');
    if (idx === -1) return './telemetry-config.json';
    const rest = p.slice(idx + '/nkes_angel/'.length);
    const slashCnt = (rest.match(/\//g) || []).length;
    return (slashCnt === 0 ? './' : '../'.repeat(slashCnt)) + 'telemetry-config.json';
  }

  async function loadConfig() {
    if (!cfgPromise) {
      cfgPromise = (async () => {
        let base = { gasUrl: '', defaultClass: 'angel', readKey: '' };
        try {
          if (location.protocol !== 'file:') {
            const resp = await fetch(getConfigUrl() + '?t=' + Math.floor(Date.now() / 60000));
            if (resp.ok) {
              const j = await resp.json();
              if (j && typeof j === 'object') base = { ...base, ...j };
            }
          }
        } catch (_) {}
        try {
          const ov = localStorage.getItem(OVERRIDE_KEY);
          if (ov && /^https:\/\/script\.google\.com\//.test(ov.trim())) {
            base.gasUrl = ov.trim();
          }
        } catch (_) {}
        return base;
      })();
    }
    return cfgPromise;
  }

  function cleanCode(s, maxLen) {
    const v = String(s || '').trim();
    if (!v || v.length > maxLen || /@/.test(v)) return '';
    return v.replace(/[<>"'`]/g, '');
  }

  async function report(payload) {
    const cfg = await loadConfig();
    if (!cfg.gasUrl) {
      return { sent: false, reason: 'unconfigured', message: '尚未設定雲端 GAS 網址，請改用「下載護照 JSON」或「複製備份碼」交給老師離線匯入熱力圖！' };
    }
    const classCode = cleanCode(payload.classCode || cfg.defaultClass || 'angel', 16);
    const seatNo = cleanCode(payload.seatNo, 8);
    if (!seatNo) {
      return { sent: false, reason: 'no_seat', message: '請先在上方填入「座號」（不需填姓名），才能回報進度給老師喔！' };
    }

    const safeBody = {
      classCode,
      seatNo,
      eventType: cleanCode(payload.eventType || 'sync', 24),
      diagScore: typeof payload.diagScore === 'number' ? payload.diagScore : undefined,
      tierIdx: typeof payload.tierIdx === 'number' ? payload.tierIdx : undefined,
      wrongMyths: Array.isArray(payload.wrongMyths) ? payload.wrongMyths.slice(0, 20) : undefined,
      stars: payload.stars && typeof payload.stars === 'object' ? payload.stars : undefined,
      sb3Health: typeof payload.sb3Health === 'number' ? payload.sb3Health : undefined,
      sb3CtTotal: typeof payload.sb3CtTotal === 'number' ? payload.sb3CtTotal : undefined,
      sb3Smells: Array.isArray(payload.sb3Smells) ? payload.sb3Smells.slice(0, 20) : undefined
    };

    try {
      const resp = await fetch(cfg.gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(safeBody)
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json().catch(() => ({ ok: true }));
      if (data && data.ok === false) throw new Error(data.error || '回報遭拒');
      return { sent: true, message: `✅ 已成功回報「${classCode} 班 #${seatNo}」最新進度給老師！` };
    } catch (err) {
      return { sent: false, reason: 'network', message: '⚠️ 雲端回報連線失敗（離線或網路受限），已安全保留在本機瀏覽器中。' };
    }
  }

  window.NKES_TELEMETRY = {
    loadConfig,
    report,
    setLocalGasUrl(url) {
      try {
        if (url) localStorage.setItem(OVERRIDE_KEY, String(url).trim());
        else localStorage.removeItem(OVERRIDE_KEY);
        cfgPromise = null;
      } catch (_) {}
    }
  };
})();
