// 조운선이 다친 배에 주먹밥을 던져 주는 이펙트(FXU.feed). fx_unit.js 다음에 붙인다.
//  - a = { x0, y0(손), x, y(받는 배의 발밑), h(받는 배의 키), lv, calm }. 넘겨받은 값만으로 그린다.
//  - 0.12초에 손을 떠나 feed.hit(0.45초)에 닿는다. 기운이 차는 때는 여기에 맞춘다.
(() => {
  const INK = '#1A2140', GOLD = '#FFC42E', LGOLD = '#FFE58A', PALE = '#FFF6D2', SHADE = '#D5DBE8', GREEN = '#3FCB5A', LGREEN = '#B6F58C', DGREEN = '#1F9A4B', PI = Math.PI, TAU = PI * 2, { sin, cos, max, min, round, hypot } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, back = k => 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2;
  const at = (c, x, y, r, s, f) => { if (s < .05) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); f(); c.restore(); };
  const ink = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const dots = (c, L, fill, w, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + r * s, y + dy * r); c.arc(x, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const puff = (c, L) => { dots(c, L, SHADE, 2.4); dots(c, L, '#fff', 0, -.17, .82); };
  // 밥알 하나: 통통한 쌀알
  const grain = (c, x, y, r, s, lv) => at(c, x, y, r, s, () => { c.beginPath(); c.ellipse(0, 0, 4.6, 2.7, 0, 0, TAU); ink(c, 3.4); c.fillStyle = lv > 2 ? LGOLD : '#fff'; c.fill(); });
  const heartPath = c => { c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-15, -1, -10, -12, 0, -5); c.bezierCurveTo(10, -12, 15, -1, 0, 9); c.closePath(); };
  const heart = (c, x, y, r, s, lv) => at(c, x, y, r, s, () => { heartPath(c); ink(c, lv > 2 ? 9 : 5.4); if (lv > 2) ink(c, 4.6, GOLD); c.fillStyle = GREEN; c.fill(); c.save(); c.clip(); c.beginPath(); c.arc(3, 9, 9, 0, TAU); c.fillStyle = DGREEN; c.fill(); c.beginPath(); c.arc(-1, 1, 7.4, 0, TAU); c.fillStyle = GREEN; c.fill(); c.restore(); c.beginPath(); c.ellipse(-4.6, -3.6, 2.6, 1.8, -.6, 0, TAU); c.fillStyle = LGREEN; c.fill(); });
  // 다섯 갈래 반짝이(십자로 보이지 않게)
  const spark = (c, x, y, R, rot, col) => { if (R < 1.5) return; c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * PI / 5, q = i % 2 ? R * .45 : R; c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); ink(c, 3.2); c.fillStyle = col; c.fill(); };
  const ball = (c, x, y, rot, s, lv) => at(c, x, y, rot, s, () => { c.beginPath(); c.arc(0, 0, 9.5, 0, TAU); ink(c, lv > 2 ? 9 : 5.2); if (lv > 2) ink(c, 4.4, GOLD); c.fillStyle = lv > 2 ? '#F5C95A' : SHADE; c.fill(); c.beginPath(); c.arc(-1.4, -1.6, 7.6, 0, TAU); c.fillStyle = lv > 2 ? PALE : '#fff'; c.fill();
    c.beginPath(); for (const [u, v, r] of [[-3.5, -3, .5], [2.5, -4.5, -.6], [3.5, 1.5, .9], [-2, 3.5, -.2]]) { c.moveTo(u - cos(r) * 1.5, v - sin(r) * 1.5); c.lineTo(u + cos(r) * 1.5, v + sin(r) * 1.5); } ink(c, 1.5, lv > 2 ? '#E0901C' : '#A9B3CB'); });

  const T0 = .12, T1 = .45, feed = {
    dur: 1, hit: T1,
    draw(c, q, a) {
      if (q < T0 || q >= 1) return; const { x0, y0, x } = a, h = a.h || 70, lv = cl(round(a.lv || 1), 1, 3), Y = a.y - h * .55, S = .92 + .09 * lv, d = x < x0 ? -1 : 1, H = cl(hypot(x - x0, Y - y0) * .22, 22, 52);
      const P = k => [lerp(x0, x, k), lerp(y0, Y, k) - H * 4 * k * (1 - k)];
      if (q < T1) { // 둥근 포물선. 뒤에 밥알이 따라온다
        const k = seg(q, T0, T1); for (let i = 3; i > 0; i--) { const z = k - .05 - i * .075; if (z > 0) { const p = P(z); grain(c, p[0], p[1] + (i % 2 ? 3 : -3), i * 1.3 + k * 6, 1.05 - i * .17, lv); } }
        const p = P(k); ball(c, p[0], p[1], d * k * 7, S * (1 + .12 * sin(k * PI)), lv); if (lv > 2) { const s = P(max(0, k - .1)); spark(c, s[0] - d * 5, s[1] - 13, 5.5 * sin(k * PI), k * 5, LGOLD); } return;
      }
      const u = q - T1, k = seg(u, 0, .3);
      // 퐁: 김 구름 셋이 옆과 위로 부풀다 사라진다
      if (lv > 2 && k < 1) { c.beginPath(); c.ellipse(x, Y, 16 + 22 * out(k), 11 + 15 * out(k), 0, 0, TAU); const w = 4.5 * (1 - k); if (w > .5) { ink(c, w + 3.4); ink(c, w, GOLD); } }
      const g = back(seg(u, 0, .09)) * (1 - inn(seg(u, .1, .38))), e = out(seg(u, 0, .34)); if (g > .06) puff(c, [[x - (9 + 13 * e) * S, Y + 3 - 4 * e, 9.5 * g * S], [x + (9 + 13 * e) * S, Y + 3 - 3 * e, 8.5 * g * S], [x + 1, Y - 5 - 15 * e, 11 * g * S]]);
      // 밥알이 톡톡 튄다
      if (k > .22 && k < 1) for (let i = 0; i < 3 + lv; i++) { const A = PI + (i + .5) / (3 + lv) * PI, r = 32 * out(k) * S; grain(c, x + cos(A) * r, Y + sin(A) * r * .85 + 26 * k * k, A + k * 5, 1.1 * (1 - inn(k)), lv); }
      if (u < .06 && !a.calm) spark(c, x, Y, 15 * S, .3, '#fff');
      // 초록 하트가 배 위로 두둥실
      for (let i = 0; i < 1 + min(lv, 2); i++) { const v = u - .05 - i * .07, L = .43; if (v <= 0 || v >= L) continue; const m = v / L, s = back(seg(v, 0, .1)) * (1 - inn(seg(m, .6, 1))) * (i ? .72 : 1.08) * S, o = [0, -19, 19][i]; heart(c, x + o * (.7 + .3 * m) + 2.5 * sin(m * 6 + i), Y - 10 - (i ? 2 : 10) - 25 * out(m), .14 * sin(m * 7 + i), s, lv); }
      for (let i = 0; i < 2; i++) { const m = seg(u, .1 + i * .08, .46 + i * .06); if (m > 0 && m < 1) spark(c, x + (i ? 25 : -27) * S, Y - 2 - 24 * m - i * 6, 6 * sin(m * PI) * S, m * 3 + i, lv > 2 ? LGOLD : LGREEN); }
    },
  };
  Object.assign(FXU, { feed });
})();
