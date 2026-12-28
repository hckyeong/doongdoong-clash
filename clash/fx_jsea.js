// 일본군 바다 장수의 두 번째 스킬 이펙트: 도도 「토끼 뜀」, 구키 「갈고리 낚시」
//  - 모두 넘겨받은 값만으로 그린다. t=0이 예고 시작이다.
//  - hop: 0.75에 뛰어올라 1.4에 e.at에 내려앉는다. 고리는 rx, ry(피해 범위)에서 멈춘다. 배를 띄우는 것은 화면 코드가 한다.
//  - hook: 1.4에 던져 1.7에 걸린다. 걸리는 높이는 발밑에서 키의 GRIP배 위. 걸린 뒤에는 배의 지금 자리(x, y)를 따라간다.
const FXJS = (() => {
  const INK = '#1A2140', RED = '#E44036', GOLD = '#FFC42E', LGOLD = '#FFE58A', CREAM = '#FFFBF0', CSHADE = '#E2D5C2', FOAM = '#E9FBFF', SKY = '#8CEAF4', SEA = '#2CC0F2', SEA2 = '#1B93D0',
    NAVY = '#2B3A78', NAVY2 = '#435AA8', PINK = '#FF8FA3', SOIL = '#B9824A', SOIL2 = '#7E5230', SOIL3 = '#F0CF96', STEEL = '#9AA2B6', STEEL2 = '#555B72', STEEL3 = '#DDE3EE', ROPE = '#EDB76B', ROPE2 = '#B87B35', WOOD = '#8A4A2C';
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
  const chip = (c, x, y, r, rot, a, w = 2) => r < 2 ? 0 : at(c, x, y, rot, 1, 1, () => poly(c, [[-r, -r * .5], [r * .2, -r], [r, r * .1], [-r * .1, r * .9]], a, w));
  const ring = (c, x, y, rx, ry, w, col, e = 3) => { if (rx < 2 || w < .6) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + e * 2); ink(c, w, col); };
  // 뭉게뭉게: 한 덩어리로 칠해 바깥에만 외곽선이 남는다
  const dots = (c, L, fill, w, dx = 0, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + dx * r + r * s, y + dy * r); c.arc(x + dx * r, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const puff = (c, L, a = '#fff', b = CSHADE, w = 3) => { if (!L.length) return; dots(c, L, b, w); dots(c, L, a, 0, -.08, -.17, .82); };
  const drop = (c, x, y, r, rot, a) => r < 1.8 ? 0 : at(c, x, y, rot, 1, 1, () => { c.beginPath(); c.arc(0, 0, r, -PI / 2, PI / 2); c.quadraticCurveTo(-r, r, -r * 2.3, 0); c.quadraticCurveTo(-r, -r, 0, -r); c.closePath(); ink(c, 4.4); c.fillStyle = a; c.fill(); oval(c, r * .1, -r * .3, r * .32, r * .26, '#fff', 0); });
  const toss = (x, y, rx, ry, up, u, a) => [x + cos(a) * rx * u, y + sin(a) * ry * u - up * 4 * u * (1 - u)];
  const pts = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const WET = [SEA2, SEA, SKY, FOAM], DRY = [SOIL2, SOIL, SOIL3, '#FFF0CE'], TONE = e => e.sea ? WET : DRY;
  // 뭉툭한 물기둥(흙기둥): 아래가 조금 넓고 머리가 둥글게 뭉친다. lean은 머리가 기운 px
  const pillar = (c, x, y, w, h, lean, T, id = 0) => { if (h < 5) return; const X = x + lean, r = w * .5, body = (a, b) => { c.beginPath(); c.moveTo(x + w * .66 * a, y); c.quadraticCurveTo(x + w * .36 * a, y - h * .5, X + r * .8 * a, y - h); c.lineTo(X + r * .8 * b, y - h); c.quadraticCurveTo(x + w * .36 * b, y - h * .5, x + w * .66 * b, y); c.quadraticCurveTo(x, y + w * .2, x + w * .66 * a, y); c.closePath(); };
    body(-1, 1); ink(c, 6); c.fillStyle = T[1]; c.fill(); body(.25, 1); c.fillStyle = T[0]; c.fill(); body(-.75, -.3); c.fillStyle = T[2]; c.fill();
    const g = min(1, h / w), s = h01(id) * .2; puff(c, [[X, y - h - r * .3, r * g], [X - r * .85, y - h + r * .2, r * (.62 + s) * g], [X + r * .85, y - h + r * .25, r * (.7 - s) * g]], T === WET ? '#fff' : T[3], T[2]); };
  // 도톰하게 솟은 둥근 물결 한 겹. k 1이면 피해 범위 끝
  const wave = (c, x, y, rx, ry, w, T) => { if (rx < 4 || w < 1) return; const go = (d, W, col) => { c.beginPath(); c.ellipse(x, y - d, rx, ry, 0, 0, TAU); ink(c, W, col); }; go(0, w + min(6, w * .6), INK); go(0, w, T[1]); go(w * .16, w * .56, T[2]); go(w * .28, w * .24, T[3]); };

  // =====================================================================
  // 도도 「토끼 뜀」
  // 남색 토끼 귀: 뿌리가 (0, 0), 끝이 위로 134
  const ear = (c, x, y, s, rot, fl = 1, sq = 1) => at(c, x, y, rot, s * fl / sq, s * sq, () => { const p = () => { c.beginPath(); c.moveTo(-13, 6); c.bezierCurveTo(-40, -34, -34, -98, 5, -134); c.bezierCurveTo(38, -104, 34, -34, 14, 6); c.closePath(); }; p(); ink(c, 8 / s); c.fillStyle = NAVY; c.fill(); c.save(); c.clip(); c.translate(-13, 0); p(); c.fillStyle = NAVY2; c.fill(); c.restore(); c.beginPath(); c.moveTo(-2, -16); c.bezierCurveTo(-18, -46, -14, -92, 6, -112); c.bezierCurveTo(22, -92, 18, -46, 7, -16); c.closePath(); ink(c, 5 / s); c.fillStyle = PINK; c.fill(); });
  // 내려앉을 자리에 비치는 토끼 그림자: 동그라미 위로 두 귀
  const bunny = (c, x, y, rx, ry, a) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); for (const d of [-1, 1]) { const X = x + d * rx * .34, Y = y - ry * 1.02, r = d * .34; c.moveTo(X + rx * .15 * cos(r), Y + rx * .15 * sin(r)); c.ellipse(X, Y, rx * .15, ry * .62, r, 0, TAU); } c.fillStyle = `rgba(26,33,64,${a})`; c.fill('nonzero'); };
  // 기둥 자리: [가로(rx), 세로(ry), 폭, 높이, 기울기]. 뒤쪽은 배 뒤에서, 앞쪽은 배 앞에서 낮게 솟는다
  const BACK = [[-.5, -.66, 44, 168, -26], [.5, -.68, 44, 176, 28], [-.86, -.3, 42, 122, -36], [.86, -.28, 42, 130, 38]], FRONT = [[-.74, .42, 34, 56, -26], [.74, .44, 34, 62, 26]];
  const hop = {
    id: 'hop', name: '토끼 뜀', owner: '도도 다카토라', pre: 1.4, dur: 2.6,
    jet(c, t, e, L) { const { x, y, rx, ry } = e.at, S = cl(rx / 130, .6, 1.25); L.forEach(([a, b, w, h, l], i) => { const u = t - 1.4 - i * .018, k = back(seg(u, 0, .15)) * (1 - io(seg(u, .24, .62))), z = seg(u, .24, .62); if (u > 0 && k > .02) pillar(c, x + a * rx, y + b * ry, w * S * (1 - z * .25), h * S * k, l * S * (.5 + z), TONE(e), i); }); },
    under(c, t, e) {
      const { x, y, rx, ry } = e.at, T = TONE(e);
      if (t < 1.4) { // 위험한 자리: 붉은 테두리 안에서 토끼 그림자가 커진다
        const k = t / 1.4, pop = back(seg(t, 0, .2)), hot = seg(t, 1.0, 1.4), beat = e.calm ? 0 : hot * .5 * (1 + sin(t * 46)); if (pop < .05) return; const X = rx * pop, Y = ry * pop;
        c.beginPath(); c.ellipse(x, y, X, Y, 0, 0, TAU); c.fillStyle = `rgba(228,64,54,${.42 + .14 * beat})`; c.fill();
        c.save(); c.clip(); const g = lerp(.2, .8, io(k)); bunny(c, x, y + ry * .1, rx * g, ry * g, .3 + .28 * k); c.restore();
        ring(c, x, y, X, Y, 6 + beat * 2.5, beat > .5 ? LGOLD : RED, 3);
        for (let i = 0; i < 4; i++) { const w = PI / 4 + i * PI / 2, d = 1.03 - .1 * (e.calm ? 0 : abs(sin(t * 8))), C = cos(w), S = sin(w); at(c, x + C * X * d, y + S * Y * d, atan2(S * Y, C * X), 1, 1, () => poly(c, [[14, -11], [-10, 0], [14, 11]], CREAM, 3)); }
      }
      // 뛰어오른 자리의 물결
      const f = e.from || [x, y], j = seg(t, .75, 1.25); if (j > 0 && j < 1) { ring(c, f[0], f[1], 96 * out(j), 36 * out(j), 9 * (1 - j), T[3], 3 * (1 - j)); }
      const u = t - 1.4; if (u < 0) return; const fl = 1 - seg(u, .05, .4);
      // 쿵: 바닥이 밝아지고 두 겹 물결이 피해 범위 끝까지 밀려간다
      const g1 = out(seg(u, 0, .34)), g2 = out(seg(u, .16, .6)); c.beginPath(); c.ellipse(x, y, rx * g1, ry * g1, 0, 0, TAU); c.fillStyle = e.sea ? `rgba(233,251,255,${(e.calm ? .35 : .62) * fl + .14 * (1 - seg(u, .5, 1))})` : `rgba(240,207,150,${.6 * fl})`; c.fill();
      wave(c, x, y, rx * g1, ry * g1, 24 * (1 - io(seg(u, .3, .8))), T); { const z = 9 * (1 - io(seg(u, .34, .8))), L = []; if (z > 1) for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + .1; L.push([x + cos(a) * rx * g1, y + sin(a) * ry * g1 - z * .8, z * (.65 + .6 * h01(i))]); } puff(c, L, e.sea ? '#fff' : T[3], T[2], 2.4); } if (u > .16) wave(c, x, y, rx * .66 * g2, ry * .66 * g2, 17 * (1 - io(seg(u, .5, 1.02))), T);
      this.jet(c, t, e, BACK);
    },
    over(c, t, e) {
      const b = e.boss || { x: e.from[0], y: e.from[1], h: 200 }, T = TONE(e), f = e.from || [b.x, b.y];
      if (t < .92) { // 귀가 하나씩 쫑긋 서고, 웅크릴 때 눌렸다가 뛰며 길게 늘어난다
        const X = b.x + b.h * .165, Y = max(b.y - b.h * .8, 150), S = b.h / 200 * .8, go = seg(t, .75, .92), low = io(seg(t, .5, .72)) * (1 - seg(t, .73, .8));
        c.save(); c.globalAlpha *= 1 - go; for (const d of [-1, 1]) { const u = t - (d < 0 ? .06 : .18), k = back(seg(u, 0, .2)); if (u <= 0) continue; const r = d * lerp(1.45, .26 + .5 * low, cl(k, 0, 1.2)) + d * boing(u - .16, 24, 6) * .22 * (e.calm ? 0 : 1); ear(c, X + d * 15 * S, Y + 14 * low - 60 * go, S * max(k, .05), r, d, (1 - .2 * low) * (1 + .25 * go)); }
        // 귀 옆의 쫑긋 표시
        const q = seg(t, .2, .52); if (q > 0 && q < 1) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const a = -PI / 2 + d * (.75 + i * .36), r0 = (112 + 16 * out(q)) * S, r1 = r0 + 24 * S * sin(q * PI); c.beginPath(); c.moveTo(X + cos(a) * r0, Y + sin(a) * r0); c.lineTo(X + cos(a) * r1, Y + sin(a) * r1); ink(c, 10); ink(c, 4.6, '#fff'); } c.restore();
      }
      // 뛰어오르는 자리에서 튀는 물
      const j = seg(t, .75, 1.2); if (j > 0 && j < 1) { for (const d of [-1, 1]) pillar(c, f[0] + d * 52, f[1] + 6, 24, 52 * sin(min(j * 1.25, 1) * PI), d * (12 + 16 * j), T, d + 2); for (let i = 0; i < 6; i++) { const a = -.2 - i * .55, p = toss(f[0], f[1], 100, 26, 66 + 30 * h01(i), j, a), q = toss(f[0], f[1], 100, 26, 66 + 30 * h01(i), j + .03, a); e.sea ? drop(c, p[0], p[1], 7 * (1 - inn(j)), atan2(q[1] - p[1], q[0] - p[0]), SKY) : chip(c, p[0], p[1], 8 * (1 - inn(j)), i + j * 6, SOIL3); } }
      const u = t - 1.4; if (u <= 0) return; const { x, y, rx, ry } = e.at, S = cl(rx / 130, .6, 1.25);
      this.jet(c, t, e, FRONT);
      // 하얀 떡가루: 양옆으로 낮게 뭉게뭉게 퍼진다
      const m = seg(u, .02, .85); if (m > 0 && m < 1) for (const d of [-1, 1]) { const L = []; for (let i = 0; i < 5; i++) { const q = lerp(.5, .56 + .12 * i, out(m)); L.push([x + d * rx * q, y + ry * (.52 - .1 * i) - 16 * m * (1 + h01(i)), (17 - i * 1.6) * S * sin(PI * min(1, .22 + m * .78)) * (.8 + .4 * h01(i + 4))]); } puff(c, L, '#fff', CSHADE, 2.8); }
      for (let i = 0; i < 12; i++) { const k = seg(u, .05 + .02 * (i % 4), .8 + .3 * h01(i)); if (k <= 0 || k >= 1) continue; const a = -PI * (i + .5) / 12, d = out(k); oval(c, x + cos(a) * rx * (.5 + .5 * h01(i + 6)) * d, y - 18 + sin(a) * 120 * S * d * (.6 + .4 * h01(i)) + 52 * k * k, (5.5 - 4 * k) * S, (5.5 - 4 * k) * S, CREAM, 1.8); }
      // 물방울
      const w = seg(u, .02, .72); if (w > 0 && w < 1) for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + h01(i) * .4, R = rx * (.62 + .36 * h01(i + 3)), V = ry * (.6 + .36 * h01(i + 5)), H = (60 + 70 * h01(i + 2)) * S, P = v => [x + cos(a) * R * (.62 + .5 * v), y - 10 + sin(a) * V * (.62 + .5 * v) - H * 4 * v * (1 - v)], p = P(w), q = P(w + .02), r = (6 + 5 * h01(i + 9)) * S * (1 - inn(w)); e.sea ? drop(c, p[0], p[1], r, atan2(q[1] - p[1], q[0] - p[0]), i % 3 ? SKY : FOAM) : chip(c, p[0], p[1], r * 1.2, i + w * 8, i % 2 ? SOIL : SOIL3); }
    },
  };

  // =====================================================================
  // 구키 「갈고리 낚시」
  // 꼬아 만든 굵은 밧줄: 비스듬한 가닥이 줄을 따라 촘촘히 놓인다
  const rope = (c, P, w = 10) => { if (P.length < 2) return; const go = (W, col) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); ink(c, W, col); }; go(w + 6, INK); go(w, ROPE); c.beginPath(); let left = w * .5;
    for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], L = hypot(x1 - x0, y1 - y0); if (L < .01) continue; const a = (x1 - x0) / L, b = (y1 - y0) / L; let d = left; for (; d < L; d += w * .95) { const X = x0 + a * d, Y = y0 + b * d, q = w * .36; c.moveTo(X - a * q + b * q, Y - b * q - a * q); c.lineTo(X + a * q - b * q, Y + b * q + a * q); } left = d - L; } ink(c, w * .24, ROPE2); };
  // 큰 쇠 갈고리: 밧줄을 꿰는 고리가 (0, 0), 날은 위로 126
  const claw = (c, x, y, s, rot, sq = 1) => at(c, x, y, rot, s * sq, s, () => { const w = 3.4 / s; c.beginPath(); c.arc(0, 0, 9, 0, TAU); ink(c, 5 + w * 2); ink(c, 5, STEEL3); poly(c, [[-7, -9], [7, -9], [8, -36], [-8, -36]], WOOD, w); poly(c, [[-12, -33], [12, -33], [13, -47], [-13, -47]], STEEL2, w);
    const p = () => { c.beginPath(); c.moveTo(-10, -46); c.bezierCurveTo(-46, -64, -44, -120, 8, -128); c.bezierCurveTo(56, -132, 80, -92, 64, -50); c.bezierCurveTo(56, -80, 38, -94, 18, -90); c.bezierCurveTo(-2, -84, 0, -62, 11, -46); c.closePath(); }; p(); ink(c, w * 2); c.fillStyle = '#79819A'; c.fill(); c.save(); c.clip(); c.translate(-7, -10); p(); c.fillStyle = STEEL; c.fill(); c.translate(-6, -8); p(); c.fillStyle = STEEL3; c.fill(); c.restore(); });
  const GRIP = .42, SZ = .56;
  const fish = {
    id: 'hook', name: '갈고리 낚시', owner: '구키 요시타카', pre: 1.4, dur: 2.8,
    boss: e => e.boss || { x: 200, y: 320, h: 200 },
    hand: b => [b.x + b.h * .3, b.y - b.h * .52],
    // 머리 위를 도는 갈고리 i의 자리. 한 바퀴마다 앞쪽에서 빨라져 묵직해 보인다
    whirl(b, i, t) { const k = back(seg(t, .02 + i * .1, .34 + i * .1)), a = i * TAU / 3 + t * 4.2 + t * t * 2.4, w = a + .22 * sin(a), R = b.h * lerp(.34, .56, io(seg(t, .1, 1.3))) * k, X = b.x + b.h * .14, Y = max(b.y - b.h, 122); return { X, Y, R, k, w, x: X + cos(w) * R, y: Y + sin(w) * R * .34, z: sin(w) }; },
    // 걸리는 곳: 날아가는 동안 처음 자리에서 배의 지금 자리로 부드럽게 옮겨 간다
    aim(q, t) { const k = seg(t, 1.5, 1.7); return [lerp(q.x0, q.x, k), lerp(q.y0, q.y, k) - (q.h || 80) * GRIP]; },
    under(c, t, e) { // 끌려오는 배 뒤로 남는 물길
      const k = seg(t, 1.72, 1.9) * (1 - seg(t, 2.25, 2.6)), T = TONE(e); if (k <= 0) return;
      for (const q of e.hooks || []) { const h = q.h || 80, L = cl(q.x0 - q.x, 0, 90); for (const d of [-1, 1]) { const P = pts(7, u => [q.x + h * .1 + (h * .5 + L * .7) * u, q.y + d * h * (.12 + .16 * u) + 2 * sin(u * 9 - t * 16)]); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); ink(c, 12 * k); ink(c, 7 * k, T[3]); } for (let i = 0; i < 3; i++) { const u = (t * 2.4 + i / 3) % 1; oval(c, q.x + h * .4 + (L * .6 + 26) * u, q.y + (i - 1) * 7, 8 * (1 - u) * k, 5 * (1 - u) * k, T[2], 2); } }
    },
    over(c, t, e) {
      const b = this.boss(e), H = this.hand(b), Q = (e.hooks || []).slice(0, 3), T = TONE(e), S = cl(b.h / 200, .6, 1.1) * SZ;
      if (t < 1.4) { // 예고: 세 갈고리가 머리 위에서 붕붕 돈다
        const W = [0, 1, 2].map(i => this.whirl(b, i, t)), o = W[0], hot = seg(t, .5, 1.3);
        if (o.k > .1) rope(c, pts(6, u => [lerp(H[0], o.X, u) + 10 * sin(u * PI), lerp(H[1], o.Y, u)]), 9);
        for (const p of W) if (hot > 0) { c.beginPath(); c.ellipse(p.X, p.Y, p.R * 1.12, p.R * .4, 0, p.w - .62 - .4 * hot, p.w - .42); ink(c, 11 * hot); ink(c, 5 * hot, '#fff'); }
        W.sort((p, q) => p.z - q.z).forEach(p => { if (p.k < .1) return; rope(c, pts(6, u => [lerp(p.X, p.x, u), lerp(p.Y, p.y, u) + 8 * sin(u * PI) * (1 - hot)]), 8); claw(c, p.x, p.y, S * p.k * (1 + .16 * p.z), atan2(p.y - p.Y, p.x - p.X) + PI / 2); });
        oval(c, o.X, o.Y, 7, 7, ROPE2, 3); return;
      }
      const loose = seg(t, 2.3, 2.78), fly = seg(t, 1.4, 1.7), g = 1 - (1 - fly) ** 1.6, taut = seg(t, 1.68, 1.76) * (1 - seg(t, 2.3, 2.4));
      c.save(); c.globalAlpha *= 1 - seg(t, 2.6, 2.8);
      Q.map((q, i) => [q, i]).sort((p, q) => p[0].y - q[0].y).forEach(([q, i]) => {
        const A = this.aim(q, t), w = this.whirl(b, i, 1.4), dir = atan2(A[1] - H[1], A[0] - H[0]), D = 74 * S, hold = [A[0] - cos(dir) * D, A[1] - sin(dir) * D]; let x, y, r, sag;
        if (t < 1.7) { const pos = k => [lerp(w.x, hold[0], k), lerp(w.y, hold[1], k) - sin(k * PI) * 46]; [x, y] = pos(g); const p = pos(max(0, g - .06)), n = pos(min(1, g + .06)), a0 = atan2(w.y - w.Y, w.x - w.X), d1 = atan2(n[1] - p[1], n[0] - p[0]); let z = lerp(d1, dir, inn(fly)) - a0; z = atan2(sin(z), cos(z)); r = a0 + z * io(seg(fly, 0, .35)) + PI / 2; sag = 0; }
        else { const f = out(loose); x = lerp(hold[0], H[0] + 24, f); y = lerp(hold[1], H[1] + 10, f) - 38 * sin(f * PI); r = dir + PI / 2 - 2.2 * f + boing(t - 1.7, 48, 9) * (e.calm ? 0 : .3); sag = 46 * sin(loose * PI); }
        // 줄: 날 때는 출렁이고, 걸리면 팽팽하게 떨다가, 풀리면 축 처진다
        const L = hypot(x - H[0], y - H[1]), sway = (1 - fly) * 20 + (e.calm ? 0 : 5 * boing(t - 1.7, 70, 6)), nx = -(y - H[1]) / (L || 1), ny = (x - H[0]) / (L || 1); rope(c, pts(18, u => { const s = sin(u * PI), v = sway * sin(u * PI * 3 + t * 20) * s; return [lerp(H[0], x, u) + nx * v, lerp(H[1], y, u) + ny * v + sag * s]; }), 8.5 - 1.5 * taut);
        if (t < 1.7) for (const d of [-1, 1]) { const a = r - PI / 2, X = x - cos(a) * 14 - sin(a) * d * 26, Y = y - sin(a) * 14 + cos(a) * d * 26; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - cos(a) * 46 * sin(fly * PI), Y - sin(a) * 46 * sin(fly * PI)); ink(c, 9); ink(c, 4, '#fff'); }
        // 뱃머리(왼쪽) 앞에 밀려 이는 물살
        const k = seg(t, 1.72, 1.86) * (1 - seg(t, 2.24, 2.5)), h = q.h || 80; if (k > 0) { const X = q.x - h * .42, Y = q.y + 5, F = []; for (let j = 0; j < 5; j++) { const v = e.calm ? .5 : .5 + .5 * sin(t * 26 + j * 1.9 + i); F.push([X + (j - 1.6) * h * .13, Y - h * [.05, .13, .17, .1, .04][j] * (1 + .4 * v) * k, h * [.08, .11, .12, .1, .07][j] * k]); } puff(c, F, e.sea ? '#fff' : T[3], T[2], 2.8); for (let j = 0; j < 4; j++) { const u = (t * 2.8 + j / 4) % 1, p = toss(X, Y - h * .16, -h * .5, h * .1, h * (.22 + .12 * h01(j)), u, (j - 1.5) * .5); e.sea ? drop(c, p[0], p[1], 5.5 * (1 - u) * k, PI + (u - .5) * -1.4, SKY) : chip(c, p[0], p[1], 7 * (1 - u) * k, j + u * 5, SOIL); } }
        claw(c, x, y, S * lerp(1.08, 1, fly) * (1 - .35 * loose), r);
        // 철컹: 별 모양 번쩍임과 쇳조각
        const u = seg(t, 1.7, 1.98); if (t >= 1.7 && u < 1) { const R = 40 * back(min(u * 3, 1)) * (1 - inn(u)); ring(c, A[0], A[1], 20 + 34 * out(u), 20 + 34 * out(u), 6 * (1 - u), LGOLD, 2.6); star(c, A[0], A[1], R, R * .42, 5, .2 + i, GOLD, 3.6); if (!e.calm || u < .5) star(c, A[0], A[1], R * .58, R * .26, 5, .2 + i, '#fff', 0); }
        const m = seg(t, 1.7, 2.2); if (m > 0 && m < 1) for (let j = 0; j < 7; j++) { const p = toss(A[0], A[1], 58, 34, 34 + 26 * h01(j + i), m, j * .9 + i); chip(c, p[0], p[1] + 26 * m * m, (5.5 + 4 * h01(j * 3 + i)) * (1 - inn(m)), j + m * 11, [STEEL3, STEEL, GOLD][j % 3], 2.2); }
      });
      c.restore();
    },
  };

  return { hop, hook: fish };
})();
