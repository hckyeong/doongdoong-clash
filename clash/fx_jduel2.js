// 일본 바다 장수 셋(구루시마·시마즈·가메이)이 가위바위보에서 이겼을 때만 나오는 맞대결 스킬 이펙트
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 일본군은 왼쪽에서 오른쪽으로 친다. under는 병사 아래, over는 병사 위
//  - 맞는 때: kuruD spots[i]에 .95+.16*i(여섯, 마지막이 진 장수), shimaD 1.1에 모두, kameD spots[i]에 1+.16*i(일곱, 마지막이 진 장수)
//  - 크기는 모두 K = WX / 24.9에 맞춘다. 자리는 boss, goal, spots, men에서 셈하고, 뒤쪽 바다에 서는 큰 모양은 yA(맨 뒷줄) 위에 둔다
//  - 그리기 도우미는 fx_duel1.js에서 옮겨 적었다(다른 파일 없이도 돈다)
const FXJD2 = (() => {
  // ───────────────────────── 색과 셈 도우미
  const INK = '#1A2140', SKY = '#8CEAF4', SEA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF', GOLD = '#FFC42E', LEMON = '#FFF0A0', CREAM = '#FFF3DC', PINK = '#FF9DAA',
    OCT = '#F9803A', OCT2 = '#D2502A', OCT3 = '#FFB777', LID = '#EA6830', SUCK = '#FFE7CF', SUCK2 = '#E58B62', TAN = '#EE9A41', TAN2 = '#C8702A', BLK = '#3A3C52', VIO = '#8A6BE0', VIO2 = '#4B369C', LILAC = '#CDBBFF', MOUTH = '#7A1F2E';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot, round, floor } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, io = k => k * k * (3 - 2 * k), back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const boing = (z, f = 22, d = 7) => z <= 0 ? 0 : sin(z * f) * Math.exp(-z * d);   // 부딪힌 뒤 출렁임. z: 부딪히고 지난 시간
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  const KK = e => (e.WX || 24.9) / 24.9;

  // ───────────────────────── 그리기 도우미
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const soft = (c, p) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); };
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const blob = (c, p, col, w = 3) => { c.beginPath(); soft(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const ell = (c, x, y, rx, ry, a = 0) => { rx = max(rx, 0); c.moveTo(x + cos(a) * rx, y + sin(a) * rx); c.ellipse(x, y, rx, max(ry, 0), a, 0, TAU); };
  const oval = (c, x, y, rx, ry, col, w = 0, a = 0) => { c.beginPath(); ell(c, x, y, rx, ry, a); if (w) ink(c, w * 2); if (col) fill(c, col); };
  const ovals = (c, L, col, w = 0) => { c.beginPath(); for (const p of L) ell(c, ...p); if (w) ink(c, w * 2); fill(c, col); };
  const dots = (c, list, col, w = 2.5) => { for (const [d, s] of w ? [[w, INK], [0, col]] : [[0, col]]) { c.beginPath(); for (const [x, y, r] of list) if (r > .7) { const g = r + min(d, r * .75); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); } fill(c, s); } };
  const starPts = (x, y, r, n, inner, rot = 0, sq = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * inner : r; o.push([x + cos(a) * q, y + sin(a) * q * sq]); } return o; };
  const at = (c, x, y, rot, sx, sy, f) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(sx, sy); f(); c.restore(); };
  const veil = (c, a, f) => { if (a <= .01) return; c.save(); c.globalAlpha *= min(1, a); f(); c.restore(); };
  const line = (c, p, w, col) => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); if (p.length === 3) c.quadraticCurveTo(...p[1], ...p[2]); else for (const q of p.slice(1)) c.lineTo(q[0], q[1]); ink(c, w, col); };
  // 물 위로 번지는 고리. k 0~1
  const wave = (c, x, y, rx, ry, w, k, col = FOAM) => { if (k <= 0 || k >= 1) return; const o = outC(k); veil(c, 1.3 - k * 1.3, () => { c.beginPath(); ell(c, x, y, rx * o, ry * o); ink(c, w * (1 - k * .8), col); }); };
  // 물기둥 왕관. k 0~1
  function crown(c, x, y, r, k, sd = 0, n = 9, col = SEA, tall = 1) {
    k *= .8; if (k <= 0 || k >= .8 || r < 3) return; c.save(); c.globalAlpha *= 1 - seg(k, .5, .78); tall *= 1 - .6 * seg(k, .5, .8); const o = outC(k), J = [], g = sin(PI * min(1, .34 + k * .7)), q = min(1, r / 40); n = max(4, round(n * .72));
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, h = r * tall * (1.62 - .85 * u * u) * (.7 + .45 * R(sd + i)) * g, bx = x + u * r * (.46 + .16 * o); J.push([bx, bx + u * r * (.34 + .62 * o) + r * .1 * (R(sd + i + 3) - .5), y - h, r * (.17 + .1 * R(sd + i + 6)) * (1 - k * .4), h]); }
    const one = (q, dx, up) => { for (const [bx, px, py, w, h] of J) { const W = w * q * 1.35, tw = W * .3, X = mix(bx, px, up) + dx * w, Y = y - h * up; c.moveTo(bx - W + dx * w, y + 3); c.quadraticCurveTo(mix(bx, px, .12) - W * .5 + dx * w, y - h * .6 * up, X - tw, Y); c.arc(X, Y, tw, PI, TAU); c.quadraticCurveTo(mix(bx, px, .4) + W * .5 + dx * w, y - h * .45 * up, bx + W + dx * w, y + 3); c.closePath(); } };
    c.beginPath(); one(1, 0, 1); ink(c, 7 * q); fill(c, col); c.beginPath(); one(.6, -.24, .94); fill(c, SKY); c.beginPath(); one(.26, -.3, .8); fill(c, WHITE);
    const f = [], b = []; J.forEach(([bx, px, py, w], i) => { f.push([px + (px - x) * .3 * o, py - w * 1.5 + r * k * k, w * (.34 + .24 * R(sd + i + 5)) * (1 - k * .8)]); b.push([bx - w * .5, y + 4 * q, w * (.75 + .3 * R(sd + i)) * g], [bx + w * .7, y + 5 * q, w * (.6 + .3 * R(sd + i + 9)) * g]); });
    dots(c, f, FOAM, 2.6 * q); dots(c, b, SKY, 3 * q); dots(c, b.map(p => [p[0] - p[2] * .12, p[1] - p[2] * .22, p[2] * .78]), WHITE, 0); c.restore();
  }
  // 물에 잠긴 둘레를 감싸는 거품 띠
  const foam = (c, x, y, w, r, n, sd, t) => { if (r < 1.5 || w < 3) return; const L = []; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1; L.push([x + u * w, y + (1 - u * u) * r * .7, r * (.65 + .5 * R(sd + i)) * (1 + .1 * sin(t * 6 + i * 2))]); } dots(c, L, SKY, min(3, r * .3)); dots(c, L.map(p => [p[0] - p[2] * .1, p[1] - p[2] * .22, p[2] * .8]), WHITE, 0); };
  // 물속에서 올라오는 공기 방울(예고)
  const bubbles = (c, x, y, w, t, a, b, n, sd, K) => { if (t < a || t > b) return; const L = []; for (let i = 0; i < n; i++) { const u = ((t - a) * 2.3 + R(sd + i)) % 1, g = min(1, (t - a) * 6, (b - t) * 6); L.push([x + (R(sd + i + 20) - .5) * 2 * w, y + (R(sd + i + 40) - .5) * w * .4 - 12 * K * u, (3 + 5 * R(sd + i + 60)) * K * sin(u * PI) * g]); } dots(c, L, FOAM, 2.2 * K); };
  const mean = L => { let x = 0, y = 0; for (const p of L) { x += p.x; y += p.y; } return [x / L.length, y / L.length]; };
  // 뒤쪽 바다에 서는 큰 모양의 자리. drop: 맨 뒷줄에서 올려 두는 만큼, tall: 물 위 키, half: 폭의 절반(모두 K = 1일 때)
  function stage(e, x, drop, tall, half) { const K = KK(e), y = e.yA - drop * K, s = min(K, (y - 5) / tall); return { x: cl(x, 60 + half * s, max(60 + half * s, min(900, e.x1) - half * s)), y, s }; }

  // ───────────────────────── 구루시마: 대왕 문어
  const spline = (P, n = 40) => { const m = P.length - 1, o = [], g = i => P[cl(i, 0, m)]; for (let j = 0; j <= n; j++) { const u = j / n * m, i = min(m - 1, floor(u)), f = u - i, a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); o.push([0, 1].map(q => .5 * (2 * b[q] + (d[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * f * f + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * f * f * f))); } return o; };
  // 다리 하나: P 뼈대(밑동→끝), w 밑동 반폭, sd 빨판 쪽(1/-1), k 자란 정도 0~1
  function arm(c, P, w, sd, k) {
    if (k < .04) return; const S = spline(P), n = max(4, round((S.length - 1) * min(1, k))), Q = S.slice(0, n + 1), z = w / 20;
    const N = Q.map((p, j) => { const a = Q[max(0, j - 1)], b = Q[min(n, j + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, w * (1.08 - .8 * (j / n) ** .9)]; });
    const off = (f, a = 0, b = n) => { const o = []; for (let j = a; j <= b; j++) o.push([Q[j][0] + N[j][0] * N[j][2] * f, Q[j][1] + N[j][1] * N[j][2] * f]); return o; }, band = (f, g, a, b, col) => { if (b - a < 2) return; c.beginPath(); poly(c, off(f, a, b).concat(off(g, a, b).reverse())); fill(c, col); };
    const e = Q[n], r = N[n][2]; c.beginPath(); poly(c, off(1).concat(off(-1).reverse())); c.moveTo(e[0] + r, e[1]); c.arc(e[0], e[1], r, 0, TAU); ink(c, 7.5 * z); fill(c, OCT);
    band(sd, sd * .3, 0, n, OCT2); band(-sd * .72, -sd * .42, 2, n - 4, OCT3);
    const L = []; let d = w * .9; for (let j = 1; j <= n; j++) { d += hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]); const q = N[j][2] * .46; if (d > q * 2.55 && q > 2.6 * z) { d = 0; L.push([Q[j][0] + N[j][0] * N[j][2] * sd * .66, Q[j][1] + N[j][1] * N[j][2] * sd * .66, q]); } }
    dots(c, L, SUCK, 2.4 * z); dots(c, L.map(p => [p[0], p[1], p[2] * .45]), SUCK2, 0);
  }
  // 큰 머리: (x, y)는 물에 잠긴 선 가운데, s 1이면 폭 약 250. o: { look 눈길 -1~1, lid 눈 감김 0~1, laugh 입 벌림 0~1, sq 눌림 }
  function octo(c, x, y, s, up, t, o) {
    if (up < .03) return; c.save(); c.beginPath(); c.rect(x - 220 * s, y - 320 * s, 440 * s, 326 * s); c.clip();
    at(c, x, y + 230 * s * (1 - up), .03 * sin(t * 3), s * (1 + o.sq * .5), s * (1 - o.sq), () => {
      const H = [[-88, 60], [-96, -22], [-134, -78], [-128, -160], [-70, -214], [14, -222], [92, -196], [134, -132], [122, -66], [92, -20], [92, 60]]; blob(c, H, OCT, 4.5);
      c.save(); c.beginPath(); soft(c, H); c.clip(); blob(c, [[40, -240], [98, -170], [92, -90], [58, -24], [70, 80], [180, 80], [180, -240]], LID, 0); blob(c, [[-112, -128], [-98, -172], [-56, -202], [-34, -196], [-66, -168], [-90, -124]], OCT3, 0); ovals(c, [[34, -186, 13, 10], [66, -166, 8, 6.4], [8, -200, 6, 5]], OCT3); c.restore();
      ovals(c, [[-88, -72, 15, 10], [88, -72, 15, 10]], '#FF9D8A');
      for (const d of [-1, 1]) {
        const X = d * 43, Y = -116, ry = d < 0 ? 40 : 36, lx = 5 + o.look * 12; oval(c, X, Y, 34, ry, '#FFE25C', 4.2); c.save(); c.beginPath(); ell(c, X, Y, 34, ry); c.clip(); oval(c, X + lx - 1, Y + 6, 20, 24, INK); ovals(c, [[X + lx - 7, Y - 5, 7.5, 9], [X + lx + 7, Y + 16, 4, 4.5]], WHITE);
        const h = (d > 0 ? .3 : 0) + o.lid * (d > 0 ? .72 : 1.02); if (h > .02) shape(c, [[X - 48, Y - 60], [X + 48, Y - 60], [X + 48, Y - ry + ry * 2 * h - (d > 0 ? 6 : 0)], [X - 48, Y - ry + ry * 2 * h + (d > 0 ? 6 : 0)]], LID, 2.6); c.restore(); if (h > .9) { oval(c, X, Y, 39.5, ry + 5.5, OCT); line(c, [[X - 26, Y + 6], [X, Y - 22], [X + 26, Y + 6]], 8); }
      }
      const b = 5 * o.laugh; line(c, [[2, -148 - b], [44, -172 - b], [86, -164 - b]], 8); line(c, [[-84, -170 - b], [-46, -190 - b], [-12, -166 - b]], 8);
      const m = 12 * o.laugh; c.beginPath(); c.moveTo(-30, -68); c.quadraticCurveTo(10, -50, 48, -80); c.quadraticCurveTo(42, -30 + m, 4, -32 + m); c.quadraticCurveTo(-20, -36 + m, -30, -68); c.closePath(); ink(c, 7); fill(c, MOUTH); oval(c, 9, -39 + m, 16, 6, '#FF7E84');
    }); c.restore(); foam(c, x, y, 128 * s * min(1, up * 1.4), 17 * s, 13, 3, t);
  }
  // 머리 양옆에 치켜든 두 다리(머리 자리가 (0, 0))
  const SIDE = [[-1, 1, [[-118, 42], [-154, -20], [-202, -88], [-194, -164], [-138, -182], [-110, -142], [-134, -118]]], [1, -1, [[146, 46], [170, -22], [180, -104], [152, -170], [98, -168], [82, -128], [108, -110]]]];
  // 내려치는 다리 하나의 두 자세. f: 밑동에서 맞는 자리로 가는 쪽
  const UP = [[0, 0], [-16, -56], [-34, -116], [-18, -174], [30, -188], [54, -154], [32, -130]], DOWN = [[0, 0], [.04, -50], [.2, -96], [.5, -98], [.8, -60], [.97, -16], [1.1, 3]];
  function limbs(e) {
    const K = KK(e), L = e.spots || [], b = e.boss, n = L.length; return L.map((s, i) => {
      const last = i === n - 1, D = 96 * K, by = min(e.yB + 58 * K, s.y + (44 + 13 * (i % 3)) * K), ok = f => { const x = s.x - f * D; return x > 40 * K && x < e.x1 - 6 * K && !(abs(x - b.x) < 62 * K && by > b.y - 10 * K && by < b.y + b.h + 130 * K); };
      let f = last || i % 2 ? -1 : 1, d = D; if (!ok(f)) { if (ok(-f)) f = -f; else { f = s.x > (e.x0 + e.x1) / 2 ? 1 : -1; d = 38 * K; } }
      return { i, s, f, x: s.x - f * d, y: by, w: (last ? 23 : 18.5) * K, h: (e.hit ?? .95) + (e.gap ?? .16) * i, out: (e.hit ?? .95) + (e.gap ?? .16) * i + .72, z: last ? 1.14 : 1 };
    });
  }
  function limb(c, a, t, K, q) {
    const g0 = .5 + a.i * .05, k = back(seg(t, g0, min(g0 + .3, a.h - .12))) * (1 - inC(seg(t, a.out, a.out + .36))); if (k < .03) return;
    // 뒤로 젖혔다가(예비 동작) 채찍처럼 내려친다. 끝으로 갈수록 늦게 따라온다. 맞은 뒤에는 납작하게 눌렸다가 되돌아온다
    const lean = io(seg(t, a.h - .36, a.h - .15)) * (t < a.h ? 1 : 0), z = t - a.h, press = z < 0 ? 0 : .34 * Math.exp(-z * 9) * cos(z * 24), pat = z > .3 ? 7 * abs(sin((z - .3) * 5 + a.i)) : 0;
    const P = UP.map((u, j) => {
      const v = j / 6, d = DOWN[j], m = inC(seg(t, a.h - .17 + v * .03, a.h - .035 + v * .035)), w = sin(t * 5 + a.i * 1.7 + j * .8) * v * 6 * q;
      const ux = a.x + a.f * (u[0] - 34 * lean * v * v) * K * a.z + w * K, uy = a.y + (u[1] - 12 * lean * v) * K * a.z;
      return [mix(ux, mix(a.x, a.s.x, d[0]), m), mix(uy, mix(a.y, a.s.y, min(1, d[0])) + (d[1] * (1 - press) - (j > 4 ? pat : 0)) * K, m)];
    });
    if (z > -.12 && z < .02) for (const u of [.35, .6]) { const p = P[5]; veil(c, .7, () => line(c, [[p[0] - a.f * 60 * K * u, p[1] - 120 * K * u], [p[0] - a.f * 20 * K * u, p[1] - 90 * K * u], [p[0] - a.f * 4 * K, p[1] - 34 * K]], 6 * K, WHITE)); }
    arm(c, P, a.w, a.f, k); foam(c, a.x, a.y + 2 * K, a.w * 1.5 * min(1, k * 2), 11 * K * min(1, k * 2), 6, a.i * 9, t);
  }
  const kuruD = { dur: 3.2,
    under(c, t, e) {
      const K = KK(e), q = e.calm ? .4 : 1, L = limbs(e), [mx, my] = L.length ? mean(L.map(a => a.s)) : [e.goal.x, e.goal.y], S = stage(e, (mx + e.goal.x) / 2 + 6 * K, 17, 228, 150), a = io(seg(t, 0, .5)) * (1 - io(seg(t, 2.75, 3.15)));
      // 까맣게 도는 물살: 바다 밑에서 큰 것이 다가온다
      if (a > .01) { const rx = 8.6 * e.WX * a, ry = 8 * e.TZ * a, cx = cl(mx, 40, e.x1 - 6.4 * e.WX); veil(c, .5 * a, () => oval(c, cx, my, rx, ry, '#12335E')); for (let i = 0; i < 3; i++) { const r = (.42 + .24 * i), s = t * (3.4 - i * .5) * q + i * 2; c.beginPath(); c.ellipse(cx, my, rx * r, ry * r, 0, s, s + 3.3); veil(c, a, () => ink(c, (6 - i) * K, i % 2 ? SEA : SKY)); } }
      L.forEach(l => { bubbles(c, l.x, l.y, 26 * K, t, .12 + l.i * .04, .62 + l.i * .05, 5, l.i * 7, K); const k = seg(t, l.h - .4, l.h); if (k > 0 && t < l.h) veil(c, .5 * k, () => oval(c, l.s.x, l.s.y, 48 * K * (.4 + .6 * k), 24 * K * (.4 + .6 * k), INK)); wave(c, l.s.x, l.s.y, l.s.rx * 1.15, l.s.ry * 1.15, 11 * K, seg(t, l.h, l.h + .5)); wave(c, l.s.x, l.s.y, l.s.rx * .8, l.s.ry * .8, 7 * K, seg(t, l.h + .1, l.h + .55), SKY); });
      // 눈만 빼꼼 내밀어 살피다가 쑥 솟는다. 다리가 칠 때마다 들썩
      const up = .6 * back(seg(t, .12, .36)) + .4 * back(seg(t, .54, .8)) - 1.02 * inC(seg(t, 2.62, 3.08)), hits = L.reduce((v, l) => v + boing(t - l.h, 26, 11), 0), aim = L.find(l => t < l.h + .06), end = seg(t, 1.95, 2.15);
      const look = t < .54 ? sin((t - .12) * 13) * .9 * q : aim ? cl((aim.s.x - S.x) / (150 * S.s), -1, 1) : 0, blink = max(0, 1 - abs(t - .46) / .05, t > 2.42 ? min(1, (t - 2.42) / .07) * (1 - seg(t, 2.6, 2.66)) : 0);
      const arms = back(seg(t, .56, .9)) * (1 - inC(seg(t, 2.5, 2.9))); for (const [d, sd, P] of SIDE) { const w = d < 0 ? 0 : 1.6; arm(c, P.map((p, j) => [S.x + (p[0] + sin(t * 5 + w + j * .6) * j * 2.2 * q) * S.s, S.y + (p[1] + (cos(t * 6 + w + j * .5) * 1.6 * q + hits * 5) * j) * S.s]), 21 * S.s, sd, arms); }
      octo(c, S.x, S.y, S.s, up, t, { look: look * (1 - end), lid: blink, laugh: .4 * seg(t, .8, .95) + end * (.6 + .4 * sin(t * 20) * q), sq: .07 * hits * q + .035 * end * sin(t * 20) * q });
      for (const [d, , P] of SIDE) foam(c, S.x + P[0][0] * S.s, S.y + (P[0][1] + 2) * S.s, 32 * S.s * min(1, arms * 2), 11 * S.s * min(1, arms * 2), 6, 40 + d, t);
      crown(c, S.x, S.y + 8 * S.s, 120 * S.s, seg(t, .56, 1.15), 90, 11, SEA, .5); crown(c, S.x, S.y + 6 * S.s, 100 * S.s, seg(t, 2.86, 3.18), 95, 9, SEA, .34);
    },
    over(c, t, e) {
      const K = KK(e), q = e.calm ? .4 : 1, L = limbs(e); L.slice().sort((a, b) => a.y - b.y).forEach(a => limb(c, a, t, K, q));
      for (const a of L) { const z = t - a.h, k = z / .62, x = a.s.x, y = a.s.y; if (z < 0 || k >= 1) continue; crown(c, x, y + 10 * K, a.w * 2.5, .05 + k * .95, a.i * 5, 8, SEA, .8); const s = seg(z, 0, .3); if (s < 1) shape(c, starPts(x + a.f * 10 * K, y - 6 * K, a.w * 2 * (.7 + .5 * outC(s)) * (1 - inC(s)), 7, .55, a.i, .8), LEMON, 3.5 * K); }
    } };

  // ───────────────────────── 시마즈: 고양이 눈 시계
  const PAW = [[0, 5, 11, 9], [-13, -5, 4.6, 6], [-5, -13, 4.8, 6.4], [5.5, -13, 4.8, 6.4], [13, -5, 4.6, 6]];
  const paw = (c, x, y, s, col, rot = 0, w = 2.6, sq = 1) => { if (s < .05) return; at(c, x, y, 0, 1, sq, () => { c.rotate(rot); if (w) ovals(c, PAW.map(p => [p[0] * s, p[1] * s, p[2] * s + w, p[3] * s + w]), INK); ovals(c, PAW.map(p => p.map(v => v * s)), col); }); };
  // 눈 = 시계: 눈금 열두 개와 가늘어지는 눈동자. n 0(동그람)~1(실눈동자), op 뜬 정도 0~1
  function eye(c, x, y, r, n, op, look) {
    if (op < .1) return line(c, [[x - r * .95, y + 8], [x, y - 24], [x + r * .95, y + 8]], 9); c.save(); c.beginPath(); ell(c, x, y, r * 1.12, r * op); ink(c, 9); c.clip(); c.fillStyle = '#FFD23E'; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); oval(c, x, y + r * .5, r * 1.15, r * .75, '#F2A521'); oval(c, x, y, r * .74, r * .74, '#FFE98A');
    ovals(c, Array.from({ length: 12 }, (_, i) => { const a = i * TAU / 12, q = i % 3 ? 3 : 4.6; return [x + cos(a) * r * .88, y + sin(a) * r * .84, q, q]; }), '#8A4A12'); oval(c, x + look * r * .3, y, r * mix(.62, .13, n), r * mix(.64, .8, n), INK); ovals(c, [[x - r * .42, y - r * .42, r * .17, r * .21], [x + r * .36, y + r * .4, r * .09, r * .1]], WHITE); c.restore();
  }
  // 큰 고양이 얼굴. (x, y)는 물에 잠긴 선 가운데. o: { n, op, look, tilt, lift 앞발 든 높이, sq, purr }
  function face(c, x, y, s, up, t, o) {
    if (up < .03) return; c.save(); c.beginPath(); c.rect(x - 300 * s, y - 330 * s, 600 * s, 336 * s); c.clip();
    at(c, x, y + 260 * s * (1 - up), o.tilt, s * (1 + o.sq * .4), s * (1 - o.sq), () => {
      const F = [[-150, 60], [-184, -30], [-176, -112], [-152, -150], [-158, -232], [-146, -244], [-84, -196], [0, -206], [84, -196], [146, -244], [158, -232], [152, -150], [176, -112], [184, -30], [150, 60]]; blob(c, F, CREAM, 4.5);
      c.save(); c.beginPath(); soft(c, F); c.clip(); blob(c, [[-220, -280], [-46, -250], [-30, -190], [-52, -128], [-112, -96], [-150, -62], [-220, -60]], BLK, 0); blob(c, [[220, -280], [40, -250], [34, -186], [66, -132], [120, -110], [150, -66], [220, -60]], TAN, 0); blob(c, [[-200, 80], [-190, 10], [0, 26], [190, 10], [200, 80]], '#EBD6BC', 0);
      for (const d of [-1, 1]) blob(c, [[d * 142, -222], [d * 144, -170], [d * 122, -164], [d * 98, -186]], PINK, 0); c.beginPath(); for (const d of [-22, 0, 22]) { c.moveTo(d, -204); c.lineTo(d * .8, -172 + abs(d) * .4); } ink(c, 8, TAN2); c.restore();
      c.beginPath(); for (const d of [-1, 1]) for (const j of [-1, 0, 1]) { c.moveTo(d * 146, -58 + j * 11); c.quadraticCurveTo(d * 184, -66 + j * 18, d * 226, -62 + j * 28 + o.purr * 5 * j); } ink(c, 4.5);
      for (const d of [-1, 1]) eye(c, d * 76, -112, 48, o.n, o.op, o.look); ovals(c, [[-128, -58, 15, 9], [128, -58, 15, 9]], PINK);
      blob(c, [[-14, -80], [0, -84], [14, -80], [9, -67], [0, -61], [-9, -67]], '#FF7E90', 3); c.beginPath(); for (const d of [-1, 1]) { c.moveTo(0, -62); c.quadraticCurveTo(d * 6, -40 + o.purr * 2, d * 30, -50 - o.purr * 3); } ink(c, 5.5);
    }); c.restore(); foam(c, x, y + 2, 172 * s * min(1, up * 1.4), 15 * s, 17, 5, t);
  }
  // 물가를 짚는 두 앞발. lift: 치켜든 높이
  function mitts(c, x, y, s, k, lift, z, t) { if (k < .05) return; const p = z > 0 ? .3 * Math.exp(-z * 10) * cos(z * 26) : 0; for (const d of [-1, 1]) { const X = x + d * 112 * s, Y = y + 4 * s; at(c, X, Y - lift * s, -d * lift * .003, s * k * .86 * (1 + p * .6), s * k * .8 * (1 - p), () => { blob(c, [[-46, 14 + lift * .6], [-44, -26], [-20, -42], [20, -42], [44, -26], [46, 14 + lift * .6], [20, 24 + lift * .7], [-20, 24 + lift * .7]], d < 0 ? CREAM : '#FFC27A', 4.5); c.beginPath(); for (const q of [-13, 13]) { c.moveTo(q, 0); c.lineTo(q, 16); } ink(c, 5); }); foam(c, X, Y + 20 * s, 42 * s * min(1, k), 9 * s * min(1, k), 6, 20 + d, t); } }
  // 시계 바늘. L, w는 칸
  const hand = (c, x, y, a, L, w, e, col, lite) => { if (L < .3) return; const K = KK(e), T = (u, v) => [x + (cos(a) * u - sin(a) * v) * e.WX, y + (sin(a) * u + cos(a) * v) * e.TZ], P = [[-.9, -w], [L * .7, -w * .7], [L * .7, -w * 2.4], [L, 0], [L * .7, w * 2.4], [L * .7, w * .7], [-.9, w]].map(p => T(...p)); shape(c, P.map(p => [p[0], p[1] + 7 * K]), VIO2, 3.5 * K); shape(c, P, col, 3.5 * K); c.beginPath(); poly(c, [[-.7, -w * .5], [L * .7, -w * .3], [L * .9, 0], [-.7, 0]].map(p => T(...p))); fill(c, lite); };
  // 시계판의 자리와 크기
  function dial(e, t) {
    const K = KK(e), r = 6.6, [mx, my] = mean([e.goal, ...(e.men || [])]), h = e.hit ?? 1.1, x = min(max(mx, e.boss.x + r * .92 * e.WX), e.x1 + 22 * K - r * e.WX), y = cl(my, e.yA + r * .8 * e.TZ, max(e.yA + r * .8 * e.TZ, e.yB - r * .5 * e.TZ));
    return { x, y, r, h, a: back(seg(t, .5, .82)) * (1 + .07 * io(seg(t, .85, h - .06)) * (t < h ? 1 : 0) - (t > h ? .06 * Math.exp(-(t - h) * 8) * cos((t - h) * 24) : 0)) * (1 - inC(seg(t, 3.02, 3.36))) };
  }
  // 바늘의 각도: 맞기 전에는 핑핑 돌고, 맞은 뒤에는 똑, 딱 하고 점점 느리게 한 칸씩
  const tick = (t, h) => { if (t < h) return -((h - t) ** 1.6) * 22; const u = (t - h) * 1.9, n = floor(u); return (n + back(min(1, (u - n) * 3.2))) * TAU / 12 * .8; };
  const shimaD = { dur: 3.4,
    under(c, t, e) {
      const K = KK(e), q = e.calm ? .4 : 1, D = dial(e, t), { x, y, h, a } = D, r = D.r * a, z = t - h, rx = r * e.WX, ry = r * e.TZ, S = stage(e, (x + e.goal.x) / 2 - 20 * K, 31, 250, 165), s = min(S.s, .9 * K);
      // 귀부터 살며시 올라와 눈을 뜨고, 앞발을 들었다가 1.1에 탁 짚는다. 그 순간 눈동자가 실처럼 가늘어진다
      const up = .42 * back(seg(t, .06, .34)) + .58 * back(seg(t, .44, .74)) - 1.02 * inC(seg(t, 2.92, 3.34)), lift = 46 * io(seg(t, .78, h - .13)) * (1 - inC(seg(t, h - .1, h))), n = inC(seg(t, h - .1, h)) * (.94 + .06 * cos(max(0, z) * 5)), blink = min(1, abs(t - 1.98) / .16, t < .7 ? seg(t, .5, .66) : 1, 1 - .97 * io(seg(t, 2.66, 2.84)));
      if (t < .6) wave(c, S.x, S.y, 190 * s, 40 * s, 8 * K, seg(t, .04, .6));
      face(c, S.x, S.y, s, up, t, { n, op: .98 * blink, look: t < h ? sin(t * 9) * .5 * q : z > 0 ? .55 * sin(tick(t, h) * 1.4) : 0, tilt: (.05 * io(seg(t, 1.3, 1.9)) - .05 * io(seg(t, 2.3, 2.8))) * q, sq: .06 * boing(z, 24, 8) * q - .02 * lift / 46, purr: z > .3 ? sin(t * 30) * .5 * q : 0 });
      mitts(c, S.x, S.y, s, back(seg(t, .56, .78)) * (1 - inC(seg(t, 2.9, 3.16))), lift, z, t); for (const d of [-1, 1]) crown(c, S.x + d * 112 * s, S.y + 22 * s, 46 * s, z / .55, 50 + d, 7, SEA, .55);
      if (a <= .01) return;
      // 시간 물결: 맞는 순간 확 번지고, 그 뒤로는 천천히 번진다
      for (let i = 0; i < 3; i++) wave(c, x, y, rx * (1.18 + .08 * i), ry * (1.25 + .12 * i), 13 * K, seg(z, i * .09, .6 + i * .09), LILAC); if (z > .2) for (let i = 0; i < 2; i++) { const v = (z * .45 + i / 2) % 1; veil(c, (1 - v) * seg(z, .2, .5), () => { c.beginPath(); ell(c, x, y + 4 * K, rx * (1.02 + .2 * v), ry * (1.02 + .26 * v)); ink(c, 6 * K, LILAC); }); }
      oval(c, x, y + 8 * K, rx, ry, VIO2, 4 * K); oval(c, x, y, rx, ry, VIO, 4 * K); oval(c, x, y, rx * .9, ry * .9, '#6C51CC'); oval(c, x, y, rx * .62, ry * .62, '#7C61D9');
      const f = seg(z, 0, .22); if (z > 0 && f < 1) veil(c, .75 * (1 - f), () => oval(c, x, y, rx * .9, ry * .9, '#E9E0FF'));
      const now = ((floor(max(0, z) * 1.9) % 12) + 12) % 12; for (let i = 0; i < 12; i++) { const b = i * TAU / 12 - PI / 2, k = back(seg(t, .6 + i * .028, .78 + i * .028)) * min(1, a) * (z > 0 && i === now ? 1.25 : 1); paw(c, x + cos(b) * rx * .81, y + sin(b) * ry * .81, (i % 3 ? .62 : .95) * k * K, i % 3 ? LILAC : LEMON, 0, 2.2 * K, .8); }
    },
    over(c, t, e) {
      const K = KK(e), D = dial(e, t), { x, y, h, a } = D, r = D.r * a, z = t - h; if (a <= .01) return; const A = min(1, a), m = -.75 + tick(t, h);
      veil(c, seg(t, .7, .85), () => { for (const [w, col] of [[10, INK], [4.5, LILAC]]) { c.beginPath(); c.ellipse(x, y + 4 * K, r * .98 * e.WX, r * .98 * e.TZ, 0, .5, PI - .5); ink(c, w * K, col); } });
      // 핑핑 도는 동안의 잔상
      if (t < h - .04) { c.beginPath(); c.moveTo(x, y); const v = min(1.3, (h - t) * 3); for (let i = 0; i <= 8; i++) { const b = m - v * i / 8; c.lineTo(x + cos(b) * r * .8 * e.WX, y + sin(b) * r * .8 * e.TZ); } c.closePath(); veil(c, .32 * A, () => fill(c, LEMON)); }
      hand(c, x, y, 2.5 + (m + .75) * .3, r * .56, .34 * A, e, '#FF8FA3', '#FFD0D8'); hand(c, x, y, m, r * .86, .26 * A, e, GOLD, LEMON); oval(c, x, y, 13 * A * K, 11 * A * K, GOLD, 3.5 * K); oval(c, x - 3 * K, y - 3 * K, 5 * A * K, 4 * A * K, LEMON); if (z <= 0) return;
      // 튀어 오르다 공중에 멈춘 듯 떠 있는 물방울
      const u = outC(seg(z, 0, .32)) + .12 * seg(z, .32, 1.8), dn = inC(seg(t, 2.85, 3.25)), W = []; for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + R(i), g = r * (.86 + .22 * R(i + 5)); W.push([x + cos(b) * g * e.WX * (.8 + .2 * u), y + sin(b) * g * e.TZ - (34 + 52 * R(i + 9)) * K * u * (1 - dn), (3.5 + 4 * R(i + 3)) * K * min(1, z * 12) * (1 - dn)]); } dots(c, W, FOAM, 2.4 * K);
      // 배마다 머리 위에 발바닥 도장이 꾹
      (e.men || []).forEach((v, i) => { if (v.dead) return; const k = seg(z, 0, .13), o = 1 - inC(seg(z, .95 + i * .02, 1.2 + i * .02)); if (o > 0) paw(c, v.x + 5 * K, v.y - v.h - 4 * K - 3 * K * sin(z * 2 + i), (k < 1 ? 1.9 - .9 * k : 1 + .25 * boing(z - .13, 26, 9)) * .92 * K * o, '#FF9DAA', (R(i) - .5) * .7, 3 * K); });
      const s = seg(z, 0, .3); if (s < 1) shape(c, starPts(e.goal.x, e.goal.y - e.goal.h * .45, 62 * K * (.7 + .5 * outC(s)) * (1 - inC(s)), 8, .55, .3, .85), LEMON, 4 * K);
    } };

  // ───────────────────────── 가메이: 거북탑 와르르
  const SHELL = [['#7A49BA', '#A67BE0', '#54308C'], ['#2FA36B', '#7BD694', '#1A6E4A'], ['#EE9A41', '#FFCB7C', '#B9651F'], ['#1FA9A8', '#79E0D6', '#12716F'], ['#E8617A', '#FFA3AE', '#AB3450'], ['#D9B32F', '#FFE885', '#97761A']], SKIN = ['#B7D968', '#8CCB6E', '#C6DC7A'];
  const HEX = (L, r) => L.map(([a, b]) => Array.from({ length: 6 }, (_, j) => [a + cos(j * PI / 3) * r, b + sin(j * PI / 3) * r * .92])), HX1 = HEX([[0, -31]], 17).concat(HEX([[-32, -47], [-33, -15]], 14)), HX2 = HEX([[32, -47], [33, -15]], 14);
  // 거북 한 마리: (x, y)는 배 한가운데, s 1이면 등딱지 폭 약 100. m 표정 0 깜짝 1 신남 2 어질 3 졸림 4 메롱
  function turtle(c, x, y, s, rot, i, m, t, sq = 0, plain = false) {
    if (s < .05) return; const [A, B, D] = SHELL[i % 6], K = SKIN[i % 3], w = 3.4;
    at(c, x, y, rot, s * (1 + sq * .5), s * (1 - sq), () => {
      const f = m === 0 || m === 2 ? sin(t * 22 + i * 2) * .5 : .08, leg = (a, q) => [[-13, -8], [13, -8], [13, 20], [8, 25], [-8, 25], [-13, 20]].map(p => [a + p[0] * cos(q) - p[1] * sin(q), 9 + p[0] * sin(q) + p[1] * cos(q)]);
      c.beginPath(); soft(c, [[-44, -2], [-66, 2], [-68, 9], [-42, 12]]); soft(c, leg(-31, .25 + f)); soft(c, leg(30, -.3 - f)); soft(c, [[36, 10], [36, -12], [56, -24], [72, -18], [62, 8]]); ell(c, 72, -25, 23, 21); ink(c, w * 2); fill(c, K); if (!plain) { oval(c, 66, -34, 10, 5, '#E3F2A6', 0, -.4); oval(c, 83, -12, 6, 4, '#FF9D8A'); }
      if (m === 1 || m === 3) { c.beginPath(); const u = m === 1 ? -8 : 5; for (const d of [68, 84]) { c.moveTo(d - 5, -28); c.quadraticCurveTo(d, -28 + u * 1.5, d + 5, -28); } ink(c, 4.4); }
      else { const E = [[68, -32, 8.5, 9.5], [85, -32, 8.5, 9.5]]; ovals(c, E, WHITE, 2.6); if (m === 2) { c.beginPath(); for (const [a, b] of E) for (let j = 0; j <= 14; j++) { const v = j * .85 + t * 6, q = j * .42; c[j ? 'lineTo' : 'moveTo'](a + cos(v) * q, b + sin(v) * q); } ink(c, 2.4); } else ovals(c, E.map(p => [p[0] + 1.5, p[1] + 1, 3.8, 4.8]), INK); }
      if (m === 0) oval(c, 80, -13, 6, 7, '#8E2A3C', 2.6); else if (m === 1) { c.beginPath(); c.arc(78, -19, 9, .05, PI - .05); c.closePath(); ink(c, 5); fill(c, '#8E2A3C'); } else { line(c, [[70, -14], [78, -9], [87, -15]], 4.2); if (m === 4) blob(c, [[75, -12], [85, -12], [84, 0], [76, 0]], '#FF7E90', 2.4); }
      if (!plain) blob(c, [[-52, -4], [52, -4], [46, 14], [-46, 14]], '#FFE3A8', w);
      const S = [[-56, 4], [-58, -22], [-40, -56], [0, -68], [40, -56], [58, -22], [56, 4]]; blob(c, S, A, w); c.save(); c.beginPath(); soft(c, S); c.clip(); blob(c, [[20, -80], [36, -40], [28, 10], [80, 10], [80, -80]], D, 0); c.beginPath(); for (const p of HX2) poly(c, p); fill(c, A); c.beginPath(); for (const p of HX1) poly(c, p); fill(c, B); for (const p of HX2) poly(c, p); ink(c, 2); c.restore();
      for (const [q, col] of [[13, INK], [7, B]]) { c.beginPath(); c.moveTo(-53, -1); c.quadraticCurveTo(0, 8, 53, -1); ink(c, q, col); }
    });
  }
  // 물에 가라앉는 거북: 물에 잠긴 선 아래는 잘라 낸다. d 0~1
  const dive = (c, x, y, s, rot, i, m, t, d, sq) => { if (d >= 1) return; if (d <= 0) return turtle(c, x, y, s, rot, i, m, t, sq); c.save(); c.beginPath(); c.rect(x - 110 * s, y - 130 * s, 220 * s, 130 * s + 26 * s); c.clip(); turtle(c, x, y + 100 * s * d, s, rot + .3 * d, i, m, t, sq); c.restore(); };
  const FACES = [2, 0, 1, 4, 0, 1, 0, 4, 0, 1], HITS = e => (e.spots || []).map((s, i) => (e.hit ?? 1) + (e.gap ?? .16) * i);
  // 거북이 탑을 떠나 있는 시간. 뒤로 갈수록 높이 뛴다
  const fly = i => .34 + .018 * i;
  // 탑의 휘어짐과 자리 u(0 밑동 ~ 7 꼭대기)의 [x, y, 기운 각, 크기]
  function tower(e, t, H) {
    const K = KK(e), q = e.calm ? .4 : 1, y = e.yA - 33 * K, s = min(K, (y - 5) / 226), x = cl(e.boss.x - 10 * K, 60 + 80 * s, max(60 + 80 * s, e.x1 - 340 * s)), pile = seg(t, .08, .56), tip = back(seg(t, .56, .95)), calmDown = io(seg(t, 2.05, 2.5));
    const lean = mix(mix(.12, .7, pile) + .32 * tip, .12, calmDown) + (.045 * sin(t * 11) * pile * (1 - tip) + .03 * boing(t - .95, 16, 4)) * q, pitch = mix(34, 58, seg(t, .5, .9)), sway = 7 * sin(t * 12) * pile * (1 - seg(t, .56, .7)) * q, P = [[0, 0, 0]]; let a = 0, b = 0;
    for (let j = 1; j < 9; j++) { const g = lean * [0, .22, .57, 1.08, 1.5, 1.85, 2.2, 2.5, 2.7][j], l = pitch * (j > 4 ? .88 : 1); a += sin(g) * l + sway * (j % 2 ? .5 : -.5); b -= cos(g) * l; P.push([a, b, g]); }
    const base = 233 / 226, at = u => { u = cl(u, 0, 7.99); const j = floor(u), f = u - j, A = P[j], B = P[j + 1]; return [x + mix(A[0], B[0], f) * s, y + mix(A[1], B[1], f) * s / base, mix(A[2], B[2], f) * .82, mix(1.26, .86, min(1, u / 4)) * s]; };
    return { x, y, s, K, at };
  }
  // 떠난 만큼 아래에서 새 거북이 밀고 올라온다(셋까지)
  const shift = (t, H) => { let v = 0; for (let i = 0; i < min(3, H.length); i++) v += io(seg(t, H[i] - fly(i), H[i] - fly(i) + .16)); return v; };
  const kameD = { dur: 3.2,
    under(c, t, e) {
      const H = HITS(e), T = tower(e, t, H), { x, y, s, K } = T, n = H.length, v = shift(t, H);
      bubbles(c, x, y + 26 * s, 80 * s, t, 0, .3, 9, 3, K); wave(c, x, y + 30 * s, 150 * s, 44 * s, 9 * K, seg(t, .03, .5));
      // 떨어질 자리의 그림자와, 떨어진 뒤의 고리
      (e.spots || []).forEach((p, i) => { const k = seg(t, H[i] - fly(i) - .12, H[i]); if (k > 0 && k < 1) veil(c, .55 * k, () => oval(c, p.x, p.y + 6 * K, 58 * K * (.35 + .65 * k), 23 * K * (.35 + .65 * k), INK)); wave(c, p.x, p.y + 6 * K, p.rx * 1.2, p.ry * 1.2, 12 * K, seg(t, H[i], H[i] + .5)); wave(c, p.x, p.y + 6 * K, p.rx * .85, p.ry * .85, 7 * K, seg(t, H[i] + .12, H[i] + .62), SKY); });
      const up = back(seg(t, .04, .24)); if (up <= 0) return; const o = m => seg(t, 2.52 + m, 2.86 + m);
      // 위쪽부터 그려 아래 거북이 앞에 오게. 하나씩 퐁퐁 뛰어올라 쌓인다
      c.save(); c.beginPath(); c.rect(x - 420 * s, -50, 1500 * s, y + 38 * s + 50); c.clip();
      for (let m = 0; m < n + 3; m++) { if (m < n && t >= H[m] - fly(m)) continue; const u = n - m + v - (n > 7 ? n - 7 : 0); if (u < .05) continue; const j = min(u, 7), k = m < n ? seg(t, .12 + (n - m) * .055, .26 + (n - m) * .055) : 1; if (k <= 0) continue; const [X, Y, a, z] = T.at(j), hop = 74 * s * (1 - k) * (1 - k), d = inC(o(.04 * (3 - min(3, u)))); if (d >= .7) continue; turtle(c, X, Y - hop + 330 * s * d, z * (.5 + .5 * back(k)), a, m + 1, t < .6 ? 1 : t > 2.1 ? 1 : FACES[m], t, k < 1 ? -.12 * sin(k * PI) : .1 * boing(t - .26 - (n - m) * .055, 24, 9), u > 1.6); }
      const hits = H.reduce((q, h, i) => q + boing(t - h + fly(i), 24, 9), 0); if (o(.1) < 1) turtle(c, x, y + 130 * s * (1 - min(1.05, up)) + 150 * s * inC(o(.1)), 1.26 * s, .02 + .03 * hits, 0, t > .52 && t < 2.1 ? (t > .9 && t < 1.2 ? 0 : 3) : 3, t, .07 * hits + .05 * boing(t - .2, 22, 7)); c.restore();
      const g = min(1, up) * (1 - inC(o(.12))); foam(c, x + 4 * s, y + 36 * s, 92 * s * g, 13 * s * g, 12, 7, t); crown(c, x, y + 40 * s, 70 * s, seg(t, .05, .5), 60, 9, SEA, .5); crown(c, x, y + 40 * s, 66 * s, seg(t, 2.84, 3.17), 66, 8, SEA, .4);
    },
    over(c, t, e) {
      const H = HITS(e), K = KK(e), n = H.length; (e.spots || []).map((p, i) => [p, i]).sort((a, b) => a[0].y - b[0].y).forEach(([p, i]) => {
        const h = H[i], F = fly(i), k = (t - h + F) / F, last = i === n - 1, S = (last ? 1.08 : .86) * K; if (k <= 0) return; const X = p.x, Y = p.y - 4 * K, end = TAU + .09 * sin(i), z = t - h;
        if (k < 1) {   // 탑에서 미끄러져 떨어진다: 살짝 떠올랐다가 빠르게
          const l = h - F, [x0, y0, a0, s0] = tower(e, l, H).at(min(7, n - i + shift(l, H) - (n > 7 ? n - 7 : 0))), x = mix(x0, X, k), rise = (last ? 60 : 26) * K, y = max(mix(y0, Y, k * k) - rise * 4 * k * (1 - k), min(y0, 46 * K)), s = mix(s0, S, k), V = min(1, k * 1.6);
          if (k > .3) { c.beginPath(); for (const j of [-1, 0, 1]) { const q = cl((X - x0) / max(60 * K, Y - y0) * .6, -.7, .7); c.moveTo(x + (j * 26 - 8 * q) * K, y - (68 + (j ? 0 : 10)) * K); c.lineTo(x + (j * 24 - 40 * q) * K, y - (68 + (j ? 22 : 42) * V) * K); } ink(c, 5 * K, WHITE); }
          turtle(c, x, y, s, mix(a0, end, k), i + 1, i % 3 === 1 ? 1 : 0, t, -.1 * V); return;
        }
        // 철퍼덕: 납작하게 눌렸다가 통 튀고, 어질어질하다가 꼬르륵 잠긴다
        const hop = 24 * K * sin(seg(z, .08, .4) * PI), sq = z < .5 ? .42 * Math.exp(-z * 9) * cos(z * 21) : 0, d = io(seg(z, .66, .98)); if (d < 1) { crown(c, X, Y + 16 * K, 52 * S, z / .62 + .03, i * 7, 9, SEA, .8); dive(c, X, Y - hop, S, +.09 * sin(z * 6 + i), i + 1, 2, t, d, sq); const g = 1 - inC(d); foam(c, X, Y + 25 * S, 58 * S * g, 11 * S * g, 9, i * 11, t); }
        if (z > .9) crown(c, X, Y + 24 * K, 34 * S, seg(z, .88, 1.16), i * 3, 6, SEA, .5);
        const s = seg(z, 0, .28); if (s < 1) shape(c, starPts(X - 34 * S, Y - 40 * S, 40 * S * (.6 + .6 * outC(s)) * (1 - inC(s)), 7, .55, i, .9), LEMON, 3.5 * K);
        // 머리 위를 도는 별 셋
        if (z > .16 && d < .5) { const g = min(1, (z - .16) * 8) * (1 - d * 2); c.beginPath(); for (let j = 0; j < 3; j++) { const a = z * 7 + j * TAU / 3; poly(c, starPts(X + (72 + cos(a) * 24) * S, Y - hop - (56 - sin(a) * 6) * S, 8.5 * S * g, 5, .5, a)); } ink(c, 4 * K); fill(c, GOLD); }
      });
    } };
  return { kuruD, shimaD, kameD };
})();
