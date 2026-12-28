// 이순신과 곽재우의 기본 공격과 보통 스킬(학익진, 붉은 돌진), 여섯 장수의 스킬 이벤트(컷인·맞대결·강화·연속기).
// 그림은 넘겨받은 값만으로 정해진다(상태 저장·난수·시계 없음). 도안에 있는 것만 쓴다:
//  - 이순신: 은빛 칼, 파란 물결 붓획, 두정갑의 금 못, 붉은 술 / 곽재우: 나부끼는 붉은 옷자락, 흰 말과 말발굽 먼지·자국, 먹 점
const FXH = (() => {
  // ───────────────────────── 색과 셈 도우미 (game\fx_joseon.js에서 옮겨 적음)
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
  const ring = (c, x, y, rx, ry, w, col) => { if (rx < 2 || w < .5) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + 6); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w, col); };
  const FONT = s => `${s}px Jua,"Malgun Gothic",sans-serif`;
  const word = (c, s, x, y, size, col, rot = 0, lw = .19, al = 'center') => { if (size < 4) return; c.save(); c.translate(x, y); c.rotate(rot); c.font = FONT(size); c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * lw; c.strokeStyle = INK; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  // 그림을 작게 줄이거나 한 색으로 물들인 것(그림마다 한 번만 만든다. 결과는 늘 같다)
  const minis = new WeakMap();
  function mini(im, h, col = '') {
    let m = minis.get(im); if (!m) minis.set(im, m = {}); const k = h + col; if (m[k]) return m[k];
    const o = document.createElement('canvas'), s = h / im.naturalHeight; o.height = h; o.width = max(1, round(im.naturalWidth * s)); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, o.width, o.height);
    if (col) { x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); }
    o.naturalWidth = o.width; o.naturalHeight = o.height; return m[k] = o;
  }

  // ───────────────────────── 두 장수가 함께 쓰는 조각
  const spiky = (x, y, r, n, sd, inner = .48, sq = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = i * PI / n + R(sd) * 3, q = i % 2 ? r * inner : r * (.72 + .45 * R(sd + i)); o.push([x + cos(a) * q, y + sin(a) * q * sq]); } return o; }; // 들쭉날쭉한 별
  // 맞은 자리의 번쩍. t=0에 이미 크다. kind: 'stud' 금 못이 튄다, 'muk' 먹 점이 튄다, 없으면 빛살
  function bang(c, x, y, r, t, col, sd = 0, D = .28, kind = '') {
    const k = t / D; if (k < 0 || k >= 1) return; const g = (t < .05 ? .85 + 5 * t : 1.1) * (1 - inC(k)), L = [];
    if (kind) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + R(sd + i) * .5, q = r * (.95 + (.9 + .7 * R(i + sd + 3)) * outC(k)); L.push([x + cos(a) * q, y + sin(a) * q * .86 + 26 * k * k, r * (kind === 'stud' ? .17 : .06 + .1 * R(i + sd)) * (1 - k * k)]); } if (kind === 'stud') { dots(c, L, GOLD, 3); dots(c, L.map(p => [p[0] - p[2] * .25, p[1] - p[2] * .3, p[2] * .42]), LEMON, 0); } else dots(c, L, INK, 0); }
    else { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R(sd + i) * .5, r0 = r * (.62 + 1.0 * outC(k)), r1 = r0 + r * (.7 + .6 * R(i + sd + 3)) * (1 - k), w = r * .09 * (1 - k * .7), m = mix(r0, r1, .35); L.push(spin(x, y, [[r0, 0], [m, -w], [r1, 0], [m, w]], a)); } batch(c, L, col[1], 2.6); }
    shape(c, spiky(x, y, r * g, 9, sd), col[0], 4); shape(c, spiky(x, y, r * g * .74, 9, sd), col[1], 0); shape(c, spiky(x, y, r * g * .46, 9, sd), WHITE, 0);
  }
  // 물보라 왕관(바다) 또는 흙먼지(육지). dust를 주면 어디서나 그 색 먼지
  function spray(c, x, y, r, t, sea, sd = 0, D = .5, dust = null) {
    const k = t / D; if (k < 0 || k >= 1) return; const o = outC(k);
    if (sea && !dust) {
      ring(c, x, y + 4, r * (.5 + .9 * o), r * (.2 + .34 * o), 7 * (1 - k), FOAM); const A = [], B = [];
      for (let i = 0; i < 7; i++) { const u = i / 3 - 1, h = r * (1.35 - .55 * u * u) * (.75 + .4 * R(sd + i)) * sin(PI * min(1, .28 + k * .8)), bx = x + u * r * (.42 + .3 * o), px = bx + u * r * .5 * (.4 + o), w = r * .17 * (1 - k * .6), f = q => [[bx - w * q, y + 4], [mix(bx, px, .55) - w * .75 * q, y - h * .55 * q], [px, y - h * (q < 1 ? .74 : 1)], [mix(bx, px, .55) + w * .75 * q, y - h * .5 * q], [bx + w * q, y + 4]]; A.push(f(1)); B.push(f(.52)); }
      if (k < .84) { batch(c, A, SKY, 3); batch(c, B, WHITE, 0); }
    } else {
      const d = [], C = dust || [DUST2, DUST]; for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI, q = r * (.35 + .85 * o) * (.8 + .35 * R(sd + i)); d.push([x + cos(a) * q, y + 2 + sin(a) * q * .42 - 8 * k, r * .27 * (.7 + .5 * R(sd + i + 5)) * sin(PI * min(1, .4 + k * .6))]); }
      dots(c, d, C[0], 3); dots(c, d.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .2, p[2] * .74]), C[1], 0);
    }
    const f = []; for (let i = 0; i < 9; i++) { const p = fly(x, y - 6, k * .5, sd + i * 3, r * 4.4, r * 6.4); f.push([p[0], p[1], r * .11 * (1 - k) * (.6 + R(sd + i + 7))]); } dots(c, f, dust ? WHITE : sea ? WHITE : WOOD, 2.4);
  }
  // ───────────────────────── 베기 도우미(이순신·어영담·곽재우·사명대사가 함께 쓴다. kit으로 내보낸다)
  // 밝은 곳은 하나: 날이 지나는 앞 끝과 맞은 순간만 희고, 지나온 꼬리는 짙은 색으로 가늘어지며 갈라져 끊긴다.
  // m = { x, y, rx, ry, a0(꼬리), a1(앞 끝), w(가장 두꺼운 곳 px), wav(나부낌 px), ph }. v는 꼬리 0~앞 끝 1, f는 바깥 0~안쪽 1
  const onBlade = (m, v, f) => { const a = mix(m.a0, m.a1, v), d = m.w * (.36 + .64 * cl(v)) * min(1, max(0, 1 - v) / .22) ** .8 * f + (m.wav ? m.wav * sin(v * 11 - m.ph + f) * (1 - v) : 0); return [m.x + cos(a) * (m.rx - d * 1.1), m.y + sin(a) * (m.ry - d)]; };
  const lens = (m, v0, v1, f0, f1, n = 9) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n, k = sin(PI * u ** 1.3), f = (f0 + f1) / 2, h = (f1 - f0) / 2 * k, v = mix(v0, v1, u); A.push(onBlade(m, v, f - h)); B.push(onBlade(m, v, f + h)); } return A.concat(B.reverse()); };
  function blade(c, m, C, hot = 0, loose = 0, lw = 3.5) { // C = [짙은 몸통, 결, 앞 끝의 빛]
    const P = [], p = (v, f) => P.push(onBlade(m, v, f)); for (let i = 0; i <= 18; i++) p(i / 18, i ? 0 : .14); for (let i = 11; i >= 0; i--) p(mix(.34, .97, i / 11), 1);
    p(.17, .94); p(.27, .84); p(.4, .7); p(.24, .6); p(.08, .55); p(.2, .45); p(.33, .32); p(.16, .22); // 갈라진 꼬리
    const L = [P]; if (loose > .05) L.push(lens(m, -.17 * loose, -.04, .0, .6, 5), lens(m, .0, .12, .78, 1.15, 5)); // 끊겨 떨어진 토막
    batch(c, L, C[0], lw); c.beginPath(); poly(c, lens(m, .4, .97, .06, .46)); fill(c, C[1]);
    if (hot > .05) { c.beginPath(); poly(c, lens(m, mix(.94, .58, hot), 1, .04, .74)); fill(c, C[2]); }
  }
  // 휘두르는 획: 0~0.07초에 다 그어지고 0.1~0.34초에 꼬리부터 사라진다. n=1이면 아래에서 위로. 끝나면 앞 끝에서 조각 셋이 떨어진다
  const SLIV = [[-1.7, 0], [-.2, -.44], [1, 0], [-.1, .4]];
  function slash(c, o, n, t, C, bits = 1) {
    if (t < 0) return; const up = n === 1, a0 = up ? .5 * PI : -.2 * PI, a1 = up ? 1.36 * PI : -1.26 * PI, h = .62 + .38 * outC(seg(t, 0, .07)), l = io(seg(t, .1, .34)), d = up ? 1 : -1;
    if (h - l > .08) blade(c, { ...o, a0: mix(a0, a1, l), a1: mix(a0, a1, h), w: o.w * (1 - .6 * l) }, C, 1 - seg(t, .09, .2), seg(t, .05, .12) * (1 - l));
    const k = seg(t, .07, .4); if (bits && k > 0 && k < 1) { const L = []; for (let i = 0; i < 3; i++) { const a = a1 - d * i * .26, q = outC(k) * (30 + 16 * i), tx = -sin(a) * o.rx * d, ty = cos(a) * o.ry * d, g = hypot(tx, ty) || 1; L.push(spin(o.x + cos(a) * (o.rx + 6 * i) + tx / g * q, o.y + sin(a) * (o.ry + 6 * i) + ty / g * q + 60 * k * k, SLIV, atan2(ty, tx), o.w * (.42 - .09 * i) * (1 - inC(k)))); } batch(c, L, C[0], 2.6); }
  }
  // 맞은 순간의 별 하나. 0.08초면 끝난다
  function zap(c, x, y, r, t, col, rot = .16) { if (t < 0 || t > .085) return; const g = t < .03 ? .86 + 8 * t : 1.1 - (t - .03) * 9, P = []; for (let i = 0; i < 16; i++) { const a = rot + i * PI / 8, q = r * g * (i % 2 ? .34 : i % 4 ? .74 : 1.5); P.push([x + cos(a) * q, y + sin(a) * q * .9]); } shape(c, P, col, 4); shape(c, P.map(p => [mix(x, p[0], .72), mix(y, p[1], .72)]), WHITE, 0); }
  // 별 뒤에 남는 것: 발치의 연기 세 덩이와 뾰족한 조각 n개. o = { col, col2, puff: [그늘, 밝은 면], n, sd, v }
  function crumbs(c, x, y, r, t, o) {
    const k = seg(t, .035, .5), sd = o.sd || 0; if (k <= 0 || k >= 1) return; const e = outC(k), D = [], A = [], B = [];
    if (o.puff) { for (let i = 0; i < 3; i++) { const q = r * [.5, .64, .4][i] * sin(PI * min(1, .34 + .68 * k)), X = x + (i - 1.15) * r * (.55 + .75 * e), Y = y - r * .16 - (8 + 9 * R(sd + i)) * k; D.push([X, Y, q], [X + q * (i ? .85 : -.85), Y + q * .32, q * .62]); } dots(c, D, o.puff[0], 3); dots(c, D.map(p => [p[0] - p[2] * .14, p[1] - p[2] * .22, p[2] * .72]), o.puff[1], 0); }
    for (let i = 0; i < o.n; i++) { const a = PI + (i + .5) / o.n * PI + (R(sd + i) - .5) * .5, q = r * .5 + (o.v || 62) * (.7 + .5 * R(sd + i + 7)) * e, X = x + cos(a) * q * 1.15, Y = y - r * .8 + sin(a) * q * .8 + 74 * k * k; (o.col2 && i % 3 === 1 ? B : A).push(spin(X, Y, SLIV, a + k * 1.6, r * (.24 + .12 * R(sd + i + 3)) * (1 - inC(k)))); } batch(c, A, o.col, 2.6); batch(c, B, o.col2, 2.6);
  }
  // 바닥에 잠깐 남는 가는 자국
  const scar = (c, x, y, w, t, sea) => { const g = outC(seg(t, 0, .08)), h = (sea ? 4.5 : 5.5) * (1 - inC(seg(t, .2, .52))); if (t < 0 || h < .6) return; c.beginPath(); poly(c, [[x - w * g, y + 3], [x - w * .2, y - h], [x + w * .9 * g, y - 2], [x + w * .1, y + h * .7]]); if (sea) { ink(c, 5); fill(c, FOAM); } else fill(c, 'rgba(26,33,64,.5)'); };
  const PUFFS = sea => sea ? [SKY, WHITE] : [DUST2, DUST], AURUM = ['#A8620F', GOLD, LEMON];
  // 겹: 세 번째 공격이면 하나, 단계마다 하나씩(금빛) 더. 바깥, 안쪽 차례로 놓인다
  function layers(c, o, n, t, lv, C) { const L = []; for (let i = 1; i < lv; i++) L.push(AURUM); if (n === 2) L.unshift([C[1], C[3], C[3]]); L.forEach((q, i) => { const k = [1.27, .74, 1.46][i]; slash(c, { ...o, rx: o.rx * mix(1, k, .7), ry: o.ry * k, w: o.w * [.56, .4, .4][i] }, n, t - .022 * (i + 1), q, 0); }); }

  // ───────────────────────── 이순신의 조각: 은빛 칼, 파란 물결 붓획, 금 못, 붉은 술
  const STEEL = '#CBD5E7', STEEL2 = '#8E9CBB', TASS = '#E44036', TASS2 = '#A8242A';
  // 술 한 가닥: (x, y)에 매여 (dx, dy) 쪽으로 나부낀다
  function tassel(c, x, y, dx, dy, len, w, t) { const l = hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, P = []; for (let i = 0; i < 12; i++) { const u = 1 - i / 11, s = sin(u * 5 - t * 24) * len * .13 * u; P.push([x + ux * len * u - uy * s, y + uy * len * u + ux * s + len * .16 * u * u]); } brush(c, P, u => w * (1.05 - .6 * u), { col: TASS, shade: TASS2, lite: '#FF8A78', dry: len * .24, seed: 3, cap: .5, lw: 3, fine: false }); dots(c, [[x, y, w * .8]], GOLD, 2.8); }
  // 금 못 불꽃
  const studs = (c, L) => { dots(c, L, GOLD, 2.8); dots(c, L.map(p => [p[0] - p[2] * .25, p[1] - p[2] * .3, p[2] * .4]), LEMON, 0); };
  const YI = ['#14296F', BLUE, WHITE, SKY]; // 남색 꼬리, 파란 결, 흰 앞 끝
  // 커다란 은빛 칼. 코등이(x, y)에서 a 쪽(0이 왼쪽)으로 L만큼
  function sword(c, x, y, L, w, a, t) {
    const S = p => spin(x, y, p, a), h = S([[w * 2.6, 0]])[0]; tassel(c, h[0], h[1], cos(a), sin(a) + .5, w * 4.6, w * .62, t);
    shape(c, S([[0, -w * .42], [w * 2.6, -w * .42], [w * 2.6, w * .42], [0, w * .42]]), NAVY, 3.5); shape(c, S([[0, -w], [-L + w * 2.4, -w], [-L, -w * .55], [-L + w * 1.1, w], [0, w]]), STEEL, 4); c.beginPath(); poly(c, S([[0, w * .12], [-L + w * .8, w * .12], [-L + w * 1.1, w], [0, w]])); fill(c, STEEL2); c.beginPath(); poly(c, S([[-w, -w * .72], [-L + w * 2.4, -w * .72], [-L + w * 2, -w * .34], [-w, -w * .34]])); fill(c, WHITE);
    oval(c, x, y, w * .62, w * 1.75, GOLD, 3.5, a); oval(c, x - w * .12, y - w * .2, w * .26, w * 1.1, LEMON, 0, a);
  }

  // ───────────────────────── 곽재우의 조각: 나부끼는 붉은 옷자락, 흰 말발굽 먼지, 말발굽 자국, 먹 점
  const PUFF = ['#D8CDBE', WHITE], GW = ['#8A1238', RED, '#FFF1F3', ROSE]; // 짙은 붉은색 꼬리, 붉은 결, 흰 앞 끝
  // 말발굽 자국 하나의 모양
  const hoofPts = (x, y, s, a) => { const o = [], n = 9; for (let i = 0; i <= n; i++) { const b = -2.3 + i / n * 4.6; o.push([cos(b), sin(b)]); } for (let i = n; i >= 0; i--) { const b = -2.1 + i / n * 4.2; o.push([cos(b) * .5 - .05, sin(b) * .52]); } return spin(0, 0, o, a + PI, s).map(p => [x + p[0], y + p[1] * .55]); };
  const hoofs = (c, L, sea) => { const A = []; for (const [x, y, s] of L) if (s > 1.5) A.push(hoofPts(x, y, s, 0)); if (!A.length) return; if (sea) batch(c, A, FOAM, 2.6); else batch(c, A, '#5A3320', 0); };
  // 먼지로 빚은 흰 말 머리. 왼쪽을 본다
  function horse(c, x, y, s) {
    if (s < 4) return; const m = L => L.map(p => [x + p[0] * s, y + p[1] * s]); dots(c, [[.5, .95, .5], [1.0, .8, .4], [.05, 1.1, .38], [1.42, .98, .26]].map(q => [x + q[0] * s, y + q[1] * s, q[2] * s]), PUFF[0], 3); dots(c, [[.62, -.6, .24], [.8, -.25, .27], [.95, .15, .28], [1.08, .52, .28]].map(q => [x + q[0] * s, y + q[1] * s, q[2] * s]), '#F0E2C4', 3);
    shape(c, m([[.26, -.72], [.34, -1.14], [.56, -.7]]), WHITE, 3); c.beginPath(); soft(c, m([[1.0, 1.05], [.86, .2], [.6, -.5], [.3, -.82], [-.06, -.66], [-.42, -.28], [-.92, .1], [-1.12, .42], [-.92, .7], [-.5, .66], [-.16, .44], [.02, .74], [-.02, 1.2], [.5, 1.35]])); ink(c, 7); fill(c, WHITE); c.beginPath(); soft(c, m([[1.0, 1.05], [.8, .5], [.4, .5], [.1, .62], [-.02, 1.2], [.5, 1.35]])); fill(c, '#DCE3F0');
    dots(c, [[.08, -.74, .2], [.3, -.84, .19], [-.08, -.6, .13]].map(q => [x + q[0] * s, y + q[1] * s, q[2] * s]), '#F0E2C4', 2.6); c.beginPath(); line(c, m([[-.62, -.16], [-.5, .28], [-.3, .56]])); c.moveTo(x - .5 * s, y + .28 * s); c.lineTo(x + .46 * s, y - .02 * s); ink(c, max(6, s * .15)); c.beginPath(); line(c, m([[-.62, -.16], [-.5, .28], [-.3, .56]])); c.moveTo(x - .5 * s, y + .28 * s); c.lineTo(x + .46 * s, y - .02 * s); ink(c, max(3, s * .08), WOOD); dots(c, [[-.98, .36, .05], [-.06, -.2, .1]].map(q => [x + q[0] * s, y + q[1] * s, q[2] * s]), INK, 0); shape(c, m([[-.26, -.44], [.12, -.36], [.1, -.28]]), INK, 0);
  }

  // ───────────────────────── 기본 공격
  const hit = {
    yi: {
      dur: .7,
      draw(c, t, a) {
        const { x, y, tx, ty } = a, lv = lvOf(a.lv), n = (a.n || 0) % 3, len = a.len || 140, big = n === 2; if (t < 0 || t > (big ? .7 : .58)) return; c.save();
        const z = big ? 1.3 : 1, o = { x: x + 6 - 16 * outC(seg(t, 0, .3)), y: y - (a.h || 88) * .5, rx: len * (.95 + .04 * lv), ry: (56 + 6 * lv) * z, w: (27 + 3 * lv) * z };
        scar(c, tx, ty + 5, (30 + 6 * lv) * z, t, a.sea); layers(c, o, n, t, lv, YI); slash(c, o, n, t, YI);
        crumbs(c, tx, ty, (22 + 2 * lv) * z, t, { col: BLUE, puff: PUFFS(a.sea), n: 3 + lv, sd: n * 9, v: 58 * z });
        const k = seg(t, .04, .46), S = []; if (k > 0 && k < 1) for (let i = 0; i < 1 + lv; i++) { const p = fly(tx - 6, ty - 30, k * .4, n * 7 + i, 150 * z, 230, 760); S.push([p[0], p[1], 5.5 * (1 - k * k)]); } studs(c, S); // 금 못
        zap(c, tx - 4, ty - 32, (30 + 4 * lv) * z, t, SKY); c.restore();
      }
    },
    gwak: {
      dur: .7,
      draw(c, t, a) {
        const { x, y, tx, ty } = a, lv = lvOf(a.lv), n = (a.n || 0) % 3, len = a.len || 140, big = n === 2; if (t < 0 || t > (big ? .7 : .58)) return; c.save();
        const z = big ? 1.3 : 1, o = { x: x + 6 - 16 * outC(seg(t, 0, .3)), y: y - (a.h || 88) * .5, rx: len * (.95 + .04 * lv), ry: (53 + 6 * lv) * z, w: (31 + 3 * lv) * z, wav: 8, ph: a.calm ? 0 : t * 26 };
        const H1 = [], nh = 2 + lv; for (let i = 0; i < nh; i++) H1.push([mix(x - 34, tx - 14, i / (nh - 1)), y + 6 + (i % 2 ? 7 : -5), (8.5 + lv) * seg(t, i * .02, .05 + i * .02) * (1 - inC(seg(t, .3, .54)))]); hoofs(c, H1, a.sea); // 말발굽 자국
        layers(c, o, n, t, lv, GW); slash(c, o, n, t, GW);
        if (lv > 2 && big) { const u = seg(t, 0, .38), g = 40 * (.6 + .4 * outC(seg(t, 0, .08))) * (1 - inC(seg(u, .55, 1))); if (u < 1) horse(c, mix(x - 40, tx - 70, outC(u)), y - (a.h || 88) * .5 + 6 - 12 * sin(PI * u), g); } // 먼지로 빚은 흰 말이 내달린다
        crumbs(c, tx, ty, (23 + 2 * lv) * z, t, { col: RED, col2: INK, puff: PUFF, n: 4 + lv, sd: n * 9 + 4, v: 62 * z });
        zap(c, tx - 4, ty - 32, (30 + 4 * lv) * z, t, ROSE, -.2); c.restore();
      }
    }
  };

  // ───────────────────────── 이순신 「학익진」: 판옥선이 초승달로 늘어서 한꺼번에 쏜다
  function ship(c, x, y, h, im) {
    if (has(im)) { const m = mini(im, 220), w = h * m.width / m.height; c.drawImage(m, x - w / 2, y - h, w, h); return; }
    const m = p => p.map(q => [x + q[0] * h, y + q[1] * h]); shape(c, m([[-.02, -.6], [-.02, -1], [.03, -1], [.03, -.6]]), WOOD); shape(c, m([[.03, -1], [.3, -.92], [.03, -.8]]), BLUE); shape(c, m([[-.4, -.62], [.42, -.62], [.4, -.36], [-.38, -.36]]), WOOD); shape(c, m([[-.6, -.4], [.62, -.4], [.5, -.02], [-.42, -.02]]), WOOD2);
  }
  function rise(c, f, t, e) { // 물에서 솟는 배
    const { x, y, h, i } = f, g = back(seg(t, f.b, f.b + .3)) * (1 - inC(seg(t, 2.14 + abs(f.u) * .1, 2.42 + abs(f.u) * .1))); if (g < .03) return; const b = e.calm ? 0 : sin(t * 5 + i) * 2, z = min(1, g * 1.4), kick = 7 * sin(PI * seg(f.n, 0, .2)); oval(c, x, y - 1, h * .74 * z, h * .2 * z, '#1E8FD6', 3); oval(c, x, y - 2, h * .6 * z, h * .14 * z, SKY); c.save(); c.beginPath(); c.rect(x - h * 1.2, y - h * 1.6, h * 2.4, h * 1.6 + 2); c.clip(); ship(c, x + kick, y + 4 + b + (1 - g) * h * 1.05, h, e.img && e.img.panok); c.restore();
    const F = []; for (let j = 0; j < 9; j++) { const u = j / 4 - 1; F.push([x + u * h * .62 * z, y + 2 - (1 - abs(u)) * 1.5 + 2 * sin(t * 7 + j + i), (5.5 + 3.5 * R(i * 9 + j)) * z * h / 80]); } dots(c, F, FOAM, 2.6);
  }
  const midY = e => cl(e.hero.y, 318, 340) + 10, bow = (e, u) => { const s = 1 + .06 * (lvOf(e.lv) - 1); return [e.hero.x - 60 - 205 * (1 - cos(u * 1.32)) * s, midY(e) + sin(u * 1.32) * 102 * s]; }; // 가운데가 우리 쪽으로 불룩한 초승달
  const fleet = (e, t) => { const lv = lvOf(e.lv), n = 5 + lv, o = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, [x, y] = bow(e, u); let sh = 9; (e.spots || []).forEach((_, j) => { const d = t - (yi1.at(j) - .3); if ((j * 5 + 2) % n === i && d >= 0) sh = min(sh, d); }); o.push({ i, u, x, y, h: (64 + 8 * u) * (1 + .07 * (lv - 1)), b: .16 + abs(u) * .18, n: sh }); } return o; };
  // 포탄이 떨어져 터진다: 별 하나 → 뭉게구름 하나와 조각
  function shellHit(c, x, y, n, s, sea, sd) {
    if (n < 0 || n > .56) return; const k = seg(n, .05, .5), d = [];
    if (k > 0 && k < 1) { for (let i = 0; i < 4; i++) { const a = PI + (i + .3 * R(sd + i)) / 3 * PI, q = 21 * s * outC(k); d.push([x + cos(a) * q, y - 9 * s + sin(a) * q * .7 - 16 * k, 17 * s * (.8 + .4 * R(sd + i + 8)) * sin(PI * min(1, .4 + k * .6))]); } dots(c, d, '#8FA6CC', 3); dots(c, d.map(p => [p[0] - p[2] * .15, p[1] - p[2] * .2, p[2] * .72]), WHITE, 0); }
    crumbs(c, x, y - 2, 24 * s, n, { col: sea ? SKY : WOOD, col2: FIRE, n: 5, sd, v: 58 * s }); zap(c, x, y - 20 * s, 36 * s, n, GOLD, .16 + sd);
  }
  const yi1 = {
    id: 'yi1', name: '학익진', owner: '이순신', pre: .7, dur: 2.6,
    at: i => .75 + .16 * i,
    under(c, t, e) {
      const lv = lvOf(e.lv), hx = e.hero.x, hy = e.hero.y, T = e.calm ? 0 : t; c.save(); const h = outC(seg(t, .02, .4)), q = 1 - inC(seg(t, 2.16, 2.54));
      if (h * q > .04) { // 배들이 올라탈 커다란 초승달 물결
        const A = [], B = [], s = [], w = u => (3 + (36 + 5 * lv) * max(0, cos(u * 1.32))) * q; for (let i = 0; i <= 30; i++) { const u = (i / 15 - 1) * 1.17 * h, p = bow(e, u); A.push([p[0] - w(u) * .95 + 2 * sin(i * 1.7 + T * 6), p[1] + 2]); B.push([p[0] + w(u) * 1.35 + 14, p[1] + 2]); } const mixP = (k0, k1) => A.map((p, i) => [mix(p[0], B[i][0], k0), mix(p[1], B[i][1], k0)]).concat(A.map((p, i) => [mix(p[0], B[i][0], k1), mix(p[1], B[i][1], k1)]).reverse());
        shape(c, mixP(0, 1), BLUE, 4); c.beginPath(); poly(c, mixP(.7, .97)); fill(c, NAVY); c.beginPath(); poly(c, mixP(.05, .2)); fill(c, SKY); c.beginPath(); poly(c, mixP(.36, .43)); fill(c, SKY); for (let i = 1; i < 30; i += 2) s.push([A[i][0], A[i][1], (6 + 3 * R(i)) * q]); dots(c, s, FOAM, 3); }
      const g = back(seg(t, 0, .2)) * (1 - seg(t, .5, .75)); if (g > .03) { ring(c, hx, hy + 2, 62 * g, 26 * g, 7, SKY); ring(c, hx, hy + 2, 40 * g, 17 * g, 5, GOLD); }
      for (const f of fleet(e, t)) if (f.y < hy) rise(c, f, t, e);
      (e.spots || []).forEach(([x, y], i) => { const a = yi1.at(i), k = seg(t, a - .5, a - .3) * (t < a ? 1 : 0), n = (t - a) / .5, z = .85 + .15 * lv; if (k > 0) { const r = 1.5 - .5 * back(k); ring(c, x, y + 3, 32 * r, 14 * r, 4.5 * k, GOLD); oval(c, x, y + 3, 15 * k, 6 * k, 'rgba(26,33,64,.35)'); } if (n >= 0 && n < 1) ring(c, x, y + 3, (22 + 42 * outC(n)) * z, (9 + 18 * outC(n)) * z, 6 * (1 - n), FOAM); }); c.restore();
    },
    over(c, t, e) {
      const lv = lvOf(e.lv), hx = e.hero.x, hy = e.hero.y, F = fleet(e, t), s = [1, 1.18, 1.38][lv - 1], T = e.calm ? 0 : t; c.save(); for (const f of F) if (f.y >= hy) rise(c, f, t, e);
      if (t < .62) { const o = { x: hx + 2, y: hy - 44, rx: 92 + 10 * lv, ry: 64 + 6 * lv, w: 30 + 3 * lv }; layers(c, o, 1, t - .02, lv, YI); slash(c, o, 1, t - .02, YI); const k = back(seg(t, .1, .26)) * (1 - inC(seg(t, .46, .62))); if (k > .05) { sword(c, hx - 20, hy - 74, (88 + 14 * lv) * k, 9 * k, .5, T); const p = spin(hx - 20, hy - 74, [[-(88 + 14 * lv) * k, 0]], .5)[0]; zap(c, p[0], p[1], 20, t - .27, GOLD); } } // 칼을 들어 명을 내린다
      for (const f of F) spray(c, f.x, f.y, f.h * .42, t - f.b - .04, true, f.i * 11, .46);
      const S = e.spots || [], ord = S.map((_, i) => i).sort((a, b) => S[a][1] - S[b][1]); for (const i of ord) shellHit(c, S[i][0], S[i][1], t - yi1.at(i), s, e.sea, i * 13);
      S.forEach(([x, y], i) => {
        const a = yi1.at(i), f = F[(i * 5 + 2) % F.length], x0 = f.x - f.h * .55, y0 = f.y - f.h * .42, k = seg(t, a - .3, a), n = t - a + .3; if (n > 0 && n < .5) { const D = []; for (let j = 0; j < 3; j++) D.push([x0 - 8 - 30 * outC(n * 2) * (.3 + .35 * j), y0 + (j - 1) * 6 * outC(n * 2) - 14 * n, (12 - 2.5 * j) * sin(PI * min(1, .35 + n * 1.3))]); dots(c, D, WHITE, 2.8); } zap(c, x0 - 8, y0, 18 * s, n, FIRE, 0); if (k <= 0 || k >= 1) return; // 포구의 불빛과 연기
        const pt = u => [mix(x0, x, u), mix(y0, y - 10, u) - sin(u * PI) * 100], P = []; for (let j = 0; j < 9; j++) P.push(pt(mix(max(0, k - .34), k, j / 8))); brush(c, P, u => .8 + 6 * u * s, { col: BLUE, dry: 0, lw: 2.6 }); const p = pt(k); dots(c, [[p[0], p[1], 9.5 * s]], IRON, 3.4); dots(c, [[p[0] - 3 * s, p[1] - 3 * s, 3 * s]], WHITE, 0);
      }); c.restore();
    }
  };

  // ───────────────────────── 곽재우 「붉은 돌진」
  // 장수 그림을 발밑 (x, y)에 세운다. kx=-1이면 오른쪽을 본다
  function stand(c, im, src, x, y, hh, kx = 1, rot = 0, al = 1) { const w = hh * im.naturalWidth / im.naturalHeight, fx = im.wide ? .5 - im.dx / im.wide : .5, fy = im.tall ? 1 - im.dy / im.tall : .95; c.save(); c.globalAlpha *= al; c.translate(x, y); c.scale(kx, 1); c.rotate(rot); c.imageSmoothingQuality = 'high'; c.drawImage(src, -w * fx, -hh * fy, w, hh); c.restore(); }
  const way = (e, u, b) => [e.hero.x - (e.reach || 280) * u, e.hero.y + (b ? 15 : -5) * sin(PI * io(u))], dash = (t, e) => way(e, gwak1.head(t), t > .85);
  const gwak1 = {
    id: 'gwak1', name: '붉은 돌진', owner: '곽재우', pre: .25, dur: 1.5, ownsHero: true,
    head: t => t < .85 ? seg(t, .25, .7) : 1 - seg(t, .85, 1.25),
    under(c, t, e) {
      const lv = lvOf(e.lv); c.save();
      for (const b of [0, 1]) { // 갈 때와 올 때의 붉은 붓획
        const h = b ? seg(t, .85, 1.25) : seg(t, .25, .7), l = inC(b ? seg(t, 1.14, 1.5) : seg(t, .8, 1.2)); if (h - l < .04) continue; const P = [], w = 14 + 4 * lv; for (let i = 0; i < 24; i++) { const u = mix(l, h, i / 23), p = way(e, b ? 1 - u : u, b); P.push([p[0], p[1] - 2]); }
        brush(c, P, u => w * (.5 + .5 * u) * (1 + .1 * sin(u * 11)), { col: GW[0], shade: '#650C2A', dry: 44, seed: 3 + b * 5 }); const H1 = [], N = [], Q = P.slice(-9), M = bone(Q, u => w * (.75 + .25 * u)); grain(c, Q, M, -.3, .3, 0, 1, RED); for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; if (u > h || u < l) continue; const p = way(e, b ? 1 - u : u, b); H1.push([p[0], p[1] + (i % 2 ? w * .5 : -w * .5), 8 + lv]); if (i % 3 === 1) N.push([p[0] + 9, p[1] + (i % 2 ? w * 1.5 : -w * 1.5), 5]); } batch(c, H1.map(p => hoofPts(p[0], p[1], p[2], b ? PI : 0)), INK, 0); dots(c, N, INK, 0); }
      oval(c, ...dash(t, e), 40, 10, 'rgba(26,33,64,.28)'); c.restore();
    },
    over(c, t, e) {
      const lv = lvOf(e.lv), reach = e.reach || 280, im = has(e.hero.img) ? e.hero.img : e.img && e.img.gwak, [x, y] = dash(t, e), out = t > .25 && t < .7, ret = t > .85 && t < 1.25, run = out || ret, kx = t > .78 && t < 1.27 ? -1 : 1, hh = has(im) && im.tall ? im.tall * e.TX : (e.hero.h || 88) * 1.2, T = e.calm ? 0 : t * 22; c.save();
      const D = []; for (let i = 0; i < 12; i++) { const b = i > 5, u = b ? 1 - (i - 6) / 5 : i / 5, n = t - (b ? .85 + (1 - u) * .4 : .25 + u * .45); if (n < 0 || n > .4) continue; const p = way(e, u, b), q = n / .4, r = (12 + 6 * R(i)) * (.85 + .12 * lv) * sin(PI * min(1, .3 + q * .72)), m = b ? -1 : 1, X = p[0] + m * (22 + 30 * q), Y = p[1] + 8 - 14 * q; D.push([X, Y, r], [X + m * r, Y + r * .3, r * .7]); } dots(c, D, PUFF[0], 3); dots(c, D.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .2, p[2] * .76]), WHITE, 0); // 흰 말발굽 먼지
      const gather = seg(t, 0, .27); if (gather < 1) { const m = { x: e.hero.x + 8, y: e.hero.y - 44, rx: 88 + 9 * lv, ry: 58 + 7 * lv, a0: -.1 * PI + 1.9 * PI * inC(gather), a1: -.1 * PI + 1.9 * PI * outC(cl(gather * 1.6)), w: 28 + 3 * lv, wav: 7, ph: T }; if (m.a1 - m.a0 > .3) blade(c, m, GW, 1 - gather, 1 - gather); } // 옷자락이 말을 휘감는다
      const near = (e.foes || []).filter(f => f.x < e.hero.x - 10 && f.x > e.hero.x - reach - 40 && abs(f.y - e.hero.y) < 72).slice(0, 10), spots = near.length ? near.map(f => [f.x, f.y - min(f.h || 60, 90) * .5]) : [1, 2, 3, 4].map(i => [e.hero.x - reach * i / 4.6, e.hero.y - 40]); // 꿰뚫린 적마다 번쩍
      spots.forEach(([px, py], i) => { const u = cl((e.hero.x - px) / reach); for (const n of [t - (.25 + .45 * u), t - (.85 + .4 * (1 - u))]) { crumbs(c, px, py + 14, 17 + 2 * lv, n, { col: RED, col2: INK, n: 3, sd: i * 7, v: 44 }); zap(c, px, py, 22 + 3 * lv, n, ROSE, i); } });
      const wind = (px, py, L, w, sd) => { const P = []; for (let i = 0; i < 16; i++) { const u = 1 - i / 15; P.push([px + kx * (14 + u * L), py - 6 * u + sin(u * 6 - T + sd) * w * .8 * u]); } brush(c, P, u => w * (.45 + .6 * u), { col: GW[0], lite: RED, fine: false, dry: L * .22, seed: sd, cap: .4 }); }; // 뒤로 길게 나부끼는 옷자락
      if (run) { const s = min(1, (out ? gwak1.head(t) : 1 - gwak1.head(t)) * 3); wind(x, y - 58, (110 + 34 * lv) * s, 15 + 3 * lv, 1); if (lv > 1) wind(x, y - 36, (90 + 28 * lv) * s, 9 + 2 * lv, 4); }
      if (has(im)) {
        const pose = q => { const p = dash(q, e), r = (q > .25 && q < .7) || (q > .85 && q < 1.25), up = r && !e.calm ? abs(sin(q * 21)) * 9 : 0, b = q < .25 ? .2 * sin(PI * seg(q, 0, .25)) : q > .7 && q < .86 ? .34 * sin(PI * seg(q, .7, .86)) : q > 1.25 ? .1 * sin(PI * seg(q, 1.25, 1.42)) : r ? -.1 + (e.calm ? 0 : .06 * sin(q * 21)) : 0; return [p[0], p[1] + 4 - up - (q > .7 && q < .86 ? 16 * sin(PI * seg(q, .7, .86)) : 0), b]; };
        if (run) for (let j = lv > 1 ? 2 : 1; j > 0; j--) { const q = t - j * .05; if (out ? q < .25 : q < .85) continue; const p = pose(q); stand(c, im, mini(im, 256, j % 2 ? RED : GW[0]), p[0], p[1], hh, kx, p[2], .6 - j * .14); } // 잔상
        if (lv > 1 && run) for (const d of [-1, 1]) if (d < 0 || lv > 2) { const p = pose(max(out ? .25 : .85, t - .06)); stand(c, im, mini(im, 256, INK), p[0] + kx * 24, p[1] + d * 36 + 1, hh * .86, kx, p[2]); stand(c, im, mini(im, 256, d < 0 ? ROSE : RED), p[0] + kx * 24, p[1] + d * 36, hh * .81, kx, p[2]); } // 함께 달리는 붉은 그림자
        const p = pose(t); stand(c, im, mini(im, 256), p[0], p[1], hh, kx, p[2]);
      }
      if (run) { blade(c, { x: x + kx * 4, y: y - 46, rx: (72 + 8 * lv) * kx, ry: 60 + 7 * lv, a0: PI * 1.5, a1: PI * .72, w: 24 + 3 * lv }, GW, .8); const L = []; for (let i = 0; i < 3; i++) { const q = (t * 5 + R(i)) % 1, yy = y - 14 - 34 * i, xx = x + kx * (46 + 80 * q), ln = 48 * (1 - q) + 14; L.push([[xx, yy], [xx + kx * ln, yy - 2.6], [xx + kx * ln, yy + 2.6]]); } batch(c, L, WHITE, 2.2); } // 앞을 가르는 옷자락과 속도선
      crumbs(c, e.hero.x - reach, e.hero.y + 4, 26 + 4 * lv, t - .7, { col: RED, col2: INK, puff: PUFF, n: 4 + lv, sd: 9, v: 130 });
      const n = t - .7; if (n > 0 && n < .36) { const h = outC(seg(n, 0, .14)), l = io(seg(n, .14, .36)); if (h - l > .05) blade(c, { x: e.hero.x - reach, y: e.hero.y - 46, rx: 92 + 12 * lv, ry: 62 + 8 * lv, a0: mix(.2 * PI, 2.1 * PI, l), a1: mix(.2 * PI, 2.1 * PI, h), w: 32 + 4 * lv, wav: 7, ph: T }, GW, 1 - seg(n, .1, .24), 1 - l); } zap(c, e.hero.x - reach - 22, e.hero.y - 42, 40 + 8 * lv, t - .7, lv > 1 ? GOLD : ROSE); // 돌아서며 한 바퀴
      crumbs(c, e.hero.x, e.hero.y + 4, 22 + 3 * lv, t - 1.2, { col: RED, puff: PUFF, n: 0, sd: 5 }); c.restore();
    }
  };

  // ───────────────────────── 장수 여섯의 색과 무늬 (컷인, 맞대결)
  // c: 바탕, 그늘, 밝은 결, 테 / bg: 필살기 막 / ray: 집중선 / tx: 글자 아랫빛 / eye: 그림 속 눈 자리
  const LOOK = {
    yi: { eye: [.55, .475], c: [BLUE, NAVY, '#4C8CF2', GOLD], bg: '#0E1738', ray: ['#2A55B8', SKY], tx: SKY },
    eo: { eye: [.484, .449], c: ['#149A8E', '#0C6A70', '#3CC7B6', GOLD], bg: '#08262F', ray: ['#12616A', '#7DF0DE'], tx: '#8FF2E2' },
    na: { eye: [.433, .43], c: ['#B4713A', '#7E4A25', '#D2924F', '#E4E8F0'], bg: '#24160F', ray: ['#6B4024', '#FFD79A'], tx: '#FFD79A' },
    gwak: { eye: [.38, .345], c: [RED, WINE, '#FF5C80', '#FFF3E6'], bg: '#1E1026', ray: ['#6A1B44', '#FFD3DD'], tx: '#FFB3C4' },
    gwon: { eye: [.445, .47], c: ['#33488F', '#1F2F66', '#5B77C9', GOLD], bg: '#0F1530', ray: ['#33468E', '#DCE6FF'], tx: '#BFD0FF' },
    samyeong: { eye: [.42, .475], c: ['#6CCBEA', '#3796C4', '#B5ECFA', INK], bg: '#0F2036', ray: ['#2F6E98', '#E3FAFF'], tx: '#A8EBFF' },
    // as: 등 뒤 무늬를 함께 쓰는 장수, dr: 앞을 스쳐 가는 소품을 함께 쓰는 장수
    jeongun: { eye: [0.485, 0.43], eyes: [[0.485, 0.43], [0.45, 0.42], [0.43, 0.49]], c: ['#3FA9E8', '#1F6FB4', '#7CCBF6', GOLD], bg: '#0B2038', ray: ['#1F6FB4', '#BFE9FF'], tx: '#BFE9FF', as: 'yi', dr: 'yi' },
    gwonjun: { eye: [0.56, 0.53], eyes: [[0.56, 0.53], [0.545, 0.54], [0.52, 0.54]], c: ['#7A5BD0', '#4B338F', '#A48BEA', GOLD], bg: '#160F30', ray: ['#4B338F', '#DCCFFF'], tx: '#DCCFFF', as: 'gwon', dr: 'yi' },
    jeonggeol: { eye: [0.415, 0.45], eyes: [[0.415, 0.45], [0.435, 0.475], [0.415, 0.63]], c: ['#E0A63A', '#A56F1C', '#F6CB6E', '#FFF3E6'], bg: '#241808', ray: ['#8A5C18', '#FFE6A8'], tx: '#FFE6A8', as: 'gwon', dr: 'yi' },
    simin: { eye: [0.325, 0.465], eyes: [[0.325, 0.465], [0.305, 0.5], [0.285, 0.63]], c: ['#1FA77A', '#116B50', '#58CFA6', GOLD], bg: '#08251D', ray: ['#13684E', '#BFF5E0'], tx: '#BFF5E0', as: 'yi', dr: 'yi' },
    deok: { eye: [0.52, 0.31], eyes: [[0.52, 0.31], [0.56, 0.355], [0.535, 0.36]], c: ['#F08A2C', '#B4561A', '#FFB262', INK], bg: '#26120A', ray: ['#8E3F14', '#FFD9A8'], tx: '#FFD9A8', as: 'gwak', dr: 'na' },
    munbu: { eye: [0.5, 0.47], eyes: [[0.5, 0.47], [0.55, 0.52], [0.53, 0.59]], c: ['#2F6FE0', '#1D479C', '#6C9FF5', '#FFF3E6'], bg: '#0C1734', ray: ['#24509E', '#D6E6FF'], tx: '#D6E6FF', as: 'gwak', dr: 'yi' },
    heojun: { eye: [0.41, 0.475], eyes: [[0.41, 0.475], [0.385, 0.54], [0.405, 0.58]], c: ['#8CC63F', '#5C9129', '#C3EC7A', GOLD], bg: '#16260C', ray: ['#4A7A1E', '#E6F8C4'], tx: '#E6F8C4', as: 'gwon', dr: 'yi' }
  };
  const lookOf = (id, lv) => { const l = LOOK[id] || LOOK.yi, e = l.eyes?.[(lv || 1) - 1]; return e ? { ...l, eye: e } : l; };   // eyes: 단계마다 그림 속 눈 자리가 다른 장수
  const arrow = (c, x, y, s, a) => { const S = p => spin(x, y, p, a, s); shape(c, S([[-6, -2], [58, -2], [58, 2], [-6, 2]]), WOOD, 2.6); shape(c, S([[46, 0], [54, -9], [68, -9], [60, 0], [68, 9], [54, 9]]), FLAG, 2.6); shape(c, S([[-26, 0], [-4, -8], [-4, 8]]), IRON2, 2.8); shape(c, S([[8, -6], [30, -6], [30, 6], [8, 6]]), RED, 2.6); }; // 신기전
  const fish = (c, x, y, s, w) => { shape(c, [[x + s * .7, y], [x + s * 1.4, y - s * .5 + w * s], [x + s * 1.18, y + w * s * .5], [x + s * 1.4, y + s * .5 + w * s]], AMBER, 3); c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s * .1, y - s * .95, x + s * .85, y); c.quadraticCurveTo(x - s * .1, y + s * .95, x - s, y); c.closePath(); ink(c, 6.5); fill(c, GOLD); c.beginPath(); c.moveTo(x - s * .2, y - s * .36); c.quadraticCurveTo(x + s * .02, y, x - s * .2, y + s * .36); c.moveTo(x + s * .14, y - s * .34); c.quadraticCurveTo(x + s * .32, y, x + s * .14, y + s * .34); ink(c, max(2, s * .09), AMBER); dots(c, [[x - s * .58, y - s * .1, max(2, s * .11)]], INK, 0); };
  // 바탕 무늬. 이미 잘라 둔 자리(clip) 안에 x0~x1, y0~y1을 채운다. mv는 왼쪽으로 흐른 거리
  function weave(c, id, x0, y0, x1, y1, mv) {
    const C = lookOf(id).c, w = x1 - x0, h = y1 - y0, md = (v, m) => ((v % m) + m) % m; id = LOOK[id]?.as || id;
    if (id === 'eo') { const r = 25, o = md(-mv, r * 2); c.beginPath(); for (let j = 0; j * r * .82 < h + r; j++) for (let x = x0 - r * 2 + o + (j % 2 ? r : 0); x < x1 + r; x += r * 2) { const y = y0 + j * r * .82 - r; c.moveTo(x + r, y); c.arc(x, y, r, 0, PI); } ink(c, 4.5, C[1]); const F = floor(w / 340) + 1; for (let i = 0; i < F; i++) fish(c, x0 + md(i * 350 + 260 - mv * 1.8, w + 120) - 60, y0 + h * (.26 + .5 * R(i + 3)), 21, .18 * sin(mv * .06 + i)); } // 비늘과 금빛 물고기
    else if (id === 'na') { for (let j = 0; j * 21 < h + 20; j++) { c.beginPath(); for (let i = 0; i <= 26; i++) { const x = x0 + w * i / 26, y = y0 + j * 21 + 5 * sin((x + mv) * .012 + j * 1.9) + 9 * R(j); i ? c.lineTo(x, y) : c.moveTo(x, y); } ink(c, j % 2 ? 5 : 3, j % 3 ? C[1] : C[2]); } const N = []; for (let i = 0; i < w / 120 + 1; i++) { const x = x0 + md(i * 120 - mv, w + 120) - 20; N.push([x, y0 + 20 + 8 * (i % 2), 7], [x + 10, y1 - 20, 7]); } dots(c, N, IRON2, 3); dots(c, N.map(p => [p[0] - 2, p[1] - 2.4, 2.6]), WHITE, 0); } // 나뭇결과 쇠못
    else if (id === 'gwak') { for (let i = 0; i < 6; i++) { const X = x0 + md(R(i + 2) * w * 1.3 - mv * 1.7, w + 420) - 130, y = y0 + h * (.1 + .8 * (i * .37 % 1)), l = 190 + 130 * R(i + 5), P = []; for (let j = 0; j < 9; j++) P.push([X + l * (1 - j / 8), y - 8 + 12 * sin(j * .5 + i)]); brush(c, P, u => (7 + 9 * R(i + 9)) * (.5 + .5 * u), { col: i % 3 ? C[1] : INK, dry: 60, seed: i, lw: 0 }); } const D = []; for (let i = 0; i < 14; i++) D.push([x0 + md(R(i) * w - mv * 1.7, w), y0 + h * R(i + 20), 2 + 6 * R(i + 40)]); dots(c, D, INK, 0); } // 먹 붓획
    else if (id === 'gwon') { const n = max(3, round(h / 44)); for (let i = 0; i < n * 2; i++) { const X = x0 + md(R(i + 1) * w * 1.2 - mv * 2.6, w + 460) - 60, y = y0 + h * ((i % n) + .5) / n + 8 * (R(i + 6) - .5), L = []; for (let j = 0; j < 9; j++) L.push([X + 66 + j * 25, y - j * 1.2 + 5 * sin(j * 1.6 + i), 6.5 + j * 1.25]); dots(c, L, i % 2 ? '#DDE6FA' : WHITE, 2.4); arrow(c, X, y, .84, -.03); } } // 신기전과 연기 줄
    else if (id === 'samyeong') { const A = [], B = []; for (let i = 0; i < w / 64 + 3; i++) { const x = x0 + md(i * 64 - mv, w + 190) - 90, y = y0 + h * R(i + 3), s = 30 + 46 * R(i + 8); (i % 2 ? A : B).push([[x, y - s], [x + s * .7, y - s * .1], [x + s * .2, y + s], [x - s * .6, y + s * .2]]); } batch(c, A, C[2], 0); batch(c, B, C[1], 0); for (let i = 0; i < w / 170 + 1; i++) { const X = x0 + md(i * 175 - mv * 1.5, w + 200) - 80, y = y0 + h * (.3 + .4 * (i % 2)), s = min(1.15, h / 130), k = (P, q) => brush(c, P.map(p => [X + p[0] * s, y + p[1] * s]), u => q * s * (.7 + .5 * sin(PI * u)), { col: INK, dry: 14, seed: i, lw: 0 }); k([[-34, -20], [-6, -24], [30, -28]], 6.5); if (i % 3) { k([[2, -42], [0, -10], [-10, 18], [-34, 38]], 6); k([[2, -6], [16, 16], [38, 34]], 7); } else { k([[-20, -4], [-24, 18], [-20, 34]], 6); k([[-20, 34], [6, 32], [30, 28]], 6.5); k([[4, -40], [4, 0], [2, 26]], 6); } } } // 얼음 조각과 먹 글씨 획
    else { const N = [], s = 44, o = md(-mv, s * 2); for (let j = 0; j * s * .82 < h + s; j++) for (let x = x0 - s * 2 + o + (j % 2 ? s / 2 : 0); x < x1 + s; x += s) N.push([x, y0 + 12 + j * s * .82, 7]); dots(c, N, GOLD, 3); dots(c, N.map(p => [p[0] - 1.8, p[1] - 2.2, 2.6]), LEMON, 0); } // 두정갑의 금 못
  }
  // 앞을 스쳐 가는 소품
  function drift(c, id, t, still) {
    id = LOOK[id]?.dr || id;
    const T = still ? .3 : t, pos = i => { const q = (R(i) + T * (.45 + .5 * R(i + 3))) % 1; return [1020 - q * 1130, (i % 4 ? 540 - 120 * R(i + 8) * sin(q * PI) - 6 : 40 + 70 * R(i + 8)), q]; };
    if (id === 'na') { const A = [], B = []; for (let i = 0; i < 16; i++) { const [x, y] = pos(i), s = 1 + R(i + 5); (i % 3 ? A : B).push(i % 3 ? spin(x, y, [[-26, -9], [22, -12], [28, 4], [-20, 11]], i + T * 5, s) : spin(x, y, [[-30, -3], [16, -4], [16, -11], [24, -11], [24, 11], [16, 11], [16, 4], [-30, 3]], i + T * 6, s)); } batch(c, A, WOOD3, 4); batch(c, B, IRON2, 4); }
    else if (id === 'gwak') { const A = [], B = [], D = []; for (let i = 0; i < 18; i++) { const [x, y] = pos(i), s = 1.5 + 1.6 * R(i + 5); if (i % 3 === 2) D.push([x, y, 4 + 9 * R(i + 6)]); else (i % 3 ? A : B).push(spin(x, y, [[-16, -8], [0, -12], [16, -5], [12, 9], [-2, 4], [-14, 11]], i + T * 4, s)); } dots(c, D, WHITE, 4); batch(c, A, RED, 4); batch(c, B, ROSE, 4); for (let i = 0; i < 2; i++) { const P = [], o = i * 520 - 200 * T; for (let j = 0; j < 16; j++) P.push([560 + o - j * 34, 520 + 14 * i + 22 * sin(j * .6 + T * 7 + i)]); brush(c, P, u => 26 * (.55 + .45 * u), { col: RED, shade: WINE, lite: ROSE, dry: 70, seed: i, lw: 5 }); } }
    else if (id === 'gwon') for (let i = 0; i < 6; i++) { const q = (R(i + 2) + T * (.8 + .4 * R(i))) % 1, x = 1180 - q * 1500, y = (i % 3 ? 470 : 70) + 60 * (R(i + 5) - .5), L = []; for (let j = 0; j < 8; j++) L.push([x + 110 + j * 36, y + 10 * sin(j + i), 10 + j * 2.2]); dots(c, L, WHITE, 3.5); arrow(c, x, y, 1.6, -.04); }
    else if (id === 'samyeong') { const A = [], B = [], D = []; for (let i = 0; i < 18; i++) { const [x, y] = pos(i), s = 14 + 26 * R(i + 5); if (i % 4 === 3) D.push([x, y, 4 + 8 * R(i + 6)]); else { A.push(spin(x, y, [[0, -s], [s * .55, 0], [0, s], [-s * .55, 0]], i + T * 3)); B.push(spin(x, y, [[0, -s], [0, s], [-s * .55, 0]], i + T * 3)); } } batch(c, A, '#8FDDF5', 4); batch(c, B, WHITE, 0); dots(c, D, INK, 0); }
    else { const F = [], G = []; for (let i = 0; i < 20; i++) { const [x, y] = pos(i); (id === 'yi' && i % 4 === 1 ? G : F).push([x, y, 7 + 17 * R(i + 5)]); } dots(c, F, FOAM, 4); studs(c, G.map(p => [p[0], p[1], p[2] * .7])); if (id === 'eo') for (let i = 0; i < 3; i++) { const q = (R(i + 9) + T * .8) % 1; fish(c, 1020 - q * 1130, 490 - 110 * sin(q * PI), 34, .2 * sin(T * 16 + i)); } }
  }

  // ───────────────────────── 컷인
  // 붓으로 찍듯 한 글자씩 내려앉는 큰 이름. 밑에는 마른 붓획
  function title(c, s, x, y, size, t, col, o = {}) {
    c.save(); c.font = FONT(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const L = [...s], ws = L.map(q => q === ' ' ? size * .28 : max(size * .8, c.measureText(q).width * .98)); let X = x; const all = ws.reduce((a, b) => a + b, 0), h = outC(seg(t, 0, .16));
    if (h > .05 && o.swipe) { const P = []; for (let i = 0; i < 16; i++) P.push([x - size * .3 + (all + size * .75) * h * i / 15, y + size * (.2 - .02 * i) + 5 * sin(i)]); brush(c, P, u => size * .42 * (.6 + .5 * sin(PI * min(1, .15 + u * .7))), { col: o.swipe[0], shade: o.swipe[1], lite: o.swipe[2], dry: size * .5, seed: 4, lw: 4 }); }
    for (const pass of [0, 1, 2]) { X = x; L.forEach((q, i) => { const n = seg(t, .03 + i * .032, .12 + i * .032), px = X + ws[i] / 2; X += ws[i]; if (n <= 0 || q === ' ') return; const z = mix(2.1, 1, outC(n)); c.save(); c.translate(px, y + (i % 2 ? .05 : -.05) * size); c.rotate([-.07, .05, -.03, .06][i % 4]); c.scale(z * (i % 3 ? 1 : 1.1), z * 1.06); c.globalAlpha *= min(1, n * 2); if (pass === 0) { c.lineWidth = size * .2; c.strokeStyle = INK; c.strokeText(q, 0, 0); c.fillStyle = INK; c.fillText(q, size * .04, size * .07); } else if (pass === 1) { c.fillStyle = col[1]; c.fillText(q, 0, size * .025); } else { c.fillStyle = col[0]; c.fillText(q, 0, -size * .01); } c.restore(); }); } c.restore(); return all;
  }
  const seal = (c, s, x, y, k) => { const e = 11 * max(0, [...s].length - 3); c.save(); c.translate(x + e * k, y); c.rotate(-.06); c.scale(k, k); shape(c, [[-50 - e, -27], [-20, -31], [50 + e, -29], [51 + e, 28], [-48 - e, 30]], '#D8322A', 4.5 / max(k, .5) * .8); word(c, s, 0, 1, 33, WHITE, 0, .12); c.restore(); }; // 이름 도장
  const pips = (c, x, y, n, t, s = 11) => { for (let i = 0; i < 3; i++) { const g = back(seg(t, .3 + i * .05, .42 + i * .05)); if (g > .05) shape(c, starPts(x + i * s * 2.5, y, s * g, 5, .5, -PI / 2), i < n ? GOLD : IRON, 3); } }; // 스킬 단계 별
  function ultScene(c, t, a) {
    const L = lookOf(a.hero, a.form), im = a.img, C = L.c, fr = a.calm ? 0 : floor(t * 16);
    c.fillStyle = L.bg; c.fillRect(-80, -80, W + 160, H + 160); const ex = 640, ey = 222, A = [[], []];
    for (let i = 0; i < 46; i++) { const b = i / 46 * TAU + R(i + fr) * .09, r = 190 + 150 * R(i * 3 + fr), w = .012 + .026 * R(i + 7); A[i % 3 ? 0 : 1].push([[ex + cos(b) * r * 1.35, ey + sin(b) * r], [ex + cos(b - w) * 1200, ey + sin(b - w) * 1200], [ex + cos(b + w) * 1200, ey + sin(b + w) * 1200]]); } batch(c, A[0], L.ray[0], 0); batch(c, A[1], L.ray[1], 0); // 가운데로 모이는 집중선
    const h = outC(seg(t, .04, .26)), P = []; for (let i = 0; i < 20; i++) { const u = i / 19 * h; P.push([mix(1040, 120, u), 420 - 250 * u + 150 * u * u + 40 * sin(u * 3)]); }
    if (h > .05) { const w = u => 128 * (.75 + .35 * sin(PI * min(1, .1 + u * .8))); brush(c, P, w, { col: C[0], shade: C[1], lite: C[2], dry: 90, seed: 2, lw: 6 }); c.save(); c.beginPath(); strokePath(c, P, bone(P, w), 90, 2, 1.1); c.clip(); weave(c, a.hero, 40, 130, W, 560, a.calm ? 0 : t * 60); c.restore(); } // 등 뒤의 큰 붓획에 장수의 무늬
    if (has(im)) { const n = outC(seg(t, .06, .26)), s = mix(1.5, 1, n) + .035 * t, hh = 690 * s, w = hh * im.naturalWidth / im.naturalHeight, X = ex - L.eye[0] * w + (1 - n) * 700 - 14 * t, Y = ey - L.eye[1] * hh + 6; c.save(); c.imageSmoothingQuality = 'high'; const g = 13 + 5 * sin(t * 3); if (n > 0) { c.drawImage(mini(im, 480, C[3]), X + g * 1.7, Y + 5, w, hh); c.drawImage(mini(im, 480, L.ray[1]), X - g, Y - 4, w, hh); c.drawImage(im, X, Y, w, hh); }
      const q = seg(t, .42, .8); if (q > 0 && q < 1) { const z = sin(PI * q ** .6), px = X + L.eye[0] * w, py = Y + L.eye[1] * hh, E = r => [-1, 1].map(d => starPts(px + d * hh * .052, py + d * 5, r * z, 4, .18, q * .5)); shape(c, [[px - 330 * z, py], [px, py - 9 * z], [px + 330 * z, py], [px, py + 9 * z]], WHITE, 3); batch(c, E(64), L.ray[1], 4); batch(c, E(38), WHITE, 0); } c.restore(); } // 눈빛 번쩍
    drift(c, a.hero, t, a.calm);
    const nm = a.name || '', sp = nm.lastIndexOf(' '), rows = sp > 0 ? [nm.slice(0, sp), nm.slice(sp + 1)] : [nm], sz = r => min(132, 420 / max(2.6, [...r].length * .92)), n = t - .2, two = rows.length > 1; rows.forEach((r, i) => title(c, r, 40 + i * 46, (two ? 282 : 350) + i * 136, sz(r), n - i * .13, [WHITE, L.tx], { swipe: [INK, '#2B3568', '#2B3568'] }));
    const g = back(seg(t, .26, .4)), e = 22 * max(0, [...(a.who || '')].length - 3); if (g > .03) { seal(c, a.who || '', 92, two ? 176 : 236, g); pips(c, 176 + e, two ? 172 : 232, lvOf(a.lv), t, 14); } // 이름 도장과 단계 별
  }
  const cutin = {
    dur: .8, ult: 1.6,
    draw(c, t, a) {
      if (t < 0 || t > (a.ult ? 1.6 : .8)) return; c.save(); const L = lookOf(a.hero, a.form), C = L.c;
      if (a.ult) {
        const k = inC(seg(t, 1.4, 1.6)), o = outC(seg(t, 0, .1));
        if (t < 1.38) { if (o < 1) { c.beginPath(); c.moveTo(W + 80, -40); c.lineTo(W - (W + 330) * o, -40); c.lineTo(W + 140 - (W + 330) * o, H + 40); c.lineTo(W + 80, H + 40); c.closePath(); c.clip(); } ultScene(c, t, a); }
        else for (const d of [-1, 1]) { const cut = () => { c.beginPath(); c.moveTo(620, -60); c.lineTo(340, H + 60); }; c.save(); c.translate(d * 700 * k, -d * 90 * k); cut(); c.lineTo(d < 0 ? -900 : W + 900, H + 60); c.lineTo(d < 0 ? -900 : W + 900, -60); c.closePath(); c.clip(); ultScene(c, 1.38 + (t - 1.38) * .3, a); cut(); ink(c, 13, C[3]); cut(); ink(c, 5, WHITE); c.restore(); } // 화면이 갈라진다
        const q = seg(t, 1.32, 1.42); if (q > 0 && q < 1) { const w = 13 * sin(q * PI) + 2, u = outC(q); shape(c, [[640, -90], [mix(640, 326, u) - w, mix(-90, H + 90, u)], [mix(640, 326, u) + w, mix(-90, H + 90, u)]], WHITE, 4); } c.restore(); return;
      }
      // 작은 컷인: 위쪽의 비스듬한 띠
      const i0 = back(seg(t, 0, .16)), o0 = inC(seg(t, .62, .8)), im = a.img, T = a.calm ? 0 : t; c.translate((1 - i0) * 1080 - o0 * 1120, 0);
      const Q = (y0, y1, y2, y3) => [[-90, y0], [W + 90, y1], [W + 90, y2], [-90, y3]], B = Q(98, 56, 181, 208); shape(c, Q(88, 46, 192, 218), C[3], 4.5); shape(c, B, C[0], 3); c.save(); c.beginPath(); poly(c, B); c.clip(); weave(c, a.hero, -90, 50, W + 90, 212, T * 260); const S = []; for (let i = 0; i < 6; i++) { const x = ((R(i) * 1200 - T * 1900) % 1200 + 1200) % 1200 - 110, y = 70 + 130 * R(i + 5), l = 120 + 190 * R(i + 9), h = 2 + 4 * R(i + 2); S.push([[x, y], [x + l, y - h - l * .035], [x + l, y + h - l * .035]]); } batch(c, S, WHITE, 0); c.restore();
      if (has(im)) { const hh = 292, w = hh * im.naturalWidth / im.naturalHeight, X = 770 - L.eye[0] * w - 34 * t, Y = 116 - L.eye[1] * hh; c.save(); c.beginPath(); poly(c, Q(-60, -60, 181, 208)); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(mini(im, 480, C[3]), X + 8, Y + 3, w, hh); c.drawImage(im, X, Y, w, hh); c.restore(); const q = seg(t, .2, .42); if (q > .06 && q < .8) shape(c, starPts(X + L.eye[0] * w - 12, 113, 36 * sin(PI * q), 4, .2, q), WHITE, 3); }
      const nm = a.name || '', sz = min(84, 380 / max(3, [...nm].length * .9)); title(c, nm, 196, 150, sz, t - .08, [WHITE, L.tx], { swipe: [INK, '#2B3568', '#2B3568'] }); const g = back(seg(t, .1, .22)); if (g > .05) seal(c, a.who || '', 92, 122, .8 * g); pips(c, 66, 170, lvOf(a.lv), t + .14, 10); c.restore();
    }
  };

  // ───────────────────────── 맞대결
  const PT = 92, PB = 448; // 판의 위아래
  function sweat(c, x, y, s) { if (s < 2) return; c.beginPath(); c.moveTo(x, y - s * 1.25); c.quadraticCurveTo(x + s * .95, y, x + s * .62, y + s * .5); c.quadraticCurveTo(x, y + s * 1.15, x - s * .62, y + s * .5); c.quadraticCurveTo(x - s * .95, y, x, y - s * 1.25); c.closePath(); ink(c, 7); fill(c, AQUA); oval(c, x - s * .22, y + s * .3, s * .16, s * .3, WHITE, 0, .3); }
  function panel(c, d, xb, col, im, name, foc, shake, t, pic, id = '') { // d=-1 왼쪽 판, 1 오른쪽 판
    const p = d < 0 ? [[-980, PT], [xb + 44, PT], [xb - 44, PB], [-980, PB]] : [[xb + 44, PT], [W + 980, PT], [W + 980, PB], [xb - 44, PB]]; shape(c, p, col[3], 5); const q = p.map(([x, y]) => [x + (d < 0 ? -9 : 9) * (abs(x - xb) < 60 ? 1 : 0), y + (y < 270 ? 9 : -9)]); shape(c, q, col[0], 3); c.save(); c.beginPath(); poly(c, q); c.clip(); if (id) weave(c, id, max(-40, xb - 60), PT, W + 60, PB, t * 220);
    const S = [[], []]; for (let i = 0; i < (id ? 5 : 14); i++) { const l = 130 + 200 * R(i + 9), x = d < 0 ? ((R(i) * 1000 + t * 1500) % 1000) - 260 : 1220 - ((R(i) * 1000 + t * 1500) % 1000), y = PT + 14 + (PB - PT - 28) * R(i + 5), h = 3 + 8 * R(i + 2); S[i % 2].push([[x, y], [x - d * -l * -1, y - h], [x - d * -l * -1, y + h]]); } batch(c, S[0], id ? WHITE : col[1], 0); batch(c, S[1], id ? WHITE : col[2], 0);
    if (has(im)) { const w = pic.h * im.naturalWidth / im.naturalHeight, X = pic.x - foc[0] * w + shake, Y = pic.y - foc[1] * pic.h + abs(shake) * .4; c.imageSmoothingQuality = 'high'; c.drawImage(mini(im, 480, INK), X + d * 12, Y + 7, w, pic.h); c.drawImage(im, X, Y, w, pic.h); } c.restore(); word(c, name || '', d < 0 ? 170 : W - 170, PB - 14, min(50, 260 / max(3, [...(name || '')].length)), WHITE, -.03);
  }
  const clash = {
    dur: 1.8,
    draw(c, t, a) {
      if (t < 0 || t > 1.8) return; c.save(); const K0 = lookOf(a.hero, a.form), T = a.calm ? 0 : t, cR = K0.c, cL = a.hero === 'gwak' ? ['#8A2A22', '#611A1A', '#B34A34', IRON2] : ['#C22C2A', '#8E1A24', '#E8604A', IRON2];
      const inn = seg(t, 0, .33) ** 2.2, end = 1 - inC(seg(t, 1.58, 1.8)), push = outC(seg(t, 1.1, 1.42)), win = t > 1.1, veil = min(seg(t, 0, .12), seg(1.8 - t, 0, .2)); c.fillStyle = `rgba(14,20,52,${(.74 * veil).toFixed(3)})`; c.fillRect(0, 0, W, H);
      const hitN = t - .33, jolt = a.calm ? 0 : hitN > 0 && hitN < .3 ? sin(hitN * 90) * 13 * (1 - hitN / .3) : t > 1.08 && t < 1.34 ? sin(t * 95) * 11 * (1.34 - t) / .26 : 0; c.translate(jolt, jolt * .6); if (end < 1) { c.translate(0, 270); c.scale(1, max(.001, end)); c.translate(0, -270); }
      const bnc = hitN > 0 ? 34 * sin(PI * seg(hitN, 0, .12)) : 0, w = hitN > .1 && !win ? 42 * sin((t - .43) * 11.5) + (a.calm ? 0 : 5 * sin(t * 70)) + 26 * seg(t, .85, 1.1) * -1 : win ? -70 : 0, xb = 480 + w - 640 * push, off = (1 - inn) * 640;
      // 우리 장수의 판이 뒤, 밀려나는 적의 판이 앞
      const ph = 470, sh = a.calm ? 0 : hitN > .1 && !win ? 4 * sin(t * 62) : 0, R0 = () => { c.save(); c.translate(off + bnc, 0); panel(c, 1, xb, cR, a.imgR, a.nameR, K0.eye, sh, T, { h: ph * (1 + .1 * push), x: mix(738 + w * .7, 520, push), y: 226 }, LOOK[a.hero] ? a.hero : 'yi'); c.restore(); }, L0 = () => { const fy = seg(t, 1.14, 1.62), fk = fy * (1.4 + .8 * fy); c.save(); c.translate(-off - bnc - 660 * fk, -170 * fk + 120 * fk * fk); c.rotate(-.36 * fk); const lx = win ? 410 : xb, bx = 222 + (lx - 480) * .7; panel(c, -1, lx, cL, a.imgL, a.nameL, [.5, .36], sh * 1.6, T, { h: 420, x: bx, y: 226 });
        const cr = seg(t, 1.04, 1.18); if (cr > 0) { const O = [lx - 10, 262], K = []; for (let i = 0; i < 7; i++) { const b = PI * (.62 + i * .127), P = [O]; for (let j = 1; j <= 4; j++) { const r = 105 * j * cr * (.8 + .3 * R(i + 3)), s = b + (R(i * 7 + j) - .5) * .34; P.push([O[0] + cos(s) * r, cl(O[1] + sin(s) * r, PT + 4, PB - 4)]); } K.push(P); } c.beginPath(); for (const p of K) line(c, p); ink(c, 10); c.beginPath(); for (const p of K) line(c, p); ink(c, 4, WHITE); } // 금
        if (t > .8) { const g = back(seg(t, .8, .95)), b = t > 1.08 ? 1.6 : 1; sweat(c, bx + 116, 162 + 6 * sin(T * 16), 25 * g * b); if (b > 1) { sweat(c, bx - 132, 186, 24 * g); sweat(c, bx + 158, 236, 17 * g); } } c.restore(); };
      R0(); if (t < 1.75) L0();
      if (win) { const S = [], k = seg(t, 1.12, 1.62); if (k < 1) for (let i = 0; i < 13; i++) { const u = R(i), px = 400 - 620 * k * (.5 + .6 * R(i + 4)), py = PT + (PB - PT) * u - 200 * k * (.4 + R(i + 7)) + 420 * k * k; S.push(spin(px, py, [[-22, -10], [4, -22], [24, 2], [2, 18]], i + k * 9 * (i % 2 ? 1 : -1), 1.1 * (1 - k * .5))); } batch(c, S, cL[0], 3.5); }
      if (hitN > 0) { // 맞부딪친 자리의 불꽃
        const cx = win ? mix(410, xb, .3) : xb, S = [], q = a.calm ? 3 : floor(t * 18); if (t < 1.16) { for (let i = 0; i < 9; i++) { const u = R(i * 3 + q), y = mix(PT, PB, u), x = xb + 44 - 88 * u; S.push(starPts(x + (R(i + q) - .5) * 60, y, 9 + 17 * R(i * 5 + q), 4, .32, R(i) * 3)); } batch(c, S, GOLD, 3); bang(c, xb, 268, 46 + 14 * sin(T * 40), .06, [FIRE, GOLD], q % 5, .4); }
        bang(c, 480, 268, 190, hitN, [cR[0], GOLD], 11, .42); bang(c, 440, 268, 175, t - 1.1, [FIRE, LEMON], 14, .36);
      }
      const g = back(seg(t, .33, .47)), o = 1 - inC(seg(t, 1.0, 1.12)); if (g * o > .04) { const z = g * o; shape(c, spiky(480, 88, 60 * z, 13, 3, .72, .9).map(p => [480 + (p[0] - 480) * 3.1, p[1]]), FLAG, 5); word(c, '맞대결!', 480, 90, 84 * z, GOLD, -.04 + (a.calm ? 0 : .02 * sin(t * 24))); }
      const v = back(seg(t, 1.2, 1.34)); if (v > .04) word(c, '밀어냈다!', 330, 150, 72 * v, GOLD, -.08); c.restore();
    }
  };

  // ───────────────────────── 강화
  const evolve = {
    dur: 1.5,
    draw(c, t, a) {
      if (t < 0 || t > 1.5) return; c.save(); const { x, y } = a, lv = lvOf(a.lv || 2), w = max(56, a.w || 80), h = max(70, a.h || 90), k = cl(w / 80, .8, 2.4), T = a.calm ? t * .4 : t, C2 = lv > 2 ? [GOLD, LEMON, AMBER] : [AQUA, FOAM, BLUE], up = outC(seg(t, 0, .32)), off = 1 - inC(seg(t, .72, 1.05)), rx = w * .78 * up;
      for (let i = 0; i < 2; i++) { const q = seg(t, i * .14, .5 + i * .14); if (q > 0 && q < 1) ring(c, x, y, w * (1.5 - .8 * q) * 1.1, w * (.6 - .32 * q), 8 * q, i ? GOLD : C2[0]); } // 바닥으로 모이는 고리
      if (up * off > .04) { // 빛기둥: 모형 양옆은 진하게, 가운데는 옅은 줄만
        const top = y - h * 2.6 * up, r = rx * off; c.globalAlpha = .34; for (const [k0, k1, k2] of [[-1, -.62, .72], [-.56, -.2, .9], [-.14, .14, 1], [.2, .56, .84], [.62, 1, .68]]) shape(c, [[x + r * k0, y + r * .3 * (1 - k0 * k0)], [x + r * k0 * 1.05, mix(y, top, k2 * .82)], [x + r * (k0 + k1) / 2, mix(y, top, k2)], [x + r * k1 * 1.05, mix(y, top, k2 * .82)], [x + r * k1, y + r * .3 * (1 - k1 * k1)]], C2[1], 0); c.globalAlpha = 1; const S = [[], []]; for (let i = 0; i < 10; i++) { const u = i < 5 ? -1 + i * .1 : .6 + (i - 5) * .1, q = (T * 1.9 + R(i)) % 1, b = y - q * h * 2.1, l = h * (.45 + .5 * R(i + 3)) * sin(PI * q), ww = (3 + 5 * R(i + 6)) * k; S[i % 2].push([[x + u * r - ww, b], [x + u * r, b - l], [x + u * r + ww, b], [x + u * r, b + l * .18]]); } batch(c, S[0], C2[0], 2.8); batch(c, S[1], GOLD, 2.8);
        oval(c, x, y, r * 1.05, r * .36, null); c.beginPath(); c.ellipse(x, y, r * 1.05, r * .36, 0, 0, PI); ink(c, 11); c.beginPath(); c.ellipse(x, y, r * 1.05, r * .36, 0, 0, PI); ink(c, 5, C2[1]); }
      for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, b = .05 + i * .06, q = seg(t, b, b + .62); if (q > 0 && q < 1) cloud(c, x + d * w * (.86 + .12 * sin(q * 6 + i)), y - q * h * 1.7, 17 * k * sin(PI * min(1, .2 + q * .8)), { flip: d < 0, col: lv > 2 ? '#FFF7DA' : WHITE, shade: lv > 2 ? GOLD : SKY, line: lv > 2 ? AMBER : BLUE }); } // 솟는 구름무늬
      const n = t - .43, cy = y - h * .5; // 0.45~0.65초만 모형을 가린다
      if (n > 0 && n < .26) { const g = n < .07 ? back(n / .07) : 1.06 * (1 - inC(seg(n, .17, .26))), r = max(w * .95, h * .86) * g; shape(c, spiky(x, cy, r * 1.34, 13, 5, .66), C2[2], 5); shape(c, spiky(x, cy, r * 1.16, 13, 5, .7), C2[0], 0); shape(c, spiky(x, cy, r * .98, 13, 8, .76), LEMON, 0); shape(c, spiky(x, cy, r * .7, 13, 8, .8), WHITE, 0); }
      const m = t - .55; if (m > 0) { const q = seg(m, 0, .5); if (q < 1) { ring(c, x, y + 2, w * (.7 + 1.7 * outC(q)), w * (.27 + .66 * outC(q)), 14 * (1 - q), GOLD); ring(c, x, y + 2, w * (.5 + 1.1 * outC(q)), w * (.2 + .43 * outC(q)), 9 * (1 - q), C2[0]); const L = []; for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + .2, r0 = max(w, h) * (.78 + .7 * outC(q)), r1 = r0 + 60 * k * (1 - q) * (.7 + .6 * R(i)); L.push(spin(x, cy, [[r0, 0], [(r0 * 2 + r1) / 3, -6.5 * k * (1 - q)], [r1, 0], [(r0 * 2 + r1) / 3, 6.5 * k * (1 - q)]], b)); } batch(c, L, i2(lv), 3); }
        const S = [[], [], []]; for (let i = 0; i < 16 + 6 * lv; i++) { const z = m / (.65 + .3 * R(i + 2)); if (z >= 1) continue; const b = R(i) * TAU, v = max(w, h) * (.75 + 1.1 * R(i + 5)) * outC(min(1, m * 2.6)), px = x + cos(b) * v, py = cy + sin(b) * v * .75 + 120 * m * m - 20 * m, s = k * (1 - z ** 3); i % 4 === 0 ? S[2].push(starPts(px, py, 13 * s, 4, .34, m * 6 + i)) : S[i % 2].push(spin(px, py, [[-9, -5], [8, -7], [10, 5], [-7, 7]], i + m * 11, s)); } batch(c, S[0], GOLD, 2.6); batch(c, S[1], LEMON, 2.6); batch(c, S[2], i2(lv), 2.8); } // 금빛 조각
      const g = back(seg(t, .64, .8)) * (1 - inC(seg(t, 1.3, 1.5))); if (g > .04) for (let i = 0; i < lv; i++) shape(c, starPts(x + (i - (lv - 1) / 2) * 32 * k, y - h * 1.24 - (lv === 3 && i === 1 ? 10 * k : 0), 16 * k * g, 5, .5, -PI / 2), GOLD, 3.5); c.restore();
    }
  };
  const i2 = lv => lv > 2 ? '#FF9A3D' : FOAM;

  // ───────────────────────── 연속기
  const combo = {
    dur: 1,
    draw(c, t, a) {
      if (t < 0 || t > 1) return; const n = max(2, a.n || 2), q = min(n - 2, 6), s = 36 + q * 6, C = [GOLD, '#FFA928', FIRE, '#FF5A36', FLAG][min(4, q)], z = t < .09 ? mix(2, .92, t / .09) : t < .17 ? mix(.92, 1, (t - .09) / .08) : 1, o = 1 - inC(seg(t, .78, 1)); if (o < .05) return; c.save(); c.globalAlpha = min(1, t * 20); c.translate(cl(a.x, 130, W - 130), max(56, a.y - 26 * outC(seg(t, .55, 1)))); c.rotate(-.06 + (a.calm ? 0 : .05 * sin(t * 34) * (1 - seg(t, .1, .4)))); c.scale(z * o, z * o); c.font = FONT(s); const w = c.measureText('연속기 ' + n + '!').width;
      const L = []; for (let i = 0; i < 10; i++) { const b = i / 10 * TAU + .3, r = outC(seg(t, .04, .4)), e = 1 - seg(t, .1, .45); if (e > 0) L.push(spin(cos(b) * w * (.5 + .2 * r), sin(b) * s * (.7 + .5 * r), [[0, 0], [12, -4 * e], [12 + 26 * e, 0], [12, 4 * e]], b)); } batch(c, L, LEMON, 2.6);
      if (q > 0) shape(c, spiky(0, 0, s * .98, 12, 3 + n, .74).map(p => [p[0] * w / s * .72, p[1]]), INK, 0); if (q > 0) shape(c, spiky(0, 0, s * .9, 12, 3 + n, .74).map(p => [p[0] * w / s * .72, p[1]]), q > 2 ? GOLD : FOAM, 0); word(c, '연속기 ' + n + '!', 0, 2, s, q > 2 ? '#FF3B30' : C, 0, .22); c.restore();
    }
  };

  return { lookOf, hit, yi1, gwak1, cutin, clash, evolve, combo, kit: { slash, layers, zap, crumbs, scar, PUFFS } };
})();
