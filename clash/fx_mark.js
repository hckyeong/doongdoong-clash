// 큰 공격이 지나간 뒤 바닥에 잠깐 남는 흔적. FXM.draw(kind, c, t, a), 길이는 FXM.dur[kind]
//  - 병사 아래(바닥)에 그린다. 넘겨받은 값만으로 그리고, 모양은 seed로 정한다.
//  - 둥근 흔적 a = { x, y, rx, ry, seed, calm, side }, 줄 흔적(foam, gash, hoof) a = { x0, y0, x1, y1, w(반 폭), seed, calm, side }
//  - 0~0.2초에 툭 생기고 마지막 35%에서 옅어지며 줄어든다. 줄 흔적은 먼저 지나간 쪽부터 사라진다.
const FXM = (() => {
  const FOAM = '#F1FCFF', FSH = '#A9E4EF', SKY = '#8CEAF4', DEEP = '#12809B', SOIL = '#B9824A', SOIL2 = '#8E5F38', SOIL3 = '#E2B06C', PIT = '#74492E', LIP = '#FFDDA6', NAVY = '#1A2140';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, round = Math.round;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - (1 - k) ** 3, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const h01 = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const dur = { foam: 1.6, ripple: 1.5, soot: 2.8, goo: 2.4, ice: 2.4, scorch: 2.8, crater: 3, gash: 2.4, hoof: 2.4, crack: 2.6, leaf: 2.6, frost: 2.4 };

  // ---------- 그리기 도우미. L은 [x, y, r] 묶음
  const fill = (c, col, al = 1) => { const g = c.globalAlpha; c.globalAlpha = g * al; c.fillStyle = col; c.fill(); c.globalAlpha = g; };
  const line = (c, w, col, al = 1) => { const g = c.globalAlpha; c.globalAlpha = g * al; c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.globalAlpha = g; };
  const at = (c, x, y, r, s, f) => { if (s <= .02) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); f(); c.restore(); };
  const path = (c, p) => { p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
  const poly = (c, p, col, al, w, ink) => { c.beginPath(); path(c, p); if (w) line(c, w * 2, ink); fill(c, col, al); };
  const dots = (c, L, col, al = 1, dy = 0, sq = .62) => { c.beginPath(); for (const [x, y, r] of L) if (r > .4) { c.moveTo(x + r, y + dy); c.ellipse(x, y + dy, r, r * sq, 0, 0, TAU); } fill(c, col, al); };
  // 뭉글뭉글한 덩어리: 둘레가 크고 작은 혹으로 이어진다
  const lump = (c, x, y, rx, ry, n, id, deep = .16, bulge = 1.22) => { const p = []; for (let i = 0; i < n; i++) { const a = (i + .55 * h01(id + i)) / n * TAU, q = 1 - deep * 2 * h01(id + i * 3 + 1); p.push([a, q]); } c.moveTo(x + cos(p[0][0]) * rx * p[0][1], y + sin(p[0][0]) * ry * p[0][1]); for (let i = 0; i < n; i++) { const [a, q] = p[i], [b0, r] = p[(i + 1) % n], b = b0 + (i === n - 1 ? TAU : 0), m = (a + b) / 2, g = (q + r) / 2 * bulge / cos((b - a) / 2) ** .5; c.quadraticCurveTo(x + cos(m) * rx * g, y + sin(m) * ry * g, x + cos(b) * rx * r, y + sin(b) * ry * r); } c.closePath(); };
  // 양 끝이 가늘어지는 고리 조각
  const arc = (c, rx, ry, a0, a1, w) => { const N = 12; for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N); c[i ? 'lineTo' : 'moveTo'](cos(a) * rx, sin(a) * ry); } for (let i = N; i >= 0; i--) { const a = lerp(a0, a1, i / N), g = w * sin(i / N * PI); c.lineTo(cos(a) * (rx - g), sin(a) * (ry - g * .62)); } c.closePath(); };
  // 각진 조각
  const shard = (r, id, n = 5, sq = .6) => Array.from({ length: n }, (_, i) => { const a = (i + .5 * h01(id + i)) / n * TAU, q = r * (.72 + .4 * h01(id + i * 2 + 9)); return [cos(a) * q, sin(a) * q * sq]; });
  // 둘레로 떨어져 나간 알갱이: 멀수록 작다
  const spray = (rx, ry, n, id, r, k, side = 0) => Array.from({ length: n }, (_, i) => { const a = (i + h01(id + i)) / n * TAU, f = h01(id + i * 5 + 2), d = (1 + .34 * f) * k; return [cos(a) * rx * d + side * rx * .1 * f, sin(a) * ry * d, r * (1.15 - .8 * f)]; });
  // 흙덩이: 어두운 면 위에 밝은 면
  const clods = (c, L, k = 1) => { const M = L.map(([x, y, r]) => [x, y, r * k]); dots(c, M, SOIL2, .9, 1.5, .8); dots(c, M.map(([x, y, r]) => [x - r * .1, y - r * .2, r * .78]), SOIL3, 1, 0, .72); };

  // ---------- 둥근 흔적: (c, t, a, s) s = { k 생김, v 남음(1→0), T 흔들림 시계, D 길이 }. 가운데가 0,0
  const R = {
    ripple(c, t, { rx, ry, seed: S }, { v }) {
      const g = out(seg(t, 0, dur.ripple));
      c.beginPath(); lump(c, 0, 0, rx * .5, ry * .5, 9, S); fill(c, DEEP, .3 * (1 - g));
      for (const [b, e, w, al, j] of [[.3, .66, 7, .95, 0], [.62, 1.06, 5.5, .75, 1]]) { const q = lerp(b, e, g), W = w * (1 - .55 * g), o = h01(S + j) * TAU; for (const dy of [3, 0]) { c.save(); c.translate(0, dy); c.beginPath(); for (let i = 0; i < 3; i++) { const a = o + i * TAU / 3 + .3 * h01(S + i + j * 4); arc(c, rx * q, ry * q, a, a + 1.35 + .5 * h01(S + i + 7), W); } fill(c, dy ? DEEP : j ? SKY : FOAM, dy ? .45 : al); c.restore(); } }
      const L = spray(rx, ry, 11, S + 20, 6, .62 + .32 * g).map((p, i) => [p[0], p[1], p[2] * (1 - seg(t, .5 + .5 * h01(S + i), 1 + .5 * h01(S + i)))]); dots(c, L, FSH, 1, 1.6, .75); dots(c, L, FOAM, 1, 0, .7);
    },
    soot(c, t, { rx, ry, seed: S, side }, { k, T, v }) {
      const sw = 1 + .025 * sin(T * 2.2); c.beginPath(); lump(c, 0, 0, rx * .92 * sw, ry * .9 / sw, 11, S); fill(c, '#14405F', .3); c.beginPath(); lump(c, -side * rx * .08, -ry * .06, rx * .58, ry * .54, 9, S + 30); fill(c, '#1B2A4A', .32);
      dots(c, spray(rx, ry, 9, S + 50, 5.5, .98), '#14405F', .4);
      const n = rx > 62 ? 4 : 3; for (let i = 0; i < n; i++) { const a = (i + .2 + .6 * h01(S + i + 60)) / n * TAU, d = .5 + .2 * h01(S + i + 70), l = cl(rx * .2, 11, 19) * (.8 + .5 * h01(S + i + 80)), b = sin(T * 3 + i * 2.1), h = 4.6;
        at(c, cos(a) * rx * d * (1 + .1 * out(seg(t, 0, 2))), sin(a) * ry * d + b * 1.8, (h01(S + i + 90) - .5) * 1.5 + b * .06, k, () => { c.beginPath(); c.ellipse(0, 5, l * 1.18, 6.5, 0, 0, TAU); fill(c, FSH, .5); poly(c, [[-l, -h], [l * .8, -h], [l * 1.05, -h * .2], [l * .72, h * .2], [l * .95, h], [-l * .8, h], [-l * 1.08, h * .3], [-l * .74, -h * .2]], '#8A6248', 1, 1.6, '#4A3A48'); poly(c, [[-l * .92, -h], [l * .76, -h], [l * .86, -h * .2], [-l * .72, -h * .1]], '#B58A62', 1); }); }
    },
    goo(c, t, { rx, ry, seed: S, side }, { v, T }) {
      const sag = out(seg(t, .15, 1.6)), n = 9, m = lerp(.55, 1, v), B = [[0, 0, .56, .56, n, S]]; for (let i = 0; i < 4; i++) { const a = (i + .5 * h01(S + i)) / 4 * TAU + .4, d = .52 + .12 * sag; B.push([cos(a) * rx * d, sin(a) * ry * d + 2 * sag, .25 + .1 * h01(S + i + 5), .3, 6, S + i * 9]); }
      const all = (dy, q) => { c.beginPath(); for (const [x, y, w, h, N, id] of B) lump(c, x, y + dy, rx * w * q * m, ry * h * q * m, N, id, .1, 1.16); };
      all(6, 1.1); fill(c, DEEP, .4); all(4, 1); fill(c, '#A9CBD3'); all(0, .97); fill(c, '#DDEBEB');
      // 늘어진 실과 떨어진 덩이
      c.beginPath(); for (let i = 1; i < 5; i++) { const [x, y] = B[i]; c.moveTo(x, y + 2); c.quadraticCurveTo(x * 1.25, y + 8 + 5 * sag, x * 1.52, y * 1.3 + 3 * sag); } line(c, 3.6 * (1 - .5 * sag) * m, '#D6E5E5'); const L = B.slice(1).map(([x, y], i) => [x * 1.55, y * 1.34 + 3 * sag, (4 + 3 * h01(S + i)) * m]); dots(c, L, '#A9CBD3', 1, 2, .7); dots(c, L, '#DDEBEB');
      c.beginPath(); c.ellipse(-rx * .16, -ry * .2, rx * .17 * m, ry * .08 * m, -.12, 0, TAU); fill(c, '#fff', .8);
    },
    ice(c, t, { rx, ry, seed: S }, { k, v, T }) {
      poly(c, shard(rx * .9, S, 9, ry / rx), SKY, .3); poly(c, shard(rx * .62, S + 20, 8, ry / rx), '#C9F2F8', .32);
      for (let i = 0; i < 6; i++) { const a = (i + .6 * h01(S + i + 30)) / 6 * TAU, d = i ? .5 + .28 * h01(S + i + 40) : .08, r = cl(rx * .2, 11, 19) * (i ? .55 + .55 * h01(S + i + 50) : 1.15) * lerp(.4, 1, v), p = shard(r, S + i * 11, 5, .62), y = sin(a) * ry * d + sin(T * 2.4 + i * 1.7) * 1.3, h = r * .34;
        at(c, cos(a) * rx * d, y, 0, k, () => { const q = p.map(([X, Y]) => [X, Y + h]); c.beginPath(); path(c, q); path(c, p); line(c, 3, '#2F87A3'); c.beginPath(); path(c, q); fill(c, '#66BCD3'); poly(c, p, '#BFE9F3'); poly(c, [p[2], p[3], p[4], [0, 0]], '#E8FAFE'); }); }
      dots(c, spray(rx, ry, 8, S + 90, 3.6, .86), '#DDF7FB', .85);
    },
    scorch(c, t, { rx, ry, seed: S, side }, { v }) {
      c.beginPath(); lump(c, 0, 0, rx * .94, ry * .94, 12, S); fill(c, '#7A4B35', .34); c.beginPath(); lump(c, side * rx * .05, 0, rx * .68, ry * .66, 10, S + 30); fill(c, '#4E3237', .42); c.beginPath(); lump(c, side * rx * .08, -ry * .04, rx * .4, ry * .38, 8, S + 60); fill(c, '#33283A', .42);
      dots(c, spray(rx, ry, 11, S + 80, 6.5, 1), '#6B4236', .42);
      // 불씨: 자리마다 다른 때에 주황 → 벽돌색 → 재로 식는다
      for (let i = 0; i < 6; i++) { const q = seg(t, .15 + .3 * h01(S + i), 1.1 + .9 * h01(S + i + 5)), a = i * 2.4 + S, d = .1 + .055 * i, r = cl(rx * .085, 4, 8) * (1.15 - .13 * i) * (1 - .45 * q); if (q >= 1) continue; const L = [[cos(a) * rx * d + side * rx * .08, sin(a) * ry * d, r]]; dots(c, L, q < .55 ? '#D9541E' : '#9C4430', (1 - q) ** .5, 0, .72); if (q < .6) dots(c, L.map(p => [p[0], p[1] - .5, r * .58 * (1 - q)]), '#FFB04A', 1, 0, .72); }
    },
    crater(c, t, { rx, ry, seed: S, side }) {
      c.beginPath(); lump(c, 0, ry * .04, rx * .92, ry * .92, 12, S); fill(c, SOIL, .42); c.beginPath(); lump(c, 0, -ry * .02, rx * .72, ry * .72, 11, S + 20, .1); fill(c, SOIL3);
      c.beginPath(); lump(c, 0, 0, rx * .58, ry * .56, 10, S + 40, .08, 1.14); fill(c, SOIL); c.save(); c.clip(); c.beginPath(); lump(c, 0, -ry * .15, rx * .55, ry * .48, 9, S + 40, .08, 1.14); fill(c, SOIL2); c.beginPath(); lump(c, side * rx * .04, -ry * .2, rx * .38, ry * .3, 8, S + 60, .1); fill(c, PIT, .85); c.restore();
      const g = out(seg(t, 0, .26)), L = spray(rx * .8, ry * .82, 13, S + 70, cl(rx * .1, 5, 10), .55 + .4 * g, side); L.sort((p, q) => p[1] - q[1]); clods(c, L);
    },
    crack(c, t, { rx, ry, seed: S }, { v }) {
      const N = 8, g = out(seg(t, 0, .2)), M = [], Y = ry / rx, W = cl(rx * .075, 4, 8) * lerp(.35, 1, v); for (let i = 0; i <= N; i++) { const q = i / N * 2 - 1; M.push([q * rx * .95, (i % 2 ? 1 : -1) * ry * (.12 + .2 * h01(S + i)) * (1 - q * q * .5) + q * ry * .25 * (h01(S + 40) - .5)]); }
      const B = [[M, W]]; for (const [i, d] of [[1, -1], [3, 1], [4, -1], [5, 1], [6, -1]]) { const [x, y] = M[i], l = rx * (.34 + .3 * h01(S + i + 9)), e = (x < 0 ? -1 : 1) * (.35 + .5 * h01(S + i + 12)); B.push([[[x, y], [x + l * e * .5, y + d * l * .34 * Y * 1.6], [x + l * e * .42, y + d * l * .52 * Y * 1.6], [x + l * e * 1.1, y + d * l * .98 * Y * 1.6]], W * .72, 1]); }
      // 끝으로 갈수록 뾰족해지는 갈라진 틈
      const slit = (p, w, br, dy) => { const n = p.length - 1, U = [], D = []; p.forEach(([x, y], i) => { const h = w * (br ? 1 - i / n : sin(PI * (i / n))) * (i % 2 ? .8 : 1.1) * .8; U.push([x + (i % 2 ? 1.5 : -1.5), y - h + dy]); D.unshift([x + (i % 2 ? -1.5 : 1.5), y + h + dy]); }); path(c, [...U, ...D]); };
      c.beginPath(); lump(c, 0, 0, rx * .74, ry * .66, 10, S + 5); fill(c, SOIL, .2);
      for (const [dy, col, m, al] of [[2.6, LIP, 1.15, .9], [0, SOIL2, 1.1, 1], [-.6, PIT, .55, 1]]) { c.beginPath(); for (const [p, w, br] of B) slit(p.map(q => [q[0] * g, q[1] * g]), w * m, br, dy); fill(c, col, al); }
      clods(c, spray(rx * .62, ry * .7, 7, S + 70, 5, .5 + .3 * g));
    },
    leaf(c, t, { rx, ry, seed: S, side }, { k, v, T }) {
      const n = cl(round(rx / 8), 6, 11), G = 'rgba(122,74,34,.28)', INK = '#8A5A2A'; for (let i = 0; i < n + 5; i++) { const lf = i < n, a = i * 2.4 + h01(S + i), d = ((i + .7) / (n + 5)) ** .5 * .95, f = out(seg(t, .02 * (i % 5), .24 + .02 * (i % 5))), x = cos(a) * rx * d * (.6 + .4 * f) + side * 5 * v, y = sin(a) * ry * d * (.6 + .4 * f), r = (lf ? cl(rx * .17, 9, 15) * (.75 + .45 * h01(S + i + 9)) : 3.6) * lerp(.35, 1, v), o = h01(S + i + 20) * TAU, z = -11 * sin(PI * seg(t, 0, .3 + .02 * (i % 5)));
        c.beginPath(); c.ellipse(x, y + 3, r * .9, r * .36, 0, 0, TAU); c.fillStyle = G; c.fill();
        c.save(); c.translate(x, y + z); c.scale(1, .66); c.rotate(o + .05 * sin(T * 2 + i)); if (!lf) { poly(c, shard(r * 1.2, S + i, 4, .8), i % 2 ? '#D9A03C' : '#B97E2C'); c.restore(); continue; }
        const L = s => { c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r * .4, -r * .66 * s, r * .4, -r * .56 * s, r * 1.15, 0); }; L(1); c.bezierCurveTo(r * .4, r * .56, -r * .4, r * .66, -r, 0); line(c, 3.4, INK); fill(c, i % 3 ? '#DFA63E' : '#C98F33'); L(1); c.closePath(); fill(c, i % 3 ? '#F7CF6A' : '#E3B04C'); c.beginPath(); c.moveTo(-r * 1.4, 0); c.lineTo(r * .7, 0); line(c, 1.5, INK); c.restore(); }
    },
    frost(c, t, { rx, ry, seed: S, side }, { k, v }) {
      const g = out(seg(t, 0, .7)); c.beginPath(); lump(c, side * rx * .1, ry * .08, rx * (.7 + .2 * g), ry * (.7 + .2 * g), 11, S, .2); fill(c, '#3A3F5C', .2); c.beginPath(); lump(c, side * rx * .16, ry * .12, rx * (.44 + .16 * g), ry * (.44 + .16 * g), 9, S + 30, .2); fill(c, NAVY, .26); dots(c, spray(rx, ry, 9, S + 50, 5.5, .95, side), '#3A3F5C', .4);
      poly(c, shard(rx * .66, S + 60, 9, ry / rx), '#D5E9EC', .62);
      // 눈꽃처럼 뻗은 각진 서리 가지
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i + .5 * h01(S + i + 70)) / 6 * TAU, l = .5 + .34 * h01(S + i + 80), P = (q, b = 0) => [cos(a + b) * rx * l * q, sin(a + b) * ry * l * q]; c.moveTo(...P(.15)); c.lineTo(...P(1)); for (const b of [.3, -.3]) { c.moveTo(...P(.55)); c.lineTo(...P(.86, b)); } } line(c, 4, '#8FB4C4', .6); line(c, 1.8, '#E6F3F5', .9);
      for (let i = 0; i < 5; i++) { const a = (i + .5 + .5 * h01(S + i + 90)) / 5 * TAU, d = .58 + .22 * h01(S + i + 95), r = cl(rx * .12, 7, 12) * (.7 + .5 * h01(S + i)) * lerp(.4, 1, v); at(c, cos(a) * rx * d, sin(a) * ry * d, 0, k, () => { const p = [[-r * .6, 0], [-r * .15, -r * 1.05], [r * .5, -r * .3], [r * .62, r * .25], [0, r * .45]]; poly(c, p, '#A9CDD9', 1, 1.3, '#5E8296'); poly(c, [p[0], p[1], [0, r * .4]], '#EAF6F8'); }); }
    },
  };

  // ---------- 줄 흔적: 시작이 0,0이고 오른쪽(+x)으로 D만큼. far(q) = 자리 q의 남은 정도, 먼저 지나간 쪽부터 준다
  const Z = {
    foam(c, t, { w, seed: S, D, far, near }, { T }) {
      const N = 10, P = []; for (let i = 0; i <= N; i++) { const q = i / N; P.push([q * D, w * .78 * sin(PI * min(1, .12 + q * .62)) * near(q) * far(q)]); } c.beginPath(); path(c, [...P.map(([x, y]) => [x, -y]), ...P.reverse()]); fill(c, DEEP, .26);
      // 양옆 하늘색 두 줄: 끊어지고 양 끝이 가늘다
      c.beginPath(); for (const s of [-1, 1]) { const n = max(2, round(D / 95)); for (let i = 0; i < n; i++) { const a = (i + .12 + .2 * h01(S + i + s)) / n, b = (i + .88 + .12 * h01(S + i * 3 + s)) / n, m = (a + b) / 2, Y = q => s * w * (.98 - .24 * q + .1 * t) + 2.2 * sin(q * D * .06 + T * 2.4 + s), th = 3.6 * far(m) * near(m); if (th < .4) continue; c.moveTo(a * D, Y(a)); c.quadraticCurveTo(m * D, Y(m) - th, b * D, Y(b)); c.quadraticCurveTo(m * D, Y(m) + th, a * D, Y(a)); } } fill(c, SKY, .9);
      // 거품 덩어리: 앞머리가 크고 꼬리는 잘게 흩어진다
      const n = cl(round(D / 12), 6, 34), L = [], M = []; for (let i = 0; i < n; i++) { const q = (i + .5) / n, g = near(q) * (1 - seg(1 - far(q), .25 * h01(S + i), .55 + .45 * h01(S + i + 3))), s = i % 2 ? 1 : -1, y = s * w * (.04 + .34 * h01(S + i + 5) ** 1.5) * (1 + .3 * t), r = min(w * .36, 12) * (.3 + .7 * q) * (.4 + .85 * h01(S + i + 7)) * g; L.push([q * D, y, r], [q * D - r * 1.3, y + s * r * .2, r * .74], [q * D + r * 1.1, y - s * r * .2, r * .6], [q * D - r * 2.2, y + s * r * .1, r * .4]); M.push([q * D - 8 - 12 * h01(S + i), y + s * (r + 5 + 6 * h01(S + i + 9)), 2.6 * g * (.5 + h01(S + i + 2))]); }
      dots(c, L, FSH, 1, 2.6, .74); dots(c, L, FOAM, 1, 0, .7); dots(c, M, FOAM, .85, 0, .8);
    },
    gash(c, t, { w, seed: S, D, far, near }, { v }) {
      const N = max(6, round(D / 26)), H = min(w * .38, 10), U = [], Q = []; for (let i = 0; i <= N; i++) { const q = i / N, h = H * sin(PI * q ** .8) ** .7 * near(q) * far(q); U.push([q * D, h * (.8 + .4 * h01(S + i)), h * (.8 + .4 * h01(S + i + 30))]); } const G = (m, dy) => { c.beginPath(); path(c, [...U.map(([x, a]) => [x, -a * m + dy]), ...U.map(([x, , b]) => [x, b * m + dy]).reverse()]); };
      c.beginPath(); path(c, [...U.map(([x, a], i) => [x, -a * 1.75 - 1]), ...U.map(([x, , b]) => [x, b * 1.9 + 1]).reverse()]); fill(c, SOIL, .3); G(1.12, 2.6); fill(c, LIP); G(1, 0); fill(c, '#A06E42'); G(.5, -1); fill(c, SOIL2);
      // 곁에 스친 얕은 줄 둘
      c.beginPath(); for (const [s, a, b] of [[-1, .16, .52], [1, .46, .86]]) { const m = (a + b) / 2, k = near(m) * far(m), y = s * (H * 1.5 + 5); c.moveTo(a * D, y); c.quadraticCurveTo(m * D, y - 2.8 * k, b * D, y - s * 2); c.quadraticCurveTo(m * D, y + 2.8 * k, a * D, y); } fill(c, SOIL2, .6);
      const n = cl(round(D / 30), 4, 14), L = []; for (let i = 0; i < n; i++) { const q = (i + .2 + .6 * h01(S + i + 50)) / n, s = h01(S + i + 55) > .5 ? 1 : -1; L.push([q * D, s * (H * 1.25 + 9 * h01(S + i + 60)), (2.6 + 3.6 * h01(S + i + 65)) * near(q) * far(q)]); } clods(c, L);
    },
    hoof(c, t, { w, seed: S, D, far, near }) {
      const n = cl(round(D / 27), 3, 18), r = cl(w * .3, 6, 10), L = []; c.beginPath(); path(c, [[0, 0], [D * .2, -w * .5], [D * .85, -w * .42], [D, 0], [D * .85, w * .42], [D * .2, w * .5]]); fill(c, SOIL3, .34 * far(.5));
      for (let i = 0; i < n; i++) { const q = (i + .5) / n, s = i % 2 ? 1 : -1, k = near(q) * lerp(.5, 1, far(q)), y = s * w * (.3 + .08 * h01(S + i)); c.save(); c.globalAlpha *= far(q); at(c, q * D, y, (h01(S + i + 4) - .5) * .3, k, () => { for (const [dy, col, al] of [[2, LIP, .7], [0, SOIL2, .8]]) { c.beginPath(); c.moveTo(-r * .8, -r * .52 + dy); c.bezierCurveTo(r * 1.3, -r * .95 + dy, r * 1.3, r * .95 + dy, -r * .8, r * .52 + dy); line(c, r * .52, col, al); } }); c.restore();
        if (i % 2 === 0 || n < 6) for (const e of [-1, 1]) { const u = seg(t, .16 * q, 1.1 + .5 * h01(S + i + e)), g = sin(PI * min(1, .3 + u * .7)) * (1 - u * .3), R = 8.5 * (.7 + .5 * h01(S + i + 8 + e)) * near(q) * (u < 1 ? g : 0), x = q * D - 8 - 16 * out(u), Y = e * w * (.78 + .35 * out(u)); L.push([x, Y, R], [x - R, Y + 1, R * .7], [x + R * .9, Y + 1.5, R * .55]); } }
      dots(c, L, '#D9A265', .75, 2.4, .72); dots(c, L, '#FBE0B0', .9, 0, .68);
    },
  };

  return {
    dur,
    draw(kind, c, t, a) {
      const D = dur[kind]; if (!D || t < 0 || t >= D) return; const pop = seg(t, 0, .2), v = 1 - io(seg(t, D * .65, D)), s = { v, D, T: a.calm ? 0 : t, k: a.calm ? out(pop) : back(pop) }, seed = (a.seed || 0) % 997, side = a.side || 1; c.save();
      if (Z[kind]) {
        const dx = a.x1 - a.x0, dy = a.y1 - a.y0, len = Math.hypot(dx, dy); if (len > 8) {
          c.translate(a.x0, a.y0); c.rotate(Math.atan2(dy, dx)); if (dx < 0) c.scale(1, -1);   // 왼쪽으로 가도 밝은 면이 위로 온다
          c.globalAlpha *= min(1, v * 1.6); Z[kind](c, t, { ...a, w: a.w || 24, seed, side, D: len, near: q => out(seg(t, .13 * q, .07 + .13 * q)), far: q => 1 - io(seg(t, D * (.65 + .17 * q), D * (.83 + .17 * q))) }, s); }
      } else if (s.k > .02) { const rx = a.rx || 60, m = s.k * (.9 + .1 * v); c.translate(a.x, a.y); c.scale(m, m); c.globalAlpha *= v; R[kind](c, t, { ...a, rx, ry: a.ry || rx * .45, seed, side }, { ...s, k: 1 }); }
      c.restore();
    },
  };
})();
