// 일본군 육지 장수의 두 번째 스킬 이펙트: 가토 「가지창 세 번 찌르기」(stab), 히데요시 「황금 나막신」(clog)
//  - fx_foe.js의 rain, quake와 같은 모양 { id, name, owner, pre, dur, under(c, t, e), over(c, t, e) }. 넘겨받은 값만으로 그린다.
//  - stab.at(i), clog.at(i) = i번째로 찌르는 때, 밟는 때.
const FXJL = (() => {
  const INK = '#1A2140', RED = '#E44036', DRED = '#A8262F', LRED = '#FF7A5C', GOLD = '#FFC42E', DGOLD = '#D98E1F', LGOLD = '#FFE58A', CREAM = '#FFF6E4', FOAM = '#E9FBFF', SKY = '#8CEAF4', SEA = '#2CC0F2',
    BLUE = '#2F5BD8', DBLUE = '#1F3E9E', ORG = '#FF9A2E', ORG2 = '#E0701A', WOOD = '#8A4A2C', WOOD2 = '#B4713A', BRN = '#5A3423', BRN2 = '#83502F', SOIL = '#B9824A', SOIL2 = '#7E5230', SOIL3 = '#E2B878';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, atan2 = Math.atan2;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2;
  const boing = (t, f = 16, d = 5) => t <= 0 ? 0 : Math.exp(-t * d) * sin(t * f);
  const h01 = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- 그리기 도우미
  const at = (c, x, y, r, sx, sy, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx || .001, sy || .001); f(); c.restore(); };
  const ink = (c, w = 3, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const path = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const poly = (c, p, fill, w = 3) => { c.beginPath(); path(c, p); if (w) ink(c, w * 2); if (fill) { c.fillStyle = fill; c.fill(); } };   // 외곽선은 바깥으로만 두껍다
  const line = (c, p, w, col, edge = 3) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (edge) ink(c, w + edge * 2); ink(c, w, col); };
  const star = (c, x, y, R, r, n, rot, fill, w = 3) => { if (R < 2) return; const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r : R; p.push([x + cos(a) * q, y + sin(a) * q]); } poly(c, p, fill, w); };
  const chip = (c, x, y, r, rot, a, w = 2) => r < 2 ? 0 : at(c, x, y, rot, 1, 1, () => poly(c, [[-r, -r * .5], [r * .2, -r], [r, r * .1], [-r * .1, r * .9]], a, w));
  const ring = (c, x, y, rx, ry, w, col, e = 3) => { if (rx < 2 || w < .6) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + e * 2); ink(c, w, col); };
  const dots = (c, L, fill, w, dx = 0, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + dx * r + r * s, y + dy * r); c.arc(x + dx * r, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const puff = (c, L, a, b, w = 3) => { dots(c, L, b, w); dots(c, L, a, 0, -.08, -.17, .82); };
  const toss = (x, y, rx, ry, up, u, a) => [x + cos(a) * rx * u, y + sin(a) * ry * u - up * 4 * u * (1 - u)];
  const pts = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const hatch = (c, x0, x1, y0, y1, off) => { c.beginPath(); const H = y1 - y0, g = 30; for (let x = x0 - H - g + off % g; x < x1 + g; x += g) { c.moveTo(x, y1); c.lineTo(x + H, y0); c.lineTo(x + H + 13, y0); c.lineTo(x + 13, y1); } c.fillStyle = 'rgba(168,38,47,.5)'; c.fill(); };
  // 바람 띠: P는 꼬리→머리. 위쪽 면 a, 아래쪽 면 b. tiger면 검은 줄무늬가 들어간다
  const swoosh = (c, P, w, a, b, lw = 3, tiger = 0) => { const n = P.length - 1; if (n < 2 || w < 2) return; const U = [], D = [], N = [];
    P.forEach((p, i) => { const q = P[max(0, i - 1)], r = P[min(n, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1, g = w / 2 * sin(PI * (i / n) ** 1.5); N.push([-dy / l, dx / l, g]); U.push([p[0] + dy / l * g, p[1] - dx / l * g]); D.unshift([p[0] - dy / l * g, p[1] + dx / l * g]); });
    poly(c, [...U, ...D], b, lw); poly(c, [...U, ...P.slice().reverse()], a, 0);
    if (tiger) for (let i = 2; i < n - 1; i++) { const [nx, ny, g] = N[i], s = i % 2 ? 1 : -1, p = P[i], q = P[i + 1], m = P[i - 1]; if (g < 4) continue; poly(c, [[lerp(p[0], m[0], .3) + nx * g * s, lerp(p[1], m[1], .3) + ny * g * s], [lerp(p[0], q[0], .4) + nx * g * s, lerp(p[1], q[1], .4) + ny * g * s], [p[0] - nx * g * .35 * s, p[1] - ny * g * .35 * s]], INK, 0); } };
  // 투구의 금빛 잎사귀 한 장. 밑동이 (0,0), 위로 74
  const leaf = (c, x, y, s, r = 0, sx = 1) => { if (s < .08) return; at(c, x, y, r, s * sx, s, () => { const p = () => { c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-24, -12, -19, -48, 0, -74); c.bezierCurveTo(19, -48, 24, -12, 0, 6); c.closePath(); }; p(); ink(c, 4.4 / max(s, .4)); c.fillStyle = GOLD; c.fill(); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-24, -12, -19, -48, 0, -74); c.closePath(); c.fillStyle = LGOLD; c.fill(); c.beginPath(); c.moveTo(0, 2); c.lineTo(0, -58); for (const h of [-16, -34]) { c.moveTo(-10, h - 8); c.lineTo(0, h); c.lineTo(10, h - 8); } ink(c, 3, '#A8661A'); }); };

  // =====================================================================
  // 가토 「가지창 세 번 찌르기」
  // 오른쪽을 보는 창. 촉 끝이 x1, 자루 끝이 x0, s는 굵기. 도안처럼 나무 자루, 금테, 은빛 촉, 위로 난 곁가지
  const lance = (c, x0, x1, y, s) => { const w = 3.4, X = d => x1 - d * s, h = 7.5 * s, n = X(74), box = (a, b, q, col) => poly(c, [[a, y - q], [b, y - q], [b, y + q], [a, y + q]], col, w);
    if (n - x0 > 6) { box(x0, n, h, WOOD); poly(c, [[x0, y - h], [n, y - h], [n, y - h * .1], [x0, y - h * .1]], WOOD2, 0); }
    // 곁가지: 나무 가지 끝에 휜 은빛 날
    poly(c, [[X(156), y - h * .5], [X(134), y - 27 * s], [X(121), y - 23 * s], [X(134), y - h * .5]], WOOD2, w);
    c.beginPath(); c.moveTo(X(139), y - 23 * s); c.bezierCurveTo(X(136), y - 48 * s, X(106), y - 50 * s, X(88), y - 24 * s); c.bezierCurveTo(X(102), y - 34 * s, X(114), y - 32 * s, X(119), y - 19 * s); c.closePath(); ink(c, w * 2); c.fillStyle = '#A6AFC6'; c.fill();
    c.beginPath(); c.moveTo(X(137), y - 26 * s); c.bezierCurveTo(X(133), y - 46 * s, X(107), y - 48 * s, X(88), y - 24 * s); c.bezierCurveTo(X(106), y - 40 * s, X(122), y - 38 * s, X(127), y - 24 * s); c.closePath(); c.fillStyle = '#F4F7FD'; c.fill();
    for (const a of [172, 236]) if (X(a + 14) > x0) { box(X(a + 13), X(a), h * 1.3, GOLD); poly(c, [[X(a + 13), y - h * 1.3], [X(a), y - h * 1.3], [X(a), y - h * .5], [X(a + 13), y - h * .5]], LGOLD, 0); } box(x0, x0 + 14 * s, h * 1.35, GOLD);
    const T = [[x1, y], [X(48), y - 23 * s], [X(66), y - 10 * s], [X(66), y + 10 * s], [X(48), y + 23 * s]]; poly(c, T, '#A6AFC6', w + .8); poly(c, [T[0], T[1], T[2], [X(66), y]], '#F4F7FD', 0); box(X(82), X(66), h * 1.55, GOLD); poly(c, [[X(82), y - h * 1.55], [X(66), y - h * 1.55], [X(66), y - h * .6], [X(82), y - h * .6]], LGOLD, 0); };
  const ST = [1.3, 1.58, 1.86], SS = [.95, 1.02, 1.4], SY = [-.26, .22, 0];
  const stab = {
    id: 'stab', name: '가지창 세 번 찌르기', owner: '가토 기요마사', pre: 1.3, dur: 2.6,
    at: i => ST[i],
    // 줄을 따라 누운 자리표: x는 찌르는 쪽, y는 줄의 옆. up만큼 땅에서 띄운다
    on(c, e, up, f) { const [p, q] = [e.from, e.to]; at(c, p[0], p[1] - up, atan2(q[1] - p[1], q[0] - p[0]), 1, 1, () => f(Math.hypot(q[0] - p[0], q[1] - p[1]))); },
    // i번째 찌르기가 뻗은 정도(0~1)
    ext(i, t) { const u = t - ST[i], b = i === 2; return out(seg(u, -.085, .02)) * (1 - io(b ? seg(u, .24, .46) : seg(u, .09, .19))); },
    under(c, t, e) {
      const h = e.half, k = seg(t, 0, 1.3), gone = seg(t, 1.9, 2.1);
      if (gone < 1) stab.on(c, e, 0, D => { // 위험한 띠: 끝이 창촉처럼 뾰족하고, 왼쪽부터 채워진다. 세 번째까지 남는다
        c.globalAlpha *= (1 - gone) * (t > 1.3 ? .8 : 1); const tip = min(h * 1.3, 52), hot = seg(k, .78, 1), beat = e.calm ? 0 : hot * (t < 1.3 ? .5 * (1 + sin(k * 70)) : 0), band = q => { const X = lerp(tip, D, q); return [[-4, -h], [X - tip, -h], [X, 0], [X - tip, h], [-4, h], [8, 0]]; }, sq = back(seg(t, 0, .16));
        c.scale(1, sq || .001); c.beginPath(); path(c, band(1)); c.fillStyle = `rgba(228,64,54,${.32 + .16 * beat})`; c.fill(); c.save(); c.clip(); hatch(c, -10, D, -h, h, e.calm ? 0 : k * 60); c.restore();
        c.beginPath(); path(c, band(out(k) * .35 + k * .65)); c.fillStyle = `rgba(255,122,60,${.44 + .2 * hot})`; c.fill(); if (k < .97) { ink(c, 6.5); ink(c, 3.2, GOLD); }
        // 창촉 표시 셋: 세 번 찌른다
        for (let i = 0; i < 3; i++) { const X = D * (.26 + i * .24), on = t < 1.3 ? k * 1.12 > .26 + i * .24 : t < ST[i], s = h * (.5 + .08 * i) * (on ? 1 + .1 * beat : .86); poly(c, [[X + s * 1.5, 0], [X, -s * .82], [X - s * .55, -s * .3], [X - s * .55, s * .3], [X, s * .82]], on ? GOLD : LRED, 2.8); poly(c, [[X + s * 1.5, 0], [X, -s * .82], [X - s * .55, -s * .3], [X - s * .55, 0]], on ? LGOLD : '#FFA48C', 0); }
        c.beginPath(); path(c, band(1)); ink(c, 9.5); ink(c, 4.8 + beat * 2, beat > .5 ? LGOLD : RED); });
      // 창바람이 쓸고 간 자국 세 줄
      const f = 1 - seg(t, 2.2, 2.58); if (t > 1.3 && f > 0) stab.on(c, e, 0, D => { c.globalAlpha *= f; ST.forEach((T, i) => { const g = out(seg(t, T - .04, T + .06)); if (g <= 0) return; const y = [-.55, .5, 0][i] * h, w = (i === 2 ? 9 : 5), a = 46, b = lerp(a, D - (i === 2 ? 0 : 34), g); poly(c, [[a, y], [lerp(a, b, .3), y - w * .7], [lerp(a, b, .8), y - w], [b, y], [lerp(a, b, .75), y + w], [lerp(a, b, .35), y + w * .6]], e.sea ? FOAM : SOIL2, 2.2); }); });
    },
    over(c, t, e) {
      const h = e.half, H0 = max(h, 32), up = e.sea ? 42 : 36;
      // 겨눔: 커다란 창이 뒤로 당겨지며 부르르 떨고, 촉이 반짝인다
      if (t < 1.215) stab.on(c, e, up + 4, D => { const g = back(seg(t, .06, .3)), p = io(seg(t, .3, 1.12)), sh = e.calm ? 0 : sin(t * 62) * 2.4 * seg(t, .75, 1.15), X = 176 - 74 * p; if (g <= 0) return;
        for (let i = 0; i < 3; i++) { const u = (t * 1.9 + i / 3) % 1, y = (i - 1) * 21; if (t > .35) line(c, [[X + 78 - 60 * u, y], [X + 78 - 60 * u - 34 * sin(u * PI), y]], 4.5 * sin(u * PI), i % 2 ? '#fff' : SKY, 2); }   // 당기는 바람
        lance(c, X - 270 * g, X + sh, sh * .6, .98 * g); const w = sin(seg(t, .84, 1.2) * PI); star(c, X - 8, -5, 34 * w, 9 * w, 4, t * 2.4, '#fff', 3); star(c, X - 8, -5, 20 * w, 6 * w, 4, t * 2.4, LGOLD, 0); });
      stab.on(c, e, up, D => ST.forEach((T, i) => {
        const u = t - T, big = i === 2, s = SS[i], k = stab.ext(i, t), y = SY[i] * h, wind = seg(u, -.07, .03), fade = seg(u, big ? .2 : .08, big ? .6 : .27); if (u < -.085) return;
        const x1 = lerp(104, D, k), tipX = lerp(104, D, out(wind)), a0 = lerp(20, D * .78, io(fade)), wob = q => 5 * sin(q * 8 - t * 26 + i);
        // 호랑이 바람: 줄무늬 띠 둘이 자루를 감고 돈다. 뒤로 도는 쪽부터 그린다
        const coil = side => { if (!big || fade >= 1) return; const g = 1 - fade, b0 = lerp(20, D * .42, fade), R = H0 * 1.12 * (1 + .25 * fade) * (.55 + .45 * out(seg(u, -.05, .16))); for (const d of [0, 1]) for (let j = 0; j < 4; j++) { if ((j + d) % 2 !== side) continue; const q0 = j / 4, q1 = (j + 1.12) / 4, L = tipX - b0 - 40; if (L < 30) continue; swoosh(c, pts(12, q => { const z = lerp(q0, q1, q); return [b0 + L * z, y + (d ? 1 : -1) * R * (.55 + .6 * z) * cos(z * PI * 4) * (side ? 1 : .92)]; }), (side ? 24 : 18) * g, side ? '#FFB54A' : ORG2, side ? ORG : '#B9551A', 3, 1); } };
        if (wind > 0 && fade < 1 && tipX - a0 > 40) { const W = (big ? 1.25 : 1) * (1 - fade); coil(0); // 파란 겉옷 빛 바람 줄
          for (const [dy, w, a, b, d] of [[-.74, 20, BLUE, DBLUE, .02], [.72, 23, BLUE, DBLUE, .07], [-.36, 10, '#fff', SKY, .12], [.4, 11, '#fff', SKY, 0]]) swoosh(c, pts(12, q => [lerp(a0, tipX - 34 - D * d, q), y + dy * H0 * (big ? 1.5 : 1.05) * (1 - .5 * q * q) + wob(q)]), w * W, a, b, 2.8); }
        if (k > .02) { lance(c, max(26 * k - 120 * (1 - k), -140), x1 + (e.calm ? 0 : boing(u, 70, 14) * 9), y, s * (.86 + .14 * k)); } coil(1);
        // 촉 끝의 충격: 앞으로 접힌 갈매기 바람과 금빛 별
        const z = seg(u, 0, big ? .4 : .22); if (z > 0 && z < 1) { const R = (big ? 58 : 34) * back(min(1, z * 2.6)) * (1 - inn(z)); star(c, D + 2, y, R, R * .46, 6, .26, big ? ORG : GOLD, 3.6); star(c, D + 2, y, R * .62, R * .3, 6, .26, '#fff', 0);
          for (let j = 0; j < (big ? 2 : 1); j++) { const X = D + 6 + (big ? 58 : 34) * out(z) - j * 24, H = H0 * (big ? 1.12 : .72) * (.5 + .5 * out(z)) * (1 - j * .22), w = (big ? 24 : 15) * (1 - z); if (w > 2) poly(c, [[X, y], [X - H * .8, y - H], [X - H * .8 + w * .3, y - H * .62], [X - w, y], [X - H * .8 + w * .3, y + H * .62], [X - H * .8, y + H]], j ? INK : big ? ORG : SKY, 2.8); } }
        // 튀는 조각: 세 번째는 주황·검정
        const q = seg(u, 0, big ? .62 : .36), n = big ? 9 : 5; if (q > 0 && q < 1) for (let j = 0; j < n; j++) { const v = h01(j * 7 + i), p = toss(lerp(D * .34, D, v), y + (j % 2 ? 1 : -1) * h * .3, 70, 0, 26 + 40 * h01(j + i * 5), q, h01(j + 3) * .6), r = (big ? 10 : 7) * (.7 + .6 * h01(j + 9)) * (1 - inn(q)); chip(c, p[0], p[1] + (j % 2 ? 1 : -1) * h * .7 * out(q) + 34 * q * q, r, j + q * 7, big ? [ORG, INK, LGOLD][j % 3] : [SKY, '#fff', BLUE][j % 3], 2.2); }
      }));
      // 발 구르는 흙먼지와 줄 양옆에 이는 먼지
      ST.forEach((T, i) => { const u = seg(t, T - .04, T + (i === 2 ? .6 : .4)); if (u <= 0 || u >= 1) return; const big = i === 2; stab.on(c, e, 0, D => { const L = [], n = big ? 3 : 1; for (let j = 0; j < 3; j++) L.push([-30 - 16 * out(u) - j * 12, 4 - 8 * u - (j % 2) * 5, (14 - j * 2) * sin(PI * min(1, .3 + u * .7))]); for (let j = 0; j < n; j++) for (const s of [-1, 0, 1]) L.push([D * (.34 + .56 * (j + i * .3) / n) + s * 13, h * (1 + .3 * out(u)) - (s ? 0 : 6) - 6 * u, (s ? 8 : 11) * sin(PI * min(1, .25 + u * .75))]); puff(c, L, e.sea ? '#fff' : SOIL3, e.sea ? SKY : SOIL, 2.6); }); });
    },
  };

  // =====================================================================
  // 히데요시 「황금 나막신」
  // 굽 높은 나막신. 굽 밑의 앞쪽 가운데가 (0,0), 폭 200. d는 앞뒤 두께, fly는 붉은 끈이 날리는 정도(+면 위로)
  const geta = (c, x, y, s, { r = 0, sx = 1, sy = 1, d = 52, fly = 0, t = 0 } = {}) => at(c, x, y, r, s * sx, s * sy, () => { const w = 3.6 / max(s, .45), B = 56, H = 19, Y = -B - H;
    // 뒤로 날리는 긴 끈
    if (abs(fly) > .05) for (const [a, L, p] of [[-46, 150, 0], [-24, 116, 2]]) ribbon(c, a, Y - d * .5, fly * L, t, p, w);
    // 굽 둘: 밝은 면, 어두운 면, 금테
    for (const a of [-54, 50]) { poly(c, [[a - 21, -B - 4], [a + 21, -B - 4], [a + 24, 0], [a - 24, 0]], BRN, w); poly(c, [[a - 21, -B - 4], [a - 3, -B - 4], [a - 4, 0], [a - 24, 0]], BRN2, 0); poly(c, [[a - 23.5, -13], [a + 23.5, -13], [a + 24, 0], [a - 24, 0]], DGOLD, 0); poly(c, [[a - 23.5, -13], [a - 3, -13], [a - 4, 0], [a - 24, 0]], GOLD, 0); }
    // 판: 옆면과 윗면
    c.beginPath(); c.moveTo(-88, Y - d); c.lineTo(84, Y - d); c.quadraticCurveTo(106, Y - d, 106, Y - d * .4); c.lineTo(106, Y + H * .5); c.quadraticCurveTo(104, -B + 2, 84, -B + 2); c.lineTo(-88, -B + 2); c.quadraticCurveTo(-106, -B + 2, -106, Y + H * .5); c.lineTo(-106, Y - d * .5); c.quadraticCurveTo(-106, Y - d, -88, Y - d); c.closePath(); ink(c, w * 2); c.fillStyle = DGOLD; c.fill();
    c.beginPath(); c.moveTo(-88, Y - d); c.lineTo(84, Y - d); c.quadraticCurveTo(106, Y - d, 106, Y - d * .4); c.quadraticCurveTo(104, Y + 4, 84, Y + 4); c.lineTo(-88, Y + 4); c.quadraticCurveTo(-106, Y + 4, -106, Y - d * .5); c.quadraticCurveTo(-106, Y - d, -88, Y - d); c.closePath(); c.fillStyle = GOLD; c.fill();
    c.beginPath(); c.moveTo(-94, Y - d * .5); c.quadraticCurveTo(-94, Y - d + 7, -78, Y - d + 7); c.lineTo(20, Y - d + 7); c.lineTo(-4, Y - d * .3); c.lineTo(-90, Y - d * .3); c.closePath(); c.fillStyle = LGOLD; c.fill(); line(c, [[-84, Y + 4], [86, Y + 4]], 3.4, LGOLD, 0);
    // 붉은 끈: 앞코에서 두 갈래로 갈라진다
    const rope = (a, b, X, Z) => { c.beginPath(); c.moveTo(56, Y - d * .5); c.bezierCurveTo(34, Y - d * .5 - 46, a, b, X, Z); }; for (const [a, b, X, Z] of [[-30, Y - d - 44, -52, Y - d + 6], [-14, Y - d * .5 - 34, -46, Y - 2]]) { rope(a, b, X, Z); ink(c, 15 + w * 2); ink(c, 15, DRED); c.save(); c.translate(-1, -2.6); rope(a, b, X, Z); ink(c, 8, RED); c.restore(); }
    c.beginPath(); c.ellipse(57, Y - d * .5, 11, 9, 0, 0, TAU); ink(c, w * 2); c.fillStyle = RED; c.fill(); });
  const ribbon = (c, x, y, L, t, p, w) => { const P = pts(10, q => [x - 30 * q + 17 * sin(q * 6.5 - t * 24 + p) * q, y - L * q]), g = q => 8.5 + 3 * q, U = P.map((v, i) => [v[0] - g(i / 10), v[1]]), D = P.map((v, i) => [v[0] + g(i / 10), v[1]]).reverse(), e = P[10]; poly(c, [...U, [e[0], e[1] + L * .1], ...D], RED, w); poly(c, [...P, ...D], DRED, 0); };
  // 바닥의 굽 모양 두 줄(살짝 기울어진 둥근 네모)
  const soles = (c, s, k, fill, w, col) => { for (const a of [-.52, .5]) { const X = s.x + a * s.rx * k, W = s.rx * .21 * k, H = s.ry * .74 * k; if (W < 1) continue; c.beginPath(); c.roundRect(X - W, s.y - H, W * 2, H * 2, [W * .6]); if (w) { ink(c, w * 2 + 3); ink(c, w, col); } c.fillStyle = fill; c.fill(); } };
  const CT = [1.5, 1.9, 2.3];
  const clog = {
    id: 'clog', name: '황금 나막신', owner: '도요토미 히데요시', pre: 1.5, dur: 3.4,
    at: i => CT[i],
    each(e, f) { (e.spots || []).slice(0, 3).map((s, i) => [s, i]).sort((p, q) => p[0].y - q[0].y).forEach(([s, i]) => f(s, i, CT[i])); },
    // 나막신의 자리와 눌림: 뚝 떨어져 밟고(u=0), 움츠렸다가 폴짝 뛰어 사라진다
    pose(s, u, calm) { const y = s.y + s.ry * .62, S = s.rx * 1.02 / 100, d = cl(s.ry * .8 / S, 30, 46), P = { y, S, d, r: 0, sx: 1, sy: 1, fly: 0 };
      if (u < 0) { const k = 1 - inn(1 - seg(u, -.24, 0)) , g = seg(u, -.24, 0) ** 1.7; P.y = lerp(-20, y, g); P.r = -.13 * (1 - g); P.sx = .93; P.sy = 1.13; P.fly = .5 + .5 * k; return P; }
      if (u < .3) { const q = u < .05 ? seg(u, 0, .05) : 1, b = calm ? 0 : boing(u - .05, 24, 9); P.sy = u < .05 ? lerp(1.13, .66, q) : 1 - .34 * Math.exp(-(u - .05) * 22) + .16 * b; P.sx = 1 + (1 - P.sy) * .55; P.fly = .7 * (1 - seg(u, 0, .16)); return P; }
      if (u < .4) { const q = io(seg(u, .3, .4)); P.sy = 1 - .24 * q; P.sx = 1 + .13 * q; return P; }
      const k = seg(u, .4, .78), g = out(k); P.y = y - 150 * g; P.r = .5 * k; P.S = S * (1 - inn(k)); P.sy = lerp(1.2, 1, k); P.sx = lerp(.88, 1, k); P.fly = -.45 * sin(k * PI); P.gone = k >= 1; return P; },
    under(c, t, e) {
      clog.each(e, (s, i, T) => { const b = .12 + i * .13;
        if (t < T) { const k = seg(t, b, T); if (k <= 0) return; const pop = back(seg(t, b, b + .2)), hot = seg(k, .78, 1), beat = e.calm ? 0 : hot * .5 * (1 + sin(t * 46)), rx = s.rx * pop, ry = s.ry * pop; if (rx < 3) return;
          c.save(); c.beginPath(); c.ellipse(s.x, s.y, rx, ry, 0, 0, TAU); c.fillStyle = `rgba(228,64,54,${.32 + .16 * beat})`; c.fill(); c.clip(); hatch(c, s.x - rx, s.x + rx, s.y - ry, s.y + ry, e.calm ? 0 : k * 60); c.restore();
          soles(c, s, pop, 'rgba(255,196,46,.28)', 0); soles(c, s, .28 + .72 * k, `rgba(26,33,64,${.4 + .38 * k})`, 3.4, beat > .5 ? '#fff' : GOLD);   // 굽 그림자가 커진다
          ring(c, s.x, s.y, rx, ry, 4.8 + beat * 2, beat > .5 ? LGOLD : RED, 2.4); return; }
        const u = t - T, g = 1 - seg(u, .62, 1.05); if (g <= 0) return; c.save(); c.globalAlpha *= g; // 굽 자국 두 줄
        if (e.sea) { for (const a of [-.52, .5]) for (const q of [0, .5]) { const z = (u * 1.3 + q) % 1; ring(c, s.x + a * s.rx, s.y, s.rx * (.16 + .3 * z), s.ry * (.3 + .5 * z), 4 * (1 - z), FOAM, 1.6); } }
        else { soles(c, { ...s, y: s.y - 2 }, 1.12, SOIL3, 0); soles(c, s, 1, SOIL2, 2.6, SOIL); soles(c, { ...s, y: s.y - s.ry * .06 }, .8, '#5E3B22', 0);
          c.beginPath(); for (let j = 0; j < 6; j++) { const w = [.25, 1.05, 2.1, 2.9, 3.7, 5.6][j], L = .3 + .16 * h01(j + i * 4), p = q => [s.x + cos(w) * s.rx * q, s.y + sin(w) * s.ry * q]; const A = p(.8), M = p(.8 + L * .5), B = p(.8 + L); c.moveTo(...A); c.lineTo(M[0] + 5, M[1] - 3); c.lineTo(...B); } ink(c, 4.2, SOIL2); }
        c.restore(); });
    },
    over(c, t, e) {
      const b = e.boss || { x: 180, y: 330, h: 150 };
      // 대장이 나막신을 하늘로 휙 차올린다
      const k0 = seg(t, .1, .72); if (k0 > 0 && k0 < 1) { const X = q => b.x + b.h * (.3 + .55 * q), Y = q => lerp(b.y - 8, 64, 1 - (1 - q) ** 1.8); swoosh(c, pts(10, q => { const z = lerp(max(0, k0 - .4), k0, q); return [X(z), Y(z)]; }), 22 * (1 - k0), LGOLD, GOLD, 2.6); geta(c, X(k0), Y(k0) + 14, lerp(.2, .36, sin(k0 * PI)) * (1 - inn(k0) * .6), { r: k0 * 9, fly: 0 }); }
      const tw = sin(seg(t, .66, .98) * PI); star(c, b.x + b.h * .85, 74, 24 * tw, 7 * tw, 4, .3 + t, '#fff', 3); star(c, b.x + b.h * .85, 74, 13 * tw, 4.5 * tw, 4, .3 + t, GOLD, 0);
      clog.each(e, (s, i, T) => { const u = t - T, P = clog.pose(s, u, e.calm); if (u < -.24 || u > 1.1) return;
        // 떨어지는 바람 줄
        if (u < 0) for (const a of [-.86, -.4, .1, .55, .92]) { const L = 80 + 60 * h01(a * 9 + i), X = s.x + a * s.rx, Y = P.y - 150 * P.S - 16 - 30 * h01(a * 5); line(c, [[X, Y], [X, Y - L]], 5, a === .1 ? LGOLD : '#fff', 2.2); }
        // 쿵: 납작한 충격 고리와 뒤쪽 먼지
        const k = seg(u, 0, .42), cloud = front => { const z = seg(u, 0, front ? .55 : .62); if (z <= 0 || z >= 1) return; const L = [], n = front ? 11 : 9; for (let j = 0; j < n; j++) { const a = (front ? 0 : PI) + PI * (j + .5) / n, q = .82 + .5 * out(z); L.push([s.x + cos(a) * s.rx * q, s.y + sin(a) * s.ry * q - 12 * z * (1 + h01(j)), s.rx * (.1 + .15 * abs(cos(a)) + .05 * h01(j * 3 + i)) * sin(PI * min(1, .28 + z * .72))]); } puff(c, L, e.sea ? '#fff' : SOIL3, e.sea ? SKY : SOIL, 2.8); };
        if (k > 0 && k < 1) ring(c, s.x, s.y, s.rx * (.7 + .62 * out(k)), s.ry * (.7 + .62 * out(k)), 9 * (1 - k), e.sea ? FOAM : LGOLD);
        if (e.sea && u > 0 && u < .5) { const z = u / .5, H = sin(PI * z ** .7); for (let j = 0; j < 9; j++) { const a = (j - 4) / 4, X = s.x + a * s.rx * (1 + .2 * z), h = (112 - 52 * abs(a)) * H * (.75 + .4 * h01(j + i)); poly(c, [[X - 15, s.y + 4], [X + a * 24, s.y - h], [X + 15, s.y + 4]], j % 2 ? SKY : FOAM, 2.6); } }
        cloud(false);
        if (!P.gone) geta(c, s.x, P.y, P.S, { ...P, t: e.calm ? 0 : t }); cloud(true);
        // 튀는 흙 조각(물방울)과 금빛 잎사귀
        const q = seg(u, 0, .6); if (q > 0 && q < 1) for (let j = 0; j < 8; j++) { const a = j * TAU / 8 + .4 + i, p = toss(s.x + cos(a) * s.rx * .5, s.y + sin(a) * s.ry * .5, s.rx * 1.05, s.ry * 1.1, 34 + 38 * h01(j + i * 3), q, a), r = (6 + 5 * h01(j * 5 + i)) * (1 - inn(q)); e.sea ? (c.beginPath(), c.arc(p[0], p[1], r * .8, 0, TAU), ink(c, 4), c.fillStyle = j % 2 ? '#fff' : SEA, c.fill()) : chip(c, p[0], p[1], r, j + q * 8, [SOIL, SOIL3, SOIL2][j % 3]); }
        const l = seg(u, .02, 1.05); if (l > 0 && l < 1) for (let j = 0; j < 7; j++) { const a = -PI * (j + .5) / 7, up = out(seg(l, 0, .36)), dn = seg(l, .3, 1), X = s.x + cos(a) * s.rx * (.6 + .75 * up) + 13 * sin(dn * 8 + j) * dn, Y = s.y - s.ry * .4 - (52 + 62 * abs(sin(a)) + 18 * h01(j + i * 7)) * up + 96 * dn * dn; leaf(c, X, Y, (.36 + .12 * h01(j + i)) * (1 - seg(l, .8, 1)) * min(1, up * 3), a + PI / 2 + dn * (j % 2 ? 3 : -3), max(.35, abs(cos(dn * 7 + j)))); }
        // 뿅 사라지는 반짝이
        const v = seg(u, .66, .96); if (v > 0 && v < 1) for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - .3, z = sin(v * PI); star(c, s.x + 12 + cos(a) * 40 * out(v), P.y - 40 * P.S - 20 + sin(a) * 34 * out(v), 12 * z, 4.4 * z, 4, j + v, j % 2 ? '#fff' : GOLD, 2.4); } });
    },
  };

  return { stab, clog };
})();
