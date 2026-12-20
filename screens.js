'use strict';
/* 手機螢幕與 3D 卡片的 HTML。手機畫面為概念示意（範例資料），沿用原網站的東京五日遊範例。 */
window.SCR = (function () {
  const MOD = [['行程規劃', '#2F7BEA', '行'], ['旅伴協作', '#14A39A', '伴'], ['費用管理', '#E0A21B', '帳'], ['價格監控', '#E5533D', '價'], ['跨平台比價', '#8B5CF6', '比'], ['旅遊資料管理', '#2E9E5B', '資']];
  const TAB = ['行程', '旅伴', '記帳', '監控', '比價', '資料'];
  const ft = on => `<div class="ft">${TAB.map((t, i) => `<span class="${i === on ? 'on' : ''}" style="--c:${MOD[i][1]}"><i></i>${t}</span>`).join('')}</div>`;
  const sb = '<div class="sb"><span>9:41</span><span>5G ▮▮▮</span></div>';
  const hd = (b, s) => `<div class="hd"><small>${s}</small><b>${b}</b></div>`;
  const note = '<div class="sample">概念示意畫面（範例資料），非實際原型</div>';
  const tl = (t, n, m, x = '') => `<div class="pc tl"><span class="tm">${t}</span><div style="flex:1">${n}<small>${m}</small></div>${x}</div>`;

  const P = {
    splash: `<div class="pg splash"><img src="img/logo.jpg" alt=""><b>JourneyOne 粗企玩</b><span>一趟旅程，只需要一個 App</span></div>`,
    fee: `<div class="pg" style="--c:#E0A21B">${sb}${hd('東京五日遊', '記帳與分帳')}<div class="bd">
      <div class="pc hl" data-k="pub"><div class="row"><div><small>公費餘額</small><b style="font-size:24px">NT$ 8,400</b></div><small>共 NT$ 15,000</small></div><div class="bar2"><i style="width:56%"></i></div></div>
      <div class="pc"><div class="row"><div>一蘭拉麵<small>公費支出・自動扣款</small></div><div style="text-align:right">¥ 3,600<small>≈ NT$ 760</small></div></div></div>
      <div class="pc"><div class="row"><div>飯店 3 晚<small>小安先付・平分</small></div><div style="text-align:right">NT$ 18,000<small>每人 6,000</small></div></div></div>
      <div class="pc"><b>結算</b><div class="li">小哲 → 小安<em>NT$ 6,000</em></div><div class="li">小涵 → 小安<em>NT$ 6,000</em></div></div>
      <div class="btn">匯出結算表</div>${note}</div>${ft(2)}</div>`,
    buddy: `<div class="pg" style="--c:#14A39A">${sb}${hd('東京五日遊', '旅伴 3 人・即時同步')}<div class="bd">
      <div class="noti" data-k="noti"><span class="ic">!</span><div><b>集合通知</b>　明天 09:00<br>淺草站 1 號出口</div></div>
      <div class="row" style="gap:8px"><div class="btn ghost" style="flex:1">收到</div><div class="btn ghost" style="flex:1">我會晚到</div></div>
      <div class="row" style="justify-content:flex-start;gap:6px"><span class="av">安</span><span class="av">哲</span><span class="av">涵</span><span class="chip gray">ID・QR 碼・搖一搖</span></div>
      <div class="pc"><div class="row"><b>任務分工</b><small>完成 2 / 3</small></div><div class="bar2"><i style="width:67%"></i></div>
        <div class="li"><span class="bx y">✓</span>訂飯店<em>小安</em></div><div class="li"><span class="bx y">✓</span>買 JR 車票<em>小哲</em></div><div class="li"><span class="bx"></span>查晚餐餐廳<em>小涵</em></div></div>
      ${note}</div>${ft(1)}</div>`,
    plans: `<div class="pg">${sb}${hd('粗企玩方案', '上架後的營運模式')}<div class="bd">
      <div class="plan"><h4>免費</h4><ul><li>排行程</li><li>和朋友共編</li><li>記帳分帳</li><li>跨平台比價</li></ul></div>
      <div class="plan pro"><h4>付費訂閱</h4><ul><li>不限筆數的降價通知</li><li>臨時改行程自動重排</li><li>加大文件容量</li></ul></div>
      <div class="pc"><small>本專案只做原型，上架列為之後的計畫</small></div></div>${ft(-1)}</div>`,
    feed: `<div class="pg">${sb}${hd('旅人的行程', '其他旅客分享的真實行程')}<div class="bd" style="position:relative">
      <div class="pc post"><div class="row"><b>小安的東京五日遊</b><span class="chip gray">去年 3 月</span></div>
        <div class="ph">谷中銀座・老街散步</div>
        <div class="row"><small>實際走過的行程・文章・照片・短影音</small></div>
        <div class="btn" data-k="add" style="margin-top:8px">＋ 加入我的行程</div></div>
      <div class="pc" data-k="mine"><b>我的東京五日遊・第 2 天</b>
        <div class="li">09:00 淺草寺</div><div class="li">10:45 晴空塔</div>
        <div class="li" data-k="new" style="opacity:0;transition:.5s;color:var(--sky);font-weight:700">14:30 谷中銀座（新加入）</div></div>
      <div class="chip warn" style="align-self:flex-start">社群分享列為下一版</div>${note}
      <span class="tap" data-k="tap" style="left:50%;top:308px"></span></div>
      <div class="toast" data-k="toast">已把「谷中銀座」加進第 2 天</div>${ft(0)}</div>`,
    mine: `<div class="pg" style="--c:#2E9E5B">${sb}${hd('我的旅遊資料', '這一版先累積自己的內容')}<div class="bd">
      <div class="pc"><div class="row"><b>以前的行程</b><span class="chip">US-04</span></div><div class="li">去年・東京五日遊<em>一鍵加入</em></div></div>
      <div class="pc"><div class="row"><b>個人足跡地圖</b><span class="chip">US-16</span></div>
        <svg viewBox="0 0 260 110" style="width:100%;height:100px;margin-top:6px;border-radius:10px;background:#EAF3E6"><path d="M0 80 C60 70 90 88 150 74 S230 52 260 58" stroke="#B9D7F7" stroke-width="14" fill="none"/><path d="M30 92 C60 52 110 64 140 40 S210 26 232 18" stroke="#2E9E5B" stroke-width="3" fill="none" stroke-dasharray="6 6"/><circle cx="30" cy="92" r="6" fill="#2E9E5B"/><circle cx="140" cy="40" r="6" fill="#2E9E5B"/><circle cx="232" cy="18" r="6" fill="#2E9E5B"/></svg></div>
      <div class="pc"><div class="row"><b>旅遊文件</b><span class="chip">US-15</span></div><div class="fold" style="margin-top:6px"><div><b>證件</b><small>2 份</small></div><div><b>機票</b><small>2 份</small></div><div><b>住宿確認信</b><small>1 份</small></div><div><b>其他</b><small>3 份</small></div></div></div>
      ${note}</div>${ft(5)}</div>`,
    home: `<div class="pg">${sb}${hd('粗企玩', '六大功能模組')}<div class="bd">
      <div class="grid6">${MOD.map((m, i) => `<div class="mod" data-m="${i}" style="--c:${m[1]}"><i>${m[2]}</i>${m[0]}</div>`).join('')}</div>
      <div class="pc"><small>本學期原型</small><b>六大模組的可操作原型</b></div>${note}</div>${ft(-1)}</div>`,
    reroute: `<div class="pg" style="--c:#2F7BEA">${sb}${hd('東京五日遊', '第 2 天・3/13（五）')}<div class="bd">
      ${tl('09:00', '淺草寺', '停留 1.5 小時')}<div class="conn">↓ 步行 15 分鐘</div>${tl('10:45', '晴空塔', '停留 1.5 小時')}
      <div class="pc" data-k="gone" style="transition:.5s">${'<div class="tl"><span class="tm">13:15</span><div style="flex:1">上野公園<small>臨時去不了</small></div><span class="chip red">標記</span></div>'}</div>
      <div class="pc hl" data-k="alt" style="opacity:0"><div class="row"><div><small>推薦附近替代景點</small><b>阿美橫町</b></div><span class="chip">重排時間</span></div></div>
      <div class="noti" data-k="noti"><span class="ic">!</span><div><b>已通知旅伴</b><br>第 2 天下午改去阿美橫町</div></div>
      ${note}</div>${ft(0)}</div>`
  };
  const html = `<div class="scr c3">${Object.entries(P).map(([k, v]) => v.replace('class="pg', `data-p="${k}" class="pg`)).join('')}</div>`;

  let root = null, timers = [];
  const q = s => root.querySelector(s);
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  function reset() {
    timers.forEach(clearTimeout); timers = [];
    root.querySelectorAll('.noti,.toast').forEach(e => e.classList.remove('in'));
    root.querySelectorAll('.mod').forEach(e => e.classList.remove('lit'));
    const n = q('[data-k=new]'); if (n) n.style.opacity = 0;
    const a = q('[data-k=alt]'); if (a) a.style.opacity = 0;
    const g = q('[data-k=gone]'); if (g) { g.style.opacity = 1; g.style.textDecoration = ''; }
    const t = q('[data-k=tap]'); if (t) t.classList.remove('go');
  }
  // 依步驟切換畫面並播放畫面內的小動畫
  function show(id, act) {
    if (!root) return;
    reset();
    root.querySelectorAll('.pg').forEach(e => e.classList.toggle('on', e.dataset.p === id));
    const pg = q(`[data-p=${id}]`);
    if (act === 'noti') later(() => pg.querySelector('.noti').classList.add('in'), 500);
    if (act === 'add') {
      later(() => q('[data-k=tap]').classList.add('go'), 600);
      later(() => { q('[data-k=new]').style.opacity = 1; q('[data-k=toast]').classList.add('in'); }, 1100);
    }
    if (act === 'mods') root.querySelectorAll('.mod').forEach((e, i) => later(() => e.classList.add('lit'), 300 + i * 260));
    if (act === 'all') root.querySelectorAll('.mod').forEach(e => e.classList.add('lit'));
    if (act === 'reroute') {
      later(() => { const g = q('[data-k=gone]'); g.style.opacity = .45; g.style.textDecoration = 'line-through'; }, 500);
      later(() => { q('[data-k=alt]').style.opacity = 1; }, 1100);
      later(() => pg.querySelector('.noti').classList.add('in'), 1800);
    }
  }
  function mount(el) { el.innerHTML = html; root = el.firstChild; }
  return { mount, show, MOD };
})();
