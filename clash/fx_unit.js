// 새 병사 여덟 가지의 평소 공격 이펙트: 돌진, 창 찌르기, 화차, 그물, 불화살, 갈고리, 튕겨 내기와 걸려 있는 표시
//  - 모두 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 자주 나오므로 장수 스킬보다 작고 짧다.
//  - under(c, q, a)가 있는 것(charge, net)은 병사 아래에 먼저 그린다. mark.*(c, t, v)는 걸려 있는 동안 계속 그린다.
//  - 맞는 때: fan은 i번째가 fan.at(i), net은 net.hit, flame은 flame.at(i), hook은 hook.hit.
const FXU = (() => {
  const INK = '#1A2140', BLUE = '#2468DD', SKY = '#2CC0F2', LSKY = '#8CEAF4', FOAM = '#E9FBFF', GOLD = '#FFC42E', LGOLD = '#FFE58A', RED = '#E44036', DRED = '#B3262E', LRED = '#FF7A5C', FIRE = '#FF7A1F',
    CREAM = '#FFF6E4', CSHADE = '#D5DBE8', DUST = '#F7E3B8', DUST2 = '#D2A763', SOIL = '#B9824A', SOIL2 = '#7E5230', SOIL3 = '#E2B878', IRON = '#7C879F', IRON2 = '#454D6B', IRON3 = '#C3CDDF',
    ROPE = '#F0BE74', ROPE2 = '#B87B35', NET = '#FFF0C8', WOOD = '#A8632F', BAM2 = '#6F9435', BAM3 = '#E3E88A';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, abs, max, min, atan2, hypot, round } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, lvOf = v => cl(round(v || 1), 1, 3);
  const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2;
  const boing = (t, f = 16, d = 5) => t <= 0 ? 0 : Math.exp(-t * d) * sin(t * f);
  const h01 = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- 그리기 도우미 (fx_foe.js에서 옮겨 적음)
  const at = (c, x, y, r, sx, sy, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx || .001, sy || .001); f(); c.restore(); };
  const dim = (c, al, f) => { if (al <= .02) return; c.save(); c.globalAlpha *= al; f(); c.restore(); };
  const ink = (c, w = 2, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const poly = (c, p, fill, w = 2.4) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const oval = (c, x, y, rx, ry, fill, w = 2.4, r = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, .1), max(ry, .1), r, 0, TAU); if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const line = (c, p, w, col, edge = 2) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (edge) ink(c, w + edge * 2); ink(c, w, col); };
  const star = (c, x, y, R, r, n, rot, fill, w = 2.4) => { if (R < 2) return; const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r : R; p.push([x + cos(a) * q, y + sin(a) * q]); } poly(c, p, fill, w); };
  const chip = (c, x, y, r, rot, a, w = 1.8) => r < 1.6 ? 0 : at(c, x, y, rot, 1, 1, () => poly(c, [[-r, -r * .5], [r * .2, -r], [r, r * .1], [-r * .1, r * .9]], a, w));
  const ring = (c, x, y, rx, ry, w, col, e = 2.2) => { if (rx < 2 || w < .6) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + e * 2); ink(c, w, col); };
  // 뭉게구름: 한 덩어리로 칠해 바깥에만 먹선이 남는다
  const dots = (c, L, fill, w, dx = 0, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + dx * r + r * s, y + dy * r); c.arc(x + dx * r, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const puff = (c, L, a = '#fff', b = CSHADE, w = 2.4) => { if (!L.length) return; dots(c, L, b, w); dots(c, L, a, 0, -.08, -.17, .82); };
  const drop = (c, x, y, r, rot, a) => r < 1.5 ? 0 : at(c, x, y, rot, 1, 1, () => { c.beginPath(); c.arc(0, 0, r, -PI / 2, PI / 2); c.quadraticCurveTo(-r, r, -r * 2.2, 0); c.quadraticCurveTo(-r, -r, 0, -r); c.closePath(); ink(c, 3.6); c.fillStyle = a; c.fill(); });
  // 불꽃 혀: 끝이 뾰족하고 세 겹
  const tongue = (c, x, y, w, h, lean) => { c.moveTo(x - w * .5, y); c.quadraticCurveTo(x - w * .72, y - h * .42, x + lean, y - h); c.quadraticCurveTo(x + w * .2 + lean * .2, y - h * .62, x + w * .5, y); c.quadraticCurveTo(x, y + w * .34, x - w * .5, y); };
  const FL = [[1, RED], [.74, FIRE], [.42, LGOLD]];
  const fire = (c, x, y, w, h, t, id = 0, n = 3, lw = 2.4) => { if (h < 3 || w < 2) return; const T = []; for (let j = 0; j < n; j++) { const u = n > 1 ? j / (n - 1) * 2 - 1 : 0, f = .82 + .18 * sin(t * (11 + j * 2.3) + id * 2.1 + j * 1.9); T.push([x + u * w * .36, y - abs(u) * 1.5, w * (n > 1 ? .62 : 1), h * (1 - .42 * abs(u)) * f, w * (.1 * sin(t * 8 + id + j) + u * .12)]); }
    FL.forEach(([s, col], l) => { c.beginPath(); for (const q of T) tongue(c, q[0], q[1] - l * .6, q[2] * s, q[3] * (s + .04), q[4] * s); if (!l) ink(c, lw * 2); c.fillStyle = col; c.fill(); }); };
  const ember = (c, x, y, r, L, rot, w = 2) => r < 1.4 ? 0 : at(c, x, y, rot, 1, 1, () => FL.forEach(([s, col], l) => { c.beginPath(); c.arc(0, 0, r * s, -PI / 2, PI / 2); c.quadraticCurveTo(-L * .3 * s, r * s, -L * s, 0); c.quadraticCurveTo(-L * .3 * s, -r * s, 0, -r * s); c.closePath(); if (!l) ink(c, w * 2); c.fillStyle = col; c.fill(); }));
  const toss = (x, y, rx, ry, up, u, a) => [x + cos(a) * rx * u, y + sin(a) * ry * u - up * 4 * u * (1 - u)];
  // 양 끝이 뾰족하게 휜 붓획. (x0, y0) → (x1, y1), b는 휜 정도, w는 굵기
  const brush = (c, x0, y0, x1, y1, b, w, col, e = 2.2) => { const L = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, mx = lerp(x0, x1, .58), my = lerp(y0, y1, .58); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * (b + w), my + ny * (b + w), x1, y1); c.quadraticCurveTo(mx + nx * (b - w), my + ny * (b - w), x0, y0); c.closePath(); if (e) ink(c, e * 2); c.fillStyle = col; c.fill(); };

  // =====================================================================
  // 돌진: 지나온 자리에 흙먼지가 차례로 피고, 앞에는 뾰족한 바람 붓획
  const charge = {
    dur: .75,
    under(c, q, a) {
      if (q <= 0 || q >= .75) return; const { x0, y0, x, y } = a, D = hypot(x - x0, y - y0), d = a.dir || -1, S = cl((a.h || 64) / 64, .8, 1.3), step = 27 * S, n = Math.floor(D / step), end = 1 - inn(seg(q, .5, .75));
      // 디딘 때를 거리로 셈해 오래된 먼지부터 졸아든다
      const L = []; for (let i = max(0, n - 5); i <= n; i++) { const s = i * step, k = D > 1 ? s / D : 0, u = q * (1 - k), g = out(seg(u, 0, .12)) * (1 - .85 * seg(u, .1, .42)) * (1 - io(seg(u, .3, .46))) * end; if (g < .08) continue; const X = lerp(x0, x, k) - d * 12 * S, Y = lerp(y0, y, k), r = (11 + 6 * h01(i * 3 + 1)) * S * g; L.push([X, Y - r * .5 - (14 + 30 * h01(i + 5)) * u, r], [X - d * r * .9, Y - r * .1, r * .66]); }
      puff(c, L, DUST, DUST2);
    },
    draw(c, q, a) {
      if (q <= 0 || q >= .75) return; const { x, y } = a, d = a.dir || -1, h = a.h || 64, S = cl(h / 64, .8, 1.3), lv = lvOf(a.lv), g = back(seg(q, .03, .16)) * (1 - inn(seg(q, .52, .73))), f = a.calm ? 0 : sin(q * 46) * 1.6, A = a.jp ? RED : BLUE, B = a.jp ? LRED : SKY, G = a.jp ? CREAM : GOLD; if (g < .06) return;
      at(c, x + d * h * .5, y - h * .42, 0, d * S * g, S * g, () => {
        // 앞머리: 코끝에서 만나 뒤로 갈라지는 두 붓획
        brush(c, -34, -31 - f, 27, 1, -9, 7.5 + lv, A); brush(c, -26, 27 + f, 27, 1, 8, 6 + lv, A); brush(c, -22, -24 - f, 23, 0, -8, 3.4, B, 0); brush(c, -15, 20 + f, 23, 1, 7, 2.8, B, 0);
        // 뒤로 흐르는 바람 줄
        for (let i = 0; i <= lv; i++) { const u = (q * 3.2 + i * .37) % 1, X = -26 - 40 * u, l = 30 * sin(u * PI); if (l > 7) brush(c, X - l, -28 + i * 15, X, -28 + i * 15, 0, 2.6, i % 2 ? B : G, 1.8); }
      });
      // 발굽이 차 올린 흙
      const e = 1 - seg(q, .5, .7); for (let i = 0; i < 3; i++) { const u = (q * 3.4 + i / 3) % 1; chip(c, x - d * (8 + 34 * u) * S, y - 4 - 58 * u * (1 - u) * S, 5 * (1 - u * .7) * S * e, i + u * 7, i % 2 ? SOIL3 : SOIL); }
    },
  };

  // 창 찌르기: 찌른 쪽으로 길쭉한 네 갈래 별
  const lance = {
    dur: .3,
    draw(c, q, a) {
      if (q < 0 || q >= .3) return; const { x, y } = a, d = a.dir || -1, lv = lvOf(a.lv), k = q / .3, s = (.85 + .13 * lv) * (.5 + .5 * back(seg(q, 0, .06))) * (1 - inn(seg(q, .1, .3))), A = a.jp ? RED : BLUE, B = a.jp ? GOLD : SKY;
      if (s > .06) at(c, x, y, 0, d * s, s, () => {
        const st = (m, col, w) => poly(c, [[-24, 0], [-6, -6], [-3, -21], [5, -8], [38, 0], [5, 8], [-3, 21], [-6, 6]].map(p => [p[0] * m, p[1] * m]), col, w); st(1, A, 2.8); st(.72, B, 0); st(.44, '#fff', 0);
      });
      const u = seg(q, .02, .3); if (u > 0) for (let i = 0; i < 2 + lv; i++) { const w = (i - (1 + lv) / 2) * .62, r = 13 + 27 * out(u); chip(c, x + d * cos(w) * r, y + sin(w) * r, 5.5 * (1 - inn(u)), i + u * 5, i % 2 ? '#fff' : GOLD); }
    },
  };

  // 화차: 총알이 차례로 쏟아지고 닿은 곳마다 흙이 톡 튄다
  const fan = {
    dur: .9, at: i => .03 * i + .14,
    draw(c, q, a) {
      const Z = a.spots || [], n = min(Z.length, 14); if (q < 0 || q >= .9 || !n) return; const { x, y } = a, lv = lvOf(a.lv), S = .9 + .1 * lv, last = .03 * (n - 1);
      let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += Z[i].x / n; my += Z[i].y / n; } const M = atan2(my - y, mx - x), C = cos(M), s1 = sin(M), from = i => [x - s1 * ((i * 5) % 7 - 3) * 2.6, y + C * ((i * 5) % 7 - 3) * 2.6];
      // 연기: 총구 앞에서 부풀어 위로 흩어진다
      const L = [], die = seg(q, last + .1, min(last + .5, .9)), grow = out(seg(q, .02, .26)); for (let i = 0; i < 7; i++) { const f = (6 + 8 * i) * grow, w = (h01(i + 2) - .5) * (14 + i * 7) * grow, r = (8 + 6 * h01(i)) * S * grow * (1 - inn(cl(die * (1 + .3 * h01(i + 5))))); L.push([x + C * f - s1 * w, y + s1 * f + C * w - 24 * q * (1 + h01(i + 8)), r]); }
      dim(c, .92 - .5 * die, () => puff(c, L));
      // 닿은 곳: 먼 줄부터 그린다
      Z.slice(0, n).map((z, i) => [z, i]).sort((p, r) => p[0].y - r[0].y).forEach(([z, i]) => { const u = q - .03 * i - .14; if (u <= 0 || u >= .28) return; const k = u / .28, g = back(seg(u, 0, .07)) * (1 - inn(k)); if (g < .05) return;
        const r = 7 * g; puff(c, [[z.x - r * 1.25, z.y - 2, r * .8], [z.x + r * 1.25, z.y - 2, r * .8], [z.x, z.y - r * .9, r * 1.1]], SOIL3, SOIL, 2.2); if (u < .07) star(c, z.x, z.y - 5, 11, 4.5, 4, .4, '#fff', 2);
        if (u > .05) for (let j = 0; j < 2; j++) { const p = toss(z.x, z.y - 4, 17, 4, 17 + 7 * h01(i + j), k, j ? -.4 : PI + .4); chip(c, p[0], p[1], 4 * (1 - k * .7), i + k * 6, j ? SOIL2 : DUST, 1.6); } });
      // 총알과 총구 불꽃
      for (let i = 0; i < n; i++) { const u = q - .03 * i, m = from(i), z = Z[i]; if (u < 0 || u >= .15) continue; const B = atan2(z.y - 4 - m[1], z.x - m[0]), len = hypot(z.x - m[0], z.y - 4 - m[1]);
        const e = min(len, 14 + (len - 14) * u / .14), s = max(0, e - 30); if (u < .145) at(c, m[0], m[1], B, 1, 1, () => { poly(c, [[s, 0], [e - 7, -3.2], [e, 0], [e - 7, 3.2]], GOLD, 2); poly(c, [[lerp(s, e, .5), 0], [e - 6, -1.3], [e - 1, 0], [e - 6, 1.3]], '#fff', 0); }); }
      const T = [[1, FIRE], [.72, GOLD], [.42, '#fff']], shot = q <= last + .08; if (!shot) return;
      const pul = a.calm ? .8 : .72 + .28 * abs(cos(q / .06 * PI)), big = (1 + .45 * (1 - seg(q, 0, .09))) * pul * S * (1 - seg(q, last, last + .08)); if (big < .08) return;
      at(c, x, y, M, big, big, () => T.forEach(([s, col], l) => poly(c, [[-5, 0], [3, -10], [17, -21], [17, -10], [34, -13], [27, -4], [43, 0], [27, 4], [34, 13], [17, 10], [17, 21], [3, 10]].map(p => [p[0] * s, p[1] * s]), col, l ? 0 : 2.8)));
    },
  };

  // ---------- 그물
  // 마름모 그물코로 짠 둥근 그물. dome은 가운데가 솟은 높이, slack은 가장자리가 출렁인 정도
  const mesh = (c, x, y, rx, ry, dome, rot, lv, o = {}) => {
    if (rx < 5) return; const N = o.n || 12, F = [0, .36, .7, 1], P = (j, i) => { const w = rot + i * TAU / N, f = F[j] * (j === 3 ? 1 + (o.slack || 0) * (round(i * 2) % 2 ? .5 : 1) * sin(i * 2.4) : 1); return [x + cos(w) * rx * f, y + sin(w) * ry * f - dome * (1 - f * f)]; }, S = cl(rx / 46, .5, 1.2);
    const rim = () => { c.beginPath(); for (let i = 0; i <= N; i++) { const p = P(3, i), q = P(3, i - .5); if (!i) c.moveTo(p[0], p[1]); else c.quadraticCurveTo(lerp(q[0], x, -.02), lerp(q[1], y, -.02), p[0], p[1]); } c.closePath(); };
    rim(); c.fillStyle = `rgba(255,240,200,${o.fill ?? .22})`; c.fill();
    const web = () => { c.beginPath(); for (let i = 0; i < N; i++) { const p = P(0, 0), a = P(1, i), b = P(2, i + .5), b2 = P(2, i - .5), e = P(3, i); c.moveTo(...p); c.lineTo(...a); c.moveTo(...b2); c.lineTo(...a); c.lineTo(...b); c.moveTo(...b2); c.lineTo(...e); c.lineTo(...b); } };
    web(); ink(c, 4 * S); rim(); ink(c, 7.4 * S); web(); ink(c, 1.9 * S, NET); rim(); ink(c, 3.4 * S, ROPE);
    for (let i = 0; i < N; i += 2) { const p = P(3, i); oval(c, p[0], p[1], 4.2 * S, 4.2 * S, lv > 2 ? GOLD : lv > 1 ? IRON3 : i % 4 ? CREAM : SKY, 1.8); }
  };
  const net = {
    dur: .95, hit: .4,
    under(c, q, a) { const u = seg(q, .4, .85); if (u <= 0 || u >= 1) return; ring(c, a.x, a.y, a.rx * (.9 + .35 * out(u)), a.ry * (.9 + .35 * out(u)), 5 * (1 - u), FOAM, 1.8 * (1 - u)); },
    draw(c, q, a) {
      if (q <= 0 || q >= .95) return; const { x0, y0, x, y, rx, ry } = a, lv = lvOf(a.lv), k = seg(q, 0, .4), H = 46, d = x < x0 ? -1 : 1;
      if (k < 1) { // 뭉치에서 빙글 돌며 활짝 펼쳐진다
        const m = io(k) * .4 + k * .6, X = lerp(x0, x, m), Y = lerp(y0, y, m) - H * 4 * m * (1 - m), g = lerp(.2, 1.06, out(seg(k, .08, .85))), T = d * (1 - k) * .7;
        // 손에서 따라 나온 줄
        const hold = 1 - seg(k, .55, .85); if (hold > 0) { c.beginPath(); c.moveTo(lerp(X, x0, hold), lerp(Y, y0, hold)); c.quadraticCurveTo((x0 + X) / 2, min(y0, Y) + 14, X, Y); ink(c, 6); ink(c, 2.6, ROPE); }
        at(c, X, Y, T, 1, 1, () => mesh(c, 0, 0, rx * g, ry * lerp(1.5, 1.05, k) * g, ry * .8 * sin(k * PI), k * 2.6, lv, { slack: .04 })); return;
      }
      // 철썩: 납작하게 덮고 한 번 출렁인 뒤 사그라든다
      const u = q - .4, v = 1 + .1 * boing(u, 24, 9), z = seg(q, .72, .95); dim(c, 1 - z, () => mesh(c, x, y + 5 * z, rx * v, ry * v, ry * (.2 + .5 * (1 - out(seg(u, 0, .12)))), 2.6, lv, { slack: .025 }));
      const w = seg(u, 0, .34); if (w < 1) for (let i = 0; i < 8; i++) { const A = i * TAU / 8 + .2, p = toss(x + cos(A) * rx * .85, y + sin(A) * ry * .85, 20, 8, 17 + 11 * h01(i), w, A), r = toss(x + cos(A) * rx * .85, y + sin(A) * ry * .85, 20, 8, 17 + 11 * h01(i), w + .04, A); drop(c, p[0], p[1], 4.6 * (1 - inn(w)), atan2(r[1] - p[1], r[0] - p[0]), i % 2 ? FOAM : LSKY); }
    },
  };

  // ---------- 불화살
  const flame = {
    dur: .8, at: i => .35 + .05 * i,
    draw(c, q, a) {
      if (q < 0 || q >= .8) return; const { x0, y0, x, y } = a, lv = lvOf(a.lv), D = hypot(x - x0, y - y0), H = cl(D * .13, 14, 34);
      for (let i = 0; i < lv; i++) { const o = lv > 1 ? i - (lv - 1) / 2 : 0, X = x + o * 17, Y = y - (i % 2) * 8, u = q - .05 * i, P = k => [lerp(x0, X, k), lerp(y0, Y, k) - H * 4 * k * (1 - k) + o * 8 * (1 - k)]; if (u <= 0) continue;
        if (u < .35) { const k = u / .35, p = P(k), r = P(k + .03), R = atan2(r[1] - p[1], r[0] - p[0]);
          for (let j = 3; j > 0; j--) { const z = k - .13 - j * .06; if (z > 0) { const s = P(z); oval(c, s[0], s[1] - j, 4.6 - j, 4.6 - j, j % 2 ? GOLD : FIRE, 1.6); } }
          at(c, p[0], p[1], R, .8, .8, () => { line(c, [[-42, 0], [-4, 0]], 3.4, WOOD, 2.2); poly(c, [[-42, 0], [-50, -6], [-37, -5], [-32, 0], [-37, 5], [-50, 6]], CREAM, 2.2); ember(c, 0, 0, 8, 15 + (a.calm ? 0 : 3 * sin(q * 60 + i)), 0, 2.8); });
        } else { const w = u - .35, g = back(seg(w, 0, .1)) * (1 - io(seg(w, .16, .39))); // 화르륵
          if (g > .05) fire(c, X, Y + 8, 30 * g * (1 - .1 * lv + .1), 44 * g, a.calm ? w * .5 : w * 1.4, i, 3, 2.6); if (w < .05) star(c, X, Y, 19, 8, 6, .3, '#fff', 2.6);
          const e = seg(w, .02, .36); if (e > 0 && e < 1) for (let j = 0; j < 3; j++) { const A = -PI / 2 + (j - 1) * .75, r = 14 + 26 * out(e); star(c, X + cos(A) * r, Y + sin(A) * r + 14 * e * e, 5.5 * (1 - e), 2.2, 4, e * 4 + j, GOLD, 1.6); } } }
    },
  };

  // ---------- 갈고리
  // 세 발 쇠갈고리: 고리가 (-15, 0), 발톱이 +x 쪽에서 뒤로 휜다
  const claw = (c, s, open = 1) => { const L = [[-13, 0], [8, 0]], P = d => { c.moveTo(6, 0); c.quadraticCurveTo(19, d * 3, 16, d * 12 * open); c.quadraticCurveTo(13, d * 18 * open, 3, d * 16 * open); };
    c.save(); c.scale(s, s); c.beginPath(); c.moveTo(...L[0]); c.lineTo(...L[1]); P(-1); P(1); ink(c, 10); ink(c, 5, IRON); c.beginPath(); c.moveTo(-12, -1.2); c.lineTo(7, -1.2); P(-1); ink(c, 1.8, IRON3); oval(c, -16, 0, 4.6, 4.6, IRON2, 2.2); oval(c, -16, 0, 1.8, 1.8, ROPE, 0); c.restore(); };
  // 꼬인 밧줄: 먹선, 밧줄, 어두운 꼬임 무늬
  const rope = (c, x0, y0, x1, y1, sag, w = 4) => { const p = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1); }; p(); ink(c, w + 4); ink(c, w, ROPE); c.save(); c.setLineDash([2.5, 6]); p(); c.lineCap = 'butt'; c.lineWidth = w; c.strokeStyle = ROPE2; c.stroke(); c.restore(); };
  const hook = {
    dur: 2.4, hit: .25,
    draw(c, q, a) {
      if (q <= 0 || q >= 2.4) return; const { x0, y0 } = a, X = a.x, Y = a.y - (a.h || 70) * .42, off = a.free ?? 2.12, u = q - off, dx = X < x0 ? -1 : 1, bx = X - dx * 13, A = atan2(Y - y0, X - x0);
      if (q < .25 && u < 0) { const k = q / .25, P = m => [lerp(x0, bx, m), lerp(y0, Y, m) - 22 * 4 * m * (1 - m)], p = P(k), r = P(k + .04), R = atan2(r[1] - p[1], r[0] - p[0]); rope(c, x0, y0, p[0] - cos(R) * 14, p[1] - sin(R) * 14, 10 + 16 * sin(k * PI), 3.6); at(c, p[0], p[1], R, 1, 1, () => claw(c, .95, .85)); return; }
      const w = q - .25;
      if (u < 0) { // 걸림: 줄이 퉁 하고 떨린 뒤 팽팽하게 버틴다
        const pull = a.calm ? 0 : sin(q * 9) * .8, vib = 13 * boing(w, 42, 7) + pull, cx = bx - cos(A) * 15, cy = Y - sin(A) * 15;
        rope(c, x0, y0, cx, cy, vib, 3.8); at(c, bx, Y, A, 1, 1, () => claw(c, 1 + .25 * (1 - seg(w, 0, .12))));
        const k = seg(w, 0, .2); if (k < 1) { star(c, bx + dx * 6, Y, 19 * (1 - inn(k)), 7, 4, .4, k < .4 ? '#fff' : GOLD); for (let i = 0; i < 3; i++) { const B = A + PI + (i - 1) * .8, r = 12 + 22 * out(k); chip(c, bx + cos(B) * r, Y + sin(B) * r, 5 * (1 - k), i + k * 5, i % 2 ? '#fff' : GOLD); } }
      } else if (u < .28) { // 풀림: 갈고리가 빠지고 밧줄이 툭 떨어진다
        const k = u / .28, ex = bx - dx * 34 * k, ey = Y - 26 * k * (1 - k) * 4 * .6 + (a.y - Y) * k * k; dim(c, 1 - inn(k), () => { rope(c, x0, y0, ex, ey, 10 + 46 * out(k), 3.6); at(c, ex, ey, A + dx * k * 2.4, 1, 1, () => claw(c, .95)); });
      }
    },
  };

  // ---------- 튕겨 내기: 불똥 하나, 대나무 조각, 빙글 도는 화살
  const clack = {
    dur: .3,
    draw(c, q, a) {
      if (q < 0 || q >= .3) return; const { x, y } = a, d = a.dir || 1, k = q / .3, o = out(k), g = 1 - inn(k);
      if (q < .13) { const s = 1 - inn(q / .13) * .8; star(c, x, y, 15 * s, 5.5 * s, 4, .2, GOLD); star(c, x, y, 9 * s, 3.6 * s, 4, .2, '#fff', 0); }
      for (let i = 0; i < 2; i++) { const p = [x + d * (6 + (24 + 12 * i) * o), y - (i ? -12 : 14) * o + 22 * k * k]; at(c, p[0], p[1], d * (i * 1.4 + k * 8), g, g, () => { poly(c, [[-9, -3.6], [7, -3.6], [10, 0], [7, 3.6], [-9, 3.6], [-6, 0]], BAM2, 2.2); poly(c, [[-7, -3], [6, -3], [8, -.4], [-6, .2]], i ? '#F0DC72' : BAM3, 0); }); }
      at(c, x + d * 20 * o, y - 38 * o + 14 * k * k, d * (-.6 - k * 7), g, g, () => { line(c, [[-12, 0], [9, 0]], 2.4, WOOD, 1.8); poly(c, [[8, -4], [16, 0], [8, 4]], IRON3, 1.8); poly(c, [[-16, -4], [-9, 0], [-16, 4], [-12, 0]], CREAM, 1.8); });
    },
  };

  // =====================================================================
  // 걸려 있는 표시. v = { x, y, h, k(남은 정도 1→0), calm }
  const mark = {
    // 뱃전을 덮은 그물: 풀릴 때 흘러내린다
    net(c, t, v) { const k = v.k ?? 1, h = v.h || 70, z = 1 - seg(k, 0, .18), b = v.calm ? 0 : sin(t * 5) * .02; if (k <= 0) return; dim(c, (1 - z) * .95, () => mesh(c, v.x, v.y - h * .17 + h * .2 * z, h * .58 * (1 + b), h * .2, h * .3 * (1 - z * .7), .3, 1, { slack: .02, fill: .12, n: 10 })); },
    // 배에 붙은 작은 불 셋
    burn(c, t, v) { const k = v.k ?? 1, h = v.h || 70, s = min(1, .5 + k) * seg(k, 0, .15), T = v.calm ? t * .4 : t; if (s <= .05) return;
      for (const [i, u, w, m] of [[0, .24, .5, .82], [1, -.27, .4, .9], [2, .02, .26, 1]]) { const X = v.x + u * h, Y = v.y - w * h; fire(c, X, Y, 17 * m * s, 27 * m * s, T, i * 3, i === 2 ? 3 : 2, 2.2); }
      for (let i = 0; i < 2; i++) { const u = (T * .9 + i * .5) % 1; star(c, v.x + (i ? .22 : -.25) * h + 5 * sin(u * 6 + i), v.y - h * .6 - 30 * u, 4.6 * sin(u * PI) * s, 1.8, 4, u * 4, GOLD, 1.5); } },
    // 뱃전을 두른 밧줄과 매듭, 버둥거리는 잔물결
    hook(c, t, v) { const k = v.k ?? 1, h = v.h || 70, s = seg(k, 0, .12), b = v.calm ? 0 : sin(t * 13) * 1.1, W = h * .5, Y = v.y - h * .26; if (s <= .02) return;
      dim(c, s, () => { for (const d of [-1, 1]) { const u = v.calm ? .4 : (t * 1.5 + (d > 0 ? .5 : 0)) % 1, X = v.x + d * h * (.56 + .16 * u); dim(c, sin(u * PI), () => { c.beginPath(); c.ellipse(X, v.y + 1, 9, 6, 0, d > 0 ? -1.1 : PI - 1.1, d > 0 ? 1.1 : PI + 1.1); ink(c, 6.4); ink(c, 3, FOAM); }); }
        rope(c, v.x - W + b, Y - h * .06, v.x + W + b, Y - h * .06, h * .22, 4); at(c, v.x + b, Y + h * .05, PI / 2, 1, 1, () => claw(c, .62)); }); },
  };

  return { charge, lance, fan, net, flame, hook, clack, mark };
})();
