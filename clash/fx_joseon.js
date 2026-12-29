// 조선 장수 6명의 필살기 이펙트(맞붙기 판). 캐릭터 도안에 있는 옷 색, 무기, 소품으로만 그린다.
// 그림은 t와 e만으로 정해진다(상태 저장·난수·시계 없음).
// e: lv 1~3, caster [x, y] 장수 발밑, from [x, y] 거북선이 나타나는 자리, target, spots [[x, y] …] 분신 자리, y0·y1 싸움터 위아래 끝, lane(k), foes, units, img, calm
// 함께 내놓는 값: yi.head(t) 거북선이 간 정도(0 시작 자리 ~ 1 왼쪽 끝 x = yi.left), yi.x(t, e) 거북선의 화면 x, eo.range(lv) 소용돌이 반지름[칸], gwak.count(lv) 분신 수
const FX_JOSEON = (() => {
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', SKY = '#8CEAF4', FOAM = '#E9FBFF', WHITE = '#FFFFFF', AQUA = '#2CC0F2',
    GOLD = '#FFC42E', LEMON = '#FFF0A0', AMBER = '#E8961E', FIRE = '#FF7A1F', RED = '#E8305A', ROSE = '#FF7E98', WINE = '#A9173F', FLAG = '#E44036',
    TEAL = '#17A596', TEAL2 = '#0F7F80', TEAL3 = '#0B5868', ABYSS = '#0B3650', MINT = '#A6EFE2',
    DUST = '#F3DDB0', DUST2 = '#D2A763', PAPER = '#FFE9BF', WOOD = '#B4713A', WOOD2 = '#7E4A25', WOOD3 = '#E0A765', IRON = '#6B7488', IRON2 = '#A9AFBD', STEEL = '#DFE5EF', ICE = '#5CC6EC';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, abs = Math.abs;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mix = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k;
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const life = (t, a, b, i = .15, o = .25) => t < a || t > b ? 0 : min(back(seg(t, a, a + i)), 1 - inC(seg(t, b - o, b))); // 뿅 커졌다 쏙 줄어든다
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const has = i => !!(i && i.naturalWidth);
  const lvOf = e => cl(Math.round(e.lv || 1), 1, 3), pick = (e, a) => a[lvOf(e) - 1];
  const field = e => ({ x0: e.lane(0)[0], x1: e.lane(1)[0], y0: e.y0 === undefined ? 235 : e.y0, y1: e.y1 === undefined ? 425 : e.y1 }); // 싸움터 네 끝
  const spread = (e, i, s = 0) => { const f = field(e), u = (.5 + i * .7548777 + s * .33) % 1, v = (.5 + i * .5698403 + s * .21) % 1; return [mix(f.x0 + 14, f.x1 - 50, u), mix(f.y0 + 8, f.y1 - 4, v)]; }; // 싸움터에 고르게 흩은 자리
  const spot = e => e.target || e.lane(.5);
  const line = (x0, x1, y, n) => { const o = []; for (let i = 0; i < n; i++) o.push([mix(x0, x1, i / (n - 1)), y]); return o; };

  // ───────────────────────── 그리기 도우미
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const oval = (c, x, y, rx, ry, col, w = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, 0), max(ry, 0), 0, 0, TAU); if (w) ink(c, w * 2); if (col) fill(c, col); };
  // 같은 색 도형 여러 개를 한 번에 칠한다
  const batch = (c, list, col, w = 3) => { if (!list.length) return; c.beginPath(); for (const p of list) poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const dots = (c, list, col, w = 2.5) => {
    if (!list.length) return;
    for (const [d, s] of w ? [[w, INK], [0, col]] : [[0, col]]) { c.beginPath(); for (const [x, y, r] of list) if (r > .6) { c.moveTo(x + r + d, y); c.arc(x, y, r + d, 0, TAU); } fill(c, s); }
  };
  const spin = (x, y, pts, a, s = 1) => { const C = cos(a) * s, S = sin(a) * s; return pts.map(p => [x + p[0] * C - p[1] * S, y + p[0] * S + p[1] * C]); };
  const starPts = (x, y, r, n, inner, rot = 0, sq = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * inner : r; o.push([x + cos(a) * q, y + sin(a) * q * sq]); } return o; };
  const curl = (c, x, y, r, d, a0 = 0, turns = 1.35) => { for (let i = 0; i <= 14; i++) { const u = i / 14, a = a0 + d * u * turns * TAU, q = r * (1 - u * .82); i ? c.lineTo(x + cos(a) * q, y + sin(a) * q) : c.moveTo(x + cos(a) * q, y + sin(a) * q); } };

  // 붓획의 뼈대: 점마다 옆 방향과 반폭을 잰다. w(u): 0=꼬리(붓을 뗀 곳), 1=머리
  function bone(P, w) {
    const n = P.length, N = [];
    for (let i = 0; i < n; i++) { const a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; N.push([-dy / l, dx / l, max(0, w(i / (n - 1)))]); }
    return N;
  }
  // 붓획의 바깥 모양. 꼬리는 붓털이 갈라진 손가락 모양, 머리는 둥글고 뾰족하다
  function strokePath(c, P, N, dry, seed, cap = 1.1) {
    const n = P.length, e = n - 1;
    c.moveTo(P[0][0] + N[0][0] * N[0][2], P[0][1] + N[0][1] * N[0][2]);
    for (let i = 1; i < n; i++) { const h = N[i][2] * (1 + .07 * sin(i * 2.4 + seed)); c.lineTo(P[i][0] + N[i][0] * h, P[i][1] + N[i][1] * h); }
    const h = N[e][2], tx = N[e][1], ty = -N[e][0];
    c.quadraticCurveTo(P[e][0] + N[e][0] * h * .8 + tx * h * cap, P[e][1] + N[e][1] * h * .8 + ty * h * cap, P[e][0] + tx * h * cap, P[e][1] + ty * h * cap);
    c.quadraticCurveTo(P[e][0] - N[e][0] * h * .9 + tx * h * cap * .7, P[e][1] - N[e][1] * h * .9 + ty * h * cap * .7, P[e][0] - N[e][0] * h, P[e][1] - N[e][1] * h);
    for (let i = e; i >= 0; i--) { const q = N[i][2] * (1 + .07 * sin(i * 3.1 + seed * 2)); c.lineTo(P[i][0] - N[i][0] * q, P[i][1] - N[i][1] * q); }
    if (dry && N[0][2] > 2) { const m = 7, ux = -N[0][1], uy = N[0][0], q = N[0][2]; for (let j = 1; j < m; j++) { const s = -1 + 2 * j / m, f = j % 2 ? dry * (.45 + .55 * R(seed + j)) : -dry * .35 * R(seed + j + 9); c.lineTo(P[0][0] + N[0][0] * q * s + ux * f, P[0][1] + N[0][1] * q * s + uy * f); } }
    c.closePath();
  }
  // 붓획 안쪽의 결. off: -1~1 옆 위치, hw: 굵기 비율
  function grain(c, P, N, off, hw, u0, u1, col) {
    const n = P.length, a = Math.round(u0 * (n - 1)), b = Math.round(u1 * (n - 1)); if (b - a < 2) return;
    const A = [], B = [];
    for (let i = a; i <= b; i++) { const v = (i - a) / (b - a), t = min(1, sin(v * PI) * 1.8), h = N[i][2]; A.push([P[i][0] + N[i][0] * h * (off + hw * t), P[i][1] + N[i][1] * h * (off + hw * t)]); B.push([P[i][0] + N[i][0] * h * (off - hw * t), P[i][1] + N[i][1] * h * (off - hw * t)]); }
    c.beginPath(); poly(c, A.concat(B.reverse())); fill(c, col);
  }
  // 완성된 붓획 하나: 먹 테두리 → 바탕 → 그늘 → 밝은 결
  function brush(c, P, w, o) {
    if (P.length < 2) return;
    const N = bone(P, w), m = N[P.length >> 1], s = m[1] > 0 ? -1 : 1, sd = o.seed || 0;
    c.beginPath(); strokePath(c, P, N, o.dry === undefined ? 16 : o.dry, sd, o.cap); if (o.lw !== 0) ink(c, (o.lw || 3.5) * 2); fill(c, o.col);
    if (o.shade) grain(c, P, N, -s * .62, .3, .03, .97, o.shade);
    if (o.lite) { grain(c, P, N, s * .45, .16, .1, .93, o.lite); if (o.fine !== false) grain(c, P, N, s * .02, .055, .02, .55, o.lite); }
  }

  // 전통 구름무늬 연기: 뭉게뭉게 + 돌돌 말린 획
  const LOBE = [[-.82, .16, .46], [-.3, -.3, .6], [.38, -.34, .56], [.88, .14, .42], [.05, .24, .64], [1.32, .34, .22], [1.62, .42, .11]];
  function cloud(c, x, y, r, o = {}) {
    if (r < 2) return; const f = o.flip ? -1 : 1, lw = o.lw || min(3.5, 1.5 + r * .1), L = o.lobes || LOBE;
    dots(c, L.map(l => [x + l[0] * r * f, y + l[1] * r, l[2] * r]), o.shade || SKY, lw);
    dots(c, L.map(l => [x + (l[0] * .92 - .06) * r * f, y + (l[1] - .1) * r, l[2] * r * .8]), o.col || WHITE, 0);
    if (r > 9 && o.line !== null) { c.beginPath(); curl(c, x - .2 * r * f, y - .06 * r, r * .5, f, f > 0 ? PI * .35 : PI * .65, 1.5); c.moveTo(x + .5 * r * f, y + .3 * r); c.quadraticCurveTo(x + .98 * r * f, y + .42 * r, x + 1.02 * r * f, y + .02 * r); ink(c, max(2, r * .1), o.line || BLUE); }
  }
  // 튀는 물방울·부스러기: 한 점에서 튀어 포물선으로 떨어진다
  const fly = (x, y, t, i, v, up, g = 620) => { const a = R(i) * TAU, q = v * (.45 + .55 * R(i + 50)); return [x + cos(a) * q * t, y + sin(a) * q * .45 * t - up * (.5 + .5 * R(i + 90)) * t + g * t * t / 2]; };
  const ring = (c, x, y, rx, ry, w, col) => { if (rx < 2 || w < .5) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + 6); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w, col); };
  const word = (c, s, x, y, size, col, rot = 0) => { if (size < 4) return; c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px Jua,"Malgun Gothic",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .19; c.strokeStyle = INK; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  // 금빛 물고기(어영담 전립의 장식). 머리가 a 쪽
  function fish(c, x, y, s, a, wag) {
    if (s < 1) return; c.save(); c.translate(x, y); c.rotate(a); if (cos(a) < 0) c.scale(1, -1);
    c.beginPath(); c.moveTo(-s * .65, 0); c.lineTo(-s * 1.4, -s * .56 + wag * s * .3); c.lineTo(-s * 1.12, wag * s * .3); c.lineTo(-s * 1.4, s * .5 + wag * s * .3); c.closePath();
    c.moveTo(s * .3, -s * .3); c.lineTo(-s * .16, -s * .86); c.lineTo(-s * .5, -s * .2); c.closePath();
    c.moveTo(s, 0); c.quadraticCurveTo(s * .2, s * .85, -s * .8, 0); c.quadraticCurveTo(s * .2, -s * .85, s, 0); ink(c, 6); fill(c, GOLD);
    c.beginPath(); c.moveTo(s * .85, s * .1); c.quadraticCurveTo(s * .1, s * .8, -s * .6, s * .08); c.closePath(); fill(c, AMBER);
    dots(c, [[s * .48, -s * .08, max(2, s * .14)]], INK, 0); c.restore();
  }
  const splash = (c, x, y, k, s, n, seed) => { if (k <= 0 || k >= 1) return; const l = []; for (let i = 0; i < n; i++) { const p = fly(x, y, k * .6, seed + i, s * 3.4, s * 5.4); l.push([p[0], p[1], s * .17 * (1 - k) * (.6 + R(seed + i + 7))]); } dots(c, l, FOAM); };
  // 큰 붓(사명대사의 붓, 나대용의 귀 뒤 붓). 붓끝이 (x, y), 털끝은 먹빛
  function bigBrush(c, x, y, rot, s) {
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.rect(-8, -176, 16, 124); ink(c, 8); fill(c, WOOD); c.fillStyle = WOOD2; c.fillRect(2, -176, 6, 124); c.beginPath(); c.rect(-10, -176, 20, 10); c.rect(-10, -150, 20, 6); ink(c, 5); fill(c, GOLD);
    c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-30, -20, -21, -46, -12, -56); c.lineTo(12, -56); c.bezierCurveTo(21, -46, 30, -20, 0, 6); c.closePath(); ink(c, 8); fill(c, WHITE);
    c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-24, -12, -22, -24, -20, -30); c.lineTo(-11, -23); c.lineTo(-5, -32); c.lineTo(2, -22); c.lineTo(9, -31); c.lineTo(20, -28); c.bezierCurveTo(22, -24, 24, -12, 0, 6); c.closePath(); fill(c, '#2E3757');
    c.beginPath(); c.rect(-14, -68, 28, 15); ink(c, 6); fill(c, GOLD); c.restore();
  }
  // 물 위에 남는 작은 불꽃 여러 개를 한 번에. [x, y, 키, 흔들림]
  function blazes(c, list) {
    if (!list.length) return; const one = (x, y, h, w) => { c.moveTo(x, y); c.bezierCurveTo(x - h * .55, y, x - h * .46, y - h * .42, x - h * .16 + w * .5, y - h * .62); c.quadraticCurveTo(x - h * .02 + w, y - h * .8, x + w * 1.5, y - h); c.bezierCurveTo(x + h * .1 + w, y - h * .66, x + h * .6, y - h * .42, x + h * .36, y - h * .1); c.quadraticCurveTo(x + h * .22, y, x, y); };
    for (const [k, col] of [[1, FIRE], [.66, GOLD], [.36, LEMON]]) { c.beginPath(); for (const [x, y, h, w] of list) if (h > 2) one(x, y - (1 - k) * 2, h * k, w * k); if (k === 1) ink(c, 6.5); fill(c, col); }
  }

  // ───────────────────────── 1. 이순신 「거북선 돌격」: 은빛 긴 칼, 파란 망토, 금 못 → 불 뿜는 거북선
  const LEFT = 110, YT = [.5, 1.95], yiRaw = t => 1.2 * seg(t, YT[0], YT[1]) ** 1.08, YEND = .5 + 1.45 * (1 / 1.2) ** (1 / 1.08);
  const yiFrom = e => e.from || [e.lane(1)[0], e.caster[1]];
  const yiX = (t, e) => mix(yiFrom(e)[0], LEFT, min(1, yiRaw(t))) - 400 * seg(t, YEND, 2.24) ** 1.35; // 왼쪽 끝을 지나면 화면 밖으로 빠져나간다
  const yiPass = (x, e) => { const x0 = yiFrom(e)[0], k = cl((x0 - x) / max(1, x0 - LEFT)); return .5 + 1.45 * (k / 1.2) ** (1 / 1.08); }; // 배가 x를 지나는 시각
  // 긴 은빛 칼. 손잡이가 (x, y)
  function sword(c, x, y, a, L) {
    if (L < 8) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(L / 130, L / 130);
    c.beginPath(); c.moveTo(-26, 2); c.quadraticCurveTo(-44, 6, -50, 24); c.lineTo(-40, 20); c.lineTo(-36, 28); c.lineTo(-24, 6); c.closePath(); ink(c, 6); fill(c, FLAG); // 붉은 술
    c.beginPath(); c.rect(-28, -5, 32, 10); ink(c, 7); fill(c, WOOD2); c.beginPath(); c.moveTo(6, -9); c.lineTo(116, -9); c.lineTo(134, 6); c.lineTo(130, 9); c.lineTo(6, 9); c.closePath(); ink(c, 8); fill(c, STEEL);
    c.beginPath(); c.moveTo(6, 1); c.lineTo(126, 1); c.lineTo(133, 6); c.lineTo(130, 9); c.lineTo(6, 9); c.closePath(); fill(c, IRON2); c.beginPath(); c.rect(20, -6, 84, 3); fill(c, WHITE);
    c.beginPath(); c.ellipse(4, 0, 6, 15, 0, 0, TAU); ink(c, 6); fill(c, GOLD); c.restore();
  }
  // 용머리가 뿜는 불길. 뿌리는 좁고 끝은 몽글몽글한 불덩이. a 방향으로 길이 L, 반폭 W
  function plume(c, x, y, a, L, W, t, sd, calm) {
    if (L < 12) return; const C = cos(a), S = sin(a), T = (u, v) => [x + C * u - S * v, y + S * u + C * v], ph = t * (calm ? 4 : 15) + sd * 2.1, sp = calm ? .6 : 1.9;
    const body = (l, w, z) => { const A = [], B = []; for (let i = 0; i <= 24; i++) { const u = i / 24, cap = u > .8 ? Math.sqrt(max(0, 1 - ((u - .8) / .2) ** 2)) : 1, h = w * (.2 + .8 * u ** .85), b = w * .42 * u; A.push(T(u * l, -(h + b * abs(sin(u * 8.5 - ph + z))) * cap)); B.push(T(u * l, (h + b * abs(sin(u * 8.5 - ph + 1.4 + z))) * cap)); } return A.concat(B.reverse()); };
    const balls = [], hot = [], sp4 = []; for (let i = 0; i < 8; i++) { const q = (t * sp + i / 8 + R(sd + 3)) % 1, p = T(L * (.8 + .46 * q), (R(i + sd * 9) - .5) * W * 2.6 * (.55 + .6 * q)), r = W * (.36 + .3 * R(i + sd + 40)) * sin(PI * min(1, .3 + q * .7)); balls.push([p[0], p[1] - 10 * q * q, r]); if (q < .6) hot.push([p[0] - C * r * .2, p[1] - 10 * q * q, r * .58]); }
    for (let i = 0; i < 9; i++) { const q = (t * sp * .8 + R(i + sd * 5)) % 1, p = T(L * (.45 + .95 * q), (R(i + sd * 7 + 20) - .5) * W * 3.4 * (.4 + q)); sp4.push(starPts(p[0], p[1] - 16 * q, (4 + 6 * R(i + 60)) * sin(PI * min(1, .2 + q * .8)), 4, .42, i + q * 3)); }
    batch(c, sp4, GOLD, 2.2);
    const B = body(L, W, 0); c.beginPath(); poly(c, B); for (const [u, v, r] of balls) if (r > .6) { c.moveTo(u + r, v); c.arc(u, v, r, 0, TAU); } ink(c, 8);
    c.beginPath(); poly(c, B); fill(c, FIRE); dots(c, balls, FIRE, 0); c.beginPath(); poly(c, body(L * .86, W * .68, .5)); fill(c, GOLD); dots(c, hot, GOLD, 0); c.beginPath(); poly(c, body(L * .62, W * .4, 1)); fill(c, LEMON);
  }
  // 2단계부터 옆 대포도 함께 쏜다
  const volley = (e, H) => { const lv = lvOf(e), o = [], f = field(e), y = yiFrom(e)[1]; if (lv < 2) return o; for (let v = 0; v < 4; v++) for (let i = 0; i <= lv; i++) { const s = v * 7 + i, t0 = .8 + v * .27 + i * .035, up = i % 2, dx = (.02 + .1 * i) * H, ax = yiX(t0, e) + dx; o.push({ t0, up, dx, ax, ay: y + 14 - H * (up ? .62 : .33), x: ax - 20 - 90 * R(s), y: cl(y + (up ? -1 : 1) * (52 + 44 * R(s + 30)), f.y0, f.y1) }); } return o; };
  const yi = {
    id: 'yi', name: '거북선 돌격', owner: '이순신', pre: .55, dur: 2.8, left: LEFT, head: t => min(1, yiRaw(t)), x: yiX,
    under(c, t, e) {
      const lv = lvOf(e), H = pick(e, [150, 164, 200]), [x0, y] = yiFrom(e), sx = yiX(t, e), hx = mix(x0, LEFT - 30, outC(seg(t, .08, .5)));
      if (t > .08 && sx - hx > 12 && t < 1.95) { // 지나갈 길: 망토 같은 파란 붓 띠와 흰 화살표
        const g = back(seg(t, .08, .2)); brush(c, line(min(x0, sx), hx, y, 28), u => 21 * g * (.62 + .38 * u) * (1 - .12 * sin(u * 9)), { col: BLUE, shade: NAVY, lite: SKY, dry: 34, seed: 2, cap: 1.5 });
        const ar = []; for (let i = 0; i < 9; i++) { const x = mix(x0, LEFT, ((i + (e.calm ? 0 : t * 1.8)) % 9) / 9); if (x > sx - 30 || x < hx + 24) continue; ar.push([[x - 12, y], [x + 5, y - 12], [x + 11, y - 12], [x, y], [x + 11, y + 12], [x + 5, y + 12]]); }
        batch(c, ar, WHITE, 0);
      }
      const x1 = sx + H * .2, tail = mix(x0 + 26, LEFT - 60, inC(seg(t, 1.75, 2.8))), z = 1 - inC(seg(t, 2.2, 2.8)); // 배가 가른 하얀 물길: 거품 → 하늘빛 → 갈라진 속
      if (t > .55 && tail - x1 > 16 && z > .03) {
        const n = 40, hw = x => (9 + (20 + 5 * lv) * outC(cl((t - yiPass(x, e)) / .55))) * z * Math.sqrt(cl((tail - x) / 60)), band = (k, wob) => { const A = [], B = []; for (let i = 0; i < n; i++) { const x = mix(max(x1, -30), tail, i / (n - 1)), h = hw(x) * k; A.push([x, y + 6 - h * (1 + wob * abs(sin(x * .075)))]); B.push([x, y + 6 + h * (1 + wob * abs(sin(x * .075 + 1.2)))]); } return A.concat(B.reverse()); };
        shape(c, band(1, .26), WHITE, 3.5); c.beginPath(); poly(c, band(.72, .16)); fill(c, SKY); c.beginPath(); poly(c, band(.5, .1)); fill(c, AQUA); c.beginPath(); poly(c, band(.26, 0)); fill(c, BLUE);
        const st = []; for (let i = 0; i < 12; i++) { const x = mix(x0, LEFT, (i + .5) / 12); if (x < x1 + 20 || x > tail - 30) continue; const h = hw(x), v = (i % 3 - 1) * h * .36; st.push([[x - 20, y + 6 + v], [x, y + 3.6 + v], [x + 24, y + 6 + v], [x, y + 8.4 + v]]); } batch(c, st, WHITE, 0);
      }
      const fl = []; for (let i = 0; i < 9 + lv * 4; i++) { // 물 위에 잠깐 남는 불꽃
        const u = (i + .5) / (9 + lv * 4), x = mix(x0 - 60, LEFT - 10, u) + (R(i) - .5) * 26, n = t - yiPass(x + H * .5, e) - .06, d = .75 + .45 * R(i + 9), q = n / d; if (q <= 0 || q >= 1 || t > 2.78) continue;
        fl.push([x, y + 8 + (i % 2 ? 1 : -1) * (26 + 5 * lv + 14 * R(i + 4)), (24 + 5 * lv + 10 * R(i + 12)) * back(min(1, q * 5)) * (1 - inC(seg(q, .5, 1))) * (1 - seg(t, 2.6, 2.78)), e.calm ? 0 : sin(t * 13 + i * 2) * 4]);
      } fl.sort((a, b) => a[1] - b[1]); c.beginPath(); for (const [px, py, h] of fl) { c.moveTo(px + h * .8, py); c.ellipse(px, py, h * .8, h * .24, 0, 0, TAU); } fill(c, WHITE); blazes(c, fl);
      if (t > .5 && sx > -H * .7) { const g = back(seg(t, .5, .72)), l = []; for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const u = (i + (e.calm ? .5 : (t * 3.2) % 1)) / 9; l.push([sx - H * .46 + u * H * 1.05, y + 8 + d * (10 + (30 + 8 * lv) * u ** .75) * g - 15 * sin(PI * min(1, u * 1.6)) * g, (17 - 9 * u) * sin(PI * min(1, .25 + u * .75)) * g * H / 150]); } dots(c, l, SKY, 3.2); dots(c, l.map(q => [q[0] - 1, q[1] - q[2] * .22, q[2] * .78]), WHITE, 0); } // 뱃머리가 가르는 큰 물결
      for (const b of volley(e, H)) { const q = seg(t, b.t0 + .24, b.t0 + .66); if (q > 0 && q < 1) ring(c, b.x, b.y, 34 * outC(q), 14 * outC(q), 7 * (1 - q), FOAM); }
    },
    over(c, t, e) {
      const lv = lvOf(e), H = pick(e, [150, 164, 200]), [x0, y] = yiFrom(e);
      if (t < .68) { // 은빛 긴 칼을 크게 휘두른다. 파란 망토 자락에 금 못이 따라온다
        const x = e.caster[0], cy = e.caster[1] - 42, a0 = -.12 * PI, a1 = -1.05 * PI, h = outC(seg(t, .02, .28)), l = inC(seg(t, .24, .58)), A = mix(a0, a1, h), arc = (r, n = 22) => { const P = []; for (let i = 0; i < n; i++) { const a = mix(mix(a0, a1, l), A, i / (n - 1)); P.push([x + cos(a) * r, cy + sin(a) * r]); } return P; }, k = pick(e, [1, 1.12, 1.25]);
        if (h - l > .04) {
          brush(c, arc(78 * k), u => (19 * sin(PI * min(1, .1 + u * .75)) + 1) * k, { col: BLUE, shade: NAVY, lite: SKY, dry: 10, seed: 4 }); brush(c, arc(110 * k), u => 7 * sin(PI * min(1, .05 + u * .85)) + .5, { col: STEEL, lite: WHITE, dry: 0, lw: 2.8 });
          const nl = []; for (let i = 1; i < 12; i++) { const u = i / 12; if (u < h - .05 && u > l + .06) { const a = mix(a0, a1, u); nl.push([x + cos(a) * 78 * k, cy + sin(a) * 78 * k, 5.4 * k]); } } dots(c, nl, GOLD, 2.4);
        }
        const g = life(t, 0, .68, .1, .12); sword(c, x + cos(A) * 14, cy + sin(A) * 14, A, 118 * k * g);
        const s = seg(t, .24, .42); if (s > 0 && s < 1) shape(c, starPts(x + cos(a1) * 128 * k, cy + sin(a1) * 128 * k, 26 * sin(PI * s), 4, .22, -PI / 2), WHITE, 3);
      }
      const sx = yiX(t, e); if (t < .47 || sx < -H * .72) return;
      const n = t - .47, z = .35 + .65 * back(seg(t, .47, .66)), bob = e.calm ? 0 : sin(t * 17) * 3, h = H * z, V = volley(e, H), sm = V.filter(b => t > b.t0 && t < b.t0 + .5);
      for (const b of sm) if (b.up) { const q = (t - b.t0) / .5; cloud(c, b.ax, b.ay - 10 - 14 * q, 16 * sin(PI * min(1, .3 + q * .7)), { shade: '#D5DBE8', line: null }); }
      c.save(); c.translate(sx, y + 22 + bob); c.rotate(-.05 * cos(t * 11) * (e.calm ? 0 : 1)); ship(c, 0, 0, h, e.img.geobuk);
      const f = back(seg(t, .56, .82)) * (1 + (e.calm ? 0 : .05 * sin(t * 31))), Lf = h * 1.26 * pick(e, [.92, 1.3, 1.08]) * f, W = pick(e, [30, 36, 34]) * min(1, f), mx = -.44 * h, my = -.465 * h; // 용머리 입에서 뿜는 불
      if (lv > 2) { plume(c, mx, my, PI + .4, Lf * .86, W * .86, t, 2, e.calm); plume(c, mx, my, PI - .52, Lf * .86, W * .86, t, 3, e.calm); } plume(c, mx, my, PI - .1, Lf, W * 1.05, t, 1, e.calm);
      c.restore();
      const bw = []; for (let i = 0; i < 15; i++) { const q = (t * 2.6 + i / 15) % 1, sd = i % 2 ? 1 : -1; bw.push([sx + (-h * .42 + q * h), y + 16 + bob * .4 - (i % 3) * 7 * sin(q * PI) + sd * 3, (6 + 8 * R(i)) * sin(PI * min(1, q * .8 + .22)) * z * H / 150]); } dots(c, bw, FOAM, 3); // 뱃머리 물보라
      const wd = []; for (let i = 0; i < 12; i++) { const q = (n * 1.9 + R(i)) % 1, p = fly(sx - h * .34, y + 4, q * .42, i * 3 + 1, 210, 250, 900); wd.push([p[0] + q * 60, p[1], 6.5 * (1 - q)]); } dots(c, wd, WHITE);
      const ball = []; for (const b of V) { // 옆 대포: 번쩍 → 쇠공 → 물보라
        const q = seg(t, b.t0, b.t0 + .24), k = seg(t, b.t0, b.t0 + .15); if (k > 0 && k < 1) { const px = sx + b.dx, r = 26 * back(min(1, k * 2.5)) * (1 - k * k); shape(c, starPts(px, b.ay + (b.up ? 0 : 6), r, 7, .5, b.dx), GOLD, 3); shape(c, starPts(px, b.ay + (b.up ? 0 : 6), r * .5, 7, .55, b.dx), LEMON, 0); }
        if (q > 0 && q < 1) ball.push([mix(b.ax, b.x, q), mix(b.ay, b.y, q) - 46 * sin(q * PI), 8]); if (!b.up && t > b.t0 && t < b.t0 + .5) { const u = (t - b.t0) / .5; cloud(c, b.ax + 6, b.ay + 8 - 12 * u, 15 * sin(PI * min(1, .3 + u * .7)), { shade: '#D5DBE8', line: null }); }
        const m = seg(t, b.t0 + .22, b.t0 + .6); if (m > 0 && m < 1) { if (m < .4) shape(c, starPts(b.x, b.y - 8, 24 * back(min(1, m * 5)) * (1 - m), 8, .5, 1), GOLD, 3); splash(c, b.x, b.y, m, 34, 7, 500 + b.dx); }
      } dots(c, ball, IRON, 3); dots(c, ball.map(b => [b[0] - 2, b[1] - 3, 2.6]), WHITE, 0);
      splash(c, x0, y + 4, seg(t, .48, .86), 66, 18, 200);
    }
  };

  // 거북선 그림(없으면 도형). 왼쪽을 본다. 발밑 (x,y), 키 h
  function ship(c, x, y, h, im) {
    if (has(im)) { const w = h * im.naturalWidth / im.naturalHeight; c.drawImage(im, x - w / 2, y - h, w, h); return; }
    const m = p => p.map(q => [x + q[0] * h, y + q[1] * h]);
    shape(c, m([[-.02, -.6], [-.02, -.98], [.03, -.98], [.03, -.6]]), WOOD); shape(c, m([[-.18, -.88], [.2, -.94], [.2, -.84], [-.18, -.78]]), FOAM);
    shape(c, m(HULL), WOOD); shape(c, m(BOX), BLUE); shape(c, m(DOME), IRON); batch(c, SPIKE.map(m), IRON2, 2.5); shape(c, m(HEAD), GOLD); oval(c, x - .5 * h, y - .62 * h, h * .02, h * .025, INK);
  }
  const HULL = [[-.56, -.38], [.62, -.38], [.57, -.14], [.4, -.02], [-.34, -.02], [-.48, -.14]], BOX = [[-.54, -.5], [.6, -.5], [.6, -.36], [-.54, -.36]],
    DOME = [[-.32, -.5], [-.26, -.6], [-.1, -.69], [.12, -.73], [.34, -.69], [.5, -.6], [.57, -.5]],
    HEAD = [[-.4, -.4], [-.52, -.42], [-.53, -.5], [-.66, -.46], [-.68, -.52], [-.56, -.57], [-.69, -.6], [-.67, -.69], [-.54, -.7], [-.4, -.78], [-.42, -.7], [-.28, -.7], [-.36, -.62], [-.26, -.56], [-.36, -.52]],
    SPIKE = [[-.18, -.65], [-.02, -.71], [.14, -.73], [.3, -.7], [.44, -.64], [.06, -.61], [.24, -.6]].map(([x, y]) => [[x - .035, y + .02], [x, y - .1], [x + .035, y + .02]]);

  // ───────────────────────── 2. 어영담 「물길 소용돌이」: 바닷길 지도, 큰 노, 금빛 물고기, 청록 옷
  const EO = [[4, 3], [5.2, 3.9], [6.4, 4.8]]; // 단계마다 반지름(칸)
  // 펼친 바닷길 지도. k: 펼친 정도, r: 붉은 뱃길이 그려진 정도
  function chart(c, x, y, W, H, k, r, rot, s) {
    if (k < .04 || s < .04) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const w = W * k, sk = H * .1;
    shape(c, [[-w, -H], [w, -H + sk * .4], [w, H], [-w, H - sk * .4]], PAPER, 4); c.save(); c.beginPath(); poly(c, [[-w, -H], [w, -H + sk * .4], [w, H], [-w, H - sk * .4]]); c.clip(); c.fillStyle = DUST2; c.fillRect(-W, H * .84, W * 2, H * .2);
    const sea = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, q = 1 + .13 * sin(a * 3 + 1) + .09 * sin(a * 5); sea.push([cos(a) * W * .74 * q, sin(a) * H * .68 * q]); } shape(c, sea, AQUA, 2.5); c.beginPath(); for (const [u, v] of [[-.42, .3], [.1, -.4], [.42, .34], [-.1, .06]]) { c.moveTo(W * u - 14, H * v); c.quadraticCurveTo(W * u - 7, H * v - 6, W * u, H * v); c.quadraticCurveTo(W * u + 7, H * v + 6, W * u + 14, H * v); } ink(c, 3, WHITE);
    for (const [u, v, q] of [[-.56, -.36, 1], [-.2, .5, .8], [.3, -.12, 1.1], [.62, .42, .9], [.66, -.5, .8]]) { oval(c, W * u, H * v, 17 * q, 9 * q, '#5DBB45', 2.5); oval(c, W * u - 3 * q, H * v - 4 * q, 9 * q, 4.5 * q, '#A6DE5A'); }
    const P = [[.8, .2], [.46, .06], [.34, .5], [.04, .3], [-.06, -.2], [-.34, -.06], [0, 0]].map(p => [p[0] * W, p[1] * H]), n = r * (P.length - 1); c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i <= Math.ceil(n); i++) { const u = min(1, n - i + 1); c.lineTo(mix(P[i - 1][0], P[i][0], u), mix(P[i - 1][1], P[i][1], u)); } c.setLineDash([13, 9]); ink(c, 5.5, FLAG); c.setLineDash([]); c.restore();
    for (const d of [-1, 1]) { const px = d * w, a = d < 0 ? -H : -H + sk * .4, b = d < 0 ? H - sk * .4 : H; c.beginPath(); c.rect(px - 4, a - 13, 8, b - a + 26); ink(c, 6); fill(c, WOOD); c.beginPath(); c.rect(px - 9, a - 4, 18, b - a + 8); ink(c, 7); fill(c, DUST); c.fillStyle = DUST2; c.fillRect(px + 2, a - 4, 7, b - a + 8); }
    c.restore();
  }
  // 큰 노. 넓적한 물갈퀴 끝이 (x, y)
  function oar(c, x, y, rot, s) {
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.moveTo(-6, -70); c.lineTo(-6, -206); c.lineTo(6, -206); c.lineTo(6, -70); c.closePath(); ink(c, 8); fill(c, WOOD); c.fillStyle = WOOD2; c.fillRect(1, -206, 5, 136);
    c.beginPath(); c.moveTo(-15, 2); c.quadraticCurveTo(0, 10, 15, 2); c.lineTo(20, -52); c.quadraticCurveTo(16, -76, 6, -88); c.lineTo(-6, -88); c.quadraticCurveTo(-16, -76, -20, -52); c.closePath(); ink(c, 8); fill(c, WOOD); c.beginPath(); c.moveTo(-11, 0); c.lineTo(-15, -50); c.quadraticCurveTo(-12, -72, -4, -82); c.lineTo(-2, 0); c.closePath(); fill(c, WOOD3); c.beginPath(); c.moveTo(3, -8); c.lineTo(3, -72); ink(c, 3, WOOD2); c.restore();
  }
  const eo = {
    id: 'eo', name: '물길 소용돌이', owner: '어영담', pre: .5, dur: 3.9, range: lv => EO[cl(lv || 1, 1, 3) - 1],
    under(c, t, e) {
      const [x, y] = spot(e), [ra, rb] = pick(e, EO), RX = ra * e.TX, RY = rb * e.TZ, NF = pick(e, [6, 10, 15]);
      if (t < .74) { const o = inC(seg(t, .46, .74)); chart(c, x, y, RX * .98, RY * .98, back(seg(t, .02, .26)), seg(t, .14, .46), -.03 - o * 1.5, 1 - o); } // 물 위에 촤르륵 펼친 바닷길 지도. 가운데로 빨려 들어간다
      const g = back(seg(t, .44, .74)) * (1 - inC(seg(t, 2.92, 3.22)));
      if (g > .03) {
        const rx = RX * g, ry = RY * g, sp = e.calm ? 2.6 : 5.2, rot = t * sp, w = pick(e, [1, 1.16, 1.32]);
        const disc = (k, dy, wob) => { const o = []; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, q = k * (1 + wob * sin(a * 6 + rot * 1.5)); o.push([x + cos(a) * rx * q, y + dy * g + sin(a) * ry * q]); } return o; };
        shape(c, disc(1.1, 0, .02), FOAM, 3.5); for (const [k, dy, wob, col] of [[1.02, 1, .02, TEAL], [.8, 4, .03, TEAL2], [.56, 8, .04, TEAL3], [.32, 12, .05, ABYSS]]) { c.beginPath(); poly(c, disc(k, dy, wob)); fill(c, col); }
        const arm = (off, r0, r1, turn, n = 24) => { const P = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = rot + off + u * turn * TAU, r = r0 * (1 - u) ** 1.25 + r1; P.push([x + cos(a) * rx * r, y + 9 * u * g + sin(a) * ry * r]); } return P; };
        for (let i = 0; i < 3; i++) { const P = arm(i * TAU / 3 + 1.05, .84, .1, .66); grain(c, P, bone(P, u => 5 * w * g * (1 - u * .6)), 0, 1, 0, 1, GOLD); }
        for (let i = 0; i < 3; i++) brush(c, arm(i * TAU / 3, .92, .08, .72), u => (6.2 * sin(PI * min(1, .2 + u ** .7 * .8)) + .6) * w * g, { col: FOAM, shade: MINT, dry: 12, seed: i * 5, lw: 2.4, cap: .8, fine: false });
        const f = []; for (let i = 0; i < 16; i++) { const q = (t * .75 + R(i)) % 1, r = mix(1.32, .3, q ** .8), a = rot * .8 + R(i + 30) * TAU + q * 3.4; f.push([x + cos(a) * rx * r, y + sin(a) * ry * r, (7.5 * (1 - q) + 1.5) * min(1, q * 7) * g]); } dots(c, f, WHITE);
        for (let i = 0; i < NF; i++) { const a = rot * .62 + i * TAU / NF, r = i % 5 > 2 ? .52 : .84 + .08 * sin(i * 3), dx = -sin(a) * rx, dy = cos(a) * ry; fish(c, x + cos(a) * rx * r, y + sin(a) * ry * r, (i % 5 > 2 ? 11 : 14) * w * g, Math.atan2(dy, dx) + .15, e.calm ? 0 : sin(t * 14 + i)); }
      }
      for (let i = 0; i < 3; i++) { const q = seg(t, 3.08 + i * .13, 3.72 + i * .09); if (q > 0 && q < 1) ring(c, x, y + 4, RX * 1.15 * outC(q), RY * 1.1 * outC(q), 11 * (1 - q), i % 2 ? MINT : FOAM); }
    },
    over(c, t, e) {
      const lv = lvOf(e), [x, y] = spot(e), [ra, rb] = pick(e, EO), RX = ra * e.TX, RY = rb * e.TZ, w = pick(e, [1, 1.16, 1.32]);
      const m = life(t, 0, .62, .1, .16); if (m > 0) { const q = outC(seg(t, 0, .24)), [cx, cy] = e.caster, mx = (cx + x) / 2, my = min(cy, y) - 60, d = []; for (let i = 1; i < 15; i++) { const u = i / 15; if (u > q) break; const a = (1 - u) ** 2, b = 2 * u * (1 - u), g = u * u; d.push([a * cx + b * mx + g * x, a * (cy - 40) + b * my + g * y, 5 * m]); } dots(c, d, WHITE, 3); } // 장수에게서 이어진 뱃길
      for (let i = 0; i < 2 + lv; i++) { // 금빛 물고기가 퐁당
        const a = .06 + i * .06, q = seg(t, a, a + .36), x0 = x + [-1.25, 1.25, .35, -.7, .85][i] * RX, y0 = y + [.5, .15, 1.5, -1.1, -.9][i] * RY, x1 = x + [-.5, .55, .05, -.2, .25][i] * RX, y1 = y + [.1, -.2, .5, -.3, .3][i] * RY;
        if (q > 0 && q < 1) { const h = 84 + 10 * lv; fish(c, mix(x0, x1, q), mix(y0, y1, q) - sin(q * PI) * h, 21 * w, Math.atan2((y1 - y0) - cos(q * PI) * PI * h, x1 - x0), sin(t * 30)); }
        splash(c, x0, y0, seg(t, a - .03, a + .25), 26, 6, i * 10); splash(c, x1, y1, seg(t, a + .34, a + .66), 32, 7, 40 + i * 10);
      }
      const o = life(t, .3, 1.7, .16, .24); if (o > 0) { const a = -2.4 + (t - .3) * (e.calm ? 3 : 6.4), px = x + cos(a) * RX * .4, py = y + 6 + sin(a) * RY * .4; dots(c, [[px - 20, py + 2, 8], [px + 18, py + 4, 7], [px, py + 8, 10]].map(d => [d[0], d[1], d[2] * o * w]), FOAM, 3); oar(c, px, py - 60 * (1 - min(1, o)), .3 - .34 * cos(a), .92 * w * o); } // 큰 노로 휘휘 젓는다
      const b = seg(t, .48, .95); if (b > 0 && b < 1) { const l = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = 1 + .3 * outC(b); l.push([x + cos(a) * RX * r, y + sin(a) * RY * r - sin(b * PI) * (24 + 34 * R(i)), (5 + 6 * R(i + 3)) * (1 - b)]); } dots(c, l, FOAM, 3); }
      if (t > .7 && t < 2.95) for (let i = 0; i < 1 + lv; i++) { const q = ((t - .7) * .9 + i / (1 + lv)) % 1, a = PI * (.12 + .8 * i / (1 + lv)) + 1.1 * q; if (q < .5) { const u = q * 2; fish(c, x + cos(a) * RX, y + sin(a) * RY - sin(u * PI) * (40 + 10 * lv), 18 * w, Math.atan2(-cos(u * PI) * 1.2, -sin(a)), 0); } } // 가장자리에서 튀어 오르는 물고기
      const spout = (X, Y, hh, t0) => { // 물기둥이 뿅
        const u = seg(t, t0, t0 + .18), d = inC(seg(t, t0 + .38, 3.7)), h = hh * back(u) * (1 - d); if (u <= 0 || d >= 1) return; const W = hh * .158 * (1 + .25 * d) * min(1, u * 3), wb = e.calm ? 0 : sin(t * 22) * 2.5, yy = Y + 8;
        c.beginPath(); c.moveTo(X - W * 1.7, yy); c.quadraticCurveTo(X - W * .7, yy - 8, X - W * .72 + wb, yy - h * .55); c.quadraticCurveTo(X - W * .8, yy - h * .9, X - W * 1.9, yy - h * .82); c.quadraticCurveTo(X - W * 1.5, yy - h * 1.12, X, yy - h); c.quadraticCurveTo(X + W * 1.5, yy - h * 1.12, X + W * 1.9, yy - h * .82); c.quadraticCurveTo(X + W * .8, yy - h * .9, X + W * .72 + wb, yy - h * .55); c.quadraticCurveTo(X + W * .7, yy - 8, X + W * 1.7, yy); c.closePath(); ink(c, 8); fill(c, MINT);
        c.beginPath(); c.moveTo(X - W * .9, yy - 2); c.quadraticCurveTo(X - W * .45, yy - h * .3, X - W * .5 + wb, yy - h * .6); c.lineTo(X - W * .5, yy - h * .92); c.lineTo(X + W * .15, yy - h * .95); c.quadraticCurveTo(X + wb, yy - h * .4, X - W * .1, yy - 2); c.closePath(); fill(c, WHITE);
        c.beginPath(); curl(c, X - W * 1.35, yy - h * .86, W * .5, -1, 0); curl(c, X + W * 1.35, yy - h * .86, W * .5, 1, PI); ink(c, 3, TEAL2); const f = []; for (let i = 0; i < 9; i++) f.push([X + (i - 4) * W * .5, yy + 3 * sin(i * 2), (8 + 5 * R(i)) * (1 - d) * hh / 158]); dots(c, f, FOAM, 3);
      };
      const hh = pick(e, [158, 178, 200]); if (lv > 1) { spout(x - RX * .55, y - 4, hh * .56, 3.08); spout(x + RX * .55, y - 4, hh * .56, 3.12); } spout(x, y, hh, 3);
      for (let i = 0; i < lv; i++) { const j = seg(t, 3.04 + i * .07, 3.7 + i * .07), d = [1, -1, .3][i]; if (j > 0 && j < 1) fish(c, x + d * (16 + [84, 100, 30][i] * j), y - hh + 14 - sin(j * PI) * [54, 44, 86][i] + 150 * inC(j), 25 * w, d > 0 ? mix(-1.2, 1.4, j) : PI - mix(-1.2, 1.4, j), sin(t * 26)); }
      splash(c, x, y - hh + 28, seg(t, 3.04, 3.7), 44, 14, 300); splash(c, x + 80, y, seg(t, 3.66, 3.9), 30, 7, 340);
    }
  };

  // ───────────────────────── 3. 나대용 「뚝딱! 거북선 변신」: 큰 나무망치, 쇠못, 먹줄, 한지 설계도
  const HIT = [.6, .8, 1.0], K = 104 / 78;
  const docks = e => { const a = e.units.filter(u => /^(panok|geobuk)/.test(u.id)).slice(0, 6); if (a.length) return a.map(u => ({ x: u.x, y: u.y, h: /^geobuk/.test(u.id) ? u.h : u.h * K })); const p = spot(e); return [{ x: p[0], y: p[1] + 20, h: 104 }]; };
  const swing = t => { if (t < .6) return 58 * back(seg(t, .3, .46)) * (1 - inC(seg(t, .5, .6))); for (let i = 0; i < 2; i++) if (t < HIT[i + 1]) { const s = (t - HIT[i]) / .2; return 46 * (s < .55 ? outC(s / .55) : 1 - inC((s - .55) / .45)); } return 40 * outC(seg(t, 1, 1.2)); };
  // 통처럼 배가 부른 큰 나무망치. 단계가 오르면 커지고 금빛이 된다
  function hammer(c, x, y, h, t, lv, k) {
    const g = back(seg(t, .3, .44)) * (1 - inC(seg(t, 1.12, 1.32))), f = [1.15, 1.36, 1.55][lv - 1] * h / 104 * k; if (g < .03) return; const top = lv > 2 ? GOLD : WOOD, lit = lv > 2 ? LEMON : WOOD3, dk = lv > 2 ? AMBER : WOOD2, bd = lv > 2 ? IRON : GOLD;
    c.save(); c.translate(x + 107 * f, y - h * .56 - 44 * f); c.rotate(swing(t) * PI / 180); c.scale(g * f, g * f);
    c.beginPath(); c.rect(-112, -7, 136, 14); ink(c, 8); fill(c, WOOD3); c.fillStyle = WOOD; c.fillRect(-112, 1, 136, 6); if (lv > 1) { c.beginPath(); c.rect(12, -10, 14, 20); ink(c, 6); fill(c, GOLD); }
    c.beginPath(); c.moveTo(-132, -44); c.quadraticCurveTo(-107, -50, -82, -44); c.quadraticCurveTo(-68, 0, -82, 44); c.quadraticCurveTo(-107, 52, -132, 44); c.quadraticCurveTo(-146, 0, -132, -44); c.closePath(); ink(c, 8); fill(c, top);
    c.beginPath(); c.moveTo(-129, -40); c.lineTo(-115, -42); c.quadraticCurveTo(-124, 0, -115, 42); c.lineTo(-129, 40); c.quadraticCurveTo(-141, 0, -129, -40); c.closePath(); fill(c, lit); c.beginPath(); c.moveTo(-95, -42); c.lineTo(-84, -41); c.quadraticCurveTo(-72, 0, -84, 41); c.lineTo(-95, 43); c.quadraticCurveTo(-86, 0, -95, -42); c.closePath(); fill(c, dk);
    c.beginPath(); for (const v of [-30, 18]) { c.moveTo(-140, v); c.quadraticCurveTo(-107, v + 5, -74, v); c.lineTo(-73, v + 12); c.quadraticCurveTo(-107, v + 18, -141, v + 12); c.closePath(); } ink(c, 5); fill(c, bd); c.restore();
    if (lv > 1) { const a = swing(t) * PI / 180, px = x + 107 * f - cos(a) * 118 * f, py = y - h * .56 - 44 * f - sin(a) * 118 * f, l = []; for (let i = 0; i < lv * 2; i++) { const q = (t * 2.2 + i * .37) % 1; l.push(starPts(px + (R(i) - .5) * 110 * f, py + (R(i + 6) - .5) * 100 * f, 11 * f * sin(q * PI) * g, 4, .26, -PI / 2)); } batch(c, l, LEMON, 2.2); }
  }
  const PLANK = [[-24, -7], [22, -9], [25, 7], [-22, 8]], NAIL = [[-10, -20], [10, -20], [10, -13], [4, -12], [3, 12], [0, 21], [-3, 12], [-4, -12], [-10, -13]];
  const na = {
    id: 'na', name: '뚝딱! 거북선 변신', owner: '나대용', pre: .6, dur: 2.4,
    under(c, t, e) {
      const lv = lvOf(e), z = .9 * (e.size || 1); for (const s of docks(e)) for (let i = lv > 1 ? 0 : 2; i < 3; i++) { const q = seg(t, HIT[i], HIT[i] + .42); if (q > 0 && q < 1) ring(c, s.x, s.y - 4, s.h * (.55 + .5 * outC(q)) * z, s.h * (.24 + .24 * outC(q)) * z, (4 + 3 * lv) * (1 - q), lv > 1 && (i === 2 || lv > 2) ? GOLD : DUST); }
    },
    over(c, t, e) {
      const lv = lvOf(e), D = docks(e), many = D.length > 3, z = .85 * (e.size || 1);   // 1단계는 망치와 작은 연기만, 2단계부터 설계도와 불꽃이 붙는다
      D.forEach((s, n) => {
        const { x, y, h } = s, m = p => p.map(q => [x + q[0] * h, y + q[1] * h]);
        if (t < .66 && lv > 1) { // 한지에 먹줄을 튕기고 붓으로 그린 설계도
          const g = seg(t, .06, .4), pop = back(seg(t, .02, .16)), out = 1 - seg(t, .56, .66), tw = e.calm ? 0 : sin(t * 90) * 8 * (1 - seg(t, .1, .4));
          c.save(); c.globalAlpha = .88 * min(1, pop) * out; c.beginPath(); poly(c, m([[-.86 * pop, .1], [.8 * pop, .06], [.8 * pop, -1.1], [-.86 * pop, -1.06]])); ink(c, 7); fill(c, PAPER); c.globalAlpha = out; c.beginPath(); poly(c, m([[-.86 * pop, .1], [.8 * pop, .06], [.8 * pop, -.02], [-.86 * pop, .02]])); fill(c, DUST2);
          c.beginPath(); for (const v of [-.02, -.38, -.75]) { c.moveTo(x - h * .98 * pop, y + v * h); c.quadraticCurveTo(x, y + v * h + tw, x + h * .94 * pop, y + v * h); } for (const u of [-.55, 0, .6]) { c.moveTo(x + u * h, y + h * .16 * pop); c.quadraticCurveTo(x + u * h + tw, y - h * .5, x + u * h, y - h * 1.18 * pop); } ink(c, 1.8, '#5B6484');
          const L = 5.2 * h; c.beginPath(); for (const p of [HULL, BOX, DOME, HEAD]) poly(c, m(p)); if (!many) for (const p of SPIKE) poly(c, m(p)); poly(c, m([[-.02, -.72], [-.02, -.98], [.03, -.98], [.03, -.72]])); c.setLineDash([L * outC(g) + .1, L]); ink(c, 5, INK); c.setLineDash([]);
          const dr = []; for (let i = 0; i < 9; i++) { const q = seg(t, .08 + i * .02, .3 + i * .02); if (q > 0 && q < 1) dr.push([x + (R(i) - .5) * h * 1.7, y - h * [.02, .38, .75][i % 3] - 26 * sin(q * PI), 4.5 * (1 - q)]); } dots(c, dr, INK, 0); c.restore(); // 먹방울
          const u = outC(g) * (HULL.length - 1), j = min(HULL.length - 2, Math.floor(u)), p = m([[mix(HULL[j][0], HULL[j + 1][0], u - j), mix(HULL[j][1], HULL[j + 1][1], u - j)]])[0]; bigBrush(c, p[0], p[1], .5, h / 104 * .62 * pop * (1 - seg(t, .4, .5)));
        }
        // 사방에서 날아와 붙는 널빤지와 쇠못
        const nP = lv < 2 ? 4 : many ? 6 : 12, wood = [], nail = [], tail = [];
        for (let i = 0; i < nP; i++) {
          const hit = HIT[i % 3] - .02, q = seg(t, hit - .32, hit); if (q <= 0 || q >= 1) continue; const a = -PI * (.02 + .96 * R(i * 3 + n * 17)), far = h * (1.75 + .5 * R(i + 5)), u = q * q, tx = x + (R(i + 8) - .5) * h * .8, ty = y - h * (.3 + .3 * R(i + 4)), px = mix(tx + cos(a) * far, tx, u), py = mix(ty + sin(a) * far, ty, u);
          if (i % 2) nail.push(spin(px, py, NAIL, a + PI / 2 + PI, h / 88)); else wood.push(spin(px, py, PLANK, (1 - q) * 7 + i, h / 92)); tail.push([[px + cos(a) * 20, py + sin(a) * 20 - 4], [px + cos(a) * (30 + 60 * q), py + sin(a) * (30 + 60 * q)], [px + cos(a) * 20, py + sin(a) * 20 + 4]]);
        }
        batch(c, tail, WHITE, 0); batch(c, wood, WOOD3, 3); batch(c, nail, lv > 2 ? GOLD : IRON, 3);
        const q = seg(t, .62, .98); if (lv > 1 && q > 0 && q < 1) { const u = q * q; dragon(c, mix(x - h * 1.9, x - h * .48, u), mix(y - h * 1.5, y - h * .55, u), h * .42, (1 - q) * -5, e.img.geobuk); }
        for (let i = lv > 1 ? 0 : 1; i < (lv > 1 ? 5 : 4); i++) { const g = life(t, .56 + i * .02, 1.2 + i * .03, .12, .2); if (g > 0) { const a = PI * (1.02 + i * .24), w = e.calm ? 0 : sin(t * 30 + i * 2) * 4; cloud(c, x + cos(a) * h * (.62 + .22 * seg(t, 1, 1.25)) * mix(1, z, .5) + w, y - h * .16 + sin(a) * h * .2, h * .24 * g * mix(1, z, .5), { col: '#FFF3D9', shade: '#E3BF86', line: WOOD, flip: i > 2 }); } } // 뚝딱뚝딱 먼지구름
        for (let i = 0; i < 3; i++) { const b = seg(t, HIT[i], HIT[i] + .16); if (b > 0 && b < 1) { const k = h * z * (.2 + .06 * lv) * sin(PI * min(1, .3 + b * .7)); shape(c, starPts(x - h * .2, y - h * .56, k, 6, .5, i), lv > 1 ? GOLD : WHITE, 3); if (lv > 1) shape(c, starPts(x - h * .2, y - h * .56, k * .55, 6, .5, i), LEMON, 0); } }   // 망치가 닿는 자리의 불똥
        const st = lv > 1 ? life(t, 1, 1.36, .08, .22) : 0; if (st > 0) { shape(c, starPts(x + h * .1, y - h * .8, h * .62 * st, 4, .24, -PI / 2), GOLD, 4); shape(c, starPts(x + h * .1, y - h * .8, h * .34 * st, 4, .26, -PI / 2), LEMON, 0); } // 금빛 별
        if (lv < 3) hammer(c, x, y, h, t, lv, D.length > 1 ? .76 : .9);
        const ch = [], cs = [], cn = []; for (let i = 0; i < (lv < 2 ? 6 : many ? 9 : 15); i++) { const t0 = HIT[i % 3], u = t - t0, k = 1 - seg(u, .4, .72); if (u < 0 || k <= 0) continue; const p = fly(x, y - h * .55, u, i * 5 + n * 31, 190 * z, 250 * z, 560); if (i % 4 === 3) cn.push(spin(p[0], min(p[1], y + 12), NAIL, i + u * 9, k * .5)); else (i % 2 ? ch : cs).push(spin(p[0], min(p[1], y + 12), [[-8, -3], [7, -4], [9, 3], [-6, 4]], i + u * 9, k * 1.1)); } batch(c, ch, WOOD3, 2.2); batch(c, cs, WOOD, 2.2); batch(c, cn, IRON2, 2.2); // 나무 부스러기와 못
        for (let i = 0; i < (lv > 1 ? 4 : 2); i++) { const u = seg(t, 1.3 + i * .16, 2 + i * .13); if (u > 0 && u < 1) cloud(c, x - h * (.72 + .75 * u), y - h * (.62 + .22 * u + .05 * sin(i * 3)), h * (.09 + .15 * u) * (1 - inC(u)), { flip: i % 2, shade: '#BFE3F2' }); } // 용머리 연기 한 줄
      });
      if (lv > 2) { const n = D.length, X = D.reduce((a, s) => a + s.x, 0) / n, Y = D.reduce((a, s) => a + s.y, 0) / n; hammer(c, X, Y + 26, 104, t, 3, n > 1 ? 1.15 : 1); }   // 3단계는 아주 큰 금망치 하나가 배들을 한꺼번에 두드린다
      const w = D[0], big = .8 * (e.size || 1), wd = (s, a, b, dx, q) => { const g = life(t, a, b, .07, .1); if (g) word(c, s, cl(w.x + dx, 70, e.W - 70), max(92, w.y - w.h * 1.45), q * g, q > 45 ? GOLD : WHITE, dx * .002); };
      wd('뚝', .6, .8, -112, 44 * big); wd('딱', .8, 1, -84, 44 * big); wd('뚝딱!', 1, 1.6, -118, 56 * big);
    },
    // 변신이 유지되는 동안: 발밑의 금빛 남은 시간 고리와 반짝임
    hold(c, x, y, h, t, left) {
      const all = max(.01, t + left), q = cl(left / all), rx = h * .74, ry = h * .24, a0 = -PI / 2; c.save();
      const low = left < 1.5 && sin(t * 12) > 0;
      const arc = (s0, s1) => { c.beginPath(); c.ellipse(x, y + 3, rx, ry, 0, s0, s1); };
      c.lineCap = 'round'; arc(-.12, PI + .12); ink(c, 11); arc(-.05, PI + .05); ink(c, 5.5, NAVY); if (q > .01) { arc(PI + .05 - (PI + .1) * q, PI + .05); ink(c, 5.5, low ? WHITE : GOLD); }
      const l = []; for (let i = 0; i < 4; i++) { const u = (t * .8 + i * .25) % 1, j = Math.floor(t * .8 + i * .25) + i * 7; l.push(starPts(x + (R(j) - .5) * h * 1.05, y - h * (.3 + .6 * R(j + 3)), h * .13 * sin(u * PI), 4, .25, -PI / 2)); } batch(c, l, LEMON, 2.2);
      const u = (t * .7) % 1; if (u < .8) cloud(c, x - h * (.72 + .3 * u), y - h * (.6 + .16 * u), h * .11 * sin(u / .8 * PI), { shade: '#BFE3F2' });
      c.restore();
    }
  };
  // 용머리 조각. 거북선 그림의 머리 부분을 잘라 쓰고, 없으면 도형
  const CUT = [[0, .36], [.03, .33], [.12, .33], [.2, .285], [.29, .285], [.302, .36], [.3, .45], [.262, .5], [.258, .59], [.15, .597], [.03, .59], [.015, .5], [0, .46]];
  function dragon(c, x, y, s, a, im) {
    c.save(); c.translate(x, y); c.rotate(a);
    if (has(im)) { const H = s * 3.1, W = H * im.naturalWidth / im.naturalHeight, ox = -W * .15, oy = -H * .44; c.beginPath(); poly(c, CUT.map(q => [ox + q[0] * W, oy + q[1] * H])); c.clip(); c.drawImage(im, ox, oy, W, H); }
    else { shape(c, HEAD.map(q => [(q[0] + .48) * s * 2.6, (q[1] + .58) * s * 2.6]), GOLD, 3.5); dots(c, [[-s * .14, -s * .12, s * .07]], INK, 0); }
    c.restore();
  }

  // ───────────────────────── 4. 곽재우 「붉은 옷 분신」: 분홍빛 붉은 옷자락, 검은 갓, 파란 허리띠, 흰 말
  const CREW = [3, 4, 5], SPOT = [[.36, .2], [.2, .56], [.42, .86], [.56, .42], [.08, .24]];
  function troop(e) { // 분신이 설 자리와 거기까지 달리는 길
    const f = field(e), n = pick(e, CREW), D = (e.spots && e.spots.length ? e.spots.slice(0, 5) : SPOT.slice(0, n).map(([u, v]) => [mix(f.x0, f.x1, u), mix(f.y0 + 14, f.y1 - 6, v)])).map(p => Array.isArray(p) ? p : [p.x, p.y]), N = D.length, md = (N - 1) / 2, A = e.caster;
    return D.map((d, i) => { const o = N > 1 ? i / (N - 1) : .5, dx = d[0] - A[0], dy = d[1] - A[1], b = (i - md) * .1, C = [(A[0] + d[0]) / 2 - dy * b, (A[1] + d[1]) / 2 + dx * b * .5]; return { d, i, N, go: .6 + o * .14, to: 1.16 + o * .14, end: 4.6 + (1 - o) * .26, left: d[0] <= A[0], path: u => { const p = (1 - u) ** 2, q = 2 * u * (1 - u), r = u * u; return [A[0] * p + C[0] * q + d[0] * r, A[1] * p + C[1] * q + d[1] * r]; } }; });
  }
  const LURE = [3.7, 2.9]; // 옷자락 동그라미의 가로·세로 반지름(칸). 적을 홀리는 범위와 같다
  const CLOTH = [[-12, -7], [0, -10], [12, -5], [9, 8], [-2, 4], [-11, 9]], SASH = [[-15, -3], [-4, -5], [5, -1], [16, -4], [14, 3], [4, 6], [-5, 2], [-15, 5]];
  const scraps = (c, x, y, n, sd, cnt = 13) => { // 붉은 옷 조각과 파란 허리띠 조각
    const L = .62, A = [], B = [], G = []; if (n < 0 || n > L) return; const q = n / L;
    for (let i = 0; i < cnt; i++) { const a = i / cnt * TAU + R(i + sd), v = (42 + 60 * R(i + sd + 4)) * outC(q), s = 1.15 * (1 - inC(q)), px = x + cos(a) * v * 1.15 + 9 * sin(q * 8 + i), py = y - 44 + sin(a) * v * .8 + 46 * q * q, r = i + q * 5; if (i % 4 === 2) G.push(spin(px, py, SASH, r, s)); else (i % 2 ? A : B).push(spin(px, py, CLOTH, r, s)); }
    batch(c, A, RED, 2.8); batch(c, B, ROSE, 2.8); batch(c, G, BLUE, 2.8);
  };
  // 검은 갓
  function gat(c, x, y, s, a) {
    if (s < .05) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.beginPath(); c.ellipse(0, 0, 34, 9, 0, 0, TAU); c.moveTo(-15, -2); c.lineTo(-12, -30); c.quadraticCurveTo(0, -35, 12, -30); c.lineTo(15, -2); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = WHITE; c.stroke(); ink(c, 5); fill(c, '#2A3150');
    c.beginPath(); c.moveTo(-14, -9); c.quadraticCurveTo(0, -4, 14, -9); c.lineTo(13, -15); c.quadraticCurveTo(0, -10, -13, -15); c.closePath(); fill(c, IRON); c.beginPath(); c.moveTo(-8, -28); c.lineTo(-10, -17); ink(c, 3.5, IRON2); c.restore();
  }
  // 등 뒤로 크게 펄럭이는 붉은 옷자락과 파란 허리띠. m: 보는 쪽이 왼쪽이면 1
  function robe(c, x, y, h, m, ph) {
    const tail = (y0, y1, L, w, k, col, sh) => { const A = [], B = []; for (let i = 0; i <= 7; i++) { const u = i / 7, wv = sin(ph + k - u * 4.6) * h * .1 * u, px = x + m * u * L * h, py = y - h * mix(y0, y1, u ** .8) + wv, q = h * w * (.45 + .75 * sin(PI * min(1, .15 + u * .72))) * (i === 7 ? .25 : 1); A.push([px, py - q]); B.push([px, py + q]); } shape(c, A.concat(B.slice().reverse()), col, 3.2); if (sh) { c.beginPath(); poly(c, B.concat(B.slice().reverse().map((p, i) => [p[0], p[1] - h * w * .7]))); fill(c, sh); } };
    tail(.46, .3, .8, .035, 2, BLUE, null); tail(.6, .42, .86, .1, 1, WINE, null); tail(.66, .74, 1.06, .13, 0, RED, WINE);
  }
  const gwak = {
    id: 'gwak', name: '붉은 옷 분신', owner: '곽재우', pre: .6, dur: 5.2, count: lv => CREW[cl(lv || 1, 1, 3) - 1],
    under(c, t, e) {
      if (t < .6) return; const T = troop(e);
      for (const f of T) { // 달려간 자리에 남는 붉은 옷자락 획과 가는 파란 허리띠
        const h = outC(seg(t, f.go, f.to)) * .985, l = .05 + .95 * inC(seg(t, 1.3 + f.i * .03, 1.95 + f.i * .03)); if (h - l < .02) continue;
        const P = [], B = []; for (let j = 0; j < 24; j++) { const u = mix(l, h, j / 23), p = f.path(u); P.push([p[0], p[1] - 6]); B.push([p[0], p[1] - 24 + 5 * sin(u * 12 + f.i)]); }
        brush(c, P, u => (17 - 3 * l) * (.5 + .5 * u) * (1 + .1 * sin(u * 11 + f.i)), { col: RED, shade: WINE, lite: ROSE, dry: 34, seed: f.i * 7 + 1, cap: .8 }); brush(c, B, u => 1.2 + 3.4 * u, { col: BLUE, dry: 0, lw: 2.4 });
      }
      for (const f of T) { // 발밑에서 천천히 도는 붉은 옷자락 동그라미
        const g = back(seg(t, f.to - .02, f.to + .22)) * (1 - inC(seg(t, f.end - .05, f.end + .14))); if (g < .04) continue;
        const RX = LURE[0] * e.TX * g, RY = LURE[1] * e.TZ * g, r0 = (e.calm ? .4 : .9) * t + f.i * 2, P = []; oval(c, f.d[0], f.d[1], RX, RY, 'rgba(255,126,152,.2)');
        for (let j = 0; j < 30; j++) { const a = r0 + j / 29 * TAU * .86, q = 1 + .018 * sin(j / 29 * TAU * 3 + f.i); P.push([f.d[0] + cos(a) * RX * q, f.d[1] + sin(a) * RY * q]); }
        brush(c, P, u => (2 + 5 * sin(PI * min(1, .1 + u * .8))) * g, { col: RED, lite: ROSE, dry: 18, seed: f.i, lw: 2.8, fine: false });
      }
      const d = []; for (const f of T) for (let j = 0; j < 9; j++) { const u = j / 9, n = t - (f.go + (1 - (1 - u) ** (1 / 3)) * (f.to - f.go)); if (n < 0 || n > .5) continue; const p = f.path(u), q = n / .5, r = (9 + 5 * R(j)) * sin(PI * min(1, .25 + q * .75)), px = p[0] + (f.left ? 24 : -24) * q + (R(j + f.i * 9) - .5) * 24, py = p[1] + 9 - 18 * q; d.push([px, py, r], [px - r * 1.1, py + r * .35, r * .7], [px + r * 1.05, py + r * .3, r * .75]); } dots(c, d, DUST, 3);
    },
    over(c, t, e) {
      const [x, y] = e.caster, T = troop(e), H = pick(e, [82, 88, 96]);
      if (t < .86) for (const f of T) { // 옷자락이 분신 자리 쪽으로 부채처럼 갈라진다
        const i = f.i, h = outC(seg(t, .04 + i * .05, .36 + i * .05)), l = inC(seg(t, .5 + i * .03, .82)); if (h - l < .03) continue; const md = (f.N - 1) / 2, sg = f.left ? 1 : -1, a = (f.left ? PI : 0) + sg * (i - md) * -.84 / max(1, f.N - 1), P = [];
        for (let j = 0; j < 18; j++) { const u = mix(h, l, j / 17), b = a - sg * (i - md) * .24 * u * u, r = 20 + 200 * u; P.push([x + cos(b) * r, y - 40 + sin(b) * r * .85 + 6 * sin(u * 7 - t * 14)]); }
        brush(c, P, u => 6 + 11 * sin(PI * min(1, .18 + u * .8)), { col: i % 2 ? ROSE : RED, shade: i % 2 ? RED : WINE, lite: i % 2 ? WHITE : ROSE, dry: 48, seed: i * 3 + 2, cap: .8 });
      }
      T.sort((a, b) => a.d[1] - b.d[1]);
      for (const f of T) {
        if (t < f.go || t > f.end + .62) continue; const h = H, m = f.left ? 1 : -1;
        if (t < f.to) { const u = outC(seg(t, f.go, f.to)), p = f.path(u), z = h * back(seg(t, f.go, f.go + .12)), hop = e.calm ? 0 : abs(sin(t * 17 + f.i * 1.7)) * 9; robe(c, p[0] + m * h * .1, p[1] - hop, z, m, t * 20 + f.i); rider(c, p[0], p[1] + 4, z, f.left, t * 17 + f.i * 1.7, hop, e.img.gwak, e.calm); continue; }
        if (t < f.end) { // 나 여기! 앞발을 들고 번갈아 뛴다
          const n = t - f.to, w = ((n - f.i * .3) % 1.14 + 1.14) % 1.14, up = w < .42 ? sin(w / .42 * PI) : 0, hop = up * (e.calm ? 4 : 20), rr = (.1 + .34 * up) * min(1, n * 8), [px, py] = f.d;
          robe(c, px + m * h * .12, py - hop, h * (1 + .12 * up), m, (e.calm ? 2 : 8) * t + f.i); rider(c, px, py + 4, h, f.left, 0, hop, e.img.gwak, e.calm, rr);
          if (up > .25) { const l = []; for (let j = 0; j < 3; j++) { const a = -PI / 2 - m * (.35 + j * .42), r0 = h * .74, r1 = h * (.84 + .22 * up); l.push([[cos(a - .07) * r0, sin(a - .07) * r0], [cos(a - .1) * r1, sin(a - .1) * r1], [cos(a + .1) * r1, sin(a + .1) * r1], [cos(a + .07) * r0, sin(a + .07) * r0]].map(q => [px - m * 4 + q[0], py - hop - h * .5 + q[1]])); } batch(c, l, WHITE, 3); }
          if (w > .4 && w < .72 && !e.calm) { const q = (w - .4) / .32, l = []; for (let j = 0; j < 6; j++) { const sd = j < 3 ? -1 : 1, v = j % 3; l.push([px + sd * (30 + v * 9 + 26 * q), py + 4 - v * 3 - 10 * q, (9 - v * 2) * (1 - q)]); } dots(c, l, DUST, 2.6); }
          continue;
        }
        const n = t - f.end, q = seg(n, 0, .3), k = seg(n, 0, .6), [px, py] = f.d; if (q < 1) { shape(c, starPts(px, py - 42, .8 * h * back(min(1, q * 3)) * (1 - inC(q)), 9, .56, .3), ROSE, 3.5); shape(c, starPts(px, py - 42, .46 * h * back(min(1, q * 3)) * (1 - inC(q)), 9, .56, .3), WHITE, 0); } scraps(c, px, py, n, f.i * 20, 15); // 펑! 옷 조각이 흩어지고 갓만 둥실
        if (k > 0 && k < 1) gat(c, px + 10 * sin(k * 7 + f.i), py - h * .8 - 46 * outC(k) + 30 * k * k, h / 88 * (1 - inC(seg(k, .6, 1))), .35 * sin(k * 8 + f.i));
      }
      const A = [], B = [], C = []; for (const f of T) for (let j = 0; j < 7; j++) { const u = (j + .5) / 7, n = t - (1.3 + f.i * .03 + .62 * u ** (1 / 3)); if (n > 0 && n < .5) { const p = f.path(u), q = n / .5; (j % 3 === 1 ? C : j % 2 ? A : B).push(spin(p[0] - 20 * q, p[1] - 34 * sin(q * 2.4), j % 3 === 1 ? SASH : CLOTH, j + q * 4, 1 - q * q)); } } batch(c, A, RED, 2.6); batch(c, B, ROSE, 2.6); batch(c, C, BLUE, 2.6); // 획이 옷 조각으로 부서진다
      const b = seg(t, .56, .92); if (b > 0 && b < 1) for (let i = 0; i < 3; i++) cloud(c, x + [-46, 40, 0][i] * outC(b), y + [2, 4, 14][i], 27 * sin(PI * min(1, .2 + b * .8)), { col: '#FFF3D9', shade: DUST2, line: WOOD, flip: i === 0 });
    },
    // 홀린 적 머리 위에서 갸웃거리는 붓글씨 물음표
    hold(c, x, y, h, t, left) {
      const g = back(seg(t, 0, .2)) * min(1, left / .15); if (g < .04) return; const s = max(20, h * .33) * g, a = .3 * sin(t * 3.6 + x * .03), by = y - h - 6 - 3 * abs(sin(t * 3.6)), C = cos(a), S = sin(a), M = (u, v) => [x + (u * C - v * S) * s, by + (u * S + v * C) * s], P = [];
      for (let i = 0; i <= 18; i++) { const u = i / 18; if (u < .72) { const q = PI * 1.08 + u / .72 * PI * 1.36; P.push(M(cos(q) * .52, -1.42 + sin(q) * .5)); } else { const q = (u - .72) / .28, k = PI * 2.44; P.push(M(mix(cos(k) * .52, 0, q ** .6), mix(-1.42 + sin(k) * .5, -.42, q))); } }
      const N = bone(P, u => s * (.17 + .1 * sin(PI * min(1, u * .9 + .2)))), dot = M(0, 0); c.beginPath(); strokePath(c, P, N, 0, 1, .7); c.moveTo(dot[0] + s * .23, dot[1]); c.arc(dot[0], dot[1], s * .23, 0, TAU); ink(c, 7); fill(c, WHITE); grain(c, P, N, -.35, .42, 0, 1, ROSE);
    }
  };
  // 말 탄 붉은 옷 장수. 그림은 왼쪽을 보므로 오른쪽으로 달리면 뒤집는다(그림이 없을 때 쓰는 도형은 반대)
  function rider(c, x, y, h, left, ph, hop, im, calm, rear = 0) {
    if (h < 4) return; oval(c, x, y, h * .42, h * .1, 'rgba(26,33,64,.28)');
    c.save(); c.translate(x, y - hop); const pic = has(im), d = pic ? 1 : -1; c.scale(left ? d : -d, 1); if (rear) { c.translate(d * h * .3, 0); c.rotate(d * rear); c.translate(-d * h * .3, 0); } else c.rotate(calm ? 0 : sin(ph) * .07);
    if (pic) { const w = h * 1.08 * im.naturalWidth / im.naturalHeight; c.drawImage(im, -w / 2, -h * 1.08, w, h * 1.08); c.restore(); return; }
    const s = h / 100; c.scale(s, s); const w = sin(ph) * 9, w2 = cos(ph) * 9;
    const leg = (px, d) => { c.beginPath(); c.moveTo(px, -26); c.quadraticCurveTo(px + d * .3, -14, px + d, -3); ink(c, 15); c.beginPath(); c.moveTo(px, -26); c.quadraticCurveTo(px + d * .3, -14, px + d, -3); ink(c, 8.5, WHITE); };
    leg(-20, w - 5); leg(20, -w + 6); leg(-26, -w2 - 5); leg(26, w2 + 7);
    c.beginPath(); c.moveTo(-34, -38); c.quadraticCurveTo(-60, -46 + w * .4, -62, -20 + w * .5); c.quadraticCurveTo(-46, -26, -32, -24); c.closePath(); ink(c, 7); fill(c, IRON2); // 꼬리
    c.beginPath(); c.ellipse(-2, -32, 36, 17, 0, 0, TAU); c.moveTo(14, -34); c.lineTo(30, -66); c.quadraticCurveTo(36, -78, 44, -72); c.lineTo(66, -56); c.quadraticCurveTo(68, -46, 58, -46); c.lineTo(46, -50); c.lineTo(36, -26); c.closePath(); ink(c, 7); fill(c, WHITE);
    c.beginPath(); c.ellipse(-4, -24, 28, 7, 0, 0, TAU); fill(c, '#CFD6E6'); c.beginPath(); c.moveTo(12, -44); c.lineTo(28, -76); c.lineTo(36, -80); c.lineTo(32, -60); c.lineTo(22, -40); c.closePath(); ink(c, 5); fill(c, IRON2); dots(c, [[48, -62, 3]], INK, 0);
    c.beginPath(); c.moveTo(6, -82); c.quadraticCurveTo(-26, -90 + w * .6, -64, -72 + w); c.lineTo(-52, -62 + w * .6); c.lineTo(-68, -48 + w); c.quadraticCurveTo(-34, -44, -18, -28); c.lineTo(14, -30); c.quadraticCurveTo(22, -56, 6, -82); c.closePath(); ink(c, 7); fill(c, RED); // 펄럭이는 붉은 옷
    c.beginPath(); c.moveTo(-10, -60); c.quadraticCurveTo(-34, -60 + w * .5, -60, -50 + w); c.quadraticCurveTo(-34, -46, -18, -30); c.lineTo(-4, -30); c.closePath(); fill(c, WINE);
    c.beginPath(); c.rect(-13, -54, 30, 6); fill(c, BLUE); c.beginPath(); c.moveTo(4, -70); c.lineTo(26, -58); ink(c, 15); c.beginPath(); c.moveTo(4, -70); c.lineTo(26, -58); ink(c, 9, RED);
    c.beginPath(); c.arc(4, -92, 17, 0, TAU); ink(c, 7); fill(c, '#FFD9B5'); dots(c, [[8, -91, 2.4], [15, -91, 2.4]], INK, 0); c.beginPath(); c.moveTo(4, -80); c.lineTo(17, -80); c.lineTo(11, -72); c.closePath(); fill(c, INK);
    c.beginPath(); c.ellipse(4, -101, 28, 6, -.06, 0, TAU); fill(c, INK); c.beginPath(); c.moveTo(-8, -102); c.lineTo(-5, -122); c.lineTo(13, -122); c.lineTo(16, -102); c.closePath(); fill(c, INK); c.beginPath(); c.moveTo(-6, -106); c.lineTo(14, -106); ink(c, 3, IRON);
    c.restore();
  }

  // ───────────────────────── 5. 권율 「신기전 소나기」: 파란 지휘 깃발, 나무 수레에 가득 실은 신기전
  const WAVE = [1.3, 1.75, 2.2], SHOTS = [30, 45, 60];
  const carts = e => { const [x, y] = e.caster, k = lvOf(e), d = x + 80 > e.W - 44 ? -1 : 1; return (k > 2 ? [[74, -34], [92, 20]] : [[78, 8]]).map(p => [x + p[0] * d, y + p[1]]); };
  // 화살 i: 다섯 줄이 차례로 솟고 세 물결로 싸움터 전체에 고르게 떨어진다. 자리는 적과 상관없이 정해 적이 움직여도 튀지 않는다
  function bolt(i, e, N, Q) {
    const row = Math.floor(i * 5 / N), w = Math.floor(i * 3 / N), j = i - w * N / 3, p = spread(e, j, w), q = Q[i % Q.length], col = i % 6;
    return { x: p[0], y: p[1], w, col, row, sx: q[0] - 26 + col * 9, sy: q[1] - 84 + row * 5, go: .7 + row * .1 + (i % 9) * .009, land: WAVE[w] + (j % 5) * .022, H: 210 + 80 * w + 50 * R(i + 4) };
  }
  // 파란 깃발. 깃대 밑이 (x, y), tilt: 왼쪽(적 쪽)으로 숙인 각도
  function banner(c, x, y, h, ph, tilt) {
    if (h < 5) return; c.save(); c.translate(x, y); c.rotate(-tilt); const lw = max(3, h * .045), pole = (w, col) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); ink(c, w, col); }; pole(lw + 6, INK); pole(lw, WOOD); dots(c, [[0, -h * 1.03, h * .05]], GOLD, 2.6);
    const A = [], B = []; for (let i = 0; i <= 8; i++) { const u = i / 8, w = sin(ph - u * 4.4) * h * .07 * u; A.push([u * h * .72, -h * .97 + w]); B.push([u * h * (i === 8 ? .64 : .72), -h * .5 + w]); } shape(c, A.concat(B.slice().reverse()), BLUE, h > 60 ? 3.5 : 2.6); c.beginPath(); poly(c, B.concat(B.slice().reverse().map(p => [p[0], p[1] - h * .13]))); fill(c, NAVY); c.beginPath(); poly(c, A.slice(1, 8).map(p => [p[0], p[1] + h * .05]).concat(A.slice(1, 8).reverse().map(p => [p[0], p[1] + h * .1]))); fill(c, '#6FA4FF'); c.restore();
  }
  const gwon = {
    id: 'gwon', name: '신기전 소나기', owner: '권율', pre: 1.3, dur: 3.0,
    under(c, t, e) {
      const N = pick(e, SHOTS), Q = carts(e); c.beginPath(); let any = 0; for (let i = 0; i < N; i++) { const b = bolt(i, e, N, Q), n = t - b.land, r = n > 0 ? 21 * outC(min(1, n * 6)) * (1 - inC(seg(t, 2.5 + R(i) * .15, 2.95))) : 0; if (r > 1) { any = 1; c.moveTo(b.x + r, b.y); c.ellipse(b.x, b.y, r, r * .42, 0, 0, TAU); } } if (any) fill(c, e.sea ? FOAM : '#6B5548'); // 그을린 자국(바다에서는 물거품)
      if (t < 1.5) for (let i = 0; i < 6 + 2 * lvOf(e); i++) { const p = spread(e, i, 0), g = back(seg(t, .1 + i * .04, .3 + i * .04)) * (1 - inC(seg(t, 1.24, 1.46))); ring(c, p[0], p[1], 30 * g, 13 * g, 4.5, BLUE); } // 깃발이 꽂힌 자리
    },
    over(c, t, e) {
      const lv = lvOf(e), N = pick(e, SHOTS), Q = carts(e), z = pick(e, [1, 1.16, 1.12]), g = back(seg(t, 0, .18)) * (1 - inC(seg(t, 2.2, 2.5))), [cx, cy] = e.caster, wv = e.calm ? t * 2 : t * 9;
      if (t < 1.5) for (let i = 0; i < 6 + 2 * lv; i++) { const p = spread(e, i, 0), k = seg(t, .1 + i * .04, .3 + i * .04); if (k > 0 && (abs(p[0] - cx) > 74 || p[1] < cy - 50)) banner(c, p[0], p[1] - 70 * (1 - outC(k)), 44 * min(1, k * 4) * (1 - inC(seg(t, 1.24, 1.46))), wv + i, -.08); } // 떨어질 곳에 꽂히는 작은 깃발
      const L = [], S = []; for (let i = 0; i < N; i++) { const b = bolt(i, e, N, Q); if (t >= b.go && t < b.land) L.push([i, b]); else if (t >= b.land && t < b.land + .6) S.push([i, b]); }
      if (g > .03) banner(c, cx - 40, cy + 6, pick(e, [118, 138, 160]) * g, wv, 1.05 * (outC(seg(t, .5, .72)) - outC(seg(t, 1, 1.3)))); // 지휘 깃발을 왼쪽으로 척!
      for (const [hx, hy] of Q) {
        for (let i = 0; i < 5; i++) { const q = seg(t, .7 + i * .1, 1.2 + i * .1); if (q > 0 && q < 1) cloud(c, hx + 26 + 60 * outC(q), hy - 6 - 5 * (i % 2) - 10 * q, 21 * sin(PI * min(1, .25 + q * .75)), { shade: '#D5DBE8', line: IRON2 }); } // 수레 뒤로 뿜는 연기
        if (g > .03) wagon(c, hx, hy, 1.04 * z * g, t, e.calm);
        for (let i = 0; i < 5; i++) { const q = seg(t, .7 + i * .1, .84 + i * .1); if (q > 0 && q < 1) { const x = hx - 18, y = hy - 92 + i * 6, r = (i ? 30 : 44) * z * back(min(1, q * 2.4)) * (1 - q * q * .8); shape(c, starPts(x, y, r, 7, .48, i + .4), GOLD, 3.5); shape(c, starPts(x, y, r * .52, 7, .55, i + .4), LEMON, 0); } } // 줄마다 번쩍
      }
      const pos = (b, q) => [mix(b.sx, b.x, q ** .92), mix(b.sy, b.y, q) - 4 * q * (1 - q) * b.H];
      S.sort((a, b) => a[1].y - b[1].y); for (const [i, b] of S) { // 툰 구름 폭발: 노랑 → 주황 → 먹빛
        const q = (t - b.land) / .6, r = 25 * (.5 + .5 * back(min(1, q * 4.5))) * (1 - inC(seg(q, .5, 1))), y = b.y - 12 - 22 * q;
        if (q < .2) { shape(c, starPts(b.x, y, 36 * back(min(1, q * 9)), 8, .5, i), GOLD, 3.5); shape(c, starPts(b.x, y, 19, 8, .55, i), LEMON, 0); }
        else if (q < .5) { cloud(c, b.x, y, r, { col: GOLD, shade: FIRE, line: null, lobes: PUFF }); dots(c, [[b.x - r * .15, y - r * .1, r * .42]], LEMON, 0); }
        else cloud(c, b.x, y, r * .85, { col: '#AEB6C8', shade: '#6D7690', line: null, lobes: PUFF });
      }
      const sm = [], fl = [], fy = [], sh = [], tb = [], tl = [], hd = [], ft = []; for (const [i, b] of L) { // 로켓처럼 날아가는 신기전
        const all = b.land - b.go, q = (t - b.go) / all, st = .05 / all, p = pos(b, q); if (p[1] < -90) continue; const p1 = pos(b, max(0, q - st * .6)), a = Math.atan2(p[1] - p1[1], p[0] - p1[0] - .01), C = cos(a), Z = sin(a), w = e.calm ? 6 : 6 + 2 * sin(t * 60 + i), T = (u, v) => [p[0] + u * C - v * Z, p[1] + u * Z + v * C];
        const A = [], B = []; for (let j = 0; j <= 5; j++) { const u = j / 5, k = max(0, q - st * (.55 + 2.7 * u)), o = pos(b, k), n = pos(b, k + .01), l = Math.hypot(n[0] - o[0], n[1] - o[1]) || 1, h = (2.2 + 3.6 * sin(PI * min(1, u * .95 + .05))) * (j === 5 ? 0 : 1) * (1 + .22 * (j % 2 ? 1 : -1)); A.push([o[0] - (n[1] - o[1]) / l * h, o[1] + (n[0] - o[0]) / l * h]); B.push([o[0] + (n[1] - o[1]) / l * h, o[1] - (n[0] - o[0]) / l * h]); } // 흰 연기 꼬리
        sm.push(A.concat(B.reverse()));
        fl.push([T(2, -4), T(-9, -w * 1.25), T(-31, 0), T(-9, w * 1.25), T(2, 4)]); fy.push([T(2, -2.5), T(-8, -w * .6), T(-20, 0), T(-8, w * .6), T(2, 2.5)]); ft.push([T(-40, 0), T(-50, -6.5), T(-37, -6.5), T(-28, 0), T(-37, 6.5), T(-50, 6.5)]);
        sh.push([T(-44, -1.6), T(20, -1.6), T(20, 1.6), T(-44, 1.6)]); tb.push([T(0, -4.6), T(13, -4.6), T(13, 4.6), T(0, 4.6)]); tl.push([T(9, -4.6), T(13, -4.6), T(13, 4.6), T(9, 4.6)]); hd.push([T(17, -6), T(34, 0), T(17, 6)]);
      }
      batch(c, sm, WHITE, 2.6); batch(c, ft, WHITE, 2.4); batch(c, fl, FIRE, 2.8); batch(c, fy, LEMON, 0); batch(c, sh, WOOD3, 2); batch(c, tb, FLAG, 2.6); batch(c, tl, GOLD, 0); batch(c, hd, STEEL, 2.6);
      if (t > 2.3) for (let i = 0; i < 8; i++) { const b = bolt(N - 1 - i * 2, e, N, Q), n = t - max(2.3, b.land + .3), h = 58 * outC(seg(n, 0, .5)), k = 1 - inC(seg(t, 2.65, 2.97)); if (n <= 0 || k <= 0) continue; const P = []; for (let j = 0; j < 9; j++) { const u = j / 8; P.push([b.x + sin(u * 5 + t * 2.4 + i) * 9 * u, b.y - 6 - h * u - 14 * (1 - k)]); } brush(c, P, u => (5.5 * (1 - u) + 1.5) * k, { col: '#D5DAE6', dry: 0, lw: 2.4 }); } // 여운: 가는 연기
      const sp = []; for (let i = 0; i < N; i++) { const b = bolt(i, e, N, Q), n = t - b.land; if (n < 0 || n > .75) continue; for (let j = 0; j < (lv > 2 ? 1 : 2); j++) { const p = fly(b.x, b.y - 10, n, i * 7 + j * 3, 170, 250, 560); sp.push(starPts(p[0], min(p[1], b.y + 6), 8.5 * (1 - n / .75), 4, .4, i)); } } batch(c, sp, GOLD, 2);
    }
  };
  const PUFF = LOBE.slice(0, 5);
  // 신기전 수레: 바퀴 둘 달린 나무 수레에 촉이 은빛인 신기전이 빽빽이 꽂혀 왼쪽 위를 본다. 쏜 줄은 사라진다
  function wagon(c, x, y, s, t, calm) {
    c.save(); c.translate(x, y); c.scale(s, s); if (!calm && t > .7 && t < 1.25) c.translate(4 * abs(sin((t - .7) * 10 * PI)), 0);
    oval(c, 2, 2, 54, 10, 'rgba(26,33,64,.28)'); c.beginPath(); c.moveTo(30, -30); c.lineTo(66, -10); ink(c, 13); c.beginPath(); c.moveTo(30, -30); c.lineTo(66, -10); ink(c, 6.5, WOOD);
    const a = -2.05, C = cos(a), S = sin(a); for (let r = 0; r < 5; r++) { const sh = [], nk = [], hd = []; for (let i = 0; i < 6; i++) { if (t >= .7 + r * .1 + i * .012) continue; const bx = -20 + i * 11 - r * 2, by = -62 + r * 5, T = (u, v) => [bx + C * u - S * v, by + S * u + C * v]; sh.push([T(-6, -2), T(26, -2), T(26, 2), T(-6, 2)]); nk.push([T(17, -4), T(27, -4), T(27, 4), T(17, 4)]); hd.push([T(27, -6), T(45, 0), T(27, 6)]); } batch(c, sh, WOOD3, 2); batch(c, nk, FLAG, 2); batch(c, hd, STEEL, 2.4); }
    shape(c, [[-46, -52], [48, -52], [42, -18], [-40, -18]], WOOD, 4); c.fillStyle = WOOD3; c.fillRect(-46, -52, 94, 8); c.fillStyle = WOOD2; c.fillRect(-42, -27, 85, 9); c.beginPath(); c.moveTo(-43, -35); c.lineTo(45, -35); ink(c, 2.5, WOOD2); dots(c, [[-37, -40, 3], [2, -40, 3], [40, -40, 3]], GOLD, 0);
    if (t > .1 && t < .72) { const r = (t - .1) / .62, px = -24 + 60 * ((r * 5) % 1); shape(c, starPts(px, -58, calm ? 13 : 13 + 4 * sin(t * 50), 6, .45, t * 9), GOLD, 2.8); shape(c, starPts(px, -58, 7, 6, .5, t * 9), LEMON, 0); } // 심지 불똥
    for (const wx of [-24, 27]) { oval(c, wx, -16, 18, 18, WOOD2, 4); oval(c, wx, -16, 13, 13, WOOD3); c.beginPath(); for (let i = 0; i < 4; i++) { const q = i * PI / 4 + .3; c.moveTo(wx + cos(q) * 14, -16 + sin(q) * 14); c.lineTo(wx - cos(q) * 14, -16 - sin(q) * 14); } ink(c, 4, WOOD2); oval(c, wx, -16, 5, 5, IRON2, 2.2); } c.restore();
  }

  // ───────────────────────── 6. 사명대사 「얼음 글씨」: 큰 붓의 검은 먹 획, 얼음, 염주
  // 획 경로(글자 칸 1x1). 'o'는 동그라미
  const GLYPH = [
    { x: 0, s: [['o', .26, .25, .18], [[.52, .27], [.78, .26]], [[.82, -.02], [.83, .53]], [[.18, .66], [.52, .64], [.84, .65]], [[.83, .64], [.83, .83]], [[.84, .83], [.5, .82], [.2, .84]], [[.2, .82], [.19, 1.02]], [[.18, 1.02], [.55, 1.01], [.94, 1.03]]] },
    { x: 1.1, s: [['o', .5, .2, .175], [[.02, .5], [.5, .48], [.99, .5]], [[.22, .69], [.23, 1.03]], [[.2, .69], [.5, .68], [.8, .69]], [[.79, .68], [.79, 1.03]], [[.22, 1.01], [.5, 1.0], [.8, 1.01]]] }
  ];
  const STROKES = []; GLYPH.forEach(g => g.s.forEach(s => {
    let P = []; if (s[0] === 'o') for (let i = 0; i <= 18; i++) { const a = -PI * .6 - i / 18 * TAU * 1.03; P.push([g.x + s[1] + cos(a) * s[3], s[2] + sin(a) * s[3]]); }
    else { const n = 8, a = s[0], b = s[s.length - 1], m = s.length > 2 ? s[1] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (let i = 0; i <= n; i++) { const u = i / n, q = (j) => (1 - u) * (1 - 2 * u) * a[j] + 4 * u * (1 - u) * m[j] + u * (2 * u - 1) * b[j]; P.push([g.x + q(0), q(1)]); } }
    let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); STROKES.push({ P, l, o: s[0] === 'o' });
  }));
  { const gap = .12, sum = STROKES.reduce((a, s) => a + s.l + gap, 0); let q = 0; for (const s of STROKES) { s.a = .03 + q / sum * .42; q += s.l; s.b = .03 + q / sum * .42; q += gap; } }
  const cut = (P, k) => { const n = (P.length - 1) * k, i = Math.floor(n), o = P.slice(0, i + 1); if (n > i && i < P.length - 1) o.push([mix(P[i][0], P[i + 1][0], n - i), mix(P[i][1], P[i + 1][1], n - i)]); return o; };
  const board = e => { const S = cl(field(e).y0 - 100, 96, 134); return { S, x: e.W * .5 - S * 1.05, y: 72 }; }; // 글자 자리: 싸움터 위쪽 하늘
  const END = 4.2;
  const sweep = (e, k, n = 64) => { const f = field(e), m = (f.x0 + f.x1) / 2, A = (f.x1 - f.x0) / 2 - 46, P = []; for (let i = 0; i < n; i++) { const v = 3 * k * i / (n - 1); P.push([m + A * cos(v * PI), mix(f.y0 + 14, f.y1 - 14, (v + .15 * sin(v * TAU)) / 3)]); } return P; }; // 싸움터를 굽이굽이 훑는 큰 먹 획
  // 염주 고리. from~to: 그릴 각도 범위(앞쪽 반, 뒤쪽 반을 나눠 그린다)
  const beads = (c, x, y, rx, ry, n, r, rot, front, out = 0, z = 1) => { const A = [], G = [], H = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, s = sin(a); if (front !== null && (s > 0) !== front) continue; const px = x + cos(a) * (rx + out), py = y + s * (ry + out * .7) + out * out * .004, q = (i ? r : r * 1.35) * z; (i ? A : G).push([px, py, q]); H.push([px - q * .3, py - q * .35, q * .3]); } dots(c, A, '#8E4E24', 2.8); dots(c, G, GOLD, 2.8); dots(c, H, '#F0B77C', 0); };
  // 얼음 기둥 한 무더기. 왼쪽 면은 밝고 오른쪽 면은 짙다
  function crystal(c, x, y, h, i) {
    if (h < 4) return; const w = h * .2, one = (dx, k, l) => { const H = h * k, W = w * (.6 + .4 * k), L = l * H; return [[[x + dx - W, y], [x + dx - W + L * .7, y - H * .74], [x + dx + L, y - H], [x + dx + W + L * .7, y - H * .68], [x + dx + W, y], [x + dx, y + W * .5]], [[x + dx + W * .15, y + W * .42], [x + dx + W * .1 + L * .7, y - H * .62], [x + dx + L, y - H], [x + dx + W + L * .7, y - H * .68], [x + dx + W, y]]]; }, f = R(i) > .5 ? 1 : -1;
    const P = [one(-w * 1.5 * f, .56 + .14 * R(i + 3), -.34 * f), one(w * 1.45 * f, .44 + .16 * R(i + 5), .4 * f), one(0, 1, .1 * f)]; for (const q of [P.slice(0, 2), P.slice(2)]) { batch(c, q.map(o => o[0]), FOAM, 3.2); batch(c, q.map(o => o[1]), ICE, 0); }
  }
  const samyeong = {
    id: 'samyeong', name: '얼음 글씨', owner: '사명대사', pre: .7, dur: 4.9,
    under(c, t, e) {
      const lv = lvOf(e), f = field(e), melt = 1 - inC(seg(t, END, 4.5)), big = pick(e, [1, 1.3, 1.6]), [hx, hy] = e.caster;
      if (t < .8) { const g = life(t, 0, .8, .14, .16); beads(c, hx, hy - 26, 50 * g, 19 * g, 14 + 2 * lv, 6.5, t * (e.calm ? 1.5 : 5), false, 0, min(1, g)); }
      const k = seg(t, .44, .69); if (k > 0 && t < 1.05) { const z = 1 - inC(seg(t, .74, 1.05)); if (k > .02 && z > .04) brush(c, sweep(e, k), u => (15 + 3 * lv) * (.72 + .28 * sin(u * 13)) * z, { col: '#232B4A', shade: '#11162E', lite: '#6E7AA6', dry: 46, seed: 5, lw: 2.5, cap: 1 }); } // 땅을 가로지르는 검은 먹 획
      if (t <= .68 || t > 4.5) return;
      const pts = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = mix(f.x0, f.x1 - 10, (i + .5 + (r % 2 ? .18 : -.18)) / 4), y = mix(f.y0 + 18, f.y1 - 12, r / 2) + (R(i + r * 5) - .5) * 14, d = abs(x - (f.x0 + f.x1) / 2) / (f.x1 - f.x0), g = back(seg(t, .69 + d * .5, .95 + d * .5)) * melt; if (g > .03) pts.push([x, y, g, i + r * 4]); }
      const rime = (s, w) => pts.map(([x, y, g, n]) => { const o = [], N = 18; for (let i = 0; i < N; i++) { const a = i / N * TAU, q = g * s * (i % 2 ? 1 : .74 + .1 * R(n * 7 + i)); o.push([x + cos(a) * w * (1 + .1 * (lv - 1)) * q, y + sin(a) * 27 * (1 + .1 * (lv - 1)) * q]); } return o; }); // 고르게 깔리는 서리
      batch(c, rime(1, 104), SKY, 3.4); batch(c, rime(.7, 104), FOAM, 0);
      c.beginPath(); for (const [x, y, g, n] of pts) { const s = n % 2 ? 1 : -1, px = x + s * 34 * g, py = y + s * 4, r = 11 * g; for (let j = 0; j < 3; j++) { const a = j * PI / 3 + n; c.moveTo(px - cos(a) * r, py - sin(a) * r * .6); c.lineTo(px + cos(a) * r, py + sin(a) * r * .6); } } ink(c, 2.8, ICE); // 눈꽃 무늬
      const cr = [], nc = pick(e, [5, 6, 7]); for (let i = 0; i < nc * 3; i++) { const w = i % 3, x = mix(f.x0 + 10, f.x1 - 40, ((i - w) / 3 + .5 + (w - 1) * .32 + (R(i + 11) - .5) * .3) / nc), y = mix(f.y0 + 10, f.y1 - 6, (w + .5 + (R(i + 31) - .5) * .7) / 3), d = abs(x - (f.x0 + f.x1) / 2) / (f.x1 - f.x0), g = back(seg(t, .72 + d * .5, .94 + d * .5)) * melt; if (g > .04) cr.push([x, y, (34 + 20 * R(i + 2)) * big * g, i]); } cr.sort((a, b) => a[1] - b[1]); for (const q of cr) crystal(c, ...q);
    },
    over(c, t, e) {
      const lv = lvOf(e), b = board(e), S = b.S, bz = pick(e, [1, 1.2, 1.4]), z = t < .7 ? 1 : 1 + .16 * (1 - outC(seg(t, .7, .95))), gone = inC(seg(t, 1.5, 1.95)), cx = b.x + S * 1.05, cy = b.y + S * .5, M = p => [cx + (b.x + p[0] * S - cx) * z, cy + (b.y + p[1] * S - cy) * z], [hx, hy] = e.caster;
      if (t < .8) { const g = life(t, 0, .8, .14, .16); beads(c, hx, hy - 26, 50 * g, 19 * g, 14 + 2 * lv, 6.5, t * (e.calm ? 1.5 : 5), true, 0, min(1, g)); } // 장수를 도는 염주
      if (t < 1.95) {
        const Q = []; let tip = null; for (const [i, s] of STROKES.entries()) { const k = seg(t, s.a, s.b); if (k <= .02) break; const P = cut(s.P, k).map(M); if (P.length < 2) continue; tip = P[P.length - 1]; const hw = S * .062 * (1 - gone * .96); Q.push([P, bone(P, u => hw * (1 + .42 * Math.exp(-u * 7) * (s.o ? .3 : 1) - .16 * sin(u * PI) + .22 * Math.exp(-(1 - u) * 7))), i, s]); }
        const fr = back(seg(t, .7, .95)) * (1 - gone), cold = t >= .7, ic = []; if (fr > .02) for (const [P, N, i, s] of Q) if (!s.o && abs(P[P.length - 1][0] - P[0][0]) > S * .3) for (let j = 1; j < 5; j++) { const p = P[Math.round(j * (P.length - 1) / 5)], h = S * (.07 + .08 * R(i * 7 + j)) * fr * mix(1, bz, .6), w = S * .03; ic.push([[p[0] - w, p[1] + S * .03], [p[0], p[1] + S * .05 + h], [p[0] + w, p[1] + S * .03]]); } // 글자가 얼면서 자라는 고드름
        // 테두리 전부 → 바탕 전부: 이음매가 보이지 않는다. 먹 글자는 흰 테두리, 언 글자는 먹 테두리
        c.beginPath(); for (const [P, N, i] of Q) strokePath(c, P, N, 0, i, .75); ink(c, 12, cold ? INK : WHITE); for (const p of ic) { c.beginPath(); poly(c, p); ink(c, 6); fill(c, SKY); }
        for (const [P, N, i] of Q) { c.beginPath(); strokePath(c, P, N, 0, i, .75); fill(c, cold ? SKY : '#232B4A'); }
        for (const [P, N, i, s] of Q) { const m = N[N.length >> 1], d = m[1] > 0 ? -1 : 1; if (cold) grain(c, P, N, d * .28, .5, .02, .98, WHITE); else { grain(c, P, N, d * .35, .13, .1, .9, '#6E7AA6'); grain(c, P, N, -d * .3, .05, .3, .98, '#6E7AA6'); } }
        const wb = e.calm ? 0 : .08 * sin(t * 40); if (t < .44 && tip) bigBrush(c, tip[0], tip[1], .42 + wb, 1.1 * bz * back(seg(t, 0, .1))); // 커다란 붓으로 하늘에 쓰고, 그대로 땅으로 내려와 휘두른다
        else if (t < .8) { const k = seg(t, .44, .69), P = sweep(e, max(k, .02), 8), p = P[7], u = seg(t, .4, .47); bigBrush(c, mix(b.x + S * 2, p[0], u), mix(cy, p[1], u) - 40 * inC(seg(t, .7, .8)), .5 * cos(k * 3 * PI) + wb, 1.35 * bz * (1 - inC(seg(t, .69, .8)))); }
      }
      const sn = []; if (t > .7 && t < 2.7) for (let i = 0; i < 26; i++) { const q = seg(t, .72 + R(i) * .7, 1.7 + R(i) * .9); if (q <= 0 || q >= 1) continue; sn.push([cx + (R(i + 3) - .5) * S * 2.6 + 12 * sin(q * 8 + i), b.y + S * (.2 + .7 * R(i + 5)) + 130 * q * q, 6 * sin(q * PI) + 1]); } dots(c, sn, WHITE, 2.4); // 글자에서 떨어지는 눈
      const k = seg(t, .7, .98); if (k > 0 && k < 1) { const l = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r0 = S * (.85 + .45 * outC(k)), r1 = r0 + S * .3 * (1 - k); l.push([[cx + cos(a - .05) * r0 * 1.35, cy + sin(a - .05) * r0 * .8], [cx + cos(a) * r1 * 1.35, cy + sin(a) * r1 * .8], [cx + cos(a + .05) * r0 * 1.35, cy + sin(a + .05) * r0 * .8]]); } batch(c, l, WHITE, 3); }
      if (t >= END) { // 땡! 염주 고리가 툭 끊어져 구슬이 흩어진다
        const n = t - END, A = [], B = []; e.foes.slice(0, 16).forEach((f, j) => { for (let i = 0; i < 9; i++) { const p = fly(f.x + (R(i) - .5) * f.h * .7, f.y - f.h * (.2 + .7 * R(i + j)), n, i * 3 + j * 11, 330, 300, 760), s = (1 - inC(seg(n, .2, .68))) * (.75 + .6 * R(i + 2)) * (f.big ? 1.3 : 1); if (s > .02) (i % 2 ? A : B).push(spin(p[0], p[1], [[-9, 5], [-3, -10], [9, 2]], i * 2 + n * 8, s)); } });
        for (let i = 0; i < 22 + lv * 8; i++) { const q = spread(e, i, 2), p = fly(q[0], q[1] - 10, n, i * 5 + 400, 130, 230 + 40 * lv, 760), s = (1 - inC(seg(n, .2, .66))) * .9 * mix(1, bz, .6); if (s > .02) (i % 2 ? A : B).push(spin(p[0], p[1], [[-9, 4], [0, -11], [9, 6]], i + n * 7, s)); }
        batch(c, A, FOAM, 2.8); batch(c, B, SKY, 2.8);
        const w = life(t, END, 4.88, .09, .2), q = seg(t, END + .16, 4.86), y = b.y + S * .55, pop = back(seg(t, END - .02, END + .14)); if (q < 1) beads(c, cx, y, S * 1.25 * pop, S * .62 * pop, 18 + 4 * lv, 10, n * (e.calm ? .6 : 2.4), null, 120 * outC(q), 1 - inC(q)); if (w) word(c, '땡!', cx, y, 100 * w, GOLD, e.calm ? 0 : -.08 + .05 * sin(n * 30) * (1 - q));
      }
    },
    // 적을 가두는 얼음 덩이. 얼음 너머로 적이 보인다
    hold(c, x, y, h, t, left) {
      const g = back(seg(t, 0, .18)), W = max(h * .5, 24) * g, H = h * 1.24 * g, late = left < .55, sx = late ? sin(t * 70) * 1.8 : 0, p = (a, b) => [x + a * W + sx, y + 5 - b * H]; c.save();
      const body = [p(-1.08, .04), p(-1, .62), p(-.62, .97), p(.5, 1), p(1, .7), p(1.1, .05), p(.4, -.05), p(-.5, -.05)];
      c.globalAlpha = .34; c.beginPath(); poly(c, body); fill(c, '#A8F0FF'); c.globalAlpha = .5; c.beginPath(); poly(c, [p(-1, .62), p(-.62, .97), p(-.42, .7), p(-.62, -.03), p(-1.08, .04)]); fill(c, WHITE); c.globalAlpha = .3; c.beginPath(); poly(c, [p(1, .7), p(1.1, .05), p(.4, -.05), p(.68, .62)]); fill(c, BLUE); c.globalAlpha = 1;
      c.beginPath(); poly(c, body); ink(c, 3.6); c.beginPath(); c.moveTo(...p(-.72, .62)); c.lineTo(...p(-.82, .3)); c.moveTo(...p(-.52, .66)); c.lineTo(...p(-.57, .5)); ink(c, max(3, h * .06), WHITE);
      c.beginPath(); c.moveTo(...p(-.98, .74)); c.quadraticCurveTo(...p(-.7, 1.12), ...p(-.1, 1.08)); c.quadraticCurveTo(...p(.7, 1.14), ...p(1.02, .78)); // 눈 모자와 고드름
      for (const [a, b] of [[.88, .6], [.74, .88], [.52, .8], [.34, .92], [.1, .84], [-.1, .93], [-.34, .8], [-.52, .9], [-.8, .56], [-.88, .82]]) c.lineTo(...p(a, b)); c.closePath(); ink(c, 6.5); fill(c, FOAM);
      c.beginPath(); c.moveTo(...p(-.7, .9)); c.quadraticCurveTo(...p(0, .98), ...p(.8, .88)); ink(c, max(2, h * .05), SKY);
      batch(c, [[p(-1.35, -.06), p(-1.2, .3), p(-.85, -.06)], [p(.82, -.08), p(1.3, .36), p(1.42, -.05)]], SKY, 3);
      if (left < .9) { const q = 1 - left / .9; c.beginPath(); c.moveTo(...p(.1, .92)); c.lineTo(...p(-.12, .7)); c.lineTo(...p(.16, .5)); if (q > .4) { c.lineTo(...p(-.2, .26)); c.lineTo(...p(.05, 0)); c.moveTo(...p(.16, .5)); c.lineTo(...p(.7, .4)); } if (q > .7) { c.moveTo(...p(-.12, .7)); c.lineTo(...p(-.8, .5)); c.moveTo(...p(-.2, .26)); c.lineTo(...p(-.8, .12)); } ink(c, 3.2); }
      c.restore();
    }
  };

  return { yi, eo, na, gwak, gwon, samyeong };
})();
