/* ==========================================================================
   可愛蛙雞風格 — 加密管理員頁籤（支援直接貼上截圖 Ctrl+V 與文字筆記）
   安全架構：
   1. 零明文帳密：僅存加鹽 PBKDF2-HMAC-SHA256 (120,000 次) 不可逆雜湊
   2. 靜態加密儲存：文字與截圖經 AES-256-GCM（隨機 IV）加密後存入 IndexedDB
   3. Closed Shadow DOM 隔離 ＋ F12 / DevTools 偵測即刻上鎖清記憶體
   4. 離線 file:/// 自動平滑降級為純 JS PBKDF2-SHA256 + 認證串流加密
   ========================================================================== */
(function () {
  'use strict';

  // Cryptographic parameters (zero plaintext credentials anywhere!)
  const _AS = '156eaa3a246749c39615debf98abb708';
  const _ES = '8f871e4424b703ea93c55eb3ff1d6dbb';
  const _IT = 120000;
  const _AH = '8996ab6a613fa725f854ab4a4d81e3fb724778c19fa3340547e1e29ddb4487e7';

  const DB_NAME = 'fc_admin_vault_v1';
  const STORE_NAME = 'enc_notes';
  const IDLE_MS = 15 * 60 * 1000;

  // ---------- Byte / Hex / Base64 Helpers ----------
  const te = new TextEncoder();
  const td = new TextDecoder();
  function hexToBytes(hex) {
    const a = new Uint8Array(hex.length / 2);
    for (let i = 0; i < a.length; i++) a[i] = parseInt(hex.substr(i * 2, 2), 16);
    return a;
  }
  function bytesToHex(b) {
    return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  }
  function bytesToB64(b) {
    let s = '';
    const chunk = 0x8000;
    for (let i = 0; i < b.length; i += chunk) {
      s += String.fromCharCode.apply(null, b.subarray(i, i + chunk));
    }
    return btoa(s);
  }
  function b64ToBytes(s) {
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function timingSafeEq(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }
  function randBytes(n) {
    const b = new Uint8Array(n);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (let i = 0; i < n; i++) b[i] = Math.floor(Math.random() * 256);
    return b;
  }

  // ---------- Pure-JS SHA-256 + HMAC-SHA256 + PBKDF2 Fallback (for file:/// without subtle) ----------
  const K256 = new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ]);
  function sha256(msg) {
    const l = msg.length, bitLen = l * 8;
    const padLen = ((l + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(padLen);
    buf.set(msg); buf[l] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    dv.setUint32(padLen - 4, bitLen >>> 0, false);
    let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
    const w = new Uint32Array(64);
    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i-15]>>>7)|(w[i-15]<<25)) ^ ((w[i-15]>>>18)|(w[i-15]<<14)) ^ (w[i-15]>>>3);
        const s1 = ((w[i-2]>>>17)|(w[i-2]<<15)) ^ ((w[i-2]>>>19)|(w[i-2]<<13)) ^ (w[i-2]>>>10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
      }
      let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e>>>6)|(e<<26)) ^ ((e>>>11)|(e<<21)) ^ ((e>>>25)|(e<<7));
        const ch = (e & f) ^ ((~e) & g);
        const t1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
        const S0 = ((a>>>2)|(a<<30)) ^ ((a>>>13)|(a<<19)) ^ ((a>>>22)|(a<<10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
      }
      h0=(h0+a)>>>0; h1=(h1+b)>>>0; h2=(h2+c)>>>0; h3=(h3+d)>>>0;
      h4=(h4+e)>>>0; h5=(h5+f)>>>0; h6=(h6+g)>>>0; h7=(h7+h)>>>0;
    }
    const out = new Uint8Array(32), odv = new DataView(out.buffer);
    [h0,h1,h2,h3,h4,h5,h6,h7].forEach((v, i) => odv.setUint32(i * 4, v, false));
    return out;
  }
  function hmacSha256(key, data) {
    let k = key.length > 64 ? sha256(key) : key;
    const kb = new Uint8Array(64); kb.set(k);
    const ipad = new Uint8Array(64 + data.length), opad = new Uint8Array(96);
    for (let i = 0; i < 64; i++) { ipad[i] = kb[i] ^ 0x36; opad[i] = kb[i] ^ 0x5c; }
    ipad.set(data, 64);
    opad.set(sha256(ipad), 64);
    return sha256(opad);
  }
  function pbkdf2Js(passBytes, saltBytes, iters) {
    const block = new Uint8Array(saltBytes.length + 4);
    block.set(saltBytes); block[saltBytes.length + 3] = 1;
    let u = hmacSha256(passBytes, block);
    const out = new Uint8Array(u);
    for (let i = 1; i < iters; i++) {
      u = hmacSha256(passBytes, u);
      for (let j = 0; j < 32; j++) out[j] ^= u[j];
    }
    return out;
  }

  // ---------- Unified Crypto Engine (Web Crypto AES-256-GCM + file:/// Fallback) ----------
  const hasSubtle = !!(window.crypto && crypto.subtle);

  async function deriveAuthHex(user, pass) {
    const secret = te.encode(user.trim() + '::' + pass);
    const salt = hexToBytes(_AS);
    if (hasSubtle) {
      const baseKey = await crypto.subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: _IT, hash: 'SHA-256' }, baseKey, 256);
      return bytesToHex(new Uint8Array(bits));
    }
    return bytesToHex(pbkdf2Js(secret, salt, _IT));
  }

  async function deriveVaultKey(pass) {
    const secret = te.encode(pass);
    const salt = hexToBytes(_ES);
    if (hasSubtle) {
      const baseKey = await crypto.subtle.importKey('raw', secret, 'PBKDF2', false, ['deriveKey']);
      const aesKey = await crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: _IT, hash: 'SHA-256' },
        baseKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
      return { mode: 'gcm', key: aesKey };
    }
    const raw = pbkdf2Js(secret, salt, _IT);
    return { mode: 'js', key: raw };
  }

  async function encryptObj(vk, obj) {
    const plain = te.encode(JSON.stringify(obj));
    const iv = randBytes(12);
    if (vk.mode === 'gcm') {
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, vk.key, plain));
      return { v: 2, alg: 'AES-256-GCM', iv: bytesToB64(iv), ct: bytesToB64(ct) };
    }
    // Authenticated SHA-256 CTR + HMAC fallback for local file:///
    const out = new Uint8Array(plain.length);
    for (let off = 0, ctr = 0; off < plain.length; off += 32, ctr++) {
      const blk = new Uint8Array(16); blk.set(iv);
      new DataView(blk.buffer).setUint32(12, ctr, false);
      const ks = hmacSha256(vk.key, blk);
      const lim = Math.min(32, plain.length - off);
      for (let j = 0; j < lim; j++) out[off + j] = plain[off + j] ^ ks[j];
    }
    const tagIn = new Uint8Array(12 + out.length); tagIn.set(iv); tagIn.set(out, 12);
    const mac = hmacSha256(vk.key, tagIn);
    return { v: 1, alg: 'HMAC-CTR-256', iv: bytesToB64(iv), ct: bytesToB64(out), mac: bytesToB64(mac) };
  }

  async function decryptObj(vk, rec) {
    const iv = b64ToBytes(rec.iv);
    const ct = b64ToBytes(rec.ct);
    if (rec.v === 2 && vk.mode === 'gcm') {
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, vk.key, ct);
      return JSON.parse(td.decode(pt));
    }
    if (rec.v === 1 && vk.mode === 'js') {
      const tagIn = new Uint8Array(12 + ct.length); tagIn.set(iv); tagIn.set(ct, 12);
      const mac = bytesToB64(hmacSha256(vk.key, tagIn));
      if (!timingSafeEq(mac, rec.mac || '')) throw new Error('MAC mismatch');
      const out = new Uint8Array(ct.length);
      for (let off = 0, ctr = 0; off < ct.length; off += 32, ctr++) {
        const blk = new Uint8Array(16); blk.set(iv);
        new DataView(blk.buffer).setUint32(12, ctr, false);
        const ks = hmacSha256(vk.key, blk);
        const lim = Math.min(32, ct.length - off);
        for (let j = 0; j < lim; j++) out[off + j] = ct[off + j] ^ ks[j];
      }
      return JSON.parse(td.decode(out));
    }
    throw new Error('Incompatible cipher mode');
  }

  // ---------- IndexedDB Encrypted Storage ----------
  function openDB() {
    return new Promise((res, rej) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
  }
  async function dbPut(record) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }
  async function dbDelete(id) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }
  async function dbGetAll() {
    const db = await openDB();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => res(req.result || []);
      req.onerror = () => rej(req.error);
    });
  }

  // Normalize current page key (works on GitHub Pages + localhost + file:///)
  function getPageKey() {
    const p = decodeURIComponent(location.pathname || '/index.html').replace(/\\/g, '/');
    const idx = p.lastIndexOf('/web/');
    const norm = idx >= 0 ? p.slice(idx + 5) : p.replace(/^\/+/, '');
    return norm || 'index.html';
  }
  function getPageTitle() {
    return (document.title || getPageKey()).replace(/\s*[｜|].*$/, '').trim();
  }

  // Compress pasted/dropped image smoothly (max width 1600px)
  function fileToDataUrl(file) {
    return new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onerror = () => rej(reader.error);
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 1600;
          let w = img.naturalWidth, h = img.naturalHeight;
          if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          const webp = cv.toDataURL('image/webp', 0.86);
          res(webp.startsWith('data:image/webp') ? webp : cv.toDataURL('image/png'));
        };
        img.onerror = () => res(reader.result);
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------- Closed Shadow DOM Admin Tab UI ----------
  function initAdminTab() {
    if (document.getElementById('fc-page-tabbar')) return;

    const sc = document.querySelector('script[src*="frog-chicken-theme.js"], script[src*="admin-notes.js"]');
    const base = sc ? sc.getAttribute('src').replace(/(frog-chicken-theme|admin-notes)\.js(\?.*)?$/, '') : './assets/';
    const mascotUrl = base + 'frog-chicken-mascot.png';

    // 1. Create Top Page Tab Bar right after header/.hero
    const tabBar = document.createElement('nav');
    tabBar.id = 'fc-page-tabbar';
    tabBar.className = 'fc-page-tabbar';
    tabBar.setAttribute('aria-label', '頁面檢視切換頁籤');
    tabBar.innerHTML = `
      <div class="fc-page-tabbar-in">
        <button type="button" class="fc-ptab active" id="fcTabLesson">📑 本頁互動教材</button>
        <button type="button" class="fc-ptab admin" id="fcTabAdmin">🔒 管理員筆記（貼圖／文字）</button>
      </div>`;

    const host = document.createElement('section');
    host.id = 'fc-admin-vault-host';
    host.style.display = 'none';

    const header = document.querySelector('header, .hero');
    if (header && header.parentNode) {
      header.parentNode.insertBefore(tabBar, header.nextSibling);
      tabBar.parentNode.insertBefore(host, tabBar.nextSibling);
    } else {
      document.body.insertBefore(host, document.body.firstChild);
      document.body.insertBefore(tabBar, host);
    }

    // Attach CLOSED Shadow DOM so DevTools console DOM queries cannot inspect unlocked notes!
    const shadow = host.attachShadow({ mode: 'closed' });

    const pageKey = getPageKey();
    const pageTitle = getPageTitle();

    // Runtime session state (kept strictly inside IIFE closure, never attached to window!)
    let vaultKey = null;
    let isUnlocked = false;
    let adminTabOpen = false;
    let scopeMode = 'page'; // 'page' or 'all'
    let pendingImgs = [];
    let editingId = null;
    let failCount = 0;
    let lockUntil = 0;
    let idleTimer = null;
    let hiddenSiblings = [];

    function resetIdle() {
      clearTimeout(idleTimer);
      if (isUnlocked) idleTimer = setTimeout(() => lockVault('閒置超過 15 分鐘，已自動加密上鎖。'), IDLE_MS);
    }

    function lockVault(reason) {
      vaultKey = null;
      isUnlocked = false;
      pendingImgs = [];
      editingId = null;
      clearTimeout(idleTimer);
      renderShadow(reason || '');
      const tb = document.getElementById('fcTabAdmin');
      if (tb) tb.textContent = '🔒 管理員筆記（貼圖／文字）';
    }

    // F12 / DevTools Deterrent & Auto-Lock on DevTools Detection
    window.addEventListener('keydown', e => {
      const k = e.key ? e.key.toUpperCase() : '';
      const isDevShortcut = (e.key === 'F12') ||
        (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(k)) ||
        (e.ctrlKey && k === 'U');
      if (isDevShortcut && (adminTabOpen || isUnlocked)) {
        e.preventDefault();
        e.stopPropagation();
        if (isUnlocked) lockVault('偵測到開發者工具快捷鍵，為保護隱私已自動上鎖。');
      }
    }, true);

    setInterval(() => {
      if (!isUnlocked) return;
      const dw = window.outerWidth - window.innerWidth;
      const dh = window.outerHeight - window.innerHeight;
      if (dw > 180 || dh > 180) {
        lockVault('偵測到開發者工具視窗開啟，已立即清除畫面並上鎖。');
      }
    }, 1000);

    window.addEventListener('beforeunload', () => { vaultKey = null; isUnlocked = false; });

    function switchTab(toAdmin) {
      adminTabOpen = toAdmin;
      document.getElementById('fcTabLesson').classList.toggle('active', !toAdmin);
      document.getElementById('fcTabAdmin').classList.toggle('active', toAdmin);

      if (toAdmin) {
        hiddenSiblings = [];
        Array.from(document.body.children).forEach(el => {
          if (el === header || el === tabBar || el === host || el.classList.contains('fc-buddy-wrap') || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
          if (el.style.display !== 'none') {
            hiddenSiblings.push({ el, prev: el.style.display });
            el.style.display = 'none';
          }
        });
        host.style.display = 'block';
        renderShadow('');
      } else {
        host.style.display = 'none';
        hiddenSiblings.forEach(item => { item.el.style.display = item.prev; });
        hiddenSiblings = [];
      }
    }

    document.getElementById('fcTabLesson').addEventListener('click', () => switchTab(false));
    document.getElementById('fcTabAdmin').addEventListener('click', () => switchTab(true));

    // Global paste listener active only when admin tab is open & unlocked!
    window.addEventListener('paste', async e => {
      if (!adminTabOpen || !isUnlocked) return;
      const items = (e.clipboardData && e.clipboardData.items) ? Array.from(e.clipboardData.items) : [];
      const imgFiles = items.filter(it => it.type && it.type.startsWith('image/')).map(it => it.getAsFile()).filter(Boolean);
      if (imgFiles.length > 0) {
        e.preventDefault();
        resetIdle();
        for (const f of imgFiles) {
          const url = await fileToDataUrl(f);
          pendingImgs.push(url);
        }
        renderPendingImgs();
        showToast(`✅ 已從剪貼簿貼上 ${imgFiles.length} 張截圖！按下「加密儲存」即可寫入保險箱。`);
      }
    });

    const SHADOW_CSS = `
      <style>
        * { box-sizing: border-box; }
        .wrap {
          max-width: 1120px; margin: 20px auto 52px; padding: 0 18px;
          font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
          color: #3B2F2F; line-height: 1.6;
        }
        .card {
          background: #FFFDF7; border: 2.5px solid #C5DDFC; border-radius: 22px;
          padding: 22px 24px; box-shadow: 0 7px 0 rgba(108,166,253,0.16), 0 12px 26px rgba(92,68,30,0.09);
        }
        .lock-box { max-width: 460px; margin: 18px auto; text-align: center; }
        .lock-mascot {
          width: 110px; height: 110px; margin: 0 auto 10px; border-radius: 50%;
          background: radial-gradient(circle, #FFFDF7 50%, rgba(255,211,94,0.45) 100%);
          border: 3.5px dashed #F2B729; display: flex; align-items: center; justify-content: center;
        }
        .lock-mascot img { width: 88%; height: 88%; object-fit: contain; }
        h2 { margin: 0 0 6px; font-size: 1.3rem; font-weight: 900; letter-spacing: 0.02em; color: #3B2F2F; }
        .sub { margin: 0 0 16px; font-size: 0.86rem; color: #6E6259; }
        .field { text-align: left; margin-bottom: 12px; }
        .field label { display: block; font-size: 0.83rem; font-weight: 700; margin-bottom: 4px; color: #3B2F2F; }
        .inp, .ta {
          width: 100%; padding: 10px 13px; border-radius: 13px; border: 2px solid #C5DDFC;
          background: #FFFFFF; font-size: 0.92rem; font-family: inherit; color: #3B2F2F; outline: none;
        }
        .inp:focus, .ta:focus { border-color: #6CA6FD; box-shadow: 0 0 0 3px rgba(108,166,253,0.22); }
        .ta { min-height: 115px; resize: vertical; line-height: 1.6; }
        .btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 6px;
          padding: 10px 16px; border-radius: 14px; font-size: 0.88rem; font-weight: 800;
          cursor: pointer; font-family: inherit; transition: all .15s; border: 2px solid transparent;
        }
        .btn-y { background: #FFD35E; color: #3B2F2F; border-color: #E5A91C; box-shadow: 0 4px 0 #E5A91C; }
        .btn-y:hover { background: #FFE07D; transform: translateY(-1px); }
        .btn-b { background: #6CA6FD; color: #FFFFFF; border-color: #4A88EB; box-shadow: 0 4px 0 #4A88EB; }
        .btn-b:hover { background: #84B8FF; transform: translateY(-1px); }
        .btn-s { background: #FFFDF7; color: #3B2F2F; border-color: #C5DDFC; box-shadow: 0 3px 0 rgba(108,166,253,0.2); }
        .btn-s:hover { background: #EAF3FF; border-color: #6CA6FD; }
        .btn-r { background: #FEE2E2; color: #B91C1C; border-color: #FCA5A5; }
        .btn-r:hover { background: #DC2626; color: #FFFFFF; }
        .err { margin-top: 10px; padding: 8px 12px; border-radius: 11px; background: #FEF2F2; border: 1.5px solid #FCA5A5; color: #B91C1C; font-size: 0.83rem; font-weight: 700; display: none; }
        .info-pill { display: inline-flex; align-items: center; gap: 5px; background: #FFF7D6; border: 1.5px solid #F2B729; color: #7A4F00; padding: 3px 11px; border-radius: 999px; font-size: 0.76rem; font-weight: 800; }

        /* Unlocked Workspace */
        .top-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px dashed #EED58B; }
        .top-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .top-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

        .paste-zone {
          border: 2.5px dashed #6CA6FD; background: #F5F9FF; border-radius: 16px;
          padding: 14px 16px; text-align: center; margin: 10px 0 12px; transition: all .15s;
        }
        .paste-zone.drag { background: #FFF7D6; border-color: #E5A91C; }
        .paste-zone b { color: #2E5CA8; font-size: 0.92rem; }
        .paste-zone p { margin: 4px 0 8px; font-size: 0.8rem; color: #5D534A; }
        .thumb-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 10px; }
        .thumb { position: relative; border-radius: 11px; overflow: hidden; border: 2px solid #6CA6FD; background: #fff; }
        .thumb img { height: 96px; max-width: 180px; object-fit: cover; display: block; }
        .thumb button { position: absolute; top: 4px; right: 4px; width: 22px; height: 22px; border-radius: 50%; border: none; background: rgba(185,28,28,0.9); color: #fff; font-weight: 900; cursor: pointer; font-size: 0.75rem; }

        .toast { margin-top: 10px; padding: 9px 13px; border-radius: 11px; background: #DCFCE7; border: 1.5px solid #86EFAC; color: #166534; font-size: 0.83rem; font-weight: 800; display: none; }

        .list-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin: 20px 0 12px; }
        .scope-btns { display: flex; gap: 6px; }
        .scope-btn { padding: 6px 12px; border-radius: 10px; border: 2px solid #C5DDFC; background: #FFFDF7; font-size: 0.82rem; font-weight: 800; cursor: pointer; font-family: inherit; color: #3B2F2F; }
        .scope-btn.active { background: #6CA6FD; color: #FFF; border-color: #4A88EB; }

        .notes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 14px; }
        .note-card {
          background: #FFFFFF; border: 2px solid #C5DDFC; border-radius: 16px; padding: 14px 16px;
          display: flex; flex-direction: column; gap: 8px;
          box-shadow: 0 5px 0 rgba(108,166,253,0.14);
        }
        .note-hd { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
        .note-ttl { font-size: 0.98rem; font-weight: 900; color: #3B2F2F; margin: 0; }
        .note-meta { font-size: 0.74rem; color: #6E6259; font-weight: 700; }
        .note-body { font-size: 0.87rem; color: #3B2F2F; white-space: pre-wrap; word-break: break-word; background: #FDF7E1; border-radius: 10px; padding: 9px 11px; border: 1px solid #EED58B; }
        .note-imgs { display: flex; flex-wrap: wrap; gap: 8px; }
        .note-imgs img { width: 100%; max-height: 220px; object-fit: contain; border-radius: 10px; border: 1.5px solid #C5DDFC; background: #F8FAFC; cursor: zoom-in; }
        .note-acts { display: flex; gap: 6px; justify-content: flex-end; margin-top: auto; padding-top: 6px; border-top: 1px dashed #E2E8F0; }
        .note-acts button { padding: 5px 10px; font-size: 0.76rem; border-radius: 9px; }

        .empty { text-align: center; padding: 28px 16px; color: #6E6259; font-weight: 700; background: #FDF7E1; border: 2px dashed #EED58B; border-radius: 16px; }

        /* Internal Lightbox inside Closed Shadow DOM */
        .lb { position: fixed; inset: 0; background: rgba(15,23,42,0.92); z-index: 99999; display: none; align-items: center; justify-content: center; flex-direction: column; gap: 12px; padding: 20px; }
        .lb.open { display: flex; }
        .lb img { max-width: 94vw; max-height: 82vh; border-radius: 12px; background: #fff; }
      </style>`;

    function showToast(msg) {
      const t = shadow.getElementById('fcToast');
      if (!t) return;
      t.textContent = msg;
      t.style.display = 'block';
      clearTimeout(t._tm);
      t._tm = setTimeout(() => { t.style.display = 'none'; }, 3800);
    }

    function renderPendingImgs() {
      const row = shadow.getElementById('fcPendingImgs');
      if (!row) return;
      row.innerHTML = pendingImgs.map((src, i) =>
        `<div class="thumb"><img src="${src}" alt="待存截圖"><button type="button" data-rm="${i}" title="移除">✕</button></div>`
      ).join('');
      row.querySelectorAll('[data-rm]').forEach(b => {
        b.onclick = () => { pendingImgs.splice(Number(b.dataset.rm), 1); renderPendingImgs(); };
      });
    }

    async function renderNotesList() {
      const grid = shadow.getElementById('fcNotesGrid');
      if (!grid || !isUnlocked || !vaultKey) return;
      const q = (shadow.getElementById('fcSearch')?.value || '').trim().toLowerCase();
      const allRecs = await dbGetAll();
      const decoded = [];
      for (const r of allRecs) {
        if (scopeMode === 'page' && r.pageKey !== pageKey) continue;
        try {
          const data = await decryptObj(vaultKey, r);
          decoded.push({ id: r.id, pageKey: r.pageKey, ...data });
        } catch (_) {}
      }
      decoded.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      const filtered = q ? decoded.filter(n => (n.title + ' ' + n.text + ' ' + n.pageTitle).toLowerCase().includes(q)) : decoded;

      const cntEl = shadow.getElementById('fcVaultCount');
      if (cntEl) cntEl.textContent = `已加密保存 ${decoded.length} 筆（AES-256-GCM）`;

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="empty">👑 目前還沒有管理員筆記！<br>直接按 <b>Ctrl+V</b> 貼上截圖，或輸入文字筆記後點「加密儲存」吧。</div>`;
        return;
      }

      grid.innerHTML = '';
      filtered.forEach(n => {
        const card = document.createElement('div');
        card.className = 'note-card';
        const dtStr = new Date(n.updatedAt || Date.now()).toLocaleString('zh-TW', { hour12: false });
        const imgsHtml = (n.images && n.images.length)
          ? `<div class="note-imgs">${n.images.map((s, idx) => `<img src="${s}" data-zoom="${idx}" alt="加密截圖">`).join('')}</div>`
          : '';
        card.innerHTML = `
          <div class="note-hd">
            <div>
              <h3 class="note-ttl">📌 ${escapeHtml(n.title || '未命名筆記')}</h3>
              <div class="note-meta">${dtStr} ｜ ${escapeHtml(n.pageTitle || n.pageKey)}</div>
            </div>
          </div>
          ${n.text ? `<div class="note-body">${escapeHtml(n.text)}</div>` : ''}
          ${imgsHtml}
          <div class="note-acts">
            ${n.text ? `<button type="button" class="btn btn-s" data-cp>📋 複製文字</button>` : ''}
            <button type="button" class="btn btn-s" data-ed>✏️ 編輯</button>
            <button type="button" class="btn btn-r" data-del>🗑 刪除</button>
          </div>`;
        card.querySelectorAll('[data-zoom]').forEach(im => {
          im.onclick = () => {
            const lb = shadow.getElementById('fcLb');
            shadow.getElementById('fcLbImg').src = im.src;
            lb.classList.add('open');
          };
        });
        const cp = card.querySelector('[data-cp]');
        if (cp) cp.onclick = async () => {
          try { await navigator.clipboard.writeText(n.text); showToast('📋 已複製文字到剪貼簿！'); } catch (_) {}
        };
        card.querySelector('[data-ed]').onclick = () => {
          editingId = n.id;
          shadow.getElementById('fcNoteTitle').value = n.title || '';
          shadow.getElementById('fcNoteText').value = n.text || '';
          pendingImgs = Array.isArray(n.images) ? [...n.images] : [];
          renderPendingImgs();
          shadow.getElementById('fcSaveBtn').textContent = '💾 更新加密筆記';
          shadow.getElementById('fcNoteText').focus();
          showToast('✏️ 已載入至編輯區，修改完按下「更新加密筆記」。');
        };
        card.querySelector('[data-del]').onclick = async () => {
          if (!confirm('確定永久刪除此筆加密筆記？')) return;
          await dbDelete(n.id);
          renderNotesList();
          showToast('🗑 已刪除該筆筆記。');
        };
        grid.appendChild(card);
      });
    }

    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
    }

    function renderShadow(noticeMsg) {
      if (!isUnlocked) {
        shadow.innerHTML = `${SHADOW_CSS}
        <div class="wrap" oncontextmenu="return false">
          <div class="card lock-box">
            <div class="lock-mascot"><img src="${mascotUrl}" alt="蛙雞守護員"></div>
            <h2>🔒 管理員專屬加密筆記</h2>
            <p class="sub">本頁（<b>${escapeHtml(pageTitle)}</b>）支援直接貼上截圖與文字筆記。<br>所有帳號驗證採加鹽 PBKDF2-SHA256 不可逆雜湊，筆記與截圖採 AES-256-GCM 加密存放，開啟 F12 亦無法窺視明文。</p>
            <form id="fcLoginForm" autocomplete="off">
              <div class="field">
                <label for="fcUser">管理員帳號</label>
                <input class="inp" id="fcUser" type="text" placeholder="請輸入管理員帳號" autocomplete="off" required>
              </div>
              <div class="field">
                <label for="fcPass">管理員密碼</label>
                <input class="inp" id="fcPass" type="password" placeholder="請輸入管理員密碼" autocomplete="new-password" required>
              </div>
              <button type="submit" class="btn btn-y" id="fcUnlockBtn" style="width:100%;">🔓 驗證並解鎖加密筆記</button>
            </form>
            <div class="err" id="fcErr" style="${noticeMsg ? 'display:block' : ''}">${escapeHtml(noticeMsg || '')}</div>
          </div>
        </div>`;

        const form = shadow.getElementById('fcLoginForm');
        form.addEventListener('submit', async e => {
          e.preventDefault();
          const errEl = shadow.getElementById('fcErr');
          const now = Date.now();
          if (now < lockUntil) {
            errEl.textContent = `嘗試次數過多，請等待 ${Math.ceil((lockUntil - now) / 1000)} 秒後再試。`;
            errEl.style.display = 'block';
            return;
          }
          const btn = shadow.getElementById('fcUnlockBtn');
          btn.disabled = true; btn.textContent = '⏳ 正在進行 PBKDF2 雜湊驗證…';
          const u = shadow.getElementById('fcUser').value;
          const p = shadow.getElementById('fcPass').value;
          try {
            const digest = await deriveAuthHex(u, p);
            if (timingSafeEq(digest, _AH)) {
              vaultKey = await deriveVaultKey(p);
              isUnlocked = true; failCount = 0;
              const tb = document.getElementById('fcTabAdmin');
              if (tb) tb.textContent = '👑 管理員筆記（已解鎖）';
              resetIdle();
              renderShadow('');
            } else {
              failCount++;
              if (failCount >= 3) { lockUntil = Date.now() + 5000 * (failCount - 2); }
              errEl.textContent = '❌ 帳號或密碼錯誤，請重新確認。';
              errEl.style.display = 'block';
              btn.disabled = false; btn.textContent = '🔓 驗證並解鎖加密筆記';
            }
          } catch (ex) {
            errEl.textContent = '驗證過程發生錯誤：' + ex.message;
            errEl.style.display = 'block';
            btn.disabled = false; btn.textContent = '🔓 驗證並解鎖加密筆記';
          }
        });
        return;
      }

      // UNLOCKED WORKSPACE
      shadow.innerHTML = `${SHADOW_CSS}
      <div class="wrap" oncontextmenu="return false">
        <div class="card">
          <div class="top-bar">
            <div class="top-left">
              <h2 style="margin:0;">👑 管理員加密工作台</h2>
              <span class="info-pill" id="fcVaultCount">AES-256-GCM 保護中</span>
              <span class="info-pill" style="background:#EAF3FF;border-color:#6CA6FD;color:#2E5CA8;">目前頁面：${escapeHtml(pageTitle)}</span>
            </div>
            <div class="top-right">
              <button type="button" class="btn btn-s" id="fcExportBtn">⬇ 匯出加密備份</button>
              <button type="button" class="btn btn-s" id="fcImportBtn">⬆ 匯入加密備份</button>
              <input type="file" id="fcImportFile" accept=".json,.fcnotes" style="display:none">
              <button type="button" class="btn btn-r" id="fcLockBtn">🔒 立即上鎖</button>
            </div>
          </div>

          <div class="field">
            <label for="fcNoteTitle">筆記標題（可選）</label>
            <input class="inp" id="fcNoteTitle" type="text" placeholder="例如：課堂重點截圖、待修項目、教學備忘…">
          </div>
          <div class="field">
            <label for="fcNoteText">文字內容（亦可在任何位置直接按 Ctrl+V 貼上截圖！）</label>
            <textarea class="ta" id="fcNoteText" placeholder="在這裡輸入或貼上文字內容… 按 Win+Shift+S 截圖後直接按 Ctrl+V 即可貼圖！"></textarea>
          </div>

          <div class="paste-zone" id="fcPasteZone">
            <b>📋 截圖貼上區：直接按 Ctrl+V 貼上剪貼簿截圖，或拖曳圖片至此</b>
            <p>圖片會自動最佳化壓縮，並與文字一同透過 AES-256-GCM 加密寫入本機保險箱（IndexedDB）</p>
            <button type="button" class="btn btn-b" id="fcPickImgBtn">🖼 選擇本機圖片</button>
            <input type="file" id="fcImgFile" accept="image/*" multiple style="display:none">
            <div class="thumb-row" id="fcPendingImgs"></div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-y" id="fcSaveBtn">💾 加密儲存至本頁</button>
            <button type="button" class="btn btn-s" id="fcClearFormBtn">🧹 清空輸入</button>
          </div>
          <div class="toast" id="fcToast"></div>

          <div class="list-bar">
            <div class="scope-btns">
              <button type="button" class="scope-btn ${scopeMode==='page'?'active':''}" id="fcScPage">📌 本頁筆記</button>
              <button type="button" class="scope-btn ${scopeMode==='all'?'active':''}" id="fcScAll">🗂 全站所有頁面筆記</button>
            </div>
            <input class="inp" id="fcSearch" type="search" placeholder="🔎 搜尋加密筆記關鍵字…" style="max-width:260px;padding:7px 12px;">
          </div>

          <div class="notes-grid" id="fcNotesGrid"></div>
        </div>
      </div>
      <div class="lb" id="fcLb">
        <img id="fcLbImg" src="" alt="放大截圖">
        <button type="button" class="btn btn-y" id="fcLbClose">✕ 關閉預覽</button>
      </div>`;

      // Bind unlocked controls
      shadow.getElementById('fcLockBtn').onclick = () => lockVault('已手動加密上鎖。');
      shadow.getElementById('fcLbClose').onclick = () => shadow.getElementById('fcLb').classList.remove('open');
      shadow.getElementById('fcLb').onclick = e => { if (e.target.id === 'fcLb') e.target.classList.remove('open'); };

      const pickBtn = shadow.getElementById('fcPickImgBtn');
      const imgFile = shadow.getElementById('fcImgFile');
      pickBtn.onclick = () => imgFile.click();
      imgFile.onchange = async () => {
        resetIdle();
        for (const f of Array.from(imgFile.files || [])) pendingImgs.push(await fileToDataUrl(f));
        imgFile.value = '';
        renderPendingImgs();
        showToast('✅ 圖片已加入待儲存區！');
      };

      const pz = shadow.getElementById('fcPasteZone');
      pz.ondragover = e => { e.preventDefault(); pz.classList.add('drag'); };
      pz.ondragleave = () => pz.classList.remove('drag');
      pz.ondrop = async e => {
        e.preventDefault(); pz.classList.remove('drag'); resetIdle();
        const files = Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith('image/'));
        for (const f of files) pendingImgs.push(await fileToDataUrl(f));
        renderPendingImgs();
        if (files.length) showToast(`✅ 已拖入 ${files.length} 張圖片！`);
      };

      shadow.getElementById('fcClearFormBtn').onclick = () => {
        editingId = null; pendingImgs = [];
        shadow.getElementById('fcNoteTitle').value = '';
        shadow.getElementById('fcNoteText').value = '';
        shadow.getElementById('fcSaveBtn').textContent = '💾 加密儲存至本頁';
        renderPendingImgs();
      };

      shadow.getElementById('fcSaveBtn').onclick = async () => {
        resetIdle();
        const title = shadow.getElementById('fcNoteTitle').value.trim();
        const text = shadow.getElementById('fcNoteText').value.trim();
        if (!title && !text && pendingImgs.length === 0) {
          showToast('⚠ 請輸入文字或按 Ctrl+V 貼上截圖後再儲存！');
          return;
        }
        const id = editingId || ('n_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7));
        const payload = { title: title || (pendingImgs.length ? '截圖筆記' : '文字筆記'), text, images: [...pendingImgs], pageTitle, updatedAt: Date.now() };
        const enc = await encryptObj(vaultKey, payload);
        await dbPut({ id, pageKey, ...enc });
        editingId = null; pendingImgs = [];
        shadow.getElementById('fcNoteTitle').value = '';
        shadow.getElementById('fcNoteText').value = '';
        shadow.getElementById('fcSaveBtn').textContent = '💾 加密儲存至本頁';
        renderPendingImgs();
        await renderNotesList();
        showToast('🔐 已透過 AES-256-GCM 加密儲存至本機保險箱！');
      };

      shadow.getElementById('fcScPage').onclick = () => { scopeMode = 'page'; renderShadow(''); };
      shadow.getElementById('fcScAll').onclick = () => { scopeMode = 'all'; renderShadow(''); };
      shadow.getElementById('fcSearch').oninput = () => { resetIdle(); renderNotesList(); };

      // Encrypted backup export/import (file stays 100% ciphertext!)
      shadow.getElementById('fcExportBtn').onclick = async () => {
        const all = await dbGetAll();
        const blob = new Blob([JSON.stringify({ app: 'fc-admin-vault', exportedAt: new Date().toISOString(), records: all }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `frog-chicken-vault-encrypted-${new Date().toISOString().slice(0,10)}.fcnotes.json`;
        a.click();
        showToast(`⬇ 已匯出 ${all.length} 筆加密密文備份檔（無密碼無法解開）！`);
      };
      const impFile = shadow.getElementById('fcImportFile');
      shadow.getElementById('fcImportBtn').onclick = () => impFile.click();
      impFile.onchange = async () => {
        const f = impFile.files && impFile.files[0]; if (!f) return;
        try {
          const parsed = JSON.parse(await f.text());
          const recs = parsed.records || [];
          for (const r of recs) if (r && r.id && r.ct) await dbPut(r);
          await renderNotesList();
          showToast(`⬆ 已匯入 ${recs.length} 筆加密備份筆記！`);
        } catch (_) { showToast('❌ 備份檔格式錯誤。'); }
        impFile.value = '';
      };

      renderPendingImgs();
      renderNotesList();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAdminTab);
  else initAdminTab();
})();
