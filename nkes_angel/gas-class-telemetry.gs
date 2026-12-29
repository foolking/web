/**
 * ============================================================================
 * 南崁小天使（nkes_angel）全班進度熱力圖 ＋ 迷思分布戰情室 — Google Apps Script 後端
 * ============================================================================
 * 【3 分鐘部署教學】
 * 1. 建立一個新的 Google 試算表（例如命名：南崁小天使_全班學習戰情表）
 * 2. 點擊上方選單「擴充功能 → Apps Script」
 * 3. 清空編輯器原本的程式碼，將本檔全部貼上並按儲存（Ctrl+S）
 * 4. （選用）修改下方 TEACHER_READ_KEY 為自訂短碼（若留空則僅需班級代碼即可讀取）
 * 5. 點右上角「部署 → 新增部署作業」→ 類型選「網頁應用程式」
 *    - 執行身分：「我」
 *    - 誰可以存取：「所有人」
 * 6. 授權完成後複製產生的「網頁應用程式網址（.../exec）」
 * 7. 將該網址貼入 class-heatmap.html 的 GAS 設定欄（或寫入 telemetry-config.json）即可全班啟用！
 *
 * 【零個資安全保護】
 * 本腳本僅接受「班級代碼（如 angel）」＋「座號（如 07）」＋星等／診斷分數／迷思代碼，
 * 系統層自動拒絕任何 Email 或過長字串，絕不收集學生真實姓名與照片。
 */

const SUMMARY_SHEET = 'ClassSummary';
const LOG_SHEET = 'EventLog';
const TEACHER_READ_KEY = ''; // 選填：若設定自訂讀取密鑰，請同步填在 telemetry-config.json 的 readKey

function getOrCreateSheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sumSh = ss.getSheetByName(SUMMARY_SHEET);
  if (!sumSh) {
    sumSh = ss.insertSheet(SUMMARY_SHEET);
    sumSh.appendRow([
      'key', 'classCode', 'seatNo', 'diagScore', 'tierIdx',
      'wrongMythsJson', 'starsJson', 'sb3Health', 'sb3CtTotal',
      'sb3SmellsJson', 'updatedAt'
    ]);
    sumSh.setFrozenRows(1);
  }
  let logSh = ss.getSheetByName(LOG_SHEET);
  if (!logSh) {
    logSh = ss.insertSheet(LOG_SHEET);
    logSh.appendRow(['timestamp', 'classCode', 'seatNo', 'eventType', 'summary']);
    logSh.setFrozenRows(1);
  }
  return { sumSh, logSh };
}

