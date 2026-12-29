// 일본 육지 장수 셋의 맞대결 스킬 이펙트: 구로다 「물소 떼 우르르」(kurodaD), 히데요시 「황금 찻집 쿵」(hideD), 다치바나 「천둥 한 칼」(tachiD)
//  - 장수끼리 가위바위보에서 일본 장수가 이긴 때만 나온다. 왼쪽에서 오른쪽으로 치고 성에는 닿지 않는다. { dur, under(c, t, e), over(c, t, e) }. under는 병사 아래, over는 병사 위
//  - 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 크기는 모두 K = e.WX / 24.9에 맞춰 줄고 는다
//  - 맞는 때: kurodaD 앞머리 x가 .75~1.9에 e.from→e.to, hideD 1.1, tachiD 앞머리 x가 .95~1.3에 e.from→e.to
const FXJD4 = (() => {
  const INK = '#1A2140', WHITE = '#FFFFFF', GOLD = '#FFC42E', AMBER = '#D98A1C', BRONZE = '#A8621A', LEMON = '#FFF0A0', CREAM = '#FFF8DC', SAND = '#F0D6A8', SAND2 = '#CFA36C', RED = '#D8412F', TEA = '#8CCB4A', TEA2 = '#5B9A2E',
    HIDE = '#454E75', HIDE2 = '#2F3658', HIDE3 = '#6B76A6', SNOUT = '#A9B2D0', VOLT = '#FFE14A', BLUE = '#2468DD', DEEP = '#173A9C', SKY = '#7FD8FF', ICE = '#DDF7FF', STORM = '#3B4378', STORM2 = '#272D5A', STORM3 = '#5C67A8';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, min, max, abs, hypot, ceil } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

  // ───────── 그리기 도우미
  const ink = (c, w = 3.5, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const soft = (c, p) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); };
  const shape = (c, p, col, w = 3.5) => { c.beginPath(); poly(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const blob = (c, p, col, w = 3) => { c.beginPath(); soft(c, p); if (w) ink(c, w * 2); fill(c, col); };
  const oval = (c, x, y, rx, ry, col, w = 0, r = 0) => { if (rx < .5 || ry < .5) return; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); if (w) ink(c, w * 2); if (col) fill(c, col); };
  const line = (c, p, w, col, edge = 3) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (edge) ink(c, w + edge * 2); ink(c, w, col); };
  const at = (c, x, y, r, sx, sy, f) => { if (abs(sx) < .01 || abs(sy) < .01) return; c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(sx, sy); f(); c.restore(); };
  const dots = (c, L, col, w, dx = 0, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + dx * r + r * s, y + dy * r); c.arc(x + dx * r, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); fill(c, col); };
  const puff = (c, L, a, b, w = 3.2) => { dots(c, L, b, w); dots(c, L, a, 0, -.1, -.17, .84); };
  const star4 = (c, x, y, r, col = WHITE, w = 2.6) => { if (r < 2) return; c.beginPath(); c.moveTo(x, y - r); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) c.quadraticCurveTo(x, y, x + a * r * (a ? .8 : 1), y + b * r); c.closePath(); if (w) ink(c, w * 2); fill(c, col); };
  const star5 = (c, x, y, r, rot, col = GOLD, w = 2.8) => { if (r < 2) return; const p = []; for (let i = 0; i < 10; i++) { const a = rot - PI / 2 + i * PI / 5, q = i % 2 ? r * .5 : r; p.push([x + cos(a) * q, y + sin(a) * q]); } shape(c, p, col, w); };
  const ring = (c, x, y, rx, ry, w, col, e = 3) => { if (rx < 2 || w < .6) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (e) ink(c, w + e * 2); ink(c, w, col); };
  // 옆으로 흐르는 붓 줄: 앞이 굵고 꼬리가 가늘다
  const dash = (c, x, y, l, w, col, lw = 2.6) => shape(c, [[x, y - w * .5], [x + w * .8, y], [x, y + w * .5], [x - l, y]], col, lw);
  // 튀어 오른 조선 전립: 파란 몸에 흰 띠
  const hat = (c, x, y, s, r) => at(c, x, y, r, s, s, () => { const w = 3 / s; oval(c, 0, 8, 27, 9, '#22315F', w); blob(c, [[-19, 8], [-20, -14], [-8, -24], [8, -24], [20, -14], [19, 8], [0, 14]], '#2F4C9C', w); c.beginPath(); soft(c, [[-16, 0], [-17, -13], [-6, -21], [2, -20], [-6, -8]]); fill(c, '#4C70CC'); blob(c, [[-20, 6], [-19, -2], [0, 4], [19, -2], [20, 6], [0, 13]], WHITE, w * .8); line(c, [[0, -22], [0, -31]], 4, RED, w * .8); });
  // 나무 둥근 방패
  const shield = (c, x, y, s, r, sq = .75) => at(c, x, y, r, s, s * sq, () => { oval(c, 0, 0, 24, 24, '#B0702C', 3 / s); oval(c, -1.5, -2, 20, 20, '#E3A24A', 0); ring(c, 0, 0, 13, 13, 2.4, '#B0702C', 0); oval(c, 0, 0, 7, 7, '#5A6485', 2.4 / s); });
  const sweat = (c, x, y, s, r) => at(c, x, y, r, s, s, () => { c.beginPath(); c.moveTo(0, -11); c.bezierCurveTo(8, 0, 7, 9, 0, 9); c.bezierCurveTo(-7, 9, -8, 0, 0, -11); c.closePath(); ink(c, 5); fill(c, '#9BE4FF'); });
  const big = e => (e.WX || 24.9) / 24.9, live = e => (e.men || []).filter(m => !m.dead);
  // 맞은 순간의 뾰족 별. k 0~1
  const pow = (c, x, y, r, k, rot = .2) => { if (k <= 0 || k >= 1) return; const g = r * back(min(1, k * 3)) * (1 - inC(k)); [[1, GOLD, 3.4], [.7, LEMON, 0], [.42, WHITE, 0]].forEach(([q, col, w]) => { const p = []; for (let i = 0; i < 16; i++) { const a = rot + i * PI / 8, d = g * q * (i % 2 ? .56 : i % 4 ? .8 : 1.05); p.push([x + cos(a) * d, y + sin(a) * d]); } if (g * q > 2) shape(c, p, col, w); }); };
  // 진 장수가 맞는 순간: 뾰족 별, 튀는 별, 그리고 함께 날아가는 모자와 방패
  function knock(c, t, e, at0, K) {
    const g = e.goal, u = t - at0; if (!g || u < 0 || u > 1.15) return; const x = g.x, y = g.y - g.h * .5, q = u / 1.15, z = 1 - inC(seg(q, .72, 1)), n = min(4, 1 + live(e).length);
    for (let i = 0; i < n; i++) { const X = min(x + (40 + 52 * i) * K * q * 1.5, e.x1 - 6 * K), Y = y - 24 * K - (330 + 60 * R(i + 4)) * K * q * (1 - q) + 60 * K * q * R(i + 8); i === 1 ? shield(c, X, Y, .9 * K * z, i + u * 8) : hat(c, X, Y, .85 * K * z, -.3 + i + u * (5 + i)); }
    for (let i = 0; i < 5; i++) { const a = -2.7 + i * .58, k = outC(seg(u, 0, .5)), s = 1 - inC(seg(u, .25, .6)); star5(c, x + cos(a) * 92 * K * k, y + sin(a) * 78 * K * k + 40 * K * k * k, (11 + 4 * (i % 2)) * K * s, a + u * 5); }
    pow(c, x, y, 82 * K, seg(u, 0, .32));
  }

  // ═════════ 구로다 「물소 떼 우르르」
  // 물소: 발밑 가운데가 원점, 오른쪽을 보고 달린다. g는 다리 박자, mood 0 씩씩 1 메롱 2 신남. 작을 때는 잔무늬를 뺀다
  function buffalo(c, x, y, s, g, mood = 0, tilt = 0, sq = 1) {
    at(c, x, y - 9 * s * abs(sin(g)), tilt, s * (2 - sq), s * sq, () => {
      const w = 3.6 / max(s, .8), S = sin(g), fine = s > .75, both = f => { c.beginPath(); for (const d of [-1, 1]) f(d); };
      const leg = (hx, hy, a, b, col) => { const k = [hx + sin(a) * 28, hy + cos(a) * 28], f = [k[0] + sin(b) * 27, k[1] + cos(b) * 27], n = [cos(b), -sin(b)], d = [sin(b), cos(b)]; c.beginPath(); c.moveTo(hx, hy); c.lineTo(k[0], k[1]); c.lineTo(f[0], f[1]); ink(c, 21 + w * 2); ink(c, 21, col); shape(c, [[f[0] - n[0] * 11, f[1] - n[1] * 11], [f[0] + n[0] * 11, f[1] + n[1] * 11], [f[0] + n[0] * 14 + d[0] * 13, f[1] + n[1] * 14 + d[1] * 13], [f[0] - n[0] * 12 + d[0] * 13, f[1] - n[1] * 12 + d[1] * 13]], '#B9783A', w); };
      leg(40, -50, .75 + .5 * S, .35 + .9 * S, HIDE2); leg(-42, -50, -.75 - .4 * S, -1.25 + .3 * S, HIDE2);
      c.beginPath(); c.moveTo(-66, -84); c.bezierCurveTo(-92, -98, -96, -118 - 14 * S, -112, -112 - 6 * S); ink(c, 7 + w * 2); ink(c, 7, HIDE); blob(c, [[-104, -122], [-122, -130], [-142, -112], [-126, -104], [-106, -102]].map(p => [p[0], p[1] - 6 * S]), INK, w * .6); // 꼬리
      blob(c, [[-84, -60], [-80, -100], [-34, -104], [6, -126], [52, -120], [74, -82], [56, -38], [10, -32], [-30, -36], [-74, -28]], HIDE, w);
      c.beginPath(); soft(c, [[-76, -54], [-30, -58], [20, -52], [62, -64], [54, -38], [10, -33], [-30, -37], [-72, -30]]); fill(c, HIDE2);
      c.beginPath(); soft(c, [[-74, -78], [-70, -98], [-32, -101], [6, -121], [44, -114], [46, -100], [8, -104], [-30, -87]]); fill(c, HIDE3);
      leg(34, -48, 1.0 - .6 * S, 1.15 - .6 * S, HIDE); leg(-52, -50, -.35 + .8 * S, -.95 + .7 * S, HIDE);
      at(c, 80, -70 - 3 * S, .1 + .08 * S, 1.06, 1.06, () => {
        both(d => { c.moveTo(d * 40 + 17, -2); c.ellipse(d * 40, -2, 17, 9, d * .45, 0, TAU); }); ink(c, w * 2); fill(c, HIDE2); both(d => { c.moveTo(d * 41 + 9, -1); c.ellipse(d * 41, -1, 10, 4.5, d * .45, 0, TAU); }); fill(c, '#D98FA0');
        // 금빛 뿔
        both(d => { c.moveTo(d * 6, -14); c.bezierCurveTo(d * 52, -8, d * 84, -34, d * 60, -88); c.bezierCurveTo(d * 58, -56, d * 38, -42, d * 4, -42); c.closePath(); }); ink(c, w * 2.2); fill(c, GOLD);
        both(d => { c.moveTo(d * 22, -15); c.bezierCurveTo(d * 58, -14, d * 80, -40, d * 61, -84); c.bezierCurveTo(d * 70, -46, d * 48, -26, d * 22, -25); c.closePath(); }); fill(c, AMBER);
        both(d => { c.moveTo(d * 28, -37); c.quadraticCurveTo(d * 50, -44, d * 57, -64); }); ink(c, 4.5, LEMON);
        if (fine) { both(d => { for (const [a, b, p, q] of [[27, -39, 30, -16], [41, -45, 49, -22]]) { c.moveTo(d * a, b); c.lineTo(d * p, q); } }); ink(c, 2.8, BRONZE); }
        blob(c, [[-34, -22], [-20, -42], [20, -42], [34, -22], [34, 8], [25, 22], [27, 46], [2, 56], [-22, 46], [-22, 22], [-34, 8]], HIDE, w);
        if (fine) { c.beginPath(); soft(c, [[-28, -20], [-16, -36], [18, -37], [24, -24], [0, -22], [-20, -8]]); fill(c, HIDE3); }
        blob(c, [[-14, -38], [-6, -48], [4, -44], [14, -47], [16, -34], [8, -22], [3, -30], [-5, -20], [-8, -31]], INK, 1);
        if (mood) { const L = 5 * S; blob(c, mood === 1 ? [[6, 42], [22, 40], [24, 60 + L], [14, 68 + L], [5, 58 + L]] : [[-10, 42], [16, 42], [14, 58 + L * .6], [2, 63 + L * .6], [-9, 57]], mood === 1 ? '#FF8FA3' : '#B8344A', w * .8); }
        blob(c, [[-26, 26], [-18, 14], [4, 12], [26, 14], [33, 28], [24, 45], [3, 48], [-18, 44]], SNOUT, w * .9);
        if (fine) { c.beginPath(); soft(c, [[-19, 24], [-10, 17], [12, 16], [22, 20], [4, 24]]); fill(c, '#D3DAEE'); }
        both(d => { c.moveTo(d * 10.5 + 7.7, 28); c.ellipse(d * 10.5 + 3.5, 28, 4.2, 5.4, -d * .3, 0, TAU); }); fill(c, INK);
        both(d => { c.moveTo(d * 15 + 11, -4); c.ellipse(d * 15 + 2, -4, 9, 10.5, 0, 0, TAU); }); ink(c, w * 1.4); fill(c, WHITE); both(d => { c.moveTo(d * 14 + 10.6, -2); c.ellipse(d * 14 + 6, -2, 4.6, 6, 0, 0, TAU); }); fill(c, INK); both(d => { c.moveTo(d * 14 + 9.3, -5); c.arc(d * 14 + 7.5, -5, 2, 0, TAU); }); fill(c, WHITE);
        if (mood < 2) { both(d => poly(c, [[d * 4 + 2, -8], [d * 27 + 2, -20], [d * 28 + 2, -14], [d * 6 + 2, -2]])); ink(c, 1.6); fill(c, INK); }
      });
    });
  }
  // 줄마다 [크기, 앞머리보다 앞선 칸, 다리 박자, 표정, 뒤따르는 물소까지의 칸(0이면 없음)]
  const LANE = [[.68, .2, 3.3, 2, 8.6], [.74, -2.4, 1.2, 0, 7.6], [.84, 2.3, 3.5, 1, 9.8], [.94, -3.5, 2.2, 2, 0], [1.22, .1, .4, 0, 0]];
  const H0 = .75, RUN = 1.15, vel = e => max(60, e.to - e.from) / RUN, near = e => min(1, vel(e) / e.WX / 14); // near: 성 가까이에서 싸워 달릴 길이 짧으면 줄의 앞뒤 차이를 줄이고 뒤따르는 물소를 뺀다
  // 앞머리의 x: 화면 왼쪽 밖에서 들이닥쳐 .75부터는 규칙과 똑같이 달린다
  const front = (t, e) => { const u = t - H0, v = vel(e); return u >= 0 ? e.from + v * u : e.from + v * u - max(0, (e.from + 190 - v * .3) / .09) * u * u; };
  // 먼지 자국: 물소가 지나간 자리마다 피어올랐다 가라앉는다
  function trail(c, t, e, i, K) {
    const [s, o0] = LANE[i], y = e.rows[i], v = vel(e), off = o0 * near(e), st = 92 * K, L = [], end = 1 - inC(seg(t, 2.3, 2.85)), z = .8 + .35 * s; let j = 0;
    for (let x = -230 + 31 * (i % 2); x < e.to - 20 * K; x += max(st, 50), j++) { const X = x + 50 * K * R(j + i * 13), a = min(t - .5, t - (H0 + (X + 120 * s * K - off * e.WX - e.from) / v)); if (a <= 0 || a > 1.1) continue; const r = K * z * (18 + 9 * R(j + i * 7)) * back(seg(a, 0, .2)) * (1 - inC(seg(a, .35, 1.1))) * end, q = outC(seg(a, 0, 1)), Y = y - 9 * K * q; if (r > 7 * K) L.push([X, Y - r * .65, r], [X + r * 1.1, Y - r * .3, r * .72], [X - r * 1.05, Y - r * .25, r * .66]); } // 작아진 덩어리는 방울처럼 보이기 전에 지운다
    if (L.length) puff(c, L, SAND, SAND2, 3 * max(.75, K));
  }
  function lane(c, t, e, i, K) {
    const [s0, o0, g, mood, gap0] = LANE[i], y = e.rows[i], s = s0 * K, v = vel(e), off = o0 * near(e), gap = near(e) < .7 ? 0 : gap0; trail(c, t, e, i, K);
    for (const lag of gap ? [gap, 0] : [0]) {
      const stop = e.to - (lag ? 88 * K : 16 * K) - (i % 2) * 34 * K, F = front(t, e) + (off - lag) * e.WX, X = min(F, stop), over = max(0, F - stop) / v, z = 1 - inC(seg(over, .02, .17)), x = X - 118 * s; // 성에 닿기 전에 급히 멈추며 먼지로 사라진다
      if (x < -300) continue; const G = g + lag + F / (26 * K), S = (e.calm ? .5 : 1) * sin(G), m = lag ? (mood + 1) % 3 : mood;
      if (z > .04) { oval(c, x + 8 * s, y + 3, 96 * s * z, 14 * s * z, 'rgba(26,33,64,.36)'); buffalo(c, x + 20 * s * (1 - z), y, s * (.45 + .55 * z), over > 0 ? 3.4 : G, m, over > 0 ? .1 * (1 - z) : -.04 + .05 * S, 1 - .28 * (1 - z)); puff(c, [[-128, -6, 19], [-150, -16, 15], [-104, 4, 13], [58, 6, 11 + 4 * S], [76, 3, 8]].map(p => [x + p[0] * s, y + p[1] * s, p[2] * s * z]), SAND, SAND2, 2.8); }
      const b = seg(over, .03, .5); if (b > 0 && b < 1) { const L = [], r = min(s, .95 * K) * 30 * back(min(1, b * 3)) * (1 - inC(b)); for (let j = 0; j < 7; j++) { const a = PI + j * PI / 6, d = min(s, .95 * K) * (24 + 50 * outC(b)); L.push([x + 24 * s + cos(a) * d * (j > 3 ? .7 : 1.2), y - 26 * s + sin(a) * d * .8, r * (.62 + .4 * R(j + i))]); } L.push([x + 24 * s, y - 24 * s, r * 1.15]); puff(c, L, SAND, SAND2, 3); }
    }
  }
  const kurodaD = {
    dur: 3,
    under(c, t, e) {
      if (!e.rows) return; const K = big(e), F = front(t, e), a = seg(t, .08, .4) * (1 - seg(t, 2.35, 2.8)); if (a <= 0) return;
      // 우르르 울리는 다섯 줄: 먼저 옅게 깔리고, 달려간 만큼 짙어진다
      c.save(); e.rows.forEach((y, i) => { const h = (9 + i * 2.6) * K, s = LANE[i][0], strip = X => { c.beginPath(); c.moveTo(-420, y - h); c.lineTo(X - 34 * K, y - h); c.quadraticCurveTo(X + 16 * K, y, X - 34 * K, y + h); c.lineTo(-420, y + h); c.closePath(); }; c.globalAlpha = a * .3; strip(mix(e.from - 300, e.to, outC(seg(t, .1 + i * .04, .6 + i * .04)))); fill(c, '#E2B878'); const X = min(e.to, F + LANE[i][1] * near(e) * e.WX) - 60 * s * K; if (X > -300) { c.globalAlpha = a * .55; strip(X); fill(c, '#E9C48A'); } }); c.restore();
      // 덜덜 튀는 자갈
      const P = []; for (let i = 0; i < 16; i++) { const X = mix(e.from, e.to, (i + .5) / 16), y = e.rows[i * 2 % 5] + 8 * K * (R(i) - .5), k = seg(t, .08 + .02 * i, .3 + .02 * i) * (1 - seg(F + 40 * K - X, 0, 50 * K)); if (k > 0) P.push([X, y - (e.calm ? 3 : 15) * K * abs(sin(t * 19 + i * 1.9)) * seg(t, .1, .7), (3 + 2.4 * R(i + 5)) * K * k]); } dots(c, P, '#8F6A45', 2.2);
      // 왼쪽 끝에서 먼저 피어오르는 흙먼지
      const b = back(seg(t, .12, .5)) * (1 - inC(seg(t, .75, 1.25))); if (b > 0) puff(c, Array.from({ length: 18 }, (_, i) => [min(-40, e.from - 260 * K) - (240 * R(i) + 60 * (1 - b)) * K, mix(e.yA, e.yB, i / 17) - 26 * K * R(i + 3), (24 + 15 * R(i + 6) + (e.calm ? 0 : 3 * sin(t * 24 + i * 2))) * K * b]), SAND, SAND2, 3);
      e.rows.forEach((y, i) => { if (y <= e.goal.y + 10 * K) lane(c, t, e, i, K); });
    },
    over(c, t, e) {
      if (!e.rows) return; const K = big(e), v = vel(e);
      // 앞머리가 닿은 병사마다 짧게 퍽
      for (const m of e.men || []) { const u = t - (H0 + (m.x - e.from) / v); if (u > 0 && u < .23) pow(c, m.x + 4 * K, m.y - m.h * .5, 40 * K, u / .23, m.y); }
      e.rows.forEach((y, i) => { if (y > e.goal.y + 10 * K) lane(c, t, e, i, K); }); knock(c, t, e, e.beat || 1.05, K);
    },
  };

  // ═════════ 히데요시 「황금 찻집 쿵」
  const koban = (c, x, y, r, rot, sp) => { if (r > 2) at(c, x, y, rot, max(.35, abs(cos(sp))), 1, () => { oval(c, 0, 0, r * .68, r, AMBER, 2.8); oval(c, -r * .05, -r * .06, r * .56, r * .86, GOLD); c.beginPath(); for (const q of [-.42, -.14, .14, .42]) { c.moveTo(-r * .3, q * r); c.lineTo(r * .22, q * r); } ink(c, max(1.6, r * .09), AMBER); oval(c, -r * .28, -r * .46, r * .1, r * .22, CREAM, 0, .4); }); };
  const coin = (c, x, y, r, rot, sp) => { if (r > 2) at(c, x, y, rot, max(.3, abs(cos(sp))), 1, () => { oval(c, 0, 0, r, r, AMBER, 2.8); oval(c, -r * .07, -r * .09, r * .82, r * .82, GOLD); c.beginPath(); c.rect(-r * .24, -r * .24, r * .48, r * .48); ink(c, 2.4); fill(c, BRONZE); c.beginPath(); c.arc(0, 0, r * .62, PI * 1.05, PI * 1.5); ink(c, max(1.8, r * .14), CREAM); }); };
  // 김이 나는 금 찻잔과 튀는 녹차
  const cup = (c, x, y, s, r) => at(c, x, y, r, s, s, () => { const w = 3 / s;
    for (const [w1, col] of [[7 + w * 2, INK], [7, WHITE]]) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 9, -28); c.bezierCurveTo(d * 9 + 10, -36, d * 9 - 10, -43, d * 9 + 2, -53); ink(c, w1, col); } dots(c, [[-30, -30, 6], [31, -33, 7], [-38, -44, 4], [27, -50, 4]], TEA, 2.6);
    c.beginPath(); c.moveTo(-25, -16); c.bezierCurveTo(-24, 10, -14, 17, 0, 17); c.bezierCurveTo(14, 17, 24, 10, 25, -16); c.closePath(); ink(c, w * 2); fill(c, GOLD); c.beginPath(); c.moveTo(4, 16); c.bezierCurveTo(16, 14, 23, 6, 24, -14); c.lineTo(13, -14); c.bezierCurveTo(13, 2, 10, 10, 4, 16); c.closePath(); fill(c, AMBER); shape(c, [[-10, 16], [10, 16], [12, 23], [-12, 23]], AMBER, w); oval(c, 0, -16, 25, 7, LEMON, w); oval(c, 0, -15, 19, 4.4, TEA2); c.beginPath(); c.moveTo(-17, -5); c.quadraticCurveTo(-16, 4, -10, 9); ink(c, 4, CREAM); });
  // 금빛 찻집: 바닥 가운데가 원점. 너비 약 340, 높이 약 250. open은 문이 열린 정도
  function house(c, t, open = 1) {
    const box = (x, y, w, h, col, lw = 3) => shape(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], col, lw);
    box(-138, -16, 276, 18, AMBER, 4); box(-138, -16, 276, 7, LEMON, 0); box(-118, -134, 236, 118, GOLD, 4); // 섬돌과 벽
    box(-62, -112, 124, 96, '#C97B1B', 3); box(-62, -112, 124, 16, '#A85F14', 0); // 방 안
    for (const x of [-22, 18]) box(x, -96, 4, 58, '#E39A2C', 0); shape(c, [[-62, -38], [62, -38], [62, -16], [-62, -16]], '#C93A2A', 0); shape(c, [[-62, -38], [62, -38], [62, -33], [-62, -33]], '#F2674B', 0);
    // 금 솥과 화로, 김
    box(-20, -44, 40, 18, AMBER, 2.6); blob(c, [[-22, -52], [-20, -74], [0, -80], [20, -74], [22, -52], [0, -42]], GOLD, 3); c.beginPath(); soft(c, [[-15, -56], [-14, -70], [-2, -74], [-6, -62]]); fill(c, CREAM); oval(c, 0, -78, 12, 4, AMBER, 2.4); oval(c, 0, -84, 4, 4, GOLD, 2.2);
    if (open > .6) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 9, -90); c.bezierCurveTo(d * 9 + 8, -97, d * 9 - 8, -101, d * 9 + 2 * sin(t * 6), -108); ink(c, 5, CREAM); }
    // 붉은 비단을 바른 금살 문
    for (const x of [mix(-49, -112, open), mix(3, 66, open)]) { box(x, -112, 46, 96, '#E4553D', 3.4); c.beginPath(); c.moveTo(x + 4, -40); c.lineTo(x + 4, -108); c.lineTo(x + 42, -108); c.closePath(); fill(c, '#FF8163'); c.beginPath(); c.rect(x + 2, -110, 42, 92); for (const q of [16, 30]) { c.moveTo(x + q, -110); c.lineTo(x + q, -18); } for (const q of [-88, -66, -44]) { c.moveTo(x + 2, q); c.lineTo(x + 44, q); } ink(c, 4.6, GOLD); }
    for (const x of [-124, -66, 56, 114]) { box(x, -132, 10, 118, LEMON, 3); box(x + 5, -132, 5, 118, AMBER, 0); } box(-124, -130, 248, 13, AMBER, 3); box(-124, -130, 248, 5, LEMON, 0);
    // 지붕: 끝이 살짝 들린 큰 처마
    const roof = q => { c.beginPath(); c.moveTo(-92, -226); c.bezierCurveTo(-104, -176, -138, -150, -184, -146); c.quadraticCurveTo(-180, -130 + q, -166, -122 + q); c.quadraticCurveTo(0, -142 + q, 166, -122 + q); c.quadraticCurveTo(180, -130 + q, 184, -146); c.bezierCurveTo(138, -150, 104, -176, 92, -226); c.closePath(); };
    roof(0); ink(c, 9); fill(c, AMBER); roof(-13); fill(c, GOLD); c.save(); roof(-13); c.clip();
    c.beginPath(); for (let i = -6; i <= 6; i++) { const a = i * 14.5, b = i * 29; c.moveTo(a, -228); c.bezierCurveTo(a + i * 1.5, -186, b * .82, -160, b, -130); } ink(c, 4, AMBER); c.beginPath(); for (let i = -6; i <= 6; i++) { const a = i * 14.5 + 5, b = i * 29 + 9; c.moveTo(a, -228); c.bezierCurveTo(a + i * 1.5, -186, b * .82, -160, b, -130); } ink(c, 3, LEMON);
    c.globalAlpha = .75; shape(c, [[-74, -230], [-46, -230], [-96, -120], [-138, -120]], CREAM, 0); shape(c, [[-36, -230], [-26, -230], [-68, -120], [-82, -120]], CREAM, 0); c.restore();
    blob(c, [[-112, -232], [-104, -250], [-84, -238], [0, -236], [84, -238], [104, -250], [112, -232], [98, -216], [0, -220], [-98, -216]], GOLD, 4); c.beginPath(); soft(c, [[-96, -231], [0, -234], [96, -231], [0, -227]]); fill(c, CREAM);
    for (const d of [-1, 1]) { blob(c, [[d * 92, -236], [d * 92, -262], [d * 112, -276], [d * 118, -262], [d * 106, -256], [d * 116, -234], [d * 104, -224]], GOLD, 3.6); oval(c, d * 101, -240, 4, 4, INK); } // 지붕 끝 금 장식
  }
  const LAND = 1.1, UP = 2.78, home = e => { const K = big(e), s = (e.spots && e.spots[0]) || e.goal; return [max(60 + 160 * K, min(s.x + 44 * K, e.x1 - 146 * K)), max(s.y - 70 * K, 276 * .7 * K + 6), K]; };
  // 튀어 오른 것의 자리: [x, y, 바닥에 닿은 뒤 지난 시간(닿기 전에는 음수), 나는 시간]
  const throwAt = (x0, y0, x1, y1, h, u, g) => { const vy = Math.sqrt(2 * g * h), T = (vy + Math.sqrt(vy * vy + 2 * g * max(0, y1 - y0))) / g, q = min(u, T), a = u - T, hop = a > 0 && a < .3 ? h * .12 * 4 * (a / .3) * (1 - a / .3) : 0; return [mix(x0, x1, q / T), a > 0 ? y1 - hop : y0 - vy * q + g * q * q / 2, a, T]; };
  const hideD = {
    dur: 3.2,
    under(c, t, e) {
      if (!e.goal) return; const [x, y, K] = home(e), u = t - LAND, HS = max(.7 * K, min(.92 * K, (y - 6) / 276)), gone = seg(t, UP, 3.14), S = e.spots ? e.spots[0] : e.goal, gx = mix(S.x, x - 24 * K, .5), gy = S.y + 22 * K;
      if (u < 0) { const q = outC(seg(t, .08, LAND)); oval(c, x, y + 4 * K, 160 * K * q, 24 * K * q, `rgba(26,33,64,${.2 + .3 * seg(t, .5, LAND)})`); oval(c, S.x, S.y, (S.rx || 90 * K) * back(seg(t, .15, .5)), (S.ry || 60 * K) * back(seg(t, .15, .5)), 'rgba(255,215,102,.45)'); if (t > .15) ring(c, S.x, S.y, (S.rx || 90 * K) * back(seg(t, .15, .5)), (S.ry || 60 * K) * back(seg(t, .15, .5)), 4 * K, GOLD, 2); }
      else { // 금빛으로 물든 땅과 두 겹 물결
        const p = back(seg(u, 0, .22)) * (1 - inC(seg(t, 2.55, 2.95))); c.save(); c.globalAlpha = .92; oval(c, gx, gy + 5 * K, 172 * K * p, 100 * K * p, '#E0A63A'); oval(c, gx, gy, 148 * K * p, 82 * K * p, '#FFD766'); oval(c, gx + 2 * K, gy - 8 * K, 112 * K * p, 56 * K * p, LEMON); c.restore();
        for (const [d, w] of [[0, 13], [.16, 8]]) { const z = seg(u, d, d + .5); if (z > 0 && z < 1) ring(c, gx, gy, (90 + 130 * outC(z)) * K, (52 + 82 * outC(z)) * K, w * K * (1 - z), CREAM, 2.8); } }
      if (t < .58 || gone >= 1) return;
      // 떨어지고 → 눌리고 → 한 번 콩 튀고 → 문이 열린다. 끝에는 움츠렸다가 하늘로 휙
      const fall = seg(t, .58, LAND), hop = u > .13 && u < .37 ? sin((u - .13) / .24 * PI) * 17 * K : 0, crouch = sin(PI * seg(t, 2.6, 2.84)), fy = u < 0 ? -(y + 60) * (1 - fall ** 2) : -hop - (y + 80) * gone ** 2;
      const sq = u < 0 ? -.07 * fall : (u < .13 ? .2 * sin(PI * min(1, .25 + u / .13 * .75)) : u > .37 ? .09 * Math.exp(-(u - .37) * 8) * cos((u - .37) * 24) : -.04) + .15 * crouch - .12 * gone, tilt = u < 0 ? .07 * cos(fall * 7) * (1 - fall * .6) : -.05 * Math.exp(-u * 2.2) * cos(u * 9), low = 1 - min(1, abs(fy) / 260);
      if (u >= 0) oval(c, x, y + 5 * K, 158 * K * low, 19 * K * low, 'rgba(26,33,64,.48)');
      at(c, x, y + fy, tilt, HS * (1 + sq), HS * (1 - sq), () => house(c, t, back(seg(u, .42, .66)) * (1 - seg(t, 2.5, 2.66))));
      const bank = (T0, r0, n) => { const v = t - T0; if (v <= 0 || v > .85) return; const q = outC(seg(v, 0, .6)), r = r0 * K * back(seg(v, 0, .14)) * (1 - inC(seg(v, .25, .85))), L = []; for (const d of [-1, 1]) for (let i = 0; i < n; i++) L.push([x + d * (112 + (34 + 26 * i) * q) * K, y + (8 + 5 * R(i) - 16 * q * R(i + 3)) * K, r * (1.1 - i * .2)], [x + d * (100 + (26 + 24 * i) * q) * K, y - (12 + 14 * q) * K, r * (.7 - i * .1)]); puff(c, L, CREAM, '#F3CE6A', 3); };
      bank(LAND, 27, 3); bank(2.8, 19, 2);
    },
    over(c, t, e) {
      if (!e.goal) return; const [x, y, K] = home(e), u = t - LAND, S = e.spots ? e.spots[0] : e.goal, g = 1500 * K;
      if (u < 0) { // 하늘에서 먼저 떨어지는 금가루와 금화 한 닢: 땡그랑
        const L = []; for (let i = 0; i < 16; i++) { const k = seg(t, .05 + .5 * R(i), .65 + .5 * R(i)); if (k > 0 && k < 1) L.push([x + (R(i + 20) - .5) * 330 * K, y - 230 * K + 270 * K * k, (2 + 3 * R(i + 9)) * K * min(1, 5 * (1 - k))]); } dots(c, L, LEMON, 1.8);
        const a = t - .42, Y = a < 0 ? -40 + (S.y + 30) * seg(t, .1, .42) ** 2 : S.y - 10 - 46 * K * abs(sin(min(PI * 2, a * 11))) * (a > .285 ? .4 : 1); koban(c, S.x + 34 * K + max(0, a) * 34 * K, Y, 17 * K * seg(t, .1, .2) * (1 - seg(t, 1, LAND)), .4 + t * 5, t * 9);
        const f = seg(t, .6, .75); if (f > 0) for (const [d, w, l] of [[-150, 9, 120], [-60, 6, 84], [70, 7, 96], [152, 10, 130]]) { const Y1 = y - (y + 60) * (1 - seg(t, .58, LAND) ** 2) - 250 * K; if (Y1 > 0) line(c, [[x + d * K, Y1 - l * K * f], [x + d * K, Y1]], w * K, CREAM, 2.4); } return; }
      const gone = i => 1 - inC(seg(t, 2.62 + .16 * R(i + 77), 2.95 + .16 * R(i + 77)));
      // 금화 분수: 집 둘레에서 솟았다가 땅에 떨어져 한 번 콩 튀고 눕는다
      for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * 2 - 1, d = a < 0 ? -1 : 1, B = i % 8 === 3, X1 = min(x + d * (56 + 200 * abs(a) ** .8) * K, e.x1 + 4 * K), Y1 = y + (34 + 190 * R(i + 60)) * K, [X, Y, z, T] = throwAt(x + d * (70 + 44 * R(i)) * K, y - 16 * K, X1, Y1, (80 + 135 * R(i + 30)) * K, u, g); if (hypot(X1 - e.boss.x, (Y1 - e.boss.y) * 1.4) < 62 * K) continue;
        const r = (B ? 23 : 10 + 6 * R(i + 9)) * K * back(seg(u, 0, .12)) * gone(i), spin = R(i) * 3 + min(u, T) * 6; if (z > .3) at(c, X, Y, 0, 1, .55, () => (i % 3 ? koban : coin)(c, 0, 0, r, i % 3 ? PI / 2 + (R(i) - .5) : 0, 0)); else (i % 3 ? koban : coin)(c, X, Y, r * (i % 3 ? 1.15 : 1), spin * .5, spin); }
      // 김이 나는 찻잔: 빙글 돌다가 바로 서서 기우뚱
      [[-168, 30, 150, 1], [-126, 158, 112, 1.08], [40, 176, 92, .92], [128, 118, 134, .86]].forEach(([dx, dy, h, s], i) => { const [X, Y, z, T] = throwAt(x + dx * .55 * K, y - 20 * K, min(x + dx * K, e.x1 - 20 * K), y + dy * K, h * K, u, g), d = i % 2 ? 1 : -1; cup(c, X, Y - 22 * s * K, s * K * back(seg(u, 0, .16)) * gone(i + 40), z < 0 ? d * TAU * (1 - u / T) * .999 : d * .3 * Math.exp(-z * 5) * sin(z * 22)); });
      // 반짝이 별과 금가루
      const L = []; for (let i = 0; i < 18; i++) { const k = (u * .55 + R(i + 230)) % 1; L.push([x + (R(i + 200) - .55) * 480 * K, y + (-190 + 370 * k) * K, (2 + 3 * R(i + 260)) * K * min(1, 5 * k, 5 * (1 - k)) * gone(i) * seg(u, 0, .2)]); } dots(c, L, LEMON, 1.8);
      [[-126, -168, 34], [70, -206, 26], [132, -104, 24], [-52, -60, 17], [-196, -20, 20], [-240, 84, 24], [60, 150, 22]].forEach(([dx, dy, r], i) => { const p = e.calm ? .8 : .25 + .75 * abs(sin(u * 3.6 + i * 1.7)); star4(c, x + dx * K, y + dy * K, r * K * p * back(seg(u, .02, .22)) * (1 - seg(t, 2.5, 2.72))); });
      // 눈이 부셔 어쩔 줄 모르는 병사들
      const f = seg(u, .1, .25) * (1 - seg(t, 2.3, 2.6)); if (f > 0) live(e).forEach((m, i) => { if (i % 2) star4(c, m.x + 10 * K, m.y - m.h * .95, 13 * K * f * (e.calm ? 1 : .6 + .4 * abs(sin(u * 5 + i))), LEMON, 2.4); else sweat(c, m.x + 22 * K, m.y - m.h + (e.calm ? 0 : 5 * K * sin(u * 9 + i)), .7 * K * f, .6); });
      knock(c, t, e, e.beat || LAND, K);
    },
  };

  // ═════════ 다치바나 「천둥 한 칼」
  const zig = (A, B, w, sd, n = 6) => { const l = hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, ny = (B[0] - A[0]) / l; return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, d = i && i < n ? (i % 2 ? 1 : -1) * w * (.6 + .6 * R(sd + i)) : 0; return [mix(A[0], B[0], u) + nx * d, mix(A[1], B[1], u) + ny * d]; }); };
  // 뿌리가 굵고 끝이 뾰족한 각진 번개
  const bolt = (c, Z, w, col, lw = 3, g = 1) => { if (g <= 0 || w < .6) return; const n = Z.length - 1, m = max(1, ceil(n * g)), L = Z.slice(0, m + 1), q = n * g - (m - 1); L[m] = [mix(L[m - 1][0], L[m][0], q), mix(L[m - 1][1], L[m][1], q)]; const h = i => i === m ? 0 : w * (i ? (i % 2 ? 1 : .62) : .5) * (1 - .5 * i / m), N = L.map((p, i) => { const a = L[max(0, i - 1)], b = L[min(m, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); shape(c, [...L.map((p, i) => [p[0] + N[i][0] * h(i), p[1] + N[i][1] * h(i)]), ...L.map((p, i) => [p[0] - N[i][0] * h(i), p[1] - N[i][1] * h(i)]).reverse()], col, lw); };
  const bolt2 = (c, Z, w, g = 1, col = VOLT) => { bolt(c, Z, w, col, 3.4, g); bolt(c, Z, w * .42, WHITE, 0, g); };
  // 초승달 한 획: 오른쪽 끝이 앞머리 x와 같다. a는 위 끝(-sp)에서 아래 끝(sp)까지
  const arcOf = (t, e, K) => { const p = seg(t, e.hit || .95, (e.hit || .95) + (e.run || .35)), o = outC(p), F = mix(e.from + 44 * K, e.to, p) + 9 * K * outC(seg(t, 1.3, 1.7)), rx = max(F - e.boss.x - 46 * K * o, mix(66, 170, o) * K); return { x: F - rx, y: e.boss.y - 24 * K, rx, ry: mix(74, 206, o) * K, w: mix(60, 132, o) * K, sp: 2.05, rot: -.16 }; };
  const AP = (A, a, d) => { const q = a / A.sp, g = A.w * max(0, 1 - q * q) ** .8 * min(1, abs(a - A.a0) / .8, abs(a - A.a1) / .55) * d, X = cos(a) * (A.rx - g), Y = sin(a) * (A.ry - g * .56), C = cos(A.rot), S = sin(A.rot); return [A.x + X * C - Y * S, A.y + X * S + Y * C]; };
  const band = (A, d0, d1, a0, a1, n = 36) => { const O = [], I = []; for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); O.push(AP(A, a, d0)); I.push(AP(A, a, d1)); } return O.concat(I.reverse()); };
  // 지금의 획: 위에서 아래로 그어지고, 끝에는 위쪽부터 가늘어지며 앞으로 빠져나간다
  const cutOf = (t, e, K) => { const A = arcOf(t, e, K), f = 1 - inC(seg(t, 1.6, 2.15)); const a0 = mix(-A.sp, A.sp * .5, inC(seg(t, 1.6, 2.15))), a1 = mix(-A.sp, A.sp, outC(seg(t, .88, 1.12))); return { A: { ...A, w: A.w * f, a0, a1 }, f, a0, a1 }; };
  const tachiD = {
    dur: 2.7,
    under(c, t, e) {
      const K = big(e), k = seg(t, .05, .5) * (1 - seg(t, 2.1, 2.6)); if (k <= 0) return;
      c.save(); c.globalAlpha = .5 * k; c.fillStyle = '#10174A'; c.fillRect(-960, -540, 2880, 1620); c.restore();
      if (t < .88) { const g = seg(t, .2, .8); oval(c, e.boss.x, e.boss.y + 2, 74 * K * g, 24 * K * g, 'rgba(127,216,255,.4)'); ring(c, e.boss.x, e.boss.y + 2, 78 * K * (1.5 - .5 * (t * 2.6 % 1)) * g, 26 * K * (1.5 - .5 * (t * 2.6 % 1)) * g, 3.4 * K * g * (t * 2.6 % 1), SKY, 2); return; }
      const { A, f, a0, a1 } = cutOf(t, e, K); if (f <= .02) return;
      c.save(); c.translate(0, 26 * K); c.globalAlpha = .45 * f; c.beginPath(); poly(c, band(A, -.08, 1.05, a0, a1)); fill(c, '#0C1238'); c.restore();
      shape(c, band(A, 0, 1, mix(a0, a1, .045), mix(a1, a0, .045)), DEEP, 5 * K * min(1, f * 2)); for (const [d0, d1, z, col] of [[.1, .86, .88, BLUE], [.16, .6, .84, '#49A6FF'], [.16, .4, .76, SKY]]) { c.beginPath(); poly(c, band(A, d0, d1, mix(a0, a1, (1 - z) / 2), mix(a1, a0, (1 - z) / 2))); fill(c, col); }
    },
    over(c, t, e) {
      const K = big(e), hit = e.hit || .95, run = e.run || .35, fl = e.calm ? 0 : Math.floor(t * 16), s = [e.boss.x + 40 * K, e.boss.y - 68 * K], far = 1 - inC(seg(t, 2.05, 2.65)), come = outC(seg(t, .04, .6)), { A, f, a0, a1 } = cutOf(t, e, K), u = t - hit;
      if (t > .88 && f > .02) { shape(c, band(A, -.05, .13, mix(a0, a1, .06), mix(a1, a0, .06)), VOLT, 3.4 * K); c.beginPath(); poly(c, band(A, -.02, .06, mix(a0, a1, .1), mix(a1, a0, .1))); fill(c, WHITE); } // 획의 날: 바깥 노란 테와 흰 심
      // 먹구름: 양옆에서 몰려와 위를 덮고, 끝나면 다시 갈라진다
      const z = come * far, low = (e.calm ? 0 : 5 * Math.exp(-max(0, t - .72) * 7) * sin((t - .72) * 50) * (t > .72 ? 1 : 0)); if (z > 0) for (const [o, col, col2, hi] of [[1, '#323A70', STORM2], [0, STORM, STORM2, STORM3]]) { const L = []; for (let i = 0; i < 23; i++) { const X = -340 + i * 74 + 34 * R(i + 70 + o * 9) + 5 * sin(t * 2 + i), d = X < 480 ? -1 : 1; L.push([X + d * (1 - z) * 640, (-14 + o * 20 + 24 * R(i + o * 40)) * K - 120 * (1 - z) + low, (36 + 46 * R(i + 9 + o * 20) ** 1.4) * K]); } dots(c, L, col2, 4); dots(c, L, col, 0, -.08, -.16, .86); if (hi) dots(c, L, hi, 0, -.14, -.42, .62); }
      const sky = 40 * K;
      // 예고: 구름 속 짧은 번쩍임과 칼끝에 모이는 토막 번개
      if (t < .9) { for (const [T, X, l] of [[.22, .24, 54], [.42, .72, 70]]) { const q = seg(t, T, T + .2); if (q > 0 && q < 1) bolt2(c, zig([960 * X, sky], [960 * X + 26 * K, sky + l * K], 11 * K, T * 90 | 0, 3), 7 * K * (1 - q * q), min(1, q * 4)); }
        const g = seg(t, .15, .7); for (let i = 0; i < 6; i++) { const q = (t * 1.9 + i / 6) % 1, a = i * PI / 3 + .4 + R(i) * .5, r = mix(84, 18, q) * K, l = 26 * K * sin(PI * q); if (g > 0) bolt2(c, zig([s[0] + cos(a) * (r + l), s[1] + sin(a) * (r + l)], [s[0] + cos(a) * r, s[1] + sin(a) * r], 5 * K, i + fl, 3), 5 * K * sin(PI * q) * g, 1, i % 2 ? VOLT : ICE); } star4(c, s[0], s[1], (10 + 16 * g) * K * g, VOLT, 2.6); }
      // 구름에서 칼로 내리꽂히는 번개
      const g = seg(t, .7, .78), w = 1 - inC(seg(t, 1.1, 1.5)); if (g > 0 && w > 0) { bolt2(c, zig([s[0] - 66 * K, sky + 6 * K], s, 20 * K, 7 + (t > .82 ? fl % 2 * 9 : 0), 6), 17 * K * w, g); const b = back(seg(t, .77, .88)) * w; star4(c, s[0], s[1], 52 * K * b, VOLT, 3); star4(c, s[0], s[1], 28 * K * b, WHITE, 0); }
      if (u < 0) return; const h = back(seg(u, .12, .34)) * (1 - inC(seg(t, 1.55, 1.95)));
      // 획의 바깥 테에서 앞으로 뻗는 노란 번개, 구름에서 떨어지는 곁 번개
      if (h > .03) for (const [a, l, r, wd, sd] of [[-1.2, 78, -.7, 11, 3], [-.62, 92, -.25, 13, 11], [-.08, 58, .1, 12, 23], [.42, 70, .3, 12, 31], [.95, 74, .55, 11, 47]]) { const p = AP(A, a, .05), q = [min(e.x1 + 10 * K, p[0] + cos(r) * l * h * K), p[1] + sin(r) * l * h * K]; bolt2(c, zig(p, q, 13 * K, sd + fl % 3, 4), wd * h * K); }
      for (const [T, dx, l, wd, sd] of [[1.18, .62, 118, 11, 5], [1.34, -.5, 96, 9, 15], [1.62, .3, 104, 9, 29]]) { const q = t - T, X = max(70, min(890, e.boss.x + dx * (e.to - e.from + 60 * K))); if (q > 0 && q < .42) bolt2(c, zig([X, sky], [X + 30 * K, sky + l * K], 15 * K, sd, 4), wd * K * (1 - inC(q / .42)), seg(q, 0, .08)); }
      // 획이 지나간 병사들: 찌릿찌릿, 모자가 붕
      (e.men || []).forEach((m, i) => { const v = t - (hit + run * cl((m.x - e.from) / max(1, e.to - e.from))), Y = m.y - m.h, j = min(1, v * 9) * (1 - seg(t, 1.85, 2.15)); if (v <= 0) return; if (v < .22) pow(c, m.x, m.y - m.h * .5, 34 * K, v / .22, i); if (j > 0 && !m.dead && (i + fl) % 3) for (const d of [-1, 1]) bolt2(c, zig([m.x + d * 20 * K, Y + 10 * K], [m.x + d * 32 * K, Y + 42 * K], 8 * K, i * 3 + d + fl % 2, 3), 6 * K * j, 1, i % 2 ? VOLT : ICE);
        const q = v / .85; if (i % 3 === 0 && q < 1) hat(c, m.x + 16 * K * q, Y - 4 * K - 330 * K * q * (1 - q), .86 * K * back(min(1, q * 7)) * (1 - inC(seg(q, .8, 1))), (i % 2 ? 1 : -1) * q * 5); });
      knock(c, t, e, e.beat || 1.05, K);
    },
  };

  const safe = o => { for (const k of ['under', 'over']) { const f = o[k]; o[k] = (c, t, e) => { c.save(); try { f.call(o, c, t, e || {}); } finally { c.restore(); } }; } return o; }; // 선 굵기·투명도가 밖으로 새지 않게 한다
  [kurodaD, hideD, tachiD].forEach(safe);
  return { kurodaD, hideD, tachiD };
})();
