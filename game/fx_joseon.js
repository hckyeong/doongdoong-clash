// 조선 장수 6명의 고유 스킬 이펙트. 붓과 먹, 구름무늬, 물결.
// 그림은 t와 e만으로 정해진다(상태 저장·난수·시계 없음).
const FX_JOSEON = (() => {
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', DEEP = '#142A6B', SKY = '#8CEAF4', FOAM = '#E9FBFF', WHITE = '#FFFFFF',
    GOLD = '#FFC42E', LEMON = '#FFF0A0', RED = '#E8305A', ROSE = '#FF7E98', WINE = '#A9173F', FIRE = '#FF7A1F', FLAG = '#E44036',
    DUST = '#F3DDB0', DUST2 = '#D2A763', WOOD = '#B4713A', WOOD2 = '#7E4A25', WOOD3 = '#E0A765', IRON = '#6B7488', IRON2 = '#A9AFBD';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, min = Math.min, max = Math.max, abs = Math.abs;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mix = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k;
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const life = (t, a, b, i = .15, o = .25) => t < a || t > b ? 0 : min(back(seg(t, a, a + i)), 1 - inC(seg(t, b - o, b))); // 뿅 커졌다 쏙 줄어든다
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const has = i => !!(i && i.naturalWidth);

  // 길 위의 점. 0보다 작거나 1보다 크면 끝 방향으로 곧게 잇는다
  function at(lane, k) {
    if (k >= 0 && k <= 1) return lane(k);
    const a = lane(k < 0 ? 0 : 1), b = lane(k < 0 ? .02 : .98), q = (k < 0 ? -k : k - 1) / .02;
    return [a[0] + (a[0] - b[0]) * q, a[1] + (a[1] - b[1]) * q];
  }
  // 길에서 옆으로 side px 비킨 점들 (k0 = 꼬리, k1 = 머리)
  function along(lane, k0, k1, n, side = 0) {
    const o = [];
    for (let i = 0; i < n; i++) {
      const k = mix(k0, k1, i / (n - 1)), p = at(lane, k);
      if (!side) { o.push([p[0], p[1]]); continue; }
      const a = at(lane, k - .012), b = at(lane, k + .012), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      o.push([p[0] - dy / l * side, p[1] + dx / l * side]);
    }
    return o;
  }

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

  // 깃털 물결: 두루미 날개깃. 끝은 먹빛
  function quill(x, y, a, len, wid, bend) {
    const A = [], B = [], C = cos(a), S = sin(a), pt = (u, v) => { const px = u * len, py = v + bend * u * u; return [x + px * C - py * S, y + (px * S + py * C) * .8]; };
    for (let i = 0; i <= 9; i++) { const u = i / 9, h = wid * sin(PI * min(1, .1 + u ** .75 * .9)); A.push(pt(u, -h)); B.push(pt(u, h)); }
    return { all: A.concat(B.slice().reverse()), dark: B.slice(0, 8).concat([pt(.72, wid * .1), pt(.3, wid * .1), pt(0, 0)]), tip: A.slice(6).concat(B.slice(6).reverse()) };
  }
  function feather(c, x, y, a, len, wid, bend, tip = INK, col = FOAM) {
    if (len < 4) return; const q = quill(x, y, a, len, wid, bend);
    shape(c, q.all, col, 3); c.beginPath(); poly(c, q.dark); fill(c, SKY); if (tip) { c.beginPath(); poly(c, q.tip); fill(c, tip); }
  }
  // 물고기. 머리가 a 쪽
  function fish(c, x, y, s, a, wag, col = GOLD) {
    c.save(); c.translate(x, y); c.rotate(a); if (cos(a) < 0) c.scale(1, -1);
    c.beginPath(); c.moveTo(-s * .7, 0); c.lineTo(-s * 1.35, -s * .48 + wag * s * .3); c.lineTo(-s * 1.15, wag * s * .3); c.lineTo(-s * 1.35, s * .48 + wag * s * .3); c.closePath();
    c.moveTo(s, 0); c.quadraticCurveTo(s * .2, s * .85, -s * .8, 0); c.quadraticCurveTo(s * .2, -s * .85, s, 0); ink(c, 6); fill(c, col);
    c.beginPath(); c.moveTo(s * .85, s * .1); c.quadraticCurveTo(s * .1, s * .8, -s * .6, s * .08); c.closePath(); fill(c, WHITE);
    dots(c, [[s * .48, -s * .1, max(2, s * .13)]], INK, 0); c.restore();
  }
  const splash = (c, x, y, k, s, n, seed) => { if (k <= 0 || k >= 1) return; const l = []; for (let i = 0; i < n; i++) { const p = fly(x, y, k * .6, seed + i, s * 3.4, s * 5.4); l.push([p[0], p[1], s * .17 * (1 - k) * (.6 + R(seed + i + 7))]); } dots(c, l, FOAM); };

  // ───────────────────────── 1. 이순신 「거북선 돌격」
  const yiK = t => 1 - 1.2 * (seg(t, .5, 1.95) ** 1.08);
  const yiShip = (t, e) => { const k = yiK(t), p = at(e.lane, k), q = at(e.lane, k - .05), o = at(e.lane, k + .05); return { k, x: p[0], y: p[1] + 14, a: Math.atan2(q[1] - o[1], q[0] - o[0]) }; };
  const yi = {
    id: 'yi', name: '거북선 돌격', owner: '이순신', pre: .55, dur: 2.8,
    under(c, t, e) {
      const s = yiShip(t, e), head = 1 - outC(seg(t, .08, .5)), tail = min(1, s.k);
      if (t > .08 && tail - head > .01 && t < 1.9) { // 지나갈 길: 푸른 붓 띠
        const P = along(e.lane, tail, head, 30), g = back(seg(t, .08, .2));
        brush(c, P, u => 25 * g * (.62 + .38 * u) * (1 - .12 * sin(u * 9)), { col: BLUE, shade: NAVY, lite: SKY, dry: 34, seed: 2, cap: 1.5 });
        const ar = []; for (let i = 0; i < 7; i++) { const k = mix(1, 0, ((i + (e.calm ? 0 : t * 1.6)) % 7) / 7); if (k > tail - .05 || k < head + .05) continue; const p = at(e.lane, k), q = at(e.lane, k - .01); ar.push(spin(p[0], p[1], [[13, 0], [-5, -13], [-11, -13], [1, 0], [-11, 13], [-5, 13]], Math.atan2(q[1] - p[1], q[0] - p[0]))); }
        batch(c, ar, WHITE, 0);
      }
      // 지나간 자리: 커다란 깃털 한 장. 길이 깃대, 양옆 물결이 깃가지
      const NF = 27, fk = i => .96 - i * .0375, born = k => .5 + ((1 - k) / 1.2) ** (1 / 1.08) * 1.45 + .1, V = [[], []];
      for (let i = 0; i < NF; i++) {
        const k = fk(i), n = t - born(k); if (n < 0) continue;
        const g = back(seg(n, 0, .24)) * (1 - inC(seg(t, 2.0 + i * .016, 2.36 + i * .0165))); if (g <= .04) continue;
        const p = at(e.lane, k), q = at(e.lane, k + .02), a = Math.atan2(q[1] - p[1], q[0] - p[0]), dr = 34 * inC(seg(t, 1.8, 2.8));
        for (const d of [0, 1]) { const m = d ? 1 : -1, b = a + m * .6; V[d].push(quill(p[0] + cos(b) * dr, p[1] + sin(b) * dr, b, (74 + 9 * sin(i * 1.3)) * g, 9.5 * g, -m * 9)); }
      }
      if (V[0].length) { // 테두리를 먼저 다 긋고 속을 칠해 깃가지가 한 장으로 이어져 보인다
        c.beginPath(); for (const d of V) for (const q of d) poly(c, q.all); ink(c, 6.5);
        for (const d of V) { c.beginPath(); for (const q of d) poly(c, q.all); fill(c, FOAM); } for (const d of V) { c.beginPath(); for (const q of d) poly(c, q.dark); fill(c, SKY); }
      }
      if (t > .7) { const a = min(.99, 1 - 1.2 * seg(t, 2.0, 2.55)), b = max(-.05, s.k + .06); if (a - b > .05) brush(c, along(e.lane, a, b, 26), u => 1.5 + 4 * u, { col: WHITE, dry: 0, lw: 2.5 }); }
      if (t > .5 && s.k > -.18) { // 배 뒤로 활짝 펼친 학의 두 날개. 앞쪽 뼈대를 따라 깃이 차례로 달린다
        const g = back(seg(t, .5, .72)), fl = e.calm ? 0 : sin((t - .55) * 8.5), fw = cos(s.a) < 0 ? 1 : -1;
        for (const d of [-1, 1]) {
          const x0 = s.x + fw * 8, y0 = s.y + (d < 0 ? -66 : -8), hy = d < 0 ? 168 + 16 * fl : 104 - 8 * fl, bz = u => { const a = (1 - u) ** 2, b = 2 * u * (1 - u), q = u * u; return [x0 + fw * (b * 6 + q * 172) * g, y0 + d * (b * hy * 1.12 + q * hy) * g]; };
          for (let i = 0; i < 10; i++) { const u = .12 + i / 9 * .88, p = bz(u), a = d * (-.34 + .98 * u ** 1.6); feather(c, p[0], p[1], fw > 0 ? a : PI - a, (66 + 62 * sin(u * 2.2)) * g, (14 - 2 * u) * g, -fw * d * 14, i > 4 ? INK : null); }
          const B = []; for (let i = 0; i < 14; i++) B.push(bz(i / 13)); brush(c, B, u => (15 - 9 * u) * g, { col: WHITE, shade: SKY, dry: 0, lw: 3.5 });
        }
      }
      const f = []; for (let i = 0; i < 18; i++) { // 물거품
        const k = .97 - R(i) * .95, n = t - (.62 + (1 - k) * 1.2); if (n < 0) continue; const p = at(e.lane, k), r = (3 + 6 * R(i + 9)) * min(1, n * 6) * (1 - seg(t, 2.25 + R(i) * .3, 2.8)); f.push([p[0] + (R(i + 20) - .5) * 60, p[1] + (i % 2 ? 1 : -1) * (30 + 22 * R(i + 40)) - n * 5, r]);
      } dots(c, f, FOAM);
    },
    over(c, t, e) {
      if (t < .6) { // 칼을 휘두르듯 그린 반달
        const [x, y0] = e.caster, y = y0 - 42, a0 = .55 * PI, a1 = a0 + 1.5 * PI, h = outC(seg(t, 0, .24)), l = inC(seg(t, .24, .58)), arc = (r, n = 22) => { const P = []; for (let i = 0; i < n; i++) { const a = mix(mix(a0, a1, l), mix(a0, a1, h), i / (n - 1)); P.push([x + cos(a) * r, y + sin(a) * r * .86]); } return P; };
        if (h - l > .03) { brush(c, arc(78), u => 19 * sin(PI * min(1, .08 + u * .8)) + 1, { col: BLUE, shade: NAVY, lite: SKY, dry: 0, seed: 4 }); brush(c, arc(101), u => 6 * sin(PI * min(1, .05 + u * .85)) + .5, { col: GOLD, dry: 0, lw: 2.5 }); }
      }
      const s = yiShip(t, e); if (t < .47 || s.k < -.19) return;
      const n = t - .47, z = .35 + .65 * back(seg(t, .47, .66)), bob = e.calm ? 0 : sin(t * 17) * 3, h = 150 * z, left = cos(s.a) < 0, tilt = cl(left ? s.a > 0 ? s.a - PI : s.a + PI : s.a, -.28, .28) * .7;
      const d = left ? 1 : -1;
      c.save(); c.translate(s.x, s.y + 8 + bob); c.rotate(tilt - d * .05 * cos(t * 11) * (e.calm ? 0 : 1)); c.scale(d, 1); ship(c, 0, 0, h, e.img.geobuk); c.restore();
      const bw = []; for (let i = 0; i < 13; i++) { const q = (t * 2.6 + i / 13) % 1, sd = i % 2 ? 1 : -1; bw.push([s.x + d * (-h * .5 + q * h * 1.05), s.y + 8 + bob * .4 - (i % 3) * 7 * sin(q * PI) + sd * 3, (6 + 8 * R(i)) * sin(PI * min(1, q * .8 + .22)) * z]); } dots(c, bw, FOAM, 3); // 뱃머리 물보라
      const b = []; for (let i = 0; i < 12; i++) { const q = (n * 1.9 + R(i)) % 1, p = fly(s.x - d * h * .45, s.y - 4, q * .42, i * 3 + 1, 210, 250, 900); b.push([p[0] + d * q * 60, p[1], 6.5 * (1 - q)]); } dots(c, b, WHITE);
      for (let i = 0; i < 5; i++) { // 용머리가 앞으로 뿜는 구름무늬 연기. 배와 함께 간다
        const q = ((n - .1) * 1.7 + i / 5) % 1, m = n - .1 - q / 1.7; if (n < .1 || m < -.02) continue;
        cloud(c, s.x - d * h * (.7 + .62 * outC(q)), s.y - h * (.5 + .34 * q * q) + 5 * sin(i * 4), 33 * sin(PI * min(1, .14 + q * .86)), { flip: d < 0, shade: '#BFE3F2' });
      }
      const k = seg(t, .5, .85); if (k > 0 && k < 1) { const p = at(e.lane, .98); splash(c, p[0], p[1], k, 62, 16, 200); }
    },
    hold: null, fail: null,
    beats: [
      { from: 0, to: .3, name: '예고: 칼 획', look: '이순신 둘레에 파란 붓획과 가는 금빛 획이 반달 두 겹으로 휙 그어진다', sound: '슈웅, 칼 휘두르는 소리와 북 한 번', shake: 0 },
      { from: .08, to: .55, name: '예고: 지나갈 길', look: '성문에서 적 쪽으로 굵은 파란 붓 띠가 주르륵 그어지고 흰 화살표가 왼쪽을 가리킨다', sound: '붓이 종이를 스치는 쓰윽 소리', shake: 0 },
      { from: .55, to: 1.95, name: '터짐: 돌격', look: '배보다 두 배 큰 거북선이 물보라를 내며 길을 거꾸로 달린다. 배 위아래로 끝이 까만 흰 깃털 스무 장이 학의 두 날개로 활짝 펼쳐지고, 용머리는 앞으로 구름무늬 연기를 뿜는다', sound: '용머리 뿌우 소리, 쿵 하는 물소리, 빠른 북', shake: 7 },
      { from: 1.95, to: 2.8, name: '여운: 깃털 물결', look: '길에는 커다란 깃털 한 장 모양의 물결이 남았다가, 깃가지가 바깥으로 흩어지며 작아지고 동그란 물거품만 남는다', sound: '쏴아, 잦아드는 물소리', shake: 0 }
    ],
    parts: ['붓획 띠', '툰 연기', '파편', '큰 실루엣', '화면 반응'],
    three: '길을 60칸으로 나눈 납작한 띠 BufferGeometry 1개에 붓결 무늬 그림을 입힌 MeshBasicMaterial(투명)을 쓰고, geometry.setDrawRange로 그려지는 길이만 늘려 붓이 그어지는 느낌을 낸다. 거북선은 이미 있는 배 모델을 1.5배로 키워 길을 따라 k=1에서 -0.2까지 옮기고, 검은 뒤집힌 외곽선 메시를 함께 붙인다. 날개는 깃털 모양 ShapeGeometry InstancedMesh 20개(한쪽 10개)와 앞쪽 뼈대 띠 2개로 만들고, 배의 자식으로 두어 0.2초 동안 크기만 키운다. 지나간 자리의 깃털 54개(양쪽 27개씩)는 다른 InstancedMesh로 두고 배가 지나가는 시각에 맞춰 크기를 0→1→0으로 바꾼다. 연기는 구름무늬 그림을 붙인 Sprite 5장, 물방울은 InstancedMesh(IcosahedronGeometry) 30개를 포물선으로 움직인다.'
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

  // ───────────────────────── 2. 어영담 「물길 소용돌이」
  const spot = e => e.target || e.lane(.5);
  const eo = {
    id: 'eo', name: '물길 소용돌이', owner: '어영담', pre: .5, dur: 3.9,
    under(c, t, e) {
      const [x, y] = spot(e), RX = 4 * e.TX, RY = 3 * e.TZ;
      const m = life(t, 0, .72, .1, .2);
      if (m > 0) { // 바닷길 지도: 장수에게서 이어진 점선 뱃길 + 점선 동그라미 + 화살표
        const q = outC(seg(t, 0, .22)), r = outC(seg(t, .12, .45)), [cx, cy] = e.caster, mx = (cx + x) / 2, my = min(cy, y) - 50, d = [];
        for (let i = 1; i < 15; i++) { const u = i / 15; if (u > q) break; const a = (1 - u) ** 2, b = 2 * u * (1 - u), g = u * u, px = a * cx + b * mx + g * x, py = a * cy + b * my + g * y; if (((px - x) / RX) ** 2 + ((py - y) / RY) ** 2 > 1.15) d.push([px, py, 5 * m]); } dots(c, d, WHITE, 3);
        const w = m * (1 - .3 * seg(t, .5, .72)), a0 = -PI / 2, seg1 = [], tri = [];
        for (let i = 0; i < 18; i++) { if (i / 18 > r) break; if (i % 6 === 5) continue; const a = a0 + i / 18 * TAU, b = a + .2, p = (g, h) => [x + cos(g) * RX * h * w, y + sin(g) * RY * h * w]; seg1.push([p(a, 1.05), p((a + b) / 2, 1.08), p(b, 1.05), p(b, .97), p((a + b) / 2, .96), p(a, .98)]); }
        for (let i = 0; i < 3; i++) if ((i * 6 + 5) / 18 < r) { const a = a0 + (i * 6 + 5.5) / 18 * TAU; tri.push(spin(x + cos(a) * RX * w, y + sin(a) * RY * w, [[19, 0], [-11, -15], [-4, 0], [-11, 15]], Math.atan2(cos(a) * RY, -sin(a) * RX))); }
        batch(c, seg1, WHITE, 3); batch(c, tri, GOLD, 3.5);
        if (t < .55) shape(c, starPts(x, y, 26 * back(seg(t, .2, .4)), 4, .3, -PI / 2, .85), GOLD, 3.5);
      }
      const g = back(seg(t, .44, .74)) * (1 - inC(seg(t, 2.92, 3.22)));
      if (g > .03) {
        const rx = RX * g, ry = RY * g, sp = e.calm ? 2.6 : 5.2, rot = t * sp;
        const disc = (k, dy, wob) => { const o = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = k * (1 + wob * sin(a * 6 + rot * 1.5)); o.push([x + cos(a) * rx * q, y + dy * g + sin(a) * ry * q]); } return o; };
        shape(c, disc(1.06, 0, .025), '#1E8FD6', 3.5);
        c.beginPath(); poly(c, disc(.86, 3, .03)); fill(c, BLUE); c.beginPath(); poly(c, disc(.62, 7, .04)); fill(c, NAVY); c.beginPath(); poly(c, disc(.36, 11, .05)); fill(c, DEEP);
        const arm = (off, r0, r1, turn, n = 24) => { const P = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = rot + off + u * turn * TAU, r = r0 * (1 - u) ** 1.25 + r1; P.push([x + cos(a) * rx * r, y + 9 * u * g + sin(a) * ry * r]); } return P; };
        for (let i = 0; i < 3; i++) { const P = arm(i * TAU / 3 + 1.05, .84, .1, .66); grain(c, P, bone(P, u => 4.6 * g * (1 - u * .5)), 0, 1, 0, 1, i === 1 ? SKY : GOLD); }
        for (let i = 0; i < 3; i++) brush(c, arm(i * TAU / 3, .92, .08, .72), u => (8.2 * sin(PI * min(1, .16 + u ** .8 * .84)) + 1) * g, { col: FOAM, shade: SKY, dry: 12, seed: i * 5, lw: 3, cap: .8 });
        const f = []; for (let i = 0; i < 22; i++) { const q = (t * .75 + R(i)) % 1, r = mix(1.32, .1, q ** .8), a = rot * .8 + R(i + 30) * TAU + q * 3.4; f.push([x + cos(a) * rx * r, y + sin(a) * ry * r, (7.5 * (1 - q) + 1.5) * min(1, q * 7) * g]); } dots(c, f, WHITE);
        for (let i = 0; i < 6; i++) { const a = rot * .62 + i * TAU / 6, r = .8 + .08 * sin(i * 3), dx = -sin(a) * rx, dy = cos(a) * ry; fish(c, x + cos(a) * rx * r, y + sin(a) * ry * r, 12.5 * g, Math.atan2(dy, dx) + .15, e.calm ? 0 : sin(t * 14 + i), i % 3 === 1 ? '#FF9A3D' : GOLD); }
      }
      for (let i = 0; i < 3; i++) { const q = seg(t, 3.08 + i * .13, 3.72 + i * .09); if (q > 0 && q < 1) ring(c, x, y + 4, RX * 1.15 * outC(q), RY * 1.1 * outC(q), 11 * (1 - q), i % 2 ? SKY : FOAM); }
    },
    over(c, t, e) {
      const [x, y] = spot(e), RX = 4 * e.TX, RY = 3 * e.TZ;
      for (let i = 0; i < 3; i++) { // 물고기가 퐁당
        const a = .06 + i * .07, q = seg(t, a, a + .36), x0 = x + [-150, 150, 40][i], y0 = y + [30, 10, 96][i], x1 = x + [-60, 66, 6][i], y1 = y + [6, -10, 34][i];
        if (q > 0 && q < 1) { const h = 84; fish(c, mix(x0, x1, q), mix(y0, y1, q) - sin(q * PI) * h, 20, Math.atan2((y1 - y0) - cos(q * PI) * PI * h, x1 - x0), sin(t * 30), i === 1 ? '#FF9A3D' : GOLD); }
        splash(c, x0, y0, seg(t, a - .03, a + .25), 26, 6, i * 10); splash(c, x1, y1, seg(t, a + .34, a + .66), 32, 7, 40 + i * 10);
      }
      const b = seg(t, .48, .95); if (b > 0 && b < 1) { const l = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = 1 + .3 * outC(b); l.push([x + cos(a) * RX * r, y + sin(a) * RY * r - sin(b * PI) * (24 + 34 * R(i)), (5 + 6 * R(i + 3)) * (1 - b)]); } dots(c, l, FOAM, 3); }
      if (t > .7 && t < 2.95) for (let i = 0; i < 2; i++) { const q = ((t - .7) * .9 + i * .5) % 1, a = PI * (.25 + .5 * i) + 1.1 * q; if (q < .5) { const u = q * 2, px = x + cos(a) * RX, py = y + sin(a) * RY; fish(c, px, py - sin(u * PI) * 42, 17, Math.atan2(-cos(u * PI) * 1.2, -sin(a)), 0, GOLD); } } // 가장자리에서 튀어 오르는 물고기
      // 물기둥이 뿅
      const u = seg(t, 3, 3.18), d = inC(seg(t, 3.38, 3.66)), h = 158 * back(u) * (1 - d); if (u > 0 && d < 1) {
        const w = 25 * (1 + .25 * d) * min(1, u * 3), wb = e.calm ? 0 : sin(t * 22) * 2.5, yy = y + 8;
        c.beginPath(); c.moveTo(x - w * 1.7, yy); c.quadraticCurveTo(x - w * .7, yy - 8, x - w * .72 + wb, yy - h * .55); c.quadraticCurveTo(x - w * .8, yy - h * .9, x - w * 1.9, yy - h * .82); c.quadraticCurveTo(x - w * 1.5, yy - h * 1.12, x, yy - h); c.quadraticCurveTo(x + w * 1.5, yy - h * 1.12, x + w * 1.9, yy - h * .82); c.quadraticCurveTo(x + w * .8, yy - h * .9, x + w * .72 + wb, yy - h * .55); c.quadraticCurveTo(x + w * .7, yy - 8, x + w * 1.7, yy); c.closePath(); ink(c, 8); fill(c, SKY);
        c.beginPath(); c.moveTo(x - w * .9, yy - 2); c.quadraticCurveTo(x - w * .45, yy - h * .3, x - w * .5 + wb, yy - h * .6); c.lineTo(x - w * .5, yy - h * .92); c.lineTo(x + w * .15, yy - h * .95); c.quadraticCurveTo(x + wb, yy - h * .4, x - w * .1, yy - 2); c.closePath(); fill(c, WHITE);
        c.beginPath(); curl(c, x - w * 1.35, yy - h * .86, w * .5, -1, 0); curl(c, x + w * 1.35, yy - h * .86, w * .5, 1, PI); ink(c, 3, BLUE);
        const f = []; for (let i = 0; i < 9; i++) f.push([x + (i - 4) * w * .5, yy + 3 * sin(i * 2), (8 + 5 * R(i)) * (1 - d)]); dots(c, f, FOAM, 3);
      }
      const j = seg(t, 3.04, 3.7); if (j > 0 && j < 1) { fish(c, x + 6 + 60 * j, y - 150 - sin(j * PI) * 50 + 150 * inC(j), 24, mix(-1.2, 1.4, j), sin(t * 26), '#FF9A3D'); splash(c, x, y - 130, j, 44, 14, 300); }
      splash(c, x + 66, y, seg(t, 3.66, 3.9), 30, 7, 340);
    },
    hold: null, fail: null,
    beats: [
      { from: 0, to: .5, name: '예고: 바닷길 지도', look: '장수에게서 흰 점선 뱃길이 이어지고, 소용돌이 자리에 점선 동그라미와 금빛 화살표 세 개가 그려진다. 금빛 물고기 세 마리가 퐁당 뛰어든다', sound: '지도 펴는 바스락, 퐁당 세 번', shake: 0 },
      { from: .5, to: .75, name: '터짐', look: '점선이 가로 4칸, 세로 3칸짜리 소용돌이로 확 커지며 테두리에서 물방울 20개가 튄다', sound: '콰아 하고 물이 열리는 소리', shake: 5 },
      { from: .75, to: 2.95, name: '빙글빙글', look: '흰 붓획 세 갈래와 가는 금빛·하늘색 획이 짙은 파랑 가운데로 감겨 들어가고, 물거품과 물고기 여섯 마리가 함께 돈다', sound: '꾸르르르 도는 물소리가 점점 빨라짐', shake: 1 },
      { from: 2.95, to: 3.9, name: '여운: 물기둥 뿅', look: '소용돌이가 쏙 오므라들고 하늘색 물기둥이 솟는다. 꼭대기에서 물고기가 튀어 오르고 동그란 물결 세 겹이 퍼진다', sound: '뿅, 그리고 퐁당', shake: 3 }
    ],
    parts: ['붓획 띠', '바닥 고리', '파편', '큰 실루엣', '화면 반응'],
    three: '물 위에 눕힌 원판 CircleGeometry 4장(청록, 파랑, 남색, 짙은 남색)을 0.02씩 겹쳐 놓고 MeshBasicMaterial 단색으로 칠해 2~3단 명암을 만든다. 흰 물살은 나선을 따라 폭이 변하는 띠 BufferGeometry 1개를 만들어 120도씩 돌린 3개로 복제하고, 묶음 Group 하나만 rotation.y로 돌리며 크기를 키운다. 물거품 22개와 물고기 6마리는 InstancedMesh로 두고 반지름이 줄어드는 나선 식으로 자리를 매 프레임 정한다. 물기둥은 LatheGeometry 1개의 scale.y를 0→1.1→1→0으로 움직이고, 물결 고리는 RingGeometry 3장을 키우면서 얇게 만든다. 적은 게임 쪽에서 같은 나선 식으로 가운데로 끌어당기면 그림과 딱 맞는다.'
  };

  // ───────────────────────── 3. 나대용 「뚝딱! 거북선 변신」
  const HIT = [.6, .8, 1.0], K = 104 / 78;
  const docks = e => { const a = e.units.filter(u => u.id === 'panok' || u.id === 'geobuk').slice(0, 6); if (a.length) return a.map(u => ({ x: u.x, y: u.y, h: u.id === 'geobuk' ? u.h : u.h * K })); const p = spot(e); return [{ x: p[0], y: p[1] + 20, h: 104 }]; };
  const swing = t => { if (t < .6) return 58 * back(seg(t, .3, .46)) * (1 - inC(seg(t, .5, .6))); for (let i = 0; i < 2; i++) if (t < HIT[i + 1]) { const s = (t - HIT[i]) / .2; return 46 * (s < .55 ? outC(s / .55) : 1 - inC((s - .55) / .45)); } return 40 * outC(seg(t, 1, 1.2)); };
  function hammer(c, x, y, h, t, calm) {
    const g = back(seg(t, .3, .44)) * (1 - inC(seg(t, 1.12, 1.32))); if (g < .03) return;
    c.save(); c.translate(x + h * 1.02, y - h * .98); c.rotate(swing(t) * PI / 180); c.scale(g * h / 104, g * h / 104);
    c.beginPath(); c.rect(-112, -7, 132, 14); ink(c, 8); fill(c, WOOD3); c.fillStyle = WOOD; c.fillRect(-112, 1, 132, 6);
    c.beginPath(); c.moveTo(-134, -42); c.quadraticCurveTo(-107, -50, -80, -42); c.lineTo(-80, 40); c.quadraticCurveTo(-107, 50, -134, 40); c.closePath(); ink(c, 8); fill(c, WOOD);
    c.fillStyle = WOOD3; c.fillRect(-128, -38, 13, 74); c.fillStyle = WOOD2; c.fillRect(-90, -40, 9, 78);
    c.beginPath(); c.rect(-136, -31, 58, 11); c.rect(-136, 19, 58, 11); ink(c, 5); fill(c, IRON2);
    c.restore();
  }
  const PLANK = [[-24, -7], [22, -9], [25, 7], [-22, 8]], NAIL = [[-8, 11], [0, -17], [8, 11]];
  const na = {
    id: 'na', name: '뚝딱! 거북선 변신', owner: '나대용', pre: .6, dur: 2.4,
    under(c, t, e) {
      for (const s of docks(e)) for (let i = 0; i < 3; i++) { const q = seg(t, HIT[i], HIT[i] + .42); if (q > 0 && q < 1) ring(c, s.x, s.y - 4, s.h * (.55 + .5 * outC(q)), s.h * (.24 + .24 * outC(q)), 10 * (1 - q), i === 2 ? GOLD : FOAM); }
    },
    over(c, t, e) {
      const D = docks(e), many = D.length > 3;
      D.forEach((s, n) => {
        const { x, y, h } = s, m = p => p.map(q => [x + q[0] * h, y + q[1] * h]);
        if (t < .66) { // 먹줄을 튕긴 설계도
          const g = seg(t, .02, .3), pop = back(seg(t, .04, .22)), out = 1 - seg(t, .56, .66), tw = e.calm ? 0 : sin(t * 90) * 7 * (1 - seg(t, .1, .4));
          c.save(); c.globalAlpha = .5 * min(1, g * 2) * out; c.beginPath(); poly(c, m([[-.84, .08], [.78, .08], [.78, -1.08], [-.84, -1.08]])); fill(c, BLUE); c.globalAlpha = out; ink(c, 2.5, FOAM);
          c.beginPath(); for (const v of [-.02, -.38, -.75]) { c.moveTo(x - h * .95 * pop, y + v * h); c.quadraticCurveTo(x, y + v * h + tw, x + h * .92 * pop, y + v * h); } for (const u of [-.55, 0, .6]) { c.moveTo(x + u * h, y + h * .14 * pop); c.quadraticCurveTo(x + u * h + tw, y - h * .5, x + u * h, y - h * 1.16 * pop); } ink(c, 2, SKY);
          const L = 5.2 * h; c.beginPath(); for (const p of [HULL, BOX, DOME, HEAD]) poly(c, m(p)); if (!many) for (const p of SPIKE) poly(c, m(p)); poly(c, m([[-.02, -.72], [-.02, -.98], [.03, -.98], [.03, -.72]]));
          c.setLineDash([L * outC(g) + .1, L]); ink(c, 8.5, INK); ink(c, 4, FOAM); c.setLineDash([]); c.restore();
        }
        // 사방에서 날아와 붙는 조각
        const nP = many ? 6 : 10, wood = [], nail = [], tail = [];
        for (let i = 0; i < nP; i++) {
          const hit = HIT[i % 3] - .02, q = seg(t, hit - .32, hit); if (q <= 0 || q >= 1) continue; const a = -PI * (.02 + .96 * R(i * 3 + n * 17)), far = h * (1.75 + .5 * R(i + 5)), u = q * q, tx = x + (R(i + 8) - .5) * h * .8, ty = y - h * (.3 + .3 * R(i + 4)), px = mix(tx + cos(a) * far, tx, u), py = mix(ty + sin(a) * far, ty, u);
          (i % 2 ? nail : wood).push(spin(px, py, i % 2 ? NAIL : PLANK, (1 - q) * 7 + i, h / 96)); tail.push([[px + cos(a) * 20, py + sin(a) * 20 - 4], [px + cos(a) * (30 + 60 * q), py + sin(a) * (30 + 60 * q)], [px + cos(a) * 20, py + sin(a) * 20 + 4]]);
        }
        batch(c, tail, WHITE, 0); batch(c, wood, WOOD3, 3); batch(c, nail, IRON2, 3);
        const q = seg(t, .62, .98); if (q > 0 && q < 1) { const u = q * q, px = mix(x - h * 1.9, x - h * .48, u), py = mix(y - h * 1.5, y - h * .55, u); dragon(c, px, py, h * .42, (1 - q) * -5, e.img.geobuk); }
        // 뚝딱뚝딱 먼지구름(그림이 바뀌는 순간을 살짝 가린다)
        for (let i = 0; i < 5; i++) { const g = life(t, .56 + i * .02, 1.2 + i * .03, .12, .2); if (g > 0) { const a = PI * (1.02 + i * .24), w = e.calm ? 0 : sin(t * 30 + i * 2) * 4; cloud(c, x + cos(a) * h * (.62 + .22 * seg(t, 1, 1.25)) + w, y - h * .16 + sin(a) * h * .2, h * .24 * g, { col: '#FFF3D9', shade: '#E3BF86', line: WOOD, flip: i > 2 }); } }
        for (let i = 0; i < 3; i++) { const b = seg(t, HIT[i], HIT[i] + .16); if (b > 0 && b < 1) { const l = []; for (let j = 0; j < 9; j++) { const a = -PI * j / 8, r0 = h * (.2 + .3 * b), r1 = h * (.45 + .45 * outC(b)); l.push([[x + cos(a - .07) * r0, y - h * .6 + sin(a - .07) * r0], [x + cos(a) * r1, y - h * .6 + sin(a) * r1], [x + cos(a + .07) * r0, y - h * .6 + sin(a + .07) * r0]]); } batch(c, l, i === 2 ? GOLD : WHITE, 2.5); } }
        const st = life(t, 1, 1.36, .08, .22); if (st > 0) { shape(c, starPts(x + h * .3, y - h * .8, h * .62 * st, 4, .24, -PI / 2), GOLD, 4); shape(c, starPts(x + h * .3, y - h * .8, h * .34 * st, 4, .26, -PI / 2), LEMON, 0); } // 금빛 별
        hammer(c, x, y, h, t, e.calm);
        // 나무 부스러기
        const ch = [], cs = []; for (let i = 0; i < (many ? 9 : 16); i++) { const t0 = HIT[i % 3], u = t - t0, z = 1 - seg(u, .4, .72); if (u < 0 || z <= 0) continue; const p = fly(x, y - h * .55, u, i * 5 + n * 31, 190, 250, 560); (i % 2 ? ch : cs).push(spin(p[0], min(p[1], y + 12), [[-8, -3], [7, -4], [9, 3], [-6, 4]], i + u * 9, z * 1.1)); } batch(c, ch, WOOD3, 2.2); batch(c, cs, WOOD, 2.2);
        for (let i = 0; i < 4; i++) { const u = seg(t, 1.3 + i * .16, 2 + i * .13); if (u > 0 && u < 1) cloud(c, x - h * (.72 + .75 * u), y - h * (.62 + .22 * u + .05 * sin(i * 3)), h * (.09 + .15 * u) * (1 - inC(u)), { flip: i % 2, shade: '#BFE3F2' }); } // 용머리 연기 한 줄
      });
      const w = D[0], wd = (s, a, b, dx, z) => { const g = life(t, a, b, .07, .1); if (g) word(c, s, cl(w.x + dx, 70, e.W - 70), max(44, w.y - w.h * 1.45), z * g, z > 45 ? GOLD : WHITE, dx * .002); };
      wd('뚝', .6, .8, -112, 44); wd('딱', .8, 1, -84, 44); wd('뚝딱!', 1, 1.6, -118, 56);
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
    },
    fail: null,
    beats: [
      { from: 0, to: .55, name: '예고: 먹줄 설계도', look: '판옥선마다 하늘색 줄이 팅 튕기고, 파란 종이 위에 흰 선으로 거북선 설계도가 그려진다. 큰 나무망치가 뿅 나타난다', sound: '먹줄 튕기는 팅, 연필 긋는 사각사각', shake: 0 },
      { from: .6, to: 1, name: '터짐: 뚝, 딱', look: '망치가 0.6초와 0.8초에 내려친다. 널빤지, 쇠송곳, 용머리가 사방에서 날아와 붙고 나무 먼지구름이 배 둘레를 감싼다', sound: '뚝! 딱! 나무 두드리는 소리', shake: 4 },
      { from: 1, to: 1.4, name: '터짐: 뚝딱!', look: '마지막 망치질에 금빛 네모별이 반짝 터지고 거북선이 나타난다', sound: '뚝딱! 띠링', shake: 6 },
      { from: 1.4, to: 2.4, name: '여운', look: '나무 부스러기가 떨어지고 용머리에서 구름무늬 연기 네 덩이가 한 줄로 나온다', sound: '뿌우, 용머리 소리', shake: 0 },
      { from: .6, to: 7.6, name: '유지(7초)', look: '배 밑의 금빛 반원 띠가 남은 시간만큼 줄어들고 배 위에 작은 별이 반짝인다. 마지막 1.5초는 띠가 깜빡인다', sound: '끝나기 1.5초 전 똑딱똑딱', shake: 0 }
    ],
    parts: ['바닥 고리', '툰 연기', '파편', '큰 실루엣', '화면 반응'],
    three: '설계도는 거북선 모델의 EdgesGeometry를 LineSegments와 LineBasicMaterial(하늘색)로 그리고, 뒤에 반투명 파란 PlaneGeometry 한 장을 세운다. 망치는 CylinderGeometry 2개와 TorusGeometry 2개를 묶은 Group이며, 손잡이 끝을 축으로 rotation.z만 0.6, 0.8, 1.0초에 0이 되게 움직인다. 널빤지와 쇠송곳은 BoxGeometry·ConeGeometry InstancedMesh 10개씩을 먼 곳에서 배 표면까지 제곱 곡선으로 끌어당긴다. 배 모델은 0.6초에 판옥선을 숨기고 거북선을 보이게 하며, 구름무늬 Sprite 5장이 바뀌는 순간을 가린다. 남은 시간 띠는 RingGeometry의 thetaLength 대신 setDrawRange로 줄이면 새로 만들 필요가 없다.'
  };
  // 용머리 조각. 거북선 그림의 머리 부분을 잘라 쓰고, 없으면 도형
  const CUT = [[0, .36], [.03, .33], [.12, .33], [.2, .285], [.29, .285], [.302, .36], [.3, .45], [.262, .5], [.258, .59], [.15, .597], [.03, .59], [.015, .5], [0, .46]];
  function dragon(c, x, y, s, a, im) {
    c.save(); c.translate(x, y); c.rotate(a);
    if (has(im)) { const H = s * 3.1, W = H * im.naturalWidth / im.naturalHeight, ox = -W * .15, oy = -H * .44; c.beginPath(); poly(c, CUT.map(q => [ox + q[0] * W, oy + q[1] * H])); c.clip(); c.drawImage(im, ox, oy, W, H); }
    else { shape(c, HEAD.map(q => [(q[0] + .48) * s * 2.6, (q[1] + .58) * s * 2.6]), GOLD, 3.5); dots(c, [[-s * .14, -s * .12, s * .07]], INK, 0); }
    c.restore();
  }

  // ───────────────────────── 4. 곽재우 「붉은 옷 분신」
