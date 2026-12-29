// 가위바위보에서 이겼을 때만 나오는 맞대결 스킬 세 개: 김시민 허수아비 군대, 김덕령 씨름 들배지기, 정문부 눈밭 매복.
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 조선군은 왼쪽으로 친다. under는 병사 아래, over는 병사 위
//  - 진 장수(e.goal)가 가장 크게 맞고, 둘레 병사(e.foes)도 함께 맞는다
const FXD3 = (() => {
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', SKY = '#8CEAF4', SEA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF', GOLD = '#FFC42E', LEMON = '#FFF0A0',
    HOT = '#1FB8A2', HOT2 = '#0F7F7C', HOT3 = '#7FEBD8', MIST = '#C4EDE8', MIST2 = '#6CCFC4', // 끓는 물과 김
    TIGER = '#F08A2C', TIGER2 = '#B4511B', TIGER3 = '#FFC46B', // 호랑이 주황
    FLAG = '#2F6FE0', FLAG2 = '#1D459F', FLAG3 = '#74A9FF', // 정문부의 깃발
    DUST = '#F3DDB0', DUST2 = '#D2A763', SOIL = '#6B4630', SOIL2 = '#4A2F22', WOOD = '#B4713A', WOOD2 = '#7E4A25', WOOD3 = '#E0A765',
    IRON = '#565E74', IRON2 = '#3A4158', IRON3 = '#949EB5', ROCK = '#A79A8C', ROCK2 = '#756A62', ROCK3 = '#D6CBBB';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, floor, atan2, hypot, round, sign } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, io = k => k * k * (3 - 2 * k);
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const life = (t, a, b, i = .15, o = .25) => t < a || t > b ? 0 : min(back(seg(t, a, a + i)), 1 - inC(seg(t, b - o, b)));
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  const lvOf = v => cl(round(v || 1), 1, 3), wide = lv => [1, 1.16, 1.34][lvOf(lv) - 1], at = p => !p ? null : Array.isArray(p) ? p : [p.x, p.y];
  const HOME = { x: 620, y: 360, h: 88 }, hero = e => e.hero || HOME;
  const JADE = '#1FA77A', JADE2 = '#13795A', JADE3 = '#8DEBC4', JADE4 = '#0E5A52', STRAW = '#F4C95A', STRAW2 = '#C98F2E', STRAW3 = '#FFE59A', ROPE = '#D9A24C', SAND = '#F0CC8B', SAND2 = '#CE9A52', SAND3 = '#FFEFC8'; // 짚과 청록, 새끼줄과 모래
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

  function cloth(c, A, B, dx, dy, len, t, C = [FLAG, FLAG2, FLAG3], lw = 3.5) {
    const l = hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, P = [], Q = [], n = 9, f = (p, u, v) => { const w = sin(t * 13 - u * 4.8 + v) * len * .085 * u; return [p[0] + ux * len * u - uy * w, p[1] + uy * len * u + ux * w + len * .07 * u * u]; }; for (let i = 0; i <= n; i++) { P.push(f(A, i / n, 0)); Q.push(f(B, i / n, .25)); }
    const a = P[n], b = Q[n], m = [mix(a[0], b[0], .5) - ux * len * .2, mix(a[1], b[1], .5) - uy * len * .2]; shape(c, [...P, m, ...Q.slice().reverse()], C[0], lw); const band = (v0, v1, col, i0, i1) => { c.beginPath(); poly(c, P.slice(i0, i1).map((p, i) => [mix(p[0], Q[i + i0][0], v0), mix(p[1], Q[i + i0][1], v0)]).concat(P.slice(i0, i1).map((p, i) => [mix(p[0], Q[i + i0][0], v1), mix(p[1], Q[i + i0][1], v1)]).reverse())); fill(c, col); }; band(.74, 1, C[1], 0, n); band(.12, .3, C[2], 1, n - 1);
  }
  function spear(c, x, y, L, w, a, t, flow, k = 1) {
    if (k < .05) return; L *= k; w *= k; const P = u => [x + cos(a) * L * u, y + sin(a) * L * u], S = p => spin(x, y, p.map(q => [q[0] * L, q[1] * w]), a); if (flow) cloth(c, P(.76), P(.5), flow[0], flow[1], L * (flow[2] || .62), t);
    shape(c, S([[-.42, -.5], [.82, -.5], [.82, .5], [-.42, .5]]), WOOD, 3.4); c.beginPath(); poly(c, S([[-.42, -.5], [.82, -.5], [.82, -.12], [-.42, -.12]])); fill(c, WOOD3); batch(c, [[.77, .83], [.47, .52], [-.43, -.38]].map(([p, q]) => S([[p, -.9], [q, -.9], [q, .9], [p, .9]])), GOLD, 2.6);
    shape(c, S([[.83, -.5], [.89, -1.5], [1.06, 0], [.89, 1.5], [.83, .5]]), '#C9D3E4', 3.4); c.beginPath(); poly(c, S([[.84, -.2], [.89, -1.2], [1.05, 0]])); fill(c, WHITE);
  }
  function arrows(c, L, tip = JADE, w = 2.4, stuck = false) {
    const F = [], T = [], S = [], H = []; for (const [x, y, a, s, l = 50] of L) { if (s < .06) continue; const p = q => spin(x, y, q, a, s); S.push(p([[-l, -2], [-8, -2], [-8, 2], [-l, 2]])); H.push(p([[-15, -6], [0, 0], [-15, 6], [-11, 0]])); F.push(p([[-l - 7, -8], [-l + 11, -8], [-l + 18, 0], [-l + 11, 8], [-l - 7, 8], [-l - 1, 0]])); T.push(p([[-l - 7, -8], [-l, -8], [-l + 5, 0], [-l, 8], [-l - 7, 8], [-l - 1, 0]])); }
    batch(c, S, WOOD3, w * .8); if (!stuck) batch(c, H, '#DCE5F2', w); batch(c, F, WHITE, w); batch(c, T, tip, 0);
  }
  // 장수를 도는 띠. front면 앞쪽 반(병사 위), 아니면 뒤쪽 반만 그린다. a는 앞머리의 각도
  function orbit(c, x, y, rx, ry, a, span, w, o, front) {
    let run = []; const n = 30, go = () => { if (run.length > 3) brush(c, run.map(p => [p[0], p[1]]), v => w * (.3 + .7 * sin(PI * mix(run[0][2], run[run.length - 1][2], v))), { dry: 0, cap: .2, lw: 3, ...o }); run = []; };
    for (let i = 0; i <= n; i++) { const u = i / n, g = a - span * (1 - u), s = sin(g); if (s >= 0 === front) run.push([x + cos(g) * rx, y + s * ry - 10 * u, u]); else go(); } go();
  }
  // 놀라서 튀는 땀방울 세 개
  function sweat(c, f, k) { if (k <= 0 || k >= 1) return; const h = f.h || 60, L = []; for (const d of [-1, 0, 1]) { const x = f.x + d * h * (.3 + .25 * outC(k)), y = f.y - h * (1.02 + .3 * sin(PI * k)) + abs(d) * 7, r = 5 * (1 - inC(k)); L.push([[x, y - r * 1.9], [x + r, y], [x, y + r], [x - r, y]]); } batch(c, L, '#7FDCF7', 2.4); }
  const foesOf = e => e.foes || [], goalOf = e => { const g = e.goal; if (g) return g; const p = at(e.target), h = hero(e); return p ? { x: p[0], y: p[1], h: h.h } : { x: h.x - 190, y: h.y, h: h.h }; };
  const inside = (f, x, y, rx, ry) => ((f.x - x) / rx) ** 2 + ((f.y - y) / ry) ** 2 < 1;

  // ═════════════════════════ 1. 김시민: 허수아비 군대
  // 짚 허수아비. 원점은 발밑, s=1이면 키 약 96px. 왼쪽을 보며 활을 든다. gat이면 갓, 아니면 벙거지. pull은 시위 당긴 정도
  function crow(c, x, y, s, sy, lean, gat, pull, wind) {
    if (s < .05 || sy < .05) return; c.save(); c.translate(x, y); c.rotate(lean); c.scale(s, s * sy);
    shape(c, [[-3.5, 2], [-3.5, -34], [3.5, -34], [3.5, 2]], WOOD, 3); // 말뚝
    const hem = []; for (let i = 0; i <= 10; i++) hem.push([-22 + i * 4.4, i % 2 ? -10 : -19]); shape(c, [[-11, -40], ...hem, [11, -40]], STRAW, 3.4); // 짚 치마
    c.beginPath(); for (const u of [-.8, -.4, 0, .4, .8]) { c.moveTo(u * 10, -38); c.lineTo(u * 17, -20); } ink(c, 2, STRAW2);
    const arm = (a, b) => { brush(c, path(u => [mix(a[0], b[0], u), mix(a[1], b[1], u)], 5), () => 5.2, { col: STRAW, shade: STRAW2, dry: 0, lw: 3, cap: .3 }); batch(c, [0, 1, 2].map(i => [[b[0], b[1] - 3 + i * 3], [b[0] + (b[0] > a[0] ? 9 : -9), b[1] - 7 + i * 7], [b[0], b[1] + i * 2]]), STRAW3, 1.8); };
    arm([5, -53], [24 + 5 * pull, -56]);
    shape(c, [[-14, -60], [14, -60], [16, -38], [-16, -38]], JADE, 3.4); c.beginPath(); poly(c, [[5, -60], [14, -60], [16, -38], [7, -38]]); fill(c, JADE2); c.beginPath(); c.moveTo(-7, -60); c.lineTo(0, -48); c.lineTo(7, -60); ink(c, 3, WHITE); // 청록 조끼
    c.beginPath(); c.rect(-17, -42, 34, 6); ink(c, 5); fill(c, ROPE); arm([-6, -54], [-29, -55]); // 새끼줄 허리띠
    c.beginPath(); c.arc(-17, -55, 27, PI * .64, PI * 1.36); ink(c, 8.5); c.beginPath(); c.arc(-17, -55, 27, PI * .64, PI * 1.36); ink(c, 4, WOOD); // 활
    const sx = -28 + 26 * pull; c.beginPath(); c.moveTo(-28.5, -79.5); c.lineTo(sx, -55); c.lineTo(-28.5, -30.5); ink(c, 1.8, WHITE); if (pull > .15) arrows(c, [[sx - 44, -55, PI, .8, 50]], JADE, 2.4);
    dots(c, [[0, -73, 15.5]], '#F5DFA8', 3.4); dots(c, [[-9, -68, 3.2], [7, -68, 3.2]], '#F4A58A', 0); dots(c, [[-7.5, -74, 2.4], [3, -74, 2.4]], INK, 0); c.beginPath(); c.moveTo(-7, -67); c.quadraticCurveTo(-2.5, -63, 2, -67); ink(c, 2.2); // 웃는 얼굴
    batch(c, [-1, 0, 1].map(i => [[-3 + i * 5, -60], [i * 9, -53], [3 + i * 5, -60]]), STRAW3, 1.8);
    if (gat) { oval(c, 0, -84, 27, 6.5, '#2B3355', 3); shape(c, [[-10, -85], [-8, -103], [8, -103], [10, -85]], '#2B3355', 3); c.fillStyle = '#5A668F'; c.fillRect(-7, -101, 4, 13); c.beginPath(); c.moveTo(-9.5, -87); c.lineTo(9.5, -87); ink(c, 3, GOLD); }
    else { oval(c, 0, -83, 24, 6.5, '#7A4A2C', 3); c.beginPath(); c.arc(0, -85, 13, PI, TAU); c.closePath(); ink(c, 6); fill(c, '#9A6238'); c.beginPath(); c.moveTo(-13, -87); c.lineTo(13, -87); ink(c, 3, GOLD); brush(c, path(u => [u * 21, -98 + 11 * u * u + 3 * sin(wind + u * 4)], 7), u => 4.4 * sin(PI * min(1, .2 + u * .8)), { col: '#E5533F', dry: 0, lw: 2.4 }); }
    c.restore();
  }
  // 흩날리는 짚 가닥
  function straws(c, x, y, t, D, n, v, up, s, sd) { const k = t / D; if (k <= 0 || k >= 1) return; const A = [], B = []; for (let i = 0; i < n; i++) { const p = fly(x, y, t, i + sd, v, up, 520), z = s * (.6 + .7 * R(i + sd + 4)) * (1 - inC(k)); (i % 3 ? A : B).push(spin(p[0], min(p[1], y + 26), [[-11, -1.8], [10, -2.6], [12, 1.6], [-10, 2]], i + t * (6 + i % 5) * (i % 2 ? 1 : -1), z)); } batch(c, A, STRAW, 2.4); batch(c, B, STRAW3, 2.4); }
  const HITS = [1, 1.45, 1.9];
  const siminD = {
    id: 'siminD', name: '허수아비 군대', owner: '김시민', pre: .5, dur: 2.8,
    spots(e) { const h = hero(e), S = (e.spots && e.spots.length ? e.spots : [0, 1, 2, 3, 4, 5, 6, 7].map(i => [h.x + 20 + (i % 2) * 58, h.y - 95 + i * 27])).map((p, i) => [...at(p), i]); return S.sort((a, b) => a[1] - b[1]); },
    // 한 무리의 화살이 꽂히는 자리: 진 장수에게 다섯, 적마다 하나, 나머지는 둘레에 고르게
    marks(e, w) {
      const g = goalOf(e), M = [], y0 = e.y0 === undefined ? g.y - 110 : e.y0 + 24, y1 = e.y1 === undefined ? g.y + 90 : e.y1 - 16; for (let i = 0; i < 5; i++) M.push([g.x + (R(i + w * 9) - .5) * 58, g.y + (R(i + w * 9 + 40) - .5) * 26]);
      for (const f of foesOf(e).slice(0, 14)) M.push([f.x + 8 * (R(M.length + w) - .5), f.y + 3]); const n = 9 + 4 * lvOf(e.lv) + 3 * w; for (let i = 0; i < n; i++) M.push([g.x + ((i + R(i + w * 13)) / n * 2 - 1) * 235, mix(y0, y1, (i * .618 + .3 * w + .1) % 1)]); return M;
    },
    under(c, t, e) {
      const lv = lvOf(e.lv), { x, y, h } = hero(e), g = life(t, 0, .7, .12, .3); if (g > .04) { ring(c, x, y + 2, h * (.5 + .5 * outC(seg(t, 0, .5))) * g, h * (.2 + .2 * outC(seg(t, 0, .5))) * g, 7, JADE3); ring(c, x, y + 2, h * .5 * g, h * .2 * g, 5, GOLD); }
      for (const [px, py, i] of this.spots(e)) { const T = t - .35 - .06 * i, k = life(T, -.14, 2.35 - .06 * i, .16, .3); if (k < .04) continue; oval(c, px, py + 3, 30 * k, 11 * k, 'rgba(26,33,64,.32)'); const r = seg(T, 0, .4); if (r > 0) ring(c, px, py + 2, 26 + 30 * outC(r), 10 + 12 * outC(r), 6 * (1 - r), STRAW3); }
      HITS.forEach((q, w) => { const T = t - q, k = seg(T, -.34, 0); if (T > .62 || k <= 0) return; const M = this.marks(e, w); if (T < 0) { c.save(); c.globalAlpha = .3 * k; c.beginPath(); for (const [a, b] of M) { c.moveTo(a + 13 * k, b); c.ellipse(a, b, 13 * k, 5 * k, 0, 0, TAU); } fill(c, INK); c.restore(); return; }
        const G = goalOf(e), r = seg(T, 0, .5); for (const j of [0, 1]) { const u = seg(T, j * .07, .42 + j * .1); if (u > 0) ring(c, G.x, G.y + 2, (40 + (95 + 20 * w) * outC(u)) * wide(lv) ** .5, (17 + (42 + 9 * w) * outC(u)) * wide(lv) ** .5, 13 * (1 - u), j ? WHITE : JADE3); }
        c.beginPath(); for (const [a, b] of M) { const z = 9 + 17 * outC(r); c.moveTo(a + z, b); c.ellipse(a, b, z, z * .42, 0, 0, TAU); } if (r < 1) ink(c, 4 * (1 - r) + .1, FOAM); });
    },
    over(c, t, e) {
      const lv = lvOf(e.lv), S = wide(lv) ** .6, H0 = hero(e), z = H0.h / 86, P = this.spots(e), G = goalOf(e), size = i => .86 * z ** .5 * S * (.94 + .12 * R(i + 3)), beat = HITS.map(q => q - .32); // 0.32초 앞에 쏜다
      // 그림자 군대: 허수아비 뒤로 군사가 훨씬 많아 보인다
      const gh = life(t, .62, 2.5, .3, .35); if (gh > .03) { c.save(); c.globalAlpha = .5 * min(1, gh); for (const [px, py, i] of P) { const X = px + 74 + 14 * (i % 3), Y = py - 10, q = size(i) * .9 * gh; shape(c, [[-10, -62], [10, -62], [21, 0], [-21, 0]].map(p => [X + p[0] * q, Y + p[1] * q]), JADE, 2.6); dots(c, [[X, Y - 72 * q, 13 * q]], JADE, 2.6); oval(c, X, Y - 82 * q, 24 * q, 6 * q, JADE4, 2.6); shape(c, [[-8, -84], [-7, -100], [7, -100], [8, -84]].map(p => [X + p[0] * q, Y + p[1] * q]), JADE4, 2); } c.restore(); }
      for (const [px, py, i] of P) {
        const T = t - .35 - .06 * i; if (T <= 0) continue; const s = size(i), pop = back(seg(T, 0, .16)), off = seg(t, 2.38 + .02 * i, 2.52 + .02 * i); let pull = 0, kick = 0; for (const b of beat) { if (t < b) { pull = max(pull, io(seg(t, b - .24, b - .02))); break; } kick = max(kick, 1 - seg(t, b, b + .16)); }
        const sq = T < .5 ? 1 + .34 * sin(T * 24) * (1 - seg(T, .1, .5)) : 1; crow(c, px, py, s * min(1.12, pop) * (1 + .18 * off), sq * (1 - .97 * off * off), .05 * sin(t * 5 + i) * (e.calm ? 0 : 1) + .12 * kick - .06 * pull, i % 2 === 0, off > 0 ? 0 : pull, t * 9 + i);
        const b = seg(T, 0, .2); if (b < 1) burst(c, px, py - 34 * s, 40 * s * (1 - inC(b)), 8, i, [JADE3, WHITE], .85); straws(c, px, py - 26 * s, T, .6, 8, 190, 230, .9 * s, i * 11); if (t > 2.42) { const q = t - 2.42 - .02 * i; dust(c, px, py, 34, 13, q, .36, 6, 12 * s, i * 5, [STRAW2, '#FFF3CF']); straws(c, px, py - 34 * s, q, .4, 9, 260, 230, 1.1 * s, i * 7 + 60); }
        if (kick > .1) brush(c, path(u => [px - (32 + 40 * u) * s, py - 55 * s - 24 * u * s], 5), u => 6 * kick * (1 - u), { col: WHITE, dry: 0, lw: 2.4 });
      }
      // 김시민의 손짓: 쏘라는 신호가 번쩍
      const f = seg(t, .5, .74); if (f > 0 && f < 1) { const r = 42 * z * S * (1 - inC(f)); rays(c, H0.x, H0.y - H0.h * 1.2, r * .9, r * 1.8, 9, .09, .4, WHITE); burst(c, H0.x, H0.y - H0.h * 1.2, r, 8, .2, [JADE, GOLD, WHITE]); }
      // 화살 무리: 허수아비마다 나눠 쏘아 큰 활꼴로 날아가 꽂힌다
      const L = [], K = [], Z = []; HITS.forEach((q, w) => {
        const T = t - q; if (T < -.34 || T > .72) return; this.marks(e, w).forEach((m, j) => {
          const p = P[j % P.length], s = size(p[2]), T1 = T - .07 * R(j + w * 5), k = seg(T1, -.32, 0), A = [p[0] - 34 * s, p[1] - 58 * s], M = [mix(A[0], m[0], .55), min(A[1], m[1]) - 215 - 60 * R(j + w)], f = u => bez(A, M, m, u);
          if (T1 < 0) { if (k <= 0) return; const a = f(k), b = f(max(0, k - .05)), an = atan2(a[1] - b[1], a[0] - b[0]); L.push([a[0], a[1], an, 1.05 * S, 48]); const t0 = f(max(0, k - .3)); Z.push([[a[0] - cos(an) * 46, a[1] - sin(an) * 46 - 3], t0, [a[0] - cos(an) * 46, a[1] - sin(an) * 46 + 3]]); }
          else { const o = 1 - inC(seg(T1, .42, .62)); K.push([m[0], m[1], atan2(m[1] - M[1], m[0] - M[0]) + (e.calm ? 0 : .16 * sin(T1 * 60) * (1 - seg(T1, 0, .22))), 1.0 * S * o, 44]); }
        });
      });
      batch(c, Z, FOAM, 0); K.sort((a, b) => a[1] - b[1]); arrows(c, K, JADE, 2.4, true); arrows(c, L, JADE, 2.6);
      HITS.forEach((q, w) => { const T = t - q; if (T < 0 || T > .7) return; const M = this.marks(e, w), k = seg(T, 0, .18), A = []; if (k < 1) for (let i = 5; i < M.length; i++) A.push(starPts(M[i][0], M[i][1] - 6, 15 * S * (1 - inC(k)), 6, .45, i)); batch(c, A, STRAW3, 2.6); if (k < 1) batch(c, A.map((p, i) => starPts(M[i + 5][0], M[i + 5][1] - 6, 8 * S * (1 - inC(k)), 6, .5, i)), WHITE, 0);
        dust(c, G.x, G.y + 2, 74 * S, 30 * S, T, .6, 9, 12 * S, w * 7, e.sea ? [SKY, WHITE] : undefined); const b = seg(T, 0, .28); if (b < 1) { const r = (62 + 14 * w) * S * z * back(min(1, .3 + b * 3)) * (1 - inC(b)); burst(c, G.x, G.y - G.h * .42, r, 10, .2 + w, [JADE, GOLD, WHITE], .88); }
        straws(c, G.x, G.y - G.h * .4, T, .66, 9 + 3 * w, 330, 330, 1.2, w * 31); });
      for (const f of foesOf(e)) for (const q of HITS) sweat(c, f, seg(t, q + .06, q + .42)); dizzy(c, G, e.calm ? .3 : t, 1.35 * life(t, 1.98, 2.78, .16, .2));
    }
  };

  // ═════════════════════════ 2. 김덕령: 씨름 들배지기
  const RD = { col: '#E8493F', shade: '#A92A38', lite: '#FF9A86' }, BU = { col: '#2F6FE0', shade: '#1D459F', lite: '#8FBBFF' };
  // 새끼줄을 두른 씨름 모래판
  function pit(c, x, y, rx, ry, g, sea) {
    if (g < .04) return; rx *= g; ry *= g; oval(c, x, y, rx, ry, SAND2, 4); oval(c, x, y - 2, rx * .95, ry * .93, SAND); c.beginPath(); for (let i = 0; i < 3; i++) c.ellipse(x, y, rx * (.3 + .22 * i), ry * (.3 + .22 * i), 0, i * 2 + .4, i * 2 + 4.2); ink(c, 3, SAND2);
    const A = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, px = x + cos(a) * rx, py = y + sin(a) * ry, d = atan2(cos(a) * ry, -sin(a) * rx); A.push(spin(px, py, [[-rx * .072, -3], [-rx * .03, -6], [rx * .072, 3], [rx * .03, 6]], d)); } batch(c, A, sea ? '#F2D79A' : ROPE, 2.4);
  }
  // 모래 왕관: 뾰족하게 솟는 모래 기둥. front면 앞쪽 반
  function crown(c, x, y, rx, ry, H, t, D, n, sd, front) {
    const k = t / D; if (k <= 0 || k >= 1) return; const o = outC(k), A = [], B = []; for (let i = 0; i < n; i++) { const a = (i + .4 * R(sd + i)) / n * TAU, s = sin(a); if (s >= 0 !== front) continue; const X = x + cos(a) * rx * (.35 + .6 * o), Y = y + s * ry * (.35 + .6 * o), h = H * (.6 + .6 * R(sd + i + 3)) * sin(PI * min(1, .3 + k * .72)) * (s > .3 ? .7 : 1), w = rx * .13 * (1 - .6 * k), d = cos(a) * h * .5, f = q => [[X - w * q, Y + 4], [X + d * .35 - w * .7 * q, Y - h * .55 * q], [X + d * q, Y - h * q], [X + d * .5 + w * .7 * q, Y - h * .45 * q], [X + w * q, Y + 4]]; A.push(f(1)); B.push(f(.62)); }
    batch(c, A, SAND2, 3.2); batch(c, B, SAND3, 0);
  }
  const deokD = {
    id: 'deokD', name: '씨름 들배지기', owner: '김덕령', pre: .3, dur: 2.4,
    get(e) { const h = hero(e), g = goalOf(e), T = at(e.target) || [g.x, g.y], lv = lvOf(e.lv); return { h, g, T, lv, S: wide(lv), z: h.h / 86, rx: e.rx || 110, ry: e.ry || 62 }; },
    under(c, t, e) {
      const { h, T: [x, y], lv, S, rx, ry } = this.get(e), n = t - 1.4, fade = 1 - inC(seg(t, 2.08, 2.38)); pit(c, x, y, rx * 1.12, ry * 1.12, back(seg(t, .04, .34)) * fade, e.sea);
      if (t < .5) dust(c, h.x + 16, h.y + 2, 46, 17, t - .03, .46, 8, 12 * S, 3, [SAND2, SAND3]);
      if (t > .4 && n < 0) { const q = seg(t, .4, .72); if (q < 1) ring(c, h.x - 14, h.y, 26 + 60 * outC(q), 11 + 26 * outC(q), 9 * (1 - q), WHITE); const k = life(t, .55, 1.42, .2, .06); if (k > .03) { orbit(c, h.x, h.y - 6, 62 * k, 26 * k, t * 9, 3.1, 9, RD, false); orbit(c, h.x, h.y - 6, 62 * k, 26 * k, t * 9 + PI, 3.1, 9, BU, false); const v = seg(t, 1.1, 1.4); if (v > 0) { c.save(); c.globalAlpha = .4 * v; oval(c, x, y, rx * .5 * v, ry * .5 * v, INK); c.restore(); } } this.bands(c, t, e, false); }
      if (n < 0) return; const g = back(seg(n, -.02, .1)) * fade; if (n < .3) { c.save(); c.globalAlpha = .85 * (1 - n / .3); oval(c, x, y, rx * (.8 + .7 * outC(n / .3)), ry * (.8 + .7 * outC(n / .3)), LEMON); c.restore(); }
      cracks(c, x, y + 2, rx * 1.3, ry * 1.3, g, 13 + 2 * lv, 4, e.sea); for (let i = 0; i < 3 + lv; i++) { const k = seg(n, i * .08, .5 + i * .1); if (k > 0) ring(c, x, y, rx * (.4 + 1.35 * outC(k)), ry * (.4 + 1.35 * outC(k)), 18 * S * (1 - k), [WHITE, SAND3, TIGER][i % 3]); }
      slabs(c, x, y + 2, rx * .82, ry * .82, g, 12, 8, false); crown(c, x, y, rx * 1.05, ry * 1.05, 125 * S, n, .42, 15 + 2 * lv, 9, false);
    },
    // 둘을 감아 도는 청홍 샅바. 들어 올릴수록 위로 감겨 올라간다
    bands(c, t, e, front) {
      const { h, S, z } = this.get(e), k = life(t, .4, 1.4, .16, .1); if (k < .04) return; const up = io(seg(t, .55, 1.02)), H = h.h, x = h.x - 12 * (1 - up), T = t * (e.calm ? 5 : 10);
      for (let i = 0; i < 4; i++) { const u = i / 3, Y = h.y - H * (.42 + u * (.2 + 1.35 * up)), r = H * (.5 + .14 * sin(u * PI) + .1 * up) * k; orbit(c, x, Y, r, r * .34, T + i * 1.5, 3.7, (10 - 1.2 * i) * z ** .5 * S ** .6 * k, i % 2 ? BU : RD, front); }
    },
    over(c, t, e) {
      const { h, g, T: [x, y], lv, S, z, rx, ry } = this.get(e), H = h.h, n = t - 1.4, fade = 1 - inC(seg(t, 2.08, 2.38));
      if (t < .46) { const k = sin(PI * seg(t, .04, .46)); if (k > .05) for (let i = 0; i < 4; i++) brush(c, path(u => [h.x + (118 + 24 * R(i)) * k * (1 - u) + 22, h.y - H * (.2 + .22 * i) + 3 * sin(u * 5 + i)], 7), u => (2 + 8 * u) * k * S ** .5, { col: i % 2 ? WHITE : TIGER, dry: 12, lw: 3, cap: .4 }); } // 달려가는 바람
      const gr = seg(t, .4, .64); if (gr > 0 && gr < 1) { const X = mix(h.x, g.x, .5), Y = h.y - H * .45, r = 48 * S * z * back(min(1, .4 + gr * 3)) * (1 - inC(gr)); rays(c, X, Y, r * .85, r * 1.8, 10, .09, .3, WHITE); burst(c, X, Y, r, 9, .2, [TIGER, GOLD, WHITE]); } // 샅바를 꽉!
      this.bands(c, t, e, true);
      if (t > .55 && t < 1.42) { // 으라차차: 위로 솟는 힘줄기와 땀
        const L = [], up = seg(t, .55, 1.12); for (let i = 0; i < 9; i++) { const q = ((e.calm ? .5 : t * 2.6) + R(i)) % 1, d = (i / 4 - 1), X = h.x + d * H * .78 + 5 * sin(i), Y = h.y - H * (.15 + 1.5 * q), w = 5 * sin(PI * q) * min(1, up * 4) * (1 - seg(t, 1.12, 1.24)); if (abs(d) > .3 && w > 1.2) L.push([[X - w, Y + 30], [X, Y - 34], [X + w, Y + 30]]); } batch(c, L, LEMON, 2.4); sweat(c, { x: h.x, y: h.y, h: H }, seg(t, .62, 1.1)); }
      const tw = seg(t, 1.0, 1.24); if (tw > 0 && tw < 1) { const p = [h.x, h.y - H * 2.02], r = 40 * S * z * sin(PI * tw); shape(c, starPts(p[0], p[1], r, 4, .22, tw * .8), GOLD, 3.6); shape(c, starPts(p[0], p[1], r * .6, 4, .3, tw * .8), WHITE, 0); } // 꼭대기에서 반짝
      const u1 = inC(seg(t, 1.14, 1.4)), l = io(seg(t, 1.3, 1.66)); if (u1 - l > .05) { const f = d => u => bez([h.x + 14, h.y - H * 1.75 + d], [mix(h.x, x, .7) - 40, h.y - H * 2.35 + d], [x, y - 22 + d * .5], u); for (const [d, o] of [[-20, RD], [20, BU]]) brush(c, path(f(d * z), 22, l, u1), u => (3 + 10 * u) * S ** .7 * z, { ...o, dry: 18, lw: 3 }); brush(c, path(f(0), 24, l, u1), u => (4 + 22 * u) * z * S ** .7, { col: TIGER, shade: '#B4511B', lite: '#FFC46B', dry: 26, seed: 2, cap: .5 }); } // 메치는 길
      if (n < 0) return;
      slabs(c, x, y + 2, rx * .82, ry * .82, back(seg(n, 0, .12)) * fade, 12, 8, true); crown(c, x, y, rx * 1.05, ry * 1.05, 110 * S, n, .4, 15 + 2 * lv, 9, true); dust(c, x, y + 2, rx * 1.4, ry * 1.4, n, .86, 16 + 3 * lv, 18 * S, 5, [SAND2, SAND3]);
      const b = seg(n, -.01, .34); if (b < 1) { const r = 112 * S * z * back(min(1, .35 + b * 3.4)) * (1 - inC(b)); rays(c, x, y - 34, r * .82, r * 1.7, 13, .08, .4, WHITE, .74, 3); burst(c, x, y - 34, r, 11, .3, [TIGER, GOLD, WHITE], .82); }
      rocks(c, x, y - 8, n, .95, 12 + 4 * lv, 380 * S ** .5, 560 * S ** .4, .95 * S ** .7, 7); const G = []; for (let i = 0; i < 26; i++) { const p = fly(x, y - 14, n, i + 200, 520, 560, 900), r = (3 + 5 * R(i)) * (1 - inC(seg(n, .3, .9))); G.push([p[0], min(p[1], y + ry), r]); } dots(c, G, SAND, 2.2); // 모래알
      for (const [i, o] of [RD, BU, RD, BU].entries()) { const k = seg(n, .02, .85); if (k >= 1) break; const d = i < 2 ? -1 : 1, q = outC(k), X = x + d * (40 + (95 + 40 * (i % 2)) * q), Y = y - 60 - (120 - 46 * (i % 2)) * q + 130 * k * k; brush(c, path(u => [X - d * 74 * (1 - u) * (1 - .4 * k), Y + 15 * sin(u * 7 + t * 12 + i) + 20 * (1 - u)], 14), u => 7 * S ** .5 * sin(PI * min(1, .12 + u * .8)) * (1 - inC(k)), { ...o, dry: 0, lw: 2.8 }); } // 풀려 날리는 샅바
      const st = life(n, .06, .6, .16, .2); if (st > .04) { const A = [], N = 8 + 2 * lv; for (let i = 0; i < N; i++) { const a = i / N * TAU + (e.calm ? 0 : t * 1.6), q = .7 + .55 * outC(seg(n, .05, .6)); A.push(starPts(x + cos(a) * rx * q, y - 34 * S - 26 * outC(seg(n, 0, .5)) + sin(a) * ry * q, (12 + 5 * (i % 2)) * S ** .6 * st, 5, .48, -PI / 2 + .3 * sin(t * 6 + i))); } batch(c, A, GOLD, 2.8); } // 별 고리
      const D = life(n, .5, .98, .14, .16); dizzy(c, { x, y, h: g.h * .8 }, e.calm ? .3 : t, 1.5 * D); for (const f of foesOf(e)) if (inside(f, x, y, rx * 1.25, ry * 1.4) && hypot(f.x - x, f.y - y) > 14) dizzy(c, f, e.calm ? .3 : t, D);
    }
  };

  // ═════════════════════════ 3. 정문부: 눈밭 매복
  const ICE = '#A9DDF5', ICE2 = '#6FB6E2', SNOW = '#F7FDFF';
  // 볼록한 눈더미. g는 솟은 정도, eye면 안에서 반짝이는 두 눈
  function mound(c, x, y, r, g, eye) { if (g < .05) return; const h = r * .82 * g, B = q => [[x - r * q, y + 6], [x - r * .95 * q, y - h * .35 * q], [x - r * .5 * q, y - h * q], [x + r * .06, y - h * 1.14 * q], [x + r * .56 * q, y - h * .9 * q], [x + r * q, y - h * .3 * q], [x + r * 1.04 * q, y + 6], [x, y + 11 * q]]; blob(c, B(1), ICE, 3.6); blob(c, B(.84).map(p => [p[0] - r * .06, p[1] - h * .08]), SNOW, 0); if (eye > .1) { for (const d of [-1, 1]) oval(c, x - r * .16 + d * r * .16, y - h * .46, r * .07, r * .11 * eye, INK); } }
  // 튀는 눈덩이
  function flakes(c, x, y, t, D, n, v, up, r, sd) { const k = t / D; if (k <= 0 || k >= 1) return; const L = []; for (let i = 0; i < n; i++) { const p = fly(x, y, t, i + sd, v, up, 760); L.push([p[0], min(p[1], y + 18), r * (.4 + .8 * R(i + sd + 6)) * (1 - inC(k))]); } dots(c, L, SNOW, 2.4); }
  // 달리는 의병의 눈 그림자(그림이 없을 때)
  function shade(c, x, y, s, a) { c.save(); c.translate(x, y); c.scale(s, s); const leg = [[-26, -30, -44 + 12 * a, 0], [-18, -30, -24 - 14 * a, 0], [22, -30, 34 - 12 * a, 0], [28, -32, 46 + 10 * a, -4]]; c.beginPath(); for (const l of leg) { c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); } ink(c, 14); c.beginPath(); for (const l of leg) { c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); } ink(c, 8, ICE); blob(c, [[-40, -60], [30, -58], [44, -44], [30, -26], [-28, -26], [-42, -42]], ICE, 3.5); blob(c, [[-30, -54], [-54, -86], [-74, -72], [-72, -62], [-52, -62], [-36, -34]], SNOW, 3.5); blob(c, [[-14, -52], [-12, -88], [10, -90], [16, -52]], SNOW, 3.5); dots(c, [[-2, -98, 13]], SNOW, 3.5); c.restore(); }
  const munbuD = {
    id: 'munbuD', name: '눈밭 매복', owner: '정문부', pre: .6, dur: 2.8,
    get(e) { const h = hero(e), lv = lvOf(e.lv); return { h, lv, S: wide(lv), z: h.h / 86, L: e.reach || 420, rows: (e.rows && e.rows.length ? e.rows : [-84, -28, 28, 84].map(d => h.y + d)), g: goalOf(e) }; },
    head: (t, i) => seg(t, .7 + .1 * i, 1.8 + .1 * i), // i번째 줄의 앞머리(0~1)
    under(c, t, e) {
      const { h, rows, L, S } = this.get(e), g = io(seg(t, .02, .56)) * (1 - inC(seg(t, 2.36, 2.76))), y0 = e.y0 === undefined ? h.y - 130 : e.y0, y1 = e.y1 === undefined ? h.y + 140 : e.y1; if (g < .02) return;
      // 바닥을 덮는 눈: 네 겹의 뭉글한 띠가 오른쪽에서 왼쪽으로 깔린다
      c.save(); c.globalAlpha = .9 * min(1, g * 1.4); const xl = (e.x0 === undefined ? h.x - 440 : e.x0) - 6, X1 = (e.x1 === undefined ? h.x + 200 : e.x1) + 10, X0 = mix(X1 - 60, xl, g), P = [], cy = (y0 + y1) / 2, hy = (y1 - y0) / 2; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, C = cos(a), D = sin(a), q = 1 + .035 * sin(i * 2.4) + .02 * sin(i * 5.1); P.push([mix(X0, X1, .5) + (X1 - X0) / 2 * sign(C) * abs(C) ** .42 * q, cy + hy * sign(D) * abs(D) ** .42 * q]); } c.beginPath(); soft(c, P); ink(c, 8, ICE2); fill(c, SNOW);
      c.beginPath(); for (let i = 0; i < 26; i++) { const x = mix(xl + 50, X1 - 60, (i * .387) % 1), y = mix(y0 + 22, y1 - 16, (i * .618) % 1), w = 34 + 40 * R(i); if (x < X0 + 60) continue; c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .2, y - 11, x + w, y + 2); c.quadraticCurveTo(x, y - 3, x - w, y); } fill(c, '#CDEBFA'); c.restore();
      // 말발굽 자국: 지나간 자리에 초승달이 두 줄로
      const A = [], o = min(1, g * 1.5); rows.forEach((y, i) => { const hx = h.x - L * this.head(t, i), n = floor((h.x - hx) / 21); for (let j = 0; j < n; j++) { const x = h.x - 8 - j * 21, Y = y + (j % 2 ? 7 : -4), r = 6.4 * S ** .4; A.push([x, Y, r]); } }); c.save(); c.globalAlpha = o; c.beginPath(); for (const [x, y, r] of A) { c.moveTo(x + r, y - r * .5); c.quadraticCurveTo(x - r * 1.5, y - r * .8, x - r * 1.2, y); c.quadraticCurveTo(x - r * 1.5, y + r * .8, x + r, y + r * .5); c.quadraticCurveTo(x - r * .4, y + r * .3, x - r * .4, y); c.quadraticCurveTo(x - r * .4, y - r * .3, x + r, y - r * .5); } fill(c, ICE2); c.restore();
      rows.forEach((y, i) => { const k = this.head(t, i), T = t - .7 - .1 * i, q = seg(T, 0, .45); if (q > 0 && q < 1) for (const j of [0, 1]) ring(c, h.x, y + 2, (30 + 58 * outC(q)) * (1 - .3 * j), (12 + 24 * outC(q)) * (1 - .3 * j), 8 * (1 - q), j ? WHITE : FLAG3); if (k > 0 && k < 1) oval(c, h.x - L * k + 12, y + 3, 44 * S, 13 * S, 'rgba(26,33,64,.28)'); });
    },
    over(c, t, e) {
      const { h, rows, L, S, z, lv, g } = this.get(e), x0 = e.x0 === undefined ? 100 : e.x0, y0 = e.y0 === undefined ? h.y - 130 : e.y0, y1 = e.y1 === undefined ? h.y + 140 : e.y1;
      // 정문부의 깃발 신호
      const fl = life(t, .04, 1.3, .18, .24); if (fl > .04) { const wv = sin(seg(t, .4, .72) * PI) * .7; spear(c, h.x + 10, h.y - h.h * 1.0, 86 * z * S ** .5, 6 * z, -PI / 2 - .12 - wv, e.calm ? 0 : t, [1, .08, .85], fl); }
      // 줄마다 눈더미가 볼록 → 펑 → 말 탄 의병. 위 줄부터 그린다
      const I = rows.map((y, i) => [y, i, h.x + (i % 2 ? 48 : -36)]).sort((a, b) => a[0] - b[0]), im = e.img && e.img.rider, ok = im && (im.naturalWidth || im.width) > 0, TX = e.TX || 28.3;
      for (const [y, i, mx] of I) {
        const T = t - .7 - .1 * i, up = back(seg(t, .1 + .07 * i, .42 + .07 * i)), sh = e.calm || T > 0 ? 0 : 2.4 * sin(t * 62) * seg(T, -.24, -.04);
        if (T < .04) { mound(c, mx + sh, y, 38 * S ** .7 * z ** .5, up * (1 + .16 * seg(T, -.14, 0)), T > -.42 ? seg(T, -.42, -.34) * (abs(T + .2) < .03 ? .15 : 1) : 0); for (const d of [-1, 1]) mound(c, mx + d * 45, y + 7, 17, up, 0); continue; }
        const run = [0, 92, 180].slice(0, lv > 2 ? 3 : 2), k = this.head(t, i), hx = h.x - L * k, end = seg(T, 1.1, 1.42);
        for (let j = run.length - 1; j >= 0; j--) { // 앞장선 의병과 뒤따르는 의병
          const X = hx + run[j] - 100 * end, Y = y + [0, -9, 7][j], a = T * 17 + j * 2 + i, hop = e.calm ? 0 : 7 * abs(sin(a)), q = (j ? .84 : 1) * S ** .35 * min(1, seg(h.x + 6 - X, 0, 40) * 1.2) * (1 - .12 * end); if (q < .08 || end >= 1) continue;
          c.save(); c.globalAlpha = 1 - inC(end); c.translate(X, Y - hop); c.rotate(e.calm ? 0 : .07 * sin(a + .6)); cloth(c, [14 * q, -92 * q], [16 * q, -66 * q], 1, .1, 50 * q, (e.calm ? 0 : t) + i, undefined, 3); if (ok) { const H = (im.tall ? im.tall * TX : h.h) * q, W = im.wide ? im.wide * TX * q : H * (im.naturalWidth || im.width) / (im.naturalHeight || im.height); c.drawImage(im, -W / 2, 6 - H, W, H); } else shade(c, 0, 4, .92 * q, sin(a)); c.restore();
          const D = [], n = 7; for (let m = 0; m < n; m++) { const u = ((e.calm ? .4 : t * 3.4) + m / n) % 1; D.push([X + 26 + 62 * u, Y - 2 - (12 + 20 * R(m + i)) * sin(PI * u), (6 + 7 * R(m + j)) * S ** .5 * q * sin(PI * (.2 + .8 * u))]); } dots(c, D, SNOW, 2.6); // 뒤로 날리는 눈가루
        }
        if (k < 1) { const A = [], B = [], C = []; for (let m = 0; m < 5; m++) { const v = m / 2 - 1, X = hx - 46 * S ** .4 + 13 * v * v, Y = y + 5 + v * 17, H = (17 + 12 * abs(sin(m * 1.7 + (e.calm ? 0 : t * 15)))) * S; A.push([[X + 12, Y + 3], [X - 2, Y - H * .7], [X - 21, Y - H], [X - 13, Y + 1]]); B.push([X + 3, Y - 3, 11 * S ** .6]); C.push([X + 1, Y - 6, 7 * S ** .6]); } batch(c, A, ICE, 3); dots(c, B, ICE, 3); dots(c, C, WHITE, 0); } // 눈을 밀고 가는 앞머리
        const b = seg(T, 0, .28); if (b < 1) burst(c, mx - 8, y - 26, 62 * S * z ** .5 * back(min(1, .4 + b * 3)) * (1 - inC(b)), 9, i, [FLAG3, WHITE], .85); flakes(c, mx, y - 20, T, .75, 16, 330, 440, 12 * S ** .5, i * 23); dust(c, mx, y + 2, 62 * S, 24 * S, T, .7, 8, 15 * S, i * 5, [ICE, SNOW]);
        if (end > 0) dust(c, hx - 24, y, 52 * S, 20 * S, T - 1.1, .5, 8, 17 * S, i * 9, [ICE, SNOW]);
      }
      // 스쳐 간 적: 눈벼락을 맞고 머리에 눈 모자가 얹힌다
      const all = foesOf(e).filter(f => !(abs(f.x - g.x) < 5 && abs(f.y - g.y) < 5)); all.push(g); for (const f of all) {
        const big = f === g, u = (h.x - 30 - f.x) / L; if (u < 0 || u > 1.12) continue; let m = 0; rows.forEach((y, i) => { if (abs(y - f.y) < abs(rows[m] - f.y)) m = i; }); const T = t - .7 - .1 * m - 1.1 * min(1, u); if (T < 0) continue; const s = big ? 1.7 * S ** .6 * z ** .5 : .85, fh = f.h || 60;
        const b = seg(T, 0, big ? .34 : .24); if (b < 1) { if (big) rays(c, f.x, f.y - fh * .45, 62 * s * (1 - b), 104 * s * (1 - b * b), 12, .08, .3, WHITE, .85); burst(c, f.x, f.y - fh * .45, 40 * s * back(min(1, .4 + b * 3)) * (1 - inC(b)), 9, f.x, big ? [FLAG, SKY, WHITE] : [SKY, WHITE], .88); } flakes(c, f.x, f.y - fh * .4, T, big ? .9 : .5, big ? 22 : 6, big ? 400 : 210, big ? 480 : 280, big ? 13 : 7, floor(f.x)); if (big) dust(c, f.x, f.y + 2, 96 * S, 42 * S, T, .8, 14, 19 * S, 3, [ICE, SNOW]);
        const cap = life(T, .12, 2.7 - t + T, .2, .2); if (cap > .05) { const r = fh * (big ? .19 : .16) * cap, Y = f.y - fh * .98; dots(c, [[f.x - r * .8, Y + r * .2, r * .62], [f.x + r * .8, Y + r * .2, r * .62], [f.x, Y - r * .2, r]], SNOW, 2.8); if (big) dizzy(c, { x: f.x, y: f.y, h: fh * 1.18 }, e.calm ? .3 : t, 1.35 * cap); }
      }
      // 눈보라: 처음에 거세게 불고 그 뒤로는 옅게
      const w = life(t, 0, .95, .2, .4), n = floor(16 + 34 * max(w, 0) + 6), A = []; if (w > .04) for (let i = 0; i < 9; i++) { const q = (R(i) + (e.calm ? .3 : t * (.75 + .4 * R(i + 3)))) % 1, X = 1300 - 1700 * q, Y = mix(y0 - 60, y1, (i * .618) % 1), l = 150 + 130 * R(i + 6); brush(c, path(u => [X + l * (1 - u), Y + 9 * sin(u * 6 + i)], 12), u => (4 + 5 * R(i)) * w * sin(PI * min(1, .08 + u * .85)), { col: i % 2 ? SKY : WHITE, dry: 0, lw: 2.6 }); }
      const fd = 1 - inC(seg(t, 2.3, 2.75)); if (fd > .05) for (let i = 0; i < n; i++) { const q = (R(i + 70) + (e.calm ? .4 : t * (.3 + .35 * R(i + 13)))) % 1; A.push([1360 - 1760 * q, mix(y0 - 90, y1, (R(i + 31) + q * .5) % 1), (3 + 4 * R(i + 8)) * fd]); } dots(c, A, WHITE, 1.8);
    }
  };

  const safe = o => { for (const k of ['draw', 'under', 'over']) if (o[k]) { const f = o[k]; o[k] = (c, t, a) => { c.save(); try { f.call(o, c, t, a); } finally { c.restore(); } }; } return o; }; // 선 굵기·투명도가 밖으로 새지 않게 한다
  [siminD, deokD, munbuD].forEach(safe);

  return { siminD, deokD, munbuD };
})();
