// 바다 장수 세 명(정운·권준·정걸)의 기본 공격, 보통 스킬, 필살기 이펙트. fx_hero2.js와 약속이 같다.
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 조선군은 왼쪽으로 친다.
//  - hit.jeongun은 t=0, hit.gwonjun은 t=0.18, hit.jeonggeol은 t=0.3에 맞는다.
//  - 소품: 정운은 도깨비 방패와 총통, 권준은 각궁·편전·대나무 통·공작 깃털, 정걸은 화살 다발·파란 깃발·물보라
const FXH3 = (() => {
  const { slash, layers, zap, crumbs, scar, PUFFS } = FXH.kit; // 베기 도우미는 fx_hero.js 것을 쓴다(먼저 읽혀 있어야 한다)
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', DEEP = '#142A6B', SKY = '#8CEAF4', SEA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF',
    GOLD = '#FFC42E', AMBER = '#D98A1C', LEMON = '#FFF0A0', FIRE = '#FF7A1F', WOOD = '#A9652F', WOOD2 = '#6E3F20', WOOD3 = '#DDA05E', STEEL = '#CBD5E7', IRON = '#6B7488',
    UN = '#3FA9E8', PUR = '#7A5BD0', PUR2 = '#43308F', LILAC = '#C9B2FF', PALE = '#F1EAFF', LEAF = '#1E9E57', LEAF2 = '#0F6B45', LEAF3 = '#7FDB6A', MUST = '#E0A63A', BRONZE = '#C98A3A', BRONZE2 = '#8A5422', BAMBOO = '#E3C15A', BAMBOO2 = '#A98630';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, atan2, hypot, round, ceil } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k;
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const life = (t, a, b, i = .15, o = .25) => t < a || t > b ? 0 : min(back(seg(t, a, a + i)), 1 - inC(seg(t, b - o, b)));
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const lvOf = e => cl(round(e.lv || 1), 1, 3), wide = e => [1, 1.15, 1.32][lvOf(e) - 1], X = p => Array.isArray(p) ? p : [p.x, p.y];

  // ───────────────────────── 그리기 도우미
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const soft = (c, p) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); };
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const blob = (c, p, col, w = 3) => { c.beginPath(); soft(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const oval = (c, x, y, rx, ry, col, w = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, 0), max(ry, 0), 0, 0, TAU); if (w) ink(c, w * 2); if (col) fill(c, col); };
  const batch = (c, list, col, w = 3) => { if (!list.length) return; c.beginPath(); for (const p of list) poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const dots = (c, list, col, w = 2.5) => { if (!list.length) return; for (const [d, s] of w ? [[w, INK], [0, col]] : [[0, col]]) { c.beginPath(); for (const [x, y, r] of list) if (r > .9) { const g = r + min(d, r * .75); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } fill(c, s); } };
  const spin = (x, y, pts, a, s = 1) => { const C = cos(a) * s, S = sin(a) * s; return pts.map(p => [x + p[0] * C - p[1] * S, y + p[0] * S + p[1] * C]); };
  const starPts = (x, y, r, n, inner, rot = 0, sq = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * inner : r * (n > 5 && i % 4 ? .78 : 1); o.push([x + cos(a) * q, y + sin(a) * q * sq]); } return o; };
  // 붓획: 뼈대 → 바깥 모양 → 안쪽 결
  function bone(P, w) { const n = P.length, N = []; for (let i = 0; i < n; i++) { const a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1; N.push([-dy / l, dx / l, max(0, w(i / (n - 1)))]); } return N; }
  function strokePath(c, P, N, dry, seed, cap = 1.1) {
    const n = P.length, e = n - 1; c.moveTo(P[0][0] + N[0][0] * N[0][2], P[0][1] + N[0][1] * N[0][2]);
    for (let i = 1; i < n; i++) { const h = N[i][2] * (1 + .07 * sin(i * 2.4 + seed)); c.lineTo(P[i][0] + N[i][0] * h, P[i][1] + N[i][1] * h); }
    const h = N[e][2], tx = N[e][1], ty = -N[e][0]; c.lineTo(P[e][0] + tx * h * cap, P[e][1] + ty * h * cap);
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
    if (P.length < 2) return; const N = bone(P, w), m = N[P.length >> 1], s = o.side || (m[1] > 0 ? -1 : 1);
    c.beginPath(); strokePath(c, P, N, o.dry === undefined ? 16 : o.dry, o.seed || 0, o.cap); if (o.lw !== 0) ink(c, (o.lw || 3.5) * 2); fill(c, o.col);
    if (o.shade) grain(c, P, N, -s * .62, .3, .03, .97, o.shade);
    if (o.lite) grain(c, P, N, s * .4, .2, .1, .95, o.lite);
    if (o.core) grain(c, P, N, 0, .3, .3, 1, o.core);
  }
  // 전통 구름무늬: 뭉글한 덩어리와 말린 줄
  const LOBE = [[-.82, .16, .46], [-.3, -.3, .6], [.38, -.34, .56], [.88, .14, .42], [.05, .24, .64], [1.32, .34, .22], [1.62, .42, .11]], PUFF = LOBE.slice(0, 5);
  function cloud(c, x, y, r, o = {}) {
    if (r < 2) return; const f = o.flip ? -1 : 1, L = o.lobes || LOBE; dots(c, L.map(l => [x + l[0] * r * f, y + l[1] * r, l[2] * r]), o.shade || SKY, min(3.5, 1.5 + r * .1));
    dots(c, L.map(l => [x + (l[0] * .92 - .06) * r * f, y + (l[1] - .1) * r, l[2] * r * .8]), o.col || WHITE, 0);
    if (r > 9 && o.line !== null) { c.beginPath(); for (let i = 0; i <= 14; i++) { const u = i / 14, a = (f > 0 ? PI * .35 : PI * .65) + f * u * 1.5 * TAU, q = r * .5 * (1 - u * .82), X = x - .2 * r * f + cos(a) * q, Y = y - .06 * r + sin(a) * q; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } ink(c, max(2, r * .1), o.line || BLUE); }
  }
  const fly = (x, y, t, i, v, up, g = 620) => { const a = R(i) * TAU, q = v * (.45 + .55 * R(i + 50)); return [x + cos(a) * q * t, y + sin(a) * q * .45 * t - up * (.5 + .5 * R(i + 90)) * t + g * t * t / 2]; };
  const ring = (c, x, y, rx, ry, w, col) => { if (rx < 2 || w < .5) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + min(6, w * 1.3)); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w, col); };
  const studs = (c, L) => { dots(c, L, GOLD, 2.8); dots(c, L.map(p => [p[0] - p[2] * .25, p[1] - p[2] * .3, p[2] * .42]), LEMON, 0); };

  // ───────────────────────── 함께 쓰는 덩어리
  // 큰 번쩍: 맞은 순간 가장 크고 세 겹. k 0~1
  const burst = (c, x, y, r, k, n, rot, cols, sq = 1) => { if (k <= 0 || k >= 1) return; const g = r * (k < .25 ? .8 + 1.2 * k : 1.1) * (1 - inC(k)); cols.forEach((col, i) => shape(c, starPts(x, y, g * [1, .7, .42][i], n, .5, rot + i * .12, sq), col, i ? 0 : 4)); };
  // 앞(왼쪽)으로 밀려가는 초승달 바람. k 0~1
  function gust(c, x, y, r, w, k, col, lite, f = -1, sp = 1.15) { if (k <= 0 || k >= 1) return; const A = [], B = [], g = w * (1 - k ** 2), n = 16; for (let i = 0; i <= n; i++) { const u = i / n, a = (u - .5) * 2 * sp, d = g * sin(PI * u) ** .8; A.push([x + f * cos(a) * r * .55, y + sin(a) * r]); B.push([x + f * (cos(a) * r * .55 - d), y + sin(a) * r * .97]); } shape(c, A.concat(B.slice().reverse()), col, 3.2); if (lite) { c.beginPath(); poly(c, A.slice(3, -5).concat(A.slice(3, -5).map((p, i) => [mix(p[0], B[i + 3][0], .42), mix(p[1], B[i + 3][1], .42)]).reverse())); fill(c, lite); } }
  // 물기둥 왕관: 바깥으로 휘며 끝이 물방울처럼 둥근 물줄기. k 0~1
  function crown(c, x, y, r, k, sd = 0, n = 9, col = SEA, tall = 1) {
    if (k <= 0 || k >= 1) return; const o = outC(k), J = [], g = sin(PI * min(1, .34 + k * .7)); n = max(4, round(n * .72));
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, h = r * tall * (1.62 - .85 * u * u) * (.7 + .45 * R(sd + i)) * g, bx = x + u * r * (.46 + .16 * o); J.push([bx, bx + u * r * (.34 + .62 * o) + r * .1 * (R(sd + i + 3) - .5), y - h, r * (.17 + .1 * R(sd + i + 6)) * (1 - k * .4), h]); }
    const one = (q, dx, up) => { for (const [bx, px, py, w, h] of J) { const W = w * q * 1.35, tw = W * .3, X = mix(bx, px, up) + dx * w, Y = y - h * up; c.moveTo(bx - W + dx * w, y + 3); c.quadraticCurveTo(mix(bx, px, .12) - W * .5 + dx * w, y - h * .6 * up, X - tw, Y); c.arc(X, Y, tw, PI, TAU); c.quadraticCurveTo(mix(bx, px, .4) + W * .5 + dx * w, y - h * .45 * up, bx + W + dx * w, y + 3); c.closePath(); } };
    c.beginPath(); one(1, 0, 1); ink(c, 7); fill(c, col); c.beginPath(); one(.6, -.24, .94); fill(c, SKY); c.beginPath(); one(.26, -.3, .8); fill(c, WHITE);
    const f = [], b = []; J.forEach(([bx, px, py, w], i) => { f.push([px + (px - x) * .2 * o, py - w * 1.5 + 50 * k * k, w * (.34 + .24 * R(sd + i + 5)) * (1 - k * .8)]); b.push([bx - w * .5, y + 4, w * (.75 + .3 * R(sd + i)) * g], [bx + w * .7, y + 5, w * (.6 + .3 * R(sd + i + 9)) * g]); }); dots(c, f, FOAM, 2.6); dots(c, b, SKY, 3); dots(c, b.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .22, p[2] * .78]), WHITE, 0);
  }
  const drops = (c, x, y, t, D, n, v, up, r, sd, col = FOAM) => { const k = t / D; if (k <= 0 || k >= 1) return; const L = []; for (let i = 0; i < n; i++) { const p = fly(x, y, t + .03, sd + i, v, up, 1000), g = r * seg(k, .05, .2) * (1 - k * k) * (.45 + .6 * R(sd + i + 7)); if (g > 1.8) L.push([p[0], p[1], g]); } dots(c, L, col, 2.6); };
  // 뱃머리에 말려 오르는 물마루. f=-1이면 왼쪽으로 말린다
  function curlWave(c, x, y, h, w, t, f = 1) {
    if (h < 6) return; const m = p => [x + f * p[0] * w, y - p[1] * h], q = (...p) => c.quadraticCurveTo(...m(p.slice(0, 2)), ...m(p.slice(2)));
    c.beginPath(); c.moveTo(...m([1.5, 0])); q(1.15, .5, .62, .92); q(.2, 1.2, -.3, .96); q(-.62, .8, -.5, .46); q(-.3, .7, .02, .6); q(.24, .48, .1, .22); q(.02, .06, -.2, 0); c.closePath(); ink(c, 7); fill(c, SEA);
    c.beginPath(); c.moveTo(...m([1.4, .01])); q(1.0, .4, .6, .72); q(.42, .84, .24, .84); q(.5, .5, .3, .2); q(.24, .06, .1, .01); c.closePath(); fill(c, BLUE);
    c.beginPath(); c.moveTo(...m([1.02, .5])); q(.6, .96, .3, 1.02); q(-.1, 1.1, -.34, .92); q(-.6, .76, -.5, .46); q(-.34, .78, 0, .8); q(.5, .82, 1.02, .5); c.closePath(); fill(c, FOAM);
    dots(c, [[-.5, .5, .12], [-.62, .7, .1], [-.36, 1.0, .11], [-.02, 1.1, .09], [-.24, .05, .1], [-.02, .03, .12], [.2, .02, .1]].map((p, i) => [...m(p), p[2] * h * (1 + .15 * sin(t * 18 + i * 2))]), WHITE, 2.6);
  }
  // 배가 가르고 간 물길: 거품 → 하늘빛 → 짙은 속. x0(꼬리)에서 x1(머리)까지
  function wake(c, x0, x1, y, w, z, t, core = BLUE) {
    if (abs(x0 - x1) < 14 || z < .04) return; const n = 30, band = (k, wob) => { const A = [], B = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = mix(x1, x0, u), h = w * z * k * (.35 + .65 * u ** .6) * Math.sqrt(cl((1 - u) * 2.6)) + .1; A.push([x, y - h * (1 + wob * abs(sin(x * .08 + t * 5)))]); B.push([x, y + h * (1 + wob * abs(sin(x * .08 + 1.2 + t * 5)))]); } return A.concat(B.reverse()); };
    shape(c, band(1, .26), WHITE, 3.5); c.beginPath(); poly(c, band(.74, .16)); fill(c, SKY); c.beginPath(); poly(c, band(.52, .1)); fill(c, SEA); c.beginPath(); poly(c, band(.27, 0)); fill(c, core);
  }

  // ───────────────────────── 소품
  // 금빛 도깨비 얼굴. r은 방패 반지름 기준
  function face(c, r, flat) {
    const m = p => p.map(q => [q[0] * r, q[1] * r]), lw = max(1.6, r * .045), mir = p => p.map(q => [-q[0], q[1]]).reverse(), lo = flat ? GOLD : AMBER;
    for (const h of [[[.2, -.36], [.36, -.46], [.46, -.6], [.42, -.76], [.62, -.66], [.66, -.44], [.5, -.24], [.3, -.2]]]) for (const p of [h, mir(h)]) blob(c, m(p), GOLD, lw); // 뿔
    blob(c, m([[-.44, -.36], [-.16, -.5], [.16, -.5], [.44, -.36], [.6, -.12], [.46, .08], [.58, .26], [.44, .5], [.18, .66], [-.18, .66], [-.44, .5], [-.58, .26], [-.46, .08], [-.6, -.12]]), GOLD, lw);
    c.beginPath(); soft(c, m([[-.52, .16], [-.3, .3], [0, .2], [.3, .3], [.52, .16], [.46, .46], [.18, .64], [-.18, .64], [-.46, .46]])); fill(c, lo);
    c.beginPath(); soft(c, m([[-.3, -.36], [0, -.46], [.3, -.36], [.16, -.26], [0, -.3], [-.16, -.26]])); fill(c, LEMON);
    for (const s of [-1, 1]) { oval(c, s * .25 * r, -.08 * r, .13 * r, .12 * r, WHITE, lw * .7); oval(c, s * .22 * r, -.06 * r, .06 * r, .07 * r, INK); const b = [[.04, -.12], [.12, -.28], [.36, -.36], [.52, -.24], [.36, -.2], [.18, -.12]]; blob(c, m(s < 0 ? mir(b) : b), lo, lw * .6); }
    blob(c, m([[-.2, .16], [-.1, .02], [0, -.06], [.1, .02], [.2, .16], [.1, .22], [-.1, .22]]), GOLD, lw * .7); // 코
    c.beginPath(); soft(c, m([[-.4, .24], [-.2, .3], [.2, .3], [.4, .24], [.36, .46], [.16, .54], [-.16, .54], [-.36, .46]])); ink(c, lw); fill(c, INK);
    batch(c, [[-.31, .29, .07, .16], [-.13, .32, .05, .08], [0, .32, .05, .08], [.13, .32, .05, .08], [.31, .29, .07, .16]].map(([u, v, w, h]) => m([[u - w, v], [u + w, v], [u, v + h]])), WHITE, 0); batch(c, [[-.2, .52], [.2, .52]].map(([u, v]) => m([[u - .06, v], [u + .06, v], [u, v - .13]])), WHITE, 0);
  }
  // 도깨비 방패: 나무판, 금테, 금 못. sx로 비스듬히 본다
  function shield(c, x, y, r, sx = .82, rot = 0) {
    if (r < 4) return; c.save(); c.translate(x, y); c.rotate(rot); oval(c, r * .1, r * .03, r * sx, r, WOOD2, 4); c.scale(sx, 1); oval(c, 0, 0, r, r, WOOD3, 0); oval(c, r * .03, r * .04, r * .95, r * .94, WOOD); c.beginPath(); c.arc(0, 0, r * .8, 0, TAU); ink(c, max(2, r * .05)); fill(c, WOOD2);
    c.save(); c.beginPath(); c.arc(0, 0, r * .78, 0, TAU); c.clip(); c.fillStyle = '#8A5129'; for (const u of [-.78, -.24, .3]) c.fillRect(u * r, -r, r * .46, r * 2); c.restore(); studs(c, Array.from({ length: 10 }, (_, i) => [cos(i / 10 * TAU + .3) * r * .9, sin(i / 10 * TAU + .3) * r * .9, r * .065])); face(c, r * .98); c.restore();
  }
  // 방패에서 튀어나온 금빛 얼굴 기운
  function roar(c, x, y, r, k) { if (k <= 0 || k >= 1) return; const g = r * (.55 + .6 * outC(k)); c.save(); c.globalAlpha = 1 - seg(k, .45, 1); c.translate(x, y); burst(c, 0, 0, g * 1.45, min(.6, .1 + k * .5), 10, .1, [UN, SKY, WHITE], .94); face(c, g, true); c.restore(); }
  // 총통: 청동 통에 굵은 마디. (x, y)는 뿌리, a가 커지면 위를 본다. 왼쪽이 앞
  function gun(c, x, y, s, a, kick = 0) {
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.translate(kick, 0); c.beginPath(); c.moveTo(12, -11); c.lineTo(-44, -9); c.lineTo(-46, -13); c.lineTo(-57, -13); c.lineTo(-57, 13); c.lineTo(-46, 13); c.lineTo(-44, 9); c.lineTo(12, 11); c.quadraticCurveTo(20, 0, 12, -11); c.closePath(); ink(c, 8); fill(c, BRONZE);
    c.fillStyle = BRONZE2; c.beginPath(); c.moveTo(14, 2); c.lineTo(-57, 3); c.lineTo(-57, 13); c.lineTo(-46, 13); c.lineTo(-44, 9); c.lineTo(12, 11); c.closePath(); c.fill(); c.fillStyle = LEMON; c.fillRect(-42, -7, 50, 3); c.beginPath(); for (const u of [-30, -14, 2]) c.rect(u, -12, 7, 24); ink(c, 4); fill(c, GOLD); oval(c, -57, 0, 5, 9.5, INK, 2); c.restore();
  }
  // 화살 여러 개. 하나는 [끝 x, 끝 y, 방향, 크기, 길이]. stuck이면 꽂혀서 촉이 안 보인다
  function arrows(c, L, tip = BLUE, w = 2.4, stuck = false) {
    const F = [], T = [], S = [], H = []; for (const [x, y, a, s, l = 60] of L) { if (s < .06) continue; const p = q => spin(x, y, q, a, s); S.push(p([[-l, -2], [-10, -2], [-10, 2], [-l, 2]])); H.push(p([[-15, -6], [0, 0], [-15, 6], [-11, 0]])); F.push(p([[-l - 7, -8], [-l + 11, -8], [-l + 18, 0], [-l + 11, 8], [-l - 7, 8], [-l - 1, 0]])); T.push(p([[-l - 7, -8], [-l, -8], [-l + 5, 0], [-l, 8], [-l - 7, 8], [-l - 1, 0]])); }
    batch(c, S, WOOD3, w * .8); if (!stuck) batch(c, H, STEEL, w); batch(c, F, WHITE, w); batch(c, T, tip, 0);
  }
  // 밧줄로 묶은 화살 다발. 앞이 왼쪽
  function bundle(c, x, y, s, a, tip = BLUE) {
    if (s < .06) return; const L = [], C = (u, v) => spin(x, y, [[u, v]], a, s)[0]; for (const v of [-15, 15, -8, 8, 0]) { const p = C(-38 + abs(v) * .6, v * .8); L.push([p[0], p[1], a + PI + v * .013, s * 1.12, 70]); } arrows(c, L, tip, min(2.6, 2.6 * s ** .5));
    for (const u of [-12, 12]) { shape(c, spin(x, y, [[u - 5, -16], [u + 5, -16], [u + 6, 0], [u + 5, 16], [u - 5, 16], [u - 4, 0]], a, s), MUST, 2.6); c.beginPath(); for (const v of [-9, -1, 7]) { const p = C(u - 4, v + 3), q = C(u + 4, v - 3); c.moveTo(...p); c.lineTo(...q); } ink(c, 1.8 * s, WOOD2); }
  }
  // 파란 제비꼬리 깃발. (x, y)는 깃대 밑, 깃발은 왼쪽으로 나부낀다
  function flag(c, x, y, h, a, t, k = 1) {
    if (k < .03) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.beginPath(); c.rect(-h * .026, -h, h * .052, h); ink(c, 6); fill(c, WOOD); c.beginPath(); c.rect(-h * .035, -h * .98, h * .07, h * .05); c.rect(-h * .035, -h * .5, h * .07, h * .05); ink(c, 4); fill(c, GOLD);
    const A = [], B = [], w = u => sin(t * 13 - u * 4.8) * h * .06 * u; for (let i = 0; i <= 10; i++) { const u = i / 10; A.push([-u * h * .78, -h * .93 + w(u)]); B.push([-u * h * .78, -h * .5 + w(u)]); } const tail = [-h * .6, -h * .715 + w(.8)];
    shape(c, [...A, tail, ...B.slice().reverse()], BLUE, 3.6); const M = (i, k) => [mix(A[i][0], B[i][0], k), mix(A[i][1], B[i][1], k)], I = [...A.keys()]; c.beginPath(); poly(c, I.slice(0, 9).map(i => M(i, .74)).concat(B.slice().reverse())); fill(c, NAVY); c.beginPath(); poly(c, I.slice(1, 10).map(i => M(i, .08)).concat(I.slice(1, 9).map(i => M(i, .22)).reverse())); fill(c, '#6FA8FF');
    dots(c, [[0, -h * 1.03, h * .055]], GOLD, 3); c.restore();
  }
  // 공작 깃털. (x, y)는 뿌리, a 쪽으로 s만큼 뻗는다
  function plume(c, x, y, s, a, w = 1) {
    if (s < 6) return; const p = q => spin(x, y, q.map(([u, v]) => [u, v * w]), a, s); c.beginPath(); c.moveTo(x, y); c.lineTo(...p([[.6, 0]])[0]); ink(c, 6); c.beginPath(); c.moveTo(x, y); c.lineTo(...p([[.6, 0]])[0]); ink(c, 2.4, LEAF3);
    const E = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1, g = PI * (1 + u) - PI; E.push([.72 + cos(g) * .3 * (i % 2 ? 1 : .88), sin(g) * .21 * (i % 2 ? 1.08 : .84)]); } shape(c, p(E), LEAF, 3); c.beginPath(); poly(c, p(E.map(([u, v]) => [mix(.76, u, .74), v * .72 + .02]))); fill(c, LEAF3);
    const [ex, ey] = p([[.79, 0]])[0]; for (const [rx, ry, col] of [[.145, .125, GOLD], [.105, .09, SEA], [.066, .06, DEEP]]) { c.beginPath(); c.ellipse(ex, ey, rx * s, ry * s * w, a, 0, TAU); if (col === GOLD) ink(c, 2.6); fill(c, col); } dots(c, [[ex - .02 * s, ey - .025 * s, .018 * s]], WHITE, 0);
  }
  // 활짝 펴지는 공작 깃털 부채
  function fan(c, x, y, r, k, n, t) { if (k < .04) return; const o = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; o.push([abs(u), u]); } o.sort((a, b) => b[0] - a[0]); for (const [d, u] of o) plume(c, x, y, r * k * (1 - .14 * d), -PI / 2 + u * 1.32 * min(1, k) + .025 * sin(t * 7 + u * 5), .92); }
  // 팔랑팔랑 떨어지는 깃털
  const feathers = (c, x, y, t, D, n, s, sd, v = 150) => { const k = t / D; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = PI * (1.1 + .8 * (i + .5) / n), q = v * outC(min(1, k * 1.5)) * (.6 + .5 * R(sd + i)); plume(c, x + cos(a) * q + 12 * sin(t * 7 + i * 2), y + sin(a) * q * .8 + 95 * k * k, s * (1 - inC(k)) * (.8 + .4 * R(sd + i + 4)), a + .7 * sin(t * 6 + i), .9); } };
  // 각궁. (x, y)는 줌통, 왼쪽을 겨눈다. pull은 시위를 당긴 길이
  function bow(c, x, y, s, pull, a = 0) {
    if (s < .06) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const U = [[-4, 0], [-6, -16], [0, -34], [13, -52], [23, -66], [22, -78], [10, -90]], q = pull * .25, H = f => U.map(([u, v], i) => [u + q * (i / 6) ** 1.5, v * f * (1 - q * .004)]);
    c.beginPath(); for (const f of [1, -1]) { const p = H(f)[5]; c.moveTo(...p); c.lineTo(22 + pull, 0); } ink(c, 5.5); c.beginPath(); for (const f of [1, -1]) { const p = H(f)[5]; c.moveTo(...p); c.lineTo(22 + pull, 0); } ink(c, 2.4, WHITE);
    const P = H(1).reverse().concat(H(-1).slice(1)), sm = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 4; j++) { const u = j / 4, g = i ? P[i - 1] : P[i], b = P[i], d = P[i + 1], e = P[i + 2] || d; sm.push([0, 1].map(z => .5 * (2 * b[z] + (d[z] - g[z]) * u + (2 * g[z] - 5 * b[z] + 4 * d[z] - e[z]) * u * u + (3 * b[z] - g[z] - 3 * d[z] + e[z]) * u ** 3))); } sm.push(P[P.length - 1]);
    brush(c, sm, u => 3.4 + 4 * sin(PI * u), { col: WOOD, lite: WOOD3, dry: 0, lw: 3.2, side: 1 }); const n = sm.length - 1; for (const u of [.12, .3, .46, .54, .7, .88]) { const i = round(u * n); dots(c, [[...sm[i], u > .4 && u < .6 ? 8.4 : 6.4]], BAMBOO, 2.4); } c.restore();
  }
  // 편전을 쏘는 대나무 통. (x, y)는 앞 끝, 왼쪽을 본다
  function tube(c, x, y, s) { if (s < .06) return; c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -11); c.lineTo(66, -9); c.lineTo(66, 9); c.lineTo(0, 11); c.closePath(); ink(c, 8); fill(c, BAMBOO); c.fillStyle = BAMBOO2; c.fillRect(0, 2, 66, 7); c.fillStyle = LEMON; c.fillRect(4, -7, 58, 3); c.beginPath(); for (const u of [16, 44]) c.rect(u, -12, 7, 24); ink(c, 4); fill(c, LEAF); oval(c, 0, 0, 5, 11, INK, 3); oval(c, 0, 0, 3, 7.5, PUR2); c.restore(); }
  // 빛줄기 화살: x0(꼬리)에서 x1(머리)까지 곧게. 먹선 → 짙은 보라 → 보라 → 연보라 → 흰 속
  function lance(c, x0, y0, x1, y1, w, sd = 0, col = [PUR2, PUR, LILAC, WHITE]) {
    const L = hypot(x1 - x0, y1 - y0), a = atan2(y1 - y0, x1 - x0); if (L < 12 || w < 1) return; const n = 18, body = (k, l0, wob) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const u = mix(l0, 1, i / n), h = w * k * u ** .8 * min(1, (1 - u) * L / (w * 2.6)); A.push([u * L, -h * (1 + wob * sin(i * 2.3 + sd))]); B.push([u * L, h * (1 + wob * sin(i * 2.9 + sd * 2))]); } return spin(x0, y0, A.concat(B.reverse()), a); };
    shape(c, body(1, 0, .14), col[0], 4); [[.76, .06], [.5, .2], [.25, .38]].forEach(([k, l], i) => { c.beginPath(); poly(c, body(k, l, .06)); fill(c, col[i + 1]); });
  }
  // 바람을 꿰뚫은 고리
  const hoop = (c, x, y, r, k, col = LILAC, a = 0) => { if (k <= 0 || k >= 1) return; const g = r * (.5 + .7 * outC(k)), w = 6 * (1 - k); for (const [q, cc] of [[w + min(6, w * 1.3), INK], [w, col]]) { c.beginPath(); c.ellipse(x, y, g * .34, g, a, 0, TAU); ink(c, q, cc); } };
  // 조각: 끝이 뾰족한 토막
  const SLIV = [[-14, 0], [-2, -4.5], [10, 0], [-2, 4.5]];
  const slivers = (c, x, y, t, D, n, v, s, sd, cols) => { const k = t / D; if (k <= 0 || k >= 1) return; const L = cols.map(() => []); for (let i = 0; i < n; i++) { const p = fly(x, y, t + .04, sd + i, v, v * .9, 800), g = s * seg(k, .06, .2) * (1 - inC(k)) * (.7 + .6 * R(sd + i)); if (g > .25) L[i % cols.length].push(spin(p[0], p[1], SLIV, i * 1.9 + t * 9 * (i % 2 ? 1 : -1), g)); } L.forEach((l, i) => batch(c, l, cols[i], 2.6)); };

  // ───────────────────────── 정운 기본 공격: 방패로 툭, 칼로 슥, 방패로 쾅
  const BLADE = ['#0F4C8C', UN, WHITE, SKY];
  const hitUn = {
    dur: .72, draw(c, t, a) {
      const n = (a.n || 0) % 3, lv = lvOf(a), big = n === 2, z = (a.h || 82) / 82 * (.92 + .1 * lv), { x, y, tx, ty } = a, cy = y - (a.h || 82) * .46, len = max(a.len || 0, 90);
      scar(c, tx, ty + 5, (32 + 6 * lv) * (big ? 1.4 : 1), t, true);
      if (n === 1) {
        const o = { x: x - 8 * outC(seg(t, 0, .3)), y: cy, rx: len * (.95 + .04 * lv), ry: (52 + 5 * lv) * z, w: (30 + 3 * lv) * z }; layers(c, o, 1, t, lv, BLADE); slash(c, o, 1, t, BLADE);
        crumbs(c, tx, ty, (23 + 2 * lv) * z, t, { col: UN, col2: GOLD, puff: PUFFS(true), n: 4 + lv, sd: 9, v: 62 * z }); zap(c, tx - 4, ty - 32 * z, (32 + 4 * lv) * z, t, SKY); return;
      }
      const go = outC(seg(t, -.08, .03)), off = inC(seg(t, big ? .3 : .18, big ? .52 : .36)), r = (big ? 50 : 35) * z, hx = tx + r * .5, sx = mix(mix(x - 10, hx, go), x - 30, off * .8), sy = mix(cy, mix(cy, ty - 34 * z, .5), go), T = max(t, 0);
      // 방패 뒤로 끌리는 물빛 붓획
      const f = 1 - inC(seg(t, .08, .34)); if (go > .1 && f > .04) for (let i = 0; i < (big ? 3 : 2) + (lv > 1 ? 1 : 0); i++) { const yy = sy + [-.56, .52, -.02, .9][i] * r, P = []; for (let j = 0; j < 12; j++) { const u = j / 11; P.push([mix(x + 26 + 14 * R(i), sx, u), yy + 6 * sin(u * 5 + i * 2)]); } brush(c, P, u => (3 + [12, 10, 15, 8][i] * u) * z * f, { col: [UN, BLUE, SKY, GOLD][i], lite: [SKY, UN, WHITE, LEMON][i], dry: 18, seed: i * 3 }); }
      if (big) { crown(c, tx - 8, ty + 8, 58 * z, seg(t, 0, .6), 5, 9); for (let i = 0; i < 2; i++) { const k = seg(t, i * .06, .4 + i * .07); ring(c, tx, ty + 6, (30 + 74 * outC(k)) * z, (12 + 27 * outC(k)) * z, 11 * (1 - k) * (k > 0 ? 1 : 0), i ? GOLD : FOAM); } }
      for (let i = 0; i < (big ? 2 : 1) + (lv > 1 ? 1 : 0); i++) gust(c, hx - r * .5 - (big ? 90 : 58) * z * outC(seg(t, i * .05, .4 + i * .05)), sy, r * (1.25 + .22 * i), (big ? 24 : 17) * z, seg(t, i * .05, .36 + i * .06), i % 2 ? GOLD : UN, i % 2 ? LEMON : WHITE);
      const sc = r * (t < 0 ? 1 : 1 + .22 * (1 - seg(t, 0, .1))) * (1 - off); shield(c, sx, sy, sc, .84, -.12 + (a.calm ? 0 : .1 * sin(T * 60) * (1 - seg(t, 0, .16))));
      burst(c, hx - r * .8, sy, (big ? 60 : 42) * z, seg(t, -.01, .13), 9, .2, [GOLD, LEMON, WHITE]);
      const k = seg(t, .02, .5), S = []; if (k > 0 && k < 1) for (let i = 0; i < 4 + 2 * lv + (big ? 4 : 0); i++) { const p = fly(hx - r * .6, sy, k * .42, n * 7 + i, 220 * z, 250, 800); S.push([p[0], p[1], 6 * seg(k, .05, .2) * (1 - k * k)]); } studs(c, S); // 금 못
      crumbs(c, tx, ty, (big ? 30 : 23) * z, t, { col: UN, col2: GOLD, puff: PUFFS(true), n: 3 + lv, sd: n * 9, v: 62 * z }); if (big) roar(c, hx - r * 1.35 - 22 * outC(seg(t, .04, .4)), sy - 4, 46 * z * (.9 + .1 * lv), seg(t, .04, .5));
    }
  };

  // ───────────────────────── 정운 「앞장서라」: 도깨비 방패를 앞세워 물살을 가르며 내달린다
  const jeongun1 = {
    id: 'jeongun1', name: '앞장서라', owner: '정운', pre: .35, dur: 1.5,
    under(c, t, e) {
      const S = wide(e), { x, y } = e.hero, [x0] = X(e.from || [x, y]), reach = e.reach || 200, half = e.half || 60;
      if (t < .5) { const g = life(t, .02, .5, .1, .12), L = [], M = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const u = (i + (e.calm ? .5 : (t * 2.6) % 1)) / 4, s = g * sin(u * PI) * (j === 1 ? 1.25 : .9); if (s > .1) (j === 1 ? M : L).push(spin(x0 - 50 - u * reach * .95, y + (j - 1) * half * .72, [[-18, 0], [6, -16], [16, -16], [-3, 0], [16, 16], [6, 16]], 0, s)); } batch(c, L, WHITE, 3); batch(c, M, GOLD, 3); } // 내달릴 길
      const tail = mix(x0 + 12, x + 20, inC(seg(t, .85, 1.46))), z = back(seg(t, .35, .5)) * (1 - inC(seg(t, 1.1, 1.48))); wake(c, tail, x - 40, y + 4, 40 * S, z, e.calm ? 0 : t);
      for (let i = 0; i < 3; i++) { const k = seg(t, .95 + i * .07, 1.36 + i * .05); ring(c, x - 60 * S, y + 6, (40 + 100 * outC(k)) * S, (16 + 40 * outC(k)) * S, 12 * (1 - k) * (k > 0 ? 1 : 0), [FOAM, GOLD, SKY][i]); }
    },
    over(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, [x0] = X(e.from || [x, y]), T = e.calm ? 0 : t, cy = y - h * .42, r = 45 * S, run = t > .33 && t < .97, X1 = x - 44 * S;
      if (run) { // 위아래로 끌리는 물빛 자락
        const q = seg(t, .35, .48); for (let i = 0; i < 3 + lv; i++) { const yy = cy + [-.95, .95, -.3, .4, -1.35, 1.3][i] * r, l = min(x0 - x + 60, 130 + 60 * R(i)) * q, P = []; if (l < 24) continue; for (let j = 0; j < 14; j++) { const u = j / 13; P.push([X1 + 12 + l * (1 - u) + 16 * R(i), yy + 8 * sin(u * 6 + T * 22 + i * 2) * (1 - u)]); } brush(c, P, u => (2 + [15, 15, 9, 9, 7, 7][i] * u ** .8) * S * q, { col: [UN, BLUE, SKY, WHITE, GOLD, GOLD][i], lite: [WHITE, SKY, WHITE, SKY, LEMON, LEMON][i], dry: 22, seed: i * 4, lw: 3 }); }
        for (const [i, s] of [[0, .6], [1, 1]]) curlWave(c, X1 - 4 + 26 * i, y + 2 + 14 * i, (50 + 12 * i + 6 * sin(T * 26 + i)) * S * q, 40 * S, T + i); // 방패 앞에서 말리는 물결
        for (let i = 0; i < 2; i++) { const k = ((t * 5 + i * .5) % 1); gust(c, X1 - r * .3 - 26 * k, cy, r * (1.15 + .35 * k), 13 * S, .15 + k * .85, i ? SKY : WHITE, null); }
        const D = []; for (let i = 0; i < 16; i++) { const k = (t * 3.4 + R(i)) % 1; D.push([X1 + 10 + 120 * k, y - 8 - 66 * sin(k * PI * .8) * R(i + 5) * S, (5 + 5 * R(i + 8)) * (1 - k) * S * q]); } dots(c, D, FOAM, 2.6);
      }
      // 방패: 치켜들기 → 앞세우기 → 끝에서 쾅
      const up = back(seg(t, .02, .2)), ram = seg(t, .9, .97), gone = inC(seg(t, 1.2, 1.44)), sr = r * up * (1 - gone) * (t >= .95 ? 1 + .4 * (1 - seg(t, .95, 1.12)) : 1), sx = X1 + 14 * (1 - seg(t, .3, .4)) - 26 * S * outC(ram) * (1 - gone), sy = cy - 22 * (1 - seg(t, .24, .36)) + (run ? 3 * sin(T * 40) : 0);
      if (t < .36) { const k = seg(t, .1, .36); hoop(c, sx, sy, r * 1.5, k, GOLD); }
      const b = t - .95, bx = sx - r * .5; if (b > -.01) { crown(c, bx, y + 10, 84 * S, seg(b, 0, .54), 3, 11); for (let i = 0; i < 2 + lv; i++) gust(c, bx - (70 + 46 * i) * S * outC(seg(b, i * .04, .46 + i * .02)), cy, r * (1.35 + .2 * i), 26 * S, seg(b, i * .04, .42 + i * .04), [UN, GOLD, BLUE, SKY, GOLD][i], [WHITE, LEMON, SKY, WHITE, LEMON][i]); }
      shield(c, sx, sy, sr, .86, -.1 + (run ? .05 * sin(T * 34) : 0));
      if (t > .14 && t < .34) shape(c, starPts(sx - r * .5, sy - r * .55, 24 * S * sin(PI * seg(t, .14, .34)), 4, .2, t * 3), WHITE, 3); // 금테의 반짝임
      if (b > -.01) { burst(c, bx, sy, 86 * S, seg(b, -.01, .15), 10, .15, [GOLD, LEMON, WHITE]); const k = seg(b, .01, .52), G = []; if (k > 0 && k < 1) for (let i = 0; i < 10 + 4 * lv; i++) { const p = fly(bx, sy, k * .46, i + 40, 330 * S, 330, 900); G.push([p[0], p[1], 7.5 * seg(k, .05, .2) * (1 - k * k)]); } studs(c, G); drops(c, bx, y - 20, b, .5, 8 + 3 * lv, 380 * S, 420, 8 * S, 70); for (const s of [-1, 1]) cloud(c, bx + s * (40 + 60 * outC(seg(b, .02, .5))) * S, y + 2 - 14 * seg(b, 0, .5), 24 * S * sin(PI * min(1, .25 + .75 * seg(b, .02, .5))) * (b > .02 ? 1 : 0), { flip: s < 0 }); roar(c, bx - 40 * S * outC(seg(b, .03, .5)), sy - 6, 66 * S, seg(b, .06, .52)); }
    }
  };

  // ───────────────────────── 정운 필살기 「총통 일제히」: 뱃전에서 총통이 차례로 불을 뿜는다
  // 포탄이 바다에서 터진다: 번쩍 → 불구름과 물기둥 → 연기. n은 터진 뒤 초, D는 사라지는 길이
  function shellBoom(c, x, y, s, n, D, sd) {
    if (n < 0 || n >= D) return; const k = n / D; crown(c, x, y + 6, 54 * s, k * .98 + .01, sd, 9, SEA, 1.12); const S = [], F = [];
    for (let i = 0; i < 6; i++) { const a = PI + (i + .5) / 6 * PI, q = 30 * s * outC(min(1, k * 1.4)); S.push([x + cos(a) * q, y - 24 * s + sin(a) * q * .8 - 26 * k * s, 17 * s * (.8 + .4 * R(sd + i)) * sin(PI * min(1, .4 + k * .6))]); }
    if (k > .34) { dots(c, S, '#8793B5', 3); dots(c, S.map(p => [p[0] - p[2] * .15, p[1] - p[2] * .22, p[2] * .72]), '#E3E9F6', 0); }
    else { dots(c, S, FIRE, 3.2); for (const p of S) F.push([mix(p[0], x, .22), mix(p[1], y - 26 * s, .22), p[2] * .8]); dots(c, F, GOLD, 0); }
    burst(c, x, y - 28 * s, 62 * s, seg(n, 0, .13), 9, .16 + sd, [FIRE, GOLD, WHITE]); slivers(c, x, y - 24 * s, n, D, 8, 260 * s, s, sd + 20, [WOOD3, GOLD, FIRE]);
  }
  const jeongun = {
    id: 'jeongun', name: '총통 일제히', owner: '정운', pre: .6, dur: 2.8, at: i => .75 + .2 * i,
    guns(e, t) { const n = 3 + lvOf(e), S = wide(e), { x, y } = e.hero, o = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1; o.push({ x: x + 4 + u * (52 + 6 * n) * S ** .5, y: y - 4 - 3 * u, a: .46 + .1 * u, s: .82 * S ** .6 * back(seg(t, .24 + i * .03, .42 + i * .03)) * (1 - inC(seg(t, 2.6, 2.8))), kick: 0, i }); } (e.spots || []).forEach((_, i) => { const d = t - (this.at(i) - .28), g = o[i * 2 % n]; if (d >= 0 && d < .3) g.kick = 24 * (d < .03 ? 1 : 1 - outC(seg(d, .03, .3))); }); return o; },
    mouth: g => spin(g.x, g.y - 6, [[-60, 0]], g.a, g.s)[0],
    under(c, t, e) {
      const S = wide(e), { x, y } = e.hero, T = e.calm ? 0 : t, z = back(seg(t, .1, .36)) * (1 - inC(seg(t, 2.5, 2.8))); if (z > .04) { oval(c, x - 20, y + 10, 118 * S * z, 32 * S * z, WHITE, 3.5); oval(c, x - 20, y + 10, 107 * S * z, 27 * S * z, SEA); oval(c, x - 20, y + 9, 84 * S * z, 19 * S * z, BLUE); const f = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; f.push([x - 20 + cos(a) * 118 * S * z, y + 10 + sin(a) * 31 * S * z, (7 + 4 * sin(i * 2.4 + T * 8)) * z]); } dots(c, f, FOAM, 2.8); }
      for (let i = 0; i < 2; i++) { const k = seg(t, .16 + i * .2, .56 + i * .2); ring(c, x, y + 6, (60 + 170 * outC(k)) * S, (22 + 62 * outC(k)) * S, 11 * (1 - k) * (k > 0 ? 1 : 0), i ? UN : GOLD); }
      (e.spots || []).forEach((p, i) => { const [px, py] = X(p), a = this.at(i), k = back(seg(t, a - .46, a - .28)) * (t < a ? 1 : 0), n = seg(t, a, min(2.8, a + .55)); if (k > .02) { const r = (1.45 - .45 * k) * S; ring(c, px, py + 4, 38 * r, 16 * r, 5 * k, GOLD); const L = []; for (let j = 0; j < 4; j++) { const g = j * PI / 2 + t * 2; L.push([[px + cos(g) * 50 * r, py + 4 + sin(g) * 21 * r], [px + cos(g + .24) * 34 * r, py + 4 + sin(g + .24) * 14 * r], [px + cos(g - .24) * 34 * r, py + 4 + sin(g - .24) * 14 * r]]); } batch(c, L, WHITE, 2.4); } if (n > 0 && n < 1) { ring(c, px, py + 4, (24 + 56 * outC(n)) * S, (10 + 23 * outC(n)) * S, 9 * (1 - n), FOAM); ring(c, px, py + 4, (14 + 30 * outC(n)) * S, (6 + 12 * outC(n)) * S, 6 * (1 - n), GOLD); } });
    },
    over(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, T = e.calm ? 0 : t, G = this.guns(e, t), P = (e.spots || []).map(X);
      if (t < .8) { // 도깨비 방패를 높이 들고 칼등으로 두 번 울린다
        const g = life(t, 0, .78, .14, .18), sy = y - h * 1.12 - 20 * S, r = 62 * S; for (const [b, i] of [[.14, 0], [.34, 1]]) { const k = seg(t, b, b + .4); for (const f of [-1, 1]) gust(c, x + f * (r * .5 + 70 * outC(k)), sy, r * (1 + .3 * k), 20 * S, k, i ? GOLD : UN, WHITE, f, 1); }
        const sh = e.calm ? 0 : 5 * sin(t * 70) * max(1 - seg(t, .14, .3), t > .34 ? 1 - seg(t, .34, .5) : 0) * (t > .14 ? 1 : 0); shield(c, x - 6 + sh, sy, r * g * (1 + .14 * (1 - seg(t, .34, .5)) * (t > .34 ? 1 : 0)), .92, -.06); burst(c, x - 6 - r * .5, sy + r * .3, 40 * S, seg(t, .13, .27), 8, .1, [GOLD, WHITE]); burst(c, x - 6 - r * .5, sy - r * .3, 48 * S, seg(t, .33, .48), 8, .3, [GOLD, WHITE]);
      }
      const ord = P.map((_, i) => i).sort((a, b) => P[a][1] - P[b][1]); for (const i of ord) shellBoom(c, P[i][0], P[i][1], (.92 + .12 * lv) * (i === P.length - 1 ? 1.25 : 1), t - this.at(i), min(.56, 2.8 - this.at(i)), i * 13);
      const rl = back(seg(t, .16, .34)) * (1 - inC(seg(t, 2.6, 2.8))); if (rl > .04) { // 총통을 얹은 뱃전: 파란 방패판에 금 못
        const w = (74 + 6 * G.length) * S ** .5, m = p => p.map(([u, v]) => [x + 4 + u * w, y + 8 + v * 15 * S ** .5 * rl]); shape(c, m([[-1.12, -1], [1.06, -1.1], [.98, 1], [-.94, 1]]), WOOD, 4); c.beginPath(); poly(c, m([[-1.02, .2], [1.02, .2], [.98, 1], [-.94, 1]])); fill(c, WOOD2); const B = []; for (let i = 0; i < G.length; i++) { const u = -1 + 2 * i / G.length + .03, d = 2 / G.length - .06; B.push(m([[u, -.72], [u + d, -.74], [u + d, .3], [u, .3]])); } batch(c, B, BLUE, 2.4); studs(c, B.map(p => [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[2][1]) / 2, 3.6 * rl])); }
      for (const g of G) gun(c, g.x, g.y - 6, g.s, g.a, g.kick);
      P.forEach(([px, py], i) => {
        const go = this.at(i) - .28, n = t - go, g = G[i * 2 % G.length], [mx, my] = this.mouth({ ...g, s: max(g.s, .5) }); if (n < 0 || n > .6) return; const D = [];
        for (let j = 0; j < 6; j++) { const k = seg(n, 0, .55), q = outC(k); D.push([mx - (10 + 15 * j) * q * S, my - (4 + 6 * j) * q * S - 16 * k + (j % 2 ? 9 : -7) * q, (17 - 1.6 * j) * S * sin(PI * min(1, .34 + k * .68))]); } if (n < .55) { dots(c, D, '#A9B6D2', 3); dots(c, D.map(p => [p[0] - p[2] * .15, p[1] - p[2] * .22, p[2] * .74]), WHITE, 0); }
        const f = seg(n, -.01, .14); if (f > 0 && f < 1) { const l = 74 * S * (1 - inC(f)), w = 17 * S * (1 - f * .6), F = (l, w) => spin(mx, my, [[6, -w * .5], [-l * .3, -w * 1.2], [-l * .5, -w * .5], [-l * .75, -w * .95], [-l, 0], [-l * .7, w * .8], [-l * .5, w * .45], [-l * .3, w * 1.2], [6, w * .5]], g.a); shape(c, F(l, w), FIRE, 4); shape(c, F(l * .74, w * .66), GOLD, 0); shape(c, F(l * .46, w * .36), WHITE, 0); } // 포구의 불길
        const k = seg(n, 0, .28); if (k <= 0 || k >= 1) return; const H = 70 + .16 * abs(mx - px), at = u => [mix(mx, px, u), mix(my, py - 14, u) - sin(u * PI) * H], Q = []; for (let j = 0; j < 12; j++) Q.push(at(mix(max(0, k - .42), k, j / 11))); brush(c, Q, u => (.8 + 10 * u) * S, { col: FIRE, lite: GOLD, dry: 0, lw: 3 }); const p = at(k); dots(c, [[p[0], p[1], 12.5 * S]], IRON, 4); dots(c, [[p[0] - 4 * S, p[1] - 4 * S, 4 * S]], WHITE, 0);
      });
    }
  };

  // ───────────────────────── 권준 기본 공격: 각궁 한 발. 0.18초에 닿는다
  const hitJun = {
    dur: .7, draw(c, t, a) {
      const n = (a.n || 0) % 3, big = n === 2, lv = lvOf(a), H = .18, z = (a.h || 82) / 82 * (.92 + .1 * lv), sx = a.x - 30 * z, sy = a.y - (a.h || 82) * .46, tx = a.tx, ty = a.ty - 32 * z, an = atan2(ty - sy, tx - sx), T = t - H, C = cos(an), D = sin(an);
      scar(c, tx, a.ty + 5, (30 + 6 * lv) * (big ? 1.4 : 1), T, true);
      bow(c, sx, sy, (big ? .74 : .58) * z * life(t, -.12, .3, .06, .14), t < 0 ? 34 : 5 * sin(t * 90) * (1 - seg(t, 0, .12)), an + PI); // 시위가 튕긴다
      const k = seg(t, 0, H), off = seg(t, H * .7, H + (big ? .32 : .2)), over = big ? 74 * z * outC(seg(T, 0, .1)) : 0, hx = mix(sx, tx, k) + C * over, hy = mix(sy, ty, k) + D * over, w = (big ? 21 : 9 + lv) * z * (1 - inC(off));
      if (k > 0 && off < 1) { const q = inC(off) * .92, x0 = mix(sx, hx, max(q, k - (big ? 1 : .72))), y0 = mix(sy, hy, max(q, k - (big ? 1 : .72))); lance(c, x0, y0, hx, hy, w, n);
        const L = hypot(hx - x0, hy - y0); if (big && L > 60) for (const s of [0, PI]) { const P = []; for (let i = 0; i < 26; i++) { const u = i / 25, v = sin(u * 15 + s - t * 30) * w * 1.7 * (.3 + .7 * u); P.push([mix(x0, hx, u * .92) - D * v, mix(y0, hy, u * .92) + C * v]); } brush(c, P, u => (1 + 4 * sin(PI * u)) * z * (1 - off), { col: s ? GOLD : LILAC, dry: 0, lw: 2.6 }); } }
      if (k > 0 && T < .02) arrows(c, [[hx + C * 8, hy + D * 8, an, (big ? 1.35 : 1) * z, 54]], PUR, 2.8); burst(c, sx + C * 14, sy + D * 14, (big ? 38 : 25) * z, seg(t, -.01, .12), 7, .2, [LILAC, WHITE]);
      for (let i = 0; i < (big ? 4 : 1) + (lv > 1 ? 1 : 0); i++) { const u = big ? .3 + .24 * i : .5 + .34 * i; hoop(c, mix(sx, tx, u), mix(sy, ty, u), (big ? 27 : 18) * z, seg(t, u * H, u * H + .3), i % 2 ? GOLD : LILAC, an); }
      if (T < -.01) return; if (big) { crown(c, tx, a.ty + 8, 48 * z, seg(T, 0, .5), 8); for (let i = 0; i < 2; i++) gust(c, tx - (30 + 80 * outC(seg(T, i * .05, .36))) * z, ty, (42 + 12 * i) * z, 19 * z, seg(T, i * .05, .34 + i * .06), i ? GOLD : PUR, i ? LEMON : LILAC); }
      burst(c, tx, ty, (big ? 66 : 41) * z, seg(T, -.01, .13), 8, .16, [PUR, LILAC, WHITE]); slivers(c, tx, ty, T, .42, 5 + 2 * lv + (big ? 6 : 0), (big ? 300 : 210) * z, z * .9, n * 9, [LILAC, PUR, GOLD]);
      crumbs(c, tx, a.ty, (big ? 27 : 21) * z, T, { col: PUR, puff: PUFFS(true), n: 2 + lv, sd: n * 9 + 3, v: 60 * z }); feathers(c, tx, ty, T - .03, .49, big ? 2 + lv : lv > 1 ? 1 : 0, 44 * z, n * 5, 82 * z);
    }
  };

  // ───────────────────────── 권준 「한 발 명중」: 과녁이 조여들고, 한 줄기로 꿰뚫는다
  const jun1At = e => { const S = wide(e), { x, y, h } = e.hero, [px, py] = X(e.target || [x - 330, y]); return { S, lv: lvOf(e), sx: x - 46, sy: y - h * .48, px, py, ty: py - 34 }; };
  const gwonjun1 = {
    id: 'gwonjun1', name: '한 발 명중', owner: '권준', pre: .9, dur: 1.9, hitAt: 1,
    under(c, t, e) {
      const { S, lv, px, py } = jun1At(e), { x, y, h } = e.hero, f = back(seg(t, .08, .46)) * (1 - inC(seg(t, 1.1, 1.42))); fan(c, x + 12, y - h * .5, 128 * S, f, 5 + 2 * lv, e.calm ? 0 : t); // 등 뒤로 펴지는 공작 깃털
      const k = seg(t, .04, .9), g = back(seg(t, .04, .2)) * (t < 1.02 ? 1 : 0); if (g > .02) for (let i = 2; i >= 0; i--) { const r = mix(150 + 46 * i, 26 + 17 * i, outC(k)) * S * g; oval(c, px, py + 4, r, r * .42, null, 0); ring(c, px, py + 4, r, r * .42, 7 - i, [GOLD, WHITE, PUR][i]); }
      for (let i = 0; i < 4; i++) { const q = seg(t, 1 + i * .07, 1.44 + i * .09); ring(c, px, py + 5, (26 + 124 * outC(q)) * S, (11 + 50 * outC(q)) * S, 13 * (1 - q) * (q > 0 ? 1 : 0), [WHITE, PUR, GOLD, FOAM][i]); }
    },
    over(c, t, e) {
      const { S, lv, sx, sy, px, py, ty } = jun1At(e), T = t - 1, an = atan2(ty - sy, px - sx), C = cos(an), D = sin(an), pull = back(seg(t, .12, .62)), L = hypot(px - sx, ty - sy);
      if (t < 1.02) { // 몸을 감싸는 과녁: 안쪽을 겨누는 화살촉 넷이 돌며 조인다
        const k = outC(seg(t, .06, .88)), g = back(seg(t, .05, .2)), lock = seg(t, .82, .92), r = mix(120, 42, k) * S, rot = mix(2.2, PI / 4, k), W = [], B = []; for (const [w, col] of [[12, INK], [6, lock > .5 ? GOLD : WHITE]]) { c.beginPath(); for (let i = 0; i < 4; i++) { const a = rot + i * PI / 2; c.moveTo(px + cos(a + .3) * r, ty + sin(a + .3) * r); c.arc(px, ty, r, a + .3, a + PI / 2 - .3); } if (g > .1) ink(c, w * min(1, g), col); }
        for (let i = 0; i < 4; i++) { const a = rot + i * PI / 2, q = r + 17 * S * (1 - .5 * lock); W.push(spin(px + cos(a) * q, ty + sin(a) * q, [[-28, 0], [6, -13], [0, 0], [6, 13]], a, S * g)); B.push(spin(px + cos(a) * q, ty + sin(a) * q, [[-28, 0], [6, 13], [0, 0]], a, S * g)); } batch(c, W, LILAC, 3.4); batch(c, B, PUR, 0); if (lock > 0 && lock < 1) ring(c, px, ty, 42 * S * (1.8 - .8 * lock), 42 * S * (1.8 - .8 * lock), 7, GOLD); dots(c, [[px, ty, 6.5 * S * g]], GOLD, 3);
      }
      // 시위를 당기는 동안 화살촉으로 기운이 모인다
      const tip = [sx + C * 26 * S, sy + D * 26 * S]; if (t > .1 && t < .92) { const A = [], B = []; for (let i = 0; i < 12 + 3 * lv; i++) { const q = (t * 2.2 + R(i)) % 1, a = R(i + 30) * TAU, r0 = 120 * S * (1 - q) ** 1.3 + 12, l = 34 * sin(PI * q) * S; (i % 3 ? A : B).push(spin(tip[0] + cos(a) * r0, tip[1] + sin(a) * r0 * .8, [[0, 0], [l * .7, -4], [l, 0], [l * .7, 4]], a)); } batch(c, A, LILAC, 2.4); batch(c, B, GOLD, 2.4); }
      const b = life(t, .04, 1.36, .14, .22); bow(c, sx, sy, (.8 + .02 * S) * S * b, t < .9 ? 40 * pull : 7 * sin(t * 95) * (1 - seg(t, .9, 1.05)), an + PI);
      if (t < .9 && pull > .1) { const s = 1.3 * S * b, o = 22 * S * pull; arrows(c, [[sx + C * (44 * S - o), sy + D * (44 * S - o), an, s, 62]], PUR, 3); const g = seg(t, .3, .88) * (e.calm ? 1 : 1 + .16 * sin(t * 46)); shape(c, starPts(tip[0], tip[1], 34 * S * g, 4, .26, t * 2), LILAC, 3.4); shape(c, starPts(tip[0], tip[1], 21 * S * g, 4, .32, t * 2), WHITE, 0); }
      // 한 줄기: 0.9에 떠나 1.0에 명중, 과녁 뒤까지 뚫고 나간다
      const k = seg(t, .9, 1), off = seg(t, 1.05, 1.5); if (k > 0 && off < 1) { const far = 120 * S * outC(seg(T, 0, .12)), hx = mix(sx, px, k) + C * far, hy = mix(sy, ty, k) + D * far, q = inC(off), w = 30 * S * (1 - q); lance(c, mix(sx, hx, q * .9), mix(sy, hy, q * .9), hx, hy, w, 2);
        for (const s of [0, PI]) { const P = []; for (let i = 0; i < 34; i++) { const u = i / 33, v = sin(u * 20 + s - t * 26) * w * 1.5 * (.35 + .65 * u); P.push([mix(sx, hx, mix(q * .9, .96, u)) - D * v, mix(sy, hy, mix(q * .9, .96, u)) + C * v]); } brush(c, P, u => (1 + 6 * sin(PI * u)) * S * (1 - q), { col: s ? LEAF3 : GOLD, dry: 0, lw: 2.8 }); } if (T < .1) arrows(c, [[hx + C * 16, hy + D * 16, an, 1.7 * S, 56]], PUR, 3.2); }
      burst(c, tip[0], tip[1], 74 * S, seg(t, .89, 1.03), 9, .1, [PUR, LILAC, WHITE]); for (let i = 0; i < 5 + lv; i++) { const u = (i + .7) / (5 + lv); hoop(c, mix(sx, px, u), mix(sy, ty, u), (30 + 12 * u) * S, seg(t, .9 + u * .1, 1.3 + u * .1), i % 2 ? GOLD : LILAC, an); }
      if (T < -.01) return; crown(c, px, py + 10, 82 * S, seg(T, 0, .62), 4, 11); for (let i = 0; i < 2 + lv; i++) gust(c, px + C * (50 + (70 + 44 * i) * outC(seg(T, i * .04, .5))) * S, ty, (62 + 13 * i) * S, 28 * S, seg(T, i * .04, .44 + i * .05), [PUR, GOLD, LILAC, PUR, GOLD][i], [LILAC, LEMON, WHITE, LILAC, LEMON][i]);
      burst(c, px, ty, 112 * S, seg(T, -.01, .19), 10, .16, [PUR, GOLD, WHITE]); for (let i = 0; i < 3; i++) { const q = seg(T, .04 + i * .06, .42 + i * .08), r = (22 + 74 * outC(q)) * S; ring(c, px, ty, r, r, 11 * (1 - q) * (q > 0 ? 1 : 0), [WHITE, GOLD, LILAC][i]); } // 과녁 무늬가 퍼진다
      slivers(c, px, ty, T, .6, 14 + 5 * lv, 380 * S, 1.25 * S, 11, [LILAC, PUR, GOLD]); drops(c, px, py - 10, T, .6, 8 + 3 * lv, 360 * S, 430, 8 * S, 33); feathers(c, px, ty, T - .06, .82, 4 + 2 * lv, 72 * S, 21, 150 * S);
    }
  };

  // ───────────────────────── 권준 필살기 「편전 꿰뚫기」: 줄마다 대나무 통이 떠올라 짧은 편전을 쏜다
  const gwonjun = {
    id: 'gwonjun', name: '편전 꿰뚫기', owner: '권준', pre: .7, dur: 2.4, at: i => .75 + .28 * i, FLY: .22,
    row(e, i, t) { const a = this.at(i), x0 = e.hero.x - 46, L = e.reach || 480, u = seg(t, a, a + .22), out = min(.5, 2.36 - a - .22); return { a, x0, L, u, hx: x0 - L * u, off: seg(t, a + .2, a + .22 + out) }; },
    under(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, rows = e.rows || [], T = e.calm ? 0 : t, end = this.at(rows.length - 1) + .2; fan(c, x + 14, y - h * .52, 168 * S, back(seg(t, .04, .46)) * (1 - inC(seg(t, end, end + .3))), 7 + 2 * lv, T);
      rows.forEach((ry, i) => { const r = this.row(e, i, t), g = back(seg(t, .16 + i * .07, .4 + i * .07)) * (1 - seg(t, r.a - .02, r.a + .08)); // 지나갈 줄: 점점 채워지는 화살촉
        if (g > .04) { const L = []; for (let j = 0; j < 9; j++) { const u = (j + (e.calm ? .5 : (t * 2) % 1)) / 9, s = g * sin(PI * u) * .8; if (s > .12) L.push(spin(r.x0 - 20 - u * r.L * .96, ry + 2, [[-16, 0], [6, -11], [0, 0], [6, 11]], 0, s * S)); } batch(c, L, i % 2 ? LILAC : WHITE, 2.8); }
        if (r.u <= 0 || r.off >= 1) return; wake(c, mix(r.x0, r.hx, inC(r.off) * .5), r.hx, ry + 6, 19 * S, 1 - inC(r.off), T, PUR2); // 갈라진 바다
      });
    },
    over(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, rows = (e.rows || []).map((ry, i) => [ry, i]).sort((a, b) => a[0] - b[0]), T = e.calm ? 0 : t, sy = y - h * .5;
      if (t < .74) { const b = life(t, .02, .66, .14, .14), q = seg(t, .1, .62); for (let i = 0; i < 2; i++) hoop(c, x - 40, sy, 80 * S, seg(t, .1 + i * .2, .5 + i * .2), i ? GOLD : LILAC); bow(c, x - 40, sy, (.9 + .02 * S) * S * b, 40 * back(q)); tube(c, x - 52 * S, sy, .8 * S * b); const g = seg(t, .26, .7); shape(c, starPts(x - 60 * S, sy, 36 * S * g * b, 4, .26, t * 3), LILAC, 3.4); shape(c, starPts(x - 60 * S, sy, 22 * S * g * b, 4, .32, t * 3), WHITE, 0); }
      for (const [ry, i] of rows) {
        const r = this.row(e, i, t), yy = ry - 26, n = t - r.a, tb = life(t, .5 + i * .05, r.a + .36, .14, .16), kick = n > 0 ? 26 * (1 - outC(seg(n, 0, .24))) : 0; // 떠오른 대나무 통
        if (tb > .03) { const bob = T ? 3 * sin(t * 9 + i * 2) : 0; if (n < 0) { const q = seg(t, r.a - .24, r.a); hoop(c, r.x0 + 4, yy + bob, 32 * S, q, GOLD); } tube(c, r.x0 + 10 + kick, yy + bob, 1.02 * S * tb); }
        if (n <= 0) continue; if (r.off < 1) { // 물벽: 화살이 지난 자리마다 양옆으로 솟는다
          const m = ceil(r.L / 58), F = [], K = []; for (let j = 0; j < m; j++) { const u = (j + .5) / m, k = seg(n, u * .22, u * .22 + .36), px = r.x0 - u * r.L; if (k <= 0 || k >= 1) continue; const hh = (34 + 24 * R(i * 9 + j)) * S * sin(PI * min(1, .25 + k * .78)); K.push([px, k, hh, j]); for (let q = 0; q < 2; q++) F.push([px + 30 * k + 14 * q, ry - hh * (.9 + .3 * q) + 40 * k * k, 4.4 * S * (1 - k)]); }
          const Z = (s, w) => K.map(([px, k, hh]) => [[px - 11 * s * w, ry + 6], [px + 4, ry + 4 - hh * .55 * s], [px + 26 * outC(k) + 6, ry + 4 - hh * s], [px + 13 * s, ry + 4 - hh * .4 * s], [px + 15 * s * w, ry + 6]]); batch(c, Z(1, 1), SEA, 3); batch(c, Z(.58, .8), WHITE, 0); dots(c, F, FOAM, 2.4);
          const q = inC(r.off), w = (17 + 2 * lv) * S * (1 - q); lance(c, mix(r.x0, r.hx, q * .94), yy, r.hx - 4, yy, w, i); if (r.u < 1) { gust(c, r.hx - 6, yy, 34 * S, 13 * S, .2 + .5 * r.u, GOLD, LEMON); arrows(c, [[r.hx - 14, yy, PI, 1.35 * S, 34]], PUR, 3); } // 짧은 편전
        }
        for (let j = 0; j < 4 + lv; j++) { const u = (j + .6) / (4 + lv); hoop(c, r.x0 - u * r.L, yy, (25 + 5 * (j % 2)) * S, seg(n, u * .22, u * .22 + .32), j % 2 ? GOLD : LILAC); }
        burst(c, r.x0 - 12, yy, 60 * S, seg(n, -.01, .15), 8, i, [PUR, GOLD, WHITE]); for (const f of e.foes || []) { if (abs(f.y - ry) > 34 || f.x > r.x0 || f.x < r.x0 - r.L) continue; const d = n - (r.x0 - f.x) / r.L * .22, fy = f.y - min(40, (f.h || 60) * .45); burst(c, f.x, fy, 46 * S, seg(d, 0, .16), 8, f.x, [PUR, LILAC, WHITE]); slivers(c, f.x, fy, d, .36, 5, 260, S, round(f.x), [LILAC, GOLD]); }
        const m = n - .2, ex = r.x0 - r.L; burst(c, ex, yy, 52 * S, seg(m, 0, .17), 8, .3, [GOLD, WHITE]); crown(c, ex, ry + 8, 42 * S, seg(m, 0, .4), i * 7, 7); feathers(c, r.x0 - 30, yy, n - .04, .6, 1 + (lv > 1 ? 1 : 0), 46 * S, i * 7, 70);
      }
    }
  };

  // ───────────────────────── 정걸 기본 공격: 화살 다발을 휙 던져 우수수. 0.3초에 닿는다
  const hitGeol = {
    dur: .86, draw(c, t, a) {
      const n = (a.n || 0) % 3, big = n === 2, lv = lvOf(a), H = .3, z = (a.h || 82) / 82 * (.92 + .1 * lv), sx = a.x - 12 * z, sy = a.y - (a.h || 82) * .7, { tx, ty } = a, px = tx + 34 * z, py = ty - 118 * z, T = t - H, fall = .15, m = (big ? 6 : 4) + (big ? 2 : 1) * lv, W = (big ? 60 : 38) * z;
      for (let i = 0; i < (big ? 3 : 2); i++) { const k = seg(T, i * .06, .38 + i * .06); ring(c, tx, ty + 4, W * (.5 + .95 * outC(k)), W * (.2 + .38 * outC(k)), 9 * (1 - k) * (k > 0 ? 1 : 0), i % 2 ? FOAM : GOLD); }
      const k = seg(t, 0, .17), at = u => [mix(sx, px, u), mix(sy, py, u) - 54 * z * sin(PI * u * .8)]; if (t > -.05 && t < .34) { const q = inC(seg(t, .12, .34)), P = []; for (let j = 0; j < 14; j++) P.push(at(mix(q, k, j / 13))); if (k - q > .08) brush(c, P, u => (1 + 13 * u) * z * (1 - q), { col: MUST, shade: AMBER, lite: LEMON, dry: 14, seed: n }); } // 던진 길
      if (t < .17) { const p = at(k); bundle(c, p[0], p[1], (big ? 1.05 : .86) * z, t < 0 ? .5 : .5 - k * 1.0); } burst(c, px, py, (big ? 50 : 36) * z, seg(t, .15, .3), 8, .2, [GOLD, WHITE]);
      const L = [], K = [], S = [], sp = []; for (let i = 0; i < m; i++) { const u = m > 1 ? i / (m - 1) * 2 - 1 : 0, s0 = .16 + .1 * R(i + n) + (i % 2 ? .03 : 0), X1 = tx + u * W * (.9 + .1 * R(i)), Y1 = ty + (R(i + 5) - .5) * 20 * z, q = seg(t, s0, s0 + fall), a1 = atan2(Y1 - py, X1 - px), d = t - s0 - fall; if (q <= 0) continue; if (q < 1) { const x = mix(px, X1, q), y = mix(py, Y1, q); S.push([[x, y], [x - cos(a1) * 78 * z * q - 3, y - sin(a1) * 78 * z * q], [x - cos(a1) * 78 * z * q + 5, y - sin(a1) * 78 * z * q]]); L.push([x, y, a1, 1.02 * z, 46]); } else { const o = 1 - inC(seg(t, .6, .82)); K.push([X1, Y1 + 4, a1 * .6 + (PI / 2 + u * .5) * .4 + .12 * sin(d * 46) * (1 - seg(d, 0, .2)), 1.02 * z * o, 52]); sp.push([X1, Y1 + 4, d, i]); } }
      for (const [x, y, d, i] of sp) { crown(c, x, y + 3, (big ? 21 : 17) * z, seg(d, 0, .32), i, 6); } batch(c, S, LEMON, 2.4); K.sort((p, q) => p[1] - q[1]); for (const k of K) arrows(c, [k], BLUE, 2.4, true); arrows(c, L, BLUE, 2.5); 
      if (T > -.02) { burst(c, tx, ty - 26 * z, (big ? 62 : 42) * z, seg(T, -.01, .14), 9, .16, [GOLD, LEMON, WHITE]); slivers(c, tx, ty - 20 * z, T, .44, 4 + lv, 260 * z, z * .7, n * 7, [GOLD, WHITE]); }
    }
  };

  // ───────────────────────── 정걸 「화살 배달」: 깃발을 흔들면 화살 다발이 배마다 척척
  const crew = e => (e.units && e.units.length ? e.units : [e.hero]).slice(0, 14), GO = (i, n) => .5 + i * min(.07, .4 / n), LAND = .4;
  // 깃발이 휙 지나간 파란 붓획
  function sweep(c, x, y, r, t, a0, a1, w, col) { const h = outC(seg(t, 0, .16)), l = inC(seg(t, .1, .36)); if (h - l < .05) return; const P = []; for (let i = 0; i < 20; i++) { const a = mix(a0, a1, mix(l, h, i / 19)); P.push([x + cos(a) * r, y + sin(a) * r * .72]); } brush(c, P, u => (1.5 + w * sin(PI * min(1, .1 + u * .72))) * (1 - l * .5), { col: col[0], shade: col[1], lite: col[2], dry: 20, seed: 4 }); }
  const wavy = (t, calm) => t < .12 ? mix(-.2, .7, outC(seg(t, 0, .12))) : t < .3 ? mix(.7, -.95, outC(seg(t, .12, .3))) : t < .5 ? mix(-.95, .55, outC(seg(t, .3, .48))) : .1 + (calm ? 0 : .1 * sin(t * 9));
  const jeonggeol1 = {
    id: 'jeonggeol1', name: '화살 배달', owner: '정걸', pre: .5, dur: 1.9,
    under(c, t, e) {
      const S = wide(e), { x, y } = e.hero, L = crew(e); for (let i = 0; i < 3; i++) { const k = seg(t, .06 + i * .16, .5 + i * .16); ring(c, x, y + 5, (46 + 140 * outC(k)) * S, (18 + 52 * outC(k)) * S, 11 * (1 - k) * (k > 0 ? 1 : 0), [GOLD, SKY, WHITE][i]); }
      L.forEach((u, i) => { const T = t - GO(i, L.length) - LAND, g = life(T, 0, min(1, 1.86 - GO(i, L.length) - LAND), .12, .25), h = min(u.h || 80, 120); if (g > .03) { c.save(); c.globalAlpha = .62 * min(1, g); oval(c, u.x, u.y, h * .72 * g, h * .28 * g, GOLD); oval(c, u.x, u.y, h * .5 * g, h * .19 * g, LEMON); c.restore(); } for (let j = 0; j < 2; j++) { const k = seg(T, j * .08, .4 + j * .08); ring(c, u.x, u.y, h * (.4 + .5 * outC(k)), h * (.16 + .2 * outC(k)), 8 * (1 - k) * (k > 0 ? 1 : 0), j ? FOAM : GOLD); } });
    },
    over(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, T = e.calm ? 0 : t, L = crew(e), n = L.length, fx = x - 26, fy = y - h * .3, H = h * .98 * S ** .5, many = n > 7;
      sweep(c, fx, fy, H * .86, t - .12, -.86, -2.5, 25 * S, [BLUE, NAVY, SKY]); sweep(c, fx, fy, H * 1.06, t - .14, -.8, -2.4, 9 * S, [GOLD, AMBER, LEMON]); sweep(c, fx, fy, H * .86, t - .3, -2.5, -1.0, 25 * S, [UN, BLUE, WHITE]); flag(c, fx, fy, H, wavy(t, e.calm), T, life(t, 0, 1.5, .1, .2)); // 깃발을 좌우로 크게
      burst(c, x + 22, y - h * .62, 52 * S, seg(t, .47, .64), 8, .2, [GOLD, LEMON, WHITE]);
      const O = L.map((u, i) => [u, i]).sort((a, b) => a[0].y - b[0].y);
      for (const [u, i] of O) {
        const go = GO(i, n), q = seg(t, go, go + LAND), uh = min(u.h || 80, 120), k = uh / 90 * S ** .5, tx = u.x, ty = u.y - uh * .5, sx = x + 22, sy = y - h * .62, Hh = 60 + .22 * abs(sx - tx) + 14 * (i % 3), at = v => [mix(sx, tx, v), mix(sy, ty, v) - sin(PI * v) * Hh]; if (t < go) continue;
        if (q < 1) { const P = []; for (let j = 0; j < 14; j++) P.push(at(mix(max(0, q - .4), q, j / 13))); brush(c, P, v => (.8 + 9 * v) * k, { col: MUST, lite: LEMON, dry: 0, lw: 2.8 }); const p = at(q), o = at(max(0, q - .04)); bundle(c, p[0], p[1], .82 * k, atan2(p[1] - o[1], p[0] - o[0] - .01) + PI); const G = []; for (let j = 1; j < 5; j++) { const w = at(max(0, q - .1 * j)); G.push(starPts(w[0], w[1] + (j % 2 ? 12 : -12), 9 * k * (1 - j * .18), 4, .3, T * 6 + j)); } batch(c, G, WHITE, 2.2); continue; }
        const d = t - go - LAND, D = min(1, 1.88 - go - LAND), z = 1 - inC(seg(d, D - .22, D)); // 척! 화살 다발이 배 위에 얹힌다
        const g = back(seg(d, 0, .14)) * z, top = u.y - uh - 26 * k; if (g > .05) { const w = 5 * sin(d * 30) * (1 - seg(d, 0, .3)); bundle(c, tx + w, top + 16 * k * (1 - seg(d, 0, .12)), 1.12 * k * g, -PI / 2 + .12 * sin(d * 24) * (1 - seg(d, 0, .4))); }
        burst(c, tx, ty, 42 * k, seg(d, -.01, .15), 8, i, [GOLD, LEMON, WHITE]); slivers(c, tx, ty, d, .4, many ? 4 : 7, 190 * k, .8 * k, i * 9, [WOOD3, GOLD]); crown(c, tx, u.y + 5, 30 * k, seg(d, 0, .4), i * 5, 7);
        const V = []; for (let j = 0; j < 3; j++) { const v = (d * 1.7 + j / 3) % 1, w = sin(PI * v) * z * k * (d > .1 ? 1 : 0); if (w > .1) V.push(spin(tx + (j - 1) * uh * .42, u.y - uh * (.1 + .95 * v), [[0, -13], [12, 1], [12, 10], [0, -3], [-12, 10], [-12, 1]], 0, w * .9)); } batch(c, V, LEMON, 2.6); // 위로 솟는 표시
      }
    }
  };
  // 빨리 쏘는 동안의 표시: 배 위에 작은 화살과 위로 솟는 줄. t는 흐르는 시간, v = { x, y, h, k(진하기, 없으면 1), lv, calm }
  function quick(c, t, v) {
    const h = min(v.h || 80, 130), k = (v.k === undefined ? 1 : cl(v.k)) * min(1.15, h / 84), { x } = v, top = v.y - h - 12, L = [], G = []; if (k < .05) return; c.save();
    for (let i = 0; i < 4; i++) { const q = v.calm ? .4 : (t * 1.5 + R(i + 2)) % 1, w = sin(PI * q) * 4.4 * k, X = x + (i - 1.5) * h * .3, Y = v.y - h * (.05 + .85 * q), l = 38 * k * sin(PI * q); if (w > .5) (i % 2 ? L : G).push([[X, Y - l], [X + w, Y - l * .3], [X, Y + l * .5], [X - w, Y - l * .3]]); } batch(c, L, LEMON, 2); batch(c, G, GOLD, 2);
    const A = []; for (const i of [0, 2, 1]) { const b = v.calm ? 0 : abs(sin(t * 7 - i * .7)) * 6 * k; A.push([x + (i - 1) * 21 * k, top - (i === 1 ? 46 : 36) * k - b, -PI / 2 + (i - 1) * .2, .95 * k, 46]); } arrows(c, A, BLUE, 2); c.restore();
  }

  // ───────────────────────── 정걸 필살기 「판옥선 부르기」: 뱃고동이 울리면 물보라를 일으키며 배가 솟는다
  const jeonggeol = {
    id: 'jeonggeol', name: '판옥선 부르기', owner: '정걸', pre: .7, dur: 2.4, at: i => .8 + .18 * i,
    under(c, t, e) {
      const S = wide(e), { x, y } = e.hero, T = e.calm ? 0 : t; for (let i = 0; i < 4; i++) { const k = seg(t, .1 + i * .15, .72 + i * .15); ring(c, x, y + 6, (50 + 220 * outC(k)) * S, (18 + 76 * outC(k)) * S, 14 * (1 - k) * (k > 0 ? 1 : 0), [GOLD, WHITE, SKY, GOLD][i]); }
      (e.spots || []).forEach((p, i) => { const [px, py] = X(p), a = this.at(i), n = t - a, g = back(seg(n, -.4, -.05)) * (1 - inC(seg(t, 2.05, 2.38))); if (g < .03) return; const r = (n < 0 ? 66 : 92 + 10 * outC(seg(n, 0, .3))) * S * g;
        wake(c, px + 165 * S * outC(seg(n, .02, .5)) + 10, px + 6, py + 6, 32 * S, g * seg(n, .02, .16), T); // 배가 끌고 온 물길
        oval(c, px, py + 6, r, r * .34, WHITE, 3.5); oval(c, px, py + 6, r * .9, r * .29, SKY); oval(c, px, py + 6, r * .74, r * .22, n < 0 ? NAVY : SEA); const f = []; for (let j = 0; j < 20; j++) { const b = j / 20 * TAU; f.push([px + cos(b) * r, py + 6 + sin(b) * r * .33, (6 + 3.5 * sin(j * 2.6 + T * 9)) * S * g]); } dots(c, f, FOAM, 2.8);
        if (n < 0) for (let j = 0; j < 3; j++) { c.beginPath(); for (let q = 0; q < 12; q++) { const b = j * TAU / 3 + q * .2 + T * 7, w = r * (.68 - q * .045); q ? c.lineTo(px + cos(b) * w, py + 6 + sin(b) * w * .3) : c.moveTo(px + cos(b) * w, py + 6 + sin(b) * w * .3); } ink(c, 4 * g, SKY); } // 물속에서 빙글 도는 물살
        for (let j = 0; j < 3; j++) { const k = seg(n, j * .1, .5 + j * .12); ring(c, px, py + 6, (70 + 110 * outC(k)) * S, (26 + 38 * outC(k)) * S, 12 * (1 - k) * (k > 0 ? 1 : 0), [GOLD, FOAM, SKY][j]); } });
    },
    over(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, T = e.calm ? 0 : t, fx = x - 24, fy = y - h * .24, H = h * 1.24 * S ** .5, up = life(t, 0, 2.3, .14, .24);
      for (let i = 0; i < 5; i++) { const k = seg(t, .08 + i * .13, .6 + i * .13); gust(c, fx - 40 - 260 * outC(k) * S, y - h * .6, (56 + 86 * k) * S, 25 * S, k, i % 2 ? WHITE : GOLD, i % 2 ? SKY : LEMON); } // 뱃고동이 앞으로 퍼진다
      sweep(c, fx, fy, H * .9, t - .12, -.7, -2.7, 36 * S, [BLUE, NAVY, SKY]); sweep(c, fx, fy, H * 1.14, t - .14, -.7, -2.6, 12 * S, [GOLD, AMBER, LEMON]); sweep(c, fx, fy, H * .9, t - .3, -2.6, -.9, 34 * S, [UN, BLUE, WHITE]); flag(c, fx, fy, H, wavy(t, e.calm), T, up);
      for (const s of [-1, 1]) cloud(c, fx + s * (70 + 30 * outC(seg(t, .3, .9))) * S, y - h * .1 + (s > 0 ? 8 : 0), 27 * S * life(t, .24, 1.3, .2, .4), { flip: s > 0, line: MUST, shade: '#FFE3A0' });
      const P = (e.spots || []).map((p, i) => [...X(p), i]).sort((a, b) => a[1] - b[1]);
      for (const [px, py, i] of P) {
        const n = t - this.at(i), go = seg(n, -.02, .5); if (n < -.3) continue;
        if (n < .04) { const q = seg(n, -.3, 0), D = []; for (let j = 0; j < 9; j++) { const u = (q * 2 + R(j + i)) % 1; D.push([px + (R(j + 3) - .5) * 110 * S, py - 40 * u * q, (4 + 6 * R(j + 8)) * (1 - u) * S]); } dots(c, D, FOAM, 2.6); } // 보글보글
        const z = 1 - inC(seg(t, 2, 2.36)), g = back(seg(n, 0, .2)) * z; if (g > .04) { curlWave(c, px - 70 * S, py + 15, (36 + 30 * (1 - seg(n, .1, .5)) + 3 * sin(T * 12)) * S * g, 28 * S, T + i); const B = []; for (let j = 0; j < 9; j++) { const u = j / 8; B.push([px + mix(-52, 82, u) * S, py + 15 - 5 * sin(u * PI) + 2 * sin(T * 9 + j), (7.5 - 4 * u) * S * g]); } dots(c, B, SKY, 3); dots(c, B.map(p => [p[0] - 1, p[1] - p[2] * .2, p[2] * .76]), WHITE, 0); } // 뱃머리가 가르는 물결
        crown(c, px, py + 12, 92 * S, seg(n, 0, .5), i * 11, 12, SEA, 1); crown(c, px + 6, py + 17, 58 * S, seg(n, .06, .5), i * 11 + 5, 9, UN, .8);
        burst(c, px, py - 50 * S, 78 * S, seg(n, -.01, .15), 10, .2 + i, [GOLD, LEMON, WHITE]); for (const f of [-1, 1]) { cloud(c, px + f * (66 + 50 * outC(seg(n, .03, .6))) * S, py + 8 - 12 * go, 26 * S * sin(PI * min(1, .2 + .8 * go)) * (n > .02 && go < 1 ? 1 : 0), { flip: f < 0 }); }
        drops(c, px, py - 34, n, .7, 7 + 2 * lv, 380 * S, 480, 8 * S, i * 40); const Q = []; for (let j = 0; j < 4 + lv; j++) { const k = seg(n, .2 + j * .05, .9 + j * .06); if (k > 0 && k < 1) Q.push(starPts(px + (R(j + i * 7) - .5) * 190 * S, py - (30 + 100 * k + 40 * R(j + 2)) * S, 13 * S * sin(PI * k), 4, .3, T * 2 + j)); } batch(c, Q, LEMON, 2.6);
      }
    }
  };

  const safe = o => { for (const k of ['draw', 'under', 'over']) if (o[k]) { const f = o[k]; o[k] = (c, t, a) => { c.save(); try { f.call(o, c, t, a); } finally { c.restore(); } }; } return o; }; // 선 굵기와 투명도가 밖으로 새지 않게 한다
  [hitUn, hitJun, hitGeol, jeongun1, jeongun, gwonjun1, gwonjun, jeonggeol1, jeonggeol].forEach(safe);
  return { hit: { jeongun: hitUn, gwonjun: hitJun, jeonggeol: hitGeol }, jeongun1, jeongun, gwonjun1, gwonjun, jeonggeol1, jeonggeol, quick };
})();
