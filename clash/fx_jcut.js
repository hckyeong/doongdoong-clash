// 일본군 대장의 스킬 이름 연출(컷인). fx_hero.js의 cutin과 짝이다. 연결 방법은 맨 아래 cutin.draw의 설명을 본다.
// 그림은 넘겨받은 값만으로 정해진다(상태 저장·난수·시계 없음). 960×540 좌표.
// 우리 쪽과 다른 점: 왼쪽에서 들어와 오른쪽으로 빠진다 / 붉은 바탕 / 이름은 도장이 아니라 세로 깃발 / 글자는 한 줄씩 통째로 쾅 찍힌다.
// 가운데에서 퍼지는 붉은 햇살 줄은 쓰지 않는다. 빠르기는 비스듬한 붓획과 속도선으로만 보여 준다.
const FXJ = (() => {
  const INK = '#1A2140', RED = '#E44036', DEEP = '#A8232B', WINE = '#6E1526', NIGHT = '#2C0A1C';
  const GOLD = '#FFC42E', LEMON = '#FFF0A0', FIRE = '#FF7A1F', CREAM = '#FFF3DC', WHITE = '#FFFFFF', FOAM = '#FFE4DA';
  const W = 960, H = 540, PI = Math.PI, TAU = PI * 2;
  const { sin, cos, min, max, floor, hypot, round } = Math;
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
  const outC = k => 1 - (1 - k) ** 3, inC = k => k * k * k, mod = (v, m) => ((v % m) + m) % m;
  const back = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  const R = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };

  // ───────────────────────── 그리기 도우미
  const FONT = s => `${s}px Jua,"Malgun Gothic",sans-serif`;
  const ink = (c, w, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const fill = (c, col) => { c.fillStyle = col; c.fill(); };
  const poly = (c, p) => { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); };
  // 여러 조각을 한 번에: 먹선을 먼저 긋고 색을 채운다
  const batch = (c, list, col, w = 0) => {
    if (!list.length) return; c.beginPath(); for (const p of list) poly(c, p); if (w) ink(c, w * 2); fill(c, col);
  };
  const shape = (c, p, col, w = 3.5) => batch(c, [p], col, w);
  const dots = (c, list, col, w = 0) => {
    for (const [d, s] of w ? [[w, INK], [0, col]] : [[0, col]]) {
      c.beginPath(); for (const [x, y, r] of list) if (r > .5) { c.moveTo(x + r + d, y); c.arc(x, y, r + d, 0, TAU); } fill(c, s);
    }
  };
  const spin = (x, y, pts, a, s = 1) => {
    const C = cos(a) * s, S = sin(a) * s; return pts.map(p => [x + p[0] * C - p[1] * S, y + p[0] * S + p[1] * C]);
  };
  // 가운데 선 P를 따라 두께 w(0~1)인 띠
  const ribbon = (P, w) => {
    const n = P.length, A = [], B = [];
    P.forEach((p, i) => {
      const a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, h = w(i / (n - 1));
      A.push([p[0] - dy / l * h, p[1] + dx / l * h]); B.push([p[0] + dy / l * h, p[1] - dx / l * h]);
    });
    return A.concat(B.reverse());
  };
  const bez = (a, b, d, e, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * d[k] + t * t * t * e[k]);
  });
  // 끝이 갈라진 마른 붓획(왼쪽이 붓을 댄 곳, 오른쪽이 뗀 곳)
  const dry = (x0, x1, y, h, seed, slope = 0) => {
    const o = [], n = 9, Y = x => (x - x0) * slope;
    for (let i = 0; i <= 12; i++) { const x = mix(x0, x1, i / 12); o.push([x, y + Y(x) - h * (.86 + .14 * sin(i * 1.7 + seed))]); }
    for (let i = 1; i < n; i++) { const x = x1 + (i % 2 ? 1 : -.4) * h * (.35 + .8 * R(seed + i)); o.push([x, y + Y(x) - h + 2 * h * i / n]); }
    for (let i = 12; i >= 0; i--) { const x = mix(x0, x1, i / 12); o.push([x, y + Y(x) + h * (.86 + .14 * sin(i * 2.1 + seed))]); }
    for (let i = 1; i < 5; i++) o.push([x0 - (i % 2 ? .5 : .1) * h * R(seed + i + 20), y + h - 2 * h * i / 5]);
    return o;
  };
  // 비스듬한 속도선. 오른쪽으로 흐른다
  const speed = (c, n, T, col, y0, y1, slope, v = 1500, thick = 1) => {
    const S = []; for (let i = 0; i < n; i++) {
      const l = 150 + 240 * R(i + 9), x = mod(R(i) * 1500 + T * v * (.7 + .6 * R(i + 4)), 1500) - 350, h = (2 + 5 * R(i + 2)) * thick;
      const y = mix(y0, y1, R(i + 5)) + x * slope; S.push([[x, y], [x + l, y + l * slope - h], [x + l + h * 2, y + l * slope], [x + l, y + l * slope + h]]);
    } batch(c, S, col);
  };

  // 대장 그림과 한 색으로 물들인 그림(그림마다 한 번만 만든다)
  const wide = i => i ? i.naturalWidth || i.width || 0 : 0, tall = i => i ? i.naturalHeight || i.height || 0 : 0;
  const tints = new WeakMap();
  const tint = (im, col) => {
    let m = tints.get(im); if (!m) tints.set(im, m = {}); if (m[col]) return m[col];
    const o = document.createElement('canvas'), s = min(1, 480 / tall(im)); o.width = max(1, round(wide(im) * s)); o.height = max(1, round(tall(im) * s));
    const x = o.getContext('2d'); x.drawImage(im, 0, 0, o.width, o.height);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); return m[col] = o;
  };

  // ───────────────────────── 대장 여섯의 색과 무늬
  // c: 바탕, 그늘, 테 / flag: 깃발 바탕, 깃발 글자 / rim: 그림 둘레 빛 / eye: 그림 속 얼굴 자리(비율)
  // hh: 전체 장면에서 그림 높이, at: 얼굴을 놓을 곳 / hb: 띠에서 그림 높이, pop: 이 비율보다 오른쪽만 띠 위로 솟는다(배의 깃대는 띠 안에서 잘린다)
  const ship = { eye: [.69, .38], hh: 880, at: [345, 262], hb: 400, pop: .335 }, land = { eye: [.6, .49], hh: 610, at: [290, 292], hb: 200, pop: 0 };
  const LOOK = {
    waki: { ...ship, c: [RED, DEEP, GOLD], flag: [RED, WHITE], rim: [GOLD, '#FF8A6B'] },
    todo: { ...ship, eye: [.69, .4], hb: 325, c: ['#C2304A', '#8A1D3A', WHITE], flag: ['#8A1D3A', WHITE], rim: ['#FFD9C9', '#FF7B7B'] },
    kuki: { ...ship, eye: [.7, .4], c: ['#B23A34', '#74232C', '#C3C8D6'], flag: ['#3A3448', '#E6EAF4'], rim: ['#C3C8D6', FIRE] },
    kuroda: { ...land, c: ['#C9302F', '#83182A', GOLD], flag: ['#33203A', GOLD], rim: [GOLD, RED] },
    kato: { ...land, eye: [.6, .49], hb: 212, c: ['#D23A2C', '#8E1F2B', '#E6EAF4'], flag: ['#F4EEE2', '#A8232B'], rim: ['#FFE9C9', RED] },
    hide: { ...land, eye: [.47, .49], hh: 570, at: [262, 300], hb: 205, c: ['#9A2458', '#6B143F', GOLD], flag: ['#6B143F', GOLD], rim: [GOLD, '#E0609A'] }
  };
  const BASE = { ...land, c: [RED, DEEP, GOLD], flag: [WINE, WHITE], rim: [GOLD, RED] };
  const key = id => String(id || '').replace(/\d+$/, ''), lookOf = id => LOOK[key(id)] || BASE; // waki2, waki3처럼 단계가 붙어도 된다
  // 대장마다 다른 표식 하나. r은 반지름
  function crest(c, id, x, y, r, col) {
    const k = key(id), ring = (X, q, w) => { c.beginPath(); c.arc(X, y, q, 0, TAU); ink(c, w, col); };
    if (k === 'waki') { ring(x - r * .36, r * .56, r * .2); ring(x + r * .36, r * .56, r * .2); } // 맞물린 두 고리
    else if (k === 'kuroda') { // 물소 뿔 한 쌍
      const h = s => ribbon(bez([x + s * r * .12, y + r * .5], [x + s * r * .9, y + r * .6], [x + s * r * 1.1, y - r * .2], [x + s * r * .62, y - r * .9], 8), u => r * .25 * (1 - u));
      batch(c, [h(-1), h(1)], col); dots(c, [[x, y + r * .42, r * .27]], col);
    } else if (k === 'todo') dots(c, [-1, 0, 1].map(i => [x, y + i * r * .66, r * .29]), col); // 하얀 떡 셋
    else if (k === 'kuki') dots(c, [[x, y, r * .3], ...[0, 1, 2, 3, 4, 5].map(i => [x + cos(i * PI / 3) * r * .7, y + sin(i * PI / 3) * r * .7, r * .24])], col); // 쇠못 일곱
    else if (k === 'kato') ring(x, r * .58, r * .42); // 굵은 고리
    else if (k === 'hide') { // 금빛 잎사귀 하나. 잎맥 자리는 비운다
      const h = d => [[d * .07, .62], [d * .34, .34], [d * .5, -.08], [d * .34, -.56], [d * .07, -.95]].map(([a, b]) => [x + a * r, y + b * r]);
      batch(c, [h(-1), h(1), [[-.07, .5], [.07, .5], [.07, 1], [-.07, 1]].map(([a, b]) => [x + a * r, y + b * r])], col);
    }
    else batch(c, [[0, -1], [.5, 0], [0, 1], [-.5, 0]].map(([a, b]) => spin(x + a * r * .52, y + b * r * .52, [[0, -r * .42], [r * .42, 0], [0, r * .42], [-r * .42, 0]], 0)), col); // 마름모 넷
  }
  // 표식을 어긋나게 늘어놓은 바탕. mv는 오른쪽으로 흐른 거리
  function weave(c, id, x0, y0, x1, y1, mv, col, s = 62) {
    const o = mod(mv, s * 2);
    for (let j = 0; y0 + j * s * .74 < y1 + s * .4; j++) for (let x = x0 - s * 2 + o + (j % 2 ? s / 2 : 0); x < x1 + s; x += s) crest(c, id, x, y0 + j * s * .74, s * .27, col);
  }

  // ───────────────────────── 스킬마다 다른 배경. back은 대장 뒤, front는 대장 앞, band는 띠 안
  // 불붙은 화살 한 대. a는 날아가는 쪽
  const fireArrow = (c, x, y, a, s, T, i) => {
    const f = 1 + .14 * sin(T * 40 + i * 2), S = p => spin(x, y, p, a, s), tail = (l, h) => [[14, -h], [26, 0], [14, h], [-l * .35, h * .7], [-l * f, h * .1], [-l * .5, -h * .2], [-l * .8 * f, -h * .8]];
    shape(c, S(tail(150, 17)), FIRE, 3); batch(c, [S(tail(92, 9))], LEMON);
    shape(c, S([[-40, -2.4], [34, -2.4], [34, 2.4], [-40, 2.4]]), '#8A4A2A', 2); shape(c, S([[30, -10], [58, 0], [30, 10], [36, 0]]), CREAM, 3);
  };
  // 아래에서 날름거리는 불꽃 한 줄
  const flames = (c, y, h, col, T, seed, w) => {
    c.beginPath(); c.moveTo(-90, H + 90); c.lineTo(-90, y);
    for (let x = -90, i = 0; x < W + 90; x += 92, i++) {
      const q = h * (.55 + .6 * R(i + seed)) * (1 + .16 * sin(T * 13 + i * 1.9)), l = 14 * sin(T * 9 + i) - 10;
      c.bezierCurveTo(x - 14, y - q * .55, x + 40, y - q * .5, x + 44 + l, y - q); // 통통하게 부풀었다가 뾰족해지는 불길
      c.bezierCurveTo(x + 62 + l, y - q * .7, x + 104, y - q * .45, x + 92, y);
    }
    c.lineTo(W + 90, H + 90); c.closePath(); if (w) ink(c, w * 2); fill(c, col);
  };
  // 물마루 한 줄. 배가 오른쪽으로 가니 물은 왼쪽으로 흐른다
  const waves = (c, y, h, p, mv, col, cap) => {
    const o = mod(-mv, p), Y = x => y - (x - 480) * .13, path = top => {
      c.beginPath(); c.moveTo(-100 - p + o, Y(-100 - p + o));
      for (let x = -100 - p + o; x < W + 110; x += p) {
        c.quadraticCurveTo(x + p * .5, Y(x + p * .5) + h * .2, x + p * .62, Y(x + p * .6) - h);
        c.quadraticCurveTo(x + p * .4, Y(x + p * .4) - h * .95, x + p * .38, Y(x + p * .4) - h * .5); // 뒤로 말린 물마루
        c.quadraticCurveTo(x + p * .62, Y(x + p * .6) - h * 1.75, x + p * .82, Y(x + p * .8) - h * .5);
        c.quadraticCurveTo(x + p * .88, Y(x + p * .9), x + p, Y(x + p));
      }
      if (!top) { c.lineTo(W + 240, H + 100); c.lineTo(-300, H + 100); c.closePath(); }
    };
    path(false); ink(c, 9); fill(c, col); path(true); ink(c, 5, cap);
  };
  // 흙먼지 뭉치
  const dust = (c, n, T, y, r, col, lite, w, seed) => {
    const D = []; for (let i = 0; i < n; i++) {
      const x = mod(i * (W + 300) / n - T * 420, W + 300) - 150, b = i % 2 ? .55 : 1;
      D.push([x, y + (i % 2 ? r * .1 : 0) + 6 * sin(T * 8 + i), r * b * (.85 + .4 * R(i + seed + 7))]);
    }
    dots(c, D, col, w); c.save(); c.translate(-r * .1, r * .3); dots(c, D.map(d => [d[0], d[1], d[2] * .93]), lite); c.restore();
  };
  const rocks = (c, n, t, x0, x1, y, seed, big) => {
    const A = [], B = []; for (let i = 0; i < n; i++) {
      const q = seg(t, .08 + .16 * R(i + seed), .55 + .3 * R(i + seed)), s = big * (.45 + .75 * R(i + seed + 3)), X = mix(x0, x1, R(i + seed + 5)) + 40 * (R(i) - .5) * q;
      const Yy = y(X) - outC(q) * (60 + 190 * R(i + seed + 8)) - 14 * t, a = R(i) * 6 + t * 2 * (R(i + 2) - .5);
      if (q <= 0) continue; A.push(spin(X, Yy, [[-20, -8], [-4, -20], [18, -12], [22, 8], [2, 19], [-18, 12]], a, s)); B.push(spin(X, Yy, [[-20, -8], [-4, -20], [18, -12], [2, -2]], a, s));
    } batch(c, A, '#9A4A32', 4); batch(c, B, '#D98A52');
  };
  // ── 새 스킬 여덟의 소품. (x, y)에 a만큼 돌려 s배로 그린다
  const STEEL = '#8E95AD', PALE = '#DCE1EE', DARK = '#4A4D66', ROPE = '#E0B070', WOOD = '#8A4A2A', AMBER = '#D9921C';
  const egg = (rx, ry, ox = 0, oy = 0, n = 26) => Array.from({ length: n }, (_, i) => [ox + cos(i / n * TAU) * rx, oy + sin(i / n * TAU) * ry]);
  // 아래로 갈수록 통통한 찰떡 하나. q는 날아가며 늘어난 정도
  const mochi = (c, x, y, r, a, q = 0) => {
    const S = p => spin(x, y, p, a, r), w = 1.12 + q, h = .9 - q * .5;
    shape(c, S(egg(w, h).map(([X, Y]) => [X, Y > 0 ? Y * .86 : Y])), '#E8BFA8', 4.5); batch(c, [S(egg(w * .93, h * .8, 0, -h * .13))], '#FFF8EC'); batch(c, [S(egg(w * .26, h * .13, -w * .36, -h * .55))], WHITE);
  };
  // 토끼 귀 한쪽: 밑동에서 끝으로. b는 휘는 정도
  const ear = (c, x, y, l, w, a, b) => {
    const P = spin(x, y, bez([0, 0], [-b * .2, -l * .35], [b * .3, -l * .75], [b, -l], 20), a), f = u => w * sin(PI * (.1 + .9 * u) ** .8) ** .75;
    shape(c, ribbon(P, f), '#33427F', 7); batch(c, [ribbon(P.slice(3, 18), u => w * .56 * sin(PI * u) ** .7)], '#E2607F'); batch(c, [ribbon(P.slice(4, 16).map(p => [p[0] + w * .12, p[1]]), u => w * .34 * sin(PI * u) ** .7)], '#FFA9B8');
  };
  // 쇠판 한 장(못 넷). x, y는 왼쪽 위
  const plate = (c, x, y, w, h, col, lite) => {
    const S = p => p.map(([a, b]) => [x + a * w - b * h * .12, y + b * h]), o = [[.05, 0], [.95, 0], [1, .12], [1, .84], [.92, 1], [.08, 1], [0, .84], [0, .12]], g = h * .17;
    shape(c, S(o), col, 5); batch(c, [S([[.05, .03], [.95, .03], [.985, .13], [.985, .22], [.015, .22], [.015, .13]])], lite); batch(c, [S([[.01, .82], [.99, .82], [.92, .98], [.08, .98]])], DARK);
    const N = [[g, h * .4], [w - g, h * .4], [g, h * .7], [w - g, h * .7]].map(([a, b]) => [x + a - b * .12, y + b, h * .065]); dots(c, N, STEEL, 3.5); dots(c, N.map(([a, b, r]) => [a - r * .25, b - r * .3, r * .5]), WHITE);
  };
  const nail = (c, x, y, a, s) => { shape(c, spin(x, y, [[-34, -5], [30, -5], [52, 0], [30, 5], [-34, 5]], a, s), STEEL, 3.5); shape(c, spin(x, y, [[-46, -17], [-33, -15], [-33, 15], [-46, 17], [-52, 0]], a, s), PALE, 3.5); };
  // 꼰 밧줄. P는 가운데 선
  const rope = (c, P, w) => {
    shape(c, ribbon(P, () => w), ROPE, 4.5); c.beginPath(); let d = 0;
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1], [x1, y1] = P[i], l = hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l;
      for (; d < l; d += w * 1.5) { const x = x0 + ux * d, y = y0 + uy * d; c.moveTo(x - uy * w - ux * w * .6, y + ux * w - uy * w * .6); c.lineTo(x + uy * w + ux * w * .6, y - ux * w + uy * w * .6); } d -= l;
    } ink(c, max(2, w * .3), '#9A6232');
  };
  // 쇠 갈고리: 자루 끝(0,0)에서 앞으로 나가 되돌아 휜다
  const hook = (c, x, y, a, s) => {
    const A = Array.from({ length: 19 }, (_, i) => { const v = PI - .35 + i / 18 * 4.1; return [78 + cos(v) * 56, -34 + sin(v) * 56]; }), P = [[-6, 0], [14, -4], ...A], f = u => 19 * (1 - u) ** .6 + .5, S = p => spin(x, y, p, a, s);
    shape(c, S(ribbon(P, f)), STEEL, 5); batch(c, [S(ribbon(P.map(([X, Y]) => [X - 3, Y - 4]), u => f(u) * .45))], PALE); shape(c, S([[-20, -17], [8, -17], [8, 17], [-20, 17]]), DARK, 4.5); shape(c, S(egg(13, 13, -30, 0, 14)), STEEL, 4);
  };
  // 민화 호랑이 무늬 바람 한 줄기. 등은 주황, 배는 크림, 줄은 양쪽에서 번갈아 파고든다
  const stripe = (c, P, w, o = 0) => {
    const n = P.length - 1, f = u => w * sin(PI * min(1, .06 + u * .94)) ** .6, B = [], C = ribbon(P, f), at = (i, h) => { const a = P[max(0, i - 1)], b = P[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [P[i][0] - (b[1] - a[1]) / l * h, P[i][1] + (b[0] - a[0]) / l * h]; };
    shape(c, C, '#F5922E', 6); batch(c, [P.map((_, i) => at(i, f(i / n) * .98)).concat(P.map((_, i) => at(i, f(i / n) * .5)).reverse())], CREAM);
    for (let i = 2 + o, j = 0; i < n - 2; i += 2, j++) { const s = j % 2 ? 1 : -1, h = f(i / n) * s; B.push([at(i - 1, h), at(i + 1, h), at(min(n, i + 2), h * .3), at(min(n, i + 2), -h * .18), at(i, h * .35)]); } batch(c, B, INK);
  };
  const paw = (c, x, y, a, s, col, w = 4) => { const L = [spin(x, y, egg(25, 20, 0, 8), a, s), ...[[-29, -12, -.5], [-11, -29, -.15], [11, -29, .15], [29, -12, .5]].map(([X, Y, r]) => spin(x, y, spin(X, Y, egg(8.5, 12, 0, 0, 14), r), a, s))]; batch(c, L, col, w); };
  // 곁가지 달린 창. (x, y)는 창끝
  const spear = (c, x, y, a, s) => {
    const S = p => spin(x, y, p, a, s); shape(c, S([[-1100, -8], [-150, -8], [-150, 8], [-1100, 8]]), WOOD, 5); batch(c, [S([[-1100, -5], [-150, -5], [-150, -1], [-1100, -1]])], '#C47A48');
    shape(c, S(ribbon(bez([-168, 0], [-160, -34], [-138, -52], [-96, -50], 8), u => 10 * (1 - u) + .5)), PALE, 5); // 곁가지
    shape(c, S([[-150, -11], [-122, -31], [-78, -25], [0, 0], [-78, 25], [-122, 31], [-150, 11]]), '#F4F7FF', 5.5); batch(c, [S([[-150, 2], [0, 0], [-78, 23], [-122, 29], [-150, 10]])], '#9FB2DC');
    shape(c, S([[-186, -15], [-148, -15], [-148, 15], [-186, 15]]), GOLD, 5);
  };
  // 금빛 잎사귀. 끝이 앞쪽
  const leaf = (c, L) => { const o = [[-30, 0], [-14, -12], [10, -13], [36, 0], [10, 13], [-14, 12]]; batch(c, L.map(([x, y, a, s]) => spin(x, y, o, a, s)), GOLD, 4); batch(c, L.map(([x, y, a, s]) => spin(x, y, [[-28, 1], [36, 0], [10, 12], [-14, 11]], a, s)), AMBER); };
  // 접는 황금 부채. (x, y)는 사북, a0~a1로 펼친다
  const fan = (c, x, y, r, a0, a1) => {
    const n = 12, p = (i, q) => { const a = mix(a0, a1, i / n), z = q > .9 && i % 2 ? .955 : 1; return [x + cos(a) * r * q * z, y + sin(a) * r * q * z]; }, I = Array.from({ length: n + 1 }, (_, i) => i);
    batch(c, I.map(i => ribbon([[x, y], p(i, .5)], () => r * .017)), WOOD, 3.5); shape(c, I.map(i => p(i, 1)).concat(I.map(i => p(i, .42)).reverse()), GOLD, 7);
    batch(c, I.slice(1).filter(i => i % 2).map(i => [p(i - 1, 1), p(i, 1), p(i, .42), p(i - 1, .42)]), LEMON); batch(c, [I.map(i => p(i, .92)).concat(I.map(i => p(i, .84)).reverse())], '#B8407A'); dots(c, [[x, y, r * .05]], AMBER, 4);
  };
  // 굽 높은 황금 나막신. (x, y)는 굽 바닥 가운데, q는 눌린 정도
  const clog = (c, x, y, a, s, q = 0) => {
    const S = p => spin(x, y, p.map(([X, Y]) => [X * (1 + q * .5), Y * (1 - q)]), a, s);
    for (const X of [-92, 36]) { shape(c, S([[X, -78], [X + 62, -78], [X + 54, 0], [X + 4, 0]]), AMBER, 6); batch(c, [S([[X + 4, -76], [X + 24, -76], [X + 22, -3], [X + 7, -3]])], GOLD); }
    shape(c, S([[-152, -112], [-120, -148], [128, -148], [160, -112], [152, -74], [-144, -74]]), AMBER, 7); shape(c, S([[-152, -112], [-134, -138], [-112, -150], [116, -150], [142, -138], [160, -112]]), GOLD, 4); batch(c, [S([[-122, -138], [-108, -144], [60, -144], [48, -138]])], LEMON);
    batch(c, [S(ribbon(bez([92, -126], [50, -206], [-30, -206], [-74, -118], 14), () => 11)), S(ribbon(bez([92, -126], [70, -176], [10, -170], [-20, -118], 14), () => 11))], RED, 5);
  };
  // 휘감는 바람 한 줄기
  const gust = (x, y, l, h, w, k) => ribbon(bez([x, y], [x + l * .4, y - h], [x + l * .75, y + h * .8], [x + l, y - h * .5], 20).slice(0, max(3, round(21 * k))), u => w * sin(PI * u) ** .7);

  const crackY = x => 452 - .385 * x;                       // 땅이 갈라지는 줄
  const CRACK = Array.from({ length: 20 }, (_, i) => { const x = -80 + i * 60; return [x, crackY(x) + (i % 2 ? 24 : -22) * (.5 + .7 * R(i + 31))]; });
  const SCENE = {
    // 뱃길 돌격: 배가 가르는 붉은 물살
    dash: { bg: '#4A1026',
      back(c, t, T) {
        shape(c, dry(-120, 900, 96, 58, 3, -.05), WINE, 0); shape(c, dry(200, 1100, 215, 40, 8, -.05), '#8A1D30', 0);
        speed(c, 9, T, '#FF9A7C', 40, 260, -.08, 1700);
        waves(c, 330, 46, 250, T * 260 + 60, '#8E1F2F', '#E8685A'); waves(c, 410, 56, 290, T * 420, '#C52F33', '#FFB3A0'); waves(c, 500, 58, 330, T * 620 + 130, RED, FOAM); this.splash(c, t, T);
      },
      // 뱃머리 앞에서 갈라져 말려 오르는 물줄기
      splash(c, t, T) {
        const k = outC(seg(t, .14, .4)), w = 1 + .04 * sin(T * 30), A = [];
        for (const [x, y, h] of [[270, -300, 40], [330, -165, 46], [150, -345, 30]])
          A.push(ribbon(bez([540, 600], [560 + x * .7, 560], [600 + x * 1.25 * k, 540 + y * .55 * k], [540 + x * k * w, 540 + y * k * w], 14), u => h * k * (1 - u) ** .65));
        batch(c, A, FOAM, 5); batch(c, A.map(p => p.map(([X, Y]) => [X + 5, Y + 17])), '#FF7E68');
      },
      front(c, t, T) {
        waves(c, 548, 40, 240, T * 760, '#F2604C', WHITE); const k = outC(seg(t, .16, .4)), F = [];
        for (let i = 0; i < 24; i++) { // 물마루 위로 튀는 물방울
          const q = mod(R(i) + T * 1.7, 1); F.push([mix(1000, -60, mod(R(i + 6) + T * .5, 1)), 520 - 95 * R(i + 3) * sin(q * PI), (5 + 10 * R(i + 11)) * k]);
        }
        dots(c, F, WHITE, 3.5);
      } },
    // 불화살 비: 비스듬히 쏟아지는 불화살(큰 것은 대장에게 겹치지 않게 오른쪽으로만)
    rain: { bg: '#2B0C26',
      back(c, t, T) {
        shape(c, dry(-120, 980, 120, 66, 5, .1), '#4A1230', 0); shape(c, dry(100, 1100, 280, 54, 9, .1), '#66182F', 0);
        flames(c, 470, 130, '#9E2430', T, 3, 4); this.fly(c, T, 17, .62, 1); flames(c, 512, 92, RED, T, 12, 4);
      },
      front(c, t, T) { this.fly(c, T, 5, 1.5, 60); flames(c, 546, 74, FIRE, T, 25, 4.5); flames(c, 556, 44, GOLD, T, 33, 0); },
      fly(c, T, n, s, seed) {
        const a = .98; for (let i = 0; i < n; i++) {
          const big = s > 1, q = mod(R(i + seed) + T * (big ? 1.25 : .85), 1), x0 = big ? [455, 560, 690, 800, 900][i] : -330 + i * 1270 / n, l = q * 900 - 140;
          fireArrow(c, x0 + cos(a) * l, sin(a) * l, a, s * (.85 + .4 * R(i + seed + 3)), T, i);
        }
      } },
    // 물소 뿔 돌진: 커다란 뿔과 흙먼지
    horn: { bg: '#54201C',
      back(c, t, T) {
        shape(c, dry(-120, 900, 110, 70, 2, .04), '#7A3222', 0); shape(c, dry(80, 1100, 262, 50, 7, .04), '#94422A', 0); speed(c, 10, T, '#F0B06A', 20, 330, .05, 1900);
        const k = back(seg(t, .05, .28)), y = (1 - k) * 420;
        for (const s of [-1, 1]) {
          const X = v => 505 + s * v, P = bez([X(20), 500 + y], [X(300), 520 + y], [X(530), 250 + y], [X(330), 22 + y], 22), w = u => 66 * (1 - u) ** .8;
          shape(c, ribbon(P, w), '#EFD9B4', 7); batch(c, [ribbon(P.map(([x, q]) => [x + s * 12, q + 12]), u => w(u) * .5)], '#C99A6A');
          c.beginPath(); for (const i of [5, 7, 9, 11, 13]) { // 뿔의 마디
            const a = P[i - 1], b = P[i + 1], [x, q] = P[i], l = hypot(b[0] - a[0], b[1] - a[1]), h = w(i / 22) * .92;
            const nx = -(b[1] - a[1]) / l * h, ny = (b[0] - a[0]) / l * h; c.moveTo(x - nx, q - ny); c.quadraticCurveTo(x + ny * .5, q - nx * .5, x + nx, q + ny);
          } ink(c, 6, '#7A4630');
        }
        dust(c, 20, T * .7, 500, 66, '#B4713A', '#D2A05E', 5, 4);
      },
      front(c, t, T) { dust(c, 20, T * 1.5, 556, 58, '#DDAE6A', '#F7E0AE', 5, 19); } },
    // 땅 가르기: 비스듬히 갈라지는 땅
    quake: { bg: '#4B1A20',
      back(c, t, T) {
        const k = outC(seg(t, .06, .34)), g = u => (18 + 40 * u) * k, up = CRACK.map(([x, y], i) => [x, y - g(i / 19)]), dn = CRACK.map(([x, y], i) => [x + 14, y + g(i / 19) + 6]);
        shape(c, [[-90, -90], [1070, -90], ...up.slice().reverse()], '#8E3B2C', 0);                             // 위쪽 땅
        shape(c, dry(-60, 620, 70, 34, 4, -.2), '#A34A33', 0);
        batch(c, [up.concat(dn.slice().reverse())], INK); batch(c, [up.map(p => [p[0], p[1] + 34 * k]).concat(dn.slice().reverse())], '#D9481F'); // 틈 속의 빛
        batch(c, [up.map((p, i) => [p[0], mix(p[1], dn[i][1], .66)]).concat(dn.slice().reverse())], GOLD);
        batch(c, [up.concat(up.map((p, i) => [p[0], p[1] + (22 + 9 * R(i)) * k]).reverse())], '#5E2222'); c.beginPath(); up.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); ink(c, 7);
        shape(c, [...dn, [1100, 640], [-90, 640]], '#B9583A', 6); batch(c, [dn.concat(dn.map((p, i) => [p[0], p[1] + 11 + 6 * R(i)]).reverse())], '#F0A868'); // 앞쪽 땅과 밝은 모서리
        const twig = (i, l, d) => { const [x, y] = d > 0 ? dn[i] : up[i], q = l * k; return ribbon([[x, y], [x + q * .22, y + d * q * .3], [x + q * .05, y + d * q * .55], [x + q * .3, y + d * q]], u => 9 * (1 - u) + .5); };
        batch(c, [twig(3, 150, 1), twig(9, 190, 1), twig(13, 230, 1), twig(16, 260, 1), twig(10, 110, -1), twig(15, 90, -1)], '#4B1A20');
        rocks(c, 15, t, 380, 960, crackY, 40, 1);
      },
      front(c, t, T) { rocks(c, 7, t, -20, 960, () => 690, 70, 1.8); dust(c, 20, T * .35, 566, 44, '#C77B4E', '#EDB27C', 4.5, 9); } },
    // 찰떡 세례: 통통한 찰떡이 날고 떡가루가 풀풀
    mochi: { bg: '#5A1838',
      back(c, t, T) {
        shape(c, dry(-120, 940, 96, 64, 4, .06), '#7E2549', 0); shape(c, dry(120, 1100, 262, 56, 8, .06), '#9A3355', 0); speed(c, 8, T, '#FF9FB0', 20, 420, .06, 1500);
        this.fall(c, T, 11, 30, 1); mochi(c, 560 + 34 * t, 86 + 20 * t, 62, .2, .1 * sin(T * 16)); mochi(c, 745 + 46 * t, 150 + 34 * t, 80, .3, .1 * sin(T * 16 + 2)); dust(c, 20, T * .5, 520, 60, '#D99A9E', '#F6D3C6', 4, 5);
      },
      // 가루를 꼬리처럼 끌며 오른쪽 아래로 떨어진다
      fall(c, T, n, r, seed) {
        const P = [], M = []; for (let i = 0; i < n; i++) { const q = mod(R(i + seed) + T * .8, 1), x = mix(-160, W + 160, q), y = -40 + 430 * R(i + seed + 4) - 110 * sin(q * PI) + 190 * q, s = r * (.6 + .6 * R(i + seed + 2)); M.push([x, y, s, i]); for (let j = 1; j < 5; j++) P.push([x - j * s * .95, y - j * s * .2 + 5 * sin(j * 2 + i), s * (.46 - j * .08)]); }
        dots(c, P, '#FFE4DA'); for (const [x, y, s, i] of M) mochi(c, x, y, s, .25 + .3 * sin(T * 9 + i), .16);
      },
      front(c, t, T) { dust(c, 20, T * 1.1, 562, 52, '#EBC3B4', '#FFF6EA', 4.5, 19); for (const [i, x] of [40, 400, 800].entries()) { const b = Math.abs(sin(T * 7 + i * 1.3)); mochi(c, x + 40 * t, 508 - 34 * b, 38 + 8 * i, .1, .18 * (1 - b) ** 3); } },
      band(c, t, T) { for (let i = 0; i < 7; i++) mochi(c, 290 + mod(i * 118 + T * 620, 760), 84 + 14 * (i % 2) + 76 * R(i + 3), 21 + 9 * R(i), .3, .2); } },
    // 토끼 뜀: 솟아오르는 토끼 귀와 튀어 오르는 물결
    hop: { bg: '#431238',
      back(c, t, T) {
        shape(c, dry(-120, 900, 100, 62, 3, -.05), '#65204A', 0); shape(c, dry(200, 1100, 236, 46, 8, -.05), '#7E2B55', 0); speed(c, 7, T, '#FF9FB0', 20, 240, -.08, 1400);
        const k = back(seg(t, .08, .32)), y = 350 + (1 - k) * 380 - 14 * Math.abs(sin(T * 8)), b = .06 * sin(T * 11);
        waves(c, 330, 46, 250, T * 220 + 60, '#2B3A86', '#6E8FE0'); ear(c, 625, y, 340, 50, -.12 - b, -36); ear(c, 735, y, 346, 50, .06 + b, 34); this.leap(c, t, T);
        waves(c, 418, 54, 290, T * 380, '#3560C0', '#9CD4FA'); waves(c, 505, 56, 330, T * 560 + 130, '#2C93DC', WHITE);
      },
      // 귀 양옆으로 말려 오르는 물줄기
      leap(c, t, T) {
        const k = outC(seg(t, .16, .42)), w = 1 + .05 * sin(T * 28), A = []; for (const [x, y, h] of [[-190, -240, 32], [-120, -330, 24], [210, -230, 34], [130, -340, 24]]) A.push(ribbon(bez([695 + x * .3, 520], [695 + x * .4, 400], [695 + x * k, 430 + y * k], [695 + x * 1.35 * k, 500 + y * .72 * k * w], 14), u => h * k * (1 - u) ** .6));
        batch(c, A, '#BDEBFF', 5); batch(c, A.map(p => p.map(([X, Y]) => [X, Y + 13])), '#2CC0F2');
      },
      front(c, t, T) {
        waves(c, 552, 40, 240, T * 700, '#6CCBF2', WHITE); const F = [], k = outC(seg(t, .16, .4)); for (let i = 0; i < 24; i++) { const q = mod(R(i) + T * 1.5, 1); F.push([mix(-20, 980, R(i + 6)), 520 - 130 * R(i + 3) * sin(q * PI), (5 + 10 * R(i + 11)) * k]); } dots(c, F, WHITE, 3.5);
      },
      band(c, t, T) {
        for (let i = 0; i < 4; i++) { const x = 330 + mod(i * 190 + T * 420, 760), j = Math.abs(sin(T * 11 + i)) * 24; ear(c, x - 10, 172 - j, 86, 13, -.2, -10); ear(c, x + 14, 172 - j, 86, 13, .22, 10); }
        c.save(); c.translate(0, -290); waves(c, 474, 22, 120, T * 460, '#2C93DC', WHITE); c.restore();
      } },
    // 쇠배 변신: 쇠판이 차곡차곡 겹치고 쇠못이 박힌다
    iron: { bg: '#3B1A28',
      back(c, t, T) {
        shape(c, dry(-120, 900, 110, 70, 2, .04), '#5A2734', 0); shape(c, dry(-60, 1100, 330, 80, 7, .04), '#74323A', 0); speed(c, 8, T, '#FF9A6B', 20, 480, .04, 1700); const F = [];
        for (let j = 3; j >= 0; j--) for (let i = 0; i < 4; i++) { // 아랫줄부터 한 장씩 미끄러져 들어와 포개진다
          const q = seg(t, .06 + (3 - j) * .07 + i * .035, .2 + (3 - j) * .07 + i * .035); if (q <= 0) continue; const x = 372 + i * 168 + (j % 2 ? 84 : 0) - 1, y = -34 + j * 116;
          plate(c, x + 640 * (1 - back(q)), y, 176, 142, (i + j) % 2 ? '#666C86' : '#777E99', '#AEB5CA'); if (q >= 1 && !j) F.push([x + 88, y + 142, 0]);
        }
        const z = seg(t, .46, .8); if (z > 0 && z < 1) { const P = []; for (let i = 0; i < 16; i++) { const a = .3 + R(i) * 5.6, d = 40 + 190 * outC(z) * (.5 + R(i + 3)); P.push(spin(650 + cos(a) * d, 150 + sin(a) * d * .7, [[-18, 0], [0, -5], [18, 0], [0, 5]], a, 1.2 * (1 - z) + .2)); } batch(c, P, GOLD, 3); } // 부딪친 불똥
      },
      front(c, t, T) {
        for (let i = 0; i < 7; i++) { const q = back(seg(t, .1 + i * .04, .28 + i * .04)); plate(c, -40 + i * 154, 486 + (1 - q) * 160, 162, 96, i % 2 ? '#666C86' : '#777E99', '#C3C8D6'); }
        for (let i = 0; i < 6; i++) nail(c, mod(R(i + 2) * 1200 + T * 900, 1200) - 120, [40, 464, 96, 474, 214, 452][i], .1, .8 + .4 * R(i)); // 날아드는 쇠못
      },
      band(c, t, T) { for (let i = 8; i >= 0; i--) { const q = back(seg(t, .06 + i * .02, .2 + i * .02)); plate(c, 262 + i * 76, 72 + i * 2 + (1 - q) * 150, 88, 118, i % 2 ? '#666C86' : '#777E99', '#AEB5CA'); } for (let i = 0; i < 3; i++) nail(c, 300 + mod(i * 260 + T * 900, 780), 92 + i * 34, .05, .6); } },
    // 갈고리 낚시: 밧줄 끝의 쇠 갈고리가 휙
    hook: { bg: '#371430',
      back(c, t, T) {
        shape(c, dry(-120, 920, 104, 62, 5, -.05), '#561F40', 0); shape(c, dry(120, 1100, 276, 54, 9, -.05), '#74294A', 0); speed(c, 10, T, '#FFB08A', 10, 440, -.08, 1900);
        for (const [x, y, s, b, d] of [[610, 226, .8, 60, .1], [540, 74, .8, -90, .04], [668, 186, 1.3, -130, 0]]) this.cast(c, x, y, s, b, back(seg(t, .08 + d, .36 + d)), T);
      },
      cast(c, x, y, s, b, k, T) { // 왼쪽 아래에서 던진다. k는 날아간 정도
        if (k <= 0) return; const X = mix(-60, x, k), Y = mix(420, y, k) + 5 * sin(T * 12 + x), a = -.22 + .08 * sin(T * 10 + x) + (1 - k) * 2; batch(c, [ribbon([[X - 330 * s, Y + 70 * s], [X + 40 * s, Y - 62 * s]], u => 26 * s * u)], '#8E3A58');
        rope(c, bez([-90, 470], [X * .35, 440 + b], [X - 170 * s, Y + 90 * s + 14 * sin(T * 14)], [X - 34 * s * cos(a), Y - 34 * s * sin(a)], 26), 9 * s); hook(c, X, Y, a, s);
      },
      front(c, t, T) { rope(c, Array.from({ length: 31 }, (_, i) => [-60 + i * 36, 512 + 15 * sin(i * .55 - T * 14)]), 13); const k = back(seg(t, .2, .46)); hook(c, mix(-200, 770, k), 508, .06, 1); },
      band(c, t, T) { for (let i = 0; i < 3; i++) { const x = mix(200, [330, 520, 738][i], outC(seg(t, .04 + i * .05, .3 + i * .05))) + 40 * T, y = [112, 92, 168][i]; rope(c, Array.from({ length: 15 }, (_, j) => [mix(200, x - 20, j / 14), y + 7 * sin(j * .9 - T * 16) * (1 - j / 14)]), 5.5); hook(c, x, y, 0, [.55, .55, .64][i]); } } },
    // 호랑이 부르기: 민화 호랑이 줄무늬 바람과 발자국
    tiger: { bg: '#5E2418',
      back(c, t, T) {
        shape(c, dry(-120, 920, 100, 66, 2, .04), '#7E3420', 0); shape(c, dry(100, 1100, 290, 60, 7, .04), '#97432A', 0); speed(c, 8, T, '#FFC98A', 20, 440, .04, 1900);
        [[40, -120, .1, 40], [150, 60, 0, 58], [330, -70, .16, 44]].forEach(([y, b, d, w], i) => { const k = outC(seg(t, .06 + d, .36 + d)), v = 16 * sin(T * 9 + i * 2), x = mix(-1100, 0, k) + 22 * t; if (k > 0) stripe(c, bez([x - 80, y + 160], [x + 330, y - 120 + b + v], [x + 610, y + 150 - v], [x + 1010, y - 50 + v], 30), w, i % 2); });
      },
      front(c, t, T) { // 왼쪽에서 오른쪽으로 한 발씩 찍힌다
        for (let i = 0; i < 9; i++) { const q = seg(t, .1 + i * .055, .2 + i * .055); if (q > 0) paw(c, 40 + i * 112, 506 + (i % 2 ? 17 : -17), 1.45, .82 * mix(1.7, 1, back(q)), i % 2 ? GOLD : CREAM); }
      },
      band(c, t, T) { stripe(c, bez([230, 130], [450, 50 + 10 * sin(T * 12)], [640, 210], [1010, 106], 30), 38); for (let i = 0; i < 7; i++) { const q = seg(t, .06 + i * .04, .14 + i * .04); if (q > 0) paw(c, 320 + i * 88, i % 2 ? 176 : 90 + i * 2, 1.5, .42 * mix(1.7, 1, q), CREAM, 3); } } },
    // 가지창 세 번 찌르기: 파란 바람 줄과 창날 셋(셋째가 가장 크다)
    stab: { bg: '#2C1440',
      back(c, t, T) {
        shape(c, dry(-120, 960, 100, 66, 4, -.05), '#2A3C8E', 0); shape(c, dry(60, 1100, 270, 56, 9, -.05), '#2F62D9', 0); speed(c, 16, T, '#7FD6FF', 0, 540, -.08, 2300, 1.3);
        this.jab(c, 720, 60, .86, t - .1); this.jab(c, 846, 176, 1.15, t - .24);
      },
      jab(c, x, y, s, z) { // 콱 나갔다가 살짝 물러난다
        if (z <= 0) return; const k = back(seg(z, 0, .16)), X = mix(-260, x, k) - 26 * seg(z, .16, .4), Y = y + (x - X) * .08, a = -.08; if (z > .02) batch(c, [spin(X, Y, [[-760, -20], [-60, -46], [36, 0], [-60, 46], [-760, 20]], a, s)], '#2CC0F2');
        batch(c, [spin(X, Y, [[-560, -9], [-60, -38], [18, 0], [-60, 38], [-560, 9]], a, s)], '#C9F1FF'); spear(c, X, Y, a, s); const b = seg(z, .1, .3); if (b > 0 && b < 1) batch(c, [-.7, -.25, .25, .7].map(d => spin(X, Y, [[20 + 60 * b, -6 * (1 - b)], [60 + 90 * b, 0], [20 + 60 * b, 6 * (1 - b)]], a + d, s)), WHITE, 3);
      },
      front(c, t, T) { this.jab(c, 900, 500, 1.45, t - .4); },
      band(c, t, T) { speed(c, 9, T, '#2CC0F2', 70, 180, .03, 2300, 1.6); [[620, 86, .5], [740, 176, .6], [845, 122, .85]].forEach(([x, y, s], i) => this.jab(c, x, y, s, t - .06 - i * .1)); } },
    // 황금 부채: 부채가 일으킨 바람에 금빛 잎사귀가 날린다
    fan: { bg: '#471040',
      back(c, t, T) {
        shape(c, dry(-120, 920, 104, 64, 3, .05), '#6B1C55', 0); shape(c, dry(100, 1100, 290, 60, 8, .05), '#8A2C66', 0); const k = back(seg(t, .08, .34)), v = .12 * sin(T * 9);
        batch(c, [gust(-60, 120, 980, 130, 22, seg(t, .05, .35)), gust(60, 330, 1000, 110, 26, seg(t, .1, .4)), gust(-100, 470, 1050, 80, 20, seg(t, .15, .45))], '#D9921C'); batch(c, [gust(-50, 112, 960, 128, 10, seg(t, .05, .35)), gust(80, 320, 960, 108, 12, seg(t, .1, .4))], LEMON);
        if (k > .02) fan(c, 660, 292, 276 * min(1, .5 + k * .5), -1.62 - .95 * k + v, -1.62 + .85 * k + v); this.blow(c, T, 14, 1, 1);
      },
      blow(c, T, n, s, seed) { const L = []; for (let i = 0; i < n; i++) { const q = mod(R(i + seed) + T * (.7 + .4 * R(i + seed + 5)), 1), x = mix(-80, W + 80, q); L.push([x, 30 + 470 * R(i + seed + 3) + 46 * sin(q * 8 + i), -.3 + .8 * sin(q * 9 + i * 2), s * (.7 + .5 * R(i + seed + 7))]); } leaf(c, L); },
      front(c, t, T) { batch(c, [gust(-80, 520, 1120, 60, 15, seg(t, .15, .5))], GOLD, 4); this.blow(c, T, 3, 1.7, 40); const L = []; for (let i = 0; i < 9; i++) L.push([mod(i * 124 + T * 640, 1120) - 80, 508 + 16 * sin(T * 8 + i * 2), .5 * sin(T * 7 + i * 1.7), 1.1]); leaf(c, L); },
      band(c, t, T) { batch(c, [gust(240, 100, 760, 50, 11, 1), gust(230, 180, 780, 40, 9, 1)], AMBER); fan(c, 806, 210, 128, -2.5 + .14 * sin(T * 12), -.75 + .14 * sin(T * 12)); const L = []; for (let i = 0; i < 9; i++) L.push([290 + mod(i * 92 + T * 700, 740), 84 + 100 * R(i + 4) + 8 * sin(T * 12 + i), .7 * sin(T * 9 + i * 2), .62]); leaf(c, L); } },
    // 황금 나막신: 하늘에서 떨어져 쿵, 흙먼지
    clog: { bg: '#4E1632',
      back(c, t, T) {
        shape(c, dry(-120, 940, 90, 62, 5, .03), '#702443', 0); const z = t - .34, b = z > 0 ? Math.exp(-z * 9) * cos(z * 34) : 0, y = mix(-260, 226, inC(seg(t, .12, .34))), g = outC(seg(z, 0, .3)), F = [];
        const S = []; for (let i = 0; i < 7; i++) S.push([[520 + i * 48, -90], [530 + i * 48, -90], [528 + i * 48, y - 170 - 60 * R(i)], [522 + i * 48, y - 170 - 60 * R(i)]]); if (z < .16) batch(c, S, LEMON); // 떨어지는 줄
        shape(c, dry(-160, 1100, 276, 74, 7, 0), '#A34A33', 0); batch(c, [egg(210 * (.4 + .6 * seg(t, .1, .34)), 26, 668, 226)], '#5E2222');
        if (z > 0) { for (const d of [-1, 1]) for (let i = 0; i < 6; i++) F.push([668 + d * (120 + (40 + 32 * i) * g), 226 - (i % 3) * 20 * g - 10 * z, (36 - i * 3.5) * g * (1 - .35 * seg(z, .4, 1.2))]); dots(c, F, '#C77B4E', 4.5); dots(c, F.map(([X, Y, r]) => [X - 3, Y - 4, r * .78]), '#F2C48E'); }
        clog(c, 668, y, -.06 + .05 * b, 1, .2 * max(0, b)); rocks(c, 12, t - .26, 440, 940, () => 280, 12, .8); dust(c, 20, T * .5, 512, 62, '#B4713A', '#D2A05E', 4, 5);
      },
      front(c, t, T) { rocks(c, 5, t - .26, 0, 940, () => 660, 70, 1.4); dust(c, 20, T * .9, 560, 54, '#DDAE6A', '#F7E0AE', 5, 19); },
      band(c, t, T) { dust(c, 40, T * 1.4, 198, 24, '#DDAE6A', '#F7E0AE', 3.5, 8); [370, 590, 805].forEach((x, i) => { const z = t - .16 - i * .1, b = z > 0 ? Math.exp(-z * 12) * cos(z * 40) : 0; clog(c, x + 20 * T, mix(-60, 186, inC(seg(z, -.12, 0))), -.05, .55, .22 * max(0, b)); }); } }
  };
  SCENE.none = { bg: '#3A0D20', // 모르는 스킬: 붓획과 속도선만
    back(c, t, T) { shape(c, dry(-120, 860, 130, 80, 5, .06), WINE, 0); shape(c, dry(60, 1100, 380, 96, 9, .06), DEEP, 0); speed(c, 14, T, '#FF9A7C', 0, 500, .06, 1700, 1.4); },
    front() { } };
  const sceneOf = s => SCENE[s] || SCENE.none;

  // ───────────────────────── 글자와 깃발
  // 한 줄이 통째로 떨어져 쾅 찍힌다. x는 왼쪽 끝, y는 줄 가운데
  function stamp(c, s, x, y, size, t, calm, z0 = 1.75) {
    const n = seg(t, 0, .12); if (n <= 0) return; c.save(); c.font = FONT(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const w = c.measureText(s).width, z = calm ? 1 : t < .12 ? mix(z0, .94, inC(n)) : mix(.94, 1, outC(seg(t, .12, .22))), b = calm ? 1 : seg(t, .1, .3);
    c.translate(x + w / 2, y); c.rotate(-.045);
    if (b > 0 && b < 1) { // 찍히는 순간 양옆으로 튀는 조각
      const P = []; for (let i = 0; i < 12; i++) {
        const d = i % 2 ? 1 : -1, a = (R(i + 4) - .5) * 1.7, q = w * .5 + size * (.1 + 1.1 * outC(b)), r = size * .16 * (1 - b);
        P.push(spin(d * cos(a) * q, sin(a) * size * (.6 + b), [[-r * 1.8, 0], [0, -r * .7], [r * 1.8, 0], [0, r * .7]], d * a));
      }
      batch(c, P, GOLD, 3);
    }
    c.scale(z, z); c.transform(1, 0, -.13, 1, 0, 0); c.globalAlpha *= min(1, n * 8);
    c.lineWidth = size * .41; c.strokeStyle = RED; c.strokeText(s, 0, size * .03);
    c.lineWidth = size * .29; c.strokeStyle = INK; c.strokeText(s, 0, size * .03); // 먹선을 넉넉히 둘러 글자 속 빈칸까지 메운다
    const g = c.createLinearGradient(0, -size * .45, 0, size * .45); for (const [p, q] of [[0, WHITE], [.52, WHITE], [.54, LEMON], [.72, GOLD], [1, '#FF9A2E']]) g.addColorStop(p, q);
    c.fillStyle = g; c.fillText(s, 0, 0); c.restore();
  }
  // 세로 깃발. (x, y)는 깃발 천의 왼쪽 위, w는 폭, size는 글자 크기. 깃대는 오른쪽에 선다
  function banner(c, id, s, x, y, w, size, T, k) {
    if (k <= 0) return; const L = lookOf(id), ch = [...s], h = w * .95 + ch.length * size * 1.04 + size * .3, sw = u => sin(T * 9 + u * 4) * w * .05 * u;
    c.save(); c.translate(x, y); c.rotate(.035); const P = []; for (let i = 0; i <= 8; i++) P.push([sw(i / 8), h * i / 8 * k]);
    const cloth = [...P, [w * .5 + sw(1), h * k - w * .16], [w, h * k], [w, 0]], px = w + w * .1;
    shape(c, [[px - w * .07, -w * .2], [px + w * .07, -w * .2], [px + w * .07, h + w * .2], [px - w * .07, h + w * .2]], '#8A4A2A', 4); shape(c, [[-w * .08, -w * .09], [px, -w * .09], [px, w * .03], [-w * .08, w * .03]], '#8A4A2A', 4);
    dots(c, [[px, -w * .22, w * .12]], GOLD, 4);
    shape(c, cloth, L.flag[0], 4.5); c.beginPath(); poly(c, cloth); c.clip(); batch(c, [[[w * .86, 0], [w, 0], [w, h], [w * .86, h]]], L.c[2]);
    crest(c, id, w * .43, w * .5, w * .3, L.flag[1]); c.font = FONT(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = L.flag[1];
    ch.forEach((q, i) => c.fillText(q, w * .43 + sw((i + 1) / (ch.length + 1)) * .6, w * .95 + size * (i + .52) * 1.04)); c.restore();
  }
  // 대장 그림: 둘레 빛 두 겹 + 본 그림. (x, y)는 얼굴 자리. 그림이 없으면 커다란 표식
  function boss(c, a, L, x, y, hh, rim) {
    const im = a.img; if (!wide(im)) { dots(c, [[x, y, hh * .2]], L.flag[0], 6); crest(c, a.id, x, y, hh * .15, L.flag[1]); return; }
    const w = hh * wide(im) / tall(im), X = x - L.eye[0] * w, Y = y - L.eye[1] * hh; c.imageSmoothingQuality = 'high';
    c.drawImage(tint(im, L.rim[0]), X - rim, Y + rim * .35, w, hh); if (rim > 9) c.drawImage(tint(im, L.rim[1]), X + rim * .8, Y - rim * .3, w, hh); c.drawImage(im, X, Y, w, hh);
  }
  // 뿔난 표시와 콧김(무섭지 않게, 만화처럼)
  function huff(c, x, y, s, t, calm) {
    const k = back(seg(t, .5, .62)), T = calm ? .3 : t; if (k <= 0) return; const v = 1 + .1 * sin(T * 22), A = [];
    for (let i = 0; i < 4; i++) A.push(ribbon(spin(x + s * .5, y - s * .95, bez([5, 30], [7, 12], [12, 7], [30, 5], 6), i * PI / 2 + .2, k * v * s / 105), () => 5 * s / 105)); batch(c, A, RED, 4);
    const q = calm ? .4 : mod((t - .5) * 2.2, 1);
    const F = [0, 1, 2].map(i => [x + s * (.62 + .55 * outC(q) + i * .13), y + s * (.3 - i * .05), s * (.15 - i * .025) * sin(PI * min(1, .25 + q * .75))]); dots(c, F, WHITE, 3.5);
  }

  // ───────────────────────── 화면 전체 장면
  function scene(c, t, a) {
    const L = lookOf(a.id), S = sceneOf(a.skill), T = a.calm ? .4 : t, tt = a.calm ? max(t, .7) : t;
    const hit = a.calm ? 0 : [.4, .54].reduce((s, b) => s + (t > b ? Math.exp(-(t - b) * 16) : 0), 0);
    c.translate(5 * hit * sin(t * 90), 9 * hit * cos(t * 75)); c.fillStyle = S.bg; c.fillRect(-90, -90, W + 180, H + 180); S.back(c, tt, T);
    const n = a.calm ? 1 : outC(seg(t, .05, .24)), z = mix(1.4, 1, n) + (a.calm ? 0 : .03 * t), x = L.at[0] - (1 - n) * 620 + (a.calm ? 0 : 12 * t);
    if (n > 0) { boss(c, a, L, x, L.at[1], L.hh * z, 12); huff(c, x, L.at[1], L.hh === 880 ? 118 : 138, t, a.calm); } S.front(c, tt, T);
    const nm = a.name || '', sp = nm.lastIndexOf(' '), rows = sp > 0 ? [nm.slice(0, sp), nm.slice(sp + 1)] : [nm], two = rows.length > 1;
    const X = i => 494 + (two ? i * 34 : 0), Y = i => two ? 296 + i * 124 : 350, sz = r => min(122, 336 / max(2.4, [...r].length * .9));
    c.font = FONT(100); rows.forEach((r, i) => { // 글자 밑의 어두운 붓획. 배경이 보이게 줄마다 가늘게 긋는다
      const h = a.calm ? 1 : outC(seg(t, .2 + i * .1, .36 + i * .1)), x0 = X(i) - 34, w = c.measureText(r).width * sz(r) / 100 + 84;
      if (h > .04) shape(c, dry(x0, x0 + w * h, Y(i) + 22, sz(r) * .36, 6 + i, -.045), NIGHT, 5);
    });
    banner(c, a.id, a.who || '', 858, 26, 74, 54, T, a.calm ? 1 : back(seg(t, .16, .34)));
    rows.forEach((r, i) => stamp(c, r, X(i), Y(i), sz(r), t - .28 - i * .14, a.calm));
  }
  // ───────────────────────── 싸우는 동안 지나가는 띠(y 40~220)
  function strip(c, t, a) {
    const L = lookOf(a.id), T = a.calm ? 0 : t, Q = (y0, y1, y2, y3) => [[-90, y0], [W + 90, y1], [W + 90, y2], [-90, y3]], B = Q(58, 98, 204, 182);
    if (a.calm) c.globalAlpha *= seg(t, 0, .12) * (1 - seg(t, .8, .95)); else c.translate((back(seg(t, 0, .16)) - 1) * 1080 + inC(seg(t, .77, .95)) * 1120, 0);
    shape(c, Q(49, 89, 214, 192), L.c[2], 4.5); shape(c, B, L.c[0], 3); c.save(); c.beginPath(); poly(c, B); c.clip(); weave(c, a.id, -90, 70, W + 90, 210, T * 200, L.c[1]);
    const Z = []; for (let i = 0; i < 24; i++) { const x = -90 + i * 48, y = 182 + (x + 90) * 22 / 1140; Z.push([[x, y + 4], [x + 24, y - 20], [x + 48, y + 4]]); } batch(c, Z, NIGHT); // 아래 테의 세모 무늬
    speed(c, 7, T, WHITE, 76, 168, .03, 1900, .8);
    if (a.skill === 'rain') for (let i = 0; i < 6; i++) fireArrow(c, 330 + mod(i * 118 + T * 700, 700), 76 + 92 * R(i + 2), .2, .5, T, i);
    else if (a.skill === 'dash') { c.save(); c.translate(0, -300); waves(c, 474, 22, 120, T * 500, DEEP, FOAM); c.restore(); }
    else if (a.skill === 'horn') dust(c, 40, T * 2, 196, 27, '#DDAE6A', '#F7E0AE', 3.5, 8);
    else if (a.skill === 'quake') { const P = []; for (let i = 0; i < 18; i++) P.push([300 + i * 42, 158 + (i % 2 ? 16 : -14) * (.5 + R(i))]); const k = outC(seg(t, .08, .3)); shape(c, ribbon(P, u => (3 + 13 * u) * k), GOLD, 4); }
    else sceneOf(a.skill).band?.(c, a.calm ? .5 : t, T);
    c.restore();
    // 대장: 띠 안쪽 + 머리 부분만 띠 위로 솟게 자른다. y 40보다 위로는 나가지 않는다
    const fx = 176 + (a.calm ? 0 : 26 * t), fy = 138, bw = L.hb * (wide(a.img) ? wide(a.img) / tall(a.img) : 1), px = fx + (L.pop - L.eye[0]) * bw;
    c.save(); c.beginPath(); poly(c, B); c.moveTo(px, 40); c.lineTo(px + bw, 40); c.lineTo(px + bw, 140); c.lineTo(px, 140); c.closePath(); c.clip(); boss(c, a, L, fx, fy, L.hb, 7); c.restore();
    const nm = a.name || '', sz = min(82, 440 / max(3, [...nm].length * .86)), h = a.calm ? 1 : outC(seg(t, .08, .2));
    c.font = FONT(sz); const nw = c.measureText(nm).width;
    if (h > .05) shape(c, dry(338, mix(338, 392 + nw, h), 154, 30, 6, .02), NIGHT, 4); stamp(c, nm, 362, 144, sz, t - .1, a.calm, 1.4);
    banner(c, a.id, a.who || '', 858, 58, 38, 25, T, a.calm ? 1 : back(seg(t, .12, .26)));
  }

  // a = { id, skill, who, name, img, ult, calm }. ult면 1.6초 전체 장면, 아니면 0.95초 띠
  const cutin = {
    dur: .95, ult: 1.6,
    draw(c, t, a) {
      if (!a || t < 0 || t > (a.ult ? 1.6 : .95)) return; c.save(); if (!a.ult) { strip(c, t, a); c.restore(); return; }
      if (a.calm) { c.globalAlpha *= seg(t, 0, .15) * (1 - seg(t, 1.42, 1.6)); scene(c, t, a); c.restore(); return; }
      // 왼쪽에서 덮고 오른쪽으로 쓸려 나간다. 가장자리는 들쭉날쭉한 붓 자국
      const i = outC(seg(t, 0, .13)), o = seg(t, 1.38, 1.6) ** 1.8, xr = mix(-260, W + 260, i), xl = mix(-330, W + 260, o);
      const edge = (x, s) => Array.from({ length: 13 }, (_, j) => [x + 110 - j * 18 + (j % 2 ? 46 : -30) * R(j + s), -50 + j * 54]);
      const E1 = edge(xl, 3), E2 = edge(xr, 8); c.save(); c.beginPath(); poly(c, E1.concat(E2.reverse())); c.clip(); scene(c, t, a); c.restore();
      for (const [E, on] of [[E2, i < 1], [E1, o > 0]]) if (on) for (const [w, col] of [[26, INK], [15, GOLD]]) { c.beginPath(); E.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); ink(c, w, col); }
      c.restore();
    }
  };
  return { cutin };
})();