// 분신 셋이 설 자리와 거기까지 달리는 길(장수 자리 → 길을 거꾸로 → 자기 자리)
  function trio(e) {
    const D = e.decoys && e.decoys.length ? e.decoys.slice(0, 3) : [.35, .55, .75].map(k => e.lane(k)), Ls = e.lanes && e.lanes.length ? e.lanes : [e.lane];
    const near = (l, p) => { let b = 1e9, m = 0; for (let i = 0; i <= 40; i++) { const q = l(i / 40), d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d < b) { b = d; m = i / 40; } } return [m, b]; };
    return D.map((d, i) => {
      let lane = Ls[0], kd = 0, best = 1e9; for (const l of Ls) { const [k, b] = near(l, d); if (b < best) { best = b; kd = k; lane = l; } }
      const [kc] = near(lane, e.caster), a = lane(kc), z = lane(kd), oa = [e.caster[0] - a[0], e.caster[1] - a[1]], oz = [d[0] - z[0], d[1] - z[1]], sm = u => u * u * (3 - 2 * u);
      return { d, i, go: .6 + i * .07, to: 1.16 + i * .07, end: 4.6 + (2 - i) * .13, left: d[0] <= e.caster[0], path: u => { const p = lane(mix(kc, kd, u)), f = 1 - sm(seg(u, 0, .42)), g = sm(seg(u, .55, 1)); return [p[0] + oa[0] * f + oz[0] * g, p[1] + oa[1] * f + oz[1] * g]; } };
    });
  }
  const LURE = [3, 2.4]; // 붓 동그라미의 가로·세로 반지름(칸). 적을 홀리는 범위와 같다
  const scraps = (c, x, y, n, sd, cnt = 13) => { // 붉은 천 조각과 잎
    const L = .62, A = [], B = [], G = []; if (n < 0 || n > L) return; const q = n / L;
    for (let i = 0; i < cnt; i++) { const a = i / cnt * TAU + R(i + sd), v = (42 + 60 * R(i + sd + 4)) * outC(q), s = 1.15 * (1 - inC(q)), px = x + cos(a) * v * 1.15 + 9 * sin(q * 8 + i), py = y - 44 + sin(a) * v * .8 + 46 * q * q, r = i + q * 5;
      if (i % 3 === 2) G.push(spin(px, py, [[-13, 0], [-3, -5], [15, 0], [-3, 5]], r, s)); else (i % 3 ? A : B).push(spin(px, py, [[-12, -7], [0, -10], [12, -5], [9, 8], [-2, 4], [-11, 9]], r, s)); }
    batch(c, A, RED, 2.8); batch(c, B, ROSE, 2.8); batch(c, G, '#5DBB45', 2.8);
  };
  const gwak = {
    id: 'gwak', name: '붉은 옷 분신', owner: '곽재우', pre: .6, dur: 5.2,
    under(c, t, e) {
      if (t < .6) return; const T = trio(e);
      for (const f of T) { // 달려간 자리에 남는 굵고 마른 붉은 붓획
        const h = outC(seg(t, f.go, f.to)) * .985, l = .05 + .95 * inC(seg(t, 1.3 + f.i * .05, 1.95 + f.i * .05)); if (h - l < .02) continue;
        const P = []; for (let j = 0; j < 26; j++) { const p = f.path(mix(l, h, j / 25)); P.push([p[0], p[1] - 4 + (f.i - 1) * 9 * (1 - mix(l, h, j / 25))]); }
        brush(c, P, u => (17 - 3 * l) * (.5 + .5 * u) * (1 + .1 * sin(u * 11 + f.i)), { col: RED, shade: WINE, lite: ROSE, dry: 34, seed: f.i * 7 + 1, cap: .8 });
      }
      for (const f of T) { // 발밑에서 천천히 도는 붉은 붓 동그라미
        const g = back(seg(t, f.to - .02, f.to + .22)) * (1 - inC(seg(t, f.end - .05, f.end + .14))); if (g < .04) continue;
        const RX = LURE[0] * e.TX * g, RY = LURE[1] * e.TZ * g, r0 = (e.calm ? .4 : .9) * t + f.i * 2, P = []; oval(c, f.d[0], f.d[1], RX, RY, 'rgba(232,48,90,.13)');
        for (let j = 0; j < 44; j++) { const a = r0 + j / 43 * TAU * .9, q = 1 + .018 * sin(j / 43 * TAU * 3 + f.i); P.push([f.d[0] + cos(a) * RX * q, f.d[1] + sin(a) * RY * q]); }
        brush(c, P, u => (2.5 + 5 * sin(PI * min(1, .1 + u * .8))) * g, { col: RED, lite: ROSE, dry: 18, seed: f.i, lw: 3, fine: false });
      }
      const d = []; for (const f of T) for (let j = 0; j < 9; j++) { const u = j / 9, n = t - (f.go + (1 - (1 - u) ** (1 / 3)) * (f.to - f.go)); if (n < 0 || n > .5) continue; const p = f.path(u), q = n / .5; const r = (9 + 5 * R(j)) * sin(PI * min(1, .25 + q * .75)), px = p[0] + (f.left ? 24 : -24) * q + (R(j + f.i * 9) - .5) * 24, py = p[1] + 9 - 18 * q; d.push([px, py, r], [px - r * 1.1, py + r * .35, r * .7], [px + r * 1.05, py + r * .3, r * .75]); } dots(c, d, DUST, 3);
    },
    over(c, t, e) {
      const [x, y] = e.caster;
      if (t < .86) for (let i = 0; i < 3; i++) { // 부채처럼 갈라지는 세 획
        const h = outC(seg(t, .04 + i * .07, .36 + i * .07)), l = inC(seg(t, .5 + i * .04, .82)); if (h - l < .03) continue;
        const a = PI + (i - 1) * .42, P = []; for (let j = 0; j < 18; j++) { const u = mix(h, l, j / 17), b = a + (i - 1) * .34 * u * u, r = 20 + 214 * u; P.push([x + cos(b) * r, y - 40 + sin(b) * r * .85]); } // 붓을 댄 곳은 둥글고, 멀리 갈수록 붓털이 갈라진다
        brush(c, P, u => 7 + 12 * sin(PI * min(1, .18 + u * .8)), { col: RED, shade: WINE, lite: ROSE, dry: 54, seed: i * 3 + 2, cap: .8 });
      }
      const T = trio(e).sort((a, b) => a.d[1] - b.d[1]);
      for (const f of T) {
        const h = 90; if (t < f.go || t > f.end + .62) continue;
        if (t < f.to) { const u = outC(seg(t, f.go, f.to)), p = f.path(u), q = f.path(min(1, u + .02)); rider(c, p[0], p[1] + 4, h * back(seg(t, f.go, f.go + .12)), q[0] <= p[0], t * 17 + f.i * 1.7, e.calm ? 0 : abs(sin(t * 17 + f.i * 1.7)) * 9, e.img.gwak, e.calm); continue; }
        if (t < f.end) { // 나 여기! 앞발을 들고 번갈아 뛴다
          const n = t - f.to, w = ((n - f.i * .38) % 1.14 + 1.14) % 1.14, up = w < .42 ? sin(w / .42 * PI) : 0, hop = e.calm ? up * 4 : up * 20, rr = (.14 + .36 * up) * min(1, n * 8), [px, py] = f.d, m = f.left ? 1 : -1;
          flag(c, px + m * h * .3, py - hop - h * .3, h * .92, m, e.calm ? t * 2 : t * 7 + f.i);
          rider(c, px, py + 4, h, f.left, 0, hop, e.img.gwak, e.calm, rr);
          if (up > .25) { const l = []; for (let j = 0; j < 3; j++) { const a = -PI / 2 - m * (.35 + j * .42), r0 = h * .72, r1 = h * (.8 + .22 * up); l.push([[cos(a - .07) * r0, sin(a - .07) * r0], [cos(a - .1) * r1, sin(a - .1) * r1], [cos(a + .1) * r1, sin(a + .1) * r1], [cos(a + .07) * r0, sin(a + .07) * r0]].map(q => [px - m * 4 + q[0], py - hop - h * .5 + q[1]])); } batch(c, l, GOLD, 3); } // 나 여기!
          if (w > .4 && w < .72 && !e.calm) { const q = (w - .4) / .32, l = []; for (let j = 0; j < 6; j++) { const sd = j < 3 ? -1 : 1, v = j % 3; l.push([px + sd * (30 + v * 9 + 26 * q), py + 4 - v * 3 - 10 * q, (9 - v * 2) * (1 - q)]); } dots(c, l, DUST, 2.6); }
          continue;
        }
        const n = t - f.end, q = seg(n, 0, .3); if (q < 1) { shape(c, starPts(f.d[0], f.d[1] - 42, 66 * back(min(1, q * 3)) * (1 - inC(q)), 9, .56, .3), ROSE, 3.5); shape(c, starPts(f.d[0], f.d[1] - 42, 38 * back(min(1, q * 3)) * (1 - inC(q)), 9, .56, .3), LEMON, 0); } scraps(c, f.d[0], f.d[1], n, f.i * 20, 15); // 펑!
      }
      for (const f of T) for (let j = 0; j < 7; j++) { const u = (j + .5) / 7, t0 = 1.3 + f.i * .05 + .62 * u ** (1 / 3), n = t - t0; if (n > 0 && n < .5) { const p = f.path(u), q = n / .5; (j % 3 === 1 ? batch(c, [spin(p[0] - 20 * q, p[1] - 34 * sin(q * 2.4), [[-13, 0], [-3, -5], [15, 0], [-3, 5]], j + q * 4, 1 - q * q)], '#5DBB45', 2.6) : batch(c, [spin(p[0] - 20 * q, p[1] - 34 * sin(q * 2.4), [[-12, -7], [0, -10], [12, -5], [9, 8], [-2, 4], [-11, 9]], j + q * 4, 1 - q * q)], j % 2 ? RED : ROSE, 2.6)); } } // 붓획이 천 조각으로 부서진다
      const b = seg(t, .56, .92); if (b > 0 && b < 1) for (let i = 0; i < 3; i++) cloud(c, x + [-46, 40, 0][i] * outC(b), y + [2, 4, 14][i], 27 * sin(PI * min(1, .2 + b * .8)), { col: '#FFF3D9', shade: DUST2, line: WOOD, flip: i === 0 });
    },
    // 홀린 적 머리 위에서 갸웃거리는 붓글씨 물음표
    hold(c, x, y, h, t, left) {
      const g = back(seg(t, 0, .2)) * min(1, left / .15); if (g < .04) return; const s = max(20, h * .33) * g, a = .3 * sin(t * 3.6 + x * .03), by = y - h - 6 - 3 * abs(sin(t * 3.6)), C = cos(a), S = sin(a), M = (u, v) => [x + (u * C - v * S) * s, by + (u * S + v * C) * s], P = [];
      for (let i = 0; i <= 18; i++) { const u = i / 18; if (u < .72) { const q = PI * 1.08 + u / .72 * PI * 1.36; P.push(M(cos(q) * .52, -1.42 + sin(q) * .5)); } else { const q = (u - .72) / .28, k = PI * 2.44; P.push(M(mix(cos(k) * .52, 0, q ** .6), mix(-1.42 + sin(k) * .5, -.42, q))); } }
      const N = bone(P, u => s * (.17 + .1 * sin(PI * min(1, u * .9 + .2)))), dot = M(0, 0); c.beginPath(); strokePath(c, P, N, 0, 1, .7); c.moveTo(dot[0] + s * .23, dot[1]); c.arc(dot[0], dot[1], s * .23, 0, TAU); ink(c, 7); fill(c, WHITE); grain(c, P, N, -.35, .42, 0, 1, ROSE);
    },
    fail: null,
    beats: [
      { from: 0, to: .6, name: '예고: 세 갈래', look: '곽재우 몸에서 분홍빛 붉은 붓획 세 줄이 왼쪽으로 부채처럼 갈라진다', sound: '촤라락, 천이 펄럭이는 소리', shake: 0 },
      { from: .6, to: 1.3, name: '터짐: 질주', look: '흰 말을 탄 붉은 옷 분신 셋이 장수 자리에서 튀어나와 길을 거꾸로 달린다. 뒤로 끝이 갈라진 굵은 붉은 붓획과 흙먼지가 이어진다', sound: '히이잉, 다그닥 다그닥', shake: 5 },
      { from: 1.3, to: 4.6, name: '유인: 나 여기!', look: '분신 셋이 앞발을 들고 번갈아 폴짝 뛴다. 등 뒤 붉은 깃발이 펄럭이고, 발밑에서 적을 홀리는 넓이만 한 붉은 붓 동그라미가 천천히 돈다. 홀린 적 머리 위에는 물음표가 갸웃거린다', sound: '딸랑딸랑 방울, "여기다!" 하는 짧은 외침', shake: 0 },
      { from: 4.6, to: 5.2, name: '끝: 펑! 펑! 펑!', look: '셋이 0.13초 간격으로 분홍 별과 함께 터져 붉은 천 조각과 초록 잎으로 흩어진다', sound: '펑! 세 번 이어서', shake: 2 }
    ],
    parts: ['붓획 띠', '툰 연기', '바닥 고리', '파편', '큰 실루엣', '화면 반응'],
    three: '분신은 말 탄 곽재우 모델을 SkeletonUtils.clone으로 3번 복제하고, 장수 자리에서 길을 거쳐 분신 자리까지 가는 CatmullRomCurve3를 따라 0.56초 동안 옮긴다. 붉은 붓획은 같은 곡선으로 만든 납작한 띠 BufferGeometry 3개에 끝이 갈라진 붓 자국 PNG를 입히고(MeshBasicMaterial, alphaTest 0.5), setDrawRange의 시작과 개수를 바꿔 앞은 자라고 꼬리는 사라지게 한다. 발밑 동그라미는 붓 동그라미 그림을 입힌 PlaneGeometry 3장을 바닥에 눕혀 rotation.z만 돌린다. 깃발은 가로 8칸으로 나눈 PlaneGeometry 정점을 사인 곡선으로 흔든다. 끝날 때는 모델을 숨기고 천 조각과 잎 PlaneGeometry InstancedMesh 45개를 사방으로 날리며, 물음표는 적마다 Sprite 1장을 좌우로 갸웃거리게 한다.'
  };
  // 펄럭이는 붉은 깃발
  function flag(c, x, y, h, d, ph) {
    c.beginPath(); c.moveTo(x - d * 4, y + h * .2); c.lineTo(x + d * 8, y - h * .95); ink(c, 9); c.beginPath(); c.moveTo(x - d * 4, y + h * .2); c.lineTo(x + d * 8, y - h * .95); ink(c, 3.6, WOOD3);
    const A = [], B = []; for (let i = 0; i <= 7; i++) { const u = i / 7, w = sin(ph - u * 4.4) * 7 * u; A.push([x + d * (8 + u * h * .56), y - h * .93 + w]); B.push([x + d * (5 + u * h * (i === 7 ? .4 : .56)), y - h * (.93 - .4 * (1 - .15 * u)) + w]); }
    shape(c, A.concat(B.slice().reverse()), RED, 3.5); c.beginPath(); poly(c, B.slice(0, 7).concat(B.slice(0, 7).reverse().map(p => [p[0], p[1] - h * .11]))); fill(c, WINE); dots(c, [[x + d * (8 + h * .24), y - h * .75 + sin(ph - 1.9) * 3, h * .085]], GOLD, 0);
  }
  
  // 말 탄 붉은 옷 장수. 그림은 오른쪽을 보므로 왼쪽으로 달리면 뒤집는다
  function rider(c, x, y, h, left, ph, hop, im, calm, rear = 0) {
    if (h < 4) return; oval(c, x, y, h * .42, h * .1, 'rgba(26,33,64,.28)');
    c.save(); c.translate(x, y - hop); c.scale(left ? -1 : 1, 1); if (rear) { c.translate(-h * .3, 0); c.rotate(-rear); c.translate(h * .3, 0); } else c.rotate(calm ? 0 : sin(ph) * .07);
    if (has(im)) { const w = h * 1.08 * im.naturalWidth / im.naturalHeight; c.drawImage(im, -w / 2, -h * 1.08, w, h * 1.08); c.restore(); return; }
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

  // ───────────────────────── 5. 권율 「신기전 불화살 비」
const cart = e => { const [x, y] = e.caster, d = x - 78 < 60 ? 1 : -1; return [x + 78 * d, y + 14]; };
  const WAVE = [1.3, 1.75, 2.2];
  // 화살 i: 다섯 줄이 차례로 솟고(한 줄 6발), 열 발씩 세 물결로 떨어진다. 떨어질 곳은 길로만 정해 적이 움직여도 튀지 않는다
  function bolt(i, e) {
    const row = Math.floor(i / 6), w = Math.floor(i / 10), j = i % 10, Ls = e.lanes && e.lanes.length > 1 ? e.lanes : [e.lane], k = .05 + (j * 3 % 10) * .088 + w * .029, p = Ls[(j + w) % Ls.length](min(k, .93));
    return { x: p[0] + (R(i) - .5) * 14, y: p[1] + (R(i + 9) - .5) * 34, w, col: i % 6, row, go: .7 + row * .1 + (i % 6) * .012, land: WAVE[w] + (j % 5) * .022, H: 210 + 95 * w + 50 * R(i + 4) };
  }
  const gwon = {
    id: 'gwon', name: '신기전 소나기', owner: '권율', pre: 1.3, dur: 3.0,
    under(c, t, e) {
      if (t < 1.4) { const A = [], z = 1 - inC(seg(t, 1.2, 1.4)), m = seg(t, .04, 1.3); for (const [i, f] of e.foes.entries()) { // 붉은 표적
        const g = back(seg(t, .03 + (i % 8) * .03, .22 + (i % 8) * .03)) * z, r = (f.big ? 48 : 27) * g * (1.3 - .3 * m); if (r < 2) continue; c.beginPath(); c.ellipse(f.x, f.y, r, r * .52, 0, 0, TAU); ink(c, 10); c.beginPath(); c.ellipse(f.x, f.y, r, r * .52, 0, 0, TAU); ink(c, 5, FLAG);
        for (let j = 0; j < 4; j++) { const a = j * PI / 2 + PI / 4 + (e.calm ? 0 : t * 1.6), q = (s, b) => [f.x + cos(a + b) * r * s, f.y + sin(a + b) * r * s * .52]; A.push([q(1.45, -.16), q(.72, 0), q(1.45, .16)]); } } batch(c, A, FLAG, 2.5); }
      c.beginPath(); let any = 0; for (let i = 0; i < 30; i++) { const b = bolt(i, e), n = t - b.land, r = n > 0 ? 22 * outC(min(1, n * 6)) * (1 - inC(seg(t, 2.5 + R(i) * .15, 2.95))) : 0; if (r > 1) { any = 1; c.moveTo(b.x + r, b.y); c.ellipse(b.x, b.y, r, r * .42, 0, 0, TAU); } } if (any) fill(c, '#6B5548'); // 그을린 자국
    },
    over(c, t, e) {
      const [hx, hy] = cart(e), g = back(seg(t, 0, .18)) * (1 - inC(seg(t, 2.2, 2.5))), fw = e.caster[0] > hx ? 1 : -1;
      const L = [], S = []; for (let i = 0; i < 30; i++) { const b = bolt(i, e); if (t >= b.go && t < b.land) L.push([i, b]); else if (t >= b.land && t < b.land + .6) S.push([i, b]); }
      for (let i = 0; i < 5; i++) { const q = seg(t, .7 + i * .1, 1.2 + i * .1); if (q > 0 && q < 1) cloud(c, hx + fw * (22 + 74 * outC(q)), hy - 2 - 5 * (i % 2) - 10 * q, 23 * sin(PI * min(1, .25 + q * .75)), { shade: '#D5DBE8', line: IRON2, flip: fw < 0 }); } // 화차 뒤로 뿜는 연기
      if (g > .03) wagon(c, hx, hy, 1.12 * g, t, e.calm, fw);
      for (let i = 0; i < 5; i++) { const q = seg(t, .7 + i * .1, .84 + i * .1); if (q > 0 && q < 1) { const x = hx - fw * 34, y = hy - 92 + i * 11, r = (i ? 34 : 50) * back(min(1, q * 2.4)) * (1 - q * q * .8); shape(c, starPts(x, y, r, 7, .48, i + .4), GOLD, 3.5); shape(c, starPts(x, y, r * .52, 7, .55, i + .4), LEMON, 0); } } // 줄마다 번쩍
      const pos = (b, q) => [mix(hx - fw * (30 - b.col * 3), b.x, q ** .92), mix(hy - 88 + b.row * 10, b.y, q) - 4 * q * (1 - q) * b.H];
      S.sort((a, b) => a[1].y - b[1].y); for (const [i, b] of S) { // 툰 구름 폭발: 노랑 → 주황 → 먹빛
        const q = (t - b.land) / .6, r = 27 * (.5 + .5 * back(min(1, q * 4.5))) * (1 - inC(seg(q, .5, 1))), y = b.y - 12 - 22 * q;
        if (q < .2) { shape(c, starPts(b.x, y, 38 * back(min(1, q * 9)), 8, .5, i), GOLD, 3.5); shape(c, starPts(b.x, y, 20, 8, .55, i), LEMON, 0); }
        else if (q < .5) { cloud(c, b.x, y, r, { col: GOLD, shade: FIRE, line: null, lobes: PUFF }); dots(c, [[b.x - r * .15, y - r * .1, r * .42]], LEMON, 0); }
        else cloud(c, b.x, y, r * .9, { col: '#7C869B', shade: '#434B64', line: INK, flip: i % 2, lobes: PUFF });
      }
      const sm = [], ss = [], fl = [], fy = [], sh = [], tb = [], tl = [], hd = [], ft = []; for (const [i, b] of L) { // 로켓처럼 날아가는 신기전
        const all = b.land - b.go, q = (t - b.go) / all, st = .05 / all, p = pos(b, q), p1 = pos(b, max(0, q - st * .6)), a = Math.atan2(p[1] - p1[1], p[0] - p1[0] - .01), C = cos(a), Z = sin(a), w = e.calm ? 6 : 6 + 2 * sin(t * 60 + i), T = (u, v) => [p[0] + u * C - v * Z, p[1] + u * Z + v * C];
        const A = [], B = []; for (let j = 0; j <= 6; j++) { const u = j / 6, k = max(0, q - st * (.55 + 2.7 * u)), o = pos(b, k), n = pos(b, k + .01), l = Math.hypot(n[0] - o[0], n[1] - o[1]) || 1, h = (2.2 + 3.6 * sin(PI * min(1, u * .95 + .05))) * (j === 6 ? 0 : 1) * (1 + .22 * (j % 2 ? 1 : -1)); A.push([o[0] - (n[1] - o[1]) / l * h, o[1] + (n[0] - o[0]) / l * h]); B.push([o[0] + (n[1] - o[1]) / l * h, o[1] - (n[0] - o[0]) / l * h]); } // 흰 연기 꼬리
        sm.push(A.concat(B.reverse()));
        fl.push([T(2, -4), T(-9, -w * 1.25), T(-31, 0), T(-9, w * 1.25), T(2, 4)]); fy.push([T(2, -2.5), T(-8, -w * .6), T(-20, 0), T(-8, w * .6), T(2, 2.5)]); ft.push([T(-40, 0), T(-50, -6.5), T(-37, -6.5), T(-28, 0), T(-37, 6.5), T(-50, 6.5)]);
        sh.push([T(-44, -1.6), T(20, -1.6), T(20, 1.6), T(-44, 1.6)]); tb.push([T(0, -4.6), T(13, -4.6), T(13, 4.6), T(0, 4.6)]); tl.push([T(9, -4.6), T(13, -4.6), T(13, 4.6), T(9, 4.6)]); hd.push([T(17, -6), T(34, 0), T(17, 6)]);
      }
      batch(c, sm, WHITE, 2.6); batch(c, ft, WHITE, 2.4); batch(c, fl, FIRE, 2.8); batch(c, fy, LEMON, 0); batch(c, sh, WOOD, 2); batch(c, tb, DUST, 2.6); batch(c, tl, FLAG, 0); batch(c, hd, IRON2, 2.6);
      // 여운: 가는 연기와 불똥
      if (t > 2.3) for (let i = 0; i < 8; i++) { const b = bolt([20, 23, 26, 29, 12, 15, 21, 24][i], e), n = t - max(2.3, b.land + .3), h = 58 * outC(seg(n, 0, .5)), z = 1 - inC(seg(t, 2.65, 2.97)); if (n <= 0 || z <= 0) continue; const P = []; for (let j = 0; j < 9; j++) { const u = j / 8; P.push([b.x + sin(u * 5 + t * 2.4 + i) * 9 * u, b.y - 6 - h * u - 14 * (1 - z)]); } brush(c, P, u => (5.5 * (1 - u) + 1.5) * z, { col: '#D5DAE6', dry: 0, lw: 2.4 }); }
      const sp = []; for (let i = 0; i < 30; i++) { const b = bolt(i, e), n = t - b.land; if (n < 0 || n > .75) continue; for (let j = 0; j < 2; j++) { const p = fly(b.x, b.y - 10, n, i * 7 + j * 3, 170, 250, 560); sp.push(starPts(p[0], min(p[1], b.y + 6), 8.5 * (1 - n / .75), 4, .4, i)); } } batch(c, sp, GOLD, 2);
    },
    hold: null, fail: null,
    beats: [
      { from: 0, to: .7, name: '예고: 표적과 심지', look: '적 발밑마다 빨간 동그라미 표적이 생기고, 장수 앞에 벌집 모양 화차가 뿅 튀어나온다. 심지 불똥이 윗줄부터 아랫줄로 옮겨붙는다', sound: '치지직, 심지 타는 소리', shake: 0 },
      { from: .7, to: 1.2, name: '예고 끝: 다섯 줄 발사', look: '화차가 한 줄씩 다섯 번 노랗게 번쩍이고, 화약통을 단 화살이 흰 연기 꼬리를 끌며 여섯 발씩 솟구친다. 화차 뒤로 구름무늬 연기가 뿜어 나온다', sound: '슈웅! 다섯 번이 층층이 겹친다', shake: 4 },
      { from: 1.3, to: 2.4, name: '터짐: 소나기 세 물결', look: '1.3초, 1.75초, 2.2초에 열 발씩 길 전체로 쏟아지고, 닿은 곳마다 노란 별이 주황 구름, 먹빛 구름으로 바뀐다', sound: '파바방! 세 번, 북도 함께 둥 둥 둥', shake: 6 },
      { from: 2.4, to: 3, name: '여운', look: '그을린 자국에서 가는 흰 연기 여덟 줄이 피어오르고 금빛 불똥이 꺼진다', sound: '타닥타닥', shake: 0 }
    ],
    parts: ['툰 연기', '바닥 고리', '파편', '큰 실루엣', '화면 반응'],
    three: '화살은 가는 CylinderGeometry(살대), 짧고 굵은 CylinderGeometry(화약통), ConeGeometry(촉)를 하나로 합친 InstancedMesh 30개이고, 출발점과 도착점 사이를 포물선 식으로 옮기며 진행 방향을 보게 돌린다. 흰 연기 꼬리는 화살마다 점 7개짜리 납작한 띠 BufferGeometry를 두고 지난 자리의 좌표로 매 프레임 정점만 고쳐 쓴다. 불꽃은 물방울 모양 PlaneGeometry InstancedMesh 30개다. 폭발은 별, 주황 구름, 먹빛 구름 그림을 한 장에 모아 Sprite 20장이 돌려쓰며 texture.offset으로 그림을 바꾼다. 표적은 바닥에 눕힌 RingGeometry를 적 수만큼, 화차는 상자와 바퀴로 만든 모델 1개를 쓴다. 피해 계산 시각 1.3, 1.75, 2.2초는 그림과 같은 상수를 함께 쓴다.'
  };
  const PUFF = LOBE.slice(0, 5);
  // 벌집 모양 화차. 구멍이 앞쪽 위를 본다
  
function wagon(c, x, y, s, t, calm, fw) {
    c.save(); c.translate(x, y); c.scale(s * fw, s); if (!calm && t > .7 && t < 1.25) c.translate(3.5 * abs(sin((t - .7) * 10 * PI)), 0);
    oval(c, 2, 0, 46, 10, 'rgba(26,33,64,.28)');
    c.beginPath(); c.moveTo(10, -22); c.lineTo(58, -10); ink(c, 14); c.beginPath(); c.moveTo(10, -22); c.lineTo(58, -10); ink(c, 7, WOOD);
    c.save(); c.translate(0, -52); c.rotate(.3); shape(c, [[-34, -40], [36, -40], [36, 30], [-34, 30]], WOOD, 4); c.fillStyle = WOOD3; c.fillRect(-34, -40, 70, 9); c.fillStyle = WOOD2; c.fillRect(28, -31, 8, 61); c.beginPath(); c.rect(-28, -27, 52, 53); fill(c, '#3A2A2A');
    const A = [], B = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const px = i * 8.6 - 23.5, py = r * 10.3 - 21; if (t < .7 + r * .1 + i * .012) A.push([[px - 5, py - 4.2], [px + 3.6, py], [px - 5, py + 4.2]].map(q => [2 * px - q[0], q[1]])); else B.push([px, py, 3]); } batch(c, A, IRON2, 1.6); dots(c, B, INK, 0);
    if (t > .1 && t < .72) { const r = min(4, Math.floor((t - .1) / .122)), i = ((t - .1) / .122 % 1) * 5, px = i * 8.6 - 23.5, py = r * 10.3 - 21; shape(c, starPts(px, py, calm ? 15 : 15 + 4 * sin(t * 50), 6, .45, t * 9), GOLD, 2.8); shape(c, starPts(px, py, 8, 6, .5, t * 9), LEMON, 0); }
    c.restore();
    oval(c, 4, -16, 19, 19, WOOD3, 4); oval(c, 4, -16, 12, 12, WOOD2); c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * PI / 4 + .3; c.moveTo(4 + cos(a) * 14, -16 + sin(a) * 14); c.lineTo(4 - cos(a) * 14, -16 - sin(a) * 14); } ink(c, 4, WOOD3); oval(c, 4, -16, 4.5, 4.5, GOLD, 2); c.restore();
  }

  // ───────────────────────── 6. 사명대사 「얼음 글씨」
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
  { const gap = .12, sum = STROKES.reduce((a, s) => a + s.l + gap, 0); let q = 0; for (const s of STROKES) { s.a = .04 + q / sum * .6; q += s.l; s.b = .04 + q / sum * .6; q += gap; } }
  const cut = (P, k) => { const n = (P.length - 1) * k, i = Math.floor(n), o = P.slice(0, i + 1); if (n > i && i < P.length - 1) o.push([mix(P[i][0], P[i + 1][0], n - i), mix(P[i][1], P[i + 1][1], n - i)]); return o; };
  // 글자 자리: 모든 길을 피해 위아래로 가장 넓게 빈 곳
  function board(e) {
    const Ls = e.lanes && e.lanes.length ? e.lanes : [e.lane], P = []; for (const l of Ls) for (let i = 0; i <= 30; i++) P.push(l(i / 30));
    let best = null; for (const cx of [.5, .4, .6, .3].map(k => k * e.W)) {
      const Y = P.filter(p => abs(p[0] - cx) < 165).map(p => p[1]).sort((a, b) => a - b); let top = 28;
      for (const y of Y.concat(e.H + 50)) { const gap = min(y - 60, e.H - 16) - top, v = gap + (top === 28 && gap > 108 ? 130 : 0); if (!best || v > best.v + 26) best = { gap, top, cx, v }; // 화면 위쪽이 넉넉하면 위쪽을 먼저 고른다
        top = max(top, y + 36); }
    }
    const S = cl(best.gap - 14, 92, 150); return { S, x: best.cx - S * 1.05, y: best.top + max(0, (min(best.gap, 230) - S * 1.05) / 2) };
  }
  const END = 4.2;
  const samyeong = {
    id: 'samyeong', name: '얼음 글씨', owner: '사명대사', pre: .7, dur: 4.9,
    under(c, t, e) {
      const g = outC(seg(t, .68, 1.12)); if (g <= 0 || t > 4.46) return;
      const kc = .5, k0 = mix(kc, .02, g), k1 = mix(kc, .96, g), melt = 1 - inC(seg(t, END, 4.5)), Ls = e.lanes && e.lanes.length > 1 ? e.lanes : [e.lane];
      for (const lane of Ls) {
        const n = 44, A = [], B = [], P = along(lane, k0, k1, n), N = bone(P, () => 1); // 길에 깔리는 들쭉날쭉한 서리
        const edge = (i, s) => { const u = i / (n - 1), end = min(1, min(u, 1 - u) * 9 + .12); return (i % 2 ? 33 : 24 + 5 * R(i + s)) * end * melt; };
        for (let i = 0; i < n; i++) { const a = edge(i, 1), b = edge(i + 1, 60); A.push([P[i][0] + N[i][0] * a, P[i][1] + N[i][1] * a]); B.push([P[i][0] - N[i][0] * b, P[i][1] - N[i][1] * b]); }
        c.beginPath(); poly(c, A.concat(B.reverse())); ink(c, 6, BLUE); fill(c, SKY); c.save(); c.beginPath(); const I = [], J = []; for (let i = 0; i < n; i++) { const w = edge(i, 1) * .66; I.push([P[i][0] + N[i][0] * w, P[i][1] + N[i][1] * w]); J.push([P[i][0] - N[i][0] * w, P[i][1] - N[i][1] * w]); } poly(c, I.concat(J.reverse())); fill(c, FOAM); c.restore();
        c.beginPath(); for (let i = 0; i < 9; i++) { const k = .07 + i * .105; if (k < k0 + .03 || k > k1 - .03) continue; const p = at(lane, k), r = 13 * melt; for (let j = 0; j < 3; j++) { const a = j * PI / 3 + i; c.moveTo(p[0] - cos(a) * r, p[1] - sin(a) * r * .6); c.lineTo(p[0] + cos(a) * r, p[1] + sin(a) * r * .6); } } ink(c, 3.2, '#5CC6EC'); // 눈꽃 무늬
        const F = [], H = []; for (let i = 0; i < 22; i++) { // 길가에 솟는 얼음 송곳
          const k = .05 + (i >> 1) * .083 + (i % 2) * .035, d = abs(k - kc) / .48, z = back(seg(t, .7 + d * .4, .9 + d * .4)) * melt; if (z <= .02) continue; const p = at(lane, k), s = i % 2 ? 1 : -1, x = p[0], y = p[1] + s * 31, h = (24 + 20 * R(i)) * z, w = 9 + 4 * R(i + 5), lean = (R(i + 8) - .5) * 16;
          F.push([[x - w, y], [x + lean, y - h], [x + w, y], [x, y + 5]], [[x + w * .3, y + 2], [x + w * 1.4 + lean, y - h * .58], [x + w * 1.9, y + 1]]); H.push([[x - w * .1, y + 3], [x + lean, y - h], [x + w, y]]);
        } batch(c, F, FOAM, 3); batch(c, H, '#5CC6EC', 0);
      }
    },
    over(c, t, e) {
      const b = board(e), S = b.S, z = t < .7 ? 1 : 1 + .16 * (1 - outC(seg(t, .7, .95))), gone = inC(seg(t, 1.5, 1.95)), cx = b.x + S * 1.05, cy = b.y + S * .5, M = p => [cx + (b.x + p[0] * S - cx) * z, cy + (b.y + p[1] * S - cy) * z];
      if (t < 1.95) {
        const Q = []; let tip = null; for (const [i, s] of STROKES.entries()) { const k = seg(t, s.a, s.b); if (k <= .02) break; const P = cut(s.P, k).map(M); if (P.length < 2) continue; tip = P[P.length - 1]; const hw = S * .058 * (1 - gone * .96); Q.push([P, bone(P, u => hw * (1 + .42 * Math.exp(-u * 7) * (s.o ? .3 : 1) - .16 * sin(u * PI) + .22 * Math.exp(-(1 - u) * 7))), i, s]); }
        const fr = back(seg(t, .7, .95)) * (1 - gone); // 글자가 얼면서 아래로 자라는 고드름
        const ic = [], il = []; if (fr > .02) for (const [P, N, i, s] of Q) if (!s.o && abs(P[P.length - 1][0] - P[0][0]) > S * .3) for (let j = 1; j < 5; j++) { const p = P[Math.round(j * (P.length - 1) / 5)], h = S * (.07 + .08 * R(i * 7 + j)) * fr, w = S * .03; ic.push([[p[0] - w, p[1] + S * .03], [p[0], p[1] + S * .05 + h], [p[0] + w, p[1] + S * .03]]); }
        // 먹 테두리 전부 → 바탕 전부: 이음매가 보이지 않는다
        c.beginPath(); for (const [P, N, i] of Q) strokePath(c, P, N, 0, i, .75); ink(c, 11); for (const p of ic) { c.beginPath(); poly(c, p); ink(c, 6); fill(c, SKY); }
        const cold = t >= .7; for (const [P, N, i] of Q) { c.beginPath(); strokePath(c, P, N, 0, i, .75); fill(c, cold ? SKY : BLUE); }
        for (const [P, N, i, s] of Q) { const m = N[N.length >> 1], d = m[1] > 0 ? -1 : 1; grain(c, P, N, d * .28, cold ? .5 : .2, .02, .98, cold ? WHITE : SKY); if (!cold) grain(c, P, N, -d * .3, .07, .3, .98, SKY); }
        if (t < .72 && tip) { // 커다란 붓
          const u = 1 - outC(seg(t, .64, .72)), T = tip; c.save(); c.translate(T[0], T[1]); c.rotate(.42 + (e.calm ? 0 : .08 * sin(t * 40))); c.scale(u * 1.15, u * 1.15);
          c.beginPath(); c.rect(-9, -168, 18, 116); ink(c, 8); fill(c, WOOD3); c.fillStyle = WOOD; c.fillRect(2, -168, 7, 116); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-28, -20, -19, -46, -12, -54); c.lineTo(12, -54); c.bezierCurveTo(19, -46, 28, -20, 0, 6); c.closePath(); ink(c, 8); fill(c, WHITE); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-24, -14, -20, -26, -19, -30); c.quadraticCurveTo(0, -20, 19, -30); c.bezierCurveTo(20, -26, 24, -14, 0, 6); c.closePath(); fill(c, BLUE); c.beginPath(); c.rect(-13, -66, 26, 14); ink(c, 6); fill(c, GOLD); c.restore();
        }
      }
      const sn = []; if (t > .7 && t < 2.7) for (let i = 0; i < 26; i++) { const q = seg(t, .72 + R(i) * .7, 1.7 + R(i) * .9); if (q <= 0 || q >= 1) continue; sn.push([cx + (R(i + 3) - .5) * S * 2.6 + 12 * sin(q * 8 + i), b.y + S * (.2 + .7 * R(i + 5)) + 130 * q * q, 6 * sin(q * PI) + 1]); } dots(c, sn, WHITE, 2.4); // 글자에서 떨어지는 눈
      const k = seg(t, .7, .98); if (k > 0 && k < 1) { const l = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r0 = S * (.85 + .45 * outC(k)), r1 = r0 + S * .3 * (1 - k); l.push([[cx + cos(a - .05) * r0 * 1.35, cy + sin(a - .05) * r0 * .8], [cx + cos(a) * r1 * 1.35, cy + sin(a) * r1 * .8], [cx + cos(a + .05) * r0 * 1.35, cy + sin(a + .05) * r0 * .8]]); } batch(c, l, WHITE, 3); }
      if (t >= END) { // 땡!
        const n = t - END, A = [], B = []; e.foes.slice(0, 16).forEach((f, j) => { for (let i = 0; i < 9; i++) { const p = fly(f.x + (R(i) - .5) * f.h * .7, f.y - f.h * (.2 + .7 * R(i + j)), n, i * 3 + j * 11, 330, 300, 760), s = (1 - inC(seg(n, .2, .68))) * (.75 + .6 * R(i + 2)) * (f.big ? 1.3 : 1); if (s > .02) (i % 2 ? A : B).push(spin(p[0], p[1], [[-9, 5], [-3, -10], [9, 2]], i * 2 + n * 8, s)); } });
        const Ls = e.lanes && e.lanes.length > 1 ? e.lanes : [e.lane]; for (let i = 0; i < 30; i++) { const q = at(Ls[i % Ls.length], .04 + i * .031), p = fly(q[0], q[1], n, i * 5 + 400, 130, 230, 760), s = (1 - inC(seg(n, .2, .66))) * .9; if (s > .02) (i % 2 ? A : B).push(spin(p[0], p[1], [[-9, 4], [0, -11], [9, 6]], i + n * 7, s)); }
        batch(c, A, FOAM, 2.8); batch(c, B, SKY, 2.8);
        const w = life(t, END, 4.88, .09, .2), q = seg(t, END, 4.65), y = b.y + S * .55; ring(c, cx, y, S * (.7 + .9 * outC(q)), S * (.5 + .55 * outC(q)), 13 * (1 - q), GOLD); if (w) word(c, '땡!', cx, y, 104 * w, GOLD, e.calm ? 0 : -.08 + .05 * sin(n * 30) * (1 - q));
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
    },
    fail: null,
    beats: [
      { from: 0, to: .68, name: '예고: 얼음 쓰기', look: '커다란 붓이 화면 위쪽 빈 곳에 파란 먹으로 "얼음" 두 글자를 한 획씩 쓱쓱 쓴다', sound: '획마다 쓱, 쓱', shake: 0 },
      { from: .7, to: 1.15, name: '터짐: 꽁꽁', look: '글자가 하얗게 얼며 고드름이 자라고, 길 가운데에서 양쪽 끝까지 들쭉날쭉한 하늘색 서리와 얼음 송곳이 번진다', sound: '쩌저적, 얼어붙는 소리', shake: 5 },
      { from: .7, to: 4.2, name: '유지(3.5초)', look: '적은 눈 모자와 고드름이 달린 투명한 얼음 덩이에 갇힌다. 글자는 눈으로 부서져 내리고, 끝나기 0.9초 전부터 얼음에 금이 간다', sound: '작은 종소리, 끝에는 뽀각뽀각', shake: 0 },
      { from: 4.2, to: 4.9, name: '여운: 땡!', look: '커다란 금빛 "땡!" 글자와 함께 얼음이 깨져 세모난 하늘색 조각이 튀고 길의 서리가 녹는다', sound: '땡! 하는 징 소리, 와장창', shake: 5 }
    ],
    parts: ['붓획 띠', '바닥 고리', '파편', '큰 실루엣', '화면 반응'],
    three: '글자는 획 14개마다 납작한 띠 BufferGeometry를 만들어 화면을 보는 평면에 놓고, setDrawRange로 0.6초 동안 차례로 그린다. 검은색으로 조금 굵은 띠를 뒤에 한 벌 더 두면 외곽선이 된다. 길의 서리는 길을 따라 만든 띠에 들쭉날쭉한 서리 그림을 입히고 가운데에서 양쪽으로 그려지는 범위를 넓힌다. 얼음 송곳은 ConeGeometry(4각) InstancedMesh 22개, 적을 가둔 얼음은 모서리를 깎은 상자 1개를 MeshToonMaterial(투명도 0.45, depthWrite 끔)로 적마다 씌운다. 땡 순간에는 얼음 상자를 숨기고 TetrahedronGeometry InstancedMesh 약 100개를 포물선으로 튀긴다.'
  };

  return { yi, eo, na, gwak, gwon, samyeong };
})();
