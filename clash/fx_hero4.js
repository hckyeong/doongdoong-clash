// 새 육지 장수 세 명(김시민·김덕령·정문부)의 기본 공격, 보통 스킬, 필살기 이펙트.
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 조선군은 왼쪽으로 친다. under는 병사 아래, over는 병사 위
//  - hit.*는 t=0이 맞는 순간. 자리 값(target, spots, from, castle)은 [x, y]와 { x, y } 둘 다 받는다
//  - 도안(concept/12)의 소품: 나무 바가지와 무쇠 가마솥 / 쇠뭉치 철퇴와 호랑이 / 파란 깃발 창과 지붕돌 비석
const FXH4 = (() => {
  const { slash, layers, zap, crumbs, PUFFS } = FXH.kit; // 베기 도우미는 fx_hero.js 것을 쓴다(먼저 읽혀 있어야 한다)
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', SKY = '#8CEAF4', SEA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF', GOLD = '#FFC42E', LEMON = '#FFF0A0',
    HOT = '#1FB8A2', HOT2 = '#0F7F7C', HOT3 = '#7FEBD8', MIST = '#C4EDE8', MIST2 = '#6CCFC4', // 끓는 물과 김
    TIGER = '#F08A2C', TIGER2 = '#B4511B', TIGER3 = '#FFC46B', // 호랑이 주황
    FLAG = '#2F6FE0', FLAG2 = '#1D459F', FLAG3 = '#74A9FF', // 정문부의 깃발
    DUST = '#F3DDB0', DUST2 = '#D2A763', SOIL = '#6B4630', SOIL2 = '#4A2F22', WOOD = '#B4713A', WOOD2 = '#7E4A25', WOOD3 = '#E0A765',
    IRON = '#565E74', IRON2 = '#3A4158', IRON3 = '#949EB5', ROCK = '#A79A8C', ROCK2 = '#756A62', ROCK3 = '#D6CBBB';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, floor, atan2, hypot, round } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, io = k => k * k * (3 - 2 * k);
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const life = (t, a, b, i = .15, o = .25) => t < a || t > b ? 0 : min(back(seg(t, a, a + i)), 1 - inC(seg(t, b - o, b)));
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  const lvOf = v => cl(round(v || 1), 1, 3), wide = lv => [1, 1.16, 1.34][lvOf(lv) - 1], at = p => !p ? null : Array.isArray(p) ? p : [p.x, p.y];
  const HOME = { x: 620, y: 360, h: 88 }, hero = e => e.hero || HOME;

  // ───────────────────────── 그리기 도우미 (fx_hero2.js에서 옮겨 적음)
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const soft = (c, p) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); };
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const blob = (c, p, col, w = 3.5) => { c.beginPath(); soft(c, p); if (w) ink(c, w * 2); fill(c, col); };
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
    if (P.length < 3) return; const N = bone(P, w), m = N[P.length >> 1], s = o.side || (m[1] > 0 ? -1 : 1);
    c.beginPath(); strokePath(c, P, N, o.dry === undefined ? 16 : o.dry, o.seed || 0, o.cap); if (o.lw !== 0) ink(c, (o.lw || 3.5) * 2); fill(c, o.col);
    if (o.shade) grain(c, P, N, -s * .62, .3, .03, .97, o.shade);
    if (o.lite) grain(c, P, N, s * .42, .2, .1, .95, o.lite);
    if (o.band) { // 호랑이 줄무늬: 양 가장자리에서 가운데로 뾰족하게 파고든다
      const L = [], n = P.length, st = max(2, round(n / o.band)); for (let i = st, j = 0; i < n - 1; i += st, j++) { const q = N[i], d = j % 2 ? 1 : -1, h = q[2]; if (h < 4) continue; const tx = q[1], ty = -q[0], f = (v, k) => [P[i][0] + q[0] * h * d * v + tx * k, P[i][1] + q[1] * h * d * v + ty * k]; L.push([f(1, -h * .3), f(-.25, -h * .5), f(1, h * .26)]); } batch(c, L, INK, 0); }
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
  // 한 점에 모이는 짧은 속도선(햇살처럼 이어지지 않게 길이를 들쭉날쭉하게)
  const rays = (c, x, y, r0, r1, n, w, rot, col, sq = 1, lw = 2.5) => { const l = []; for (let i = 0; i < n; i++) { const a = rot + (i + .4 * R(i + 7)) / n * TAU, q = r1 * (.6 + .7 * R(i + 31)), b = r0 * (.9 + .3 * R(i + 3)); if (q > b) l.push([[x + cos(a - w) * b, y + sin(a - w) * b * sq], [x + cos(a) * q, y + sin(a) * q * sq], [x + cos(a + w) * b, y + sin(a + w) * b * sq]]); } batch(c, l, col, lw); };
  const bez = (a, b, d, u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * d[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * d[1]], path = (f, n, u0 = 0, u1 = 1) => { const P = []; for (let i = 0; i <= n; i++) P.push(f(mix(u0, u1, i / n))); return P; };

  // ───────────────────────── 땅이 울리는 조각 (김덕령, 정문부의 비석)
  // 들쭉날쭉 갈라진 금. 가운데는 굵고 끝은 뾰족하다
  function cracks(c, x, y, rx, ry, g, n, sd, sea) {
    if (g < .04) return; const L = [], I = []; for (let i = 0; i < n; i++) {
      const a = (i + .5 * R(sd + i)) / n * TAU, C = cos(a), S = sin(a), q = (.78 + .3 * R(sd + i + 5)) * g, w = 6.5 * (.7 + .5 * R(sd + i + 9)) * min(1.3, rx / 80), A = [], B = [];
      for (let j = 0; j <= 5; j++) { const u = j / 5, z = (j % 2 ? 1 : -1) * .055 * (j && j < 5 ? 1 : 0) * (1 + R(sd + i * 7 + j)), h = w * (1 - u) ** .8, px = x + (C * u - S * z) * rx * q, py = y + (S * u + C * z) * ry * q; A.push([px - S * h, py + C * h * .62]); B.push([px + S * h, py - C * h * .62]); }
      L.push(A.concat(B.reverse())); if (i % 2) { const u = .56, b = a + .55, p = [x + C * rx * q * u, y + S * ry * q * u]; I.push([[p[0] - S * w * .4, p[1] + C * w * .3], [p[0] + cos(b) * rx * q * .34, p[1] + sin(b) * ry * q * .34], [p[0] + S * w * .4, p[1] - C * w * .3]]); }
    }
    const low = l => l.map(p => p.map(v => [v[0] + 1, v[1] + 3])); batch(c, low(L).concat(low(I)), sea ? FOAM : '#F0D3A0', 0); batch(c, L.concat(I), sea ? NAVY : SOIL, 0); oval(c, x, y, rx * .3 * g, ry * .3 * g, sea ? '#142A6B' : SOIL2, 0);
  }
  // 둘레에서 비죽 솟은 흙판. front면 앞쪽 반만
  function slabs(c, x, y, rx, ry, g, n, sd, front) {
    if (g < .05) return; const A = [], B = []; for (let i = 0; i < n; i++) { const a = (i + .35 * R(sd + i)) / n * TAU, S = sin(a); if ((S > .05) !== front) continue; const px = x + cos(a) * rx, py = y + S * ry, w = rx * .17 * (.8 + .5 * R(sd + i + 3)), h = rx * (.24 + .2 * R(sd + i + 6)) * g * (S > .3 ? .72 : 1), d = cos(a) * w * 1.1; A.push([[px - w, py + 4], [px - w * .7 + d, py - h * .8], [px + d * 1.2, py - h * 1.15], [px + w * .8 + d, py - h * .7], [px + w, py + 4]]); B.push([[px + w * .1, py + 4], [px + d * 1.2, py - h * 1.15], [px + w * .8 + d, py - h * .7], [px + w, py + 4]]); }
    batch(c, A, '#D09A5E', 3); batch(c, B, '#8D5B36', 0);
  }
  const STONE = [[-9, 3], [-6, -7], [3, -9], [9, -2], [6, 7], [-3, 8]], STONE2 = [[-6, -7], [3, -9], [4, -2], [-4, 0]], STONE3 = [[9, -2], [6, 7], [-3, 8], [4, -2]];
  function rocks(c, x, y, t, D, n, v, up, s, sd) { const k = t / D; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const g = i * 2.4 + sd, p = fly(x + cos(g) * v * .085, y + sin(g) * v * .04, t, i + sd, v, up, 1050), z = s * (.5 + .8 * R(sd + i + 2)) * min(1, .3 + t * 9) * (1 - inC(seg(k, .6, 1))), a = i * 2 + t * (5 + i % 4) * (i % 2 ? 1 : -1); if (z < .22) continue; const X = p[0], Y = min(p[1], y + 12); shape(c, spin(X, Y, STONE, a, z), ROCK, min(2.8, z * 4)); c.beginPath(); poly(c, spin(X, Y, STONE2, a, z)); fill(c, ROCK3); c.beginPath(); poly(c, spin(X, Y, STONE3, a, z)); fill(c, ROCK2); } }
  // 바닥을 따라 퍼지는 뭉게 먼지
  function dust(c, x, y, rx, ry, t, D, n, r, sd, C = [DUST2, '#FFF3D9'], front = null) { const k = t / D; if (k <= 0 || k >= 1) return; const L = [], o = outC(k); for (let i = 0; i < n; i++) { const a = (i + .4 * R(sd + i)) / n * TAU, S = sin(a); if (front !== null && (S > 0) !== front) continue; const q = .45 + .75 * o, X = x + cos(a) * rx * q, Y = y + S * ry * q - 12 * k, z = r * (.7 + .5 * R(sd + i + 5)) * sin(PI * min(1, .34 + k * .66)); L.push([X, Y, z], [X + cos(a) * z * .9, Y + z * .3, z * .66], [X - cos(a) * z * .7, Y + z * .3, z * .6]); } dots(c, L, C[0], 3); dots(c, L.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .22, p[2] * .75]), C[1], 0); }
  // 머리 위를 도는 별: 어질어질
  function dizzy(c, f, t, s) { if (s < .05) return; const x = f.x, y = f.y - (f.h || 62) * 1.02, rx = 21 * s, L = [], B = []; for (let i = 0; i < 3; i++) { const a = t * 7 + i / 3 * TAU, p = starPts(x + cos(a) * rx, y + sin(a) * rx * .36, 8.5 * s, 5, .48, -PI / 2 + .3 * sin(a)); (sin(a) < 0 ? B : L).push(p); } batch(c, B, '#E8A21C', 2.6); c.beginPath(); c.ellipse(x, y, rx, rx * .36, 0, 0, TAU); ink(c, 2.2, WHITE); batch(c, L, GOLD, 2.6); }

  // ═════════════════════════ 1. 김시민: 바가지, 가마솥, 끓는 물과 김
  // 도안의 나무 바가지. (x, y)는 가운데, a는 기운 각도(음수가 왼쪽)
  function pail(c, x, y, s, a) {
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const p = [[-31, -20], [31, -20], [24, 22], [0, 27], [-24, 22]]; c.beginPath(); poly(c, p); ink(c, 8); fill(c, WOOD); c.beginPath(); poly(c, [[-31, -20], [-8, -20], [-7, 26], [-24, 22]]); fill(c, WOOD3); c.beginPath(); for (const u of [-.45, 0, .45]) { c.moveTo(31 * u, -18); c.lineTo(24 * u, 25); } ink(c, 2, WOOD2);
    c.beginPath(); c.moveTo(-29, -7); c.quadraticCurveTo(0, 2, 29, -7); c.moveTo(-26, 12); c.quadraticCurveTo(0, 20, 26, 12); ink(c, 5, WOOD2); oval(c, 0, -20, 32, 9, WOOD3, 3.5); oval(c, 0, -19, 26, 6, HOT3); oval(c, -6, -20, 11, 2.4, WHITE); c.restore();
  }
  // 도안의 무쇠 가마솥. 원점은 바닥 가운데. lid: 뚜껑이 들썩인 높이(음수면 없음), fire: 장작불 크기
  function lidOf(c) { c.beginPath(); c.moveTo(-41, 0); c.quadraticCurveTo(-32, -19, 0, -20); c.quadraticCurveTo(32, -19, 41, 0); c.quadraticCurveTo(0, 9, -41, 0); c.closePath(); ink(c, 8); fill(c, IRON); c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(-24, -16, 2, -17); c.quadraticCurveTo(-16, -11, -24, -2); c.closePath(); fill(c, IRON3); oval(c, 0, -23, 9, 6.5, IRON2, 3.2); oval(c, -2, -25, 4, 2.4, IRON3); }
  function pot(c, x, y, s, a, t, lid, fire = 0) {
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    if (fire > .05) { const F = [], G = []; for (let i = 0; i < 7; i++) { const u = i / 3 - 1, h = (30 - 13 * u * u) * fire * (1 + .25 * sin(t * 21 + i * 2.3)); F.push([[u * 34 - 9, 14], [u * 30 - 6, 4 - h * .3], [u * 38 + 3, 4 - h], [u * 34 + 8, 2 - h * .2], [u * 34 + 9, 14]]); G.push([[u * 30 - 5, 14], [u * 34 + 1, 8 - h * .55], [u * 30 + 6, 14]]); } batch(c, F, '#FF8A1F', 3); batch(c, G, LEMON, 0); }
    for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 45, -24, 8, 0, TAU); ink(c, 10); c.beginPath(); c.arc(d * 45, -24, 8, 0, TAU); ink(c, 4.5, IRON3); }
    c.beginPath(); c.moveTo(-43, -44); c.bezierCurveTo(-46, -14, -30, 6, 0, 7); c.bezierCurveTo(30, 6, 46, -14, 43, -44); c.closePath(); ink(c, 8); fill(c, IRON); c.beginPath(); c.moveTo(12, 6); c.bezierCurveTo(34, 2, 46, -16, 43, -44); c.lineTo(28, -44); c.bezierCurveTo(32, -20, 24, -4, 12, 6); c.closePath(); fill(c, IRON2); c.beginPath(); c.moveTo(-35, -36); c.quadraticCurveTo(-35, -14, -22, -4); ink(c, 6, IRON3);
    c.beginPath(); c.rect(-47, -50, 94, 10); ink(c, 7); fill(c, IRON); c.fillStyle = IRON3; c.fillRect(-45, -49, 60, 3); oval(c, 0, -50, 46, 10, IRON2, 3.5); oval(c, 0, -49, 39, 7, HOT); oval(c, -8, -50, 22, 3.4, HOT3);
    dots(c, [-26, -9, 9, 25].map((u, i) => [u, -52 - 5 * abs(sin(t * 11 + i * 1.9)), 5 + 2.5 * R(i)]), FOAM, 2.4); if (lid >= 0) { c.translate(0, -52 - lid); c.rotate(.05 * lid * (sin(t * 30) > 0 ? .3 : -.3)); lidOf(c); } c.restore();
  }
  // 하얀 김: 몽글몽글한 덩이 위로 꼬불꼬불 오르는 줄기
  function steam(c, x, y, r, k, sd, tall = 1) {
    if (k <= 0 || k >= 1) return; const q = sin(PI * min(1, .2 + k * .8)), up = 58 * tall * outC(k), X = x + 7 * sin(sd * 3 + k * 4), Y = y - up * .55, L = []; for (let i = 0; i < 5; i++) { const u = (i + 1) / 5; L.push([X + sin(u * 5.2 + sd * 2 + k * 3) * r * .62, Y - r * (.75 + 1.75 * u) * (.6 + .5 * k), r * (.52 - .4 * u) * q]); }
    dots(c, L, MIST, 2.6); dots(c, L.map(p => [p[0] - p[2] * .15, p[1] - p[2] * .15, p[2] * .72]), WHITE, 0); cloud(c, X, Y, r * q, { col: WHITE, shade: MIST, line: MIST2, lobes: PUFF, flip: floor(sd) % 2 });
  }
  // 물 왕관: 뾰족한 물잎과 튀는 방울
  function crown(c, x, y, r, t, D, sd) {
    const k = t / D; if (k < 0 || k >= 1) return; const o = outC(k), A = [], B = []; ring(c, x, y + 3, r * (.55 + .85 * o), r * (.22 + .33 * o), 7 * (1 - k), HOT3);
    for (let i = 0; i < 7; i++) { const u = i / 3 - 1, h = r * (1.4 - .55 * u * u) * (.72 + .45 * R(sd + i)) * sin(PI * min(1, .32 + k * .76)), bx = x + u * r * (.42 + .3 * o), px = bx + u * r * .5 * (.4 + o), w = r * .18 * (1 - k * .6), f = q => [[bx - w * q, y + 4], [mix(bx, px, .55) - w * .75 * q, y - h * .55 * q], [px, y - h * (q < 1 ? .74 : 1)], [mix(bx, px, .55) + w * .75 * q, y - h * .5 * q], [bx + w * q, y + 4]]; A.push(f(1)); B.push(f(.5)); }
    if (k < .84) { batch(c, A, HOT, 3); batch(c, B, FOAM, 0); } const F = []; for (let i = 0; i < 10; i++) { const p = fly(x, y - 6, k * .5, sd + i * 3, r * 4.6, r * 7); F.push([p[0], p[1], r * .13 * (1 - k) * min(1, k * 6) * (.6 + R(sd + i + 7))]); } dots(c, F, HOT3, 2.4); dots(c, F.map(p => [p[0] - p[2] * .25, p[1] - p[2] * .3, p[2] * .45]), WHITE, 0);
  }
  // 앗 뜨거, 폴짝: 발밑에 통 튀는 줄과 물방울
  function boing(c, f, t) { const k = t / .5; if (k <= 0 || k >= 1) return; const h = f.h || 62, w = h * .36, q = sin(PI * min(1, .15 + k * .85)), D = []; for (const d of [-1, 1]) { for (const i of [0, 1]) { const X = f.x + d * w * (1.1 + .34 * i), Y = f.y - h * (.16 + .3 * outC(k)) + i * 5; brush(c, path(u => [X + d * h * .1 * sin(u * PI), Y + h * (.13 - .26 * u) * (1 - i * .3)], 6), u => 3 * q * sin(PI * min(1, u * .8 + .15)), { col: WHITE, dry: 0, lw: 2 }); } for (let i = 0; i < 2; i++) D.push([f.x + d * w * (.5 + (.6 + .4 * i) * k), f.y - h * (.42 + .2 * i) * sin(PI * min(1, k * 1.15)), 4.6 * (1 - k * k)]); } dots(c, D, HOT3, 2.4); }

  // 부채꼴 물보자기. 손 (x0, y0)에서 L만큼 앞, 땅 y1에서 위아래로 D만큼 벌어진다. u0~u1만 보인다
  function sheet(c, x0, y0, y1, L, D, H, u0, u1, sd, fat = 1) {
    if (u1 - u0 < .06) return; const P = (u, v) => [x0 - u * L * (1 - .1 * v * v), mix(y0, y1, u ** 1.25) + v * D * (.16 + .84 * u) - H * 4 * u * (1 - u)], tip = v => u1 * (.9 + .13 * sin(v * 9.5 + sd) + .05 * sin(v * 21 + sd)), A = [], n = 9;
    for (let i = 0; i <= n; i++) A.push(P(mix(u0, tip(-1), i / n), -1)); for (let i = 1; i < 16; i++) { const v = i / 8 - 1; A.push(P(tip(v), v)); } for (let i = n; i >= 0; i--) A.push(P(mix(u0, tip(1), i / n), 1)); for (let i = 1; i < 6; i++) { const v = 1 - i / 3; A.push(P(u0 + (i % 2 ? .16 : .02) * (u0 > .02 ? 1 : 0), v)); }
    shape(c, A, HOT, 4); for (const [v, w, col, a, b] of [[.82, .16, HOT2, .05, .95], [.42, .1, HOT3, .2, 1], [.02, .15, HOT3, .08, 1], [-.4, .09, FOAM, .1, 1], [-.72, .13, FOAM, .3, 1], [.16, .05, WHITE, .3, .96]]) { const a0 = mix(u0, tip(v), a), b0 = mix(u0, tip(v), b), E = [], F = []; for (let i = 0; i <= 8; i++) { const u = mix(a0, b0, i / 8), k = sin(PI * (i / 8) ** 1.4); E.push(P(u, v - w * k)); F.push(P(u, v + w * k)); } c.beginPath(); poly(c, E.concat(F.reverse())); fill(c, col); }
    const F = []; for (let i = 0; i < 9; i++) { const v = i / 4 - 1, p = P(tip(v) + .01, v); F.push([p[0], p[1], (6 + 5 * R(i + sd)) * fat * min(1, u1 * 1.4) * (1 - u0)]); } dots(c, F, FOAM, 3); dots(c, F.map(p => [p[0] - p[2] * .2, p[1] - p[2] * .25, p[2] * .55]), WHITE, 0);
  }
  const hitSimin = {
    dur: .8, draw(c, t, a) {
      const n = (a.n || 0) % 3, big = n === 2, lv = lvOf(a.lv), z = a.h / 82 * (.94 + .12 * lv), q = big ? 1.32 : 1, { x, y, tx, ty } = a, L = max(a.len || 110, 90) * (big ? 1.04 : 1), hx = x - 16 * z, hy = y - (n === 1 ? 26 : 44) * z, D = [30, 27, 40][n] * z, H = [7, 30, 20][n] * z, y1 = mix(y, ty, .7) - 4;
      if (t < 0) return; const u1 = .62 + .42 * outC(seg(t, 0, .08)), u0 = io(seg(t, .13, .36));
      const w = L * .42 * outC(seg(t, .03, .16)) * (1 - inC(seg(t, .5, .8))); if (w > 3) { const B = k => path(u => { const g = u * TAU, m = w * k * (1 + .2 * sin(g * 3 + n) + .1 * sin(g * 7 + n * 2)); return [tx + cos(g) * m, ty + 4 + sin(g) * m * .4]; }, 21).slice(0, 21); blob(c, B(1.06), FOAM, 3); blob(c, B(.9), HOT, 0); blob(c, B(.55).map(p => [p[0] - w * .1, p[1] - 2]), HOT3, 0); } // 바닥에 고인 물
      if (lv > 1) for (const d of lv > 2 ? [-1, 1] : [-1]) { const l = io(seg(t, .12, .32)), h = outC(seg(t, 0, .11)); if (h - l > .1) brush(c, path(u => bez([hx, hy], [mix(hx, tx, .4), hy + d * 46 * z - 18 * z], [tx + 10, y1 + d * 34 * z], u), 14, l, h), u => (3 + 5 * u) * z, { col: SEA, lite: FOAM, dry: 0, lw: 3 }); } // 단계가 오르면 옆으로 물줄기 하나씩 더
      sheet(c, hx, hy, y1, L, D * q, H, u0, u1, n * 2 + 1, z ** .4);
      pail(c, hx - 5 * z, hy + 8 * z, .5 * z ** .7 * (big ? 1.15 : 1) * life(t, -.05, .24, .04, .1), n === 1 ? mix(-2.3, -1.3, outC(seg(t, -.04, .08))) : mix(-.8, -1.9, outC(seg(t, -.04, .08))));
      crown(c, tx, ty + 2, (24 + 4 * lv) * q, t - .03, .42, n * 11); if (big) for (const d of [-1, 1]) crown(c, tx + 6 + 14 * d, ty + d * 26, 17 + 3 * lv, t - .07, .4, 40 + d * 7);
      for (let i = 0; i < (big ? 3 : 2) + (lv > 2 ? 1 : 0); i++) steam(c, tx + [2, -24, 26, -6][i] * z * q, ty - 14 * z, (11 + 3 * R(i + n)) * z * q, seg(t, .16 + i * .05, .66 + i * .045), i + n * 3, .8);
      zap(c, tx - 4, ty - 26 * z, (25 + 3 * lv) * q ** .5, t, HOT3);
    }
  };

  const simin1 = {
    id: 'simin1', name: '끓는 물 붓기', owner: '김시민', pre: .5, dur: 2.4, head: t => outC(seg(t, .7, 1.2)),
    at(t, e) { return hero(e).x - 26 - this.head(t) * (e.reach || 230); },
    under(c, t, e) {
      const { x, y } = hero(e), W = e.reach || 230, hf = e.half || 44, x0 = x - 20;
      if (t < .72) { const g = life(t, .06, .72, .12, .12), L = []; if (g > .02) for (const v of [-.55, 0, .55]) for (let i = 0; i < 3; i++) { const u = (i + (e.calm ? .5 : (t * 2) % 1)) / 3, s = g * sin(u * PI); if (s > .1) L.push(spin(x0 - 20 - u * W * .9, y + v * hf, [[-14, 0], [5, -13], [13, -13], [-1, 0], [13, 13], [5, 13]], 0, s)); } batch(c, L, HOT3, 3); return; }
      const hx = this.at(t, e), out = seg(t, 1.95, 2.38), g = 1 - inC(out), tail = x0 - W * .5 * inC(seg(t, 1.8, 2.4)), len = tail - hx; if (len < 10 || g <= 0) return;
      const edge = u => hf * (.42 + .68 * outC(min(1, u * 2.2))) * (u > .9 ? 1 - .45 * ((u - .9) / .1) ** 2 : 1) * g ** .6, P = (u, v) => [tail - u * len, y + 4 + v * edge(u)], A = []; for (let i = 0; i <= 14; i++) { const u = i / 14; A.push([P(u, -1)[0], P(u, -1)[1] + 5 * sin(u * 13 + t * 5)]); } for (let i = 1; i < 8; i++) { const v = i / 4 - 1; A.push([P(1, 0)[0] - 13 * sin(v * 8 + t * 4) - 5, y + 4 + v * edge(1)]); } for (let i = 14; i >= 0; i--) { const u = i / 14; A.push([P(u, 1)[0], P(u, 1)[1] + 5 * sin(u * 11 + 2 + t * 5)]); }
      c.save(); c.globalAlpha = min(1, g * 1.8); blob(c, A, FOAM, 4); c.beginPath(); soft(c, A.map(p => [mix(tail - len / 2, p[0], .95), mix(y + 4, p[1], .87)])); fill(c, HOT); c.save(); c.clip(); // 하얀 거품 테 → 청록 물 → 밝은 결
      for (let j = 0; j < 7; j++) { const v = (j + .5) / 3.5 - 1, Q = path(u => { const p = P(u, v); return [p[0], p[1] + 4 * sin(u * 12 + j * 2 + t * 7)]; }, 12, .3 * R(j), 1 - .3 * R(j + 4)); grain(c, Q, bone(Q, u => (j % 2 ? 3.5 : 6.5) * sin(PI * min(1, .1 + u * .9))), 0, 1, 0, 1, j > 4 ? HOT2 : j % 3 === 1 ? FOAM : HOT3); }
      c.restore(); const B = [], O = []; for (let i = 0; i < 12 + 4 * lvOf(e.lv); i++) { const q = ((e.calm ? 1.2 : t) * 2.2 + R(i)) % 1, p = P(.08 + .86 * R(i + 9), 1.6 * R(i + 30) - .8), r = 4 + 6 * R(i + 4); if (q < .72) B.push([p[0], p[1] - 3, r * outC(q / .72) * g]); else O.push([p[0], p[1] - 3, r * (1 + q), 3.4 * (1 - q) / .28]); }
      dots(c, B, HOT3, 2.4); dots(c, B.map(b => [b[0] - b[2] * .28, b[1] - b[2] * .3, b[2] * .42]), WHITE, 0); for (const o of O) { c.beginPath(); c.ellipse(o[0], o[1], o[2], o[2] * .6, 0, 0, TAU); ink(c, o[3] * g + .1, WHITE); } c.restore(); // 뽀글뽀글 솟았다 터지는 방울
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), lv = lvOf(e.lv), S = wide(lv), z = h / 82, W = e.reach || 230, hf = e.half || 44, hx = this.at(t, e);
      // 앞으로 번지는 물머리: 뭉글뭉글한 거품 줄과 튀는 물잎
      const s = min(1, seg(t, .7, .78) * 1.4) * (1 - inC(seg(t, 1.12, 1.4))); if (s > .05) { const A = [], B = [], C = [], n = 9; for (let i = 0; i < n; i++) { const v = i / (n - 1) * 2 - 1, X = hx + 12 * v * v + 5 * sin(i * 2.3 + t * 9), Y = y + 6 + v * hf, r = (11 + 5 * R(i)) * S ** .6 * s; const k = (13 + 24 * abs(sin(i * 1.7 + t * 13))) * S * s; A.push([[X + 12, Y + 2], [X - 2, Y - k * .7], [X - 17 - 6 * R(i), Y - k * 1.2], [X - 11, Y - 3]]); B.push([X, Y - r * .4, r], [X + 15, Y - r * .1, r * .8]); C.push([X - r * .15, Y - r * .7, r * .62]); } batch(c, A, HOT, 3.2); dots(c, B, HOT3, 3); dots(c, C, WHITE, 0); }
      // 뜨거워서 폴짝 뛰는 적
      for (const [i, f] of (e.foes || []).entries()) { if (f.x > x - 6 || f.x < x - 34 - W || abs(f.y - y) > hf + 14) continue; const t0 = .7 + .5 * (1 - (1 - cl((x - 26 - f.x) / W)) ** (1 / 3)); for (let j = 0; j < 2; j++) boing(c, f, t - t0 - j * .46 - .03 * (i % 3)); }
      // 김: 물 위에서 차례로 피어오른다
      const N = 5 + lv, Q = []; for (let i = 0; i < N; i++) { const u = (i * .618 + .12) % 1; Q.push([x - 40 - u * W * .92, y + (R(i + 3) * 1.7 - .85) * hf, .78 + u * .3 + .52 * R(i + 8), i]); } Q.sort((a, b) => a[1] - b[1]); for (const [px, py, t0, i] of Q) for (const d of [0, .72]) steam(c, px, py - 6, (8 + 5 * R(i + 5)) * S ** .5 * z, seg(t, t0 + d, t0 + d + .72), i + d * 9, 1.05);
      // 머리 위로 번쩍 든 가마솥: 부글부글 → 뚜껑이 뽕 → 왼쪽으로 엎는다
      const g = life(t, 0, 1.42, .16, .2), tip = back(seg(t, .5, .72)), px = x - (4 + 30 * tip) * z, py = y - h * (1.02 + .16 * tip), sh = e.calm || t > .5 ? 0 : 2.4 * sin(t * 58) * seg(t, .12, .4), ang = -2.05 * tip * (1 - .1 * seg(t, 1.1, 1.4)), sc = .84 * z * S ** .55 * g;
      const m = spin(px, py, [[-34, -52]], ang, sc)[0], u1 = outC(seg(t, .58, .72)), u0 = io(seg(t, 1.02, 1.24)), land = [x - 66 * z, y + 2];
      if (u1 - u0 > .05) { const f = u => bez(m, [m[0] - 30 * z, m[1] - 10 * z], land, u), P = path(f, 16, u0, u1); brush(c, P, u => (13 + 17 * u + 2 * sin(u * 9 - t * 30)) * z * S ** .6 * (1 - .4 * u0), { col: HOT, shade: HOT2, lite: FOAM, dry: 0, lw: 4, side: 1, cap: .5 }); const N1 = bone(P, u => (13 + 17 * u) * z * S ** .6); grain(c, P, N1, -.12, .1, .05, .95, HOT3); } // 쏟아지는 굵은 물줄기
      for (let j = 0; j < 3; j++) crown(c, land[0] - j * 9, land[1] + [0, -14, 15][j], (33 - 6 * j) * S * z, t - .7 - j * .1, .46, j * 13);
      pot(c, px + sh, py, sc, ang, t, t < .46 ? 3 + 4 * abs(sin(t * 34)) * seg(t, .1, .4) : -1, 0);
      const l = t - .46; if (l > 0 && l < .72) { c.save(); c.translate(px + 95 * l * z + 6, py - 50 * sc - (330 * l - 520 * l * l) * z); c.rotate(l * 9); const k = sc / max(g, .1) * (1 - inC(l / .72)); if (k > .05) { c.scale(k, k); lidOf(c); } c.restore(); } // 뽕 날아가는 뚜껑
      if (t < .74) for (let i = 0; i < 4; i++) steam(c, px + [-22, 20, -4, 34][i] * z, py - 46 * z, (9 + 3 * R(i)) * z * S ** .5, seg(t, .06 + i * .07, .56 + i * .07), i, .9);
      zap(c, land[0], land[1] - 8, 34 * S * z, t - .7, HOT3);
    }
  };

  // 전통 물결무늬 한 비늘: 동그란 테가 겹겹이
  function scale(c, x, y, r, col = HOT) { if (r < 4) return; const half = (q, cc, w) => { c.beginPath(); c.arc(x, y, r * q, PI, TAU); c.closePath(); if (w) ink(c, w * 2); fill(c, cc); }; half(1, FOAM, 3.4); half(.84, col); half(.62, FOAM); half(.47, col === HOT ? HOT2 : NAVY); half(.24, HOT3); }
  // 작은 둥근 방패 표시: 파란 바탕, 금테, 구름 결
  function guard(c, x, y, r) { if (r < 3) return; const p = [[-.8, -.78], [0, -1], [.8, -.78], [.76, .2], [0, 1.05], [-.76, .2]].map(q => [x + q[0] * r, y + q[1] * r]); shape(c, p, GOLD, 3.6); c.beginPath(); poly(c, p.map(q => [mix(x, q[0], .74), mix(y, q[1], .76)])); fill(c, BLUE); c.beginPath(); poly(c, [[x - r * .56, y - r * .58], [x, y - r * .74], [x, y + r * .76], [x - r * .54, y + r * .14]]); fill(c, SEA); c.beginPath(); curl(c, x, y - r * .06, r * .36, 1, PI * .4, 1.3); ink(c, max(2, r * .15), WHITE); }
  const simin = {
    id: 'simin', name: '진주성 지키기', owner: '김시민', pre: .7, dur: 3.2,
    // 성을 감싸는 초승달 성벽의 자리. th = -1.5(위) ~ 0(가장 왼쪽) ~ 1.5(아래)
    geo(e) { const lv = lvOf(e.lv), [cx, cy] = at(e.castle) || [812, 356], y0 = e.y0 === undefined ? cy - 118 : e.y0, y1 = e.y1 === undefined ? cy + 150 : e.y1; return { lv, cx: cx + 14, cy: (y0 + y1) / 2 + 6, rx: 176 + 26 * lv, ry: (y1 - y0) / 2 + 4, H: 50 + 9 * lv }; },
    pt: (G, th, r = 0) => [G.cx - (G.rx + r) * cos(th), G.cy + (G.ry + r * .34) * sin(th)],
    wall(c, t, e, front) {
      const G = this.geo(e), n = 14, fall = seg(t, 2.72, 3.14), L = []; for (let i = 0; i < n; i++) { const a = (i / n * 2 - 1) * 1.46, b = ((i + 1) / n * 2 - 1) * 1.46, m = (a + b) / 2; if ((m > 0) !== front) continue; const g = back(seg(t, .7 + abs(m) * .12, .92 + abs(m) * .12)) * (1 - inC(cl(fall * 1.3 - abs(m) * .18))); if (g > .04) L.push([a, b, m, g, i]); } L.sort((p, q) => sin(p[2]) - sin(q[2]));
      const hot = 1 - seg(t, .74, 1.05), glow = e.calm ? -9 : ((t - .9) * 1.5 % 1.6 - .3) * 3 - 1.5;
      for (const [a, b, m, g, i] of L) {
        const p = this.pt(G, a), q = this.pt(G, b), H = G.H * g * (1 + .12 * hot), P = (u, v) => [mix(p[0], q[0], u), mix(p[1], q[1], u) - v * H], lit = max(hot * .8, 1 - abs(m - glow) * 2.6);
        c.save(); c.globalAlpha = .5; c.beginPath(); poly(c, [P(0, 0), P(0, 1), P(1, 1), P(1, 0)]); fill(c, i % 2 ? '#3E8BF0' : '#2F78E6'); if (lit > .05) { c.globalAlpha = .6 * min(1, lit); fill(c, WHITE); } c.restore(); // 비치는 벽
        c.beginPath(); for (const v of [.33, .66]) { c.moveTo(...P(0, v)); c.lineTo(...P(1, v)); } for (const [u, v] of [[.5, 0], [.98, .33], [.5, .66]]) { c.moveTo(...P(u, v)); c.lineTo(...P(u, v + .33)); } ink(c, 2.2, SKY); // 돌 쌓은 금
        const T = (u0, u1, v0, v1) => [P(u0, v0), P(u0, v1), P(u1, v1), P(u1, v0)]; batch(c, [T(.08, .92, 1.08, 1.36)], lit > .4 ? WHITE : SEA, 3); batch(c, [T(0, 1, .97, 1.09)], GOLD, 2.6); // 금띠와 여장
        c.beginPath(); c.moveTo(...P(0, 0)); c.lineTo(...P(1, 0)); ink(c, 7); c.beginPath(); c.moveTo(...P(0, 0)); c.lineTo(...P(1, 0)); ink(c, 3, FOAM);
      }
    },
    // 성벽 한가운데 솟는 누각: 처마가 들린 기와지붕과 기둥
    tower(c, x, y, s) {
      if (s < .05) return; c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.rect(-30, -34, 60, 34); ink(c, 7); fill(c, '#4C95F5'); c.fillStyle = '#17357F'; c.fillRect(-10, -26, 20, 26); batch(c, [-27, -13, 9, 23].map(u => [[u - 2.5, -34], [u + 4, -34], [u + 4, 0], [u - 2.5, 0]]), GOLD, 2);
      const roof = (y, w, h) => { c.beginPath(); c.moveTo(-w, y - 5); c.quadraticCurveTo(-w * .62, y - 3, -w * .46, y - h); c.lineTo(w * .46, y - h); c.quadraticCurveTo(w * .62, y - 3, w, y - 5); c.quadraticCurveTo(w * .7, y + 8, 0, y + 6); c.quadraticCurveTo(-w * .7, y + 8, -w, y - 5); c.closePath(); ink(c, 8); fill(c, NAVY); c.beginPath(); for (const u of [-.55, -.28, 0, .28, .55]) { c.moveTo(u * w * .62, y - h + 3); c.lineTo(u * w * 1.1, y + 1); } ink(c, 2.4, '#5C9BFF'); c.beginPath(); c.moveTo(-w * .5, y - h); c.lineTo(w * .5, y - h); ink(c, 9); c.beginPath(); c.moveTo(-w * .5, y - h); c.lineTo(w * .5, y - h); ink(c, 4.5, GOLD); };
      roof(-34, 52, 21); c.beginPath(); c.rect(-20, -68, 40, 13); ink(c, 6); fill(c, '#4C95F5'); roof(-67, 40, 19); c.restore();
    },
    // 앞으로 퍼지는 물결 i번째
    wave(t, e, i) { const k = seg(t, .74 + i * .24, 1.86 + i * .26), G = this.geo(e); return { G, k, r: (G.cx - G.rx - 40) * outC(k) * .98 + 14 * k, z: min(1, k * 7) * (1 - inC(seg(k, .55, 1))) }; },
    under(c, t, e) {
      const { x, y } = hero(e), G = this.geo(e), gz = life(t, 0, .9, .15, .25);
      if (gz > .03) { const q = 1.5 - .5 * outC(seg(t, 0, .6)); ring(c, x, y + 2, 70 * q * gz, 28 * q * gz, 7, HOT3); ring(c, x, y + 2, 46 * gz, 18 * gz, 5, GOLD); }
      if (t > .04 && t < .76) { const g = life(t, .04, .76, .3, .12); if (g > .05) { const P = path(u => this.pt(G, (u * 2 - 1) * 1.46 * min(1, g * 1.1)), 30); brush(c, P, u => 7 * g * sin(PI * min(1, .12 + .76 * u)), { col: SEA, lite: WHITE, dry: 0, lw: 3 }); } } // 예고: 성벽이 솟을 자리
      for (let i = 2 + (G.lv > 1 ? 1 : 0); i >= 0; i--) { const w = this.wave(t, e, i); if (w.z < .04) continue; // 바닥에 깔리는 초승달 물결
        const P = path(u => this.pt(G, (u * 2 - 1) * 1.36, w.r), 34); brush(c, P, u => (6 + (28 - 5 * i) * sin(PI * u) ** .8) * w.z, { col: i % 2 ? SEA : HOT, shade: i % 2 ? BLUE : HOT2, lite: FOAM, dry: 0, lw: 3.5, seed: i, side: -1 }); }
      const u = t > .7 ? (e.units || []).slice(0, 16) : []; for (const [i, s] of u.entries()) { const T = t - .78 - (i % 6) * .05, g = life(T, 0, 2.1, .16, .3); if (g < .04) continue; const q = seg(T, 0, .4), w = (s.h || 62) * .5; c.save(); c.globalAlpha = .4; oval(c, s.x, s.y, w * g, w * .4 * g, SEA); c.restore(); ring(c, s.x, s.y, w * g, w * .4 * g, 3.4, SKY); if (q < 1) ring(c, s.x, s.y, w * (1 + outC(q)), w * (.4 + .4 * outC(q)), 6 * (1 - q), WHITE); }
      this.wall(c, t, e, false);
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), G = this.geo(e), z = h / 82, S = wide(G.lv);
      // 바가지를 높이 들어 물을 뿌리면 성이 빛난다
      const g = life(t, 0, 1.05, .16, .2); if (g > .03) { const px = x - 6, py = y - h * (1.3 + .1 * sin(t * 6)); if (t < .72) rays(c, px, py, 40 * z * g, 74 * z * S * g, 9, .1, .3 + t, LEMON); pail(c, px, py, .95 * z * g * S ** .4, -.35 * outC(seg(t, .5, .7))); for (let i = 0; i < 3; i++) steam(c, px + (i - 1) * 17 * z, py - 18 * z, 10 * z * S ** .5, seg(t, .08 + i * .12, .7 + i * .12), i, .8); }
      const b = seg(t, .68, .94); if (b > 0 && b < 1) { const r = 58 * S * z * back(min(1, b * 3.4)) * (1 - inC(b)); burst(c, x - 6, y - h * 1.3, r, 9, .2, [SEA, FOAM, WHITE]); }
      // 물마루: 비늘 물결이 초승달로 늘어서 적을 밀어낸다
      for (let i = G.lv > 1 ? 1 : 0; i >= 0; i--) { const w = this.wave(t, e, i * 1.35); if (w.z < .2) continue; const n = 13, A = [], F = []; for (let row = 1; row >= 0; row--) for (let j = 0; j < n - row; j++) { const v = (j + row * .5) / (n - 1) * 2 - 1, p = this.pt(G, v * 1.18, w.r - row * 22); A.push([p[0], p[1] - row * 9, (25 - 4 * i) * S ** .7 * w.z * (.5 + .5 * cos(v * 1.25)) * (1 + .12 * sin(t * 12 + j * 2)), row]); } A.sort((a, d) => a[1] - d[1]); for (const q of A) scale(c, q[0], q[1] + 7, q[2], (q[3] + i) % 2 ? BLUE : HOT); for (const q of A) if (!q[3]) F.push([q[0] - 13 - 8 * R(F.length), q[1] + 5, q[2] * .24], [q[0] - 19 - 16 * abs(sin(t * 9 + F.length)), q[1] - q[2] * (.5 + .5 * R(F.length + 5)), q[2] * .15]); dots(c, F, WHITE, 2.6); }
      // 조선군마다 방패 빛
      for (const [i, s] of (e.units || []).slice(0, 16).entries()) { const T = t - .78 - (i % 6) * .05, sh = s.h || 62; if (T < 0) continue; const d = life(T, 0, 2.1, .16, .3); if (d > .05) { const w = sh * .5 * d, H = sh * 1.08 * d; c.save(); c.globalAlpha = .2 + .5 * (1 - seg(T, .05, .3)); c.beginPath(); c.ellipse(s.x, s.y, w, H, 0, PI, TAU); c.ellipse(s.x, s.y, w, w * .4, 0, 0, PI); c.closePath(); fill(c, SEA); c.globalAlpha = .95; c.beginPath(); c.ellipse(s.x, s.y, w, H, 0, PI * 1.06, PI * 1.94); ink(c, 2.6, SKY); c.beginPath(); c.ellipse(s.x, s.y, w * .8, H * .84, 0, PI * 1.12, PI * 1.36); ink(c, 4.5, WHITE); c.restore(); } const k = life(T, .04, .92, .16, .2); if (k > .05) guard(c, s.x, s.y - sh * (1.1 + .16 * outC(seg(T, .04, .3))), 14 * S ** .5 * k * sh / 62); }
      this.wall(c, t, e, true); const p = this.pt(G, 0), tw = back(seg(t, .74, .96)) * (1 - inC(seg(t, 2.72, 3.02))); this.tower(c, p[0], p[1] - G.H * tw * .98, (.82 + .1 * G.lv) * tw);
      const f = seg(t, .7, 1.02); if (f > 0 && f < 1) { const L = []; for (let j = 0; j < 13; j++) { const th = (j / 6 - 1) * 1.4, q = this.pt(G, th), H = (52 + 46 * R(j)) * S * outC(f), lo = q[1] - H * inC(f), w = 5 * (1 - f) + 1; L.push([[q[0] - w, lo], [q[0], q[1] - H - 16], [q[0] + w, lo]]); } batch(c, L, WHITE, 2.4); } // 위로 솟는 빛줄기
      const A = []; for (let j = 0; j < 14 + 5 * G.lv; j++) { const q = seg(t, .8 + 1.9 * R(j), 1.5 + 1.9 * R(j)); if (q <= 0 || q >= 1) continue; const v = this.pt(G, (R(j + 5) * 2 - 1) * 1.4); A.push(starPts(v[0] + 6 * sin(j + q * 5), v[1] - G.H * .5 - 74 * q, 9 * S ** .5 * sin(q * PI), 4, .34, -PI / 2)); } batch(c, A, GOLD, 2.2);
    }
  };

  // ═════════════════════════ 2. 김덕령: 쇠뭉치 철퇴와 호랑이
  // 도안의 철퇴. (x, y)는 쇠뭉치 가운데, r은 반지름, a는 자루가 뻗은 쪽
  function mace(c, x, y, r, a) {
    if (r < 3) return; const H = p => spin(x, y, p, a, r), box = (x0, x1, w) => H([[x0, -w], [x1, -w], [x1, w], [x0, w]]); shape(c, box(.8, 2.75, .2), WOOD, 3.6); c.beginPath(); poly(c, H([[.8, -.2], [2.75, -.2], [2.75, -.05], [.8, -.05]])); fill(c, WOOD3); shape(c, box(.95, 1.28, .32), GOLD, 3); shape(c, box(2.55, 2.86, .3), GOLD, 3);
    const S = []; for (let i = 0; i < 10; i++) S.push(spin(x, y, [[.82, -.24], [1.32, 0], [.82, .24]], a + .3 + i / 10 * TAU, r)); batch(c, S, IRON3, 3); oval(c, x, y, r, r, IRON, 3.8); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.beginPath(); c.arc(x, y, r * 1.05, 0, TAU); c.arc(x - r * .28, y - r * .3, r * 1.02, 0, TAU, true); fill(c, IRON2); c.restore();
    dots(c, [[-.42, -.42], [.34, -.5], [0, .06], [-.56, .3], [.52, .22], [.02, .64]].map(p => [x + p[0] * r, y + p[1] * r, r * .16]), IRON3, r * .07); c.beginPath(); c.ellipse(x - r * .5, y - r * .56, r * .24, r * .12, -.7, 0, TAU); fill(c, WHITE);
  }
  // 도안의 호랑이 얼굴(만화체, 앞모습). s=1이면 너비 약 100px. open은 입이 벌어진 정도
  function tiger(c, x, y, s, open = 1, rot = 0) {
    if (s < .06) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const two = f => { f(1); f(-1); };
    dots(c, [[-34, -36, 14], [34, -36, 14]], TIGER, 4.5); dots(c, [[-34, -35, 7.5], [34, -35, 7.5]], '#FFE9CF', 0);
    const fur = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, q = i % 2 ? 1 : 1.16; fur.push([cos(a) * 50 * (abs(cos(a)) > .5 ? q : 1), sin(a) * 42 * (sin(a) > .2 ? q : 1) + 4]); } shape(c, fur, TIGER, 4.5); c.beginPath(); c.ellipse(0, -15, 40, 23, 0, 0, TAU); fill(c, '#FBA143');
    two(d => { shape(c, [[d * 52, 6], [d * 30, 10], [d * 14, 20], [d * 16, 42], [d * 36, 38], [d * 46, 24]], '#FFF6E6', 0); shape(c, [[d * 51, -10], [d * 31, -7], [d * 50, -2]], INK, 0); shape(c, [[d * 53, 8], [d * 35, 7], [d * 51, 15]], INK, 0); shape(c, [[d * 46, 24], [d * 33, 20], [d * 42, 31]], INK, 0); });
    batch(c, [[[-3.5, -38], [3.5, -38], [0, -19]], [[-19, -36], [-11, -38], [-9, -23]], [[19, -36], [11, -38], [9, -23]]], INK, 0);
    const m = 25 * open; c.beginPath(); c.moveTo(-23, 20); c.quadraticCurveTo(0, 12, 23, 20); c.quadraticCurveTo(24, 22 + m, 0, 25 + m); c.quadraticCurveTo(-24, 22 + m, -23, 20); c.closePath(); ink(c, 7); fill(c, '#A8324A'); c.beginPath(); c.ellipse(0, 21 + m * .8, 12, 6 * open, 0, 0, TAU); fill(c, '#FF8FA0'); batch(c, [[[-18, 18], [-9, 17], [-13, 30]], [[18, 18], [9, 17], [13, 30]]], WHITE, 1.4);
    dots(c, [[-11, 13, 12], [11, 13, 12]], '#FFF6E6', 0); shape(c, [[-10, 1], [10, 1], [0, 11]], '#F0708A', 2.6); // 주둥이와 분홍 코
    two(d => { shape(c, [[d * 34, -17], [d * 12, -7], [d * 14, 3], [d * 28, 2]], WHITE, 3); dots(c, [[d * 19, -3, 5]], INK, 0); dots(c, [[d * 17.6, -5, 1.7]], WHITE, 0); shape(c, [[d * 38, -23], [d * 9, -11], [d * 10, -5], [d * 36, -16]], INK, 0); }); c.restore();
  }
  const DK = { col: TIGER, shade: TIGER2, lite: TIGER3 };
  const hitDeok = {
    dur: .8, draw(c, t, a) {
      if (t < 0) return; const n = (a.n || 0) % 3, big = n === 2, lv = lvOf(a.lv), z = a.h / 82 * (.92 + .13 * lv), q = big ? 1.42 : 1, { x, y, tx, ty } = a, rx = 58 * z * q, ry = 25 * z * q, fade = 1 - inC(seg(t, .5, .8)), M = big ? [[-1, tx - 17 * z, ty - 9], [1, tx + 19 * z, ty + 10]] : [[n ? 1 : -1, tx, ty]];
      cracks(c, tx, ty + 3, rx * 1.06, ry * 1.1, back(seg(t, -.02, .08)) * fade, 8 + lv, n * 5, a.sea); slabs(c, tx, ty + 2, rx * .68, ry * .7, back(seg(t, 0, .1)) * fade, 8, n * 7, false);
      for (let i = 0; i < (big ? 3 : 2); i++) { const k = seg(t, i * .07, .4 + i * .08); if (k > 0) ring(c, tx, ty + 2, rx * (.55 + .95 * outC(k)), ry * (.55 + .95 * outC(k)), 11 * z * (1 - k), i % 2 ? DUST : GOLD); }
      dust(c, tx, ty + 2, rx * 1.05, ry * 1.1, t, .6, 9 + 2 * lv, 11 * z * q ** .5, n * 9, a.sea ? [SKY, WHITE] : undefined);
      // 머리 위에서 내리꽂힌 호랑이 줄무늬 붓획
      const l = io(seg(t, .07, .3)); if (l < .9) for (const [d, bx, by] of M) { const A = [x + 34 * z, y - 50 * z], T = [mix(x, bx, .55) + (d < 0 ? 4 : 26) * z, y - (d < 0 ? 200 : 168) * z * (big ? 1.08 : 1)]; brush(c, path(u => bez(A, T, [bx, by - 22 * z], u), 24, l, 1), u => (4 + 18 * u) * z * q ** .6 * (1 - .5 * l), { ...DK, dry: 22, seed: n + d, band: 8, cap: .5 }); }
      slabs(c, tx, ty + 2, rx * .68, ry * .7, back(seg(t, 0, .1)) * fade, 8, n * 7, true);
      const b = seg(t, -.02, .26); if (b < 1) { const r = 50 * z * q ** .8 * back(min(1, b * 3.4)) * (1 - inC(b)); rays(c, tx, ty - 20 * z, r * .8, r * 1.85, 11, .09, .3 + n, WHITE, .8); burst(c, tx, ty - 20 * z, r, 9, .2 + n, [TIGER, GOLD, WHITE], .9); }
      const g = 1 - inC(seg(t, .2, .36)), up = 26 * z * outC(seg(t, .06, .3)); for (const [d, bx, by] of M) mace(c, bx, by - 21 * z - up, 21 * z * q ** .5 * g, -.62 - .16 * d - .5 * seg(t, .06, .3));
      rocks(c, tx, ty - 8, t, .72, 6 + 3 * lv + (big ? 5 : 0), 250 * z ** .5 * q, 400 * z ** .5, .72 * z * q ** .4, n * 40);
      if (big && lv > 1) { const k = life(t, .02, .5, .1, .2); tiger(c, tx, ty - (62 + 26 * outC(seg(t, 0, .3))) * z, .5 * z * k * (lv > 2 ? 1.2 : 1), 1, -.06); }
      const s = []; for (let i = 0; i < 3 + 2 * lv; i++) { const p = fly(tx, ty - 24 * z, t + .05, i + 300 + n, 400, 260, 560), r = 9 * z ** .5 * (1 - seg(t, .2, .52)); if (r > 1) s.push(starPts(p[0], p[1], r, 4, .36, t * 6 + i)); } batch(c, s, LEMON, 2.2);
    }
  };

  const deok1 = {
    id: 'deok1', name: '철퇴 쿵', owner: '김덕령', pre: .55, dur: 1.7,
    way(e) { const h = hero(e), A = at(e.from) || [h.x, h.y], B = at(e.target) || [h.x - 170, h.y]; return { A, B, h: h.h, f: u => bez([A[0], A[1] - h.h * .5], [mix(A[0], B[0], .52), min(A[1], B[1]) - h.h * 3.1], [B[0], B[1] - 26], u) }; },
    under(c, t, e) {
      const { A, B } = this.way(e), [x, y] = B, S = wide(e.lv), rx = e.rx || 86, ry = e.ry || 50, lv = lvOf(e.lv);
      const j = seg(t, .1, .42); if (j > 0) dust(c, A[0], A[1] + 2, 58 * S, 22 * S, t - .1, .5, 9, 11 * S, 3); // 박차고 뛰어오른 자리
      if (t < .58) { const g = life(t, .04, .58, .12, .06), k = seg(t, .1, .55); if (g > .03) { ring(c, x, y, rx * mix(1.35, .5, inC(k)) * g, ry * mix(1.35, .5, inC(k)) * g, 6, GOLD); c.save(); c.globalAlpha = .42; oval(c, x, y, rx * .55 * k, ry * .5 * k, INK); c.restore(); } return; }
      const n = t - .55, fade = 1 - inC(seg(t, 1.36, 1.68)), g = back(seg(n, -.02, .1)) * fade;
      if (n < .3) { c.save(); c.globalAlpha = .8 * (1 - n / .3); oval(c, x, y, rx * (.7 + .5 * outC(n / .3)), ry * (.7 + .5 * outC(n / .3)), LEMON); c.restore(); } cracks(c, x, y + 2, rx * 1.12, ry * 1.12, g, 12 + 2 * lv, 4, e.sea);
      for (let i = 0; i < 2 + lv; i++) { const k = seg(n, i * .08, .46 + i * .09); if (k > 0) ring(c, x, y, rx * (.4 + 1.02 * outC(k)), ry * (.4 + 1.02 * outC(k)), 15 * S * (1 - k), [GOLD, DUST, TIGER][i % 3]); } slabs(c, x, y + 2, rx * .7, ry * .7, g, 11, 8, false);
    },
    over(c, t, e) {
      const w = this.way(e), [x, y] = w.B, S = wide(e.lv), z = w.h / 82, lv = lvOf(e.lv), rx = e.rx || 86, ry = e.ry || 50, n = t - .55;
      const u1 = io(seg(t, .1, .55)), l = io(seg(t, .34, .8)); if (t > .1 && u1 - l > .05) { const P = path(w.f, 30, l, u1); if (lv > 1) for (const d of lv > 2 ? [-1, 1] : [1]) brush(c, P.map((p, i) => [p[0] + d * 26 * S * z, p[1] + 10 * d]), u => (2 + 7 * u) * S * (1 - .5 * l), { col: GOLD, lite: LEMON, dry: 0, lw: 3 }); brush(c, P, u => (4 + 25 * u) * z * S ** .7 * (1 - .55 * l), { ...DK, dry: 30, seed: 2, band: 9, cap: .4 }); } // 뛰어올랐다 내리꽂히는 호랑이 줄무늬 획
      if (t > .3 && t < 1) { const p = w.f(u1), d = 1 - inC(seg(n, .22, .42)), up = 30 * outC(seg(n, .08, .4)) * z; for (const s of [-1, 1]) mace(c, p[0] + s * 24 * z * S ** .5, p[1] + 2 + 6 * s - up, 24 * z * S ** .6 * d * back(seg(t, .3, .42)), -1.15 - .3 * s + (n < 0 ? .8 * (1 - u1) : 0)); } // 두 철퇴
      if (n < 0) return; const fade = 1 - inC(seg(t, 1.36, 1.68)); slabs(c, x, y + 2, rx * .7, ry * .7, back(seg(n, 0, .12)) * fade, 11, 8, true); dust(c, x, y + 2, rx * 1.16, ry * 1.2, n, .82, 14 + 3 * lv, 15 * S, 5, e.sea ? [SKY, WHITE] : undefined);
      const b = seg(n, -.01, .3); if (b < 1) { const r = 82 * S * z * back(min(1, b * 3.6)) * (1 - inC(b)); rays(c, x, y - 26, r * .82, r * 1.8, 13, .08, .4, WHITE, .74, 3); burst(c, x, y - 26, r, 10, .3, [TIGER, GOLD, WHITE], .82); }
      rocks(c, x, y - 8, n, .95, 15 + 5 * lv, 330 * S ** .5, 560 * S ** .4, 1.05 * S ** .7, 7);
      const k = life(n, .03, .66, .14, .22); if (k > .04) { const ty = y - (92 + 34 * outC(seg(n, .03, .4))) * z * S ** .6, s = .82 * z * S * k; if (n < .3) rays(c, x, ty, 62 * s, 104 * s, 12, .06, .2, LEMON, .9); tiger(c, x, ty, s, .75 + .35 * sin(min(PI, n * 7)), e.calm ? 0 : .05 * sin(n * 34) * (1 - seg(n, .1, .4))); } // 어흥
      for (const f of e.foes || []) if (((f.x - x) / (rx * 1.15)) ** 2 + ((f.y - y) / (ry * 1.3)) ** 2 < 1) dizzy(c, f, e.calm ? .3 : t, life(n, .16, 1.12, .16, .2));
    }
  };

  // 장수를 도는 띠. front면 앞쪽 반(병사 위), 아니면 뒤쪽 반만 그린다. a는 앞머리의 각도
  function orbit(c, x, y, rx, ry, a, span, w, o, front) {
    let run = [], us = []; const n = 34, go = () => { if (run.length > 3) { const [p, q] = [us[0], us[us.length - 1]]; brush(c, run, v => { const u = mix(p, q, v); return w * (.12 + .88 * u ** .8) * (u > .8 ? 1 - .82 * ((u - .8) / .2) ** 1.6 : 1); }, { dry: p < .05 ? 12 : 0, cap: q > .97 ? .9 : .1, lw: 3, ...o }); } run = []; us = []; };
    for (let i = 0; i <= n; i++) { const u = i / n, g = a - span * (1 - u), s = sin(g); if (s >= 0 === front) { run.push([x + cos(g) * rx, y + s * ry]); us.push(u); } else go(); } go();
  }
  const deok = {
    id: 'deok', name: '쌍철퇴 회오리', owner: '김덕령', pre: .5, dur: 3.2,
    swirl(c, t, e, front) {
      const { x, y, h } = hero(e), lv = lvOf(e.lv), rx = e.rx || 96, ry = e.ry || 57, S = wide(lv) ** .5, z = h / 82, on = back(seg(t, .4, .66)), end = seg(t, 2.7, 3.06), k = on * (1 + 1.15 * outC(end)), th = 1 - inC(end), T = e.calm ? t * 4 : t * 13.5 - .9 * max(0, .8 - t); if (on < .05 || th < .04) return;
      // 아래는 넓고 허리는 잘록하고 위로 다시 벌어진다. 사이가 비어 있어 병사가 보인다
      const n = 5 + (lv > 1) + (lv > 2), W = u => 1.02 - 1.5 * u + 1.72 * u * u;
      for (let j = 0; j < n; j++) { const u = j / (n - 1), f = W(u) * k, Y = y - 2 - u * h * 1.5 * S, w = (12.5 - 3 * abs(u - .4)) * S * z ** .5 * th, d = j % 3; for (let i = 0; i < 2; i++) orbit(c, x + 5 * sin(T * .3 + j), Y, rx * f, ry * f * (1 - .3 * u), T * (1 + .1 * (j % 2)) + j * 1.25 + i * PI, 1.55 + .5 * R(j + i * 5), w * (i ? .62 : 1), d === 0 ? { ...DK, band: 8 } : d === 1 ? { col: '#EAF1F8', shade: '#A9BCD4', lite: WHITE } : { col: GOLD, shade: '#D98A1C', lite: LEMON }, front); }
      // 팔을 뻗어 휘두르는 두 철퇴와 그 꼬리
      for (const i of [0, 1]) { const a = T * 1.02 + i * PI, s = sin(a), X = x + cos(a) * rx * .84 * k, Y = y - h * .46 + s * ry * .8 * k; orbit(c, x, y - h * .46, rx * .84 * k, ry * .8 * k, a - .16, 1.15, 13 * S * z * th, { col: '#5F6A86', shade: IRON2, lite: '#DCE5F2' }, front); if (s >= 0 === front && end < .7) mace(c, X, Y, 20 * S * z * on * th * (1 + .14 * s), atan2(y - h * .46 - Y, x - X)); }
      const A = [], B = [], D = []; for (let i = 0; i < 12 + 3 * lv; i++) { const a = T * (.7 + .35 * R(i)) + i * 2.4, s = sin(a); if (s >= 0 !== front) continue; const u = (R(i + 9) + t * (.35 + .3 * R(i + 4))) % 1, f = (W(u) + .1) * k, X = x + cos(a) * rx * f, Y = y - u * h * 1.45 * S + s * ry * f, m = min(1, 5 * u, 5 * (1 - u)) * th; if (i % 3) A.push(spin(X, Y, STONE, a * 2, (.36 + .4 * R(i + 2)) * m * S)); else B.push(spin(X, Y, [[-10, 0], [0, -4], [11, 0], [0, 4]], a + PI / 2, m)); } batch(c, A, ROCK, 2.4); batch(c, B, LEMON, 2.2); // 돌멩이와 바람 조각
      for (let i = 0; i < 9; i++) { const a = T * .8 + i / 9 * TAU, s = sin(a); if (s >= 0 !== front) continue; const q = (t * 2.6 + R(i)) % 1, r = (8 + 6 * R(i + 3)) * S * sin(PI * min(1, .25 + q * .75)) * th; D.push([x + cos(a) * rx * (1 + .18 * q) * k, y + 4 + s * ry * (1 + .18 * q) * k - 10 * q, r]); } dots(c, D, DUST2, 3); dots(c, D.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .22, p[2] * .72]), '#FFF3D9', 0); // 발치의 먼지
    },
    under(c, t, e) {
      const { x, y } = hero(e), rx = e.rx || 96, ry = e.ry || 57, lv = lvOf(e.lv), S = wide(lv), T = e.calm ? t * 4 : t * 13.5;
      if (t < .56) { const g = life(t, 0, .56, .14, .1), k = seg(t, 0, .5); ring(c, x, y, rx * mix(1.45, .8, io(k)) * g, ry * mix(1.45, .8, io(k)) * g, 7, GOLD); ring(c, x, y, rx * .6 * g, ry * .6 * g, 5, TIGER); }
      const g = back(seg(t, .46, .7)) * (1 - inC(seg(t, 2.8, 3.16))); if (g > .04) for (let i = 0; i < 6; i++) { const a = T * .55 + i / 6 * TAU, P = path(u => [x + cos(a - u * 1.5) * rx * (.3 + .85 * (1 - u)) * g, y + 3 + sin(a - u * 1.5) * ry * (.3 + .85 * (1 - u)) * g], 12), N = bone(P, u => 6 * S * sin(PI * min(1, .1 + u * .9)) * g); c.save(); c.globalAlpha = .75; grain(c, P, N, 0, 1, 0, 1, e.sea ? FOAM : i % 2 ? '#8A6242' : '#F0D3A0'); c.restore(); } // 소용돌이로 쓸린 바닥
      if (t > 2.7) { const n = t - 2.7; cracks(c, x, y + 2, rx * 1.3, ry * 1.3, back(seg(n, 0, .1)) * (1 - inC(seg(n, .28, .5))), 14, 2, e.sea); for (let i = 0; i < 3; i++) { const k = seg(n, i * .06, .32 + i * .08); if (k > 0) ring(c, x, y, rx * (.7 + 1.5 * outC(k)), ry * (.7 + 1.5 * outC(k)), 18 * S * (1 - k), [WHITE, GOLD, TIGER][i]); } }
      this.swirl(c, t, e, false);
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), rx = e.rx || 96, ry = e.ry || 57, lv = lvOf(e.lv), S = wide(lv), z = h / 82;
      if (t < .56) { // 철퇴를 맞부딪쳐 불꽃
        const g = life(t, 0, .56, .14, .1), m = inC(seg(t, .1, .3)); for (const s of [-1, 1]) mace(c, x + s * mix(58, 21, m) * z, y - h * 1.28, 21 * z * S ** .5 * g, PI / 2 + s * -.62); const b = seg(t, .29, .52); if (b > 0 && b < 1) { const r = 46 * S * z * back(min(1, b * 3)) * (1 - inC(b)); rays(c, x, y - h * 1.28, r * .8, r * 1.9, 9, .09, .5, WHITE); burst(c, x, y - h * 1.28, r, 8, .3, [TIGER, GOLD, WHITE]); } }
      this.swirl(c, t, e, true);
      const b = seg(t, .48, .74); if (b > 0 && b < 1) dust(c, x, y + 4, rx * 1.2, ry * 1.2, b * .5, .5, 14, 14 * S, 5, e.sea ? [SKY, WHITE] : undefined, true);
      const n = t - 2.7; if (n < 0) return; // 마지막 큰 바람: 초승달 바람이 사방으로, 호랑이가 어흥
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .35, k = seg(n, .01 * i, .4 + .015 * i), q = (.8 + 1.35 * outC(k)); if (k <= 0 || k >= 1) continue; brush(c, path(u => { const d = a + (u - .5) * 1.0; return [x + cos(d) * rx * q * (1 - .1 * abs(u - .5)), y - 22 * (1 - k) + sin(d) * ry * q]; }, 14), u => 17 * S * sin(PI * u) ** .8 * (1 - inC(k)), i % 2 ? { col: '#EAF1F8', shade: '#A9BCD4', lite: WHITE, dry: 0, lw: 3.4 } : { ...DK, dry: 0, lw: 3.4, band: 7 }); }
      const f = seg(n, -.01, .26); if (f < 1) { const r = 80 * S * z * back(min(1, f * 3.4)) * (1 - inC(f)); burst(c, x, y - h * .4, r, 10, .2, [TIGER, GOLD, WHITE], .86); } rocks(c, x, y - 10, n, .5, 12 + 5 * lv, 520, 420, S, 60); dust(c, x, y + 2, rx * 1.75, ry * 1.75, n, .5, 18, 12 * S, 8, e.sea ? [SKY, WHITE] : undefined);
      const k = life(n, .02, .49, .12, .14); if (k > .04) tiger(c, x, y - h * 1.42 - 14 * outC(seg(n, 0, .3)), 1.02 * z * S * k, 1, e.calm ? 0 : .05 * sin(n * 36));
      for (const f of e.foes || []) if (((f.x - x) / (rx * 1.9)) ** 2 + ((f.y - y) / (ry * 1.9)) ** 2 < 1) dizzy(c, f, e.calm ? .3 : t, life(n, .1, .5, .12, .1));
    }
  };

  // ═════════════════════════ 3. 정문부: 파란 깃발 창과 비석
  // 나부끼는 제비꼬리 깃발 천. A~B는 깃대에 묶인 두 끝, (dx, dy)는 날리는 쪽
  function cloth(c, A, B, dx, dy, len, t, C = [FLAG, FLAG2, FLAG3], lw = 3.5) {
    const l = hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, P = [], Q = [], n = 9, f = (p, u, v) => { const w = sin(t * 13 - u * 4.8 + v) * len * .085 * u; return [p[0] + ux * len * u - uy * w, p[1] + uy * len * u + ux * w + len * .07 * u * u]; }; for (let i = 0; i <= n; i++) { P.push(f(A, i / n, 0)); Q.push(f(B, i / n, .25)); }
    const a = P[n], b = Q[n], m = [mix(a[0], b[0], .5) - ux * len * .2, mix(a[1], b[1], .5) - uy * len * .2]; shape(c, [...P, m, ...Q.slice().reverse()], C[0], lw); const band = (v0, v1, col, i0, i1) => { c.beginPath(); poly(c, P.slice(i0, i1).map((p, i) => [mix(p[0], Q[i + i0][0], v0), mix(p[1], Q[i + i0][1], v0)]).concat(P.slice(i0, i1).map((p, i) => [mix(p[0], Q[i + i0][0], v1), mix(p[1], Q[i + i0][1], v1)]).reverse())); fill(c, col); }; band(.74, 1, C[1], 0, n); band(.12, .3, C[2], 1, n - 1);
  }
  // 도안의 깃발 창. 손 (x, y)에서 a 쪽으로 L만큼. flow는 깃발이 날리는 쪽
  function spear(c, x, y, L, w, a, t, flow, k = 1) {
    if (k < .05) return; L *= k; w *= k; const P = u => [x + cos(a) * L * u, y + sin(a) * L * u], S = p => spin(x, y, p.map(q => [q[0] * L, q[1] * w]), a); if (flow) cloth(c, P(.76), P(.5), flow[0], flow[1], L * (flow[2] || .62), t);
    shape(c, S([[-.42, -.5], [.82, -.5], [.82, .5], [-.42, .5]]), WOOD, 3.4); c.beginPath(); poly(c, S([[-.42, -.5], [.82, -.5], [.82, -.12], [-.42, -.12]])); fill(c, WOOD3); batch(c, [[.77, .83], [.47, .52], [-.43, -.38]].map(([p, q]) => S([[p, -.9], [q, -.9], [q, .9], [p, .9]])), GOLD, 2.6);
    shape(c, S([[.83, -.5], [.89, -1.5], [1.06, 0], [.89, 1.5], [.83, .5]]), '#C9D3E4', 3.4); c.beginPath(); poly(c, S([[.84, -.2], [.89, -1.2], [1.05, 0]])); fill(c, WHITE);
  }
  const MB = ['#173A8E', FLAG, WHITE, SKY]; // 남색 꼬리, 파란 결, 흰 앞 끝
  // 창끝에서 뻗는 길고 좁은 찌르기 빛
  function lance(c, x0, y0, x1, y1, w, k0, k1) { if (k1 - k0 < .06) return; const a = atan2(y1 - y0, x1 - x0), L = hypot(x1 - x0, y1 - y0), S = p => spin(x0, y0, p, a), A = L * k0, B = L * k1, q = v => S([[A, 0], [mix(A, B, .18), -w * v * .55], [mix(A, B, .74), -w * v], [B + w * 1.2 * v, 0], [mix(A, B, .74), w * v], [mix(A, B, .1), w * v * .4]]); shape(c, q(1), MB[0], 3.6); c.beginPath(); poly(c, q(.7)); fill(c, FLAG); c.beginPath(); poly(c, q(.4)); fill(c, SKY); c.beginPath(); poly(c, S([[mix(A, B, .42), 0], [mix(A, B, .8), -w * .22], [B + w * .9, 0], [mix(A, B, .8), w * .22]])); fill(c, WHITE); }
  const hitMunbu = {
    dur: .74, draw(c, t, a) {
      if (t < 0) return; const n = (a.n || 0) % 3, big = n === 2, lv = lvOf(a.lv), z = a.h / 82 * (.94 + .12 * lv), { x, y, tx, ty } = a, len = max(a.len || 130, 100), hy = y - 40 * z;
      if (!big) { // 찌르기: 첫 번째는 곧게, 두 번째는 두 번 연달아
        const X1 = min(tx - 12, x - len), J = n ? [[.05, -15, -9], [0, 11, 9]] : [[0, 0, 0]]; oval(c, tx, ty + 4, 34 * z * (1 - seg(t, .2, .5)), 8 * z * (1 - seg(t, .2, .5)), 'rgba(26,33,64,.3)');
        for (const [t0, d0, d1] of J) { const T = t - t0; if (T < 0) continue; const k1 = .7 + .3 * outC(seg(T, 0, .06)), k0 = io(seg(T, .07, .3)), y0 = hy + d0 * z * .5, y1 = ty - 32 * z + d1 * z; for (let i = 0; i < lv - 1; i++) for (const s of i ? [1] : [-1]) lance(c, x - 30 * z, y0 + s * 20 * z, X1 + 26, y1 + s * 22 * z, 5 * z, k0, k1 * .92); lance(c, x - 18 * z, y0, X1, y1, (n ? 11 : 14) * z, k0, k1);
          for (const [u, r] of [[.42, 17], [.72, 24]]) { const q = seg(T, .015, .24), px = mix(x, X1, u) + 16 * outC(q), py = mix(y0, y1, u), R1 = r * z * (.6 + .6 * outC(q)), w = 6 * (1 - q); if (w > .6 && q > 0) { c.beginPath(); c.ellipse(px, py, R1 * .34, R1, 0, 0, TAU); ink(c, w + 5); c.beginPath(); c.ellipse(px, py, R1 * .34, R1, 0, 0, TAU); ink(c, w, SKY); } } } // 창대를 감싸는 바람 고리
        const g = 1 - inC(seg(t, .16, .34)), p = outC(seg(t, 0, .06)) - .5 * io(seg(t, .1, .34)); spear(c, mix(x + 6, x - 22 * z, p), hy, 92 * z, 5.4 * z, atan2(ty - 32 * z - hy, X1 - x), t, [1, .62, .5], g);
      } else { // 크게 휘둘러 깃발이 펄럭
        const o = { x: x + 4 - 16 * outC(seg(t, 0, .3)), y: hy + 2, rx: len * (.95 + .04 * lv), ry: (62 + 6 * lv) * 1.1, w: 34 + 4 * lv, wav: 7, ph: a.calm ? 0 : t * 26 }; layers(c, o, 2, t, lv, MB); slash(c, o, 2, t, MB);
        const k = outC(seg(t, -.02, .1)), g = 1 - inC(seg(t, .24, .4)), an = mix(-1.0, -3.62, k); spear(c, x - 8 * z, hy, 104 * z, 6 * z, an, t * 1.4, [-sin(an), cos(an) + .12, .74], g);
        for (let i = 0; i < 2 + lv; i++) { const q = seg(t, .04 + i * .03, .52 + i * .04); if (q > 0 && q < 1) cloud(c, x - len * (.42 + .24 * i) + 20 * q, y + (i % 2 ? 10 : -4) - 16 * q, (12 + 2 * i) * z * sin(PI * min(1, .3 + q * .7)), { shade: SKY, line: FLAG, flip: i % 2 }); } // 구름무늬
      }
      crumbs(c, tx, ty, (23 + 2 * lv) * (big ? 1.3 : 1), t, { col: FLAG, col2: WHITE, puff: PUFFS(a.sea), n: 4 + lv, sd: n * 9 + 3, v: big ? 82 : 60 }); zap(c, tx - 4, ty - 32 * z, (31 + 4 * lv) * (big ? 1.3 : 1), t, SKY);
    }
  };

  // 지붕돌 얹힌 비석. 원점은 바닥 가운데, s는 키(px). 새긴 글은 글자 없이 줄 자국만
  function stele(c, x, y, s, a = 0) {
    if (s < 6) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s / 100, s / 100);
    shape(c, [[-30, 0], [-27, -11], [27, -11], [30, 0]], '#8E97A8', 4); shape(c, [[-21, -10], [-21, -74], [21, -74], [21, -10]], '#C3CAD6', 4); c.fillStyle = '#8E97A8'; c.fillRect(11, -74, 10, 64); c.fillStyle = '#E6EAF1'; c.fillRect(-20, -73, 6, 62); c.beginPath(); for (const u of [-8, -1, 6]) for (let j = 0; j < 6; j++) { const v = -66 + j * 9; c.moveTo(u, v); c.lineTo(u, v + 4.5 + 2 * R(j + u + 20)); } ink(c, 2.6, '#7B8496');
    c.beginPath(); c.moveTo(-37, -76); c.quadraticCurveTo(-25, -77, -18, -92); c.lineTo(18, -92); c.quadraticCurveTo(25, -77, 37, -76); c.quadraticCurveTo(28, -66, 0, -68); c.quadraticCurveTo(-28, -66, -37, -76); c.closePath(); ink(c, 8); fill(c, '#77819A'); c.beginPath(); for (const u of [-.75, -.4, 0, .4, .75]) { c.moveTo(u * 17, -90); c.lineTo(u * 30, -73); } ink(c, 3, '#A4AEC2'); shape(c, [[-20, -97], [20, -97], [18, -90], [-18, -90]], '#959FB6', 3.4); dots(c, [[-21, -95, 5], [21, -95, 5]], '#959FB6', 3); c.restore();
  }
  const munbu1 = {
    id: 'munbu1', name: '비석 쿵', owner: '정문부', pre: .8, dur: 2,
    under(c, t, e) {
      const h = hero(e), [x, y] = at(e.target) || [h.x - 180, h.y], rx = e.rx || 86, ry = e.ry || 50, lv = lvOf(e.lv), S = wide(lv);
      if (t < .82) { const g = life(t, .06, .82, .16, .04), k = seg(t, .1, .8); if (g > .03) { c.save(); c.globalAlpha = .2 + .3 * k; oval(c, x, y, rx * (.25 + .45 * k), ry * (.25 + .4 * k), INK); c.restore(); ring(c, x, y, rx * mix(1.3, .72, io(k)) * g, ry * mix(1.3, .72, io(k)) * g, 6, FLAG3); const L = []; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, q = 1.28 - .3 * k + .05 * sin(t * 20); L.push(spin(x + cos(a) * rx * q, y + sin(a) * ry * q, [[-13, 0], [7, -9], [7, 9]], atan2(sin(a) * ry, cos(a) * rx), g)); } batch(c, L, GOLD, 3); } return; }
      const n = t - .8, fade = 1 - inC(seg(t, 1.7, 1.98)), g = back(seg(n, -.02, .1)) * fade; if (n < .28) { c.save(); c.globalAlpha = .85 * (1 - n / .28); oval(c, x, y, rx * (.7 + .6 * outC(n / .28)), ry * (.7 + .6 * outC(n / .28)), FOAM); c.restore(); } cracks(c, x, y + 2, rx * 1.12, ry * 1.12, g, 11 + 2 * lv, 21, e.sea);
      for (let i = 0; i < 2 + lv; i++) { const k = seg(n, i * .08, .48 + i * .09); if (k > 0) ring(c, x, y, rx * (.4 + 1.05 * outC(k)), ry * (.4 + 1.05 * outC(k)), 15 * S * (1 - k), [SKY, FLAG, WHITE][i % 3]); } slabs(c, x, y + 2, rx * .66, ry * .66, g, 11, 30, false);
      const k = outC(seg(n, .06, .4)), l = io(seg(n, .7, 1.16)); if (k - l > .05) brush(c, path(u => [x + cos(u * TAU * .94 - 1) * rx * 1.1, y + 2 + sin(u * TAU * .94 - 1) * ry * 1.12], 40, l, k), u => (4 + 7 * u) * S, { col: FLAG, shade: FLAG2, lite: SKY, dry: 20, lw: 3 }); // 둘레를 도는 파란 붓획
    },
    over(c, t, e) {
      const h = hero(e), [x, y] = at(e.target) || [h.x - 180, h.y], rx = e.rx || 86, ry = e.ry || 50, lv = lvOf(e.lv), S = wide(lv), z = h.h / 82, n = t - .8;
      // 창을 들어 하늘을 가리킨다
      const g = life(t, 0, .78, .14, .18); if (g > .04) { const a = mix(-1.45, -1.72, seg(t, .1, .3)); spear(c, h.x - 26 * z, h.y - h.h * .62, 88 * z * S ** .4, 6 * z, a, t, [1, .18, .6], g); const q = seg(t, .16, .5), p = [h.x - 26 * z + cos(a) * 92 * z * S ** .4, h.y - h.h * .62 + sin(a) * 92 * z * S ** .4]; if (q > 0 && q < 1) burst(c, p[0], p[1], 26 * S * z * back(min(1, q * 3)) * (1 - inC(q)), 4, 0, [SKY, WHITE]); }
      const H = 118 * z * S ** .6, im = e.stele, f = inC(seg(t, .3, .8)), Y = mix(-40, y, f); // 하늘에서 떨어지는 비석
      if (t > .3 && n < 0) { const L = [], w = H * .3; for (let i = 0; i < 7; i++) { const u = i / 3 - 1, l = (150 + 120 * R(i + 2)) * S * (.3 + f), X = x + u * w * 1.25; L.push([[X - 4.5, Y - H * .5 - 8 * (i % 2)], [X, Y - H * .6 - l], [X + 4.5, Y - H * .5]]); } batch(c, L.filter((_, i) => i % 2), FLAG3, 3); batch(c, L.filter((_, i) => i % 2 === 0), WHITE, 3);
        if (f > .1) for (const d of [-1, 1]) brush(c, path(u => [x + d * w * (1.55 - .75 * u + .3 * sin(u * 3)), Y - H * (1.7 - 1.62 * u)], 10), u => 9 * S * sin(PI * min(1, u * .9 + .04)) * min(1, f * 3), { col: SKY, lite: WHITE, dry: 0, lw: 3 }); // 바람을 가르는 옆결
        const rot = e.calm ? 0 : .1 * (1 - f) * sin(t * 18); if (im && im.width) { const hh = im.tall && e.TX ? im.tall * e.TX : H, ww = hh * im.width / im.height; c.save(); c.translate(x, Y); c.rotate(rot); c.drawImage(im, -ww * (im.wide ? .5 - (im.dx || 0) / im.wide : .5), -hh * (im.tall ? 1 - (im.dy || 0) / im.tall : 1), ww, hh); c.restore(); } else stele(c, x, Y + 3, H, rot); }
      if (n < 0) return; const fade = 1 - inC(seg(t, 1.7, 1.98)); slabs(c, x, y + 2, rx * .66, ry * .66, back(seg(n, 0, .12)) * fade, 11, 30, true);
      const b = seg(n, -.01, .24); if (b < 1) { const r = 72 * S * z * back(min(1, b * 3.6)) * (1 - inC(b)); rays(c, x, y - 8, r * .9, r * 2, 12, .08, .3, WHITE, .56, 3); burst(c, x, y - 8, r * 1.15, 10, .3, [FLAG, SKY, WHITE], .6); }
      dust(c, x, y + 2, rx * 1.2, ry * 1.25, n, .85, 14 + 3 * lv, 16 * S, 25, e.sea ? [SKY, WHITE] : undefined); rocks(c, x, y - 6, n, .9, 13 + 5 * lv, 330 * S ** .5, 520 * S ** .4, S ** .7, 90);
      for (let i = 0; i < 4 + 2 * lv; i++) { const q = seg(n, .1 + i * .03, .82 + i * .05), d = i % 2 ? 1 : -1; if (q > 0 && q < 1) cloud(c, x + d * rx * (.55 + .55 * outC(q)) * (1 - .1 * (i >> 1)), y - 12 - 20 * (i >> 1) - 24 * q, (15 - 2 * (i >> 1)) * S * sin(PI * min(1, .26 + q * .74)), { shade: SKY, line: FLAG, flip: d > 0 }); } // 양옆으로 갈라지는 구름무늬
      const L = []; for (let i = 0; i < 5 + 3 * lv; i++) { const q = seg(n, .16 + i * .05, .8 + i * .05); if (q > 0 && q < 1) L.push(starPts(x + (R(i + 6) - .5) * rx * 1.3, y - 16 - H * 1.05 * q, 10 * S ** .5 * sin(q * PI), 4, .34, -PI / 2)); } batch(c, L, GOLD, 2.4);
      for (const f of e.foes || []) if (((f.x - x) / (rx * 1.15)) ** 2 + ((f.y - y) / (ry * 1.3)) ** 2 < 1) dizzy(c, f, e.calm ? .3 : t, life(n, .16, 1.1, .16, .2));
    }
  };

  const pop = i => .7 + .12 * i; // i번째 의병이 뛰어나오는 때
  const munbu = {
    id: 'munbu', name: '의병 모여라', owner: '정문부', pre: .6, dur: 2.4, at: pop,
    spots(e) { const h = hero(e); return (e.spots && e.spots.length ? e.spots : [0, 1, 2, 3, 4].map(i => [h.x - 60 - 26 * (i % 2), h.y - 90 + 45 * i])).map(at); },
    // 깃발에서 풀려나 싸움터를 굽이치는 커다란 파란 천
    sash(e) { const h = hero(e), P = this.spots(e).slice().sort((a, b) => a[1] - b[1]), n = P.length, x0 = P.reduce((s, p) => s + p[0], 0) / n, a = P[0][1], b = P[n - 1][1]; return u => { const v = u * 1.12 - .06; return [x0 + 74 * sin(v * PI * 2.1 + .5) + 16, mix(b + 26, a - 26, v)]; }; },
    under(c, t, e) {
      const { x, y } = hero(e), lv = lvOf(e.lv), S = wide(lv), P = this.spots(e), wv = e.calm ? 0 : t;
      const f = this.sash(e), k = outC(seg(t, .56, .9)), l = io(seg(t, 1.6, 2.2)); if (k - l > .04) { const Q = path(u => { const p = f(u); return [p[0] + 7 * sin(u * 11 - wv * 9), p[1]]; }, 44, l, k); brush(c, Q, u => (10 + 13 * sin(PI * u)) * S, { col: FLAG, shade: FLAG2, lite: FLAG3, dry: 34, seed: 3, lw: 4 }); const N = bone(Q, u => (10 + 13 * sin(PI * u)) * S); grain(c, Q, N, -.05, .06, .06, .9, WHITE); }
      for (let i = 0; i < 4; i++) { const q = seg(t, .56 + i * .16, 1.2 + i * .18); if (q > 0 && q < 1) ring(c, x, y + 2, (40 + 210 * outC(q)) * S, (16 + 84 * outC(q)) * S, 13 * (1 - q), i % 2 ? WHITE : FLAG3); } // 북소리처럼 퍼지는 고리
      const g = life(t, 0, 2.1, .16, .3); if (g > .04) { ring(c, x, y + 2, 52 * S * g, 21 * S * g, 6, FLAG); ring(c, x, y + 2, 36 * S * g, 14 * S * g, 4, GOLD); }
      P.forEach(([px, py], i) => { const T = t - pop(i); if (T < -.5) return; const m = life(T, -.5, .02, .16, .05); if (m > .03) { ring(c, px, py, 25 * S * m, 11 * S * m, 4.5, FLAG3); oval(c, px, py, 12 * m, 5 * m, INK); } const h = back(seg(T, -.02, .08)) * (1 - inC(seg(T, .5, .85))); cracks(c, px, py + 1, 38 * S ** .6, 18 * S ** .6, h, 7, i * 5, e.sea); const q = seg(T, 0, .42); if (q > 0 && q < 1) ring(c, px, py, (18 + 44 * outC(q)) * S ** .6, (8 + 18 * outC(q)) * S ** .6, 8 * (1 - q), i % 2 ? GOLD : SKY); });
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), lv = lvOf(e.lv), S = wide(lv), z = h / 82, P = this.spots(e), wv = e.calm ? t * 3 : t;
      // 높이 든 큰 깃발: 휘둘러 올렸다가 0.6에 척 세운다
      const g = life(t, 0, 2.3, .18, .3), a = -PI / 2 + (t < .6 ? mix(-1.15, .42, io(seg(t, .02, .36))) - .42 * inC(seg(t, .42, .6)) : e.calm ? 0 : .06 * sin((t - .6) * 9) * (1 - seg(t, .6, 1.4))), hx = x - 24 * z, hy = y - h * .5, L = 152 * z * S ** .5;
      const s1 = outC(seg(t, .04, .36)), s0 = io(seg(t, .26, .58)); if (s1 - s0 > .06) brush(c, path(u => { const q = -PI / 2 + mix(-1.3, .5, u); return [hx + cos(q) * L * .92, hy + sin(q) * L * .92]; }, 18, s0, s1), u => (3 + 13 * u) * (u > .75 ? 1 - .8 * ((u - .75) / .25) ** 1.5 : 1) * S * z, { col: FLAG, shade: FLAG2, lite: FLAG3, dry: 24, lw: 3.4 }); // 깃발이 쓸고 간 획
      if (g > .04) { const top = [hx + cos(a) * L * .7, hy + sin(a) * L * .7]; const b = seg(t, .58, .86); if (b > 0 && b < 1) { const r = 74 * S * z * back(min(1, b * 3.2)) * (1 - inC(b)); rays(c, top[0], top[1], r, r * 1.9, 11, .07, .4, LEMON); burst(c, top[0], top[1], r, 10, .2, [SKY, FOAM, WHITE]); } spear(c, hx, hy, L, 8 * z, a, wv * 1.1, [-1, .06, .78], g); }
      for (let i = 0; i < 3 + lv; i++) { const q = seg(t, .6 + i * .04, 1.4 + i * .08), d = i % 2 ? 1 : -1; if (q > 0 && q < 1) cloud(c, x + d * (22 + (44 + 15 * i) * outC(q)) * S * z, y + 3 - 8 * i * q, (17 - 1.6 * i) * S * z * sin(PI * min(1, .28 + q * .72)), { shade: SKY, line: FLAG, flip: d > 0 }); } // 발치의 구름무늬
      // 깃발에서 의병 자리로 날아가는 파란 획
      P.forEach(([px, py], i) => { const t1 = pop(i), q1 = outC(seg(t, t1 - .24, t1)), q0 = io(seg(t, t1 - .1, t1 + .16)); if (q1 - q0 < .06) return; const A = [hx + cos(a) * L * .8, hy + sin(a) * L * .8]; brush(c, path(u => bez(A, [mix(A[0], px, .6), min(A[1], py) - 50], [px, py - 8], u), 16, q0, q1), u => (1.5 + 3.5 * u) * S, { col: i % 2 ? GOLD : FLAG, lite: i % 2 ? LEMON : SKY, dry: 0, lw: 3 }); });
      const O = P.map((p, i) => [p, i]).sort((p, q) => p[0][1] - q[0][1]); for (const [[px, py], i] of O) {
        const T = t - pop(i); if (T < -.01 || T > 1.1) continue; const m = S ** .6 * z, k = seg(T, 0, .24); // 흙먼지와 함께 불쑥
        if (k > 0 && k < 1) { const L = []; for (let j = 0; j < 5; j++) { const u = j - 2, H = (62 - 11 * abs(u)) * m * outC(k), X = px + u * 13 * m, lo = py - H * inC(k) * .9, w = 5 * (1 - k) + 1; L.push([[X - w, lo], [X + u * 4, py - H - 12], [X + w, lo]]); } batch(c, L, WHITE, 2.6); burst(c, px, py - 8, 34 * m * back(min(1, k * 3)) * (1 - inC(k)), 8, i, [GOLD, LEMON, WHITE], .6); }
        dust(c, px, py + 2, 34 * m, 13 * m, T, .62, 8, 11 * m, i * 7, e.sea ? [SKY, WHITE] : undefined); rocks(c, px, py - 6, T, .6, 5 + lv, 170, 380, .5 * m, i * 19);
        const f = life(T, .1, 1.05, .16, .2); if (f > .05) { const X = px + 15 * m, Y = py - 70 * m - 14 * outC(seg(T, .1, .3)); spear(c, X, Y, 40 * m, 4 * m, -PI / 2, wv + i * .3, [-1, .1, .95], f); } // 머리 위의 작은 깃발 표시
      }
      const A = []; for (let i = 0; i < 8 + 4 * lv; i++) { const q = seg(t, .62 + i * .06, 1.3 + i * .06); if (q > 0 && q < 1) A.push(starPts(hx + (R(i) - .6) * L * 1.1, hy - L * (.2 + 1.05 * R(i + 5)) - 20 * q, 11 * S ** .5 * sin(q * PI), 4, .34, -PI / 2)); } batch(c, A, GOLD, 2.4);
    }
  };

  const safe = o => { for (const k of ['draw', 'under', 'over']) if (o[k]) { const f = o[k]; o[k] = (c, t, a) => { c.save(); try { f.call(o, c, t, a); } finally { c.restore(); } }; } return o; }; // 선 굵기·투명도가 밖으로 새지 않게 한다
  [hitSimin, hitDeok, hitMunbu, simin1, simin, deok1, deok, munbu1, munbu].forEach(safe);

  return { hit: { simin: hitSimin, deok: hitDeok, munbu: hitMunbu }, simin1, simin, deok1, deok, munbu1, munbu };
})();
