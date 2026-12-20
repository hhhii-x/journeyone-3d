'use strict';
/* JourneyOne 3D 報告版：場景、鏡頭、手機、道具與介面 */
window.E = (function () {
  const $ = s => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eout = t => 1 - Math.pow(1 - t, 3);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D2R = Math.PI / 180;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const lin = h => new THREE.Color(h).convertSRGBToLinear();
  const SKY = '#DCEBFB';

  /* ---------- 渲染器 ---------- */
  let R = null;
  try { R = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { R = null; }
  if (!R) $('#load-t').textContent = '此裝置無法顯示 3D 場景，仍可用方向鍵瀏覽文字重點。';
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(SKY, 620, 1700);
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 2000);
  const C3 = new THREE.CSS3DRenderer();
  $('#css').appendChild(C3.domElement);
  if (R) {
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    R.outputEncoding = THREE.sRGBEncoding;
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  /* ---------- 天空、光線 ---------- */
  const skyGeo = new THREE.SphereGeometry(900, 32, 16);
  const sky = new THREE.Mesh(skyGeo, new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#6FAEF2') }, mid: { value: new THREE.Color('#B9D8FA') }, bot: { value: new THREE.Color(SKY) } },
    vertexShader: 'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,mid,bot;varying vec3 vp;void main(){float h=vp.y;vec3 c=h>0.25?mix(mid,top,clamp((h-.25)/.6,0.,1.)):mix(bot,mid,clamp((h+.02)/.27,0.,1.));gl_FragColor=vec4(c,1.);}'
  }));
  sky.renderOrder = -4; scene.add(sky);   // 天空最先畫，地面、地圖再疊上去
  const hemi = new THREE.HemisphereLight(0xEAF4FF, 0xC9BFA8, 0.75); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFF4E0, 1.35);
  sun.position.set(60, 110, 70); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 400 });
  sun.shadow.bias = -0.0004; sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  /* ---------- 材質與幾何小工具 ---------- */
  const std = (h, r = 0.7, m = 0, x = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: r, metalness: m }, x));
  const M = {
    white: std('#ffffff', 0.55), paper: std('#FBFAF6', 0.9, 0, { side: THREE.DoubleSide }), body: std('#2B3140', 0.32, 0.65),
    glass: std('#0C0F15', 0.15, 0.2), navy: std('#16325C', 0.5), sky: std('#2F7BEA', 0.45), coral: std('#E8553E', 0.45),
    sun: std('#F2B33D', 0.45), green: std('#2E9E5B', 0.5), gray: std('#C9D1DC', 0.7), ghost: std('#AEB6C2', 0.6), cloud: std('#ffffff', 1),
    wood: std('#C99A6B', 0.75), red: std('#D93A2B', 0.4)
  };
  const tint = h => std(h, 0.5);
  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function tex(c) { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = R ? R.capabilities.getMaxAnisotropy() : 1; return t; }
  function rrShape(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  // 圓角方塊：w 寬、h 高、d 深，底面在 y=0
  function rbox(w, h, d, mat, parent, x = 0, y = 0, z = 0, r) {
    r = r === undefined ? Math.min(w, d) * 0.14 : r;
    const bev = Math.min(0.12, h * 0.3);
    const g = new THREE.ExtrudeGeometry(rrShape(w - bev * 2, d - bev * 2, Math.max(0.01, r - bev)), { depth: Math.max(0.01, h - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); g.translate(0, bev, 0);
    return mesh(g, mat, parent, x, y, z);
  }
  function mesh(g, mat, parent, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    if (parent) parent.add(m); return m;
  }
  const box = (w, h, d, mat, parent, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), mat, parent, x, y, z);
  const cyl = (rt, rb, h, mat, parent, x = 0, y = 0, z = 0, seg = 40) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg).translate(0, h / 2, 0), mat, parent, x, y, z);

  // 3D 空間裡的 HTML：px 為元素寬度，w 為在世界中的寬度
  function html(markup, w, px, parent, x = 0, y = 0, z = 0, o = {}) {
    const el = document.createElement('div');
    el.className = 'c3 ' + (o.cls || ''); el.style.width = px + 'px'; el.innerHTML = markup;
    const ob = new THREE.CSS3DObject(el);
    ob.scale.setScalar(w / px); ob.position.set(x, y, z);
    ob.userData.bb = !!o.bb; ob.userData.html = true;
    if (o.ry) ob.rotation.y = o.ry * D2R;
    if (o.rx) ob.rotation.x = o.rx * D2R;
    if (parent) parent.add(ob);
    return ob;
  }

  /* ---------- 背景：點陣世界地圖＋從台灣出發的航線 ---------- */
  // 經緯度 → 世界座標：以台灣為中心（太平洋置中），1 度 = U 單位，北方是 -z
  const TW = [121, 23.7], U = 9;
  const LL = (lon, lat) => { let d = lon - TW[0]; d = ((d + 540) % 360) - 180; return [d * U, -(lat - TW[1]) * U]; };
  // 地圖範圍：亞太區（東經 50 度到西經 160 度、北緯 66 度到南緯 48 度）
  const LON_W = 50, LON_E = 200, LAT_N = 66, LAT_S = -48;
  const MW = (LON_E - LON_W) * U, MH = (LAT_N - LAT_S) * U;
  const SEA = '#C4D9EE', LANDC = '#FFFFFF';
  // 遠處海面（地圖外）
  const ground = new THREE.Mesh(new THREE.CircleGeometry(2400, 96), new THREE.MeshBasicMaterial({ color: lin(SEA) }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -2; ground.material.depthWrite = false; ground.renderOrder = -3; scene.add(ground);
  // 地圖本體：以台灣為原點的亞太地圖貼圖（地圖資料載入後才畫上陸地）
  const TWW = 5120, TWH = Math.round(TWW * MH / MW);
  const [mc, mg] = cv(TWW, TWH);
  const mapT = tex(mc);
  // 地圖不受打光影響（顏色保持乾淨），模型的影子另用一層透明陰影面疊上
  const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshBasicMaterial({ map: mapT }));
  mapMesh.material.depthWrite = false; mapMesh.renderOrder = -2;
  mapMesh.rotation.x = -Math.PI / 2; mapMesh.position.set(((LON_W + LON_E) / 2 - TW[0]) * U, 0, -((LAT_N + LAT_S) / 2 - TW[1]) * U); scene.add(mapMesh);
  const shadowP = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.14 }));
  shadowP.material.depthWrite = false; shadowP.renderOrder = -1;
  shadowP.rotation.x = -Math.PI / 2; shadowP.position.y = 0.02; shadowP.receiveShadow = true; scene.add(shadowP);
  const PX = (dLon, lat) => [(dLon + TW[0] - LON_W) / (LON_E - LON_W) * TWW, (LAT_N - lat) / (LAT_N - LAT_S) * TWH];
  const wrapD = d => ((d + 540) % 360) - 180;
  function grid() {
    mg.strokeStyle = 'rgba(110,140,180,.22)'; mg.lineWidth = 2;
    for (let lon = 50; lon <= 200; lon += 10) { const [x] = PX(lon - TW[0], 0); mg.beginPath(); mg.moveTo(x, 0); mg.lineTo(x, TWH); mg.stroke(); }
    for (let lat = -40; lat <= 60; lat += 10) { const [, y] = PX(0, lat); mg.beginPath(); mg.moveTo(0, y); mg.lineTo(TWW, y); mg.stroke(); }
  }
  // 地圖四邊淡出到海色，看不到切邊
  function fadeEdges() {
    const e = TWW * 0.07, c0 = 'rgba(196,217,238,1)', c1 = 'rgba(196,217,238,0)';
    [[0, 0, e, 0, 0, 0, e, TWH], [TWW, 0, TWW - e, 0, TWW - e, 0, e, TWH], [0, 0, 0, e, 0, 0, TWW, e], [0, TWH, 0, TWH - e, 0, TWH - e, TWW, e]].forEach(([x0, y0, x1, y1, rx, ry, rw, rh]) => {
      const g = mg.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); mg.fillStyle = g; mg.fillRect(rx, ry, rw, rh);
    });
  }
  mg.fillStyle = SEA; mg.fillRect(0, 0, TWW, TWH); grid(); fadeEdges(); mapT.needsUpdate = true;
  const CITY = [['東京', 139.7, 35.7], ['大阪', 135.5, 34.7], ['首爾', 127, 37.5], ['上海', 121.5, 31.2], ['香港', 114.2, 22.3], ['曼谷', 100.5, 13.7], ['新加坡', 103.8, 1.35], ['峇里島', 115.2, -8.65], ['雪梨', 151.2, -33.9], ['杜拜', 55.3, 25.2]];
  // 各站排在台灣南方的弧帶上（半徑約 310），這一帶的城市不寫字，免得壓在內容下面
  const inBand = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(x, z) * 180 / Math.PI; return r > 230 && r < 430 && Math.abs(a) < 88; };
  function drawWorld(world) {
    const feats = topojson.feature(world, world.objects.countries).features;
    const ring = r => { let d = wrapD(r[0][0] - TW[0]); r.forEach(([lon, lat], i) => { if (i) d += wrapD(lon - r[i - 1][0]); const [x, y] = PX(d, lat); i ? mg.lineTo(x, y) : mg.moveTo(x, y); }); mg.closePath(); };
    const polys = f => f.geometry ? (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : []) : [];
    const paint = (f, fill, stroke, lw) => {
      mg.beginPath(); polys(f).forEach(P => P.forEach(ring));
      if (fill) { mg.fillStyle = fill; mg.fill('evenodd'); }
      if (stroke) { mg.strokeStyle = stroke; mg.lineWidth = lw; mg.stroke(); }
    };
    mg.fillStyle = SEA; mg.fillRect(0, 0, TWW, TWH); grid();
    // 陸地陰影 → 陸地 → 國界 → 台灣
    const land = feats.filter(f => f.id !== '010');
    mg.save(); mg.shadowColor = 'rgba(30,60,100,.30)'; mg.shadowBlur = 16; mg.shadowOffsetY = 6;
    land.forEach(f => paint(f, LANDC)); mg.restore();
    land.forEach(f => paint(f, null, '#CFD9E6', 1.6));
    const tw = feats.find(f => f.id === '158'); if (tw) paint(tw, '#E8553E', '#C8432E', 1.6);
    // 城市標籤
    mg.textBaseline = 'middle';
    CITY.forEach(([n, lon, lat]) => {
      const [wx, wz] = LL(lon, lat); if (inBand(wx, wz)) return;
      const [x, y] = PX(wrapD(lon - TW[0]), lat);
      mg.fillStyle = '#16325C'; mg.beginPath(); mg.arc(x, y, 6, 0, 7); mg.fill();
      mg.font = '600 30px "PingFang TC","Microsoft JhengHei",sans-serif'; mg.fillStyle = 'rgba(22,50,92,.78)'; mg.fillText(n, x + 12, y);
    });
    { const [x, y] = PX(0, TW[1]); mg.font = '700 40px "PingFang TC","Microsoft JhengHei",sans-serif'; mg.fillStyle = '#C8432E'; mg.fillText('台灣', x + 26, y + 2); }
    fadeEdges();
    mapT.needsUpdate = true;
  }
  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json').then(r => r.json()).then(w => { if (window.topojson) drawWorld(w); }).catch(() => { });

  // 台灣：珊瑚色起點＋向外擴散的光圈
  const twDot = new THREE.Mesh(new THREE.CircleGeometry(3, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: lin('#E8553E') }));
  twDot.position.set(0, 0.12, 0); scene.add(twDot);
  const pulses = [0, 1].map(k => { const m = new THREE.Mesh(new THREE.RingGeometry(3, 3.6, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: lin('#E8553E'), transparent: true, depthWrite: false })); m.position.y = 0.1; m.userData.k = k * 0.5; scene.add(m); return m; });

  // 航線：從台灣飛往各城市的弧線（steps.js 傳入鏡頭位置，避開會擋在鏡頭前的航線）
  const flights = []; let arcM = null, plM = null, arcOn = 1, arcK = 1;
  function routes(cams) {
    arcM = new THREE.MeshBasicMaterial({ color: lin('#E8553E'), transparent: true, opacity: 0.5, depthWrite: false });
    plM = new THREE.MeshBasicMaterial({ color: lin('#E8553E'), transparent: true });
    const dotM2 = new THREE.MeshBasicMaterial({ color: lin('#E8553E') });
    CITY.forEach(([n, lon, lat], i) => {
      const [x, z] = LL(lon, lat), dist = Math.hypot(x, z), h = 6 + dist * 0.11;
      const curve = new THREE.QuadraticBezierCurve3(V(0, 0.2, 0), V(x / 2, h * 2, z / 2), V(x, 0.2, z));
      const pts = curve.getPoints(60);
      const blocks = cams.some(c => pts.some(p => Math.hypot(p.x - c.x, p.z - c.z) < 34 && p.y < c.y + 14 && p.y > 1.5));
      if (blocks) return;
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.4, 6), arcM); scene.add(tube);
      const pl = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 8), plM); scene.add(pl);
      flights.push({ curve, pl, sp: 0.06 + (i % 4) * 0.015, o: i * 0.37 });
    });
  }
  // 俯瞰頁（開場、結尾）航線清楚；講解頁淡到幾乎看不見，不干擾內容
  const setArcs = on => { arcOn = on ? 1 : 0; };
  const sunOff = V(60, 110, 70);
  function tickBg(t) {
    // 天空球、陽光跟著鏡頭走：場景變大後，每一站都有天空和影子
    sky.position.copy(cam.position);
    sun.target.position.copy(camS.f); sun.position.copy(camS.f).add(sunOff);
    // 空氣遠近：前景清楚，背後的地圖越遠越淡
    // 近裁切面跟著距離調整，遠景深度精度才夠，地面不會閃
    const nr = Math.min(8, Math.max(0.5, camS.d * 0.01)); if (Math.abs(cam.near - nr) > 0.05) { cam.near = nr; cam.updateProjectionMatrix(); }
    scene.fog.near = camS.d * 0.95; scene.fog.far = camS.d * 4 + 500;
    arcK += (arcOn - arcK) * 0.05; if (arcM) { arcM.opacity = 0.05 + arcK * 0.5; plM.opacity = 0.08 + arcK * 0.92; }
    pulses.forEach(m => { const k = (t * 0.35 + m.userData.k) % 1; m.scale.setScalar(1 + k * 5); m.material.opacity = 0.5 * (1 - k); });
    flights.forEach(f => { const k = (t * f.sp + f.o) % 1; f.curve.getPoint(k, f.pl.position); });
  }

  const clouds = [];

  /* ---------- 紙飛機 ---------- */
  function planeGeo() {
    const v = [0, 0, -3, -2.4, 0.15, 2, 0, 0.05, 1.6, 0, 0, -3, 0, 0.05, 1.6, 2.4, 0.15, 2, 0, 0, -3, 0, -0.9, 1.6, 0, 0.05, 1.6];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
  }
  const plane = new THREE.Mesh(planeGeo(), M.paper); plane.castShadow = true; plane.scale.setScalar(1.6); scene.add(plane);
  let planeMode = 'circle', planeT0 = 0;

  /* ---------- 大手機 ---------- */
  const phone = new THREE.Group(); scene.add(phone);
  const PW = 9, PH = 19, PD = 0.9;
  (function () {
    const g = new THREE.ExtrudeGeometry(rrShape(PW - 0.3, PH - 0.3, 1.45), { depth: PD - 0.3, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 4, curveSegments: 16 });
    g.translate(0, PH / 2, -(PD - 0.3) / 2);
    mesh(g, M.body, phone);
    const sg = new THREE.ShapeGeometry(rrShape(PW - 0.5, PH - 0.5, 1.25), 16); sg.translate(0, PH / 2, PD / 2 + 0.005);
    mesh(sg, M.glass, phone).castShadow = false;
    const cam2 = rbox(2.6, 0.25, 2.6, M.body, phone, -2.4, 0, 0, 0.7); cam2.rotation.x = -Math.PI / 2; cam2.position.set(-2.3, PH - 2.6, -PD / 2 - 0.02);
    [[PW / 2 + 0.05, PH - 5, 1.6], [-PW / 2 - 0.05, PH - 4.4, 1.1], [-PW / 2 - 0.05, PH - 6, 1.1]].forEach(([x, y, h]) => { const b = box(0.18, h, 0.35, M.body, phone, x, y - h / 2, 0); b.castShadow = false; });
  })();
  const scrEl = document.createElement('div'); SCR.mount(scrEl);
  const scr = new THREE.CSS3DObject(scrEl.firstChild);
  scr.scale.setScalar((PW - 0.62) / 384); scr.position.set(0, PH / 2, PD / 2 + 0.03); phone.add(scr);
  const ph = { p: V(), r: V(), s: 1, from: null, to: null };
  phone.traverse(o => { o.visible = false; });

  /* ---------- 道具系統（每一步要顯示的東西） ---------- */
  const PROPS = {};
  function prop(name, build, upd) {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    const pr = { g, v: 0, tgt: 0, t: 0, upd, mats: [], els: [], cs: [], on: false };
    build(g, pr);
    g.traverse(o => {
      if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; pr.mats.push(o.material); }
      if (o.userData.html) { pr.els.push(o.element); pr.cs.push(o); }
    });
    pr.cs.forEach(o => { o.visible = false; });
    PROPS[name] = pr; return pr;
  }

  /* ---------- 鏡頭 ---------- */
  const camS = { f: V(0, 9, 0), d: 60, az: 0, el: 12 }, camA = {}, camB = {};
  let camT = 1, camDur = 0.9;
  function camPos(s) {
    const a = s.az * D2R, e = s.el * D2R;
    return V(s.f.x + s.d * Math.cos(e) * Math.sin(a), s.f.y + s.d * Math.sin(e), s.f.z + s.d * Math.cos(e) * Math.cos(a));
  }
  const par = { x: 0, y: 0, tx: 0, ty: 0, dz: 0, dE: 0, drag: null };
  function applyCam() {
    const P = camPos({ f: camS.f, d: camS.d * (cam.aspect < 1.05 ? 1.25 : Math.max(1, (16 / 9) / cam.aspect)), az: camS.az + par.x * 3.5 + par.dz, el: Math.max(2, camS.el + par.y * 2 + par.dE) }), F = camS.f.clone();
    cam.position.copy(P);
    const asp = cam.aspect, halfH = camS.d * Math.tan(cam.fov / 2 * D2R), wide = asp > 1.05 && innerWidth > 900;
    const dir = F.clone().sub(P).normalize(), right = dir.clone().cross(V(0, 1, 0)).normalize(), up = right.clone().cross(dir).normalize();
    const look = F.clone();
    if (wide) look.addScaledVector(right, -halfH * asp * 0.24);
    else look.addScaledVector(up, halfH * 0.1);
    cam.lookAt(look);
  }

  /* ---------- 尺寸 ---------- */
  function size() {
    const w = innerWidth, h = innerHeight;
    if (R) R.setSize(w, h, false);
    C3.setSize(w, h); cam.aspect = w / h;
    cam.fov = w / h < 1 ? 46 : 34; cam.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();

  /* ---------- 步驟與介面 ---------- */
  let ST = [], cur = -1, onFrame = null;
  function go(i, instant) {
    i = clamp(i, 0, ST.length - 1) | 0; if (i === cur) return;
    const s = ST[i], dir = i > cur ? 1 : -1; cur = i;
    Object.assign(camA, { f: camS.f.clone(), d: camS.d, az: camS.az, el: camS.el });
    const c = s.cam;
    let az = c.az; while (az - camS.az > 180) az -= 360; while (az - camS.az < -180) az += 360;
    Object.assign(camB, { f: V(...c.f), d: c.d, az, el: c.el });
    camDur = s.dur || 0.9; camT = instant || RM ? 1 : 0;
    if (camT === 1) Object.assign(camS, { f: camB.f.clone(), d: camB.d, az: camB.az, el: camB.el });
    const pp = s.phone || {};
    ph.from = { p: ph.p.clone(), r: ph.r.clone(), s: ph.s };
    ph.to = { p: V(...(pp.p || [0, 0, 0])), r: V(...(pp.r || [-6, 0, 0])).multiplyScalar(D2R), s: pp.s || 1 };
    for (const k in PROPS) { const on = (s.show || []).includes(k); if (on && PROPS[k].tgt === 0) PROPS[k].t = 0; PROPS[k].tgt = on ? 1 : 0; PROPS[k].flat = !!s.recap; PROPS[k].on = null; }
    SCR.show(pp.screen || 'splash', pp.act);
    if (s.enter) s.enter(dir);
    if (s.plane) { planeMode = s.plane; planeT0 = clock; }
    hud(s);
    try { history.replaceState(null, '', '#' + s.id); } catch (e) { }
  }
  const next = () => { if (!tm.started && cur >= 0) startTimer(); go(cur + 1); }, prev = () => go(cur - 1);

  const panel = $('#panel');
  function hud(s) {
    panel.classList.add('swap');
    clearTimeout(hud.t);
    hud.t = setTimeout(() => {
      $('#p-ch').textContent = s.ch; $('#p-h').innerHTML = s.h; $('#p-b').innerHTML = s.b || '';
      $('#p-ask').innerHTML = s.ask ? s.ask.map(x => `<span>${x}</span>`).join('') : '';
      $('#p-src').textContent = s.src ? '資料來源：' + s.src : '';
      panel.classList.remove('swap');
    }, RM ? 0 : 260);
    if (hud.lastCh !== undefined && hud.lastCh !== s.chN && s.card !== false) {
      const c = $('#chap'), m = s.ch.split('、');
      c.innerHTML = m.length > 1 ? `<b>${m[0]}</b><span>${m.slice(1).join('、')}</span>` : `<span>${s.ch}</span>`;
      c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
    }
    hud.lastCh = s.chN;
    $('#ch').textContent = s.ch;
    $('#seg').textContent = `${cur + 1}／${ST.length}`;
    if (E.onStep) E.onStep(cur, s);
    document.querySelectorAll('#prog u').forEach((u, j) => { u.className = j < cur ? 'on' : j === cur ? 'cur' : ''; });
    document.querySelectorAll('#prog>div').forEach(d => d.classList.toggle('now', d.dataset.c === s.chN));
  }
  function buildProg() {
    const groups = [];
    ST.forEach((s, i) => { const g = groups[groups.length - 1]; if (g && g.c === s.chN) g.ix.push(i); else groups.push({ c: s.chN, ix: [i] }); });
    $('#prog').innerHTML = groups.map(g => `<div data-c="${g.c}" style="--n:${g.ix.length}"><span>${g.c}</span><i>${g.ix.map(i => `<u data-i="${i}" title="${ST[i].h.replace(/<[^>]+>/g, '')}"></u>`).join('')}</i></div>`).join('');
    document.querySelectorAll('#prog u').forEach(u => u.addEventListener('click', e => { e.stopPropagation(); go(+u.dataset.i); }));
  }

  /* ---------- 計時器：7:00 變黃、8:00 變紅 ---------- */
  const tm = { started: false, run: false, acc: 0, t0: 0 };
  const tEl = $('#timer');
  function startTimer() { tm.started = true; tm.run = true; tm.t0 = performance.now(); }
  function tSec() { return (tm.acc + (tm.run ? performance.now() - tm.t0 : 0)) / 1000; }
  function drawTimer() {
    const s = Math.floor(tSec());
    tEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    tEl.classList.toggle('warn', s >= 420 && s < 480); tEl.classList.toggle('over', s >= 480); tEl.classList.toggle('run', tm.run);
  }
  tEl.addEventListener('click', e => { e.stopPropagation(); if (tm.run) { tm.acc += performance.now() - tm.t0; tm.run = false; } else { tm.started = true; tm.run = true; tm.t0 = performance.now(); } });
  function resetTimer() { tm.acc = 0; tm.run = false; tm.started = false; drawTimer(); }

  function full() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { } }
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0); else if (k === 'End') go(ST.length - 1);
    else if (k === 'f' || k === 'F') full();
  });
  $('#bNext').onclick = e => { e.stopPropagation(); next(); };
  $('#bPrev').onclick = e => { e.stopPropagation(); prev(); };
  $('#bFull').onclick = e => { e.stopPropagation(); full(); };
  let down = null;
  addEventListener('pointermove', e => {
    par.tx = (e.clientX / innerWidth - 0.5) * 2; par.ty = (e.clientY / innerHeight - 0.5) * 2;
    if (down) { par.dz = clamp((down[0] - e.clientX) * 0.12, -50, 50); par.dE = clamp((e.clientY - down[1]) * 0.08, -12, 25); }
  });
  $('#gl').addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  addEventListener('pointerup', e => { if (down && e.target === $('#gl') && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) next(); down = null; });

  /* ---------- 主迴圈 ---------- */
  let clock = 0, last = performance.now();
  const tmpQ = new THREE.Quaternion();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
    // 鏡頭
    if (camT < 1) {
      camT = Math.min(1, camT + dt / camDur); const k = ease(camT);
      camS.f.lerpVectors(camA.f, camB.f, k); camS.d = lerp(camA.d, camB.d, k); camS.az = lerp(camA.az, camB.az, k);
      camS.el = lerp(camA.el, camB.el, k) + Math.sin(k * Math.PI) * (camB.arc || 0);
      if (E.camFn) E.camFn(k, camS);
    }
    par.x = lerp(par.x, RM ? 0 : par.tx, 0.04); par.y = lerp(par.y, RM ? 0 : par.ty, 0.04);
    if (!down) { par.dz = lerp(par.dz, 0, 0.06); par.dE = lerp(par.dE, 0, 0.06); }
    applyCam();
    if (onFrame) onFrame(dt, clock);
    // 手機姿勢
    if (ph.to) {
      const k = RM ? 1 : ease(Math.min(1, camT));
      ph.p.lerpVectors(ph.from.p, ph.to.p, k); ph.r.lerpVectors(ph.from.r, ph.to.r, k); ph.s = lerp(ph.from.s, ph.to.s, k);
      phone.position.copy(ph.p); phone.rotation.set(ph.r.x, ph.r.y, ph.r.z); phone.scale.setScalar(ph.s);
      phone.position.y += Math.sin(clock * 1.2) * 0.12;
    }
    // 道具淡入淡出
    for (const k in PROPS) {
      const p = PROPS[k];
      const sp = RM ? 1 : dt / 0.5;
      p.v = p.tgt ? Math.min(1, p.v + sp) : Math.max(0, p.v - sp * 1.6);
      p.t += dt;
      const vis = p.v > 0.005; p.g.visible = vis;
      if (vis !== p.on) { p.on = vis; p.cs.forEach(o => { o.visible = vis && !p.flat; }); }
      if (!vis) continue;
      const a = eout(p.v);
      p.mats.forEach(m => { m.opacity = a; m.depthWrite = a > 0.98; });
      p.els.forEach(e => { e.style.opacity = a; });
      if (p.upd) p.upd(p, p.t, a, clock);
    }
    // 看向鏡頭的標籤
    scene.traverse(o => { if (o.userData.bb && o.visible) { o.parent.getWorldQuaternion(tmpQ); o.quaternion.copy(tmpQ.invert().multiply(cam.quaternion)); } });
    // 雲、飛機
    planeUpd();
    drawTimer();
    if (R) R.render(scene, cam);
    C3.render(scene, cam);
  }
  function loop(t) { frame(t); requestAnimationFrame(loop); }
  function planeUpd() {
    const t = clock - planeT0;
    if (planeMode === 'takeoff') {
      // 從手機頂端起飛，畫一道弧線飛向天空
      const k = Math.min(1, t / 4.5), e = ease(k);
      const P = V(lerp(2, 70, e), lerp(PH + 3, 70, e) + Math.sin(e * Math.PI) * 18, lerp(4, -60, e));
      const P2 = V(lerp(2, 70, Math.min(1, e + 0.01)), lerp(PH + 3, 70, Math.min(1, e + 0.01)) + Math.sin(Math.min(1, e + 0.01) * Math.PI) * 18, lerp(4, -60, Math.min(1, e + 0.01)));
      plane.position.copy(P); plane.lookAt(P2); plane.rotateY(Math.PI); plane.rotateZ(-0.25);
      if (k >= 1) { planeMode = 'circle'; planeT0 = clock; }
      return;
    }
    const a = t * 0.16, r = 70;
    const P = V(Math.cos(a) * r, 46 + Math.sin(t * 0.5) * 4, Math.sin(a) * r - 20);
    const P2 = V(Math.cos(a + 0.02) * r, 46 + Math.sin((t + 0.12) * 0.5) * 4, Math.sin(a + 0.02) * r - 20);
    plane.position.copy(P); plane.lookAt(P2); plane.rotateY(Math.PI); plane.rotateZ(0.35);
  }

  function start(steps, frameFn) {
    onFrame = frameFn || null;
    ST = steps; buildProg();
    const id = (location.hash || '').slice(1), j = Math.max(0, ST.findIndex(s => s.id === id));
    // 開場：鏡頭從雲端降下
    Object.assign(camS, { f: V(...steps[0].cam.f).add(V(0, 20, 0)), d: 1300, az: 20, el: 72 });
    ph.p.set(0, 0, 0); ph.r.set(-6 * D2R, 0, 0);
    go(j);
    if (j === 0) { camDur = 3.6; camB.arc = 0; }
    requestAnimationFrame(t => { last = t; loop(t); });
    const done = () => $('#load').classList.add('out');
    (document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(done);
    addEventListener('hashchange', () => { const k = ST.findIndex(s => s.id === location.hash.slice(1)); if (k >= 0) go(k); });
  }

  // 測試用：快轉時間（背景分頁時 requestAnimationFrame 會被節流）
  function _adv(sec) { const n = Math.ceil(sec / 0.05); for (let i = 0; i < n; i++) { last = performance.now() - 50; frame(performance.now()); } }

  return { routes, tickBg, setArcs, sunOff, clouds, sun, hemi, skyU: sky.material.uniforms, get steps() { return ST; }, V, M, std, tint, lin, rbox, box, cyl, mesh, html, cv, tex, rrShape, prop, PROPS, start, go, next, prev, ease, eout, clamp, lerp, D2R, scene, phone, PH, PW, PD, _adv, get cur() { return cur; }, cam };
})();
