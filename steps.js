'use strict';
/* 3D 正式版：14 步、一條旅程路線貫穿全場。文字與數字取自講稿、原網站與企劃書正式版（同 3D 版）。 */
(function () {
  const { V, M, std, rbox, box, cyl, mesh, html, prop, PROPS, ease, eout, clamp, lerp, D2R } = E;
  const MC = ['#2F7BEA', '#14A39A', '#E0A21B', '#E5533D', '#8B5CF6', '#2E9E5B', '#5B6478'];
  const MOD = [['行程規劃', '#2F7BEA'], ['旅伴協作', '#14A39A'], ['費用管理', '#E0A21B'], ['價格監控', '#E5533D'], ['跨平台比價', '#8B5CF6'], ['旅遊資料管理', '#2E9E5B']];
  const st = (a, i, n, t, gap = 0.18, len = 0.55) => clamp((t - i * gap) / len);
  const card = (tag, h, p, extra = '', style = '') => `<div class="card" style="${style}">${tag ? `<span class="tag">${tag}</span>` : ''}<h3>${h}</h3>${p ? `<p>${p}</p>` : ''}${extra}</div>`;

  /* ===== 開場：五個 App 合成一個 ===== */
  const APPS = [['地圖', '#2F7BEA'], ['社群', '#D4537E'], ['部落格', '#E0A21B'], ['訂房', '#8B5CF6'], ['記帳', '#2E9E5B']];
  prop('apps', (g, p) => {
    cyl(9, 9.6, 0.8, std('#FFFFFF', 0.6), g, 0, 0, 0, 64);
    const ring = mesh(new THREE.TorusGeometry(9.3, 0.18, 8, 90), M.navy, g, 0, 0.82, 0); ring.rotation.x = Math.PI / 2;
    p.o = APPS.map(([n, c]) => html(`<div style="width:170px;height:170px;border-radius:40px;background:${c};display:grid;place-items:center;color:#fff;font:900 40px var(--serif)">${n}</div>`, 3.4, 170, g, 0, 0, 0, { bb: true }));
    p.lab = html('<div class="lbl3" style="font-size:32px">規劃一趟自由行<small>要在好幾個 App 之間來回切換</small></div>', 16.9, 520, g, 0, 21.5, 0, { bb: true });
    p.logo = html('<div class="logo3"><img src="img/logo.jpg" alt=""><b>JourneyOne</b><span>一站式智慧旅遊整合平台</span></div>', 8.6, 340, g, 0, 10.5, 0, { bb: true });
  }, (p, t, a) => {
    const k = ease(clamp((t - 3.4) / 1.5));
    p.o.forEach((o, i) => {
      const ang = t * 0.45 + i * (Math.PI * 2 / 5), r = lerp(12.5, 0.4, k);
      o.position.set(Math.sin(ang) * r, lerp(7 + (i % 2) * 6, 10, k), Math.cos(ang) * r * 0.75 + 1);
      o.scale.setScalar(3.4 / 170 * lerp(1, 0.15, k));
      o.element.style.opacity = a * (1 - clamp((k - 0.7) / 0.3));
    });
    p.lab.element.style.opacity = a * (1 - k);
    const q = eout(clamp((t - 4.5) / 0.8));
    p.logo.element.style.opacity = a * q; p.logo.scale.setScalar(8.6 / 340 * lerp(0.6, 1, q));
  });

  /* ===== 一 a：觀光署數字 ===== */
  prop('nums', g => {
    const add = (x, z, h, mat, big, small) => {
      cyl(3.4, 3.6, 0.5, std('#FFFFFF', 0.6), g, x, 0, z, 48);
      const c = cyl(2.6, 2.6, h, mat, g, x, 0.5, z, 48);
      html(`<div class="lbl3" style="font-size:62px">${big}<small style="font-size:22px">${small}</small></div>`, 11.7, 330, g, x, h + 4.6, z, { bb: true });
      return c;
    };
    g.userData.bars = [add(-8, -2, 61.5 * 0.2, std('#7FB3F5', 0.4), '61.5%', '出國旅遊全部自行安排'), add(4, -2, 92.1 * 0.2, M.sky, '92.1%', '國內旅遊自行規劃行程')];
    html(card('', '1,894 萬', '2025 年國人出國旅次'), 6.4, 300, g, -6, 2.4, 9, { ry: 10 });
    html(card('', '2.48 億', '國內旅遊總旅次'), 7, 300, g, 12, 3.2, 7, { ry: -12 });
  }, (p, t) => p.g.userData.bars.forEach((b, i) => { b.scale.y = Math.max(0.001, eout(st(0, i, 2, t, 0.25, 0.9))); }));

  /* ===== 一 b：痛點 → 功能；做得到 ===== */
  const PAIN = [
    ['受訪者 D・學生／19', '只能一人先付再分帳', '現有 App 只能一人先付、事後分帳', '費用管理', '公費制', '先繳公費，花費自動扣款、顯示餘額', '#E0A21B'],
    ['受訪者 E・學生／20', '不知道在哪集合', '需要有人通知大家在哪集合', '旅伴協作', '集合通知', '通知集合時間地點，遲到可回報', '#14A39A']];
  const FEAS = [['技術', '串接現成公開服務，Claude 輔助寫程式'], ['成本', '優先使用免費方案'], ['營運模式', '上架後免費＋付費訂閱']];
  prop('pain', g => {
    const u = g.userData; u.pain = []; u.feat = []; u.arr = []; u.feas = [];
    PAIN.forEach((r, i) => {
      const y = 14.6 - i * 8.2;
      u.pain.push(html(card(r[0], r[1], r[2], '', 'background:#EEF1F5'), 7.6, 360, g, -11, y, 0, { ry: 8 }));
      u.arr.push(html('<div style="font:900 90px var(--sans);color:#E8553E">→</div>', 2.6, 90, g, -5.4, y, 0.5));
      u.feat.push(html(card(`<span style="color:${r[6]}">${r[3]}</span>`, r[4], r[5], '', `border-left:10px solid ${r[6]}`), 7.6, 360, g, 0.4, y, 0, { ry: -6 }));
    });
    html('<div class="lbl3" style="font-size:34px;text-align:left">我們做得到</div>', 7, 220, g, 9.4, 20.4, -1, { ry: -14 });
    FEAS.forEach(([h, p], i) => u.feas.push(html(card('', h, p, '', i === 2 ? 'background:#FDF4DF' : ''), 6.8, 320, g, 10, 15.8 - i * 5.4, -1.5, { ry: -14 })));
  }, (p, t) => {
    const u = p.g.userData;
    u.pain.forEach((o, i) => { o.element.style.opacity = eout(st(0, i, 2, t, 0.3, 0.5)); });
    u.arr.forEach((o, i) => { o.element.style.opacity = eout(st(0, i, 2, t - 0.9, 0.3, 0.4)); });
    u.feat.forEach((o, i) => { const k = eout(st(0, i, 2, t - 1.1, 0.3, 0.6)); o.element.style.opacity = k; o.position.x = lerp(-6, 0.4, k); });
    u.feas.forEach((o, i) => { const k = eout(st(0, i, 3, t - 2.0, 0.25, 0.5)); o.element.style.opacity = k; o.position.y = 15.8 - i * 5.4 - (1 - k) * 2; });
  });

  /* ===== 二 a：工具 vs. 內容會累積（高度對比） ===== */
  prop('diff', g => {
    const u = g.userData;
    // 左：現有 App，只有一片自己的行程，鎖起來
    cyl(5.4, 5.8, 0.6, std('#EDF0F4', 0.8), g, -12, 0, 0, 48);
    u.mine = rbox(7.4, 0.9, 5, std('#B8C2CF', 0.6), g, -12, 0.6, 0, 0.8);
    html('<div style="font:900 40px var(--serif);color:#5D6B80;white-space:nowrap;background:#fff;border-radius:14px;padding:8px 22px;box-shadow:0 4px 14px rgba(20,34,58,.12)">東京五日遊</div>', 7.4, 270, g, -13.4, 3.4, 2.6, { bb: true });
    const lk = new THREE.Group(); g.add(lk); lk.position.set(-8.6, 1.5, -1.2); u.lock = lk;
    rbox(2.6, 2.2, 1.2, M.navy, lk, 0, 0, 0, 0.3);
    const sh = mesh(new THREE.TorusGeometry(0.85, 0.22, 10, 30, Math.PI), std('#5B6478', 0.35, 0.6), lk, 0, 2.2, 0); sh.castShadow = false;
    u.ltag = html('<div class="lbl3" style="font-size:36px;color:#5D6B80">現有 App：是工具<small>旅程結束，行程只留在自己手機裡</small></div>', 15, 440, g, -12, 9, 0, { bb: true });
    // 右：粗企玩，內容一層層疊高
    const cols = ['#2F7BEA', '#14A39A', '#E0A21B', '#D4537E', '#8B5CF6', '#2E9E5B', '#7FB3F5', '#F2B33D', '#2F7BEA', '#14A39A'];
    cyl(5.4, 5.8, 0.6, std('#CFE2FB', 0.6), g, 12, 0, 0, 48);
    u.slabs = cols.map((c, i) => rbox(7.4, 0.9, 5, std(c, 0.45), g, 12, 0.6 + i * 1.05, 0, 0.8));
    const N = ['行程', '文章', '照片', '短影音'];
    u.tags = N.map((n, i) => html(`<div class="chip" style="font-size:26px;padding:6px 18px;background:#fff">${n}</div>`, 3.8, 130, g, 17.8, 1.4 + i * 2.6, 2.4, { bb: true }));
    u.top = html('<div class="lbl3" style="font-size:36px">粗企玩：內容持續累積<small>每趟旅程都留下來，下一位旅客點一下就加進行程</small></div>', 16, 460, g, 12, 16, 0, { bb: true });
  }, (p, t) => {
    const u = p.g.userData;
    const lk = eout(clamp((t - 0.6) / 0.6)); u.lock.position.y = 1.5 + (1 - lk) * 6; u.lock.visible = lk > 0.01;
    u.slabs.forEach((s, i) => { const k = eout(st(0, i, 10, t - 0.4, 0.2, 0.45)); s.position.y = 0.6 + i * 1.05 + (1 - k) * 8; s.visible = k > 0.01; });
    u.tags.forEach((o, i) => { o.element.style.opacity = st(0, i, 4, t - 1.2, 0.3, 0.4); });
  });

  /* ===== 二 b：兩步走＋效益驗收標準 ===== */
  prop('ben', g => {
    const u = g.userData;
    // 兩步走：左邊小平台（自己的內容）、右邊大平台（所有人的內容）
    cyl(4.6, 5, 0.8, std('#CFE2FB', 0.6), g, -16, 0, -6);
    cyl(6.4, 6.8, 0.8, std('#EDF0F4', 0.8), g, -2, 0, -9);
    u.s1 = [0, 1, 2].map(i => rbox(5, 0.8, 3.4, std(MC[i], 0.45), g, -16, 0.8 + i * 0.9, -6, 0.6));
    u.s2 = [0, 1, 2, 3, 4, 5, 6].map(i => rbox(7, 0.8, 4.6, std(['#7FB3F5', '#14A39A', '#E0A21B', '#D4537E', '#8B5CF6', '#2E9E5B', '#F2B33D'][i], 0.45), g, -2, 0.8 + i * 0.9, -9, 0.7));
    html(card('第一步・這一版', '先累積自己的內容', '重用舊行程、足跡地圖、文件集中'), 8, 380, g, -16, 13.5, -6, { bb: true });
    html(card('第二步・下一版', '開放分享給所有人', '別人的真實經驗成為參考'), 8, 380, g, -2, 15.5, -9, { bb: true });
    html('<div style="font:900 90px var(--sans);color:#2F7BEA">→</div>', 3, 90, g, -9.2, 5, -7, { bb: true });
    // 驗收標準
    const S = ['建立行程', '邀請朋友', '記一筆帳'];
    u.o = S.map((s, i) => html(`<div class="card" style="text-align:center;width:230px;padding:18px"><div data-c style="width:64px;height:64px;margin:0 auto 8px;border-radius:50%;border:4px solid #C9D1DC;display:grid;place-items:center;font:900 36px var(--sans);color:#fff;transition:.4s">✓</div><h3 style="margin:0;font-size:28px">${s}</h3></div>`, 4.6, 230, g, 9 + i * 5.2, 7.6, 4 - i * 1.2, { ry: -16 }));
    html('<div class="lbl3" style="font-size:28px">驗收標準：不需說明就能完成<small>多數受訪者認為比用好幾個 App 方便</small></div>', 19.5, 560, g, 14.2, 14.4, 2, { bb: true });
    S.forEach((_, i) => cyl(2, 2.2, 0.6, std('#FFFFFF', 0.6), g, 9 + i * 5.2, 0, 4 - i * 1.2));
  }, (p, t) => {
    const u = p.g.userData;
    u.s1.forEach((s, i) => { const k = eout(st(0, i, 3, t, 0.2, 0.4)); s.position.y = 0.8 + i * 0.9 + (1 - k) * 6; s.visible = k > 0.01; });
    u.s2.forEach((s, i) => { const k = eout(st(0, i, 7, t - 0.8, 0.15, 0.4)); s.position.y = 0.8 + i * 0.9 + (1 - k) * 6; s.visible = k > 0.01; });
    u.o.forEach((o, i) => { const on = t > 2.2 + i * 0.6, c = o.element.querySelector('[data-c]'); c.style.background = on ? '#2E9E5B' : 'transparent'; c.style.borderColor = on ? '#2E9E5B' : '#C9D1DC'; });
  });

  /* ===== 三 a：兩個時間點＋六大模組在 12 週內完成 ===== */
  const TX = w => -16 + w * 1.9;
  prop('goal', g => {
    const u = g.userData;
    rbox(TX(18) - TX(0) + 2, 0.5, 2.6, std('#FFFFFF', 0.6), g, (TX(0) + TX(18)) / 2, 0, 16, 1);
    const prog = rbox(TX(12) - TX(0), 0.6, 2.7, M.sky, g, 0, 0, 16, 1); prog.geometry.translate((TX(12) - TX(0)) / 2, 0, 0); prog.position.x = TX(0); u.prog = prog;
    const test = rbox(TX(18) - TX(12), 0.6, 2.7, M.sun, g, 0, 0, 16, 1); test.geometry.translate((TX(18) - TX(12)) / 2, 0, 0); test.position.x = TX(12); u.test = test;
    const flag = (w, col, h) => { cyl(0.18, 0.18, h, M.navy, g, TX(w), 0, 16); box(3.6, 2.2, 0.12, col, g, TX(w) + 1.8, h - 2.3, 16); };
    flag(12, M.sky, 11); flag(18, M.coral, 13);
    html(card('第 12 週', '2026/12/22', '企劃書＋六大模組原型'), 10.5, 380, g, TX(12) - 7, 16, 15, { bb: true });
    html(card('第 18 週・結案', '2027/2/3', '整合測試＋受訪者試用驗收'), 10.5, 380, g, TX(18) - 3, 22.5, 14, { bb: true });
    html('<div class="lbl3" style="font-size:30px">2026/10/1<small>開始</small></div>', 6.5, 200, g, TX(0) - 1, 3.6, 18.5, { bb: true });
    u.mods = MOD.map(([n, c], i) => {
      const x = TX(1.2 + i * 1.75), b = rbox(2.4, 2.4, 2.4, std(c, 0.45), g, x, 0.6, 12.4, 0.4);
      b.userData.lab = html(`<div class="chip" style="font-size:22px;padding:5px 14px;background:#fff;color:${c};font-weight:700;white-space:nowrap">${n}</div>`, 4.4, 150, g, x, 4.6 + (i % 2) * 2, 12.4, { bb: true });
      return b;
    });
  }, (p, t) => {
    const u = p.g.userData; u.prog.scale.x = Math.max(0.001, eout(clamp(t / 1.4))); u.test.scale.x = Math.max(0.001, eout(clamp((t - 1.3) / 0.7)));
    u.mods.forEach((b, i) => { const k = eout(st(0, i, 6, t - 0.3, 0.18, 0.4)); b.scale.y = Math.max(0.001, k); b.userData.lab.element.style.opacity = k; });
  });

  /* ===== 三 b：做／不做 ===== */
  prop('scope', g => {
    const C = V(-36, 0, -8);
    cyl(10, 10, 0.4, std('#CFE2FB', 0.6), g, C.x, 0, C.z, 64);
    const ring = mesh(new THREE.TorusGeometry(10, 0.25, 10, 80), M.sky, g, C.x, 0.4, C.z); ring.rotation.x = Math.PI / 2;
    MOD.forEach((m, i) => { const a = i / 6 * Math.PI * 2; html(`<div class="chip" style="font-size:26px;padding:8px 18px;background:#fff;color:${m[1]};font-weight:700">${m[0]}</div>`, 6, 210, g, C.x + Math.sin(a) * 5.2, 1.6, C.z + Math.cos(a) * 5.2, { bb: true }); });
    html('<div class="lbl3" style="font-size:34px">這學期要做<small>六大模組原型＋企劃書</small></div>', 14.3, 420, g, C.x, 13, C.z, { bb: true });
    const OUT = ['App 內收款、代訂', '即時抓真實價格', '社群分享（下一版）', '正式上架 App 商店'];
    g.userData.out = OUT.map((s, i) => { const o = html(`<div class="card" style="background:#FDECE8;padding:14px 20px"><h3 style="font-size:28px;color:#E8553E;margin:0">✕ ${s}</h3></div>`, 8.6, 340, g, 0, 0, 0, { bb: true }); o.userData.a = 2.75 - i * 0.82; return o; });
    g.userData.C = C;
  }, (p, t) => { const u = p.g.userData, k = eout(clamp((t - 0.4) / 1.2)); u.out.forEach(o => { const r = lerp(5, 13, k); o.position.set(u.C.x + Math.sin(o.userData.a) * r, 3 + k * 1.5, u.C.z + Math.cos(o.userData.a) * r); }); });

  /* ===== 四：甘特圖，幾秒後自動亮出要徑 ===== */
  const GANTT = [['1.1', '時間軸排程', 0, 1, 4, 1], ['1.3', '個人化行程推薦', 0, 1, 3], ['1.5', '天氣提醒', 0, 3, 2], ['1.4', '歷史行程再利用', 0, 4, 2], ['1.2', '行程隱私設定', 0, 5, 2], ['1.6', '臨時改行程應變', 0, 5, 2],
    ['2.1', '加好友與邀請', 1, 5, 2], ['2.2', '多人共同編輯', 1, 5, 5, 1], ['2.4', '任務分工與進度', 1, 7, 2], ['2.5', '集合通知與回報', 1, 9, 2], ['2.3', '修訂紀錄與留言', 1, 10, 2.4, 1],
    ['3.1', '記帳與外幣換算', 2, 5, 3], ['3.2', '公費制管理', 2, 8, 2], ['3.3', '分帳與結算', 2, 8, 3], ['4.1', '期望價格設定', 3, 1, 4], ['4.2', '降價通知', 3, 5, 3],
    ['5.1', '物件對應與實付價格', 4, 1, 4], ['5.2', '比價表與連結下單', 4, 5, 4], ['6.1', '旅遊文件集中管理', 5, 9, 2], ['6.2', '個人足跡地圖', 5, 9, 3], ['6.3', '功能分類工具列', 5, 11, 2],
    ['7.1', '各模組整合測試', 6, 13, 3, 1], ['7.2', '受訪者試用驗收', 6, 16, 3, 1]];
  // 23 個工作包依模組併成 7 條泳道，做成立起來的 3D 時程牆；要徑 5 項之後往前推出
  const LANE = ['行程規劃', '旅伴協作', '費用管理', '價格監控', '跨平台比價', '旅遊資料管理', '整合測試與驗收'];
  const CRN = { '1.1': '1.1 時間軸排程', '2.2': '2.2 多人共編', '2.3': '2.3 修訂紀錄', '7.1': '7.1 整合測試', '7.2': '7.2 試用驗收' };
  const WX = w => (w - 10) * 2.5, LY = i => 21 - i * 3.1;
  prop('gantt', g => {
    const u = g.userData; u.crit = 0; u.ct = 0; u.lanes = []; u.cb = [];
    const wall = box(WX(19) - WX(1) + 15, 25, 0.6, std('#FFFFFF', 0.85), g, (WX(1) + WX(19)) / 2 - 6, 0, -0.6);
    box(WX(19) - WX(13), 23, 0.1, std('#FDF4DF', 0.9), g, (WX(13) + WX(19)) / 2, 1, -0.25);
    LANE.forEach((n, i) => {
      const rows = GANTT.filter(r => r[2] === i), s0 = Math.min(...rows.map(r => r[3])), e0 = Math.max(...rows.map(r => r[3] + r[4]));
      const len = WX(e0) - WX(s0) - 0.2, m = box(len, 2.1, 1.2, std(MC[i], 0.45), g, 0, LY(i) - 1.05, 0);
      m.geometry.translate(len / 2, 0, 0); m.position.x = WX(s0); m.userData.s = s0; u.lanes.push(m);
      html(`<div style="font:700 34px var(--sans);color:#14223A;white-space:nowrap;text-align:right;width:300px">${n}<span style="color:${MC[i]};margin-left:10px">${rows.length} 項</span></div>`, 9, 300, g, WX(1) - 5.2, LY(i), 0.1);
    });
    [1, 6, 12, 18].forEach(w => html(`<div style="font:900 40px var(--serif);color:#16325C">W${w}</div>`, 3, 120, g, WX(w + 0.5), 1.4, 0.1));
    box(0.3, 22.5, 0.5, std('#F2B33D', 0.5), g, WX(13), 1.6, 0);
    html('<div class="lbl3" style="font-size:36px;color:#9A6A00">第 12 週・原型完成<small>第 13～18 週：整合測試與試用</small></div>', 13, 440, g, WX(15.5), 27.6, 0.2);
    const CR = GANTT.filter(r => r[5]), pts = [];
    CR.forEach(r => {
      const i = r[2], len = r[4] * 2.5 - 0.3, m = box(len, 2.3, 1.4, std('#E8553E', 0.4, 0, { emissive: new THREE.Color('#E8553E'), emissiveIntensity: 0.15 }), g, 0, LY(i) - 1.15, 0);
      m.geometry.translate(len / 2, 0, 0); m.position.x = WX(r[3]) + 0.15;
      m.userData.lab = html(`<div style="font:700 30px var(--sans);color:#fff;white-space:nowrap">${CRN[r[0]]}</div>`, 5.6, 200, g, WX(r[3]) + 0.15 + len / 2, LY(i), 0);
      u.cb.push(m); pts.push(V(WX(r[3]) + 0.4, LY(i) - 1.5, 0), V(WX(r[3]) + len - 0.1, LY(i) - 1.5, 0));
    });
    u.pts = pts;
    u.path = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.15), 160, 0.22, 8), std('#E8553E', 0.35, 0, { emissive: new THREE.Color('#E8553E'), emissiveIntensity: 0.4 }), g);
    u.path.castShadow = false; u.pathL = u.path.geometry.index.count;
    u.ctag = html('<div class="lbl3" style="font-size:46px;color:#E8553E;text-align:left">要徑<small>任何一項延誤，結案就延後</small></div>', 11, 340, g, WX(4), 27.6, 0.2);
  }, (p, t, a) => {
    const u = p.g.userData;
    u.ct = lerp(u.ct, u.crit, 0.07);
    u.lanes.forEach(m => { m.scale.x = Math.max(0.001, eout(clamp((t - m.userData.s * 0.05) / 0.7))); m.material.opacity = a * (1 - u.ct * 0.6); });
    u.cb.forEach((m, j) => { const k = eout(clamp(u.ct * 1.6 - j * 0.12)); m.position.z = k * 2.4; m.visible = k > 0.01; m.userData.lab.position.z = m.position.z + 0.75; m.userData.lab.element.style.opacity = a * k; });
    u.path.position.z = 3.2; u.path.material.opacity = a * u.ct; u.path.visible = u.ct > 0.02;
    u.path.geometry.setDrawRange(0, Math.floor(clamp(u.ct * 1.3) * u.pathL / 6) * 6);
    u.ctag.element.style.opacity = a * clamp((u.ct - 0.5) * 2);
  });

  /* ===== 五 a：團隊與 RACI ===== */
  const ROLES = [['Master', '沈均祐', '專案總指揮與策略規劃', '#E3ECF8'], ['AI 長', '葉蕙萱', '智慧技術應用與創新研發', '#E5F1DF'], ['無所長', '呂玟萱', '全方位跨域支援與資源整合', '#FBE9D4'], ['需求長', '林思涵', '需求分析與用戶體驗對接', '#EDE5F7'], ['找碴長', '賀烈凡', '品質控管與流程優化除錯', '#DDF0EF']];
  prop('team', g => {
    g.userData.o = ROLES.map(([r, n, d, bg], i) => {
      const a = (i - 2) * 0.36, x = -26 + Math.sin(a) * 17, z = 12 - Math.cos(a) * 5;
      cyl(2.4, 2.6, 0.8, std('#FFFFFF', 0.7), g, x, 0, z);
      return html(`<div class="card" style="background:${bg};text-align:center;width:260px"><div style="font:900 34px var(--serif);color:#16325C">${r}</div><div style="font:700 22px var(--sans);margin:6px 0">${n}</div><p style="font-size:22px">${d}</p></div>`, 5.4, 260, g, x, 5.8, z, { bb: true });
    });
    const RACI = [['1.0 行程規劃', 'I', 'A', 'R', 'C', 'C'], ['2.0 旅伴協作', 'I', 'A', 'R', 'C', 'C'], ['3.0 費用管理', 'I', 'A', 'R', 'C', 'C'], ['4.0 價格監控', 'I', 'R/A', 'C', 'C', 'C'], ['5.0 跨平台比價', 'I', 'R/A', 'C', 'C', 'C'], ['6.0 旅遊資料管理', 'I', 'A', 'R', 'C', 'C'], ['7.0 整合測試與驗收', 'C', 'C', 'R', 'C', 'A']];
    const cell = v => `<td style="text-align:center;font-weight:700;color:${/A/.test(v) ? '#E8553E' : /R/.test(v) ? '#2F7BEA' : '#8C97A8'}">${v}</td>`;
    html(`<div class="form" style="width:620px"><h3>RACI 責任分派矩陣</h3><table><tr><td></td>${ROLES.map(r => `<td style="text-align:center;font-size:19px">${r[0]}</td>`).join('')}</tr>${RACI.map(r => `<tr><td style="width:210px;font-size:20px">${r[0]}</td>${r.slice(1).map(cell).join('')}</tr>`).join('')}</table><p style="margin:10px 0 0;font-size:19px;color:#5D6B80">R 負責執行・A 最終當責／核准・C 諮詢・I 知會</p></div>`, 13, 620, g, -26, 13.5, -2, { ry: 8 });
  }, (p, t) => p.g.userData.o.forEach((o, i) => { const k = eout(st(0, i, 5, t, 0.12, 0.45)); o.position.y = 5.8 - (1 - k) * 3; o.element.style.opacity = k; }));

  /* ===== 五 b：成本 ===== */
  prop('cost', g => {
    const u = g.userData; u.c = [];
    cyl(4.4, 4.8, 0.5, std('#FFFFFF', 0.6), g, -24, 0, 22, 56);
    for (let i = 0; i < 5; i++) {
      const c = cyl(3.2, 3.2, 1.05, std('#F2B33D', 0.3, 0.55), g, -24, 0, 22, 56); u.c.push(c);
      c.userData.lab = html('<div style="font:900 34px var(--serif);color:#7A5200">630</div>', 2.2, 90, c, 0, 0.55, 3.25);
    }
    u.tot = html('<div class="lbl3" style="font-size:72px">NT$3,150<small style="font-size:24px">Claude Pro 630 元／月 × 5 個月</small></div>', 14.3, 420, g, -24, 11.5, 22, { bb: true });
    html(card('其餘 7 項', '0 元', '免費方案、範例資料、現有設備', '<p style="margin-top:10px">評論授權費：待確認，未列入</p>'), 7.8, 380, g, -12, 8.5, 24, { ry: -10 });
  }, (p, t) => { const u = p.g.userData; u.c.forEach((c, i) => { const k = eout(st(0, i, 5, t, 0.22, 0.4)); c.position.y = 0.5 + i * 1.1 + (1 - k) * 12; c.visible = k > 0.01; c.userData.lab.visible = k > 0.01; }); u.tot.element.style.opacity = clamp((t - 1.2) / 0.5); });

  /* ===== 六 a：風險地圖＋四張五級風險卡（一次到位） ===== */
  const RISK = [[1, '開發進度延誤', 2, 3, 5], [2, 'AI 程式開發錯誤', 3, 3, 5], [3, '多人即時協作功能無法正常運作', 3, 3, 5], [4, '免費工具使用額度不足', 2, 2, 4], [5, '訂房價格資料無法取得', 3, 2, 5], [6, '個資及著作權問題', 0, 3, 3], [7, '受訪者未配合試用', 1, 2, 3], [8, '跨裝置整合測試失敗', 2, 2, 4], [9, '個人旅遊資料外洩', 0, 3, 3], [10, '外部 API 服務中斷', 2, 2, 4], [11, 'GPS 定位不準確', 1, 2, 3], [12, '外部資料更新不及時', 2, 2, 4], [13, '離線資料同步衝突', 2, 2, 4]];
  const BX = 22, BZ = 34, CS = 4.6, LV = { 5: ['#E8553E', 9], 4: ['#F2B33D', 5.5], 3: ['#7FB3F5', 3] };
  prop('risk', g => {
    const u = g.userData; u.p = [];
    rbox(CS * 4 + 1.5, 0.3, CS * 4 + 1.5, std('#FFFFFF', 0.8), g, BX + CS * 1.5, 0, BZ - CS * 1.5, 1);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) rbox(CS - 0.4, 0.12, CS - 0.4, std((i + j) > 4 ? '#FBE3DD' : (i + j) > 2 ? '#FDF1D8' : '#E7F0FD', 0.8), g, BX + i * CS, 0.3, BZ - j * CS, 0.4);
    const cnt = {};
    RISK.forEach(([id, n, pi, ii, lv]) => {
      const key = pi + ',' + ii, k = cnt[key] = (cnt[key] || 0) + 1, off = [[0, 0], [-1.1, -1.1], [1.1, 1.1], [1.1, -1.1], [-1.1, 1.1], [0, 1.4]][k - 1];
      const [col, h] = LV[lv], x = BX + pi * CS + off[0], z = BZ - ii * CS + off[1];
      const c = cyl(0.75, 0.75, h, std(col, 0.4), g, x, 0.42, z, 24); u.p.push(c);
      html(`<div style="width:54px;height:54px;border-radius:50%;background:#fff;border:4px solid ${col};display:grid;place-items:center;font:900 26px var(--sans);color:#14223A">${id}</div>`, 1.5, 54, g, x, h + 1.6, z, { bb: true });
    });
    // 座標軸文字平放在地上，鏡頭從正前方偏上往下看，像一張平面矩陣圖
    const tk = s => `<div style="font:800 30px var(--sans);color:#3E4C63;text-align:center;white-space:nowrap">${s}</div>`;
    ['小', '次小', '次大', '大'].forEach((s, i) => html(tk(s), 3.4, 110, g, BX + i * CS, 0.36, BZ + 3.1, { rx: -90 }));
    ['小', '次小', '次大', '大'].forEach((s, j) => html(tk(s), 3.4, 110, g, BX - 3.6, 0.36, BZ - j * CS, { rx: -90 }));
    html('<div style="font:900 36px var(--serif);color:#16325C;white-space:nowrap">發生機率 →</div>', 9, 260, g, BX + CS * 1.5, 0.36, BZ + 6.2, { rx: -90 });
    html('<div style="font:900 36px var(--serif);color:#16325C;white-space:nowrap">↑ 衝擊</div>', 6, 170, g, BX - 3.6, 0.36, BZ - CS * 3 - 3.4, { rx: -90 });
  }, (p, t) => p.g.userData.p.forEach((c, i) => { c.scale.y = Math.max(0.001, eout(st(0, i, 13, t, 0.06, 0.6))); }));

  const TOP = [['開發進度延誤', '期末與課業重疊，可能無法如期完成所有功能', 'Master', '調整時程、優先完成要徑', 1], ['AI 程式開發錯誤', '依賴 Claude 輔助開發，可能產生錯誤並增加除錯時間', 'AI 長', '多次測試與檢查', 2], ['多人即時協作做不出來', '多人編輯、同步與留言功能技術複雜，可能無法完整實現', 'AI 長', '以簡化功能應對', 3], ['訂房價格資料拿不到', '訂房平台價格需授權，可能無法取得即時資料', '需求長', '使用範例資料', 5]];
  // 四張卡片正對鏡頭（像平貼在螢幕上），兩列沿鏡頭上方方向錯開
  const RY = i => 15.5 - Math.floor(i / 2) * 7.8, RZ = i => BZ - CS * 1.5 + 1 + Math.floor(i / 2) * 8;
  prop('rcards', g => {
    g.userData.o = TOP.map(([n, d, who, act, id], i) => html(`<div class="risk"><div class="f"><b>五級</b><span>風險 ${id}</span></div><div class="b"><h3>${n}</h3><p><b>因應：</b>${act}</p><p><b>負責人：</b>${who}</p></div></div>`, 10.8, 360, g, BX + CS * 1.5 + 13.6 + (i % 2) * 11.8, RY(i), RZ(i), { bb: true }));
  }, (p, t) => p.g.userData.o.forEach((o, i) => { o.element.firstChild.classList.toggle('on', t > 1.2 + i * 0.35); const k = eout(st(0, i, 4, t - 0.8, 0.2, 0.5)); o.element.style.opacity = k; o.position.y = RY(i) - (1 - k) * 3; }));

  /* ===== 六 b：資料授權 ===== */
  const SRC = [['Google 景點、評論', '官方 Places API，顯示作者與 Google 標誌'], ['Instagram 貼文', '只放原文連結'], ['部落格文章', '標題＋連結，導回原文'], ['訂房價格', 'Booking.com、Agoda 合作計畫'], ['使用者個資', '先取得同意，加密保存']];
  prop('auth', g => {
    const u = g.userData; u.cv = []; u.dots = [];
    cyl(3.4, 3.8, 1.4, M.navy, g, 0, 0, 1.4, 48);
    html('<div class="logo3 sm"><img src="img/logo.jpg" alt=""><b>粗企玩</b></div>', 5, 200, g, 0, 5.4, 1.4, { bb: true });
    SRC.forEach(([h, p], i) => {
      const a = (-1.15 + i * 0.575), x = 8 + Math.sin(a) * 18.5, z = -2 - Math.cos(a) * 12;
      cyl(1.6, 1.8, 2, std(MC[i], 0.45), g, x, 0, z);
      html(card('', h, p), 8.2, 360, g, x, 7.8, z, { bb: true });
      const crv = new THREE.CatmullRomCurve3([V(x, 1.5, z), V(x / 2, 4.5, (z + 2) / 2), V(0, 1.4, 1.4)]);
      mesh(new THREE.TubeGeometry(crv, 50, 0.16, 8), std('#C9D6EA', 0.6), g).castShadow = false;
      u.cv.push(crv);
      for (let k = 0; k < 3; k++) { const d = mesh(new THREE.SphereGeometry(0.42, 14, 10), std(MC[i], 0.3, 0, { emissive: new THREE.Color(MC[i]), emissiveIntensity: 0.5 }), g); d.castShadow = false; d.userData = { c: i, o: k / 3 }; u.dots.push(d); }
    });
    html('<div class="lbl3" style="font-size:30px">原型階段一律用範例資料<small>正式開發時，外部資料都走官方管道</small></div>', 18.2, 520, g, 8, 21.5, -6, { bb: true });
  }, (p, t) => { const u = p.g.userData; u.dots.forEach(d => { const k = (t * 0.35 + d.userData.o) % 1; d.position.copy(u.cv[d.userData.c].getPoint(k)); }); });

  /* ===== 七：AI 知識庫與 Skill ===== */
  prop('ai', g => {
    const sh = new THREE.Group(); g.add(sh); sh.position.set(-9, 0, -12); sh.rotation.y = 0.25;
    box(10, 0.5, 3, M.wood, sh, 0, 0, 0); box(10, 0.4, 3, M.wood, sh, 0, 6, 0); box(0.4, 6.4, 3, M.wood, sh, -5, 0, 0); box(0.4, 6.4, 3, M.wood, sh, 5, 0, 0);
    const bc = ['#2F7BEA', '#14A39A', '#E0A21B', '#E5533D', '#8B5CF6', '#2E9E5B', '#16325C', '#F2B33D', '#7FB3F5', '#D4537E', '#5B6478', '#2E9E5B'];
    let x = -4.5; bc.forEach((c, i) => { const w = 0.55 + (i % 3) * 0.15, h = 4 + (i * 7 % 5) * 0.3; box(w, h, 2.2, std(c, 0.6), sh, x + w / 2, 0.5, 0); x += w + 0.08; });
    html('<div class="lbl3" style="font-size:32px">NotebookLM 專屬知識庫<small>授權書、訪談、WBS、甘特圖、會議紀錄<br>查詢都附來源</small></div>', 14.3, 420, g, -9, 10.5, -12, { bb: true });
    g.userData.chat = html('<div class="chat"><div class="who">組員</div><div class="me">老師上課說我們的比價只有飯店有點可惜，要不要加機票比價？</div><div class="who">Claude・範疇變更評估 skill</div><div class="ai">對照企劃書基準資料，產出變更申請單 ↓</div></div>', 10.4, 520, g, 11, 15.8, 2, { ry: -10 });
    g.userData.form = html('<div class="form"><h3>變更申請單：加機票比價</h3><table><tr><td>範疇</td><td>擴充 5.0 跨平台比價，新增工作包 5.3；用範例資料</td></tr><tr><td>時程</td><td>估 15 天，排在 W10–W12；不動要徑</td></tr><tr><td>成本</td><td>無新增費用</td></tr><tr><td>風險</td><td>風險 5 範圍擴大到機票</td></tr></table><div class="v">建議<span>附條件核准</span></div></div>', 11.2, 560, g, 12, 6, 3.5, { ry: -10 });
  }, (p, t) => { const u = p.g.userData; u.chat.element.style.opacity = clamp(t / 0.5); const k = eout(clamp((t - 1.1) / 0.6)); u.form.element.style.opacity = k; u.form.position.y = 6 - (1 - k) * 2.5; });

  /* ===== 擺放：每個場景放在旅程路線上的一站 ===== */
  // an：該道具原本的中心（區域座標）；at：放到地圖上的位置
  /* ===== 一 b：魚骨圖（企劃書圖 2、圖 3）：六個原因翻成六個對策 ===== */
  const FISH = [
    ['資訊分散', '受訪者 C、D', '資訊整合', '評論集中比較、文件集中管理'],
    ['工具要一直切換', '受訪者 C', '一站式介面', '行程、比價、記帳整合在一起'],
    ['多人協調困難', '受訪者 B、E', '多人協作', '共同編輯、集合通知、任務分工'],
    ['費用處理麻煩', '受訪者 D', '費用管理', '公費制、外幣換算、自動分帳'],
    ['價格不透明', '', '比價與價格提醒', '跨平台比價表、降價通知'],
    ['突發狀況難應變', '受訪者 C、D', '行程應變', '替代景點、天氣提醒、足跡地圖']
  ];
  // 第一頁：問題魚骨圖（魚頭向右）；按下一頁才翻成對策魚骨圖（魚頭向左），與企劃書圖 2、圖 3 方向一致
  prop('fish', g => {
    const u = g.userData; u.flip = 0; u.ft = 0; u.bones = [];
    const navy = std('#16325C', 0.5), Y = 12;
    u.Y = Y;
    u.spine = mesh(new THREE.CylinderGeometry(0.35, 0.35, 40, 16), navy, g, -2, Y, 0); u.spine.rotation.z = Math.PI / 2;
    u.tailA = mesh(new THREE.ConeGeometry(2.6, 3.4, 3), navy, g, -22.4, Y, 0); u.tailA.rotation.z = -Math.PI / 2;
    u.tailB = mesh(new THREE.ConeGeometry(2.6, 3.4, 3), navy, g, 19.4, Y, 0); u.tailB.rotation.z = Math.PI / 2;
    u.headA = html('<div class="card" style="width:250px;text-align:center;background:#EEF1F5;border:3px solid #16325C"><h3 style="font-size:34px;line-height:1.35">自由行規劃<br>又花時間<br>又混亂</h3></div>', 8, 250, g, 21.8, Y, 0);
    u.headB = html('<div class="card" style="width:250px;text-align:center;background:#16325C;color:#fff"><h3 style="font-size:34px;line-height:1.35;color:#fff">一個 App<br>輕鬆完成<br>旅遊規劃</h3></div>', 8, 250, g, -25.8, Y, 0);
    const unit = new THREE.CylinderGeometry(0.22, 0.22, 1, 10);
    FISH.forEach((r, i) => {
      const up = i < 3, col = i % 3, xc = -14.7 + col * 11.6, yEnd = up ? Y + 9.5 : Y - 9.5;
      const b = mesh(unit, navy, g, 0, 0, 0);
      const ly = up ? yEnd + 2.4 : yEnd - 2.4;
      const A = html(`<div class="card" style="width:330px;text-align:center"><h3>${r[0]}</h3>${r[1] ? `<p style="color:#5D6B80">${r[1]}</p>` : '<p style="color:#5D6B80">專案主題</p>'}</div>`, 10.6, 330, g, xc, ly, 0.3);
      const B = html(`<div class="card" style="width:330px;text-align:center;border-top:8px solid ${MC[i]}"><h3 style="color:${MC[i]}">${r[2]}</h3><p>${r[3]}</p></div>`, 10.6, 330, g, xc, ly, 0.3);
      u.bones.push({ A, B, b, xc, yEnd, ly });
    });
    u.tag = html('<div class="lbl3" style="font-size:44px;color:#E8553E">六個原因，一一對應六個對策</div>', 22, 700, g, -2, 29.4, 0);
  }, (p, t, a) => {
    const u = p.g.userData, Y = u.Y;
    u.ft = lerp(u.ft, u.flip, 0.07);
    const ft = ease(clamp(u.ft)), sgn = 1 - 2 * ft;                // 1：魚頭向右；-1：魚頭向左
    const sp = eout(clamp(t / 0.8)); u.spine.scale.y = Math.max(0.001, sp);
    u.tailA.scale.setScalar(Math.max(0.001, sp * clamp(1 - ft * 2))); u.tailB.scale.setScalar(Math.max(0.001, sp * clamp(ft * 2 - 1)));
    u.bones.forEach((o, i) => {
      const k = eout(clamp(t * 1.4 - 0.4 - i * 0.12));
      const cx = o.xc + 3.4 * ft, jx = cx + 4.2 * sgn;              // 大骨上端接字卡，下端接到主骨，斜向魚頭
      const dx = jx - cx, dy = Y - o.yEnd, len = Math.hypot(dx, dy) * k;
      o.b.scale.set(1, Math.max(0.001, len), 1);
      o.b.position.set(jx - dx * k / 2, Y - dy * k / 2, 0);
      o.b.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
      const f = clamp(u.ft * 1.8 - i * 0.14);
      o.A.position.x = o.B.position.x = cx;
      o.A.rotation.y = f * Math.PI / 2; o.A.element.style.opacity = a * k * (f < 0.5 ? 1 : 0);
      o.B.rotation.y = (f - 1) * Math.PI / 2; o.B.element.style.opacity = a * k * (f >= 0.5 ? 1 : 0);
    });
    const hf = clamp(u.ft * 1.6 - 0.2);
    u.headA.element.style.opacity = a * sp * (hf < 0.5 ? 1 : 0) * clamp(1 - hf * 2);
    u.headB.element.style.opacity = a * clamp(hf * 2 - 1);
    u.tag.element.style.opacity = a * clamp((u.ft - 0.6) * 2.5);
  });

  /* ===== 三 b：使用者需求 → 六大模組（使用者故事 US-01～US-17） ===== */
  const NEED = [
    ['受訪者 A', '貼合喜好的行程', [0]],
    ['受訪者 B', '加好友不方便', [1]],
    ['受訪者 C', '舊資料、天氣、捷徑', [0, 5]],
    ['受訪者 D', '公費、文件、臨時改行程', [2, 5, 0]],
    ['受訪者 E', '集合通知、分工', [1]],
    ['專案主題', '排行程、共編、分帳、比價', [0, 1, 2, 3, 4]]
  ];
  const MODN = ['行程規劃', '旅伴協作', '費用管理', '價格監控', '跨平台比價', '旅遊資料管理'];
  prop('need', g => {
    const u = g.userData; u.links = []; u.who = []; u.mods = [];
    const yN = i => 25.5 - i * 4.7;
    NEED.forEach((r, i) => {
      const y = yN(i), theme = i === 5;
      u.who.push(mesh(new THREE.SphereGeometry(0.9, 24, 16), std(theme ? '#AEB8C6' : '#16325C', 0.4), g, -9.6, y, 0));
      html(`<div class="card" style="width:500px;padding:12px 20px;text-align:right;white-space:nowrap;${theme ? 'background:#EEF1F5' : ''}"><b style="font:900 32px var(--serif);color:#16325C;margin-right:14px">${r[0]}</b><span style="font:500 29px var(--sans);color:#14223A">${r[1]}</span></div>`, 16.4, 500, g, -18.6, y, 0);
    });
    MODN.forEach((n, j) => {
      const y = yN(j);
      u.mods.push(rbox(2.2, 3, 2.2, std(MC[j], 0.45), g, 11.2, y - 1.5, 0, 0.4));
      html(`<div style="font:700 34px var(--sans);color:#14223A;white-space:nowrap;background:#fff;border-radius:12px;padding:8px 18px;border-left:12px solid ${MC[j]};box-shadow:0 4px 14px rgba(20,34,58,.12)">${n}</div>`, 9.6, 280, g, 18, y, 0);
    });
    NEED.forEach((r, i) => r[2].forEach(j => {
      const a = V(-9, yN(i), 0), b = V(10, yN(j), 0), m = a.clone().lerp(b, 0.5); m.z = 5;
      const c = i === 5 ? '#AEB8C6' : MC[j];
      const tube = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 60, 0.18, 8), std(c, 0.4, 0, { emissive: new THREE.Color(c), emissiveIntensity: 0.25 }), g);
      tube.castShadow = false; u.links.push({ tube, n: tube.geometry.index.count, i });
    }));
    u.tag = html('<div class="lbl3" style="font-size:42px">17 則使用者故事<small>11 則來自五位受訪者，6 則來自專案主題</small></div>', 20, 600, g, 0, 31.6, 0);
  }, (p, t, a) => {
    const u = p.g.userData;
    u.links.forEach(l => { const k = clamp(t * 0.9 - 0.4 - l.i * 0.22); l.tube.visible = k > 0.01; l.tube.material.opacity = a; l.tube.geometry.setDrawRange(0, Math.floor(eout(k) * l.n / 6) * 6); });
    u.tag.element.style.opacity = a * clamp(t * 0.8 - 1.8);
  });

  // 各站排在台灣南方的一道弧線上，由西到東；每站面向台灣
  // → 鏡頭一律朝北看：地圖不會顛倒，路線永遠在內容後面，台灣和航線在遠景
  const KEYS = ['apps', 'nums', 'fish', 'pain', 'diff', 'ben', 'goal', 'need', 'scope', 'gantt', 'team', 'cost', 'risk', 'auth', 'ai'];
  const RR = 310, A0 = -72, A1 = 72;
  const TH = {}; KEYS.forEach((k, i) => { TH[k] = (A0 + (A1 - A0) * i / (KEYS.length - 1)) * D2R; }); TH.rcards = TH.risk;
  const ANC = { goal: [1, 16], scope: [-36, -8], team: [-24, 7], cost: [-19, 22], risk: [29, 27], rcards: [29, 27], auth: [8, -3], ai: [2, -2] };
  const rotY = (x, z, t) => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)];
  const POS = k => [RR * Math.sin(TH[k]), RR * Math.cos(TH[k])];
  const OFF = {};
  for (const k in TH) { const an = ANC[k] || [0, 0], [ax, az] = rotY(an[0], an[1], TH[k]), [px, pz] = POS(k); OFF[k] = V(px - ax, 0, pz - az); PROPS[k].g.position.copy(OFF[k]); PROPS[k].g.rotation.y = TH[k]; }
  // 鏡頭：f 寫成道具的區域座標，轉到道具的方向再加上擺放位移；仰角至少 12 度，看得到腳下的地圖
  const cam = (k, f, d, az, el) => { const [fx, fz] = rotY(f[0], f[2], TH[k]); return { f: [fx + OFF[k].x, f[1], fz + OFF[k].z], d, az: az + TH[k] / D2R, el: Math.max(el, 12) }; };

  /* ===== 旅程路線、站牌 ===== */
  const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const S = [
    { id: 'intro', ch: '開場', chN: '開場', intro: true, h: 'JourneyOne 粗企玩<br>專案管理期末報告', b: '<p class="lead">第一組・沿著這條路線，從「為什麼做」走到「AI 應用」，一共七站。</p>', cam: { f: [0, 0, 150], d: 820, az: 0, el: 62 }, dur: 3.6, show: [] },
    { id: 'open', ch: '開場', chN: '開場', pin: '開場', h: 'JourneyOne 粗企玩<br>一趟旅程，<br>只需要一個 App', b: '<p class="lead">一站式智慧旅遊整合平台：找靈感、排行程、和朋友分工記帳、比價下單，在同一個地方完成。</p>', cam: cam('apps', [0, 9, 0], 56, 0, 14), show: ['apps'], key: 'apps' },
    { id: 'why', ch: '一、為什麼做', chN: '為什麼做', pin: '一 為什麼做', h: '自由行的人很多，<br>規劃卻很累', b: ul(['<span class="big">61.5%</span>出國旅遊全部自行安排', '<span class="big">92.1%</span>國內旅遊自行規劃行程']), src: '交通部觀光署《2025年臺灣旅遊狀況調查摘要》', cam: cam('nums', [0, 9, 0], 66, 14, 11), show: ['nums'], key: 'nums' },
    { id: 'fish', ch: '一、為什麼做', chN: '為什麼做', h: '自由行規劃，<br>又花時間又混亂', b: ul(['問題魚骨圖：六根大骨是六個主要原因', '括號字母是提出這個情況的受訪者']), src: '企劃書圖 2 問題分析魚骨圖', cam: cam('fish', [-5, 13, 0], 92, 0, 4), show: ['fish'], key: 'fish', enter() { PROPS.fish.g.userData.flip = 0; } },
    { id: 'fish2', ch: '一、為什麼做', chN: '為什麼做', h: '六個原因，<br>對應六個對策', b: ul(['對策魚骨圖：六根大骨與六個原因一一對應', '每個對策就是 App 的功能']), src: '企劃書圖 3 對策魚骨圖', cam: cam('fish', [-5, 13, 0], 92, 0, 4), show: ['fish'], enter() { PROPS.fish.g.userData.flip = 1; } },
    { id: 'pain', ch: '一、為什麼做', chN: '為什麼做', h: '把受訪者的痛點<br>直接做成功能', b: ul(['受訪者 D：先收公費 → <b>費用管理</b>', '受訪者 E：集合混亂 → <b>旅伴協作</b>', '營運模式：上架後<b>免費＋付費訂閱</b>']), src: '需求訪談（五位自由行旅客）', cam: cam('pain', [-2.5, 10.5, 0], 56, -4, 6), show: ['pain'], key: 'pain' },
    { id: 'diff', ch: '二、差異與效益', chN: '差異與效益', pin: '二 差異與效益', h: '我們的差異是<br><em>內容持續累積</em>', b: ul(['現有 App 是<b>工具</b>：旅程結束，資料停在自己的手機裡', '粗企玩像<b>社群媒體</b>：行程、文章、照片、短影音留在平台上', '用的人越多，內容越豐富']), src: 'Funliday、Wanderlog 官方功能說明（2026 年 12 月查閱）', cam: cam('diff', [-2, 8, 0], 64, 0, 10), show: ['diff'], key: 'diff' },
    { id: 'ben', ch: '二、差異與效益', chN: '差異與效益', h: '分兩步累積內容，<br>用試用驗證效益', b: ul(['<b>這一版</b>先累積自己的內容；<b>下一版</b>開放分享', '驗收標準：受訪者不需說明，就能建立行程、邀請朋友、記一筆帳']), cam: cam('ben', [1, 9, -2], 60, -4, 10), show: ['ben'], key: 'ben' },
    { id: 'goal', ch: '三、目標與範疇', chN: '目標範疇', pin: '三 目標與範疇', h: '12/22 完成原型，<br>2/3 完成試用驗收', b: ul(['<b>2026/12/22</b>　企劃書＋六大模組可操作原型', '<b>2027/2/3</b>　整合測試＋受訪者試用驗收']), cam: cam('goal', [-2, 11, 14], 68, -4, 12), show: ['goal'], key: 'goal' },
    { id: 'need', ch: '三、目標與範疇', chN: '目標範疇', h: '每個目標都對應到<br><em>使用者需求</em>', b: ul(['五位受訪者的需求，都寫成使用者故事、落到六大模組', '例：受訪者 D 要公費制 → US-11 → 費用管理', '每則故事都對應驗收條件與 WBS 工作包']), src: '企劃書使用者故事 US-01～US-17', cam: cam('need', [-6, 15, 0], 90, 0, 4), show: ['need'], key: 'need' },
    { id: 'scope', ch: '三、目標與範疇', chN: '目標範疇', h: '做六大模組，<br>也講清楚<em>不做什麼</em>', b: ul(['不做：App 內收款代訂、即時真實價格、社群分享（下一版）、上架', '案例 US-06：景點臨時去不了 → 推薦附近替代景點、重排時間、通知旅伴']), src: '使用者故事 US-06（來自受訪者 D）', cam: cam('scope', [-36, 4, -8], 56, 6, 34), show: ['scope'], key: 'scope' },
    { id: 'time', ch: '四、時程', chN: '時程', pin: '四 時程', h: '18 週、<br>23 個工作包', b: ul(['2026/10/1 開始，2027/2/3 結案', '第 12 週完成原型，第 13～18 週測試與試用']), cam: cam('gantt', [-5, 13.5, 0], 90, -6, 5), show: ['gantt'], key: 'gantt', enter() { PROPS.gantt.g.userData.crit = 0; } },
    { id: 'time2', ch: '四、時程', chN: '時程', h: '盯緊<em>要徑</em>', b: ul(['時間軸排程 → 多人共同編輯 → 修訂紀錄與留言 → 整合測試 → 試用驗收', '任何一項延誤，結案就延後', '<b>2.2 多人共同編輯</b>最要盯緊']), cam: cam('gantt', [-5, 13.5, 0], 90, -6, 5), show: ['gantt'], enter() { PROPS.gantt.g.userData.crit = 1; } },
    { id: 'team', ch: '五、團隊、資源與成本', chN: '團隊成本', pin: '五 團隊與成本', h: '五個人，<br>依專長分工', b: ul(['Master、AI 長、無所長、需求長、找碴長', 'RACI 標出每個模組誰執行、誰當責']), cam: cam('team', [-28, 9, 6], 52, 8, 10), show: ['team'], key: 'team' },
    { id: 'cost', ch: '五、團隊、資源與成本', chN: '團隊成本', h: '唯一已知支出<br><em>NT$3,150</em>', b: ul(['Claude Pro 訂閱 630 元／月 × 5 個月', '其餘用免費方案、範例資料和現有設備', '資料授權費待確認，未列入']), cam: cam('cost', [-18, 7, 22], 44, 14, 12), show: ['cost'], key: 'cost' },
    { id: 'risk', ch: '六、風險與資料授權', chN: '風險授權', pin: '六 風險與授權', h: '13 項風險都有因應，<br>最要注意 <em>4 項五級</em>', b: ul(['橫軸發生機率、縱軸衝擊，柱子越高越危險', '每一項都有因應方式和負責人']), src: '風險清冊', cam: cam('risk', [37, 4, 29], 70, 0, 46), show: ['risk', 'rcards'], key: 'risk' },
    { id: 'auth', ch: '六、風險與資料授權', chN: '風險授權', h: '外部資料<br>一律走官方管道', b: ul(['Google 評論用官方 Places API', 'IG、部落格只放原文連結', '訂房價格申請合作夥伴計畫；個資先同意、再加密']), src: 'Google Places API 政策、Meta 條款、Booking.com、Agoda 合作夥伴 API 文件（2026 年 12 月查閱）', cam: cam('auth', [6.5, 8, -3], 62, 0, 18), show: ['auth'], key: 'auth' },
    { id: 'ai', ch: '七、AI 應用', chN: 'AI 應用', pin: '七 AI 應用', h: '知識庫隨時查，<br>Skill 先算清楚代價', b: ul(['NotebookLM：查目標、需求、工期都附來源', '範疇變更評估 Skill：加機票比價 → 多 15 天、排 W10–W12、不動要徑、不花錢 → 附條件核准']), cam: cam('ai', [4, 10, -2], 54, 0, 8), show: ['ai'], key: 'ai' },
    { id: 'end', ch: '結尾', chN: '結尾', h: '謝謝聆聽', b: ul(['<b>目標</b>　18 週完成六大模組原型，通過受訪者試用', '<b>差異</b>　內容持續累積', '<b>成本</b>　NT$3,150', '<b>風險</b>　13 項都有因應和負責人']), cam: { f: [0, 0, 150], d: 820, az: 0, el: 62 }, dur: 2.4, show: ['nums', 'fish', 'pain', 'diff', 'ben', 'goal', 'need', 'scope', 'gantt', 'team', 'cost', 'risk', 'auth', 'ai'], recap: true, plane: 'takeoff', enter() { PROPS.gantt.g.userData.crit = 1; PROPS.fish.g.userData.flip = 1; } }
  ];
  S.forEach(s => { if (s.dur === undefined) s.dur = 2.3; });
  S.find(s => s.id === 'open').dur = 3;
  let nK = 0; S.forEach(s => { if (s.key) s.wpi = nK++; });
  S.forEach((s, i) => { if (s.wpi === undefined) s.wpi = s.intro ? 0 : S[i - 1].wpi; });

  // 路線從每一站的後方經過，像一條通往下一站的路
  const WT = S.filter(s => s.key).map(s => TH[s.key]);
  const WP = S.filter(s => s.key).map(s => { const t = TH[s.key], [x, z] = POS(s.key); return V(x - Math.sin(t) * 78, 0.16, z - Math.cos(t) * 78); });
  const route = new THREE.CatmullRomCurve3(WP, false, 'centripetal', 0.5);
  const NW = WP.length;
  E.routes(S.filter(s => !s.intro && !s.recap).map(s => { const c = s.cam, A = c.az * Math.PI / 180, El = c.el * Math.PI / 180; return V(c.f[0] + c.d * Math.cos(El) * Math.sin(A), c.f[1] + c.d * Math.sin(El), c.f[2] + c.d * Math.cos(El) * Math.cos(A)); }));
  class Sub extends THREE.Curve { constructor(j) { super(); this.j = j; } getPoint(t, o = new THREE.Vector3()) { return o.copy(route.getPoint((this.j + t) / (NW - 1))); } }
  const RG = new THREE.Group(); E.scene.add(RG);
  const roadM = std('#FFFFFF', 0.7), lineM = std('#E8553E', 0.4, 0, { emissive: new THREE.Color('#E8553E'), emissiveIntensity: 0.25 });
  const segs = [];
  for (let j = 0; j < NW - 1; j++) {
    const c = new Sub(j);
    const road = mesh(new THREE.TubeGeometry(c, 60, 1, 8), roadM, RG); road.scale.y = 0.18; road.castShadow = false;
    const ln = mesh(new THREE.TubeGeometry(c, 60, 0.34, 8), lineM, RG); ln.position.y = 0.2; ln.castShadow = false; ln.visible = false;
    segs.push({ ln, n: ln.geometry.index.count, k: 0, tgt: 0 });
  }
  // 開場俯瞰用：一條把所有站牌串起來的完整路線，依序畫出
  const pvM = std('#E8553E', 0.4, 0, { emissive: new THREE.Color('#E8553E'), emissiveIntensity: 0.35 });
  const pv = { m: mesh(new THREE.TubeGeometry(route, 600, 0.9, 10), pvM, RG), k: 0, on: 0 };
  pv.m.position.y = 0.3; pv.m.castShadow = false; pv.n = pv.m.geometry.index.count; pv.m.visible = false;
  const pins = [];
  S.forEach(s => {
    if (!s.pin) return;
    const i = s.wpi, p = WP[i], g = new THREE.Group(); g.position.set(p.x - Math.cos(WT[i]) * 4, 0, p.z + Math.sin(WT[i]) * 4); RG.add(g);
    cyl(1.4, 1.6, 0.4, std('#FFFFFF', 0.6), g, 0, 0, 0, 32);
    cyl(0.22, 0.22, 3.6, M.navy, g, 0, 0.4, 0, 12);
    const head = mesh(new THREE.SphereGeometry(1.05, 24, 16), std('#C9D1DC', 0.4), g, 0, 4.6, 0);
    const lab = html(`<div class="pin3">${s.pin}</div>`, 56, 300, g, 0, 13, 0, { bb: true }); lab.visible = false;
    pins.push({ i, head, lab, g });
  });
  // 旅人：一顆珊瑚色的點，沿路線走到目前這一站
  const walker = mesh(new THREE.SphereGeometry(0.9, 24, 16), std('#E8553E', 0.3, 0, { emissive: new THREE.Color('#E8553E'), emissiveIntensity: 0.35 }), RG);
  const wk = { a: 0, b: 0, t: 1 }, rv = { k: 1 };
  [roadM, lineM, walker.material].forEach(m => { m.transparent = true; });
  const C_ON = new THREE.Color('#E8553E').convertSRGBToLinear(), C_DONE = new THREE.Color('#16325C').convertSRGBToLinear(), C_TODO = new THREE.Color('#C9D1DC').convertSRGBToLinear();
  let curI = 0, recap = false, tr = null, lastS = null, dayT = 0, day = 0;
  E.onStep = (i, s) => {
    const to = s.wpi;
    wk.a = wk.cur === undefined ? to : wk.cur; wk.b = to; wk.t = 0;
    // 轉場：鏡頭的注視點沿著路線彎過去，並稍微升高
    tr = null;
    if (lastS && !lastS.recap && !lastS.intro && !s.recap && !s.intro && lastS.wpi !== to) {
      const fa = V(...lastS.cam.f), fb = V(...s.cam.f), dist = fa.distanceTo(fb);
      tr = { a: wk.a, b: to, lift: Math.min(70, dist * 0.45), el: 8 };
    }
    lastS = s; dayT = i / (S.length - 1);
    curI = to; recap = !!s.recap || !!s.intro;
    segs.forEach((g, j) => { g.tgt = j < to ? 1 : 0; });
    pv.on = s.intro ? 1 : 0; if (!s.intro) pv.k = 0;
    pins.forEach(p => { p.head.material.color.copy(p.i === curI && !recap ? C_ON : p.i < curI || (recap && !s.intro) ? C_DONE : C_TODO); p.lab.visible = recap; p.g.visible = recap; });
    walker.visible = !s.recap; E.clouds.forEach(c => { c.visible = !recap; });
    E.setArcs(!!s.recap || !!s.intro);
  };
  const tmpA = V(), tmpB = V();
  E.camFn = (k, c) => {
    if (!tr) return;
    const a = Math.sin(Math.PI * k), u = lerp(tr.a, tr.b, k);
    route.getPoint(clamp(u / (NW - 1)), tmpA);
    tmpB.copy(route.getPoint(clamp(tr.a / (NW - 1)))).lerp(route.getPoint(clamp(tr.b / (NW - 1))), k);
    c.f.x += (tmpA.x - tmpB.x) * a * 0.9; c.f.z += (tmpA.z - tmpB.z) * a * 0.9;
    c.d += a * tr.lift; c.el += a * tr.el;
  };
  // 光線：開場是早晨，越講越接近黃昏
  const DAY = { sunA: new THREE.Color('#FFF4E0'), sunB: new THREE.Color('#FFC48A'), topA: new THREE.Color('#6FAEF2'), topB: new THREE.Color('#86A6D4'), midA: new THREE.Color('#B9D8FA'), midB: new THREE.Color('#F1CDA6'), botA: new THREE.Color('#DCEBFB'), botB: new THREE.Color('#F6DFC6'), hA: new THREE.Color('#EAF4FF'), hB: new THREE.Color('#FFE4C8') };
  function setDay(t) {
    const k = t * t * 0.85;
    E.sun.color.copy(DAY.sunA).lerp(DAY.sunB, k); E.sun.intensity = lerp(1.35, 1.2, k);
    E.sunOff.set(lerp(60, 120, k), lerp(110, 62, k), lerp(70, 40, k));
    E.skyU.top.value.copy(DAY.topA).lerp(DAY.topB, k); E.skyU.mid.value.copy(DAY.midA).lerp(DAY.midB, k); E.skyU.bot.value.copy(DAY.botA).lerp(DAY.botB, k);
    E.scene.fog.color.copy(DAY.botA).lerp(DAY.botB, k); E.hemi.color.copy(DAY.hA).lerp(DAY.hB, k);
  }
  E.start(S, (dt, clock) => {
    day = lerp(day, dayT, Math.min(1, dt * 0.8)); setDay(day);
    E.tickBg(clock);
    if (pv.on) pv.k = Math.min(1, pv.k + dt / 2.6);
    pv.m.visible = pv.on && pv.k > 0.002; pv.m.geometry.setDrawRange(0, Math.floor(ease(pv.k) * pv.n / 6) * 6);
    wk.t = Math.min(1, wk.t + dt / 1.7);
    // 路線只在移動時清楚；到站後淡到幾乎看不見，不和內容搶畫面
    rv.k = lerp(rv.k, recap || wk.t < 1 ? 1 : 0.05, Math.min(1, dt * 2.5));
    roadM.opacity = rv.k; lineM.opacity = rv.k; walker.material.opacity = rv.k;
    roadM.depthWrite = lineM.depthWrite = rv.k > 0.98;
    const k = ease(wk.t); wk.cur = lerp(wk.a, wk.b, k);
    walker.position.copy(route.getPoint(clamp(wk.cur / (NW - 1)))); walker.position.y = 1.4 + Math.abs(Math.sin(clock * 3)) * 0.4;
    segs.forEach((g, j) => {
      const want = g.tgt ? clamp(wk.cur - j) : 0;
      g.k = g.tgt ? Math.max(g.k, want) : 0;
      g.ln.visible = g.k > 0.002;
      g.ln.geometry.setDrawRange(0, Math.floor(g.k * g.n / 6) * 6);
    });
  });

})();
