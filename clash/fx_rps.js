// 큰 글자를 작은 캔버스에 한 번만 그려 두고 다음부터는 크기만 바꿔 붙인다(clash의 fx_*.js가 함께 쓴다).
// TYPE.put(c, 글자, 크기, o): 지금 붓 자리에 붙인다. o = { col 채움(없으면 테두리만), lw 테두리 굵기(크기의 몇 배), ink 테두리 색, sh [dx, dy] 테두리 색 그림자, sh2 [dx, dy] 테두리까지 두른 그림자, al 'center'|'left', top 그림의 또렷함을 정할 크기(커졌다 작아졌다 할 때는 다 커졌을 때의 크기를 준다) }
const TYPE = (() => {
  const INK = '#1A2140', { ceil, max, min, hypot } = Math, FONT = s => `${s}px Jua,"Malgun Gothic",sans-serif`, STEPS = [48, 68, 96, 136, 192, 216, 272, 304, 384], MANY = 90, ROOM = 5e6; // STEPS: 그려 두는 글자 크기(화면 점), ROOM: 기억해 둘 점의 수(약 20MB)
  let box = new Map(), room = 0, ver = 0, wide = new Map(); const pen = document.createElement('canvas').getContext('2d');
  const drop = k => { const g = box.get(k); box.delete(k); if (!g.keep) room -= g.cv.width * g.cv.height; g.cv.width = g.cv.height = 0; };   // 사파리는 크기를 0으로 해야 바로 비운다
  const clear = () => { for (const k of [...box.keys()]) drop(k); wide.clear(); ver++; };
  document.fonts?.addEventListener('loadingdone', clear);   // 글꼴이 오기 전에 그린 것은 버린다
  const name = (s, o) => `${s}|${o.col || ''}|${(o.lw || 0).toFixed(2)}|${o.ink || INK}|${o.sh || ''}|${o.sh2 || ''}|${o.al || ''}|`;
  function make(s, P, o) {
    pen.font = FONT(P); pen.textAlign = o.al || 'center'; pen.textBaseline = 'middle'; const m = pen.measureText(s), lw = (o.lw || 0) * P, S = o.sh2 || o.sh || [0, 0], q = lw / 2 + 3, l = ceil((m.actualBoundingBoxLeft ?? m.width / 2) + q), t = ceil((m.actualBoundingBoxAscent ?? P * .6) + q);
    const cv = document.createElement('canvas'); cv.width = max(1, l + ceil((m.actualBoundingBoxRight ?? m.width / 2) + q + S[0] * P)); cv.height = max(1, t + ceil((m.actualBoundingBoxDescent ?? P * .6) + q + S[1] * P)); const g = cv.getContext('2d');
    g.font = FONT(P); g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = o.ink || INK; g.translate(l, t); if (lw) g.strokeText(s, 0, 0); if (o.sh2) g.strokeText(s, S[0] * P, S[1] * P); if (o.sh) { g.fillStyle = o.ink || INK; g.fillText(s, S[0] * P, S[1] * P); } if (o.col) { g.fillStyle = o.col; g.fillText(s, 0, 0); }
    return { cv, P, l, t };
  }
  // need 크기로 보여도 흐리지 않은 그림. 이미 있는 더 큰 그림이 세 배 안이면 그것을 쓴다
  function get(s, need, o, keep) {
    const n = name(s, o); let i = STEPS.findIndex(p => p >= need * .98); if (i < 0) i = STEPS.length - 1; for (let j = i; j < STEPS.length && (j === i || STEPS[j] < need * 3); j++) { const k = n + STEPS[j], g = box.get(k); if (g) { if (!g.keep) { box.delete(k); box.set(k, g); } return g; } }
    const k = n + STEPS[i], g = make(s, STEPS[i], o), a = g.cv.width * g.cv.height; g.keep = keep; box.set(k, g); if (!keep) { room += a; if (room > ROOM || box.size > MANY) for (const [q, v] of box) { if (room <= ROOM && box.size <= MANY) break; if (!v.keep && v !== g) drop(q); } } return g;
  }
  function put(c, s, size, o) { const m = c.getTransform(), z = max(hypot(m.a, m.b), hypot(m.c, m.d)), g = get(s, z * (o.top || size), o), k = size / g.P; c.drawImage(g.cv, -g.l * k, -g.t * k, g.cv.width * k, g.cv.height * k); }
  const width = s => { let w = wide.get(s); if (w === undefined) { if (wide.size > 400) wide.clear(); pen.font = FONT(100); wide.set(s, w = pen.measureText(s).width / 100); } return w; };   // 크기 1일 때의 글자 폭
  return { put, width, warm: (s, need, o) => get(s, need, o, true), clear, get ver() { return ver; }, get stat() { let a = 0; for (const g of box.values()) a += g.cv.width * g.cv.height; return { n: box.size, mb: a * 4 / 1048576 }; } };
})();

