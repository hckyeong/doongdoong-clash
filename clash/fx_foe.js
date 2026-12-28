// 일본군 이펙트: 조총 일제 사격, 광역 병기(대통·불단지), 대장 광역기(불화살 비·땅 가르기). 약속: contract.md 5장
//  - 모두 넘겨받은 값만으로 그린다. 일본군은 왼쪽에서 오른쪽으로 쏜다.
//  - zone의 a.w는 띠의 전체 폭(px). quake가 그리는 띠의 폭은 quake.w.
//  - rain.at(i) = i번째 자리에 불화살이 꽂히는 때, quake.head(t) = 갈라진 앞머리(0~1).
//  - blast의 고리는 rx, ry(피해 범위)에서 멈춘다. rain이 남기는 불과 예고는 rain이 스스로 그린다.
const FXF = (() => {
  const INK = '#1A2140', RED = '#E44036', DRED = '#A8262F', LRED = '#FF7A5C', GOLD = '#FFC42E', DGOLD = '#D98E1F', LGOLD = '#FFE58A', FIRE = '#FF7A1F',
    CREAM = '#FFF6E4', CSHADE = '#E3CDB9', FOAM = '#E9FBFF', SKY = '#8CEAF4', SEA = '#2CC0F2', IRON = '#66708A', IRON2 = '#3B4260', IRON3 = '#A9B4CC',
    SOOT = '#4A4660', SOOT2 = '#2C2A45', SOIL = '#B9824A', SOIL2 = '#7E5230', SOIL3 = '#E2B878', WOOD = '#A8632F', CLAY = '#C4683A', CLAY2 = '#8F4126', CLAY3 = '#E8966A';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, sqrt = Math.sqrt, atan2 = Math.atan2;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2;
  const boing = (t, f = 16, d = 5) => t <= 0 ? 0 : Math.exp(-t * d) * sin(t * f);
  const h01 = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- 그리기 도우미
  const at = (c, x, y, r, sx, sy, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx || .001, sy || .001); f(); c.restore(); };
  const ink = (c, w = 3, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const path = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const poly = (c, p, fill, w = 3, col = INK) => { c.beginPath(); path(c, p); if (w) ink(c, w * 2, col); if (fill) { c.fillStyle = fill; c.fill(); } };   // 외곽선은 바깥으로만 두껍다
  const oval = (c, x, y, rx, ry, fill, w = 3, r = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, .1), max(ry, .1), r, 0, TAU); if (w) ink(c, w * 2); if (fill) { c.fillStyle = fill; c.fill(); } };
  const line = (c, p, w, col, edge = 3) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (edge) ink(c, w + edge * 2); ink(c, w, col); };
  const star = (c, x, y, R, r, n, rot, fill, w = 3) => { if (R < 2) return; const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r : R; p.push([x + cos(a) * q, y + sin(a) * q]); } poly(c, p, fill, w); };
  const chip = (c, x, y, r, rot, a, w = 2) => r < 2 ? 0 : at(c, x, y, rot, 1, 1, () => poly(c, [[-r, -r * .5], [r * .2, -r], [r, r * .1], [-r * .1, r * .9]], a, w));
  const ring = (c, x, y, rx, ry, w, col, e = 3) => { if (rx < 2 || w < .6) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + e * 2); ink(c, w, col); };
  const shadow = (c, x, y, w) => { c.fillStyle = 'rgba(26,33,64,.28)'; c.beginPath(); c.ellipse(x, y, max(w, 1), max(w * .36, .5), 0, 0, TAU); c.fill(); };
  // 뾰족하고 들쭉날쭉한 폭발 모양
  const jag = (x, y, rx, ry, n, rot, id, deep = .62) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? deep * (.9 + .2 * h01(i + id)) : .82 + .34 * h01(i + id); p.push([x + cos(a) * rx * q, y + sin(a) * ry * q]); } return p; };
  // 뭉게구름: 동그라미를 한 덩어리로 칠해 바깥에만 외곽선이 남는다
  const dots = (c, L, fill, w, dx = 0, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + dx * r + r * s, y + dy * r); c.arc(x + dx * r, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const puff = (c, L, a = '#fff', b = CSHADE, w = 3, top) => { dots(c, L, b, w); dots(c, L, a, 0, -.08, -.17, .82); if (top) dots(c, L, top, 0, -.2, -.36, .42); };
  // 불꽃 혀: 끝이 뾰족하고 세 겹
  const tongue = (c, x, y, w, h, lean) => { c.moveTo(x - w * .5, y); c.quadraticCurveTo(x - w * .72, y - h * .42, x + lean, y - h); c.quadraticCurveTo(x + w * .2 + lean * .2, y - h * .62, x + w * .5, y); c.quadraticCurveTo(x, y + w * .34, x - w * .5, y); };
  const FL = [[1, RED], [.72, FIRE], [.4, LGOLD]];
  const fire = (c, x, y, w, h, t, id = 0, n = 3, lw = 3) => { if (h < 3 || w < 2) return; const T = []; for (let j = 0; j < n; j++) { const u = n > 1 ? j / (n - 1) * 2 - 1 : 0, f = .82 + .18 * sin(t * (11 + j * 2.3) + id * 2.1 + j * 1.9); T.push([x + u * w * .36, y - abs(u) * 1.5, w * (n > 1 ? .62 : 1), h * (1 - .42 * abs(u)) * f, w * (.1 * sin(t * 8 + id + j) + u * .12)]); }
    FL.forEach(([s, col], l) => { c.beginPath(); for (const q of T) tongue(c, q[0], q[1] - l * .6, q[2] * s, q[3] * (s + .04), q[4] * s); if (!l && lw) ink(c, lw * 2); c.fillStyle = col; c.fill(); }); };
  // 날아가는 불똥: 머리는 둥글고 꼬리가 뾰족하다. rot는 가는 쪽
  const ember = (c, x, y, r, L, rot, w = 2.5) => r < 1.5 ? 0 : at(c, x, y, rot, 1, 1, () => FL.forEach(([s, col], l) => { c.beginPath(); c.arc(0, 0, r * s, -PI / 2, PI / 2); c.quadraticCurveTo(-L * .3 * s, r * s, -L * s, 0); c.quadraticCurveTo(-L * .3 * s, -r * s, 0, -r * s); c.closePath(); if (!l) ink(c, w * 2); c.fillStyle = col; c.fill(); }));
  // 한 점에서 튀어 올랐다 떨어지는 자리
  const toss = (x, y, rx, ry, up, u, a) => [x + cos(a) * rx * u, y + sin(a) * ry * u - up * 4 * u * (1 - u)];
  // 불화살. (x, y)가 촉, rot는 나는 쪽
  const farrow = (c, x, y, rot, s, t, id, tail = 26) => at(c, x, y, rot, s, s, () => { line(c, [[-44, 0], [-4, 0]], 3, WOOD, 2); poly(c, [[-48, 0], [-55, -7], [-42, -6], [-36, 0], [-42, 6], [-55, 7]], RED, 2); const f = 1 + .14 * sin(t * 40 + id * 3); ember(c, -3, 0, 7.5, tail * f, 0, 2.2); });

  // =====================================================================
  // 병사
  const aim = {
    draw(c, k, a) {
      if (k <= 0 || k > 1) return; const { x, y, tx, ty } = a, A = atan2(ty - y, tx - x), D = Math.hypot(tx - x, ty - y), L = D * out(seg(k, .08, .4)), hot = seg(k, .75, 1);
      // 조준선: 총구에서 뻗어 나가고, 쏘기 바로 앞에 조금 굵어진다
      if (L > 14) { const p = [[x + cos(A) * 10, y + sin(A) * 10], [x + cos(A) * L, y + sin(A) * L]]; line(c, p, 5 + hot * 1.6, CREAM, 0); line(c, p, 2.6 + hot * 1.4, RED, 0); }
      // 겨눈 자리: 네 귀퉁이가 조여든다
      const m = seg(k, .32, .5); if (m > 0) { const r = lerp(24, 11, out(seg(k, .32, .95))) * (.6 + .4 * back(m)), q = (1 - out(seg(k, .32, .95))) * .9; at(c, tx, ty, q, 1, 1, () => { for (let i = 0; i < 4; i++) at(c, 0, 0, i * PI / 2, 1, 1, () => poly(c, [[r + 8, -5], [r - 4, 0], [r + 8, 5]], i % 2 ? RED : LRED, 2)); }); oval(c, tx, ty, 2.6 + hot * 1.6, 2.6 + hot * 1.6, RED, 1.6); }
      // 화승 불씨: 총구 조금 뒤 위에서 반짝인다
      const X = x - cos(A) * 15, Y = y - sin(A) * 15 - 8, b = a.calm ? .85 : .72 + .28 * sin(k * 34), g = seg(k, 0, .14); for (let i = 0; i < 2; i++) { const u = (k * 1.7 + i * .5) % 1; oval(c, X - 5 * u + 3 * sin(u * 6 + i), Y - 7 - 17 * u, 3.6 * sin(u * PI) * g, 3.6 * sin(u * PI) * g, '#fff', 1.4); }
      star(c, X, Y, (9 + 5 * hot) * b * g, 3.4 * g, 4, k * 3, GOLD, 2); oval(c, X, Y, 2.6 * g, 2.6 * g, '#fff', 0);
    },
  };

  const SHOT = [0, .09, .18], MARK = [.56, .8, 1];
  const volley = {
    dur: .7,
    draw(c, t, a) {
      if (t < 0 || t >= .7) return; const { x, y, tx, ty } = a, A = atan2(ty - y, tx - x), C = cos(A), S = sin(A), D = Math.hypot(tx - x, ty - y), fly = .05 + D / 4200;
      const mz = i => [x, y + (i - 1) * 9], to = i => [tx, ty + (i - 1) * 4], on = (i, q) => { const m = mz(i), z = to(i); return [lerp(m[0], z[0], q), lerp(m[1], z[1], q)]; };
      // 화약 연기: 세 발이 한 덩어리로 커졌다가 뒤로 흐르며 졸아든다
      const L = []; for (let i = 0; i < 3; i++) { const u = t - SHOT[i] - .015; if (u <= 0) continue; const m = mz(i), grow = out(seg(u, 0, .16)), die = seg(t, .3 + i * .02, .69);
        for (let j = 0; j < 6; j++) { const s = i * 7 + j, f = (j - .6) * 11 * out(seg(u, 0, .14)), side = (h01(s) - .5) * (24 + 22 * grow), r = (12 + 11 * h01(s + 3)) * (j === 5 ? .72 : 1) * grow * (1 - inn(cl(die * (1 + .35 * h01(s + 6))))); L.push([m[0] + C * f - 66 * u * u * 2.6 - 10 * u, m[1] + S * f + side * .8 - (44 + 22 * h01(s + 8)) * u, r]); } }
      if (L.length) { c.save(); c.globalAlpha *= 1 - .55 * seg(t, .42, .68); puff(c, L, '#fff', CSHADE, 3, null); c.restore(); }
      for (let i = 0; i < 3; i++) { const u = t - SHOT[i]; if (u < 0) continue; const m = mz(i), z = to(i), B = atan2(z[1] - m[1], z[0] - m[0]), q = seg(u, 0, fly), len = Math.hypot(z[0] - m[0], z[1] - m[1]);
        // 지나간 자취
        const g = 1 - seg(u, fly, fly + .13); if (g > 0 && q > .1) at(c, m[0], m[1], B, 1, 1, () => { const e = len * q, s = len * seg(u, fly * .7, fly + .13); if (e - s > 8) poly(c, [[s, 0], [lerp(s, e, .6), -2.6 * g], [e, -1.5], [e, 1.5], [lerp(s, e, .6), 2.6 * g]], i % 2 ? LGOLD : CREAM, 1.8); });
        // 총알: 굵고 짧은 줄
        if (u < fly + .035) at(c, m[0], m[1], B, 1, 1, () => { const e = 26 + (len + 12) * (u / fly), s = max(e - 74, 12); poly(c, [[s, 0], [e - 16, -6.5], [e, -4.5], [e + 9, 0], [e, 4.5], [e - 16, 6.5]], GOLD, 3); poly(c, [[lerp(s, e, .35), 0], [e - 14, -2.8], [e + 2, 0], [e - 14, 2.8]], '#fff', 0); });
        // 맞은 자국: 줄 위 세 곳에서 각진 별
        const f = MARK[i], hu = u - fly * f, h = on(i, f); if (hu > 0 && hu < .2) { const k = hu / .2, R = (i === 2 ? 30 : 23) * back(min(k * 3.2, 1)) * (1 - inn(k)); star(c, h[0], h[1], R, R * .44, 6, .3 + i, RED, 3); star(c, h[0], h[1], R * .68, R * .3, 6, .3 + i, k < .35 ? '#fff' : GOLD, 0); for (let j = 0; j < 4; j++) { const w = B + (j - 1.5) * .75, d = 18 + 30 * out(k); chip(c, h[0] + cos(w) * d, h[1] + sin(w) * d, 6.5 * (1 - k), j + k * 5, j % 2 ? '#fff' : GOLD, 1.8); } }
        // 총구 불꽃
        if (u < .1) { const k = u / .1, s = (k < .25 ? .7 + 1.4 * k : 1.05 - .75 * (k - .25)) * 1.02; at(c, m[0], m[1], B, s, s * (1 - k * .35), () => { poly(c, [[-8, 0], [0, -8], [8, -23], [17, -10], [34, -17], [33, -6], [60, 0], [33, 6], [34, 17], [17, 10], [8, 23], [0, 8]], FIRE, 3); poly(c, [[-3, 0], [4, -6], [11, -13], [18, -6], [42, 0], [18, 6], [11, 13], [4, 6]], GOLD, 0); poly(c, [[0, 0], [9, -5], [27, 0], [9, 5]], '#fff', 0); }); } }
    },
  };

  const arc = (a, k, H) => [lerp(a.x0, a.x, k), lerp(a.y0, a.y, k) - H * 4 * k * (1 - k)];
  const dirOf = (a, k, H) => { const p = arc(a, k - .02, H), q = arc(a, k + .02, H); return atan2(q[1] - p[1], q[0] - p[0]); };
  const shell = {
    draw(c, k, a) {
      if (k <= 0 || k >= 1) return; const H = 60, p = arc(a, k, H), r = dirOf(a, k, H), step = cl(13 / (Math.hypot(a.x - a.x0, a.y - a.y0) || 1), .02, .09); shadow(c, p[0], lerp(a.y0 + 26, a.y, k), 13 + 5 * k);
      const L = []; for (let i = 1; i < 9; i++) { const q = k - i * step; if (q <= 0) break; const z = arc(a, q, H); L.push([z[0], z[1] - i * 1.6 + 4 * sin(i * 2.4 + 1), (12.5 - i * 1.25) * (i === 1 ? .8 : 1)]); }
      if (L.length) puff(c, L, SOOT, SOOT2, 2.6);
      at(c, p[0], p[1], r, 1, 1, () => { poly(c, [[-6, -13], [-30, -8], [-20, -1], [-36, 5], [-18, 7], [-6, 13]], FIRE, 2.6); poly(c, [[-6, -8], [-22, -3], [-15, 1], [-24, 4], [-6, 8]], LGOLD, 0); });
      oval(c, p[0], p[1], 14, 14, IRON2, 3); oval(c, p[0] - 2, p[1] - 2.5, 10.5, 10, IRON, 0); oval(c, p[0] - 4.5, p[1] - 6, 4.6, 3, '#fff', 0, -.6);
    },
  };

  const pot = {
    draw(c, k, a) {
      if (k <= 0 || k >= 1) return; const H = 120, p = arc(a, k, H), rot = k * TAU * 1.6 - .5, fx = p[0] + cos(rot - PI / 2) * 27, fy = p[1] + sin(rot - PI / 2) * 27; shadow(c, p[0], lerp(a.y0 + 26, a.y, k), 9 + 9 * abs(k * 2 - 1));
      // 불똥 꼬리
      for (let i = 8; i > 0; i--) { const q = k - i * .03; if (q <= 0) continue; const z = arc(a, q, H), s = 1 - i / 9, o = i % 2 ? 1 : -1; star(c, z[0] + o * (3 + i) * .8, z[1] + o * 3 + i * 1.3, 11 * s + 2, 4 * s + 1, 4, i + k * 9, i % 3 ? GOLD : FIRE, 2); }
      at(c, p[0], p[1], rot, 1, 1, () => { line(c, [[0, -15], [2, -21], [0, -26]], 3, CREAM, 2); poly(c, [[-7, -12], [-6, -19], [6, -19], [7, -12]], CLAY2, 3); oval(c, 0, 0, 16, 15, CLAY2, 3); oval(c, -1.8, -2.4, 13, 11.6, CLAY, 0); oval(c, -5.5, -7, 5, 3, CLAY3, 0, -.6); line(c, [[-15.5, 1], [-7, 5], [7, 5], [15.5, 1]], 3.4, LGOLD, 1.8); poly(c, [[-4, 1], [4, 1], [5, 9], [-5, 9]], RED, 1.8); });
      ember(c, fx, fy, 7.5, 24, dirOf(a, k, H), 2.4); star(c, fx, fy, 8, 3.2, 4, k * 20, '#fff', 0);
    },
  };

  // 툰 폭발 덩어리: 번쩍 → 세 겹 불덩이 → 속이 검게 뚫리며 졸아든다
  const boom = (c, x, y, R, t, id) => {
    if (t < .07) { const k = t / .07; star(c, x, y, R * (.7 + .75 * k), R * .42, 8, id, '#fff', 4); return; }
    const u = t - .07, g = .72 + .38 * out(seg(u, 0, .16)), die = seg(u, .16, .44); if (die >= 1) return; const s = R * g * (1 - inn(die) * .75), up = 26 * u * R / 40, r = id + u * .7;
    const L = []; for (let i = 0; i < 7; i++) { const w = i * TAU / 7 + id, d = s * (.72 + .2 * die); L.push([x + cos(w) * d, y - up * 1.5 + sin(w) * d * .72, s * (.36 + .16 * h01(i + id)) * out(seg(u, .06, .22)) * (1 - inn(die))]); } puff(c, L, SOOT, SOOT2, 3);
    poly(c, jag(x, y - up, s, s * .88, 9, r, id), RED, 3.5); poly(c, jag(x, y - up, s * .78, s * .68, 9, r, id), FIRE, 0); poly(c, jag(x, y - up * .9, s * .55, s * .47, 8, r + .2, id + 4), GOLD, 0);
    const h = seg(u, .04, .3); if (h < .5) poly(c, jag(x, y - up * .8, s * .3 * (1 - h), s * .26 * (1 - h), 7, r, id + 9), '#fff', 0); else poly(c, jag(x, y - up, s * .62 * (h - .5), s * .54 * (h - .5), 7, r, id + 9), DRED, 0);
  };
  // 치솟는 흙기둥·물기둥
  const spout = (c, x, y, W, H, t, sea, id) => { const up = back(seg(t, .02, .15)), dn = inn(seg(t, .26, .62)), h = H * up * (1 - dn); if (t <= .02 || h < 4) return;
    const col = sea ? [SEA, SKY, FOAM] : [SOIL2, SOIL, SOIL3], L = [];
    for (const i of [0, 6, 1, 5, 2, 4, 3]) { const u = i - 3, q = h * (1 - abs(u) * .2) * (.85 + .3 * h01(i + id)), bx = x + u * W * .17, tx = x + u * W * (.33 + .16 * dn), b = W * .17, by = y + 5 - abs(u) * 2, top = by - q, m = by - q * .5, r = W * (.17 - abs(u) * .012) * (.85 + .35 * h01(i + id + 5)) * (1 - dn * .7);
      const col3 = (l, w, o) => { c.beginPath(); c.moveTo(bx - b, by); c.quadraticCurveTo(bx - b * .5, m, tx - r * .8, top); c.lineTo(tx + r * .8 * w, top); c.quadraticCurveTo(bx + b * (.6 * w), m, bx + b * w, by); c.closePath(); if (o) ink(c, 6); c.fillStyle = l; c.fill(); };
      col3(col[0], 1, 1); col3(col[1], .1, 0); L.push([tx, top - r * .1, r], [tx + r * .8 * (u < 0 ? -1 : 1), top + r * .7, r * .62]); if (i % 2) L.push([tx + u * 3, top - r * 1.15, r * .55]); }
    puff(c, L, sea ? '#fff' : SOIL3, sea ? SKY : SOIL, 3); };

  const blast = {
    dur: .75,
    draw(c, t, a) {
      if (t < 0 || t >= .75) return; const { x, y, rx, ry, kind, sea } = a, S = cl(rx / 75, .6, 1.5), id = kind === 'pot' ? 3 : kind === 'arrow' ? 8 : 5;
      // 바닥: 번쩍임과 피해 범위까지 퍼지는 고리
      const g = out(seg(t, 0, .24)), f = 1 - seg(t, .3, .6), fl = 1 - seg(t, .06, .3); if (fl > 0) { c.beginPath(); c.ellipse(x, y, rx * g, ry * g, 0, 0, TAU); c.fillStyle = sea ? `rgba(233,251,255,${.55 * fl})` : `rgba(255,196,46,${.5 * fl})`; c.fill(); }
      ring(c, x, y, rx * g, ry * g, 9 * f, sea && kind === 'shell' ? FOAM : GOLD); if (t > .05) ring(c, x, y, rx * g * .74, ry * g * .74, 4.5 * f, sea ? SKY : FIRE, 2.4);
      const D = (n, col, up, r0) => { const u = seg(t, .04, .62); if (u > 0 && u < 1) for (let i = 0; i < n; i++) { const w = i * TAU / n + h01(i + id) * .7, p = toss(x, y - 12 * S, rx * (.7 + .35 * h01(i + 4)), ry * (.8 + .3 * h01(i + 7)), up * S * (.6 + .6 * h01(i + 2)), u, w); chip(c, p[0], p[1], r0 * S * (.7 + .6 * h01(i + 9)) * (1 - inn(u)), i + u * 9, col[i % col.length]); } };
      if (kind === 'shell') { spout(c, x, y, 74 * S, (sea ? 132 : 108) * S, t, sea, id); boom(c, x, y - 14 * S, 38 * S, t, id); D(11, sea ? [FOAM, SKY, IRON] : [SOIL, SOIL2, SOIL3, IRON], sea ? 96 : 84, 10); }
      else if (kind === 'pot') {
        // 불이 사방으로 튄다: 고리 가장자리에 떨어져 작은 불이 된다
        const u = seg(t, .04, .4), F = []; for (let i = 0; i < 10; i++) { const w = i * TAU / 10 + .3; F.push([w, sin(w)]); } F.sort((p, q) => p[1] - q[1]);
        const go = front => F.forEach(([w, s], i) => { if ((s > .2) !== front) return; const H = 46 * S * (.7 + .6 * h01(i + 3)), d = .86 + .1 * h01(i), p = toss(x, y - 10 * S * (1 - u), rx * d, ry * d, H, u, w), q = toss(x, y - 10 * S * (1 - min(u + .05, 1)), rx * d, ry * d, H, u + .05, w); if (u > 0 && u < 1) ember(c, p[0], p[1], 9 * S, 38 * S, atan2(q[1] - p[1], q[0] - p[0])); else if (u >= 1) { const z = sin(seg(t, .4, .75) * PI) ** .6; fire(c, p[0], p[1] + 3, 17 * S * z, 26 * S * z, t, i, 1, 2.5); } });
        go(false); boom(c, x, y - 20 * S, 46 * S, t, id); go(true); D(7, [CLAY, CLAY2, CLAY3], 70, 8);
      } else {
        const z = back(seg(t, .02, .14)) * (1 - inn(seg(t, .2, .55))); if (z > .05) for (const i of [0, 4, 1, 3, 2]) fire(c, x + (i - 2) * 21 * S, y + 4 - abs(i - 2) * 3, 30 * S * z, (76 - abs(i - 2) * 17) * S * z, t, i, 1, 3); boom(c, x, y - 14 * S, 34 * S, t, id);
        const u = seg(t, .04, .6); if (u > 0 && u < 1) for (let i = 0; i < 6; i++) { const p = toss(x, y - 12, rx * .9, ry * .9, 64 * S * (.6 + .6 * h01(i + 5)), u, i * 1.05 + .4), r = 11 * S * (1 - inn(u)); at(c, p[0], p[1], i + u * 11, 1, 1, () => line(c, [[-r, 0], [r, 0]], 3.4, i % 2 ? WOOD : RED, 2)); }
        if (sea) D(6, [FOAM, SKY], 60, 8);
      }
    },
  };

  // 불이 남는 자리: 가장자리와 안쪽에 고르게 흩어 놓고 뒤에서부터 그린다
  const SPOT = Array.from({ length: 11 }, (_, i) => { const w = i * 2.4 + .5, d = sqrt((i + .6) / 11) * .84; return [cos(w) * d, sin(w) * d, i]; }).sort((a, b) => a[1] - b[1]);
  const burn = {
    draw(c, t, a) {
      const { x, y, rx, ry, left = 9, sea, calm } = a, s = out(seg(t, 0, .18)) * io(seg(left, 0, .5)), S = cl(rx / 75, .65, 1.4), T = calm ? t * .4 : t; if (s <= .02) return;
      c.beginPath(); path(c, jag(x, y, rx * .95 * (.7 + .3 * s), ry * .95 * (.7 + .3 * s), 12, .2, 21, .84)); c.fillStyle = sea ? `rgba(26,33,64,${.34 * s})` : `rgba(74,34,30,${.5 * s})`; c.fill();
      c.beginPath(); path(c, jag(x, y, rx * .76 * s, ry * .74 * s, 11, .5, 33, .8)); c.fillStyle = `rgba(255,122,31,${.55 * s})`; c.fill();
      if (sea) for (let i = 0; i < 3; i++) { const u = (T * .5 + i / 3) % 1; c.beginPath(); c.ellipse(x, y, rx * (.62 + .42 * u), ry * (.62 + .42 * u), 0, i * 2 + .3, i * 2 + 1.7); c.save(); c.globalAlpha *= sin(u * PI) * s; ink(c, 4, FOAM); c.restore(); }
      for (const [u, v, i] of SPOT) { const z = s * S * (.72 + .42 * h01(i + 5)), X = x + u * rx, Y = y + v * ry; fire(c, X, Y + 4, 25 * z, 35 * z, T, i, i % 3 ? 3 : 1, 2.6); const q = (T * 1.3 + h01(i)) % 1; if (i % 3 === 0) star(c, X + 9 * sin(q * 5 + i), Y - 26 * z - 30 * q, 5.5 * (1 - q) * s, 2.4, 4, q * 4, GOLD, 1.6); }
    },
  };

  // ---------- 광역기 예고
  const MARKUP = c => { poly(c, [[-9, -34], [10, -34], [6, 6], [-5, 6]], RED, 3.5); poly(c, [[-9, -34], [2, -34], [1, 6], [-5, 6]], LRED, 0); poly(c, [[0, 12], [9, 20], [0, 28], [-9, 20]], RED, 3.5); };
  const hatch = (c, x0, x1, y0, y1, off) => { c.beginPath(); const H = y1 - y0, g = 30; for (let x = x0 - H - g + off % g; x < x1 + g; x += g) { c.moveTo(x, y1); c.lineTo(x + H, y0); c.lineTo(x + H + 13, y0); c.lineTo(x + 13, y1); } c.fillStyle = 'rgba(168,38,47,.5)'; c.fill(); };
  const zone = {
    draw(c, k, a) {
      if (k <= 0) return; k = cl(k); const pop = back(seg(k, 0, .12)), hot = seg(k, .78, 1), beat = a.calm ? 0 : hot * .5 * (1 + sin(k * 70)), base = `rgba(228,64,54,${.34 + .16 * beat})`, fill = `rgba(255,110,60,${.42 + .2 * hot})`;
      if (a.line) { // 띠: 오른쪽 끝이 화살촉처럼 뾰족하다
        const [p, q] = a.line, D = Math.hypot(q[0] - p[0], q[1] - p[1]), h = a.w / 2, tip = min(h * 1.1, 40); if (D < 4) return;
        const band = s => [[-6, -h * s], [D - tip, -h * s], [D, 0], [D - tip, h * s], [-6, h * s], [8, 0]];
        at(c, p[0], p[1], atan2(q[1] - p[1], q[0] - p[0]), 1, pop, () => {
          c.beginPath(); path(c, band(1)); c.fillStyle = base; c.fill(); c.save(); c.clip(); hatch(c, -10, D, -h, h, a.calm ? 0 : k * 60); c.restore();
          c.beginPath(); path(c, band(k)); c.fillStyle = fill; c.fill(); if (k < .97) ink(c, 6); if (k < .97) ink(c, 3, GOLD);
          const n = max(2, Math.round(D / 78)); for (let i = 0; i < n; i++) { const X = (i + .55) * (D - tip) / n, on = k * 1.15 > (i + 1) / n, s = h * .5; poly(c, [[X - s * .5, -s], [X + s * .3, -s], [X + s * 1.1, 0], [X + s * .3, s], [X - s * .5, s], [X + s * .3, 0]], on ? GOLD : LRED, 2.6); }
          c.beginPath(); path(c, band(1)); ink(c, 9); ink(c, 4.6 + beat * 2, hot > 0 && beat > .5 ? LGOLD : RED);
        }); return;
      }
      const { x, y } = a, rx = a.rx * pop, ry = a.ry * pop; if (rx < 3) return;
      c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = base; c.fill(); c.clip(); hatch(c, x - rx, x + rx, y - ry, y + ry, a.calm ? 0 : k * 60); c.restore();
      c.beginPath(); c.ellipse(x, y, max(rx * k, 1), max(ry * k, 1), 0, 0, TAU); c.fillStyle = fill; c.fill(); if (k < .97) ring(c, x, y, rx * k, ry * k, 3.4, GOLD, 1.8);
      ring(c, x, y, rx, ry, 4.6 + beat * 2, beat > .5 ? LGOLD : RED, 2.4);
      for (let i = 0; i < 4; i++) { const w = PI / 4 + i * PI / 2, C = cos(w), S = sin(w), d = 1.02 - .1 * (a.calm ? 0 : abs(sin(k * 12))); at(c, x + C * rx * d, y + S * ry * d, atan2(S * ry, C * rx), 1, 1, () => poly(c, [[12, -9], [-9, 0], [12, 9]], RED, 2.8)); }   // 안쪽을 가리키는 쐐기 넷
      const s = cl(ry / 42, .5, 1.25) * (1 + .12 * beat); at(c, x, y + 1, 0, s * 1.15, s * .72, () => MARKUP(c));
    },
  };

  // =====================================================================
  // 대장 1. 와키자카 「불화살 비」
  const bossOf = (e, d) => e.boss || d || { x: 180, y: 310, h: 120 };
  // 금빛 고리 두 개가 서로 꿰인 무늬(깃발에 있는 것)
  const LINKS = (c, x, y, s) => at(c, x, y, 0, s, s, () => { const g = (d, a, b) => { c.lineJoin = 'round'; for (const [w, col] of [[8.5, INK], [4.6, GOLD]]) { c.beginPath(); c.arc(d * 7, 0, 11, a, b); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'butt'; c.stroke(); } }; g(-1, 0, TAU); g(1, 0, TAU); g(-1, .5, 1.3); });
  const FAN = (c, x, y, r, rot, k) => at(c, x, y, rot, 1, 1, () => { // 붉은 접이부채: 주름이 접힌 붉은 종이, 금빛 살
    const sp = 2.4 * k, A = -PI / 2 - sp / 2, n = 12, P = (i, q) => { const w = A + sp * i / n, d = r * q * (i % 2 ? .955 : 1); return [cos(w) * d, sin(w) * d]; }, E = [];
    for (let i = 0; i <= n; i += 2) line(c, [[0, 0], P(i, .44)], 3, GOLD, 2);
    for (let i = 0; i <= n; i++) E.push(P(i, 1)); for (let i = n; i >= 0; i--) E.push(P(i, .36)); poly(c, E, RED, 3.5);
    c.beginPath(); for (let i = 0; i < n; i += 2) path(c, [P(i, .36), P(i, 1), P(i + 1, 1), P(i + 1, .36)]); c.fillStyle = DRED; c.fill();
    c.beginPath(); for (let i = 0; i <= n; i++) { const p = P(i, .4); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } ink(c, 2.4, GOLD); oval(c, 0, 0, 5, 5, GOLD, 2.4); if (k > .6) LINKS(c, 0, -r * .7, r / 58 * seg(k, .6, .95));
  });
  const UP = 30, DN = 24, FLY = .5, TOP = 78;
  const rain = {
    id: 'rain', name: '불화살 비', owner: '와키자카 야스하루', pre: 1.6, dur: 3.4,
    at: i => 1.6 + .35 * i,
    // 솟는 화살: 떠난 지 u초 된 자리. 멀어지며 작아지다가 체력 막대보다 아래(TOP)에서 사라진다
    rise(b, i, u) { const k = u / FLY, z = 1 - (1 - min(k, 1)) ** 1.5, y0 = b.y - b.h * (.5 + .16 * h01(i + 8)), y1 = TOP + 5 + 26 * h01(i + 11); return [b.x + (h01(i + 5) - .5) * b.h * .8 + lerp(-20, 250, h01(i + 2)) * k, lerp(y0, y1, z)]; },
    drop: s => cl(s.y - 92, 60, 400),   // 쏟아지기 시작하는 높이
    // 꽂히는 자리와 때
    fall(s, i, j) { const w = h01(i * 31 + j) * TAU, d = sqrt(h01(i * 17 + j + 40)) * .86; return { x: s.x + cos(w) * d * s.rx, y: s.y + sin(w) * d * s.ry, t: rain.at(i) - .03 + .2 * j / DN }; },
    under(c, t, e) {
      (e.spots || []).map((s, i) => [s, i]).sort((p, q) => p[0].y - q[0].y).forEach(([s, i]) => { const T = rain.at(i), a = { ...s, calm: e.calm, sea: e.sea }; if (t < T) { const b = .25 + i * .1; if (t > b) zone.draw(c, (t - b) / (T - b), a); return; }
        burn.draw(c, t - T, { ...a, left: rain.dur - .05 - t });
        const g = 1 - seg(t, 2.95, 3.3); if (g > 0) for (let j = 0; j < DN; j += 3) { const p = rain.fall(s, i, j); if (t < p.t) continue; const q = boing(t - p.t, 46, 9) * (e.calm ? 0 : .22); at(c, p.x, p.y, .98 + q + (h01(j) - .5) * .4, g, g, () => { line(c, [[-34, 0], [0, 0]], 3, WOOD, 2); poly(c, [[-37, 0], [-44, -7], [-32, -6], [-26, 0], [-32, 6], [-44, 7]], RED, 2); }); } });
    },
    over(c, t, e) {
      const b = bossOf(e), S = e.spots || [];
      // 대장이 부채를 폈다가 내리친다
      if (t < 1.85) { const o = back(seg(t, .02, .3)), d = seg(t, 1.42, 1.6), g = 1 - seg(t, 1.66, 1.85), sh = e.calm ? 0 : sin(t * 30) * .05 * seg(t, .9, 1.4); c.save(); c.globalAlpha *= g; FAN(c, b.x + 8, max(b.y - b.h * .98, TOP + 66), 58 * (1 + .1 * sin(d * PI)), -.3 * io(seg(t, .3, 1.4)) + 1.9 * inn(d) + sh, cl(o, .04, 1.06)); c.restore(); }
      // 솟아오르는 불화살 떼와 연기 꼬리
      if (t < 1.45) { const L = []; for (let i = 0; i < UP; i++) { const u = t - .04 - i * .025; if (u <= 0) continue; for (let j = 0; j < 12; j++) { const z = u - .05 - j * .014; if (z < 0) break; if (z > FLY) continue; const p = rain.rise(b, i, z); L.push([p[0] + 2 * sin(j * 2.3 + i), p[1] + 5, (6 + 3 * h01(i * 9 + j)) * sin(PI * cl(.2 + j * .06)) * (1 - seg(u, .32, .66)) * (1 - .55 * z / FLY)]); } } if (L.length) puff(c, L, '#fff', CSHADE, 2.6);
        for (let i = 0; i < UP; i++) { const u = t - .04 - i * .025; if (u <= 0 || u > FLY + .16) continue; if (u > FLY) { const h = rain.rise(b, i, FLY), k = sin(seg(u, FLY, FLY + .16) * PI); star(c, h[0], h[1] + 4, 8 * k, 3 * k, 4, i, i % 2 ? GOLD : '#fff', 1.8); continue; } const h = rain.rise(b, i, u), q = rain.rise(b, i, u + .01); farrow(c, h[0], h[1], atan2(q[1] - h[1], q[0] - h[0]), lerp(.98, .3, (u / FLY) ** 1.4), t, i, 30); }
        const k = (t * 4) % 1; if (t < .82) star(c, b.x + 6, b.y - b.h * .56, 30 * (1 - k * .5), 13 * (1 - k * .5), 7, Math.floor(t * 4), k < .5 ? GOLD : FIRE, 3); }
      S.map((s, i) => [s, i]).sort((p, q) => p[0].y - q[0].y).forEach(([s, i]) => { const T = rain.at(i), u = t - T, H = rain.drop(s), V = H * .5875; // 하늘에서 먼저 반짝이고, 비스듬히 쏟아진다
        const g = seg(t, T - .55, T - .16); if (g > 0 && g < 1) for (let j = 0; j < 6; j++) star(c, s.x - V + (j - 2.5) * 25 + 20 * g, 106 - 9 * sin(j * 2) - (j % 2) * 9, 10 * sin(g * PI) * (.7 + .5 * h01(j + i)), 3.5 * sin(g * PI), 4, j, j % 2 ? GOLD : LRED, 2);
        if (u > 0) blast.draw(c, u, { ...s, kind: 'arrow', sea: e.sea, calm: e.calm });
        if (u > -.32 && u < .3) for (let j = 0; j < DN; j++) { const p = rain.fall(s, i, j), k = (t - p.t) / .24 + 1; if (k <= 0) continue; if (k < 1) { const X = p.x - V * (1 - k), Y = p.y - H * (1 - k), r = atan2(H, V), go = Math.hypot(H, V) * k, z = min(1, k * 2.6); at(c, X, Y, r, 1, 1, () => { if (go > 62) poly(c, [[-46, -5], [-46, 5], [-min(150, go), 0]], FIRE, 2); }); farrow(c, X, Y, r, 1.05 * z, t, j, 34); } else if (k < 1.5) star(c, p.x, p.y - 2, 17 * (1.5 - k) * 2, 7 * (1.5 - k) * 2, 5, j, j % 2 ? GOLD : '#fff', 2.4); } });
    },
  };

  // =====================================================================
  // 대장 2. 구로다 「땅 가르기」
  // 도안의 금빛 물소 뿔: 굵게 벌어졌다가 안으로 휘고 끝이 살짝 들린다. 뿌리가 (0, 0), 위로 선다
  const HB = (c, d) => { c.moveTo(14 * d, 18); c.bezierCurveTo(72 * d, 32, 130 * d, -4, 124 * d, -62); c.bezierCurveTo(119 * d, -104, 84 * d, -114, 94 * d, -164); c.bezierCurveTo(56 * d, -134, 48 * d, -104, 66 * d, -76); c.bezierCurveTo(80 * d, -50, 54 * d, -34, 16 * d, -34); c.closePath(); };
  const HS = (c, d) => { c.moveTo(14 * d, 18); c.bezierCurveTo(72 * d, 32, 130 * d, -4, 124 * d, -62); c.bezierCurveTo(119 * d, -104, 84 * d, -114, 94 * d, -164); c.bezierCurveTo(74 * d, -124, 100 * d, -100, 103 * d, -62); c.bezierCurveTo(104 * d, -16, 62 * d, 8, 14 * d, 2); c.closePath(); };
  const HL = (c, d) => { c.moveTo(28 * d, -28); c.bezierCurveTo(64 * d, -30, 92 * d, -50, 79 * d, -80); c.bezierCurveTo(68 * d, -102, 66 * d, -114, 76 * d, -134); c.bezierCurveTo(60 * d, -112, 58 * d, -96, 69 * d, -77); c.bezierCurveTo(80 * d, -54, 56 * d, -37, 28 * d, -33); c.closePath(); };
  const horns = (c, w = 4) => { for (const [f, col] of [[HB, GOLD], [HS, DGOLD], [HL, LGOLD]]) { c.beginPath(); f(c, 1); f(c, -1); if (f === HB) ink(c, w * 2); c.fillStyle = col; c.fill(); } };
  // 뿔 투구: 검은 투구에 금빛 둥근 장식
  const helm = (c, x, y, rot, sx, sy, w = 4) => at(c, x, y, rot, sx, sy, () => { horns(c, w); c.beginPath(); c.moveTo(-40, 34); c.bezierCurveTo(-46, -20, -26, -50, 0, -50); c.bezierCurveTo(26, -50, 46, -20, 40, 34); c.quadraticCurveTo(0, 48, -40, 34); ink(c, w * 2); c.fillStyle = '#2B2F45'; c.fill(); c.beginPath(); c.moveTo(-26, 4); c.bezierCurveTo(-26, -24, -16, -40, -2, -42); c.bezierCurveTo(-10, -28, -12, -10, -10, 6); c.closePath(); c.fillStyle = '#4C5273'; c.fill(); poly(c, [[-42, 24], [0, 34], [42, 24], [42, 34], [0, 45], [-42, 34]], GOLD, w * .7); oval(c, 0, 4, 13, 13, GOLD, w * .8); oval(c, -2, 2, 7, 7, LGOLD, 0); });
  // 땅에서 솟는 뿔 하나. 오른쪽으로 휜다. h는 높이
  const TK1 = [[1, GOLD], [0, DGOLD], [2, LGOLD]];
  const tusk = (c, x, y, w, h) => { if (h < 3) return; TK1.forEach(([m, col]) => { c.beginPath(); if (m === 1) { c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.5, y - h * .5, x - w * .5, y - h * .8, x + w * 1.5, y - h); c.bezierCurveTo(x + w * .5, y - h * .74, x + w * .6, y - h * .4, x + w, y); c.quadraticCurveTo(x, y + w * .5, x - w, y); ink(c, 6.8); } else if (!m) { c.moveTo(x + w * 1.5, y - h); c.bezierCurveTo(x + w * .5, y - h * .74, x + w * .6, y - h * .4, x + w, y); c.quadraticCurveTo(x + w * .6, y + w * .3, x + w * .1, y + w * .24); c.bezierCurveTo(x - w * .1, y - h * .4, x, y - h * .72, x + w * 1.5, y - h); } else { c.moveTo(x - w * .72, y - h * .12); c.bezierCurveTo(x - w * 1.1, y - h * .5, x - w * .4, y - h * .74, x + w * .5, y - h * .86); c.bezierCurveTo(x - w * .3, y - h * .68, x - w * .6, y - h * .4, x - w * .4, y - h * .1); } c.closePath(); c.fillStyle = col; c.fill(); }); };
  const NC = 14, NR = 10, LAVA = '#F4511E';
  const quake = {
    id: 'quake', name: '땅 가르기', owner: '구로다 나가마사', pre: 1.3, dur: 2.6, w: 130,
    head: t => seg(t, 1.3, 1.75),
    // 번개 모양으로 꺾이는 길
    line(e, q) { const f = e.from, g = e.to, i = q * NC, n = Math.floor(i), z = j => j <= 0 || j >= NC ? 0 : (j % 2 ? 1 : -1) * (10 + 11 * h01(j + 3)), u = i - n; return [lerp(f[0], g[0], q), lerp(f[1], g[1], q) + lerp(z(n), z(n + 1), u)]; },
    crack(c, t, e) {
      const H = quake.head(t), shut = 1 - io(seg(t, 2.15, 2.58)); if (H <= 0 || shut <= .02) return; const U = [], D = [], Q = [], half = q => 19 * sin(PI * cl(.16 + q * .7)) * min(1, (H - q) * 9 + (H >= 1 ? .4 : .05)) * shut;
      for (let j = 0; j <= NC; j++) { const q = min(j / NC, H); Q.push([quake.line(e, q), max(half(q), .8), q]); if (q >= H) break; }
      Q.forEach(([p, w], j) => { const s = j % 2 ? 5 : -5; U.push([p[0] + s, p[1] - w]); D.unshift([p[0] - s, p[1] + w]); });
      // 곁가지
      c.beginPath(); for (let j = 1; j < NC; j++) { const q = j / NC; if (q > H - .03) break; const p = quake.line(e, q), g = out(seg(t, 1.3 + .45 * q, 1.45 + .45 * q)) * shut, d = j % 2 ? 1 : -1, L = (24 + 20 * h01(j + 8)) * g; c.moveTo(p[0], p[1]); c.lineTo(p[0] + L * .5, p[1] + d * L * .5); c.lineTo(p[0] + L * .8, p[1] + d * L * .42); c.lineTo(p[0] + L * 1.35, p[1] + d * L * .95); } ink(c, 8); ink(c, 3.8, t < 2 ? LAVA : t < 2.25 ? RED : DRED);
      poly(c, [...U, ...D], '#5E1626', 4);
      // 속불: 지나간 지 오래된 곳부터 주황 → 붉은 주황 → 검붉은 색으로 식는다
      for (let j = 0; j < Q.length - 1; j++) { const [p, w, q] = Q[j], [P, W] = Q[j + 1], age = t - (1.3 + .45 * q), s = j % 2 ? 5 : -5, k = age < .55 ? .74 : age < .85 ? .6 : .42; poly(c, [[p[0] + s * k, p[1] - w * k], [P[0] - s * k, P[1] - W * k], [P[0] + s * k, P[1] + W * k], [p[0] - s * k, p[1] + w * k]], age < .55 ? LAVA : age < .85 ? RED : DRED, 0); if (age < .45) poly(c, [[p[0] + s * .3, p[1] - w * .36], [P[0] - s * .3, P[1] - W * .36], [P[0] + s * .3, P[1] + W * .36], [p[0] - s * .3, p[1] + w * .36]], '#FF9A3C', 0); }
    },
    // 땅에서 솟는 금빛 뿔. 뒷줄은 소가 들이받듯 뿔 한 쌍, 앞줄(front)은 뿔 하나씩(작다)
    spikes(c, t, e, front) { for (let i = 0; i < NR; i++) { if ((i % 2 === 1) !== front) continue; const q = (i + .6) / NR, b = 1.3 + .45 * q, up = seg(t, b, b + .14), dn = inn(seg(t, (front ? 1.95 : 2.05) + i * .022, (front ? 2.2 : 2.34) + i * .022)); if (up <= 0 || dn >= 1) continue;
        const p = quake.line(e, q), x = p[0], y = lerp(e.from[1], e.to[1], q) + (front ? 30 : -17), k = back(up) * (1 - dn), z = front ? 23 : 43, g = 1 - seg(t, b + .4, b + .75);
        if (front) { tusk(c, x - 9, y, 9.5, 34 * k); tusk(c, x + 9, y + 3, 12, (48 + 10 * h01(i)) * k); } else { const s = .37 + .08 * q; at(c, x, y - 4, 0, s, s * k, () => horns(c, 3.4 / s)); }
        // 뿌리에 밀려 올라온 흙과 붉은 주황빛 틈
        const m = 1 - dn, G = (a, h) => [[x - z * a, y + 5], [x - z * .74 * a, y - 12 * h], [x - z * .36 * a, y - 3 * h], [x, y - 13 * h], [x + z * .36 * a, y - 2 * h], [x + z * .78 * a, y - 12 * h], [x + z * a, y + 5], [x, y + 11 * a]]; poly(c, G(1, m * .9), SOIL2, 2.8); poly(c, G(.8, m * .7), SOIL, 0); if (g > 0) poly(c, G(.62, g * .8), LAVA, 0); } },
    under(c, t, e) {
      const b = bossOf(e, { x: e.from[0] - 45, y: e.from[1], h: 100 });
      if (t < 1.16) { const p = quake.ram(e, b, t); helm(c, p[0], p[1], p[2], p[3], p[4]); }   // 대장 뒤로 금빛 뿔이 커진다
      if (t < 1.42) { c.save(); c.globalAlpha *= 1 - seg(t, 1.3, 1.42); zone.draw(c, t / 1.3, { line: [e.from, e.to], w: quake.w, calm: e.calm }); c.restore(); }
      quake.crack(c, t, e); quake.spikes(c, t, e, false);
    },
    // 뿔 투구 기운의 [x, y, 기울기, 가로 배율, 세로 배율]: 커지다가 뒤로 젖히고 앞으로 들이받는다
    ram(e, b, t) { const k = io(seg(t, .04, .95)), w = io(seg(t, .92, 1.14)), d = inn(seg(t, 1.14, 1.3)), S = (.3 + .62 * k) * b.h / 90, sh = e.calm ? 0 : sin(t * 55) * 2.2 * seg(t, .8, 1) * (1 - d), r = lerp(-.24 * w, 2.25, d) + boing(t - 1.3, 34, 8) * (e.calm ? 0 : .12), y0 = max(b.y - b.h * .5, 78 + 166 * S), f = e.from, s = S * .9; return [lerp(b.x + sh - 8 * w, f[0] - 126 * s, d), lerp(y0, f[1] - 96 * s, d) - 26 * sin(d * PI), r, S * lerp(1, .56, d), S * lerp(1, .9, d)]; },
    over(c, t, e) {
      const f = e.from, b = bossOf(e, { x: f[0] - 45, y: f[1], h: 82 }); quake.spikes(c, t, e, true);
      // 뿔 투구로 땅을 들이받는다: 금빛 뿔이 앞으로 넘어와 땅에 박힌다
      const h = t - 1.3; if (h > 0 && h < .4) { const k = h / .4, g = out(k); ring(c, f[0], f[1], 92 * g, 44 * g, 9 * (1 - k), GOLD); }
      if (h > 0 && h < .36) { const k = h / .36, R = 74 * back(min(k * 2.6, 1)) * (1 - inn(k)); star(c, f[0], f[1] - 2, R, R * .42, 8, .2, RED, 4); star(c, f[0], f[1] - 2, R * .7, R * .3, 8, .2, k < .3 ? '#fff' : GOLD, 0); }
      if (t >= 1.16 && t < 1.74) { c.save(); c.globalAlpha *= 1 - seg(t, 1.54, 1.74); const p = quake.ram(e, b, t); helm(c, p[0], p[1], p[2], p[3], p[4]); c.restore(); }
      // 솟는 자리마다 흙먼지와 돌 조각
      for (let i = 0; i < NR; i++) { const q = (i + .6) / NR, u = seg(t, 1.3 + .45 * q, 1.78 + .45 * q); if (u <= 0 || u >= 1) continue; const p = quake.line(e, q); if (i % 2 === 0) { const L = []; for (let j = 0; j < 4; j++) { const s = j < 2 ? -1 : 1; L.push([p[0] + s * (16 + 30 * out(u) * (j % 2 ? 1 : .6)), p[1] + 9 - 12 * u - (j % 2) * 5, (12 - (j % 2) * 3) * sin(PI * min(1, .25 + u * .75))]); } puff(c, L, SOIL3, SOIL, 2.6); }
        for (let j = 0; j < 3; j++) { const z = toss(p[0], p[1] - 18, 46, 18, 56 + 40 * h01(i * 5 + j), u, -PI / 2 + (j - 1) * 1.25 + h01(i + j) * .5); chip(c, z[0], z[1], (7 + 5 * h01(i + j * 3)) * (1 - inn(u)), i + u * 8, [SOIL3, GOLD, RED][j]); } }
      // 앞머리의 불똥
      const H = quake.head(t); if (H > 0 && H < 1) { const p = quake.line(e, H); star(c, p[0] + 6, p[1] - 4, 32, 13, 7, e.calm ? 0 : t * 9, GOLD, 3.5); star(c, p[0] + 6, p[1] - 4, 18, 8, 7, 0, '#fff', 0); }
    },
  };

  return { aim, volley, shell, pot, blast, burn, zone, rain, quake };
})();
