/* ==========================================================================
   南崁小天使 nkes_angel — 三關經典手繪範本互動引擎 (nkes-classic-3level.js)
   統一架構：首頁 / 第1關(雙向流程箭頭+預測鎖定) / 第2關(Parsons+7塊拖曳+實驗室) /
            第3關(3Bug即時舞台除錯+對照+Extend兩段式+三星Rubric+證書PNG) / 老師重點
   ========================================================================== */
(function(){
"use strict";

var MASCOT_SVG = '<svg viewBox="0 0 220 212" role="img" aria-label="戴雞頭套和小皇冠的青蛙吉祥物">'
+ '<path d="M46 142 Q18 132 14 104" fill="none" stroke="#58B368" stroke-width="14" stroke-linecap="round"/>'
+ '<path d="M176 138 Q204 124 206 94" fill="none" stroke="#58B368" stroke-width="14" stroke-linecap="round"/>'
+ '<circle cx="14" cy="100" r="10" fill="#7ED957" stroke="#43351F" stroke-width="3.5"/>'
+ '<circle cx="206" cy="90" r="10" fill="#7ED957" stroke="#43351F" stroke-width="3.5"/>'
+ '<ellipse cx="70" cy="194" rx="27" ry="12" fill="#58B368" stroke="#43351F" stroke-width="3.5"/>'
+ '<ellipse cx="152" cy="194" rx="27" ry="12" fill="#58B368" stroke="#43351F" stroke-width="3.5"/>'
+ '<path d="M58 188 v8 M72 186 v9 M140 186 v9 M154 188 v8" stroke="#43351F" stroke-width="3" stroke-linecap="round"/>'
+ '<path d="M110 22 C58 22 30 60 32 106 C33 148 58 176 110 176 C162 176 187 148 188 106 C190 60 162 22 110 22 Z" fill="#FFFDF5" stroke="#43351F" stroke-width="4" stroke-linejoin="round"/>'
+ '<circle cx="86" cy="24" r="13" fill="#FF8A8A" stroke="#43351F" stroke-width="3.5"/>'
+ '<circle cx="110" cy="16" r="15" fill="#FF7A7A" stroke="#43351F" stroke-width="3.5"/>'
+ '<circle cx="134" cy="24" r="13" fill="#FF8A8A" stroke="#43351F" stroke-width="3.5"/>'
+ '<ellipse cx="43" cy="122" rx="11" ry="17" fill="#FF9B9B" stroke="#43351F" stroke-width="3.5"/>'
+ '<ellipse cx="177" cy="122" rx="11" ry="17" fill="#FF9B9B" stroke="#43351F" stroke-width="3.5"/>'
+ '<path d="M52 158 q10 10 22 4 M82 168 q10 8 22 2 M116 170 q12 6 22-2 M146 162 q12 6 22-4" fill="none" stroke="#EBCB7A" stroke-width="4" stroke-linecap="round"/>'
+ '<ellipse cx="110" cy="108" rx="59" ry="54" fill="#8FE388" stroke="#43351F" stroke-width="4"/>'
+ '<ellipse cx="110" cy="136" rx="34" ry="24" fill="#EAFBD8"/>'
+ '<circle cx="82" cy="64" r="19" fill="#FFFFFF" stroke="#43351F" stroke-width="4"/>'
+ '<circle cx="138" cy="64" r="19" fill="#FFFFFF" stroke="#43351F" stroke-width="4"/>'
+ '<circle cx="85" cy="67" r="8" fill="#2B2118"/>'
+ '<circle cx="141" cy="67" r="8" fill="#2B2118"/>'
+ '<circle cx="88" cy="63" r="2.8" fill="#FFFFFF"/>'
+ '<circle cx="144" cy="63" r="2.8" fill="#FFFFFF"/>'
+ '<polygon points="97,40 123,40 110,56" fill="#FFB84D" stroke="#43351F" stroke-width="3.5" stroke-linejoin="round"/>'
+ '<ellipse cx="68" cy="116" rx="11" ry="7" fill="#FFB3C1" opacity=".85"/>'
+ '<ellipse cx="152" cy="116" rx="11" ry="7" fill="#FFB3C1" opacity=".85"/>'
+ '<circle cx="102" cy="106" r="2.6" fill="#2F6B2F"/>'
+ '<circle cx="118" cy="106" r="2.6" fill="#2F6B2F"/>'
+ '<path d="M90 120 Q110 140 130 120" fill="none" stroke="#43351F" stroke-width="4.5" stroke-linecap="round"/>'
+ '<g transform="translate(146,2) rotate(16)">'
+ '<polygon points="0,30 4,8 16,22 27,4 38,22 50,8 54,30" fill="#FFD35E" stroke="#43351F" stroke-width="3.5" stroke-linejoin="round"/>'
+ '<rect x="0" y="30" width="54" height="9" rx="4" fill="#FFC93C" stroke="#43351F" stroke-width="3.5"/>'
+ '<circle cx="14" cy="34" r="3.4" fill="#6CA6FD"/><circle cx="27" cy="34" r="3.4" fill="#FF8AAB"/><circle cx="40" cy="34" r="3.4" fill="#58B368"/>'
+ '</g></svg>';

var audioCtx = null;
function playSfx(f1, f2, dur){
  try{
    if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state === "suspended") audioCtx.resume();
    var t = audioCtx.currentTime, o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(f1||440, t); o.frequency.exponentialRampToValueAtTime(f2||660, t+(dur||0.18));
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.14, t+0.02); g.gain.exponentialRampToValueAtTime(0.001, t+(dur||0.2));
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t+(dur||0.22));
  }catch(e){}
}

