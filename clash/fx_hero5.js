// 새 육지 장수 허준의 기본 고치기(탕약 던지기), 보통 스킬(침 놓기), 필살기(동의보감 펼치기) 이펙트.
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). under는 병사 아래, over는 병사 위. 자리 값은 [x, y]와 { x, y } 둘 다 받는다
//  - 도안의 소품: 종이로 싼 약첩, 둥근 고리와 빨간 매듭이 달린 금빛 침, 파란 표지의 동의보감, 약초 잎
const FXH5 = (() => {
  const { crumbs } = FXH.kit; // fx_hero.js가 먼저 읽혀 있어야 한다
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', WHITE = '#FFFFFF', GOLD = '#FFC42E', LEMON = '#FFF0A0', AMBER = '#E8901A', AMBER2 = '#A8620F', RED = '#E44036', RED2 = '#A8242A',
    HERB = '#8CC63F', HERB2 = '#5C9129', HERB3 = '#C3EC7A', MINT = '#EFFBD2', // 허준의 약초 연둣빛
    PAPER = '#FFFDF2', PAPER2 = '#E6DFC2', LINE = '#8A93A8', BLUE = '#2468DD', NAVY = '#1B3F9E', SKY = '#74A9FF', DROP = '#8CEAF4';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, floor, atan2, hypot, round } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, io = k => k * k * (3 - 2 * k);
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const life = (t, a, b, i = .15, o = .25) => t < a || t > b ? 0 : min(back(seg(t, a, a + i)), 1 - inC(seg(t, b - o, b)));
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  const lvOf = v => cl(round(v || 1), 1, 3), wide = lv => [1, 1.16, 1.34][lvOf(lv) - 1], at = p => !p ? null : Array.isArray(p) ? p : [p.x, p.y];
  const HOME = { x: 620, y: 360, h: 88 }, hero = e => e.hero || HOME;

  // ───────────────────────── 그리기 도우미 (fx_hero4.js에서 옮겨 적음)
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const oval = (c, x, y, rx, ry, col, w = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, 0), max(ry, 0), 0, 0, TAU); if (w) ink(c, w * 2); if (col) fill(c, col); };
  const batch = (c, list, col, w = 3) => { if (!list.length) return; c.beginPath(); for (const p of list) poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const dots = (c, list, col, w = 2.5) => { if (!list.length) return; for (const [d, s] of w ? [[w, INK], [0, col]] : [[0, col]]) { c.beginPath(); for (const [x, y, r] of list) if (r > .9) { const q = r + min(d, r * .55); c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } fill(c, s); } };
  const spin = (x, y, pts, a, s = 1) => { const C = cos(a) * s, S = sin(a) * s; return pts.map(p => [x + p[0] * C - p[1] * S, y + p[0] * S + p[1] * C]); };
  const starPts = (x, y, r, n, inner, rot = 0, sq = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * inner : r; o.push([x + cos(a) * q, y + sin(a) * q * sq]); } return o; };
  const curl = (c, x, y, r, d, a0 = 0, turns = 1.35) => { for (let i = 0; i <= 14; i++) { const u = i / 14, a = a0 + d * u * turns * TAU, q = r * (1 - u * .82); i ? c.lineTo(x + cos(a) * q, y + sin(a) * q) : c.moveTo(x + cos(a) * q, y + sin(a) * q); } };
  function bone(P, w) { const n = P.length, N = []; for (let i = 0; i < n; i++) { const a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1; N.push([-dy / l, dx / l, max(0, w(i / (n - 1)))]); } return N; }
  function strokePath(c, P, N, dry, seed, cap = 1.1) {
    const n = P.length, e = n - 1; c.moveTo(P[0][0] + N[0][0] * N[0][2], P[0][1] + N[0][1] * N[0][2]);
    for (let i = 1; i < n; i++) { const h = N[i][2] * (1 + .07 * sin(i * 2.4 + seed)); c.lineTo(P[i][0] + N[i][0] * h, P[i][1] + N[i][1] * h); }
    const h = N[e][2], tx = N[e][1], ty = -N[e][0];
    c.quadraticCurveTo(P[e][0] + N[e][0] * h * .8 + tx * h * cap, P[e][1] + N[e][1] * h * .8 + ty * h * cap, P[e][0] + tx * h * cap, P[e][1] + ty * h * cap);
    c.quadraticCurveTo(P[e][0] - N[e][0] * h * .9 + tx * h * cap * .7, P[e][1] - N[e][1] * h * .9 + ty * h * cap * .7, P[e][0] - N[e][0] * h, P[e][1] - N[e][1] * h);
    for (let i = e; i >= 0; i--) { const q = N[i][2] * (1 + .07 * sin(i * 3.1 + seed * 2)); c.lineTo(P[i][0] - N[i][0] * q, P[i][1] - N[i][1] * q); }
    if (dry && N[0][2] > 2) { const m = 7, ux = -N[0][1], uy = N[0][0], q = N[0][2]; for (let j = 1; j < m; j++) { const s = -1 + 2 * j / m, f = j % 2 ? dry * (.45 + .55 * R(seed + j)) : -dry * .35 * R(seed + j + 9); c.lineTo(P[0][0] + N[0][0] * q * s + ux * f, P[0][1] + N[0][1] * q * s + uy * f); } }
    c.closePath();
  }
  function grain(c, P, N, off, hw, u0, u1, col) {
    const n = P.length, a = round(u0 * (n - 1)), b = round(u1 * (n - 1)); if (b - a < 2) return; const A = [], B = [];
    for (let i = a; i <= b; i++) { const v = (i - a) / (b - a), t = min(1, sin(v * PI) * 1.8), h = N[i][2]; A.push([P[i][0] + N[i][0] * h * (off + hw * t), P[i][1] + N[i][1] * h * (off + hw * t)]); B.push([P[i][0] + N[i][0] * h * (off - hw * t), P[i][1] + N[i][1] * h * (off - hw * t)]); }
    c.beginPath(); poly(c, A.concat(B.reverse())); fill(c, col);
  }
  function brush(c, P, w, o) {
    if (P.length < 3) return; const N = bone(P, w), s = o.side || (N[P.length >> 1][1] > 0 ? -1 : 1);
    c.beginPath(); strokePath(c, P, N, o.dry || 0, o.seed || 0, o.cap); if (o.lw !== 0) ink(c, (o.lw || 3.5) * 2); fill(c, o.col);
    if (o.shade) grain(c, P, N, -s * .62, .3, .03, .97, o.shade); if (o.lite) grain(c, P, N, s * .42, .2, .1, .95, o.lite);
  }
  const LOBE = [[-.82, .16, .46], [-.3, -.3, .6], [.38, -.34, .56], [.88, .14, .42], [.05, .24, .64], [1.32, .34, .22], [1.62, .42, .11]], PUFF = LOBE.slice(0, 5);
  function cloud(c, x, y, r, o = {}) {
    if (r < 2) return; const f = o.flip ? -1 : 1, lw = o.lw || min(3.5, 1.5 + r * .1), L = o.lobes || LOBE;
    dots(c, L.map(l => [x + l[0] * r * f, y + l[1] * r, l[2] * r]), o.shade || SKY, lw); dots(c, L.map(l => [x + (l[0] * .92 - .06) * r * f, y + (l[1] - .1) * r, l[2] * r * .8]), o.col || WHITE, 0);
    if (r > 9 && o.line !== null) { c.beginPath(); curl(c, x - .2 * r * f, y - .06 * r, r * .5, f, f > 0 ? PI * .35 : PI * .65, 1.5); ink(c, max(2, r * .1), o.line || BLUE); }
  }
  const fly = (x, y, t, i, v, up, g = 620) => { const a = R(i) * TAU, q = v * (.45 + .55 * R(i + 50)); return [x + cos(a) * q * t, y + sin(a) * q * .45 * t - up * (.5 + .5 * R(i + 90)) * t + g * t * t / 2]; };
  const ring = (c, x, y, rx, ry, w, col) => { if (rx < 2 || w < 1.2) return; c.beginPath(); c.ellipse(x, y, rx, max(ry, 1), 0, 0, TAU); ink(c, w + min(6, w * 1.3)); c.beginPath(); c.ellipse(x, y, rx, max(ry, 1), 0, 0, TAU); ink(c, w, col); };
  const burst = (c, x, y, r, n, rot, cols, sq = 1) => cols.forEach((col, i) => shape(c, starPts(x, y, r * [1, .68, .38][i], n, .5, rot + i * .16, sq), col, i ? 0 : 4));
  const bez = (a, b, d, u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * d[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * d[1]], path = (f, n, u0 = 0, u1 = 1) => { const P = []; for (let i = 0; i <= n; i++) P.push(f(mix(u0, u1, i / n))); return P; };

  // ───────────────────────── 약초, 더하기, 별
  // 잎 하나. 원점은 잎자루, 길이 약 30. 한쪽 면은 어둡게, 가운데에 잎맥
  function leaf(c, x, y, s, a, k = 0, lw = 3) {
    if (s < .1) return; const [m, d, l] = [[HERB, HERB2, HERB3], [HERB3, HERB, MINT], [GOLD, AMBER, LEMON]][k]; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(5, -13, 20, -13, 32, -1); c.bezierCurveTo(20, 11, 6, 11, 0, 0); c.closePath(); ink(c, lw * 2 / max(s, .55)); fill(c, m);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(16, -2, 32, -1); c.bezierCurveTo(20, 11, 6, 11, 0, 0); c.closePath(); fill(c, d);
    c.beginPath(); c.moveTo(3, 0); c.quadraticCurveTo(14, -2, 24, -1.4); ink(c, 2.2, l); c.restore();
  }
  // 새싹: 줄기 위로 잎 두 장(크면 네 장)이 활짝 벌어진다. g는 자란 정도
  function sprout(c, x, y, s, g, big, sway = 0) {
    if (g < .05) return; const H = 40 * s * g, tx = x + sway * H * .3, ty = y - H, st = [[x, y + 2], [x - sway * 4, y - H * .5], [tx, ty]];
    if (big) for (const d of [-1, 1]) leaf(c, mix(x, tx, .35), mix(y, ty, .35), s * g * .95, d > 0 ? -.12 + sway * .2 : PI + .12 + sway * .2, 0);
    c.beginPath(); c.moveTo(...st[0]); c.quadraticCurveTo(...st[1], ...st[2]); ink(c, 6 * s + 5); c.beginPath(); c.moveTo(...st[0]); c.quadraticCurveTo(...st[1], ...st[2]); ink(c, 6 * s, HERB2);
    const o = .5 + .5 * g; for (const d of [-1, 1]) leaf(c, tx, ty + 1, s * g * 1.15, d > 0 ? mix(-1.4, -.5, o) + sway * .3 : PI + mix(1.4, .5, o) + sway * .3, 1);
  }
  const PLUS = [[-3.4, -10], [3.4, -10], [3.4, -3.4], [10, -3.4], [10, 3.4], [3.4, 3.4], [3.4, 10], [-3.4, 10], [-3.4, 3.4], [-10, 3.4], [-10, -3.4], [-3.4, -3.4]];
  const plus = (c, x, y, s, col = WHITE, low = HERB3) => { if (s < .12) return; shape(c, spin(x, y, PLUS, 0, s), col, min(3.4, 5 * s)); batch(c, [spin(x, y, [[-10, .8], [10, .8], [10, 3.4], [3.4, 3.4], [3.4, 10], [-3.4, 10], [-3.4, 3.4], [-10, 3.4]], 0, s)], low, 0); };
  const twinkle = (c, L, col = GOLD) => batch(c, L.filter(p => p[2] > 1).map(p => starPts(p[0], p[1], p[2], 4, .34, -PI / 2)), col, 2.4);
  // 흩날리는 잎 n장: 튀어 올랐다가 살랑살랑 떨어진다
  function leaves(c, x, y, t, D, n, v, up, s, sd) { const k = t / D; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = (i + .6 * R(sd + i)) / n * TAU, o = outC(k), q = v * (.6 + .6 * R(sd + i + 5)) * o; leaf(c, x + cos(a) * q + 7 * sin(t * 7 + i * 2), y + sin(a) * q * .42 - up * (.55 + .6 * R(sd + i + 9)) * sin(PI * min(1, k * .8 + .12)), s * (.7 + .5 * R(sd + i + 3)) * min(1, k * 9) * (1 - inC(k)), a + t * (i % 2 ? 4 : -4) + i, i % 4 === 3 ? 2 : i % 2, 2.6); } }
  // 연둣빛 약 김: 몽글몽글 떠오른다
  const mist = (c, x, y, r, k, flip) => { if (k > 0 && k < 1) cloud(c, x, y - 34 * outC(k) * r / 12, r * sin(PI * min(1, .25 + k * .75)), { col: MINT, shade: HERB3, line: HERB, lobes: PUFF, flip }); };

  // ═════════════════════════ 1. 기본 공격: 탕약 던지기 (0.4초에 닿는다)
  // 하얀 종이로 접어 빨간 끈으로 묶은 약첩
  function packet(c, s) {
    c.save(); c.scale(s, s); shape(c, [[-15, -10], [13, -13], [17, 9], [-12, 13]], PAPER, 3.4 / max(s, .6)); batch(c, [[[-15, -10], [13, -13], [1, 2]]], WHITE, 0); batch(c, [[[13, -13], [17, 9], [1, 2]], [[-12, 13], [17, 9], [1, 2]]], PAPER2, 0);
    c.beginPath(); c.moveTo(-15, -10); c.lineTo(1, 2); c.lineTo(13, -13); ink(c, 1.8, LINE); c.beginPath(); c.moveTo(-13.5, 1); c.lineTo(15, -2); c.moveTo(-1, -11.5); c.lineTo(3, 11); ink(c, 3.6, RED);
    for (const [a, k] of [[-.5, 0], [-2.5, 1]]) leaf(c, 1, 0, .66, a, k, 2.2); oval(c, 1, 0, 3.6, 3.6, RED, 1.8); c.restore();
  }
  // 통통한 탕약 방울
  function drop(c, s) { c.save(); c.scale(s, s); c.beginPath(); c.moveTo(-19, 0); c.bezierCurveTo(-8, -4, -5, -13, 5, -13); c.bezierCurveTo(22, -13, 22, 13, 5, 13); c.bezierCurveTo(-5, 13, -8, 4, -19, 0); c.closePath(); ink(c, 7 / max(s, .6)); fill(c, HERB); c.beginPath(); c.moveTo(-14, 1); c.bezierCurveTo(-4, 5, -4, 13, 5, 13); c.bezierCurveTo(15, 13, 19, 6, 18, 0); c.bezierCurveTo(12, 9, 2, 8, -14, 1); c.closePath(); fill(c, HERB2); oval(c, 7, -6, 5, 3.4, WHITE); c.restore(); }
  const mend = {
    dur: .8,
    draw(c, t, { x0, y0, x, y, h, lv, n = 0, calm }) {
      if (t <= 0 || t >= .8) return; lv = lvOf(lv); const big = n === 2, z = (h || 62) / 62 * (1 + .13 * (lv - 1)) * (big ? 1.3 : 1), cy = y - (h || 62) * .5, T = t - .4;
      if (T < .03) {
        const q = min(1, t / .4), up = (h || 62) * (calm ? .6 : 1), f = u => bez([x0, y0], [(x0 + x) / 2, min(y0, cy) - up], [x, cy], u), p = f(q), d = f(min(1, q + .02)), p0 = f(max(0, q - .02));
        if (q > .1) brush(c, path(f, 12, max(0, q - .38), q), u => 5.5 * z * u ** .7, { col: HERB, lite: HERB3, lw: 2.6 });
        for (let i = 0; i < 2 + lv; i++) { const u = q - .1 - i * .09; if (u > 0) { const g = f(u); leaf(c, g[0] + 6 * sin(i * 2.6), g[1] + 9 * cos(i * 3 + t * 12), .36 * z * (1 - i * .13), i * 2 + t * 9, i % 3, 2); } }
        c.save(); c.translate(p[0], p[1]); c.rotate(n === 1 ? atan2(d[1] - p0[1], d[0] - p0[0]) : (calm ? .1 : -7 * (1 - q))); (n === 1 ? drop : packet)(c, .95 * z * min(1, .4 + q * 6)); c.restore(); return;
      }
      const k = seg(T, 0, .4), o = outC(k), w = 25 * z;
      ring(c, x, y + 1, w * (.55 + .75 * o), w * (.22 + .3 * o), 6 * (1 - k), big ? GOLD : HERB3);
      const b = seg(T, 0, .13); if (b < 1) burst(c, x, cy, (calm ? 17 : 27) * z * (1 - inC(b)), 8, .3, [HERB, HERB3, WHITE]);
      for (let i = 0; i < 2 + (big ? 1 : 0); i++) mist(c, x + [-19, 19, -3][i] * z, cy + [12, 12, 24][i] * z, [9.5, 9.5, 7][i] * z, seg(T, .02 + i * .03, .37 + i * .015), i % 2);
      leaves(c, x, cy + 4, T, .4, 3 + lv + (big ? 3 : 0), 30 * z, 22 * z, .42 * z, n * 7);
      const g = life(T, .02, .4, .1, .12); for (let i = 0; i < 1 + (big || lv > 1 ? 1 : 0) + (big && lv > 1 ? 1 : 0); i++) plus(c, x + [0, 19, -18][i] * z, cy - ([22, 9, 6][i] + 20 * outC(seg(T, .02, .32))) * z, [1.05, .66, .6][i] * z * g, WHITE, i ? LEMON : HERB3);
    }
  };

  // ═════════════════════════ 2. 따끔! 침 놓기
  // 도안의 금빛 침. (x, y)는 뾰족한 끝, 몸은 위로 길이 약 118. a는 기운 각도, sq는 찌부러짐, sw는 매듭 술의 흔들림
  function needle(c, x, y, s, a, lv, sq = 0, sw = 0) {
    if (s < .08) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s * (1 + sq), s * (1 - sq)); const w = 7 / max(s, .6);
    if (lv > 2) for (const d of [-1, 1]) { const Q = () => { c.beginPath(); c.moveTo(d * 4, -84); c.quadraticCurveTo(d * 26, -84, d * 21, -107); }; Q(); ink(c, w + 5); Q(); ink(c, 5, GOLD); oval(c, d * 21, -108, 4.5, 4.5, RED, 2.6); }
    c.beginPath(); c.arc(0, -108, 12.5, 0, TAU); ink(c, w + 6.5); c.beginPath(); c.arc(0, -108, 12.5, 0, TAU); ink(c, 6.5, GOLD); c.beginPath(); c.arc(0, -108, 12.5, PI * .95, PI * 1.6); ink(c, 2.8, LEMON);
    shape(c, [[0, 0], [3.8, -26], [4.6, -66], [-4.6, -66], [-3.8, -26]], GOLD, w / 2); batch(c, [[[0, 0], [3.8, -26], [4.6, -66], [1.4, -66], [1.2, -20]]], AMBER, 0); batch(c, [[[-.6, -10], [-2.8, -28], [-3.4, -62], [-1.2, -62], [-.8, -28]]], WHITE, 0);
    shape(c, [[-6.6, -58], [6.6, -58], [7.2, -94], [-7.2, -94]], GOLD, w / 2); batch(c, [0, 1, 2, 3].map(i => [[-6.8, -62.5 - i * 8], [6.8, -66.5 - i * 8], [6.8, -63 - i * 8], [-6.8, -59 - i * 8]]), AMBER2, 0); c.beginPath(); c.moveTo(-3.8, -62); c.lineTo(-4, -88); ink(c, 2.4, LEMON);
    for (const d of [-1, 1]) { const Q = () => { c.beginPath(); c.moveTo(d * 2, -91); c.quadraticCurveTo(d * 15, -90, d * 15 + sw * 8, -73 - abs(sw) * 3); }; Q(); ink(c, w + 3.6); Q(); ink(c, 3.8, d > 0 ? RED2 : RED); oval(c, d * 7, -94, 5.6, 3.8, RED, w * .4); } oval(c, 0, -93, 3.8, 3.8, RED2, w * .34); c.restore();
  }
  // 머리 위를 도는 별과 땀방울: 앗 따가워
  function ouch(c, x, y, t, s, S) {
    if (s < .05) return; const A = [], B = []; for (let i = 0; i < 4; i++) { const a = t * 6.5 + i / 4 * TAU; (i % 2 ? A : B).push(starPts(x + cos(a) * 27 * S, y + sin(a) * 9 * S, 9 * s * S, 5, .48, -PI / 2 + .3 * sin(t * 9 + i))); } batch(c, A, GOLD, 2.6); batch(c, B, HERB3, 2.6);
    for (let i = 0; i < 3; i++) { const q = (t * 2.1 + i / 3) % 1, d = i % 2 ? 1 : -1, X = x + d * (17 + 21 * q) * S, Y = y + (13 - 26 * q + 30 * q * q) * S, r = 5.2 * s * S * sin(PI * min(1, .25 + q * .75)); if (r > 1.2) { const P = spin(X, Y, [[0, -1.9], [.86, -.3], [.8, .6], [0, 1], [-.8, .6], [-.86, -.3]], d * .5, r); shape(c, P, DROP, 2.4); oval(c, X - r * .25, Y, r * .25, r * .34, WHITE); } }
  }
  const pin = i => .65 + .15 * i;
  const heojun1 = {
    id: 'heojun1', name: '따끔! 침 놓기', owner: '허준', pre: .5, dur: 1.9, at: pin,
    // 침이 박히는 높이: 그 자리에 적이 있으면 모자 위, 없으면 땅
    tip(e, p) { const f = (e.foes || []).find(f => abs(f.x - p[0]) < 30 && abs(f.y - p[1]) < 18); return f ? [f.x, f.y - (f.h || 60) * .74] : [p[0], p[1]]; },
    under(c, t, e) {
      const { x, y } = hero(e), lv = lvOf(e.lv), S = wide(lv), g = life(t, 0, 1.35, .16, .3);
      if (g > .04) { ring(c, x, y + 2, 47 * S * g, 19 * S * g, 6, HERB); ring(c, x, y + 2, 34 * S * g, 13 * S * g, 4, GOLD); }
      (e.spots || []).map(at).forEach((p, i) => {
        const T = t - pin(i), m = life(T, -.5, .02, .15, .05), q = 1.5 - .5 * outC(seg(T, -.5, -.05)); if (m > .04) { ring(c, p[0], p[1], 27 * S * q * m, 11 * S * q * m, 4.5, GOLD); oval(c, p[0], p[1], 9 * m, 4 * m, HERB, 2.4); } // 콕 꽂힐 자리
        for (const [d, r, col] of [[0, 62, GOLD], [.07, 46, WHITE]].concat(lv > 2 ? [[.13, 82, HERB3]] : [])) { const k = seg(T, d, d + .4); if (k > 0 && k < 1) ring(c, p[0], p[1] + 1, (12 + r * outC(k)) * S, (5 + r * .4 * outC(k)) * S, 9 * (1 - k), col); }
      });
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), lv = lvOf(e.lv), S = wide(lv), z = h / 88, P = (e.spots || []).map(at), n = P.length, L = .86 * S ** .8, calm = e.calm;
      const b0 = seg(t, .02, .3); if (b0 > 0 && b0 < 1) leaves(c, x, y - h * .8, t, .6, 5 + lv, 58 * z, 40, .6, 3);
      P.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(([p, i]) => {
        const T = t - pin(i), s = this.tip(e, p), j = i - (n - 1) / 2, H = [x - 8 + j * 31 * S ** .6, y - h * 1.2 + j * j * 4], U = [s[0], s[1] - 105], tilt = j * .13;
        if (T < 0) {
          const r = back(seg(t, .03 + i * .035, .26 + i * .035)); if (r <= 0) return; const f = io(seg(T, -.27, -.08)), d = inC(seg(T, -.08, 0)); let X, Y, a;
          if (f < 1) { const A = [H[0], mix(y - h * .4, H[1], r) + (calm ? 0 : 3 * sin(t * 13 + i * 1.3))], B = [(A[0] + U[0]) / 2, min(A[1], U[1]) - 46]; [X, Y] = bez(A, B, U, f); a = tilt * (1 - f) + .5 * sin(PI * f); if (f > .06) brush(c, path(u => { const q = bez(A, B, U, u); return [q[0], q[1] - 62 * L]; }, 14, max(0, f - .6), f), u => 6.5 * S * u, { col: HERB, lite: HERB3, lw: 2.8 }); }
          else { X = s[0]; Y = mix(U[1], s[1], d); a = 0; brush(c, path(u => [X, mix(U[1] - 150 * L, Y - 70 * L, u)], 8), u => 11 * S * u, { col: GOLD, lite: WHITE, lw: 3 }); }
          needle(c, X, Y, L * min(1, r), a, lv, f >= 1 ? -.13 : 0, f * (1 - d) * 1.4 + (calm ? 0 : .25 * sin(t * 9 + i))); return;
        }
        // 콕! 꽂힌 침은 부르르 떨고, 끝나면 뿅 빠져 반짝이로 사라진다
        const out = seg(t, 1.6 + i * .02, 1.8 + i * .02), amp = (calm ? .05 : .27) * Math.exp(-T * 3.6), a = amp * sin(T * 58), q = .24 * Math.exp(-T * 16) * cos(T * 40);
        const v = .55 * max(0, 1 - T * 1.9); if (v > .08 && !calm) for (const d of [-1, 1]) for (let k = 0; k < 2; k++) { const r = (112 + 4 * k) * L, g = .2 + k * .12 + .07 * sin(T * 46), Q = path(u => { const w = d * g + (u - .5) * .02 * d, m = r - (u * 34 + k * 6) * L; return [s[0] + sin(w) * m, s[1] - cos(w) * m]; }, 6); brush(c, Q, u => (2.7 - k * .7) * sin(PI * min(1, .1 + u * .85)) * min(1, v * 3), { col: WHITE, lw: 2.2 }); }
        if (out < 1) needle(c, s[0], s[1] - 32 * outC(out), L * (1 - inC(out)) * (1 + .1 * sin(PI * out)), a, lv, q, sin(T * 24) * Math.exp(-T * 2.6) * 1.5);
        const b = seg(T, 0, .17); if (b < 1) { const r = (calm ? 30 : 47) * S * (b < .25 ? .8 + b : 1.05 - .75 * inC(b)); burst(c, s[0], s[1], r, 9, .17 + i, [GOLD, LEMON, WHITE], .86); }
        const k = seg(T, .03, .3); if (k > 0 && k < 1) { const M = []; for (let m = 0; m < 6; m++) { const g = PI + (m < 3 ? .1 + m * .34 : PI - .1 - (m - 3) * .34), r0 = (24 + 36 * outC(k)) * S, r1 = r0 + 20 * S * (1 - k) * (.7 + .5 * R(m + i * 3)); M.push(spin(s[0], s[1], [[r0, -3.4 * (1 - k)], [r1, 0], [r0, 3.4 * (1 - k)]], g)); } batch(c, M, WHITE, 2.6); }
        crumbs(c, s[0], s[1] + 6, 17 * S, T - .04, { col: HERB, col2: GOLD, n: 4 + lv, sd: i * 5, v: 58 * S }); leaves(c, s[0], s[1], T - .06, .6, 2 + lv, 46 * S, 26 * S, .46 * S, i * 11);
        ouch(c, s[0], s[1] + 1, T, life(T, .08, 1.87 - pin(i), .14, .16), S ** .5);
        if (out > 0) twinkle(c, [0, 1, 2].map(m => [s[0] + (m - 1) * 17, s[1] - (50 + 26 * R(m + i)) * L - 18 * out, 12 * sin(PI * out)]));
      });
    }
  };

  // ═════════════════════════ 3. 동의보감 펼치기
  // 책장 위 무늬: 짧은 줄과 약초 그림(글자는 쓰지 않는다). 네모 (x, y, w, h) 안, d는 그림이 놓이는 쪽
  function herbArt(c, x, y, s, k) {
    c.beginPath(); c.moveTo(x, y + 22 * s); c.quadraticCurveTo(x - 3 * s, y, x + 1 * s, y - 20 * s); ink(c, 3.4 * s, HERB2);
    if (k) { const Q = [[0, 2], [8, 5], [10, 13], [18, 20], [9, 19], [8, 25], [14, 38], [5, 31], [0, 25], [-5, 32], [-13, 40], [-8, 26], [-9, 19], [-19, 22], [-10, 13], [-8, 5]].map(p => [x + p[0] * s, y + p[1] * s]); c.beginPath(); poly(c, Q); ink(c, 5 * s, AMBER2); fill(c, '#F3C987'); c.beginPath(); for (const [u, v, w] of [[-5, 12, 6], [1, 17, 5], [-4, 22, 5]]) { c.moveTo(x + u * s, y + v * s); c.lineTo(x + (u + w) * s, y + v * s); } ink(c, 1.8 * s, AMBER2); } // 인삼
    for (const [v, d] of k ? [[-20, -1], [-20, 1], [-13, 1], [-13, -1]] : [[-19, 1], [-10, -1], [0, 1], [9, -1]]) { c.save(); c.translate(x, y + v * s); c.rotate(d > 0 ? -.55 : PI + .55); c.scale(.56 * s, .56 * s); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(5, -13, 20, -13, 32, -1); c.bezierCurveTo(20, 11, 6, 11, 0, 0); ink(c, 2.5, HERB2); fill(c, HERB); c.restore(); }
  }
  // 펼친 책의 한쪽 면. 책등에서 바깥 끝 X까지, 끝이 up만큼 들린다. u는 책등 0~끝 1, v는 위 0~아래 1
  const leafAt = (X, up) => (u, v) => [X * u, mix(-62, 62, v) - 15 * sin(PI * min(1, u * 1.25) * .8) - up * u ** 1.4 + 7 * u];
  function side(c, X, up, col, low, art, lw = 0) {
    const f = leafAt(X, up), E = path(u => f(u, 0), 9).concat(path(u => f(1 - u, 1), 9)); shape(c, E, col, lw); const m = abs(X) / 100; if (m < .2) return;
    batch(c, [path(u => f(u * .22, 0), 3).concat(path(u => f((1 - u) * .22, 1), 3))], low, 0); // 책등 쪽 그늘
    c.beginPath(); for (let i = 0; i < 4; i++) { const u = art ? .28 + i * .09 : .5 + i * .115; for (const [a, b] of [[.14, .4 + .1 * R(i + art)], [.56 - .05 * R(i), .84 - .14 * R(i + 4)]]) { if (art && i > 2) continue; c.moveTo(...f(u, a)); c.lineTo(...f(u, b)); } } ink(c, 3.6 * min(1, m + .2), LINE);
    const p = f(art ? .74 : .33, .5); c.save(); c.translate(p[0], p[1]); c.scale(min(1, m), 1); herbArt(c, 0, 0, art ? 1.4 : .95, art); c.restore();
  }
  // 덮인 책: 파란 표지에 하얀 실로 꿰맨 책등과 이름표(글자 없이 잎 하나)
  function closed(c, k) {
    c.save(); c.scale(k, 1); shape(c, [[-47, -62], [49, -62], [49, 66], [-47, 66]], PAPER2, 5); c.fillStyle = PAPER; c.fillRect(-47, 55, 94, 5); shape(c, [[-50, -66], [45, -66], [45, 58], [-50, 58]], BLUE, 4); c.fillStyle = NAVY; c.fillRect(24, -66, 21, 124); c.fillRect(-50, 46, 95, 12); c.fillStyle = SKY; c.fillRect(-47, -63, 68, 5);
    c.beginPath(); c.moveTo(25, -66); c.lineTo(25, 58); for (const v of [-44, -16, 12, 40]) { c.moveTo(25, v); c.lineTo(45, v); } ink(c, 3, WHITE); shape(c, [[-38, -52], [-12, -52], [-12, 18], [-38, 18]], PAPER, 2.6); leaf(c, -25, 2, 1.1, -PI / 2 + .1, 0, 2.4); batch(c, [[[-50, 58], [-50, 38], [-30, 58]], [[-50, -66], [-30, -66], [-50, -46]]], GOLD, 2); c.restore();
  }
  // 커다란 책. o는 펼쳐진 정도(0 덮임, 1 활짝), F는 넘어가는 책장들의 진행(0 왼쪽~1 오른쪽)
  function book(c, x, y, s, a, o, F) {
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const w = min(1.1, abs(o * 2 - 1)); if (o < .5) { closed(c, max(.12, w)); c.restore(); return; }
    const X = 104 * max(.12, w), cov = d => { const f = leafAt(d * (X + 9), 0); return path(u => { const p = f(u, 0); return [p[0], p[1] - 7]; }, 9).concat(path(u => { const p = f(1 - u, 1); return [p[0], p[1] + 15]; }, 9)); };
    batch(c, [cov(-1), cov(1)], BLUE, 5); batch(c, [-1, 1].map(d => { const f = leafAt(d * (X + 9), 0); return path(u => { const p = f(u, 1); return [p[0], p[1] + 9]; }, 9).concat(path(u => { const p = f(1 - u, 1); return [p[0], p[1] + 15]; }, 9)); }), NAVY, 0);
    for (const d of [-1, 1]) { const f = leafAt(d * (X + 9), 0), p = f(1, 0), q = f(1, 1); batch(c, [[[p[0], p[1] - 7], [p[0] - d * 24 * w, p[1] - 9], [p[0], p[1] + 17]], [[q[0], q[1] + 15], [q[0] - d * 24 * w, q[1] + 13], [q[0], q[1] - 9]]], GOLD, 2.4); }
    for (const d of [-1, 1]) for (let i = 2; i >= 0; i--) { c.save(); c.translate(0, i * 3.4); side(c, d * (X + i * 1.6), 0, i ? PAPER2 : PAPER, PAPER2, d > 0 ? 1 : 0, i ? 2 : 1.2); c.restore(); }
    for (const q of F.slice().sort((p, r) => abs(r - .5) - abs(p - .5))) if (q > 0 && q < 1) { const g = io(q); side(c, -cos(PI * g) * X * .98, 58 * sin(PI * g), g < .5 ? WHITE : MINT, g < .5 ? HERB3 : PAPER2, g < .5 ? 0 : 1, 3); }
    c.beginPath(); c.moveTo(0, -60); c.lineTo(0, 66); ink(c, 4); c.beginPath(); c.moveTo(-2, 66); c.quadraticCurveTo(-8, 84, 3, 97); ink(c, 11); c.beginPath(); c.moveTo(-2, 66); c.quadraticCurveTo(-8, 84, 3, 97); ink(c, 5.5, RED); c.restore(); // 빨간 갈피끈
  }
  // 날아가는 책장 한 장: 휘고 뒤집힌다
  function page(c, x, y, s, a, ph) {
    if (s < .1) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const k = .5 + .5 * abs(cos(ph)), b = 9 * sin(ph), f = (u, v) => [u * 17 * k + b * (1 - v * v) * .8, v * 22 + b * u * .5], E = [-1, -.5, 0, .5, 1];
    shape(c, E.map(u => f(u, -1)).concat(E.map(v => f(1, v)), E.map(u => f(-u, 1)), E.map(v => f(-1, -v))), cos(ph) > 0 ? PAPER : MINT, 3 / max(s, .6)); batch(c, [E.map(v => f(1, v)).concat(E.map(v => f(.5, -v)))], PAPER2, 0);
    c.beginPath(); for (const u of [-.62, -.2]) { c.moveTo(...f(u, -.62)); c.lineTo(...f(u, .1)); c.moveTo(...f(u, .34)); c.lineTo(...f(u, .66)); } ink(c, 2.6, LINE); const p = f(.3, .3); leaf(c, p[0], p[1], .5, -1.2, 0, 1.2); c.restore();
  }
  // 병사를 감아 오르는 종이 띠. front면 앞쪽, 아니면 뒤쪽만
  function wrap(c, x, y, h, T, front) {
    const k = seg(T, 0, .66); if (k <= 0 || k >= 1) return; const a1 = outC(k) * TAU * 1.75, a0 = max(0, io(seg(k, .32, 1)) * TAU * 1.75), n = 34, w = h * .46, B = h * .24, P = (a, v) => { const u = a / (TAU * 1.75); return [x + cos(a - .4) * w * (1 - .12 * u), y - h * (.06 + .84 * u) + sin(a - .4) * w * .32 - v * B * min(1, (a1 - a) * 1.4 + .15, (a - a0) * 1.4 + .15)]; };
    let run = []; const put = () => { if (run.length > 1) { shape(c, run.map(a => P(a, 1)).concat(run.slice().reverse().map(a => P(a, 0))), front ? PAPER : HERB3, 2.6); if (front) { batch(c, [run.map(a => P(a, .26)).concat(run.slice().reverse().map(a => P(a, 0)))], HERB3, 0); c.beginPath(); for (let i = 1; i < run.length - 1; i += 2) { c.moveTo(...P(run[i], .82)); c.lineTo(...P(run[i], .42)); } ink(c, 2, LINE); } } run = []; };
    for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); if ((sin(a - .4) > -.04) === front) run.push(a); else put(); } put();
  }
  const rise = i => .95 + .18 * i;
  const heojun = {
    id: 'heojun', name: '동의보감 펼치기', owner: '허준', pre: .7, dur: 2.8, at: rise,
    list: e => (e.units || []).slice(0, 18), go: i => .7 + .05 * (i % 12) + .03 * floor(i / 12), // i번째 병사에게 책장이 떠나는 때. 0.38초 뒤에 닿는다
    // 책의 자리와 크기: 머리 위로 떠올라 화면 안에 머문다
    pos(t, e) {
      const { x, y, h } = hero(e), s = [1, 1.12, 1.24][lvOf(e.lv) - 1], r = back(seg(t, .04, .4)), H = e.W || 960, by = max(y - h * 1.12 - 78 * s, 92 * s), hop = e.calm ? 0 : 4 * sin(t * 5), jab = e.calm ? 0 : .13 * (1 - seg(t, .7, .86)) * (t > .7 ? 1 : 0), off = seg(t, 2.42, 2.76);
      return { x: cl(mix(x + 20, x - 6, r), 122 * s, H - 122 * s), y: mix(y - h * .5, by, r) + hop - 26 * inC(off), s: s * (.25 + .75 * r) * (1 + jab) * (1 - inC(off)) * (t < .02 ? 0 : 1), o: min(back(seg(t, .44, .72)), 1 - io(seg(t, 2.34, 2.56))), a: e.calm ? 0 : .5 * (1 - r) + .07 * sin(t * 34) * seg(t, .28, .42) * (1 - seg(t, .46, .56)) + .025 * sin(t * 3.4) };
    },
    under(c, t, e) {
      const { x, y } = hero(e), lv = lvOf(e.lv), S = wide(lv), g = life(t, 0, 2.5, .16, .3);
      for (let i = 0; i < 3 + (lv > 1 ? 1 : 0); i++) { // 약초 잎을 싣고 퍼지는 고리
        const k = seg(t, .7 + i * .17, 1.65 + i * .17); if (k <= 0 || k >= 1) continue; const o = outC(k), rx = (36 + 265 * o) * S, ry = rx * .42; ring(c, x, y + 2, rx, ry, (i ? 11 : 17) * (1 - k), [HERB, WHITE, GOLD, HERB3][i]);
        if (i % 2 === 0) for (let j = 0, n = 12 + 2 * lv; j < n; j++) { const a = (j + i * .4) / n * TAU + k * .8; leaf(c, x + cos(a) * rx, y + 2 + sin(a) * ry, .95 * S * min(1, k * 6) * (1 - inC(k)), a + 1.9 + .5 * sin(t * 9 + j), j % 3 ? j % 3 - 1 : i ? 2 : 1, 2.8); }
      }
      if (g > .04) { ring(c, x, y + 2, 56 * S * g, 23 * S * g, 7, HERB); ring(c, x, y + 2, 41 * S * g, 16 * S * g, 4.5, GOLD); }
      this.list(e).forEach((u, i) => { const T = t - this.go(i) - .38, h = u.h || 62, m = life(T, 0, 1.15, .14, .3); if (m < .04) return; c.save(); c.globalAlpha = .45; oval(c, u.x, u.y, h * .48 * m, h * .2 * m, HERB3); c.restore(); ring(c, u.x, u.y, h * .48 * m, h * .2 * m, 3.4, HERB); const q = seg(T, 0, .36); if (q < 1) ring(c, u.x, u.y, h * (.4 + .5 * outC(q)), h * (.17 + .2 * outC(q)), 6 * (1 - q), WHITE); wrap(c, u.x, u.y, h, T, false); });
      (e.spots || []).map(at).forEach((p, i) => {
        const T = t - rise(i); if (T < -.45) return; const s = S ** .6, m = life(T, -.45, .02, .16, .05); if (m > .04) { ring(c, p[0], p[1], 27 * s * m, 11 * s * m, 4.5, HERB3); oval(c, p[0], p[1], 15 * m, 6 * m, '#6B4630', 2.6); }
        for (const [d, col] of [[0, HERB], [.09, GOLD]]) { const q = seg(T, d, d + .46); if (q > 0 && q < 1) ring(c, p[0], p[1] + 1, (16 + 58 * outC(q)) * s, (7 + 23 * outC(q)) * s, 9 * (1 - q), col); }
        const k = back(seg(T, -.02, .2)) * (1 - inC(seg(t, 2.35 + i * .03, 2.62 + i * .03))); if (k > .04) { for (const [a, z, v] of [[-.32, 1.25, 0], [PI + .32, 1.25, 0], [-.85, 1.12, 1], [PI + .85, 1.12, 1]]) leaf(c, p[0] + cos(a) * 9 * s, p[1] + 1, z * s ** .5 * k * 1.1, a + (e.calm ? 0 : .06 * sin(t * 6 + i + a)), v); } // 병사 뒤로 활짝 벌어지는 잎
      });
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), lv = lvOf(e.lv), S = wide(lv), B = this.pos(t, e), calm = e.calm, mouth = [B.x, B.y - 24 * B.s];
      // 처음: 등 뒤의 책이 잎 소용돌이를 타고 떠오른다
      for (let i = 0; i < 8 + 2 * lv; i++) { const q = seg(t, .02 + i * .025, .5 + i * .025); if (q > 0 && q < 1) { const a = i * 2.1 + q * 7, r = (52 - 20 * q) * S; leaf(c, x + cos(a) * r, y - q * h * 1.5 + sin(a) * r * .34, .62 * S * sin(PI * q), a + 1.8, i % 3, 2.6); } }
      // 책 둘레의 약초 화환과 금빛 고리
      const w = back(seg(t, .68, .92)) * (1 - inC(seg(t, 2.2, 2.45)));
      if (w > .04) { const rx = 146 * B.s * w, ry = 101 * B.s * w; if (lv > 1) ring(c, B.x, B.y, rx, ry, lv > 2 ? 7 : 5, GOLD); for (let j = 0, n = 14 + 4 * lv; j < n; j++) { const a = j / n * TAU + (calm ? 0 : t * .5); leaf(c, B.x + cos(a) * rx, B.y + sin(a) * ry, (.82 + .1 * lv) * w * (j % 2 ? 1 : .82), a + PI / 2 + (j % 2 ? .55 : -.55), j % (lv > 2 ? 4 : 7) === 3 ? 2 : j % 2, 2.8); } }
      for (let j = 0, n = 12; j < n; j++) { const b = seg(t, .68 + (j % 3) * .02, 1.16 + (j % 4) * .04), a = (j + .5) / n * TAU, o = outC(b); if (b > 0 && b < 1) cloud(c, B.x + cos(a) * (96 + 74 * o) * B.s, B.y + sin(a) * (66 + 46 * o) * B.s, (calm ? 17 : 25) * S ** .6 * sin(PI * min(1, .34 + b * .66)), { col: j % 3 ? MINT : WHITE, shade: HERB3, line: HERB, flip: cos(a) > 0, lobes: PUFF }); } // 활짝! 책 뒤에서 약 김이 뭉게뭉게
      for (const [i, col] of [[0, WHITE], [1, HERB3]]) { const k = seg(t, .72 + i * .08, 1.12 + i * .1); if (k > 0 && k < 1) ring(c, B.x, B.y, (90 + 150 * outC(k)) * S, (62 + 100 * outC(k)) * S, 12 * (1 - k), col); }
      const F = []; for (let i = 0; i < 9 + lv; i++) { const s = .66 + i * (i < 6 ? .085 : .15); F.push(seg(t, s, s + .34)); } book(c, B.x, B.y, B.s, B.a, B.o, F);
      // 넘어가는 책에서 사방으로 흩날리는 책장
      for (let i = 0, n = 5 + 3 * lv; i < n; i++) { const q = seg(t, .72 + i * .07, 1.55 + i * .08); if (q <= 0 || q >= 1) continue; const a = -PI * (.04 + .92 * ((i * .618) % 1)), r = (92 + 105 * R(i + 2)) * S * outC(q); page(c, B.x + cos(a) * r * 1.35 + 14 * sin(q * 9 + i), mouth[1] + sin(a) * r * .55 + 120 * q * q, (.8 + .3 * R(i)) * S ** .5 * min(1, q * 7) * (1 - inC(q)), a + 1.4 + q * 3 * (i % 2 ? 1 : -1), q * 10 + i); }
      // 병사에게 날아가 감싸는 책장
      const U = this.list(e).map((u, i) => [u, i]).sort((p, q) => p[0].y - q[0].y);
      for (const [u, i] of U) { const uh = u.h || 62, T = t - this.go(i) - .38; wrap(c, u.x, u.y, uh, T, true);
        const m = life(T, .22, 1.05, .14, .2); if (m > .05) { const up = 15 * outC(seg(T, .22, .8)); plus(c, u.x, u.y - uh * 1.1 - up, .95 * m * uh / 62, WHITE, HERB3); if (lv > 1) plus(c, u.x + uh * .34, u.y - uh * .86 - up * 1.3, .58 * m * uh / 62, HERB3, HERB); }
        leaves(c, u.x, u.y - uh * .5, T - .3, .5, 3, uh * .6, uh * .3, .4, i * 7); }
      for (const [u, i] of U) { const q = seg(t, this.go(i), this.go(i) + .38); if (q <= 0 || q >= 1) continue; const E = [u.x, u.y - (u.h || 62) * .4], d = i % 2 ? 1 : -1, M = [(mouth[0] + E[0]) / 2 + d * 58, min(mouth[1], E[1]) - 62 - 26 * (i % 3)], f = v => bez(mouth, M, E, v), g = io(q) * .55 + q * .45, p = f(g); brush(c, path(f, 14, max(0, g - .42), g), v => 6.5 * S ** .5 * v, { col: i % 3 ? HERB : GOLD, lite: i % 3 ? HERB3 : LEMON, lw: 2.8 }); page(c, p[0], p[1], (1.02 - .25 * q) * S ** .5 * min(1, q * 6), d * (.4 + q * 5), q * 9 + i); }
      // 쓰러졌던 병사의 자리: 금빛 씨앗이 떨어져 새싹이 톡, 벌떡!
      (e.spots || []).map((p, i) => [at(p), i]).sort((p, q) => p[0][1] - q[0][1]).forEach(([p, i]) => {
        const T = t - rise(i), s = S ** .6, q = seg(T, -.36, 0); if (q > 0 && q < 1) { const f = u => bez(mouth, [(mouth[0] + p[0]) / 2, min(mouth[1], p[1]) - 70], [p[0], p[1] - 4], u), g = q ** 1.3, z = f(g); brush(c, path(f, 16, max(0, g - .4), g), u => 7.5 * s * u, { col: GOLD, lite: WHITE, lw: 3 }); leaf(c, z[0] - 9, z[1], 1.05 * s, .3 + q * 9, 2); }
        if (T < 0 || T > 1.5) return; const k = seg(T, 0, .24);
        if (k < 1) { const L = []; for (let j = 0; j < 5; j++) { const u = j - 2, H = (70 - 13 * abs(u)) * s * outC(k), X = p[0] + u * 15 * s, lo = p[1] - H * inC(k) * .9, z = 5.5 * (1 - k) + 1; L.push([[X - z, lo], [X + u * 5, p[1] - H - 12], [X + z, lo]]); } batch(c, L, HERB3, 2.8); burst(c, p[0], p[1] - 6, 45 * s * back(min(1, k * 3.4)) * (1 - inC(k)), 9, i, [GOLD, LEMON, WHITE], .6); }
        for (let j = 0; j < 4; j++) { const v = seg(T, .02, .56 + j * .04), d = j % 2 ? 1 : -1; if (v > 0 && v < 1) cloud(c, p[0] + d * (16 + (20 + 11 * j) * outC(v)) * s, p[1] + 3 - 3 * j, (12 - j) * s * sin(PI * min(1, .3 + v * .7)), { col: MINT, shade: HERB3, line: HERB, flip: d > 0, lobes: PUFF }); }
        leaves(c, p[0], p[1] - 14, T, .66, 4 + lv, 64 * s, 58 * s, .54 * s, i * 13);
        const v = life(T, .1, 1.3, .18, .2); if (v > .05) sprout(c, p[0], p[1] - 66 * s ** .5 - 5 * outC(seg(T, .1, .3)), .6, v, false, calm ? 0 : .3 * sin(t * 8 + i)); // 머리 위에 돋은 새싹
      });
      const A = []; for (let i = 0; i < 8 + 4 * lv; i++) { const q = seg(t, .78 + i * .09, 1.35 + i * .09); if (q > 0 && q < 1) A.push([B.x + (R(i + 4) - .5) * 330 * S, B.y + (R(i + 21) - .5) * 210 * S - 24 * q, 13 * S ** .5 * sin(PI * q)]); } twinkle(c, A);
      const z = seg(t, 2.52, 2.8); if (z > 0 && z < 1) { leaves(c, B.x, B.y, z * .5, .5, 9, 80 * S, 26, .7 * S, 5); twinkle(c, [[B.x, B.y, 30 * S * sin(PI * z)]], LEMON); }
    }
  };

  const safe = o => { for (const k of ['draw', 'under', 'over']) if (o[k]) { const f = o[k]; o[k] = (c, t, a) => { c.save(); try { f.call(o, c, t, a); } finally { c.restore(); } }; } }; // 선 굵기·투명도가 밖으로 새지 않게 한다
  [mend, heojun1, heojun].forEach(safe);
  return { mend, heojun1, heojun };
})();