// 장수와 대장이 부딪칠 때의 가위바위보 화면. 그림은 넘겨받은 값만으로 정해진다(상태 저장·난수·시계 없음).
// FXR.draw(c, t, a): a.phase 'pick'(고를 때까지 되풀이) → 'show'(1.3초) → 'end'(1.3초)
// c.edge가 -1이나 1이면 화면 양옆을 채울 맨 끝 줄만 쓰는 붓이다(view.js의 wide). 끝에 닿지 않는 글자와 번쩍, 끝에서 먼 손은 건너뛴다
// FXR.hand(c, kind, x, y, s, o): 통통한 손 하나. kind 0 가위, 1 바위, 2 보. (x, y)는 가운데, s는 소매까지 넣은 키. o = { sleeve, cuff, flip, glow, rot }
const FXR = (() => {
  // ───────────────────────── 색과 셈, 그리기 도우미 (fx_hero.js에서 옮겨 적음)
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', SKY = '#8CEAF4', AQUA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF', GOLD = '#FFC42E', AMBER = '#E8901A', LEMON = '#FFF0A0',
    RED = '#E8305A', WINE = '#A9173F', FIRE = '#FF7A1F', FLAG = '#E44036', IRON2 = '#A9AFBD', CREAM = '#FFF3DC', SKIN = '#FFC98F', SKIN2 = '#E2935A', SKIN3 = '#FFEBCF';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, floor, hypot, round, exp } = Math, W = 960, H = 540;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a)), md = (v, m) => ((v % m) + m) % m;
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, io = k => k * k * (3 - 2 * k), back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const boing = (t, f = 22, d = 7) => t <= 0 ? 0 : sin(t * f) * exp(-t * d); // 용수철처럼 떨다 멎는다
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); }, has = i => !!(i && i.naturalWidth);
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); }, fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const line = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); }, poly = (c, p) => { line(c, p); c.closePath(); };
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const oval = (c, x, y, rx, ry, col, w = 0, rot = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, 0), max(ry, 0), rot, 0, TAU); if (w) ink(c, w * 2); if (col) fill(c, col); };
  const batch = (c, list, col, w = 3) => { if (!list.length) return; c.beginPath(); for (const p of list) poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const dots = (c, list, col, w = 2.5) => { if (!list.length) return; for (const [d, s] of w ? [[w, INK], [0, col]] : [[0, col]]) { c.beginPath(); for (const [x, y, r] of list) if (r > .6) { c.moveTo(x + r + d, y); c.arc(x, y, r + d, 0, TAU); } fill(c, s); } };
  const spin = (x, y, pts, a, s = 1) => { const C = cos(a) * s, S = sin(a) * s; return pts.map(p => [x + p[0] * C - p[1] * S, y + p[0] * S + p[1] * C]); };
  const starPts = (x, y, r, n, inner, rot = 0) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * inner : r; o.push([x + cos(a) * q, y + sin(a) * q]); } return o; };
  const spiky = (x, y, r, n, sd, inner = .48, wide = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = i * PI / n + R(sd) * 3, q = i % 2 ? r * inner : r * (.72 + .45 * R(sd + i)); o.push([x + cos(a) * q * wide, y + sin(a) * q]); } return o; };
  const word = (c, s, x, y, size, col, rot = 0, top = 0) => { if (size < 4 || c.edge) return; c.save(); c.translate(x, y); c.rotate(rot); TYPE.put(c, s, size, { col, lw: .2, sh: SH, top }); c.restore(); }, SH = [.03, .06], EDGE = { lw: .21, sh2: [.02, .07] };
  // 글자마다 따로 움직이는 큰 글씨. fn(i) → { dy, k(크기), rot, col }
  function letters(c, s, x, y, size, fn, top = size) {
    if (c.edge) return; c.save(); const L = [...s], ws = L.map(q => size * (q === ' ' ? .3 : TYPE.width(q) * 1.02)), all = ws.reduce((a, b) => a + b, 0);
    for (const pass of [0, 1]) { let X = x - all / 2; L.forEach((q, i) => { const px = X + ws[i] / 2, f = fn(i) || {}, k = f.k === undefined ? 1 : f.k; X += ws[i]; if (q === ' ' || k < .04) return; c.save(); c.translate(px + (f.dx || 0), y + (f.dy || 0)); c.rotate(f.rot || 0); c.scale(k, k); TYPE.put(c, q, size, pass ? { col: f.col || GOLD, top: top / k } : { ...EDGE, top: top / k }); c.restore(); }); } c.restore();
  }
  const minis = new WeakMap(); // 한 색으로 물들인 그림(그림마다 한 번만 만든다. 결과는 늘 같다)
  function mini(im, h, col) {
    let m = minis.get(im); if (!m) minis.set(im, m = {}); const k = h + col; if (m[k]) return m[k];
    const o = document.createElement('canvas'), s = h / im.naturalHeight; o.height = h; o.width = max(1, round(im.naturalWidth * s)); const x = o.getContext('2d'); x.drawImage(im, 0, 0, o.width, o.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); return m[k] = o;
  }
  const dark = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return /^#[0-9a-f]{6}$/i.test(h) ? `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})` : h; }; // k<0 어둡게, k>0 밝게
  // 맞은 자리의 번쩍
  function bang(c, x, y, r, t, col, sd = 0, D = .3) {
    const k = t / D; if (k < 0 || k >= 1 || c.edge) return; const g = (t < .05 ? .85 + 5 * t : 1.1) * (1 - inC(k)), L = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R(sd + i) * .5, r0 = r * (.62 + outC(k)), r1 = r0 + r * (.7 + .6 * R(i + sd + 3)) * (1 - k), w = r * .09 * (1 - k * .7), m = mix(r0, r1, .35); L.push(spin(x, y, [[r0, 0], [m, -w], [r1, 0], [m, w]], a)); } batch(c, L, col[1], 2.6);
    shape(c, spiky(x, y, r * g, 9, sd), col[0], 4); shape(c, spiky(x, y, r * g * .74, 9, sd), col[1], 0); shape(c, spiky(x, y, r * g * .46, 9, sd), WHITE, 0);
  }
  function sweat(c, x, y, s, rot = 0) { if (s < 2) return; c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, -s * 1.25); c.quadraticCurveTo(s * .95, 0, s * .62, s * .5); c.quadraticCurveTo(0, s * 1.15, -s * .62, s * .5); c.quadraticCurveTo(-s * .95, 0, 0, -s * 1.25); c.closePath(); ink(c, 7); fill(c, AQUA); oval(c, -s * .22, s * .3, s * .16, s * .3, WHITE, 0, .3); c.restore(); }
  const dizzy = (c, x, y, r, t, k) => { const B = []; for (let i = 0; i < 5; i++) { const a = t * 6 + i / 5 * TAU; B.push(starPts(x + cos(a) * r, y + sin(a) * r * .28, (11 + 4 * sin(a)) * k, 5, .48, a)); } batch(c, B, GOLD, 3); }; // 머리 위를 도는 별

  // ───────────────────────── 손
  // 똑바로 선 오른손(손바닥 쪽, 엄지는 오른쪽)을 키 100칸으로 그린다. 손가락 = [뿌리, 휘는 점, 끝, 굵기]
  // o에 더 넣을 수 있는 것: arm(소매를 아래로 더 길게), open(1 벌림, 0 오므림), limp(손끝이 축 늘어짐), sx·sy(찌부러짐), part('back' 손바닥만, 'front' 감싸 쥔 손가락만)
  const ray = (x, y, deg, len, w, limp, side) => { const a = deg * PI / 180, b = a + side * limp * 1.5, m = len * .55, mx = x + sin(a) * m, my = y - cos(a) * m; return [x, y, mx + sin(a) * limp * 5, my - cos(a) * limp * 5, mx + sin(b) * (len - m), my - cos(b) * (len - m), w]; };
  function hand(c, kind, x, y, s, o = {}) {
    if (!(s > 4)) return; const u = s / 100, rot = o.rot || 0, f = o.flip ? -1 : 1, lw = cl(s * .021 + 1, 2.1, 5) / u, op = o.open === undefined ? 1 : o.open, lp = o.limp || 0, sl = o.sleeve || BLUE, cf = o.cuff || CREAM, arm = o.arm || 0;
    const lx = (-.5 * cos(rot) - .86 * sin(rot)) * f, ly = .5 * sin(rot) - .86 * cos(rot), sd = lx > 0 ? -1 : 1; // 빛은 늘 화면 왼쪽 위에서
    const tube = (p, w, col, k = 0) => { c.beginPath(); c.moveTo(p[0] + lx * k, p[1] + ly * k); c.quadraticCurveTo(p[2] + lx * k, p[3] + ly * k, p[4] + lx * k, p[5] + ly * k); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    const shine = p => { const q = v => [(1 - v) ** 2 * p[0] + 2 * v * (1 - v) * p[2] + v * v * p[4] + lx * p[6] * .24, (1 - v) ** 2 * p[1] + 2 * v * (1 - v) * p[3] + v * v * p[5] + ly * p[6] * .24], a = q(.62), b = q(.92); c.beginPath(); line(c, [a, b]); ink(c, p[6] * .2, SKIN3); };
    const lit = p => tube(p, p[6] * .74, SKIN, p[6] * .12), one = p => { tube(p, p[6] + lw * 1.8, INK); tube(p, p[6], SKIN2); lit(p); shine(p); }; // 저마다 테를 두른 손가락
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(u * f * (o.sx || 1), u * (o.sy || 1));
    if (o.part === 'front') { for (const p of [[-23, -47, -28, -34, -19, -21, 14], [-9, -51, -12, -34, -7, -18, 15], [7, -51, 7, -34, 7, -17, 15], [22, -47, 27, -34, 20, -20, 15]]) one(p); one([29, 6, 36, -8, 14, -8, 16]); c.restore(); return; }
    const big = 1.2, G = (a, b) => [a * big, 28 + (b - 28) * big], T = (...p) => [...G(p[0], p[1]), ...G(p[2], p[3]), ...G(p[4], p[5]), p[6] * big];
    let F, P, K = []; // F 펴진 손가락(손바닥과 한 덩어리), P 손바닥, K 접은 손가락
    if (kind === 2) { const a = d => d * (.35 + .65 * op); F = [ray(-11, 6, a(-57), 37, 14.8, lp, -1), ray(-6, 0, a(-26), 43, 16, lp, -1), ray(1, -2, a(3), 43, 16.4, lp, 1), ray(8, 0, a(32), 42, 16, lp, 1), ray(12, 13, a(75), 32, 17.5, lp, 1)]; P = [0, 11, 21, 20]; }
    else if (kind === 0) { F = [ray(10, 5, 2 + 23 * op, 46, 18, lp, 1), ray(-3, 5, -2 - 15 * op, 50, 18, lp, -1)]; P = [-2, 14, 25, 20]; K = [[-23, 6, -26, 14, -18, 20, 12.5], [-12.5, 3, -15, 13, -9, 20, 13.5], [18, 12, 15, 28, -10, 21, 14.5]]; }
    else { F = []; P = [0, 28 - 18 * big, 28 * big, 21 * big]; K = [T(-19, -9, -22, 0, -17, 8, 13.6), T(-6.8, -14, -9, -2, -6, 10, 14.6), T(6.4, -15, 7, -2, 6, 11, 14.8), T(19, -11, 22, -2, 18, 10, 14.4), T(25, 10, 21, 25, -6, 18, 15.6)]; }
    const wrist = [0, 20, 0, 28, 0, 36, 25], hem = 50 + arm, h1 = arm ? 21 - min(5, arm * .04) : 25, S = [[-20, 35], [20, 35], [h1, hem], [-h1, hem]], all = [...F, wrist];
    const cuff = q => { c.beginPath(); c.moveTo(-22, 30 - q); c.quadraticCurveTo(0, 33 - q, 22, 30 - q); c.quadraticCurveTo(26 + q, 36, 22.5, 42 + q); c.quadraticCurveTo(0, 45 + q, -22.5, 42 + q); c.quadraticCurveTo(-26 - q, 36, -22, 30 - q); c.closePath(); };
    if (o.glow) { const g = 2 * lw + 13, col = typeof o.glow === 'string' ? o.glow : GOLD; for (const [q, k] of [[g + 2.4 * lw, INK], [g, col]]) { for (const p of all) tube(p, p[6] + q, k); for (const p of K) tube(p, p[6] + q, k); c.beginPath(); c.ellipse(P[0], P[1], P[2], P[3], 0, 0, TAU); ink(c, q, k); c.beginPath(); poly(c, S); ink(c, q, k); cuff(0); ink(c, q, k); } }
    for (const p of all) tube(p, p[6] + 2 * lw, INK); c.beginPath(); c.ellipse(P[0], P[1], P[2], P[3], 0, 0, TAU); ink(c, 2 * lw); fill(c, SKIN2); for (const p of all) tube(p, p[6], SKIN2);
    c.beginPath(); c.ellipse(P[0] + lx * 2.2, P[1] + ly * 2.2, P[2] * .88, P[3] * .88, 0, 0, TAU); fill(c, SKIN); for (const p of all) lit(p); for (const p of F) shine(p);
    if (kind === 2) { c.beginPath(); c.moveTo(12, 1); c.quadraticCurveTo(0, 4, -13, 10); c.moveTo(13, 5); c.quadraticCurveTo(1, 10, 2, 23); ink(c, lw * .8, SKIN2); } // 손금
    for (const p of K) one(p);
    // 소매와 끝동
    c.beginPath(); c.moveTo(-20, 35); c.lineTo(20, 35); c.lineTo(h1, hem); c.quadraticCurveTo(0, hem + 4, -h1, hem); c.closePath(); ink(c, 2 * lw); fill(c, sl); shape(c, [[sd * 7, 38], [sd * 19.6, 38], [sd * (h1 - .4), hem], [sd * h1 * .4, hem + 1]], dark(sl, -.28), 0); shape(c, [[-sd * 14, 40], [-sd * 10, 40], [-sd * h1 * .52, hem - 2], [-sd * h1 * .7, hem - 2]], dark(sl, .3), 0);
    if (arm > 30) { c.beginPath(); for (let i = 0; i < min(5, arm / 34); i++) { const Y = 58 + i * 30; c.moveTo(-sd * 17, Y); c.quadraticCurveTo(-sd * 6, Y + 8, sd * 3, Y + 5); } ink(c, lw * .8, dark(sl, -.45)); }
    cuff(0); ink(c, 2 * lw); fill(c, cf); c.beginPath(); c.moveTo(sd * 8, 31.6); c.lineTo(sd * 22, 30); c.quadraticCurveTo(sd * 26, 36, sd * 22.5, 42); c.lineTo(sd * 8, 43.6); c.closePath(); fill(c, dark(cf, -.2)); c.restore();
  }

  // ───────────────────────── 장수와 대장: 눈 자리, 그림 키, 놓을 자리, 색(바탕, 그늘, 밝은 결, 테), 소매, 끝동
  const HERO = {
    yi: { eye: [.55, .475], h: 410, y: 212, c: [BLUE, NAVY, '#4C8CF2', GOLD], sl: '#33427F', cf: CREAM },
    eo: { eye: [.484, .449], h: 370, y: 214, c: ['#149A8E', '#0C6A70', '#3CC7B6', GOLD], sl: '#1BAA94', cf: CREAM },
    na: { eye: [.433, .43], h: 370, y: 212, c: ['#B4713A', '#7E4A25', '#D2924F', '#E4E8F0'], sl: '#F2EEE4', cf: '#D7D2C8' },
    gwak: { eye: [.38, .345], h: 440, y: 200, c: [RED, WINE, '#FF5C80', '#FFF3E6'], sl: '#F0486E', cf: WHITE },
    gwon: { eye: [.445, .47], h: 410, y: 214, c: ['#33488F', '#1F2F66', '#5B77C9', GOLD], sl: '#3B4C93', cf: CREAM },
    samyeong: { eye: [.42, .475], h: 370, y: 218, c: ['#6CCBEA', '#3796C4', '#B5ECFA', '#F4FBFF'], sl: '#A29DAE', cf: WHITE },
    jeongun: { eye: [0.485, 0.43], eyes: [[0.485, 0.43], [0.45, 0.42], [0.43, 0.49]], h: 410, y: 212, c: ['#3FA9E8', '#1F6FB4', '#7CCBF6', GOLD], sl: '#3FA9E8', cf: CREAM },
    gwonjun: { eye: [0.56, 0.53], eyes: [[0.56, 0.53], [0.545, 0.54], [0.52, 0.54]], h: 400, y: 214, c: ['#7A5BD0', '#4B338F', '#A48BEA', GOLD], sl: '#7A5BD0', cf: WHITE, as: 'gwon' },
    jeonggeol: { eye: [0.415, 0.45], eyes: [[0.415, 0.45], [0.435, 0.475], [0.415, 0.63]], h: 390, y: 216, c: ['#E0A63A', '#A56F1C', '#F6CB6E', '#FFF3E6'], sl: '#E0A63A', cf: CREAM, as: 'gwon' },
    simin: { eye: [0.325, 0.465], eyes: [[0.325, 0.465], [0.305, 0.5], [0.285, 0.63]], h: 410, y: 214, c: ['#1FA77A', '#116B50', '#58CFA6', GOLD], sl: '#1FA77A', cf: CREAM },
    deok: { eye: [0.52, 0.31], eyes: [[0.52, 0.31], [0.56, 0.355], [0.535, 0.36]], h: 390, y: 214, c: ['#F08A2C', '#B4561A', '#FFB262', '#FFF3E6'], sl: '#F2B98A', cf: '#7E4A25', as: 'gwak' },
    munbu: { eye: [0.5, 0.47], eyes: [[0.5, 0.47], [0.55, 0.52], [0.53, 0.59]], h: 400, y: 214, c: ['#2F6FE0', '#1D479C', '#6C9FF5', '#FFF3E6'], sl: '#FFFFFF', cf: WHITE, as: 'gwak' },
    heojun: { eye: [0.41, 0.475], eyes: [[0.41, 0.475], [0.385, 0.54], [0.405, 0.58]], h: 400, y: 214, c: ['#8CC63F', '#5C9129', '#C3EC7A', GOLD], sl: '#8CC63F', cf: WHITE, as: 'gwon' }
  };
  const BOSS = {
    waki: { eye: [.7, .39], h: 540, y: 212, c: ['#D8352F', '#A31F29', '#F2604C', GOLD], sl: '#EE4A40', cf: GOLD },
    kuroda: { eye: [.6, .5], h: 350, y: 228, c: ['#C9563A', '#97362A', '#E77B52', GOLD], sl: '#48445F', cf: GOLD },
    todo: { eye: [.71, .375], h: 540, y: 208, c: ['#E2607F', '#B23C62', '#F78FA4', '#FFF3E6'], sl: '#2F4090', cf: FLAG },
    kuki: { eye: [.67, .4], h: 540, y: 212, c: ['#8157AB', '#593982', '#A67FCC', '#D9DCE6'], sl: '#565B70', cf: IRON2 },
    kato: { eye: [.62, .477], h: 350, y: 220, c: ['#EFA42B', '#C47615', '#FFC65A', '#FFF3E6'], sl: '#2F62D9', cf: GOLD },
    hide: { eye: [.45, .47], h: 350, y: 220, c: ['#9A2458', '#6B143F', '#C4447C', GOLD], sl: '#F0B92F', cf: FLAG },
    // 새 여섯 명. eyes: 단계마다 그림 속 눈 자리가 다르다
    kuru: { eye: [.655, .375], eyes: [[.655, .375], [.65, .41], [.63, .465]], h: 400, y: 212, c: ['#EF6A3C', '#B23F22', '#FF9A6B', '#FFF3E6'], sl: '#2C3566', cf: '#E0B070' },
    shima: { eye: [.6, .385], eyes: [[.6, .385], [.595, .39], [.5, .485]], h: 400, y: 214, c: ['#D98A3A', '#9A5A20', '#F6C27A', '#FFF3E0'], sl: '#3A3646', cf: '#FFF3E0' },
    kame: { eye: [.575, .255], eyes: [[.575, .255], [.6, .265], [.55, .31]], h: 480, y: 205, c: ['#6B45A8', '#432A72', '#9A76D6', GOLD], sl: '#3A4032', cf: GOLD },
    koni: { eye: [.525, .48], eyes: [[.525, .48], [.51, .555], [.51, .6]], h: 330, y: 226, c: ['#7A3F9A', '#4F2468', '#A872C8', GOLD], sl: '#5A2C78', cf: GOLD },
    uki: { eye: [.617, .475], eyes: [[.617, .475], [.613, .575], [.63, .615]], h: 340, y: 228, c: ['#E0344E', '#9E1C38', '#FF7384', GOLD], sl: '#C22743', cf: '#FFF8EE' },
    tachi: { eye: [.565, .57], eyes: [[.565, .57], [.545, .6], [.58, .625]], h: 310, y: 238, c: ['#F5941E', '#B9600F', '#FFC064', '#FFF3E6'], sl: '#2B2F52', cf: '#F5941E' }
  };
  const heroOf = (id, lv) => { const l = HERO[id] || HERO.yi, e = l.eyes?.[(lv || 1) - 1]; return e ? { ...l, eye: e } : l; }, bossOf = (id, lv) => { const l = BOSS[id] || BOSS.waki, e = l.eyes?.[(lv || 1) - 1]; return e ? { ...l, eye: e } : l; };

  // 우리 장수 판의 무늬: 도안의 옷과 소품에서 따왔다
  function weaveH(c, id, C, x0, y0, x1, y1, mv) {
    id = HERO[id]?.as || id;
    const w = x1 - x0, h = y1 - y0;
    if (id === 'eo') { const r = 25, o = md(-mv, r * 2); c.beginPath(); for (let j = 0; j * r * .82 < h + r; j++) for (let x = x0 - r * 2 + o + (j % 2 ? r : 0); x < x1 + r; x += r * 2) { const y = y0 + j * r * .82 - r; c.moveTo(x + r, y); c.arc(x, y, r, 0, PI); } ink(c, 4.5, C[1]); } // 물고기 비늘
    else if (id === 'na') { for (let j = 0; j * 21 < h + 20; j++) { c.beginPath(); for (let i = 0; i <= 20; i++) { const x = x0 + w * i / 20, y = y0 + j * 21 + 5 * sin((x + mv) * .012 + j * 1.9) + 9 * R(j); i ? c.lineTo(x, y) : c.moveTo(x, y); } ink(c, j % 2 ? 5 : 3, j % 3 ? C[1] : C[2]); } const N = []; for (let i = 0; i < w / 120 + 1; i++) { const x = x0 + md(i * 120 - mv, w + 120) - 20; N.push([x, y0 + 34 + 8 * (i % 2), 7], [x + 10, y1 - 30, 7]); } dots(c, N, IRON2, 3); } // 나뭇결과 쇠못
    else if (id === 'gwak') { const A = []; for (let i = 0; i < 9; i++) { const X = x0 + md(R(i + 2) * w * 1.3 - mv * 1.7, w + 420) - 130, y = y0 + h * (.06 + .88 * (i * .37 % 1)), l = 190 + 130 * R(i + 5), q = 8 + 9 * R(i + 9), P = [], Q = []; for (let j = 0; j < 9; j++) { const v = j / 8, yy = y + 12 * sin(j * .5 + i), ww = q * (.25 + .9 * sin(PI * min(1, v * .9 + .08))); P.push([X + l * v, yy - ww]); Q.push([X + l * v, yy + ww]); } A.push(P.concat(Q.reverse())); } batch(c, A.slice(0, 6), C[1], 0); batch(c, A.slice(6), C[2], 0); } // 휘날리는 옷자락
    else if (id === 'gwon') { const A = [], B = [], D = []; for (let i = 0; i < 12; i++) { const X = x0 + md(R(i + 1) * w * 1.2 - mv * 2.2, w + 300) - 60, y = y0 + h * (i + .5) / 12; A.push([[X, y], [X + 26, y - 10], [X + 26, y + 10]]); B.push([[X + 26, y - 3], [X + 92, y - 3], [X + 92, y + 3], [X + 26, y + 3]]); for (let j = 0; j < 4; j++) D.push([X + 104 + j * 19, y + 3 * sin(j * 2 + i), 7 + j * 1.6]); } dots(c, D, C[2], 0); batch(c, B, '#C98A4C', 0); batch(c, A, IRON2, 0); } // 신기전
    else if (id === 'samyeong') { const A = [], B = []; for (let i = 0; i < w / 40 + 3; i++) { const x = x0 + md(i * 40 - mv, w + 190) - 90, y = y0 + h * R(i + 3), s = 24 + 40 * R(i + 8); (i % 2 ? A : B).push([[x, y - s], [x + s * .7, y - s * .1], [x + s * .2, y + s], [x - s * .6, y + s * .2]]); } batch(c, A, C[2], 0); batch(c, B, C[1], 0); } // 얼음 조각
    else { const N = [], s = 48, o = md(-mv, s * 2); for (let j = 0; j * s * .82 < h + s; j++) for (let x = x0 - s * 2 + o + (j % 2 ? s / 2 : 0); x < x1 + s; x += s) N.push([x, y0 + 12 + j * s * .82, 7]); dots(c, N, GOLD, 3); dots(c, N.map(p => [p[0] - 1.8, p[1] - 2.2, 2.6]), LEMON, 0); } // 두정갑의 금 못
  }
  // 대장 판의 무늬: 부채, 뿔, 떡, 밧줄, 호랑이 줄무늬, 금빛 잎(가문 문장과 햇살 무늬는 쓰지 않는다)
  function weaveB(c, id, C, x0, y0, x1, y1, mv) {
    const w = x1 - x0, h = y1 - y0, put = (n, f) => { for (let i = 0; i < n; i++) { const j = i % 4, x = x0 + md(floor(i / 4) * 118 + (j % 2) * 59 + mv, w + 160) - 80; f(x, y0 + h * (j + .5) / 4, i); } }, N = 4 * Math.ceil((w + 160) / 118), A = [], B = [];
    if (id === 'kuroda') { put(N, (x, y, i) => { const P = [], Q = [], d = i % 2 ? 1 : -1; for (let j = 0; j <= 8; j++) { const v = j / 8, a = PI * (.05 + .75 * v), r = 30, ww = 11 * (1 - v); P.push([x + d * cos(a) * (r + ww) * .8, y - sin(a) * (r + ww) + 14]); Q.push([x + d * cos(a) * (r - ww) * .8, y - sin(a) * (r - ww) + 14]); } (i % 3 ? A : B).push(P.concat(Q.reverse())); }); batch(c, A, C[1], 0); batch(c, B, C[2], 0); }
    else if (id === 'todo') { put(N, (x, y, i) => (i % 3 ? A : B).push([x, y, 15 + 9 * R(i)])); dots(c, A, C[2], 0); dots(c, B, '#FFF6EA', 0); dots(c, B.map(p => [p[0] - p[2] * .2, p[1] + p[2] * .42, p[2] * .3]), '#F7C6C9', 0); }
    else if (id === 'kuki') for (let j = 0; j < 5; j++) { const P = [], y = y0 + h * (j + .5) / 5; for (let i = 0; i <= 22; i++) { const x = x0 + w * i / 22; P.push([x, y + 15 * sin((x - mv) * .024 + j * 1.7)]); } c.beginPath(); line(c, P); ink(c, 13, C[1]); c.beginPath(); for (let x = x0 - 20 + md(mv, 20); x < x1; x += 20) { const Y = y + 15 * sin((x - mv) * .024 + j * 1.7); c.moveTo(x - 4, Y + 5); c.lineTo(x + 4, Y - 5); } ink(c, 3.5, C[2]); }
    else if (id === 'kato') { for (let i = 0; i < w / 62 + 3; i++) { const x = x0 + md(i * 62 + mv, w + 124) - 62, l = h * (.2 + .24 * R(i)), k = i % 2 ? 16 : -16; A.push([[x - 15, y0 - 4], [x + 15, y0 - 4], [x + 6 + k, y0 + l * .6], [x + k * .4, y0 + l]], [[x + 17, y1 + 4], [x + 45, y1 + 4], [x + 34 - k, y1 - l * .6], [x + 30 - k * .4, y1 - l]]); } batch(c, A, C[1], 0); }
    else if (id === 'hide') { put(N, (x, y, i) => { const q = spin(x, y, [[0, -28], [10, -8], [9, 10], [0, 26], [-9, 10], [-10, -8]], R(i) * 2.4 - 1.2 + mv * .004, .8 + .5 * R(i + 4)); (i % 3 ? A : B).push(q); }); batch(c, A, C[1], 0); batch(c, B, AMBER, 0); }
    else if (id === 'kuru') { put(N, (x, y, i) => { const P = []; for (let j = 0; j <= 30; j++) { const v = j / 30, a = R(i) * TAU + mv * .012 + v * 13; P.push([x + cos(a) * 31 * v, y + sin(a) * 31 * v]); } (i % 3 ? A : B).push(P); }); for (const [L, col] of [[A, C[1]], [B, C[2]]]) { c.beginPath(); for (const P of L) line(c, P); ink(c, 7, col); } } // 소용돌이
    else if (id === 'shima') { const G = (x, y, rx, ry) => Array.from({ length: 14 }, (_, j) => [x + cos(j / 14 * TAU) * rx, y + sin(j / 14 * TAU) * ry]); put(N, (x, y, i) => { const a = .5 + R(i) * .7, L = i % 3 ? A : B; for (const p of [G(0, 8, 20, 15), G(-23, -9, 7, 9), G(-9, -21, 7, 10), G(9, -21, 7, 10), G(23, -9, 7, 9)]) L.push(spin(x, y, p, a)); }); batch(c, A, C[1], 0); batch(c, B, C[2], 0); } // 고양이 발바닥
    else if (id === 'kame') { const r = 36, u = r * 1.732, o = md(mv, u); for (let j = 0; j * r * 1.5 < h + r * 2; j++) for (let x = x0 - u * 2 + o + (j % 2 ? u / 2 : 0), i = floor(-mv / u); x < x1 + u; x += u, i++) (md(i * 2 + j, 5) ? A : B).push(Array.from({ length: 6 }, (_, q) => [x + sin(q * PI / 3) * r * .84, y0 + j * r * 1.5 + cos(q * PI / 3) * r * .84])); batch(c, A, C[1], 0); batch(c, B, C[2], 0); } // 등딱지의 육각 무늬
    else if (id === 'koni') { for (const s of [0, 1]) { c.beginPath(); put(N, (x, y, i) => { if ((i % 3 ? 0 : 1) !== s) return; c.moveTo(x + 27, y); c.arc(x, y, 27, 0, TAU); const q = spin(x, y, [[-9, -9], [9, -9], [9, 9], [-9, 9]], R(i) * 1.5 + mv * .006); poly(c, q); }); c.fillStyle = s ? AMBER : C[1]; c.fill('evenodd'); } } // 네모 구멍 엽전
    else if (id === 'uki') { put(N, (x, y, i) => { const a = .3 * sin(mv * .05 + i * 2); for (const p of [[[-3, -36], [3, -36], [3, -22], [-3, -22]], [[-24, -20], [24, -20], [29, -11], [25, -3], [-25, -3], [-29, -11]], [[-21, 3], [21, 3], [4, 24], [0, 33], [-4, 24]]]) (i % 3 ? A : B).push(spin(x, y, p, a)); }); batch(c, A, C[1], 0); batch(c, B, C[2], 0); } // 팽이
    else if (id === 'tachi') { const D = [], E = [], F = [], f = d => [[0, -20], [d * 7, -31], [d * 20, -36], [d * 32, -30], [d * 22, -21], [d * 9, -17]]; put(N, (x, y, i) => { const a = R(i) * 1.6 - .8 + mv * .008; (i % 3 ? D : E).push([x, y, 21]); F.push(spin(x, y, f(1), a), spin(x, y, f(-1).reverse(), a)); }); dots(c, D, C[1], 0); dots(c, E, C[2], 0); batch(c, F, '#5E8A2C', 0); } // 통귤과 잎
    else { put(N, (x, y, i) => { const P = [[x, y + 24]]; for (let j = 0; j <= 8; j++) { const a = -PI / 2 + (j / 8 - .5) * 2, r = j % 2 ? 40 : 44; P.push([x + cos(a) * r, y + 24 + sin(a) * r]); } (i % 3 ? A : B).push(P); }); batch(c, A, C[1], 0); batch(c, B, C[2], 0); }
  }

  // ───────────────────────── 판 하나. d=-1 왼쪽(대장), 1 오른쪽(우리 장수). xb는 갈라진 금의 가운데
  const PT = 50, PB = 392, SL = 42;
  function panel(c, d, xb, top, bot, L, id, t, pic, o = {}) {
    if (c.edge && c.edge !== d && (d > 0 ? xb - SL > 8 : xb + SL < W - 8)) return; // 맞은편 끝에는 닿지 않는 판
    const p = d < 0 ? [[-980, top], [xb + SL, top], [xb - SL, bot], [-980, bot]] : [[xb + SL, top], [W + 980, top], [W + 980, bot], [xb - SL, bot]], C = L.c; shape(c, p, C[3], 5); const q = p.map(([x, y]) => [x + (d < 0 ? -9 : 9) * (abs(x - xb) < 60 ? 1 : 0), y + (y < 270 ? 9 : -9)]); shape(c, q, C[0], 3);
    c.save(); c.beginPath(); poly(c, q); c.clip(); const x0 = d < 0 ? min(-20, xb - 560) : max(-40, xb - 60), x1 = d < 0 ? xb + 60 : W + 60; (d < 0 ? weaveB : weaveH)(c, id, C, x0, top, x1, bot, t * 90);
    const S = []; for (let i = 0; i < 5; i++) { const l = 130 + 200 * R(i + 9), v = md(R(i) * 1200 + t * 1300, 1200), x = d < 0 ? v - 260 : 1220 - v, y = top + 14 + (bot - top - 28) * R(i + 5 + d), h = 2 + 6 * R(i + 2); S.push([[x, y], [x + d * l, y - h], [x + d * l, y + h]]); } batch(c, S, WHITE, 0);
    if (o.burst) o.burst(); const im = pic.im;
    if (has(im)) { const h = pic.h, w = h * im.naturalWidth / im.naturalHeight, by = pic.y + h * .5; c.translate(pic.x, by); c.rotate(pic.rot || 0); c.scale(pic.sx || 1, pic.sy || 1); const X = -L.eye[0] * w, Y = pic.y - by - L.eye[1] * h; c.imageSmoothingQuality = 'high'; c.drawImage(mini(im, 480, INK), X + d * 11, Y + 7, w, h); c.drawImage(im, X, Y, w, h); } c.restore();
  }
  // 양쪽 이름 옆에 각 장수의 자개 문장을 붙인다.
  function nameTag(c, d, a) {
    if (c.edge) return;
    const left = d < 0, x = left ? 110 : W - 110, s = (left ? a.nameL : a.nameR) || '';
    word(c, s, x, PB - 22, min(40, 175 / max(3, s.length)), WHITE, -.03);
    word(c, left ? '일본군' : '우리 편', x, PB - 62, 22, left ? '#ffb9a8' : '#a6e6ff', -.03);
    TIER.draw(c, left ? a.boss : a.hero, x - d * (min(175, 40 * s.length) / 2 + 25) - 21, PB - 40, 42);
  }
  const veil = (c, k) => { c.fillStyle = `rgba(14,20,52,${(.82 * k).toFixed(3)})`; c.fillRect(-60, -60, W + 120, H + 120); };
  const clipTop = (c, f) => { c.save(); c.beginPath(); c.rect(-60, -60, W + 120, PB + 57); c.clip(); f(); c.restore(); }; // 아래쪽 단추 자리는 비운다
  // 손 하나 놓기. lean 0 똑바로, PI/2면 가운데를 가리킨다
  const near = (c, p) => { const m = c.getTransform(), x = m.a * p.x + m.c * p.y + m.e, r = m.a * p.s * (m.b ? 3.6 : .8 + 3 * abs(sin(p.lean))); return x - r < 8 && x + r > 0; }; // 소매까지 넣어 양옆 띠에 닿는 손인지
  const put = (c, d, L, p, o = {}) => c.edge && !near(c, p) ? 0 : hand(c, p.kind, p.x, p.y, p.s, { sleeve: L.sl, cuff: L.cf, flip: d < 0, rot: -d * p.lean, open: p.open, limp: p.limp, sx: p.sx, sy: p.sy, arm: 240, ...o });
  const figure = (d, L, im, o = {}) => ({ im, x: d < 0 ? 172 : 788, y: L.y, h: L.h, ...o });

  // ───────────────────────── 고르는 동안
  const BEAT = .42, TITLE = '가위바위보!';
  // 고를 때 두 장수의 이름과 문장을 보여 준다.
  function pick(c, t, a) {
    const HL = heroOf(a.hero, a.form), BL = bossOf(a.boss, a.lvL), inn = seg(t, 0, .35) ** 2.2, off = (1 - inn) * 660, hit = t - .35, calm = a.calm, bnc = hit > 0 ? 30 * sin(PI * seg(hit, 0, .13)) : 0, T = calm ? 0 : t;
    veil(c, .5 + .5 * seg(t, 0, .12)); const j = calm || hit < 0 || hit > .3 ? 0 : sin(hit * 90) * 12 * (1 - hit / .3); c.translate(j, j * .5);
    const q = max(0, hit - .1) / BEAT, n = floor(q) % 4, u = q % 1, land = u * BEAT, up = n === 3 ? .25 * sin(PI * u) : sin(PI * u), sq = .16 * exp(-land * 16) * (q > 0 && n < 4 ? 1 : 0), amp = calm ? 26 : 52; // 네 박자: 가위, 바위, 보, 쉼
    clipTop(c, () => {
      for (const d of [1, -1]) { const L = d > 0 ? HL : BL, k = calm ? 0 : (d > 0 ? 1 : -1) * .035 * sin(q * PI); c.save(); c.translate(d * (off + bnc), 0); panel(c, d, 480, PT, PB, L, d > 0 ? a.hero : a.boss, T, figure(d, L, d > 0 ? a.imgR : a.imgL, { rot: k, sx: 1 + sq * .4, sy: 1 - sq * .5 })); c.restore(); }
      for (const d of [1, -1]) { const L = d > 0 ? HL : BL, x = 480 + d * (128 + off + bnc), y = 292 - amp * up; if (sq > .045 && q > .05) { const Z = []; for (let i = 0; i < 6; i++) { const b = -PI * .1 + i / 5 * PI * 1.2, r = 92 + 60 * outC(seg(land, 0, .2)); Z.push(spin(x, 285, [[r, 0], [r + 9, -5], [r + 44 * (sq / .16), 0], [r + 9, 5]], b)); } batch(c, Z, LEMON, 3); }
        put(c, d, L, { kind: 1, x, y, s: 188, lean: .3 + (calm ? 0 : .1 * sin(PI * u) - .5 * sq), sx: 1 + sq, sy: 1 - sq }); nameTag(c, d, a); }
    });
    if (hit > 0 && hit < .4) bang(c, 480, 230, 165, hit, [GOLD, LEMON], 11, .36);
    const g = back(seg(t, .4, .56)); if (g > .04) { shape(c, spiky(480, 66, 62 * g, 15, 3, .74, 4), INK, 0); shape(c, spiky(480, 62, 57 * g, 15, 3, .74, 3.95), '#5B2BC0', 0); letters(c, TITLE, 480, 66, 78 * g, i => { const w = i < 2 ? 0 : i < 4 ? 1 : 2, on = q > 0 && (w === n), z = on ? sin(PI * min(1, u * 1.15)) : 0; return { dy: -(calm ? 5 : 15) * z, k: 1 + .16 * z, rot: [-.06, .05, -.04, .05, -.03, .08][i], col: on ? WHITE : GOLD }; }, 90); }
    const z = back(seg(t, .62, .8)); if (a.prize && z > .05) { const w = 15 * [...a.prize].length + 78, y = 134; shape(c, [[480 - w * z, y - 21 * z], [480 + w * z, y - 25 * z], [480 + (w - 10) * z, y + 21 * z], [480 - (w - 8) * z, y + 24 * z]], GOLD, 4); word(c, `이기면 ${a.prize}!`, 480, y, 29 * z, WHITE, 0, 29); } // 이기면 나오는 맞대결 스킬
    const z2 = back(seg(t, .74, .92)); if (a.loss && z2 > .05) { const w = 11 * [...a.loss].length + 58, y = 177; shape(c, [[480 - w * z2, y - 15 * z2], [480 + (w - 6) * z2, y - 18 * z2], [480 + w * z2, y + 16 * z2], [480 - (w - 8) * z2, y + 18 * z2]], '#3A3F6B', 4); word(c, `지면 ${a.loss}`, 480, y, 20 * z2, '#FFD0C8', 0, 20); } // 지면 일본 장수가 쓰는 스킬
  }

  // ───────────────────────── 내는 순간. 두 손의 자세를 시간으로 정한다
  const HIT = .35, ACT = .74;
  function poses(t, a) {
    const calm = a.calm, pull = io(seg(t, 0, .2)), go = inC(seg(t, .22, HIT)), draw = a.result === 'draw' || a.result === undefined || a.result === null, wd = a.result === 'lose' ? -1 : 1, P = {};
    for (const d of [1, -1]) { const kind = d > 0 ? a.me : a.foe, shown = t > .29 && kind !== null && kind !== undefined; P[d] = { kind: shown ? kind : 1, x: 480 + d * (mix(128 + 92 * pull, 140, go) + 26 * boing(t - HIT, 26, 9)), y: mix(292 - 30 * pull, 252, go) + (t > HIT && !calm ? 3 * sin(t * 13 + d) : 0), s: mix(188 - 26 * pull, 214, go) * (1 + .22 * boing(t - HIT, 24, 9)), lean: mix(.3 - .55 * pull, 1.18, go), open: 1, limp: 0, sx: 1, sy: 1 }; }
    const m = t - ACT; if (m <= 0) return P; const w = P[wd], l = P[-wd];
    if (draw) { const near = io(seg(m, 0, .11)), far = seg(m, .11, .3), b = m - .11; for (const d of [1, -1]) { P[d].x = 480 + d * (140 - 52 * near + 92 * outC(far) + 24 * boing(b, 24, 6)); P[d].lean = 1.18 - .42 * outC(far) + .22 * boing(b, 26, 5); const q = .2 * exp(-max(0, b) * 14) * (b > 0 ? 1 : 0); P[d].sy = 1 - q; P[d].sx = 1 + q; P[d].y -= 26 * outC(far); } return P; }
    if (w.kind === 0) { // 가위가 보를 싹둑싹둑
      const near = io(seg(m, 0, .12)), s1 = sin(PI * seg(m, .12, .24)), s2 = sin(PI * seg(m, .27, .41)); w.x = 480 + wd * (140 - 128 * near); w.open = 1.15 - 1.15 * max(s1, s2); w.s *= 1 + .1 * near; w.lean = mix(1.18, 1.5, near);
      l.open = 1 - .9 * max(s1, outC(seg(m, .27, .34)) * .85); l.limp = back(seg(m, .3, .46)); l.lean += .3 * seg(m, .3, .5); l.y += 22 * seg(m, .3, .5) - 8 * s1; l.x -= wd * (14 * seg(m, .3, .5) - (calm || m < .12 ? 0 : 5 * sin(m * 90) * exp(-m * 5)));
    } else if (w.kind === 1) { // 바위가 가위를 콩
      const up = outC(seg(m, 0, .16)), dn = inC(seg(m, .17, .26)), b = m - .26; w.x = 480 + wd * mix(mix(140, 60, up), -66, dn); w.y = mix(mix(252, 124, up), 180, dn) - 26 * max(0, sin(PI * seg(b, 0, .16))); w.s *= 1 + .12 * up; w.lean = mix(mix(1.18, .75, up), 2.05, dn); const q = b > 0 ? .3 * exp(-b * 6) + .1 : 0; w.sy = 1 - q * .4; w.sx = 1 + q * .4;
      if (b > 0) { l.open = 1.5; l.limp = back(seg(b, 0, .12)) * .4; l.sx = 1 + q * .5; l.sy = 1 - q; l.y += 52 * outC(seg(b, 0, .07)); l.lean += .14 + .12 * boing(b, 34, 7); }
    } else { // 보가 바위를 포옥
      const near = io(seg(m, 0, .2)), b = m - .2, q = b > 0 ? .16 * exp(-b * 7) : 0; w.x = 480 + wd * (140 - 118 * near); w.y -= 74 * sin(PI * seg(m, 0, .2)); w.s *= 1 + .14 * near; w.lean = 1.18 + .24 * near; w.sx = 1 + q; w.sy = 1 - q; w.wrap = b > 0; w.open = 1 + .15 * near;
      if (b > 0) { const k = calm ? 0 : 5 * sin(b * 52) * exp(-b * 3); w.y += k; l.x = w.x - wd * .22 * w.s * sin(w.lean); l.y = w.y + .22 * w.s * -cos(w.lean); l.s *= .84; l.lean = 1.3; }
    } return P;
  }
  function hands(c, P, a, o = {}) {
    const HL = heroOf(a.hero, a.form), BL = bossOf(a.boss, a.lvL), wd = a.result === 'lose' ? -1 : 1, L = d => d > 0 ? HL : BL, w = P[wd], l = P[-wd];
    if (w.wrap) { put(c, wd, L(wd), w, { open: .5, ...o }); put(c, -wd, L(-wd), l); put(c, wd, L(wd), w, { part: 'front' }); } else { put(c, -wd, L(-wd), l); put(c, wd, L(wd), w, o); }
  }
  const NAMES = ['가위', '바위', '보'], ACTS = ['싹둑!', '콩!', '포옥!'];
  // 손을 펼칠 때 각 장수의 문장을 이름 옆에 유지한다.
  function show(c, t, a) {
    const HL = heroOf(a.hero, a.form), BL = bossOf(a.boss, a.lvL), calm = a.calm, T = calm ? 0 : t, P = poses(t, a), draw = a.result === 'draw' || !a.result, wd = a.result === 'lose' ? -1 : 1, at = draw ? ACT + .11 : ACT + [.27, .26, .2][P[wd].kind], m = t - at, pull = io(seg(t, 0, .2)) * (1 - inC(seg(t, .22, HIT)));
    veil(c, 1); const j = calm ? 0 : (t > HIT && t < HIT + .22 ? sin(t * 95) * 11 * (1 - (t - HIT) / .22) : m > 0 && m < .2 ? sin(m * 95) * 9 * (1 - m / .2) : 0); c.translate(j, j * .6);
    clipTop(c, () => {
      for (const d of [1, -1]) { const L = d > 0 ? HL : BL, lost = !draw && d !== wd && m > 0, won = !draw && d === wd && m > 0, k = lost ? boing(m, 30, 6) : 0; panel(c, d, 480 + (draw || m < 0 ? 0 : -wd * 26 * outC(seg(m, 0, .16))), PT, PB, L, d > 0 ? a.hero : a.boss, T * 1.6, figure(d, L, d > 0 ? a.imgR : a.imgL, { x: (d < 0 ? 172 : 788) + d * (24 * pull - 12 * seg(t, .22, HIT)) + (lost ? d * 12 : 0), rot: d * (.09 * pull - .05 * seg(t, .22, HIT)) + d * .08 * k + (lost ? d * .06 : 0), sx: 1 + .08 * k, sy: 1 - .12 * k + (won && !calm ? .05 * abs(sin(m * 14)) : 0) })); }
      if (t > HIT) { // 낸 손 뒤의 번쩍 별
        const z = back(seg(t, HIT, HIT + .12)) * (1 - inC(seg(t, ACT, ACT + .12))); if (z > .05) for (const d of [1, -1]) { const p = P[d]; shape(c, spiky(p.x, p.y, 148 * z, 12, d + 5, .7, 1.05), d > 0 ? LEMON : '#FFD9C2', 4.5); }
        if (m > 0) { const z2 = back(seg(m, 0, .1)), bx = 480 - (draw ? 0 : wd * [24, 78, 24][P[wd].kind]); shape(c, spiky(bx, 240, 165 * z2, 13, 9, .66, 1.12), draw ? SKY : GOLD, 5); shape(c, spiky(bx, 240, 128 * z2, 13, 9, .66, 1.12), draw ? FOAM : LEMON, 0); }
      }
      if (t > .22 && t < HIT) { const S = []; for (const d of [1, -1]) for (let i = 0; i < 6; i++) { const y = P[d].y - 80 + i * 32, x = P[d].x + d * (60 + 40 * R(i)); S.push([[x, y], [x + d * (150 + 90 * R(i + 3)), y + 30 - 7], [x + d * (150 + 90 * R(i + 3)), y + 30 + 7]]); } batch(c, S, WHITE, 0); } // 쑥 나올 때의 바람 줄
      hands(c, P, a); for (const d of [1, -1]) nameTag(c, d, a);
      if (t > HIT) { const z = back(seg(t, HIT + .04, HIT + .16)) * (1 - inC(seg(t, ACT + .02, ACT + .12))); if (z > .05) for (const d of [1, -1]) word(c, NAMES[P[d].kind], 480 + d * 66, 358, 52 * z, d > 0 ? GOLD : WHITE, d * .05, 52); }
      if (m > 0) spatter(c, m, P, wd, draw); if (!draw && m > .06) { const L = wd > 0 ? BL : HL, x = wd > 0 ? 172 : 788, g = back(seg(m, .06, .2)); for (const [dx, dy, s] of [[92, -46, 24], [-96, -20, 20], [112, 14, 15]]) sweat(c, x + dx, L.y + dy + (calm ? 0 : 5 * sin(t * 18 + dx)), s * g, dx * .004); }
    });
    if (t > HIT) bang(c, 480, 252, 130, t - HIT, [FIRE, GOLD], 11, .17);
    if (t < .24) { const g = 1 - inC(seg(t, .1, .24)); if (g > .05) { shape(c, spiky(480, 62, 57 * g, 15, 3, .74, 3.95), '#5B2BC0', 5); letters(c, TITLE, 480, 66, 78 * g, i => ({ rot: [-.06, .05, -.04, .05, -.03, .08][i] }), 90); } }
    const b = back(seg(t, HIT - .03, HIT + .1)) * (1 - inC(seg(t, ACT - .06, ACT + .06))); if (b > .05) word(c, '보!', 480, 78, 124 * b, WHITE, -.06, 124);
    const v = back(seg(m, 0, .12)); if (v > .05) word(c, draw ? '탱!' : ACTS[P[wd].kind], 480, 82, 104 * v, draw ? WHITE : GOLD, -.07 + (calm ? 0 : .05 * boing(m, 40, 6)), 104);
  }
  // 부딪친 자리에서 튀는 것: 싹둑이면 종잇조각, 콩이면 별, 포옥이면 구름, 비기면 용수철 줄
  function spatter(c, m, P, wd, draw) {
    const kind = draw ? 3 : P[wd].kind, k = seg(m, 0, .5); if (k >= 1) return; const A = [], B = [], ox = 480 - (draw ? 0 : wd * (kind === 1 ? 78 : 50)), oy = kind === 1 ? 236 : 246;
    for (let i = 0; i < 16; i++) { const b = i / 16 * TAU + R(i) * .5, v = (110 + 150 * R(i + 5)) * (.45 + .55 * outC(min(1, m * 3))), x = ox + cos(b) * v, y = oy + sin(b) * v * .8 + 260 * m * m, s = (1 - k * k) * (.8 + .6 * R(i + 9)); if (kind === 0) (i % 3 ? A : B).push(spin(x, y, [[-13, -9], [12, -11], [14, 8], [-10, 11]], i + m * 9, s)); else if (kind === 2) A.push([x, y, 17 * s]); else (i % 2 ? A : B).push(starPts(x, y, 19 * s, kind === 1 ? 5 : 4, kind === 1 ? .48 : .3, i + m * 5)); }
    if (kind === 2) dots(c, A, WHITE, 3.5); else { batch(c, A, kind === 0 ? WHITE : GOLD, 3); batch(c, B, kind === 0 ? '#FFD9C2' : WHITE, 3); }
  }

  // ───────────────────────── 끝
  const mixP = (p, q, k) => { const o = { ...p }; for (const n of ['x', 'y', 's', 'lean', 'open', 'limp', 'sx', 'sy']) o[n] = mix(p[n], q[n] === undefined ? p[n] : q[n], k); return o; };
  function confetti(c, t, n = 34) { const Q = [[], [], [], []], C = [GOLD, SKY, WHITE, '#FF7E98']; for (let i = 0; i < n; i++) { const y = -60 + ((R(i) * 640 + t * (330 + 260 * R(i + 4))) % 640), x = R(i + 8) * W + 26 * sin(t * 6 + i), s = 1 + .8 * R(i + 2), f = cos(t * 8 + i * 2); Q[i % 4].push(spin(x, y, [[-9, -6 * f], [9, -6 * f], [9, 6 * f], [-9, 6 * f]], i + t * 3, s)); } Q.forEach((q, i) => batch(c, q, C[i], 3)); }
  // 승부가 나면 장수와 함께 이름과 문장을 옮긴다.
  function end(c, t, a) {
    const HL = heroOf(a.hero, a.form), BL = bossOf(a.boss, a.lvL), calm = a.calm, T = calm ? 0 : t + 1, P = poses(1.3, a), res = a.result, tt = 1.3 + t, out = 1 - inC(seg(t, 1.12, 1.3));
    const jt = calm ? 0 : t > .08 && t < .3 ? sin(t * 95) * 11 * (.3 - t) / .22 : 0;
    if (res === 'win' || res === 'lose') {
      veil(c, out); c.translate(jt, jt * .6); if (out < 1) { c.translate(0, 270); c.scale(1, max(.001, out)); c.translate(0, -270); }
      const win = res === 'win', wd = win ? 1 : -1, k = outC(seg(t, .08, .42)), pre = sin(PI * seg(t, 0, .1)) * 14, hop = calm ? 0 : abs(sin((t - .3) * 9)) * seg(t, .3, .4);
      if (win) { // 대장 판이 날아가고 우리 장수가 화면을 채운다
        const xb = 454 + pre - 640 * k, top = mix(PT, -24, k), bot = mix(PB, H + 24, k), hx = mix(788, 672, k), hy = mix(HL.y, 252, k) - 24 * hop, z = mix(1, 1.42, k), gx = 262, gy = 346;
        panel(c, 1, xb, top, bot, HL, a.hero, T, { im: a.imgR, x: hx, y: hy, h: HL.h * z, sx: 1 + .05 * (1 - hop) * k, sy: 1 + .05 * hop, rot: calm ? 0 : .04 * sin(t * 9) * k }, { burst: () => { const g = back(seg(t, .16, .36)); if (g > .04) { shape(c, spiky(hx, 262, 330 * g, 15, 7, .72, 1.05), HL.c[2], 0); shape(c, spiky(hx, 262, 270 * g, 15, 7, .72, 1.05), HL.c[3] === GOLD ? GOLD : LEMON, 5); shape(c, spiky(hx, 262, 224 * g, 15, 7, .74, 1.05), LEMON, 0); } } });
        const fy = seg(t, .1, .8), fk = fy * (1.4 + .8 * fy); if (fy < 1) { c.save(); c.translate(-660 * fk + pre, -170 * fk + 150 * fk * fk); c.rotate(-.42 * fk); panel(c, -1, 454, PT, PB, BL, a.boss, T, figure(-1, BL, a.imgL, { x: 160, rot: -.1 - .3 * fy })); put(c, -1, BL, P[-1]); sweat(c, 268, BL.y - 46, 26); sweat(c, 70, BL.y - 16, 22); nameTag(c, -1, a); c.restore(); }
        const S = [], q = seg(t, .1, .6); if (q > 0 && q < 1) for (let i = 0; i < 14; i++) S.push(spin(430 - 620 * q * (.3 + .8 * R(i + 4)), PT + 340 * R(i) - 220 * q * (.4 + R(i + 7)) + 420 * q * q, [[-22, -10], [4, -22], [24, 2], [2, 18]], i + q * 9 * (i % 2 ? 1 : -1), 1.2 * (1 - q * .5))); batch(c, S, BL.c[0], 3.5);
        if (t > .2 && !calm) confetti(c, t); else if (calm) confetti(c, .5, 24);
        const p = mixP(P[1], { x: gx, y: gy - 22 * hop, s: 300, lean: .1 + (calm ? 0 : .13 * sin(t * 11)), open: 1, limp: 0, sx: 1, sy: 1 }, back(seg(t, .1, .36))); p.wrap = false; put(c, 1, HL, p, { glow: t > .24 ? GOLD : null });
        const st = [], sk = seg(t, .3, .9); for (let i = 0; i < 7; i++) { const b = PI * (1.02 + i * .16), r = 170 + 40 * outC(sk); st.push(starPts(gx + cos(b) * r, gy - 20 + sin(b) * r * .9, (13 + 9 * (i % 2)) * back(seg(t, .28 + i * .02, .42 + i * .02)), 5, .48, t * 2 + i)); } batch(c, st, WHITE, 3.5);
        letters(c, '이겼다!', 292, 106, 150, i => { const g = seg(t, .22 + i * .05, .38 + i * .05), h = calm ? 0 : abs(sin((t - .4 - i * .07) * 9)) * seg(t, .45, .5); return { k: g <= 0 ? 0 : mix(1.9, 1, back(g)), dy: -14 * h, rot: [-.09, .05, -.05, .1][i], col: i % 2 ? WHITE : GOLD }; });
        bang(c, 400, 230, 185, t - .09, [FIRE, LEMON], 14, .3);
      } else { // 우리 장수 판이 밀려난다. 납작해진 채 땀을 뻘뻘
        const go = inC(seg(t, .92, 1.2)), xb = 506 - pre + 205 * k + (calm ? 0 : 5 * sin(t * 40) * k), top = mix(PT, 22, k), bot = mix(PB, H - 22, k), sh = calm ? 0 : 4 * sin(t * 46) * k;
        panel(c, -1, xb + 300 * go, top, bot, BL, a.boss, T, { im: a.imgL, x: mix(160, 236, k), y: mix(BL.y, 268, k) - 14 * hop, h: BL.h * mix(1, 1.22, k), sy: 1 + .04 * hop, rot: calm ? 0 : .04 * sin(t * 13) * k });
        const p = mixP(P[-1], { x: 500, y: 378 - 12 * hop, s: 240, lean: .22, open: 1, limp: 0, sx: 1, sy: 1 }, back(seg(t, .1, .36))); p.wrap = false; put(c, -1, BL, p);
        c.save(); c.translate(360 * go + 14 * k, 60 * go * go); c.rotate(.05 * k + .14 * go); const hx = mix(800, 846, k), hy = mix(HL.y, 282, k); panel(c, 1, xb, top - 4, bot + 4, HL, a.hero, 0, { im: a.imgR, x: hx + sh, y: hy, h: HL.h * mix(1, 1.04, k), sx: mix(1, .62, k), sy: mix(1, 1.1, k) + .06 * boing(t - .2, 26, 5), rot: .1 * k });
        if (t < .2) put(c, 1, HL, P[1]); const g = back(seg(t, .2, .36)); dizzy(c, hx - 8, hy - 122, 68, calm ? 0 : t, g); for (let i = 0; i < 6; i++) { const q = calm ? .3 + .08 * i : (t * 1.5 + i / 6) % 1, d = i % 2 ? 1 : -1; sweat(c, hx - 12 + d * (62 + 34 * q), hy - 26 + 30 * (i % 3) - 54 * sin(PI * q * .8) + 60 * q * q, (20 + 7 * (i % 3)) * g * sin(PI * min(1, .25 + q * .75)), d * .5); } c.restore();
        letters(c, '졌다!', 512 + 40 * go, 104, 144, i => { const g = seg(t, .24 + i * .06, .4 + i * .06), s = seg(t, .55 + i * .08, .8 + i * .08); return { k: g <= 0 ? 0 : mix(1.8, 1, back(g)), dy: [5, 9, 16][i] * back(s), rot: [-.06, .07, .42][i] * back(s), col: ['#BFEFFF', '#8FDDF5', '#BFEFFF'][i] }; });
        bang(c, 560, 230, 150, t - .09, [AQUA, FOAM], 14, .28);
      } return;
    }
    // 비김: 튕겨 난 손이 덜덜 떨다가 다시 주먹을 쥔다
    const off = inC(seg(t, 1.1, 1.3)) * 660, re = io(seg(t, .62, .8)), PP = poses(tt, a); veil(c, 1 - .5 * seg(t, 1.12, 1.3));
    clipTop(c, () => { for (const d of [1, -1]) { const L = d > 0 ? HL : BL; c.save(); c.translate(d * off, 0); panel(c, d, 480, PT, PB, L, d > 0 ? a.hero : a.boss, T, figure(d, L, d > 0 ? a.imgR : a.imgL, { rot: d * .09 * (1 - re), sy: 1 + .05 * boing(t - .62, 24, 6) })); sweat(c, (d < 0 ? 172 : 788) + d * 98, L.y - 34 + (calm ? 0 : 5 * sin(t * 16)), 23 * (1 - re)); c.restore(); }
      for (const d of [1, -1]) { const p = mixP(PP[d], { x: 480 + d * 128, y: 292 - (calm ? 0 : 30 * abs(sin(max(0, t - .8) * 14))), s: 188, lean: .3, sx: 1, sy: 1, limp: 0 }, re); p.x += d * off + (calm ? 0 : 5 * sin(t * 60) * (1 - seg(t, .1, .5))); if (re > .4) p.kind = 1; put(c, d, d > 0 ? HL : BL, p); if (off < 1) nameTag(c, d, a); } });
    const o = 1 - inC(seg(t, 1.12, 1.28)), v = back(seg(t, .02, .16)) * o, w = back(seg(t, .42, .58)) * o; if (v > .05) { shape(c, spiky(480, 82, 66 * v, 15, 3, .76, 3.6), BLUE, 5); letters(c, '비겼다!', 480, 86, 104 * v, i => ({ dy: calm ? 0 : -10 * abs(sin(t * 9 - i * .7)) * (1 - re), rot: [-.07, .05, -.05, .08][i], col: WHITE }), 104); }
    if (w > .05) { shape(c, spiky(480, 458, 62 * w, 15, 8, .76, 4), FLAG, 5); letters(c, '한 번 더!', 480, 462, 86 * w, i => ({ dy: calm ? 0 : -9 * abs(sin(t * 10 - i * .6)), rot: [-.05, 0, .05, 0, -.04, .08][i] }), 86); }
  }

  const SHOW = 1.3, END = 1.3;
  // 이 화면의 글자는 정해져 있다. 싸움이 시작되기 전부터 하나씩 틈틈이 그려 두어 첫 장면이 멈칫하지 않게 한다
  { let list = [], z = 0, ver = -1; const all = () => { const l = [], say = (s, top, f) => [...s].forEach((q, i) => q !== ' ' && l.push([q, top, EDGE], ...[f(i)].flat().map(col => [q, top, { col }]))), one = (s, top, col) => l.push([s, top, { col, lw: .2, sh: SH }]);
      say(TITLE, 90, () => [GOLD, WHITE]); ['가위', '바위', '보'].forEach(s => { one(s, 52, GOLD); one(s, 52, WHITE); }); one('보!', 124, WHITE); ACTS.forEach(s => one(s, 104, GOLD)); one('탱!', 104, WHITE); say('이겼다!', 150, i => i % 2 ? WHITE : GOLD); say('졌다!', 144, i => ['#BFEFFF', '#8FDDF5', '#BFEFFF'][i]); say('비겼다!', 104, () => WHITE); say('한 번 더!', 86, () => GOLD); return l; };
    const step = () => { if (!document.hidden) { if (list.length) { const [s, top, o] = list.shift(); TYPE.warm(s, top * z, o); } else { const cv = document.querySelector('.cl-screen canvas'), k = cv && cv.width > 400 ? min(cv.width / W, cv.height / H) : 0; if (k > z * 1.02 || (k && ver !== TYPE.ver)) { if (k > z * 1.02) TYPE.clear(); z = max(z, k); ver = TYPE.ver; list = all(); } } } setTimeout(list.length && window.requestIdleCallback ? () => requestIdleCallback(step, { timeout: 500 }) : step, list.length ? 40 : 1200); }; setTimeout(step, 1500); }
  function draw(c, t, a) {
    if (!a || !(t >= 0)) return; c.save(); if (a.phase === 'show') show(c, min(t, SHOW), a); else if (a.phase === 'end') { if (t <= END) end(c, t, a); } else pick(c, t, a); c.restore();
  }
  return { draw, hand, look: bossOf, show: SHOW, end: END, sleeve: id => { const L = HERO[id] || BOSS[id] || HERO.yi; return { sleeve: L.sl, cuff: L.cf }; } };
})();
