// 일본 장수 6명의 고유 스킬 이펙트 (접은 종이와 부채). 약속: fx_contract.md
// 덧붙인 점
//  - kuki.hold의 n은 남은 쇠판 수, kuki.drop(c, x, y, h, t, n)의 n은 날아간 뒤 남은 수(안 주면 2). kuki.dropDur = 0.8초.
//  - hide.spawnTimes, hide.spawnKs(e), hide.spawnAt(e)는 병사가 나오는 때와 길 위의 값, 화면 자리. fail에 e.cutT(끊긴 때)를 주면 남은 금종이만 흩어진다.
//  - 여섯 스킬 모두 pre 1.4초. 부채가 다섯 칸 펴지는 시간표는 OPEN(t) 하나를 같이 쓴다.
//  - hold(c, x, y, h, t, left)의 t는 '터진 순간(pre)부터 지난 시간'이다. 본 이펙트와 같은 그림을 겹쳐 그리므로 이어질 때 튀지 않는다.
//  - ownsBoss: true인 동안은 대장을 이 코드가 그린다. fail은 모두 처음 자리에서 끝난다. 구로다 돌진만 endK(e)에서 끝난다.
//  - 배 위의 대장 그림은 e.boss.img가 있으면 그것을, 없으면 가로로 긴 img[id], 그것도 없으면 img.big을 쓴다.
const FX_JAPAN = (() => {
  const INK = '#1A2140', RED = '#E44036', DRED = '#A8262F', LRED = '#FF7A5C', GOLD = '#FFC42E', DGOLD = '#D98E1F', LGOLD = '#FFE58A',
    CREAM = '#FFF6E4', CSHADE = '#EBCFB4', FOAM = '#E9FBFF', SKY = '#8CEAF4', DUST = '#F6E2B8', DUST2 = '#D9B57C',
    IRON = '#66708A', IRON2 = '#454D68', IRON3 = '#A9B4CC', PINK = '#FF8FA3', GREEN = '#58B548', DGREEN = '#2F8A3C', LGREEN = '#A6DD62';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - (1 - k) ** 3, inn = k => k * k * k, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2;
  const boing = (t, f = 16, d = 5) => t <= 0 ? 0 : Math.exp(-t * d) * sin(t * f);          // 눌렸다 튀는 흔들림
  const h01 = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- 그리기 도우미
  const at = (c, x, y, r, sx, sy, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx || .001, sy || .001); f(); c.restore(); };
  const ink = (c, w = 3, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const poly = (c, p, fill, w = 3, col = INK) => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (w) ink(c, w, col); };
  const oval = (c, x, y, rx, ry, fill, w = 3, r = 0) => { c.beginPath(); c.ellipse(x, y, max(rx, .1), max(ry, .1), r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (w) ink(c, w); };
  const line = (c, p, w, col, edge = 3) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (edge) ink(c, w + edge * 2); ink(c, w, col); };
  const star = (c, x, y, R, r, n, rot, fill, w = 3) => { if (R < 2.5) return; const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r : R; p.push([x + cos(a) * q, y + sin(a) * q]); } poly(c, p, fill, w); };
  // 반으로 접은 세모 종이: 밝은 면과 어두운 면
  const fold = (c, x, y, r, rot, a, b, w = 2.5) => r < 3 ? 0 : at(c, x, y, rot, 1, 1, () => { poly(c, [[r, 0], [-r * .7, -r * .75], [-r * .35, 0]], a, 0); poly(c, [[r, 0], [-r * .35, 0], [-r * .7, r * .75]], b, 0); poly(c, [[r, 0], [-r * .7, -r * .75], [-r * .35, 0], [-r * .7, r * .75]], null, w); });
  // 속이 빈 충격 별: 남색 테두리 안에 밝은 선
  const pow = (c, x, y, R, r, n, rot, w, col = '#fff') => { if (w < 1.2 || R < 26) return; star(c, x, y, R, r, n, rot, null, w + 6); star(c, x, y, R, r, n, rot, null, 0); ink(c, w, col); };
  const chip = (c, x, y, r, rot, a, w = 2.5) => r < 3 ? 0 : at(c, x, y, rot, 1, 1, () => poly(c, [[-r, -r * .5], [r * .2, -r], [r, r * .1], [-r * .1, r * .9]], a, w));
  const ring = (c, x, y, rx, w, col, sq = .38) => { if (rx < 1 || w < 1) return; c.beginPath(); c.ellipse(x, y, rx, rx * sq, 0, 0, TAU); ink(c, w + 4); ink(c, w, col); };
  const heart = (c, x, y, s, r = 0) => at(c, x, y, r, s, s, () => { c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-18, -4, -9, -16, 0, -6); c.bezierCurveTo(9, -16, 18, -4, 0, 9); c.fillStyle = '#FF5C7A'; c.fill(); ink(c, 3); });
  const shadow = (c, x, y, w) => { c.fillStyle = 'rgba(26,33,64,.24)'; c.beginPath(); c.ellipse(x, y, max(w, 1), max(w * .3, .5), 0, 0, TAU); c.fill(); };
  // 각진 물보라: 세모 물기둥이 솟았다 가라앉는다
  const splash = (c, x, y, k, s = 1) => { if (k <= 0 || k >= 1) return; const u = sin(k * PI); ring(c, x, y, 12 * s + 34 * s * k, 4 * (1 - k), FOAM); for (let i = 0; i < 5; i++) { const d = (i - 2) * 9 * s * (1 + k * .7), H = (34 - abs(i - 2) * 8) * s * u; poly(c, [[x + d - 7 * s, y + 3], [x + d * 1.5, y - H], [x + d + 7 * s, y + 3]], i % 2 ? SKY : FOAM, 2.5); } };
  // 각진 흙먼지
  const dust = (c, x, y, k, s = 1, dir = 0, n = 5, id = 0) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = dir ? (dir > 0 ? 0 : PI) + (h01(i + id) - .5) * 1.5 : -PI * (i + .5) / n, d = s * (12 + 42 * out(k) * (.6 + .5 * h01(i + id + 9))); chip(c, x + cos(a) * d, y - 5 * s + sin(a) * d * .55 - 8 * s * k, s * (12 - 11 * k) * (.7 + .6 * h01(i + id + 3)), i + k * 3, i % 2 ? DUST : DUST2); } };
  const dizzy = (c, x, y, rx, t, n = 4, s = 1) => { for (let i = 0; i < n; i++) { const a = t * 5 + i * TAU / n; star(c, x + cos(a) * rx, y + sin(a) * rx * .3, 11 * s * (1 + .25 * sin(a)), 4.8 * s * (1 + .25 * sin(a)), 5, a, i % 2 ? '#fff' : GOLD); } };
  const sweat = (c, x, y, k, dir, n = 3) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = -PI / 2 + dir * (.4 + i * .42), d = 14 + 26 * out(k); at(c, x + cos(a) * d, y + sin(a) * d + 16 * k * k, a + PI / 2, 1 - k * .5, 1 - k * .5, () => { c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(9, 4, 0, 7); c.quadraticCurveTo(-9, 4, 0, -10); c.fillStyle = SKY; c.fill(); ink(c, 2.5); }); } };
  const word = (c, s, x, y, size, col, r = 0, k = 1) => { if (k <= 0) return; at(c, x, y, r, k, k, () => { c.font = `${size}px Jua,"Malgun Gothic",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = INK; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); }); };

  // ---------- 길과 대장
  const ok = i => i && i.naturalWidth > 0;
  const boss = e => e.boss || { x: e.caster[0], y: e.caster[1], h: e.sea ? 128 : 92 };
  const lanes = e => e.lanes && e.lanes.length ? e.lanes : [e.lane];
  const K = e => cl(e.bossK == null ? .4 : e.bossK), len = e => e.len || 34;
  const pt = (L, k) => L(cl(k));
  const tan = (L, k) => { const a = pt(L, k - .012), b = pt(L, k + .012), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const kOf = (e, f) => { const a = e.lane(0)[0], b = e.lane(1)[0]; return cl((f.x - a) / ((b - a) || 1)); };
  // 대장 발밑이 길에서 조금 벗어나 있어도 그 차이를 지키며 길 위를 움직인다
  const along = (e, k) => { const b = boss(e), a = e.lane(K(e)), p = pt(e.lane, k); return [p[0] + b.x - a[0], p[1] + b.y - a[1]]; };
  const pic = (e, id) => { if (e.boss && ok(e.boss.img)) return e.boss.img; const i = e.img && e.img[id]; if (e.sea) return ok(i) && i.naturalWidth > i.naturalHeight * 1.15 ? i : e.img && e.img.big; return ok(i) ? i : e.img && e.img.armor; };
  // 그림 속 얼굴 자리(대장 키에 대한 비율: 가로, 세로, 투구 꼭대기)
  const FACE = { waki: [.17, .6, .8], todo: [.165, .6, .77], kuki: [.17, .6, .8] };   // 3D 모형을 찍은 그림 기준
  const face = (e, id) => { const f = e.sea ? (pic(e, id) === (e.img && e.img.big) ? [-.08, .71, .92] : FACE[id]) : [0, .6, 1]; return { x: f[0], y: f[1], top: f[2] }; };
  // cut: 그림에서 도려낼 자리(가로세로 비율). 손에 든 물건이 날아갔을 때 쓴다. 새 그림일 때만 쓴다
  // piv: 돌거나 눌리는 중심이 발밑에서 얼마나 위인가(키에 대한 비율)
  const man = (c, e, id, x, y, { rot = 0, sx = 1, sy = 1, piv = 0, h = boss(e).h, cut = null } = {}) => {
    const i = pic(e, id); at(c, x, y - h * piv, rot, sx, sy, () => {
      const b = h * piv;
      if (ok(i)) { const w = h * i.naturalWidth / i.naturalHeight; if (cut && i === (e.img && e.img[id])) { c.beginPath(); c.rect(-w, b - h * 1.5, w * 2, h * 2); cut.forEach((p, j) => j ? c.lineTo((p[0] - .5) * w, b - h + p[1] * h) : c.moveTo((p[0] - .5) * w, b - h + p[1] * h)); c.closePath(); c.clip('evenodd'); } c.drawImage(i, -w / 2, b - h, w, h); return; }
      if (e.sea) { poly(c, [[-h * .6, b - h * .4], [h * .62, b - h * .42], [h * .45, b], [-h * .45, b]], '#8A4A2C'); poly(c, [[-h * .2, b - h * .42], [h * .12, b - h * .42], [h * .06, b - h * .75], [-h * .16, b - h * .75]], RED); oval(c, -h * .05, b - h * .8, h * .15, h * .14, '#FFD9A0'); return; }
      poly(c, [[-h * .28, b - h * .1], [h * .28, b - h * .1], [h * .22, b - h * .5], [-h * .22, b - h * .5]], RED); oval(c, -h * .14, b - h * .04, h * .13, h * .06, INK); oval(c, h * .14, b - h * .04, h * .13, h * .06, INK); oval(c, 0, b - h * .62, h * .24, h * .2, '#FFD9A0'); poly(c, [[-h * .3, b - h * .66], [0, b - h * .95], [h * .3, b - h * .66]], DRED); oval(c, h * .04, b - h * .6, h * .02, h * .04, INK, 0); oval(c, h * .14, b - h * .6, h * .02, h * .04, INK, 0);
    });
  };

  // ---------- 접이부채. w: 다섯 칸이 저마다 펴진 정도, kink: 우산처럼 뒤집힌 정도
  const OPEN = t => [0, 1, 2, 3, 4].map(i => { const k = seg(t, .04 + i * .25, .2 + i * .25); return k <= 0 ? 0 : k >= 1 ? 1 : back(k); });
  const FULL = [1, 1, 1, 1, 1];
  const fan = (c, x, y, r, w, { rot = 0, a = RED, b = DRED, rim = GOLD, wood = '#5A3423', mark, kink = 0, span = 2.5, lw = 3 } = {}) => at(c, x, y, rot, 1, 1, () => {
    const n = w.length, total = w.reduce((s, v) => s + max(v, .05), 0) * span / n; let A = -PI / 2 - total / 2; const R = [];
    const spot = (g, q) => { const d = q * r, base = .42; if (!kink || q <= base) return [cos(g) * d * (1 + kink * .25), sin(g) * d * (1 - kink * .35)]; const u = (q - base) * r, g2 = lerp(g, -PI / 2 + (g + PI / 2) * -.12, kink); return [cos(g) * base * r * (1 + kink * .25) + cos(g2) * u, sin(g) * base * r * (1 - kink * .35) + sin(g2) * u]; };
    for (let i = 0; i < n; i++) { const d = max(w[i], .05) * span / n; R.push([A, 1], [A + d / 2, .945]); A += d; } R.push([A, 1]);
    for (let i = 0; i < R.length; i += 2) line(c, [[0, 0], spot(R[i][0], .5)], lw, wood, lw * .7);
    const band = (q0, q1, ca, cb) => { for (let i = 0; i < R.length - 1; i++) { const [g, m] = R[i], [G, M] = R[i + 1]; poly(c, [spot(g, q0 * m), spot(g, q1 * m), spot(G, q1 * M), spot(G, q0 * M)], i % 2 ? cb : ca, 1, i % 2 ? cb : ca); } };
    band(.34, 1, a, b); band(.86, 1, rim, rim);
    c.beginPath(); R.forEach(([g, m], i) => { const p = spot(g, m); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); for (let i = R.length - 1; i >= 0; i--) { const p = spot(R[i][0], .34 * R[i][1]); c.lineTo(p[0], p[1]); } c.closePath(); ink(c, lw + .5);
    c.beginPath(); for (let i = 2; i < R.length - 1; i += 2) { const p = spot(R[i][0], .34), q = spot(R[i][0], 1); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } ink(c, lw * .5);
    if (mark && !kink) { const s = seg(total / span, .45, .8); if (s > 0) at(c, 0, -r * .62, 0, s * r / 56, s * r / 56, mark); }
    oval(c, 0, 0, lw * 1.7, lw * 1.7, GOLD, lw * .8);
  });
  // 바람에 홀랑 뒤집힌 부채: 종이가 아래로 처져 찌그러진 우산 꼴이 된다
  const brolly = (c, x, y, r, rot, sx = 1, sy = 1) => at(c, x, y, rot, sx, sy, () => { for (const a of [-.5, -.17, .17, .5]) line(c, [[0, 0], [a * r * .9, -r * .72]], 4, GOLD, 2.4); const top = [0, -r * 1.22], n = 6, E = [], M = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; E.push([u * r * 1.12, -r * (.56 + (i % 2 ? .2 : 0) + .1 * abs(u) * (i % 3 ? 1 : -1))]); M.push([u * r * .8, -r * (1.12 - .22 * u * u)]); }
    for (let i = 0; i < n; i++) { poly(c, [top, M[i], E[i], [(E[i][0] + E[i + 1][0]) / 2, E[i][1] / 2 + E[i + 1][1] / 2 - r * .12], E[i + 1], M[i + 1]], i % 2 ? DRED : RED, 3.4); line(c, [E[i], [(E[i][0] + E[i + 1][0]) / 2, E[i][1] / 2 + E[i + 1][1] / 2 - r * .12], E[i + 1]], 3.5, GOLD, 1.6); } poly(c, [[-6, -r * 1.2], [0, -r * 1.42], [6, -r * 1.2]], GOLD, 3); oval(c, 0, 0, 6, 6, GOLD, 3); });
  const bang = (c, x, y, s, r = 0, col = GOLD, col2 = DGOLD) => at(c, x, y, r, s, s, () => { poly(c, [[-10, -52], [11, -52], [6, -15], [-5, -15]], col, 4); poly(c, [[0, -52], [11, -52], [6, -15], [1, -15]], col2, 0); poly(c, [[-10, -52], [11, -52], [6, -15], [-5, -15]], null, 4); poly(c, [[0, -10], [8, -1], [0, 8], [-8, -1]], col, 4); });
  // 부채 자리: 장수 얼굴 바로 위. 도도는 떡을 이고 있어 왼쪽으로 비켜 든다
  const spotOf = (e, id) => { const b = boss(e), f = face(e, id), todo = id === 'todo' && e.sea; return { x: b.x + b.h * (todo ? f.x - .56 : f.x), y: max(b.y - b.h * (e.sea ? (todo ? .92 : f.top + .05) : 1.05), 74), bx: b.x + b.h * f.x + (todo ? 62 : 78) }; };
  // 공통 예고: 머리 위 부채가 1.4초 동안 다섯 칸 펴지고 '!'가 커진다. 터지면 부채를 탁 내리치며 사라진다
  const tele = (c, t, e, o, big = false, id = o && o.id) => {
    if (t > 1.62) return; const b = boss(e), S = big ? { x: b.x, y: b.y - b.h * .75, bx: b.x + 88 } : spotOf(e, id), y = S.y, w = OPEN(t), hot = t > 1.16 && t < 1.4, sh = hot && !e.calm ? sin(t * 90) * 2 : 0;
    if (!big) { if (t < 1.4) { fan(c, S.x + sh, y, 60 * (hot ? 1.1 : 1), w, o); for (let i = 0; i < 5; i++) { const k = seg(t, .12 + i * .25, .32 + i * .25); if (k > 0 && k < 1) { const g = (i + 1) / 5 * 1.25; for (const s of [-1, 1]) { const q = -PI / 2 + s * g; fold(c, S.x + cos(q) * (68 + 22 * k), y + sin(q) * (68 + 22 * k), 11 * (1 - k), q, CREAM, GOLD, 2.5); } } } }
      else { const k = seg(t, 1.4, 1.62); c.save(); c.globalAlpha *= 1 - k * k; fan(c, S.x + 30 * out(k), y + 8 * k, 66, FULL, { ...o, rot: out(k) * 1.7 }); c.restore(); } }
    if (t < 1.4) { const n = cl(Math.floor((t - .04) / .25), 0, 4), u = seg(t, .04 + n * .25, .22 + n * .25), s = .6 + n * .2 + .18 * sin(u * PI); bang(c, S.bx + sh, y + 2, s, hot && !e.calm ? sin(t * 70) * .08 : .1, big ? RED : GOLD, big ? DRED : DGOLD); }
  };
  // 공통 실패 첫 박자: 조선 북소리 물결이 밀려와 '!'가 데굴 넘어진다
  const oops = (c, t, e, id, col = GOLD) => { const b = boss(e), S = spotOf(e, id);
    for (let i = 0; i < 3; i++) { const k = seg(t, i * .06, .3 + i * .06); if (k <= 0 || k >= 1) continue; c.beginPath(); c.arc(b.x + 230 - 130 * k, b.y - b.h * .5, 64 - i * 9, PI * .72, PI * 1.28); ink(c, 15 - k * 5); ink(c, 8.5 - k * 3, i % 2 ? '#fff' : SKY); }
    if (t < .75) { const k = seg(t, .06, .75), hop = abs(sin(k * PI * 2)) * (1 - k) * 34; c.save(); c.globalAlpha *= 1 - seg(k, .75, 1); bang(c, S.bx + 52 * k, S.y - hop + 26 * k, 1.2 - .2 * k, .1 + k * 4.6, col, col === RED ? DRED : DGOLD); c.restore(); } };

  // 길을 따라 놓인 접은 종이띠(아코디언). k0~k1 구간만 펴져 있다
  const ribbon = (c, L, k0, k1, step, amp, w, ca, cb, off = 0, lw = 3) => { if (k1 <= k0) return; const i0 = Math.floor(k0 / step), i1 = Math.ceil(k1 / step), P = [];
    for (let i = i0; i <= i1; i++) { const k = cl(i * step, k0, k1), p = pt(L, k), q = tan(L, k), g = min(seg(k, k0, k0 + step * 2.5), 1 - seg(k, k1 - step * 1.2, k1) * .5), s = (i & 1 ? 1 : -1) * amp * g + off; P.push([p[0] - q[1] * s, p[1] + q[0] * s, q[0] * w / 2 * (.35 + .65 * g), q[1] * w / 2 * (.35 + .65 * g)]); }
    for (let n = 0; n < 2; n++) for (let j = 0; j < P.length - 1; j++) { if (((i0 + j) & 1) !== n) continue; const a = P[j], b = P[j + 1]; poly(c, [[a[0] - a[2], a[1] - a[3]], [a[0] + a[2], a[1] + a[3]], [b[0] + b[2], b[1] + b[3]], [b[0] - b[2], b[1] - b[3]]], n ? ca : cb, lw); } };
  // 접은 종이 화살표
  const dart = (c, x, y, r, s, a = RED, b = DRED) => at(c, x, y, r, s, s, () => { poly(c, [[54, 0], [-26, -40], [-8, 0]], a, 0); poly(c, [[54, 0], [-8, 0], [-26, 40]], b, 0); poly(c, [[54, 0], [-26, -40], [-18, -22], [22, -4]], GOLD, 0); poly(c, [[54, 0], [-26, -40], [-8, 0], [-26, 40]], null, 4); line(c, [[52, 0], [-8, 0]], 2, INK, 0); });
  // 뒤에서 달리는 발: 뱅글뱅글 도는 신발
  const feet = (c, x, y, r, t, dir = 1, a1 = '#7C8BB8', a2 = '#3A4268') => { oval(c, x, y - r * .72, r * 1.05, r * .72, 'rgba(255,246,228,.75)', 2.5); for (let i = 0; i < 5; i++) { const a = dir * (t * 26 + i * TAU / 5); at(c, x + cos(a) * r * .95, y - r * .72 + sin(a) * r * .62, a * .3, dir, 1, () => { oval(c, 0, 0, 11, 7, i % 2 ? a1 : a2, 2.5); }); } };

  // =====================================================================
  // 1. 와키자카 「뱃길 돌격」
  const speed = (c, x, y, h, t, k = 1) => { if (k <= 0) return; const w = h * .66, big = h > 90 ? 1.5 : 1;
    for (let i = 0; i < 3; i++) { const p = (t * 2.6 + i * .37) % 1, L = (16 + 22 * p) * big * k, yy = y - h * (.16 + i * .23), xx = x - w - 2 - 6 * p * big; poly(c, [[xx, yy - 6 * big], [xx + 5, yy], [xx, yy + 6 * big], [xx - L, yy]], i === 1 ? GOLD : i ? '#fff' : RED, 2.8); }
    for (let i = 0; i < 3; i++) { const p = (t * 3 + i / 3) % 1, X = x - w * .72 - 16 * p * big, H = 22 * sin(p * PI) * big * k; poly(c, [[X - 9, y + 5], [X - 12 - 9 * p, y - H], [X + 7, y + 5]], i % 2 ? SKY : FOAM, 2.5); } };
  const rings2 = c => { for (const x of [-9, 9]) { c.beginPath(); c.arc(x, 0, 11, 0, TAU); ink(c, 9); ink(c, 4.5, CREAM); } };
  const RFAN = c => ({ id: 'waki', a: RED, b: DRED, rim: GOLD, mark: () => rings2(c) });
  const NOHAND = [[.72, .06], [1, .06], [1, .54], [.9, .54], [.865, .45], [.855, .345], [.8, .325], [.72, .2]];
  const waki = {
    id: 'waki', name: '뱃길 돌격', owner: '와키자카 야스하루', pre: 1.4, dur: 3.0,
    under(c, t, e) {
      if (t < 1.4) { // 예고: 길 위에 접힌 화살표가 하나씩 놓인다
        for (const L of lanes(e)) for (let i = 0; i < 5; i++) { const k = OPEN(t)[i]; if (k <= 0) continue; const q = .1 + i * .19, p = pt(L, q), g = tan(L, q); dart(c, p[0], p[1], Math.atan2(g[1], g[0]), .62 * k * (1 + .12 * sin(t * 9 - i))); }
        return;
      }
      const u = t - 1.4, head = out(seg(u, 0, .95)) * 1.04, tail = io(seg(u, .42, 1.45)) * 1.04;
      for (const L of lanes(e)) { if (tail >= head) continue; ribbon(c, L, tail, min(head, 1), .046, 36, 34, RED, DRED, 0, 3.5);
        for (let i = 0; i < 6; i++) { const q = head - .05 - i * .075; if (q < tail || q <= 0) continue; const p = pt(L, q), g = tan(L, q), s = i % 2 ? 1 : -1; fold(c, p[0] - g[1] * s * 58, p[1] + g[0] * s * 58, 24 - i * 2, Math.atan2(g[1], g[0]) + s * .25, i % 3 ? RED : GOLD, i % 3 ? INK : DGOLD, 3); } }
    },
    over(c, t, e) {
      if (t < 1.4) { tele(c, t, e, RFAN(c)); return; }
      const u = t - 1.4, head = out(seg(u, 0, .95)) * 1.04; for (const f of e.foes) { const q = kOf(e, f); if (head < q) continue; speed(c, f.x, f.y, f.h, u, 1); }
      if (head < 1.03) for (const L of lanes(e)) { const p = pt(L, head), g = tan(L, head); dart(c, p[0], p[1], Math.atan2(g[1], g[0]), 1.45 + .35 * (1 - seg(u, 0, .3))); } tele(c, t, e, RFAN(c));
    },
    hold(c, x, y, h, t, left = 9) { speed(c, x, y, h, t, cl(left / .35)); },
    fail: {
      dur: 3.1, ownsBoss: true,
      pose(t, e) { const b = boss(e), s = seg(t, .42, 2.15), th = TAU * 2 * (1 - (1 - s) ** 1.8), R = 34 * sin(min(s * 1.25, 1) * PI) + 8 * s * (1 - s), wob = t > 2.1 ? sin((t - 2.1) * 9) * .16 * (1 - seg(t, 2.1, 3.05)) : 0; return { b, s, th, x: b.x + R * 1.5 * sin(th), y: b.y + R * .5 * (1 - cos(th)), sx: s > 0 && s < 1 ? (cos(th) < 0 ? -1 : 1) * max(.24, abs(cos(th))) : 1, rot: s > 0 && s < 1 ? .16 * sin(th * .5 + .6) : wob - .16 * sin(seg(t, .1, .42) * PI) }; },
      under(c, t, e) { const p = this.pose(t, e), b = p.b, fade = 1 - seg(t, 2.3, 2.95); if (p.s <= 0 || fade <= .15) return;
        // 물 고리 두 바퀴
        for (const [w, col] of [[15, INK], [9, FOAM], [3, SKY]]) { c.beginPath(); for (let i = 0; i <= 56; i++) { const a = p.th * i / 56, r = 44 + 17 * a / PI + 26 * seg(t, 1.6, 2.6); const X = b.x + r * 1.18 * cos(a + .4), Y = b.y + 4 + r * .46 * sin(a + .4); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } ink(c, w * fade, col); }
        for (let i = 0; i < 7; i++) { const k = (t * 1.7 + i / 7) % 1, a = p.th + .4 - i * .5; if (p.s < 1) { const r = 44 + 17 * p.th / PI + 34 * k; poly(c, [[b.x + r * 1.18 * cos(a) - 8, b.y + 6 + r * .46 * sin(a)], [b.x + (r + 14) * 1.18 * cos(a), b.y - 24 * sin(k * PI) + r * .46 * sin(a)], [b.x + r * 1.18 * cos(a) + 8, b.y + 6 + r * .46 * sin(a)]], i % 2 ? SKY : FOAM, 2.5); } } },
      over(c, t, e) { const p = this.pose(t, e), b = p.b, h = b.h, fa = face(e, 'waki'), sp = p.s > 0 && p.s < 1, drop = seg(t, 2.25, 2.85); man(c, e, 'waki', p.x, p.y, { sx: p.sx, rot: p.rot, cut: NOHAND });
        // 부채가 홀랑 뒤집혀 바람개비가 된다. 손 자리는 배가 도는 대로 따라간다
        const hx = p.x + .49 * h * p.sx + sin(p.rot) * h * .6, hy = p.y - h * .6 + (.49 * h * p.sx) * sin(p.rot), flip = t - .2, sq = boing(flip, 24, 5) * .4;
        if (t < .2) fan(c, hx, hy, 62, FULL, { ...RFAN(c), rot: .3 + .5 * seg(t, 0, .2), kink: 0 }); else if (drop < 1) brolly(c, hx + 40 * drop, lerp(hy, b.y + 8, inn(drop)) - 70 * sin(drop * PI), 66 * (1 - .25 * drop), .22 + (sp ? sin(t * 24) * .2 : drop * 2.8 + .12 * sin(t * 12)), (1 + sq) * (sp ? max(.35, abs(cos(p.th * 1.5))) : 1), 1 - sq);
        splash(c, hx + 40, b.y + 8, seg(t, 2.83, 3.1), 1.1);
        oops(c, t, e, 'waki'); if (t > .18 && t < .56) { const k = seg(t, .18, .56); pow(c, hx + 8, hy - 50, 92 * out(k), 62 * out(k), 9, .3, 9 * (1 - k), GOLD); } if (t > .2 && t < .85) word(c, '훌렁!', hx + 86, hy - 96, 46, '#fff', .12, back(seg(t, .2, .32)) * (1 - seg(t, .74, .85)));
        if (p.s > .06 && p.s < 1) for (const [s, H, w] of [[0, .3, .9], [PI, .3, .9], [1.6, .62, .7], [1.6 + PI, .62, .7]]) { c.beginPath(); c.ellipse(p.x, p.y - h * H, h * w, h * .2, 0, t * 13 + s, t * 13 + s + 1.1); ink(c, 11); ink(c, 5.5, '#fff'); }
        if (t > 1.85) dizzy(c, p.x + fa.x * h, p.y - fa.top * h - 6, 54, t, 5, 1.35 * min(seg(t, 1.85, 2.05), 1 - seg(t, 2.9, 3.1))); },
    },
    beats: [
      { from: 0, to: 1.4, name: '예고', look: '대장 머리 위에서 붉은 접이부채가 다섯 칸 착착 펴지고 노란 느낌표가 커진다. 부채가 한 칸 펴질 때마다 물길에 작은 종이 화살표가 하나씩, 모두 다섯 개 놓인다.', sound: '부채가 "착, 착, 착, 착, 촤악" 다섯 번', shake: 0 },
      { from: 1.4, to: 1.65, name: '터짐', look: '부채를 앞으로 탁 내리치면 커다란 붉은 종이 화살표가 튀어나가고, 뒤로 지그재그로 접힌 붉은 종이띠가 길을 따라 펴진다.', sound: '"촤르르륵!" 바람 소리', shake: 4 },
      { from: 1.65, to: 2.35, name: '번짐', look: '화살표가 지나간 배마다 뒤에 뾰족한 속도선 세 개와 세모난 물보라가 붙는다.', sound: '노 젓는 소리가 두 배로 빨라진다', shake: 2 },
      { from: 2.35, to: 3.0, name: '여운', look: '종이띠가 뒤에서부터 접히며 사라진다. 배 뒤의 속도선은 빨라져 있는 3.5초 동안 남는다.', sound: '물살 소리', shake: 0 },
      { from: 0, to: 3.1, name: '북으로 끊으면', look: '부채가 우산처럼 홀랑 뒤집혀 바람개비가 되고, 대장선이 물 고리를 그리며 두 바퀴 빙글빙글 돈다. 멈춘 배 위로 별 다섯 개가 돌고 부채는 물에 퐁당 빠진다.', sound: '"훌렁!" → "휘이잉 휘이잉" → "퐁당"', shake: 3 },
    ],
    parts: ['붓획 띠', '파편', '바닥 고리', '큰 실루엣', '화면 반응'],
    three: '길 곡선(CatmullRomCurve3)을 따라 세모 두 개짜리 판을 지그재그로 이은 BufferGeometry 띠 하나를 미리 만들고, geometry.setDrawRange로 앞쪽 끝과 뒤쪽 끝만 움직여 펴졌다 접히게 한다. 재질은 MeshBasicMaterial(vertexColors, DoubleSide)이고 면마다 붉은색과 어두운 붉은색을 번갈아 칠하며, 외곽선은 조금 넓은 남색 띠를 바로 아래에 깐다. 맨 앞 화살표는 세모 네 장짜리 Mesh 하나로 띠의 끝 위치에 놓는다. 배 뒤의 속도선과 물보라는 세모 기둥(ConeGeometry, radialSegments 3) InstancedMesh 하나로 배마다 6개씩, 최대 120개를 그린다. 실패할 때는 대장선 그룹의 rotation.y를 4π만큼 돌리고, 물 고리는 TorusGeometry 두 개의 크기를 키운다.',
  };

  // =====================================================================
  // 2. 도도 「찰떡 세례」
  const mochi = (c, e, x, y, r, sx = 1, sy = 1, rot = 0) => at(c, x, y, rot, sx, sy, () => { const i = e && e.img && e.img.mochi; if (ok(i)) { const s = r * 2.2, w = s * i.naturalWidth / i.naturalHeight; c.drawImage(i, -w / 2, -s / 2, w, s); return; } oval(c, 0, 0, r, r * .92, CSHADE, 0); oval(c, -r * .08, -r * .12, r * .88, r * .78, CREAM, 0); oval(c, -r * .4, -r * .48, r * .2, r * .11, '#fff', 0, -.5); oval(c, 0, 0, r, r * .92, null, 3.5); });
  const flour = (c, x, y, k, s = 1, id = 0) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 6; i++) { const a = i * 1.05 + id, d = (14 + 30 * out(k)) * s; oval(c, x + cos(a) * d, y + sin(a) * d * .6 - 6 * k, (8 - 7 * k) * s * (.7 + .5 * h01(i + id)), (7 - 6 * k) * s * (.7 + .5 * h01(i + id)), '#fff', 2); } };
  // 유닛 위에 덮인 찰떡. 처진 방울이 늘었다 줄었다 하고, 아래쪽은 유닛이 그대로 보인다
  const coat = (c, x, y, h, t, left = 9) => { if (t <= 0) return; const inK = seg(t, 0, .1), sq = boing(t, 19, 5.5) * .42, go = 1 - seg(left, 0, .3); if (go >= 1) return; const w = h * .6 * (1 + sq) * lerp(.6, 1, inK) * (1 - go * .5), top = h * (1.0 - sq * .4) + go * 22, mid = h * .6, sway = sin(t * 5.2) * h * .03, len5 = [.2, .46, .14, .34, .24];
    const body = () => { c.beginPath(); c.moveTo(x - w, y - mid); c.bezierCurveTo(x - w * 1.14, y - top * .98, x - w * .62 + sway, y - top * 1.02, x - w * .3 + sway, y - top * .96); c.bezierCurveTo(x + sway, y - top * 1.14, x + w * .5 + sway, y - top * 1.06, x + w * .62, y - top * .94); c.bezierCurveTo(x + w * 1.16, y - top * .94, x + w * 1.12, y - top * .7, x + w, y - mid);
      for (let i = 0; i < 5; i++) { const a = w - i * w * .4, b = a - w * .4, m = (a + b) / 2, d = h * len5[i] * (1 + .42 * sin(t * 3.2 + i * 1.9)) * (1 - go) * inK, q = w * .13; c.bezierCurveTo(x + m + q * .7, y - mid + h * .02, x + m + q * .5, y - mid + d * .5, x + m + q, y - mid + d); c.bezierCurveTo(x + m + q * 1.1, y - mid + d + q * 1.7, x + m - q * 1.1, y - mid + d + q * 1.7, x + m - q, y - mid + d); c.bezierCurveTo(x + m - q * .5, y - mid + d * .5, x + m - q * .7, y - mid + h * .02, x + b, y - mid - (i < 4 ? h * .05 : 0)); } c.closePath(); };
    body(); c.fillStyle = CREAM; c.fill(); c.save(); c.clip(); c.beginPath(); c.moveTo(x - w * 1.2, y - mid * 1.02); c.quadraticCurveTo(x + w * .3, y - mid * 1.12, x + w * 1.2, y - top); c.lineTo(x + w * 1.2, y); c.lineTo(x - w * 1.2, y); c.closePath(); c.fillStyle = CSHADE; c.fill(); c.restore(); body(); ink(c, 3.6); oval(c, x - w * .5 + sway, y - top * .84, w * .17, h * .05, '#fff', 0, -.35);
  };
  const LAND = [.4, .5, .6];
  const pick3 = e => { const b = boss(e), u = (e.units || []).map((v, i) => [Math.hypot(v.x - b.x, v.y - b.y), i]).sort((a, z) => a[0] - z[0] || a[1] - z[1]).slice(0, 3).map(v => v[1]); return u; };
  const MFAN = c => ({ id: 'todo', a: '#3C4C86', b: '#2B3868', rim: RED, mark: () => { for (const y of [-13, 0, 13]) oval(c, 0, y, 6.5, 6.5, CREAM, 2.5); } });
  const ROUND = Array.from({ length: 18 }, (_, i) => [.64 + .182 * cos(i * TAU / 18), .128 + .142 * sin(i * TAU / 18)]);
  const juggle = t => { const n = cl(Math.floor((t - .1) / .25), 0, 5), k = cl((t - .1 - n * .25) / .25), hop = sin(k * PI) * (22 + n * 3), press = k < .16 || k > .88 ? 1 : 0; return { r: 27 + 2.8 * (n + io(k)), hop, press }; };
  const todo = {
    id: 'todo', name: '찰떡 세례', owner: '도도 다카토라', pre: 1.4, dur: 3.0,
    targets: pick3,
    under(c, t, e) { if (t < 1.4) return; const u = t - 1.4; pick3(e).forEach((i, n) => { const v = e.units[i], k = seg(u, LAND[n] - .4, LAND[n]); if (k < 1) { shadow(c, v.x, v.y, 14 + 22 * k); ring(c, v.x, v.y, 46 - 14 * k, 4, RED); } else ring(c, v.x, v.y, 24 + 50 * out(seg(u, LAND[n], LAND[n] + .4)), 6 * (1 - seg(u, LAND[n], LAND[n] + .4)), CREAM); }); },
    over(c, t, e) {
      const b = boss(e), fa = face(e, 'todo'), mx = b.x + (fa.x - .02) * b.h, my = b.y - .875 * b.h; // 두 손으로 받쳐 든 떡 자리
      if (t < 1.4) { tele(c, t, e, MFAN(c)); const j = juggle(t), q = b.h / 128, r = j.r * q, by = my + 24 * q - r * (j.press ? .66 : .9) - j.hop; flour(c, mx, my + 14, ((t + .15) % .25) / .25 * .98, 1.1 + t * .5, Math.floor((t + .15) / .25)); mochi(c, e, mx, by, r, j.press ? 1.3 : 1, j.press ? .74 : 1.04); return; }
      tele(c, t, e, MFAN(c)); const u = t - 1.4, from = [mx, my - 22]; flour(c, from[0], from[1], seg(u, 0, .35), 2);
      const T = pick3(e);
      T.forEach((i, n) => { const v = e.units[i], L = LAND[n], k = seg(u, L - .4, L), aim = v.y - v.h * .8;
        if (u < L - .4) { mochi(c, e, from[0] + (n - 1) * 26, from[1], 25); return; }
        if (k < 1) { const pos = q => [lerp(from[0] + (n - 1) * 26, v.x, q), lerp(from[1], aim, q) - sin(q * PI) * (70 + 18 * n)], p = pos(k), q = pos(max(0, k - .16)), a = Math.atan2(p[1] - q[1], p[0] - q[0]); for (let j = 3; j > 0; j--) { const z = pos(max(0, k - j * .1)); oval(c, z[0], z[1], 14 - j * 3, 13 - j * 3, CREAM, 2.5); } mochi(c, e, p[0], p[1], 28 + 7 * sin(k * PI), 1.24, .82, a); return; }
        const z = u - L; coat(c, v.x, v.y, v.h, z); if (z < .34) { const q = z / .34; pow(c, v.x, aim, 50 + 44 * out(q), 36 + 24 * out(q), 9, .2 + n, 9 * (1 - q), '#fff'); for (let j = 0; j < 7; j++) { const a = -PI * (j + .5) / 7, d = 34 + 46 * out(q); oval(c, v.x + cos(a) * d, aim + sin(a) * d * .8 + 34 * q * q, 9 * (1 - q * .7), 8 * (1 - q * .7), CREAM, 2.5); } }
        if (n === 1 && z < .5) word(c, '철썩!', v.x, v.y - v.h - 38, 34, '#fff', -.12, back(seg(z, 0, .14)) * (1 - seg(z, .38, .5))); });
    },
    // 세 덩이가 0.4, 0.5, 0.6초에 떨어진다. 본 이펙트가 앞부분을 그리므로 hold는 마지막 덩이가 붙은 뒤부터 그린다
    hold(c, x, y, h, t, left) { if (t >= .6) coat(c, x, y, h, t - .5, left); },
    fail: {
      dur: 3.1, ownsBoss: true,
      under(c, t, e) { const b = boss(e); if (t > .8) { ring(c, b.x, b.y + 4, 70 + 70 * out(seg(t, .8, 1.35)), 8 * (1 - seg(t, .8, 1.35)), FOAM); ring(c, b.x, b.y + 4, 70 + 50 * out(seg(t, 2.05, 2.5)), 7 * (1 - seg(t, 2.05, 2.5)), FOAM); } },
      over(c, t, e) { const b = boss(e), h = b.h, fa = face(e, 'todo'), fall = seg(t, .52, .8), hit = t - .8, snap = t - 2.05, pull = t > 1.2 && t < 2.05 ? out(seg(t, 1.2, 1.8)) : 0, shake = pull > .4 && !e.calm ? sin(t * 60) * 2.6 * pull : 0;
        const sq = boing(hit, 17, 5) * .3 + boing(snap, 20, 5) * .28, lean = .05 * sin(t * 13) * pull + boing(snap, 13, 3.6) * .14 + (t < .5 ? -.05 * seg(t, .1, .3) : 0), sy = 1 - sq * .8 + pull * .05;
        man(c, e, 'todo', b.x, b.y + sq * 14, { sx: 1 + sq * .55, sy, rot: lean, cut: ROUND });
        const fx = b.x + fa.x * h * (1 + sq * .5) + sin(lean) * h * .6, fy = b.y + sq * 14 - h * fa.y * sy, q = h / 128, R = 41 * q;
        if (t < .8) { // 떡이 너무 높이 떠올랐다가 자기 얼굴로 떨어진다
          const top = b.y - .9 * h, up = out(seg(t, 0, .42)), yy = t < .52 ? lerp(top, 40, up) : lerp(40, fy, inn(fall)); if (t > .52) for (const d of [-22, 0, 22]) poly(c, [[fx + d - 4, yy - 44], [fx + d, yy - 44 - 74 * fall], [fx + d + 4, yy - 44]], '#fff', 2.5); mochi(c, e, fx, yy, (36 + 5 * fall) * q, 1 - .2 * fall, 1 + .26 * fall); if (t > .28 && t < .78) word(c, '?', fx + 62, b.y - h * .92, 56, '#fff', .15, back(seg(t, .28, .4))); }
        else { const drop = seg(t, 2.62, 3.0);
          if (drop <= 0) { const D = (30 + 84 * pull) * q, wob = 1 + sq * 1.1, Y = fy - 6 * pull;
            // 양쪽으로 쭈우욱
            const dough = () => { const a = R * wob * (1 - .1 * pull), H = R * (2 - wob) * (1 - .16 * pull), n = (R * .62) * (1 - .52 * pull); c.beginPath(); c.moveTo(fx - a * .6, Y - H * .84); c.bezierCurveTo(fx - a * .25, Y - H * 1.06, fx + a * .25, Y - H * 1.06, fx + a * .6, Y - H * .84); if (pull) { c.bezierCurveTo(fx + a, Y - H * .5, fx + D * .7, Y - n * .55, fx + D + shake, Y - n - 6); c.lineTo(fx + D + shake, Y + n - 6); c.bezierCurveTo(fx + D * .7, Y + n * .9, fx + a, Y + H * .6, fx + a * .6, Y + H * .86); } else c.bezierCurveTo(fx + a * 1.25, Y - H * .5, fx + a * 1.25, Y + H * .55, fx + a * .6, Y + H * .86); c.bezierCurveTo(fx + a * .25, Y + H * 1.12, fx - a * .25, Y + H * 1.12, fx - a * .6, Y + H * .86); if (pull) { c.bezierCurveTo(fx - a, Y + H * .6, fx - D * .7, Y + n * .9, fx - D - shake, Y + n - 6); c.lineTo(fx - D - shake, Y - n - 6); c.bezierCurveTo(fx - D * .7, Y - n * .55, fx - a, Y - H * .5, fx - a * .6, Y - H * .84); } else c.bezierCurveTo(fx - a * 1.25, Y + H * .55, fx - a * 1.25, Y - H * .5, fx - a * .6, Y - H * .84); c.closePath(); };
            for (const [d, l] of [[-22, 0], [17, 6]]) { c.beginPath(); c.moveTo(fx + d * q * wob, fy + 26 * q); c.lineTo(fx + d * q * wob, fy + (40 + l + 8 * sin(t * 4 + d)) * q); ink(c, 17 * q); ink(c, 10 * q, CREAM); }
            dough(); c.fillStyle = CREAM; c.fill(); c.save(); c.clip(); oval(c, fx + 8, Y + R * .95, R * 1.5 + D * .7 * pull, R * .55, CSHADE, 0); c.restore(); dough(); ink(c, 3.8);
            // 떡에 찍힌 > < 눈과 동그란 입
            const g = R * .42 * wob * (1 + .25 * pull), m = R * (.2 + .1 * pull); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(fx + s * (g + 8 * q), Y - 13 * q); c.lineTo(fx + s * (g - 4 * q), Y - 6 * q); c.lineTo(fx + s * (g + 8 * q), Y + 1 * q); ink(c, 4.4 * q); } oval(c, fx, Y + R * .36, m * (hit < .3 ? 1.3 : 1), m * (1 + .3 * sin(t * 16) * (pull ? .4 : 1)), '#7A1C2B', 3.2);
            if (pull) for (const s of [-1, 1]) { const X = fx + s * (D + shake + 6); oval(c, X, Y - 6, 17 * q, 16 * q, '#FFD3A0', 3.6); for (const d of [-5, 3]) { c.beginPath(); c.moveTo(X - s * 13 * q, Y - 6 + d * q); c.lineTo(X - s * 4 * q, Y - 6 + d * q); ink(c, 2.4); } sweat(c, X, Y - 18, (t * 2.3 + (s > 0 ? 0 : .4)) % 1, s); for (const d of [0, 1]) { c.beginPath(); c.arc(X + s * 8, Y - 6, (24 + d * 10) * q, s > 0 ? -.6 : PI - .6, s > 0 ? .6 : PI + .6); ink(c, 6); ink(c, 2.6, '#fff'); } } }
          else { const X = fx + 84 * drop, Y = lerp(fy, b.y + 6, inn(drop)) - 60 * sin(drop * PI); mochi(c, e, X, Y, 34 * q, 1, 1, drop * 5); }
          for (const [z, big] of [[hit, 1.2], [snap, 1]]) if (z > 0 && z < .5) { const k = z / .5; pow(c, fx, fy, (58 + 62 * out(k)) * big, (42 + 34 * out(k)) * big, 10, .1, 11 * (1 - k), z === hit ? '#fff' : GOLD); for (let j = 0; j < 9; j++) { const a = -PI * (j + .3) / 8.6, d = (46 + 78 * out(k)) * big; oval(c, fx + cos(a) * d, fy + sin(a) * d * .8 + 60 * k * k, 11 * (1 - k * .7), 10 * (1 - k * .7), CREAM, 2.6); } word(c, z === hit ? '철썩!' : '띠용!', fx + 112, fy - 60, 48, z === hit ? '#fff' : GOLD, .12, back(seg(z, 0, .12)) * (1 - seg(z, .4, .5))); }
          if (t > 2.4 && t < 3.1) dizzy(c, fx, b.y - h * .92, 42, t, 4, 1.15 * min(seg(t, 2.4, 2.5), 1 - seg(t, 2.95, 3.1))); splash(c, fx + 84, b.y + 6, seg(t, 2.95, 3.1), 1.2); }
        oops(c, t, e, 'todo'); },
    },
    beats: [
      { from: 0, to: 1.4, name: '예고', look: '남색 부채가 다섯 칸 펴지는 동안, 두 손으로 받쳐 든 흰 찰떡이 머리 위에서 통통 튀며 점점 크게 부푼다. 튈 때마다 흰 쌀가루가 날린다.', sound: '"통, 통, 통, 통, 토옹" 점점 낮고 크게', shake: 0 },
      { from: 1.4, to: 1.8, name: '터짐', look: '찰떡이 셋으로 갈라져 높은 포물선을 그리며 가장 가까운 조선 유닛 셋에게 날아간다. 떨어질 자리에 붉은 고리가 미리 보인다.', sound: '"휘이잉"', shake: 0 },
      { from: 1.8, to: 2.2, name: '철썩', look: '0.1초 간격으로 셋이 차례로 철썩 붙어 납작해졌다가 위로 튀고, 흰 방울이 사방으로 튄다.', sound: '"철썩! 철썩! 철썩!"', shake: 4 },
      { from: 2.2, to: 3.0, name: '여운', look: '찰떡이 유닛의 위쪽 절반을 덮고 늘어진다. 5초 동안 끈적한 줄이 늘었다 줄었다 하고, 유닛의 아래쪽은 그대로 보인다.', sound: '"쭈우욱"', shake: 0 },
      { from: 0, to: 3.1, name: '북으로 끊으면', look: '떡이 너무 높이 떠올라 물음표가 뜨고, 자기 얼굴로 철썩 떨어진다. 떡에 > < 눈과 동그란 입이 찍힌다. 두 주먹으로 떡을 양쪽으로 쭈욱 잡아당기지만 손이 미끄러져 "띠용!" 다시 얼굴에 붙는다. 떡은 물에 퐁당 떨어진다.', sound: '"…?" → "철썩!" → "쭈우우욱" → "띠용!"', shake: 5 },
    ],
    parts: ['큰 실루엣', '툰 연기', '바닥 고리', '파편', '화면 반응'],
    three: '찰떡은 SphereGeometry(16, 12) 하나에 크림색 MeshToonMaterial을 쓰고, 조금 큰 남색 공을 BackSide로 겹쳐 외곽선을 만든다. 날아갈 때는 출발점과 도착점 사이를 포물선 식으로 옮기고 진행 방향으로 scale을 1.25배 늘린다. 붙은 떡은 윗부분만 있는 반구(thetaLength를 반으로)를 유닛 머리 위에 올리고, 아래로 처지는 방울 5개는 CapsuleGeometry의 scale.y를 sin 값으로 늘였다 줄인다. 튀는 방울은 작은 공 InstancedMesh 하나로 21개를 그린다. 눌렸다 튀는 느낌은 scale에 감쇠하는 sin을 곱하면 된다.',
  };

  // =====================================================================
  // 3. 구키 「쇠배 변신」: 크고 두꺼운 쇠판 세 장. 화포에 맞을 때마다 뱃머리 쪽부터 한 장씩 날아간다
  // 자리 0=고물, 1=가운데, 2=뱃머리. 값은 배 키에 대한 비율 [x, y, 기울기]
  const SLOT = [[-.37, .2, .05], [-.01, .19, 0], [.345, .225, -.1]], PW = .325, PH = .42;
  // 두꺼운 쇠판 한 장. 가운데가 (0,0), h는 배의 키
  const slab = (c, h, lit = 0) => { const w = PW * h / 2, H = PH * h / 2, d = h * .05, q = h * .06, F = [[-w + q, -H], [w - q, -H], [w, -H + q], [w * .9, H - q], [w * .9 - q, H], [-w * .9 + q, H], [-w * .9, H - q], [-w, -H + q]];
    poly(c, F.map(p => [p[0] + d, p[1] + d]), '#39415E', 3.5); poly(c, F, '#A9B6D2', 0); poly(c, [[-w + q, -H], [w - q, -H], [w, -H + q], [w * .97, -H * .45], [-w * .97, -H * .2], [-w, -H + q]], '#DCE5F6', 0); poly(c, [[w * .92, H * .35], [w * .9, H - q], [w * .9 - q, H], [-w * .9 + q, H], [-w * .9, H - q], [-w * .92, H * .6]], '#7F8CAE', 0); poly(c, F, null, 3.8);
    for (const [a, b] of [[-.62, -.68], [.62, -.68], [-.56, .66], [.56, .66]]) { oval(c, w * a, H * b, h * .036, h * .036, GOLD, 2.4); oval(c, w * a - h * .01, H * b - h * .01, h * .011, h * .011, '#fff', 0); }
    if (lit) star(c, w * .3, -H * .4, h * .12 * lit, h * .035 * lit, 4, .3, '#fff', 0); };
  const JOIN = i => .05 + (2 - i) * .22; // 뱃머리부터 철컥
  const plates = (c, x, y, h, t, left = 9, n = 3) => { if (t <= 0) return; const go = 1 - seg(left, 0, .4); c.save(); c.globalAlpha *= 1 - go;
    for (let i = 0; i < 3; i++) { const [a, b, r] = SLOT[i], X = x + a * h, Y = y - b * h;
      if (i >= n) { const w = PW * h * .42, H = PH * h * .42; at(c, X, Y, r, 1, 1, () => { for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { oval(c, p * w * .72, q * H * .74, h * .03, h * .03, '#0E1330', 2.2); c.beginPath(); c.moveTo(p * w, q * H * .55); c.lineTo(p * w, q * H); c.lineTo(p * w * .55, q * H); ink(c, 5.5); ink(c, 2.5, IRON3); } }); continue; } // 빠진 자리: 못 구멍만
      const k = seg(t, JOIN(i) - .05, JOIN(i) + .04), z = t - JOIN(i) - .04; if (k <= 0) continue; const s = lerp(1.9, 1, k) * (1 - boing(z, 34, 11) * .16); at(c, X + (1 - k) * h * .5 + go * a * h * .8, Y - (1 - k) * h * .4 + go * go * h * .5, r + (1 - k) * .6 + go * a, s, s, () => slab(c, h)); }
    // 각진 금속 빛이 뱃머리에서 고물로 한 번 훑고, 그 뒤로 2초마다 다시 훑는다
    const g = t < .66 ? -1 : t < 1.08 ? (t - .66) / .42 : ((t - 1.08) % 2 - 1.5) / .5; if (g > 0 && g < 1 && !go) { const w = PW * h / 2, H = PH * h / 2; c.save(); c.beginPath(); for (let i = 0; i < n; i++) { const X = x + SLOT[i][0] * h, Y = y - SLOT[i][1] * h; c.rect(X - w * .94, Y - H * .96, w * 1.88, H * 1.92); } c.clip(); const X = x + lerp(.75, -.8, g) * h; for (const [d, W] of [[0, .13], [.19, .05]]) poly(c, [[X + d * h, y - h * .6], [X + (d + W) * h, y - h * .6], [X + (d + W - .22) * h, y + h * .2], [X + (d - .22) * h, y + h * .2]], '#fff', 0); c.restore(); }
    c.restore(); };
  const KFAN = c => ({ id: 'kuki', a: IRON, b: IRON2, rim: IRON3, mark: () => slab(c, 74) });
  const orbit = (e, i, t) => { const b = boss(e), a = .5 + i / 3 * TAU + t * 1.8 + t * t * 2.0, k = back(seg(t, i * .1, .34 + i * .1)), r = lerp(1, .8, seg(t, 1.15, 1.4)); return { x: b.x + cos(a) * b.h * .98 * r * k, y: b.y - b.h * .34 + sin(a) * b.h * .3 * r * k, s: (.98 + .24 * sin(a)) * k, front: sin(a) > 0, a }; };
  const kuki = {
    id: 'kuki', name: '쇠배 변신', owner: '구키 요시타카', pre: 1.4, dur: 2.8,
    ring(c, t, e, front) { const h = boss(e).h; for (let i = 0; i < 3; i++) { const o = orbit(e, i, t); if (o.front !== front || o.s < .1) continue; at(c, o.x, o.y, cos(o.a) * .2, o.s * (.62 + .38 * abs(sin(o.a))), o.s, () => slab(c, h * .92)); } },
    under(c, t, e) { if (t < 1.4) { this.ring(c, t, e, false); return; } const b = boss(e), u = t - 1.4, k = seg(u, .52, 1.05); if (k > 0) ring(c, b.x, b.y + 4, 80 + 86 * out(k), 9 * (1 - k), FOAM); },
    over(c, t, e) { const b = boss(e), h = b.h; if (t < 1.4) { this.ring(c, t, e, true); tele(c, t, e, KFAN(c)); return; }
      const u = t - 1.4; plates(c, b.x, b.y, h, u); tele(c, t, e, KFAN(c));
      for (let i = 0; i < 3; i++) { const k = seg(u, JOIN(i) + .02, JOIN(i) + .3); if (k <= 0 || k >= 1) continue; const X = b.x + SLOT[i][0] * h, Y = b.y - SLOT[i][1] * h; pow(c, X, Y, h * (.3 + .24 * out(k)), h * (.2 + .12 * out(k)), 8, i * .5, 8 * (1 - k), i === 1 ? '#fff' : GOLD); for (let j = 0; j < 4; j++) { const a = j * PI / 2 + .8, d = h * (.28 + .3 * out(k)); star(c, X + cos(a) * d, Y + sin(a) * d, 13 * (1 - k), 5 * (1 - k), 4, k * 3, '#fff', 2.5); } }
      const f = seg(u, .54, 1.0); if (f > 0 && f < 1) { for (let i = 0; i < 9; i++) { const a = -PI * (i + .5) / 9, d = h * (.74 + .42 * out(f)); at(c, b.x + cos(a) * d * 1.1, b.y - h * .3 + sin(a) * d * .85, a, 1 - f * .8, 1 - f * .8, () => poly(c, [[26, 0], [-15, -10], [-6, 0], [-15, 10]], i % 2 ? IRON3 : GOLD)); } word(c, '철컹!', b.x + h * .78, b.y - h * .92, 42, '#fff', .1, back(seg(f, 0, .3)) * (1 - seg(f, .82, 1))); } },
    // n = 남은 쇠판 수(3, 2, 1). 빠진 자리에는 못 구멍만 남아 몇 장 남았는지 셀 수 있다
    hold(c, x, y, h, t, left, n = 3) { plates(c, x, y, h, t, left, n); },
    // 화포에 맞은 쇠판 한 장이 "깡!" 튕겨 날아가 물에 빠진다. n = 날아간 뒤 남은 수(안 주면 뱃머리 판)
    dropDur: .8,
    drop(c, x, y, h, t, n = 2) { if (t < 0 || t >= .8) return; const [a, b, r] = SLOT[cl(n, 0, 2)], X = x + a * h, Y = y - b * h, dir = a < -.1 ? -1 : 1, F = .56, k = seg(t, 0, F), ex = X + dir * h * (a < -.1 ? .5 : .78 - a * .5), ey = y + 12, px = lerp(X, ex, k), py = lerp(Y, ey, k) - sin(k * PI) * h * .72, hit = seg(t, 0, .26);
      if (hit < 1) { pow(c, X, Y, h * (.26 + .34 * out(hit)), h * (.16 + .18 * out(hit)), 9, .2, 11 * (1 - hit), GOLD); for (let i = 0; i < 5; i++) { const g = -PI / 2 + (i - 2) * .6, d = h * (.2 + .5 * out(hit)); star(c, X + cos(g) * d, Y + sin(g) * d, 13 * (1 - hit), 5 * (1 - hit), 4, i + hit * 4, i % 2 ? '#fff' : GOLD, 2.5); } }
      if (k < 1) { for (let j = 3; j > 0; j--) { const q = max(0, k - j * .07), s = h * .1 * (1 - j * .22); oval(c, lerp(X, ex, q), lerp(Y, ey, q) - sin(q * PI) * h * .72, s, s, '#fff', 2.5); } at(c, px, py, r + dir * k * 9, 1, lerp(1, .82, abs(sin(k * 9))), () => slab(c, h)); }
      const sp = seg(t, F, .8); splash(c, ex, ey, sp * .92 + .04 * (sp > 0), h / 82); word(c, '깡!', x - dir * h * .12, y - h * 1.16 - 10 * seg(t, 0, .5), h * .38, GOLD, -dir * .12, back(seg(t, .01, .1)) * (1 - seg(t, .5, .62))); },
    fail: {
      dur: 3.1, ownsBoss: true,
      tilt(t) { return t < .5 ? 0 : t < 1.15 ? .05 * sin((t - .5) * 26) * (t > .8 ? 1 : .4) : t < 2.75 ? .34 * Math.exp(-(t - 1.15) * 1.15) * sin((t - 1.15) * 7.4) * (1 - seg(t, 2.4, 2.75)) : 0; },
      // 판마다 떨어지는 때. 가운데 판(1)은 위로 튀어 올라 대장 머리에 얹힌다
      fall(i, t, h) { const T = [1.18, 1.3, .72][i], z = t - T, a = SLOT[i], vx = [-105, 0, 92][i], vy = [-190, 0, -40][i], g = 760, y0 = -a[1] * h, D = (-vy + Math.sqrt(vy * vy + 2 * g * (16 - y0))) / g, q = min(z, D); return { z, D, x: a[0] * h + vx * q, y: y0 + vy * q + g * q * q / 2, r: [-5.5, 0, 2.2][i] * q }; },
      under(c, t, e) { const b = boss(e); for (const i of [0, 2]) { const f = this.fall(i, t, b.h), k = seg(f.z, f.D, f.D + .8); if (k > 0 && k < 1) { ring(c, b.x + f.x, b.y + f.y, 20 + 62 * k, 8 * (1 - k), FOAM); ring(c, b.x + f.x, b.y + f.y, 8 + 34 * k, 5 * (1 - k), SKY); } } const k = (t * .9) % 1; if (t > 1.1 && t < 2.7) for (const s of [-1, 1]) ring(c, b.x + s * 40, b.y + 6, 60 + 44 * k, 6 * (1 - k), FOAM); },
      over(c, t, e) { const b = boss(e), h = b.h, T = this.tilt(t), bob = t > 1.15 ? -14 * Math.exp(-(t - 1.15) * 1.6) * sin((t - 1.15) * 9) : 0, fa = face(e, 'kuki'); man(c, e, 'kuki', b.x, b.y + bob, { rot: T });
        // 삐뚤빼뚤 붙어서 달달 떨리는 쇠판
        const jig = i => (t > .55 && !e.calm ? sin(t * 52 + i * 2) * .06 : 0), crook = i => [.34, -.3, .42][i] * back(seg(t, .3, .46)) + jig(i);
        for (let i = 0; i < 3; i++) { const f = this.fall(i, t, h), [a, q] = SLOT[i]; if (f.z < 0) { const k = back(seg(t, .02 + (2 - i) * .08, .14 + (2 - i) * .08)); at(c, b.x, b.y + bob, T, 1, 1, () => at(c, a * h, -q * h + h * .06 * seg(t, .32, .5), crook(i), k, k, () => slab(c, h))); } else if (i !== 1 && f.z < f.D) at(c, b.x + f.x, b.y + f.y, crook(i) + f.r, 1, 1, () => slab(c, h)); }
        for (const i of [0, 2]) { const f = this.fall(i, t, h); splash(c, b.x + f.x, b.y + f.y, seg(f.z, f.D, f.D + .55), 1.7); }
        // 핑핑 빠지는 못
        for (let i = 0; i < 12; i++) { const z = t - (i < 5 ? .5 + i * .1 : 1.12 + (i - 5) * .05), D = .75; if (z <= 0 || z >= D + .25) continue; const s = i % 2 ? 1 : -1, x0 = b.x + (.42 - (i % 6) * .16) * h, X = x0 + s * (50 + 70 * h01(i)) * min(z, D), Y = q => b.y - h * .32 - (230 + 90 * h01(i + 4)) * q + 520 * q * q; if (z < D) { oval(c, X, Y(z), 7, 7, GOLD, 3); line(c, [[X - s * 14, Y(z) + 6], [X - s * 22, Y(z) + 10]], 3, '#fff', 1.5); } else ring(c, X, Y(D), 6 + 60 * (z - D), 4 * (1 - (z - D) * 4), FOAM); }
        // 가운데 판은 위로 튀었다가 투구 위에 모자처럼 "깡!"
        const z = t - 1.3; if (z > 0) { const land = .5, sl = seg(t, 2.3, 2.62), pl = seg(t, 2.62, 2.88), hx = fa.x * h, hy = -fa.top * h - h * .02; const flat = () => slab(c, h * .92);
          if (pl <= 0) at(c, b.x, b.y + bob, T * (1 - sl), 1, 1, () => { const k = min(z / land, 1), X = lerp(SLOT[1][0] * h, hx, k) + h * .5 * inn(sl), Y = z < land ? lerp(-SLOT[1][1] * h, hy, k) - sin(k * PI) * h * .75 : hy - h * .1 * abs(boing(z - land, 14, 5)); at(c, X, Y + h * .34 * inn(sl), z < land ? k * (TAU + PI / 2) : PI / 2 + .1 * sin(t * 8) * (1 - sl) + sl * .9, z < land ? 1 : .62, 1, flat); });
          else { const X = b.x + hx + h * .5 + 22 * pl; if (pl < 1) at(c, X, lerp(b.y + hy + h * .34, b.y + 12, inn(pl)), PI / 2 + .9 + 2.4 * pl, 1, 1, flat); }
          splash(c, b.x + hx + h * .5 + 22, b.y + 12, seg(t, 2.86, 3.1), 1.4);
          if (z > land && z < land + .34) { const k = (z - land) / .34; pow(c, b.x + hx, b.y + hy, 74 * out(k), 46 * out(k), 9, .2, 9 * (1 - k), GOLD); } if (z > land && z < land + .5) word(c, '깡!', b.x + hx + 84, b.y + hy - 26, 48, GOLD, .12, back(seg(z, land, land + .1)) * (1 - seg(z, land + .4, land + .5))); if (z > land + .2 && t < 2.45) dizzy(c, b.x + hx, b.y + hy + 8, 50, t, 4, 1); }
        if (t > 1.2 && t < 2.6) sweat(c, b.x + fa.x * h, b.y - fa.y * h - 14, (t * 1.8) % 1, T > 0 ? -1 : 1);
        if (t > 1.0 && t < 1.62) word(c, '와르르', b.x - h * .1, b.y - h * 1.16, 46, '#fff', -.08 + sin(t * 30) * .04, back(seg(t, 1.0, 1.14)) * (1 - seg(t, 1.5, 1.62)));
        oops(c, t, e, 'kuki'); },
    },
    beats: [
      { from: 0, to: 1.4, name: '예고', look: '쇠빛 부채가 다섯 칸 펴지는 동안 문짝만 한 쇠판 세 장이 배 둘레를 점점 빠르게 돈다. 앞쪽 판은 배 앞을, 뒤쪽 판은 배 뒤를 지난다.', sound: '"웅, 웅, 웅" 점점 빨라지는 쇳소리', shake: 0 },
      { from: 1.4, to: 1.95, name: '터짐', look: '쇠판이 뱃머리부터 한 장씩, 모두 세 번 철컥 붙는다. 붙을 때마다 금빛 별 모양 충격이 퍼진다.', sound: '"철컥! 철컥! 철컥!" 점점 높게', shake: 4 },
      { from: 1.95, to: 2.5, name: '번쩍', look: '각진 흰 빛줄기가 쇠판 세 장을 뱃머리에서 고물까지 한 번 훑고, 둘레로 종이 조각이 튄다.', sound: '"철컹!" 그리고 "챙~"', shake: 5 },
      { from: 2.5, to: 2.8, name: '여운', look: '쇠판 세 장이 배 옆면에 그대로 박혀 있다. 화포에 맞을 때마다 한 장이 "깡!" 튕겨 물에 빠지고, 그 자리에는 못 구멍 네 개만 남는다.', sound: '맞을 때마다 "깡!" → "퐁당"', shake: 0 },
      { from: 0, to: 3.1, name: '북으로 끊으면', look: '쇠판이 삐뚤빼뚤 붙어 달달 떨고 못이 핑핑 빠진다. 한 장이 먼저 툭 떨어지고, 이어서 와르르 무너지며 배가 기우뚱한다. 위로 튀어 오른 마지막 한 장은 투구 위에 모자처럼 "깡!" 얹혔다가 미끄러져 물에 빠진다.', sound: '"핑, 핑" → "와르르" → "퐁당" → "깡!"', shake: 5 },
    ],
    parts: ['파편', '바닥 고리', '큰 실루엣', '화면 반응'],
    three: '쇠판은 모서리를 깎은 네모를 ExtrudeGeometry(두께 0.15칸)로 하나만 만들고 Mesh 3개가 나눠 쓴다. 재질은 밝은 회색 MeshToonMaterial(3단 gradientMap)이고, 못은 SphereGeometry InstancedMesh 12개다. 예고 때는 배를 중심으로 타원 위의 각도를 늘려 돌리고, 터지면 뱃머리 판부터 0.22초씩 늦게 배 옆면 자리로 옮기며 scale을 1.9에서 1로 줄인다. 빛줄기는 옆면보다 조금 앞에 둔 기울어진 흰 PlaneGeometry 두 장이 지나가게 하고, 쇠판만 그린 스텐실(stencilFunc)로 잘라 낸다. 화포에 맞으면 남은 수에 맞는 판 하나를 떼어 포물선 식으로 날리고 rotation을 돌린 뒤, 물에 닿은 자리에 TorusGeometry 고리와 세모 물기둥(ConeGeometry, 3면) 5개를 띄운다.',
  };

  // =====================================================================
  // 4. 구로다 「물소 뿔 돌진」
  const HO = [[14, 2], [62, 4], [102, -24], [112, -74], [96, -116], [122, -168]], HI = [[18, -30], [50, -36], [68, -54], [70, -84], [62, -122], [122, -168]];
  const horns = (c, x, y, s, rot = 0, sx = 1, w = 4) => at(c, x, y, rot, s * sx, s, () => { for (const d of [-1, 1]) { const m = p => [p[0] * d, p[1]]; for (let i = 0; i < 5; i++) { const a = m(HO[i]), b = m(HO[i + 1]), q = m(HI[i + 1]), r = m(HI[i]), n = [(b[0] * .45 + q[0] * .55), (b[1] * .45 + q[1] * .55)], o = [(a[0] * .45 + r[0] * .55), (a[1] * .45 + r[1] * .55)]; poly(c, [a, b, n, o], i % 2 ? DGOLD : '#C07A17', 0); poly(c, [o, n, q, r], i % 2 ? GOLD : LGOLD, 0); } poly(c, [...HO.map(m), ...HI.slice(0, 5).reverse().map(m)], null, w / s); } poly(c, [[-22, 8], [-16, -36], [16, -36], [22, 8], [0, 18]], GOLD, w / s); poly(c, [[0, -34], [15, -34], [20, 7], [0, 16]], DGOLD, 0); });
  const endK = e => min(1, K(e) + 6 / len(e));
  const HFAN = c => ({ id: 'kuroda', a: '#343B5C', b: '#252B47', rim: GOLD, mark: () => horns(c, 0, 13, .17, 0, 1, 2.4) });
  const kuroda = {
    id: 'kuroda', name: '물소 뿔 돌진', owner: '구로다 나가마사', pre: 1.4, dur: 2.6, ownsBoss: true, endK,
    pos(t, e) { const k0 = K(e), k1 = endK(e); return along(e, lerp(k0, k1, 1 - (1 - seg(t, 1.4, 1.92)) ** 1.7)); },
    track(c, e, k0, k1, fade) { if (k1 - k0 < .004) return; const n = 9, U = [], D = []; const a = K(e), z = endK(e); for (let i = 0; i <= n; i++) { const g = i / n, k = lerp(a, z, g); if (k < k0 - .001) continue; const kk = min(k, k1), p = along(e, kk), s = i % 2 ? 1 : -1, w = 15 * fade * sin(cl(g * .9 + .1) * PI * .86 + .2); U.push([p[0], p[1] + s * 13 - w * .5]); D.unshift([p[0] + 6, p[1] + s * 13 + w * .5]); if (kk >= k1) break; } if (U.length > 1) { poly(c, [...U, ...D], '#5E1626', 3.5); poly(c, [...U.map(p => [p[0], p[1] + 4]), ...D.map(p => [p[0], p[1] - 4])], RED, 0); } },
    under(c, t, e) { const b = boss(e), p = this.pos(t, e);
      if (t < 1.4) { const g = OPEN(t).reduce((s, v) => s + v, 0) / 5, sh = t > 1.1 && !e.calm ? sin(t * 60) * 2 : 0; if (g > .02) horns(c, b.x + sh, b.y - b.h * .42, (.35 + .8 * g) * (b.h / 92), 0, 1); }
      else { const f = 1 - seg(t, 2.15, 2.6); if (f > 0) { this.track(c, e, 0, lerp(K(e), endK(e), 1 - (1 - seg(t, 1.4, 1.92)) ** 1.7), f); } const r = seg(t, 1.9, 2.3); ring(c, p[0], p[1], 30 + 70 * out(r), r > 0 ? 8 * (1 - r) : 0, GOLD); }
      shadow(c, p[0], p[1], b.h * .4); },
    over(c, t, e) { const b = boss(e), h = b.h, p = this.pos(t, e);
      if (t < 1.4) { const n = t / .28, i = Math.floor(n), k = n - i, lift = sin(k * PI), wind = seg(t, 1.16, 1.4), s = i % 2 ? 1 : -1; // 발을 번갈아 구른다
        dust(c, b.x - 26, b.y, k * .95 + .02, .9, -1, 4, i); if (t > .28) dust(c, b.x - s * 24, b.y + 2, min(k * 1.6, 1), .8, 0, 4, i + 4);
        man(c, e, 'kuroda', b.x - 16 * wind, b.y - 11 * lift * (1 - wind), { rot: s * .1 * lift * (1 - wind) - .2 * wind, sx: 1 + (1 - lift) * .05 + wind * .08, sy: 1 - (1 - lift) * .06 - wind * .08 }); tele(c, t, e, HFAN(c)); return; }
      const run = seg(t, 1.4, 1.92), stop = t - 1.92, q = this.pos(max(t - .09, 1.4), e), moving = run < 1;
      if (moving) for (let j = 3; j > 0; j--) { const z = this.pos(max(1.4, t - j * .05), e); const Y = z[1] - h * (.08 + j * .24), X = p[0] - h * .34; poly(c, [[X, Y - 11], [X + 10, Y], [X, Y + 11], [X - 84 - (j % 2) * 44, Y]], [GOLD, RED, GOLD, LRED][j], 3); }
      if (!moving) dust(c, p[0] + 18, p[1], seg(stop, 0, .5), 1.5, 0, 8, 3); else dust(c, p[0] - 34, p[1], .2 + .6 * ((t * 7) % 1), 1.1, -1, 4, Math.floor(t * 7));
      const au = moving ? 1 : 1 - seg(stop, .02, .32); // 앞으로 누운 금빛 뿔 기운
      const nod = moving ? .24 : boing(stop, 13, 5) * .42; man(c, e, 'kuroda', p[0], p[1] - (moving ? 5 + 4 * abs(sin(t * 34)) : 0), { rot: nod, sx: moving ? 1.12 : 1 - boing(stop, 18, 6) * .14, sy: moving ? .93 : 1 + boing(stop, 18, 6) * .14 });
      if (au > 0) { c.save(); c.globalAlpha *= moving ? 1 : au; horns(c, p[0] + 16 + (1 - au) * 40, p[1] - h * .44, (.98 + .2 * (1 - seg(t, 1.4, 1.52)) + (1 - au) * .4) * h / 92, PI / 2 + .04, .62, 4.5); c.restore(); }
      // 부딪힌 유닛: 돌진 길에서 가까운 유닛 둘레에 각진 별
      const A = along(e, K(e)), Z = along(e, endK(e)); for (const v of e.units) { if (v.x < A[0] - 20 || v.x > Z[0] + 70) continue; const g = cl((v.x - A[0]) / ((Z[0] - A[0]) || 1)), L = along(e, lerp(K(e), endK(e), g)); if (abs(v.y - L[1]) > 78) continue; const hit = 1.4 + .52 * (1 - (1 - g) ** (1 / 1.7)), k = seg(t, hit, hit + .55); if (k <= 0 || k >= 1) continue; const X = v.x, Y = v.y - v.h * .5; pow(c, X, Y, 66 * back(min(k * 3, 1)), 45 * back(min(k * 3, 1)), 9, k * .5, 9 * (1 - k), GOLD); for (let j = 0; j < 5; j++) { const a = -PI / 2 + (j - 2) * .62, d = 40 + 44 * out(k); star(c, X + cos(a) * d, Y + sin(a) * d * .85, 14 * (1 - k * .8), 5.5 * (1 - k * .8), 4, k * 5 + j, j % 2 ? '#fff' : GOLD, 2.5); } }
      const im = seg(t, 1.9, 2.25); if (im > 0 && im < 1) for (let i = 0; i < 7; i++) { const a = -PI * .5 + (i - 3) * .42, d = 46 + 66 * out(im); fold(c, p[0] + 26 + cos(a) * d, p[1] - h * .36 + sin(a) * d * .8, 17 * (1 - im), a, GOLD, DRED); }
      tele(c, t, e, HFAN(c)); },
    hold: null,
    fail: {
      dur: 3.2, ownsBoss: true,
      // 대나무가 솟는 자리와 뿔이 박힌 높이
      spot(e) { const b = boss(e), p = along(e, min(1, K(e) + 3.6 / len(e))); return { x: p[0] + 20, y: p[1] + 16, hy: b.h * 1.28 }; },
      bend(t) { return t < .5 ? 0 : t < 2.2 ? .1 + .1 * boing(t - .5, 20, 4) + .05 * sin(t * 15) * seg(t, .7, .9) : -.3 * boing(t - 2.2, 17, 3.2); },
      bamboo(c, x, y, H, w, bend, tone = 0) { const n = 6, P = i => { const q = i / n; return [x + bend * H * q * q * 1.5, y - H * q]; }; for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), k = w * (1 - i * .05) / 2; poly(c, [[a[0] - k, a[1]], [b[0] - k * .94, b[1] + 2], [b[0] + k * .94, b[1] + 2], [a[0] + k, a[1]]], tone ? DGREEN : GREEN, 0); poly(c, [[a[0] - k * .6, a[1] - 2], [b[0] - k * .6, b[1] + 5], [b[0] - k * .15, b[1] + 5], [a[0] - k * .15, a[1] - 2]], tone ? GREEN : LGREEN, 0); poly(c, [[a[0] + k * .5, a[1]], [b[0] + k * .5, b[1] + 2], [b[0] + k * .94, b[1] + 2], [a[0] + k, a[1]]], tone ? '#226B30' : DGREEN, 0); poly(c, [[a[0] - k, a[1]], [b[0] - k * .94, b[1] + 2], [b[0] + k * .94, b[1] + 2], [a[0] + k, a[1]]], null, 3.5); line(c, [[b[0] - k * 1.12, b[1] + 2], [b[0] + k * 1.12, b[1] + 2]], 3, LGREEN, 2.5); } return P; },
      leaf(c, x, y, s, r, i) { at(c, x, y, r, s, s, () => { poly(c, [[-15, 0], [0, -6], [17, 0], [0, 6]], i % 2 ? GREEN : LGREEN, 0); poly(c, [[-15, 0], [17, 0], [0, 6]], i % 2 ? DGREEN : GREEN, 0); poly(c, [[-15, 0], [0, -6], [17, 0], [0, 6]], null, 2.5); }); },
      body(t, e) { const b = boss(e), S = this.spot(e), h = b.h; if (t < .5) { const k = inn(seg(t, .12, .5)); return { x: lerp(b.x - 12 * seg(t, 0, .12), S.x - h * .52, k), y: lerp(b.y, S.y - 18, k), rot: .26 * seg(t, .1, .25), run: 1 }; } if (t < 2.2) return { stuck: 1 }; const k = seg(t, 2.2, 2.72), z = seg(t, 2.72, 3.05); return { x: lerp(S.x - h * .5, b.x, out(k)), y: lerp(S.y - 30, b.y, k) - 58 * sin(k * PI), rot: k < 1 ? -TAU * io(k) + .6 * (1 - k) : -.32 * (1 - back(z)), fly: 1 - k, sit: k >= 1 ? 1 - z : 0 }; },
      under(c, t, e) { const b = boss(e), q = this.body(t, e), S = this.spot(e); if (q.stuck) shadow(c, S.x - b.h * .62, S.y, b.h * .34); else shadow(c, q.x, lerp(b.y, S.y, q.run ? seg(t, .12, .5) : q.fly || 0), b.h * .38); const up = seg(t, .26, .44); if (up > 0) { oval(c, S.x, S.y + 2, 34 * back(up), 11 * back(up), '#A8743A', 3.5); } },
      over(c, t, e) { const b = boss(e), h = b.h, S = this.spot(e), q = this.body(t, e), up = seg(t, .26, .44), gone = seg(t, 2.86, 3.2), H = h * 2.15 * (up < 1 ? back(up) : 1) * (1 - inn(gone)), bend = this.bend(t);
        if (H > 2) { this.bamboo(c, S.x + 34, S.y - 9, H * .8, 14, bend * .5 + .06, 1); this.bamboo(c, S.x + 60, S.y - 4, H * .55, 12, bend * .4 + .12, 1); }
        const M = () => { if (q.stuck) { // 뿔이 박힌 채 몸이 대롱대롱: 뿔 높이를 축으로 흔든다
            const z = t - .5, px = S.x + bend * h * 1.1 - h * .5, py = S.y - S.hy, sw = z < .22 ? -.5 * boing(z, 12, 3) - .25 : -.62 + .34 * sin(z * 10.5), sq = boing(z, 24, 6) * .2; man(c, e, 'kuroda', px, py + h * .86, { piv: .86, rot: -sw, sx: 1 - sq * .8, sy: 1 + sq }); const fx = px + sin(sw) * h * .88 * -1 * -1, fy = py + cos(sw) * h * .84; if (z > .3) { feet(c, fx - 2, fy + 12, 22, t, 1); for (const s of [-1, 1]) { c.beginPath(); c.arc(px, py + h * .5, h * .66, PI / 2 + s * .75 - .2, PI / 2 + s * .75 + .2); ink(c, 8); ink(c, 3.6, '#fff'); } } }
          else man(c, e, 'kuroda', q.x, q.y - (q.run ? 5 * abs(sin(t * 32)) : 0), { piv: q.fly ? .45 : 0, rot: q.rot, sy: 1 - (q.sit || 0) * .12, sx: 1 + (q.sit || 0) * .1 }); };
        M(); if (H > 2) { const P = this.bamboo(c, S.x, S.y, H, 30, bend); const top = P(6); for (let i = 0; i < 9; i++) { const a = -2.7 + i * .29 + .1 * sin(t * 9 + i), n = i % 3, r = P(4.6 + n * .7); this.leaf(c, r[0] + cos(a) * 28, r[1] + sin(a) * 22, 1.35, a, i); }
          if (q.stuck) { const X = S.x + bend * h * .9, Y = S.y - S.hy; // 대나무를 뚫고 나온 뿔 끝
            poly(c, [[X + 13, Y - 13], [X + 45, Y - 26], [X + 15, Y + 3]], GOLD, 3.5); poly(c, [[X + 14, Y - 4], [X + 45, Y - 26], [X + 15, Y + 3]], DGOLD, 0); line(c, [[X - 13, Y - 16], [X - 5, Y - 5], [X - 14, Y + 5]], 2.5, INK, 0); } }
        dust(c, S.x, S.y, seg(t, .26, .62), 1.2, 0, 7, 2);
        const z = t - .5; if (z > 0 && z < .4) { const k = z / .4, X = S.x - 8, Y = S.y - S.hy; pow(c, X, Y, 86 * out(k), 54 * out(k), 9, .2, 11 * (1 - k), GOLD); } if (z > 0 && z < .55) word(c, '콕!', S.x + 72, S.y - S.hy - 28, 50, GOLD, .12, back(seg(z, 0, .12)) * (1 - seg(z, .42, .55)));
        // 우수수 댓잎
        if (t > .5) for (let i = 0; i < 16; i++) { const T = .5 + h01(i) * 1.5, k = (t - T) / 1.25; if (k <= 0 || k >= 1) continue; this.leaf(c, S.x + (h01(i + 30) - .5) * 210 + sin(k * 9 + i) * 20, S.y - h * 2.05 + (h * 2.05 + 6 + 18 * h01(i + 5)) * k, 1.15 * (1 - seg(k, .88, 1)), sin(k * 9 + i) * .9 + i, i); }
        if (q.stuck && z > .4) sweat(c, S.x - h * .72, S.y - h * 1.02, (t * 2.4) % 1, -1);
        const pop = t - 2.2; if (pop > 0 && pop < .4) word(c, '뽁!', S.x - 14, S.y - S.hy - 34, 46, '#fff', -.12, back(seg(pop, 0, .1)) * (1 - seg(pop, .3, .4)));
        if (t > 2.7) { dust(c, b.x, b.y, seg(t, 2.7, 3.1), 1.3, 0, 7, 7); const g = min(seg(t, 2.72, 2.8), 1 - seg(t, 3.1, 3.2)); dizzy(c, b.x, b.y - h * 1.08, 34, t, 3, g); this.leaf(c, b.x + 22, b.y - h * .98, 1.5 * g, -.5 + .2 * sin(t * 8), 0); }
        oops(c, t, e, 'kuroda'); },
    },
    beats: [
      { from: 0, to: 1.4, name: '예고', look: '검은 부채가 다섯 칸 펴지는 동안 대장이 발을 쿵쿵 번갈아 구르고, 등 뒤로 접은 종이 같은 거대한 금빛 뿔이 한 칸씩 커진다. 마지막에 몸을 뒤로 젖힌다.', sound: '발 구르는 "쿵, 쿵, 쿵"', shake: 1 },
      { from: 1.4, to: 1.92, name: '터짐', look: '금빛 뿔 기운이 앞으로 눕고, 대장이 길을 따라 여섯 칸을 0.5초 만에 돌진한다. 뒤에 검고 붉은 세모 잔상이 따라온다.', sound: '"두두두두!"', shake: 6 },
      { from: 1.92, to: 2.2, name: '쾅', look: '멈춘 자리에서 세모 종이 조각과 흙먼지가 튀고, 부딪힌 유닛 둘레에 각진 별이 뜬다. 무거운 뿔 때문에 고개가 끄덕 숙여진다.', sound: '"쿠웅!"', shake: 8 },
      { from: 2.2, to: 2.6, name: '여운', look: '바닥의 검붉은 지그재그 자국이 가늘어지며 사라진다.', sound: '흙먼지 가라앉는 소리', shake: 0 },
      { from: 0, to: 3.2, name: '북으로 끊으면', look: '달려 나가는 순간 길 옆에서 굵은 대나무가 쑥 솟아 뿔이 콕 박힌다. 몸이 대롱대롱 매달려 발만 뱅글뱅글 돌고 댓잎이 우수수 떨어진다. 뽁 빠지면서 뒤로 한 바퀴 굴러 제자리에 주저앉는다. 머리에는 댓잎 하나.', sound: '"쑥!" → "콕!" → "버둥버둥" → "뽁!"', shake: 5 },
    ],
    parts: ['큰 실루엣', '붓획 띠', '툰 연기', '파편', '바닥 고리', '화면 반응'],
    three: '금빛 뿔은 면이 각진 뿔 모양 BufferGeometry(면 16개)를 좌우로 두 번 쓰고, flatShading을 켠 MeshToonMaterial로 접은 종이처럼 보이게 한다. 예고 때는 장수 뒤에서 scale을 다섯 단계로 키우고, 돌진할 때는 90도 눕혀 장수 앞에 붙인다. 바닥 자국은 길을 따라 만든 지그재그 띠 하나를 바닥보다 0.02 위에 놓고 setDrawRange로 늘린 뒤 scale로 가늘게 한다. 흙먼지와 종이 조각은 IcosahedronGeometry(detail 0) InstancedMesh 하나로 24개까지 그린다. 실패 장면의 대나무는 CylinderGeometry 6마디를 그룹으로 이어 마디마다 rotation.z를 조금씩 주면 휘고, 장수는 뿔 높이에 만든 빈 Group에 넣어 그 축으로 흔든다.',
  };

  // =====================================================================
  // 5. 가토 「호랑이 부르기」
  const OR = '#F79A2C', OR2 = '#D9701F', CR = '#FFF1D2';
  // 그림 둘레에 흰 종이 테를 두른 '오려 낸 종이 호랑이'와, 병풍에 남는 빈자리(그림자 모양). 그림마다 한 번만 만들어 둔다
  const made = new WeakMap(), cutout = im => { let S = made.get(im); if (S) return S; const pad = 16, W = im.naturalWidth + pad * 2, H = im.naturalHeight + pad * 2, mk = () => { const v = document.createElement('canvas'); v.width = W; v.height = H; return v; };
    const tint = col => { const v = mk(), x = v.getContext('2d'); x.drawImage(im, pad, pad); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, W, H); return v; }, grow = (x, v, r) => { for (let i = 0; i < 16; i++) x.drawImage(v, cos(i * TAU / 16) * r, sin(i * TAU / 16) * r); }, ink1 = tint(INK), white = tint(CREAM);
    const cv = mk(), a = cv.getContext('2d'); grow(a, ink1, 13); grow(a, white, 9); a.drawImage(im, pad, pad); const hole = mk(), b = hole.getContext('2d'); grow(b, ink1, 6); b.drawImage(white, 0, 0); S = { cv, hole, pad }; made.set(im, S); return S; };
  // 민화풍 호랑이. 오른쪽을 본다. 발밑이 (0,0), 키는 약 100. run: 달리는 박자, roar: 입 벌림, love: 눈이 반짝
  const tiger = (c, e, x, y, s, { flip = 1, rot = 0, run = 0, amp = 1, roar = 0, love = 0, sx = 1, sy = 1, tongue = 0 } = {}) => at(c, x, y, rot, s * flip * sx, s * sy, () => {
    const im = e && e.img && e.img.tiger; if (ok(im)) { const h = 112, w = h * im.naturalWidth / im.naturalHeight; c.rotate(-.1 * sin(run) * amp); const S = cutout(im); c.drawImage(S.cv, -w / 2 - S.pad * w / im.naturalWidth, -h - S.pad * w / im.naturalWidth, S.cv.width * w / im.naturalWidth, S.cv.height * w / im.naturalWidth); if (tongue > 0) { c.beginPath(); c.moveTo(w * .285, -h * .43); c.quadraticCurveTo(w * .4, -h * .36, w * (.36 + .16 * tongue), -h * (.43 + .3 * tongue)); ink(c, 21); ink(c, 14, PINK); } return; }
    const S = sin(run) * amp, C = cos(run) * amp, bob = -5 * abs(C) * amp; c.translate(0, bob); c.rotate(-.09 * S);
    // 꼬리: 말려 올라간 긴 꼬리
    const tw = 9 * sin(run * .7 + 1); c.beginPath(); c.moveTo(-54, -52); c.bezierCurveTo(-92, -44, -104 + tw, -78, -84 + tw, -98); c.bezierCurveTo(-72 + tw, -112, -56 + tw, -100, -66 + tw, -90); ink(c, 19); ink(c, 12, OR); c.save(); c.setLineDash([5, 17]); c.lineCap = 'butt'; c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.restore();
    const leg = (hx, hy, a, far, L = 34) => { const fx = hx + sin(a) * L, fy = min(hy + cos(a) * L, -7 - bob); c.beginPath(); c.moveTo(hx, hy); c.lineTo(fx, fy); ink(c, 27); ink(c, 20, far ? OR2 : OR); oval(c, fx + 5, fy + 1, 15, 9.5, far ? CSHADE : CR, 3.5); c.beginPath(); c.moveTo(fx + 7, fy + 3); c.lineTo(fx + 8, fy + 8); c.moveTo(fx + 13, fy + 1); c.lineTo(fx + 15, fy + 6); ink(c, 2.2); };
    leg(-34, -40, -.95 * S - .1, 1); leg(30, -40, .95 * C + .1, 1);
    // 몸통
    c.beginPath(); c.moveTo(-60, -56); c.bezierCurveTo(-58, -92, -16, -84, 8, -84); c.bezierCurveTo(44, -88, 56, -62, 46, -40); c.bezierCurveTo(30, -22, -34, -20, -52, -34); c.closePath(); c.fillStyle = OR; c.fill(); c.save(); c.clip(); oval(c, -4, -24, 58, 17, CR, 0); for (const [a, l] of [[-46, 24], [-28, 30], [-10, 27], [8, 30]]) poly(c, [[a - 6, -94], [a + 7, -94], [a + 1, -90 + l + 14]], INK, 0); for (const a of [-40, -20, 2]) poly(c, [[a - 4, -22], [a + 4, -22], [a + 5, -44]], INK, 0); c.restore(); c.beginPath(); c.moveTo(-60, -56); c.bezierCurveTo(-58, -92, -16, -84, 8, -84); c.bezierCurveTo(44, -88, 56, -62, 46, -40); c.bezierCurveTo(30, -22, -34, -20, -52, -34); c.closePath(); ink(c, 3.8);
    leg(-46, -40, -.95 * S + .25, 0); leg(42, -38, .95 * C - .2, 0);
    // 큰 머리
    c.save(); c.translate(52, -76); c.rotate(.07 * S - roar * .12); for (const [a, b] of [[-22, -29], [20, -31]]) { oval(c, a, b, 13, 12, OR, 3.8); oval(c, a, b + 1, 6.5, 6, PINK, 0); }
    oval(c, 0, 0, 40, 35, OR, 3.8); c.save(); c.beginPath(); c.ellipse(0, 0, 38, 33, 0, 0, TAU); c.clip(); for (const a of [-11, 0, 11]) poly(c, [[a - 4, -36], [a + 4, -36], [a * .8, -17]], INK, 0); for (const d of [-1, 1]) for (const b of [-6, 6, 17]) poly(c, [[d * 41, b - 5], [d * 41, b + 5], [d * 25, b + 1]], INK, 0); oval(c, 5, 24, 30, 19, CR, 0); c.restore();
    // 서로 다른 데를 보는 동그란 눈
    for (const [a, px, py] of [[-12, 3.5, 2.5], [18, -1.5, -2]]) { oval(c, a, -4, 12.5, 12.5, '#FFF27A', 3.2); oval(c, a + (love ? 1 : px), -4 + (love ? -1 : py), love ? 8 : 5.4, love ? 8.5 : 5.4, INK, 0); oval(c, a + (love ? 4 : px + 2), -4 + (love ? -5 : py - 2.4), love ? 3.4 : 1.8, love ? 3.4 : 1.8, '#fff', 0); }
    for (const [a, r] of [[-14, -.25], [19, .2]]) oval(c, a, -21, 7, 3, INK, 0, r);
    // 코와 입, 수염
    const jaw = 5 + 17 * roar; if (roar > .05) { c.beginPath(); c.moveTo(-14, 14); c.quadraticCurveTo(5, 18, 26, 13); c.quadraticCurveTo(26, 16 + jaw * 1.2, 6, 17 + jaw * 1.2); c.quadraticCurveTo(-13, 17 + jaw, -14, 14); c.fillStyle = '#7A1C2B'; c.fill(); ink(c, 3.4); oval(c, 7, 13 + jaw, 11, 4 + roar * 3, PINK, 0); for (const a of [-6, 17]) poly(c, [[a - 4, 15.5], [a + 4, 15.5], [a, 24]], '#fff', 1.6); } else { c.beginPath(); c.moveTo(-15, 13); c.quadraticCurveTo(-5, 26, 6, 15); c.quadraticCurveTo(17, 26, 27, 12); ink(c, 3.6); }
    if (tongue > 0) { c.beginPath(); c.moveTo(16, 16); c.quadraticCurveTo(40, 26, 30 + 30 * tongue, 8 - 34 * tongue); ink(c, 18); ink(c, 12, PINK); }
    poly(c, [[-3, 5], [15, 5], [6, 14]], '#E0566A', 3); c.beginPath(); for (const [a, b, X, Y] of [[-14, 14, -34, 10], [-14, 18, -33, 21], [26, 13, 48, 8], [26, 17, 48, 20]]) { c.moveTo(a, b); c.lineTo(X, Y); } ink(c, 2.4); c.restore();
  });
  // 병풍. w: 다섯 쪽이 펴진 정도, eyes: 눈빛, hole: 호랑이가 뚫고 나온 구멍
  const screen = (c, x, y, h, w, { eyes = 0, hole = 0, im = null, wake = 0, t = 0 } = {}) => { const n = 5, pw = 36; let X = x - w.reduce((s, v) => s + max(v, .12), 0) * pw / 2; const x0 = X, J = []; for (let i = 0; i < n; i++) { const d = max(w[i], .12) * pw, a = i % 2 ? 10 : 0, b = i % 2 ? 0 : 10; J.push([X, X + d, a, b]); X += d; }
    const quad = ([p, q, a, b], u, v) => [[p, y + a - h * u], [q, y + b - h * u], [q, y + b - h * v], [p, y + a - h * v]], m = (x0 + X) / 2, W = X - x0;
    J.forEach((j, i) => { poly(c, quad(j, 1, 0), i % 2 ? '#EFCB7C' : '#FCE3A2', 0); poly(c, [[j[0], y + j[2] - h * .26], [(j[0] + j[1]) / 2, y + (j[2] + j[3]) / 2 - h * (.34 + .07 * (i % 3))], [j[1], y + j[3] - h * .26], [j[1], y + j[3]], [j[0], y + j[2]]], i % 2 ? '#4F8F8B' : '#6BB0A6', 0); });
    const pic = ok(im); if (pic && W > pw * 1.5) { c.save(); c.beginPath(); J.forEach(j => quad(j, .94, .06).forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.clip(); const S = cutout(im), TW = pw * 4.3, k = TW / im.naturalWidth, yy = y - h * .47; at(c, m, yy, wake ? sin(t * 40) * .035 * wake : 0, 1 + .06 * wake, 1 + .06 * wake, () => { if (hole > 0) c.drawImage(S.hole, -S.hole.width * k / 2, -S.hole.height * k / 2, S.hole.width * k, S.hole.height * k); else c.drawImage(im, -TW / 2, -im.naturalHeight * k / 2, TW, im.naturalHeight * k); }); c.restore(); }
    c.save(); c.globalAlpha *= .16; J.forEach((j, i) => { if (i % 2) poly(c, quad(j, 1, 0), '#8A5A1C', 0); }); c.restore();
    J.forEach(j => { poly(c, quad(j, 1, .93), RED, 0); poly(c, quad(j, .07, 0), RED, 0); poly(c, quad(j, 1, 0), null, 3.6); });
    if (!pic) { if (hole > 0) { star(c, m, y - h * .5, 48 * hole, 32 * hole, 9, .2, INK); star(c, m, y - h * .5, 38 * hole, 25 * hole, 9, .2, CREAM, 0); } else if (eyes > 0) for (const s of [-1, 1]) { oval(c, m + s * 19, y - h * .54, 14 * eyes, 14 * eyes, '#FFF27A', 3); oval(c, m + s * 19 + 2, y - h * .54 + 1, 5 * eyes, 6 * eyes, INK, 0); } }
    else if (eyes > 0 && !hole) for (const [a, b] of [[.225, -.19], [.36, -.215]]) star(c, m + a * pw * 4.3, y - h * .47 + b * pw * 4.3 * .625, 19 * eyes, 6.5 * eyes, 4, .2 + t * 3, '#FFF27A', 2.8); };
  const TFAN = c => ({ id: 'kato', a: '#4A78C8', b: '#35589C', rim: CREAM, mark: () => { for (const [x, y, r] of [[0, 4, 9], [-11, -7, 4.6], [0, -11, 4.6], [11, -7, 4.6]]) oval(c, x, y, r, r * .85, GOLD, 2.5); } });
  const paw = (c, x, y, s, a) => { c.save(); c.globalAlpha *= a; for (const [X, Y, r] of [[0, 0, 8], [9, -8, 3.8], [12, 0, 3.8], [9, 8, 3.8]]) { c.beginPath(); c.ellipse(x + X * s, y + Y * s * .62, r * s, r * s * .7, 0, 0, TAU); c.fillStyle = '#7A3E1C'; c.fill(); } c.restore(); };
  const roarFan = (c, x, y, k, s = 1) => { if (k <= 0 || k >= 1) return; const r0 = (30 + 90 * out(k)) * s, w = 20 * (1 - k * .6) * s, n = 6; c.save(); c.globalAlpha *= 1 - seg(k, .7, 1); for (let i = 0; i < n; i++) { const a = -.85 + i * 1.7 / n, b = a + 1.7 / n, z = i % 2 ? .92 : 1.04, q = i % 2 ? 1.04 : .92, P = (g, r) => [x + cos(g) * r, y + sin(g) * r * .72]; poly(c, [P(a, r0 * z), P(a, (r0 + w) * z), P(b, (r0 + w) * q), P(b, r0 * q)], i % 2 ? RED : GOLD, 3); } c.restore(); };
  const den = e => { const b = boss(e); return [max(b.x - 98, 98), b.y - 14]; }; // 병풍 자리
  const kato = {
    id: 'kato', name: '호랑이 부르기', owner: '가토 기요마사', pre: 1.4, dur: 3.4,
    from(e) { return den(e); },
    run(t, e, L) { const f = this.from(e), k0 = min(1, K(e) + 1.6 / len(e)); if (t < 1.72) { const k = seg(t, 1.4, 1.72), p = pt(L, k0), a = [f[0], f[1] - 34]; return { x: lerp(a[0], p[0], k), y: lerp(a[1], p[1], k) - 74 * sin(k * PI), k: k0, jump: k }; } const g = seg(t, 1.72, 2.95), k = lerp(k0, 1, g ** .9), p = pt(L, k); return { x: p[0], y: p[1], k, jump: 1, g }; },
    under(c, t, e) { const f = this.from(e), b = boss(e); if (t < 2.15) { const fold1 = 1 - inn(seg(t, 1.85, 2.15)), w = OPEN(t).map(v => v * fold1); screen(c, f[0], f[1], b.h * 1.42 * (t > 1.4 ? 1 + boing(t - 1.4, 24, 7) * .08 : 1), w, { im: e.img && e.img.tiger, t, wake: seg(t, .95, 1.35), eyes: t < 1.4 ? back(seg(t, .85, 1.05)) * ((t > 1.14 && t < 1.2) ? .25 : 1) : 0, hole: t >= 1.4 ? 1 : 0 }); }
      if (t > 1.4) for (const L of lanes(e)) { const r = this.run(t, e, L); if (r.jump >= 1) { const k0 = min(1, K(e) + 1.6 / len(e)); for (let i = 0; i < 16; i++) { const k = k0 + i * .042; if (k > r.k - .02) break; const age = (r.k - k) * 2.1, a = 1 - seg(age, .75, 1.25) - seg(t, 3.0, 3.35); if (a <= 0) continue; const p = pt(L, k), g = tan(L, k), s = i % 2 ? 11 : -11; paw(c, p[0] - g[1] * s, p[1] + g[0] * s, 1.15, min(a, 1) * .85); } } if (t < 3.05) shadow(c, r.x, r.jump < 1 ? lerp(b.y, pt(L, r.k)[1], r.jump) : r.y, 52); } },
    over(c, t, e) { const f = this.from(e), b = boss(e); if (t < 1.4) { tele(c, t, e, TFAN(c)); return; }
      const z = seg(t, 1.4, 1.85); if (z > 0 && z < 1) for (let i = 0; i < 9; i++) { const a = i * TAU / 9, d = 24 + 74 * out(z); fold(c, f[0] + cos(a) * d, f[1] - b.h * .7 + sin(a) * d * .8 + 34 * z * z, 15 * (1 - z), a + z * 5, i % 2 ? '#FBE6B4' : RED, i % 2 ? '#E9C98A' : DRED); }
      for (const L of lanes(e)) { const r = this.run(t, e, L), run = (t - 1.72) * 17, end = seg(t, 2.98, 3.4);
        if (end > 0) { // 문 앞에서 종이로 접혀 팔랑 사라진다
          for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .3, d = 14 + 60 * out(end); fold(c, r.x + cos(a) * d - 10, r.y - 44 + sin(a) * d * .8 + 26 * end * end, 19 * (1 - end), a + end * 4, i % 2 ? OR : CR, i % 2 ? OR2 : CSHADE); } if (end < .3) tiger(c, e, r.x, r.y, 1.05, { sx: 1 - end * 3.2, roar: 1 }); continue; }
        const roar = max(0, sin(seg(t, 1.42, 1.8) * PI), sin(seg(t, 1.95, 2.35) * PI), sin(seg(t, 2.5, 2.9) * PI)), big = 1.05 + .28 * sin(r.jump * PI) * (r.jump < 1 ? 1 : 0);
        for (const T of [1.55, 2.05, 2.6]) { const q = this.run(T, e, L), k = seg(t, T, T + .42); roarFan(c, lerp(q.x, r.x, .8) + 74, lerp(q.y, r.y, .8) - 66, k, 1); }
        if (r.jump >= 1) dust(c, r.x - 58, r.y, .15 + .7 * ((t * 6) % 1), 1, -1, 4, Math.floor(t * 6));
        tiger(c, e, r.x, r.y, big, { run: r.jump < 1 ? .9 : run, rot: r.jump < 1 ? lerp(-.35, .22, r.jump) : 0, roar: roar > .1 ? roar : 0, sx: r.jump < 1 ? 1.1 : 1 });
        // 지나간 자리의 유닛은 덜덜
        for (const v of e.units) { const k = kOf(e, v), hit = r.jump >= 1 && r.k > k - .05 && k > K(e) - .02, near = abs(v.y - pt(L, k)[1]) < 130, ago = (r.k - k); if (!hit || !near || ago > .42) continue; const s = e.calm ? 0 : sin(t * 55) * 2.5; for (const d of [-1, 1]) line(c, [0, 1, 2, 3].map(i => [v.x + d * (v.h * .52 + (i % 2 ? 9 : 0)) + s, v.y - v.h * (.2 + i * .2)]), 3.5, '#fff', 2.5); sweat(c, v.x, v.y - v.h * .8, (t * 2 + .1) % 1, 1, 2); } }
      tele(c, t, e, TFAN(c)); },
    hold: null,
    fail: {
      dur: 3.5, ownsBoss: true,
      path(t, e) { const b = boss(e), k0 = K(e), far = max(min(k0, .07), k0 - 7.5 / len(e)), n = len(e), A = k => along(e, k); // 가토
        let kk, dir = 1, run = 0; if (t < .95) kk = k0; else if (t < 1.75) { kk = lerp(k0, far, seg(t, .95, 1.75)); dir = -1; run = 1; } else if (t < 1.93) { kk = far; dir = t < 1.84 ? -1 : 1; } else if (t < 2.6) { kk = lerp(far, k0, seg(t, 1.93, 2.6)); run = 1; } else kk = k0;
        const g = A(kk), ju = t > .72 && t < .95 ? sin(seg(t, .72, .95) * PI) * 46 : 0;
        // 호랑이: 병풍에서 나와 가토를 뛰어넘고, 돌아서서, 쫓아간다
        const s = [den(e)[0], b.y - 40], R = b.x + 136; let T; if (t < .42) { const k = seg(t, .08, .42); T = { x: lerp(s[0], R, k), y: lerp(s[1], b.y, k) - 118 * sin(k * PI), dir: 1, air: 1, show: t > .08 }; } else if (t < .98) T = { x: R + 8 * sin(seg(t, .42, .55) * PI), y: b.y, dir: t < .56 ? 1 : -1, look: t > .56, show: 1 };
        else if (t < 1.75) { const k = seg(t, .98, 1.75), p = A(lerp(k0, far, k)); T = { x: p[0] + lerp(136, 112, k), y: p[1], dir: -1, run: 1, show: 1 }; } else if (t < 1.97) { const k = seg(t, 1.75, 1.97), p = A(far); T = { x: p[0] + lerp(112, -112, k), y: p[1] - 66 * sin(k * PI), dir: k < .6 ? -1 : 1, air: 1, show: 1 }; } else if (t < 2.62) { const p = A(lerp(far, k0, seg(t, 1.95, 2.62))); T = { x: p[0] - lerp(112, 104, seg(t, 1.95, 2.62)), y: p[1], dir: 1, run: 1, show: 1 }; } else T = { x: b.x - 104, y: b.y, dir: 1, lick: seg(t, 2.66, 2.96) * (1 - seg(t, 3.06, 3.16)), show: t < 3.2 };
        return { x: g[0], y: g[1] - ju, gy: g[1], dir, run, ju, T }; },
      under(c, t, e) { const b = boss(e), p = this.path(t, e), T = p.T, f = den(e); if (t < .85) { const k = 1 - inn(seg(t, .5, .85)); screen(c, f[0], f[1], b.h * 1.42, FULL.map(() => k), { im: e.img && e.img.tiger, t, eyes: t < .08 ? 1 : 0, hole: t >= .08 ? 1 : 0 }); } if (T.show) shadow(c, T.x, T.air ? b.y : T.y, 50); shadow(c, p.x, p.gy, b.h * .36);
        if (t > 1) for (let i = 0; i < 14; i++) { const k0 = K(e), far = max(min(k0, .07), k0 - 7.5 / len(e)), g = 1 - i / 13, at0 = lerp(1.75, .98, g), a = t > at0 + .1 ? 1 - seg(t, at0 + .9, at0 + 1.4) : 0; if (a <= 0) continue; const q = along(e, lerp(far, k0, g)); at(c, q[0] + 60, q[1] + (i % 2 ? 9 : -7), 0, -1, 1, () => paw(c, 0, 0, 1, a * .8)); } },
      over(c, t, e) { const b = boss(e), h = b.h, p = this.path(t, e), T = p.T, run = t * 19;
        const kid = () => { const freeze = seg(t, .3, .72), J = p.ju > 0; let o = { sx: p.dir }; if (t < .72) o = { sx: 1 - .05 * freeze, sy: 1 + .03 * freeze + (freeze > .5 && !e.calm ? sin(t * 70) * .015 : 0) }; else if (J) o = { sx: .84, sy: 1.22 }; else if (p.run) o = { sx: p.dir * 1.04, sy: .96, rot: p.dir * .2 + .06 * sin(t * 30) }; else if (t > 1.7 && t < 1.95) o = { sx: p.dir * .9, sy: 1.05, rot: -p.dir * .3 }; else if (t > 2.6) { const L = T.lick || 0; o = { sx: 1, sy: 1 + L * .07, rot: .17 * L + boing(t - 2.6, 14, 6) * .15 }; }
          man(c, e, 'kato', p.x, p.y - (p.run ? 13 + 3 * abs(sin(t * 28)) : 0), o); if (p.run) feet(c, p.x, p.gy + 4, 23, t, p.dir); };
        const cat = () => { if (!T.show) return; const pop = t > 3.1 ? 1 - seg(t, 3.12, 3.2) : 1; tiger(c, e, T.x, T.y, 1.02, { flip: T.dir, run: T.run ? run : T.air ? .9 : T.look ? sin(t * 9) * .3 : 0, amp: T.look ? .5 : 1, rot: T.air ? T.dir * .1 : T.run ? 0 : T.look ? -.05 * sin(t * 18) : 0, roar: T.run || T.look ? .55 : 0, love: t > .56 ? 1 : 0, sx: pop, sy: T.look ? 1 - .06 * abs(sin(t * 14)) : 1, tongue: T.lick || 0 }); };
        if (t < 2.6) { cat(); kid(); } else { kid(); cat(); }
        if (T.run) dust(c, T.x - T.dir * 54, T.y, .15 + .7 * ((t * 6) % 1), 1, -T.dir, 4, Math.floor(t * 6)); if (p.run) { dust(c, p.x - p.dir * 26, p.gy, .15 + .7 * ((t * 8) % 1), .8, -p.dir, 3, Math.floor(t * 8)); sweat(c, p.x - p.dir * 10, p.y - h * .92, (t * 3) % 1, -p.dir); }
        const s = seg(t, .08, .5); if (s > 0 && s < 1) { const f = den(e); for (let i = 0; i < 7; i++) { const a = i * TAU / 7, d = 20 + 60 * out(s); fold(c, f[0] + cos(a) * d, f[1] - h * .7 + sin(a) * d * .8, 14 * (1 - s), a + s * 5, i % 2 ? '#FBE6B4' : RED, i % 2 ? '#E9C98A' : DRED); } }
        // 호랑이의 하트, 가토의 느낌표
        if (t > .6 && t < 2.6) for (let i = 0; i < 4; i++) { const k = ((t - .6) * 1.5 + i / 4) % 1; if (t - .6 < k / 1.5) continue; heart(c, T.x + T.dir * (34 - 40 * k * (T.run ? 1 : .2)) + sin(k * 6 + i) * 9, T.y - 118 - 40 * k, (1.25 - k * .7) * (i % 2 ? 1 : .8), sin(k * 7) * .3); }
        if (t > .7 && t < 1.15) bang(c, p.x + 4, p.y - h - 12, 1.15 * back(seg(t, .7, .8)) * (1 - seg(t, 1.05, 1.15)), sin(t * 60) * .08, '#fff');
        if (T.lick > 0) { heart(c, b.x + 4, b.y - h * 1.12 - 16 * T.lick, 2.1 * T.lick, .1 * sin(t * 12)); word(c, '날름~', b.x + h * .8, b.y - h * .92, 38, PINK, .1, back(T.lick)); }
        const e1 = seg(t, 3.12, 3.5); if (e1 > 0 && e1 < 1) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .3, d = 14 + 58 * out(e1); fold(c, b.x - 104 + cos(a) * d, b.y - 48 + sin(a) * d * .8, 18 * (1 - e1), a + e1 * 4, i % 2 ? OR : CR, i % 2 ? OR2 : CSHADE); }
        oops(c, t, e, 'kato'); },
    },
    beats: [
      { from: 0, to: 1.4, name: '예고', look: '파란 부채가 다섯 칸 펴지는 동안 대장 뒤에서 다섯 쪽 금빛 병풍이 한 쪽씩 착착 펼쳐진다. 병풍에는 호랑이가 그려져 있다. 0.85초에 그림 속 호랑이의 두 눈이 번쩍하고, 그림이 들썩들썩 움직이기 시작한다.', sound: '"착, 착, 착" 그리고 낮은 "그르르…"', shake: 0 },
      { from: 1.4, to: 1.72, name: '터짐', look: '그림 속 호랑이가 흰 종이 테를 두른 채 병풍에서 톡 튀어나와 대장 앞으로 뛰어내린다. 병풍에는 호랑이 모양의 빈자리만 하얗게 남는다. 붉은색과 금색 종이 조각이 튄다.', sound: '"어흥!"', shake: 7 },
      { from: 1.72, to: 2.95, name: '질주', look: '호랑이가 길을 따라 성 쪽으로 달린다. 뒤에 발자국이 남고, 앞으로 주름진 부채꼴 포효 고리가 세 번 나간다. 지나간 자리의 유닛 옆에 흰 지그재그 떨림선이 붙는다.', sound: '"다다다다", 포효 세 번', shake: 4 },
      { from: 2.95, to: 3.4, name: '여운', look: '호랑이가 문 앞에서 종이 조각으로 접혀 팔랑팔랑 사라지고 발자국이 옅어진다.', sound: '종이 "바스락"', shake: 0 },
      { from: 0, to: 3.5, name: '북으로 끊으면', look: '튀어나온 호랑이가 대장을 훌쩍 뛰어넘더니 돌아서서 눈을 반짝인다. 같이 놀고 싶은 호랑이가 하트를 날리며 길 왼쪽으로 대장을 쫓고, 대장은 발이 안 보이게 달아났다가 제자리로 돌아온다. 결국 따라잡혀 볼을 날름 핥힌다.', sound: '"어흥? 야옹~" → "다다다다" → "날름~"', shake: 3 },
    ],
    parts: ['큰 실루엣', '파편', '바닥 고리', '툰 연기', '화면 반응'],
    three: '호랑이는 흰 테를 두른 tiger 그림 한 장을 PlaneGeometry(가로 12칸으로 나눔)에 붙인 종이 인형이다. MeshBasicMaterial(alphaTest 0.5)로 그리고, 달릴 때는 rotation.z를 sin으로 흔들어 깡충거리게 한다. 병풍의 빈자리는 같은 그림을 크림색 하나로 칠한 텍스처로 바꿔 끼우면 된다. 병풍은 PlaneGeometry 다섯 장을 경첩처럼 부모와 자식으로 이어 rotation.y를 0에서 ±35도로 펴면 진짜 접이식이 된다. 포효 고리는 RingGeometry(thetaSegments 6, 부채꼴 각도)를 세워 두고 꼭짓점마다 앞뒤로 조금씩 밀어 주름을 만든 뒤 scale을 키운다. 발자국은 바닥에 눕힌 작은 PlaneGeometry InstancedMesh 16개를 길 간격마다 놓고 instanceColor로 옅게 한다. 실패 장면은 같은 호랑이 Group의 scale.x만 -1로 뒤집고 길 값을 거꾸로 움직이면 된다.',
  };

  // =====================================================================
  // 6. 히데요시 「황금 부채」: 부채 위에 뜬 접힌 금종이 다섯 장이 하나씩 내려와 병사가 된다
  const cloud = (c, x, y, s) => at(c, x, y, 0, s, s, () => { c.beginPath(); c.moveTo(-24, 8); c.arc(-14, 1, 9, PI * .8, PI * 1.6); c.arc(0, -5, 11, PI * 1.1, PI * 1.9); c.arc(14, 1, 9, PI * 1.4, PI * .2); c.closePath(); c.fillStyle = CREAM; c.fill(); ink(c, 3); });
  const GFAN = c => ({ a: GOLD, b: '#F2B11F', rim: RED, wood: DRED, mark: () => { cloud(c, -15, 3, .52); cloud(c, 14, -5, .6); } });
  const goldFan = (c, e, x, y, r, w, rot = 0, lw = 4.5) => { const im = e.img && e.img.fan; if (ok(im)) { const tot = w.reduce((s, v) => s + max(v, .05), 0) * .54, W = r * 1.95, H = W * im.naturalHeight / im.naturalWidth; at(c, x, y, rot, 1, 1, () => { if (tot < 2.6) { const g = tot / 2; c.beginPath(); c.moveTo(0, 14); c.arc(0, 0, r * 2, -PI / 2 - g, -PI / 2 + g); c.closePath(); c.save(); c.clip(); c.drawImage(im, -W / 2, -H * .92, W, H); c.restore(); for (const s of [-1, 1]) line(c, [[sin(s * g) * r * .1, -cos(g) * r * .1], [sin(s * g) * r * .95, -cos(g) * r * .95]], 2, INK, 1); } else c.drawImage(im, -W / 2, -H * .92, W, H); }); return; } fan(c, x, y, r, w, { ...GFAN(c), rot, lw, span: 2.5 }); };
  const SPAWN = [1.4, 1.9, 2.4, 2.9, 3.4], SPOT = [[2.5, 14], [-2.5, 14], [3.9, -14], [-3.9, -12], [5.3, 12]], FR = 150;
  const spawnKs = e => SPOT.map(([d]) => { const k = K(e) + d / len(e); return k < .03 ? cl(K(e) + (6.7 + d * .35) / len(e), .03, .97) : cl(k, .03, .97); });
  const spots = e => spawnKs(e).map((k, i) => { const p = along(e, k); return [p[0], p[1] + SPOT[i][1]]; });
  const hoverAt = (e, i, t) => { const b = boss(e), a = -PI / 2 + (i - 2) * .4, r = FR + 30; return [b.x - 4 + cos(a) * r, max(b.y - b.h * .3 + sin(a) * r, 30 + abs(i - 2) * 10) + 5 * sin(t * 4 + i * 1.3)]; };
  // 접힌 금종이 한 장(붉은 봉인)
  const packet = (c, x, y, s, r = 0) => at(c, x, y, r, s, s, () => { const Q = [[0, -24], [24, 0], [0, 24], [-24, 0]], O = [[0, -33], [33, 0], [0, 33], [-33, 0]]; poly(c, O, CREAM, 3.4); poly(c, Q, GOLD, 0); poly(c, [Q[0], Q[1], [0, 4]], LGOLD, 0); poly(c, [Q[2], Q[3], [0, 4]], DGOLD, 0); poly(c, Q, null, 3.8 / max(s, .5)); line(c, [Q[3], [0, 4], Q[1]], 2.4, INK, 0); poly(c, [[0, -4], [8, 4], [0, 12], [-8, 4]], RED, 2.6); });
  // 종이가 네 갈래로 활짝 펴지고 종이 병사가 뿅 일어선다. z: 땅에 닿은 뒤 지난 시간, life: 머무는 시간
  const paperMan = (c, e, x, y, z, life) => { if (z <= 0 || z >= life) return; const o = back(seg(z, 0, .14)), up = seg(z, .08, .24), f = 1 - seg(z, life - .16, life), S = 1.12; c.save(); c.globalAlpha *= f;
    for (let j = 0; j < 4; j++) at(c, x, y, 0, S, S * .46, () => at(c, 0, 0, j * PI / 2 + PI / 4, 1, 1, () => poly(c, [[14, -22], [14, 22], [14 + 32 * o, 0]], j % 2 ? GOLD : LGOLD, 3.5))); at(c, x, y, 0, S, S * .46, () => at(c, 0, 0, PI / 4, 1, 1, () => poly(c, [[-17, -17], [17, -17], [17, 17], [-17, 17]], RED, 3.5)));
    if (up > 0) { const hop = 30 * sin(seg(z, .08, .34) * PI), sq = boing(z - .34, 26, 9) * .25, g = back(up) * (1 - sq); at(c, x, y - hop, 0, S * (1 + (1 - up) * .5 + sq), S * g, () => { const im = e.img && e.img.spear; if (ok(im)) { const q = cutout(im), k = 58 / im.naturalHeight; c.drawImage(q.cv, -q.cv.width * k / 2, -58 - q.pad * k, q.cv.width * k, q.cv.height * k); return; } line(c, [[19, -2], [24, -66]], 3.5, '#8A4A2C', 2.2); poly(c, [[24, -84], [17, -65], [31, -65]], '#DCE5F6', 3); poly(c, [[-15, 0], [15, 0], [11, -28], [-11, -28]], RED, 0); poly(c, [[2, 0], [15, 0], [11, -28], [2, -28]], DRED, 0); poly(c, [[-15, 0], [15, 0], [11, -28], [-11, -28]], null, 3.4); poly(c, [[-13, -26], [13, -26], [13, -42], [-13, -42]], '#FFD9A0', 3.4); oval(c, 2, -33, 2.1, 4, INK, 0); oval(c, 9, -33, 2.1, 4, INK, 0); poly(c, [[-26, -39], [0, -63], [26, -39]], RED, 0); poly(c, [[0, -63], [26, -39], [4, -39]], DRED, 0); poly(c, [[-26, -39], [0, -63], [26, -39]], null, 3.4); }); }
    const q = seg(z, .08, .42); if (q > 0 && q < 1) for (let j = 0; j < 5; j++) { const a = -PI * (j + .5) / 5, d = 40 + 30 * out(q); fold(c, x + cos(a) * d * 1.1, y - 34 + sin(a) * d, 13 * (1 - q), a, LGOLD, GOLD, 2.5); } c.restore(); };
  // 끄떡없음: 네 귀를 감싼 접은 금종이 테두리. 가운데는 비어 있어 적이 그대로 보인다
  const frame = (c, x, y, h, t, left = 9) => { const go = 1 - seg(left, 0, .3); if (go >= 1 || t <= 0) return; const w = h * (h > 80 ? .52 : .56), H = h * .58, m = y - h * .5, s = back(seg(t, 0, .22)) * (1 + go * .35) * (1 + .03 * sin(t * 6)), d = h > 80 ? 10 : 7.5, L = h > 80 ? h * .27 : h * .33, g = Math.floor(t * 5) % 8; c.save(); c.globalAlpha *= 1 - go;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => at(c, x + a * w * s, m + b * H * s, 0, -a * s, -b * s, () => { const lit = g === i; poly(c, [[0, L * .32], [0, L * 1.25], [d, L * 1.12], [d, L * .32 + d * .45]], lit ? '#fff' : DGOLD, 2.4); poly(c, [[L * .32, 0], [L * 1.25, 0], [L * 1.12, d], [L * .32 + d * .45, d]], lit ? '#fff' : LGOLD, 2.4); poly(c, [[0, L * .32], [L * .32, 0], [L * .32 + d * .45, d], [d, L * .32 + d * .45]], lit ? '#fff' : GOLD, 2.4); })); c.restore(); };
  const clog = (c, x, y, s, r) => at(c, x, y, r, s, s, () => { poly(c, [[-11, 0], [-3, 0], [-3, 14], [-12, 14]], '#5A3423', 3); poly(c, [[5, 0], [13, 0], [14, 14], [5, 14]], '#5A3423', 3); poly(c, [[-19, -7], [19, -7], [21, 1], [-19, 1]], GOLD, 3); c.beginPath(); c.moveTo(-10, -7); c.quadraticCurveTo(-1, -23, 13, -7); ink(c, 9); ink(c, 4.5, RED); });
  const NOFAN = [[.455, .22], [1, .2], [1, .7], [.7, .7], [.662, .655], [.655, .6], [.6, .575], [.535, .5], [.47, .4], [.43, .33]];
  const hide = {
    id: 'hide', name: '황금 부채', owner: '도요토미 히데요시', pre: 1.4, dur: 4.0,
    spawnTimes: SPAWN, spawnKs, spawnAt: spots,
    // 부채가 휘둘리는 각도: 터질 때 크게 한 번, 병사가 나올 때마다 살짝
    swing(t) { const u = t - 1.4; let r = u <= 0 ? -.16 * seg(t, 1.2, 1.4) : u < .16 ? lerp(-.16, 1.2, out(u / .16)) : lerp(1.2, 0, io(seg(u, .16, .42))); for (const T of SPAWN.slice(1)) r += .2 * boing(t - T + .03, 15, 5); return r; },
    big(c, t, e) { const b = boss(e), hot = t > 1.16 && t < 1.4, sh = hot && !e.calm ? sin(t * 80) * 2 : 0, w = t < 1.4 ? OPEN(t) : FULL.map(() => 1 - io(seg(t, 3.52, 3.9))); if (t < 3.88) goldFan(c, e, b.x - 4 + sh, b.y - b.h * .3, FR * (hot ? 1.05 : 1), w, this.swing(t)); },
    under(c, t, e) { const b = boss(e), k0 = K(e);
      if (t > 1.4) { const u = t - 1.4, go = out(seg(u, .06, .66)), tail = io(seg(u, .5, 1.2)); if (tail < 1) for (const L of lanes(e)) { ribbon(c, L, lerp(k0, 1, tail), lerp(k0, 1, go), .046, 27, 34, LGOLD, DGOLD, 0, 3.5); ribbon(c, L, lerp(k0, 0, go), lerp(k0, 0, tail), .046, 27, 34, LGOLD, DGOLD, 0, 3.5); } }
      if (t < 1.4 || t > 1.82) this.big(c, t, e); spots(e).forEach((p, i) => { const k = seg(t, SPAWN[i] - .3, SPAWN[i]); if (k > 0 && k < 1) { shadow(c, p[0], p[1], 10 + 20 * k); ring(c, p[0], p[1], 52 - 20 * k, 5, RED, .42); } }); },
    over(c, t, e) { const b = boss(e), k0 = K(e);
      if (t >= 1.4 && t <= 1.82) { const u = t - 1.4, q = seg(u, .0, .34); for (let j = 0; j < 3; j++) { const r = FR + 12 - j * 32, a1 = -PI / 2 + lerp(-.6, 1.75, out(q)), a0 = lerp(-PI / 2 - 1.5, a1 - .1, inn(q)), A = [], B = []; for (let i = 0; i <= 6; i++) { const a = lerp(a0, a1, i / 6), z = 15 * (i / 6) * (1 - q) + .5; A.push([b.x + cos(a) * (r + z), b.y - b.h * .3 + sin(a) * (r + z)]); B.unshift([b.x + cos(a) * (r - z), b.y - b.h * .3 + sin(a) * (r - z)]); } if (q < .95) poly(c, [...A, ...B], j === 1 ? RED : CREAM, 3); } this.big(c, t, e); }
      const P = spots(e), life = i => min(1.0, 4 - SPAWN[i]); [3, 2, 4, 1, 0].forEach(i => paperMan(c, e, P[i][0], P[i][1], t - SPAWN[i] + .02, life(i)));
      // 남은 금종이. 다음 차례는 부르르 떨다가 내려온다
      for (let i = 0; i < 5; i++) { const s = back(seg(t, .1 + i * .25, .28 + i * .25)); if (s <= 0 || t >= SPAWN[i]) continue; const H = hoverAt(e, i, t), k = seg(t, SPAWN[i] - .3, SPAWN[i]), near = seg(t, SPAWN[i] - .5, SPAWN[i] - .3); if (k <= 0) packet(c, H[0], H[1], s * (1 + .22 * near), near && !e.calm ? sin(t * 60) * .16 * near : .08 * sin(t * 3 + i)); else { const q = k * k * (1.6 - .6 * k); packet(c, lerp(H[0], P[i][0], q), lerp(H[1], P[i][1] - 6, q) - 34 * sin(k * PI), 1.22 - .25 * k, k * 6.3); } }
      tele(c, t, e, null, true);
      if (t < 1.4) return; const u = t - 1.4, go = out(seg(u, .06, .66)); for (const v of e.foes) { const k = kOf(e, v), g = k > k0 ? (k - k0) / (1 - k0 || 1) : (k0 - k) / (k0 || 1); if (go < g && !v.big) continue; const z = u - (.06 + .6 * (1 - (1 - min(g, 1)) ** (1 / 3))); if (z <= 0) continue; frame(c, v.x, v.y, v.h, z, 9); for (let j = 0; j < 6; j++) { const q = seg(z, j * .05, .75 + j * .05); if (q <= 0 || q >= 1) continue; star(c, v.x + (h01(j + v.h) - .5) * v.h * 1.1 + sin(q * 7 + j) * 5, v.y - v.h * 1.35 + v.h * 1.25 * q, 9.5 * (1 - q * .6), 4 * (1 - q * .6), 4, q * 6 + j, j % 2 ? '#fff' : GOLD, 2.2); } } },
    hold(c, x, y, h, t, left) { if (t > .7) frame(c, x, y, h, t, left); },
    fail: {
      dur: 3.4, ownsBoss: true,
      pos(t, e) { const k0 = K(e), far = max(min(k0, .08), k0 - 6 / len(e)); if (t < .42) return { k: k0 }; if (t < 1.75) return { k: lerp(k0, far, 1 - (1 - seg(t, .5, 1.75)) ** 2.4), slide: 1, v: 1 - seg(t, .5, 1.75) }; if (t < 2.55) return { k: far, sit: 1 }; return { k: lerp(far, k0, io(seg(t, 2.62, 3.3))), run: t > 2.62 && t < 3.3 ? 1 : 0 }; },
      under(c, t, e) { const b = boss(e), P = this.pos(t, e), p = along(e, P.k), k0 = K(e), f = 1 - seg(t, 2.0, 2.6); if (t > .5 && f > 0 && P.k < k0) for (const s of [-7, 8]) { const Q = []; for (let i = 0; i <= 8; i++) { const q = along(e, lerp(P.k, k0, i / 8)); Q.push([q[0], q[1] + s + (i % 2 ? 2 : -2)]); } line(c, Q, 6 * f, '#B07A3A', 1.6 * f); } shadow(c, p[0], p[1], b.h * .42); },
      over(c, t, e) { const b = boss(e), h = b.h, P = this.pos(t, e), p = along(e, P.k), k0 = K(e);
        // 아직 안 나온 금종이는 팔랑팔랑 흩어진다. e.cutT(끊긴 때)를 주면 남은 장수만큼만 그린다
        SPAWN.forEach((T, i) => { if (T <= (e.cutT || 0)) return; const H = hoverAt(e, i, 0), k = seg(t, .05 + i * .05, 1.35 + i * .12); if (k >= 1) return; c.save(); c.globalAlpha *= 1 - seg(k, .8, 1); packet(c, H[0] + (i - 2) * 46 * k + 26 * sin(k * 9 + i), H[1] + 190 * k * k - 26 * sin(min(k * 3, 1) * PI), 1 - .3 * k, sin(k * 9 + i) * .9 + k * 2); c.restore(); });
        // 부채: 휘두르다 손에서 빠져 꼬리 달린 연처럼 빙글빙글 날아간다
        const fl = seg(t, .3, 2.3); if (t < .3) goldFan(c, e, b.x + 4, b.y - h * .42, FR, FULL, lerp(0, 1.1, inn(t / .3)) - .9 * sin(seg(t, 0, .2) * PI)); else if (fl < 1) { const sc = 1 - fl * .62, W = q => [b.x + 60 + 330 * q + 58 * sin(q * 9), max(b.y - h * .7 - 205 * out(q) + 40 * sin(q * 11), 30 + 40 * (1 - q * .62))], O = W(fl), T = [O]; for (let i = 1; i < 7; i++) { const q = W(max(0, fl - i * .03)); T.push([q[0] - i * 5, q[1] + i * 9 * sc + 7 * sin(t * 12 + i)]); } line(c, T, 3.5, RED, 2.5); for (const i of [3, 5]) for (const s of [-1, 1]) poly(c, [T[i], [T[i][0] + s * 14, T[i][1] - 9], [T[i][0] + s * 14, T[i][1] + 9]], i > 3 ? GOLD : RED, 3); at(c, O[0], O[1], fl * 15 + 1.1, 1, 1, () => goldFan(c, e, 0, 62 * sc, 118 * sc, FULL, 0, 4)); if (fl > .05 && fl < .85) for (const s of [0, PI]) { c.beginPath(); c.arc(O[0], O[1], 92 * sc, t * 12 + s, t * 12 + s + .9); ink(c, 9); ink(c, 4.5, '#fff'); } }
        // 대장: 붕 떴다가 엉덩방아, 뒤로 쭈욱
        const bump = t - .5; let o, dy = 0; if (t < .3) o = { rot: -.18 * sin(seg(t, 0, .2) * PI) + .3 * inn(t / .3) }; else if (t < .5) { const k = seg(t, .3, .5); o = { rot: lerp(.3, -.78, k), piv: .3 }; dy = -54 * sin(k * PI * .85); } else if (P.slide) { o = { rot: -.78 + .1 * sin(t * 26) * P.v + boing(bump, 18, 5) * .2, sy: 1 - boing(bump, 20, 6) * .3, sx: 1 + boing(bump, 20, 6) * .22, piv: .3 }; dy = -16 * abs(boing(bump, 13, 3)) + h * .06; } else if (P.sit) { o = { rot: lerp(-.78, 0, back(seg(t, 2.3, 2.52))), piv: .3 }; dy = h * .06 * (1 - seg(t, 2.3, 2.5)); } else o = P.run ? { rot: .17 + .05 * sin(t * 30) } : { sy: 1 + boing(t - 3.3, 20, 8) * .1 };
        o.cut = NOFAN; if (P.slide && P.v > .1) for (let i = 0; i < 3; i++) { const Y = p[1] - h * (.2 + i * .26), X = p[0] + h * .5; poly(c, [[X, Y - 5], [X + 70 * P.v + 20, Y], [X, Y + 5]], i % 2 ? GOLD : '#fff', 2.5); }
        man(c, e, 'hide', p[0], p[1] + dy - (P.run ? 12 + 3 * abs(sin(t * 28)) : 0), o); if (P.run) feet(c, p[0], p[1] + 4, 21, t, 1, GOLD, DGOLD);
        if (t > .35 && t < 1.7) sweat(c, p[0], p[1] - h * .85, (t * 2.2) % 1, 1); if (P.run) dust(c, p[0] - 26, p[1], .15 + .7 * ((t * 8) % 1), .8, -1, 3, Math.floor(t * 8));
        if (P.slide && t > .55 && P.v > .04) for (let i = 0; i < 4; i++) dust(c, p[0] + 26 + i * 26 * P.v, p[1], .15 + ((t * 4 + i * .27) % 1) * .8, .85 + .5 * P.v, 1, 3, i * 5);
        if (bump > 0 && bump < .5) { const k = bump / .5; pow(c, b.x, b.y - 10, 104 * out(k), 66 * out(k), 9, .15, 11 * (1 - k), GOLD); word(c, '쿵덩!', b.x + 4, b.y - h * 1.3, 50, '#fff', -.1, back(seg(k, 0, .22)) * (1 - seg(k, .85, 1))); } dust(c, b.x, b.y, seg(bump, 0, .5), 1.6, 0, 8, 1);
        // 신발 한 짝: 높이 솟았다가 한참 뒤에 투구 위에 똑 얹힌다
        const S = seg(t, .5, 2.02), far = along(e, max(min(k0, .08), k0 - 6 / len(e))), up = 235 * min(1, max(b.y - 60, 60) / 260), sx0 = far[0] - h * .48, sy0 = far[1] - h * .8, SP = q => [lerp(b.x + 20, sx0, q), max(lerp(b.y - 20, sy0, q) - up * sin(q * PI), 28)];
        if (t > .5 && t < 3.4) { if (S < 1) { const q = SP(S); for (let i = 3; i > 0; i--) { const z = SP(max(0, S - i * .045)); oval(c, z[0], z[1], 10 - i * 2.2, 10 - i * 2.2, '#fff', 2.5); } clog(c, q[0], q[1], 1.9, S * 15.7 - .5 * S); }
          else { const st = back(seg(t, 2.3, 2.52)), HX = lerp(p[0] - h * .48, p[0] - h * .17, st), HY = lerp(p[1] - h * .8, p[1] - h * .97 - (P.run ? 14 : 0), st), off = seg(t, 3.2, 3.4), w = seg(t, 2.02, 2.5); pow(c, HX, HY, 30 + 34 * out(w), 20 + 18 * out(w), 8, .2, 7 * (1 - w), '#fff'); clog(c, HX + (P.run ? 12 : 0), HY - 14 - 12 * abs(boing(t - 2.02, 16, 5)) - 26 * sin(off * PI), 1.9 * (1 - off), lerp(-.5, 0, st) + .14 * sin(t * 20) * (P.run || 0) + .25 * boing(t - 2.02, 18, 5)); if (w < 1) { word(c, '똑', HX + 66, HY - 34, 46, GOLD, .1, back(seg(w, 0, .2)) * (1 - seg(w, .8, 1))); } } }
        oops(c, t, e, 'hide', RED); },
    },
    beats: [
      { from: 0, to: 1.4, name: '예고', look: '작은 대장의 등 뒤에서 산만 한 황금 부채가 다섯 칸 착착 펴진다. 한 칸 펴질 때마다 붉은 봉인이 찍힌 접힌 금종이가 부채 위에 한 장씩, 모두 다섯 장 떠오른다.', sound: '큰북처럼 묵직한 "촤악" 다섯 번', shake: 0 },
      { from: 1.4, to: 1.8, name: '터짐', look: '부채를 오른쪽으로 크게 휘두르면 접힌 금종이 띠 같은 바람이 길 양쪽으로 펴지고, 닿은 적의 네 귀에 접은 금종이 테두리가 붙는다. 첫 금종이가 땅에 닿아 활짝 펴지며 흰 종이 테를 두른 첫 병사가 뿅 나온다.', sound: '"부우웅!" 그리고 "뿅"', shake: 6 },
      { from: 1.8, to: 3.4, name: '하나씩', look: '0.5초마다 남은 금종이가 부르르 떨다가 빙글 돌며 내려와 병사가 된다. 떨어질 자리에는 붉은 고리가 먼저 보인다. 부채 위에 남은 종이 수가 곧 앞으로 나올 병사 수다. 이때 북을 치면 남은 종이가 흩어진다.', sound: '1.4, 1.9, 2.4, 2.9, 3.4초에 "뿅", 한 번마다 조금씩 높게', shake: 2 },
      { from: 3.4, to: 4.0, name: '여운', look: '마지막 병사가 나오면 부채가 착착 접히고 종이 병사는 진짜 병사로 바뀐다.', sound: '부채 접는 "차라락"', shake: 0 },
      { from: 0, to: 3.4, name: '북으로 끊으면', look: '남은 금종이는 팔랑팔랑 흩어지고, 부채가 손에서 쏙 빠져 꼬리 달린 연처럼 빙글빙글 날아간다. 대장은 엉덩방아를 찧고 길을 따라 뒤로 쭈욱 미끄러진다. 튀어 오른 굽 높은 신발 한 짝이 한참 뒤 투구 위에 똑 얹히고, 대장은 신발을 인 채 종종걸음으로 돌아온다.', sound: '"쑥!" → "쿵덩!" → "주르르륵" → "똑" → "종종종"', shake: 5 },
    ],
    parts: ['큰 실루엣', '붓획 띠', '파편', '툰 연기', '바닥 고리', '화면 반응'],
    three: '황금 부채는 접은 면 10장을 가진 부채꼴 BufferGeometry를 만들고, 칸마다 각도를 0에서 28도로 늘려 꼭짓점을 다시 계산한다(면 10장이라 가볍다). 재질은 fan 그림을 붙인 MeshBasicMaterial(transparent, DoubleSide)이다. 부채 위의 금종이는 네모를 네 조각으로 나눈 작은 Group 5개로, 기다릴 때는 sin으로 살짝 떠다니고 차례가 되면 포물선으로 내려와 세모 네 장이 모서리를 축으로 180도 펴진다. 다 펴지면 병사 모델의 scale.y를 0에서 1로 튀겨 올린다. 금종이 띠는 뱃길 돌격과 같은 지그재그 띠를 금색으로 바꿔 쓰고, 적의 금빛 테두리는 ㄱ자 조각 InstancedMesh를 적마다 4개씩 놓아 카메라를 보게 한다. 북으로 끊기면 남은 Group의 개수만큼 흩어지는 움직임으로 바꾸면 된다.',
  };

  return { waki, todo, kuki, kuroda, kato, hide };
})();
