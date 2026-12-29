// 단계마다 다른 스킬 이펙트의 바탕. 1단계는 지금 이펙트 그대로이고, 2단계와 3단계에서는 FXRANK[스킬 id]의 그림을 그 위에 덧그린다(view.js의 fxList).
// FXRANK[스킬 id] = { under(c, t, e), over(c, t, e) }. e.lv가 2 또는 3이고, 나머지 값은 본래 이펙트가 받는 것과 같다. 장수별 그림은 fx_rank1~4.js에 있다
const FXRANK = { breath: { dur: 0 } };   // breath: 거북선이 뿜는 불(fx_rank1.js가 채운다)
// 함께 쓰는 색과 그리기 도우미(fx_hero.js에서 옮겨 적음)
const RANKKIT = (() => {
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', SKY = '#8CEAF4', AQUA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF',
    GOLD = '#FFC42E', AMBER = '#E8901A', LEMON = '#FFF0A0', RED = '#E8305A', ROSE = '#FF7E98', WINE = '#A9173F', FIRE = '#FF7A1F', FLAG = '#E44036',
    DUST = '#F3DDB0', DUST2 = '#D2A763', WOOD = '#B4713A', WOOD2 = '#7E4A25', WOOD3 = '#E0A765', IRON = '#6B7488', IRON2 = '#A9AFBD';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, floor, atan2, hypot, round } = Math, W = 960, H = 540;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, io = k => k * k * (3 - 2 * k);
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  const has = i => !!(i && i.naturalWidth);
  const lvOf = v => cl(round(v || 1), 1, 3);

  // ───────────────────────── 그리기 도우미
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const line = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); };
  const poly = (c, p) => { line(c, p); c.closePath(); };
  const soft = (c, p) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); }; // 모서리를 둥글린 닫힌 선
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const oval = (c, x, y, rx, ry, col, w = 0, rot = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, 0), max(ry, 0), rot, 0, TAU); if (w) ink(c, w * 2); if (col) fill(c, col); };
  const batch = (c, list, col, w = 3) => { if (!list.length) return; c.beginPath(); for (const p of list) poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const dots = (c, list, col, w = 2.5) => { if (!list.length) return; for (const [d, s] of w ? [[w, INK], [0, col]] : [[0, col]]) { c.beginPath(); for (const [x, y, r] of list) if (r > .6) { c.moveTo(x + r + d, y); c.arc(x, y, r + d, 0, TAU); } fill(c, s); } };
  const spin = (x, y, pts, a, s = 1) => { const C = cos(a) * s, S = sin(a) * s; return pts.map(p => [x + p[0] * C - p[1] * S, y + p[0] * S + p[1] * C]); };
  const starPts = (x, y, r, n, inner, rot = 0, sq = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * inner : r; o.push([x + cos(a) * q, y + sin(a) * q * sq]); } return o; };
  const curl = (c, x, y, r, d, a0 = 0, turns = 1.35) => { for (let i = 0; i <= 14; i++) { const u = i / 14, a = a0 + d * u * turns * TAU, q = r * (1 - u * .82); i ? c.lineTo(x + cos(a) * q, y + sin(a) * q) : c.moveTo(x + cos(a) * q, y + sin(a) * q); } };
  // 붓획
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
    if (P.length < 2) return; const N = bone(P, w), m = N[P.length >> 1], s = m[1] > 0 ? -1 : 1;
    c.beginPath(); strokePath(c, P, N, o.dry === undefined ? 16 : o.dry, o.seed || 0, o.cap); if (o.lw !== 0) ink(c, (o.lw || 3.5) * 2); fill(c, o.col);
    if (o.shade) grain(c, P, N, -s * .62, .3, .03, .97, o.shade);
    if (o.lite) { grain(c, P, N, s * .45, .16, .1, .93, o.lite); if (o.fine !== false) grain(c, P, N, s * .02, .055, .02, .55, o.lite); }
  }
  // 구름무늬
  const LOBE = [[-.82, .16, .46], [-.3, -.3, .6], [.38, -.34, .56], [.88, .14, .42], [.05, .24, .64], [1.32, .34, .22], [1.62, .42, .11]];
  function cloud(c, x, y, r, o = {}) {
    if (r < 2) return; const f = o.flip ? -1 : 1, lw = min(3.5, 1.5 + r * .1);
    dots(c, LOBE.map(l => [x + l[0] * r * f, y + l[1] * r, l[2] * r]), o.shade || SKY, lw); dots(c, LOBE.map(l => [x + (l[0] * .92 - .06) * r * f, y + (l[1] - .1) * r, l[2] * r * .8]), o.col || WHITE, 0);
    if (r > 9) { c.beginPath(); curl(c, x - .2 * r * f, y - .06 * r, r * .5, f, f > 0 ? PI * .35 : PI * .65, 1.5); c.moveTo(x + .5 * r * f, y + .3 * r); c.quadraticCurveTo(x + .98 * r * f, y + .42 * r, x + 1.02 * r * f, y + .02 * r); ink(c, max(2, r * .1), o.line || BLUE); }
  }
  const fly = (x, y, t, i, v, up, g = 620) => { const a = R(i) * TAU, q = v * (.45 + .55 * R(i + 50)); return [x + cos(a) * q * t, y + sin(a) * q * .45 * t - up * (.5 + .5 * R(i + 90)) * t + g * t * t / 2]; };
  const ring = (c, x, y, rx, ry, w, col) => { if (rx < 1 || w < .3) return; for (const [d, s] of [[4, INK], [0, col]]) { c.beginPath(); c.ellipse(x, y, rx, max(ry, .5), 0, 0, TAU); c.lineWidth = w + d; c.strokeStyle = s; c.stroke(); } };
  // 큰 그림은 한 번만 그려 두고 옮겨 찍는다. key가 같으면 다시 그리지 않는다
  const kept = {}, sprite = (key, w, h, paint, k = 2) => { let o = kept[key]; if (!o) { o = kept[key] = document.createElement('canvas'); o.width = Math.ceil(w * k); o.height = Math.ceil(h * k); const c = o.getContext('2d'); c.scale(k, k); c.lineJoin = c.lineCap = 'round'; paint(c); o.w = w; o.h = h; } return o; };
  const stamp = (c, o, x, y, s = 1, rot = 0, al = 1, flip = 1) => { if (al <= 0 || s <= 0) return; c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(rot); c.scale(s * flip, s); c.drawImage(o, -o.w / 2, -o.h / 2, o.w, o.h); c.restore(); };
  return { INK, BLUE, NAVY, SKY, AQUA, FOAM, WHITE, GOLD, AMBER, LEMON, RED, ROSE, WINE, FIRE, FLAG, DUST, DUST2, WOOD, WOOD2, WOOD3, IRON, IRON2, PI, TAU, W, H, cl, mix, seg, outC, inC, io, back, R, has, lvOf, ink, fill, line, poly, soft, shape, oval, batch, dots, spin, starPts, curl, brush, cloud, fly, ring, sprite, stamp };
})();