function esc(t){ return String(t==null?"":t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function strip(h){ var d=document.createElement("div"); d.innerHTML=String(h==null?"":h); return (d.textContent||"").replace(/\s+/g," ").trim(); }

/* ==================== 13 大主題專屬 480x360 Canvas 模擬引擎庫 ==================== */
function drawThemeStage(simType, ctx, st){
  var t = st.t, m = st.mode, p1 = st.p1, p2 = st.p2, bug = st.bugMode || 0;
  function bgDark(c1, c2){
    var g = ctx.createLinearGradient(0,0,0,360); g.addColorStop(0,c1); g.addColorStop(1,c2);
    ctx.fillStyle = g; ctx.fillRect(0,0,480,360);
  }
  function drawGrid(col){
    ctx.strokeStyle = col || "rgba(148,163,184,.16)"; ctx.lineWidth = 1;
    for(var x=40;x<480;x+=40){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,360); ctx.stroke(); }
    for(var y=40;y<360;y+=40){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(480,y); ctx.stroke(); }
  }
  function hudTag(txt, warn){
    ctx.save(); ctx.fillStyle = warn ? "rgba(220,38,38,.88)" : "rgba(15,23,42,.76)";
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(14,322,260,26,9); else ctx.rect(14,322,260,26); ctx.fill();
    ctx.fillStyle = "#FFFDF5"; ctx.font = "bold 12px 'Noto Sans TC',sans-serif"; ctx.textAlign="left"; ctx.textBaseline="middle";
    ctx.fillText(txt, 24, 335); ctx.restore();
  }

  if(simType === "bubble-sort"){
    bgDark("#F8FAFC", "#E0F2FE"); drawGrid("rgba(59,130,246,.12)");
    var speed = Math.max(1, Math.round(p1 / 10));
    var step = Math.floor(t * speed / 18) % 10;
    var states = [
      [8,3,6,2,9,5], [3,8,6,2,9,5], [3,6,8,2,9,5], [3,6,2,8,9,5], [3,6,2,8,5,9],
      [3,2,6,8,5,9], [3,2,6,5,8,9], [2,3,6,5,8,9], [2,3,5,6,8,9], [2,3,5,6,8,9]
    ];
    var arr = bug === 1 ? [8,8,6,2,9,5] : (bug === 2 ? [8,3,6,2,9,0] : states[m===1 ? step%4 : (m===2 ? Math.min(2,step%3) : step)]);
    var hiA = step % 5, hiB = hiA + 1;
    for(var i=0;i<arr.length;i++){
      var v = arr[i], h = v * 25, x = 58 + i*64, y = 296 - h;
      var col = (bug ? "#EF4444" : (step>=8 && m>=3 ? "#16A34A" : ((i===hiA||i===hiB) ? "#F59E0B" : "#3B82F6")));
      ctx.fillStyle = col; ctx.strokeStyle = "#1E293B"; ctx.lineWidth = 2.5;
      ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x, y, 48, h, [10,10,0,0]); else ctx.rect(x,y,48,h); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFF"; ctx.font = "900 18px 'Noto Sans TC',sans-serif"; ctx.textAlign="center";
      ctx.fillText(String(v), x+24, y+24);
      ctx.fillStyle = "#475569"; ctx.font = "700 12px sans-serif"; ctx.fillText("第"+(i+1)+"項", x+24, 314);
    }
    if(m===2){
      ctx.fillStyle="#FEF3C7"; ctx.strokeStyle="#D97706"; ctx.lineWidth=2.5;
      ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(320,24,136,56,12); else ctx.rect(320,24,136,56); ctx.fill(); ctx.stroke();
      ctx.fillStyle="#92400E"; ctx.font="900 13px 'Noto Sans TC',sans-serif"; ctx.textAlign="center";
      ctx.fillText("暫存空杯 = " + (bug===1 ? "未使用！" : arr[hiA]), 388, 56);
    }
    st.ro = [String(hiA+1), String(Math.min(6,hiB+1)), step>=8?"完成":"比較中", bug?"Bug!":String(speed+"x")];
    hudTag(bug ? "⚠️ 偵測異常：數值覆蓋或索引越界" : "📊 泡泡排序即時視覺化（比較與三杯水交換）", !!bug);

  } else if(simType === "camera-6" || simType === "cinema-cam"){
    bgDark("#0B1120", "#1E1B4B"); drawGrid("rgba(56,189,248,.12)");
    var camX = (m===1 ? Math.sin(t*0.04)*90 : (m===2 ? (p1-50)*3 : Math.cos(t*0.05)*75));
    var zoom = (p2 / 100) * (m===3 ? (1 + Math.sin(t*0.06)*0.28) : 1);
    if(bug===1) camX = -camX;
    var shake = (m===4 || bug===2) ? (bug===2 ? 16 : Math.max(0, 18 * Math.pow(0.92, t%45))) : 0;
    var sxOff = (Math.random()*2-1)*shake, syOff = (Math.random()*2-1)*shake;
    // 3D depth layers / parallax props
    var objs = [{wx:-150,z:0.5,c:"#38BDF8",r:26},{wx:-55,z:0.8,c:"#A78BFA",r:34},{wx:50,z:1.15,c:"#F59E0B",r:42},{wx:155,z:0.65,c:"#34D399",r:30}];
    if(bug!==3) objs.sort(function(a,b){ return a.z - b.z; });
    ctx.fillStyle="#1E293B"; ctx.fillRect(0,248,480,112);
    objs.forEach(function(o){
      var sc = zoom * (simType==="camera-6" ? o.z : 1);
      var sx = 240 + (o.wx - camX * o.z) * sc + sxOff;
      var sy = 215 - (o.z-0.8)*28 + syOff;
      ctx.fillStyle = o.c; ctx.strokeStyle = "#FFF"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(sx, sy, o.r * Math.min(1.8, sc), 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle="#0F172A"; ctx.font="900 12px sans-serif"; ctx.textAlign="center";
      ctx.fillText("z="+o.z, sx, sy+4);
    });
    // Viewfinder
    ctx.strokeStyle = bug ? "#EF4444" : "#FACC15"; ctx.lineWidth = 2.5; ctx.setLineDash([8,6]);
    ctx.strokeRect(48,42,384,254); ctx.setLineDash([]);
    st.ro = [String(Math.round(camX)), Math.round(zoom*100)+"%", shake.toFixed(1), "鏡 "+m];
    hudTag(bug ? "⚠️ 運鏡穿幫：方向顛倒／狂震／圖層錯亂" : "🎥 虛擬攝影機即時預覽（拖拉滑桿測縮放與平移）", !!bug);

  } else if(simType === "clone-magic" || simType === "particles-8"){
    bgDark("#090D1F", "#1E1B4B");
    var rate = Math.max(6, Math.round(p1 * 0.45));
    var grav = (p2 - 30) * 0.008;
    var cnt = bug===1 ? 95 : rate;
    for(var i=0;i<cnt;i++){
      var life = ((t * 2.2 + i * (140/cnt)) % 140) / 140;
      var ang = (m===1 ? -Math.PI/2 + Math.sin(i)*0.7 : (i/cnt)*Math.PI*2 + t*0.015);
      var rad = life * (m===2 ? 145 : 125);
      var px = (m===3 ? (i*37 + t*1.5)%480 : 240 + Math.cos(ang)*rad);
      var py = (m===3 ? (i*53 + t*3)%330 : 185 + Math.sin(ang)*rad + (m===4||simType==="particles-8" ? life*life*grav*220 : 0));
      var alpha = bug===2 ? 1 : Math.max(0.08, 1 - life);
      var hue = (m===1 ? 195 : (m===2 ? (i*25+t*2)%360 : (m===3 ? 135 : 28)));
      ctx.fillStyle = "hsla("+hue+",92%,64%,"+alpha+")";
      ctx.beginPath(); ctx.arc(px, py, (bug===1?7:5.5)*(1-life*0.4), 0, Math.PI*2); ctx.fill();
    }
    var cloneDisplay = bug===1 ? "300/300 MAX!" : (cnt+" / 300");
    st.ro = [cloneDisplay, Math.round(p1)+"%", grav.toFixed(2), "特效 "+m];
    hudTag(bug ? "💥 分身警報：未節流或漏「刪除此分身」爆 300 上限" : "✨ 分身粒子特效模擬（優雅淡出＋徹底回收）", !!bug);

  } else if(simType === "pen-art"){
    bgDark("#07101C", "#0F2942");
    var depth = Math.max(3, Math.min(8, Math.round(p1 / 12)));
    var spread = (p2 / 100) * 0.65 + 0.15;
    if(m===1){
      // Fractal tree (non-clone recursive pen!)
      function branch(x, y, len, a, d){
        if(d<=0) return;
        var nx = x + Math.cos(a)*len, ny = y + Math.sin(a)*len;
        ctx.strokeStyle = d<=2 ? "#4ADE80" : "#F59E0B";
        ctx.lineWidth = Math.max(1.2, d*1.1);
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(nx,ny); ctx.stroke();
        if(bug===1 && nx > 250) return; // Right canopy vanishes when hitting 300 clone limit!
        branch(nx, ny, len*0.72, a - spread, d-1);
        branch(nx, ny, len*0.72, a + spread, d-1);
      }
      branch(240, 315, 68, -Math.PI/2, depth);
    } else {
      // Spirograph / Petals / Aurora Waves
      ctx.save(); ctx.translate(240, 175);
      var petals = Math.max(6, Math.round(p1/4));
      for(var k=0;k<petals;k++){
        ctx.save(); ctx.rotate((k/petals)*Math.PI*2 + t*0.012);
        ctx.strokeStyle = "hsl("+(k*360/petals + t*2)%360+",85%,62%)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(48*spread + 20, 0, 52, 20, 0, 0, Math.PI*2);
        ctx.stroke(); ctx.restore();
      }
      if(bug===2){
        ctx.strokeStyle="#EF4444"; ctx.lineWidth=3;
        ctx.beginPath(); ctx.moveTo(-220,-150); ctx.lineTo(0,0); ctx.stroke();
      }
      ctx.restore();
    }
    st.ro = [String(depth), Math.round(spread*100)+"°", bug?"殘線/缺枝":"0 分身", "畫筆 "+m];
    hudTag(bug ? "⚠️ 畫筆 Bug：漏停筆殘線或撞爆 300 分身缺右半邊" : "🖍️ 100% 純畫筆生成藝術（0 分身、零殘線）", !!bug);

  } else if(simType === "stamp-3d"){
    bgDark("#0B1626", "#1E3A5F"); drawGrid("rgba(110,231,183,.10)");
    var layers = Math.max(4, Math.round(p1/8));
    var gap = Math.max(2, Math.round(p2/14));
    var ang = t * 0.035;
    for(var i=0;i<layers;i++){
      ctx.save();
      var ox = bug===1 ? (i - layers/2)*14 : 0;
      ctx.translate(240 + ox, 240 - i*(bug===2?1:gap));
      ctx.rotate(bug===2 ? 0 : Math.sin(ang)*0.55);
      ctx.fillStyle = i<2 ? "#1E293B" : (i<layers-2 ? "#FACC15" : "#FEF08A");
      ctx.strokeStyle = "#78350F"; ctx.lineWidth = 2;
      ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-62,-26,124,52,14); else ctx.rect(-62,-26,124,52); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    st.ro = [String(layers)+"層", String(gap)+"px", Math.round(Math.sin(ang)*32)+"°", bug?"殘影":"60fps"];
    hudTag(bug ? "⚠️ 蓋章異常：漏「全部清除」糊成殘影或沒逐層抬高 y" : "🚕 畫筆蓋章 × 3D 層疊立體引擎（零清單洩漏）", !!bug);

  } else if(simType === "platform-physics" || simType === "game-mechanics" || simType === "scratch-10"){
    bgDark("#0F172A", "#1E293B"); drawGrid("rgba(148,163,184,.12)");
    // Ground & platforms & maze wall
    ctx.fillStyle="#16A34A"; ctx.fillRect(0,285,480,75);
    ctx.fillStyle="#CA8A04"; ctx.fillRect(250,205,145,18);
    ctx.fillStyle="#475569"; ctx.fillRect(110,165,16,120); // Maze wall
    var spd = Math.max(2, Math.round(p1/14));
    var grav = Math.max(0.3, p2/60);
    var cyc = (t * spd * 0.45) % 100 / 100;
    var px = 70 + cyc * 310;
    var py = 266 - Math.abs(Math.sin(cyc * Math.PI * (m===2?2:1))) * (120 / grav);
    if(bug===1) py = 285 + (t%35)*1.8; // Falls through floor!
    if(bug===2) px = 114; // Stuck in wall!
    // Bullet / enemy for arcade
    if(simType==="scratch-10" || m===1){
      var ex = 410 - ((t*3)%320);
      ctx.fillStyle="#EF4444"; ctx.beginPath(); ctx.arc(ex, 150, 14, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle="#FACC15"; ctx.fillRect(px+16, py-4, 18, 5);
    }
    // Player
    ctx.fillStyle = bug ? "#EF4444" : "#38BDF8"; ctx.strokeStyle="#FFF"; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.arc(px, py, 17, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // HP bar
    var hp = bug===3 ? -20 : Math.max(15, 100 - (t%80));
    ctx.fillStyle="#1E293B"; ctx.fillRect(18,18,140,16);
    ctx.fillStyle = hp<30 ? "#EF4444" : "#22C55E"; ctx.fillRect(20,20,Math.max(0,hp)*1.36,12);
    st.ro = ["x:"+Math.round(px-240), "y:"+Math.round(180-py), "HP:"+hp, "關卡 "+m];
    hudTag(bug ? "⚠️ 遊戲物理 Bug：穿模陷地／撞牆卡死／負血量" : "🎮 遊戲物理引擎模擬（防卡牆・貼地修正・不更新畫面）", !!bug);

  } else if(simType === "worldmap"){
    bgDark("#0F172A", "#1E1B4B");
    var cell = bug===1 ? (t%12<6?4:5) : Math.floor(t / Math.max(12, 42 - Math.round(p1/3))) % 9;
    for(var r=0;r<3;r++){
      for(var c=0;c<3;c++){
        var idx = r*3+c, x = 96 + c*96, y = 52 + r*80;
        ctx.fillStyle = idx===cell ? (bug?"#7F1D1D":"#166534") : "#1E293B";
        ctx.strokeStyle = idx===cell ? "#FACC15" : "#475569"; ctx.lineWidth = idx===cell ? 3 : 1.5;
        ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x,y,86,70,12); else ctx.rect(x,y,86,70); ctx.fill(); ctx.stroke();
        ctx.fillStyle="#E2E8F0"; ctx.font="bold 12px monospace"; ctx.textAlign="center";
        ctx.fillText("("+c+","+r+")", x+43, y+24);
        if(idx===cell){ ctx.font="22px sans-serif"; ctx.fillText("🐱", x+43, y+52); }
      }
    }
    // Transition curtain overlay
    var fade = (m>=3) ? Math.abs(Math.sin(t*0.06)) * (p2/100) * 0.7 : 0;
    if(fade > 0.05){ ctx.fillStyle = "rgba(0,0,0,"+fade.toFixed(2)+")"; ctx.fillRect(0,0,480,360); }
    st.ro = ["MapX:"+(cell%3), "MapY:"+Math.floor(cell/3), Math.round(fade*100)+"%", "過場 "+m];
    hudTag(bug ? "⚠️ 轉場穿幫：邊界鬼打牆或還沒黑幕就先切圖" : "🗺️ 3×3 環狀世界地圖 × 兩段式電影過場模擬", !!bug);

  } else {
    // intro-outro & multi-scene
    bgDark("#1E1B4B", "#312E81"); drawGrid("rgba(167,139,250,.14)");
    var easeDiv = Math.max(2, Math.round(p1 / 12));
    var phase = (t % 90) / 90;
    var tx = bug===1 ? (phase<0.5 ? 100 : 380) : (240 + Math.sin(t*0.05)*110 / (easeDiv*0.25));
    var sc = 1 + Math.sin(t*0.07)*0.12 * (p2/60);
    ctx.save(); ctx.translate(tx, 165); ctx.scale(sc, sc);
    ctx.fillStyle = bug ? "#EF4444" : "#F59E0B"; ctx.strokeStyle="#FFF"; ctx.lineWidth=3;
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-108,-38,216,76,20); else ctx.rect(-108,-38,216,76); ctx.fill(); ctx.stroke();
    ctx.fillStyle="#0F172A"; ctx.font="900 22px 'Noto Sans TC',sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(simType==="multi-scene" ? "🎬 第 "+m+" 幕開演" : "✨ INTRO / OUTRO", 0, 0);
    ctx.restore();
    // Broadcast timeline bar
    ctx.fillStyle="rgba(255,255,255,.15)"; ctx.fillRect(48,266,384,12);
    ctx.fillStyle="#38BDF8"; ctx.fillRect(48,266,384*phase,12);
    st.ro = ["幕 "+m, "÷"+easeDiv, Math.round(phase*100)+"%", bug?"搶話!":"並等待✓"];
    hudTag(bug ? "⚠️ 動畫衝突：漏「廣播並等待」造成搶話或僵硬瞬移" : "🎬 緩動動畫與多幕廣播並等待時間軸模擬", !!bug);
  }
}

/* ==================== 統一舞台控制器 ==================== */
function ClassicStage(box, U, opts){
  opts = opts || {};
  this.box = box; this.U = U; this.controls = opts.controls !== false;
  this.onModeChange = opts.onModeChange || null;
  this.mode = opts.startMode || 1;
  this.p1 = U.sliders[0].val; this.p2 = U.sliders[1].val;
  this.t = 0; this.bugMode = 0; this.paused = false;
  this.ro = ["—","—","—","—"]; this.acc = 0; this.lastT = 0; this.bubbleTimer = null;
  this.build();
  this.setMode(this.mode, false);
}
ClassicStage.prototype.build = function(){
  var U = this.U;
  var html = '<div class="stage" role="img" aria-label="'+esc(U.title)+'互動舞台">'
    + '<canvas width="480" height="360"></canvas><div class="bubble"></div></div>'
    + '<div class="readout">'
    + U.readoutLabels.map(function(lbl, i){ return '<div class="ro"><b data-ro="'+i+'">—</b><span>'+esc(lbl)+'</span></div>'; }).join("")
    + '</div>';
  if(this.controls){
    html += '<div class="modebar" role="group" aria-label="切換模式">';
    U.modes.forEach(function(md, i){
      html += '<button class="modebtn" data-mode="'+(i+1)+'" aria-pressed="false">'+esc(md.tab)+'<small>'+esc(md.short)+'</small></button>';
    });
    html += '</div><div class="stage-actions">'
      + '<button type="button" class="btn primary" data-act="cycle">▶ 切換下一模式</button>'
      + '<button type="button" class="btn warm" data-act="boost">⚡ 互動示範</button>'
      + '<button type="button" class="btn ghost" data-act="reset">🔄 重置</button>'
      + '</div><div class="stage-sliders">'
      + '<div><label><span>🎛️ '+esc(U.sliders[0].label)+'</span><span data-slv="0">'+U.sliders[0].val+'</span></label><input type="range" data-sl="0" min="'+U.sliders[0].min+'" max="'+U.sliders[0].max+'" value="'+U.sliders[0].val+'" aria-label="'+esc(U.sliders[0].label)+'"></div>'
      + '<div><label><span>🔍 '+esc(U.sliders[1].label)+'</span><span data-slv="1">'+U.sliders[1].val+'</span></label><input type="range" data-sl="1" min="'+U.sliders[1].min+'" max="'+U.sliders[1].max+'" value="'+U.sliders[1].val+'" aria-label="'+esc(U.sliders[1].label)+'"></div>'
      + '</div><div class="stage-hint"></div>';
  }
  this.box.innerHTML = html;
  this.cv = this.box.querySelector("canvas");
  this.ctx = this.cv.getContext("2d");
  this.bubbleEl = this.box.querySelector(".bubble");
  this.roEls = Array.prototype.slice.call(this.box.querySelectorAll("[data-ro]"));
  this.hintEl = this.box.querySelector(".stage-hint");
  this.modeBtns = Array.prototype.slice.call(this.box.querySelectorAll(".modebtn"));
  var self = this;
  this.modeBtns.forEach(function(b){ b.addEventListener("click", function(){ self.setMode(parseInt(b.dataset.mode,10), true); }); });
  var bC = this.box.querySelector('[data-act="cycle"]'), bB = this.box.querySelector('[data-act="boost"]'), bR = this.box.querySelector('[data-act="reset"]');
  if(bC) bC.addEventListener("click", function(){ self.cycleMode(); });
  if(bB) bB.addEventListener("click", function(){ self.t += 22; playSfx(420, 680, 0.14); self.say("互動參數生效！觀察舞台變化", 1400); });
  if(bR) bR.addEventListener("click", function(){ self.p1 = U.sliders[0].val; self.p2 = U.sliders[1].val; self.t = 0; self.syncSliders(); self.setMode(1, true); });
  this.sl0 = this.box.querySelector('[data-sl="0"]'); this.sl1 = this.box.querySelector('[data-sl="1"]');
  if(this.sl0) this.sl0.addEventListener("input", function(){ self.p1 = parseFloat(self.sl0.value); self.syncSliders(); });
  if(this.sl1) this.sl1.addEventListener("input", function(){ self.p2 = parseFloat(self.sl1.value); self.syncSliders(); });
  this.render();
};
ClassicStage.prototype.syncSliders = function(){
  if(this.sl0){ this.sl0.value = this.p1; var v0=this.box.querySelector('[data-slv="0"]'); if(v0) v0.textContent = Math.round(this.p1); }
  if(this.sl1){ this.sl1.value = this.p2; var v1=this.box.querySelector('[data-slv="1"]'); if(v1) v1.textContent = Math.round(this.p2); }
};
ClassicStage.prototype.say = function(text, ms){
  this.bubbleEl.textContent = text; this.bubbleEl.classList.add("on");
  clearTimeout(this.bubbleTimer); var self = this;
  this.bubbleTimer = setTimeout(function(){ self.bubbleEl.classList.remove("on"); }, ms || 1500);
};
ClassicStage.prototype.setMode = function(m, announce){
  this.mode = m;
  this.modeBtns.forEach(function(b){ b.setAttribute("aria-pressed", parseInt(b.dataset.mode,10)===m ? "true" : "false"); });
  if(this.hintEl){
    this.hintEl.innerHTML = this.U.modes[m-1].hint + ' <span class="muted">（按 <kbd>空白鍵</kbd> 切換下一個模式）</span>';
  }
  if(announce) this.say(this.U.modes[m-1].name, 1500);
  this.render();
  if(this.onModeChange) this.onModeChange(m);
};
ClassicStage.prototype.cycleMode = function(){ this.setMode(this.mode % this.U.modes.length + 1, true); };
ClassicStage.prototype.render = function(){
  drawThemeStage(this.U.simType, this.ctx, this);
  for(var i=0;i<this.roEls.length;i++){
    if(this.ro[i] !== undefined) this.roEls[i].textContent = this.ro[i];
  }
};
ClassicStage.prototype.tick = function(now){
  if(this.paused){ this.lastT = now; return; }
  if(!this.lastT) this.lastT = now;
  this.acc += Math.min(now - this.lastT, 120);
  this.lastT = now;
  var stepMs = 1000 / 30;
  while(this.acc >= stepMs){ this.t++; this.acc -= stepMs; }
  this.render();
};

/* ==================== 主啟動函式 ==================== */
function bootClassicUnit(U){
  var root = U.rootPrefix || "../";
  var tbCourseName = U.teacherCourse || "進階教室";
  var tbCourse = encodeURIComponent(tbCourseName);
  var tbUnit = encodeURIComponent(U.teacherUnit || U.brandName);
  var tbUrl = root + "teacher-board.html?course=" + tbCourse + "&unit=" + tbUnit;
  var tbEmbedUrl = root + "teacher-board.html?embed=1&course=" + tbCourse + "&unit=" + tbUnit;

  // 建立完整 DOM 結構（100% 對齊基本移動與觸碰偵測.html）
  document.body.innerHTML = ''
  + '<div class="wrap">'
  + '  <nav class="topbar" aria-label="關卡導覽">'
  + '    <div class="brand"><span class="dot" aria-hidden="true">'+MASCOT_SVG+'</span><span class="brand-text">'+esc(U.brandName)+'</span></div>'
  + '    <div class="navbtns" id="navbtns">'
  + '      <button class="navbtn" data-view="home" aria-current="page">首頁</button>'
  + '      <button class="navbtn" data-view="lv1">第 1 關 <span class="done-mark" data-mark="lv1" hidden>✓</span></button>'
  + '      <button class="navbtn" data-view="lv2">第 2 關 <span class="done-mark" data-mark="lv2" hidden>✓</span></button>'
  + '      <button class="navbtn" data-view="lv3">第 3 關 <span class="done-mark" data-mark="lv3" hidden>✓</span></button>'
  + '      <button class="navbtn" data-view="teacher">📌 老師重點</button>'
  + '    </div>'
  + '  </nav>'

  + '  <main class="view active" id="view-home">'
  + '    <section class="hero">'
  + '      <div>'
  + '        <div class="mascot-row">'
  + '          <div class="mascot-hero" aria-hidden="true">'+MASCOT_SVG+'</div>'
  + '          <div><span class="chip">'+esc(U.chip)+'</span><p class="mascot-say">'+esc(U.mascotSay)+'</p></div>'
  + '        </div>'
  + '        <h1 style="margin-top:14px">'+U.h1Html+'</h1>'
  + '        <p class="lead">'+U.leadHtml+'</p>'
  + '        <div class="hero-cta">'
  + '          <button class="btn primary" data-goto="lv1">開始第 1 關 →</button>'
  + '          <a class="btn warm" href="./'+esc(U.sb3File)+'" download="'+esc(U.sb3File)+'">⬇ 下載優化版 .sb3</a>'
  + '          <a class="btn ghost" href="'+root+'index.html">回課程總覽</a>'
  + '        </div>'
  + '        <div class="badges" aria-label="概念徽章">'
  + '          <div class="badge" data-badge="lv1"><span class="b-ico">'+U.badges[0][0]+'</span>'+esc(U.badges[0][1])+'</div>'
  + '          <div class="badge" data-badge="lv2"><span class="b-ico">'+U.badges[1][0]+'</span>'+esc(U.badges[1][1])+'</div>'
  + '          <div class="badge" data-badge="lv3"><span class="b-ico">'+U.badges[2][0]+'</span>'+esc(U.badges[2][1])+'</div>'
  + '        </div>'
  + '        <p class="small muted" style="margin-top:14px">過關就會點亮徽章並自動同步至個人學習護照，三枚集滿領結業證書。.sb3 已通過 0 嚴重地雷健檢，可直接匯入 Scratch 3.0 課堂使用。</p>'
  + '      </div>'
  + '      <div class="stage-box" id="home-stagebox"></div>'
  + '    </section>'
  + '    <section class="levels">'
  + '      <article class="level-card lv1"><div class="lv-num">LEVEL 1</div><h3>看懂流程</h3><p>'+esc(U.levelCards[0])+'</p><button class="btn primary" data-goto="lv1">進入第 1 關</button></article>'
  + '      <article class="level-card lv2"><div class="lv-num">LEVEL 2</div><h3>組裝積木</h3><p>'+esc(U.levelCards[1])+'</p><button class="btn warm" data-goto="lv2">進入第 2 關</button></article>'
  + '      <article class="level-card lv3"><div class="lv-num">LEVEL 3</div><h3>除錯挑戰</h3><p>'+esc(U.levelCards[2])+'</p><button class="btn ghost" data-goto="lv3">進入第 3 關</button></article>'
  + '    </section>'
  + '    <section class="tb-strip" aria-label="老師重點">'
  + '      <div class="tb-strip-text"><h3>📌 老師重點：'+esc(U.brandName)+'</h3><p>老師公布的截圖和課堂重點都在這裡，闖關前先看一眼。</p></div>'
  + '      <button class="btn warm" data-goto="teacher">看老師重點 →</button>'
  + '    </section>'
  + '  </main>'

  + '  <main class="view" id="view-lv1">'
  + '    <div class="level-head"><span class="chip">第 1 關 · '+esc(U.badges[0][1])+'</span><h2 style="margin-top:10px">'+esc(U.lv1.title)+'</h2><p>'+U.lv1.desc+'</p></div>'
  + '    <div class="lv1-grid">'
  + '      <div class="stage-box lv1-stage" id="lv1-stagebox"></div>'
  + '      <section class="card lv1-flowcard">'
  + '        <h3 style="font-size:18px;font-weight:900;margin-bottom:6px">程式流程 ⇄ 積木對照（跟著目前模式）</h3>'
  + '        <p class="small muted" style="margin:0 0 14px">👆 把滑鼠移到<b>流程</b>（手機點一下），<b>雙向箭頭</b>會連到對應的積木；反過來移到<b>積木</b>，箭頭另一端也會指回它屬於的流程。</p>'
  + '        <div class="flow-map" id="lv1-flowmap"><svg id="lv1-arrows" aria-hidden="true"></svg><div><p class="map-col-label">流程圖</p><ol class="flow" id="lv1-flow"></ol></div><div class="map-col-blocks"><p class="map-col-label">這個模式的關鍵積木</p><div class="blocks" id="lv1-blocks"></div></div></div>'
  + '        <p class="map-status" id="lv1-map-status" role="status"></p><p class="small muted" id="lv1-blocknote" style="margin:12px 0 0"></p>'
  + '      </section>'
  + '      <section class="card quiz lv1-quiz" id="lv1-quiz"><h3>預測題：先猜，再驗證</h3><p class="small muted" style="margin:0 0 6px">先選好預測再按「鎖定這個預測」揭曉；答錯沒關係，回舞台拉拉滑桿就能驗證！</p></section>'
  + '    </div>'
  + '    <div class="done-banner" id="lv1-done">🎉 第 1 關完成！已點亮「'+esc(U.badges[0][1])+'」徽章。<br><button class="btn primary" data-goto="lv2">前往第 2 關：組裝積木 →</button></div>'
  + '  </main>'

  + '  <main class="view" id="view-lv2">'
  + '    <div class="level-head"><span class="chip">第 2 關 · '+esc(U.badges[1][1])+'</span><h2 style="margin-top:10px">'+esc(U.lv2.title)+'</h2><p>'+U.lv2.desc+'</p></div>'
  + '    <div class="two-col">'
  + '      <div class="stack">'
  + '        <section class="card">'
  + '          <h3 style="font-size:16px;font-weight:900;margin-bottom:10px">積木區（拖我）</h3><div class="palette" id="lv2-palette"></div>'
  + '          <h3 style="font-size:16px;font-weight:900;margin:18px 0 10px">腳本區（排這裡）</h3>'
  + '          <div class="scriptzone" id="lv2-zone"><div class="script-list" id="lv2-script"></div><div class="zone-hint" id="lv2-zonehint">把積木拖進來，從上到下排成一支完整腳本</div></div>'
  + '          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn primary" id="lv2-check">檢查並執行 ▶</button><button class="btn ghost" id="lv2-reset">重新打亂</button></div>'
  + '          <div class="feedback" id="lv2-feedback" role="status"></div>'
  + '        </section>'
  + '        <section class="card quiz" id="lv2-quiz"><h3>想一想（2 題）</h3></section>'
  + '      </div>'
  + '      <div class="stack">'
  + '        <div class="stage-box" id="lv2-stagebox"></div>'
  + '        <section class="card">'
  + '          <h3 style="font-size:16px;font-weight:900">'+esc(U.lv2.labTitle)+'</h3>'
  + '          <p class="small muted" style="margin:8px 0 0">'+esc(U.lv2.labDesc)+'</p>'
  + '          <div class="speedrow"><span class="small" style="font-weight:800">'+esc(U.lv2.labParamLabel)+'</span><input type="range" id="lv2-param" min="'+U.lv2.labMin+'" max="'+U.lv2.labMax+'" step="'+U.lv2.labStep+'" value="'+U.lv2.labVal+'" aria-label="'+esc(U.lv2.labParamLabel)+'"><span class="speed-val" id="lv2-paramval">'+U.lv2.labVal+esc(U.lv2.labUnit)+'</span></div>'
  + '          <p class="small muted" style="margin:8px 0 0">'+esc(U.lv2.labTip)+'</p>'
  + '        </section>'
  + '      </div>'
  + '    </div>'
  + '    <div class="done-banner" id="lv2-done">🎉 第 2 關完成！已點亮「'+esc(U.badges[1][1])+'」徽章。<br><button class="btn primary" data-goto="lv3">前往第 3 關：除錯挑戰 →</button></div>'
  + '  </main>'

  + '  <main class="view" id="view-lv3">'
  + '    <div class="level-head"><span class="chip">第 3 關 · '+esc(U.badges[2][1])+'</span><h2 style="margin-top:10px">除錯挑戰：抓出三個 Bug</h2><p>有人把核心積木改壞了！每個 Bug 都會先在舞台上示範「壞掉的樣子」，看完腳本選出正確修法，舞台就會恢復正常。三個都修好，領結業證書！</p></div>'
  + '    <div class="bug-progress" id="lv3-progress">'
  + U.bugs.map(function(b, i){ return '<div class="bug-dot" data-bug="'+i+'">Bug '+(i+1)+' · '+esc(b.short)+'</div>'; }).join("")
  + '    </div>'
  + '    <div class="two-col">'
  + '      <div class="stage-box" id="lv3-stagebox"></div>'
  + '      <div class="stack">'
  + '        <section class="card" id="lv3-panel"></section>'
  + '        <section class="card extend-card" id="extend-card">'
  + '          <span class="chip">Extend 延伸任務 · 創意改造挑戰</span>'
  + '          <h3 style="font-size:20px;font-weight:900;margin-top:12px">'+esc(U.extend.title)+'</h3>'
  + '          <p style="color:var(--muted);margin:10px 0 0">'+esc(U.extend.desc)+'</p>'
  + '          <div class="stage-box" id="extend-stagebox"></div>'
  + '          <div class="extend-row"><label for="extend-p1">'+esc(U.sliders[0].label)+'</label><input type="range" id="extend-p1" min="'+U.sliders[0].min+'" max="'+U.sliders[0].max+'" value="'+U.sliders[0].val+'"><span class="extend-val" id="extend-p1-val">'+U.sliders[0].val+'</span></div>'
  + '          <div class="extend-row"><label for="extend-p2">'+esc(U.sliders[1].label)+'</label><input type="range" id="extend-p2" min="'+U.sliders[1].min+'" max="'+U.sliders[1].max+'" value="'+U.sliders[1].val+'"><span class="extend-val" id="extend-p2-val">'+U.sliders[1].val+'</span></div>'
  + '          <p class="small" style="font-weight:900;margin:18px 0 0">先猜再執行（猜完才能按驗證）</p>'
  + '          <div class="extend-predict"><input type="text" id="extend-predict" maxlength="60" placeholder="我猜調整這組參數後，畫面會…"><input type="number" id="extend-num" min="1" max="500" placeholder="預測數值（選填）"></div>'
  + '          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn primary" id="extend-run">執行驗證 ▶</button><button class="btn warm" id="extend-done-btn" disabled>我完成了，打勾 ✓</button></div>'
  + '          <div class="feedback" id="extend-feedback" role="status"></div>'
  + '          <ul class="extend-checks"><li data-extend-step="predict"><span class="box"></span>先猜：寫下調整參數後會發生的變化</li><li data-extend-step="run"><span class="box"></span>執行驗證：在舞台實際跑一次並比對結果</li><li data-extend-step="done"><span class="box"></span>完成打勾：專屬改造設計完成</li></ul>'
  + '        </section>'
  + '        <section class="card cert-wrap" id="lv3-certwrap">'
  + '          <h3 style="font-size:18px;font-weight:900">結業證書</h3><p class="small muted" style="margin:8px 0 0">輸入暱稱（不要寫真名）產生 1200×850 結業證書圖片帶走。</p>'
  + '          <div class="name-row"><input id="cert-name-input" type="text" maxlength="16" placeholder="你的暱稱，例如：程式小隊長"><button class="btn warm" id="cert-make">產生證書</button></div>'
  + '          <div class="cert" id="cert" style="margin-top:18px" hidden><div class="cert-cat">'+MASCOT_SVG+'</div><h3>結業證書</h3><div class="cert-name" id="cert-name">程式小隊長</div><p style="margin:0">完成了 Scratch「'+esc(U.brandName)+'」三關挑戰<br>看懂流程、組裝積木並修好三個核心程式 Bug！</p><div class="cert-badges"><span class="chip">'+U.badges[0][0]+' '+esc(U.badges[0][1])+'</span><span class="chip">'+U.badges[1][0]+' '+esc(U.badges[1][1])+'</span><span class="chip">'+U.badges[2][0]+' '+esc(U.badges[2][1])+'</span></div><p class="small muted" id="cert-date" style="margin:0"></p></div>'
  + '          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary" id="cert-download" disabled>⬇ 下載證書圖片</button><button class="btn ghost" data-goto="home">回首頁看徽章</button></div>'
  + '        </section>'
  + '      </div>'
  + '    </div>'
  + '  </main>'

  + '  <main class="view" id="view-teacher">'
  + '    <div class="tb-head"><div class="tb-mascot" aria-hidden="true">'+MASCOT_SVG+'</div><div class="tb-head-text"><span class="chip">'+esc(tbCourseName)+' · '+esc(U.brandName)+'</span><h2>老師重點</h2><p>這裡只會出現老師<b>已發布</b>的截圖和重點。學生不用登入、也不能改；老師登入後才能貼截圖、寫重點和發布。</p></div><div class="tb-head-actions"><a class="btn warm" href="'+tbUrl+'" target="_blank" rel="noopener">在新視窗開啟公布欄</a></div></div>'
  + '    <section aria-label="已公布的老師重點"><iframe title="'+esc(U.brandName)+' 老師重點公布欄" src="'+tbEmbedUrl+'" loading="lazy" style="display:block;width:100%;height:min(78vh,820px);min-height:560px;border:3px dashed #E8C96A;border-radius:22px;background:#FFF9E3"></iframe><p class="small muted" style="margin:12px 0 0">如果上面是空白的，請按「在新視窗開啟公布欄」。</p></section>'
  + '  </main>'
  + '</div>'
  + '<section data-next-unit="v1" aria-label="下一個單元建議" style="width:100%;max-width:none;box-sizing:border-box;margin:40px 0 0;padding:28px 20px 32px;background:#FFF3C4;border-top:3px dashed #FFD35E;border-bottom:3px dashed #FFD35E;text-align:center;color:#5B4A1F;"><h2 style="margin:0 0 10px;font-size:24px;line-height:1.4;">🐸🐔👑 練完這一單元，要去哪裡？</h2><p style="margin:0 auto 18px;max-width:720px;font-size:17px;line-height:1.7;">'+esc(U.nextUnit.desc)+'</p><a href="'+esc(U.nextUnit.href)+'" style="display:inline-block;padding:12px 26px;background:#FFD35E;color:#5B4A1F;border:2px solid #333;border-radius:999px;box-shadow:3px 3px 0 #333;font-size:18px;font-weight:700;text-decoration:none;">下一個單元：'+esc(U.nextUnit.title)+' →</a></section>'
  + '<nav data-footer-nav="course-map-v1" style="margin:36px auto 0;padding:20px 16px 28px;border-top:3px dashed #FFD35E;background:#FDF7E1;text-align:center;"><a href="'+root+'index.html" style="display:inline-block;margin:4px 6px;padding:10px 20px;border:2px solid #FFD35E;border-radius:999px;background:#FFF3C4;color:#5B4A1F;font-weight:700;text-decoration:none;">回課程總覽</a></nav>';

  // 進度與護照同步
  var STORAGE_KEY = "av3_mq_" + U.slug + "_v1";
  var progress = { lv1:false, lv2:false, lv3:false };
  var currentView = "home";
  var stages = {};

  function syncPassport(){
    try{
      var cleared = [];
      if(progress.lv1) cleared.push(0);
      if(progress.lv2) cleared.push(1);
      if(progress.lv3) cleared.push(2);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ unlockedMax: Math.min(2, cleared.length), cleared: cleared }));
    }catch(e){}
  }
  function markDone(lv, silent){
    if(progress[lv]) return;
    progress[lv] = true;
    var mk = document.querySelector('[data-mark="'+lv+'"]'); if(mk) mk.hidden = false;
    var bg = document.querySelector('[data-badge="'+lv+'"]'); if(bg) bg.classList.add("earned");
    var bn = document.getElementById(lv+"-done"); if(bn) bn.classList.add("show");
    if(!silent) syncPassport();
    if(progress.lv1 && progress.lv2 && progress.lv3){ var cw=document.getElementById("lv3-certwrap"); if(cw) cw.classList.add("show"); }
  }
  try{
    var sv = JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");
    if(sv && Array.isArray(sv.cleared)) sv.cleared.forEach(function(i){ if(i===0)markDone("lv1",true); if(i===1)markDone("lv2",true); if(i===2)markDone("lv3",true); });
  }catch(e){}

  function goto(view){
    currentView = view;
    document.querySelectorAll(".view").forEach(function(v){ v.classList.toggle("active", v.id === "view-"+view); });
    document.querySelectorAll(".navbtn").forEach(function(b){ if(b.dataset.view===view) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
    window.scrollTo({top:0, behavior:"smooth"});
    if(view==="lv1"){ requestAnimationFrame(function(){ requestAnimationFrame(drawLv1Arrows); }); setTimeout(drawLv1Arrows, 380); }
  }
  document.querySelectorAll(".navbtn").forEach(function(b){ b.addEventListener("click", function(){ goto(b.dataset.view); }); });
  document.querySelectorAll("[data-goto]").forEach(function(b){ b.addEventListener("click", function(){ goto(b.dataset.goto); }); });

  // 第 1 關雙向 SVG 流程箭頭對照
  var MAP_COLORS = ["#3B7BD6","#E07B00","#D94F7A","#2E8B57"];
  var mapSt = { mode:1, type:"flow", index:0 };
  function flowsOf(m, bi){
    var out=[], mp = U.lv1.maps[m] || U.lv1.maps[1];
    mp.forEach(function(arr, fi){ if(arr.indexOf(bi)>=0) out.push(fi); });
    return out;
  }
  function renderLv1(m){
    mapSt = { mode:m, type:"flow", index:0 };
    var fl = U.lv1.flows[m] || U.lv1.flows[1], bl = U.lv1.blocks[m] || U.lv1.blocks[1];
    document.getElementById("lv1-flow").innerHTML = fl.map(function(s, i){
      return '<li class="on map-flow" tabindex="0" role="button" data-flow="'+i+'" style="--map-c:'+MAP_COLORS[i]+'"><span class="f-ico">'+(i+1)+'</span><div class="f-body"><b>'+esc(s[0])+'</b>'+esc(s[1])+'</div></li>';
    }).join("");
    document.getElementById("lv1-blocks").innerHTML = bl.list.map(function(b, bi){
      var tags = flowsOf(m, bi).map(function(fi){ return '<span class="map-tag" style="background:'+MAP_COLORS[fi]+'">'+(fi+1)+'</span>'; }).join("");
      return '<div class="blk map-blk '+b[0]+'" tabindex="0" role="button" data-block="'+bi+'" style="margin-left:'+(b[2]*22)+'px">'+b[1]+'<span class="map-tags" aria-hidden="true">'+tags+'</span></div>';
    }).join("");
    document.getElementById("lv1-blocknote").textContent = bl.note;
    document.querySelectorAll("#lv1-flow .map-flow").forEach(function(el){
      var i=parseInt(el.dataset.flow,10); var p=function(){ pickMap("flow",i); };
      el.addEventListener("mouseenter",p); el.addEventListener("focus",p); el.addEventListener("click",p);
    });
    document.querySelectorAll("#lv1-blocks .map-blk").forEach(function(el){
      var i=parseInt(el.dataset.block,10); var p=function(){ pickMap("block",i); };
      el.addEventListener("mouseenter",p); el.addEventListener("focus",p); el.addEventListener("click",p);
    });
    pickMap("flow", 0);
  }
  function pickMap(type, idx){
    mapSt.type = type; mapSt.index = idx;
    var m = mapSt.mode, mp = U.lv1.maps[m] || U.lv1.maps[1], fl = U.lv1.flows[m] || U.lv1.flows[1];
    var af = type==="flow" ? [idx] : flowsOf(m, idx);
    var ab = type==="flow" ? (mp[idx]||[]) : [idx];
    document.querySelectorAll("#lv1-flow .map-flow").forEach(function(el){ var i=parseInt(el.dataset.flow,10); el.classList.toggle("map-active", af.indexOf(i)>=0); el.classList.toggle("map-dim", af.indexOf(i)<0); });
    document.querySelectorAll("#lv1-blocks .map-blk").forEach(function(el){ var i=parseInt(el.dataset.block,10); el.classList.toggle("map-active", ab.indexOf(i)>=0); el.classList.toggle("map-dim", ab.indexOf(i)<0); });
    var stEl = document.getElementById("lv1-map-status");
    if(stEl){
      stEl.innerHTML = type==="flow"
        ? "流程 <b>"+(idx+1)+"「"+esc(fl[idx][0])+"」</b> ⇄ 對應 <b>"+ab.length+" 塊積木</b>（亮起、帶 "+(idx+1)+" 號徽章）"
        : "這塊積木屬於流程 <b>"+af.map(function(fi){ return (fi+1)+"「"+esc(fl[fi][0])+"」"; }).join("、")+"</b>";
    }
    requestAnimationFrame(drawLv1Arrows);
  }
  function drawLv1Arrows(){
    var wrap = document.getElementById("lv1-flowmap"), svg = document.getElementById("lv1-arrows");
    if(!wrap || !svg) return;
    var wr = wrap.getBoundingClientRect();
    if(wr.width < 10 || wr.height < 10){ svg.innerHTML = ""; return; }
    var m = mapSt.mode, mp = U.lv1.maps[m] || U.lv1.maps[1], pairs = [];
    if(mapSt.type==="flow") (mp[mapSt.index]||[]).forEach(function(bi){ pairs.push([mapSt.index, bi]); });
    else flowsOf(m, mapSt.index).forEach(function(fi){ pairs.push([fi, mapSt.index]); });
    var defs = "<defs>" + MAP_COLORS.map(function(c,i){ return '<marker id="lv1-ah-'+i+'" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:'+c+';stroke:none"/></marker>'; }).join("") + "</defs>";
    var paths = "", total = pairs.length;
    pairs.forEach(function(pair, n){
      var fEl = document.querySelector('#lv1-flow [data-flow="'+pair[0]+'"]'), bEl = document.querySelector('#lv1-blocks [data-block="'+pair[1]+'"]');
      if(!fEl || !bEl) return;
      var fr = fEl.getBoundingClientRect(), br = bEl.getBoundingClientRect(), color = MAP_COLORS[pair[0]], off = (n-(total-1)/2)*12;
      function cy(y, r){ return Math.max(r.top-wr.top+10, Math.min(r.bottom-wr.top-10, y)); }
      var d;
      if(br.left > fr.right - 10){
        var x1=fr.right-wr.left, y1=cy(fr.top+fr.height/2-wr.top+off,fr), x2=br.left-wr.left, y2=cy(br.top+br.height/2-wr.top+off,br), dx=Math.max(20,(x2-x1)/2);
        d = "M"+x1+","+y1+" C"+(x1+dx)+","+y1+" "+(x2-dx)+","+y2+" "+x2+","+y2;
      } else {
        var sx=fr.right-wr.left, sy=cy(fr.top+fr.height/2-wr.top+off,fr), ex=br.right-wr.left, ey=cy(br.top+br.height/2-wr.top+off,br), ch=Math.min(Math.max(sx,ex)+40-n*6,wr.width-9);
        d = "M"+sx+","+sy+" L"+ch+","+sy+" L"+ch+","+ey+" L"+ex+","+ey;
      }
      paths += '<path class="map-link" d="'+d+'" stroke="'+color+'" marker-start="url(#lv1-ah-'+pair[0]+')" marker-end="url(#lv1-ah-'+pair[0]+')"/>';
    });
    svg.setAttribute("viewBox","0 0 "+wr.width+" "+wr.height);
    svg.innerHTML = defs + paths;
  }
  window.addEventListener("resize", function(){ setTimeout(drawLv1Arrows, 80); });

  // 建立 5 個舞台實例
  stages.home = new ClassicStage(document.getElementById("home-stagebox"), U, { startMode: 1 });
  stages.lv1 = new ClassicStage(document.getElementById("lv1-stagebox"), U, { startMode: 1, onModeChange: renderLv1 });
  renderLv1(1);
  stages.lv2 = new ClassicStage(document.getElementById("lv2-stagebox"), U, { controls: false, startMode: 2 });
  stages.lv2.paused = true; stages.lv2.say("排好 7 塊積木，舞台立即執行！", 2400);
  stages.lv3 = new ClassicStage(document.getElementById("lv3-stagebox"), U, { controls: false, startMode: 1 });
  stages.extend = new ClassicStage(document.getElementById("extend-stagebox"), U, { controls: false, startMode: 3 });
  stages.extend.paused = true; stages.extend.say("調好參數、先猜再執行！", 2600);

  // 鍵盤空白鍵與 1~4
  window.addEventListener("keydown", function(e){
    var tag = (e.target && e.target.tagName) || "";
    if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT") return;
    var st = stages[currentView];
    if(!st || !st.controls) return;
    if(e.key===" "||e.key==="Spacebar"){ e.preventDefault(); if(!e.repeat) st.cycleMode(); }
    else if(["1","2","3","4"].indexOf(e.key)>=0) st.setMode(parseInt(e.key,10), true);
  });

  // 測驗元件
  function buildQuiz(container, qs, onAll){
    var okCnt = 0;
    qs.forEach(function(q, qi){
      var w = document.createElement("div"); w.className = "q";
      w.innerHTML = '<div class="q-text"><span class="q-no">'+(qi+1)+'</span>'+esc(q.text)+'</div><div class="opts">'
        + q.options.map(function(o,oi){ return '<button class="opt" data-oi="'+oi+'">'+esc(o)+'</button>'; }).join("")
        + '</div><div class="feedback" role="status"></div>';
      container.appendChild(w);
      var fb = w.querySelector(".feedback"), done = false;
      w.querySelectorAll(".opt").forEach(function(b){
        b.addEventListener("click", function(){
          if(done) return;
          var oi = parseInt(b.dataset.oi, 10);
          if(oi === q.answer){
            done = true; b.classList.add("correct");
            w.querySelectorAll(".opt").forEach(function(x){ x.disabled = true; });
            fb.className = "feedback show good"; fb.innerHTML = "✅ 答對了！" + esc(q.why);
            okCnt++; if(okCnt === qs.length && onAll) onAll();
          } else {
            b.classList.add("wrong"); b.disabled = true;
            fb.className = "feedback show bad"; fb.innerHTML = "🤔 再想想：" + esc(q.hint);
          }
        });
      });
    });
  }
  buildQuiz(document.getElementById("lv1-quiz"), U.lv1.quiz, function(){ markDone("lv1"); });

  // 第 2 關拖曳積木組裝
  var lv2Blks = U.lv2.blocks, lv2Order = lv2Blks.map(function(b){ return b.id; });
  var lv2St = { script:[], solved:false, quizDone:false };
  var palEl = document.getElementById("lv2-palette"), scrEl = document.getElementById("lv2-script"), zoneEl = document.getElementById("lv2-zone"), hintEl = document.getElementById("lv2-zonehint");
  function shuffled(arr){
    var a = arr.slice();
    for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; }
    return a.join()===lv2Order.join() ? shuffled(arr) : a;
  }
  var palOrd = shuffled(lv2Order);
  function makeBlk(b, inScr){
    var el = document.createElement("div");
    el.className = "blk drag-blk "+b.cls+(inScr && b.indent ? " indent" : "");
    if(inScr) el.style.marginLeft = (b.indent*22)+"px";
    el.innerHTML = b.html; el.dataset.id = b.id; el.setAttribute("role","button");
    el.addEventListener("pointerdown", function(e){
      e.preventDefault();
      var sx=e.clientX, sy=e.clientY, drg=false, gh=null, ins=null, rc=el.getBoundingClientRect(), ox=e.clientX-rc.left, oy=e.clientY-rc.top;
      var ln = document.createElement("div"); ln.className = "insert-line";
      function mv(ev){
        if(!drg && Math.hypot(ev.clientX-sx, ev.clientY-sy)<7) return;
        if(!drg){ drg=true; gh=el.cloneNode(true); gh.classList.add("drag-ghost"); gh.style.width=rc.width+"px"; gh.style.marginLeft="0"; document.body.appendChild(gh); el.style.opacity="0.35"; }
        gh.style.left=(ev.clientX-ox)+"px"; gh.style.top=(ev.clientY-oy)+"px";
        var zr=zoneEl.getBoundingClientRect(), pr=palEl.getBoundingClientRect();
        if(ln.parentNode) ln.parentNode.removeChild(ln); ins=null;
        if(ev.clientX>=zr.left && ev.clientX<=zr.right && ev.clientY>=zr.top-10 && ev.clientY<=zr.bottom+10){
          var items=Array.prototype.slice.call(scrEl.children).filter(function(c){return c!==el;}); var ix=items.length;
          for(var i=0;i<items.length;i++){ var r=items[i].getBoundingClientRect(); if(ev.clientY<r.top+r.height/2){ix=i;break;} }
          ins=ix; if(ix>=items.length) scrEl.appendChild(ln); else scrEl.insertBefore(ln, items[ix]);
        } else if(ev.clientX>=pr.left && ev.clientX<=pr.right && ev.clientY>=pr.top-10 && ev.clientY<=pr.bottom+10) ins=-1;
      }
      function up(){
        document.removeEventListener("pointermove",mv); document.removeEventListener("pointerup",up); document.removeEventListener("pointercancel",up);
        if(ln.parentNode) ln.parentNode.removeChild(ln); if(gh) gh.remove(); el.style.opacity="";
        if(!drg){ var p=lv2St.script.indexOf(b.id); if(p>=0) lv2St.script.splice(p,1); else lv2St.script.push(b.id); renderLv2(); return; }
        var cur=lv2St.script.indexOf(b.id);
        if(ins===-1){ if(cur>=0) lv2St.script.splice(cur,1); }
        else if(ins!==null){ if(cur>=0){ lv2St.script.splice(cur,1); if(ins>cur) ins--; } lv2St.script.splice(ins,0,b.id); }
        renderLv2();
      }
      document.addEventListener("pointermove",mv); document.addEventListener("pointerup",up); document.addEventListener("pointercancel",up);
    });
    return el;
  }
  function renderLv2(){
    palEl.innerHTML=""; palOrd.forEach(function(id){ if(lv2St.script.indexOf(id)<0){ var b=lv2Blks.filter(function(x){return x.id===id;})[0]; palEl.appendChild(makeBlk(b,false)); } });
    if(!palEl.children.length) palEl.innerHTML='<span class="small muted" style="font-weight:700">積木都放進腳本區了 ✓</span>';
    scrEl.innerHTML=""; lv2St.script.forEach(function(id){ var b=lv2Blks.filter(function(x){return x.id===id;})[0]; scrEl.appendChild(makeBlk(b,true)); });
    hintEl.style.display = lv2St.script.length ? "none" : "block";
  }
  renderLv2();
  document.getElementById("lv2-reset").addEventListener("click", function(){ lv2St.script=[]; palOrd=shuffled(lv2Order); renderLv2(); var fb=document.getElementById("lv2-feedback"); fb.className="feedback"; fb.textContent=""; });
  document.getElementById("lv2-check").addEventListener("click", function(){
    var fb = document.getElementById("lv2-feedback");
    if(lv2St.script.length < lv2Order.length){ fb.className="feedback show bad"; fb.innerHTML="🤔 還差 "+(lv2Order.length-lv2St.script.length)+" 塊積木沒放進腳本區喔！"; return; }
    var wrongAt = -1; for(var i=0;i<lv2Order.length;i++){ if(lv2St.script[i]!==lv2Order[i]){ wrongAt=i; break; } }
    if(wrongAt>=0){ fb.className="feedback show bad"; fb.innerHTML="🔍 第 "+(wrongAt+1)+" 塊順序不太對！"+esc(U.lv2.orderHint); return; }
    lv2St.solved = true; fb.className="feedback show good"; fb.innerHTML="🎉 組對了！右邊舞台已啟動執行，試著拉動參數實驗室滑桿再回答想一想。";
    stages.lv2.paused = false; stages.lv2.say("腳本啟動執行中 ✓", 1600); playSfx(520,780,0.16);
    if(lv2St.solved && lv2St.quizDone) markDone("lv2");
  });
  var paramIn = document.getElementById("lv2-param");
  paramIn.addEventListener("input", function(){
    stages.lv2.p1 = parseFloat(paramIn.value);
    document.getElementById("lv2-paramval").textContent = paramIn.value + U.lv2.labUnit;
  });
  buildQuiz(document.getElementById("lv2-quiz"), U.lv2.quiz, function(){ lv2St.quizDone=true; if(lv2St.solved && lv2St.quizDone) markDone("lv2"); });

  // 第 3 關 3 Bug 除錯
  var lv3St = { fixedCount: 0 }, lv3Panel = document.getElementById("lv3-panel");
  function renderBug(idx){
    var bug = U.bugs[idx];
    document.querySelectorAll(".bug-dot").forEach(function(d,i){ d.classList.toggle("on", i===idx); d.classList.toggle("fixed", i<lv3St.fixedCount); if(i<lv3St.fixedCount && d.textContent.indexOf("✓")!==0) d.textContent="✓ "+d.textContent; });
    stages.lv3.mode = bug.mode || (idx+1); stages.lv3.bugMode = idx + 1; stages.lv3.paused = false;
    stages.lv3.say("示範 Bug "+(idx+1)+" 穿幫現象中…", 1800);
    lv3Panel.innerHTML = '<h3 style="font-size:19px;font-weight:900">'+esc(bug.title)+'</h3><p style="color:var(--muted);margin:10px 0 16px">'+esc(bug.story)+'</p>'
      + '<div class="blocks" style="margin-bottom:18px">'+bug.blocks.map(function(b){ return '<div class="blk '+b[0]+(b[3]?' wrong-blk':'')+'" style="margin-left:'+(b[2]*22)+'px">'+b[1]+'</div>'; }).join("")+'</div>'
      + '<p class="small muted" style="margin:0 0 10px">紅色虛線框是可疑積木，選出正確修法：</p><div class="opts">'
      + bug.options.map(function(o,oi){ return '<button class="opt" data-oi="'+oi+'">'+esc(o)+'</button>'; }).join("")
      + '</div><div class="feedback" role="status"></div><div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap" id="lv3-next-wrap"></div>';
    var fb = lv3Panel.querySelector(".feedback"), done = false;
    lv3Panel.querySelectorAll(".opt").forEach(function(btn){
      btn.addEventListener("click", function(){
        if(done) return;
        var oi = parseInt(btn.dataset.oi, 10);
        if(oi === bug.answer){
          done = true; btn.classList.add("correct"); lv3Panel.querySelectorAll(".opt").forEach(function(x){ x.disabled=true; });
          fb.className = "feedback show good"; fb.innerHTML = "✅ 修好了！" + esc(bug.why) + "<br>看左邊舞台，程式立刻恢復流暢正常！";
          lv3St.fixedCount = idx + 1; stages.lv3.bugMode = 0; stages.lv3.say("Bug "+(idx+1)+" 修復完成 ✓", 1800); playSfx(540,860,0.18);
          document.querySelectorAll(".bug-dot").forEach(function(d,i){ d.classList.toggle("fixed", i<lv3St.fixedCount); if(i<lv3St.fixedCount && d.textContent.indexOf("✓")!==0) d.textContent="✓ "+d.textContent; });
          var nw = document.getElementById("lv3-next-wrap");
          if(idx < U.bugs.length - 1){
            var nb = document.createElement("button"); nb.className="btn primary"; nb.textContent="下一個 Bug →";
            nb.addEventListener("click", function(){ renderBug(idx+1); }); nw.appendChild(nb);
          } else {
            markDone("lv3"); document.getElementById("lv3-certwrap").classList.add("show");
          }
        } else {
          btn.classList.add("wrong"); btn.disabled = true;
          fb.className = "feedback show bad"; fb.innerHTML = "🤔 還沒修好：" + esc(bug.hint);
        }
      });
    });
  }
  renderBug(0);

  // Extend 延伸任務
  (function(){
    var p1In = document.getElementById("extend-p1"), p2In = document.getElementById("extend-p2");
    var predIn = document.getElementById("extend-predict"), runBtn = document.getElementById("extend-run"), doneBtn = document.getElementById("extend-done-btn"), fb = document.getElementById("extend-feedback");
    var verified = false, finished = false;
    function markStep(nm, on){ var li=document.querySelector('[data-extend-step="'+nm+'"]'); if(li){ li.classList.toggle("done",!!on); li.querySelector(".box").textContent=on?"✓":""; } }
    function syncP(){ stages.extend.p1=parseFloat(p1In.value); stages.extend.p2=parseFloat(p2In.value); document.getElementById("extend-p1-val").textContent=p1In.value; document.getElementById("extend-p2-val").textContent=p2In.value; }
    p1In.addEventListener("input", syncP); p2In.addEventListener("input", syncP);
    predIn.addEventListener("input", function(){ markStep("predict", predIn.value.trim().length>0); });
    runBtn.addEventListener("click", function(){
      if(!predIn.value.trim()){ fb.className="feedback show bad"; fb.innerHTML="🤔 先猜再執行：請先寫下你的預測再按執行驗證！"; predIn.focus(); return; }
      syncP(); stages.extend.paused = false; stages.extend.say("驗證執行中！觀察變化", 1800); playSfx(440,660,0.14);
      verified = true; markStep("run", true); doneBtn.disabled = false;
      fb.className = "feedback show good"; fb.innerHTML = "✅ 驗證啟動！已套用你的專屬參數（"+p1In.value+" / "+p2In.value+"）在舞台實跑，滿意就按「我完成了，打勾」！";
    });
    doneBtn.addEventListener("click", function(){
      if(!verified||finished) return; finished=true; markStep("done", true); doneBtn.disabled=true; doneBtn.textContent="已完成 ✓";
      stages.extend.say("專屬改造設計完成 ✓", 2200); playSfx(520,880,0.2);
    });
    syncP();
  })();

  // 結業證書 (1200x850 PNG)
  var certName = "";
  document.getElementById("cert-make").addEventListener("click", function(){
    certName = document.getElementById("cert-name-input").value.trim() || "程式小隊長";
    document.getElementById("cert-name").textContent = certName;
    var now = new Date();
    document.getElementById("cert-date").textContent = now.getFullYear()+" 年 "+(now.getMonth()+1)+" 月 "+now.getDate()+" 日 · Scratch "+U.brandName+"三關";
    document.getElementById("cert").hidden = false; document.getElementById("cert-download").disabled = false; playSfx(520,880,0.2);
  });
  document.getElementById("cert-download").addEventListener("click", function(){
    var c = document.createElement("canvas"); c.width=1200; c.height=850; var ctx=c.getContext("2d");
    var g = ctx.createLinearGradient(0,0,1200,850); g.addColorStop(0,"#FFF3C4"); g.addColorStop(0.55,"#FFFDF5"); g.addColorStop(1,"#EAF3FF");
    ctx.fillStyle=g; ctx.fillRect(0,0,1200,850);
    ctx.strokeStyle="#D9A441"; ctx.lineWidth=10; ctx.strokeRect(28,28,1144,794);
    ctx.strokeStyle="#6CA6FD"; ctx.lineWidth=3; ctx.strokeRect(48,48,1104,754);
    ctx.textAlign="center"; ctx.fillStyle="#43351F";
    ctx.font="900 64px 'Noto Sans TC',sans-serif"; ctx.fillText("結 業 證 書", 600, 190);
    ctx.font="700 30px 'Noto Sans TC',sans-serif"; ctx.fillStyle="#7A6A45"; ctx.fillText("Scratch「"+U.brandName+"」三關挑戰", 600, 252);
    ctx.font="900 84px 'Noto Sans TC',sans-serif"; ctx.fillStyle="#3B7BD6"; ctx.fillText(certName||"程式小隊長", 600, 400);
    ctx.font="500 32px 'Noto Sans TC',sans-serif"; ctx.fillStyle="#43351F";
    ctx.fillText("完成了看懂流程、組裝積木、除錯挑戰三關", 600, 486);
    ctx.fillText(U.certLine, 600, 540);
    ctx.font="700 26px 'Noto Sans TC',sans-serif";
    U.badges.forEach(function(b, i){
      var x = 600 + (i-1)*315;
      ctx.fillStyle="#FFF3C4"; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x-145,596,290,58,29); else ctx.rect(x-145,596,290,58);
      ctx.fill(); ctx.strokeStyle="#D9A441"; ctx.lineWidth=3; ctx.stroke();
      ctx.fillStyle="#43351F"; ctx.fillText(b[0]+" "+b[1], x, 636);
    });
    var now = new Date(); ctx.font="500 26px 'Noto Sans TC',sans-serif"; ctx.fillStyle="#7A6A45";
    ctx.fillText(now.getFullYear()+" 年 "+(now.getMonth()+1)+" 月 "+now.getDate()+" 日", 600, 740);
    var a = document.createElement("a"); a.download = "Scratch_"+U.slug+"_結業證書.png"; a.href = c.toDataURL("image/png"); a.click();
  });

  // 實驗室三改 lab-three-v1（①預測鎖定 ②錯誤/正確對照 ③數值即時儀表）
  (function(){
    var quiz = document.querySelector("#lv1-quiz");
    if(quiz){
      var banner = document.createElement("section"); banner.className="lab3"; banner.setAttribute("data-lab-three","prediction-lock");
      banner.innerHTML = '<h3>🔒 實驗室三改①・預測鎖定</h3><p>先點選一個預測，再按「鎖定這個預測」。鎖定後才會揭曉答案；猜錯會出現一句「為什麼」輸入欄，寫完才能解鎖再猜。</p><p class="lab3-status" aria-live="polite">尚未鎖定預測，揭曉先等一下。</p><button type="button" class="lab3-lockbtn" disabled>🔒 鎖定這個預測</button>';
      quiz.parentNode.insertBefore(banner, quiz);
      var lb = banner.querySelector(".lab3-lockbtn"), st = banner.querySelector(".lab3-status"), pending=null, bypass=false;
      quiz.addEventListener("click", function(e){
        var btn = e.target.closest("button"); if(!btn || bypass) return;
        var g = btn.closest(".q") || quiz; if(g.getAttribute("data-lab3-locked")==="1"){ e.preventDefault(); e.stopPropagation(); return; }
        e.preventDefault(); e.stopPropagation();
        quiz.querySelectorAll(".lab3-selected").forEach(function(x){ x.classList.remove("lab3-selected"); });
        pending = btn; btn.classList.add("lab3-selected"); lb.disabled = false;
        st.textContent = "已選好預測：「"+btn.textContent.trim()+"」按鎖定後才揭曉。";
      }, true);
      lb.addEventListener("click", function(){
        if(!pending) return; var btn=pending, g=btn.closest(".q")||quiz; pending=null; lb.disabled=true;
        bypass=true; btn.click(); bypass=false;
        setTimeout(function(){
          g.setAttribute("data-lab3-locked","1"); g.querySelectorAll("button").forEach(function(b){ b.disabled=true; }); btn.classList.remove("lab3-selected");
          var wrong = btn.classList.contains("wrong");
          st.textContent = wrong ? "已鎖定並揭曉：這次猜錯了。先寫一句「為什麼」，再解鎖重猜。" : "已鎖定並揭曉：預測完成！";
          if(wrong && !g.querySelector(".lab3-why-wrap")){
            var w = document.createElement("div"); w.className="lab3-why-wrap";
            w.innerHTML = '<label><b>✍️ 為什麼我剛才會這樣猜？寫一句就好：</b><textarea class="lab3-why" rows="2" placeholder="例：我以為……，但其實積木寫的是……"></textarea></label><button type="button" class="lab3-lockbtn lab3-unlock" disabled>寫好了，解鎖再猜一次</button>';
            g.appendChild(w);
            var ta=w.querySelector("textarea"), ub=w.querySelector(".lab3-unlock");
            ta.addEventListener("input", function(){ ub.disabled = ta.value.trim().length<4; });
            ub.addEventListener("click", function(){
              g.removeAttribute("data-lab3-locked"); g.querySelectorAll("button").forEach(function(b){ if(!b.classList.contains("wrong")) b.disabled=false; });
              w.remove(); st.textContent="已解鎖：帶著剛才的「為什麼」，再選一次預測並鎖定。";
            });
          }
        }, 30);
      });
    }
    var target = document.querySelector("#lv3-panel");
    if(target && U.bugs.length){
      var panel = document.createElement("section"); panel.className="lab3"; panel.setAttribute("data-lab-three","compare");
      var html = '<h3>🔍 實驗室三改②・錯誤／正確對照</h3><p>除錯題前先並排看：左邊錯版、右邊對版，<b>差異已用橘框標出</b>。先找出差在哪裡，再往下答題。</p>';
      U.bugs.forEach(function(bug){
        var wr = bug.blocks.map(function(x){ return strip(x[1]); });
        var rt = bug.blocks.map(function(x){ return x[3] ? ("修法："+strip(bug.options[bug.answer])) : strip(x[1]); });
        function ln(arr, oth){ return arr.map(function(tx,i){ return '<div class="lab3-line'+(oth[i]!==tx?' lab3-diff':'')+'">'+esc(tx)+'</div>'; }).join(""); }
        html += '<h4>'+esc(bug.title)+'</h4><div class="lab3-cols"><div class="lab3-col bad"><h4>✗ 錯版</h4>'+ln(wr,rt)+'</div><div class="lab3-col good"><h4>✓ 對版</h4>'+ln(rt,wr)+'</div></div>';
      });
      panel.innerHTML = html; var anc = target.closest(".two-col") || target; anc.parentNode.insertBefore(panel, anc);
    }
    var inp = document.getElementById("lv2-param");
    if(inp){
      var gg = document.createElement("div"); gg.className="lab3-gauge"; gg.setAttribute("data-lab-three","gauge");
      gg.innerHTML = '<span>📊 '+esc(U.lv2.labParamLabel)+'</span><div class="lab3-track"><div class="lab3-fill"></div></div><span class="lab3-val" aria-live="polite"></span>';
      inp.parentNode.insertBefore(gg, inp.nextSibling);
      var fl=gg.querySelector(".lab3-fill"), vl=gg.querySelector(".lab3-val");
      function upd(){ var mn=parseFloat(inp.min), mx=parseFloat(inp.max), v=parseFloat(inp.value); fl.style.width=((v-mn)/(mx-mn)*100)+"%"; vl.textContent=v+" / "+mn+"–"+mx; }
      inp.addEventListener("input",upd); upd();
    }
  })();

  // template-wave1-v1（本單元標籤 + Parsons + Extend Design→Invent + 三星證書 Rubric）
  (function(){
    var C = U.wave1;
    function el(h){ var d=document.createElement("div"); d.innerHTML=h; return d.firstElementChild; }
    var stW = { parsons:false, invent:false };
    var tags = el('<section class="tw1" data-template-wave1="tags"><h3>🐸🐔👑 本單元標籤</h3><div class="tw1-tags">'
      +'<span class="tw1-tag">'+esc(C.grade)+'</span><span class="tw1-tag">'+esc(C.diff)+'</span><span class="tw1-tag">⏱ '+esc(C.time)+'</span>'
      +C.miscon.map(function(m){ return '<span class="tw1-tag mis">'+esc(m)+'</span>'; }).join("")+'</div></section>');
    var h1 = document.querySelector("h1"); if(h1 && h1.parentNode) h1.parentNode.insertBefore(tags, h1.nextSibling);

    var pool = C.correct.map(function(t,i){ return {t:t,ok:true,i:i}; }).concat(C.distractors.map(function(d){ return {t:d[0],ok:false,why:d[1]}; }));
    pool.sort(function(a,b){ return (a.t.length*7+a.t.charCodeAt(0))-(b.t.length*7+b.t.charCodeAt(0)); });
    var placed = [];
    var par = el('<section class="tw1" data-template-wave1="parsons"><h3>🧩 第 2 關加碼・干擾積木 Parsons</h3>'
      +'<p><b>'+esc(C.parsons_title)+'</b>：積木區混了 <b>'+C.distractors.length+' 塊干擾積木</b>。把<b>正確的 '+C.correct.length+' 塊</b>依序放進腳本區，干擾的不要放。</p>'
      +'<div class="tw1-cols"><div><b>積木區（含干擾）</b><div class="tw1-zone" data-tw1="pool"></div></div><div><b>你的腳本（依序）</b><div class="tw1-zone" data-tw1="script"></div></div></div>'
      +'<button type="button" class="tw1-btn" data-tw1="check">檢查 Parsons</button><button type="button" class="tw1-btn ghost" data-tw1="hint">分層提示（0/3）</button><p class="tw1-fb" data-tw1="fb" aria-live="polite"></p></section>');
    var l2 = document.getElementById("view-lv2"); if(l2) l2.insertBefore(par, l2.firstChild);
    var pEl=par.querySelector('[data-tw1="pool"]'), sEl=par.querySelector('[data-tw1="script"]'), pFb=par.querySelector('[data-tw1="fb"]');
    function rPar(){
      pEl.innerHTML=""; sEl.innerHTML="";
      pool.forEach(function(b,i){
        var bt=document.createElement("button"); bt.type="button"; bt.className="tw1-blk"+(placed.indexOf(i)>=0?" used":""); bt.textContent=b.t; bt.draggable=true; bt.disabled=placed.indexOf(i)>=0;
        bt.addEventListener("click",function(){ if(placed.indexOf(i)<0){ placed.push(i); rPar(); } });
        bt.addEventListener("dragstart",function(e){ e.dataTransfer.setData("text/plain",String(i)); }); pEl.appendChild(bt);
      });
      if(!placed.length) sEl.innerHTML="<p>（還沒放積木）</p>";
      placed.forEach(function(idx,pos){
        var bt=document.createElement("button"); bt.type="button"; bt.className="tw1-blk"; bt.textContent=(pos+1)+". "+pool[idx].t;
        bt.addEventListener("click",function(){ placed.splice(pos,1); rPar(); }); sEl.appendChild(bt);
      });
    }
    sEl.addEventListener("dragover",function(e){ e.preventDefault(); });
    sEl.addEventListener("drop",function(e){ e.preventDefault(); var i=parseInt(e.dataTransfer.getData("text/plain"),10); if(!isNaN(i)&&placed.indexOf(i)<0){ placed.push(i); rPar(); } });
    rPar();
    var hN=0;
    par.querySelector('[data-tw1="hint"]').addEventListener("click",function(){ if(hN<3){ pFb.textContent=C.hints[hN]; hN++; this.textContent="分層提示（"+hN+"/3）"; } else pFb.textContent="提示用完了：回第 1 關對照流程圖再試一次。"; });
    par.querySelector('[data-tw1="check"]').addEventListener("click",function(){
      var bad=placed.map(function(i){return pool[i];}).filter(function(b){return !b.ok;});
      if(bad.length){ pFb.textContent="⚠️ 放進了干擾積木：\n"+bad.map(function(b){return "「"+b.t+"」— "+b.why;}).join("\n"); return; }
      var seq=placed.map(function(i){return pool[i].i;});
      if(seq.length===C.correct.length && seq.every(function(v,i){return v===i;})){ stW.parsons=true; pFb.textContent="🎉 Parsons 完成！三星證書的第 2 星（用對概念）亮了。"; updStars(); }
      else pFb.textContent="還不對：目前放了 "+placed.length+"/"+C.correct.length+" 塊正確積木，試著調整順序或看分層提示。";
    });

    var ext = el('<section class="tw1" data-template-wave1="extend"><h3>🚀 Extend 兩段式：Design → Invent</h3>'
      +'<p><b>第一段 Design（先設計、先預測）</b>：'+esc(C.design)+'</p><textarea data-tw1="design" rows="2" placeholder="寫下你的設計和預測（至少 8 個字）…"></textarea>'
      +'<p><b>第二段 Invent（真的做出來）</b>：'+esc(C.invent)+'</p>'
      +'<label class="chk"><input type="checkbox" data-tw1="inv1" disabled> 我真的在 Scratch 裡匯入或做出來了</label>'
      +'<label class="chk"><input type="checkbox" data-tw1="inv2" disabled> 我測試過，結果和預測比對過</label>'
      +'<label class="chk"><input type="checkbox" data-tw1="inv3" disabled> 我能說出這套做法怎麼重用到別的作品</label>'
      +'<input type="text" data-tw1="reuse" placeholder="一句話：我的可重用做法是…（至少 6 個字）" disabled><p class="tw1-fb" data-tw1="extfb" aria-live="polite">先完成 Design，Invent 才會解鎖。</p></section>');
    var eh = document.getElementById("extend-card"); if(eh) eh.appendChild(ext);
    var dTa=ext.querySelector('[data-tw1="design"]'), rIn=ext.querySelector('[data-tw1="reuse"]'), invs=[].slice.call(ext.querySelectorAll('input[type="checkbox"]')), eFb=ext.querySelector('[data-tw1="extfb"]');
    function eChk(){
      var okD = dTa.value.trim().length>=8; invs.forEach(function(c){ c.disabled=!okD; }); rIn.disabled=!okD;
      stW.invent = okD && invs.every(function(c){ return c.checked; }) && rIn.value.trim().length>=6;
      eFb.textContent = stW.invent ? "🎉 Invent 完成！三星證書的第 3 星（精簡可重用）亮了。" : (okD ? "Design 完成，Invent 已解鎖！" : "先完成 Design（至少 8 個字），Invent 才會解鎖。");
      updStars();
    }
    dTa.addEventListener("input",eChk); rIn.addEventListener("input",eChk); invs.forEach(function(c){ c.addEventListener("change",eChk); });

    var rub = el('<section class="tw1" data-template-wave1="rubric"><h3>⭐⭐⭐ 三星證書 Rubric</h3><p>三顆星各有證據：三關徽章亮第 1 星、Parsons 亮第 2 星、Extend Invent 亮第 3 星。</p><div class="tw1-stars">'
      +'<div class="tw1-star" data-star="1"><div class="s">★</div><b>第 1 星・完成</b><p>三關徽章集滿</p><label><input type="checkbox" data-tw1="star1"> 我集滿三枚徽章了</label></div>'
      +'<div class="tw1-star" data-star="2"><div class="s">★</div><b>第 2 星・用對概念</b><p>'+esc(C.concept)+'</p><p data-tw1="star2s">完成上方 Parsons 後自動亮</p></div>'
      +'<div class="tw1-star" data-star="3"><div class="s">★</div><b>第 3 星・精簡可重用</b><p>'+esc(C.reusable)+'</p><p data-tw1="star3s">完成 Extend Invent 後自動亮</p></div>'
      +'</div><p class="tw1-fb" data-tw1="rubfb" aria-live="polite"></p></section>');
    var ch = document.getElementById("lv3-certwrap"); if(ch && ch.parentNode) ch.parentNode.insertBefore(rub, ch);
    var s1 = rub.querySelector('[data-tw1="star1"]'); s1.addEventListener("change", updStars);
    function updStars(){
      var on=[s1.checked, stW.parsons, stW.invent];
      on.forEach(function(v,i){ rub.querySelector('[data-star="'+(i+1)+'"]').classList.toggle("on",!!v); });
      rub.querySelector('[data-tw1="star2s"]').textContent = stW.parsons ? "✅ Parsons 證據完成" : "完成上方 Parsons 後自動亮";
      rub.querySelector('[data-tw1="star3s"]').textContent = stW.invent ? "✅ Invent 證據完成" : "完成 Extend Invent 後自動亮";
      var n = on.filter(Boolean).length;
      rub.querySelector('[data-tw1="rubfb"]').textContent = n===3 ? "🏆 三星全亮！帶著你的可重用做法去領證書吧。" : "目前 "+n+"/3 星，繼續加油。";
    }
    updStars();
  })();

  // 動畫主迴圈
  function loop(now){
    var st = stages[currentView];
    if(st) st.tick(now);
    if(currentView==="lv3" && stages.extend) stages.extend.tick(now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

window.bootNkesClassic3Level = bootClassicUnit;
if(window.NKES_CLASSIC_UNIT) bootClassicUnit(window.NKES_CLASSIC_UNIT);
})();
