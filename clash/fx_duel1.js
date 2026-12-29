// 바다 장수 네 명(이순신·어영담·정운·권준)의 맞대결 스킬 이펙트: 장수끼리 가위바위보에서 이긴 때만 나온다. 약속은 fx_hero4.js와 같다.
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 조선군은 오른쪽에서 왼쪽으로 친다. under는 병사 아래, over는 병사 위
//  - 맞는 때: yiD .9+.1*i(열두 번, 마지막 2.0은 e.goal), eoD 앞머리 x = eoD.x(t, e)(.5~1.7), jeongunD .95, gwonjunD 신호 .8 뒤 1.2·1.42·1.64·1.86
//  - 그리기 도우미는 fx_hero3.js에서 옮겨 적었다(다른 파일 없이도 돈다)
const FXD1 = (() => {
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', DEEP = '#142A6B', SKY = '#8CEAF4', SEA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF',
    GOLD = '#FFC42E', AMBER = '#D98A1C', LEMON = '#FFF0A0', FIRE = '#FF7A1F', WOOD = '#A9652F', WOOD2 = '#6E3F20', WOOD3 = '#DDA05E', STEEL = '#CBD5E7', IRON = '#6B7488',
    UN = '#3FA9E8', PUR = '#7A5BD0', PUR2 = '#43308F', LILAC = '#C9B2FF', PALE = '#F1EAFF', LEAF = '#1E9E57', LEAF2 = '#0F6B45', LEAF3 = '#7FDB6A', MUST = '#E0A63A', BRONZE = '#C98A3A', BRONZE2 = '#8A5422', BAMBOO = '#E3C15A', BAMBOO2 = '#A98630';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, atan2, hypot, round, ceil } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, io = k => k * k * (3 - 2 * k);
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
  // 포탄이 바다에서 터진다: 번쩍 → 불구름과 물기둥 → 연기. n은 터진 뒤 초, D는 사라지는 길이
  function shellBoom(c, x, y, s, n, D, sd) {
    if (n < 0 || n >= D) return; const k = n / D; crown(c, x, y + 6, 54 * s, k * .98 + .01, sd, 9, SEA, 1.12); const S = [], F = [];
    for (let i = 0; i < 6; i++) { const a = PI + (i + .5) / 6 * PI, q = 30 * s * outC(min(1, k * 1.4)); S.push([x + cos(a) * q, y - 24 * s + sin(a) * q * .8 - 26 * k * s, 17 * s * (.8 + .4 * R(sd + i)) * sin(PI * min(1, .4 + k * .6))]); }
    if (k > .34) { dots(c, S, '#8793B5', 3); dots(c, S.map(p => [p[0] - p[2] * .15, p[1] - p[2] * .22, p[2] * .72]), '#E3E9F6', 0); }
    else { dots(c, S, FIRE, 3.2); for (const p of S) F.push([mix(p[0], x, .22), mix(p[1], y - 26 * s, .22), p[2] * .8]); dots(c, F, GOLD, 0); }
    burst(c, x, y - 28 * s, 62 * s, seg(n, 0, .13), 9, .16 + sd, [FIRE, GOLD, WHITE]); slivers(c, x, y - 24 * s, n, D, 8, 260 * s, s, sd + 20, [WOOD3, GOLD, FIRE]);
  }

  // ───────────────────────── 맞대결 스킬끼리 함께 쓰는 덩어리
  const TEAL = '#17A596', TEAL2 = '#0F7F80', MINT = '#A6EFE2';
  // 빠진 값 채우기
  const full = e => {
    const x0 = e.x0 ?? 110, x1 = e.x1 ?? 850, y0 = e.y0 ?? 237, y1 = e.y1 ?? 512, hero = { x: 620, y: 360, h: 88, ...e.hero }, tg = e.target ? X(e.target) : [hero.x - 270, hero.y], goal = { x: tg[0], y: tg[1], h: 88, ...e.goal };
    return { ...e, x0, x1, y0, y1, hero, goal, foes: e.foes || [], units: e.units || [], spots: (e.spots || []).map(X), rx: e.rx || 110, ry: e.ry || 62, half: e.half || 44 };
  };
  const veil = (c, a, col = DEEP) => { if (a < .01) return; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.fillRect(-400, -200, 1760, 1000); c.restore(); }; // 화면을 살짝 어둡게
  // 큰 물기둥: 뿅 솟아 끝이 양쪽으로 말리고, 무너지며 사라진다. k 0~1
  function pillar(c, x, y, h, k, t, C = [SEA, BLUE]) {
    if (k <= 0 || k >= 1) return; const d = inC(seg(k, .5, 1)), H = h * back(seg(k, 0, .2)) * (1 - d), W = h * .15 * (1 + .5 * d) * min(1, k * 9), b = sin(t * 22) * 2.5; if (H < 5) return;
    c.beginPath(); c.moveTo(x - W * 2, y); c.quadraticCurveTo(x - W * .8, y - 8, x - W * .8 + b, y - H * .55); c.quadraticCurveTo(x - W * .9, y - H * .84, x - W * 2.1, y - H * .74); c.quadraticCurveTo(x - W * 2, y - H * 1.12, x, y - H); c.quadraticCurveTo(x + W * 2, y - H * 1.12, x + W * 2.1, y - H * .74); c.quadraticCurveTo(x + W * .9, y - H * .84, x + W * .8 + b, y - H * .55); c.quadraticCurveTo(x + W * .8, y - 8, x + W * 2, y); c.closePath(); ink(c, 8); fill(c, C[0]);
    c.beginPath(); c.moveTo(x + W * 1.5, y - 2); c.quadraticCurveTo(x + W * .55, y - 10, x + W * .55 + b, y - H * .55); c.quadraticCurveTo(x + W * .5, y - H * .9, x + W * .1, y - H * .9); c.quadraticCurveTo(x + W * .25 + b, y - H * .4, x + W * .3, y - 2); c.closePath(); fill(c, C[1]);
    c.beginPath(); c.moveTo(x - W * 1.2, y - 2); c.quadraticCurveTo(x - W * .5, y - H * .3, x - W * .55 + b, y - H * .6); c.lineTo(x - W * .6, y - H * .92); c.lineTo(x - W * .05, y - H * .94); c.quadraticCurveTo(x - W * .1 + b, y - H * .4, x - W * .3, y - 2); c.closePath(); fill(c, WHITE);
    const T = [], B = []; for (let i = 0; i < 9; i++) { const u = i / 4 - 1; T.push([x + u * W * 2.1, y - H * (1.02 - .24 * u * u) + 3 * sin(t * 13 + i * 2), W * (.52 + .3 * R(i)) * (1 - d * .7)]); B.push([x + u * W * 2.7, y + 4 + 4 * sin(i * 2.2), W * (.5 + .28 * R(i + 9)) * (1 - d)]); }
    for (const L of [T, B]) { dots(c, L, SKY, 3.2); dots(c, L.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .22, p[2] * .76]), WHITE, 0); }
  }
  // 금빛 물고기. a는 가는 방향
  function fish(c, x, y, s, a, w = 0) {
    if (s < 3) return; const p = q => spin(x, y, q, a, s), f = cos(a) < 0 ? -1 : 1; shape(c, p([[-.7, 0], [-1.45, -.55 + w * .25], [-1.2, w * .2], [-1.45, .55 + w * .25]]), AMBER, 2.6); blob(c, p([[1.1, 0], [.6, -.5], [-.2, -.55], [-.9, -.1], [-.9, .1], [-.2, .55], [.6, .5]]), GOLD, 2.6);
    c.beginPath(); soft(c, p([[.8, -.2 * f], [.1, -.42 * f], [-.5, -.16 * f], [.1, -.16 * f]])); fill(c, LEMON); const [X0, Y0] = p([[.58, -.12 * f]])[0]; dots(c, [[X0, Y0, max(1.4, s * .12)]], INK, 0);
  }
  // 물 위의 소용돌이 자국
  function whirl(c, x, y, r, rot, g, col = FOAM) { if (g < .05) return; for (let j = 0; j < 2; j++) { const P = []; for (let i = 0; i < 20; i++) { const u = i / 19, a = rot + j * PI + u * 4.6, q = r * (1 - u * .85); P.push([x + cos(a) * q, y + sin(a) * q * .46]); } brush(c, P, u => r * .11 * g * sin(PI * min(1, .12 + u * .85)), { col: j ? SEA : col, dry: 0, lw: 2.4 }); } }
  // 바다에 앉은 물안개
  function mist(c, x, y, r, s) { if (s * r < 3) return; const L = LOBE.map(l => [x + l[0] * r, y + l[1] * r * .7, l[2] * r * s]); dots(c, L, '#B9DDF2', 3); dots(c, L.map(p => [p[0] - p[2] * .08, p[1] - p[2] * .2, p[2] * .8]), WHITE, 0); }

  // ═════════════════════════ 1. 이순신 「열두 척의 기적」
  // 왼쪽을 보는 판옥선. (x, y)는 배 밑, h는 키
  function ship(c, img, x, y, h, a) {
    if (h < 4) return; c.save(); c.translate(x, y); c.rotate(a);
    if (img && img.width) { const w = h * img.width / img.height; c.drawImage(img, -w / 2, -h, w, h); }
    else { const s = h / 80, m = p => p.map(q => [q[0] * s, q[1] * s]); shape(c, m([[-50, -34], [44, -34], [34, 0], [-36, 0]]), WOOD, 3); batch(c, [-38, -17, 4, 25].map(u => m([[u, -48], [u + 17, -48], [u + 17, -28], [u, -28]])), BLUE, 2.4); shape(c, m([[-12, -66], [20, -66], [16, -48], [-8, -48]]), WOOD3, 2.6); shape(c, m([[-22, -64], [4, -82], [30, -64]]), NAVY, 2.6); studs(c, [-29, -8, 13, 34].map(u => [u * s, -38 * s, 3.4 * s])); }
    c.restore();
  }
  const yiD = {
    id: 'yiD', name: '열두 척의 기적', owner: '이순신', pre: .6, dur: 3.2, N: 12, FLY: .28, at: i => .9 + .1 * i,
    ships(e, t) { const o = [], S = wide(e) ** .4, T = e.calm ? 0 : t; for (let i = 0; i < 12; i++) { const u = i / 11, v = u * 2 - 1, up = back(seg(t, .04 + .035 * i, .28 + .035 * i)), dn = inC(seg(t, 2.6 + .02 * i, 2.9 + .02 * i)), d = t - this.at(i) + .28, k = d > 0 && d < .3 ? 1 - outC(d / .3) : 0, q = t > 1.7 && t < 2 ? 1 - outC(seg(t, 1.7, 2)) : 0;
      o.push({ i, x: e.x1 + 22 - 150 * v * v - (i % 2) * 34 + 11 * max(k, q), y: mix(e.y0 + 26, e.y1 + 2, u) + 34 * (1 - up) + 24 * dn, h: (46 + 17 * u) * S * min(1, up) * (1 - dn), up, dn, a: .035 * sin(T * 5 + i * 1.3) + .1 * max(k, q) }); } return o; }, // 양 끝이 앞으로 나온 학 날개 모양 한 줄
    spot(e, i) { return i === 11 || !e.spots.length ? [e.goal.x + (i === 11 ? 0 : (R(i) - .5) * 260), e.goal.y + (i === 11 ? 0 : (R(i + 5) - .5) * 150)] : e.spots[i % e.spots.length]; },
    under(c, t, e) {
      const S = wide(e), g = e.goal, T = e.calm ? 0 : t; veil(c, .3 * seg(t, 0, .3) * (1 - seg(t, 2, 2.5)));
      for (const s of this.ships(e, t)) if (s.up > .05 && s.dn < 1) { const r = s.h * .62; oval(c, s.x, s.y, r * 1.1, r * .3, FOAM, 3); oval(c, s.x, s.y + 1, r * .9, r * .2, SEA); }
      for (let i = 0; i < 12; i++) { const [x, y] = this.spot(e, i), a = this.at(i), k = seg(t, a - .34, a - .1), n = seg(t, a, a + .6), big = i === 11 ? 1.9 : 1; if (k > 0 && t < a) { const r = (1.5 - .5 * k) * 30 * S * big; ring(c, x, y + 3, r, r * .44, 5 * k, GOLD); } for (let j = 0; j < 2; j++) if (n > 0 && n < 1) ring(c, x, y + 4, (22 + (56 - 24 * j) * outC(n)) * S * big, (9 + (24 - 10 * j) * outC(n)) * S * big, 9 * (1 - n), j ? GOLD : FOAM); }
      const w = back(seg(t, 2, 2.2)) * (1 - inC(seg(t, 2.7, 3.15))); if (w > .04) { const r = 165 * S * w; oval(c, g.x, g.y + 4, r, r * .4, FOAM, 3.5); oval(c, g.x, g.y + 5, r * .88, r * .33, SEA); oval(c, g.x, g.y + 6, r * .62, r * .22, BLUE); whirl(c, g.x, g.y + 5, r * .8, T * 5, w); }
    },
    over(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, g = e.goal, T = e.calm ? 0 : t, Q = this.ships(e, t), im = e.img && e.img.panok, F = this.FLY;
      // 물안개 속에서 솟아오르는 열두 척
      for (const s of Q) { const m = sin(PI * seg(t, .02 * s.i, .75 + .035 * s.i)); mist(c, s.x + 26 + 20 * R(s.i), s.y - s.h * .3, 34, m * .9); if (s.up > .05) ship(c, im, s.x, s.y, s.h, s.a); mist(c, s.x - 12 - 26 * R(s.i + 4) - 30 * seg(t, .3, 1.1), s.y + 2, 27 + 6 * R(s.i), m); crown(c, s.x, s.y + 3, 24, seg(t, .06 + .035 * s.i, .44 + .035 * s.i), s.i * 7, 6); if (s.dn > 0) mist(c, s.x, s.y - 6, 26, sin(PI * s.dn)); }
      const f = life(t, .1, 2.7, .2, .3); flag(c, x + 26, y - h * .5, 96 * S ** .5, .08, T, f); // 장수의 깃발과 금빛 외침
      for (let i = 0; i < 3; i++) { const k = seg(t, .3 + i * .1, .72 + i * .1); ring(c, x, y - h * .4, (30 + 100 * outC(k)) * S, (22 + 72 * outC(k)) * S, 9 * (1 - k) * (k > 0 ? 1 : 0), i % 2 ? SKY : GOLD); }
      // 떨어지는 자리의 폭발(뒤에서 앞으로). 포구의 불길과 포탄은 그 위
      const A = [...Array(11).keys()].sort((a, b) => this.spot(e, a)[1] - this.spot(e, b)[1]); for (const i of A) { const [px, py] = this.spot(e, i); shellBoom(c, px, py, (.95 + .12 * lv), t - this.at(i), .6, i * 13); }
      const shot = (s, X1, Y1, n, D, w, H, lob) => {
        const mx = s.x - s.h * .5, my = s.y - s.h * .42, q = seg(n, 0, .15); if (n < 0) return; const P = []; for (let j = 0; j < 3; j++) { const k = seg(n, 0, .42); if (k < 1) P.push([mx - (6 + 11 * j) * outC(k), my - 5 * j - 14 * k, (12 - 2 * j) * sin(PI * min(1, .34 + k * .68))]); } dots(c, P, '#C3D2EA', 2.6);
        if (q < 1) { const l = 48 * (1 - inC(q)), v = 11 * (1 - q * .6), fl = z => [[4, -v * z * .5], [-l * z * .4, -v * z], [-l * z, 0], [-l * z * .4, v * z], [4, v * z * .5]].map(p => [mx + p[0], my + p[1]]); shape(c, fl(1), GOLD, 3.2); shape(c, fl(.6), WHITE, 0); }
        const k = seg(n, 0, D); if (k >= 1) return; const at = u => [mix(mx, X1, u), mix(my, Y1, u) - sin(u * PI) * H], L = []; for (let j = 0; j < 10; j++) L.push(at(mix(max(0, k - .45), k, j / 9))); brush(c, L, u => .8 + w * u, { col: lob ? GOLD : BLUE, lite: lob ? WHITE : SKY, dry: 0, lw: 2.8 }); const p = at(k); dots(c, [[p[0], p[1], w * 1.2]], lob ? LEMON : IRON, 3.4); dots(c, [[p[0] - w * .35, p[1] - w * .4, w * .4]], WHITE, 0);
      };
      for (const s of Q) { const i = s.i, [px, py] = this.spot(e, i), n = t - this.at(i) + F; if (i < 11) shot(s, px, py - 12, n, F, 8 * S, 60 + .12 * abs(s.x - px)); shot(s, g.x + (R(i) - .5) * 36, g.y - 24, t - 1.68, .32, 7 * S, 34 + 150 * (1 - i / 11), true); } // 마지막엔 열두 척이 한꺼번에 금빛 포탄
      // 2.0: 가장 큰 물기둥
      const n = t - 2, gy = g.y + 12; if (n < -.01) return; for (const d of [-1, 1]) pillar(c, g.x + d * 82 * S, gy - 4, 125 * S, seg(n, .05, .8), T + d); pillar(c, g.x, gy, 235 * S, seg(n, 0, 1.12), T); crown(c, g.x, gy + 8, 118 * S, seg(n, 0, .7), 5, 13); crown(c, g.x, gy + 14, 74 * S, seg(n, .07, .72), 25, 10, BLUE);
      burst(c, g.x, g.y - 48 * S, 150 * S, seg(n, -.01, .2), 11, .1, [BLUE, GOLD, WHITE]); for (let i = 0; i < 3; i++) { const k = seg(n, .03 + i * .08, .5 + i * .1); ring(c, g.x, g.y, (50 + 190 * outC(k)) * S, (22 + 84 * outC(k)) * S, 15 * (1 - k) * (k > 0 ? 1 : 0), [WHITE, GOLD, SKY][i]); }
      slivers(c, g.x, g.y - 40, n, .85, 14 + 4 * lv, 420 * S, 1.3 * S, 60, [GOLD, SKY, WOOD3]); drops(c, g.x, g.y - 60, n, .95, 16 + 4 * lv, 430 * S, 620, 11 * S, 90); const K = []; for (let i = 0; i < 7 + lv * 2; i++) { const k = seg(n, .15 + i * .05, .8 + i * .03); if (k > 0 && k < 1) K.push(starPts(g.x + (R(i + 3) - .5) * 330 * S, g.y - (40 + 190 * R(i + 8)) * S + 50 * k, 17 * S * sin(PI * k), 4, .28, T * 2 + i)); } batch(c, K, LEMON, 2.8);
    }
  };

  // ═════════════════════════ 2. 어영담 「물살 뒤집기」
  function oar(c, x, y, a, s) { if (s < .05) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.beginPath(); c.rect(-5, -84, 10, 98); ink(c, 8); fill(c, WOOD3); shape(c, [[-7, 8], [-17, 30], [-16, 72], [-8, 82], [8, 82], [16, 72], [17, 30], [7, 8]], WOOD, 4); shape(c, [[-12, 32], [-11, 68], [-4, 74], [-4, 18]], WOOD3, 0); c.beginPath(); c.rect(-7, 4, 14, 8); ink(c, 5); fill(c, GOLD); c.restore(); }
  const eoD = {
    id: 'eoD', name: '물살 뒤집기', owner: '어영담', pre: .5, dur: 2.4, x: (t, e) => mix(e.x1 ?? 850, e.x0 ?? 110, seg(t, .5, 1.7)),
    under(c, t, e) {
      const S = wide(e), T = e.calm ? 0 : t, { x, y } = e.hero, hx = this.x(t, e), out = seg(t, 1.75, 2.35), g = (1 - inC(out)), y0 = e.y0 + 4, y1 = e.y1, rise = seg(t, .12, .5);
      for (let i = 0; i < 2; i++) { const k = seg(t, .1 + i * .18, .5 + i * .18); ring(c, x, y + 4, (30 + 120 * outC(k)) * S, (13 + 50 * outC(k)) * S, 10 * (1 - k) * (k > 0 ? 1 : 0), i ? GOLD : MINT); }
      if (t < .5) { const r = back(rise) * 46; if (r > 3) { const A = []; for (let i = 0; i <= 10; i++) A.push([e.x1 - r - 8 * sin(i * 2 + T * 14), mix(y0, y1, i / 10)]); shape(c, [...A, [e.x1 + r * 1.6, y1], [e.x1 + r * 1.6, y0]], FOAM, 3.5); } return; }
      if (g <= .02) return; const tail = min(e.x1 + 60, mix(hx + 330, e.x1 + 60, .35)) - 160 * inC(out), n = 16, edge = (d, o) => { const A = []; for (let i = 0; i <= n; i++) { const v = i / n, z = max(0, abs(v * 2 - 1) - .55) / .45; A.push([d + o * sin(v * 17 + T * 6) + (d > hx + 40 ? -min(130, (d - hx) * .5) * z * z : 0), mix(y0, y1, v)]); } return A; }, rim = (a, b, q) => { const A = [], m = 9; for (let i = 1; i < m; i++) A.push([mix(a[0], b[0], i / m), mix(a[1], b[1], i / m) + q * (i % 2 ? 7 : -4)]); return A; }, area = (A, B) => { B.reverse(); return [...A, ...rim(A[n], B[0], 1), ...B, ...rim(B[n], A[0], -1)]; };
      c.save(); c.globalAlpha *= min(1, g * 1.5); blob(c, area(edge(hx, 7), edge(tail, 17)), FOAM, 3.5); c.save(); c.translate(0, (y0 + y1) / 2); c.scale(1, .95); c.translate(0, -(y0 + y1) / 2); c.beginPath(); soft(c, area(edge(hx + 10, 7), edge(tail - 22, 15))); fill(c, SEA); c.beginPath(); soft(c, area(edge(hx + 8, 7), edge(mix(hx, tail, .45), 24))); fill(c, TEAL); c.restore();
      for (let j = 0; j < 13; j++) { const v = (j + .5) / 13, yy = mix(y0 + 6, y1 - 6, v), L = (90 + 150 * R(j)) * min(1, (tail - hx) / 240), a = hx + 24 + max(0, tail - hx - L - 60 - 110 * abs(v * 2 - 1)) * R(j + 7), P = []; if (L < 30) continue; for (let i = 0; i < 14; i++) { const u = i / 13; P.push([a + L * (1 - u), yy + 5 * sin(u * 9 + j * 2 + T * 8)]); } grain(c, P, bone(P, u => (j % 3 ? 3.4 : 6.5) * sin(PI * min(1, .08 + u * .9))), 0, 1, 0, 1, [FOAM, MINT, TEAL2, SKY][j % 4]); } c.restore(); // 뒤집힌 물살의 결
      for (let i = 0; i < 6; i++) { const wx = mix(e.x1 - 70, e.x0 + 60, (i + .4) / 6), wy = mix(y0 + 34, y1 - 30, (i * .618 + .2) % 1), t0 = .5 + 1.2 * (e.x1 - wx) / max(1, e.x1 - e.x0) + .12; whirl(c, wx, wy, (40 + 16 * R(i + 2)) * S, T * 6 + i, back(seg(t, t0, t0 + .25)) * (1 - inC(seg(t, 2.05, 2.38)))); }
    },
    over(c, t, e) {
      const S = wide(e), lv = lvOf(e), T = e.calm ? 0 : t, { x, y, h } = e.hero, hx = this.x(t, e), g = e.goal, pass = X0 => t - .5 - 1.2 * (e.x1 - X0) / max(1, e.x1 - e.x0), y0 = e.y0, y1 = e.y1;
      const o = life(t, .02, .78, .14, .2); if (o > 0) { const k = io(seg(t, .16, .56)), ox = x - mix(-30, 74, k), oy = y - 34 - 26 * sin(PI * (1 - k)); oar(c, ox, oy, mix(-.75, .8, k), .98 * S ** .5 * o); crown(c, ox - 24, y + 14, 40 * S, seg(t, .3, .7), 4, 8, TEAL); } // 큰 노로 물길을 확 젓는다
      // 배 위로 넘실: 물마루가 지난 배마다 밑에서 물결이 받쳐 올린다
      const M = [], M2 = []; for (const u of e.units) { const k = seg(pass(u.x), -.02, .5); if (k <= 0 || k >= 1) continue; const s = sin(PI * k), W = (u.h || 62) * .62; for (let i = 0; i < 6; i++) { const v = i / 2.5 - 1; M.push([u.x + v * W, u.y + 3 - 11 * s * (1 - v * v), (9 + 4 * R(i)) * s]); } M2.push(starPts(u.x + W * .7, u.y - (u.h || 62) * (.7 + .5 * k), 12 * s, 4, .28, 0)); } dots(c, M, SKY, 3); dots(c, M.map(p => [p[0] - 1, p[1] - p[2] * .25, p[2] * .74]), WHITE, 0); batch(c, M2, LEMON, 2.6);
      // 휩쓸린 적: 물보라와 어질어질 소용돌이
      for (const [i, f] of e.foes.entries()) { const n = pass(f.x); if (n < -.05 || n > .6) continue; if (i < 16) crown(c, f.x, f.y + 5, 32 * S, seg(n, -.03, .45), i * 5, 7); burst(c, f.x, f.y - (f.h || 60) * .45, 34 * S, seg(n, -.03, .1), 8, i, [MINT, WHITE]); }
      // 큰 물마루: 뒤에서 앞으로 겹겹이 말린 물결이 한 벽을 이룬다
      const up = back(seg(t, .14, .5)) * (1 - inC(seg(t, 1.68, 1.98))), N = 7; if (up > .04) {
        for (let j = 0; j < N; j++) { const v = j / (N - 1), yy = mix(y0 + 16, y1 + 4, v), H = (104 + 22 * v + 9 * sin(T * 11 + j * 1.9)) * S ** .5 * up, X0 = hx + 16 + 11 * sin(j * 2.3 + T * 5) + (j % 2 ? 13 : 0); curlWave(c, X0 + 30, yy, H, (76 + 12 * v) * S ** .3, T + j); }
        const B = []; for (let i = 0; i < 26; i++) { const q = (t * 3 + R(i)) % 1, yy = mix(y0, y1, R(i + 40)); B.push([hx - 34 - 60 * q * R(i + 3), yy - (96 * (1 - q) + 26) * up + 90 * q * q, (5 + 7 * R(i + 9)) * (1 - q * .7) * up]); } dots(c, B, FOAM, 2.6); // 물마루에서 튀는 방울
        for (let i = 0; i < 2 + lv; i++) { const q = (t * 1.5 + i / (2 + lv)) % 1, yy = mix(y0 + 60, y1 - 10, (i * .618 + .3) % 1); fish(c, hx + 70 - 120 * q, yy - 60 * up - sin(PI * q) * 66, 17 * S * min(1, sin(PI * q) * 2) * min(1, up), PI - mix(-1.1, 1.1, q), sin(T * 26 + i)); } // 물길을 아는 금빛 물고기
      }
      const n = pass(g.x); if (n > -.03 && n < .85) { pillar(c, g.x, g.y + 10, 150 * S, seg(n, 0, .8), T, [SEA, TEAL]); crown(c, g.x, g.y + 14, 84 * S, seg(n, 0, .6), 9, 11); burst(c, g.x, g.y - g.h * .45, 104 * S, seg(n, -.02, .16), 10, .2, [TEAL, GOLD, WHITE]); drops(c, g.x, g.y - 50, n, .8, 10 + 3 * lv, 380 * S, 520, 10 * S, 44); fish(c, g.x + 60 * seg(n, .1, .75) * S, g.y - g.h - 60 * sin(PI * seg(n, .1, .75)), 23 * S * min(1, 3 * sin(PI * seg(n, .1, .75))), mix(-1.1, 1.2, seg(n, .1, .75)), sin(T * 24)); }
      const z = t - 1.7; if (z > 0) for (let i = 0; i < 5; i++) { const yy = mix(y0 + 20, y1 - 4, i / 4); crown(c, e.x0 + 14 * (i % 2), yy, 62 * S, seg(z, .02 * i, .5 + .02 * i), i * 9, 9); mist(c, e.x0 + 20 + 40 * R(i) + 50 * z, yy + 4, 30, sin(PI * seg(z, .05, .66))); } // 끝에서 부서진다
    }
  };

  // ═════════════════════════ 3. 정운 「대장군전 한 방」
  // 쇠 날개 달린 통나무 화살. (x, y)는 쇠촉 끝, 왼쪽이 앞
  function log(c, x, y, s, a, cut = 0) {
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); if (cut) { c.beginPath(); c.rect(-20, -60, 20 + cut, 120); c.clip(); }
    for (const f of [-1, 1]) { shape(c, [[122, f * 10], [146, f * 37], [182, f * 37], [176, f * 10]], STEEL, 4); c.beginPath(); poly(c, [[150, f * 28], [150, f * 34], [180, f * 34], [179, f * 28]]); fill(c, f < 0 ? WHITE : IRON); }
    shape(c, [[28, -14], [190, -13], [194, 0], [190, 13], [28, 14]], WOOD, 4); c.fillStyle = WOOD3; c.fillRect(30, -11, 158, 7); c.fillStyle = WOOD2; c.fillRect(30, 7, 160, 6); c.beginPath(); c.moveTo(64, 1); c.lineTo(104, 2); c.moveTo(84, -3); c.lineTo(120, -2); ink(c, 2, WOOD2);
    shape(c, [[0, 0], [24, -15], [48, -16], [48, 16], [24, 15]], IRON, 4); c.beginPath(); poly(c, [[4, -1], [25, -12], [46, -13], [46, -5], [26, -4]]); fill(c, STEEL); c.beginPath(); for (const u of [52, 112]) c.rect(u, -16, 8, 32); ink(c, 5); fill(c, GOLD); shape(c, [[126, -2], [146, -6], [182, -6], [178, 2], [146, 3]], STEEL, 2.8); c.restore();
  }
  function wheel(c, x, y, r, a) { oval(c, x, y, r, r, WOOD2, 3.5); oval(c, x, y, r * .74, r * .74, WOOD3, 1.6); c.beginPath(); for (let i = 0; i < 3; i++) { const b = a + i * PI / 3; c.moveTo(x + cos(b) * r * .72, y + sin(b) * r * .72); c.lineTo(x - cos(b) * r * .72, y - sin(b) * r * .72); } ink(c, r * .2, WOOD2); dots(c, [[x, y, r * .24]], GOLD, 2.6); }
  const jeongunD = {
    id: 'jeongunD', name: '대장군전 한 방', owner: '정운', pre: .7, dur: 2.6, shot: .75, hitAt: .95,
    aim(e) { const S = wide(e), s = 1.72 * S ** .55, bx = e.hero.x + 4, by = e.hero.y + 14, m = spin(bx, by - 30 * s * .6, [[-57, 0]], .1, s)[0], tx = e.goal.x + 6, ty = e.goal.y - 26, a = atan2(m[1] - ty, m[0] - tx); return { S, s, bx, by, m, tx, ty, a }; },
    under(c, t, e) {
      const { S, m, tx, ty, a } = this.aim(e), g = e.goal, T = e.calm ? 0 : t, { x, y } = e.hero, k = seg(t, .75, .95), off = seg(t, 1.2, 1.85); veil(c, .26 * seg(t, 0, .3) * (1 - seg(t, .95, 1.5)));
      for (let i = 0; i < 2; i++) { const q = seg(t, .03 + i * .14, .4 + i * .14); ring(c, x, y + 14, (50 + 110 * outC(q)) * S, (20 + 44 * outC(q)) * S, 10 * (1 - q) * (q > 0 ? 1 : 0), i ? UN : GOLD); }
      if (t > .15 && t < .76) { const L = [], z = seg(t, .15, .3); for (let i = 0; i < 6; i++) { const u = (i + (e.calm ? .5 : (t * 2.6) % 1)) / 6, s = z * sin(PI * u) * S; if (s > .12) L.push(spin(mix(m[0] - 20, tx, u), mix(m[1], ty, u) + 32, [[-18, 0], [6, -15], [16, -15], [-3, 0], [16, 15], [6, 15]], a, s)); } batch(c, L, GOLD, 3); } // 날아갈 길
      if (k > 0 && off < 1) { const L = hypot(m[0] - tx, m[1] - ty) + 70 * S; c.save(); c.translate(m[0], m[1] + 32); c.rotate(a); wake(c, -20 - L * .5 * inC(off), -20 - L * k, 0, e.half * .95 * S ** .5, (1 - inC(off)) * min(1, k * 3), T, DEEP); c.restore(); } // 갈라진 물길
      const w = back(seg(t, .95, 1.12)) * (1 - inC(seg(t, 2, 2.5))); if (w > .04) { oval(c, g.x, g.y + 5, e.rx * 1.08 * w, e.ry * 1.02 * w, FOAM, 3.5); oval(c, g.x, g.y + 6, e.rx * .94 * w, e.ry * .86 * w, UN); oval(c, g.x, g.y + 8, e.rx * .66 * w, e.ry * .58 * w, BLUE); oval(c, g.x, g.y + 10, e.rx * .36 * w, e.ry * .3 * w, DEEP); const F = []; for (let i = 0; i < 20; i++) { const b = i / 20 * TAU; F.push([g.x + cos(b) * e.rx * 1.06 * w, g.y + 5 + sin(b) * e.ry * w, (7 + 4 * sin(i * 2.4 + T * 8)) * w]); } dots(c, F, WHITE, 2.8); }
      for (let i = 0; i < 4; i++) { const q = seg(t, .96 + i * .08, 1.5 + i * .1); ring(c, g.x, g.y + 5, e.rx * (.4 + 1.25 * outC(q)), e.ry * (.4 + 1.25 * outC(q)), 14 * (1 - q) * (q > 0 ? 1 : 0), [WHITE, GOLD, UN, FOAM][i]); }
    },
    over(c, t, e) {
      const A = this.aim(e), { S, s, bx, by, m, tx, ty, a } = A, lv = lvOf(e), g = e.goal, T = e.calm ? 0 : t, n = t - .75, H = t - .95, D = [cos(a + PI), sin(a + PI)];
      // 물벽: 화살이 지난 자리 양옆으로 솟는다. 뒤쪽 벽 먼저
      const wall = side => { if (n < 0 || n > .9) return; const L = hypot(m[0] - tx, m[1] - ty), z = ceil(L / 27), P = [], Q = [], F = []; for (let j = 0; j < z; j++) { const u = (j + .5) / z, k = seg(n, u * .2, u * .2 + .56); if (k <= 0 || k >= 1) continue; const px = mix(m[0], tx, u), py = mix(m[1], ty, u) + 32 + side * e.half * (.55 + .4 * outC(k)), h = (56 + 34 * R(j + side * 9 + 20)) * S * sin(PI * min(1, .22 + k * .8)), w = (17 + 9 * R(j + 50)) * S, f = q => [[px - w * q, py + 5], [px + 2, py - h * .5 * q], [px + (8 + 20 * k), py + side * 6 - h * q], [px + w * .8 * q, py - h * .36 * q], [px + w * q, py + 5]]; P.push(f(1)); Q.push(f(.56)); F.push([px + 18 * k, py - h * 1.12 + 34 * k * k, 6 * S * (1 - k)]); } for (const [l, col] of [[P, side < 0 ? UN : SEA], [Q, WHITE]]) { c.beginPath(); for (const p of l) soft(c, p); if (l === P) ink(c, 6.4); fill(c, col); } dots(c, F, FOAM, 2.5); };
      wall(-1);
      // 청동 총통: 불쑥 솟아 심지가 타고, 뒤로 확 밀린다
      const G = back(seg(t, .02, .24)) * (1 - inC(seg(t, 2.05, 2.4))), kick = n > 0 ? 40 * (n < .05 ? n / .05 : 1 - outC(seg(n, .05, .6))) : 0, sh = t < .75 && !e.calm ? 2 * sin(t * 70) * seg(t, .45, .75) : 0;
      if (G > .04) { const X0 = bx + kick + sh, q = s * G, cy = by - 30 * s * .6; crown(c, bx, by + 22, 60 * S, seg(t, .04, .5), 6, 9, UN); shape(c, [[-52, 6], [34, 4], [42, 16], [-46, 18]].map(p => [X0 + p[0] * q, by - 12 * q + p[1] * q * .9]), WOOD, 4);
        if (t < .75) log(c, ...spin(X0, cy, [[-57 - 28, 0]], .1, q)[0], .8 * q, .1, 34); gun(c, X0, cy, q, .1); const [fx, fy] = spin(X0, cy, [[-22, 0]], .1, q)[0]; c.save(); c.translate(fx, fy); c.scale(.92, 1); face(c, 15 * q, true); c.restore(); // 통에 새긴 도깨비
        for (const u of [-34, 20]) wheel(c, X0 + u * q, by + 4 * q, 13.5 * q, kick * .05);
        const f = seg(t, .1, .7); if (t < .76) { const f0 = spin(X0, cy, [[8, -11]], .1, q)[0], at = u => [f0[0] + 34 * u * q, f0[1] - (26 * sin(u * 2.4)) * q], P = []; for (let i = 0; i <= 8; i++) P.push(at(i / 8 * (1 - f))); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); ink(c, 8); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); ink(c, 3.6, WOOD3); const p = at(1 - f), r = (17 + 4 * sin(T * 50)) * G * S; if (t > .08) { shape(c, starPts(p[0], p[1], r * 1.3, 8, .5, T * 9), FIRE, 3); shape(c, starPts(p[0], p[1], r * .8, 8, .5, T * 9 + .3), LEMON, 0); const K = []; for (let i = 0; i < 9; i++) { const v = (t * 3.4 + R(i)) % 1, b = R(i + 20) * TAU; K.push([p[0] + cos(b) * 46 * v, p[1] + sin(b) * 34 * v - 16 * v, 5 * (1 - v)]); } dots(c, K, GOLD, 2); } } }
      // 발사: 큰 불길과 연기
      if (n >= -.01 && n < .95) { const K = []; for (let i = 0; i < 9; i++) { const k = seg(n, 0, .7 + .2 * R(i)); if (k < 1) K.push([m[0] + D[0] * (14 + 17 * i) * outC(k) * S, m[1] - (3 + 4 * i) * k * 2 + (i % 2 ? 20 : -20) * outC(k) * S, (25 - 1.5 * i) * S * sin(PI * min(1, .34 + k * .68))]); } dots(c, K, '#9FB2D4', 3); dots(c, K.map(p => [p[0] - p[2] * .14, p[1] - p[2] * .22, p[2] * .76]), WHITE, 0);
        const f = seg(n, -.01, .2); if (f > 0 && f < 1) { const l = 170 * S * (1 - inC(f)), w = 40 * S * (1 - f * .6), F = z => spin(m[0], m[1], [[8, -w * .5], [-l * .3, -w * 1.2], [-l * .46, -w * .5], [-l * .74, -w * .9], [-l, 0], [-l * .7, w * .8], [-l * .5, w * .45], [-l * .3, w * 1.2], [8, w * .5]].map(p => [p[0] * z, p[1] * z]), a); shape(c, F(1), FIRE, 4.5); shape(c, F(.74), GOLD, 0); shape(c, F(.46), WHITE, 0); }
        for (let i = 0; i < 2; i++) { const q = seg(n, i * .05, .32 + i * .06); hoop(c, m[0] + D[0] * (30 + 60 * i) * S, m[1] + D[1] * (30 + 60 * i) * S, 62 * S, q, i ? UN : GOLD, a); } }
      // 날아가는 통나무 화살과 바람 붓획
      const k = seg(t, .75, .95), far = seg(t, .95, 1.28), L = S ** .6; if (k > 0 && far < 1) { const hx = mix(m[0], tx, k), hy = mix(m[1], ty, k); for (let i = 0; i < 3; i++) { const o = [-24, 24, 0][i] * L, q = mix(0, .9, inC(far)), P = []; for (let j = 0; j < 12; j++) { const u = mix(q, k, j / 11); P.push([mix(m[0], tx, u) - D[1] * o, mix(m[1], ty, u) + D[0] * o]); } if (hypot(P[11][0] - P[0][0], P[11][1] - P[0][1]) > 24) brush(c, P, u => (1 + [8, 8, 17][i] * u) * L * (1 - inC(far)), { col: [UN, UN, GOLD][i], lite: [WHITE, WHITE, LEMON][i], dry: 16, seed: i * 3 }); } if (H < 0) { log(c, hx, hy, 1.02 * L, a, max(8, hypot(hx - m[0], hy - m[1]) / (1.02 * L))); gust(c, hx - 6, hy, 44 * S, 17 * S, .2 + .4 * k, WHITE, null); } }
      if (H >= -.01) {
        // 바다에 꽂혀 부르르 떠는 통나무. 적장 앞쪽에 선다
        const z = 1 - inC(seg(t, 2.1, 2.45)), lx = g.x + e.rx * .52, ly = g.y + e.ry * .4; if (H > .06 && z > .03) { c.save(); c.beginPath(); c.rect(lx - 300, ly - 400, 600, 400); c.clip(); log(c, lx - 30 * L, ly + 34 * L + 160 * (1 - z), .92 * L, -.98 + (e.calm ? 0 : .09 * sin(H * 44) * (1 - seg(H, .06, .7)))); c.restore(); const F = []; for (let i = 0; i < 7; i++) { const u = i / 3 - 1; F.push([lx + 4 + u * 34 * L, ly + 2 + 3 * sin(i * 2 + T * 9), (10 - 3 * abs(u)) * L * z]); } dots(c, F, WHITE, 2.8); }
        pillar(c, g.x - 14 * S, g.y + 12, 200 * S, seg(H, 0, .85), T, [UN, BLUE]); crown(c, g.x, g.y + 18, e.rx * .86, seg(H, 0, .66), 3, 13, UN); shellBoom(c, g.x, g.y, 1.7 * S, H, .7, 31);
        for (let i = 0; i < 2 + lv; i++) gust(c, g.x - (60 + 62 * i) * S * outC(seg(H, i * .04, .5 + i * .03)), g.y - 34, (74 + 16 * i) * S, 32 * S, seg(H, i * .04, .46 + i * .05), [UN, GOLD, BLUE, SKY, GOLD][i], [WHITE, LEMON, SKY, WHITE, LEMON][i]);
        burst(c, g.x, g.y - 36 * S, 158 * S, seg(H, -.01, .2), 11, .16, [UN, GOLD, WHITE]); slivers(c, g.x, g.y - 30, H, .85, 16 + 5 * lv, 460 * S, 1.6 * S, 11, [WOOD3, GOLD, STEEL]); const q = seg(H, .01, .8), K = []; if (q > 0 && q < 1) for (let i = 0; i < 12 + 3 * lv; i++) { const p = fly(g.x, g.y - 40, q * .7, i + 40, 400 * S, 460, 900); K.push([p[0], p[1], 8 * S * seg(q, .03, .12) * (1 - q * q)]); } studs(c, K); drops(c, g.x, g.y - 40, H, .9, 12 + 4 * lv, 430 * S, 560, 11 * S, 70);
        roar(c, g.x - 30 * S, g.y - g.h * .7 - 70 * S * outC(seg(H, .2, .7)), 62 * S, seg(H, .22, .85));
      }
      wall(1);
    }
  };

  // ═════════════════════════ 4. 권준 「우는살 신호」
  // 우는살: 화살촉 자리에 구멍 뚫린 둥근 소리통. (x, y)는 소리통 가운데
  function whistle(c, x, y, a, s, t) {
    if (s < .06) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); arrows(c, [[8, 0, 0, 1.25, 66]], LEAF, 3, true); plume(c, -62, 0, 40, PI - .35 + .1 * sin(t * 12), .9); plume(c, -62, 0, 36, PI + .4 + .1 * sin(t * 12 + 1), .9);
    shape(c, [[14, -6], [33, 0], [14, 6]], STEEL, 3); blob(c, [[-16, 0], [-8, -14], [8, -14], [20, 0], [8, 14], [-8, 14]], AMBER, 3.6); c.beginPath(); soft(c, [[-10, -3], [-4, -11], [8, -10], [12, -3], [0, -6]]); fill(c, LEMON); c.beginPath(); c.moveTo(-9, 4); c.lineTo(9, 4); ink(c, 4.5); c.beginPath(); c.moveTo(-3, -13); c.quadraticCurveTo(1, 0, -3, 13); ink(c, 2.4, PUR); c.beginPath(); c.rect(-20, -6, 6, 12); ink(c, 5); fill(c, PUR); c.restore();
  }
  const gwonjunD = {
    id: 'gwonjunD', name: '우는살 신호', owner: '권준', pre: .5, dur: 2.8, sign: .8, VOL: [1.2, 1.42, 1.64, 1.86], FLY: .4,
    top: e => [e.goal.x, max(64, e.goal.y - e.goal.h * 1.05 - 34)],
    under(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, g = e.goal, T = e.calm ? 0 : t; veil(c, .28 * seg(t, 0, .35) * (1 - seg(t, 1.9, 2.4)), '#2A2066'); fan(c, x + 12, y - h * .5, 172 * S, back(seg(t, .04, .46)) * (1 - inC(seg(t, 2.1, 2.5))), 7 + 2 * lv, T);
      for (let i = 0; i < 5; i++) { const k = seg(t, .8 + i * .1, 1.5 + i * .12); ring(c, g.x, g.y + 5, (30 + 330 * outC(k)) * S, (13 + 140 * outC(k)) * S, 12 * (1 - k) * (k > 0 ? 1 : 0), [WHITE, PUR, LEAF3, LILAC, GOLD][i]); } // 바다 위로 번지는 신호
      for (const u of e.units) { const k = life(t, .86, 2.05, .16, .24); if (k > .03) ring(c, u.x, u.y + 3, (u.h || 62) * .52 * k, (u.h || 62) * .2 * k, 5 * min(1, k), LEAF3); }
      for (const v of this.VOL) { const n = seg(t, v, v + .5); if (n > 0 && n < 1) for (const f of e.foes.slice(0, 24)) ring(c, f.x, f.y + 4, 14 + 34 * outC(n), 6 + 14 * outC(n), 5 * (1 - n), FOAM); }
    },
    over(c, t, e) {
      const S = wide(e), lv = lvOf(e), { x, y, h } = e.hero, g = e.goal, T = e.calm ? 0 : t, [gx, gy] = this.top(e), sx = x - 34, sy = y - h * .62, U = e.units.length ? e.units : [e.hero], E = e.foes.slice(0, 24);
      // 하늘로 겨눈 각궁, .5에 튕긴다
      const b = life(t, .04, .92, .14, .2), pull = back(seg(t, .1, .42)); if (b > .03) { bow(c, sx, sy, 1.12 * S * b, t < .5 ? 40 * pull : 7 * sin(T * 95) * (1 - seg(t, .5, .7)), .5); if (t < .5) { const d = 30 * S * (1 - pull); whistle(c, sx - cos(.5) * (32 * S + d - 20), sy - sin(.5) * (32 * S + d - 20), PI + .5, 1.05 * S * b, T); const q = seg(t, .24, .48); shape(c, starPts(sx - 54 * S, sy - 30 * S, 30 * S * q, 4, .26, T * 3), LILAC, 3.2); shape(c, starPts(sx - 54 * S, sy - 30 * S, 17 * S * q, 4, .32, T * 3), WHITE, 0); } }
      burst(c, sx - 40 * S, sy - 22 * S, 66 * S, seg(t, .49, .64), 9, .2, [PUR, LEAF3, WHITE]);
      // 휘이익 날아가 적장 머리 위에 멈춘 우는살. 꽁무니에 구불구불 소리 꼬리
      const k = seg(t, .5, .8), at = u => [mix(sx - 30, gx, u), mix(sy - 16, gy, u) - sin(u * PI) * (90 + .1 * abs(sx - gx))], off = seg(t, .82, 1.1);
      if (k > 0 && off < 1) for (const s of [0, PI]) { const P = [], q0 = max(k - .75, .9 * inC(off)); for (let i = 0; i < 44; i++) { const u = mix(q0, k, i / 43), p = at(u); P.push([p[0], p[1] + sin(u * 26 + s) * 17 * S * (1 - i / 43 * .6)]); } brush(c, P, u => (1 + 6.5 * u) * S * (1 - inC(off)), { col: s ? LEAF3 : LILAC, lite: WHITE, dry: 0, lw: 2.8 }); }
      const hold = t < .5 ? 0 : 1 - inC(seg(t, 1.9, 2.2)); if (k > 0 && hold > .03) { const p = at(k), q = at(min(1, k + .02)), p0 = at(max(0, k - .02)), z = back(seg(t, .8, .95)); whistle(c, p[0], p[1] + (k >= 1 ? 3 * sin(T * 26) * (1 - seg(t, .8, 1.5)) : 0), k < 1 ? atan2(q[1] - p0[1], q[0] - p0[0]) : mix(2.2, PI / 2 + .25, z), 1.15 * S * hold * (1 + .35 * (z - seg(t, .95, 1.2)) * (t > .8 ? 1 : 0)), T); }
      burst(c, gx, gy, 104 * S, seg(t, .79, .97), 10, .1, [PUR, LEAF3, WHITE]);
      for (let i = 0; i < 6; i++) { const q = seg(t, .8 + i * .12, 1.36 + i * .13), r = (24 + 150 * outC(q)) * S; if (q > 0 && q < 1) ring(c, gx, gy, r, r * .82, 13 * (1 - q), [WHITE, PUR, LEAF3, GOLD, LILAC, LEAF][i]); } // 둥근 소리 물결
      // 신호를 받은 배마다 화살을 쏜다. 네 번, 한 번에 온 적진으로
      const aim = (v, j) => { const f = E[j], big = j >= E.length, m = j - E.length, p = big ? [g.x + (m - 1.5) * 24 * S, g.y - g.h * .3 + (m % 2) * 16] : [f.x + (R(j + v * 7) - .5) * 20, f.y - (f.h || 60) * .3]; return p; }, N = E.length + 4;
      const now = this.VOL.map((v, i) => [t - v, i]).filter(p => p[0] > -.42 && p[0] < .5), A = [], Z = []; for (const [n, v] of now) {
        for (let j = 0; j < N; j++) { const u0 = U[(j * 5 + v * 3) % U.length], a = [u0.x - 16, u0.y - (u0.h || 62) * .62], d = aim(v, j), lag = .11 * R(j + v * 11), k = seg(n, -.4 + lag, 0), H = 120 + .16 * abs(a[0] - d[0]) + 130 * (R(j * 3 + v) - .35), P = u => [mix(a[0], d[0], u), mix(a[1], d[1], u) - sin(u * PI) * H]; if (k <= 0) continue;
          if (k < 1) { const p = P(k), q = P(max(0, k - .03)), b0 = P(max(0, k - .2)), an = atan2(p[1] - q[1], p[0] - q[0]); A.push([p[0], p[1], an, .82 * S ** .5, 44]); const nx = -sin(an) * 4, ny = cos(an) * 4; Z.push([[b0[0], b0[1]], [p[0] + nx, p[1] + ny], [p[0] - nx, p[1] - ny]]); }
          else if (n < .46) { const g1 = 1 - inC(seg(n, .22, .46)); A.push([d[0], d[1] + 14, 2.25 + .12 * sin(T * 50) * (1 - seg(n, 0, .2)), .74 * S ** .5 * g1, 40]); } }
        for (const u of U.slice(0, 12)) burst(c, u.x - 18, u.y - (u.h || 62) * .62, 27 * S, seg(n, -.41, -.27), 8, v, [LEAF3, WHITE]); }
      batch(c, Z, LILAC, 2); arrows(c, A, PUR, 2.4);
      for (const [n, v] of now) { if (n < 0) continue; const last = v === 3, w = last ? 1.35 : 1, F = [], K = []; E.forEach((f, j) => { const [px, py] = aim(v, j); if (n < .13) { const r = 30 * S * w * (1 - inC(n / .13)); F.push(starPts(px, py, r, 8, .5, j)); K.push(starPts(px, py, r * .55, 8, .5, j)); } }); batch(c, F, v % 2 ? LEAF3 : LILAC, 3.2); batch(c, K, WHITE, 0); const q = seg(n, 0, .42), D = []; if (q < 1) E.forEach((f, j) => { for (let i = 0; i < 3; i++) { const p = fly(f.x, f.y - 14, q * .42, j * 7 + i + v, 170, 260, 900); D.push([p[0], p[1], 5.5 * S * min(1, q * 9) * (1 - q)]); } }); dots(c, D, FOAM, 2.3);
        burst(c, g.x, g.y - g.h * .45, (74 + 14 * v) * S, seg(n, -.01, .16), 9, v * .4, [v % 2 ? LEAF : PUR, v % 2 ? LEAF3 : LILAC, WHITE]); crown(c, g.x, g.y + 9, (46 + 13 * v) * S, seg(n, 0, .5), v * 9, 9, last ? PUR : SEA); slivers(c, g.x, g.y - 34, n, .45, 5 + lv, 280 * S, S, v * 13, [LILAC, LEAF3, GOLD]); }
      // 마지막 한 차례: 공작 깃 물결
      const l = t - 1.86; if (l > 0) { for (let i = 0; i < 3; i++) { const q = seg(l, i * .07, .5 + i * .1); ring(c, g.x, g.y - 20, (44 + 170 * outC(q)) * S, (30 + 90 * outC(q)) * S, 13 * (1 - q) * (q > 0 ? 1 : 0), [WHITE, LEAF3, PUR][i]); } feathers(c, g.x, g.y - 50, l - .02, .85, 6 + 2 * lv, 74 * S, 21, 185 * S); drops(c, g.x, g.y - 30, l, .7, 10 + 3 * lv, 360 * S, 460, 9 * S, 33); }
    }
  };

  const safe = o => { for (const k of ['under', 'over']) { const f = o[k]; o[k] = (c, t, e) => { c.save(); try { f.call(o, c, t, full(e || {})); } finally { c.restore(); } }; } return o; }; // 빠진 값을 채우고, 선 굵기와 투명도가 밖으로 새지 않게 한다
  [yiD, eoD, jeongunD, gwonjunD].forEach(safe);
  return { yiD, eoD, jeongunD, gwonjunD };
})();
