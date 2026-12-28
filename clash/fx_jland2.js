// 새 일본군 육지 장수 셋의 스킬 이펙트: 고니시 「졸음 가루」(sleep)·「왕주판 쓸기」(abacus), 우키타 「대장 북 둥둥둥」(drum)·「왕팽이」(koma), 다치바나 「귤 굴리기」(orange)·「번개 여섯 갈래」(bolt)
//  - fx_jland.js와 같은 모양 { id, name, owner, pre, dur, under(c, t, e), over(c, t, e) }. 넘겨받은 값만으로 그리고, 값이 없으면 그냥 넘어간다.
//  - drum.at(i), koma.at(i), bolt.at(i) = i번째로 치는 때, 부딪히는 때, 옮겨 붙는 때.
//  - mark[why](c, t, v)는 걸려 있는 동안의 표시, fail[장수]는 막혔을 때 옆에서 벌어지는 일(장수는 그리지 않는다).
const FXJL2 = (() => {
  const INK = '#1A2140', RED = '#E44036', LRED = '#FF7A5C', GOLD = '#FFC42E', DGOLD = '#D98E1F', LGOLD = '#FFE58A', CREAM = '#FFF6E4', WOOD = '#8A4A2C', WOOD2 = '#B4713A', WOOD3 = '#D79A5B', SOIL = '#B9824A', SOIL2 = '#7E5230', SOIL3 = '#E2B878',
    PUR = '#7A3F9A', DPUR = '#4F2468', LPUR = '#A872C8', LILAC = '#DDBDF3', MILK = '#F8EDFF', UKI = '#E0344E', DUKI = '#9E1C38', LUKI = '#FF7384', ORA = '#F5941E', DORA = '#B9600F', LORA = '#FFC064', VOLT = '#FFE14A', NAVY = '#2B2F52', LEAF = '#5DB847', DLEAF = '#2F7D3A', BUB = '#BDEBFA';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, atan2 = Math.atan2, hyp = Math.hypot;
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
  const oval = (c, x, y, rx, ry, fill, w = 3, r = 0) => { if (rx < .6 || ry < .6) return; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const star = (c, x, y, R, r, n, rot, fill, w = 3) => { if (R < 2) return; const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r : R; p.push([x + cos(a) * q, y + sin(a) * q]); } poly(c, p, fill, w); };
  const chip = (c, x, y, r, rot, a, w = 2) => r < 2 ? 0 : at(c, x, y, rot, 1, 1, () => poly(c, [[-r, -r * .5], [r * .2, -r], [r, r * .1], [-r * .1, r * .9]], a, w));
  const ring = (c, x, y, rx, ry, w, col, e = 3) => { if (rx < 2 || w < .6) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (e) ink(c, w + e * 2); ink(c, w, col); };
  const dots = (c, L, fill, w, dx = 0, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + dx * r + r * s, y + dy * r); c.arc(x + dx * r, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); c.fillStyle = fill; c.fill(); };
  const puff = (c, L, a, b, w = 3) => { dots(c, L, b, w); dots(c, L, a, 0, -.08, -.17, .82); };
  const toss = (x, y, rx, ry, up, u, a) => [x + cos(a) * rx * u, y + sin(a) * ry * u - up * 4 * u * (1 - u)];
  const hop = (a, b, up, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - up * 4 * u * (1 - u)];
  const pts = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const hatch = (c, x0, x1, y0, y1, off) => { c.beginPath(); const H = y1 - y0, g = 30; for (let x = x0 - H - g + off % g; x < x1 + g; x += g) { c.moveTo(x, y1); c.lineTo(x + H, y0); c.lineTo(x + H + 13, y0); c.lineTo(x + 13, y1); } c.fillStyle = 'rgba(168,38,47,.5)'; c.fill(); };
  // 양 끝이 뾰족한 초승달 붓획. 바깥 반지름 R, 가운데 굵기 w, sq는 세로로 눌린 정도
  const moon = (c, x, y, R, a0, a1, w, fill, lw = 3, sq = 1) => { if (R < 3 || w < 1) return; const f = (q, g) => { const a = lerp(a0, a1, q); return [x + cos(a) * (R - g), y + sin(a) * (R - g) * sq]; }; poly(c, [...pts(12, q => f(q, 0)), ...pts(12, q => f(1 - q, w * sin(PI * q)))], fill, lw); };
  const P = v => !v ? null : Array.isArray(v) ? v : [v.x, v.y];
  const boss = e => e.boss || { x: 180, y: 330, h: 150 };

  // ---------- 예고: 붉은 테두리와 빗금. 둥근 자리와 긴 줄
  const heat = (k, e) => e.calm ? 0 : seg(k, .78, 1) * .5 * (1 + sin(k * 70));
  const zone = (c, s, k, e, pop, f) => { const b = heat(k, e), rx = s.rx * pop, ry = s.ry * pop; if (rx < 3 || ry < 2) return; c.save(); c.beginPath(); c.ellipse(s.x, s.y, rx, ry, 0, 0, TAU); c.fillStyle = `rgba(228,64,54,${.32 + .16 * b})`; c.fill(); c.clip(); hatch(c, s.x - rx, s.x + rx, s.y - ry, s.y + ry, e.calm ? 0 : k * 60); c.beginPath(); c.ellipse(s.x, s.y, rx * k, ry * k, 0, 0, TAU); c.fillStyle = 'rgba(255,122,60,.42)'; c.fill(); c.restore(); if (f) f(b); ring(c, s.x, s.y, rx, ry, 4.8 + b * 2, b > .5 ? LGOLD : RED, 2.4); };
  // 줄: 자기 자리표에서 x 0~D, y -h~h. r은 끝의 둥글기
  const lane = (c, D, h, k, e, r, f) => { if (D < 20 || h < 3) return; const b = heat(k, e), box = X => { c.beginPath(); c.roundRect(0, -h, max(X, 1), h * 2, min(r, max(X, 1) / 2)); }; box(D); c.fillStyle = `rgba(228,64,54,${.32 + .16 * b})`; c.fill(); c.save(); c.clip(); hatch(c, 0, D, -h, h, e.calm ? 0 : k * 60); c.restore(); box(D * k); c.fillStyle = 'rgba(255,122,60,.44)'; c.fill(); if (f) f(b); box(D); ink(c, 9.5); ink(c, 4.8 + b * 2, b > .5 ? LGOLD : RED); };

  // ---------- 소품
  // 엽전: 네모 구멍. sp로 뒤집힌다
  const coin = (c, x, y, r, sp = 0) => { if (r < 2.5) return; at(c, x, y, .2, max(.22, abs(cos(sp))), 1, () => { oval(c, 0, 0, r, r, DGOLD, 2.4); oval(c, -r * .08, -r * .1, r * .84, r * .84, GOLD, 0); const q = r * .3; c.beginPath(); c.rect(-q, -q, q * 2, q * 2); ink(c, 2); c.fillStyle = WOOD; c.fill(); }); };
  // 주판알: 허리가 볼록한 팽이꼴. roll로 번쩍이는 면이 옮겨 간다
  const bead = (c, x, y, bw, bh, roll, a, b, l, w = 2.4) => { if (bw < 2) return; const f = (s, q = 1) => [[-bw * s, 0], [-bw * .4 * s, -bh * q], [bw * .4 * s, -bh * q], [bw * s, 0], [bw * .4 * s, bh * q], [-bw * .4 * s, bh * q]].map(p => [x + p[0], y + p[1]]); poly(c, f(1), b, w); poly(c, [f(1)[0], f(1)[1], f(1)[2], f(1)[3]], a, 0); const h = (roll / TAU % 1 + 1) % 1, X = x + lerp(-bw * .7, bw * .7, h), g = sin(h * PI) * bw * .2; if (g > .6) poly(c, [[X - g, y], [X - g * .7, y - bh * .8], [X + g * .7, y - bh * .8], [X + g, y]], l, 0); };
  // 약봉지: 도안의 허리춤에 달린, 목을 끈으로 묶은 둥근 주머니
  const packet = (c, x, y, s, r, sw = 1) => { if (s < .08) return; at(c, x, y, r, s * sw, s * (2 - sw), () => { const w = 3.2 / max(s, .5), f = q => { c.beginPath(); c.moveTo(-6, -10); c.bezierCurveTo(-30 * q, 0, -26 * q, 22 * q, 0, 21 * q); c.bezierCurveTo(26 * q, 22 * q, 30 * q, 0, 6, -10); c.closePath(); }; poly(c, [[-13, -23], [-4, -20], [4, -24], [13, -21], [6, -9], [-6, -9]], LPUR, w); f(1); ink(c, w * 2); c.fillStyle = PUR; c.fill(); c.save(); c.translate(-2, -1); f(.8); c.fillStyle = LPUR; c.fill(); c.restore(); oval(c, -8, 1, 4.5, 6, LILAC, 0, .5); line(c, [[-7, -10], [7, -10]], 5, GOLD, w * .7); oval(c, 9, -5, 3.4, 5, GOLD, w * .6, -.5); }); };
  // 비눗방울 같은 졸음 방울, 콧방울
  const bubble = (c, x, y, r, a = BUB, w = 2.4) => { if (r < 1.5) return; const g = c.globalAlpha; c.beginPath(); c.arc(x, y, r, 0, TAU); ink(c, w * 1.7); c.globalAlpha = g * .88; c.fillStyle = a; c.fill(); c.globalAlpha = g; moon(c, x, y, r * .74, PI * 1.02, PI * 1.55, r * .26, '#fff', 0); };
  // 둥근 귤: 꼭지와 잎 두 장, 점눈. rot으로 굴러간다
  const mikan = (c, x, y, r, rot, { sx = 1, sy = 1, face = 1, w = 3.2 } = {}) => { if (r < 3) return; at(c, x, y, 0, sx, sy, () => { oval(c, 0, 0, r, r * .95, DORA, w); oval(c, -r * .06, -r * .09, r * .9, r * .84, ORA, 0); oval(c, -r * .3, -r * .38, r * .36, r * .24, LORA, 0, -.5);
    at(c, 0, 0, rot, 1, 1, () => { if (r > 9) for (const [a, q] of [[2.3, .62], [.5, .68], [3.4, .6], [1.3, .7]]) oval(c, cos(a) * r * q, sin(a) * r * q, r * .06, r * .06, DORA, 0);
      if (face && r > 9) { for (const s of [-1, 1]) oval(c, r * .06 + s * r * .24, r * .02, r * .075, r * .14, INK, 0); c.beginPath(); c.arc(r * .06, r * .24, r * .13, .15, PI - .15); ink(c, max(1.8, r * .07)); }
      const lw = min(w, r * .13); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -r * .9); c.quadraticCurveTo(s * r * .3, -r * 1.42, s * r * .86, -r * 1.2); c.quadraticCurveTo(s * r * .5, -r * .8, 0, -r * .9); c.closePath(); ink(c, lw * 2); c.fillStyle = s < 0 ? LEAF : DLEAF; c.fill(); } line(c, [[0, -r * .88], [r * .04, -r * 1.14]], r * .13, WOOD, lw * .8); }); }); };
  const leafy = (c, x, y, s, r, col) => { if (s > 1.5) at(c, x, y, r, 1, 1, () => { c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * .8, s, 0); c.quadraticCurveTo(0, s * .8, -s, 0); c.closePath(); ink(c, 4); c.fillStyle = col; c.fill(); }); };
  // 어질어질한 눈: 돌돌 말린 줄
  const curl = (c, x, y, r, a, w, col = INK) => { c.beginPath(); for (let i = 0; i <= 16; i++) { const q = i / 16, z = a + q * TAU * 1.6; c[i ? 'lineTo' : 'moveTo'](x + cos(z) * r * q, y + sin(z) * r * q); } ink(c, w, col); };

  // =====================================================================
  // 고니시 「졸음 가루」: 약봉지가 펑, 잠든 얼굴의 뭉게구름이 떠올라 가루를 솔솔 뿌린다
  const CL = [[-.62, .1, .3], [-.36, -.2, .36], [.02, -.34, .42], [.4, -.18, .36], [.64, .12, .28], [.3, .2, .32], [-.04, .24, .34], [-.36, .2, .3]];
  const cloud = (c, x, y, R, t, k, zzz) => { if (R < 6) return; const L = CL.map(([a, b, r], i) => [x + a * R, y + b * R * .8 + 3 * sin(t * 2.4 + i), R * r * k * (1 + .04 * sin(t * 3 + i * 2))]); dots(c, L, PUR, 3.6); dots(c, L, LPUR, 0, -.05, -.12, .92); dots(c, L.slice(0, 5), LILAC, 0, -.12, -.24, .66);
    if (k < .7) return; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * R * .2, y - R * .02, R * .1, .15, PI - .15); ink(c, max(3, R * .042)); oval(c, x + s * R * .38, y + R * .1, R * .08, R * .05, '#FF9FC0', 0); } oval(c, x, y + R * .17, R * .05, R * (.045 + .02 * sin(t * 3)), DPUR, 0); if (zzz > 0) bubble(c, x - R * .08 - R * .13 * zzz, y + R * .12 + R * .1 * zzz, R * .17 * zzz, BUB, 2.4); };
  const sleep = {
    id: 'sleep', name: '졸음 가루', owner: '고니시 유키나가', pre: 1.5, dur: 3.4, hit: 1.65,
    under(c, t, e) {
      const s = e.at; if (!s) return; const k = seg(t, .1, 1.65);
      if (t < 1.65) return zone(c, s, k, e, back(seg(t, .1, .32)), b => { const R = min(s.ry * .62, s.rx * .4) * (.7 + .3 * k); c.globalAlpha *= seg(t, .15, .35); moon(c, s.x + R * .15, s.y, R, .75, TAU - .75, R * .72, b > .5 ? '#fff' : LILAC, 2.8, .82); oval(c, s.x + R * .55, s.y - R * .22, R * .16, R * .14, LILAC, 2.2); oval(c, s.x + R * .85, s.y + R * .22, R * .11, R * .1, LILAC, 2); });
      // 바닥에 깔린 가루 자국과 두 겹으로 퍼지는 물결
      const u = t - 1.65, g = 1 - seg(u, 1.2, 1.7); if (g <= 0) return; c.save(); c.globalAlpha *= g * .62; oval(c, s.x, s.y, s.rx * out(seg(u, 0, .2)), s.ry * out(seg(u, 0, .2)), LPUR, 0); oval(c, s.x, s.y, s.rx * .74 * out(seg(u, .05, .3)), s.ry * .7 * out(seg(u, .05, .3)), LILAC, 0); c.restore();
      for (const [d, col, w] of [[0, MILK, 12], [.14, LPUR, 9]]) { const z = seg(u, d, d + .5); if (z > 0 && z < 1) ring(c, s.x, s.y, s.rx * (.5 + .7 * out(z)), s.ry * (.5 + .7 * out(z)), w * (1 - z), col, 2.6); }
    },
    over(c, t, e) {
      const s = e.at; if (!s) return; const b = boss(e), A = P(e.from) || [b.x + b.h * .3, b.y - b.h * .6], B = [s.x, s.y - 14], u = t - 1.65;
      // 봉지를 빙글 돌리다가 휙 던진다
      if (t < 1.2) { const g = back(seg(t, .1, .35)), w = e.calm ? 0 : sin(t * 15) * .3, X = A[0] - 14 * io(seg(t, .85, 1.18)), Y = A[1] - 6 - 10 * io(seg(t, .85, 1.18)); packet(c, X, Y, 1.05 * g, w); for (let i = 0; i < 4; i++) { const q = (t * 1.3 + i / 4) % 1; if (t > .35) oval(c, X + (i - 1.5) * 13, Y + 18 + 26 * q, 3.6 * sin(q * PI), 3.6 * sin(q * PI), i % 2 ? LILAC : LPUR, 1.6); } }
      else if (u < 0) { const k = seg(t, 1.2, 1.65), up = 46 + .16 * hyp(B[0] - A[0], B[1] - A[1]); for (let i = 1; i < 6; i++) { const q = k - i * .075; if (q > 0) { const p = hop(A, B, up, q); oval(c, p[0], p[1], 10 - i * 1.4, 10 - i * 1.4, i % 2 ? LILAC : LPUR, 2.2); } } const p = hop(A, B, up, k); packet(c, p[0], p[1], 1.15, k * 11); }
      if (u < 0) return;
      const R = s.rx * .95, rise = io(seg(u, .16, .75)), cx = s.x, cy = s.y - s.ry * .5 - (s.ry * .5 + 66) * rise + (e.calm ? 0 : 3 * sin(u * 4));
      // 터지는 순간: 꽃 모양으로 부푼 흰 가루
      const f = seg(u, 0, .26); if (f < 1) { const L = []; for (let j = 0; j < 9; j++) { const a = j * TAU / 9 + .2; L.push([cx + cos(a) * R * .86 * out(f), s.y - 20 + sin(a) * R * .6 * out(f), R * .36 * (1 - inn(f))]); } L.push([cx, s.y - 20, R * .8 * (1 - inn(f))]); puff(c, L, '#fff', LILAC, 3.4); }
      // 가장자리로 굴러 나가는 작은 뭉게뭉게
      const z = seg(u, .02, .95); if (z > 0 && z < 1) { const L = []; for (let j = 0; j < 12; j++) { const a = j * TAU / 12 + .15, q = .72 + .42 * out(z); L.push([cx + cos(a) * s.rx * q, s.y + sin(a) * s.ry * q - 8 * z, s.rx * (.12 + .06 * h01(j)) * sin(PI * min(1, .3 + z * .7))]); } puff(c, L, LILAC, LPUR, 2.8); }
      // 솔솔 내리는 가루
      if (u > .3) for (let j = 0; j < 14; j++) { const q = (u * .75 + h01(j * 3)) % 1, g = sin(q * PI) * (1 - seg(u, 1.3, 1.7)), X = cx + (h01(j) - .5) * s.rx * 1.7 + 9 * sin(u * 4 + j), Y = lerp(cy + R * .25, s.y + s.ry * .5, q); oval(c, X, Y, 4.2 * g, 4.2 * g, [MILK, LILAC, '#FFD3E6'][j % 3], 1.5); }
      // 잠든 구름. 작아지며 사라진다
      const kk = back(seg(u, .03, .22)) * (1 - inn(seg(u, 1.25, 1.68))); if (u > .03 && kk > .06) { c.save(); c.globalAlpha *= 1 - .12 * rise; cloud(c, cx, cy, R * lerp(1, .74, rise) * (.4 + .6 * kk), e.calm ? 0 : u, kk, rise * (.65 + .35 * sin(u * 4.4))); c.restore(); }
      for (let j = 0; j < 5; j++) { const q = seg(u, .45 + j * .13, 1.35 + j * .09); if (q > 0 && q < 1) bubble(c, cx + (j - 2) * s.rx * .36 + 8 * sin(q * 7 + j), s.y - 34 - 74 * q, (6 + 4 * h01(j)) * sin(PI * min(1, q * 1.15 + .02)), j % 2 ? BUB : LILAC, 2); }
    },
  };

  // =====================================================================
  // 고니시 「왕주판 쓸기」: 눕힌 주판이 수레처럼 달려가며 알을 앞으로 쏟아 낸다
  // 앞쪽 끝이 (0,0). 길이 L, 반 폭 h
  const board = (c, L, h, roll, w = 3.4) => { const T = 14; poly(c, [[-L, -h], [0, -h], [0, h + T], [-L, h + T]], '#5A2A22', w); poly(c, [[-L, -h], [0, -h], [0, h], [-L, h]], '#8E4433', 0); poly(c, [[-L, -h], [0, -h], [0, -h + 4], [-L, -h + 4]], '#B9654A', 0); poly(c, [[-L + 10, -h + 9], [-10, -h + 9], [-10, h - 7], [-L + 10, h - 7]], '#3B2342', 1.5);
    const n = 5, y0 = -h + 9, y1 = h - 7, m = lerp(y0, y1, .32), bh = (y1 - y0) * .1, bw = (L - 24) / n * .47; for (let i = 0; i < n; i++) { const X = lerp(-L + 12, -12, (i + .5) / n); line(c, [[X, y0], [X, y1]], 3, WOOD3, 0); [.15, .5, .71, .92].forEach((q, j) => bead(c, X, lerp(y0, y1, q) - (j && (i + j) % 3 === 0 ? bh * .1 : 0), bw, bh * .98, roll + i * .9 + j * .5, GOLD, DGOLD, LGOLD, 1.7)); }
    poly(c, [[-L + 8, m - 2.5], [-8, m - 2.5], [-8, m + 2.5], [-L + 8, m + 2.5]], '#B9654A', 1.4); for (const X of [-L, -12]) for (const Y of [-h, h - 8]) poly(c, [[X, Y], [X + 12, Y], [X + 12, Y + 8], [X, Y + 8]], GOLD, 1.8); };
  const abacus = {
    id: 'abacus', name: '왕주판 쓸기', owner: '고니시 유키나가', pre: 1.4, dur: 3,
    on(c, e, up, f) { const p = P(e.from), q = P(e.to); if (!p || !q) return; at(c, p[0], p[1] - up, atan2(q[1] - p[1], q[0] - p[0]), 1, 1, () => f(hyp(q[0] - p[0], q[1] - p[1]))); },
    under(c, t, e) {
      const h = e.half || 32, gone = seg(t, 2.2, 2.42), k = seg(t, .05, 1.45), run = seg(t, 1.5, 2.2);
      abacus.on(c, e, 0, D => { if (gone < 1) { c.save(); c.globalAlpha *= (1 - gone) * (t > 1.5 ? .75 : 1); c.scale(1, back(seg(t, .02, .2)) || .001); // 가로대 두 줄에 꿴 주판알이 차례로 켜진다
          lane(c, D, h, k, e, 8, b => { for (const r of [-.45, .45]) { c.beginPath(); c.moveTo(6, h * r); c.lineTo(D - 6, h * r); ink(c, 2.6, 'rgba(26,33,64,.6)'); for (let i = 0; i < 6; i++) { const q = (i + .5 + (r > 0 ? .25 : 0)) / 6.3; bead(c, D * q, h * r, h * .34, h * .26, 0, k > q ? GOLD : LRED, k > q ? DGOLD : RED, b > .5 ? '#fff' : LGOLD, 2.2); } } }); c.restore(); }
        // 알이 굴러간 자국
        const f = 1 - seg(t, 2.45, 2.95); if (run > 0 && f > 0) { c.save(); c.globalAlpha *= f * .85; for (const y of [-.72, -.24, .24, .72]) { c.beginPath(); c.setLineDash([15, 9]); c.moveTo(20, y * h); c.lineTo(D * run, y * h); ink(c, 5, e.sea ? BUB : SOIL2); } c.restore(); } });
    },
    over(c, t, e) {
      const h0 = e.half || 32, h = max(h0, 34) * 1.08, L = cl(h * 3.8, 130, 190), run = seg(t, 1.5, 2.2), calm = e.calm;
      abacus.on(c, e, 14, D => {
        const F = lerp(40, D, run), u = t - 2.2;
        // 겨눔: 툭 내려놓고 뒤로 당기며 알이 차르륵 떤다
        if (t < 1.5) { const g = back(seg(t, .1, .34)), p = io(seg(t, .5, 1.38)), X = 40 - 34 * p, sh = calm ? 0 : sin(t * 64) * 2 * seg(t, .8, 1.3); if (g > 0) at(c, X + sh, -50 * (1 - seg(t, .1, .34)) + 5 * abs(boing(t - .34, 24, 8)), 0, g, g, () => board(c, L, h, calm ? 0 : -t * 5 - 20 * seg(t, .7, 1.4) ** 2)); if (t > .7) for (let i = 0; i < 3; i++) { const q = (t * 2.4 + i / 3) % 1; line(c, [[X - L - 10 - 34 * q, (i - 1) * h * .6], [X - L - 26 - 34 * q, (i - 1) * h * .6]], 5 * sin(q * PI), CREAM, 2); } }
        // 밀어내는 순간
        const p = seg(t, 1.48, 1.74); if (p > 0 && p < 1) { const R = h * 2.1 * back(min(1, p * 3)) * (1 - inn(p)); star(c, 30, 0, R, R * .56, 7, .2, GOLD, 3.8); star(c, 30, 0, R * .66, R * .4, 7, .2, '#fff', 0); }
        if (run > 0 && run < 1) { for (const [y, w, l, col] of [[-1.02, 11, 150, LPUR], [-.5, 7, 190, '#fff'], [.1, 9, 220, LILAC], [.62, 7, 170, '#fff'], [1.2, 12, 140, LPUR]]) { const b = F - L + 6, a = max(b - l * min(1, run * 4), -30); if (b - a > 16) poly(c, [[a, y * h], [lerp(a, b, .7), y * h - w * .5], [b, y * h - w * .3], [b, y * h + w * .3], [lerp(a, b, .7), y * h + w * .5]], col, 2.4); }
          at(c, F, calm ? 0 : -3 * abs(sin(t * 40)), calm ? 0 : .02 * sin(t * 50), 1, 1, () => board(c, L, h, -t * 46));
          // 코앞에 이는 두 겹 바람
          for (const [d, H, w, col] of [[0, 1.5, 24, CREAM], [20, 1.12, 17, GOLD]]) { const X = F + 16 + d; poly(c, [[X, 0], [X - h * .5, -h * H], [X - h * .34, -h * H * .5], [X - w, 0], [X - h * .34, h * H * .5], [X - h * .5, h * H]], col, 2.8); } }
        // 앞서 달리는 알 여섯: 통통 튀며 구르고 끝에서 흩어진다
        if (t > 1.5) for (let i = 0; i < 7; i++) { const y = ((i * 3 % 7) / 6 - .5) * 2 * h * .92, lead = 34 + 60 * h01(i + 3), X = min(F + lead * min(1, run * 5), D + 14), r = 13 + 3 * h01(i); if (run < 1) { const Y = y - (calm ? 6 : 26 * abs(sin(t * 15 + i * 1.3))); at(c, X, Y, X / r * .8, 1, 1, () => { bead(c, 0, 0, r, r * .8, 0, i % 3 ? LPUR : GOLD, i % 3 ? PUR : DGOLD, i % 3 ? LILAC : LGOLD, 2.6); oval(c, 0, 0, r * .22, r * .22, INK, 0); }); }
          else { const q = seg(u, 0, .72), a = -1.3 + i * .43, w = toss(D + 10, y * .5, 60 + 60 * h01(i + 8), 54, 40 + 26 * h01(i), q, a); if (q < 1) at(c, w[0], w[1] + 22 * q * q, D / r * .8 + q * 8, 1, 1, () => { const z = r * (1 - inn(q)); bead(c, 0, 0, z, z * .8, 0, i % 3 ? LPUR : GOLD, i % 3 ? PUR : DGOLD, i % 3 ? LILAC : LGOLD, 2.4); }); } }
        // 끝: 주판이 콧방아를 찧고 쾅
        if (u >= 0) { const q = seg(u, .14, .38); if (q < 1) at(c, D, 0, .3 * sin(PI * seg(u, 0, .26)) , 1 - inn(q), 1 - inn(q), () => board(c, L, h, -101)); const z = seg(u, 0, .36); if (z < 1) { const R = h * 1.9 * back(min(1, z * 2.8)) * (1 - inn(z)); star(c, D + 6, -4, R, R * .56, 7, .3, GOLD, 3.8); star(c, D + 6, -4, R * .64, R * .4, 7, .3, '#fff', 0); } for (const [d, w] of [[0, 10], [.1, 7]]) { const g = seg(u, d, d + .36); if (g > 0 && g < 1) ring(c, D, 0, h * (.8 + 1.3 * out(g)), h * (.6 + .9 * out(g)), w * (1 - g), d ? LPUR : GOLD, 2.6); } }
        const m = seg(u, 0, .6); if (m > 0 && m < 1) puff(c, pts(6, q => { const a = q * TAU; return [D + cos(a) * h * (.9 + .6 * out(m)), 14 + sin(a) * h * (.6 + .3 * out(m)) - 8 * m, 13 * sin(PI * min(1, .3 + m * .7))]; }), e.sea ? '#fff' : SOIL3, e.sea ? BUB : SOIL, 2.6);
      });
      // 털어 가는 군량: 쌀알과 엽전이 돈자루로 쏙쏙
      const A = P(e.to), b = boss(e); if (!A) return; const B = [b.x - b.h * .1, b.y - b.h * .62]; for (let i = 0; i < 9; i++) { const q = seg(t, 2.2 + i * .035, 2.68 + i * .035); if (q <= 0 || q >= 1) continue; const g = io(q), p = hop([A[0] + (h01(i) - .5) * 60, A[1] - 20 + (h01(i + 5) - .5) * h0], B, 46 + 34 * h01(i + 2), g); i % 3 === 0 ? coin(c, p[0], p[1], 12, q * 9 + i) : oval(c, p[0], p[1], 7, 4.2, '#fff', 2.2, q * 9 + i); }
      const k = seg(t, 2.62, 2.96); if (k > 0 && k < 1) { const z = sin(k * PI); star(c, B[0], B[1] - 12, 22 * z, 8 * z, 4, k, '#fff', 2.8); star(c, B[0] + 20, B[1] - 32, 13 * z, 5 * z, 4, -k, GOLD, 2.4); }
    },
  };

  // =====================================================================
  // 우키타 「대장 북 둥둥둥」: 장수 뒤에 커다란 북이 솟고, 물결치는 소리 고리가 세 번 퍼진다
  const topMark = (c, x, y, s, a, b) => { poly(c, [[x, y + s], [x - s * .85, y - s * .15], [x + s * .85, y - s * .15]], a, 0); poly(c, [[x - s * .95, y - s * .42], [x + s * .95, y - s * .42], [x + s * .85, y - s * .05], [x - s * .85, y - s * .05]], b, 0); poly(c, [[x - s * .13, y - s * .85], [x + s * .13, y - s * .85], [x + s * .13, y - s * .4], [x - s * .13, y - s * .4]], a, 0); };
  // 앞면 가운데가 (0,0), 반지름 R. dent는 가죽이 눌린 정도, hole이면 가죽이 뻥 뚫렸다
  const taiko = (c, x, y, R, { r = 0, dent = 0, sx = 1, sy = 1, hole = 0, legs = 1 } = {}) => { if (R < 4) return; at(c, x, y, r, sx * R / 60, sy * R / 60, () => { const w = 3.6; if (legs) for (const s of [-1, 1]) { poly(c, [[s * 30 - 34, 40], [s * 30 - 18, 40], [s * 46 - 14, 80], [s * 46 - 36, 80]], WOOD, w); poly(c, [[s * 30 - 34, 40], [s * 30 - 26, 40], [s * 46 - 27, 80], [s * 46 - 36, 80]], WOOD2, 0); }
    const B = () => { c.beginPath(); c.moveTo(0, -60); c.bezierCurveTo(-30, -72, -62, -66, -66, -48); c.bezierCurveTo(-84, -20, -84, 20, -66, 48); c.bezierCurveTo(-62, 66, -30, 72, 0, 60); c.closePath(); }; B(); ink(c, w * 2); c.fillStyle = WOOD; c.fill(); c.save(); B(); c.clip(); oval(c, -30, -50, 60, 26, WOOD2, 0); for (const [z, W, col] of [[-28, 20, INK], [-28, 16, CREAM]]) { c.beginPath(); c.ellipse(z, 0, 34, 66, 0, PI / 2, PI * 1.5); ink(c, W, col); } c.restore(); for (const a of [-.95, -.32, .32, .95]) oval(c, -28 - cos(a) * 34, sin(a) * 66, 4.6, 5.2, GOLD, 2); for (const [W, col] of [[13, INK], [8, UKI]]) { c.beginPath(); c.ellipse(-8, 0, 48, 63, 0, PI * .55, PI * 1.45); ink(c, W, col); }
    oval(c, 0, 0, 52, 60, GOLD, w); oval(c, 1, 0, 45, 53, hole ? '#4A2038' : '#E9D3A8', 1.6); if (!hole) { oval(c, -1 + dent * 2, -2, 43 - dent * 3, 50 - dent * 3, CREAM, 0); topMark(c, 0, 0, 24 - dent * 6, UKI, GOLD); if (dent > .1) ring(c, 0, 0, 32 * dent + 6, 38 * dent + 7, 4, LGOLD, 0); }
    else for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .2, q = [cos(a), sin(a)], n = [-q[1], q[0]], l = 18 + 10 * h01(i); poly(c, [[q[0] * 43 + n[0] * 17, q[1] * 51 + n[1] * 17], [q[0] * (43 - l) + n[0] * 5, q[1] * (51 - l) + n[1] * 5], [q[0] * 43 - n[0] * 17, q[1] * 51 - n[1] * 17]], CREAM, 2.2); }
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; oval(c, cos(a) * 48.5, sin(a) * 56.5, 2.8, 2.8, DGOLD, 1); } }); };
  const stick = (c, x, y, s, r) => { if (s > .08) at(c, x, y, r, s, s, () => { const w = 3.2 / max(s, .5); poly(c, [[-46, -6], [22, -7], [22, 7], [-46, 6]], WOOD, w); poly(c, [[-46, -6], [22, -7], [22, -1], [-46, -1]], WOOD3, 0); poly(c, [[-46, -7], [-34, -7], [-34, 7], [-46, 7]], UKI, w * .6); oval(c, 30, 0, 16, 15, '#E3D5C0', w); oval(c, 28, -3, 12, 10, CREAM, 0); }); };
  // 둘레가 물결치는 고리
  const wave = (c, x, y, rx, ry, w, col, rot, e = 2.8) => { if (rx < 4 || w < .8) return; c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, q = 1 + .045 * sin(a * 12 + rot); c[i ? 'lineTo' : 'moveTo'](x + cos(a) * rx * q, y + sin(a) * ry * q); } c.closePath(); ink(c, w + e * 2); ink(c, w, col); };
  const DT = [1.6, 1.9, 2.2], DR = [190, 270, 390];
  const drum = {
    id: 'drum', name: '대장 북 둥둥둥', owner: '우키타 히데이에', pre: 1.5, dur: 3,
    at: i => DT[i],
    pos(e) { const b = boss(e), p = P(e.from) || [b.x - b.h * .2, b.y - b.h * .55]; return { x: p[0], y: p[1], R: b.h * .5, gx: b.x, gy: b.y }; },
    under(c, t, e) {
      const o = drum.pos(e), q = (e.TZ || 21) / (e.TX || 34);
      // 예고: 장수 발밑으로 북소리가 모여든다. 우리 편을 북돋는 것이라 빗금 대신 고리만 조여든다
      if (t < 1.6) for (let i = 0; i < 3; i++) { const z = (t * .9 + i / 3) % 1, a = sin(z * PI) * seg(t, .1, .4); wave(c, o.gx, o.gy, lerp(150, 40, z), lerp(150, 40, z) * q, 6 * a, i % 2 ? GOLD : LRED, t * 3 + i, 2 * a); }
      // 세 번 퍼지는 소리 물결: 뒤로 갈수록 크다
      DT.forEach((T, i) => { for (const [d, w, col] of [[0, 15, '#fff'], [.05, 13, UKI], [.15, 9, GOLD]]) { const z = seg(t, T + d, T + d + .62 + i * .06); if (z > 0 && z < 1) wave(c, o.gx, o.gy, DR[i] * out(z), DR[i] * out(z) * q, w * (1 + i * .15) * (1 - z) ** 1.2, col, i + (e.calm ? 0 : t * 5)); } });
      // 북이 뿅 솟아 장수 뒤에 선다
      const g = back(seg(t, .12, .42)) * (1 - inn(seg(t, 2.7, 2.98))), T = DT.filter(v => t >= v).pop(), u = T ? t - T : 9, d = max(0, Math.exp(-u * 13)), wob = e.calm ? 0 : boing(u, 42, 7); if (g > .04) taiko(c, o.x - o.R * .12, o.y - o.R * .1 + (1 - g) * 30, o.R * g * (1 + .1 * d), { r: -.04 + .05 * wob, sx: 1 - .1 * wob, sy: 1 + .1 * wob, dent: u < .5 ? max(d, .3 * abs(wob)) : 0 });
    },
    over(c, t, e) {
      const o = drum.pos(e), F = [o.x - o.R * .02, o.y - o.R * .1];
      // 북채 둘: 높이 들어 올렸다가 번갈아, 마지막은 둘이 함께
      const g = back(seg(t, .3, .55)) * (1 - inn(seg(t, 2.6, 2.85))); if (g > .04) for (const s of [0, 1]) { const H = s ? [1.9, 2.2] : [1.6, 2.2]; let r = 0; for (const T of H) r = max(r, inn(seg(t, T - .1, T)) * (1 - out(seg(t, T + .03, T + .17)))); const L = [F[0] + (s ? 1 : -1) * o.R * 1.22, F[1] - o.R * 1.02], sh = e.calm ? 0 : sin(t * 48) * .05 * seg(t, 1.1, 1.5); stick(c, lerp(L[0], F[0] + (s ? 1 : -1) * 30, r), lerp(L[1], F[1] - 14, r), o.R / 78 * g, (s ? PI - .9 : .9) + (s ? 1 : -1) * (lerp(-1.4, 0, r) + sh)); }
      DT.forEach((T, i) => { const u = t - T, z = seg(u, 0, .24 + i * .05), big = i === 2; if (u < 0) return;
        if (z < 1) { const R = o.R * (.46 + .13 * i) * back(min(1, z * 3)) * (1 - inn(z)), X = F[0] - o.R * .22, Y = F[1] - o.R * .34; star(c, X, Y, R * 1.25, R * .72, 7, .25 + i * .4, GOLD, 3.6); star(c, X, Y, R * .82, R * .52, 7, .25 + i * .4, '#fff', 0); }
        // 양옆으로 밀려 나가는 굵은 울림
        for (let j = 0; j < (big ? 3 : 2); j++) { const k = seg(u, j * .06, .4 + j * .07); if (k > 0 && k < 1) for (const s of [0, PI]) moon(c, F[0], F[1], o.R * (1.05 + (.7 + .3 * i) * out(k) + j * .22), s - .62, s + .62, (big ? 23 : 16) * (1 - k) * (1 - j * .2), [UKI, GOLD, LUKI][j], 2.8); } });
      // 물결이 닿은 일본군: 발밑에서 붉은 기운이 솟고 화살표 모양이 위로
      for (const v of e.foes || []) { const d = hyp(v.x - o.gx, (v.y - o.gy) * 1.6), T = 2.2 + .3 * min(1, d / 420), k = seg(t, T, T + .62); if (k <= 0 || k >= 1) continue; const h = v.h || 70, a = sin(PI * min(1, k * 1.05)); for (const s of [-1, 1]) flame(c, v.x + s * h * .34, v.y - 2, h * .5 * a, s, k * 9 + v.x, 2.4); const Y = v.y - h * (.75 + .5 * out(k)), w = h * .2 * a; poly(c, [[v.x, Y - w], [v.x + w, Y], [v.x + w, Y + w * .7], [v.x, Y - w * .3], [v.x - w, Y + w * .7], [v.x - w, Y]], GOLD, 2.4); }
    },
  };
  // 붉은 기운 한 줄기: 밑이 둥글고 끝이 휜다
  const flame = (c, x, y, h, s, a, w = 2.4) => { if (h < 4) return; const b = h * .3, tx = x + s * h * .12 + h * .12 * sin(a); const f = (k, col, lw) => { c.beginPath(); c.moveTo(x - b * k, y); c.quadraticCurveTo(x - b * 1.1 * k, y - h * .5 * k, tx, y - h * k); c.quadraticCurveTo(x + b * 1.3 * k, y - h * .5 * k, x + b * k, y); c.quadraticCurveTo(x, y + b * .8 * k, x - b * k, y); c.closePath(); if (lw) ink(c, lw * 2); c.fillStyle = col; c.fill(); }; f(1, UKI, w); f(.6, LUKI, 0); };

  // =====================================================================
  // 우키타 「왕팽이」: 줄을 휙 풀면 커다란 팽이가 다섯 곳을 통통 튀며 돌고, 어지러워 픽 쓰러진다
  // 뾰족한 끝이 (0,0), 키 약 104, 폭 104
  const spinner = (c, x, y, s, { r = 0, sx = 1, sy = 1, sp = 0, dizzy = 0 } = {}) => { if (s < .06) return; at(c, x, y, r, s * sx, s * sy, () => { const w = 3.6 / max(s, .5), W = q => 50 * q, body = () => { c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-20, -30, -50, -48); c.lineTo(-52, -66); c.ellipse(0, -66, 52, 17, 0, PI, TAU); c.lineTo(50, -48); c.quadraticCurveTo(20, -30, 5, 0); c.closePath(); }; body(); ink(c, w * 2); c.fillStyle = GOLD; c.fill(); c.save(); body(); c.clip();
      for (const [y, z, col] of [[-90, 34, '#B8407E'], [-35, 9, '#3C7BD6'], [-19, 8, UKI]]) poly(c, [[-60, y + 4], [60, y - 4], [60, y + z - 4], [-60, y + z + 4]], col, 0); for (let j = 0; j < 4; j++) { const a = sp + j * TAU / 4; if (cos(a) > 0) { const X = sin(a); poly(c, [[X * 50 - 5, -52], [X * 50 + 6, -52], [X * 16 + 3, -14], [X * 16 - 2, -14]], LGOLD, 0); } } c.fillStyle = 'rgba(94,12,40,.26)'; c.beginPath(); c.moveTo(18, -84); c.lineTo(60, -84); c.lineTo(60, 0); c.lineTo(3, 0); c.quadraticCurveTo(24, -36, 18, -84); c.fill(); c.restore();
      if (dizzy) for (const X of [-17, 17]) { oval(c, X, -45, 9, 9, CREAM, 1.6); curl(c, X, -45, 7.5, sp * .2, 2.4); } else for (const X of [-14, 14]) oval(c, X, -45, 4.4, 7, INK, 0);
      oval(c, 0, -67, 52, 17, GOLD, w * .7); oval(c, 0, -68, 44, 13, CREAM, 0); oval(c, 0, -68.5, 34, 10, '#3C7BD6', 0); c.save(); c.translate(0, -68.5); c.scale(1, .3); for (const a of [0, PI]) moon(c, 0, 0, 40, sp + a, sp + a + 2.1, 13, LGOLD, 0); c.restore(); poly(c, [[-6, -94], [6, -94], [7, -70], [-7, -70]], WOOD2, w * .8); oval(c, 0, -95, 9, 7, GOLD, w * .8); }); };
  const KT = i => 1.5 + .4 * i;
  const koma = {
    id: 'koma', name: '왕팽이', owner: '우키타 히데이에', pre: 1.4, dur: 4,
    at: KT,
    list: e => (e.spots || []).slice(0, 5),
    hand(e) { const b = boss(e); return P(e.from) || [b.x + b.h * .42, b.y - b.h * .4]; },
    size: s => max(.72, s.rx * .92 / 50),
    // 지금 자리: g는 바닥의 y, y는 끝이 있는 높이
    pose(e, t) { const L = koma.list(e), A = koma.hand(e), n = L.length; if (!n) return null; const S0 = koma.size(L[0]);
      if (t < 1.08) { const k = back(seg(t, .15, .45)), p = io(seg(t, .7, 1.06)); return { x: A[0] - 16 * p, y: A[1] + 22 - 12 * p, g: boss(e).y, s: S0 * .62 * k, r: -.3 * p, sx: 1, sy: 1, fly: 1, sp: t * 9 }; }
      let i = -1; while (i + 1 < n && t >= KT(i + 1)) i++; const sp = t * 26;
      if (i < 0) { const k = seg(t, 1.08, 1.5), p = hop([A[0] - 16, A[1] + 10], [L[0].x, L[0].y], 60, k); return { x: p[0], y: p[1], g: lerp(boss(e).y, L[0].y, k), s: S0 * lerp(.62, 1, k), r: .34 * sin(k * PI), sx: 1, sy: 1, fly: 1, sp }; }
      const u = t - KT(i), a = L[i], S = koma.size(a), q = Math.exp(-u * 26), sq = { sx: 1 + .3 * q, sy: 1 - .32 * q };
      if (i < n - 1) { const b = L[i + 1], k = seg(u, .07, .4), p = hop([a.x, a.y], [b.x, b.y], 52 + .1 * hyp(b.x - a.x, b.y - a.y), k); return { x: p[0], y: p[1], g: lerp(a.y, b.y, k), s: lerp(S, koma.size(b), k), r: .22 * sin(k * TAU) * (b.x < a.x ? -1 : 1), ...sq, fly: k > 0 && k < 1, sp }; }
      // 끝: 비틀비틀하다가 픽
      const w = seg(u, .1, .5), f = seg(u, .5, .64), lie = 1.42 + .12 * boing(u - .64, 26, 8); return { x: a.x + 14 * w * sin(u * 13) * (1 - f), y: a.y - 8 * f, g: a.y, s: S * (1 - inn(seg(u, .76, .88))), r: f > 0 ? lerp(.3 * w, lie, inn(f)) : .34 * w * sin(u * 15), ...sq, sp: KT(i) * 26 + 11 * out(seg(u, 0, .6)), dizzy: u > .28, lay: f, u, end: 1 }; },
    under(c, t, e) {
      const L = koma.list(e), D = L.map((s, i) => [s, i]).sort((p, q) => p[0].y - q[0].y); if (!L.length) return;
      // 차례를 알려 주는 점선 포물선
      const A = koma.hand(e); L.forEach((b, i) => { const a = i ? [L[i - 1].x, L[i - 1].y] : A, g = seg(t, .2 + i * .14, .5 + i * .14); if (g <= 0 || t > KT(i)) return; for (let j = 1; j < 8; j++) { const q = j / 8; if (q > g) break; const p = hop(a, [b.x, b.y], 34, q); oval(c, p[0], p[1], 3.8, 3.8, LGOLD, 2); } });
      for (const [s, i] of D) { const T = KT(i), b = .15 + i * .14; if (t < T) { const k = seg(t, b, T); if (k > 0) zone(c, s, k, e, back(seg(t, b, b + .22)), z => { const R = min(s.ry * .56, s.rx * .4) * (.75 + .25 * k); topMark(c, s.x, s.y, R + 3, INK, INK); topMark(c, s.x, s.y, R, z > .5 ? '#fff' : CREAM, GOLD); }); continue; }
        // 돌돌 말린 긁힌 자국
        const u = t - T, g = 1 - seg(u, .7, 1.15); if (g <= 0) continue; c.save(); c.globalAlpha *= g; c.translate(s.x, s.y); c.scale(1, s.ry / s.rx); const R = s.rx * .86 * out(seg(u, 0, .16)); oval(c, 0, 0, R * .92, R * .92, e.sea ? BUB : SOIL, 0); curl(c, 0, 0, R, -u * 5 + i, 12, e.sea ? '#fff' : SOIL2); curl(c, 0, 0, R * .9, -u * 5 + i, 4.5, e.sea ? BUB : SOIL3); c.restore(); }
      const p = koma.pose(e, t); if (p && p.s > .1 && t > 1.08) { const k = 1 - .45 * cl((p.g - p.y) / 90); c.save(); c.globalAlpha *= .4; oval(c, p.x + (p.lay || 0) * 34 * p.s, p.g + 2, 34 * p.s * k * (1 + (p.lay || 0) * .5), 11 * p.s * k, INK, 0); c.restore(); }
    },
    over(c, t, e) {
      const L = koma.list(e), p = koma.pose(e, t); if (!p) return; const A = koma.hand(e), S = koma.size(L[0]);
      // 팽이 줄: 감겨 있다가 휙 풀려 나간다
      if (t > .2 && t < 1.62) { const k = seg(t, 1.08, 1.5), B = [p.x, p.y - 34 * p.s]; if (t < 1.08) { for (let i = 0; i < 3; i++) moon(c, B[0], B[1] + 6 * i, (30 - i * 7) * p.s * 1.7, .3, PI - .3, 7, CREAM, 2, .35); } else line(c, pts(14, q => { const z = q * (1 - .6 * inn(k)); return [lerp(A[0], B[0], z), lerp(A[1], B[1], z) + 20 * sin(q * PI * 3 + t * 30) * q * (1 - q) * 3]; }), 5 * (1 - seg(t, 1.45, 1.62)) + .6, CREAM, 2.2); }
      // 부딪힘
      L.forEach((s, i) => { const u = t - KT(i); if (u < 0 || u > .75) return; const z = seg(u, 0, .28), R = s.rx * 1.12 * back(min(1, z * 3)) * (1 - inn(z)); if (z < 1) { star(c, s.x, s.y - 12, R, R * .56, 7, .3 + i, GOLD, 3.6); star(c, s.x, s.y - 12, R * .64, R * .38, 7, .3 + i, '#fff', 0); }
        for (let j = 0; j < 3; j++) { const k = seg(u, j * .05, .42 + j * .07); if (k > 0 && k < 1) moon(c, s.x, s.y - 4, s.rx * (.7 + .65 * out(k)), j * TAU / 3 + k * 3 + i, j * TAU / 3 + k * 3 + i + 1.7, 17 * (1 - k), [LUKI, CREAM, GOLD][j], 2.6, s.ry / s.rx); }
        const q = seg(u, 0, .7); if (q < 1) for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + i, v = toss(s.x, s.y - 4, s.rx * 1.15, s.ry * 1.1, 24 + 30 * h01(j + i * 3), q, a); chip(c, v[0], v[1], (6 + 4 * h01(j + i)) * (1 - inn(q)), j + q * 9, e.sea ? ['#fff', BUB][j % 2] : [SOIL, SOIL3, CREAM][j % 3]); } });
      // 도는 바람
      if (t > 1.08 && !(p.u > .3) && !e.calm) for (const j of [0, 1]) moon(c, p.x, p.y - 58 * p.s, 66 * p.s, t * 17 + j * PI, t * 17 + j * PI + 1.9, 10 * p.s, j ? '#fff' : LUKI, 2.2, .34);
      spinner(c, p.x, p.y, p.s, { ...p, sp: e.calm ? 0 : p.sp });
      if (p.end) { const u = p.u, d = seg(u, .6, .86); if (d > 0 && d < 1) puff(c, pts(5, q => [p.x - 20 * S + 110 * S * q, p.g - 4 - 12 * d - 10 * sin(q * PI), 15 * S * sin(PI * min(1, .3 + d * .7))]), e.sea ? '#fff' : SOIL3, e.sea ? BUB : SOIL, 2.6); if (u > .3) for (let j = 0; j < 3; j++) { const a = u * 7 + j * TAU / 3, g = 1 - seg(u, .74, .88), X = p.x + (p.lay || 0) * 60 * S; star(c, X + cos(a) * 34 * S, p.g - lerp(118, 74, p.lay || 0) * S + sin(a) * 9 * S, 11 * g, 5 * g, 5, a, j % 2 ? '#fff' : GOLD, 2.4); } }
    },
  };

  // =====================================================================
  // 다치바나 「귤 굴리기」: 바구니에서 튀어나온 왕귤 셋이 데굴데굴, 미끄러운 귤즙 길을 남기고 철퍽
  const orange = {
    id: 'orange', name: '귤 굴리기', owner: '다치바나 무네시게', pre: 1.5, dur: 3.2,
    get(e) { const a = P(e.from), b = P(e.to); return a && b && e.rows && e.rows.length ? { a, b, x0: a[0], x1: b[0], h: e.half || (e.TZ || 21) * .95, r: cl((e.TZ || 21) * 1.45, 24, 38), rows: e.rows.slice(0, 3).map((y, i) => [y, i]).sort((p, q) => p[0] - q[0]) } : null; },
    under(c, t, e) {
      const o = orange.get(e); if (!o) return; const D = o.x1 - o.x0, run = seg(t, 1.6, 2.6);
      for (const [y, i] of o.rows) { const b = .05 + i * .1, k = seg(t, b, 1.55), gone = seg(t, 2.6, 2.8); if (gone < 1 && k > 0) at(c, o.x0, y, 0, Math.sign(D) || 1, back(seg(t, b, b + .2)), () => { c.globalAlpha *= (1 - gone) * (t > 1.6 ? .6 : 1); lane(c, abs(D), o.h, k, e, o.h, z => { for (let j = 0; j < 5; j++) { const q = (j + .7) / 5.6, on = k > q; oval(c, abs(D) * q, 0, o.h * .52, o.h * .5, on ? (z > .5 ? LGOLD : ORA) : LRED, 2.4); leafy(c, abs(D) * q + o.h * .2, -o.h * .55, o.h * .3, -.4, LEAF); } }); });
        // 반들반들한 귤즙 길
        const f = 1 - seg(t, 2.75, 3.18); if (run > 0 && f > 0) { const X = o.x0 + D * run, w = q => o.h * (.42 + .1 * sin(q * 23 + i * 2) + .06 * sin(q * 41)) * min(1, q * 12, (1 - q) * 14 + .35); c.save(); c.globalAlpha *= f; poly(c, [...pts(26, q => [lerp(o.x0, X, q), y - w(q)]), ...pts(26, q => [lerp(o.x0, X, 1 - q), y + w(1 - q) * 1.05])], ORA, 2.6); poly(c, [...pts(16, q => [lerp(o.x0, X, q), y - w(q) * .62]), ...pts(16, q => [lerp(o.x0, X, 1 - q), y + w(1 - q) * .3])], LORA, 0); for (let j = 0; j < 5; j++) { const q = (j + .5) / 5; if (abs(D * run) > 60) line(c, [[lerp(o.x0, X, q) - 13, y - o.h * .16], [lerp(o.x0, X, q) + 11, y - o.h * .16]], 4, '#fff', 0); } c.restore(); }
        if (t > .9 && t < 2.6) { c.save(); c.globalAlpha *= .4 * seg(t, .9, 1.1); oval(c, o.x0 + D * run, y + o.r * .3, o.r * .95, o.r * .34, INK, 0); c.restore(); } }
    },
    over(c, t, e) {
      const o = orange.get(e); if (!o) return; const D = o.x1 - o.x0, s = Math.sign(D) || 1, run = seg(t, 1.6, 2.6), r = o.r;
      for (const [y, i] of o.rows) { const b = .3 + i * .16, j = seg(t, b, b + .44), g = y - r * .66;
        if (j <= 0) continue;
        if (t < 1.6) { // 바구니에서 폴짝, 콩, 뒤로 움찔
          const v = t - b - .44, p = hop(o.a, [o.x0, g], 62, j), pull = io(seg(t, 1.15, 1.5)), q = v > 0 ? boing(v, 26, 7) : 0, sh = e.calm ? 0 : sin(t * 55 + i) * 2 * seg(t, 1.25, 1.55); mikan(c, p[0] - s * 20 * pull + sh, p[1] + r * .2 * abs(q), r * lerp(.4, 1, j), (j - 1) * 6 - s * .5 * pull, { sx: 1 + .22 * q + .1 * pull, sy: 1 - .22 * q - .08 * pull }); if (v > 0 && v < .3) puff(c, [-1, 1].map(z => [p[0] + z * r * (.9 + v * 2), y, 9 * sin(PI * min(1, .3 + v * 2.4))]), SOIL3, SOIL, 2.4); continue; }
        const X = o.x0 + D * run, u = t - 2.6, k0 = seg(t, 1.58, 1.86);
        if (k0 < 1) { const R = r * 2.1 * back(min(1, k0 * 3)) * (1 - inn(k0)), L = pts(6, q => [o.x0 + cos(q * TAU) * R * .6, g + sin(q * TAU) * R * .5, R * .4]); puff(c, L, '#fff', LORA, 3.4); oval(c, o.x0, g, R * .6, R * .5, '#fff', 0); }
        if (u < 0) { const by = e.calm ? 0 : 13 * abs(sin(run * PI * 5 + i)), q = e.calm ? 0 : .1 * cos((run * PI * 5 + i) * 2);
          for (const [dy, w, l] of [[-.72, 9, 90], [0, 13, 130], [.62, 8, 80]]) { const B = X - s * r * .7, A = B - s * l * min(1, run * 5); if (abs(A - B) > 12) poly(c, [[A, g + dy * r], [lerp(A, B, .75), g + dy * r - w * .5], [B, g + dy * r], [lerp(A, B, .75), g + dy * r + w * .5]], dy ? LORA : '#fff', 2.3); }
          for (let z = 0; z < 4; z++) { const q2 = (t * 3.2 + z / 4 + i * .3) % 1; oval(c, X - s * (r * .8 + 46 * q2), y - 24 * sin(q2 * PI) - 2, 5.5 * (1 - q2), 5.5 * (1 - q2), z % 2 ? ORA : LORA, 2); }
          mikan(c, X, g - by, r * 1.06, D * run / r, { sx: 1 + q, sy: 1 - q, w: 3.6 }); }
        else { // 철퍽: 왕관처럼 솟는 귤즙, 납작해진 귤은 뿅
          const z = seg(u, 0, .42), k = seg(u, 0, .3); if (z < 1) { const H = sin(PI * z ** .6), L = []; for (let n = 0; n < 7; n++) { const a = (n - 3) / 3, x = X + a * r * (1 + .7 * out(z)), hh = r * (2.3 - .9 * abs(a)) * H * (.8 + .35 * h01(n + i)); poly(c, [[x - 11, y + 2], [x + a * 16 - 2, y - hh], [x + 11, y + 2]], n % 2 ? LORA : ORA, 2.6); L.push([x + a * 16, y - hh, 7 * (1 - z * .6)]); } dots(c, L, LORA, 2.4); const R = r * 1.7 * back(min(1, k * 3)) * (1 - inn(k)); if (k < 1) { dots(c, pts(7, q => [X + cos(q * TAU) * R * .6, g + sin(q * TAU) * R * .5, R * .4]), '#fff', 3.2); } }
          for (const d of [0, .1]) { const q = seg(u, d, d + .4); if (q > 0 && q < 1) ring(c, X, y, r * (1 + 1.3 * out(q)), r * (.45 + .6 * out(q)), 8 * (1 - q), d ? ORA : LGOLD, 2.4); }
          const m = 1 - inn(seg(u, .3, .5)); mikan(c, X, y - r * .5 * m, r * m, D / r, { sx: 1 + .5 * Math.exp(-u * 9), sy: 1 - .45 * Math.exp(-u * 9) + .16 * boing(u, 24, 7) });
          const q = seg(u, .02, .58); if (q > 0 && q < 1) for (let n = 0; n < 4; n++) { const a = n * TAU / 4 + i, p = toss(X, y - 10, r * 2, r * .8, 34 + 26 * h01(n + i), q, a); leafy(c, p[0], p[1] + 10 * q, 10 * (1 - inn(q)), n + q * 7, n % 2 ? LEAF : DLEAF); } }
      }
      // 밟은 병사의 미끄덩: 발밑의 휘청 붓획과 별
      if (run > 0) for (const v of e.units || []) { if (!o.rows.some(([y]) => abs(y - v.y) < o.h + 6)) continue; const q = (v.x - o.x0) / (D || 1); if (q < 0 || q > 1) continue; const k = seg(t, 1.6 + q, 1.6 + q + .42); if (k <= 0 || k >= 1) continue; const h = v.h || 70, z = back(min(1, k * 3)) * (1 - inn(k)); for (const a of [0, 1]) moon(c, v.x, v.y - h * .3, h * (.5 + .14 * a) * (.7 + .3 * out(k)), PI * .12 + a * .3 + k, PI * .72 + a * .1 + k, 11 * (1 - k), a ? LORA : '#fff', 2.2); star(c, v.x + s * h * .2, v.y - h * .62, h * .3 * z, h * .15 * z, 5, k * 3, VOLT, 2.6); }
    },
  };

  // =====================================================================
  // 다치바나 「번개 여섯 갈래」: 가늘고 각진 붓획 번개가 두 겹으로 병사에서 병사로 옮겨 붙는다
  const zig = (a, b, amp, id) => { const l = hyp(b[0] - a[0], b[1] - a[1]) || 1, n = cl(Math.round(l / 24), 3, 9), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return pts(n, q => { const i = Math.round(q * n), o = i && i < n ? (i % 2 ? 1 : -1) * amp * (.5 + .7 * h01(id + i * 3)) : 0, z = i && i < n ? (h01(id + i * 7) - .5) * .7 / n : 0; return [lerp(a[0], b[0], q + z) + nx * o, lerp(a[1], b[1], q + z) + ny * o]; }); };
  // 꺾일 때마다 눌리고 끝이 뾰족한 획. g만큼만 나아간다
  const bolted = (c, Z, w, fill, lw, g = 1) => { const n = Z.length - 1, m = max(1, Math.ceil(n * g)), L = Z.slice(0, m + 1); if (w < .5 || g <= 0) return; const q = n * g - (m - 1), A = L[m - 1], B = L[m]; L[m] = [lerp(A[0], B[0], q), lerp(A[1], B[1], q)]; const l = hyp(L[m][0] - L[0][0], L[m][1] - L[0][1]) || 1, nx = -(L[m][1] - L[0][1]) / l, ny = (L[m][0] - L[0][0]) / l, k = i => i === m ? 0 : w * (i ? (i % 2 ? 1 : .55) : .35) * (1 - .45 * i / m); poly(c, [...L.map((p, i) => [p[0] + nx * k(i), p[1] + ny * k(i)]), ...L.map((p, i) => [p[0] - nx * k(i), p[1] - ny * k(i)]).reverse()], fill, lw); };
  const spark = (c, x, y, R, id, w = 3.2, a = VOLT) => { if (R < 3) return; const f = s => pts(11, q => { const i = Math.round(q * 11), z = i / 12 * TAU + .3 * (h01(id + i) - .5) + id, r = R * s * (i % 2 ? .42 : .74 + .5 * h01(id + i * 5)); return [x + cos(z) * r, y + sin(z) * r]; }); poly(c, f(1), a, w); poly(c, f(.58), '#fff', 0); };
  const BT = i => 1.4 + .12 * i;
  const bolt = {
    id: 'bolt', name: '번개 여섯 갈래', owner: '다치바나 무네시게', pre: 1.3, dur: 2.6,
    at: BT,
    get(e) { const b = boss(e); return { L: (e.chain || []).slice(0, 6), a: P(e.from) || [b.x + b.h * .5, b.y - b.h * .9] }; },
    body: v => [v.x, v.y - (v.h || 70) * .55],
    under(c, t, e) {
      const { L } = bolt.get(e); L.forEach((v, i) => { const h = v.h || 70, s = { x: v.x, y: v.y, rx: h * .5, ry: h * .27 }, T = BT(i), b = .1 + i * .12; if (t < T) { const k = seg(t, b, T); if (k > 0) zone(c, s, k, e, back(seg(t, b, b + .2)), z => bolted(c, [[v.x + h * .12, v.y - s.ry * .75], [v.x - h * .1, v.y + 1], [v.x + h * .1, v.y - 1], [v.x - h * .1, v.y + s.ry * .75]], h * .07, z > .5 ? '#fff' : VOLT, 2.4)); return; }
        // 바닥으로 튀는 각진 고리 두 겹
        const u = t - T; for (const [d, col, w] of [[0, VOLT, 9], [.09, NAVY, 6]]) { const z = seg(u, d, d + .36); if (z <= 0 || z >= 1) continue; const R = .6 + 1.1 * out(z); c.beginPath(); for (let j = 0; j < 18; j++) { const a = j / 18 * TAU, q = R * (j % 2 ? .84 : 1.1); c[j ? 'lineTo' : 'moveTo'](v.x + cos(a) * s.rx * q, v.y + sin(a) * s.ry * q); } c.closePath(); if (d === 0) ink(c, w * (1 - z) + 5); ink(c, w * (1 - z), col); }
        const g = 1 - seg(u, .5, 1); if (g > 0) { c.save(); c.globalAlpha *= g * .5; oval(c, v.x, v.y, s.rx * .8, s.ry * .75, NAVY, 0); c.restore(); } });
    },
    over(c, t, e) {
      const { L, a } = bolt.get(e), f = e.calm ? 0 : Math.floor(t * 20);
      // 칼끝에 찌릿찌릿 모인다: 토막 번개가 안쪽으로 빨려 든다
      if (t < 1.34) { const k = seg(t, .1, 1.3); for (let i = 0; i < 6; i++) { const q = (t * 1.7 + i / 6) % 1, z = i * TAU / 6 + .5 + h01(i) * .5, r0 = lerp(74, 16, q), r1 = r0 + 30 * sin(q * PI); if (t > .15) bolted(c, zig([a[0] + cos(z) * r1, a[1] + sin(z) * r1], [a[0] + cos(z) * r0, a[1] + sin(z) * r0], 6, i + f), 4.6 * sin(q * PI), i % 2 ? '#fff' : VOLT, 2); } spark(c, a[0], a[1], (12 + 24 * k) * (e.calm ? 1 : .86 + .24 * h01(f)), f % 7, 3);
        // 머리카락이 쭈뼛
        L.forEach((v, i) => hair(c, v, seg(t, .5 + i * .1, .9 + i * .1), t, e.calm)); }
      // 내리치는 순간: 하늘에서 칼끝으로 한 줄기, 큰 번쩍
      const p = seg(t, 1.24, 1.3), po = seg(t, 1.42, 1.62); if (p > 0 && po < 1) { const Z = zig([a[0] - 46, -20], a, 24, 3); bolted(c, Z, 15 * (1 - po), VOLT, 3.4, p); bolted(c, Z, 7 * (1 - po), '#fff', 0, p); bolted(c, zig([a[0] + 26, -20], a, 18, 21), 6 * (1 - po), CREAM, 2.4, p); } const w = seg(t, 1.3, 1.62); if (w > 0 && w < 1) spark(c, a[0], a[1], 74 * back(min(1, w * 3)) * (1 - inn(w)), 2, 3.8);
      // 옮겨 붙는 번개: 굵은 획 하나, 어긋난 가는 획 하나
      L.forEach((v, i) => { const u = t - BT(i), A = i ? bolt.body(L[i - 1]) : a, B = bolt.body(v), g = seg(u, -.09, 0), w = 1 - seg(u, .16, .42), j = e.calm || u < .05 ? 0 : f; if (g <= 0 || w <= 0) return; const am = min(26, 9 + hyp(B[0] - A[0], B[1] - A[1]) * .09); bolted(c, zig(A, B, am * 1.35, i * 11 + 50 + j), 5.5 * w, i % 2 ? CREAM : LORA, 2.4, g); const Z = zig(A, B, am, i * 13 + j); bolted(c, Z, (i ? 11 : 13) * w, VOLT, 3.2, g); bolted(c, Z, 5 * w, '#fff', 0, g); });
      L.forEach((v, i) => { const u = t - BT(i), h = v.h || 70, B = bolt.body(v); if (u < 0) return; const z = seg(u, 0, .3); if (z < 1) spark(c, B[0], B[1], h * .82 * back(min(1, z * 3.2)) * (1 - inn(z)), i * 3 + 1, 3.6);
        // 곁가지 셋
        const q = seg(u, .03, .34); if (q > 0 && q < 1) for (let j = 0; j < 3; j++) { const d = -PI / 2 + (j - 1) * 1.15 + .4 * (h01(i + j) - .5), r = h * (.75 + .25 * h01(i * 3 + j)); bolted(c, zig([B[0] + cos(d) * h * .25, B[1] + sin(d) * h * .25], [B[0] + cos(d) * r, B[1] + sin(d) * r], 9, i * 5 + j), 6 * (1 - q), j === 1 ? '#fff' : VOLT, 2.4); }
        hair(c, v, 1 - seg(u, .7, 1), t, e.calm);
        // 남은 찌릿: 몸을 타고 도는 작은 토막, 머리에서 포슬 연기
        if (u > .25 && u < .85) for (const s of [-1, 1]) { const k = h01(f + i * 3 + s), Y = v.y - h * (.2 + .5 * k); if (e.calm || k > .3) bolted(c, zig([v.x + s * h * .24, Y - 12], [v.x + s * h * .4, Y + 14], 7, f + i + s), 4.2 * (1 - seg(u, .6, .85)), VOLT, 2); }
        const m = seg(u, .34, min(1.1, 2.58 - BT(i))); if (m > 0 && m < 1) puff(c, [0, 1, 2].map(j => [v.x + (j - 1) * 9 + 5 * sin(m * 6 + j), v.y - h * 1.08 - (20 + j * 8) * m, (8 - j) * sin(PI * min(1, .15 + m * .85))]), '#fff', '#AEB6CF', 2.2); });
    },
  };
  // 쭈뼛 선 머리카락 다섯 올
  const hair = (c, v, k, t, calm) => { if (k <= 0) return; const h = v.h || 70, y = v.y - h * .96; for (let j = -2; j <= 2; j++) { const l = h * (.26 - .035 * abs(j)) * k, w = calm ? 0 : 2 * sin(t * 50 + j * 2), x = v.x + j * h * .085; poly(c, [[x - 2.4, y + 3], [x + j * 4 + w, y - l], [x + 2.4, y + 3]], VOLT, 2); } };

  // =====================================================================
  // 걸려 있는 동안의 표시: v = { x, y, h, k, calm }
  const mark = {
    // 콧방울이 부풀었다 줄고, 동그란 졸음 방울 셋이 떠오른다
    sleep(c, t, v) { if (!v) return; const h = v.h || 70, k = cl((v.k ?? 1) / .12), T = v.calm ? .6 : t + v.x * .013, b = .5 + .5 * sin(T * 3.2); c.save(); c.globalAlpha *= k; bubble(c, v.x - h * (.2 + .06 * b), v.y - h * (.6 - .02 * b), h * (.07 + .1 * b), BUB, 2.2); for (let i = 0; i < 3; i++) { const q = (T * .42 + i / 3) % 1, r = h * (.05 + .06 * q) * min(1, q * 7, (1 - q) * 6); bubble(c, v.x + h * (.12 + .26 * q) + h * .05 * sin(T * 3 + i * 2), v.y - h * (.92 + .5 * q), r, i % 2 ? LILAC : '#E9D2FA', 2); } c.restore(); },
    // 양어깨의 붉은 기운과 발밑의 작은 북소리 물결
    fury(c, t, v) { if (!v) return; const h = v.h || 70, k = cl((v.k ?? 1) / .12), T = v.calm ? .3 : t + v.x * .017; c.save(); c.globalAlpha *= k; for (let i = 0; i < 2; i++) { const q = (T * 1.1 + i / 2) % 1; for (const s of [0, PI]) moon(c, v.x, v.y, h * (.34 + .3 * q), s - .7, s + .7, h * .09 * sin(q * PI), i ? GOLD : UKI, 1.8, .5); } for (const s of [-1, 1]) flame(c, v.x + s * h * .33, v.y - h * .42, h * (.26 + .06 * sin(T * 11 + s)), s, T * 9 + s, 2); c.restore(); },
  };

  // =====================================================================
  // 막혔을 때. 장수는 화면 코드가 흔들어 그리고, 여기서는 옆에서 벌어지는 일만 그린다. 0초 한 방, 1.2초 웃음, 2.6초부터 사라짐
  const pop = (c, x, y, R, t, a, b) => { const k = seg(t, 0, .3); if (k >= 1) return; const r = R * back(min(1, .35 + k * 3)) * (1 - inn(k)); puff(c, pts(8, q => [x + cos(q * TAU) * r * .62, y + sin(q * TAU) * r * .56, r * .4]), a, b, 3.6); oval(c, x, y, r * .6, r * .54, '#fff', 0); };
  const fail = {
    // 던지려던 봉지가 머리 위에서 펑: 가루를 뒤집어쓰고 콧방울이 얼굴보다 커졌다가 톡
    koni: { dur: 3,
      under(c, t, e) { const b = boss(e), g = 1 - seg(t, 2.6, 3), k = out(seg(t, .05, .4)); if (g <= 0) return; c.save(); c.globalAlpha *= g; oval(c, b.x, b.y, b.h * .56 * k, b.h * .2 * k, LPUR, 2.6); oval(c, b.x - 4, b.y - 3, b.h * .4 * k, b.h * .12 * k, LILAC, 0); c.restore(); },
      over(c, t, e) { const b = boss(e), h = b.h, g = 1 - seg(t, 2.6, 3), T = e.calm ? 0 : t; if (g <= 0) return; c.save(); c.globalAlpha *= g;
        // 머리에 쌓인 가루 모자와 흘러내리는 가루
        const s = back(seg(t, .1, .32)), L = [[-.2, .02, .1], [-.08, -.05, .13], [.07, -.05, .12], [.2, .02, .09]].map(p => [b.x + p[0] * h, b.y - h * 1.0 + p[1] * h, p[2] * h * s]); puff(c, L, MILK, LILAC, 3); packet(c, b.x + h * .02, b.y - h * 1.17 - 60 * sin(PI * seg(t, .05, .5)), .95 * s, PI + .16 * sin(T * 5) + 6 * (1 - seg(t, .05, .5)));
        for (let j = 0; j < 9; j++) { const q = (t * .7 + h01(j)) % 1; oval(c, b.x + (h01(j + 4) - .5) * h * .9 + 6 * sin(T * 4 + j), b.y - h * (1 - q), 4 * sin(q * PI), 4 * sin(q * PI), j % 2 ? LILAC : MILK, 1.6); }
        const z = seg(t, .08, .95); if (z > 0 && z < 1) puff(c, pts(9, q => { const a = PI + q * PI; return [b.x + cos(a) * h * (.45 + .35 * out(z)), b.y - h * .45 + sin(a) * h * (.4 + .3 * out(z)), h * .13 * sin(PI * min(1, .35 + z * .65))]; }), LILAC, LPUR, 3);
        // 콧방울: 1.2초에 가장 크고 1.35초에 톡
        const X = b.x + h * .2, Y = b.y - h * .6, big = t < 1.35 ? out(seg(t, .4, 1.2)) * (1 + .05 * sin(T * 22)) : 0, r = h * .27 * big; if (r > 2) bubble(c, X + r * .85, Y + r * .3, r, BUB, 3.4); const p = seg(t, 1.35, 1.75); if (p > 0 && p < 1) { for (let j = 0; j < 8; j++) { const a = j * TAU / 8 + .2, d = h * (.24 + .3 * out(p)); oval(c, X + h * .23 + cos(a) * d, Y + 8 + sin(a) * d + 16 * p * p, 7 * (1 - p), 7 * (1 - p), j % 2 ? '#fff' : BUB, 2.4); } const m = sin(p * PI); star(c, X + h * .23, Y + 8, h * .24 * m, h * .11 * m, 6, p, '#fff', 3); }
        if (t > 1.75) { const r2 = h * (.06 + .05 * (.5 - .5 * cos((t - 1.75) * 6))); bubble(c, X + r2, Y + r2 * .4, r2, BUB, 2.6); } for (let j = 0; j < 3; j++) { const q = seg(t, .7 + j * .5, 1.8 + j * .4); if (q > 0 && q < 1) bubble(c, b.x - h * (.2 + .3 * q) + 7 * sin(q * 8), b.y - h * (1.02 + .4 * q), h * (.05 + .05 * q) * min(1, (1 - q) * 6), LILAC, 2.4); }
        c.restore(); pop(c, b.x, b.y - h * .92, h * .62, t, '#fff', LILAC); } },
    // 북 가죽이 뻥: 북채가 스프링처럼 튕겨 나가 하늘을 돌다가 정수리에 콩
    uki: { dur: 3,
      under(c, t, e) { const b = boss(e), h = b.h, g = 1 - seg(t, 2.6, 3); if (g <= 0) return; const f = seg(t, 1.45, 1.75), X = b.x - h * .62, w = e.calm ? 0 : boing(t, 34, 4); c.save(); c.globalAlpha *= g; c.save(); c.globalAlpha *= .35; oval(c, X - 8, b.y, h * .42, h * .13, INK, 0); c.restore(); taiko(c, X - h * .12 * f, b.y - h * lerp(.5, .42, f), h * .4 * back(seg(t, -.08, .1)), { r: .1 * w - .34 * inn(f) + .05 * boing(t - 1.75, 24, 5), sx: 1 + .14 * w, sy: 1 - .14 * w, hole: 1 }); c.restore(); },
      over(c, t, e) { const b = boss(e), h = b.h, g = 1 - seg(t, 2.6, 3), X = b.x - h * .6, Y = b.y - h * .52, H = [b.x + h * .02, b.y - h * 1.08]; if (g <= 0) return; c.save(); c.globalAlpha *= g;
        for (const [d, col] of [[0, UKI], [.1, GOLD]]) { const k = seg(t, d, d + .45); if (k > 0 && k < 1) wave(c, X, Y, h * (.3 + .55 * out(k)), h * (.3 + .5 * out(k)), 11 * (1 - k), col, t * 6); }
        // 하늘로 솟았다가 1.2초에 정수리를 콩, 한 번 더 튀어 바닥으로
        if (t < 1.2) { const k = seg(t, .03, 1.2), p = hop([X, Y], H, h * .62, k); if (k > 0) stick(c, p[0], p[1], h / 150, 1.57 + k * 15); } else { const k = seg(t, 1.2, 1.85), p = hop(H, [b.x + h * .62, b.y - 6], h * .3, k); stick(c, p[0], p[1], h / 150, .3 + 9.4 * out(k)); }
        const k2 = seg(t, .06, .9), p2 = hop([X, Y], [b.x - h * 1.15, b.y + 4], h * .5, k2); stick(c, p2[0], p2[1] - (k2 >= 1 ? 9 * abs(boing(t - .9, 18, 5)) : 0), h / 150, 2 - k2 * 11);
        const m = seg(t, 1.2, 1.52); if (m > 0 && m < 1) { const R = h * .34 * back(min(1, m * 3)) * (1 - inn(m)); star(c, H[0], H[1] + 6, R, R * .52, 7, .2, GOLD, 3.4); star(c, H[0], H[1] + 6, R * .6, R * .34, 7, .2, '#fff', 0); } const s = back(seg(t, 1.3, 1.55)); if (s > 0) { oval(c, H[0], H[1] + h * .06 - h * .07 * s, h * .085 * s, h * .11 * s, LUKI, 3); oval(c, H[0] - h * .025, H[1] - h * .04 * s, h * .03 * s, h * .035 * s, '#fff', 0); } // 볼록 솟은 혹
        if (t > 1.4) for (let j = 0; j < 3; j++) { const a = (e.calm ? 1 : t * 5) + j * TAU / 3; star(c, b.x + cos(a) * h * .34, b.y - h * 1.02 + sin(a) * h * .09, h * .075, h * .034, 5, a, j % 2 ? '#fff' : GOLD, 2.4); }
        const q = seg(t, 0, .9); if (q < 1) for (let j = 0; j < 7; j++) { const a = j * TAU / 7, p = toss(X, Y, h * .8, h * .5, h * .3, q, a); chip(c, p[0], p[1] + h * .3 * q * q, 11 * (1 - inn(q)), j + q * 8, j % 3 ? CREAM : UKI, 2.4); }
        c.restore(); pop(c, X, Y, h * .6, t, '#fff', LGOLD); } },
    // 바구니가 와르르: 귤이 사방으로 구르고, 1.2초에 한 알을 밟아 미끄덩. 머리에도 한 알
    tachi: { dur: 3,
      under(c, t, e) { const b = boss(e), h = b.h, g = 1 - seg(t, 2.6, 3), k = seg(t, 1.2, 1.5); if (g <= 0 || k <= 0) return; c.save(); c.globalAlpha *= g; const X = b.x + h * .16, l = h * .8 * out(k), y = b.y + 2; poly(c, [...pts(12, q => [X - h * .2 + l * q, y - (7 + 3 * sin(q * 13)) * min(1, q * 7, (1 - q) * 7)]), ...pts(12, q => [X - h * .2 + l * (1 - q), y + (9 + 3 * sin(q * 17)) * min(1, q * 7, (1 - q) * 7)])], ORA, 2.6); line(c, [[X - h * .1, y - 2], [X + l * .5, y - 2]], 4, LORA, 0); c.restore(); },
      over(c, t, e) { const b = boss(e), h = b.h, g = 1 - seg(t, 2.6, 3), A = [b.x - h * .32, b.y - h * .72], T = e.calm ? 0 : t; if (g <= 0) return; c.save(); c.globalAlpha *= g;
        // 뒤집힌 바구니
        const bk = seg(t, .02, .62), B = hop(A, [b.x - h * .78, b.y - 4], h * .45, bk), z = h / 150; at(c, B[0], B[1], PI * out(bk) + .1 * boing(t - .62, 22, 6), z, z, () => { poly(c, [[-34, -4], [34, -4], [25, 42], [-25, 42]], '#CF9A4E', 3.4); poly(c, [[-34, -4], [2, -4], [0, 42], [-25, 42]], '#EFC377', 0); for (const y of [10, 24]) line(c, [[-30 + y * .15, y], [30 - y * .15, y]], 3, '#A06A2C', 0); for (const x of [-15, 0, 15]) line(c, [[x, 0], [x * .8, 40]], 3, '#A06A2C', 0); poly(c, [[-38, -9], [38, -9], [37, 2], [-37, 2]], '#EFC377', 3); });
        // 쏟아지는 귤 아홉 알: 튀고 굴러간다
        for (let i = 0; i < 9; i++) { const d = .02 + i * .055, u = t - d; if (u <= 0) continue; const X1 = b.x + h * [-1.15, .75, -.45, 1.1, .5, -.95, .95, -.2, 1.3][i], y1 = b.y + [2, 10, 14, -6, 16, 14, 14, 20, 5][i], k = seg(u, 0, .55), p = hop(A, [lerp(A[0], X1, .72), y1 - 10], h * (.4 + .35 * h01(i)), k), roll = out(seg(u, .55, 1.7)), X = p[0] + (X1 - lerp(A[0], X1, .72)) * roll, r = h * (.085 + .025 * h01(i + 3)), by = k >= 1 ? h * .16 * abs(sin(min(1, (u - .55) / .6) * TAU)) * Math.exp(-(u - .55) * 4) : 0; mikan(c, X, p[1] - by, r, (X - A[0]) / r, { w: 2.6 }); }
        // 밟힌 한 알: 납작 눌렸다가 뿅 튀어 머리 위에 톡
        const F = [b.x + h * .14, b.y - 2], H = [b.x + h * .02, b.y - h * 1.13], v = t - 1.2, r = h * .13; if (v < 0) { const k = io(seg(t, .5, 1.12)); if (t > .5) mikan(c, lerp(b.x + h * .7, F[0], k), F[1] - r * .7, r, -k * 5); } else if (v < .16) mikan(c, F[0], F[1] - r * .35, r, 0, { sx: 1.5, sy: .5 }); else { const k = seg(v, .16, .72), p = hop(F, H, h * .4, k); mikan(c, p[0] + h * .3 * sin(k * PI), p[1], r, k * TAU, { sx: 1 + .2 * boing(v - .72, 22, 5), sy: 1 - .2 * boing(v - .72, 22, 5) }); }
        const m = seg(v, 0, .34); if (m > 0 && m < 1) { const R = h * .4 * back(min(1, m * 3)) * (1 - inn(m)); star(c, F[0], F[1] - 8, R, R * .5, 8, .2, VOLT, 3.4); star(c, F[0], F[1] - 8, R * .6, R * .34, 8, .2, '#fff', 0); for (const a of [0, 1]) moon(c, b.x, b.y - h * .45, h * (.62 + .12 * a), -.9 + m, .7 + m, 15 * (1 - m), a ? LORA : '#fff', 2.8); }
        const q = seg(v, .02, .6); if (q > 0 && q < 1) for (let j = 0; j < 6; j++) { const p = toss(F[0], F[1], h * .5, h * .12, h * (.12 + .14 * h01(j)), q, j * TAU / 6 + .3); oval(c, p[0], p[1], 6 * (1 - inn(q)), 6 * (1 - inn(q)), j % 2 ? LORA : ORA, 2.2); }
        if (v > .75) for (let j = 0; j < 3; j++) { const a = T * 5 + j * TAU / 3; star(c, b.x + cos(a) * h * .36, b.y - h * .98 + sin(a) * h * .09, h * .07, h * .032, 5, a, j % 2 ? '#fff' : GOLD, 2.4); }
        c.restore(); pop(c, A[0], A[1], h * .6, t, '#fff', LORA); } },
  };

  return { sleep, abacus, drum, koma, orange, bolt, mark, fail };
})();
