// 성과 진영의 이펙트: 조선 성(화살·화포·신기전), 일본 진영(조총·대통·불화살), 싸움 중 강화, 성 강화, 군량
//  - 모두 넘겨받은 값만으로 그린다(상태 저장·난수·시계 없음). 약속: contract5.md 5장
//  - 공격은 { hit, dur, at(i), under(c, t, a), draw(c, t, a) }. a = { x0, y0, spots: [{ x, y, rx, ry }], lv, sea, calm }
//  - evolve는 0.4초, rise는 0.6초에 모형을 완전히 가린다(그때 모형을 바꾼다). x, y는 발밑 가운데.
const FXC = (() => {
  const INK = '#1A2140', BLUE = '#2468DD', NAVY = '#1B3F9E', SEA = '#2CC0F2', SKY = '#8CEAF4', FOAM = '#E9FBFF', WHITE = '#FFFFFF', GOLD = '#FFC42E', LEMON = '#FFF0A0', AMBER = '#E8901A',
    RED = '#E44036', DRED = '#A8262F', LRED = '#FF7A5C', WINE = '#5E1626', FIRE = '#FF7A1F', CREAM = '#FFF6E4', CSHADE = '#D5DBE8', STEEL = '#CBD5E7', IRON = '#66708A', IRON2 = '#3B4260',
    SOOT = '#4A4660', SOOT2 = '#2C2A45', SOIL = '#B9824A', SOIL2 = '#7E5230', SOIL3 = '#E2B878', DUST = '#F3DDB0', DUST2 = '#D2A763', WOOD = '#B4713A', WOOD3 = '#E0A765';
  const PI = Math.PI, TAU = PI * 2, { sin, cos, abs, max, min, sqrt, atan2, hypot, floor, round } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, io = k => k * k * (3 - 2 * k), back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2;
  const boing = (t, f = 16, d = 5) => t <= 0 ? 0 : Math.exp(-t * d) * sin(t * f), R = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - floor(s); }, lvOf = v => cl(round(v || 1), 1, 3);

  // ---------- 그리기 도우미 (fx_foe.js, fx_hero.js에서 옮겨 적음)
  const at = (c, x, y, r, sx, sy, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx || .001, sy || .001); f(); c.restore(); };
  const ink = (c, w = 3, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const path = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  const batch = (c, L, col, w = 3) => { if (!L.length) return; c.beginPath(); for (const p of L) { const m = p[p.length >> 1]; if (!w || abs(p[0][0] - m[0]) + abs(p[0][1] - m[1]) > w * 3) path(c, p); } if (w) ink(c, w * 2); c.fillStyle = col; c.fill(); };   // 너무 작은 조각은 뺀다. 같은 색 여러 장을 한 번에
  const poly = (c, p, col, w = 3) => batch(c, [p], col, w);
  const oval = (c, x, y, rx, ry, col, w = 3, r = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, .1), max(ry, .1), r, 0, TAU); if (w) ink(c, w * 2); if (col) { c.fillStyle = col; c.fill(); } };
  const spin = (x, y, p, a, s = 1) => { const C = cos(a) * s, S = sin(a) * s; return p.map(q => [x + q[0] * C - q[1] * S, y + q[0] * S + q[1] * C]); };
  const starPts = (x, y, r, n, k, rot = 0, sq = 1) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * k : r; o.push([x + cos(a) * q, y + sin(a) * q * sq]); } return o; };
  const jag = (x, y, rx, ry, n, rot, id, deep = .62) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? deep * (.9 + .2 * R(i + id)) : .82 + .34 * R(i + id); p.push([x + cos(a) * rx * q, y + sin(a) * ry * q]); } return p; };   // 들쭉날쭉한 폭발 모양
  const ring = (c, x, y, rx, ry, w, col, e = 3) => { if (rx < 2 || w < .8) return; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); ink(c, w + e * 2 * min(1, w / 4)); ink(c, w, col); };
  const shadow = (c, x, y, w) => { c.fillStyle = 'rgba(26,33,64,.28)'; c.beginPath(); c.ellipse(x, y, max(w, 1), max(w * .36, .5), 0, 0, TAU); c.fill(); };
  const dots = (c, L, col, w, dx = 0, dy = 0, s = 1) => { c.beginPath(); for (const [x, y, r] of L) if (r > 1) { c.moveTo(x + dx * r + r * s, y + dy * r); c.arc(x + dx * r, y + dy * r, r * s, 0, TAU); } if (w) ink(c, w * 2); c.fillStyle = col; c.fill(); };
  const puff = (c, L, a = WHITE, b = CSHADE, w = 3) => { if (!L.length) return; dots(c, L, b, w); dots(c, L, a, 0, -.08, -.17, .82); };   // 툰 연기 한 덩어리
  const CHIP = [[-1, -.5], [.2, -1], [1, .1], [-.1, .9]], NEEDLE = [[1, 0], [0, .24], [-1, 0], [0, -.24]];
  const toss = (x, y, rx, ry, up, u, a) => [x + cos(a) * rx * u, y + sin(a) * ry * u - up * 4 * u * (1 - u)];
  const word = (c, s, x, y, size, col, rot = 0, lw = .2, al = 'center') => { if (size < 4) return; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.font = `${size}px Jua,"Malgun Gothic",sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * lw; c.strokeStyle = INK; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  // 불꽃 혀와 불똥(세 겹)
  const FL = [[1, RED], [.72, FIRE], [.4, LEMON]];
  const tongue = (c, x, y, w, h, l) => { c.moveTo(x - w * .5, y); c.quadraticCurveTo(x - w * .72, y - h * .42, x + l, y - h); c.quadraticCurveTo(x + w * .2 + l * .2, y - h * .62, x + w * .5, y); c.quadraticCurveTo(x, y + w * .34, x - w * .5, y); };
  const flames = (c, L, t, w = 3) => { const Q = L.filter(q => q[3] > 3 && q[2] > 2); if (Q.length) FL.forEach(([s, col], l) => { c.beginPath(); for (const [x, y, fw, fh, id] of Q) tongue(c, x, y - l * .6, fw * s, fh * (s + .04) * (.86 + .14 * sin(t * 12 + id * 2.1)), fw * s * .16 * sin(t * 8 + id)); if (!l) ink(c, w * 2); c.fillStyle = col; c.fill(); }); };
  const embers = (c, L, w = 2.5) => { const Q = L.filter(q => q[2] > 1.5); if (Q.length) FL.forEach(([s, col], l) => { c.beginPath(); for (const [x, y, r, len, a] of Q) { const C = cos(a), S = sin(a), P = (u, v) => [x + u * C * s - v * S * s, y + u * S * s + v * C * s], b = P(-len * .3, r), d = P(-len, 0), e = P(-len * .3, -r), f = P(0, -r); c.moveTo(f[0], f[1]); c.arc(x, y, r * s, a - PI / 2, a + PI / 2); c.quadraticCurveTo(b[0], b[1], d[0], d[1]); c.quadraticCurveTo(e[0], e[1], f[0], f[1]); } if (!l) ink(c, w * 2); c.fillStyle = col; c.fill(); }); };
  // 화살 떼. L = [[촉 x, 촉 y, 나는 쪽, 크기], …]. 깃 색과 촉만 다르다
  const SHAFT = [[-44, -1.7], [-6, -1.7], [-6, 1.7], [-44, 1.7]], HEAD = [[-10, -5.4], [4, 0], [-10, 5.4], [-7, 0]], VANE = [[-34, 0], [-41, -7.5], [-55, -7.5], [-48, 0], [-55, 7.5], [-41, 7.5]], TUBE = [[-24, -4.8], [-9, -4.8], [-9, 4.8], [-24, 4.8]];
  const arrows = (c, L, vane, head = STEEL, tube = false) => { const g = p => L.filter(q => q[3] > .08).map(q => spin(q[0], q[1], p, q[2], q[3])); batch(c, g(SHAFT), WOOD3, 2); batch(c, g(VANE), vane, 2.2); if (tube) batch(c, g(TUBE), RED, 2.2); if (head) batch(c, g(HEAD), head, 2.2); };
  // 길을 따라 남는 꼬리: pos(k)의 k = q에서 q - len까지. 머리 쪽이 굵고 끝이 뾰족하다
  const trail = (pos, q, len, w, wob = 0) => { const A = [], B = []; for (let j = 0; j <= 7; j++) { const u = j / 7, k = max(0, q - len * u), o = pos(k), n = pos(k + .012), l = hypot(n[0] - o[0], n[1] - o[1]) || 1, h = w * sin(PI * min(1, .22 + u * .78)) * (1 + wob * (j % 2 ? 1 : -1)); A.push([o[0] - (n[1] - o[1]) / l * h, o[1] + (n[0] - o[0]) / l * h]); B.push([o[0] + (n[1] - o[1]) / l * h, o[1] - (n[0] - o[0]) / l * h]); } return A.concat(B.reverse()); };
  const arc = (x0, y0, x1, y1, H) => k => [mix(x0, x1, k), mix(y0, y1, k) - H * 4 * k * (1 - k)];
  const bez = (a, b, d, e) => k => { const m = 1 - k, p = m * m * m, q = 3 * m * m * k, r = 3 * m * k * k, s = k * k * k; return [a[0] * p + b[0] * q + d[0] * r + e[0] * s, a[1] * p + b[1] * q + d[1] * r + e[1] * s]; };
  const dir = (pos, k) => { const p = pos(k - .012), q = pos(k + .012); return atan2(q[1] - p[1], q[0] - p[0]); };
  const spotsOf = a => (a.spots || []).map((s, i) => ({ rx: 60, ry: 32, ...s, i })), near = L => [...L].sort((p, q) => p.y - q.y);   // 뒤에서부터 그린다

  // ---------- 폭발 조각
  // 툰 폭발: 하얀 번쩍 → 세 겹 불덩이 → 속이 뚫리며 먹빛 연기로
  const boom = (c, x, y, S, t, id, sm = [SOOT, SOOT2]) => {
    if (t < 0) return; if (t < .06) { const k = t / .06; poly(c, starPts(x, y, S * (.8 + .75 * k), 8, .48, id), WHITE, 4); return; }
    const u = t - .06, g = .74 + .4 * out(seg(u, 0, .16)), die = seg(u, .18, .5); if (die >= 1) return; const s = S * g * (1 - inn(die) * .78), up = 30 * u * S / 40, r = id + u * .7, L = [];
    for (let i = 0; i < 7; i++) { const w = i * TAU / 7 + id, d = s * (.74 + .22 * die); L.push([x + cos(w) * d, y - up * 1.6 + sin(w) * d * .72, s * (.36 + .16 * R(i + id)) * out(seg(u, .05, .2)) * (1 - inn(die))]); } puff(c, L, sm[0], sm[1], 3);
    poly(c, jag(x, y - up, s, s * .88, 9, r, id), RED, 3.5); poly(c, jag(x, y - up, s * .78, s * .68, 9, r, id), FIRE, 0); poly(c, jag(x, y - up * .9, s * .55, s * .47, 8, r + .2, id + 4), GOLD, 0);
    const h = seg(u, .04, .32); if (h < .5) poly(c, jag(x, y - up * .8, s * .34 * (1 - h), s * .3 * (1 - h), 7, r, id + 9), WHITE, 0); else poly(c, jag(x, y - up, s * .62 * (h - .5), s * .54 * (h - .5), 7, r, id + 9), DRED, 0);
  };
  // 치솟는 흙기둥·물기둥
  const spout = (c, x, y, W, H, t, sea, id) => { const h0 = H * back(seg(t, .01, .15)) * (1 - inn(seg(t, .28, .66))), dn = inn(seg(t, .28, .66)); if (t <= .01 || h0 < 4 || dn > .86) return;
    const A = [[], []], L = []; for (const i of [0, 6, 1, 5, 2, 4, 3]) { const u = i - 3, q = h0 * (1 - abs(u) * .2) * (.85 + .3 * R(i + id)), bx = x + u * W * .17, tx = x + u * W * (.34 - .16 * dn), b = W * .15 * (1 - dn * .85), by = y + 5 - abs(u) * 2, ty = by - q, my = by - q * .5, r = W * (.17 - abs(u) * .012) * (.85 + .35 * R(i + id + 5)) * (1 - dn);
      const f = k => [[bx - b, by], [mix(bx, tx, .4) - b * .62, my], [tx - r * .8, ty], [tx + r * .8 * k, ty], [mix(bx, tx, .4) + b * .62 * k, my], [bx + b * k, by]]; A[0].push(f(1)); A[1].push(f(.05)); L.push([tx, ty - r * .1, r], [tx + r * .8 * (u < 0 ? -1 : 1), ty + r * .7, r * .62]); if (i % 2) L.push([tx + u * 3, ty - r * 1.15, r * .55]); }
    batch(c, A[0], sea ? SEA : SOIL2, 3); batch(c, A[1], sea ? SKY : SOIL, 0); puff(c, L, sea ? WHITE : SOIL3, sea ? SKY : SOIL, 3); };
  // 사방으로 튀는 조각. cols마다 한 묶음
  const debris = (c, x, y, s, t, n, cols, up, r0, id = 0, D = .62) => { const u = seg(t, .02, D); if (u <= 0 || u >= 1) return; const S = cl(s.rx / 75, .6, 1.5), G = cols.map(() => []); for (let i = 0; i < n; i++) { const p = toss(x, y, s.rx * (.8 + .5 * R(i + id + 4)), s.ry * (.9 + .4 * R(i + id + 7)), up * S * (.6 + .6 * R(i + id + 2)), u, i * TAU / n + R(i + id) * .7); G[i % cols.length].push(spin(p[0], p[1], CHIP, i + u * 9, r0 * S * (.7 + .6 * R(i + id + 9)) * (1 - inn(u)))); } G.forEach((L, i) => batch(c, L, cols[i], 2.2)); };
  // 바닥: 피해 범위까지 퍼지는 고리와 번쩍임
  const wave = (c, s, t, sea, cols = [GOLD, FIRE]) => { if (t < 0 || t > .62) return; const g = out(seg(t, 0, .24)), f = 1 - seg(t, .3, .6), fl = 1 - seg(t, .06, .3); if (fl > 0) { c.beginPath(); c.ellipse(s.x, s.y, s.rx * g + .1, s.ry * g + .1, 0, 0, TAU); c.fillStyle = sea ? `rgba(233,251,255,${.6 * fl})` : `rgba(255,214,90,${.55 * fl})`; c.fill(); } ring(c, s.x, s.y, s.rx * g, s.ry * g, 9 * f, sea ? FOAM : cols[0]); if (t > .05) ring(c, s.x, s.y, s.rx * g * .72, s.ry * g * .72, 4.5 * f, sea ? SKY : cols[1], 2.4); };
  // 그을음(바다에서는 물거품 고리). k는 남은 정도
  const scorch = (c, s, k, id, size = .8, t = 0) => { if (k <= .02) return; if (s.sea) { c.save(); c.globalAlpha *= k; for (let i = 0; i < 2; i++) { const u = size * (.55 + .3 * i + .18 * min(t, 1)); c.beginPath(); for (let j = 0; j < 3; j++) { const b = j * 2.1 + i + .3; c.moveTo(s.x + cos(b) * s.rx * u, s.y + sin(b) * s.ry * u); c.ellipse(s.x, s.y, s.rx * u, s.ry * u, 0, b, b + 1.4); } ink(c, 4.5, i ? FOAM : WHITE); } c.restore(); return; }
    c.beginPath(); path(c, jag(s.x, s.y, s.rx * size, s.ry * size, 11, .2 + id, 21 + id, .78)); c.fillStyle = `rgba(74,44,34,${.5 * k})`; c.fill(); c.beginPath(); path(c, jag(s.x, s.y, s.rx * size * .58, s.ry * size * .58, 9, .9 + id, 5 + id, .74)); c.fillStyle = `rgba(40,28,40,${.5 * k})`; c.fill(); };
  const splash = (c, x, y, r, t, sea, id) => { const k = t / .42; if (k <= 0 || k >= 1) return; const L = [], o = out(k); for (let i = 0; i < 6; i++) { const a = PI + i / 5 * PI, q = r * (.35 + .8 * o); L.push([x + cos(a) * q, y + sin(a) * q * .5 - 8 * k, r * .3 * (.7 + .5 * R(id + i)) * sin(PI * min(1, .4 + k * .6))]); } puff(c, L, sea ? WHITE : DUST, sea ? SKY : DUST2, 2.4); };
  // 포구 불꽃. (0, 0)이 포구, +x가 쏘는 쪽
  const MZ = [[-8, 0], [0, -8], [8, -23], [17, -10], [34, -17], [33, -6], [60, 0], [33, 6], [34, 17], [17, 10], [8, 23], [0, 8]], MZ2 = [[-3, 0], [4, -6], [11, -13], [18, -6], [42, 0], [18, 6], [11, 13], [4, 6]], MZ3 = [[0, 0], [9, -5], [27, 0], [9, 5]];
  const muzzle = (c, x, y, a, s, u, D = .1, col = FIRE) => { if (u < 0 || u >= D) return; const k = u / D, z = s * (k < .25 ? .7 + 1.4 * k : 1.05 - .75 * (k - .25)); poly(c, spin(x, y, MZ, a, z), col, 3.5); poly(c, spin(x, y, MZ2, a, z), GOLD, 0); poly(c, spin(x, y, MZ3, a, z), WHITE, 0); };
  // 포구 연기: 쏘는 쪽으로 뿜어져 나왔다가 위로 흐르며 졸아든다
  const smoke = (c, x, y, a, s, t, D, n, cols, id = 0) => { if (t <= 0 || t >= D) return; const L = [], C = cos(a), S = sin(a), g = out(seg(t, 0, .2)); for (let i = 0; i < n; i++) { const f = (i / n) * 74 * g * s, w = (R(i + id) - .5) * 50 * g * s, r = (12 + 13 * R(i + id + 3)) * s * g * (1 - inn(seg(t, D * (.32 + .2 * R(i + id + 6)), D))); L.push([x + C * f - S * w - C * 16 * t, max(y + S * f + C * w - (30 + 34 * R(i + id + 8)) * t * s, 74 + r * .5), r]); } puff(c, L, cols[0], cols[1], 3); };
  const WHT = [WHITE, CSHADE], BLK = [SOOT, SOOT2];
  // 붉은 예고: 바깥 고리가 k = 1까지 자리에 딱 맞게 조여든다. "여기 떨어져요, 피하세요"
  const BANG = [[[-9, -34], [10, -34], [6, 6], [-5, 6]], [[0, 12], [9, 20], [0, 28], [-9, 20]]];
  const mark = (c, s, k, calm) => {
    if (k <= 0 || k >= 1.001) return; const pop = back(seg(k, 0, .14)), rx = s.rx * pop, ry = s.ry * pop, hot = seg(k, .72, 1), beat = calm ? 0 : hot * .5 * (1 + sin(k * 60)), z = mix(1.75, 1, io(k)); if (rx < 3) return;
    c.save(); c.beginPath(); c.ellipse(s.x, s.y, rx, ry, 0, 0, TAU); c.fillStyle = `rgba(228,64,54,${.32 + .22 * hot + .14 * beat})`; c.fill(); c.clip(); c.beginPath(); const off = calm ? 0 : k * 60 % 30; for (let x = s.x - rx - ry * 2 - 30 + off; x < s.x + rx + 30; x += 30) path(c, [[x, s.y + ry], [x + ry * 2, s.y - ry], [x + ry * 2 + 13, s.y - ry], [x + 13, s.y + ry]]); c.fillStyle = 'rgba(168,38,47,.5)'; c.fill(); c.restore();
    ring(c, s.x, s.y, rx, ry, 4.4 + beat * 2, beat > .5 ? LEMON : RED, 2.4); if (z > 1.02) ring(c, s.x, s.y, rx * z, ry * z, 3.6 + 2 * hot, GOLD, 2);
    const W = []; for (let i = 0; i < 4; i++) { const w = PI / 4 + i * PI / 2, C = cos(w), S = sin(w), d = z + .1; W.push(spin(s.x + C * rx * d, s.y + S * ry * d, [[14, -10], [-9, 0], [14, 10]], atan2(S * ry, C * rx))); } batch(c, W, RED, 2.8);
    const q = cl(ry / 40, .5, 1.2) * (1 + .14 * beat); at(c, s.x, s.y + 1, 0, q * 1.15, q * .72, () => { batch(c, BANG, RED, 3.5); poly(c, [[-9, -34], [2, -34], [1, 6], [-5, 6]], LRED, 0); });
  };
  // 캐릭터 위에 뜨는 느낌표. 병사에 가려도 위험한 자리를 안다
  const alarm = (c, s, k, calm, z = 1) => { if (k <= 0 || k >= 1) return; const g = back(seg(k, 0, .16)) * (1 - inn(seg(k, .86, 1))) * z, y = s.y - 78 * z - (calm ? 0 : 6 * abs(sin(k * PI * 4))); if (g < .05) return; poly(c, spin(s.x, y, [[0, 27], [-26, -17], [-20, -24], [20, -24], [26, -17]], 0, g), GOLD, 3.2); batch(c, BANG.map(p => spin(s.x, y - 5 * g, p, 0, g * .42)), RED, 0); };
  // 자리에 번지는 불. s: 0~1 세기
  const BED = [[-.3, -.66], [.34, -.62], [-.8, -.2], [0, -.16], [.8, -.14], [-.46, .22], [.44, .26], [-.72, .5], [-.02, .64], [.66, .58]].map((q, i) => [...q, i]);
  const burn = (c, s, t, left, calm) => { const k = out(seg(t, 0, .22)) * io(seg(left, 0, .35)), S = cl(s.rx / 75, .6, 1.4), T = calm ? t * .4 : t; if (k <= .02) return; c.beginPath(); path(c, jag(s.x, s.y, s.rx * 1.06 * (.6 + .4 * k), s.ry * 1.06 * (.6 + .4 * k), 12, .2, 21, .84)); c.fillStyle = s.sea ? `rgba(26,33,64,${.32 * k})` : `rgba(74,34,30,${.5 * k})`; c.fill(); c.beginPath(); path(c, jag(s.x, s.y, s.rx * .88 * k, s.ry * .88 * k, 11, .5, 33, .8)); c.fillStyle = `rgba(255,122,31,${.72 * k})`; c.fill();
    flames(c, BED.map(([u, v, i]) => { const z = back(seg(t, hypot(u, v) * .22, hypot(u, v) * .22 + .16)) * k * S * (.74 + .42 * R(i + 5)); return [s.x + u * s.rx, s.y + v * s.ry + 4, 24 * z, 48 * z, i]; }), T, 2.6); };

  // =====================================================================
  // 조선 1. 화살: 파란 깃 다섯 발
  const LAND = [[-.12, -.06], [.42, -.4], [-.5, .3], [.5, .34], [-.4, -.5]];
  const arrow = {
    hit: .45, dur: 1.1,
    list(a) { const S = spotsOf(a), z = 1.18 + .1 * lvOf(a.lv); return LAND.map(([u, v], i) => { const s = S[i % S.length], go = i * .035, x = s.x + u * s.rx, y = s.y + v * s.ry; return { i, go, land: go + .45, z, x, y, s, pos: arc(a.x0 + (i % 2 ? 7 : -5), a.y0 + (i - 2) * 8, x, y, 62 + 13 * (i % 3)) }; }); },
    under(c, t, a) {
      if (!(a.spots || []).length || t < 0 || t > 1.1) return; const L = arrow.list(a), s = L[0].s, g = 1 - inn(seg(t, .88, 1.08));
      const n = seg(t, .02, .16) * (1 - seg(t, .45, .56)); if (n > 0) ring(c, s.x, s.y, s.rx * mix(1.25, .86, seg(t, .02, .45)), s.ry * mix(1.25, .86, seg(t, .02, .45)), 4 * n, SEA, 2.2);   // 맞을 자리
      for (const b of L) { const q = (t - b.go) / .45; if (q > 0 && q < 1) shadow(c, mix(a.x0, b.x, q), mix(max(a.y0 + 110, b.y - 40), b.y, q), 15); }
      const h = t - .45; if (h > 0) { const k = seg(h, 0, .34); ring(c, s.x, s.y, s.rx * out(k), s.ry * out(k), 7 * (1 - k), a.sea ? FOAM : SEA); }
      const Q = []; for (const b of near(L)) if (t >= b.land && g > .05) { const w = t - b.land, q = a.calm ? 0 : boing(w, 48, 9) * .26; oval(c, b.x, b.y, 11 * g, 4.5 * g, a.sea ? FOAM : SOIL2, a.sea ? 2 : 0); Q.push([b.x, b.y + 4, dir(b.pos, .97) + q, b.z * g]); } if (Q.length) arrows(c, Q, BLUE, null);   // 바닥에 꽂혀 부르르 떤다
    },
    draw(c, t, a) {
      if (!(a.spots || []).length || t < 0 || t > 1.1) return; const L = arrow.list(a), F = [], W = [], A0 = dir(L[0].pos, .02);
      if (t < .3) { const k = t / .3, P = []; for (let i = -2; i <= 2; i++) { const r0 = 16 + 34 * out(k), r1 = r0 + 30 * (1 - k), b = A0 + i * .36, w = 4.4 * (1 - k); P.push(spin(a.x0, a.y0, [[r0, 0], [(r0 + r1) / 2, -w], [r1, 0], [(r0 + r1) / 2, w]], b)); } batch(c, P, i3(a.lv), 2.6); if (t < .14) { const z = back(min(1, t / .05)) * (1 - inn(t / .14)); poly(c, starPts(a.x0, a.y0, 27 * z, 6, .45, .2), SKY, 3); poly(c, starPts(a.x0, a.y0, 15 * z, 6, .5, .2), WHITE, 0); } }   // 시위를 튕기는 순간
      for (const b of L) { const q = (t - b.go) / .45; if (q <= 0 || q >= 1) continue; const p = b.pos(q); W.push(trail(b.pos, q - .05, min(.34, q), 6.2)); F.push([p[0], p[1], dir(b.pos, q), b.z]); }
      batch(c, W, FOAM, 2.4); if (F.length) arrows(c, F, BLUE);
      for (const b of L) { const u = t - b.land; if (u < 0 || u > .42) continue; splash(c, b.x, b.y, 24, u, a.sea, b.i); if (u < .2) { const k = u / .2, r = (b.i ? 23 : 31) * back(min(1, .5 + k * 2)) * (1 - inn(k)); poly(c, starPts(b.x, b.y - 9, r, 7, .44, b.i), GOLD, 3); poly(c, starPts(b.x, b.y - 9, r * .58, 7, .5, b.i), WHITE, 0); } }
      debris(c, L[0].s.x, L[0].s.y - 8, L[0].s, t - .45, 9, [SKY, BLUE, WHITE], 52, 6.5, 3, .5);
    },
  };
  const i3 = lv => lvOf(lv) > 2 ? GOLD : FOAM;

  // 조선 2. 화포: 큰 포성과 흰 연기, 쇠공
  const cannon = {
    hit: .55, dur: 1.4,
    pos: (a, s) => arc(a.x0 - 24, a.y0 - 4, s.x, s.y - 8, 78),
    under(c, t, a) {
      if (t < 0 || t > 1.4) return; for (const s of near(spotsOf(a))) { s.sea = a.sea; const h = t - .55; if (h < 0) { const q = seg(t, .04, .55), p = cannon.pos(a, s)(q), g = seg(t, .02, .14); ring(c, s.x, s.y, s.rx * mix(1.3, 1, q) * g, s.ry * mix(1.3, 1, q) * g, 4.4, SEA, 2.4); if (q > 0) shadow(c, p[0], mix(max(a.y0 + 110, s.y - 40), s.y, q), 14 + 8 * q); } else { scorch(c, s, out(seg(h, 0, .1)) * (1 - seg(h, .5, .84)), 3, .92, h); wave(c, s, h, a.sea); } }
    },
    draw(c, t, a) {
      if (t < 0 || t > 1.4) return; const S = near(spotsOf(a)), lv = lvOf(a.lv), z = lv > 2 ? 1.18 : 1; if (!S.length) return; const A = dir(cannon.pos(a, S[0]), .02);
      smoke(c, a.x0, a.y0, A, 1.35 * z, t - .01, 1.05, 13, WHT, 2);
      if (t < .3) { const k = t / .3; at(c, a.x0 + cos(A) * (52 + 60 * k), a.y0 + sin(A) * (52 + 60 * k), A, 1, 1, () => ring(c, 0, 0, 12 + 14 * out(k), 34 + 44 * out(k), 7 * (1 - k), WHITE)); }   // 포구 앞의 바람 고리
      for (const s of S) { const pos = cannon.pos(a, s), q = seg(t, .04, .55); if (q > 0 && q < 1) { const p = pos(q), r = 16 * z, n = min(q, .3), L = []; for (let i = 1; i < 8; i++) { const k = q - i * .036; if (k <= .03) break; const o = pos(k); L.push([o[0], o[1] - i * 1.4, (13 - i * 1.4) * z]); } puff(c, L, WHITE, CSHADE, 2.6); if (n > .06) poly(c, trail(pos, q, n * .5, r * .85), GOLD, 2.6);
          oval(c, p[0], p[1], r, r, IRON2, 3.2); oval(c, p[0] - r * .14, p[1] - r * .18, r * .76, r * .72, IRON, 0); oval(c, p[0] - r * .34, p[1] - r * .42, r * .32, r * .2, WHITE, 0, -.6); }
        const h = t - .55, k = cl(s.rx / 75, .6, 1.5) * z; if (h >= 0) { spout(c, s.x, s.y, 96 * k, (a.sea ? 150 : 124) * k, h, a.sea, 5); boom(c, s.x, s.y - 18 * k, 50 * k, h, 5); debris(c, s.x, s.y - 14, s, h, 14, a.sea ? [FOAM, SKY, IRON] : [SOIL, SOIL3, IRON], 98, 11, 0, .7); } }
      muzzle(c, a.x0, a.y0, A, 2.15 * z, t, .17); if (t < .62) { const g = back(seg(t, .01, .12)) * (1 - inn(seg(t, .46, .62))), sh = a.calm ? 0 : 3 * sin(t * 70) * (1 - seg(t, .1, .3)); word(c, '쾅!', cl(a.x0 - 92 + sh, 90, 870), max(98, a.y0 - 78), 54 * g * z, GOLD, -.12); }
    },
  };

  // 조선 3. 신기전: 줄지어 솟았다가 여러 자리에 차례로
  const rocket = {
    hit: .8, dur: 2.05, at: i => .8 + .09 * i,
    list(a) { const S = spotsOf(a), n = S.length, m = n < 3 ? 4 : n < 5 ? 3 : 2, L = []; for (const s of S) for (let j = 0; j < m; j++) { const id = s.i * 5 + j, w = j * 2.4 + s.i, x = s.x + (j ? cos(w) * s.rx * .62 : 0), y = s.y + (j ? sin(w) * s.ry * .62 : 0), land = rocket.at(s.i) + j * .055, go = .02 + s.i * .05 + j * .035; L.push({ id, j, x, y, go, land, s, pos: bez([a.x0 + 16 - 11 * (id % 4), a.y0 - 6 * (id % 3)], [a.x0 + 6 - 150 * R(id), 36 + 16 * ((id * 3 + s.i) % 7)], [x + 130 - 90 * R(id + 6), 34 + 15 * ((id * 3 + s.i) % 7)], [x, y - 6]) }); } return L; },
    under(c, t, a) {
      if (t < 0 || t > 2.05) return; for (const s of near(spotsOf(a))) { s.sea = a.sea; const T = rocket.at(s.i), h = t - T; if (h < 0) { const g = back(seg(t, .15 + s.i * .04, .32 + s.i * .04)), k = mix(1.25, .92, seg(t, .2, T)); ring(c, s.x, s.y, s.rx * g * k, s.ry * g * k, 3.8, SEA, 2.2); } else { scorch(c, s, out(seg(h, 0, .1)) * (1 - seg(t, 1.72, 2.02)), s.i, .85, h); wave(c, s, h, a.sea); } }
    },
    draw(c, t, a) {
      if (t < 0 || t > 2.05) return; const L = rocket.list(a); if (!L.length) return; const N = L.length, end = L[N - 1].go + .06;
      // 화차 뒤로 뿜는 연기와 줄줄이 번쩍임
      smoke(c, a.x0 + 22, a.y0 + 8, .5, 1.15, t, 1.15, 10, WHT, 7); smoke(c, a.x0 - 6, a.y0 + 6, PI + .2, .9, t - .12, 1.1, 8, WHT, 17);
      if (t < end + .1) { const i = floor(t / .07), k = a.calm ? .3 : t / .07 - i, r = 40 * (1 - .4 * k) * (1 - inn(seg(t, end, end + .1))); poly(c, starPts(a.x0 - 6, a.y0 - 4, r, 8, .48, a.calm ? 0 : i), GOLD, 3.5); poly(c, starPts(a.x0 - 6, a.y0 - 4, r * .55, 8, .5, a.calm ? 0 : i), WHITE, 0); }
      const W = [], F = [], A = []; for (const b of L) { const q = (t - b.go) / (b.land - b.go); if (q <= 0) continue; const e = q > 1 ? seg(t, b.land, b.land + .16) : 0; if (e >= 1) continue; const k = min(q, 1); W.push(trail(b.pos, k - .015, min(k, .4 * (1 - e)), 7.5 * (1 - e * .6), a.calm ? 0 : .16)); if (q >= 1) continue; const p = b.pos(k), r = dir(b.pos, k); A.push([p[0], p[1], r, .94]); F.push([p[0] - cos(r) * 24, p[1] - sin(r) * 24, 6.5, a.calm ? 30 : 30 + 7 * sin(t * 60 + b.id), r]); }
      batch(c, W, WHITE, 2.6); embers(c, F, 2.4); if (A.length) arrows(c, A, BLUE, STEEL, true);
      for (const s of near(spotsOf(a))) { const h = t - rocket.at(s.i), k = cl(s.rx / 75, .55, 1.3); if (h < 0 || h > .7) continue; if (a.sea && h < .5) spout(c, s.x, s.y, 62 * k, 92 * k, h, true, s.i); boom(c, s.x, s.y - 16 * k, 41 * k, h, s.i + 2); debris(c, s.x, s.y - 12, s, h, 8, a.sea ? [FOAM, GOLD] : [SOIL3, GOLD], 74, 8, s.i * 3); }
      const Z = []; for (const b of L) { const u = t - b.land; if (b.j && u > 0 && u < .18) Z.push(starPts(b.x, b.y - 10, 26 * back(min(1, .5 + u * 9)) * (1 - inn(u / .18)), 7, .46, b.id)); } batch(c, Z, GOLD, 3);
    },
  };

  // =====================================================================
  // 일본 1. 조총: 세 발이 차례로
  const SHOT = [0, .09, .18], HOLE = [[0, 0], [-7, -17], [5, 16]];
  const gun = {
    hit: .15, dur: .8,
    under(c, t, a) { if (t < .15 || t > .8) return; for (const s of near(spotsOf(a))) for (let i = 0; i < 3; i++) { const k = seg(t, SHOT[i] + .15, SHOT[i] + .47); if (k > 0 && k < 1) ring(c, s.x + (i - 1) * s.rx * .4, s.y + [0, -.3, .3][i] * s.ry, 32 * out(k), 14 * out(k), 5 * (1 - k), a.sea ? FOAM : LRED, 2.4); } },
    draw(c, t, a) {
      if (t < 0 || t > .8) return; const S = spotsOf(a); if (!S.length) return; const M = HOLE.map(p => [a.x0 + p[0], a.y0 + p[1]]), Z = i => { const s = S[i % S.length]; return [s.x + (i - 1) * s.rx * .4, s.y - 20 + [0, -.3, .3][i] * s.ry]; };
      const L = []; for (let i = 0; i < 3; i++) { const u = t - SHOT[i] - .015; if (u <= 0) continue; const z = Z(i), A = atan2(z[1] - M[i][1], z[0] - M[i][0]), g = out(seg(u, 0, .16)); for (let j = 0; j < 6; j++) { const s = i * 7 + j, f = (j - .4) * 13 * g, w = (R(s) - .5) * 34 * g; L.push([M[i][0] + cos(A) * f - 14 * u, M[i][1] + sin(A) * f + w - (40 + 24 * R(s + 8)) * u, (12 + 11 * R(s + 3)) * g * (1 - inn(seg(t, .34 + .16 * R(s + 6), .78)))]); } } puff(c, L, WHITE, '#E3CDB9', 3);
      for (let i = 0; i < 3; i++) { const u = t - SHOT[i]; if (u < 0) continue; const m = M[i], z = Z(i), B = atan2(z[1] - m[1], z[0] - m[0]), D = hypot(z[0] - m[0], z[1] - m[1]), q = seg(u, 0, .15), g = 1 - seg(u, .15, .3);
        if (g > 0 && q > .1) { const e = D * q, s = D * seg(u, .1, .3); if (e - s > 8) poly(c, spin(m[0], m[1], [[s, 0], [mix(s, e, .6), -3.6 * g], [e, -2], [e, 2], [mix(s, e, .6), 3.6 * g]], B), CREAM, 2); }   // 곧게 남는 탄 줄
        if (u < .15) { const e = min(D, 30 + D * q), s = max(e - 92, 12); poly(c, spin(m[0], m[1], [[s, 0], [e - 18, -7.5], [e, -5], [e + 10, 0], [e, 5], [e - 18, 7.5]], B), GOLD, 3); poly(c, spin(m[0], m[1], [[mix(s, e, .35), 0], [e - 15, -3.2], [e + 3, 0], [e - 15, 3.2]], B), WHITE, 0); }
        const h = u - .15; if (h > 0 && h < .24) { const k = h / .24, r = 34 * back(min(k * 3.2, 1)) * (1 - inn(k)); poly(c, starPts(z[0], z[1], r, 7, .44, .3 + i), RED, 3.2); poly(c, starPts(z[0], z[1], r * .66, 7, .46, .3 + i), k < .35 ? WHITE : GOLD, 0); const P = []; for (let j = 0; j < 5; j++) { const w = B + (j - 2) * .62, d = 22 + 40 * out(k); P.push(spin(z[0] + cos(w) * d, z[1] + sin(w) * d + 14 * k * k, CHIP, j + k * 5, 7.5 * (1 - k))); } batch(c, P, i % 2 ? CREAM : GOLD, 2); }
        muzzle(c, m[0], m[1], B, 1.25, u, .11); }
    },
  };

  // 일본 2. 대통: 붉은 표시가 조여든 뒤 큰 불덩이
  const mortar = {
    hit: 1.1, dur: 2.1, GO: .3,
    pos: (a, s) => bez([a.x0 + 10, a.y0 - 12], [a.x0 + 80, 34], [s.x - 50, 6], [s.x, s.y - 8]),
    under(c, t, a) {
      if (t < 0 || t > 2.1) return; for (const s of near(spotsOf(a))) { s.sea = a.sea; const h = t - 1.1; if (h < 0) { mark(c, s, min(1, t / 1), a.calm); const q = seg(t, .72, 1.1); if (q > 0) shadow(c, s.x - 60 * (1 - q), s.y, 10 + 22 * q); } else { scorch(c, s, out(seg(h, 0, .1)) * (1 - seg(h, .62, .96)), 6, .95, h); wave(c, s, h, a.sea, [GOLD, RED]); burn(c, { ...s, rx: s.rx * .9, ry: s.ry * .9 }, h - .12, 2.02 - t, a.calm); } }
    },
    draw(c, t, a) {
      if (t < 0 || t > 2.1) return; const S = near(spotsOf(a)), G = .3; if (!S.length) return; const A = dir(mortar.pos(a, S[0]), .02), z = lvOf(a.lv) > 2 ? 1.12 : 1;
      if (t < G) { const k = t / G, P = []; for (let i = 0; i < 7; i++) { const q = (k * 1.6 + R(i)) % 1, w = i * TAU / 7; P.push(starPts(a.x0 + cos(w) * 34 * (1 - q), a.y0 + sin(w) * 28 * (1 - q), 7 * sin(q * PI), 4, .4, i)); } batch(c, P, GOLD, 2); }   // 심지에 불이 모인다
      smoke(c, a.x0, a.y0, A, 1.3, t - G, 1.05, 12, BLK, 4); if (t > G && t < G + .3) { const k = (t - G) / .3; ring(c, a.x0, a.y0, 20 + 56 * out(k), 14 + 40 * out(k), 8 * (1 - k), FIRE); } muzzle(c, a.x0, a.y0, A, 2.2 * z, t - G, .18, RED);
      for (const s of S) { alarm(c, s, seg(t, .04, 1.02), a.calm); const pos = mortar.pos(a, s), q = seg(t, G, 1.1), h = t - 1.1, k = cl(s.rx / 75, .6, 1.5) * z;
        if (q > 0 && q < 1) { const p = pos(q), r = dir(pos, q), L = [], Z = []; for (let i = 2; i < 9; i++) { const o = q - i * .034; if (o <= .02) break; const n = pos(o); L.push([n[0] + 4 * sin(i * 2.4), n[1], (17 - i * 1.7) * z]); if (i % 2) Z.push(starPts(n[0] + (i % 4 - 2) * 9, n[1] + 8, 9 - i * .7, 4, .4, i)); } puff(c, L, SOOT, SOOT2, 2.8); batch(c, Z, GOLD, 2); const f = a.calm ? 1 : 1 + .1 * sin(t * 50); embers(c, [[p[0], p[1], 25 * z, 84 * f * z, r]], 3.6); oval(c, p[0] + cos(r) * 3, p[1] + sin(r) * 3, 12 * z, 12 * z, IRON2, 2); oval(c, p[0] - 1, p[1] - 3, 5 * z, 4 * z, IRON, 0); }
        if (h >= 0) { spout(c, s.x, s.y, 90 * k, (a.sea ? 138 : 104) * k, h, a.sea, 9); const u = seg(h, .03, .42); if (u > 0 && u < 1) { const E = []; for (let i = 0; i < 9; i++) { const w = i * TAU / 9 + .3, H = 58 * k * (.7 + .6 * R(i + 3)), p = toss(s.x, s.y - 12, s.rx * .95, s.ry * .95, H, u, w), n = toss(s.x, s.y - 12, s.rx * .95, s.ry * .95, H, u + .05, w); E.push([p[0], p[1], 9.5 * k, 40 * k, atan2(n[1] - p[1], n[0] - p[0])]); } embers(c, E); } boom(c, s.x, s.y - 22 * k, 58 * k, h, 3); debris(c, s.x, s.y - 14, s, h, 12, a.sea ? [FOAM, SKY, IRON] : [SOIL2, SOIL3, IRON], 92, 10, 5, .68); } }
    },
  };

  // 일본 3. 불화살: 하늘로 쏘아 올린 다발이 자리마다 쏟아져 불이 번진다
  const UPN = 12, FALL = 8;
  const fire = {
    hit: 1.3, dur: 3.15, at: i => 1.3 + .18 * i,
    bolt(s, j) { const w = j * 2.4 + s.i * 1.3, d = j ? sqrt(j / FALL) * .8 : 0; return { x: s.x + cos(w) * d * s.rx, y: s.y + sin(w) * d * s.ry, t: fire.at(s.i) + j * .018 }; },
    under(c, t, a) {
      if (t < 0 || t > 3.15) return; for (const s of near(spotsOf(a))) { s.sea = a.sea; const T = fire.at(s.i), h = t - T, b = .12 + s.i * .1, end = T + 1.12; if (h < 0) { mark(c, s, seg(t, b, T - .02), a.calm); continue; } if (t > end) continue; burn(c, s, h, end - t, a.calm); wave(c, s, h, a.sea, [GOLD, RED]);
        const g = 1 - inn(seg(t, end - .3, end)), L = []; for (let j = 1; j < FALL; j += 3) { const p = fire.bolt(s, j); if (t > p.t) L.push([p.x, p.y + 3, 1.02 + (R(j + s.i) - .5) * .4 + (a.calm ? 0 : boing(t - p.t, 46, 9) * .22), .95 * g]); } if (L.length) arrows(c, L, RED, null); }
    },
    draw(c, t, a) {
      if (t < 0 || t > 3.15) return; const S = near(spotsOf(a)); if (!S.length) return;
      // 화로가 확 타오르고 불화살이 줄지어 솟는다
      const f = back(seg(t, 0, .14)) * (1 - inn(seg(t, .62, .84))); if (f > .04) flames(c, [[a.x0 - 13, a.y0 + 12, 27 * f, 44 * f, 1], [a.x0 + 13, a.y0 + 12, 27 * f, 48 * f, 2], [a.x0, a.y0 + 14, 36 * f, 72 * f, 3]], a.calm ? 0 : t, 3.2);
      if (t < 1.02) { const W = [], E = [], A = []; for (let i = 0; i < UPN; i++) { const u = (t - .1 - i * .036) / .46; if (u <= 0 || u >= 1) continue; const pos = bez([a.x0 + (i % 3 - 1) * 9, a.y0 - 6], [a.x0 + 24 + 40 * R(i), a.y0 - 80], [a.x0 + 80 + 90 * R(i + 4), 96], [a.x0 + 170 + 190 * R(i + 7), 78 + 22 * R(i + 9)]), p = pos(u), r = dir(pos, u), z = 1 - .75 * inn(u); W.push(trail(pos, u - .04, min(u, .36), 5.5 * z)); A.push([p[0], p[1], r, z]); E.push([p[0] - cos(r) * 4, p[1] - sin(r) * 4, 8 * z, 28 * z, r]); } batch(c, W, '#F1E2D2', 2.4); if (A.length) { arrows(c, A, RED, null); embers(c, E, 2.3); } }
      for (const s of S) { const T = fire.at(s.i), h = t - T, k = cl(s.rx / 75, .55, 1.3), H = cl(s.y - 84, 110, 340), V = H * .55, r = atan2(H, V); alarm(c, s, seg(t, .12 + s.i * .1, T - .06), a.calm, .8);
        if (h > -.26 && h < .2) { const W = [], E = [], A = []; for (let j = 0; j < FALL; j++) { const p = fire.bolt(s, j), q = (t - p.t) / .24 + 1; if (q <= 0 || q >= 1) continue; const X = p.x - V * (1 - q), Y = p.y - H * (1 - q), z = min(1, q * 3); W.push(spin(X, Y, [[-40, -5], [-40, 5], [-40 - min(110, max(0, hypot(H, V) * q - 40)), 0]], r)); A.push([X, Y, r, 1.08 * z]); E.push([X - cos(r) * 3, Y - sin(r) * 3, 8.6 * z, 34 * z, r]); } batch(c, W, FIRE, 2.2); if (A.length) { arrows(c, A, RED, null); embers(c, E, 2.4); } }
        if (h >= 0 && h < .75) { const g = back(seg(h, .02, .15)) * (1 - inn(seg(h, .24, .6))) * k; flames(c, [0, 4, 1, 3, 2].map(i => [s.x + (i - 2) * 23 * k, s.y + 5 - abs(i - 2) * 3, 34 * g, (104 - abs(i - 2) * 24) * g, i]), a.calm ? 0 : t, 3); boom(c, s.x, s.y - 14 * k, 36 * k, h, s.i + 8); const Z = []; for (let i = 0; i < 8; i++) { const u = h / .7, p = toss(s.x, s.y - 14, s.rx * 1.05, s.ry, 78 * k * (.6 + .6 * R(i + s.i)), u, i * TAU / 8 + .3); Z.push(starPts(p[0], p[1], 9 * (1 - inn(u)), 4, .4, i + u * 5)); } batch(c, Z, GOLD, 2.2); } }
    },
  };

  // =====================================================================
  // 병사 강화(싸움 중). 0.4초에 모형을 가린다
  const TONE = jp => jp ? { a: RED, b: WINE, c: LRED, core: GOLD, ray: 'rgba(228,64,54,.42)' } : { a: SEA, b: BLUE, c: FOAM, core: LEMON, ray: 'rgba(233,251,255,.5)' };
  const evolve = {
    dur: 1.2,
    draw(c, t, a) {
      if (t < 0 || t > 1.2) return; c.save(); const { x, y, jp } = a, lv = lvOf(a.lv || 2), w = max(50, a.w || 60), h = max(56, a.h || 70), k = cl(h / 80, .7, 2), C = TONE(jp), cy = y - h * .5, T = a.calm ? t * .4 : t;
      // 바닥으로 모이는 고리와 위로 솟는 빛줄기
      const q = seg(t, 0, .4); if (q < 1) ring(c, x, y, w * mix(1.45, .6, io(q)), w * mix(.56, .24, io(q)), 7 * q, C.a);
      const up = out(seg(t, .04, .32)), off = 1 - inn(seg(t, .66, .95)), r = w * .72 * off; if (up * off > .04) { const H = h * 2 * up; c.beginPath(); for (const [u, v, z] of [[-1, -.44, .74], [-.32, .32, 1], [.44, 1, .82]]) path(c, [[x + r * u * .8, y + 3], [x + r * u, y - H * z * .9], [x + r * (u + v) / 2, y - H * z], [x + r * v, y - H * z * .9], [x + r * v * .8, y + 3]]); c.fillStyle = C.ray; c.fill();
        const S = [[], []]; for (let i = 0; i < 8; i++) { const u = (i % 2 ? 1 : -1) * (.62 + .1 * (i % 4)), p = (T * 2 + R(i)) % 1, b = y - p * h * 1.7, l = h * (.3 + .3 * R(i + 3)) * sin(PI * p), ww = 4.4 * k; S[i % 3 ? 0 : 1].push([[x + u * r * 1.2 - ww, b], [x + u * r * 1.2, b - l], [x + u * r * 1.2 + ww, b], [x + u * r * 1.2, b + l * .2]]); } batch(c, S[0], jp ? RED : SEA, 2.4); batch(c, S[1], GOLD, 2.4); }
      if (jp) { const L = []; for (let i = 0; i < 10; i++) { const p = seg(t, .02 + i * .025, .66 + i * .04); if (p > 0 && p < 1) L.push([x + (i % 2 ? 1 : -1) * w * (.5 + .36 * R(i) + .16 * p), y + 4 - p * h * (.7 + .8 * R(i + 4)), (13 + 7 * R(i + 7)) * k * sin(PI * min(1, .25 + p * .75))]); } puff(c, L, SOOT, SOOT2, 2.6); }   // 검은 연기
      const n = t - .32; if (n > 0 && n < .32) { const g = n < .08 ? back(n / .08) : 1.04 * (1 - inn(seg(n, .17, .32))), s = max(w * .9, h * .82) * g; poly(c, jag(x, cy, s * 1.3, s * 1.26, 11, .2, 5, .74), C.b, 4); poly(c, jag(x, cy, s * 1.1, s * 1.06, 11, .2, 5, .76), C.a, 0); poly(c, jag(x, cy, s * .86, s * .84, 11, .2, 8, .8), C.core, 0); poly(c, jag(x, cy, s * .58, s * .56, 9, .4, 8, .8), WHITE, 0); }
      const m = t - .44; if (m > 0) { const p = seg(m, 0, .4); if (p < 1) { ring(c, x, y + 2, w * (.6 + 1.05 * out(p)), w * (.24 + .4 * out(p)), 10 * (1 - p), GOLD); const L = []; for (let i = 0; i < 8; i++) L.push(spin(x + cos(i * TAU / 8 + .2) * h * (.7 + .5 * out(p)), cy + sin(i * TAU / 8 + .2) * h * (.7 + .5 * out(p)), NEEDLE, i * TAU / 8 + .2, 21 * k * (1 - p))); batch(c, L, C.a, 2.4); }
        const G = []; for (let i = 0; i < 12; i++) { const z = m / (.5 + .24 * R(i + 2)); if (z >= 1) continue; const b = R(i + 1) * TAU, v = h * (.55 + .7 * R(i + 5)) * out(min(1, m * 2.8)), s = k * (1 - z ** 3), X = x + cos(b) * v, Y = cy + sin(b) * v * .8 + (jp ? -70 * m : 110 * m * m); G.push(jp ? spin(X, Y, NEEDLE, -PI / 2 + .3 * sin(i), 13 * s) : i % 3 ? spin(X, Y, CHIP, i + m * 11, 7.5 * s) : starPts(X, Y, 10 * s, 4, .36, i + m * 6)); } batch(c, G, GOLD, 2.2); }   // 금빛 조각, 일본군은 솟는 불티
      const S = []; for (let i = 0; i < lv; i++) { const g = back(seg(t, .5 + i * .07, .64 + i * .07)) * (1 - inn(seg(t, 1.02, 1.2))); if (g > .04) S.push(starPts(x + (i - (lv - 1) / 2) * 27 * k, max(82, y - h * 1.22) - (lv === 3 && i === 1 ? 8 * k : 0), 14.5 * k * g, 5, .5, -PI / 2)); } if (jp) batch(c, S, RED, 5.4); batch(c, S, GOLD, jp ? 0 : 3.2); c.restore();
    },
  };

  // 성 강화. 0.6초에 모형을 가린다
  const HAM = [[-20, -11], [16, -11], [20, -7], [20, 7], [16, 11], [-20, 11]], KNOCK = [[.4, .3, .02], [-.04, .56, .13], [.3, .8, .24], [.12, .2, .35]];
  const rise = {
    dur: 1.8,
    draw(c, t, a) {
      if (t < 0 || t > 1.8) return; c.save(); const { x, y, jp } = a, lv = lvOf(a.lv || 2), w = a.w || 260, h = a.h || 260, C = TONE(jp), cy = y - h * .46, T = a.calm ? t * .4 : t, up = out(seg(t, .2, .56)), off = 1 - inn(seg(t, 1.05, 1.45)), r = w * .46;
      // 빛기둥
      if (up * off > .03) { const P = [], H = min(h * 1.5, y - 62) * up; for (const [u0, u1, z] of [[-1, -.6, .7], [-.52, -.16, .92], [-.1, .16, 1], [.24, .58, .86], [.66, 1, .72]]) P.push([[x + r * u0 * off, y + 10], [x + r * u0 * off, y - H * z * .92], [x + r * (u0 + u1) / 2 * off, y - H * z], [x + r * u1 * off, y - H * z * .92], [x + r * u1 * off, y + 10]]); batch(c, P, C.ray, 0);
        const S = [[], []]; for (let i = 0; i < 12; i++) { const u = ((i * 5) % 12) / 5.5 - 1, p = (T * 1.5 + R(i)) % 1, b = y - p * h * 1.05, l = h * (.18 + .2 * R(i + 3)) * sin(PI * p) * off; S[i % 3 ? 0 : 1].push([[x + u * r - 7, b], [x + u * r, b - l], [x + u * r + 7, b], [x + u * r, b + l * .2]]); } batch(c, S[0], C.a, 3); batch(c, S[1], GOLD, 3); }
      // 뚝딱뚝딱: 망치가 내려칠 때마다 별이 튄다
      KNOCK.forEach(([u, v, b], i) => { const k = seg(t, b, b + .1), e = t - b - .1; if (k <= 0 || e > .24) return; const d = x > 480 ? 1 : -1, X = x - d * u * w, Y = y - v * h; if (e > 0) { const q = e / .24, s = 46 * back(min(1, .4 + q * 3)) * (1 - inn(q)); poly(c, starPts(X, Y, s, 8, .46, i), jp ? RED : GOLD, 3.6); poly(c, starPts(X, Y, s * .58, 8, .5, i), jp ? GOLD : WHITE, 0); }
        const g = 1 - inn(seg(e, .1, .24)), rot = d * (mix(-1.9, .12, k * k) - (e > 0 ? .5 * out(seg(e, 0, .2)) : 0)); at(c, X - d * 62, Y + 22, rot, d * 1.12 * g, 1.12 * g, () => { poly(c, [[0, -4.5], [56, -5.5], [56, 5.5], [0, 4.5]], WOOD, 3); poly(c, HAM.map(p => [60 - p[1], p[0]]), jp ? SOOT : IRON, 3.4); poly(c, [[49, -20], [56, -20], [56, 16], [49, 16]], jp ? RED : STEEL, 0); }); });
      // 번쩍
      const n = t - .5; if (n > 0 && n < .42) { const g = n < .1 ? back(n / .1) : 1.03 * (1 - inn(seg(n, .2, .42))), sx = w * .6 * g, sy = h * .57 * g; poly(c, jag(x, cy, sx * 1.22, sy * 1.18, 14, .2, 5, .8), C.b, 6); poly(c, jag(x, cy, sx * 1.1, sy * 1.06, 14, .2, 5, .8), C.a, 0); poly(c, jag(x, cy, sx * .94, sy * .92, 14, .2, 8, .82), C.core, 0); poly(c, jag(x, cy, sx * .66, sy * .64, 12, .4, 8, .82), WHITE, 0); }
      // 흙먼지(일본 진영은 검은 연기도): 발밑에서 부풀었다가 번쩍일 때 옆으로 확 퍼진다
      const D = []; for (let i = 0; i < 20; i++) { const u = ((i * 7) % 20) / 9.5 - 1, p = seg(t, i * .012, 1.1 + .4 * R(i)), sh = out(seg(t, .58, .95)); if (p > 0 && p < 1) D.push([x + u * w * (.5 + .26 * sh), y + 16 - 10 * abs(u) - 20 * R(i + 4) - 30 * p, (20 + 15 * R(i + 6)) * sin(PI * min(1, .3 + p * .7)) * (1 + .2 * sh)]); } puff(c, D, DUST, DUST2, 3.2);
      if (jp) { const L = []; for (let i = 0; i < 16; i++) { const p = seg(t, .04 + i * .035, .95 + i * .04); if (p > 0 && p < 1) L.push([x + (i % 2 ? 1 : -1) * w * (.38 + .16 * R(i) + .1 * p), y - 14 - p * h * (.55 + .4 * R(i + 4)), (19 + 15 * R(i + 7)) * sin(PI * min(1, .25 + p * .75))]); } puff(c, L, SOOT, SOOT2, 3.2); }
      const m = t - .64; if (m > 0) { const p = seg(m, 0, .5); if (p < 1) { ring(c, x, y + 4, w * (.4 + .44 * out(p)), w * (.15 + .17 * out(p)), 15 * (1 - p), GOLD); ring(c, x, y + 4, w * (.3 + .32 * out(p)), w * (.11 + .13 * out(p)), 9 * (1 - p), C.a); const L = []; for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + .13; L.push(spin(x + cos(b) * w * (.5 + .24 * out(p)), cy + sin(b) * h * (.52 + .24 * out(p)), NEEDLE, b, 54 * (1 - p))); } batch(c, L, C.a, 3.2); }
        const G = [[], []]; for (let i = 0; i < 26; i++) { const z = m / (.7 + .4 * R(i + 2)); if (z >= 1) continue; const b = R(i + 1) * TAU, v = .3 + .5 * R(i + 5), o = out(min(1, m * 2.2)), s = 1 - z ** 3, X = x + cos(b) * w * v * o, Y = cy + sin(b) * h * v * o + (jp ? -80 * m : 130 * m * m - 30 * m); G[i % 2].push(jp ? spin(X, Y, NEEDLE, -PI / 2 + .3 * sin(i), 19 * s) : i % 4 ? spin(X, Y, CHIP, i + m * 10, 10 * s) : starPts(X, Y, 16 * s, 5, .5, i + m * 5)); } batch(c, G[0], GOLD, 2.8); batch(c, G[1], jp ? FIRE : i4(lv), 2.8); }
      // 글자: 화면 밖으로 나가지 않게 안쪽으로 당긴다
      const g = back(seg(t, .72, .9)) * (1 - inn(seg(t, 1.62, 1.8))); if (g > .04) { const s = jp ? `적 진영 ${lv}단계!` : `성 ${lv}단계!`, z = jp ? 44 : 52, W = s.length * z * .42 + 24, X = cl(x, W, 960 - W), Y = max(134, y - h * .8), S = []; at(c, X, Y, jp ? .03 : -.03, g, g, () => { poly(c, [[-W, -z * .62], [W - 6, -z * .7], [W + 4, 0], [W - 10, z * .66], [-W + 8, z * .6], [-W - 6, 0]], jp ? WINE : NAVY, 4); poly(c, [[-W + 4, -z * .5], [W - 12, -z * .57], [W - 9, -z * .38], [-W + 2, -z * .32]], jp ? DRED : BLUE, 0); word(c, s, 0, 3, z, jp ? '#FFD9A8' : WHITE, 0, .17); for (let i = 0; i < lv; i++) { const q = back(seg(t, .86 + i * .08, 1.02 + i * .08)); if (q > .05) S.push(starPts((i - (lv - 1) / 2) * 38, -z * .98, 19 * q, 5, .5, -PI / 2)); } batch(c, S, GOLD, 3.6); }); } c.restore();
    },
  };
  const i4 = lv => lv > 2 ? '#FF9A3D' : SKY;

  // =====================================================================
  // 군량: 쌀자루(크면 쌀가마)가 톡 튀어 오르고 "+n"
  const STRAW = '#EDBE5C', STRAW2 = '#C98F2E', CLOTH = '#E9BE79', CLOTH2 = '#C08A44';
  const sack = c => { // 입을 벌린 쌀자루. 폭 32, 높이 32, 원점은 밑 가운데
    dots(c, [[-7, -22, 5], [7, -22, 5], [0, -26, 7]], WHITE, 2.6); c.beginPath(); c.moveTo(-11, -20); c.bezierCurveTo(-20, -12, -19, 0, -11, 0); c.lineTo(11, 0); c.bezierCurveTo(19, 0, 20, -12, 11, -20); c.closePath(); ink(c, 5.4); c.fillStyle = CLOTH; c.fill();
    c.beginPath(); c.moveTo(11, -20); c.bezierCurveTo(20, -12, 19, 0, 11, 0); c.lineTo(-4, 0); c.bezierCurveTo(10, -3, 11, -12, 5, -20); c.closePath(); c.fillStyle = CLOTH2; c.fill(); poly(c, [[-13, -23], [13, -23], [14, -17], [-14, -17]], RED, 2.4); oval(c, 0, -8.5, 5, 5, WHITE, 0); };
  const bale = c => { // 짚으로 엮은 쌀가마. 폭 46, 높이 30
    c.beginPath(); c.moveTo(-19, -29); c.quadraticCurveTo(0, -33, 19, -29); c.quadraticCurveTo(28, -15, 19, 0); c.quadraticCurveTo(0, 3, -19, 0); c.quadraticCurveTo(-28, -15, -19, -29); c.closePath(); ink(c, 6); c.fillStyle = STRAW; c.fill(); c.beginPath(); c.moveTo(22, -13); c.quadraticCurveTo(23, -6, 19, 0); c.quadraticCurveTo(0, 3, -19, 0); c.quadraticCurveTo(-23, -6, -22, -11); c.quadraticCurveTo(0, -5, 22, -13); c.closePath(); c.fillStyle = STRAW2; c.fill();
    c.beginPath(); for (const u of [-11, 0, 11]) { c.moveTo(u, -30.5); c.quadraticCurveTo(u * 1.24, -15, u, .8); } ink(c, 5); ink(c, 2.2, LEMON); dots(c, [[-7, -32, 4], [6, -32, 4], [0, -35, 5]], WHITE, 2.4); };
  const grain = {
    dur: .9,
    draw(c, t, a) {
      if (t < 0 || t > .9) return; c.save(); const big = a.big, s = `+${a.n}`, z = big ? 34 : 25, bw = big ? 52 : 36, tw = s.length * z * .55, W = bw + tw + 4, pop = back(seg(t, 0, .2)), g = pop * (1 - inn(seg(t, .74, .9))), x = cl(a.x, W / 2 + 6, 954 - W / 2), y = max(big ? 122 : 104, a.y) - (big ? 34 : 25) * out(seg(t, 0, .26)) - 10 * t, L = x - W / 2;
      const sq = a.calm ? 0 : boing(t - .1, 30, 9) * .22, k = seg(t, .02, .56);
      if (big) { const q = seg(t, .04, .5), S = []; if (q < 1) { const P = []; for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + .2; P.push(spin(L + bw / 2 + cos(b) * (26 + 26 * out(q)), y - 14 + sin(b) * (22 + 22 * out(q)), NEEDLE, b, 15 * (1 - q))); } batch(c, P, GOLD, 2.4); } for (let i = 0; i < 5; i++) { const p = seg(t, .16 + i * .08, .56 + i * .08); if (p > 0 && p < 1) S.push(starPts(L + W * [.02, .98, .3, .72, .5][i], y - [34, 34, 48, 44, -10][i] - 8 * p, 11 * sin(PI * p), 4, .34, a.calm ? 0 : p)); } batch(c, S, LEMON, 2.4); }
      if (k > 0 && k < 1) { c.beginPath(); for (let i = 0; i < (big ? 10 : 6); i++) { const p = toss(L + bw / 2, y - 22, (big ? 44 : 27) * (.6 + .6 * R(i + 3)), 8, (big ? 34 : 24) * (.6 + .6 * R(i + 6)), k, i * (big ? .63 : 1.05) + .3), r = (big ? 5 : 4.2) * (1 - inn(k)), b = i + k * 6; c.moveTo(p[0] + cos(b) * r, p[1] + 26 * k * k + sin(b) * r); c.ellipse(p[0], p[1] + 26 * k * k, r, r * .58, b, 0, TAU); } ink(c, 3.6); c.fillStyle = WHITE; c.fill(); }   // 쌀알
      if (g > .05) { at(c, L + bw / 2, y, 0, (1 + sq) * g, (1 - sq) * g, () => big ? bale(c) : sack(c)); word(c, s, L + bw + 3, y - (big ? 15 : 12), z * g, big ? GOLD : LEMON, 0, .24, 'left'); } c.restore();
    },
  };

  return { arrow, cannon, rocket, gun, mortar, fire, evolve, rise, grain };
})();