function sanitizeShort_(v, maxLen) {
  const s = String(v || '').trim();
  if (!s || s.length > maxLen) return '';
  if (/@/.test(s)) return ''; // 拒收 Email 個資
  return s.replace(/[<>"'`]/g, '');
}

function jsonResp_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(8000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const classCode = sanitizeShort_(data.classCode || 'angel', 16);
    const seatNo = sanitizeShort_(data.seatNo, 8);
    if (!classCode || !seatNo) {
      return jsonResp_({ ok: false, error: '缺少有效的 classCode 或 seatNo（不收姓名與 Email）' });
    }

    const { sumSh, logSh } = getOrCreateSheets_();
    const rowKey = classCode + '::' + seatNo;
    const nowIso = new Date().toISOString();

    const rows = sumSh.getDataRange().getValues();
    let targetRowIdx = -1;
    let existing = null;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === rowKey) {
        targetRowIdx = i + 1;
        existing = rows[i];
        break;
      }
    }

    // 合併既有資料，確保診斷、護照星等與 .sb3 健檢互不覆蓋遺失
    let diagScore = existing ? existing[3] : '';
    let tierIdx = existing ? existing[4] : '';
    let wrongMyths = existing && existing[5] ? JSON.parse(existing[5]) : [];
    let starsMap = existing && existing[6] ? JSON.parse(existing[6]) : {};
    let sb3Health = existing ? existing[7] : '';
    let sb3CtTotal = existing ? existing[8] : '';
    let sb3Smells = existing && existing[9] ? JSON.parse(existing[9]) : [];

    if (typeof data.diagScore === 'number') diagScore = Math.max(0, Math.min(10, Math.round(data.diagScore)));
    if (typeof data.tierIdx === 'number') tierIdx = Math.max(0, Math.min(3, Math.round(data.tierIdx)));
    if (Array.isArray(data.wrongMyths)) {
      wrongMyths = data.wrongMyths.map(x => sanitizeShort_(x, 32)).filter(Boolean).slice(0, 20);
    }
    if (data.stars && typeof data.stars === 'object') {
      Object.keys(data.stars).slice(0, 50).forEach(uid => {
        const cleanId = sanitizeShort_(uid, 20);
        const val = Math.max(0, Math.min(3, Number(data.stars[uid]) || 0));
        if (cleanId) starsMap[cleanId] = Math.max(Number(starsMap[cleanId] || 0), val);
      });
    }
    if (typeof data.sb3Health === 'number') sb3Health = Math.max(0, Math.min(100, Math.round(data.sb3Health)));
    if (typeof data.sb3CtTotal === 'number') sb3CtTotal = Math.max(0, Math.min(18, Math.round(data.sb3CtTotal)));
    if (Array.isArray(data.sb3Smells)) {
      sb3Smells = data.sb3Smells.map(x => sanitizeShort_(x, 32)).filter(Boolean).slice(0, 20);
    }

    const rowValues = [
      rowKey, classCode, seatNo, diagScore, tierIdx,
      JSON.stringify(wrongMyths), JSON.stringify(starsMap),
      sb3Health, sb3CtTotal, JSON.stringify(sb3Smells), nowIso
    ];

    if (targetRowIdx > 0) {
      sumSh.getRange(targetRowIdx, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      sumSh.appendRow(rowValues);
    }

    const evtType = sanitizeShort_(data.eventType || 'sync', 24);
    logSh.appendRow([nowIso, classCode, seatNo, evtType, `diag=${diagScore}, stars=${Object.keys(starsMap).length}, sb3=${sb3Health}`]);

    return jsonResp_({ ok: true, key: rowKey, updatedAt: nowIso });
  } catch (err) {
    return jsonResp_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function doGet(e) {
  try {
    const p = (e && e.parameter) ? e.parameter : {};
    const action = String(p.action || 'read');
    if (action === 'ping') {
      return jsonResp_({ ok: true, service: 'nkes_angel_telemetry', time: new Date().toISOString() });
    }
    if (TEACHER_READ_KEY && String(p.readKey || '') !== TEACHER_READ_KEY) {
      return jsonResp_({ ok: false, error: '讀取密鑰不符' });
    }
    const wantClass = sanitizeShort_(p.classCode || '', 16);
    const { sumSh } = getOrCreateSheets_();
    const rows = sumSh.getDataRange().getValues();
    const students = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r[0]) continue;
      if (wantClass && String(r[1]) !== wantClass) continue;
      students.push({
        classCode: String(r[1]),
        seatNo: String(r[2]),
        diagScore: r[3] === '' ? null : Number(r[3]),
        tierIdx: r[4] === '' ? null : Number(r[4]),
        wrongMyths: r[5] ? JSON.parse(r[5]) : [],
        stars: r[6] ? JSON.parse(r[6]) : {},
        sb3Health: r[7] === '' ? null : Number(r[7]),
        sb3CtTotal: r[8] === '' ? null : Number(r[8]),
        sb3Smells: r[9] ? JSON.parse(r[9]) : [],
        updatedAt: String(r[10] || '')
      });
    }
    return jsonResp_({ ok: true, classCode: wantClass || 'ALL', count: students.length, students });
  } catch (err) {
    return jsonResp_({ ok: false, error: String(err) });
  }
}
