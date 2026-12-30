// 장수 뽑기: 기와지붕을 얹은 뽑기 통에서 복주머니가 굴러 나오고, 펑 열리면 그림자로 서 있던 새 장수가 나타난다. 누가 나올지는 growth.js가 정하고 여기서는 보여 주기만 한다
const GACHA = (() => {
  const INK = '#1a2140', GOLD = '#ffc42e', PI = Math.PI, TAU = PI * 2, { sin, cos, abs, min, max, floor, random } = Math, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, out = k => 1 - (1 - k) ** 3, h01 = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
  const FIVE = ['#e8433f', '#2f6fe0', '#ffc42e', '#2fb98a', '#9a63d8', '#ff8fb0', '#f4f1e6'], LEN = { turn: 0.95, drop: 0.75, rise: 0.5, tap: 3.4, open: 0.45, who: 1.15 }, NEXT = { turn: 'drop', drop: 'rise', rise: 'tap', tap: 'open', open: 'who', who: 'new' };
  let S = null, raf = 0;

  // ---------- 그리기 도우미
  const pen = (c, f, w = 5) => { if (f) { c.fillStyle = f; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
  const box = (c, x, y, w, h, r, f, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); pen(c, f, lw); };
  const dot = (c, x, y, r, f, lw = 0) => { c.beginPath(); c.arc(x, y, r, 0, TAU); pen(c, f, lw); };
  const say = (c, s, x, y, size, col, lw = 8) => { c.font = `${size}px Jua,"Malgun Gothic",sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
  // 복주머니. r은 배의 반지름
  function pouch(c, x, y, r, col, rot = 0, sx = 1, sy = 1) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); const w = max(2, r * 0.075); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-0.26 * r, -0.72 * r); c.quadraticCurveTo(-0.5 * r, -1.02 * r, -0.66 * r, -1.3 * r); for (let i = 0; i < 4; i++) c.quadraticCurveTo((-0.5 + i * 0.33) * r, -1.56 * r, (-0.33 + i * 0.33) * r, -1.3 * r); c.quadraticCurveTo(0.5 * r, -1.02 * r, 0.26 * r, -0.72 * r); c.closePath(); pen(c, col, w);
    c.beginPath(); for (const i of [-0.16, 0, 0.16]) { c.moveTo(i * r, -0.8 * r); c.lineTo(i * 2.1 * r, -1.24 * r); } c.lineWidth = w * 0.6; c.stroke();
    c.beginPath(); c.moveTo(-0.26 * r, -0.74 * r); c.bezierCurveTo(-1.02 * r, -0.5 * r, -1.28 * r, 0.62 * r, -0.62 * r, 0.9 * r); c.quadraticCurveTo(0, 1.06 * r, 0.62 * r, 0.9 * r); c.bezierCurveTo(1.28 * r, 0.62 * r, 1.02 * r, -0.5 * r, 0.26 * r, -0.74 * r); c.closePath(); pen(c, col, w);
    c.save(); c.clip(); c.fillStyle = 'rgba(26,33,64,.18)'; c.beginPath(); c.ellipse(0.5 * r, 0.42 * r, 0.7 * r, 0.9 * r, 0.3, 0, TAU); c.ellipse(-0.1 * r, 0.05 * r, 1.02 * r, 0.82 * r, 0, 0, TAU, true); c.fill('evenodd'); c.restore();
    c.beginPath(); c.arc(-0.12 * r, 0.1 * r, 0.74 * r, PI * 1.02, PI * 1.32); c.lineWidth = r * 0.11; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
    dot(c, 0, 0.26 * r, 0.43 * r, GOLD, w * 0.8); say(c, '복', 0, 0.45 * r, 0.54 * r, INK, 0);
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.3 * r, -0.7 * r, 0.24 * r, 0.12 * r, s * 0.5, 0, TAU); pen(c, GOLD, w * 0.7); c.beginPath(); c.moveTo(s * 0.12 * r, -0.66 * r); c.quadraticCurveTo(s * 0.34 * r, -0.5 * r, s * 0.36 * r, -0.28 * r); c.lineWidth = w * 1.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = w * 0.7; c.strokeStyle = GOLD; c.stroke(); dot(c, s * 0.36 * r, -0.22 * r, 0.08 * r, '#ff6a5a', w * 0.6); }
    c.beginPath(); c.roundRect(-0.32 * r, -0.82 * r, 0.64 * r, 0.17 * r, 0.08 * r); pen(c, GOLD, w * 0.8); c.restore();
  }
  // 청사초롱
  function lamp(c, x, y, k, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); box(c, -19, 16, 38, 9, 3, '#6b4024', 4); box(c, -22, 25, 44, 32, 5, '#e8433f', 4); box(c, -22, 55, 44, 26, 5, '#2f6fe0', 4); box(c, -14, 33, 28, 36, 6, 'rgba(255,238,170,.85)', 0); box(c, -19, 81, 38, 8, 3, '#6b4024', 4);
    for (const i of [-9, 0, 9]) { c.beginPath(); c.moveTo(i, 89); c.lineTo(i * 1.2, 108); c.lineWidth = 4; c.strokeStyle = GOLD; c.stroke(); } c.restore();
  }
  const cloud = (c, x, y, k, f) => { c.beginPath(); for (const [a, b, r] of [[-46, 0, 20], [-20, -14, 27], [14, -10, 24], [44, 2, 18], [0, 6, 26]]) { c.moveTo(x + (a + r) * k, y + b * k); c.arc(x + a * k, y + b * k, r * k, 0, TAU); } c.fillStyle = f; c.fill(); };

  // ---------- 뽑기 통. (x, y)는 바닥 가운데, a는 손잡이 각도, m은 달그락거리는 세기
  function machine(c, x, y, k, a, m, t) {
    c.save(); c.translate(x, y); c.scale(k, k); c.rotate(sin(t * 46) * 0.012 * m); c.lineJoin = 'round';
    c.fillStyle = 'rgba(10,14,36,.4)'; c.beginPath(); c.ellipse(0, 2, 178, 20, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) box(c, s * 100 - 24, -24, 48, 26, 5, '#5b3218', 5);
    box(c, -134, -196, 268, 178, 12, '#c8372f', 6); box(c, -122, -184, 244, 154, 7, '#e04b3f', 0); c.fillStyle = 'rgba(26,33,64,.16)'; c.fillRect(-131, -40, 262, 19);
    for (const [u, v] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { c.save(); c.translate(u * 131, v ? -21 : -193); c.scale(-u, v ? -1 : 1); c.beginPath(); c.moveTo(0, 0); c.lineTo(46, 0); c.quadraticCurveTo(36, 12, 28, 12); c.quadraticCurveTo(12, 14, 12, 28); c.quadraticCurveTo(12, 36, 0, 46); c.closePath(); pen(c, GOLD, 4); dot(c, 10, 10, 3.4, INK); c.restore(); }
    // 나오는 구멍
    c.beginPath(); c.moveTo(-54, -26); c.lineTo(-54, -62); c.arc(0, -62, 54, PI, 0); c.lineTo(54, -26); c.closePath(); pen(c, GOLD, 5); c.beginPath(); c.moveTo(-40, -26); c.lineTo(-40, -60); c.arc(0, -60, 40, PI, 0); c.lineTo(40, -26); c.closePath(); pen(c, '#2b1430', 4); box(c, -66, -32, 132, 15, 6, '#8a5430', 5);
    // 유리통과 복주머니
    c.beginPath(); c.roundRect(-116, -372, 232, 172, [30, 30, 6, 6]); pen(c, '#294a86', 0); c.save(); c.clip(); c.fillStyle = '#3a68b4'; c.beginPath(); c.arc(-30, -330, 120, 0, TAU); c.fill();
    for (let r = 3; r >= 0; r--) for (let i = 0; i < 6; i++) { const n = r * 6 + i, hop = abs(sin(t * (15 + h01(n) * 9) + n * 2)) * m * (12 + 20 * h01(n + 40)); pouch(c, -110 + i * 44 + (r % 2 ? 22 : 0) - 4, -218 - r * 34 - hop, 24, FIVE[(n * 5 + r * 3) % 7], (h01(n + 7) - 0.5) * 0.9 + sin(t * 17 + n) * 0.25 * m); }
    c.fillStyle = 'rgba(190,232,255,.14)'; c.fillRect(-116, -372, 232, 172); c.restore(); c.beginPath(); c.roundRect(-116, -372, 232, 172, [30, 30, 6, 6]); pen(c, null, 6); c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.72)'; c.beginPath(); c.moveTo(-94, -334); c.lineTo(-94, -270); c.moveTo(-94, -250); c.lineTo(-94, -243); c.stroke();
    // 기둥, 단청, 기와지붕
    for (const s of [-1, 1]) { box(c, s * 126 - 11, -384, 22, 186, 4, '#1f8f70', 5); for (const v of [-372, -222]) box(c, s * 126 - 11, v, 22, 12, 0, GOLD, 4); }
    box(c, -146, -210, 292, 20, 6, '#6b4024', 5); box(c, -146, -404, 292, 32, 5, '#1f8f70', 5); for (let i = -4; i <= 4; i++) { const f = ['#e8433f', '#2f6fe0', GOLD][(i + 12) % 3]; dot(c, i * 32, -388, 11, '#f4f1e6', 3.5); dot(c, i * 32, -388, 5.5, f); }
    c.beginPath(); c.moveTo(-206, -424); c.quadraticCurveTo(-172, -420, -138, -462); c.lineTo(138, -462); c.quadraticCurveTo(172, -420, 206, -424); c.quadraticCurveTo(196, -402, 164, -400); c.quadraticCurveTo(0, -392, -164, -400); c.quadraticCurveTo(-196, -402, -206, -424); c.closePath(); pen(c, '#2b3350', 6);
    c.save(); c.clip(); for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(i * 18, -464); c.quadraticCurveTo(i * 21, -424, i * 27, -396); c.lineWidth = 8; c.strokeStyle = '#4a5478'; c.stroke(); } c.restore(); for (let i = -6; i <= 6; i++) dot(c, i * 26, -401 + abs(i) * -0.5, 7.5, '#59648c', 3.5);
    c.beginPath(); c.moveTo(-150, -482); c.quadraticCurveTo(-140, -470, -118, -470); c.lineTo(118, -470); c.quadraticCurveTo(140, -470, 150, -482); c.lineTo(146, -454); c.lineTo(-146, -454); c.closePath(); pen(c, '#fbf8ee', 5);
    // 손잡이
    c.save(); c.translate(0, -146); dot(c, 0, 0, 40, '#8a5430', 5); dot(c, 0, 0, 31, GOLD, 4); c.rotate(a); box(c, -46, -10, 92, 20, 10, '#fbf8ee', 5); dot(c, 0, 0, 9, '#e8433f', 4); c.restore(); c.restore();
  }

  // ---------- 바탕. dim이 1이면 장수가 나온 화면
  function yard(c, W, H, t) {
    c.fillStyle = '#1d2857'; c.fillRect(0, 0, W, H); c.fillStyle = '#263468'; c.beginPath(); c.arc(W / 2, H * 0.5, H * 0.56, 0, TAU); c.fill(); c.fillStyle = '#304180'; c.beginPath(); c.arc(W / 2, H * 0.5, H * 0.42, 0, TAU); c.fill();
    for (let i = 0; i < 30; i++) dot(c, h01(i) * W, h01(i + 50) * H * 0.55, 1.5 + h01(i + 90) * 2, `rgba(255,240,190,${0.35 + 0.35 * sin(t * 2 + i)})`); cloud(c, W * 0.12, H * 0.6, 1.5, '#2c3b75'); cloud(c, W * 0.9, H * 0.52, 1.7, '#2c3b75');
    const y = H - 92; c.fillStyle = '#9a5f36'; c.fillRect(0, y, W, H - y); c.fillStyle = '#b87646'; c.fillRect(0, y, W, 16); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); c.lineWidth = 3; c.strokeStyle = 'rgba(26,33,64,.45)'; c.beginPath(); for (let i = -9; i <= 9; i++) { c.moveTo(W / 2 + i * 60, y + 2); c.lineTo(W / 2 + i * 108, H); } c.stroke();
    c.strokeStyle = INK; c.lineWidth = 4; for (const s of [-1, 1]) { const n = max(1, floor((W / 2 - 215) / 96)), X = W / 2 + s * 190, E = W / 2 + s * (W / 2 + 10); c.beginPath(); c.moveTo(X, 66); c.quadraticCurveTo((X + E) / 2, 118, E, 40); c.stroke(); for (let i = 0; i < n; i++) { const u = (i + 0.62) / (n + 0.2), q = 1 - u, lx = q * q * X + 2 * q * u * (X + E) / 2 + u * u * E, ly = q * q * 66 + 2 * q * u * 118 + u * u * 40; lamp(c, lx, ly, 0.92, calm ? 0 : sin(t * 1.6 + i + s) * 0.07); } }
  }
  // 장수 뒤의 연꽃 무늬. 햇살처럼 뻗는 살은 쓰지 않는다
  function bloom(c, x, y, R, n, f, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); for (let i = 0; i < n; i++) { const b = i / n * TAU; c.moveTo(cos(b) * R * 0.82 + R * 0.27, sin(b) * R * 0.82); c.arc(cos(b) * R * 0.82, sin(b) * R * 0.82, R * 0.27, 0, TAU); } c.moveTo(R * 0.86, 0); c.arc(0, 0, R * 0.86, 0, TAU); c.fillStyle = f; c.fill(); c.restore(); }

  // 연출에 쓸 조각을 만들고 동작 줄이기를 켜면 건너뛴다.
  const bits = (n, x, y, v, cols, kind = 0, up = 0) => { if (calm) n = 0; for (let i = 0; i < n; i++) { const a = random() * TAU, q = v * (0.35 + random() * 0.75); S.bits.push({ x, y, vx: cos(a) * q, vy: sin(a) * q - up, g: kind ? 150 : 520, life: kind === 2 ? 1.2 : kind ? 3.4 : 0.9 + random() * 0.5, b: 0, r: kind ? 6 + random() * 5 : 4 + random() * 7, col: cols[floor(random() * cols.length)], rot: random() * 6, kind }); } };
  // 자개 별빛은 짧게 반짝이고 색종이는 천천히 떨어진다.
  function drawBits(c) { for (const p of S.bits) { const k = cl((p.life - p.b) * 3); c.save(); c.translate(p.x, p.y); c.rotate(p.rot + p.b * 5); if (p.kind === 2) {
      const r = p.r * (1 + .5 * cos(17 * p.b)) * cl(1 - p.b / 1.2);
      c.scale(r, r); c.beginPath(); c.moveTo(0, -1.6); c.quadraticCurveTo(.12, -.1, 1, 0); c.quadraticCurveTo(.12, .1, 0, 1.6); c.quadraticCurveTo(-.12, .1, -1, 0); c.quadraticCurveTo(-.12, -.1, 0, -1.6); pen(c, p.col, 0);
    } else if (p.kind) { c.scale(1, cos(p.b * 7 + p.rot)); box(c, -p.r, -p.r * 0.6, p.r * 2, p.r * 1.2, 2, p.col, 2.5); } else dot(c, 0, 0, p.r * k, p.col, 3 * k); c.restore(); } }

  // 새 장수의 그림: 도감에서 쓰는 3D 모습. 3D를 못 쓰는 기기에서는 얼굴 그림
  function figure(h) {
    let im = null; try { im = STAGE3D.dead ? null : STAGE3D.snap(CLASHVIEW.model({ hero: 1, id: h, lv: 1, d: CLASH.C.heroes[h] }), true, {}, '큰', 960); } catch { } if (!im) { im = new Image(); im.src = `concept/web/face_${h}.webp`; return { im, dark: null }; }
    const p = 14, d = document.createElement('canvas'), m = document.createElement('canvas'); d.width = m.width = im.width + p * 2; d.height = m.height = im.height + p * 2; const x = m.getContext('2d'), y = d.getContext('2d'), L = FXH.lookOf(h, 1);
    x.drawImage(im, p, p); x.globalCompositeOperation = 'source-in'; x.fillStyle = L.c[2]; x.fillRect(0, 0, m.width, m.height); for (let i = 0; i < 16; i++) y.drawImage(m, cos(i / 16 * TAU) * p * 0.8, sin(i / 16 * TAU) * p * 0.8); x.fillStyle = INK; x.fillRect(0, 0, m.width, m.height); y.drawImage(m, 0, 0); return { im, dark: d, p };
  }

  // 복주머니와 그림자를 그린 뒤 전신 카드 뒤에 색종이를 뿌린다.
  function paint() {
    const { cv, c, st, t, T } = S, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const r = min(2, devicePixelRatio || 1), pw = Math.round(w * r), ph = Math.round(h * r); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    const k = min(h / 540, w / 700), W = w / k, H = h / k, X = W / 2, Y = H - 74, z = min(0.86, (H - 130) / 482), T0 = calm ? 0 : T; Object.assign(S, { W, H }); c.setTransform(r * k, 0, 0, r * k, 0, 0); c.lineCap = 'round';
    const L = S.h && FXH.lookOf(S.h, 1).c;
    if (st === 'new') {
      c.clearRect(0, 0, W, H);
    } else if (st === 'who' || (st === 'open' && t > .14)) {
      const cx = W * .275, fy = H - 46, q = st === 'open' ? 0 : t, im = S.fig.im, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      c.fillStyle = L[1]; c.fillRect(0, 0, W, H);
      const g = .72 * back(cl(q / .35)); if (g > 0) { bloom(c, cx, H * .48, 262 * g, 12, L[0], T0 * .1); bloom(c, cx, H * .48, 205 * g, 12, L[1], -T0 * .14); }
      c.fillStyle = INK; c.globalAlpha = .28; c.fillRect(0, fy - 4, W, H); c.globalAlpha = 1; c.beginPath(); c.ellipse(cx, fy, 176, 32, 0, 0, TAU); pen(c, L[0], 6); c.beginPath(); c.ellipse(cx, fy - 7, 160, 24, 0, 0, TAU); pen(c, L[1], 5);
      if (iw && st === 'who') {
        const s = min((H - 92) / ih, W * .53 / iw), up = calm ? 1 : back(cl(q / .32)), jig = sin(T0 * 30) * 2.4 * cl(q); c.save(); c.translate(cx + jig, fy + 2); c.scale(s * (2 - up) ** .5, s * up); c.imageSmoothingQuality = 'high';
        if (S.fig.dark) c.drawImage(S.fig.dark, -iw / 2 - S.fig.p, -ih - S.fig.p); else c.drawImage(im, -iw / 2, -ih, iw, ih); c.restore();
      }
      if (st === 'who') for (let i = 0; i < 3; i++) { const a = back(cl((q - .12 - i * .16) / .25)); if (a > 0) say(c, '?', W * (.6 + i * .12), H * (.5 - (i % 2) * .1) + sin(T0 * 6 + i) * 8, 120 * a, L[2], 14); }
      if (st === 'who') say(c, '누구지?', W * .72, H * .74, 54 * back(cl(q / .3)), '#fff', 11);
    } else {
      yard(c, W, H, T0); const turn = st === 'turn' ? t : 9, a = st === 'wait' ? (calm ? 0 : sin(T * 3) * 0.12) : turn < 0.8 ? out(turn / 0.8) * TAU : 0, m = calm ? 0 : st === 'turn' ? sin(cl(t / 0.95) * PI) : st === 'drop' ? 0.12 : 0; machine(c, X, Y, z, a, m, T0);
      if (st === 'wait' && !calm) { const q = (T * 0.9) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.arc(X, Y - 146 * z, (44 + q * 34) * z, 0, TAU); c.lineWidth = 7; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; }
      if (st === 'drop') { const f = t < 0.3 ? -58 + (t / 0.3) ** 2 * 62 : 4 - abs(sin((t - 0.3) / 0.18 * PI)) * (t < 0.48 ? 30 : t < 0.66 ? 9 : 0); pouch(c, X, Y + (f - 20) * z, 34 * z * min(1, 0.55 + t * 2), L[0], t < 0.3 ? -t * 6 : 0, t > 0.3 && t < 0.36 ? 1.18 : 1, t > 0.3 && t < 0.36 ? 0.82 : 1); }
      if (st === 'rise' || st === 'tap' || st === 'open') { const q = st === 'rise' ? cl(t / 0.45) : 1, e = back(q); c.fillStyle = `rgba(18,24,58,${0.66 * q})`; c.fillRect(0, 0, W, H); bloom(c, X, H * 0.5, 190 * out(q), 12, L[1], T0 * 0.3); bloom(c, X, H * 0.5, 150 * out(q), 12, L[2], -T0 * 0.3);
        const p = t % 0.7, sh = st === 'tap' && !calm && p < 0.36 ? sin(p * 62) * 0.13 * (1 - p / 0.36) : 0, big = st === 'open' ? 1 + out(cl(t / 0.14)) * 0.32 : 1 + (st === 'tap' && !calm ? abs(sin(t * 4.5)) * 0.04 : 0), y0 = Y - 16 * z; pouch(c, X, y0 + (H * 0.54 - y0) * out(q), (34 * z + (112 - 34 * z) * e) * big, L[0], sh + (1 - q) * 2.4, 1, 1);
        if (st === 'tap') say(c, '톡 누르면 열려요!', X, H * 0.54 + 176, 34, '#fff', 9); }
      if (st === 'open') { c.globalAlpha = cl(t / 0.14); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    }
    if (st === 'open' && t > 0.14) { c.globalAlpha = 1 - cl((t - 0.14) / 0.31); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    drawBits(c);
  }

  // 복주머니가 열릴 때 3층 누각은 자개 조각을 더 뿌린다.
  function go(st) {
    S.st = st; S.t = 0; S.n = -1; S.root.dataset.st = st; const { W = 960, H = 540 } = S;
    if (st === 'turn') SOUND.play('gacha_turn'); else if (st === 'drop') SOUND.play('gacha_drop'); else if (st === 'open') { SOUND.play('gacha_open'); if (CLASH.C.tier[S.h] === 1) bits(24, W / 2, H * .54, 570, ['#72fcea', '#ffc5e6', '#fff9c0', '#a9caff'], 2, 150); }
    else if (st === 'who') { SOUND.play('gacha_who'); const L = FXH.lookOf(S.h, 1).c; bits(34, W * 0.275, H * 0.5, 460, [L[0], L[2], '#fff', GOLD]); }
    else if (st === 'new') { SOUND.play('gacha_new'); bits(46, W * 0.275, H * 0.42, 520, FIVE, 1, 260); result(); }
  }
  function step(dt) {
    if (!S) return; S.T += dt; S.t += dt; for (const p of S.bits) { p.b += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind) { p.vx *= 1 - dt * 1.6; p.vy = min(p.vy, 150); } } S.bits = S.bits.filter(p => p.b < p.life);
    if (S.st === 'tap') { const n = floor(S.t / 0.7); if (n !== S.n) { S.n = n; SOUND.play('gacha_shake'); } } if (S.t >= (LEN[S.st] || 1e9)) go(NEXT[S.st]);
  }
  const beat = SIXTY();
  function loop(now) { if (!live()) { raf = 0; S = null; return; } raf = requestAnimationFrame(loop); if (!beat(now)) return; const dt = S.last ? min(0.05, (now - S.last) / 1000) : 0; S.last = now; step(dt); if (S) paint(); }
  const live = () => !!S && S.root.isConnected && !S.box.hidden, $ = q => S.root.querySelector(q);
  const STAR = n => `<span class="gc-star"><svg viewBox="0 0 48 48" aria-hidden="true"><use href="#rw-star"/></svg>${n}</span>`;   // 뽑기는 모은 별로 한다
  function count() { $('.gc-n b').innerHTML = STAR(GROWTH.HERO.free); return GROWTH.pulls(S.id); }
  function begin() { if (!GROWTH.pulls(S.id)) return; const h = GROWTH.pull(S.id); S.h = h; S.fig = figure(h); S.fresh.push(h); S.bits = []; count(); $('.gc-card').hidden = true; $('.gc-go').hidden = true; go('turn'); }
  // 전신 카드 옆에서 두 스킬을 소개한다.
  function result() {
    const d = CLASH.C.heroes[S.h], n = count(), b = $('.gc-card'), T = CAMP.TREE[S.h], left = GROWTH.roster(S.id).filter(r => !r.open).length;
    $('.gc-hero').innerHTML = `${TIER.frame(S.h, 'large', S.id.startsWith('sea'))}<img src="${REWARD.body(S.h, 1)}" alt=""><b>${TIER.name(S.h)}</b><h3>${d.name}</h3><p>${REWARD.ROLE[S.h]}</p>`;
    b.innerHTML = `<div class="rw-sash"><i></i><i></i><h2 class="kt-ribbon">새 장수가 왔어요!</h2></div><div class="kt-in">${TIER.stats(S.h)}<ul>${d.sk.map((k, i) => `<li><b>${k.name}</b>${T[i + 1][1]}</li>`).join('')}</ul><div class="gc-btns">${n ? `<button type="button" class="btn on" data-g="more">또 뽑기 ${STAR(GROWTH.PULL)}</button>` : ''}<button type="button" class="btn${n ? '' : ' on'}" data-g="done">장수 고르기</button></div>${left ? '' : '<p class="gc-all">장수를 모두 모았어요!</p>'}</div>`; b.hidden = false;
    b.querySelector('[data-g=done]').onclick = close; const m = b.querySelector('[data-g=more]'); if (m) m.onclick = begin; (m || b.querySelector('[data-g=done]')).focus({ preventScroll: true });
  }
  function press() { if (!S) return; if (S.st === 'wait') begin(); else if (S.st === 'tap' && S.t > 0.15) go('open'); }
  function close() { const s = S; if (!s) return; S = null; cancelAnimationFrame(raf); raf = 0; s.done(s.fresh); }
  // box: 창을 그릴 자리, id: 싸움터, done(새로 온 장수들): 뽑기를 마치면 부른다
  function open(box, id, done) {
    const sea = id.startsWith('sea'); box.innerHTML = `<div class="gc-box"><div class="gc" data-st="wait"><canvas aria-hidden="true"></canvas><div class="gc-top"><h3>${sea ? '바다' : '육지'} 장수 뽑기</h3><span class="gc-n">남은 별 <b></b></span><button type="button" class="btn gc-x">돌아가기</button></div><p class="gc-note">꽝이 없어요.<br>아직 없는 장수가 나와요.</p><button type="button" class="btn on gc-go">손잡이 돌리기 ${STAR(GROWTH.PULL)}</button><div class="gc-hero"></div><div class="gc-card kt-panel" role="status" hidden></div></div></div>`;
    const root = box.querySelector('.gc'), cv = root.querySelector('canvas'); S = { box, id, done, root, cv, c: cv.getContext('2d'), st: 'wait', t: 0, T: 0, bits: [], fresh: [], h: null }; count();
    cv.onclick = press; root.querySelector('.gc-go').onclick = e => { e.stopPropagation(); press(); }; root.querySelector('.gc-x').onclick = () => { SOUND.play('pick'); close(); }; root.onkeydown = e => { if (S?.st === 'tap' && (e.key === ' ' || e.key === 'Enter') && e.target !== root.querySelector('.gc-x')) { e.preventDefault(); press(); } };
    root.querySelector('.gc-go').focus({ preventScroll: true }); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  return { open, pouch, step(d) { step(d); if (S) paint(); }, stop() { cancelAnimationFrame(raf); raf = 0; }, press, get on() { return live(); }, get st() { return S?.st; }, get hero() { return S?.h; } };
})();
