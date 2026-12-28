// 조선 장수 네 명(어영담·나대용·권율·사명대사)의 기본 공격과 보통 스킬 이펙트. 약속: contract.md 5장, 7장
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 조선군은 왼쪽으로 친다.
//  - hit.*는 t=0이 맞는 순간. 권율(gwon)만 t=0.3에 맞는다.
//  - eo1.head(t), samyeong1.head(t) = 파도와 염주의 앞머리(0~1). 화면 x = hero.x - 34 - head * reach
const FXH2 = (() => {
  const { slash, layers, zap, crumbs, scar, PUFFS } = FXH.kit; // 베기 도우미는 fx_hero.js 것을 쓴다(먼저 읽혀 있어야 한다)
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', DEEP = '#142A6B', SKY = '#8CEAF4', SEA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF',
    GOLD = '#FFC42E', LEMON = '#FFF0A0', ORANGE = '#FF9A3D', FIRE = '#FF7A1F', TEAL = '#17A398', TEAL2 = '#0E6F78', TEAL3 = '#5FE0CF',
    DUST = '#F3DDB0', DUST2 = '#D2A763', WOOD = '#B4713A', WOOD2 = '#7E4A25', WOOD3 = '#E0A765', IRON = '#6B7488', IRON2 = '#A9AFBD', PAPER = '#F7E3B0', MUK = '#232B4D', BEAD = '#8A4B26', BEAD2 = '#5E2F18', BEAD3 = '#C9824A';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, abs = Math.abs;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k;
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const life = (t, a, b, i = .15, o = .25) => t < a || t > b ? 0 : min(back(seg(t, a, a + i)), 1 - inC(seg(t, b - o, b)));
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  // ───────────────────────── 그리기 도우미 (game/fx_joseon.js에서 옮겨 적음)
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const oval = (c, x, y, rx, ry, col, w = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, 0), max(ry, 0), 0, 0, TAU); if (w) ink(c, w * 2); if (col) fill(c, col); };
  const batch = (c, list, col, w = 3) => { if (!list.length) return; c.beginPath(); for (const p of list) poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const dots = (c, list, col, w = 2.5) => { if (!list.length) return; for (const [d, s] of w ? [[w, INK], [0, col]] : [[0, col]]) { c.beginPath(); for (const [x, y, r] of list) if (r > .6) { c.moveTo(x + r + d, y); c.arc(x, y, r + d, 0, TAU); } fill(c, s); } };
  const spin = (x, y, pts, a, s = 1) => { const C = cos(a) * s, S = sin(a) * s; return pts.map(p => [x + p[0] * C - p[1] * S, y + p[0] * S + p[1] * C]); };
  const starPts = (x, y, r, n, inner, rot = 0, sq = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * inner : r; o.push([x + cos(a) * q, y + sin(a) * q * sq]); } return o; };
  const curl = (c, x, y, r, d, a0 = 0, turns = 1.35) => { for (let i = 0; i <= 14; i++) { const u = i / 14, a = a0 + d * u * turns * TAU, q = r * (1 - u * .82); i ? c.lineTo(x + cos(a) * q, y + sin(a) * q) : c.moveTo(x + cos(a) * q, y + sin(a) * q); } };
  // 붓획: 뼈대 → 바깥 모양 → 안쪽 결
  function bone(P, w) { const n = P.length, N = []; for (let i = 0; i < n; i++) { const a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; N.push([-dy / l, dx / l, max(0, w(i / (n - 1)))]); } return N; }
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
    const n = P.length, a = Math.round(u0 * (n - 1)), b = Math.round(u1 * (n - 1)); if (b - a < 2) return; const A = [], B = [];
    for (let i = a; i <= b; i++) { const v = (i - a) / (b - a), t = min(1, sin(v * PI) * 1.8), h = N[i][2]; A.push([P[i][0] + N[i][0] * h * (off + hw * t), P[i][1] + N[i][1] * h * (off + hw * t)]); B.push([P[i][0] + N[i][0] * h * (off - hw * t), P[i][1] + N[i][1] * h * (off - hw * t)]); }
    c.beginPath(); poly(c, A.concat(B.reverse())); fill(c, col);
  }
  function brush(c, P, w, o) {
    if (P.length < 2) return; const N = bone(P, w), m = N[P.length >> 1], s = o.side || (m[1] > 0 ? -1 : 1), sd = o.seed || 0;
    c.beginPath(); strokePath(c, P, N, o.dry === undefined ? 16 : o.dry, sd, o.cap); if (o.lw !== 0) ink(c, (o.lw || 3.5) * 2); fill(c, o.col);
    if (o.shade) grain(c, P, N, -s * .62, .3, .03, .97, o.shade);
    if (o.lite) { grain(c, P, N, s * .45, .16, .1, .93, o.lite); if (o.fine !== false) grain(c, P, N, s * .02, .055, .02, .55, o.lite); }
  }
  const LOBE = [[-.82, .16, .46], [-.3, -.3, .6], [.38, -.34, .56], [.88, .14, .42], [.05, .24, .64], [1.32, .34, .22], [1.62, .42, .11]], PUFF = LOBE.slice(0, 5);
  function cloud(c, x, y, r, o = {}) {
    if (r < 2) return; const f = o.flip ? -1 : 1, lw = o.lw || min(3.5, 1.5 + r * .1), L = o.lobes || LOBE;
    dots(c, L.map(l => [x + l[0] * r * f, y + l[1] * r, l[2] * r]), o.shade || SKY, lw);
    dots(c, L.map(l => [x + (l[0] * .92 - .06) * r * f, y + (l[1] - .1) * r, l[2] * r * .8]), o.col || WHITE, 0);
    if (r > 9 && o.line !== null) { c.beginPath(); curl(c, x - .2 * r * f, y - .06 * r, r * .5, f, f > 0 ? PI * .35 : PI * .65, 1.5); ink(c, max(2, r * .1), o.line || BLUE); }
  }
  const fly = (x, y, t, i, v, up, g = 620) => { const a = R(i) * TAU, q = v * (.45 + .55 * R(i + 50)); return [x + cos(a) * q * t, y + sin(a) * q * .45 * t - up * (.5 + .5 * R(i + 90)) * t + g * t * t / 2]; };
  const ring = (c, x, y, rx, ry, w, col) => { if (rx < 2 || w < .5) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + 6); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w, col); };
  const word = (c, s, x, y, size, col, rot = 0) => { if (size < 4) return; c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px Jua,"Malgun Gothic",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .19; c.strokeStyle = INK; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  function fish(c, x, y, s, a, wag, col = GOLD) {
    if (s < 2) return; c.save(); c.translate(x, y); c.rotate(a); if (cos(a) < 0) c.scale(1, -1);
    c.beginPath(); c.moveTo(-s * .7, 0); c.lineTo(-s * 1.35, -s * .5 + wag * s * .3); c.lineTo(-s * 1.15, wag * s * .3); c.lineTo(-s * 1.35, s * .5 + wag * s * .3); c.closePath();
    c.moveTo(-s * .25, -s * .3); c.lineTo(-s * .1, -s * .78); c.lineTo(s * .35, -s * .34); c.closePath(); // 등지느러미
    c.moveTo(s, 0); c.quadraticCurveTo(s * .2, s * .85, -s * .8, 0); c.quadraticCurveTo(s * .2, -s * .85, s, 0); ink(c, 6); fill(c, col);
    c.beginPath(); c.moveTo(s * .85, s * .1); c.quadraticCurveTo(s * .1, s * .8, -s * .6, s * .08); c.closePath(); fill(c, LEMON);
    if (s > 14) { c.beginPath(); for (const u of [.18, -.12, -.4]) { c.moveTo(s * u, -s * .24 * (1 + u)); c.quadraticCurveTo(s * (u - .16), 0, s * u, s * .24 * (1 + u)); } ink(c, 2, '#D98E1F'); } // 비늘
    dots(c, [[s * .5, -s * .1, max(2, s * .13)]], INK, 0); c.restore();
  }
  // 여러 겹으로 된 뾰족 번쩍: 때린 순간 가장 크다
  const burst = (c, x, y, r, n, rot, cols, sq = 1) => cols.forEach((col, i) => shape(c, starPts(x, y, r * [1, .68, .38][i], n, .5, rot + i * .16, sq), col, i ? 0 : 4));
  // 바깥으로 뻗는 속도선
  const rays = (c, x, y, r0, r1, n, w, rot, col, sq = 1, lw = 2.5) => { const l = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, q = r1 * (.75 + .5 * R(i + 31)); l.push([[x + cos(a - w) * r0, y + sin(a - w) * r0 * sq], [x + cos(a) * q, y + sin(a) * q * sq], [x + cos(a + w) * r0, y + sin(a + w) * r0 * sq]]); } batch(c, l, col, lw); };
  const NAIL = [[-4.5, -13], [4.5, -13], [4.5, -9], [2.2, -9], [0, 14], [-2.2, -9], [-4.5, -9]], PLANK = [[-13, -6], [11, -7], [14, 5], [-11, 6]];

  // ───────────────────────── 1. 어영담 기본 공격: 노로 미는 물살
  function oar(c, x, y, s, a) { // 도안의 큰 노. (x, y)는 쥔 손, a는 기운 각도(음수가 왼쪽)
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.beginPath(); c.rect(-5, -62, 10, 92); ink(c, 8); fill(c, WOOD);
    c.beginPath(); c.moveTo(-5, -56); c.quadraticCurveTo(-19, -72, -19, -104); c.quadraticCurveTo(-18, -124, 0, -125); c.quadraticCurveTo(18, -124, 19, -104); c.quadraticCurveTo(19, -72, 5, -56); c.closePath(); ink(c, 8); fill(c, WOOD); c.beginPath(); c.moveTo(-3, -62); c.quadraticCurveTo(-13, -78, -13, -104); c.quadraticCurveTo(-12, -118, -2, -119); c.lineTo(-2, -62); c.closePath(); fill(c, WOOD3); c.restore();
  }
  const EO = ['#0B5C78', SEA, WHITE, SKY]; // 깊은 물빛 꼬리, 물빛 결, 흰 물마루
  const hitEo = {
    dur: .72, draw(c, t, a) {
      const big = a.n === 2, lv = cl(a.lv || 1, 1, 3), q = big ? 1.3 : 1, z = (a.h / 82) * (.94 + .13 * lv), { x, y, tx, ty } = a, n = a.n || 0, len = max(a.len, 90), cy = y - 34 * z;
      const o = { x: x + 4 - 16 * outC(seg(t, 0, .3)), y: cy - 4, rx: len * (.95 + .04 * lv), ry: (52 + 5 * lv) * q, w: (30 + 3 * lv) * q };
      scar(c, tx, ty + 5, (34 + 6 * lv) * q, t, true); layers(c, o, n, t, lv, EO); slash(c, o, n, t, EO);
      const k = seg(t, .05, .42); if (k > 0 && k < 1) { const L = [], s = n === 1 ? 1 : -1; for (let i = 0; i < 4; i++) { const g = (n === 1 ? 1.26 : -1.16) * PI - s * i * .24, r = 1 + (.05 + .2 * R(i + n)) * outC(k); L.push([o.x + cos(g) * o.rx * r, o.y + sin(g) * o.ry * r + 46 * k * k, (8.5 - 1.6 * i) * q * (1 - k * k)]); } dots(c, L, FOAM, 2.8); } // 물마루에서 떨어지는 물방울(큰 것에서 작은 것으로)
      const g0 = n === 1 ? -2.3 : .75, g1 = n === 1 ? .35 : -1.95; oar(c, x - 8 * z, cy + 2, .78 * z * life(t, -.06, .28, .03, .12), mix(g0, g1, outC(seg(t, -.05, .07))));
      crumbs(c, tx, ty, (23 + 2 * lv) * q, t, { col: SEA, col2: FOAM, puff: PUFFS(true), n: 3 + lv, sd: n * 9 + 2, v: 60 * q });
      for (let i = 0; i < (big ? 2 : 1) + (lv > 2 ? 1 : 0); i++) { const u = seg(t, .02 + i * .06, .5 + i * .06); if (u <= 0 || u >= 1) continue; const L = len * (.98 - i * .24) + 14, H = (78 + 20 * (i % 2)) * z; fish(c, x - 22 - L * u, y - 20 - sin(u * PI) * H, 21 * z * min(1, u * 7) * (1 - inC(seg(u, .86, 1)) * .8), Math.atan2(-cos(u * PI) * PI * H, -L), a.calm ? 0 : sin(t * 34 + i), i === 1 ? ORANGE : GOLD); } // 금빛 물고기
      zap(c, tx - 4, ty - 32, (30 + 4 * lv) * q, t, SKY);
    }
  };

  // 왼쪽으로 말리는 물마루 하나. (x, y)는 물결 앞 밑동, w는 너비, h는 키
  function curlWave(c, x, y, h, w, t) {
    const m = p => [x + p[0] * w, y - p[1] * h], q = (...p) => c.quadraticCurveTo(...m(p.slice(0, 2)), ...m(p.slice(2)));
    c.beginPath(); c.moveTo(...m([1.5, 0])); q(1.15, .5, .62, .92); q(.2, 1.2, -.3, .96); q(-.62, .8, -.5, .46); q(-.3, .7, .02, .6); q(.24, .48, .1, .22); q(.02, .06, -.2, 0); c.closePath(); ink(c, 8); fill(c, TEAL);
    c.beginPath(); c.moveTo(...m([1.4, .01])); q(1.0, .4, .6, .72); q(.42, .84, .24, .84); q(.5, .5, .3, .2); q(.24, .06, .1, .01); c.closePath(); fill(c, TEAL2);
    c.beginPath(); c.moveTo(...m([1.02, .5])); q(.6, .96, .3, 1.02); q(-.1, 1.1, -.34, .92); q(-.6, .76, -.5, .46); q(-.34, .78, 0, .8); q(.5, .82, 1.02, .5); c.closePath(); fill(c, FOAM);
    dots(c, [[-.5, .5, .12], [-.62, .7, .1], [-.36, 1.0, .11], [-.02, 1.1, .09], [-.66, .34, .07], [-.24, .05, .1], [-.02, .03, .12], [.2, .02, .1]].map((p, i) => [...m(p), p[2] * h * (1 + .15 * sin(t * 18 + i * 2))]), WHITE, 2.8);
  }

  // ───────────────────────── 2. 나대용 기본 공격: 망치 쾅
  const hitNa = {
    dur: .7, draw(c, t, a) {
      const big = a.n === 2, z = a.h / 82 * (.92 + .14 * a.lv) * (big ? 1.62 : 1), x = mix(a.x, a.tx, big ? .72 : .66), y = a.y + 6, zf = z * (big ? .74 : 1), fade = 1 - inC(seg(t, .42, .7));
      if (t < -.02) return; const T = max(t, 0) + .07;
      // 갈라진 바닥: 들쭉날쭉한 금 + 바깥 고리
      const g = back(seg(t, -.02, .08)) * fade; if (g > .03) {
        const L = [], n = 9 + a.lv; for (let i = 0; i < n; i++) { const an = i / n * TAU + .2, C = cos(an), S = sin(an) * .4, r = (52 + 28 * R(i + 3)) * zf * g, p = (u, v) => [x + C * r * u - S * 2.4 * v, y + S * r * u + C * v]; L.push([p(.1, 5 * z), p(.46, 1 + 5 * z), p(.62, 6 * z), p(1, 0), p(.66, -1), p(.5, -5 * z), p(.1, -5 * z)]); }
        batch(c, L, a.sea ? NAVY : '#6B4A34', 2.5); oval(c, x, y, 27 * zf * g, 11 * zf * g, a.sea ? DEEP : '#4C3226', 0);
        const S = [], D = []; for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + .3, r = 40 * zf * g, w = 9.5 * zf * g, dx = cos(an) * 21 * zf * g, hh = (17 + 13 * R(i + 9)) * zf * g * (sin(an) > .3 ? .7 : 1), px = x + cos(an) * r, py = y + sin(an) * r * .44; S.push([[px - w, py + 4], [px - w * .85 + dx, py - hh * .75], [px - w * .35 + dx * 1.15, py - hh * 1.25], [px + dx, py - hh * .7], [px + w * .55 + dx * 1.2, py - hh * 1.1], [px + w * .9 + dx, py - hh * .5], [px + w, py + 4]]); } S.sort((p, q) => p[0][1] - q[0][1]); batch(c, S, WOOD3, 3); for (const p of S) D.push([p[6], p[5], p[4], p[3], [mix(p[0][0], p[6][0], .5), p[0][1]]]); batch(c, D, WOOD, 0); // 쪼개져 들린 널빤지
      }
      for (let i = 0; i < (big ? 3 : 2); i++) { const q = seg(t, i * .07, .4 + i * .08); ring(c, x, y, (38 + 66 * outC(q)) * zf, (15 + 27 * outC(q)) * zf, 12 * zf * (1 - q) * (q > 0 ? 1 : 0), i % 2 ? GOLD : DUST); }
      for (let i = 0; i < 4 + a.lv; i++) { const s = i % 2 ? 1 : -1, q = seg(t, .03 + i * .015, .5 + i * .03); if (q > 0 && q < 1) cloud(c, x + s * (30 + (34 + 9 * i) * outC(q)) * z, y - 6 - 16 * q * z - (i >> 1) * 5, (9 + 6 * R(i)) * z * sin(PI * min(1, .24 + q * .76)), { col: '#FFF3D9', shade: DUST2, line: null, lobes: PUFF, flip: s < 0 }); }
      // 별 충격
      const b = seg(t, -.02, .24); if (b > 0 && b < 1) { const r = 58 * z * back(min(1, b * 3.4)) * (1 - inC(b)); rays(c, x, y - 24 * z, r * .7, r * 1.7, 12, .075, .1, WHITE, .86); burst(c, x, y - 24 * z, r, 8, -PI / 2, [GOLD, LEMON, WHITE]); }
      // 큰 나무망치 잔상
      const hm = life(t, -.05, .26, .05, .12); if (hm > .05) { c.save(); c.translate(x + 58 * z, y - 36 * z); c.rotate(-(1 - outC(seg(t, -.05, .02))) * -1.1); c.scale(z * hm * .74, z * hm * .74); mallet(c); c.restore(); }
      // 나무 조각과 쇠못
      const A = [], B = [], N = [], n = 10 + a.lv * 5 + (big ? 6 : 0); for (let i = 0; i < n; i++) { const p = fly(x, y - 12, T, i + a.n * 60, 300 * z ** .6, 430 * z ** .6, 1150), s = (1 - inC(seg(t, .34, .68))) * z ** .5 * (.75 + .5 * R(i + 2)); if (s > .05) [A, B, N][i % 3].push(spin(p[0], min(p[1], y + 14), i % 3 === 2 ? NAIL : PLANK, i * 1.7 + T * (9 + i % 5) * (i % 2 ? 1 : -1), s)); } batch(c, A, WOOD3, 2.6); batch(c, B, WOOD, 2.6); batch(c, N, IRON2, 2.6);
      const sp = []; for (let i = 0; i < 4 + a.lv * 2; i++) { const p = fly(x, y - 26 * z, T, i + 300, 420, 240, 500), s = 9 * z ** .5 * (1 - seg(t, .2, .5)); if (s > 1) sp.push(starPts(p[0], p[1], s, 4, .36, T * 6 + i)); } batch(c, sp, LEMON, 2.2);
      if (big) { const w = (s, t0, dx, dy, col, r) => { const g = life(t, t0, .69, .07, .14); if (g) word(c, s, x + dx * z, y - dy * z, 43 * z ** .7 * g, col, a.calm ? r : r + .08 * sin((t - t0) * 40) * (1 - seg(t, t0, t0 + .25))); }; w('뚝!', 0, -44, 84, WHITE, -.16); w('딱!', .11, 32, 104, GOLD, .12); }
    }
  };
  // 도안의 나무망치: 갈색 통에 금빛 테 두 줄. 원점이 손잡이 끝, 머리는 왼쪽
  function mallet(c) {
    c.beginPath(); c.rect(-84, -6, 100, 12); ink(c, 8); fill(c, WOOD3); c.fillStyle = WOOD; c.fillRect(-84, 1, 100, 5);
    c.beginPath(); c.moveTo(-106, -40); c.quadraticCurveTo(-78, -48, -50, -40); c.quadraticCurveTo(-42, 0, -50, 38); c.quadraticCurveTo(-78, 47, -106, 38); c.quadraticCurveTo(-114, 0, -106, -40); c.closePath(); ink(c, 8); fill(c, WOOD);
    c.fillStyle = WOOD3; c.fillRect(-101, -37, 12, 72); c.fillStyle = WOOD2; c.fillRect(-60, -38, 9, 73); c.beginPath(); c.rect(-110, -30, 64, 10); c.rect(-110, 18, 64, 10); ink(c, 5); fill(c, GOLD);
  }

  // ───────────────────────── 3. 권율 기본 공격: 깃발을 내리면 신기전
  function banner(c, x, y, h, a, t, k = 1) { // 파란 지휘 깃발. (x, y)는 깃대 밑, a는 기운 각도(음수가 왼쪽)
    if (k < .03) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); ink(c, h * .07 + 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); ink(c, h * .07, WOOD);
    const A = [], B = []; for (let i = 0; i <= 8; i++) { const u = i / 8, w = sin(t * 13 - u * 4.6) * h * .055 * u; A.push([-u * h * .64, -h * .95 + w + u * h * .05]); B.push([-u * h * (i === 8 ? .52 : .64), -h * .53 + w - u * h * .02]); }
    shape(c, A.concat(B.slice().reverse()), BLUE, 3.5); c.beginPath(); poly(c, B.concat(B.map((p, i) => [mix(p[0], A[i][0], .26), mix(p[1], A[i][1], .26)]).reverse())); fill(c, NAVY); c.beginPath(); poly(c, A.slice(1, 7).concat(A.slice(1, 7).map(p => [p[0], p[1] + h * .07]).reverse())); fill(c, '#5C9BFF');
    dots(c, [[0, -h * 1.0, h * .055], [0, -h * 1.09, h * .035]], GOLD, 3); c.restore();
  }
  const hitGwon = {
    dur: .8, draw(c, t, a) {
      const big = a.n === 2, z = a.h / 82 * (.92 + .13 * a.lv), n = big ? 5 : 3, { x, y } = a, X0 = x + 40 * z, Y0 = y - 50 * z, HIT = .3;
      // 깃발 휙
      const f1 = outC(seg(t, -.02, .1)), f0 = inC(seg(t, .05, .22)); if (f1 - f0 > .04) { const P = []; for (let i = 0; i < 16; i++) { const g = mix(-.2, 1.75, mix(f0, f1, i / 15)); P.push([x - 12 - sin(g) * 66 * z, y - 36 * z - cos(g) * 62 * z]); } brush(c, P, u => (1 + 14 * u) * z, { col: BLUE, shade: NAVY, lite: SKY, dry: 14, seed: 6, cap: .5 }); }
      banner(c, x - 14 * z, y - 22 * z, 74 * z, mix(-.1, -1.62, back(seg(t, 0, .1))), t, life(t, 0, .4, .04, .12));
      // 수레에서 번쩍, 뒤로 연기
      for (let i = 0; i < n; i++) { const t0 = i * .022, q = seg(t, t0, t0 + .15), by = Y0 + (i - n / 2) * 7; if (q > 0 && q < 1) burst(c, X0 - 8, by, (i ? 21 : 34) * z * back(min(1, q * 3)) * (1 - inC(q)), 7, i, [GOLD, LEMON, WHITE]); }
      for (let i = 0; i < 3 + a.lv; i++) { const q = seg(t, .02 + i * .025, .5 + i * .03); if (q > 0 && q < 1) cloud(c, X0 + (8 + (28 + 11 * i) * outC(q)) * z, Y0 + (12 - i * 5 - 14 * q) * z, (15 - i) * z * sin(PI * min(1, .25 + q * .75)), { shade: '#D5DBE8', line: null, lobes: PUFF }); }
      // 화살 길: 위로 솟았다 꽂힌다
      const G = []; for (let i = 0; i < n; i++) { const u = i - (n - 1) / 2; G.push({ go: i * .022, land: HIT + i * (big ? .035 : .03), x: a.tx - u * 32 * z, y: a.ty - 20 + (i % 2 ? 15 : -7) * (i ? 1 : 0), H: (38 + (big ? 21 : 30) * i) * z, i }); }
      const pos = (b, q) => [mix(X0, b.x, q), mix(Y0, b.y, q) - 4 * q * (1 - q) * b.H], fl = [], fy = [], ft = [], sh = [], tb = [], tl = [], hd = [];
      for (const b of G) { // 흰 연기 꼬리는 맞은 뒤에도 잠깐 남아 가늘어진다
        const D = b.land - b.go, q = (t - b.go) / D; if (q <= 0) continue; const qa = max(0, q > 1 ? inC(seg(t, b.land - .06, b.land + .24)) : q - .62), qb = min(1, q - .07), th = z * (1 - .75 * seg(t, b.land, b.land + .24));
        if (qb - qa > .04) { const L = []; for (let j = 0; j < 12; j++) { const k = qb - j * .062, o = pos(b, k), u = (qb - k) / .68; if (k < qa) break; L.push([o[0] + 2 * sin(j * 2.3), o[1] + 2.5 * sin(j * 1.7 + b.i), (3.4 + 5.6 * sin(PI * min(1, .1 + u * .75))) * th * (j % 2 ? .82 : 1)]); } dots(c, L, '#C9D2E3', 2.6); dots(c, L.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .22, p[2] * .76]), WHITE, 0); }
        if (q >= 1) continue; const p = pos(b, q), o = pos(b, max(0, q - .04)), an = Math.atan2(p[1] - o[1], p[0] - o[0] - .01), S = z * .98, w = a.calm ? 7 : 7 + 2 * sin(t * 70 + b.i), T = l => spin(p[0], p[1], l, an, S);
        fl.push(T([[2, -5], [-9, -w * 1.25], [-34, 0], [-9, w * 1.25], [2, 5]])); fy.push(T([[2, -3], [-8, -w * .6], [-21, 0], [-8, w * .6], [2, 3]])); ft.push(T([[-38, 0], [-49, -7], [-35, -7], [-26, 0], [-35, 7], [-49, 7]])); sh.push(T([[-42, -1.8], [20, -1.8], [20, 1.8], [-42, 1.8]])); tb.push(T([[-2, -5.4], [13, -5.4], [13, 5.4], [-2, 5.4]])); tl.push(T([[8, -5.4], [13, -5.4], [13, 5.4], [8, 5.4]])); hd.push(T([[17, -7], [37, 0], [17, 7]]));
      }
      batch(c, ft, WHITE, 2.4); batch(c, fl, FIRE, 2.8); batch(c, fy, LEMON, 0); batch(c, sh, WOOD, 2); batch(c, tb, DUST, 2.6); batch(c, tl, BLUE, 0); batch(c, hd, IRON2, 2.6);
      // 터짐: 노란 별 → 주황 구름 → 먹빛 구름
      const s = seg(t, HIT, HIT + .36); if (s > 0) ring(c, a.tx, a.ty + 2, (big ? 96 : 72) * z * outC(s), (big ? 36 : 27) * z * outC(s), 10 * (1 - s), GOLD);
      for (const b of G) { const q = seg(t, b.land - .015, b.land + .44); if (q <= 0 || q >= 1) continue; const m = z * (b.i ? .95 : 1.25) * (big ? 1.08 : 1), yy = b.y - 10 - 20 * q; if (q < .26) { const r = 45 * m * back(min(1, q * 9)); if (!b.i) rays(c, b.x, yy, r * .7, r * 1.7, 11, .08, .2, WHITE); burst(c, b.x, yy, r, 8, b.i, [FIRE, GOLD, LEMON]); } else if (q < .58) { const r = 27 * m; cloud(c, b.x, yy, r, { col: GOLD, shade: FIRE, line: null, lobes: PUFF }); dots(c, [[b.x - r * .15, yy - r * .1, r * .42]], LEMON, 0); } else cloud(c, b.x, yy, 25 * m * (1 - inC(seg(q, .62, 1))), { col: '#7C869B', shade: '#434B64', line: null, flip: b.i % 2, lobes: PUFF }); }
      if (t > HIT) { const l = [], w = []; for (let i = 0; i < 9 + a.lv * 4 + (big ? 6 : 0); i++) { const p = fly(a.tx, a.ty - 24, t - HIT + .06, i * 3 + a.n, 330, 330, 900), k = 1 - inC(seg(t, .5, .78)); (i % 3 ? l : w).push(i % 3 ? starPts(p[0], p[1], 9.5 * k * z, 4, .4, i + t * 5) : spin(p[0], p[1], PLANK, i + t * 12, .8 * k * z)); } batch(c, w, WOOD3, 2.4); batch(c, l, GOLD, 2.2); }
    }
  };

  // ───────────────────────── 4. 사명대사 기본 공격: 먹 획과 얼음
  // 각진 얼음 하나. 밑동 (x, y)에서 a만큼 기울어 솟는다. 왼쪽 위 면이 밝고, 오른쪽 아래 면이 짙다
  const ICE = [['#F2FDFF', '#86D8F6', '#3288D2'], ['#F1EEFF', '#A5BBF8', '#5B71D4']];
  function gem(c, x, y, h, w, a, k = 0, lw = 3) {
    if (h < 5) return; const C = ICE[k & 1], [A, L, T, U, Z, M, N] = spin(x, y, [[-.5, 0], [-1, -.5], [.1, -1], [.95, -.6], [.6, .05], [-.14, -.4], [.3, -.66]].map(p => [p[0] * w, p[1] * h]), a);
    shape(c, [A, L, T, U, Z], C[1], lw); c.beginPath(); poly(c, [L, T, M]); fill(c, C[0]); c.beginPath(); poly(c, [M, N, U, Z, A]); fill(c, C[2]); c.beginPath(); poly(c, [N, U, Z]); fill(c, C[1]);
  }
  const gems = (c, L, lw) => { for (const g of L.sort((p, q) => p[1] - q[1])) gem(c, ...g, lw); };
  // 얼음이 부서진 각진 조각
  const CHIP = [[-8, 4], [-3, -10], [7, -4], [5, 7]], CHIP2 = [[-3, -10], [7, -4], [-1, 1]];
  function chips(c, x, y, t, D, n, v, s, sd) { const k = t / D; if (k <= 0 || k >= 1) return; const A = [], B = [], m = (1 - inC(k)) * s; for (let i = 0; i < n; i++) { const p = fly(x, y, t + .05, i + sd, v, v * 1.2, 1000), g = m * (.65 + .55 * R(i + sd + 1)), a = i * 2 + t * 8; A.push(spin(p[0], p[1], CHIP, a, g)); B.push(spin(p[0], p[1], CHIP2, a, g)); } batch(c, A, ICE[0][2], 2.6); batch(c, B, ICE[0][0], 0); }
  function bigBrush(c, x, y, s, rot) { // 도안의 큰 붓: 금빛 목, 흰 털, 먹 묻은 끝. (x, y)는 붓끝
    if (s < .04) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.rect(-7, -150, 14, 100); ink(c, 8); fill(c, WOOD); c.fillStyle = WOOD2; c.fillRect(1, -150, 6, 100);
    c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(-27, -16, -20, -42, -11, -52); c.lineTo(11, -52); c.bezierCurveTo(20, -42, 27, -16, 0, 4); c.closePath(); ink(c, 8); fill(c, WHITE);
    c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(-23, -12, -20, -24, -18, -28); c.lineTo(-8, -20); c.lineTo(0, -29); c.lineTo(8, -20); c.lineTo(18, -28); c.bezierCurveTo(20, -24, 23, -12, 0, 4); c.closePath(); fill(c, MUK);
    c.beginPath(); c.rect(-12, -64, 24, 13); c.rect(-9, -152, 18, 9); ink(c, 6); fill(c, GOLD); c.restore();
  }
  // 먹 획: 뒤는 뾰족하고 짙고, 앞은 두껍고 앞머리에만 푸른빛이 돈다
  function mukStroke(c, P, hw, seed, lw = 3.5) { const w = u => hw * (.22 + .78 * u ** .8); brush(c, P, w, { col: MUK, dry: 26, seed, cap: 1.3, lw }); grain(c, P, bone(P, w), .3, .26, .58, 1, '#7FA0E8'); }
  const hitSam = {
    dur: .78, draw(c, t, a) {
      const big = a.n === 2, lv = cl(a.lv || 1, 1, 3), z = a.h / 82 * (.92 + .13 * lv), len = max(a.len, 90), { x, y, tx, ty } = a, end = 1 - inC(seg(t, .4, .62)), path = [];
      if (big) { const rx = min(len * .5, 80) * z, cx = tx + 4, cy = y - 4; for (let i = 0; i <= 34; i++) { const g = .3 - i / 34 * TAU * .92; path.push([cx + cos(g) * rx, cy + sin(g) * 32 * z]); } } else for (let i = 0; i <= 24; i++) { const u = i / 24, s = a.n ? -1 : 1; path.push([x - 14 - (len + 8) * u, y - 4 + s * (14 * sin(u * PI * 1.25 - .5) - 4) * z]); }
      const k = outC(seg(t, -.07, big ? .15 : .08)), P = path.slice(0, max(3, Math.ceil(path.length * k))); if (end > .03 && k > 0) mukStroke(c, P, (big ? 15 : 17) * z * end, a.n * 3 + 1);
      // 획 끝에서 솟는 각진 얼음. 맞은 병사의 얼굴을 비켜 양옆으로 기운다
      const melt = 1 - inC(seg(t, .34, .5)), L = [], grow = d => back(seg(t, d, d + .09)) * melt;
      if (big) { const n = 4 + lv, w = tx + 2; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, g = grow(.02 + .05 * (1 - abs(u))), h = (28 + 40 * abs(u)) * z * g; L.push([w + u * 46 * z, ty + 10 - 12 * abs(u) * z, h, h * .26, u * .72, 0]); } for (let i = 0; i < 2 * lv; i++) { const s = i % 2 ? 1 : -1, j = i >> 1, g = grow(.07 + j * .02), h = (62 - 13 * j) * z * g; L.push([w + s * (34 + 17 * j) * z, ty - 12 * z - 2 * j, h, h * .22, s * (.36 + .24 * j), 1]); } } // 뒤에 한 겹 더
      else { const n = 3 + lv; for (let i = 0; i < n; i++) { const u = i / (n - 1), g = grow(u * .05), h = (22 + 34 * u) * z * g, p = path[Math.round(mix(.42, 1, u) * 24)]; L.push([p[0] + 8, p[1] + (i % 2 ? 9 : -3) * z, h, h * .3, -.2 - .75 * u, i]); } }
      gems(c, L, 3.2);
      bigBrush(c, P[P.length - 1][0], P[P.length - 1][1], .62 * z * (1 - inC(seg(t, .12, .26))) * seg(t, -.08, -.02), .5 - .5 * k);
      chips(c, tx, ty - 22, t - .03, .5, 3 + 2 * lv + (big ? 3 : 0), 240 * z, z * (big ? 1.15 : 1), a.n * 30); zap(c, tx, ty - 30 * z, (big ? 42 : 33) * z, t, SKY);
    }
  };

  // ───────────────────────── 5. 어영담 「밀물」
  const wide = lv => [1, 1.16, 1.34][cl(lv | 0, 1, 3) - 1];
  const eo1 = {
    id: 'eo1', name: '밀물', owner: '어영담', pre: .45, dur: 1.9, head: t => seg(t, .45, 1.25),
    at(t, e) { return e.hero.x - 34 - this.head(t) * e.reach; },
    under(c, t, e) {
      const { x, y } = e.hero, y0 = e.y0 - 8, y1 = e.y1 + 10, S = wide(e.lv), hx = this.at(t, e);
      if (t < .5) { // 예고: 밀려갈 자리에 점선과 화살표
        const g = life(t, .05, .5, .1, .12), L = []; if (g > .02) { for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const u = (i + (e.calm ? .5 : (t * 2.4) % 1)) / 4, s = g * sin(u * PI); if (s > .1) L.push(spin(x - 40 - u * e.reach * .9, mix(y0 + 24, y1 - 24, j / 2), [[-16, 0], [6, -15], [14, -15], [-2, 0], [14, 15], [6, 15]], 0, s)); } batch(c, L, WHITE, 3); } return; }
      // 지나간 자리에 남는 물: 뒤쪽 끝이 천천히 앞으로 따라온다
      const tail = x - 14 - e.reach * inC(seg(t, 1.15, 1.85)) * .98, fade = 1 - inC(seg(t, 1.45, 1.88)); if (tail - hx < 8 || fade <= 0) return;
      const A = [], B = [], n = 26; for (let i = 0; i <= n; i++) { const u = i / n; A.push([hx + 16 * sin(u * 9 + t * 6), mix(y0, y1, u)]); B.push([tail + (15 * sin(u * 17 + t * 4) + 8 * sin(u * 31)) * fade - 18 * abs(u - .5), mix(y0, y1, u)]); }
      const top = [], bot = []; for (let i = 1; i < 14; i++) { const u = i / 14, v = 5 * sin(u * 20 + t * 7); top.push([mix(tail, hx, u), y0 + v]); bot.push([mix(hx, tail, u), y1 + v]); } const sheet = A.concat(bot, B.reverse(), top); c.save(); c.globalAlpha = .85 * min(1, fade * 1.6); shape(c, sheet, TEAL, 3.5); c.restore();
      c.save(); c.beginPath(); poly(c, sheet); c.clip(); const W = tail - hx; for (let j = 0; j < 7; j++) { const yy = mix(y0 + 12, y1 - 12, (j + .5) / 7), P = []; for (let i = 0; i < 12; i++) { const u = i / 11; P.push([mix(tail + 14, hx + 12, u), yy + 7 * sin(u * 8 + j * 2 + t * 9)]); } const N = bone(P, u => (j % 2 ? 4.5 : 6) * fade * sin(PI * min(1, .1 + u * .9))); grain(c, P, N, 0, 1, .05 + .3 * R(j), 1 - .25 * R(j + 5), j % 3 === 1 ? TEAL3 : j % 3 ? FOAM : TEAL2); } c.restore();
      const f = []; for (let i = 0; i < 20 * S; i++) { const u = R(i + 3); if (u * W < 10) continue; f.push([tail - u * W, mix(y0, y1, R(i + 70)), (3 + 5 * R(i + 9)) * fade * (.7 + .3 * sin(t * 9 + i))]); } dots(c, f, WHITE, 2.2);
    },
    over(c, t, e) {
      const { x, y, h } = e.hero, S = wide(e.lv), y0 = e.y0 - 8, y1 = e.y1 + 10, wag = e.calm ? 0 : 1;
      // 위로 떠올라 활짝 펼쳐지는 바닷길 지도
      const g = life(t, 0, .95, .16, .2); if (g > .02) { const o = back(seg(t, .06, .3)), my = y - h * (1.1 + .62 * outC(seg(t, 0, .4))), w = h * 1.02 * S ** .5; if (t < .5) rays(c, x - 4, my, w * .95 * o, w * 1.42 * o, 16, .04, .1, LEMON, .72, 2.4); seaMap(c, x - 4, my, w * mix(.12, 1, o) * g, h * .7 * S ** .5 * g, t); }
      if (t < .4) return;
      // 파도 벽: 앞뒤로 늘어선 물마루가 한 장으로 이어진다
      const hx = this.at(t, e), H = (96 + 10 * sin(t * 5)) * S * back(seg(t, .4, .62)) * (1 - inC(seg(t, 1.25, 1.66))); if (H > 20) wall(c, hx, y0, y1, H, t, S, wag);
      const n = 5 + e.lv * 3; // 파도를 타고 뛰는 물고기 떼
      if (H > 20) for (let i = 0; i < n; i++) { const q = ((t - .45) * 1.25 + R(i + 5)) % 1, yy = mix(y0 + 24, y1 - 6, (i + .5) / n), j = sin(q * PI); if (i % 2) { const px = hx + 34 - 74 * q * S, py = yy - H * .55 - j * 52; fish(c, px, py, (13 + 4 * R(i)) * S ** .5 * min(1, j * 3), Math.atan2(-cos(q * PI) * 1.9, -1), wag * sin(t * 28 + i), i % 4 === 1 ? ORANGE : GOLD); } }
      const l = []; for (let i = 0; i < 16 + e.lv * 6; i++) { const q = ((t - .45) * 1.9 + R(i)) % 1; if (H < 12) break; l.push([hx - 20 - 60 * q * S * (.5 + R(i + 4)), mix(y0, y1, R(i + 20)) - H * (.55 + .3 * R(i + 8)) - 40 * sin(q * PI * .8) + 60 * q * q, (4 + 5 * R(i + 2)) * (1 - q) * S ** .5]); } dots(c, l, FOAM, 2.5);
      const q = seg(t, .42, .72); if (q > 0 && q < 1) { const b = []; for (let i = 0; i < 18; i++) { const p = fly(x - 34, mix(y0, y1, R(i)) - 20, q * .4, i, 260, 460, 1000); b.push([p[0], p[1], 9 * (1 - q) * (.5 + R(i + 5))]); } dots(c, b, WHITE); }
      const d = seg(t, 1.3, 1.85); if (d > 0 && d < 1) { const b = []; for (let i = 0; i < 20 + e.lv * 4; i++) { const p = fly(hx + (R(i + 9) - .5) * 30, mix(y0, y1, R(i)) - 30, d * .55, i + 60, 260, 380, 1000); b.push([p[0], p[1], 9 * (1 - d) * (.5 + R(i + 5)) * S]); } dots(c, b, FOAM); }
    }
  };
  // 앞뒤(y0~y1)로 선 파도 벽. x는 앞머리, H는 키
  function wall(c, x, y0, y1, H, t, S, wag) {
    const n = 6, D = 62 * S; for (let i = 0; i < n; i++) { const u = i / (n - 1), yy = mix(y0 + 12, y1, u), px = x + 9 * sin(i * 2.1 + t * 5) + (1 - u) * 6, h = H * (.86 + .16 * R(i + 2) + .07 * sin(t * 8 + i * 1.7)), w = D * (.92 + .16 * R(i)) * min(1, .35 + h / 70); curlWave(c, px, yy, h, w, t + i);
      if (i % 2 === 0) fish(c, px + w * .66, yy - h * .4 + 4 * sin(t * 9 + i), 15 * S ** .5 * min(1, h / 62), PI + .12 * sin(t * 7 + i), wag * sin(t * 24 + i), GOLD); // 물속 물고기
    }
  }
  function seaMap(c, x, y, w, h, t) { // 도안의 바닷길 지도: 누런 종이, 파란 바다, 초록 섬, 붉은 뱃길
    if (w < 4 || h < 4) return; const A = [], B = [], n = 10, wob = u => 3.5 * sin(u * 5 + t * 8); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; A.push([x + u * w, y - h * .5 + wob(u)]); B.push([x + u * w, y + h * .5 + wob(u)]); }
    shape(c, A.concat(B.slice().reverse()), PAPER, 4); const m = (u, v) => [x + u * w, y + v * h + wob(u)];
    c.beginPath(); poly(c, [[-.8, -.36], [-.42, -.2], [-.2, -.38], [.24, -.32], [.5, -.4], [.82, -.24], [.74, .02], [.84, .34], [.4, .26], [.12, .38], [-.22, .24], [-.5, .38], [-.82, .24], [-.68, -.04]].map(p => m(...p))); fill(c, SEA);
    for (const [u, v, r] of [[-.5, .02, .13], [.02, -.12, .1], [.56, .06, .14], [.2, .2, .08]]) { const [px, py] = m(u, v); oval(c, px, py, r * w, r * h * .8, '#5DBB4F', 2); oval(c, px - r * w * .2, py - r * h * .2, r * w * .5, r * h * .36, '#A5E070', 0); }
    c.beginPath(); c.moveTo(...m(.78, .26)); c.quadraticCurveTo(...m(.36, -.34), ...m(-.02, .1)); c.quadraticCurveTo(...m(-.3, .36), ...m(-.72, -.16)); c.setLineDash([w * .1, w * .09]); ink(c, max(2.5, h * .06), '#E44036'); c.setLineDash([]);
    for (const s of [-1, 1]) { const [px, py] = m(s, 0), r = max(4, h * .09); c.beginPath(); c.rect(px - r, py - h * .58, r * 2, h * 1.16); ink(c, 7); fill(c, '#E8C27C'); c.fillStyle = '#C99550'; c.fillRect(px, py - h * .58, r, h * 1.16); dots(c, [[px, py - h * .6, r * .8], [px, py + h * .6, r * .8]], WOOD, 3); }
  }

  // ───────────────────────── 6. 나대용 「뚝딱 수리」
  const TOK = [.5, .72, .94], swing = t => { let a = 62 * back(seg(t, .22, .4)); for (const h of TOK) { const s = t - h; if (s > -.08) a = s < 0 ? 62 * (1 - inC((s + .08) / .08)) : h === .94 ? 34 * outC(seg(s, .03, .16)) : 62 * outC(seg(s, .02, .13)); } return a; };
  function shield(c, x, y, r, k) { // 금빛 나무 방패판: 널빤지 세 장에 금테와 쇠못
    if (r < 3) return; const p = [[-.78, -.8], [0, -1], [.78, -.8], [.74, .2], [0, 1.02], [-.74, .2]].map(q => [x + q[0] * r, y + q[1] * r]); shape(c, p, GOLD, 4);
    const q = p.map(v => [mix(x, v[0], .76), mix(y, v[1], .76)]); c.save(); c.beginPath(); poly(c, q); c.clip(); c.fillStyle = WOOD3; c.fillRect(x - r, y - r, r * 2, r * 2.1); c.fillStyle = '#F6CC85'; c.fillRect(x - r * .18, y - r, r * .36, r * 2.1); c.fillStyle = WOOD; c.fillRect(x + r * .36, y - r, r * .5, r * 2.1); c.beginPath(); c.moveTo(x - r * .2, y - r); c.lineTo(x - r * .2, y + r); c.moveTo(x + r * .2, y - r); c.lineTo(x + r * .2, y + r); ink(c, max(1.5, r * .07), WOOD2); if (k > 0 && k < 1) { c.beginPath(); poly(c, [[x - r * 1.6 + k * r * 3, y - r], [x - r * 1.1 + k * r * 3, y - r], [x - r * 1.7 + k * r * 3, y + r], [x - r * 2.2 + k * r * 3, y + r]]); fill(c, WHITE); } c.restore();
    c.beginPath(); poly(c, q); ink(c, 2); dots(c, p.slice(0, 6).map(v => [mix(x, v[0], .88), mix(y, v[1], .88), r * .075]), IRON, 0);
    c.beginPath(); c.rect(x - r * .13, y - r * .44, r * .26, r * .88); c.rect(x - r * .44, y - r * .13, r * .88, r * .26); ink(c, 5); fill(c, WHITE); // 회복 표시
  }
  const crew = e => e.units && e.units.length ? e.units.slice(0, 14) : [e.hero];
  const na1 = {
    id: 'na1', name: '뚝딱 수리', owner: '나대용', pre: .5, dur: 1.8,
    under(c, t, e) {
      for (const [i, s] of crew(e).entries()) { const d = (i % 5) * .03; for (let j = 0; j < 3; j++) { const q = seg(t, TOK[j] + d, TOK[j] + d + .4); if (q > 0 && q < 1) ring(c, s.x, s.y, s.h * (.42 + .42 * outC(q)), s.h * (.17 + .17 * outC(q)), 8 * (1 - q), j === 2 ? GOLD : LEMON); }
        const g = life(t, .94 + d, 1.76, .14, .26); if (g > .03) { c.save(); c.globalAlpha = .5 * min(1, g); oval(c, s.x, s.y, s.h * .62 * g, s.h * .25 * g, GOLD); c.restore(); } }
      const q = seg(t, .02, .42); if (q > 0 && q < 1) ring(c, e.hero.x, e.hero.y, 130 * outC(q), 50 * outC(q), 9 * (1 - q), GOLD);
    },
    over(c, t, e) {
      const L = crew(e), many = L.length > 6, S = wide(e.lv) ** .7;
      { const { x, y, h } = e.hero, g = life(t, 0, .5, .12, .14); if (g > .03) { rays(c, x, y - h * 1.36, 34 * g, 60 * g, 12, .07, .1, LEMON); c.save(); c.translate(x + 27 * g, y - h * 1.34); c.rotate(-.4 + (e.calm ? 0 : .3 * sin(t * 26))); c.scale(.52 * g, .52 * g); mallet(c); c.restore(); } } // 장수가 망치를 높이 든다
      L.forEach((s, n) => {
        const d = (n % 5) * .03, T = t - d, { x, y, h } = s, k = h / 82 * S, cx = x - h * .06, cy = y - h * .42;
        // 새 나무판이 날아와 붙고, 쇠못이 박힌다
        for (let j = 0; j < 2 + (e.lv > 1) + (e.lv > 2); j++) { const hit = TOK[j % 3], q = seg(T, hit - .26, hit), z = 1 - inC(seg(T, 1.36, 1.6)); if (q <= 0 || z <= .03) continue; const px = cx + [-.2, .2, 0, -.34][j] * h, py = cy + [.12, .16, -.02, -.1][j] * h, u = 1 - q * q, sq = T > hit ? 1 + .3 * (1 - seg(T, hit, hit + .12)) : 1, a = [-.1, .12, .04, .2][j] + u * 3.4, W = [[-21, -7], [21, -8], [22, 7], [-20, 8]], pp = spin(px + u * h * (j % 2 ? .9 : -.9), py - u * h * 1.1, W, a, .8 * k * z * sq); shape(c, pp, j % 2 ? '#F6CC85' : WOOD3, 3); if (q >= 1) { c.beginPath(); c.moveTo(...spin(px, py, [[-13, 0]], a, k * z)[0]); c.lineTo(...spin(px, py, [[12, -1]], a, k * z)[0]); ink(c, 1.8, WOOD); dots(c, spin(px, py, [[-15, 0], [15, 0]], a, k * z).map(p => [p[0], p[1], 3 * k * z]), IRON2, 1.8); } }
        // 뚝딱 번쩍
        for (let j = 0; j < 3; j++) { const b = seg(T, TOK[j] - .01, TOK[j] + .17); if (b > 0 && b < 1) { const r = (j === 2 ? 34 : 24) * k * back(min(1, b * 3)) * (1 - inC(b)); rays(c, cx, cy, r * .7, r * 1.7, 8, .1, j * .4, WHITE, 1, 2); burst(c, cx, cy, r, 7, j, j === 2 ? [GOLD, LEMON, WHITE] : [LEMON, WHITE]); } }
        const A = [], N = []; for (let i = 0; i < (many ? 9 : 15); i++) { const u = T - TOK[i % 3] + .04, z = 1 - inC(seg(u, .24, .54)); if (u < .04 || z <= 0) continue; const p = fly(cx, cy, u, i * 5 + n * 31, 190 * S, 280 * S, 900); (i % 3 === 2 ? N : A).push(spin(p[0], p[1], i % 3 === 2 ? NAIL : PLANK, i + u * 11, z * .62 * k)); } batch(c, A, WOOD3, 2); batch(c, N, IRON2, 2);
        // 작은 망치
        const m = life(T, .22, 1.2, .14, .14); if (m > .03) { c.save(); c.translate(cx + 38 * k, cy - 14 * k); c.rotate(swing(T) * PI / 180); c.scale(.44 * k * m, .44 * k * m); mallet(c); c.restore(); }
        // 금빛 나무 방패판과 떠오르는 반짝임
        const g = life(T, .98, 1.76, .16, .2); if (g > .03) { const by = y - h * (1.02 + .16 * outC(seg(T, .98, 1.3))); if (T < 1.3) rays(c, x, by, 23 * k * g, 42 * k * g, 10, .09, .2, LEMON, 1, 2.2); shield(c, x, by, 23 * k * g, seg(T, 1.14, 1.42)); }
        const l = []; for (let i = 0; i < 3 + e.lv; i++) { const q = seg(T, .96 + i * .07, 1.5 + i * .07); if (q > 0 && q < 1) l.push(starPts(x + (R(i + n * 9) - .5) * h * 1.1, y - h * (.1 + .95 * q), 10 * k * sin(q * PI), 4, .34, -PI / 2)); } batch(c, l, GOLD, 2.2);
      });
      const h = e.hero, w = (s, a, b, dx, dy, z, col) => { const g = life(t, a, b, .07, .12); if (g) word(c, s, cl(h.x + dx, 60, 900), max(50, h.y - h.h * 1.5 - dy), z * S * g, col, dx * .003); }; w('뚝', .5, .8, -38, 4, 36, WHITE); w('딱', .72, .98, 32, 14, 36, WHITE); w('뚝딱!', .94, 1.5, 0, 14, 48, GOLD);
    }
  };

  // ───────────────────────── 7. 권율 「목책 세우기」
  const pile = i => .5 + i * .06; // i번째 울타리가 솟는 때
  const gwon1 = {
    id: 'gwon1', name: '목책 세우기', owner: '권율', pre: .5, dur: 1.5, at: pile,
    under(c, t, e) {
      const S = wide(e.lv), { x, y } = e.hero, soil = e.sea ? NAVY : '#7A5233';
      const q0 = seg(t, .2, .56); if (q0 > 0 && q0 < 1) for (let i = 0; i < 2; i++) { const q = seg(t, .2 + i * .06, .5 + i * .06); ring(c, x - 26, y + 4, 86 * outC(q), 32 * outC(q), 9 * (1 - q) * (q > 0 ? 1 : 0), i ? SKY : BLUE); } // 깃대가 땅을 친다
      const P = e.spots; if (P.length > 1 && t > .22 && t < .72) { // 깃발에서 울타리 자리까지 그어지는 파란 줄
        const g = 1 - inC(seg(t, .52, .72)), k = outC(seg(t, .22, .46)), L = [], a = P[0], b = P[P.length - 1]; for (let i = 0; i < 16; i++) { const u = .5 + (i / 15 - .5) * k * 1.12; L.push([mix(a[0], b[0], u), mix(a[1], b[1], u)]); } brush(c, L, u => 7 * g * (.35 + .65 * sin(u * PI)), { col: BLUE, shade: NAVY, lite: SKY, dry: 14, lw: 3 }); }
      P.forEach(([px, py], i) => { const T = t - pile(i), g = back(seg(T, -.05, .09)) * (1 - inC(seg(t, 1.12, 1.46))); if (g > .03) { const L = []; for (let j = 0; j < 9; j++) { const a = j / 9 * TAU + i, r = (28 + 15 * R(j + i * 9)) * S * g, C = cos(a), Z = sin(a) * .42; L.push([[px - Z * 9, py + C * 4], [px + C * r, py + Z * r], [px + Z * 9, py - C * 4]]); } batch(c, L, soil, 2.2); oval(c, px, py, 22 * S * g, 9 * S * g, e.sea ? DEEP : '#553620'); }
        const q = seg(T, 0, .36); if (q > 0 && q < 1) ring(c, px, py, (24 + 36 * outC(q)) * S, (9 + 14 * outC(q)) * S, 8 * (1 - q), e.sea ? FOAM : DUST); });
    },
    over(c, t, e) {
      const S = wide(e.lv), { x, y, h } = e.hero, down = inC(seg(t, .08, .2)), g = life(t, 0, 1.45, .12, .22);
      const fx = x - 26, fy = y + 4 - 58 * (1 - down) * (t < .2 ? 1 : 0); banner(c, fx, fy, h * 1.36 * S ** .5, (t > .2 && t < .5 && !e.calm ? .09 * sin((t - .2) * 60) * (1 - seg(t, .2, .5)) : 0), t, g); // 땅에 꽂는 큰 깃발
      const b = seg(t, .19, .38); if (b > 0 && b < 1) { const r = 44 * S * back(min(1, b * 3)) * (1 - inC(b)); rays(c, fx, y, r * .7, r * 1.7, 10, .09, .1, WHITE, .6); burst(c, fx, y, r, 8, .2, [SKY, FOAM, WHITE], .7); }
      const O = e.spots.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]);
      for (const [[px, py], i] of O) {
        const T = t - pile(i); if (T < -.02) continue; const q = seg(T, -.02, .2);
        if (q > 0 && q < 1) { const L = []; for (let j = 0; j < 5; j++) { const u = j - 2, hh = (66 - 9 * abs(u)) * S * outC(q), bx = px + u * 13 * S, lo = py - hh * inC(q) * .9; L.push([[bx - 4.5 * (1 - q) - 1, lo], [bx + u * 3, py - hh - 14], [bx + 4.5 * (1 - q) + 1, lo]]); } batch(c, L, WHITE, 2.5); } // 위로 솟는 속도선
        for (let j = 0; j < 4 + e.lv; j++) { const s = j % 2 ? 1 : -1, u = seg(T, j * .012, .46 + j * .045); if (u > 0 && u < 1) cloud(c, px + s * (12 + (17 + 8 * (j >> 1)) * outC(u)) * S, py - (4 + 20 * u * (1 + (j >> 1) * .5)) * S, (12 + 5 * R(j + i * 5)) * S * sin(PI * min(1, .26 + u * .74)), e.sea ? { col: WHITE, shade: SKY, line: null, lobes: PUFF, flip: s < 0 } : { col: '#FFF3D9', shade: DUST2, line: null, lobes: PUFF, flip: s < 0 }); }
        const A = [], B = []; for (let j = 0; j < 5 + e.lv * 3; j++) { const p = fly(px, py - 14, max(T, 0) + .06, j + i * 23, 240 * S, 400 * S, 1050), z = (1 - inC(seg(T, .34, .66))) * S * (.45 + .4 * R(j + i)); if (z > .05) (j % 2 ? A : B).push(spin(p[0], min(p[1], py + 8), j % 4 ? PLANK : [[-15, -4], [10, -5], [19, 0], [10, 5], [-15, 4]], j * 2 + T * 12, z)); } batch(c, A, WOOD3, 2.4); batch(c, B, WOOD, 2.4);
        const f = life(T, .14, 1.42 - pile(i), .14, .2); if (f > .03) { banner(c, px, py - (22 - 16 * (1 - outC(seg(T, .14, .3)))) * S, 56 * S, .05 * sin(i * 2), t + i * .3, f); } // 파란 깃발 표시
      }
    }
  };

  // ───────────────────────── 8. 사명대사 「염주 굴리기」
  const samyeong1 = {
    id: 'samyeong1', name: '염주 굴리기', owner: '사명대사', pre: .4, dur: 2.2, head: t => seg(t, .4, 1.5),
    at(t, e) { return e.hero.x - 34 - this.head(t) * e.reach; },
    list(e) { const n = e.lv > 1 ? e.lv : 1, L = []; e.rows.forEach((y, j) => { for (let i = 0; i < n; i++) L.push({ y: y + (i % 2 ? 7 : 0), j, lag: (j * .37 % 1) * 24 + i * 64, r: (27 + 4 * R(j + 2)) * [1, 1.08, 1.2][cl(e.lv, 1, 3) - 1] * (i ? .78 : 1), i }); }); return L.sort((a, b) => a.y - b.y); },
    under(c, t, e) {
      if (t < .42) { const g = life(t, .06, .42, .1, .1); for (const y of e.rows) { const L = []; for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; if (u < outC(seg(t, .04, .32))) L.push([e.hero.x - 40 - u * e.reach, y, 5 * g]); } dots(c, L, WHITE, 2.8); } return; }
      const x0 = e.hero.x - 26, hx = this.at(t, e), z = 1 - inC(seg(t, 1.6, 2.16)), S = wide(e.lv); if (z <= .02) return;
      for (const [j, y] of e.rows.entries()) { const x1 = hx + (j * .37 % 1) * 24; if (x0 - x1 < 12) continue; // 염주가 지나간 먹 자국과 그 위에 돋는 각진 얼음
        const P = []; for (let i = 0; i < 16; i++) { const u = i / 15; P.push([mix(x0 - 4, x1 + 6, u), y + 2.5 * sin(u * 9 + j * 2)]); } mukStroke(c, P, 10 * S * z, j * 4, 3);
        const L = [], n = 3 + (e.lv > 1 ? 1 : 0); for (let i = 0; i < n; i++) { const u = (i + .35 + .5 * R(i * 3 + j * 11)) / n, px = x0 - u * e.reach; if (px < x1 + 22) continue; const g = back(seg((px - x1) / 60, .35, 1.2)) * z, s = (i + j) % 2 ? 1 : -1, h = (24 + 14 * R(i + j * 7)) * S * g, yy = y + s * 9 * S; if (g > .05) L.push([px, yy, h, h * .32, .22 + .2 * R(i + j), i + j], [px + 10 * S, yy + 3, h * .56, h * .22, .85, i + j]); } gems(c, L, 2.8);
      }
    },
    over(c, t, e) {
      const { x, y, h } = e.hero, S = wide(e.lv);
      if (t < .52) { // 목에서 풀려 빙 도는 염주 줄
        const g = back(seg(t, 0, .14)) * (1 - inC(seg(t, .38, .52))), rot = -t * 12, n = 14, cx = x - 8 - 26 * inC(seg(t, .28, .5)), cy = y - h * .82, rx = h * mix(.3, .8, outC(seg(t, 0, .34))) * S ** .4, L = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; L.push([cx + cos(a) * rx, cy + sin(a) * rx * .5, (i ? 7.5 : 11) * S ** .5 * g]); }
        c.beginPath(); c.ellipse(cx, cy, rx, rx * .5, 0, 0, TAU); ink(c, 3 * g + .1, WOOD2); dots(c, L, BEAD, 3); dots(c, L.map(p => [p[0] - p[2] * .25, p[1] - p[2] * .3, p[2] * .42]), BEAD3, 0);
        const q = seg(t, .3, .52); if (q > 0 && q < 1) { const r = 50 * S * back(min(1, q * 2.6)) * (1 - inC(q)); burst(c, x - 40, y - 30, r * .8, 8, .2, [GOLD, WHITE]); }
      }
      if (t < .36) return;
      const hx = this.at(t, e), px0 = e.hero.x - 34, sh = [];
      for (const b of this.list(e)) {
        const go = seg(t, .36, .5), bx = min(px0, hx + b.lag), roll = px0 - bx, end = seg(t, 1.5 + b.j * .03, 1.86 + b.j * .03), r = b.r * min(back(go), 1) * (1 - inC(end)); if (r < 2 || (b.i && hx + b.lag > px0)) continue;
        const hop = e.calm ? 0 : abs(sin(roll / 34 + b.j)) * 9 * (1 - end), cy = b.y - r - hop - (1 - go) * 34;
        c.fillStyle = 'rgba(26,33,64,.28)'; c.beginPath(); c.ellipse(bx, b.y + 2, r * .95, r * .34, 0, 0, TAU); c.fill();
        const L = []; for (let i = 0; i < 1; i++) { const yy = cy, l = (20 + 18 * R(i + b.j)) * S * (this.head(t) < 1 && t > .5 ? 1 : 0); if (l) L.push([[bx + r * 1.0, yy - 2.6], [bx + r * 1.05 + l, yy], [bx + r * 1.0, yy + 2.6]]); } batch(c, L, WHITE, 2.2);
        bead(c, bx, cy, r, -roll / b.r + b.j);
        const D = []; for (let i = 0; i < 2; i++) { const q = (t * 3.2 + R(i + b.j * 5)) % 1; if (end > 0) break; D.push([bx - r * .5 - 24 * q * (1 + R(i)), b.y - 4 - 22 * sin(q * PI) * (.5 + R(i + 3)), (3.5 + 4 * R(i + 6)) * (1 - q) * S ** .5]); } dots(c, D, FOAM, 2.2); // 앞에서 튀는 서리
        const q = t - 1.5 - b.j * .03; if (q > 0 && q < .48) { chips(c, bx, b.y - b.r, q, .46, b.i ? 2 : 5, 230, S, b.j * 13 + b.i * 50); if (!b.i) { gem(c, bx + 9, b.y + 3, 40 * S * back(seg(q, .02, .1)) * (1 - inC(seg(q, .2, .4))), 13 * S, .5, 1); gem(c, bx - 9, b.y + 5, 46 * S * back(seg(q, 0, .08)) * (1 - inC(seg(q, .2, .4))), 15 * S, -.42, 0); zap(c, bx, b.y - b.r, b.r * 1.15, q, SKY, b.j); } } // 끝에서 얼음이 맺혔다 부서진다
      }
    }
  };
  function bead(c, x, y, r, a) { // 구르는 나무 염주 알. 가운데 구멍과 나뭇결이 돌아 굴러가는 것이 보인다
    oval(c, x, y, r, r, BEAD, 4); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.beginPath(); c.arc(x, y, r * 1.1, 0, TAU); c.arc(x - r * .24, y - r * .28, r * 1.02, 0, TAU, true); fill(c, BEAD2);
    c.translate(x, y); c.rotate(a); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(-r * .86, s * r * .3); c.quadraticCurveTo(0, s * r * .78, r * .86, s * r * .3); } ink(c, max(2, r * .09), BEAD3); oval(c, 0, 0, r * .27, r * .27, INK); oval(c, 0, 0, r * .16, r * .16, GOLD); c.restore();
    c.beginPath(); c.ellipse(x - r * .42, y - r * .5, r * .26, r * .15, -.7, 0, TAU); fill(c, '#FFE3BF');
  }

  const safe = o => { for (const k of ['draw', 'under', 'over']) if (o[k]) { const f = o[k]; o[k] = (c, t, a) => { c.save(); try { f.call(o, c, t, a); } finally { c.restore(); } }; } return o; }; // 선 굵기·글꼴이 밖으로 새지 않게 한다
  [hitEo, hitNa, hitGwon, hitSam, eo1, na1, gwon1, samyeong1].forEach(safe);

  return { hit: { eo: hitEo, na: hitNa, gwon: hitGwon, samyeong: hitSam }, eo1, na1, gwon1, samyeong1 };
})();
