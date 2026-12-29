// 가위바위보 맞대결 스킬 네 가지(정걸·곽재우·권율·사명대사). 우리가 이긴 때만 나온다.
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 조선군은 왼쪽으로 친다. under는 병사 아래, over는 병사 위
//  - 함께 내놓는 값: jeonggeolD.HIT(세 번 맞는 때), gwonD.x(t, e, i) i번째 바위의 앞머리 x, samyeongD.head(t) 호통이 간 정도(0~1)
//  - 도안(concept/05, 12)의 소품: 쇠깃 화살과 파란 깃발 / 갓과 붉은 옷, 다섯 갈래 횃불 / 행주산성의 돌 / 염주와 연꽃
const FXD2 = (() => {
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', SKY = '#8CEAF4', SEA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF', GOLD = '#FFC42E', LEMON = '#FFF0A0', AMBER = '#D98A1E',
    MUST = '#E0A63A', MUST2 = '#A56F1C', STEEL = '#C9D3E6', STEEL2 = '#7C88A6', FIRE = '#FF7A1F', RED = '#D8344E', WINE = '#8A1F3C',
    DUST = '#F3DDB0', DUST2 = '#D2A763', SOIL = '#6B4630', WOOD = '#B4713A', WOOD2 = '#7E4A25', WOOD3 = '#E0A765', ROCK = '#A79A8C', ROCK2 = '#756A62', ROCK3 = '#D6CBBB',
    PINK = '#FF9EC2', PINK2 = '#E8679A', PINK3 = '#FFE3EE', ICE = '#4FB9E6';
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
  // 들쭉날쭉 갈라진 금. 가운데는 굵고 끝은 뾰족하다
  function cracks(c, x, y, rx, ry, g, n, sd, sea) {
    if (g < .04) return; const L = [], I = []; for (let i = 0; i < n; i++) {
      const a = (i + .5 * R(sd + i)) / n * TAU, C = cos(a), S = sin(a), q = (.78 + .3 * R(sd + i + 5)) * g, w = 6.5 * (.7 + .5 * R(sd + i + 9)) * min(1.3, rx / 80), A = [], B = [];
      for (let j = 0; j <= 5; j++) { const u = j / 5, z = (j % 2 ? 1 : -1) * .055 * (j && j < 5 ? 1 : 0) * (1 + R(sd + i * 7 + j)), h = w * (1 - u) ** .8, px = x + (C * u - S * z) * rx * q, py = y + (S * u + C * z) * ry * q; A.push([px - S * h, py + C * h * .62]); B.push([px + S * h, py - C * h * .62]); }
      L.push(A.concat(B.reverse())); if (i % 2) { const u = .56, b = a + .55, p = [x + C * rx * q * u, y + S * ry * q * u]; I.push([[p[0] - S * w * .4, p[1] + C * w * .3], [p[0] + cos(b) * rx * q * .34, p[1] + sin(b) * ry * q * .34], [p[0] + S * w * .4, p[1] - C * w * .3]]); }
    }
    const low = l => l.map(p => p.map(v => [v[0] + 1, v[1] + 3])); batch(c, low(L).concat(low(I)), sea ? FOAM : '#F0D3A0', 0); batch(c, L.concat(I), sea ? NAVY : SOIL, 0); oval(c, x, y, rx * .3 * g, ry * .3 * g, sea ? '#142A6B' : SOIL, 0);
  }
  const STONE = [[-9, 3], [-6, -7], [3, -9], [9, -2], [6, 7], [-3, 8]], STONE2 = [[-6, -7], [3, -9], [4, -2], [-4, 0]], STONE3 = [[9, -2], [6, 7], [-3, 8], [4, -2]];
  function rocks(c, x, y, t, D, n, v, up, s, sd) { const k = t / D; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const g = i * 2.4 + sd, p = fly(x + cos(g) * v * .085, y + sin(g) * v * .04, t, i + sd, v, up, 1050), z = s * (.5 + .8 * R(sd + i + 2)) * min(1, .3 + t * 9) * (1 - inC(seg(k, .6, 1))), a = i * 2 + t * (5 + i % 4) * (i % 2 ? 1 : -1); if (z < .22) continue; const X = p[0], Y = min(p[1], y + 12); shape(c, spin(X, Y, STONE, a, z), ROCK, min(2.8, z * 4)); c.beginPath(); poly(c, spin(X, Y, STONE2, a, z)); fill(c, ROCK3); c.beginPath(); poly(c, spin(X, Y, STONE3, a, z)); fill(c, ROCK2); } }
  // 바닥을 따라 퍼지는 뭉게 먼지
  function dust(c, x, y, rx, ry, t, D, n, r, sd, C = [DUST2, '#FFF3D9'], front = null) { const k = t / D; if (k <= 0 || k >= 1) return; const L = [], o = outC(k); for (let i = 0; i < n; i++) { const a = (i + .4 * R(sd + i)) / n * TAU, S = sin(a); if (front !== null && (S > 0) !== front) continue; const q = .45 + .75 * o, X = x + cos(a) * rx * q, Y = y + S * ry * q - 12 * k, z = r * (.7 + .5 * R(sd + i + 5)) * sin(PI * min(1, .34 + k * .66)); L.push([X, Y, z], [X + cos(a) * z * .9, Y + z * .3, z * .66], [X - cos(a) * z * .7, Y + z * .3, z * .6]); } dots(c, L, C[0], 3); dots(c, L.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .22, p[2] * .75]), C[1], 0); }

  // 싸움터 네모. 값이 빠지면 기본값
  const field = e => ({ x0: e.x0 === undefined ? 90 : min(e.x0, e.x1 === undefined ? e.x0 : e.x1), x1: e.x1 === undefined ? 800 : max(e.x1, e.x0 === undefined ? e.x1 : e.x0), y0: e.y0 === undefined ? 237 : e.y0, y1: e.y1 === undefined ? 512 : e.y1 });
  const goalOf = e => { const g = e.goal || {}, p = at(e.target); return { x: g.x === undefined ? p ? p[0] : 300 : g.x, y: g.y === undefined ? p ? p[1] : 370 : g.y, h: g.h || 110 }; };
  const batchS = (c, list, col, w = 3) => { if (!list.length) return; c.beginPath(); for (const p of list) soft(c, p); if (w) ink(c, w * 2); fill(c, col); }; // 뭉글한 덩이 여럿을 한 번에
  // 불꽃 하나를 세 겹 목록 F = [바깥, 가운데, 속]에 넣는다. (x, y)는 불 밑
  const FL = [[-.3, .04], [-.42, -.3], [-.22, -.6], [-.1, -.8], [0, -1.3], [0, -1.3], [.12, -.72], [.32, -.52], [.4, -.22], [.28, .04]];
  const flame = (F, x, y, s, t, i) => { if (s < 1.5) return; const w = .16 * sin(t * 17 + i * 2.1), h = 1 + .14 * sin(t * 23 + i * 3.7); [1, .64, .34].forEach((q, j) => F[j].push(FL.map(p => [x + (p[0] + w * p[1] * p[1]) * s * q, y - s * .06 * j + p[1] * s * h * q]))); };
  const FS = [[-.38, .06], [-.4, -.42], [0, -1.3], [0, -1.3], [.4, -.42], [.36, .06]], spark = (F, x, y, s, t, i) => { if (s < 1.5) return; const w = .16 * sin(t * 17 + i * 2.1), h = 1 + .14 * sin(t * 23 + i * 3.7); for (const [j, q] of [[0, 1], [1, .58]]) F[j].push(FS.map(p => [x + (p[0] + w * p[1] * p[1]) * s * q, y + p[1] * s * h * q])); }; // 멀리 있는 작은 불꽃: 두 겹
  const burn = (c, F, w = 3) => { batchS(c, F[0], FIRE, w); batchS(c, F[1], F[2].length ? GOLD : LEMON, 0); batchS(c, F[2], LEMON, 0); };
  // 파란 제비꼬리 깃발. (x, y)는 깃대 밑, 왼쪽으로 나부낀다
  function flag(c, x, y, h, a, t, k) {
    if (k < .03) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.beginPath(); c.rect(-h * .026, -h, h * .052, h); ink(c, 6); fill(c, WOOD); oval(c, 0, -h * 1.02, h * .045, h * .045, GOLD, 3);
    const A = [], B = [], w = u => sin(t * 13 - u * 4.8) * h * .06 * u; for (let i = 0; i <= 10; i++) { const u = i / 10; A.push([-u * h * .78, -h * .95 + w(u)]); B.push([-u * h * .78, -h * .5 + w(u)]); } shape(c, [...A, [-h * .62, -h * .725 + w(.8)], ...B.reverse()], BLUE, 3.6); c.beginPath(); poly(c, [...A.slice(0, 10), ...A.slice(0, 10).reverse().map(p => [p[0], p[1] + h * .09])]); fill(c, SEA); c.restore();
  }
  // 물보라 여럿을 한 번에: K = [[x, y, r, k, 씨], …]. 뭍이면 흙빛
  function splash(c, K, sea) {
    const A = [], B = [], F = []; for (const [x, y, r, k, sd] of K) { if (k <= 0 || k >= 1) continue; const o = outC(k), up = sin(PI * min(1, .3 + k * .74)); for (let i = 0; i < 5; i++) { const u = i / 2 - 1, h = r * (1.7 - .7 * u * u) * (.75 + .45 * R(sd + i)) * up, bx = x + u * r * (.45 + .3 * o), px = bx + u * r * .5 * o, w = r * .2 * (1 - k * .6), f = q => [[bx - w * q, y + 3], [mix(bx, px, .55) - w * .8 * q, y - h * .55 * q], [px, y - h * (q < 1 ? .72 : 1)], [mix(bx, px, .55) + w * .8 * q, y - h * .5 * q], [bx + w * q, y + 3]]; A.push(f(1)); B.push(f(.5)); } for (let i = 0; i < 3; i++) { const p = fly(x, y - 6, k * .45, sd + i * 3, r * 5, r * 9); F.push([p[0], p[1], r * .16 * (1 - k) * min(1, k * 7)]); } }
    batch(c, A, sea ? SEA : DUST2, 2.8); batch(c, B, sea ? FOAM : '#FFF3D9', 0); dots(c, F, sea ? FOAM : DUST, 2.2);
  }

  // ═════════════════════════ 1. 정걸: 쇠깃화살 비
  // 쇠깃 화살 여러 개. 하나는 [끝 x, 끝 y, 방향, 크기]. 굵은 나무 대, 쇠촉, 넓은 쇠 깃, 금테. stuck이면 촉이 안 보인다
  function irons(c, L, stuck, w = 2.8) {
    const S = [], T = [], H = [], H2 = [], F = [], G = [], B = []; for (const [x, y, a, s] of L) { if (s < .06) continue; const p = q => spin(x, y, q, a, s); S.push(p([[-88, -3.6], [-14, -3.6], [-14, 3.6], [-88, 3.6]])); T.push(p([[-88, -3.6], [-14, -3.6], [-14, -1], [-88, -1]])); if (!stuck) { H.push(p([[-20, -9], [2, 0], [-20, 9], [-15, 0]])); H2.push(p([[-20, 9], [2, 0], [-15, 0]])); } F.push(p([[-98, -14], [-76, -13], [-56, -3], [-56, 3], [-76, 13], [-98, 14], [-90, 0]])); G.push(p([[-98, 14], [-76, 13], [-56, 3], [-56, 0], [-90, 0]])); B.push(p([[-55, -5.5], [-49, -5.5], [-49, 5.5], [-55, 5.5]])); }
    batch(c, S, WOOD, w); batch(c, T, WOOD3, 0); batch(c, H, STEEL, w); batch(c, H2, STEEL2, 0); batch(c, F, STEEL, w); batch(c, G, STEEL2, 0); batch(c, B, GOLD, w * .7);
  }
  const SHOT = [.5, .95, 1.4], FALL = .2;
  const jeonggeolD = {
    id: 'jeonggeolD', name: '쇠깃화살 비', owner: '정걸', pre: .6, dur: 3, HIT: [.9, 1.35, 1.8],
    // w번째 비의 화살들: 자리, 떨어지는 때, 방향, 크기, 불화살인지
    rain(e, w) {
      const f = field(e), lv = lvOf(e.lv), H = hero(e), fo = e.foes || [], n = [13, 16, 25][w] + [2, 3, 5][w] * (lv - 1), xr = min(f.x1, max(H.x - 84, ...fo.slice(0, 20).map(p => p.x + 24))), L = []; for (let i = 0; i < n; i++) { const y = mix(f.y0 + 10, f.y1 - 4, (i + .5) / n), x = mix(f.x0 + 6, xr, (i * .618 + w * .29 + .13) % 1); L.push({ x, y, at: this.HIT[w] + (i % 3 ? .1 * R(i + w * 40) : 0), a: 2.02 + .12 * (R(i + w * 9) - .5), s: mix(.56, .8, (y - f.y0) / (f.y1 - f.y0 || 1)) * wide(lv) ** .5 * (w === 2 ? 1.08 : 1), fire: w === 1 ? i % 2 === 0 : w === 2 && i % 4 === 1, i: i + w * 50 }); } return L;
    },
    under(c, t, e) {
      const { x, y } = hero(e), S = wide(e.lv), lv = lvOf(e.lv); for (let w = 0; w < 3; w++) { const k = seg(t, SHOT[w] - .02, SHOT[w] + .36); if (k > 0) ring(c, x, y + 3, (34 + 92 * outC(k)) * S, (13 + 34 * outC(k)) * S, 11 * (1 - k), w === 1 ? FIRE : GOLD); }
      const K = []; for (let w = 0; w < 3; w++) { if (t < this.HIT[w] - .34 || t > this.HIT[w] + 1) continue; for (const p of this.rain(e, w)) { const g = seg(t, p.at - .3, p.at) * (t < p.at ? 1 : 0); if (g > 0) K.push([p.x, p.y, g * 15 * p.s]); const k = seg(t, p.at, p.at + .42); if (k > 0 && k < 1 && (p.i % 2 || w < 2)) ring(c, p.x, p.y + 2, 34 * p.s * outC(k), 13 * p.s * outC(k), 6 * (1 - k), e.sea === false ? DUST : p.fire ? LEMON : FOAM); } }
      c.save(); c.globalAlpha = .34; c.beginPath(); for (const [a, b, r] of K) { c.moveTo(a + r, b); c.ellipse(a, b, r, r * .4, 0, 0, TAU); } fill(c, INK); c.restore(); // 떨어질 자리의 그림자
      const g = goalOf(e), n = t - this.HIT[2]; if (n > 0) for (let i = 0; i < 2 + lv; i++) { const k = seg(n, i * .08, .5 + i * .09); if (k > 0) ring(c, g.x, g.y + 3, (30 + 120 * outC(k)) * S, (12 + 46 * outC(k)) * S, 14 * (1 - k), i % 2 ? MUST : WHITE); }
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), lv = lvOf(e.lv), S = wide(lv), z = h / 82, sea = e.sea !== false, g = goalOf(e);
      // 깃발을 치켜들면 지게의 화살 다발이 부챗살로 떠올라 하늘로 솟는다
      const sw = SHOT.reduce((q, s) => t > s - .18 ? mix(.55, -.35, back(seg(t, s - .16, s))) + .9 * io(seg(t, s + .12, s + .27)) : q, .2); flag(c, x - 24 * z ** .5, y - h * .28, h * .92 * S ** .5, sw, e.calm ? 0 : t, life(t, 0, 2.3, .12, .25));
      for (let w = 0; w < 3; w++) {
        const s0 = SHOT[w], n = 5 + lv + w, u = seg(t, s0, s0 + .26), bx = x + 16 * z ** .5, by = y - h * .92; if (t < s0 - .42 || u >= 1) continue; const g0 = back(seg(t, s0 - .42, s0 - .22)), L = [], F = [[], [], []], up = 620 * inC(u) + 90 * u;
        for (let i = 0; i < n; i++) { const v = i / (n - 1) * 2 - 1, a = -PI / 2 - .16 + v * .34, q = (.78 * S ** .5 + .1 * w) * g0, r = 88 * q * (1.02 + .08 * (i % 2)) + up * (1 - .08 * abs(v)), px = bx + cos(a) * r, py = by + sin(a) * r + (u ? 0 : 5 * seg(t, s0 - .16, s0)); L.push([px, py, a, q]); if (w && i % 2) flame(F, px + cos(a) * 2, py + 4, 17 * q, t, i); if (u > .04) brush(c, path(k => [bx + cos(a) * r * k, by + sin(a) * r * k], 8, u * .55, .82), k => (2 + 8 * k) * S ** .5 * (1 - u * .7), { col: w === 1 ? FIRE : MUST, lite: LEMON, dry: 0, lw: 2.8 }); }
        irons(c, L); burn(c, F, 2.6); if (!u) { const q = g0; shape(c, [[bx - 21 * q, by - 6], [bx + 15 * q, by - 11], [bx + 17 * q, by + 4], [bx - 19 * q, by + 10]], MUST, 3.2); c.beginPath(); for (const v of [-12, -2, 8]) { c.moveTo(bx + v * q, by + 6); c.lineTo(bx + (v + 6) * q, by - 8); } ink(c, 2.4, MUST2); } // 밧줄 매듭
        const b = seg(t, s0 - .01, s0 + .17); if (b > 0 && b < 1) burst(c, bx, by - 8, 58 * S * back(min(1, b * 3.4)) * (1 - inC(b)), 8, .2, [w === 1 ? FIRE : MUST, LEMON, WHITE]);
      }
      // 비스듬히 쏟아지는 세 차례의 비
      const fly1 = [], down = [], tail = [], tailF = [], K = [], F = [[], [], []], B = [];
      for (let w = 0; w < 3; w++) { if (t < this.HIT[w] - FALL - .02 || t > this.HIT[w] + 1.05) continue; for (const p of this.rain(e, w)) {
        const q = seg(t, p.at - FALL, p.at), d = t - p.at, C = cos(p.a), Z = sin(p.a); if (q <= 0) continue;
        if (q < 1) { const r = (1 - q) * 640, X = p.x - C * r, Y = p.y - Z * r, l = (150 + 90 * R(p.i)) * p.s, bx = X - C * 90 * p.s, by = Y - Z * 90 * p.s, v = 5.5 * p.s; fly1.push([X, Y, p.a, p.s * 1.12]); (p.fire ? tailF : tail).push([[bx - Z * v, by + C * v], [bx - C * l, by - Z * l], [bx + Z * v, by - C * v]]); if (p.fire) flame(F, X + 4, Y + 6, 22 * p.s, t, p.i); }
        else { const o = 1 - inC(seg(d, .5, .85)), wob = e.calm ? 0 : .13 * sin(d * 48) * (1 - seg(d, 0, .26)); if (o > .05) down.push([p.x, p.y + 4, p.a + wob, p.s * o ** .4 * 1.05, p.y]); K.push([p.x, p.y + 4, (w === 2 ? 17 : 19) * p.s, seg(d, 0, .4), p.i]); if (p.fire && o > .1) flame(F, p.x + 2, p.y + 4, 25 * p.s * back(seg(d, 0, .1)) * o, t, p.i); if (d < .13) B.push(starPts(p.x, p.y - 8, 22 * p.s * (1 - inC(d / .13)), 6, .46, p.i)); }
      } }
      down.sort((a, b) => a[4] - b[4]); irons(c, down, true, 2.6); splash(c, K, sea); burn(c, F, 2.8); batch(c, B, LEMON, 2.6); batch(c, tail, WHITE, 2.2); batch(c, tailF, GOLD, 2.6); irons(c, fly1);
      const sm = []; for (const p of t > 1.55 && t < 2.7 ? this.rain(e, 1) : []) if (p.fire) { const k = seg(t, 1.6 + .2 * R(p.i), 2.4 + .3 * R(p.i)); if (k > 0 && k < 1) sm.push([p.x + 8 * sin(k * 6 + p.i), p.y - 14 - 46 * k, 9 * p.s * sin(PI * min(1, .2 + k * .8))]); } dots(c, sm, FOAM, 2.4); // 불이 꺼지는 김
      // 진 장수: 차례마다 얻어맞고, 마지막엔 가장 굵은 화살과 물기둥
      for (let w = 0; w < 3; w++) { const n = t - this.HIT[w], b = seg(n, -.01, w === 2 ? .3 : .18), R0 = (w === 2 ? 92 : 54) * S; if (w === 2) { const q = seg(n, -.18, 0), o = 1 - inC(seg(n, .55, .85)), a = 1.98; if (q > 0 && o > .05) { const r = (1 - q) * 620, X = g.x + 6 - cos(a) * r, Y = g.y + 4 - sin(a) * r, s = 2.05 * S ** .5; if (q < 1) brush(c, path(k => [X - cos(a) * (60 + 260 * k), Y - sin(a) * (60 + 260 * k)], 8, 1, 0), k => 26 * k * S ** .5, { col: MUST, lite: LEMON, dry: 0, side: 1 }); irons(c, [[X, Y, a + (n > 0 && !e.calm ? .06 * sin(n * 44) * (1 - seg(n, 0, .4)) : 0), s * o ** .5]], n > 0, 4); } splash(c, [[g.x, g.y + 5, 60 * S, seg(n, 0, .62), 7], [g.x - 40 * S, g.y + 12, 34 * S, seg(n, .07, .55), 17], [g.x + 42 * S, g.y + 12, 34 * S, seg(n, .1, .6), 27]], sea); }
        if (b > 0 && b < 1) { const r = R0 * back(min(1, b * 3.4)) * (1 - inC(b)), Y = g.y - g.h * .42; if (w === 2) rays(c, g.x, Y, r * .85, r * 1.7, 11, .09, .3, LEMON, .9, 3); burst(c, g.x, Y, r, 9, .2 + w, [w === 1 ? FIRE : MUST, LEMON, WHITE]); } }
      const n = t - this.HIT[2], P = [], Q = []; if (n > 0 && n < .8) for (let i = 0; i < 9 + 3 * lv; i++) { const p = fly(g.x, g.y - 40, n, i + 60, 380 * S, 460 * S, 1000), s = (1 - inC(seg(n, .35, .8))) * (.8 + .6 * R(i)); if (s > .06) (i % 2 ? P : Q).push(spin(p[0], p[1], [[-11, -4], [8, -5], [13, 1], [-7, 5]], i + n * 11, s)); } batch(c, P, STEEL, 2.6); batch(c, Q, WOOD3, 2.6); // 튀는 쇠깃과 나무 조각
    }
  };

  // ═════════════════════════ 2. 곽재우: 다섯 갈래 횃불
  // 다섯 갈래 횃불의 자루. (x, y)는 자루 밑, s는 키. 불 자리를 돌려준다. P = [자루, 금테]
  const FORK = [[-.3, -.86], [-.16, -.99], [0, -1.05], [.16, -.99], [.3, -.86]];
  const limb = (a, b, w) => { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; };
  const torch = (P, x, y, s, a = 0) => { const m = p => spin(x, y, [p], a, s)[0], w = s * .032, o = m([0, -.66]); P[0].push(limb(m([0, 0]), o, w)); FORK.forEach(q => { const e = m(q); if (s < 90) { P[0].push(limb(o, e, w * .8)); return; } const k = m([q[0] * .92, q[1] + .13]); P[0].push(limb(o, k, w * .8), limb(k, e, w * .8)); P[1].push(limb(m([q[0], q[1] + .05]), m([q[0], q[1] - .02]), w * 1.9)); }); P[1].push(limb(m([0, -.7]), m([0, -.6]), w * 1.7)); return FORK.map(m); };
  // 놀람 표시: 위가 굵은 물방울 막대와 동그라미
  const bang = (A, x, y, s, a) => { if (s < .06) return; A.push(spin(x, y, [[-5, -34], [0, -37], [5, -34], [3, -12], [-3, -12]], a, s), spin(x, y, starPts(0, -3, 4.6, 5, .92), a, s)); };
  const drop = (A, x, y, s, a) => { if (s > .08) A.push(spin(x, y, [[0, -13], [0, -13], [6, -1], [5, 6], [0, 9], [-5, 6], [-6, -1]], a, s)); };
  const BEAT = [.9, 1.3, 1.7];
  const gwakD = {
    id: 'gwakD', name: '다섯 갈래 횃불', owner: '곽재우', pre: .7, dur: 2.8, HIT: .9,
    ridge: (x, y) => y - 32 - 19 * sin(x * .0127 + .7) - 11 * sin(x * .031 + 2), // 산등성이의 높이
    // 횃불을 든 붉은 옷들: 산등성이에 고르게, 그리고 싸움터 양옆
    men(e) { const f = field(e), lv = lvOf(e.lv), n = 7 + 2 * lv, L = [], st = (f.x1 - f.x0 + 60) / (n - 1); for (let i = -6; i < n + 8; i++) { const x = f.x0 - 30 + i * st + (R(i + 20) - .5) * 16; if (x > -390 && x < 1350) L.push({ x, y: this.ridge(x, f.y0) + 7, s: 47 + 7 * R(i + 9), i: i + 20, at: .1 + .56 * ((i * 5 + 60) % n) / n }); } for (let j = 0; j < 3; j++) for (const d of [-1, 1]) L.push({ x: d < 0 ? f.x0 - 34 - 9 * j : f.x1 + 30 + 9 * j, y: mix(f.y0, f.y1, .22 + .3 * j), s: 62 + 9 * j, i: 60 + j * 2 + (d > 0 ? 1 : 0), at: .3 + .14 * j + (d > 0 ? .06 : 0) }); return L; },
    // 불의 크기: 켜질 때 톡, 0.9에 확, 북을 칠 때마다 한 번씩 더
    glow(t, at0) { const a = back(seg(t, at0, at0 + .14)) * .8, f = t < .9 ? 0 : 1.15 * (1 - outC(seg(t, .96, 1.5))) * back(seg(t, .88, .97)) + .45 + .3 * BEAT.slice(1).reduce((q, b) => q + (t > b ? 1 - outC(seg(t, b, b + .34)) : 0), 0); return (a + f) * (1 - inC(seg(t, 2.42, 2.74))); },
    under(c, t, e) {
      const f = field(e), lv = lvOf(e.lv), S = wide(lv), { x, y } = hero(e), k = min(1, seg(t, 0, .34)) * (1 - io(seg(t, 2.36, 2.78))); if (k <= 0) return;
      c.save(); c.globalAlpha = k * (e.calm ? .46 : .54 - .16 * (1 - seg(t, .95, 1.4)) * (t > .9 ? 1 : 0)); c.fillStyle = '#141A4A'; c.fillRect(-400, -200, 1760, 1000); c.restore(); // 어둑해진 바탕
      const up = (1 - back(k)) * 80, hill = (dy, col, w) => { c.beginPath(); c.moveTo(-420, f.y0 + 16); for (let X = -420; X <= 1380; X += 30) c.lineTo(X, this.ridge(X, f.y0) + dy + up); c.lineTo(1380, f.y0 + 16); c.closePath(); if (w) ink(c, w); fill(c, col); };
      c.save(); c.globalAlpha = min(1, k * 1.3); hill(0, '#2C3672', 7); hill(17, '#222A5C', 0); c.restore();
      const M = this.men(e), P = [[], []], F = [[], [], []], A = [], B = [], H = [], G = [], fl = t > .9 ? 1 : 0; for (const m of M) {
        const g = back(seg(t, m.at - .08, m.at + .08)) * k, q = this.glow(t, m.at); if (g < .04) continue; const s = m.s * g, X = m.x, Y = m.y + up + (fl && !e.calm ? -5 * abs(sin(t * 11 + m.i)) * (1 - seg(t, 1.8, 2.2)) : 0), p = v => v.map(o => [X + o[0] * s, Y + o[1] * s]);
        A.push(p([[-.36, .06], [-.36, .06], [-.28, -.34], [-.18, -.7], [.18, -.7], [.28, -.34], [.38, .06], [.38, .06]])); B.push(p([[.04, .05], [.09, -.6], [.17, -.62], [.27, -.32], [.35, .05]])); H.push(p([[-.42, -.6], [-.17, -.68], [-.13, -.95], [.13, -.95], [.17, -.68], [.42, -.6], [.2, -.53], [-.2, -.53]]));
        const T = torch(P, X - s * .36, Y - s * .12, s * 1.22, -.1); T.forEach((o, i) => spark(F, o[0], o[1] + 1, s * .3 * q, t, i + m.i * 5)); G.push([X - s * .4, Y - s * 1.4, s * (.75 + .55 * q) * min(1, q * 2)]);
      }
      c.save(); for (const [a, u] of [[.1, .8]]) { c.globalAlpha = a; c.beginPath(); for (const [X, Y, r] of G) { c.moveTo(X + r * u, Y); c.arc(X, Y, r * u, 0, TAU); } fill(c, '#FFB03A'); } c.restore(); // 불빛
      batchS(c, A, RED, 2.6); batchS(c, B, WINE, 0); batch(c, H, INK, 1); batch(c, P[0], WOOD, 2); batch(c, P[1], GOLD, 0); burn(c, F, 2.4);
      const V = []; for (const o of G) if (fl) V.push(o); if (fl) { const D = []; V.forEach((o, i) => { for (let j = 0; j < 2; j++) { const u = (t * .9 + R(i * 3 + j)) % 1, s = 5 * sin(u * PI) * k; if (s > .8) D.push(starPts(o[0] + 24 * (R(i + j * 7) - .5) + 8 * sin(u * 7 + i), o[1] - 10 - 70 * u, s, 4, .45)); } }); batch(c, D, LEMON, 0); } // 불티
      for (const b of BEAT) for (let i = 0; i < 2 + (b < 1 ? 1 : 0); i++) { const u = seg(t, b + i * .09, b + .62 + i * .1); if (u > 0 && u < 1) ring(c, x, y + 2, (40 + (b < 1 ? 760 : 500) * outC(u)) * S ** .5, (16 + (b < 1 ? 250 : 165) * outC(u)) * S ** .5, (b < 1 ? 17 : 11) * (1 - u) * (u > .82 ? 0 : 1), [GOLD, WHITE, FIRE][i]); } // 북소리 물결
    },
    // 도안 색의 북: 붉은 통, 금 못, 흰 가죽
    drum(c, x, y, s, hit) {
      if (s < .05) return; c.save(); c.translate(x, y); c.scale(s * (1 + .1 * hit), s * (1 - .06 * hit)); batch(c, [[[-26, 0], [-20, 0], [-8, -30], [-14, -30]], [[26, 0], [20, 0], [8, -30], [14, -30]]], WOOD2, 3.4); c.translate(0, -42); oval(c, 9, 2, 33, 34, WINE, 4); oval(c, 4, 1, 33, 34, RED, 0); oval(c, -5, 0, 30, 33, GOLD, 3); oval(c, -6, 0, 25, 28, '#FFF6E2', 2);
      c.beginPath(); curl(c, -6, 0, 15, 1, 0, 1.2); ink(c, 4.4, BLUE); dots(c, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [-5.5 + cos(i * PI / 4) * 27.5, sin(i * PI / 4) * 30.5, 2.2]), WOOD2, 0); c.restore();
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), lv = lvOf(e.lv), S = wide(lv), z = h / 82, g = life(t, .02, 2.62, .16, .24), hit = BEAT.reduce((q, b) => max(q, t > b ? 1 - seg(t, b, b + .16) : 0), 0);
      // 곽재우 곁의 북과 북채, 높이 치켜든 큰 다섯 갈래 횃불
      const dx = x + h * .66, dy = y + 10; this.drum(c, dx, dy, .8 * z * S ** .4 * g, hit); if (g > .05) { const nx = BEAT.find(b => b > t - .02) || 9, a = nx < 9 ? mix(-1.1, -.1, inC(seg(t, nx - .22, nx))) : -1.1, o = [dx - 44 * z, dy - 34 * z], v = [o[0] + cos(a) * 32 * z, o[1] + sin(a) * 32 * z]; shape(c, limb(o, v, 3 * z * g), WOOD3, 2.8); oval(c, v[0], v[1], 7.5 * z * g, 7.5 * z * g, '#FFF6E2', 2.8); }
      for (const b of BEAT) { const q = seg(t, b - .01, b + .16); if (q > 0 && q < 1) burst(c, dx - 7 * z, dy - 35 * z, 30 * S * z * back(min(1, q * 3.4)) * (1 - inC(q)), 8, .2, [GOLD, WHITE]); }
      const P = [[], []], F = [[], [], []], q = this.glow(t, .16), ups = 12 * back(seg(t, .74, .9)) * z, tx = x - 25 * z, ty = y - h * .3 - ups, T = torch(P, tx, ty, h * 1.12 * S ** .4 * g, -.16 + (e.calm ? 0 : .05 * sin(t * 9))); batch(c, P[0], WOOD, 3.4); batch(c, P[1], GOLD, 2.4); T.forEach((o, i) => flame(F, o[0], o[1] + 2, h * .22 * S ** .4 * q * g, t, i + 90)); burn(c, F, 3.4);
      const b = seg(t, .88, 1.14); if (b > 0 && b < 1) { const r = 48 * S * z * back(min(1, b * 3.4)) * (1 - inC(b)), m = T[2]; c.save(); c.globalAlpha = .9; burst(c, m[0], m[1] - 16, r, 9, .3, [GOLD, LEMON, WHITE]); c.restore(); } // 확!
      const n = t - .9; if (n < 0) return; const E = [], W = [], D = [], J = [], gl = goalOf(e), all = (e.foes || []).slice(0, 18).map((p, i) => [p, i, 1]); for (const [p, i, k] of [...all.filter(a => hypot(a[0].x - gl.x, a[0].y - gl.y) > 14), [gl, 40, 1.9]]) {
        const d = n - .02 - .035 * (i % 6), fh = p.h || 62, top = p.y - fh * 1.06, o = life(d, 0, 1.55, .14, .22), s = k * S ** .3; if (o < .04) continue; bang(E, p.x + 3, top - 4 - 9 * sin(PI * seg(d, 0, .22)), .92 * s * o, .1 + (e.calm ? 0 : .12 * sin(d * 26) * (1 - seg(d, 0, .5)))); // 놀람 표시
        for (let j = 0; j < (k > 1 ? 4 : 2); j++) { const u = (max(0, d - .06) * 1.7 + j * .5 + R(i)) % 1, sd = j % 2 ? 1 : -1; if (d > .06) drop(W, p.x + sd * fh * (.26 + .3 * u), p.y - fh * (.86 + .22 * sin(PI * u)) + 14 * u * u, (.85 - .5 * u) * o * s ** .7, sd * (.5 + 1.3 * u)); } // 땀방울
        for (let j = 0; j < 2; j++) { const u = (d * 2.3 + j * .5) % 1; if (d < 1.4) D.push([p.x + fh * .2 + 26 * u, p.y - 2 - 11 * u, 7 * s ** .5 * sin(PI * min(1, .2 + u * .8)) * o]); } // 달아나는 발밑 먼지
        if (d < .24) for (let j = -1; j < 2; j++) { const a = -PI / 2 + j * .75, r0 = fh * .62, r1 = fh * (.72 + .34 * outC(d / .24)), X = p.x, Y = p.y - fh * .55; J.push([[X + cos(a - .1) * r0, Y + sin(a - .1) * r0], [X + cos(a) * r1, Y + sin(a) * r1], [X + cos(a + .1) * r0, Y + sin(a + .1) * r0]]); } // 화들짝
      }
      dots(c, D, DUST, 2.2); batch(c, J, WHITE, 2.2); batchS(c, W, SKY, 2.4); batch(c, E, GOLD, 3.2);
    }
  };

  // ═════════════════════════ 3. 권율: 행주산성 돌벼락
  // 큰 바위. 윤곽과 금은 구르고, 밝은 면은 늘 왼쪽 위
  function rock(c, x, y, r, a, sd) {
    if (r < 3) return; const P = [], n = 9; for (let i = 0; i < n; i++) { const b = i / n * TAU + a, q = r * (.88 + .2 * R(sd + i)); P.push([x + cos(b) * q, y + sin(b) * q]); } c.beginPath(); poly(c, P); ink(c, 8); fill(c, ROCK2); c.save(); c.clip(); oval(c, x - r * .22, y - r * .26, r * .92, r * .88, ROCK); oval(c, x - r * .36, y - r * .46, r * .54, r * .44, ROCK3);
    const L = q => spin(x, y, q, a, r); c.beginPath(); for (const l of [[[-.9, -.1], [-.4, .06], [-.2, .42], [.1, .55]], [[.2, -.9], [.3, -.45], [.68, -.2]], [[.3, -.45], [.02, -.26]], [[-.4, .06], [-.5, .5]]]) L(l).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); ink(c, max(2, r * .075), '#5A5059'); c.restore();
  }
  const gwonD = {
    id: 'gwonD', name: '행주산성 돌벼락', owner: '권율', pre: .6, dur: 2.8, late: .06,
    rowsOf(e) { const f = field(e); return e.rows && e.rows.length ? e.rows : [.1, .3, .5, .7, .9].map(u => mix(f.y0, f.y1, u)); },
    u(t, i) { return (t - .7 - this.late * i) / 1.2; }, len: e => e.reach || 480, x(t, e, i = 0) { return hero(e).x - this.len(e) * cl(this.u(t, i)); },
    rad: (e, i) => (23 + 6 * R(i * 3 + 2)) * wide(e.lv),
    hop: (u, i) => { const v = u * 4.6 + .9 * R(i * 4 + 1), k = floor(v), q = v - k; return [4 * q * (1 - q) * (40 - 3.5 * k), v]; }, // 통통 튀는 높이: 갈수록 낮아진다
    under(c, t, e) {
      const H = hero(e), S = wide(e.lv), W = this.len(e), rows = this.rowsOf(e), sea = e.sea;
      if (t < .72) { const g = life(t, .06, .72, .12, .12), L = []; for (const y of rows) for (let i = 0; i < 5; i++) { const u = (i + (e.calm ? .5 : t * 1.6 % 1)) / 5, s = g * sin(PI * u) * .95; if (s > .1) L.push(spin(H.x - 36 - u * W * .92, y, [[-13, 0], [4, -9], [12, -9], [-1, 0], [12, 9], [4, 9]], 0, s)); } batch(c, L, LEMON, 2.8); } // 굴러갈 길 예고
      const fade = 1 - inC(seg(t, 2.25, 2.72)); rows.forEach((y, i) => {
        const u = this.u(t, i); if (u <= .03) return; const x = this.x(t, e, i), r = this.rad(e, i), P = path(v => [mix(H.x + 14, x + 6, v), y + 4 + 2.5 * sin(v * 11 + i * 2)], 16), z = r * .3 * fade; if (z > 1.2) { c.save(); c.globalAlpha = .5; brush(c, P, v => z * (.8 + .3 * sin(v * 23 + i)), { col: sea ? SEA : '#B07F4C', shade: sea ? BLUE : '#7E5530', dry: 26, lw: 0, side: 1, seed: i }); c.restore(); }
        for (let k = 1; k < 6; k++) { const v = (k - .9 * R(i * 4 + 1)) / 4.6, d = (u - v) * 1.2; if (v < .02 || v > 1 || d < 0 || d > .4) continue; ring(c, H.x - W * v, y + 4, r * (.8 + 1.3 * outC(d / .4)), r * (.3 + .5 * outC(d / .4)), 8 * (1 - d / .4), k % 2 ? DUST : WHITE); }
        if (u >= 1) { const g = back(seg(u, 1, 1.09)) * fade; cracks(c, H.x - W, y + 4, r * 2, r * .85, g, 8, i * 7, sea); }
      });
    },
    over(c, t, e) {
      const H = hero(e), lv = lvOf(e.lv), S = wide(lv), z = H.h / 82, W = this.len(e), rows = this.rowsOf(e), gl = goalOf(e), T0 = at(e.target) || [gl.x, gl.y], DC = e.sea ? [SKY, WHITE] : [DUST2, '#FFF3D9'];
      // 깃발을 휙 내리면 성에서 바위가 튀어나온다
      const fg = life(t, 0, 1.7, .12, .25); flag(c, H.x + 20 * z, H.y - H.h * .2, H.h * 1.05 * S ** .4, t < .45 ? mix(.1, .45, io(seg(t, .1, .42))) : mix(.45, -.75, back(seg(t, .48, .64))) + .7 * io(seg(t, 1.05, 1.4)), e.calm ? 0 : t, fg);
      const sw = seg(t, .48, .84); if (sw > 0 && sw < 1) { const l = inC(sw), k = outC(min(1, sw * 1.9)); if (k - l > .06) brush(c, path(u => { const a = mix(-1.1, -2.7, u); return [H.x + 20 * z + cos(a) * H.h * 1.12, H.y - H.h * .2 + sin(a) * H.h * .98]; }, 16, l, k), u => 17 * S * sin(PI * min(1, .12 + u * .7)) * (1 - l * .6), { col: BLUE, shade: NAVY, lite: SKY, dry: 18, seed: 3 }); }
      const O = rows.map((y, i) => [y, i]).sort((a, b) => a[0] - b[0]), nearest = O.reduce((q, o) => abs(o[0] - T0[1]) < abs(q[0] - T0[1]) ? o : q, O[0]);
      for (const [y, i] of O) {
        const u = this.u(t, i), go = .7 + this.late * i, r = this.rad(e, i), G = back(seg(t, .06 + i * .05, .26 + i * .05)); if (G < .04) continue;
        if (u < 0) { // 뿅 솟아 덜컹거리다가 폴짝 뛰어나온다
          const q = seg(t, go - .2, go), sh = e.calm ? 0 : 2.4 * sin(t * 60 + i * 2) * seg(t, .28, .5) * (1 - q), X = H.x + 74 * (1 - q) + sh, Y = y - r * .9 - 46 * sin(PI * q) - 30 * (1 - min(1, G)); c.save(); c.globalAlpha = .28; oval(c, X, y + 3, r * G, r * .36 * G, INK); c.restore(); rock(c, X, Y, r * G, -q * 1.4 + i, i * 11); const pf = []; for (let j = 0; j < 4; j++) { const k = seg(t, .08 + i * .05 + j * .02, .5 + i * .05 + j * .03); if (k > 0 && k < 1) { const X = H.x + 74 + (j - 1.5) * r * .8 * (.6 + outC(k)), q = 9 * S * sin(PI * min(1, .25 + k * .75)); pf.push([X, y + 2 - 10 * k, q], [X + q, y + 5 - 10 * k, q * .65]); } } dots(c, pf, DC[1], 2.6); continue; }
        const x = this.x(t, e, i), D = [], ex = H.x - W; for (let j = 0; j < 9; j++) { const v = (j + .5) / 9, d = (u - v) * 1.2, k = d / .5; if (k <= 0 || k >= 1) continue; const X = H.x - W * v + 16 * k + 8, Y = y - 4 - 20 * k * (.6 + R(j + i)), q = (10 + 5 * R(j + i * 5)) * S * sin(PI * min(1, .3 + k * .7)); D.push([X, Y, q], [X + q * 1.05, Y + q * .35, q * .68], [X - q, Y + q * .4, q * .6]); } dots(c, D, DC[0], 3); dots(c, D.map(p => [p[0] - p[2] * .14, p[1] - p[2] * .22, p[2] * .74]), DC[1], 0); // 뒤로 남는 먼지
        // 우르르 따라 구르는 작은 돌
        const m = 3 + lv; for (let j = 0; j < m; j++) { const lag = .05 + .045 * j + .03 * R(i + j * 5), v = cl(u - lag), s = (.62 + .55 * R(j + i * 3)) * S * min(1, v * 14) * (1 - inC(seg(u - lag, 1, 1.22))); if (s < .1) continue; const px = H.x - W * v + (u - lag > 1 ? -60 * (u - lag - 1) : 0), py = y + (R(j + i * 9) - .5) * 24, hp = (12 + 20 * R(j + 3)) * abs(sin(v * 24 + j * 1.3)) * (u - lag < 1 ? 1 : .3), a = -v * 34 + j, Y = py - 8 * s - hp; shape(c, spin(px, Y, STONE, a, s), ROCK, 2.8); c.beginPath(); poly(c, spin(px, Y, STONE2, a, s)); fill(c, ROCK3); c.beginPath(); poly(c, spin(px, Y, STONE3, a, s)); fill(c, ROCK2); }
        if (u < 1) { const [hp, v] = this.hop(u, i), Y = y - r * .92 - hp * S ** .5, l = []; c.save(); c.globalAlpha = .3; oval(c, x, y + 3, r * (1 - hp / 110), r * .36 * (1 - hp / 110), INK); c.restore(); for (let j = -1; j < 2; j++) l.push([[x + r * 1.02, Y + j * r * .5 - 3], [x + r * (1.7 + .6 * R(j + i + floor(t * 20))), Y + j * r * .5 - hp * .1], [x + r * 1.02, Y + j * r * .5 + 3]]); batch(c, l, WHITE, 2.4); rock(c, x, Y, r, -W * u / r + i, i * 11); const q = v - floor(v); if (q < .22 && u > .04) burst(c, x + W * q / 4.6 - 4, y - 2, r * 1.15 * (1 - inC(q / .22)), 7, i, [DUST, WHITE], .6); }
        else { const n = (u - 1) * 1.2, b = seg(n, 0, .24); for (const d of [-1, 1]) { const k = seg(n, 0, .7), rr = r * .72 * (1 - inC(seg(k, .55, 1))); if (rr > 3) rock(c, ex + d * (10 + 52 * outC(k)) * S ** .5 - 14 * k, y - rr * .7 - 44 * sin(PI * min(1, k * 1.5)) * (k < .667 ? 1 : 0), rr, d * k * 4 + i, i * 11 + (d > 0 ? 4 : 0)); } dust(c, ex, y + 2, r * 1.9, r * .8, n, .7, 8, 13 * S, i * 9, DC); rocks(c, ex, y - 14, n, .8, 4 + lv, 280 * S ** .5, 460 * S ** .4, .95 * S ** .6, i * 23); if (b < 1) burst(c, ex, y - r * .7, 56 * S * back(min(1, b * 3.4)) * (1 - inC(b)), 9, .3 + i, [GOLD, WHITE]); } // 끝에서 쩍 갈라진다
      }
      // 진 장수 자리를 바위가 들이받는 순간
      const n = t - (.7 + this.late * nearest[1] + cl((H.x - T0[0]) / W) * 1.2), b = seg(n, -.01, .28); if (n > 0 && T0[0] < H.x) { rocks(c, T0[0], T0[1] - 30, n, .85, 7 + 3 * lv, 380 * S ** .5, 560 * S ** .4, 1.1 * S ** .6, 77); if (b < 1) { const r = 94 * S * back(min(1, b * 3.4)) * (1 - inC(b)), Y = T0[1] - gl.h * .42; rays(c, T0[0], Y, r * .85, r * 1.7, 11, .09, .5, WHITE, .85, 3); burst(c, T0[0], Y, r, 10, .2, [MUST, LEMON, WHITE], .92); } }
      const st = life(n, .16, 1.05, .16, .22); if (st > .05) { const L = []; for (let j = 0; j < 4; j++) { const a = (e.calm ? .4 : t * 7) + j / 4 * TAU; L.push(starPts(gl.x + cos(a) * 30 * st, gl.y - gl.h * 1.05 + sin(a) * 10, 10 * st, 5, .48, -PI / 2)); } batch(c, L, GOLD, 2.8); } // 어질어질
    }
  };

  // ═════════════════════════ 4. 사명대사: 호통 담판
  // 연꽃잎 하나의 점: (x, y)에서 a쪽으로 길이 l, 반 폭 w. 끝이 살짝 뾰족하다
  const petal = (x, y, a, l, w) => { const A = [], B = [], C = cos(a), Z = sin(a); for (let i = 0; i <= 6; i++) { const u = i / 6, h = w * sin(PI * u ** .82) ** .8 * (u > .7 ? 1 - .25 * (u - .7) : 1), px = x + C * l * u, py = y + Z * l * u; A.push([px - Z * h, py + C * h]); if (i && i < 6) B.push([px + Z * h, py - C * h]); } return A.concat(B.reverse()); };
  // 옆에서 본 큰 연꽃: 뒷잎부터 앞잎까지 겹쳐 핀다. open 0~1
  function lotus(c, x, y, s, open) { if (s < 4) return; for (const [n, sp, l, w, col, lit] of [[7, 1.42, 1, .17, PINK2, PINK], [6, 1.2, .84, .17, PINK, PINK3], [5, 1.0, .62, .15, PINK3, WHITE]]) { const A = [], B = []; for (let i = 0; i < n; i++) { const v = i / (n - 1) * 2 - 1, a = -PI / 2 + v * sp * open, q = l * (1 - .12 * v * v) * s; A.push(petal(x + v * s * .1, y, a, q, w * s)); B.push(petal(x + v * s * .1 + cos(a) * q * .1, y + sin(a) * q * .1, a, q * .7, w * s * .5)); } A.forEach((p, i) => { shape(c, p, col, 3); c.beginPath(); poly(c, B[i]); fill(c, lit); }); } }
  // 발밑 얼음 조각 하나 [x, y, 높이, 기울기]
  function shards(c, L) { const A = [], B = []; for (const [x, y, h, a] of L) { if (h < 3) continue; const w = h * .22, X = x + a * h; A.push([[x - w, y], [mix(x, X, .7) - w * .9, y - h * .68], [X, y - h], [mix(x, X, .7) + w, y - h * .6], [x + w, y]]); B.push([[x + w * .1, y], [X, y - h], [mix(x, X, .7) + w, y - h * .6], [x + w, y]]); } batch(c, A, FOAM, 2.6); batch(c, B, ICE, 0); }
  const samyeongD = {
    id: 'samyeongD', name: '호통 담판', owner: '사명대사', pre: .7, dur: 2.6, HIT: .8, head: t => seg(t, .8, 1.3), len: e => e.reach || 480,
    // 앞머리의 활 모양: v = -1(위) ~ 1(아래), r은 앞으로 간 길이
    pt(e, r, v) { const f = field(e), H = hero(e), g = min(1, .2 + r / 260); return [H.x - 26 - r * (1 - .24 * v * v), mix(H.y - H.h * .2 * (1 - g), (f.y0 + f.y1) / 2, g * .9) + ((f.y1 - f.y0) / 2 + 6) * g * v]; },
    // i번째 연꽃 물결: 간 길이 r, 세기 z
    wave(t, e, i) { const u = (t - .8 - i * .12) / .5; return { r: this.len(e) * [1, .8, .6][i] * min(u, 1) + 26 * outC(cl(u - 1)), z: u <= 0 ? 0 : min(1, u * 7) * (1 - inC(seg(u, .92, 1.5))) }; },
    when(e, x) { return .8 + .5 * cl((hero(e).x - 26 - x) / this.len(e)); }, cold(t, e, p) { const H = hero(e); if (p.x > H.x || H.x - 26 - p.x > this.len(e) + 40) return 0; const a = this.when(e, p.x); return life(t, a, 2.46, .14, .26); },
    foes(e) { const g = goalOf(e); return (e.foes || []).slice(0, 18).filter(p => hypot(p.x - g.x, p.y - g.y) > 14); },
    under(c, t, e) {
      const H = hero(e), lv = lvOf(e.lv), S = wide(lv), z = H.h / 82, { x, y, h } = H, W = this.len(e);
      // 장수 뒤에서 피는 큰 연꽃과 발밑의 금빛 고리
      const op = .25 * seg(t, .1, .7) + .75 * back(seg(t, .74, .92)), g = life(t, .08, 2.3, .3, .3), sz = h * (.72 + .42 * back(seg(t, .74, .92))) * S ** .7 * g; for (let i = 0; i < 2; i++) { const k = seg(t, i * .24, .46 + i * .24); if (k > 0 && k < 1) ring(c, x, y + 3, mix(84, 30, inC(k)) * S * z, mix(32, 12, inC(k)) * S * z, 8 * sin(PI * k), i ? PINK : GOLD); } lotus(c, x + 4, y + 2, sz, op);
      if (t < .8) return; for (let i = 2; i >= 0; i--) { const w = this.wave(t, e, i); if (w.z < .05 || w.r < 30) continue; brush(c, path(u => this.pt(e, w.r - 30, u * 2 - 1), 26), u => (5 + 25 * sin(PI * u) ** .7) * w.z * S ** .6, { col: [GOLD, PINK, SKY][i], shade: [AMBER, PINK2, ICE][i], lite: [LEMON, PINK3, WHITE][i], dry: 0, lw: 3, side: 1, seed: i }); }
      // 물결이 지나간 자리에 서리가 앉는다
      const A = [], B = [], gl = goalOf(e); for (const [i, p] of [...this.foes(e), { ...gl, big: 1 }].entries()) { const q = this.cold(t, e, p); if (q < .05) continue; const r = (p.h || 62) * (p.big ? .62 : .5) * q, f = k => { const o = []; for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, m = r * k * (j % 2 ? 1 : .74 + .12 * R(i * 5 + j)); o.push([p.x + cos(a) * m, p.y + 2 + sin(a) * m * .42]); } return o; }; A.push(f(1)); B.push(f(.68)); } batch(c, A, SKY, 3); batch(c, B, FOAM, 0);
    },
    over(c, t, e) {
      const H = hero(e), lv = lvOf(e.lv), S = wide(lv), z = H.h / 82, { x, y, h } = H, mx = x - 36 * z, my = y - h * .52, gl = goalOf(e);
      if (t < .82) { // 숨을 크게 들이마신다: 바람결과 꽃잎이 입으로 빨려 들고 염주가 돈다
        for (let i = 0; i < 6 + lv; i++) { const k = seg(t, .02 + i * .055, .36 + i * .055); if (k <= 0 || k >= 1) continue; const a = PI + (i % 2 ? 1 : -1) * (.2 + .95 * R(i)), r = (150 + 70 * R(i + 4)) * S ** .5 * z, f = u => [mx + cos(a + .9 * (1 - u) * (i % 2 ? 1 : -1)) * r * (1 - u), my + sin(a + .9 * (1 - u) * (i % 2 ? 1 : -1)) * r * .72 * (1 - u)], l = inC(k), q = min(1, outC(k) * 1.05); if (q - l > .06) brush(c, path(f, 14, l, q), u => 8.5 * S ** .5 * sin(PI * min(1, .1 + u * .8)) * (1 - .4 * l), { col: i % 3 === 2 ? PINK : i % 3 ? WHITE : GOLD, shade: i % 3 === 2 ? PINK2 : i % 3 ? SKY : AMBER, dry: 0, lw: 2.8 }); }
        const g = back(seg(t, .04, .6)) * (1 - inC(seg(t, .76, .82))), rr = (6 + 10 * seg(t, .1, .74)) * z * S ** .5 * g * (e.calm ? 1 : 1 + .08 * sin(t * 50)); oval(c, mx, my, rr * 1.25, rr * 1.25, GOLD, 3.5); oval(c, mx, my, rr * .9, rr * .9, LEMON); oval(c, mx - rr * .1, my - rr * .1, rr * .5, rr * .5, WHITE);
        const L = [], n = 12, rx = h * .5 * g; for (let i = 0; i < n; i++) { const a = -(e.calm ? 1 : t * 8) + i / n * TAU; L.push([x + cos(a) * rx, y - h * .3 + sin(a) * rx * .36, (i ? 5.4 : 8) * z * g]); } dots(c, L, WOOD, 2.8); dots(c, L.map(p => [p[0] - p[2] * .25, p[1] - p[2] * .3, p[2] * .4]), WOOD3, 0);
      }
      const n = t - .8; if (n < -.02) return;
      // 호통: 연꽃잎이 줄지은 물결 세 겹. 금빛, 연분홍, 얼음 하늘색
      for (let i = 2; i >= 0; i--) { const w = this.wave(t, e, i); if (w.z < .06) continue; const m = 7 + lv + (i ? 0 : 1), l = (i ? 48 : 66) * S ** .7 * w.z * min(1, .35 + w.r / 220), A = [], B = [], D = []; for (const row of [0, 1]) for (let j = 0; j < m - row; j++) { const v = ((j + row * .5) / (m - 1) * 2 - 1) * .94, p = this.pt(e, w.r - 14 - (row ? 0 : 14) * S, v), a = PI - v * .62, q = l * (row ? 1 : .86) * (1 - .2 * v * v); (row ? B : A).push([petal(p[0], p[1], a, q, q * .3), petal(p[0] + cos(a) * q * .12, p[1] + sin(a) * q * .12, a, q * .66, q * .15)]); if (row) D.push([p[0] + 5, p[1], q * .13]); }
        const C = [[PINK, GOLD, LEMON], [PINK2, PINK, PINK3], [ICE, SKY, FOAM]][i]; batch(c, A.map(p => p[0]), C[0], 3); batch(c, B.map(p => p[0]), C[1], 3.4); batch(c, B.map(p => p[1]), C[2], 0); dots(c, D, WHITE, 2.4); }
      // 입 앞의 가장 밝은 한 방과 소리 결
      const b = seg(n, -.01, .3); if (b > 0 && b < 1) { const r = 60 * S * z * back(min(1, b * 3.6)) * (1 - inC(b)); burst(c, mx - 30 * z, my, r, 9, .2, [GOLD, LEMON, WHITE], .9); } for (let i = 0; i < 3; i++) { const k = seg(n, i * .13, .42 + i * .13); if (k <= 0 || k > .72) continue; const r = (36 + 100 * outC(k)) * S * z; brush(c, path(u => { const a = PI + (u * 2 - 1) * .8; return [mx + cos(a) * r, my + sin(a) * r * .9]; }, 12), u => 9 * S * sin(PI * u) * (1 - k), { col: i % 2 ? PINK : WHITE, dry: 0, lw: 2.8 }); }
      // 얼어붙은 듯 멈춘 적들
      const L = [], X = []; for (const [i, p] of [...this.foes(e), { ...gl, big: 1 }].entries()) { const q = this.cold(t, e, p), fh = p.h || 62; if (q < .05) continue; const m = p.big ? 5 : 3; for (let j = 0; j < m; j++) { const v = j / (m - 1) * 2 - 1; L.push([p.x + v * fh * .4, p.y + 5 - 4 * abs(v), fh * (.27 + .13 * R(i * 3 + j)) * q * (1 - .2 * (1 - abs(v))), v * .4]); } const k = seg(t - this.when(e, p.x), 0, .3); if (k > 0 && k < 1) X.push(starPts(p.x, p.y - fh * .55, fh * .4 * sin(PI * min(1, .3 + k * .7)), 6, .4, .3)); const tw = (t * 1.6 + R(i)) % 1; X.push(starPts(p.x + fh * .34 * (i % 2 ? 1 : -1), p.y - fh * (.5 + .4 * R(i + 2)), 8 * sin(PI * tw) * q, 4, .3, -PI / 2)); } L.sort((a, b) => a[1] - b[1]); shards(c, L); batch(c, X, WHITE, 2.6);
      // 눈이 휘둥그레진 진 장수
      const o = this.cold(t, e, gl); if (o > .05) { const d = t - this.when(e, gl.x), r = gl.h * .125 * o * (1 + .5 * (1 - outC(seg(d, 0, .3)))), sh = e.calm || d > .9 ? 0 : 1.6 * sin(d * 70), ex = gl.x + gl.h * .06 + sh, ey = gl.y - gl.h * .66; for (const s of [-1, 1]) { oval(c, ex + s * r * .98, ey, r * .92, r * 1.12, WHITE, 3.4); oval(c, ex + s * r * .98 + r * .16, ey + r * .06, r * .26, r * .3, INK); } batch(c, [-1, 1].map(s => limb([ex + s * r * .5, ey - r * 1.75], [ex + s * r * 1.6, ey - r * 1.5], r * .15)), INK, 0);
        const l = []; for (const s of [-1, 1]) for (let j = 0; j < 2; j++) l.push(limb([gl.x + s * gl.h * (.46 + .1 * j) + sh, gl.y - gl.h * .62], [gl.x + s * gl.h * (.46 + .1 * j) - sh, gl.y - gl.h * (.38 + .04 * j)], 2.2 * o)); batch(c, l, WHITE, 2.2); const b2 = seg(d, 0, .24); if (b2 > 0 && b2 < 1) burst(c, gl.x, gl.y - gl.h * .5, 76 * S * back(min(1, b2 * 3.4)) * (1 - inC(b2)), 9, .3, [GOLD, PINK3, WHITE]); }
      const P = [], Q = []; for (let i = 0; i < 14 + 5 * lv; i++) { const k = seg(t, .9 + .5 * R(i), 1.8 + .75 * R(i + 6)); if (k <= 0 || k >= 1) continue; const p = this.pt(e, this.len(e) * (.12 + .85 * R(i + 3)), R(i + 9) * 1.8 - .9), s = 17 * sin(PI * k) ** .6; (i % 3 ? P : Q).push(petal(p[0] - 26 * k + 9 * sin(k * 8 + i), p[1] - 66 + 62 * k, i + 2.4 * sin(k * 5 + i), s, s * .34)); } batch(c, P, PINK, 2.4); batch(c, Q, GOLD, 2.4); // 흩날리는 꽃잎
    }
  };

  const safe = o => { for (const k of ['under', 'over']) { const f = o[k]; o[k] = (c, t, e) => { c.save(); try { f.call(o, c, t, e || {}); } finally { c.restore(); } }; } return o; }; // 선 굵기·투명도가 밖으로 새지 않게 한다
  [jeonggeolD, gwakD, gwonD, samyeongD].forEach(safe);
  return { jeonggeolD, gwakD, gwonD, samyeongD };
})();
