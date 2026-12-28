// 새 일본 바다 장수의 스킬 이펙트: 구루시마(먹물·소용돌이), 시마즈(털실 공·고양이 일곱 마리), 가메이(등딱지·물기둥)
//  - 모두 넘겨받은 값만으로 그린다. t=0이 예고 시작이다. 값이 없으면 그 부분만 넘어간다.
//  - 배를 옮기고 돌리고 띄우는 것은 화면 코드가 한다. mark는 배 하나 위의 표시, fail은 막혔을 때다.
const FXJS2 = (() => {
  const INK = '#1A2140', RED = '#E44036', RED2 = '#A9242C', RED3 = '#FF7F6E', ORG = '#FF8A2C', GOLD = '#FFC42E', GOLD2 = '#C98412', LGOLD = '#FFE58A', CREAM = '#FFFBF0', FOAM = '#E9FBFF', SKY = '#8CEAF4', SEA = '#2CC0F2', SEA2 = '#1B93D0', DEEP = '#12639F',
    OCT = '#EE6350', OCT2 = '#B7382F', OCT3 = '#FF9E8C', GOO = '#2B2350', GOO2 = '#463987', GOO3 = '#A996F2', SH = '#6A3CA6', SH2 = '#4A2580', SH3 = '#8E60CC', SH4 = '#E6D2FF', PINK = '#FF8FA3';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, abs, max, min, hypot, atan2 } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2;
  const boing = (t, f = 16, d = 5) => t <= 0 ? 0 : Math.exp(-t * d) * sin(t * f);
  const h01 = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- 그리기 도우미
  const at = (c, x, y, r, sx, sy, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx || .001, sy || .001); f(); c.restore(); };
  const ink = (c, w = 3, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const poly = (c, p, fill, w = 3) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const oval = (c, x, y, rx, ry, fill, w = 3, r = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, .1), max(ry, .1), r, 0, TAU); if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const star = (c, x, y, R, r, n, rot, fill, w = 3) => { if (R < 2) return; const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r : R; p.push([x + cos(a) * q, y + sin(a) * q]); } poly(c, p, fill, w); };
  const ring = (c, x, y, rx, ry, w, col, e = 3) => { if (rx < 2 || w < .6) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + e * 2); ink(c, w, col); };
  const line = (c, P, w, col, e = 2.6) => { if (P.length < 2 || w < .5) return; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (e) ink(c, w + e * 2); ink(c, w, col); };
  const dots = (c, L, fill, w, dx = 0, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + dx * r + r * s, y + dy * r); c.arc(x + dx * r, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const puff = (c, L, a = '#fff', b = SKY, w = 3) => { if (!L.length) return; dots(c, L, b, w); dots(c, L, a, 0, -.08, -.17, .82); };
  const drop = (c, x, y, r, rot, a, hi = '#fff') => r < 1.8 ? 0 : at(c, x, y, rot, 1, 1, () => { c.beginPath(); c.arc(0, 0, r, -PI / 2, PI / 2); c.quadraticCurveTo(-r, r, -r * 2.3, 0); c.quadraticCurveTo(-r, -r, 0, -r); c.closePath(); ink(c, 4.4); c.fillStyle = a; c.fill(); oval(c, r * .1, -r * .3, r * .32, r * .26, hi, 0); });
  const pts = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const wave = (c, x, y, rx, ry, w) => { if (rx < 4 || w < 1) return; const go = (d, W, col) => { c.beginPath(); c.ellipse(x, y - d, rx, ry, 0, 0, TAU); ink(c, W, col); }; go(0, w + min(6, w * .6), INK); go(0, w, SEA); go(w * .16, w * .56, SKY); go(w * .28, w * .24, FOAM); };
  // 끝이 뾰족한 초승달 붓획: 가운데가 (0, 0), 길이 l, 두께 w, 휜 정도 b
  const moon = (c, x, y, l, w, b, rot, fill, e = 2.6) => { if (l < 4 || w < .8) return; at(c, x, y, rot, 1, 1, () => { c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, -b - w, l / 2, 0); c.quadraticCurveTo(0, -b + w, -l / 2, 0); c.closePath(); if (e) ink(c, e * 2); c.fillStyle = fill; c.fill(); }); };
  // 타원 위를 도는 끝이 뾰족한 띠
  const swoosh = (c, x, y, rx, ry, a0, a1, w, fill, e = 2.4) => { if (w < .8 || rx < 4) return; const N = 12, p = []; for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N); p.push([x + cos(a) * rx, y + sin(a) * ry]); } for (let i = N; i >= 0; i--) { const a = lerp(a0, a1, i / N), g = w * sin(i / N * PI); p.push([x + cos(a) * (rx - g), y + sin(a) * (ry - g * .7)]); } poly(c, p, fill, e); };
  // 물방울이 사방으로 튄다. u 0→1
  const spray = (c, x, y, R, H, u, n, r, id = 0, col = SKY, up = 0) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = i * TAU / n + h01(id + i) * .6, d = R * (.55 + .5 * h01(id + i + 3)), h = H * (.6 + .6 * h01(id + i + 7)), P = v => [x + cos(a) * d * (.45 + .8 * out(v)), y - up + sin(a) * d * .42 * (.45 + .8 * out(v)) - h * 4 * v * (1 - v) + up * v * v], p = P(u), q = P(u + .02); drop(c, p[0], p[1], r * (.7 + .5 * h01(id + i + 9)) * min(1, u * 7) * (1 - inn(u)), atan2(q[1] - p[1], q[0] - p[0]), i % 3 || col !== SKY ? col : FOAM, col === SKY ? '#fff' : GOO3); } };
  // 먹물 덩어리: 하얀 거품 테 → 먹색 → 밝은 면 → 반짝
  const goo = (c, L, w = 3, rim = 0) => { if (rim) dots(c, L.map(([x, y, r]) => [x, y, r > 1 ? r + rim : 0]), FOAM, w); dots(c, L, GOO, rim ? 0 : w); dots(c, L, GOO2, 0, -.12, -.2, .7); for (const [x, y, r] of L) if (r > 9) oval(c, x - r * .3, y - r * .42, r * .2, r * .12, GOO3, 0, -.5); };
  // 어지러운 눈 / 감은 눈
  const curl = (c, x, y, r, a, w = 2.4) => { c.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14, b = a + q * 9; c[i ? 'lineTo' : 'moveTo'](x + cos(b) * r * q, y + sin(b) * r * q); } ink(c, w); };
  const bossOf = e => e.boss || (e.from ? { x: e.from[0], y: e.from[1], h: 200 } : null);

  // ---------- 위험한 자리
  const beatOf = (t, pre, e) => e.calm ? 0 : seg(t, pre - .4, pre) * .5 * (1 + sin(t * 46));
  const zone = (c, x, y, rx, ry, k, b, mid) => { const X = rx * k, Y = ry * k; if (k < .05) return; c.beginPath(); c.ellipse(x, y, X, Y, 0, 0, TAU); c.fillStyle = `rgba(240,56,40,${.62 + .14 * b})`; c.fill(); if (mid) { c.save(); c.clip(); mid(X, Y); c.restore(); } ring(c, x, y, X, Y, 5.5 + b * 2.5, b > .5 ? LGOLD : ORG, 2.8); };
  // 앞으로 뻗는 줄: 왼쪽부터 자라고, 안에 스킬마다 다른 무늬(mid)와 앞으로 흐르는 화살 표시
  const lane = (c, t, e, pre, mid) => { const f = e.from, g = e.to; if (!f || !g || t >= pre + .1) return; const h = e.half || e.ry || 40, L = hypot(g[0] - f[0], g[1] - f[1]), k = out(seg(t, .05, .45)), b = beatOf(t, pre, e), W = L * k; if (W < 8) return;
    c.save(); c.globalAlpha *= 1 - seg(t, pre, pre + .1); at(c, f[0], f[1], atan2(g[1] - f[1], g[0] - f[0]), 1, 1, () => { const r = min(h * .7, W / 2), p = () => { c.beginPath(); c.moveTo(r, -h); c.lineTo(W - r, -h); c.quadraticCurveTo(W + r * .5, -h, W + r * .5, 0); c.quadraticCurveTo(W + r * .5, h, W - r, h); c.lineTo(r, h); c.quadraticCurveTo(-r * .3, h, -r * .3, 0); c.quadraticCurveTo(-r * .3, -h, r, -h); c.closePath(); };
      p(); ink(c, 11 + b * 3); ink(c, 5.5 + b * 2.5, b > .5 ? LGOLD : ORG); c.save(); c.clip(); c.fillStyle = `rgba(240,56,40,${.62 + .14 * b})`; c.fillRect(-h, -h, L + h * 3, h * 2); mid && mid(L, h, k); c.restore();
      for (let i = 0; i < 4; i++) { const u = ((e.calm ? 0 : t * .55) + i / 4) % 1, x = L * lerp(.06, .97, u); if (x > W) continue; const s = min(1, 6 * u, 6 * (1 - u)) * min(1, h / 34); at(c, x, 0, 0, s, s, () => poly(c, [[-13, -15], [2, -15], [15, 0], [2, 15], [-13, 15], [0, 0]], CREAM, 3)); } }); c.restore(); };

  // =====================================================================
  // 문어: 발밑이 (0, 0), 머리 꼭대기 약 -78. p 볼 부푼 정도, eye 'dot' 'shut' 'dizzy' 'wide', o 입 내민 정도, w 다리 흔들림 시계
  const leg = (c, P, w, a = OCT) => { line(c, P, w, a, 2.8); };
  const octo = (c, x, y, s, r, { p = 0, eye = 'dot', o = 0, w = 0, up = 0 } = {}, sq = 1) => at(c, x, y, r, s / sq, s * sq, () => {
    for (const d of [-1, 1]) for (const i of [2, 1, 0]) { const q = i / 2, k = sin(w * 6 + i * 1.4 + d) * .16, a0 = lerp(.5, -.05, q) - up * (.5 + q * .7) + k, R = 24 + 7 * q; leg(c, pts(9, u => { const b = a0 - u * u * 3.4 * (.6 + .4 * q), m = u < .55 ? u / .55 : 1, X = cos(a0) * R * m + (u > .55 ? cos(b) * 9 * (u - .55) * 2 : 0), Y = sin(a0) * R * m + (u > .55 ? sin(b) * 9 * (u - .55) * 2 : 0); return [d * (14 + i * 3 + X), -9 + Y * .8]; }), 11 - i * 1.4, i % 2 ? OCT2 : OCT); }
    const cap = () => { c.beginPath(); c.moveTo(-27, -8); c.bezierCurveTo(-50 - p * 6, -34, -40, -80, 0, -80); c.bezierCurveTo(40, -80, 50 + p * 6, -34, 27, -8); c.quadraticCurveTo(0, 4, -27, -8); c.closePath(); };
    cap(); ink(c, 7); c.fillStyle = OCT2; c.fill(); c.save(); c.clip(); c.translate(-6, -6); cap(); c.fillStyle = OCT; c.fill(); oval(c, -14, -58, 13, 8, OCT3, 0, -.5); oval(c, 14, -68, 4, 3, OCT3, 0); c.restore();
    for (const d of [-1, 1]) { const R = 7 + 15 * p, X = 6 + d * (22 + 12 * p); if (p > .05) { oval(c, X, -19, R * 1.05, R, OCT, 3); oval(c, X - R * .2, -19 - R * .25, R * .6, R * .5, OCT3, 0); } oval(c, X, -18, R * .42, R * .3, PINK, 0); }
    for (const d of [-1, 1]) { const X = 6 + d * 12, Y = -36; if (eye === 'dot') { oval(c, X, Y, 8.4, 9, GOLD, 2.4); oval(c, X + 1, Y, 4.6, 5.4, INK, 0); oval(c, X - .4, Y - 2.2, 1.6, 1.8, '#fff', 0); } else if (eye === 'dizzy') { oval(c, X, Y, 9, 9, '#fff', 2); curl(c, X, Y, 7, w * 9 * d); } else if (eye === 'wide') { oval(c, X, Y, 9.5, 10.5, GOLD, 2.4); oval(c, X, Y, 2.8, 3.2, INK, 0); } else { c.beginPath(); c.moveTo(X - d * -6, Y - 5); c.lineTo(X - d * 3, Y); c.lineTo(X - d * -6, Y + 5); ink(c, 3.6); } }
    const m = 5 + 4 * o; oval(c, 8 + o * 5, -20, m, m * .9, OCT3, 2.6); oval(c, 9 + o * 6, -20, m * .5, m * .5, GOO, 0);
  });

  // ---------- 구루시마 「문어 먹물」
  const headOf = b => [b.x + b.h * .08, max(b.y - b.h * .74, 112)];
  const splat = (c, x, y, R, id, k) => { const L = [[x, y, R * .56]]; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + h01(id + i) * .5, d = R * (.55 + .5 * h01(id + i + 4)) * k; L.push([x + cos(a) * d, y + sin(a) * d * .7, R * (.16 + .2 * h01(id + i + 8))], [x + cos(a) * d * .55, y + sin(a) * d * .4, R * .27]); } return L; };
  const inkFx = {
    id: 'ink', name: '문어 먹물', owner: '구루시마 미치후사', pre: 1.5, dur: 3.4,
    under(c, t, e) {
      lane(c, t, e, 1.5, (L, h) => { const g = io(seg(t, .3, 1.4)); c.fillStyle = 'rgba(43,35,80,.6)'; c.beginPath(); for (let i = 0; i < 9; i++) { const X = L * (i + .5) / 9, Y = (h01(i) - .5) * h, r = h * (.26 + .3 * h01(i + 5)) * back(seg(g, i * .07, i * .07 + .4)); if (r > 1) { c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } } c.fill('nonzero'); });
      const f = e.from, g = e.to, u = t - 1.6; if (!f || !g || u < 0) return; const h = e.half || 40, F = seg(u, 0, .35), L = [];
      // 바다 위로 번진 먹물: 지나간 쪽부터 사라진다
      for (let i = 0; i < 13; i++) { const q = (i + .5) / 13, k = back(seg(F, q * .9, q * .9 + .22)) * (1 - io(seg(t, 2.35 + q * .5, 2.75 + q * .55))); if (F > q * .9 && k > .03) L.push([lerp(f[0], g[0], q), lerp(f[1], g[1], q) / .58 + (h01(i) - .5) * h * 1.3, h * (.62 + .36 * h01(i + 2)) * k]); }
      at(c, 0, 0, 0, 1, .58, () => goo(c, L, 3, 6));
      const r = seg(t, 1.95, 2.5); if (r > 0) { wave(c, g[0], g[1], h * 1.7 * out(r), h * .95 * out(r), 15 * (1 - r)); const r2 = seg(t, 2.1, 2.75); wave(c, g[0], g[1], h * 1.2 * out(r2), h * .66 * out(r2), 10 * (1 - r2) * seg(r2, 0, .05)); }
      // 뽀글뽀글 먹물 방울
      for (let i = 0; i < 7; i++) { const k = seg(t, 2.1 + .13 * i, 2.5 + .13 * i); if (k > 0 && k < 1) { const q = h01(i + 21), R = 9 * sin(k * PI * .5) * (k > .85 ? .6 : 1); oval(c, lerp(f[0], g[0], q), lerp(f[1], g[1], q) + (h01(i + 31) - .5) * h - 8 * k, R, R, GOO2, 2.4); oval(c, lerp(f[0], g[0], q) - R * .3, lerp(f[1], g[1], q) + (h01(i + 31) - .5) * h - 8 * k - R * .35, R * .28, R * .2, GOO3, 0); } }
    },
    over(c, t, e) {
      const b = bossOf(e), f = e.from, g = e.to; if (!b) return; const S = b.h / 200, [X, Y] = headOf(b), kick = seg(t, 1.56, 1.66), M = [X + 34 * S, Y - 22 * S];
      if (t < 2.5) { // 문어가 볼을 빵빵하게 부풀렸다가 뿜고, 바람 빠진 풍선처럼 쪼그라든다
        const pop = back(seg(t, 0, .22)), p = t < 1.56 ? io(seg(t, .3, 1.45)) + .1 * sin(t * 30) * seg(t, .7, 1.4) * (e.calm ? 0 : 1) : 1 - kick, big = 1 + .42 * p, q = seg(t, 1.6, 2.3), gone = back(1 - seg(t, 2.28, 2.5));
        const sq = t < 1.56 ? 1 - .1 * p : 1 - .34 * sin(min(1, q * 1.6) * PI) + boing(t - 1.62, 26, 4) * .14; if (gone > .02) octo(c, X - 14 * p * S - 10 * boing(t - 1.58, 12, 5), Y + 4, S * .98 * pop * big * gone, t < 1.56 ? -.2 * p : .16 * (1 - q), { p, o: t < 1.56 ? p : 1 - q, eye: t < .5 ? 'dot' : t < 1.62 ? 'shut' : t < 1.95 ? 'wide' : 'dizzy', w: t, up: p * .6 }, sq);
        for (let i = 0; i < 3; i++) { const k = seg(t, .6 + i * .26, .95 + i * .26); if (k > 0 && k < 1) drop(c, X + (i % 2 ? 1 : -1) * (50 + 26 * k) * S * big, Y - (70 + 22 * k) * S, 6 * S * (1 - inn(k)), i % 2 ? -.8 : PI + .8, SKY); }
      }
      if (!f || !g || t < 1.6) return; const h = e.half || 40, F = out(seg(t, 1.6, 1.95)) * .4 + seg(t, 1.6, 1.95) * .6, A = io(seg(t, 1.8, 2.08));
      // 푸우: 입에서 나온 먹물 줄기가 앞으로 갈수록 뭉툭해진다
      if (A < 1) { const P = u => [lerp(M[0], g[0], u), lerp(M[1], g[1] - h * .35, u ** 1.5) - sin(u * PI) * 12], W = u => lerp(12 * S, h * .78, u ** .8) * (1 - .5 * A), L = [], up = [], dn = []; for (let i = 0; i <= 12; i++) { const u = lerp(A, F, i / 12), p = P(u), w = W(u), j = e.calm ? 0 : sin(i * 2.4 - t * 40) * w * .18; up.push([p[0], p[1] - w * .62]); dn.unshift([p[0], p[1] + w * .62]); if (i > 1) L.push([p[0], p[1] + j + (h01(i) - .5) * w * .5, w * (.62 + .34 * h01(i + 3)) * (i === 12 ? 1.4 : 1)]); }
        const body = (col, s, dy) => { c.beginPath(); [...up, ...dn].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] + dy)); c.closePath(); for (const [x, y, r] of L) { c.moveTo(x + r * s, y + dy); c.arc(x, y + dy, r * s, 0, TAU); } c.fillStyle = col; return c; };
        ink(body(FOAM, 1, 0), 17); ink(c, 11, FOAM); body(GOO, 1, 0).fill(); c.beginPath(); up.forEach((p, i) => { const w = (dn[12 - i][1] - p[1]); c[i ? 'lineTo' : 'moveTo'](p[0], p[1] + w * .16); }); up.slice().reverse().forEach((p, i) => { const w = dn[i][1] - p[1]; c.lineTo(p[0], p[1] + w * .56); }); const Z = L[L.length - 1]; c.moveTo(Z[0] + Z[2] * .66, Z[1] - Z[2] * .18); c.arc(Z[0] - Z[2] * .06, Z[1] - Z[2] * .18, Z[2] * .7, 0, TAU); c.fillStyle = GOO2; c.fill(); L.forEach(([x, y, r], i) => { if (i % 3 === 1 && r > 7) oval(c, x, y - r * .5, r * .42, r * .13, GOO3, 0, .1); });
        if (F < 1) for (let i = 0; i < 6; i++) { const p = P(F), a = (i - 2.5) * .34, d = h * (.95 + .5 * h01(i + 2)); drop(c, p[0] + cos(a) * d, p[1] + sin(a) * d, 8 * (.7 + .5 * h01(i)), a, GOO2, GOO3); } }
      const z = seg(t, 1.6, 1.8); if (z < 1) { const R = 54 * S * back(min(1, z * 3)) * (1 - inn(z)); star(c, M[0] + 14, M[1], R, R * .5, 7, .2, GOLD, 3.4); star(c, M[0] + 14, M[1], R * .62, R * .32, 7, .2, '#fff', 0); }
      for (let i = 0; i < 4; i++) { const q = (i + .7) / 4.4, u = seg(t, 1.64 + q * .3, 2.3 + q * .3); spray(c, lerp(f[0], g[0], q), lerp(f[1], g[1], q) - 6, h * .95, h * .8, u, 5, 7, i * 11, GOO2); }
      // 철퍼덕: 줄 끝에서 가장 크게 튄다
      const k = seg(t, 1.93, 2.4); if (k > 0 && k < 1) { const s = back(seg(k, 0, .3)) * (1 - io(seg(k, .5, 1))); if (s > .04) goo(c, splat(c, g[0], g[1] - h * .5, h * 1.35 * s, 5, 1), 3, 6); spray(c, g[0], g[1] - h * .4, h * 1.9, h * 1.1, seg(t, 1.95, 2.7), 11, 9, 40, GOO2); }
    },
  };

  // ---------- 구루시마 「소용돌이」
  const whirl = {
    id: 'whirl', name: '소용돌이', owner: '구루시마 미치후사', pre: 1.5, dur: 3.9,
    under(c, t, e) {
      if (!e.at) return; const { x, y, rx, ry } = e.at, b = beatOf(t, 1.5, e), sp = t < 1.5 ? t * t * 1.3 : 2.9 + (t - 1.5) * 7.4, on = out(seg(t, 1.42, 1.62)), shut = io(seg(t, 3.12, 3.24)), k = lerp(.24 + .3 * io(seg(t, .2, 1.4)), 1, on) * (1 - shut * .92);
      const arms = (X, Y, n, al) => { for (let i = 0; i < n; i++) { const a = sp + i * TAU / n, p = [], q = []; for (let j = 0; j <= 12; j++) { const r = lerp(.96, .16, j / 12), w = a + (1 - r) * 4.6, d = .1 * sin(j / 12 * PI) + .012; p.push([x + cos(w) * X * r, y + sin(w) * Y * r + (1 - r) * Y * .16]); q.unshift([x + cos(w) * X * max(0, r - d), y + sin(w) * Y * max(0, r - d) + (1 - r) * Y * .16]); } poly(c, [...p, ...q], i % 2 ? SKY : FOAM, al ? 0 : 1.4); } };
      if (t < 1.55) zone(c, x, y, rx, ry, back(seg(t, 0, .22)), b, (X, Y) => { oval(c, x, y, X * k * 1.1, Y * k * 1.1, 'rgba(18,99,159,.75)', 0); arms(X * k * 1.1, Y * k * 1.1, 4, 1); });
      if (on > 0 && shut < 1) { // 깔때기: 안으로 갈수록 짙고 깊다
        [[1.04, SEA], [.86, SEA2], [.62, DEEP], [.36, '#0D4579'], [.17, '#0A2C54']].forEach(([s, col], i) => oval(c, x, y + ry * .05 * i, rx * s * k, ry * s * k, col, i ? 0 : 3)); arms(rx * k, ry * k, 5);
        for (let i = 0; i < 4; i++) { const u = (t - 1.5) / .4 - i, z = cl(u); if (u > 0 && u < 1) { c.save(); c.globalAlpha *= sin(z * PI); ring(c, x, y, rx * lerp(1.12, .2, inn(z) * .4 + z * .6), ry * lerp(1.12, .2, inn(z) * .4 + z * .6), 5, '#fff', 0); c.restore(); } }
        const L = []; for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + sp * .5; L.push([x + cos(a) * rx * k, y + sin(a) * ry * k, (6 + 9 * h01(i)) * k]); } puff(c, L.filter(p => p[1] < y + ry * .3), '#fff', SKY, 2.6);
        // 가운데에서 함께 빙글빙글 도는 문어
        const q = back(seg(t, 1.7, 1.95)), w = sp * .8; if (q > .02 && t < 3.16) octo(c, x + cos(w) * rx * .12, y + ry * .16 + sin(w) * ry * .1, .5 * q * cl(rx / 130, .7, 1.2), .3 * sin(w), { eye: 'dizzy', w: t * 2, up: .9 });
      }
      const u = t - 3.2, S = cl(rx / 130, .7, 1.25); if (u < 0) return; const g1 = out(seg(u, 0, .32)), g2 = out(seg(u, .12, .5));
      c.beginPath(); c.ellipse(x, y, rx * 1.1 * g1, ry * 1.1 * g1, 0, 0, TAU); c.fillStyle = `rgba(233,251,255,${(e.calm ? .4 : .75) * (1 - seg(u, .05, .45))})`; c.fill(); wave(c, x, y, rx * 1.15 * g1, ry * 1.15 * g1, 24 * (1 - io(seg(u, .2, .66)))); if (u > .12) wave(c, x, y, rx * .75 * g2, ry * .75 * g2, 15 * (1 - io(seg(u, .3, .7))));
      // 펑: 비틀린 물기둥이 솟고 문어가 꼭대기에 올라탄다
      const H = 250 * S * back(seg(u, 0, .16)) * (1 - inn(seg(u, .26, .56))), W = 50 * S * (1 - .3 * seg(u, .3, .56)); if (H < 8) return;
      const col = () => { c.beginPath(); c.moveTo(x - W * 1.7, y + 6); c.quadraticCurveTo(x - W * .7, y - H * .3, x - W * .86, y - H); c.lineTo(x + W * .86, y - H); c.quadraticCurveTo(x + W * .7, y - H * .3, x + W * 1.7, y + 6); c.quadraticCurveTo(x, y + W * .7, x - W * 1.7, y + 6); c.closePath(); };
      col(); ink(c, 7); c.fillStyle = SEA; c.fill(); c.save(); c.clip(); for (let i = -1; i < 6; i++) { const Y = y - ((i + (t * 5) % 1) * 54 * S); moon(c, x, Y, W * 3.2, 11 * S, -16 * S, -.42, i % 2 ? '#fff' : SKY, 0); } c.fillStyle = 'rgba(18,99,159,.35)'; c.fillRect(x + W * .42, y - H, W * 2, H + 40); c.restore();
      puff(c, [[x, y - H - 8 * S, 36 * S], [x - 42 * S, y - H + 6 * S, 27 * S], [x + 42 * S, y - H + 4 * S, 29 * S], [x - 74 * S, y - H + 26 * S, 16 * S], [x + 76 * S, y - H + 24 * S, 17 * S]].map(([a, d, r]) => [a, d, r * min(1, H / 90)]), '#fff', SKY); octo(c, x + 4, y - H - 24 * S, .86 * S, .14 * sin(u * 24) * (e.calm ? 0 : 1), { eye: 'wide', w: t * 3, up: 1.1, o: .6 });
    },
    over(c, t, e) {
      if (!e.at) return; const { x, y, rx, ry } = e.at, S = cl(rx / 130, .7, 1.25);
      if (t > 1.5 && t < 3.2) { // 앞쪽 가장자리의 거품과 빨려 드는 물줄기
        const q = seg(t, 1.5, 1.7) * (1 - seg(t, 3.08, 3.2)), sp = 2.9 + (t - 1.5) * 7.4, L = []; for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + sp * .5, Y = y + sin(a) * ry; if (Y >= y + ry * .3) L.push([x + cos(a) * rx, Y, (7 + 9 * h01(i)) * q]); } puff(c, L, '#fff', SKY, 2.6);
        for (let i = 0; i < 3; i++) { const a = sp * .72 + i * TAU / 3; swoosh(c, x, y - 12, rx * (1.12 - .1 * i), ry * (1.14 - .1 * i), a, a + 1.25, 11 * q, i ? FOAM : '#fff'); }
        for (let i = 0; i < 6; i++) { const u = (t * 1.5 + i / 6) % 1, a = sp * .6 + i * 2.1, r = lerp(1.15, .3, u); drop(c, x + cos(a) * rx * r, y + sin(a) * ry * r - 26 * sin(u * PI), 6.5 * sin(u * PI) * q, a + PI * .62, SKY); }
        const z = seg(t, 1.5, 1.68); if (z < 1) ring(c, x, y, rx * (1 + .2 * out(z)), ry * (1 + .2 * out(z)), 13 * (1 - z), '#fff', 3 * (1 - z));
      }
      const u = t - 3.2; if (u <= 0) return; const m = seg(u, 0, .5); if (m < 1) for (const d of [-1, 1]) puff(c, pts(3, q => [x + d * rx * (.3 + .3 * q + .4 * out(m)), y + ry * (.62 - .3 * q) - 26 * S * sin(m * PI) * (1 - q * .4), (20 - 9 * q) * S * sin(min(1, .25 + m) * PI)]), '#fff', SKY);
      spray(c, x, y - 10, rx * 1.15, 90 * S, seg(u, .02, .66), 14, 9 * S, 3); spray(c, x, y - 150 * S, rx * .9, 50 * S, seg(u, .12, .7), 9, 7 * S, 60, SKY, 60 * S);
    },
  };

  // =====================================================================
  // 털실 공: 가운데가 (x, y)
  const ball = (c, x, y, R, rot, sx = 1, sy = 1) => { if (R < 3) return; at(c, x, y, 0, sx, sy, () => { oval(c, 0, 0, R, R, RED, 3.2); c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.arc(-R * .2, -R * .22, R * .98, 0, TAU, true); c.fillStyle = RED2; c.fill('evenodd');
    c.rotate(rot); const w = max(1.6, R * .07); for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * 2.1); c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(-R * 1.05, i * R * .19 + R * .42); c.quadraticCurveTo(0, i * R * .19 - R * .3 + (k ? R * .18 : 0), R * 1.05, i * R * .19 + R * .42); } ink(c, w, k === 1 ? RED3 : RED2); c.restore(); } c.restore(); oval(c, -R * .38, -R * .46, R * .2, R * .12, '#FFD2C8', 0, -.6); }); };
  const thread = (c, P, w = 5) => { line(c, P, w, RED, 2.5); c.save(); c.translate(-w * .12, -w * .2); line(c, P, w * .28, RED3, 0); c.restore(); };

  // 고양이 일곱 마리의 털: 바탕, 그늘, 귀, 머리 얼룩, 몸 얼룩, 줄무늬
  const BLK = '#3A3C52', TAN = '#E08F3E', COAT = [
    { a: '#FFF7E8', b: '#DFD0BC', ear: TAN, h: [[-9, -11, 11, 9, BLK], [11, -13, 10, 8, TAN]], m: [[-12, -4, 11, 9, TAN], [8, -6, 8, 6, BLK]] },
    { a: '#F2A24A', b: '#C4702A', ear: '#C4702A', s: '#B85F1E' },
    { a: '#464A66', b: '#2C2F47', ear: '#2C2F47', h: [[7, 9, 9, 6, '#FFF7E8']] },
    { a: '#A7B0C4', b: '#7A839B', ear: '#7A839B', s: '#5F6880' },
    { a: '#FBE3BF', b: '#DDB98C', ear: '#7A4E3A', h: [[7, 5, 11, 9, '#8F6049']], paw: '#7A4E3A' },
    { a: '#FFFFFF', b: '#D5DCEA', ear: BLK, h: [[-8, -9, 9, 11, BLK]], m: [[-6, 0, 12, 8, BLK]] },
    { a: '#9C6A45', b: '#6F4529', ear: '#6F4529', h: [[10, -10, 11, 8, '#F2B45E']], m: [[-10, 2, 10, 8, '#F2B45E'], [9, -4, 7, 6, BLK]] },
  ];
  // 고양이: 발밑이 (0, 0), 오른쪽을 본다. o = { pose 'leap' 'sit', m 입 벌림, paw 앞발 든 각도, w 꼬리 시계, eye }
  const cat = (c, x, y, s, C, f = 1, rot = 0, o = {}, sq = 1) => { if (s < .04) return; at(c, x, y, rot, s * f / sq, s * sq, () => {
    const L = o.pose === 'leap', w = o.w || 0, P = C.paw || C.a, limb = (p, W = 9) => { line(c, p, W, P, 2.6); }, B = L ? [-4, -20, 25, 13] : [-5, -16, 16, 16], H = L ? [19, -30] : [3, -40], tail = L ? pts(6, u => [-26 - 20 * u, -22 - 16 * u * u + 5 * sin(u * 4 + w * 9)]) : pts(6, u => [-17 - 13 * sin(u * 2.4), -5 - 30 * u + 3 * sin(u * 4 + w * 7)]);
    line(c, tail, 7.5, C.ear, 2.6); if (L) { limb([[-20, -16], [-36, -10]]); limb([[10, -14], [30, -7]]); }
    oval(c, B[0], B[1], B[2], B[3], C.b, 3); c.save(); c.beginPath(); c.ellipse(B[0], B[1], B[2], B[3], 0, 0, TAU); c.clip(); oval(c, B[0] - 2, B[1] - 4, B[2], B[3], C.a, 0); for (const q of C.m || []) oval(c, B[0] + q[0], B[1] + q[1], q[2], q[3], q[4], 0); if (C.s) for (let i = -1; i < 2; i++) moon(c, B[0] + i * 9 - 3, B[1] - B[3] * .55, B[3] * 1.1, 2.6, 2, PI / 2, C.s, 0); c.restore();
    if (L) { limb([[-22, -13], [-34, -2]]); limb([[14, -12], [34, -15]]); } else { limb([[-9, -5], [-7, -4]], 10); if (o.paw === undefined) limb([[4, -8], [5, -4]], 9); else limb([[6, -16], [6 + cos(o.paw) * 22, -18 + sin(o.paw) * 22]], 10); }
    at(c, H[0], H[1], L ? -.12 : 0, 1, 1, () => { for (const d of [-1, 1]) { poly(c, [[d * 5, -12], [d * 15, -7], [d * 14, -26]], C.ear, 3); poly(c, [[d * 8, -13], [d * 13, -11], [d * 12.5, -20]], PINK, 0); }
      oval(c, 0, 0, 19, 16, C.b, 3); c.save(); c.beginPath(); c.ellipse(0, 0, 19, 16, 0, 0, TAU); c.clip(); oval(c, -1.5, -3, 19, 16, C.a, 0); for (const q of C.h || []) oval(c, q[0], q[1], q[2], q[3], q[4], 0); if (C.s) for (let i = -1; i < 2; i++) moon(c, 2 + i * 6, -12, 9, 2, 1, PI / 2, C.s, 0); c.restore();
      const lit = C.a === '#464A66' ? LGOLD : INK; for (const d of [-1, 1]) { const X = 5 + d * 7.5; if (o.eye === 'glad') { c.beginPath(); c.arc(X, 0, 3.6, PI * 1.05, PI * 1.95); ink(c, 2.8, lit); } else oval(c, X, -1.5, 2.7, 3.7, lit, 0); for (const j of [0, 1]) { c.beginPath(); c.moveTo(5 + d * 13, 4 + j * 3.6); c.lineTo(5 + d * 23, 2.5 + j * 5.5); ink(c, 1.6, C.a === '#464A66' ? '#E9ECF6' : INK); } }
      if (o.m > .1) { oval(c, 6, 9, 4.6, 5.4 * o.m, '#8E2436', 1.8); oval(c, 6, 9 + 2.4 * o.m, 2.8, 2.2 * o.m, PINK, 0); } else { c.beginPath(); c.arc(3, 6, 2.6, .1, PI * .95); c.moveTo(10.4, 6.2); c.arc(8, 6, 2.6, .1, PI * .95); ink(c, 1.8, lit); } poly(c, [[3.4, 3], [8, 3], [5.7, 5.6]], PINK, .6); });
  }); };
  // 발바닥 무늬
  const paw = (c, x, y, r, col) => { c.beginPath(); c.ellipse(x, y + r * .22, r * .52, r * .3, 0, 0, TAU); for (let i = 0; i < 4; i++) { const a = PI * (1.13 + .247 * i), X = x + cos(a) * r * .74, Y = y + r * .16 + sin(a) * r * .5; c.moveTo(X + r * .17, Y); c.ellipse(X, Y, r * .17, r * .14, 0, 0, TAU); } c.fillStyle = col; c.fill(); };

  // ---------- 시마즈 「털실 공 굴리기」
  const yarn = {
    id: 'yarn', name: '털실 공 굴리기', owner: '시마즈 요시히로', pre: 1.5, dur: 3.2,
    // 공의 자리: 뒤로 한 번 당겼다가 굴러간다
    pos(t, e) { const f = e.from, g = e.to, h = e.half || 40, k = seg(t, 1.6, 2.7), q = k * (1.25 - .25 * k), wind = 34 * io(seg(t, .9, 1.45)) * (1 - seg(t, 1.5, 1.62)), R = lerp(h * .62, h * 1.08, k); return { x: lerp(f[0], g[0], q) - wind, y: lerp(f[1], g[1], q), R, q, hop: abs(sin(q * PI * 3.5)) * 20 * (1 - k * .5) * (k > 0 ? 1 : 0) }; },
    under(c, t, e) {
      lane(c, t, e, 1.5, (L, h, k) => { const P = pts(70, u => { const w = u * 44; return [L * u * k + sin(w) * h * .42, cos(w) * h * .52]; }); line(c, P, 4.5, 'rgba(120,16,32,.6)', 0); });
      const f = e.from, g = e.to; if (!f || !g || t < 1.6) return; const p = this.pos(t, e), h = e.half || 40, L = hypot(g[0] - f[0], g[1] - f[1]), a0 = io(seg(t, 2.75, 3.18)) * p.q;
      // 풀려 나온 털실이 고리를 그리며 바다에 남는다
      if (a0 < p.q) thread(c, pts(Math.ceil(90 * (p.q - a0)) + 2, u => { const q = lerp(a0, p.q, u), w = q * L / 13, s = min(1, (p.q - q) * 9); return [lerp(f[0], g[0], q) + sin(w) * h * .5 * s, lerp(f[1], g[1], q) + cos(w) * h * .36 * s + sin(q * 17) * h * .34 * s]; }), 5.5);
      if (t < 2.72) { c.beginPath(); c.ellipse(p.x, p.y + h * .34, p.R * .95, p.R * .36, 0, 0, TAU); c.fillStyle = 'rgba(26,33,64,.34)'; c.fill(); }
      const r = seg(t, 1.6, 2), r3 = seg(t, 2.68, 3.15); wave(c, f[0], f[1], h * 1.5 * out(r), h * .8 * out(r), 13 * (1 - r)); if (r3 > 0) { wave(c, g[0], g[1], h * 1.9 * out(r3), h * 1.05 * out(r3), 18 * (1 - r3)); const r4 = seg(t, 2.8, 3.2); wave(c, g[0], g[1], h * 1.2 * out(r4), h * .7 * out(r4), 11 * (1 - r4)); }
    },
    over(c, t, e) {
      const f = e.from, g = e.to; if (!f || !g) return; const h = e.half || 40, p = this.pos(t, e), Y = p.y + h * .4 - p.R - p.hop;
      if (t < 2.72) { const k = back(seg(t, .05, .35)), hot = seg(t, .9, 1.5) * (1 - seg(t, 1.6, 1.7)), sh = e.calm ? 0 : sin(t * 50) * 3 * hot, sq = 1 - .12 * hot - .1 * (1 - min(1, p.hop / 9)) * seg(t, 1.62, 1.7), rot = t < 1.6 ? -hot * 1.6 + 3 * out(seg(t, .05, .35)) : p.q * hypot(g[0] - f[0], g[1] - f[1]) / (h * .8);
        const z = seg(t, 1.6, 1.8); if (z > 0 && z < 1) { const R = h * 1.7 * back(min(1, z * 3)) * (1 - inn(z)); star(c, f[0], f[1] - h * .5, R, R * .55, 8, .3, GOLD, 3.4); star(c, f[0], f[1] - h * .5, R * .68, R * .4, 8, .3, '#fff', 0); }
        if (t > 1.62) for (let i = 0; i < 3; i++) { const l = p.R * (1.3 - .25 * i) * seg(t, 1.62, 1.8), y = Y + (i - 1) * p.R * .62; moon(c, p.x - p.R * 1.15 - l * .5, y, l, 4.5, 0, 0, '#fff', 2.4); }
        // 앞에서 갈라지는 물살
        if (t > 1.62) { puff(c, pts(4, u => [p.x + p.R * (1.02 - .25 * u) + (e.calm ? 0 : 4 * sin(t * 30 + u * 9)), p.y + h * .42 - 22 * u * (1 - u) * 2, p.R * (.3 - .16 * abs(u - .4))]), '#fff', SKY, 2.8); }
        ball(c, p.x + sh, Y, p.R * k, rot, 1 / sq, sq);
        // 삐져나온 실 끝이 살랑거린다
        thread(c, pts(8, u => [p.x + sh - p.R * .5 * k - 34 * u * k, Y + p.R * .72 * k + 9 * sin(u * 6 + t * 12) * u + (t > 1.6 ? p.hop * u : 0)]), 5);
        if (t > 1.62) for (let i = 0; i < 6; i++) { const u = (t * 2.3 + i / 6) % 1, q = [p.x + p.R * (.7 + .7 * u), p.y + h * .3 - (34 + 26 * h01(i)) * 4 * u * (1 - u) * .8 + (i - 2.5) * 5]; drop(c, q[0], q[1], 6.5 * (1 - u), -1.1 + 2.2 * u, SKY); } }
      // 끝에서 퐁 풀리며 실타래가 사방으로 튄다
      const u = t - 2.7; if (u < 0) return; const k = seg(u, 0, .48), x = g[0], y = g[1] - h * .6; if (k < 1) { const R = h * 1.9 * back(min(1, k * 4)) * (1 - inn(k)); if (k < .5) { star(c, x, y, R, R * .58, 9, .2, GOLD, 3.6); star(c, x, y, R * .7, R * .44, 9, .2, '#fff', 0); }
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .4, d = h * (1.1 + .7 * h01(i)) * out(k), r = h * .3 * (1 - inn(k)), X = x + cos(a) * d, Y2 = y + sin(a) * d * .7 - 26 * sin(k * PI) + 40 * k * k; thread(c, pts(12, q => [X + cos(q * 7 + i + k * 6) * r * (.4 + .6 * q), Y2 + sin(q * 7 + i + k * 6) * r * (.4 + .6 * q)]), 5 * (1 - k * .5)); } }
      const m = seg(u, .03, .5); if (m < 1) for (let i = 0; i < 8; i++) { const a = i * .8, d = h * 1.7 * out(m); oval(c, x + cos(a) * d, y + sin(a) * d * .7 + 30 * m * m, 6 * (1 - m), 6 * (1 - m), i % 2 ? RED3 : CREAM, 2.2); }
    },
  };

  // ---------- 시마즈 「고양이 일곱 마리」
  const FLY = .46, STAY = .44, homeOf = (b, i) => [b.x + b.h * (-.27 + .1 * i), b.y - b.h * (.22 + .11 * (i % 2))];
  const cats = {
    id: 'cats', name: '고양이 일곱 마리', owner: '시마즈 요시히로', pre: 1.4, dur: 3.4,
    hitAt: i => 1.5 + .16 * i,
    under(c, t, e) {
      (e.spots || []).slice(0, 7).forEach((s, i) => { const T = this.hitAt(i), rx = s.rx || 40, ry = s.ry || 24, u = t - T;
        if (u < 0) { zone(c, s.x, s.y, rx, ry, back(seg(t, .06 * i, .06 * i + .22)), beatOf(t, T, e), (X, Y) => { const k = lerp(.5, 1.05, io(cl(t / T))); at(c, s.x, s.y, 0, 1, ry / rx * 1.25, () => paw(c, 0, 0, rx * .82 * k, 'rgba(26,33,64,.55)')); }); return; }
        const k = seg(u, 0, .42), k2 = seg(u, .1, .55); wave(c, s.x, s.y, rx * 1.2 * out(k), ry * 1.2 * out(k), 13 * (1 - k)); if (k2 > 0) wave(c, s.x, s.y, rx * .8 * out(k2), ry * .8 * out(k2), 8 * (1 - k2)); });
    },
    over(c, t, e) {
      const b = bossOf(e), N = (e.spots || []).slice(0, 7); if (!N.length) return;
      N.map((s, i) => [s, i]).sort((p, q) => p[0].y - q[0].y).forEach(([s, i]) => {
        const T = this.hitAt(i), S = .92 * cl((s.rx || 40) / 46, .8, 1.2), C = COAT[i], H = b ? homeOf(b, i) : [s.x - 200, s.y], u = t - T, X = s.x, Y = s.y - 6;
        if (u < -FLY) { const k = back(seg(t, .12 + .09 * i, .32 + .09 * i)), low = io(seg(u, -FLY - .28, -FLY)); if (t > .12 + .09 * i && b) cat(c, H[0] + (e.calm ? 0 : sin(t * 44) * 1.6 * low), H[1], S * .84 * k, C, 1, 0, { w: t + i, m: i % 3 === 1 ? seg(t, .7, .8) * (1 - seg(t, .95, 1.05)) : 0 }, 1 - .22 * low); return; }
        if (u < 0) { // 폴짝: 길게 늘어나 포물선으로 난다
          const k = seg(u, -FLY, 0), up = 96 + 34 * h01(i), P = q => [lerp(H[0], X, q), lerp(H[1], Y, q) - up * 4 * q * (1 - q)], p = P(k), q = P(k + .02), a = atan2(q[1] - p[1], q[0] - p[0]); for (let j = 1; j < 4; j++) { const m = k - j * .07; if (m > 0) { const d = P(m); oval(c, d[0], d[1] - 16, 6 - j * 1.4, 6 - j * 1.4, '#fff', 2.2); } }
          cat(c, p[0], p[1], S * lerp(.9, 1.12, k), C, 1, a * .7, { pose: 'leap', w: t }, 1 - .1 * sin(k * PI)); return; }
        const g = u - STAY, bk = .45; if (g > bk + .1) return;
        if (g < 0) { // 착 내려앉아 앞발로 긁고 야옹
          spray(c, X, Y, (s.rx || 40) * 1.15, 40, seg(u, 0, .42), 7, 6, i * 13); const flip = 1, sq = 1 - .34 * (1 - seg(u, 0, .12)) + .1 * boing(u - .08, 26, 7), swing = u < .24 ? lerp(-1.5, .6, out(seg(u, .05, .16))) : lerp(-1.4, .7, out(seg(u, .24, .33))), z = seg(u, 0, .16); if (z < 1) { const R = 46 * S * back(min(1, z * 3)) * (1 - inn(z)); star(c, X, Y - 18, R, R * .5, 6, .3 + i, GOLD, 3.2); star(c, X, Y - 18, R * .6, R * .32, 6, .3 + i, '#fff', 0); }
          cat(c, X - 14, Y + 4, S * 1.12, C, flip, 0, { m: seg(u, .2, .26) * (1 - seg(u, .4, .44)), paw: swing, w: t * 2, eye: u > .3 ? 'glad' : 0 }, sq);
          for (const [a, d] of [[.05, 1], [.24, -1]]) { const k = seg(u, a, a + .2); if (k > 0 && k < 1) for (let j = -1; j < 2; j++) moon(c, X + 24 + j * 10 * d, Y - 26 + j * 5, 46 * S * out(min(1, k * 2.4)), 5.5 * (1 - inn(k)), 9 * d, d * (PI / 2 + .5), j ? '#fff' : LGOLD, 2.6); }
          const m = seg(u, .2, .42); if (m > 0 && m < 1) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(X + 10 * S, Y - 40 * S, (28 + j * 10 + 8 * m) * S, -.95, -.2); ink(c, 8 * (1 - m * .5)); ink(c, 3.4 * (1 - m * .5), CREAM); }
          return; }
        // 폴짝폴짝 돌아간다
        const k = seg(g, 0, bk), v = k * 2 % 1, P = [lerp(X - 14, H[0], k), lerp(Y + 4, H[1], k) - (k < .5 ? 46 : 62) * 4 * v * (1 - v)], end = 1 - seg(g, bk, bk + .1); cat(c, P[0], P[1], S * lerp(1.1, .84, k) * end, C, -1, -(v - .5) * .7, { pose: k < 1 ? 'leap' : 'sit', w: t, eye: 'glad' });
        const r = seg(g, 0, .3); if (r < 1) puff(c, [[X - 8, Y + 4, 10 * (1 - r)], [X + 8, Y + 6, 8 * (1 - r)]], '#fff', SKY, 2.4);
      });
    },
  };

  // =====================================================================
  // 육각 등딱지 조각
  const hex = (c, x, y, r, rot, a = SH, b = SH3, w = 3, sx = 1) => { if (r < 2 || abs(sx) < .06) return; at(c, x, y, rot, sx, 1, () => { const p = R => Array.from({ length: 6 }, (_, i) => [cos(i * PI / 3) * R, sin(i * PI / 3) * R]); poly(c, p(r), a === GOLD ? GOLD2 : GOLD, w); poly(c, p(r * .84), a, 0); poly(c, p(r * .58), b, 0); oval(c, -r * .2, -r * .26, r * .16, r * .09, SH4, 0, -.5); }); };
  // ---------- 가메이 「등딱지 뱅글뱅글」
  const shell = {
    id: 'shell', name: '등딱지 뱅글뱅글', owner: '가메이 고레노리', pre: 1.5, dur: 3.4,
    now(t, e) { const f = e.from, g = e.to, k = t < 2.5 ? io(seg(t, 1.6, 2.5)) : 1 - io(seg(t, 2.5, 3.2)), b = e.boss; return b ? { x: b.x, y: b.y, h: b.h || 200 } : f && g ? { x: lerp(f[0], g[0], k), y: lerp(f[1], g[1], k), h: 200 } : null; },
    on: t => seg(t, 1.48, 1.62) * (1 - seg(t, 3.12, 3.34)),
    under(c, t, e) {
      lane(c, t, { ...e, half: e.half || e.ry }, 1.5, (L, h, k) => { for (let i = 0; i < 14; i++) { const X = L * (i + .3) / 13; if (X < L * k) for (const d of i % 2 ? [-.5, .5] : [-1, 0, 1]) { c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(X + cos(j * PI / 3) * L / 25, d * h * .8 + sin(j * PI / 3) * h * .36); c.closePath(); ink(c, 3.4, 'rgba(110,35,64,.6)'); } } });
      const b = this.now(t, e), f = e.from, g = e.to, o = this.on(t); if (!b) return; const rx = e.rx || 70, ry = e.ry || 40;
      if (f && t > 1.6) { // 지나온 물길: 두 가닥 거품이 물결친다
        const D = b.x - f[0], q = out(seg(t, 1.6, 1.8)) * (1 - seg(t, 3.1, 3.4)); if (abs(D) > 12) for (const d of [-1, 1]) { line(c, pts(16, u => [lerp(f[0], b.x, u), lerp(f[1], b.y, u) + d * ry * (.35 + .5 * u) + 5 * sin(u * 22 - t * 14)]), 9 * q, FOAM, 2.6); line(c, pts(12, u => [lerp(f[0], b.x, u), lerp(f[1], b.y, u) + d * ry * (.12 + .25 * u) + 4 * sin(u * 18 + t * 12)]), 5 * q, SKY, 0); }
        if (g && t < 2.5) for (let i = 1; i < 4; i++) { const X = b.x - i * rx * .72; if (X > f[0]) { c.save(); c.globalAlpha *= .62 - .15 * i; hex(c, X, b.y - 8, ry * (.8 - .12 * i), t * 9 - i, SH, SH3, 2.4); c.restore(); } } }
      if (o > 0) { oval(c, b.x, b.y, rx * 1.06 * o, ry * 1.06 * o, 'rgba(233,251,255,.6)', 0); for (let i = 0; i < 3; i++) { const a = t * 17 + i * TAU / 3; swoosh(c, b.x, b.y, rx * 1.2 * o, ry * 1.2 * o, a, a + 1.5, 17 * o, i ? FOAM : SH4); } }
      const r = seg(t, 1.56, 2); wave(c, f ? f[0] : b.x, f ? f[1] : b.y, rx * 1.7 * out(r), ry * 1.6 * out(r), 18 * (1 - r) * (r > 0)); if (g) { const r2 = seg(t, 2.46, 2.95), r3 = seg(t, 2.58, 3.1); wave(c, g[0], g[1], rx * 1.7 * out(r2), ry * 1.6 * out(r2), 22 * (1 - r2) * (r2 > 0)); wave(c, g[0], g[1], rx * 1.15 * out(r3), ry * 1.1 * out(r3), 13 * (1 - r3) * (r3 > 0)); }
    },
    over(c, t, e) {
      const b = this.now(t, e); if (!b) return; const rx = e.rx || 70, ry = e.ry || 40, o = this.on(t), Y = b.y - b.h * .36, R = b.h * .3, g = e.to, f = e.from;
      if (t < 1.6) { // 육각 조각 일곱 개가 모여 등딱지로 닫힌다
        const fade = 1 - seg(t, 1.5, 1.6); c.save(); c.globalAlpha *= fade; for (let i = 0; i < 7; i++) { const k = io(seg(t, .15 + i * .11, .62 + i * .11)), v = seg(t, .15 + i * .11, .3 + i * .11), a = i * PI / 3 + PI / 6, d = i < 6 ? R * .98 : 0, far = (1 - k) * b.h * .42; if (v > 0) hex(c, b.x + cos(a) * (d + far) * (i < 6 ? 1 : 0), Y + sin(a) * (d + far) * .86 - (i < 6 ? 0 : far), R * .56 * back(v), PI / 3 * (1 - k) * 3, i % 2 ? SH : SH2, SH3, 3); } c.restore();
        const z = seg(t, 1.36, 1.52); if (z > 0 && z < 1) ring(c, b.x, Y, R * (1.5 + .5 * out(z)), R * (1.4 + .5 * out(z)), 9 * (1 - z), LGOLD); }
      if (o > 0) { // 도는 등딱지 빛: 육각 무늬가 옆으로 흐른다
        const W = rx * 1.05, H = b.h * .33; c.save(); c.globalAlpha *= .8 * o; c.beginPath(); c.moveTo(b.x - W, Y + H * .5); c.bezierCurveTo(b.x - W, Y - H * 1.15, b.x + W, Y - H * 1.15, b.x + W, Y + H * .5); c.quadraticCurveTo(b.x, Y + H * 1.1, b.x - W, Y + H * .5); c.closePath(); c.save(); c.globalAlpha *= .42; c.fillStyle = SH3; c.fill(); c.restore(); ink(c, 9); ink(c, 4.5, SH4); c.clip();
        for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const p = ((i + r * .5) / 6 + t * 2.6) % 1, a = (p - .5) * PI, n = cos(a); hex(c, b.x + sin(a) * W * (.98 - .2 * (1 - r)), Y + (r ? H * .3 : -H * .28), H * .3, PI / 6, SH, SH3, 2.2, n); } c.restore();
        for (let i = 0; i < 4; i++) { const a = t * 21 + i * 1.7, s = (a % TAU), y = Y + (i - 1.2) * H * .5, w = W * (1.16 - .06 * i); if (s < PI) swoosh(c, b.x, y, w * o, ry * .5, max(0, s - .9), min(PI, s + .9), 10 * o, i % 2 ? '#fff' : LGOLD, 2.4); }
        // 빙 둘러 튀는 물
        for (let i = 0; i < 9; i++) { const u = (t * 2.6 + i / 9) % 1, a = i * 2.4 + t * 5, d = 1 + .75 * u; drop(c, b.x + cos(a) * rx * d, b.y + sin(a) * ry * d - 30 * sin(u * PI), 7.5 * (1 - u) * o, a + 1.1, i % 3 ? SKY : FOAM); }
        puff(c, pts(13, u => { const a = lerp(.05, PI - .05, u); return [b.x + cos(a) * rx * 1.08, b.y + sin(a) * ry * 1.02, (8 + 5 * h01(u * 13) + 5 * (e.calm ? .5 : .5 + .5 * sin(t * 28 + u * 31))) * o]; }), '#fff', SKY, 2.6); }
      const boom = (x, y, u, k) => { if (u <= 0 || u >= .7) return; const z = seg(u, 0, .24), q = rx * 1.2 * k * back(min(1, z * 3)) * (1 - inn(z)); if (z < 1) { star(c, x, y - b.h * .22, q, q * .56, 8, .2, GOLD, 3.8); star(c, x, y - b.h * .22, q * .68, q * .42, 8, .2, '#fff', 0); } spray(c, x, y - 8, rx * 1.6 * k, 74 * k, seg(u, 0, .6), 12, 9, k * 30); const m = seg(u, .04, .6); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3, d = rx * 1.5 * k * out(m); hex(c, x + cos(a) * d, y - b.h * .22 + sin(a) * d * .55 - 40 * sin(m * PI) + 40 * m * m, 13 * k * (1 - inn(m)), m * 9 + i, i % 2 ? SH : GOLD, i % 2 ? SH3 : LGOLD, 2.4); } };
      if (f) boom(f[0] + rx * 1.05, f[1] + 6, t - 1.6, 1); if (g) boom(g[0] + rx * .9, g[1] + 6, t - 2.46, .9);
      const d = seg(t, 3.12, 3.4); if (d > 0 && d < 1) for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + t * 5; star(c, b.x + cos(a) * R * 1.2, b.y - b.h * .8 + sin(a) * 10, 11 * sin(d * PI), 5 * sin(d * PI), 5, t * 4, GOLD, 2.6); }
    },
  };

  // ---------- 가메이 「물기둥 퐁퐁」
  const spout = {
    id: 'spout', name: '물기둥 퐁퐁', owner: '가메이 고레노리', pre: 1.4, dur: 3.4,
    hitAt: i => 1.5 + .3 * i,
    // 높이 0→1: 퐁 솟고, 통통 떨다가, 아래로 꺼진다
    tall: u => u <= 0 ? 0 : (back(seg(u, 0, .16)) + .12 * boing(u - .14, 24, 5)) * (1 - inn(seg(u, .42, .82))),
    under(c, t, e) {
      (e.spots || []).slice(0, 4).map((s, i) => [s, i]).sort((p, q) => p[0].y - q[0].y).forEach(([s, i]) => { const T = this.hitAt(i), rx = s.rx || 48, ry = s.ry || 29, u = t - T, S = cl(rx / 52, .7, 1.3), { x, y } = s;
        if (u < 0) { const hit = .72 + .13 * i, q = seg(t, hit, T); zone(c, x, y, rx, ry, back(seg(t, .08 * i, .08 * i + .22)), beatOf(t, T, e), (X, Y) => { const g = lerp(.2, .85, io(q)); if (t > hit) { oval(c, x, y, X * g, Y * g, SEA2, 0); oval(c, x, y, X * g * .62, Y * g * .62, SKY, 0); } });
          if (t > hit) { const L = []; for (let j = 0; j < 6; j++) { const v = (t * (1.6 + q) + h01(j + i * 7)) % 1; L.push([x + (h01(j + 3) - .5) * rx * 1.1, y + (h01(j + 9) - .5) * ry * .8 - 13 * v * q, (4 + 7 * q) * sin(v * PI)]); } puff(c, L, '#fff', SKY, 2.2); } return; }
        if (u > 1) return; const k = this.tall(u), H = 128 * S * k, W = rx * .5 * (1 + .12 * boing(u, 24, 5)), r = seg(u, 0, .5), r2 = seg(u, .12, .7);
        c.beginPath(); c.ellipse(x, y, rx * 1.1 * out(r), ry * 1.1 * out(r), 0, 0, TAU); c.fillStyle = `rgba(233,251,255,${.65 * (1 - r)})`; c.fill(); wave(c, x, y, rx * 1.35 * out(r), ry * 1.35 * out(r), 17 * (1 - r)); if (r2 > 0) wave(c, x, y, rx * .95 * out(r2), ry * .95 * out(r2), 10 * (1 - r2));
        if (i === 3 && u > .12) { const v = out(seg(u, .12, .34)) * (1 - seg(u, .62, .9)); c.save(); c.globalAlpha *= v; [[RED3, 0], [LGOLD, 9], ['#8EE39A', 18], [SKY, 27]].forEach(([col, d], j) => { c.beginPath(); c.ellipse(x, y - 34 * S, Math.max(0, rx * 1.75 - d), Math.max(0, 150 * S * v - d), 0, PI, TAU); if (!j) ink(c, 15); ink(c, 9.6, col); }); c.restore(); }
        if (H < 6) return; const p = () => { c.beginPath(); c.moveTo(x - W * 1.25, y + 4); c.quadraticCurveTo(x - W * .8, y - H * .4, x - W * .86, y - H); c.lineTo(x + W * .86, y - H); c.quadraticCurveTo(x + W * .8, y - H * .4, x + W * 1.25, y + 4); c.quadraticCurveTo(x, y + W * .5, x - W * 1.25, y + 4); c.closePath(); };
        p(); ink(c, 7); c.fillStyle = SEA; c.fill(); c.save(); c.clip(); c.fillStyle = SEA2; c.fillRect(x + W * .4, y - H, W, H + 30); c.fillStyle = SKY; c.fillRect(x - W * .62, y - H, W * .42, H + 30); for (let j = 0; j < 4; j++) { const Y = y - ((j / 4 + t * 2.6) % 1) * H; oval(c, x - W * .1 + (j % 2) * W * .4, Y, 4.5, 9, FOAM, 0); } c.restore();
        // 분수 머리: 양옆으로 둥글게 넘친다
        const v = min(1, k); for (const d of [-1, 1]) { const a = [x + d * W * .5, y - H - 4], z = [x + d * W * (1.5 + .4 * r), y - H + 42 * S * v]; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(z[0] - d * 2, a[1] - 24 * S * v, z[0], z[1]); ink(c, 23 * S * v); ink(c, 16 * S * v, SEA); ink(c, 6 * S * v, SKY); }
        puff(c, [[x, y - H - 8 * S, W * .74 * v], [x - W * .76, y - H - 2, W * .52 * v], [x + W * .76, y - H - 2, W * .54 * v]], '#fff', SKY); });
    },
    over(c, t, e) {
      const b = bossOf(e), N = (e.spots || []).slice(0, 4), G = b && [b.x + b.h * .34, b.y - b.h * .42];
      // 물총: 찍, 찍, 찍, 찍. 물줄기가 네 자리에 꽂힌다
      if (G) N.forEach((s, i) => { const a = .3 + .13 * i, k = seg(t, a, a + .42), q = seg(t, a, a + .2), P = u => [lerp(G[0], s.x, u), lerp(G[1], s.y, u) - 74 * 4 * u * (1 - u) * .8]; if (k > 0 && k < 1) { const u0 = max(0, k - .3), Q = pts(8, u => P(lerp(u0, k, u))); line(c, Q, 7, SKY, 2.8); line(c, Q, 2.6, '#fff', 0); const p = P(k), n = P(k + .02); drop(c, p[0], p[1], 11, atan2(n[1] - p[1], n[0] - p[0]), SEA); } if (q > 0 && q < 1) { puff(c, [[G[0], G[1], 13 * sin(q * PI)], [G[0] + 13, G[1] - 9, 8 * sin(q * PI)], [G[0] + 12, G[1] + 9, 7 * sin(q * PI)]], '#fff', SKY, 2.6); } spray(c, s.x, s.y, (s.rx || 48) * .55, 26, seg(t, a + .42, a + .7), 5, 5, i * 5); });
      N.forEach((s, i) => { const u = t - this.hitAt(i), rx = s.rx || 48, ry = s.ry || 29, S = cl(rx / 52, .7, 1.3); if (u <= 0 || u > 1) return; const m = seg(u, 0, .5), z = seg(u, 0, .15), k = this.tall(u);
        if (z < 1) { const R = rx * 1.25 * back(min(1, z * 3)) * (1 - inn(z)); oval(c, s.x, s.y - 6, R, R * .55, '#fff', 3); oval(c, s.x, s.y - 6, R * .66, R * .34, SKY, 0); }
        if (m < 1) puff(c, pts(10, q => { const a = lerp(.1, PI - .1, q); return [s.x + cos(a) * rx * (.62 + .4 * out(m)), s.y + sin(a) * ry * (.6 + .4 * out(m)) - 15 * sin(m * PI), (9 + 8 * h01(q * 10 + i)) * S * sin(min(1, .3 + m * .7) * PI)]; }), '#fff', SKY, 2.6);
        spray(c, s.x, s.y - 128 * S * .9, rx * 1.35, 34 * S, seg(u, .1, .72), 9, 8 * S, i * 17, SKY, 0); spray(c, s.x, s.y - 6, rx * 1.3, 50 * S, seg(u, 0, .5), 8, 7 * S, i * 23);
        // 동그란 물고리가 퐁 떠오른다
        const v = seg(u, .1, .62); if (v > 0 && v < 1) ring(c, s.x, s.y - (150 + 52 * out(v)) * S, rx * (.35 + .5 * out(v)), ry * (.3 + .4 * out(v)), 8 * (1 - v), '#fff', 2.6 * (1 - v)); });
    },
  };

  // =====================================================================
  // 걸려 있는 동안의 표시: v = { x, y, h, k, calm }
  const life = v => { const k = v.k === undefined ? 1 : v.k; return back(seg(1 - k, 0, .05) || .02) * min(1, k * 9); };
  const mark = {
    // 뚝뚝 흐르는 먹물 얼룩
    ink(c, t, v) { const h = v.h || 70, s = life(v), x = v.x, y = v.y - h * .74, r = h * .15 * s; if (r < 1) return; const L = [[x, y, r * 1.25], [x - r * 1.35, y + r * .25, r], [x + r * 1.4, y + r * .2, r * 1.05]], D = [[-1.7, .55, 0], [-.45, 1.05, .37], [.75, .72, .66], [1.85, .45, .2]];
      for (const [a, l, o] of D) { const q = v.calm ? .6 : .5 + .5 * sin(t * 2.6 + o * 9); for (let j = 0; j < 8; j++) L.push([x + a * r, y + r * (.5 + (l + .55 * q) * j * .27), r * (.37 - .014 * j) + (j === 7 ? r * .1 : 0)]); }
      goo(c, L, 2.2); for (let i = 0; i < 2; i++) { const u = (t * .9 + i * .5) % 1; drop(c, x + (i ? .8 : -1.2) * r, y + r * (2.2 + 2.6 * u * u), r * .3 * (1 - inn(u)), PI / 2, GOO2, GOO3); } },
    // 배를 칭칭 감은 털실과 대롱거리는 실뭉치
    yarn(c, t, v) { const h = v.h || 70, s = life(v), w = h * .52 * s, j = v.calm ? 0 : sin(t * 22) * 1.2 * (sin(t * 3) > .3); if (w < 3) return; const x = v.x + j; for (let i = 0; i < 4; i++) { const Y = v.y - h * (.2 + .13 * i), W = w * (1 - .09 * i), r = i % 2 ? -.16 : .13; at(c, x, Y, r, 1, 1, () => thread(c, pts(10, u => { const a = lerp(-.12, PI + .12, u); return [cos(a) * W, sin(a) * h * .1]; }), max(3, h * .056))); }
      const X = x + w * .3, Y = v.y - h * .6; for (const d of [-1, 1]) at(c, X, Y, d * .5 - .1, 1, 1, () => thread(c, pts(9, u => [d * h * .17 * sin(u * PI) * s, -h * .085 * sin(u * TAU) * s]), max(3, h * .05)));
      const a = .3 * sin(t * 4), bx = X + sin(a) * h * .26, by = Y + cos(a) * h * .26; thread(c, [[X, Y], [bx, by]], max(2.4, h * .04)); ball(c, bx, by, h * .11 * s, a * 3); },
  };

  // =====================================================================
  // 막혔을 때
  const bang = (c, x, y, R, t, a = GOLD, n = 8) => { const z = seg(t, 0, .22); if (z >= 1) return; const q = R * back(min(1, .3 + z * 3)) * (1 - inn(z)); star(c, x, y, q, q * .58, n, .25, a, 4); star(c, x, y, q * .7, q * .44, n, .25, '#fff', 0); };
  const ending = (c, t, f) => { const g = seg(t, 2.6, 3); if (g >= 1) return; c.save(); c.globalAlpha *= 1 - g; f(1 - io(g)); c.restore(); };
  const fail = {
    kuru: { dur: 3,
      under(c, t, e) { const b = e.boss; if (!b) return; ending(c, t, k => { const S = b.h / 200, g = out(seg(t, .05, .8)), L = pts(8, u => [b.x + (u - .5) * 230 * S * g, (b.y + 4) / .5 + (h01(u * 8) - .5) * 40, (26 + 22 * h01(u * 8 + 3)) * S * g * k]); at(c, 0, 0, 0, 1, .5, () => goo(c, L, 3, 6)); const r = seg(t, 0, .5); wave(c, b.x, b.y, 150 * S * out(r), 60 * S * out(r), 18 * (1 - r)); }); },
      over(c, t, e) { const b = e.boss; if (!b) return; const S = b.h / 200, X = b.x + 4, Y = b.y - b.h * .52; ending(c, t, k => {
        // 역류한 먹물이 배를 뒤덮고, 까만 덩어리에서 눈만 깜빡깜빡
        const g = back(seg(t, .02, .2)) * k, sag = out(seg(t, .3, 2)), L = [[X, Y, 44 * S * g], [X - 42 * S, Y + 12 * S, 31 * S * g], [X + 42 * S, Y + 10 * S, 33 * S * g], [X - 14 * S, Y - 28 * S, 28 * S * g], [X + 22 * S, Y - 24 * S, 26 * S * g]]; [[-62, .5], [-34, 1], [-4, .7], [26, 1.1], [58, .6]].forEach(([a, l], i) => { for (let j = 1; j < 13; j++) L.push([X + a * S, Y + (18 + l * 5 * j * (.5 + .8 * sag)) * S, (11 - j * .35 + (j === 12 ? 3.5 : 0)) * S * g]); }); goo(c, L, 3.2, 5);
        const op = back(seg(t, .62, .8)), blink = [1.18, 1.36, 2.1].some(a => t > a && t < a + .09) ? .12 : 1; if (op > .05) for (const d of [-1, 1]) { oval(c, X + d * 19 * S, Y - 4 * S, 13 * S * op * k, 15 * S * op * blink * k, '#fff', 2.6); if (blink > .5) oval(c, X + d * 19 * S + 3 * sin(t * 5) * S, Y - 2 * S, 4.6 * S * op * k, 5.6 * S * op * k, INK, 0); }
        // 옆으로 튕겨 난 문어가 딸꾹질하며 먹물 방울을 퐁퐁 분다
        const q = seg(t, .08, .62), ox = X + lerp(20, 118, out(q)) * S, oy = lerp(Y - 30 * S, b.y + 8 * S, q) - 110 * S * 4 * q * (1 - q), hic = t > .9 ? abs(boing((t - .9) % .56, 22, 9)) : 0; octo(c, ox, oy, .74 * S * k, (1 - q) * 7 * (q < 1 ? 1 : 0) - .1 * hic, { eye: t < 1.1 ? 'dizzy' : 'shut', p: .5 * hic + .15, o: .4, w: t, up: q < 1 ? .9 : 0 }, 1 + .24 * hic);
        for (let i = 0; i < 3; i++) { const u = seg(t, .92 + i * .56, 1.62 + i * .56); if (u > 0 && u < 1) { const r = 13 * S * back(min(1, u * 3)), x = ox + (30 + 34 * u) * S, y = oy - (22 + 74 * u) * S; if (u < .86) { oval(c, x, y, r, r, GOO2, 2.8); oval(c, x - r * .3, y - r * .35, r * .3, r * .2, GOO3, 0, -.5); } else star(c, x, y, r * 1.4, r * .6, 6, i, GOO2, 2.4); } } }); bang(c, X, Y, 110 * S, t); spray(c, X, Y + 20, 150 * S, 80 * S, seg(t, .03, .75), 14, 10 * S, 2, GOO2, 0); } },
    shima: { dur: 3,
      // 털실이 풀려 배 둘레에 엉키고 고양이들이 신나게 논다
      under(c, t, e) { const b = e.boss; if (!b) return; const S = b.h / 200; ending(c, t, k => { const g = out(seg(t, .04, .7)); thread(c, pts(80, u => { const a = u * 34, q = (u - .5) * 300 * S * g; return [b.x + q + sin(a) * 24 * S * g, b.y + 10 * S + cos(a) * 13 * S * g + sin(u * 9) * 14 * S]; }), 6 * S * k); const r = seg(t, 0, .5); wave(c, b.x, b.y, 150 * S * out(r), 58 * S * out(r), 16 * (1 - r));
        const a = t * 3.1 + 3.6; if (t > .3 && sin(a) < 0) this.run(c, b, a, S * back(seg(t, .3, .5)) * k, t); }); },
      // 배 둘레를 뱅글뱅글 뛰는 고양이. 뒤쪽이면 under, 앞쪽이면 over에서 그린다
      run(c, b, a, S, t) { const x = b.x + cos(a) * b.h * .66, y = b.y + 6 + sin(a) * b.h * .16 - 14 * abs(sin(t * 11)) * S, f = -sin(a) > 0 ? 1 : -1; cat(c, x, y, S * .82, COAT[1], f, .16 * sin(t * 11) * f, { pose: 'leap', w: t, eye: 'glad' }); thread(c, pts(8, u => [x - f * (28 + 40 * u) * S, y - 18 * S + 9 * sin(u * 8 - t * 14) * S]), 4.4 * S); },
      over(c, t, e) { const b = e.boss; if (!b) return; const S = b.h / 200; ending(c, t, k => {
        // 배에 감긴 실 몇 바퀴
        const g = seg(t, .06, .4); for (let i = 0; i < 3; i++) at(c, b.x, b.y - b.h * (.24 + .15 * i), (i % 2 ? -.12 : .1), 1, 1, () => thread(c, pts(12, u => { const a = lerp(-.1, (PI + .2) * cl(g * 1.6 - i * .2), u); return [cos(a) * b.h * (.4 - .05 * i), sin(a) * b.h * .07]; }), 6 * S * k));
        const p = back(seg(t, .16, .36)) * k, m = back(seg(t, .3, .5)) * k;
        // 왼쪽: 공을 톡톡 쳐 올리는 삼색이
        const lx = b.x - 108 * S, ly = b.y + 14 * S, u = (t * 1.7) % 1, hop = 4 * u * (1 - u); cat(c, lx, ly, .92 * S * p, COAT[0], 1, 0, { paw: -1.1 + .8 * hop, w: t * 2, eye: 'glad', m: hop > .7 ? .6 : 0 }, 1 - .1 * (1 - hop)); ball(c, lx + 30 * S, ly - (46 + 62 * hop) * S, 15 * S * p, t * 8);
        // 오른쪽: 벌렁 누워 실을 네 발로 붙잡고 뒹구는 까망이. 1.2초에 공이 머리에 콩
        const rx = b.x + 112 * S, ry = b.y - 20 * S, w = sin(t * 7) * .22; cat(c, rx, ry, .92 * S * m, COAT[2], 1, PI * .86 + w, { paw: -.4 + .5 * sin(t * 13), w: t * 3, eye: 'glad', m: 1 }); thread(c, pts(16, q => { const a = q * 9 + t * 3; return [rx + cos(a) * (12 + 18 * q) * S, ry + (14 + sin(a) * (9 + 8 * q)) * S]; }), 4.6 * S * m);
        const h = seg(t, .4, 1.2), h2 = seg(t, 1.2, 1.75), x = lerp(b.x, rx + 6 * S, h) + 62 * S * h2, y = h < 1 ? lerp(b.y - b.h * .7, ry - 2 * S, h) - 150 * S * 4 * h * (1 - h) * .6 : ry - 2 * S - 46 * S * 4 * h2 * (1 - h2) + 34 * S * h2; if (t > .4) ball(c, x, y, 21 * S * k, t * 7 * (1 - .8 * h2)); const z = seg(t, 1.2, 1.5); if (z > 0 && z < 1) { star(c, rx, ry - 10 * S, 34 * S * sin(z * PI), 15 * S * sin(z * PI), 6, .3, GOLD, 3); for (let i = 0; i < 3; i++) star(c, rx + (i - 1) * 40 * S, ry - (30 + 30 * out(z)) * S, 9 * (1 - z), 4 * (1 - z), 5, i, LGOLD, 2.2); }
        const a = t * 3.1 + 3.6; if (t > .3 && sin(a) >= 0) this.run(c, b, a, S * back(seg(t, .3, .5)) * k, t); }); bang(c, b.x, b.y - b.h * .42, 112 * S, t, RED3, 9); const m = seg(t, .03, .6); if (m < 1) for (let i = 0; i < 9; i++) { const a = i * .7, d = 130 * S * out(m); oval(c, b.x + cos(a) * d, b.y - b.h * .42 + sin(a) * d * .7 + 40 * m * m, 7 * (1 - m), 7 * (1 - m), i % 2 ? RED : CREAM, 2.2); } } },
    kame: { dur: 3,
      SPOT: b => [b.x + b.h * .78, b.y + b.h * .06],
      under(c, t, e) { const b = e.boss; if (!b) return; const S = b.h / 200, [x, y] = this.SPOT(b); const r = seg(t, 0, .5); wave(c, b.x, b.y, 150 * S * out(r), 58 * S * out(r), 18 * (1 - r)); for (const d of [1.2, 1.36, 1.9]) { const q = seg(t, d, d + .6); if (q > 0) wave(c, x, y, 66 * S * out(q), 27 * S * out(q), 12 * (1 - q)); } },
      // 금부채: 손잡이 끝이 (0, 0). 접은 면이 번갈아 밝다
      fan(c, x, y, s, r, sx = 1) { if (s < .04) return; at(c, x, y, r, s * sx, s, () => { const n = 6, a0 = -PI * .88, a1 = -PI * .12, A = i => lerp(a0, a1, i / n), R = 54; c.beginPath(); for (let i = 0; i <= n * 2; i++) c.lineTo(cos(A(i / 2)) * (R + (i % 2 ? 3 : 0)), sin(A(i / 2)) * (R + (i % 2 ? 3 : 0))); for (let i = n; i >= 0; i--) c.lineTo(cos(A(i)) * 20, sin(A(i)) * 20); c.closePath(); ink(c, 7); c.fillStyle = GOLD; c.fill(); for (let i = 0; i < n; i += 2) poly(c, [[cos(A(i)) * R, sin(A(i)) * R], [cos(A(i + 1)) * R, sin(A(i + 1)) * R], [cos(A(i + 1)) * 21, sin(A(i + 1)) * 21], [cos(A(i)) * 21, sin(A(i)) * 21]], LGOLD, 0); hex(c, 0, -38, 11, PI / 6, SH, SH3, 1.6); for (const i of [0, 2, 4, 6]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(cos(A(i)) * 22, sin(A(i)) * 22); ink(c, 7); ink(c, 3, GOLD2); } oval(c, 0, 0, 5, 5, SH, 2.6); }); },
      over(c, t, e) { const b = e.boss; if (!b) return; const S = b.h / 200, [X, Y] = this.SPOT(b), hx = b.x + 4, hy = max(b.y - b.h * .92, 60); ending(c, t, k => {
        // 머리 위를 도는 별과 육각 조각
        const g = back(seg(t, .2, .45)) * k; [0, 1, 2, 3, 4].map(i => [i, t * 4.4 + i * TAU / 5]).sort((p, q) => sin(p[1]) - sin(q[1])).forEach(([i, a]) => { const s = (1 + .25 * sin(a)) * g * S, x = hx + cos(a) * 66 * S, y = hy + sin(a) * 17 * S; i % 2 ? hex(c, x, y, 11 * s, a, SH, SH3, 2.4) : star(c, x, y, 16 * s, 7.4 * s, 5, a * .6, GOLD, 2.8); }); if (g > .1) swoosh(c, hx, hy, 66 * S, 17 * S, t * 4.4 + 2.6, t * 4.4 + 4.4, 6 * g, '#fff', 2);
        // 금부채가 팔랑팔랑 날아올랐다가 1.2초에 퐁당, 그 뒤 거꾸로 둥둥
        const u = seg(t, .06, 1.2), P = q => [lerp(b.x + b.h * .2, X, q), max(lerp(b.y - b.h * .5, Y, q) - 210 * S * 4 * q * (1 - q) * .8, 44)]; if (u < 1) { const p = P(u); for (let j = 1; j < 4; j++) if (u - j * .05 > 0) { const d = P(u - j * .05); star(c, d[0], d[1], (9 - j * 2) * S, (4 - j) * S, 4, j, LGOLD, 2); } this.fan(c, p[0], p[1], .92 * S, u * 11, cos(u * 15) * .4 + .7); }
        else { const f = t - 1.2, up = back(seg(f, .3, .55)), bob = sin(t * 5) * 3; if (up > .03) { c.save(); c.beginPath(); c.rect(X - 90 * S, Y - 130 * S, 180 * S, 132 * S); c.clip(); this.fan(c, X, Y + lerp(60, 6, up) * S + bob, .92 * S, .32 + .12 * sin(t * 3.4)); c.restore(); puff(c, pts(7, q => [X + (q - .5) * 78 * S, Y + 3 * S, (6 + 6 * h01(q * 7 + 2)) * S * k * min(1, up)]), '#fff', SKY, 2.4); } }
        const z = t - 1.2; if (z > 0 && z < .55) { const q = z / .55, H = 92 * S * sin(min(1, q * 1.2) * PI); if (H > 5) { c.beginPath(); c.moveTo(X - 26 * S, Y); c.quadraticCurveTo(X - 10 * S, Y - H * .5, X - 12 * S, Y - H); c.lineTo(X + 12 * S, Y - H); c.quadraticCurveTo(X + 10 * S, Y - H * .5, X + 26 * S, Y); c.quadraticCurveTo(X, Y + 12 * S, X - 26 * S, Y); c.closePath(); ink(c, 6); c.fillStyle = SEA; c.fill(); puff(c, [[X, Y - H - 6, 17 * S], [X - 15 * S, Y - H + 2, 11 * S], [X + 15 * S, Y - H + 2, 12 * S]], '#fff', SKY); } spray(c, X, Y - 4, 74 * S, 52 * S, q, 9, 8 * S, 4); }
      }); bang(c, b.x, b.y - b.h * .42, 112 * S, t); const m = seg(t, .03, .7); if (m < 1) for (let i = 0; i < 7; i++) { const a = i * .9 + .3, d = 140 * S * out(m); hex(c, b.x + cos(a) * d, b.y - b.h * .42 + sin(a) * d * .6 - 40 * sin(m * PI) + 60 * m * m, 15 * S * (1 - inn(m)), m * 9 + i, i % 2 ? SH : SH2, SH3, 2.6); } } },
  };

  return { ink: inkFx, whirl, yarn, cats, shell, spout, mark, fail };
})();
