// 이순신, 어영담, 나대용의 2단계, 3단계 스킬에 덧그리는 그림
//  - 이순신: 학 깃털과 흰 학(학익진), 푸른 불길과 물보라 벽, 불용(거북선 돌격)
//  - 어영담: 상괭이와 붉은 도미, 큰 고래(밀물), 자개 조개와 진주, 용오름과 무지개(소용돌이)
//  - 나대용: 단청 널빤지와 금 못, 거북선 설계도와 도장(수리), 톱니바퀴와 금빛 거북선이 솟는 물기둥(변신), 거북선이 뿜는 불(breath)
Object.assign(FXRANK, (() => {
  const { INK, BLUE, NAVY, SKY, AQUA, FOAM, WHITE, GOLD, AMBER, LEMON, RED, ROSE, WINE, FIRE, FLAG, WOOD, WOOD2, WOOD3, IRON, IRON2, PI, TAU, cl, mix, seg, outC, inC, io, back, R, ink, fill, poly, shape, oval, batch, dots, spin, starPts, curl, brush, cloud, fly, ring, sprite, stamp } = RANKKIT;
  const { sin, cos, min, max, abs, floor } = Math, PAPER = '#FFF3D9', TEAL = '#17A596', TEAL2 = '#0F7F80', MINT = '#A6EFE2', PINK = '#FF9EC4', LILAC = '#B79BF5', JADE = '#1F9E7A';
  const life = (t, a, b, i = .15, o = .2) => back(seg(t, a, a + i)) * (1 - inC(seg(t, b - o, b)));
  // 길 글(SVG)로 적은 도형 하나: 먹 테두리와 바탕
  const pth = (c, d, col, w = 4) => { const p = new Path2D(d); c.lineJoin = c.lineCap = 'round'; if (w) { c.lineWidth = w * 2; c.strokeStyle = INK; c.stroke(p); } if (col) { c.fillStyle = col; c.fill(p); } return p; };
  const pen = (c, d, w, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(new Path2D(d)); };
  // 가로와 세로를 따로 늘여 찍기. (ax, ay)는 그림 안의 붙는 점
  const pin = (c, o, x, y, sx, sy, rot, ax, ay, al = 1) => { if (al <= 0 || !sx || !sy) return; c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(rot); c.scale(sx, sy); c.drawImage(o, -ax, -ay, o.w, o.h); c.restore(); };

  // ───────────────────────── 큰 그림 (한 번만 그려 둔다)
  const quill = gold => sprite('r1quill' + !!gold, 46, 108, c => { c.translate(6, 6); const d = 'M17 92 C6 74 4 36 9 18 C12 8 22 8 25 18 C30 36 28 74 17 92Z'; if (gold) { pen(c, d, 13); pen(c, d, 8, GOLD); } pth(c, d, WHITE, gold ? 1.2 : 3.5); pth(c, 'M8 28 C8 20 10 12 17 9 C24 12 26 20 26 28 C22 34 20 30 17 36 C14 30 12 34 8 28Z', gold ? BLUE : NAVY, 0); pen(c, 'M17 88 L17 34', 2.4, gold ? GOLD : SKY); pen(c, 'M22 44 C24 54 23 64 20 74', 2.6, '#CFE6F7'); });
  // 큰 학: 금빛 테두리의 몸통과 날개를 따로 그려 날갯짓한다. 왼쪽으로 난다
  const gild = (c, ds, w = 7) => { for (const [q, col] of [[w + 4, INK], [w, GOLD]]) for (const d of ds) pen(c, d, q * 2, col); };
  const craneBody = () => sprite('r1crane', 500, 200, c => {
    c.translate(10, 6); const leg = 'M330 104 L452 112 M326 112 L446 128', tail = 'M286 74 C330 66 372 80 392 98 L366 98 L384 112 L352 108 L362 124 C330 126 306 122 286 116Z', nk = 'M184 66 C154 54 142 64 118 60 C100 56 84 44 64 44 L56 78 C78 76 92 92 116 98 C140 104 154 116 176 122Z', bd = 'M150 92 C182 50 270 48 336 92 C304 138 204 146 156 118Z', beak = 'M48 52 L4 62 L46 72Z';
    gild(c, [tail, nk, bd, beak, 'M40 58 A21 17 0 1 0 82 58 A21 17 0 1 0 40 58Z']); pen(c, leg, 10); pen(c, leg, 4, GOLD); pen(c, 'M452 112 L470 106 M452 112 L472 116 M446 128 L464 126 M446 128 L462 138', 5);
    pth(c, tail, NAVY, 3.5); pth(c, nk, WHITE, 3.5); pth(c, bd, WHITE, 3.5); pth(c, nk, WHITE, 0); pth(c, 'M168 118 C214 134 280 130 324 98 C300 138 206 146 158 119Z', '#CFE6F7', 0);
    pth(c, 'M60 62 C80 60 96 78 118 84 C144 90 158 104 178 116 C160 120 146 110 120 102 C94 96 82 82 60 82Z', NAVY, 0);
    [FLAG, GOLD, BLUE].forEach((k, i) => { pen(c, `M${206 + i * 26} 62 C${222 + i * 26} 78 ${222 + i * 26} 108 ${204 + i * 26} 126`, 13); pen(c, `M${206 + i * 26} 62 C${222 + i * 26} 78 ${222 + i * 26} 108 ${204 + i * 26} 126`, 7.5, k); }); // 등의 색동 띠
    pth(c, beak, AMBER, 3.5); pen(c, 'M10 62 L44 62', 2); oval(c, 60, 58, 21, 17, WHITE, 3.5); pth(c, 'M42 50 C46 34 70 32 78 48 C68 51 56 55 42 50Z', FLAG, 3); oval(c, 54, 60, 5, 5.6, INK); oval(c, 52.6, 58, 1.8, 1.8, WHITE); pen(c, 'M45 52 L58 53', 3.6); oval(c, 66, 68, 4.5, 2.8, ROSE);
  });
  const craneWing = () => sprite('r1wing', 340, 430, c => { // 어깨가 (130, 410), 위로 펼친 날개
    const N = 15, arm = u => { const a = 1 - u; return [130 * a * a + 2 * a * u * 62 + 112 * u * u, 410 * a * a + 2 * a * u * 280 + 158 * u * u]; };
    const row = (len, w) => { const o = []; for (let i = 0; i < N; i++) { const u = i / (N - 1), [bx, by] = arm(u), a = mix(-.02, -1.72, u ** 1.35), L = len * (.76 + .34 * sin(PI * min(1, u + .06))), C = cos(a), S = sin(a), T = (p, q) => [bx + C * p - S * q, by + S * p + C * q], n = []; for (const s of [1, -1]) for (let k = 0; k <= 12; k++) { const v = (s > 0 ? k : 12 - k) / 12; n.push(T(L * v, s * w * (.55 + .45 * v) * (v > .8 ? Math.sqrt(max(0, 1 - ((v - .8) / .2) ** 2)) : 1))); } o.push({ n, T, L, w }); } return o; };
    const A = row(196, 16), B = row(122, 15), K = row(76, 14), P = []; for (let i = 0; i <= 12; i++) P.push(arm(i / 12)); for (const [q, col] of [[11, INK], [7, GOLD]]) { c.beginPath(); for (const f of A) poly(c, f.n); ink(c, q * 2, col); }
    for (const f of A) { shape(c, f.n, WHITE, 3.2); c.save(); c.beginPath(); poly(c, f.n); c.clip(); c.beginPath(); poly(c, [f.T(f.L * .72, 0), f.T(f.L * .63, f.w * 1.2), f.T(f.L * 1.1, f.w * 1.2), f.T(f.L * 1.1, -f.w * 1.2), f.T(f.L * .63, -f.w * 1.2)]); fill(c, NAVY); c.restore(); }
    for (const f of B) shape(c, f.n, '#BFE4F8', 3.2); K.forEach((f, i) => shape(c, f.n, [BLUE, FLAG, GOLD][i % 3], 3.2)); K.forEach(f => { const p = f.T(f.L * .74, 0); oval(c, p[0], p[1], 5, 5, WHITE); });
    brush(c, P, u => 25 - 19 * u, { col: WHITE, dry: 0, lw: 3, cap: .6 }); for (let i = 0; i < 4; i++) { const p = arm(.16 + i * .22); c.beginPath(); curl(c, p[0], p[1], 12 - i, 1, 0, 1.3); ink(c, 3.4, AQUA); }
  });
  // 물기둥. 밑변 가운데가 (80, 250). 불붙은 것(두 번째 포격)과 푸른빛에 금테를 두른 것(학의 날개)
  const pillar = hot => sprite('r1pillar' + hot, 160, 262, c => {
    const J = [[52, 14, 120, 24], [108, 146, 128, 24], [66, 44, 62, 30], [94, 118, 74, 30], [80, 82, 30, 36]], go = (k, col, dx = 0, dy = 0) => { for (const [x, X, y, q] of J) { c.beginPath(); c.moveTo(x + dx, 248); c.quadraticCurveTo(x + dx, y + 70 + dy, X + dx, y + dy); ink(c, q * k, col); } };
    if (hot) { const F = 'M22 250 C-2 190 22 150 14 104 C36 122 40 104 42 60 C62 78 66 50 78 6 C96 44 98 72 118 54 C118 96 128 118 148 96 C140 146 164 192 138 250Z'; pth(c, F, FIRE, 5); pth(c, 'M36 250 C20 200 40 168 36 138 C52 148 58 126 58 98 C72 106 74 84 80 54 C92 86 98 108 108 98 C108 128 114 146 126 136 C122 170 140 204 124 250Z', GOLD, 0); c.translate(80, 250); c.scale(.72, .66); c.translate(-80, -250); go(1.3, INK); go(1, AQUA); go(.5, WHITE, -3, 4); }
    else { go(1.62, INK); go(1.36, GOLD); go(.98, BLUE); go(.7, AQUA); go(.32, WHITE, -3, 4); for (const [x, y, r] of [[14, 84, 8], [146, 92, 8], [50, 34, 7], [116, 40, 7], [80, 12, 6]]) shape(c, starPts(x, y, r * 1.5, 4, .42), GOLD, 3); }
    dots(c, [20, 42, 62, 80, 98, 118, 140].map((x, i) => [x, 246 - 5 * (i % 2), 11 + 3 * (i % 2)]), FOAM, 3.4);
  });
  // 바다에 남는 학 날개 모양 금빛 물결. 납작하게 눕혀 찍는다
  const wingMark = () => sprite('r1mark', 700, 300, c => {
    const L = [], P = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const r = 1 - i * .17, x = 250 + i * 58, o = []; for (let j = 0; j <= 16; j++) { const v = j / 16; o.push([x + 36 * sin(v * PI) * -1 + 250 * r * v * v, 150 + s * (10 + 128 * r * sin(v * PI * .5))]); } L.push([o, i]); }
    for (const [k, col] of [[4, INK], [0, 0]]) for (const [o, i] of L) brush(c, o, u => k + 9.5 * sin(PI * min(1, .12 + u * .88)) ** .6, { col: col || (i % 2 ? LEMON : GOLD), dry: 0, lw: 0 });
    for (let i = 0; i <= 16; i++) { const v = i / 16; P.push([20 + 440 * v, 150 + 7 * sin(v * 9)]); } brush(c, P, u => 13 * sin(PI * u) ** .6, { col: GOLD, dry: 0, lw: 3.6 });
  });

  // 용머리. 왼쪽을 본다. K: [몸, 배, 밝은 곳, 갈기]
  const drake = (name, K) => sprite('r1drake' + name, 260, 200, c => {
    pth(c, 'M128 48 L176 12 L172 46 L226 26 L204 64 L250 70 L212 94 L246 126 L200 122 L212 164 L166 142 L160 178 L124 146Z', K[3], 5); pth(c, 'M130 60 L164 38 L166 60 L198 50 L184 76 L214 82 L184 98 L206 118 L172 114 L176 140 L142 128Z', K[1], 0);
    pth(c, 'M126 52 C132 26 156 16 176 2 C174 16 178 18 172 26 C184 22 192 20 206 10 C202 34 176 50 150 64Z', LEMON, 4.5); pen(c, 'M140 44 C150 34 160 30 168 26', 3, AMBER);
    pth(c, 'M136 98 L46 92 L36 122 C70 136 112 132 142 122Z', WINE, 4); pth(c, 'M118 122 C96 106 74 112 58 104 C50 112 58 126 76 128Z', ROSE, 0);
    pth(c, 'M148 112 C112 132 66 128 38 112 C24 118 30 142 56 150 C96 162 134 154 156 132Z', K[0], 5); pth(c, 'M42 126 C62 140 104 144 142 134 C120 152 84 152 56 144 C46 140 40 134 42 126Z', K[1], 0); batch(c, [[[48, 118], [56, 104], [64, 122]], [[72, 124], [80, 110], [88, 126]]], WHITE, 2.4);
    pth(c, 'M60 146 L52 172 L76 154 L78 180 L98 156 L110 172 L118 150Z', K[2], 4);
    pth(c, 'M160 62 C146 32 112 28 98 50 C84 56 68 60 50 58 C34 44 8 52 8 76 C8 96 28 102 48 98 C78 102 108 96 134 112 C164 108 174 86 160 62Z', K[0], 5); pth(c, 'M10 82 C14 98 32 100 48 96 C78 100 108 94 134 110 C146 108 154 102 158 94 C130 98 108 86 78 88 C50 90 28 92 10 82Z', K[1], 0);
    batch(c, [[[34, 98], [40, 114], [50, 98]], [[62, 98], [70, 114], [80, 98]], [[92, 98], [99, 113], [109, 100]]], WHITE, 2.4); oval(c, 26, 66, 15, 11, K[2], 3.5); oval(c, 21, 68, 4.4, 4, INK); pen(c, 'M52 72 C64 70 74 74 86 70 M58 80 C70 80 80 82 94 76', 3.5, K[3]);
    oval(c, 112, 66, 15, 14, WHITE, 4); oval(c, 107, 68, 7, 8, INK); oval(c, 105, 65, 2.4, 2.4, WHITE); pth(c, 'M86 54 C94 34 126 32 146 50 L160 44 L150 62 C132 48 108 50 96 62Z', K[2], 4);
    pen(c, 'M20 92 C2 104 2 130 18 146 C28 154 34 146 28 140', 9); pen(c, 'M20 92 C2 104 2 130 18 146 C28 154 34 146 28 140', 4, LEMON);
  });
  // 고래. 왼쪽을 본다
  const whale = () => sprite('r1whale', 430, 260, c => {
    pth(c, 'M286 140 C326 122 342 96 344 72 C318 68 300 48 298 20 C326 22 348 34 358 52 C366 32 388 16 416 16 C414 46 396 68 372 74 C376 118 356 166 308 190Z', '#2F6FD0', 5);
    const B = 'M14 138 C10 72 82 34 164 38 C246 42 296 92 336 112 C344 164 288 222 182 224 C82 226 18 200 14 138Z', body = pth(c, B, '#2F6FD0', 5.5); c.save(); c.clip(body); pth(c, 'M0 60 C80 20 220 30 330 116 L330 90 L200 0 L0 0Z', '#5B9BF0', 0); pth(c, 'M8 142 C62 172 122 176 176 166 C232 156 270 164 312 172 L300 250 L0 250Z', FOAM, 3); for (let i = 0; i < 7; i++) pen(c, `M${20 + i * 8} ${164 + i * 9} C${90 + i * 6} ${186 + i * 9} ${170 + i * 6} ${184 + i * 8} ${262 - i * 8} ${176 + i * 9}`, 3, '#9CCBEA'); c.restore(); pen(c, B + ' M14 142 C62 170 118 176 158 156 C166 150 166 142 160 138', 5);
    for (const [x, y, r, d] of [[214, 104, 24, 1], [262, 126, 17, -1], [170, 78, 15, 1]]) { c.beginPath(); curl(c, x, y, r, d, 0, 1.5); ink(c, 5, AQUA); } dots(c, [[62, 92, 6], [78, 78, 4], [52, 110, 4], [96, 66, 3]], SKY, 0); // 민화 물결무늬
    oval(c, 134, 126, 14, 15, WHITE, 4); oval(c, 130, 128, 8, 10, INK); oval(c, 127, 124, 3, 3, WHITE); oval(c, 154, 150, 12, 7, ROSE); pen(c, 'M116 106 C126 98 142 98 150 106', 5);
    pth(c, 'M196 176 C228 184 254 212 252 248 C216 246 180 222 172 190Z', '#2459B4', 5); pen(c, 'M206 194 C222 204 232 218 236 232', 4, '#5B9BF0');
  });
  const porpoise = () => sprite('r1porpoise', 124, 74, c => { const b = pth(c, 'M8 38 C8 18 40 10 66 18 C84 23 92 30 100 30 L116 12 C120 26 116 38 108 42 C114 48 116 58 110 66 L94 48 C74 58 44 62 26 54 C14 50 8 46 8 38Z', '#C3CCF5', 4); c.save(); c.clip(b); pth(c, 'M4 44 C30 56 66 54 96 44 L90 72 L10 72Z', WHITE, 0); pth(c, 'M20 20 C44 12 70 18 96 32 C70 24 44 22 20 30Z', '#E6EAFF', 0); c.restore(); oval(c, 30, 34, 4, 4.6, INK); oval(c, 38, 42, 5, 3, ROSE); pen(c, 'M10 42 C18 48 24 48 30 45', 3); pth(c, 'M52 50 C62 54 66 64 62 72 C50 68 44 60 44 52Z', '#93A0E0', 3); });
  const bream = () => sprite('r1bream', 62, 46, c => { pth(c, 'M40 22 L58 8 L54 23 L58 38Z M22 10 C30 2 40 6 44 14Z', FLAG, 3); const b = pth(c, 'M4 24 C12 6 36 6 46 23 C36 40 14 40 4 24Z', '#FF6B6B', 3); c.save(); c.clip(b); pth(c, 'M0 28 C14 34 34 34 48 26 L40 46 L8 46Z', '#FFD9D0', 0); c.restore(); oval(c, 14, 21, 3, 3.4, INK); dots(c, [[26, 16, 2], [33, 18, 2], [30, 23, 2]], SKY, 0); });
  // 자개빛 조개, 진주, 불가사리
  const clam = () => sprite('r1clam', 52, 48, c => { const b = pth(c, 'M26 44 L18 40 C2 32 0 14 10 8 C16 2 22 4 26 4 C30 4 36 2 42 8 C52 14 50 32 34 40Z', PINK, 3.5); c.save(); c.clip(b); for (const [x, col] of [[6, LILAC], [17, '#FFD3E6'], [28, SKY], [39, '#FFD3E6']]) { c.beginPath(); poly(c, [[26, 44], [x - 1, 0], [x + 7, 0]]); fill(c, col); } c.restore(); pen(c, 'M26 40 L12 12 M26 40 L22 7 M26 40 L31 7 M26 40 L41 12', 2, '#C2559A'); });
  const pearl = () => sprite('r1pearl', 34, 34, c => { oval(c, 17, 17, 12, 12, '#EBDDFF', 3); oval(c, 19, 20, 8, 7, PINK); oval(c, 16, 17, 8.5, 8, WHITE); oval(c, 13, 13, 3, 2.4, SKY); });
  const seaStar = () => sprite('r1star', 46, 46, c => { shape(c, starPts(23, 24, 18, 5, .5, -PI / 2), '#FF8A5C', 3.5); dots(c, [0, 1, 2, 3, 4].map(i => [23 + 9 * cos(i * TAU / 5 - PI / 2), 24 + 9 * sin(i * TAU / 5 - PI / 2), 2.4]), LEMON, 0); });
  const rainbow = () => sprite('r1rainbow', 520, 270, c => { const C = [FLAG, GOLD, '#4CC46A', '#3B8DF0', LILAC]; c.lineCap = 'butt'; c.beginPath(); c.arc(260, 262, 212, PI, TAU); c.lineWidth = 90; c.strokeStyle = INK; c.stroke(); C.forEach((k, i) => { c.beginPath(); c.arc(260, 262, 245 - i * 16.4, PI, TAU); c.lineWidth = 17; c.strokeStyle = k; c.stroke(); }); });
  // 물보라 벽 한 조각. 밑변 가운데가 (70, 150)
  const spray = () => sprite('r1spray', 140, 156, c => { c.lineCap = 'round'; const L = [[40, 8, 62, 22], [100, 132, 66, 22], [56, 34, 28, 26], [86, 104, 36, 25], [70, 70, 18, 27]], go = (w, col, dx, k) => { c.strokeStyle = col; for (const [x, X, y, q] of L) { c.lineWidth = q * w + (w > 1 ? 0 : 0); c.beginPath(); c.moveTo(x + dx, 150); c.quadraticCurveTo(x + dx, y + 40 + k, X + dx, y + k); c.stroke(); } }; go(1.36, INK, 0, 0); go(1, '#58CFF2', 0, 0); go(.52, WHITE, -3, 3); dots(c, [[8, 40, 6], [46, 12, 5], [96, 14, 6], [132, 44, 6], [22, 30, 4], [118, 26, 4]], FOAM, 3); });
  // 단청 널빤지와 금 못
  const deco = () => sprite('r1deco', 136, 40, c => { const b = pth(c, 'M6 8 L130 5 L132 33 L5 35Z', JADE, 4); c.save(); c.clip(b); for (const s of [-1, 1]) { const x = 68 + s * 50, T = l => l.map(([u, v]) => [x + s * u, v]); c.beginPath(); poly(c, T([[-16, 0], [30, 0], [30, 40], [-16, 40], [-4, 20]])); fill(c, FLAG); c.beginPath(); poly(c, T([[-9, 0], [-3, 0], [9, 20], [-3, 40], [-9, 40], [3, 20]])); fill(c, WHITE); c.beginPath(); poly(c, T([[-1, 0], [5, 0], [17, 20], [5, 40], [-1, 40], [11, 20]])); fill(c, GOLD); } c.restore(); dots(c, [0, 1, 2, 3, 4, 5].map(i => [68 + 8.5 * cos(i * PI / 3), 20 + 8.5 * sin(i * PI / 3), 5]), PINK, 2); oval(c, 68, 20, 5, 5, GOLD); });
  const nail = () => sprite('r1nail', 40, 84, c => { pth(c, 'M14 22 L26 22 L23 62 L20 78 L17 62Z', GOLD, 4); pth(c, 'M21 22 L26 22 L23 62 L20 78Z', AMBER, 0); pth(c, 'M5 10 C10 4 30 4 35 10 L34 23 L6 23Z', GOLD, 4); pth(c, 'M10 10 C16 7 24 7 29 10 L28 14 L11 14Z', LEMON, 0); });
  const gear = iron => sprite('r1gear' + iron, 120, 120, c => { const p = []; for (let i = 0; i < 10; i++) for (const [d, r] of [[-.2, 42], [-.13, 54], [.13, 54], [.2, 42]]) { const a = i * TAU / 10 + d; p.push([60 + cos(a) * r, 60 + sin(a) * r]); } shape(c, p, iron ? IRON2 : GOLD, 4.5); oval(c, 60, 60, 34, 34, iron ? IRON : AMBER); oval(c, 60, 60, 27, 27, iron ? '#D7DCE6' : LEMON); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; oval(c, 60 + cos(a) * 19, 60 + sin(a) * 19, 5.5, 5.5, iron ? IRON : AMBER); } oval(c, 60, 60, 10, 10, iron ? FLAG : BLUE, 3.5); });
  // 거북선 설계도: 종이와 먹선을 따로 그려 먹선이 차례로 드러난다
  const SHIP = [[[-.56, -.38], [.62, -.38], [.57, -.14], [.4, -.02], [-.34, -.02], [-.48, -.14]], [[-.54, -.5], [.6, -.5], [.6, -.36], [-.54, -.36]], [[-.32, -.5], [-.26, -.6], [-.1, -.69], [.12, -.73], [.34, -.69], [.5, -.6], [.57, -.5]], [[-.4, -.4], [-.52, -.42], [-.53, -.5], [-.66, -.46], [-.68, -.52], [-.56, -.57], [-.69, -.6], [-.67, -.69], [-.54, -.7], [-.4, -.78], [-.42, -.7], [-.28, -.7], [-.36, -.62], [-.26, -.56], [-.36, -.52]]];
  const PW = 480, PH = 236, sheet = () => sprite('r1sheet', PW, PH, c => { pth(c, 'M26 22 L454 16 L456 218 L24 222Z', PAPER, 5); c.beginPath(); for (let x = 62; x < 440; x += 38) { c.moveTo(x, 24); c.lineTo(x, 214); } for (let y = 48; y < 210; y += 34) { c.moveTo(32, y); c.lineTo(448, y); } ink(c, 1.6, '#D9C28E'); for (const x of [6, 446]) { pth(c, `M${x} 6 h28 v224 h-28Z`, '#C98B4A', 4.5); c.fillStyle = '#E8B878'; c.fillRect(x + 4, 8, 7, 220); pth(c, `M${x + 6} 0 h16 v8 h-16Z M${x + 6} 228 h16 v8 h-16Z`, FLAG, 3); } });
  const plan = () => sprite('r1plan', PW, PH, c => {
    const h = 224, X = 246, Y = 206, m = p => p.map(q => [X + q[0] * h, Y + q[1] * h]), F = ['#D99A5B', BLUE, '#8792AA', GOLD]; SHIP.forEach((p, i) => shape(c, m(p), F[i], 3.6));
    c.save(); c.beginPath(); poly(c, m(SHIP[2])); c.clip(); c.beginPath(); for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { const x = X - .36 * h + i * 19 + (j % 2) * 9.5, y = Y - .75 * h + j * 14; for (let k = 0; k < 7; k++) { const a = k * PI / 3 + PI / 6; k ? c.lineTo(x + cos(a) * 11, y + sin(a) * 9) : c.moveTo(x + cos(a) * 11, y + sin(a) * 9); } } ink(c, 2.2); c.restore();
    batch(c, [-.18, -.02, .14, .3, .44].map((u, i) => m([[u - .025, [-.65, -.7, -.72, -.69, -.63][i]], [u, [-.65, -.7, -.72, -.69, -.63][i] - .1], [u + .025, [-.65, -.7, -.72, -.69, -.63][i]]])), WHITE, 2.4); for (let i = 0; i < 5; i++) { oval(c, X + (-.4 + i * .22) * h, Y - .43 * h, 7, 7, INK); oval(c, X + (-.4 + i * .22) * h, Y - .43 * h, 3.4, 3.4, FLAG); } pen(c, `M${X - 60} ${Y - 30} L${X - 84} ${Y + 6} M${X - 20} ${Y - 30} L${X - 40} ${Y + 6} M${X + 20} ${Y - 30} L${X + 6} ${Y + 6} M${X + 62} ${Y - 30} L${X + 54} ${Y + 6}`, 5); oval(c, X - .5 * h, Y - .63 * h, 5, 5, INK);
    pen(c, 'M118 36 L394 36 M118 28 L118 44 M394 28 L394 44 M420 66 L420 200 M412 66 L428 66 M412 200 L428 200', 3, FLAG); // 치수를 잰 붉은 줄
  });
  const seal = () => sprite('r1seal', 112, 112, c => { pth(c, 'M10 14 C34 6 78 8 102 12 C106 40 104 78 100 102 C72 106 36 106 12 100 C6 74 8 40 10 14Z', FLAG, 4); pen(c, 'M20 22 C44 18 72 18 92 22 C94 46 94 70 91 92 C66 95 42 95 21 91 C18 66 18 44 20 22Z', 4, PAPER); c.font = '40px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = PAPER; c.fillText('완성', 56, 59); });

  // ───────────────────────── 이순신
  const lvOf = e => cl(Math.round(e.lv || 1), 1, 3);
  const boat = (e, t, i) => { const F = FXH.yi1.fleet(e, t), f = F[i % F.length]; return [f.x - f.h * .55, f.y - f.h * .42]; };
  // 불꽃 포탄: k는 날아간 만큼, up은 솟는 높이, z는 크기
  const fireShot = (c, f, x, y, k, up, z) => { if (k <= 0 || k >= 1) return; const pt = u => [mix(f[0], x, u), mix(f[1], y - 10, u) - sin(u * PI) * up], P = []; for (let j = 0; j < 9; j++) P.push(pt(mix(max(0, k - .42), k, j / 8))); brush(c, P, u => 1 + 12 * z * u, { col: FIRE, dry: 0, lw: 3 }); brush(c, P.slice(2), u => .6 + 7 * z * u, { col: GOLD, dry: 0, lw: 0 }); const p = pt(k); dots(c, [[p[0], p[1], 9 * z]], IRON, 3.4); dots(c, [[p[0] - 3 * z, p[1] - 3 * z, 3 * z]], LEMON, 0); };
  // 기둥 하나가 솟았다 꺼진다
  const surge = (c, hot, x, y, n, D, z, lean = 0) => { if (n <= 0 || n >= D) return; const s = back(min(1, n / .13)) * (1 - inC(seg(n, D * .5, D))); pin(c, pillar(hot), x, y, z * (.8 + .2 * s + .25 * seg(n, D * .5, D)), z * s, lean, 80, 250); };
  const spark = (c, x, y, r, n, col) => { if (n < 0 || n > .12) return; const g = r * (n < .04 ? .8 + 8 * n : 1.12 - (n - .04) * 7); shape(c, starPts(x, y, g, 7, .46, .3), col, 4); shape(c, starPts(x, y, g * .6, 7, .46, .3), WHITE, 0); };
  // 끝내기: 학의 앞 날개가 지나는 x가 곧 맞는 자리다(rules.js의 rank와 같은 식)
  const sweep = (t, e) => { const S = e.step || { end: 2.8, run: .7 }, L = e.lane(0); return { q: (t - S.end) / S.run, L: L[0], y: L[1], at: x => S.end + S.run * cl((e.hero.x - x) / max(1, e.hero.x - L[0])) }; };
  const COL = Array.from({ length: 16 }, (_, i) => [(floor(i / 2) + .45 + .3 * (i % 2)) / 8, (i % 2 ? [3.9, 1.2] : [-4.4, -1.5])[(i >> 1) % 2]]).sort((a, b) => a[1] - b[1]);
  function bigCrane(c, t, e) {
    const W = sweep(t, e), up = seg(t, 2.36, 2.8), q = W.q; if (up <= 0 || q >= 1.4) return; const hx = e.hero.x, k = max(0, q) + 1.6 * max(0, q - 1), away = io(seg(q, 1, 1.4));
    const x = mix(hx + 60, hx, up) + (W.L - hx) * k, y = mix(e.hero.y + 30, W.y - 46, outC(up)) - 150 * away + (e.calm ? 0 : 10 * sin(k * TAU * 1.6)), s = .68 * mix(.3, 1, back(up)), beat = e.calm ? 0 : cos(k * TAU * 1.6), f = q < 0 ? mix(.35, 1.12, back(up)) : .92 + .2 * beat, sw = q < 0 ? mix(.55, -.12, up) : .06 - .2 * beat;
    c.save(); c.translate(x, y); c.rotate(-.05 + .12 * away); c.scale(s, s); for (const d of [-1, 1]) pin(c, craneWing(), 20, d * 8, .64, -d * .64 * f, d * -sw, 130, 410); pin(c, craneBody(), 0, 0, 1.02, 1.02, 0, 262, 98); c.restore();
  }
  const yi1 = {
    under(c, t, e) {
      const H = FXH.yi1, lv = lvOf(e), T = e.calm ? 0 : t; if (t > H.dur) H.under(c, t, e); // 배들은 두 번째 포격이 끝날 때까지 남는다
      const q = 1 - inC(seg(t, lv > 2 ? 2.8 : 2.5, lv > 2 ? 3.1 : 2.82)), n = 17, o = quill(lv > 2), z = lv > 2 ? .92 : .8; // 초승달 바깥으로 활짝 펴지는 학 깃털
      if (q > 0) for (let i = 0; i < n; i++) { const u = (i / (n - 1) * 2 - 1) * 1.04, k = back(seg(t, .16 + abs(u) * .22, .46 + abs(u) * .22)) * q; if (k < .04) continue; const p = H.bow(e, u), w = 16 + 46 * max(0, cos(u * 1.32)), a = u * 1.15 + .06 * sin(T * 6 + i), s = (.74 + .38 * cos(u * 1.2)) * k * z; pin(c, o, p[0] + w * .9, p[1] + 2 + u * 6, s, s, PI / 2 + a, 23, 96); }
      const S = e.step || { echo: 2.05, gap: .07 }; (e.spots2 || []).forEach(([x, y], i) => { // 두 번째 포격이 떨어질 자리와 불붙은 바다
        const a = S.echo + S.gap * i, k = seg(t, 1.72, 1.86) * (t < a ? 1 : 0), m = t - a, g = e.size; if (k > 0) ring(c, x, y + 3, 30 * g * (1.4 - .4 * k), 12 * g * (1.4 - .4 * k), 5 * k, FIRE); if (m < 0 || m > .85) return; const r = outC(min(1, m / .16)) * (1 - inC(seg(m, .5, .85))); oval(c, x, y + 4, 50 * g * r, 19 * g * r, FIRE, 3.5); oval(c, x, y + 4, 34 * g * r, 12 * g * r, GOLD); if (m < .4) ring(c, x, y + 4, 90 * g * outC(m / .4), 36 * g * outC(m / .4), 8 * (1 - m / .4), LEMON);
      });
      if (lv < 3) return; const W = sweep(t, e), hx = e.hero.x;
      if (W.q > 0) { // 학이 지나간 만큼 드러나는 금빛 날개 물결과 물기둥의 고리
        const x = mix(hx, W.L, min(1.1, W.q)), al = 1 - inC(seg(t, 3.66, 3.9)), sx = (hx - W.L + 60) / 700; c.save(); c.beginPath(); c.rect(x + 20, -1000, 3000, 3000); c.clip(); pin(c, wingMark(), (hx + W.L) / 2 + 10, W.y + 6, sx, 1.02 + .03 * sin(T * 7), 0, 350, 150, al); c.restore();
        for (const [u, d] of COL) { const cx = mix(hx - 20, W.L + 24, u), m = (t - W.at(cx)) / .4; if (m > 0 && m < 1) ring(c, cx, W.y + d * e.TZ, 78 * outC(m), 30 * outC(m), 9 * (1 - m), FOAM); }
        if (W.q < 1.1) oval(c, x + 30, W.y + 34, 150, 30, 'rgba(26,33,64,.34)');
      }
      if (W.q < 0) { const k = seg(t, 2.36, 2.8); if (k > 0) { ring(c, hx, e.hero.y + 4, 190 * outC(k), 74 * outC(k), 12 * (1 - k), GOLD); ring(c, hx, e.hero.y + 4, 120 * outC(k), 46 * outC(k), 8 * (1 - k), FOAM); } bigCrane(c, t, e); }
    },
    over(c, t, e) {
      const H = FXH.yi1, lv = lvOf(e), z = lv > 2 ? 1.35 : 1, S = e.step || { echo: 2.05, gap: .07 }; if (t > H.dur) H.over(c, t, e);
      (e.spots || []).forEach(([x, y], i) => { const a = H.at(i), k = seg(t, a - .3, a), n = t - a; if (k > 0 && k < 1) fireShot(c, boat(e, t, i * 5 + 2), x, y, k, 100, z); if (n > 0 && n < .42) { const q = n / .42, L = []; for (let j = 0; j < 5; j++) { const p = fly(x, y - 14, n, i * 7 + j, 170 * z, 190 * z, 520); L.push(starPts(p[0], p[1], 9 * z * (1 - q) + 1, 4, .4, j)); } batch(c, L, i % 2 ? GOLD : FIRE, 2.4); } });
      // 한 번 더: 여덟 척이 한꺼번에 쏘고, 불붙은 물기둥이 줄지어 선다
      const E = (e.spots2 || []).map((p, i) => [p[0], p[1], i, S.echo + S.gap * i]), v = t - H.volley; if (E.length && v > 0 && v < .3) { const M = []; for (let i = 0; i < 8; i++) { const b = boat(e, t, i), g = (1 - v / .3) * 20 * z; M.push(starPts(b[0] - 14 * z, b[1], g, 5, .5, i)); } batch(c, M, FIRE, 3.4); batch(c, M.map(p => { const x = p.reduce((s, a) => s + a[0], 0) / p.length, y = p.reduce((s, a) => s + a[1], 0) / p.length; return p.map(a => [mix(x, a[0], .55), mix(y, a[1], .55)]); }), LEMON, 0); }
      for (const [x, y, i, a] of E) fireShot(c, boat(e, t, i), x, y, seg(t, H.volley, a), 90 + 14 * i, 1.2 * z);
      for (const [x, y, i, a] of E.slice().sort((p, q) => p[1] - q[1])) { const n = t - a; surge(c, 1, x, y + 6, n, .6, .43 * e.size, (R(i) - .5) * .16); spark(c, x, y - 14, 34 * e.size, n, LEMON); if (n > 0 && n < .5) { const L = []; for (let j = 0; j < 5; j++) { const p = fly(x, y - 40, n, i * 9 + j + 30, 230 * z, 260 * z, 760); L.push(starPts(p[0], p[1], 10 * z * (1 - n / .5) + 1, 4, .42, j)); } batch(c, L, i % 2 ? GOLD : FIRE, 2.6); } }
      if (lv < 3) return; const W = sweep(t, e), hx = e.hero.x; if (W.q <= 0) return;
      for (const [u, d] of COL) { const x = mix(hx - 20, W.L + 24, u), y = W.y + d * e.TZ, n = t - W.at(x); surge(c, 0, x, y + 6, n, .44, .62 + .1 * R(u * 90), .1); } // 날개가 스친 자리마다 물기둥
      const hits = []; for (const f of e.foes || []) { const p = f.x === undefined ? f : [f.x, f.y], n = t - W.at(p[0]); if (p[0] < hx) hits.push([p[0], p[1] - 24, n]); } // 맞은 적
      if (W.q < 1.15) { const x = mix(hx, W.L, W.q), g = sin(PI * cl(W.q / 1.15)) ** .4, P = []; for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; P.push([x - 66 + 150 * u * u, W.y - 40 + u * 226]); } const w = m => u => m * g * sin(PI * u) ** .7; brush(c, P, w(25), { col: GOLD, dry: 0, lw: 4 }); brush(c, P, w(17), { col: AQUA, dry: 0, lw: 0 }); brush(c, P.map(p => [p[0] - 4, p[1]]), w(7), { col: WHITE, dry: 0, lw: 0 }); } // 날개 앞의 바람 칼날
      bigCrane(c, t, e); for (const [x, y, n] of hits) { spark(c, x, y, 58, n * .6, GOLD); if (n > 0 && n < .4) dots(c, [0, 1, 2].map(j => [x + 30 + 26 * j + 60 * n, y + 22 + 5 * (j % 2), (11 - 2.5 * j) * (1 - n / .4)]), FOAM, 3); } // 맞은 별과 밀려나는 물거품
      for (let i = 0; i < 14; i++) { const x0 = mix(hx - 30, W.L + 40, (i + .5) / 14), n = t - W.at(x0) - .06; if (n <= 0) continue; const al = min(1, n * 8) * (1 - inC(seg(t, 3.68, 3.9))), a = R(i) * 6 + (e.calm ? 0 : 4 * sin(n * 5 + i)); pin(c, quill(true), x0 + 34 * sin(n * 5 + i * 2), W.y - 150 + 110 * R(i + 20) + 120 * n, .62, .62 * (.55 + .45 * cos(n * 7 + i)), a, 23, 54, al); } // 흩날리는 깃털
    }
  };
  const Y0 = e => e.from || e.caster, yiPass = (x, e) => { const x0 = Y0(e)[0], k = cl((x0 - x) / max(1, x0 - 110)); return .5 + 1.45 * (k / 1.2) ** (1 / 1.08); };
  function walls(c, t, e, back1) { const F = []; // 배가 지나간 양옆으로 솟는 물보라 벽
    const [x0, y] = Y0(e), o = spray(); for (let i = 0; i < 12; i++) { const x = mix(x0 - 10, 96, i / 11), n = t - yiPass(x, e) + .04, q = n / .62; if (q <= 0 || q >= 1) continue; const s = back(min(1, q * 3.2)) * (1 - inC(seg(q, .45, 1))) * (.8 + .3 * R(i)), h = back1 ? 1 : .6; pin(c, o, x + (R(i + 9) - .5) * 14, y + (back1 ? -26 : 62), (back1 ? .86 : .74) * (i % 2 ? 1 : -1), s * h, e.calm ? 0 : .05 * sin(t * 12 + i), 70, 148); for (const d of [-26, 0, 26]) F.push([x + d + 6 * R(i), y + (back1 ? -25 : 61) + 3 * sin(d + i), (13 + 6 * R(i + d + 40)) * min(1, s)]); } dots(c, F, FOAM, 3.4);
  }
  // 불용의 몸: 거북선을 휘감는 물결 모양 길
  const coil = (t, e, sx, y, u) => { const w = e.calm ? 0 : sin(t * 9 - u * 7) * 7; return [sx - 128 + u * 480, y - 84 - (92 - 26 * u) * cos(u * TAU * 1.12) + w]; };
  function wyrm(c, t, e, sx, y, a, b, g) {
    const P = [], n = 26, L = min(b, g); if (L - a < .06) return; for (let i = 0; i < n; i++) P.push(coil(t, e, sx, y, mix(a, L, i / (n - 1)))); const w = v => { const u = mix(a, L, v); return 25 * min(1, (1.02 - u) * 2.1) * (.8 + .3 * sin(min(1, u * 2.4) * PI / 2)); };
    const D = []; for (let i = 1; i < n - 1; i++) { const p = P[i], q = P[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / d, ty = (q[1] - p[1]) / d, r = w(i / (n - 1)), f = 1 + (e.calm ? 0 : .25 * sin(t * 26 + i * 2)); D.push([[p[0] + ty * r * .7 - tx * 11, p[1] - tx * r * .7 - ty * 11], [p[0] + ty * r * (1.9 * f) + tx * 20, p[1] - tx * r * (1.9 * f) + ty * 20], [p[0] + ty * r * .7 + tx * 11, p[1] - tx * r * .7 + ty * 11]]); } batch(c, D, RED, 3.2); // 등의 불꽃 갈기
    brush(c, P, w, { col: FIRE, dry: 0, lw: 4, cap: .9, fine: false }); const B = P.map((p, i) => { const q = P[min(n - 1, i + 1)], o = P[max(0, i - 1)], d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, r = w(i / (n - 1)) * .5; return [p[0] - (q[1] - o[1]) / d * r, p[1] + (q[0] - o[0]) / d * r]; }); brush(c, B, v => w(v) * .4, { col: GOLD, dry: 0, lw: 0 });
    c.beginPath(); for (let i = 2; i < n - 2; i += 2) { const p = P[i], q = P[i + 1], an = Math.atan2(q[1] - p[1], q[0] - p[0]), r = w(i / (n - 1)) * .5, x = p[0] + sin(an) * r * .5, z = p[1] - cos(an) * r * .5; c.moveTo(x + cos(an + 1.3) * r, z + sin(an + 1.3) * r); c.arc(x, z, r, an + 1.3, an - 1.3, true); } ink(c, 3, WINE); // 비늘
  }
  const yi = {
    under(c, t, e) { walls(c, t, e, true); if (e.lv < 3 || t < .6) return; const sx = FX_JOSEON.yi.x(t, e); if (sx > -420) wyrm(c, t, e, sx, Y0(e)[1], .43, 1, outC(seg(t, .6, 1.02))); },
    over(c, t, e) {
      const lv = lvOf(e), sx = FX_JOSEON.yi.x(t, e), y = Y0(e)[1], H = lv > 2 ? 200 : 164, g = back(seg(t, .62, .86)); if (t > .6 && sx > -H) { // 불길을 감고 도는 푸른 불
        const mx = sx - .44 * H, my = y + 22 - .465 * H, L = H * 1.26 * (lv > 2 ? 1.08 : 1.3) * g; const O = [], N = [], M = []; for (let i = 0; i < 16; i++) { const u = ((i >> 1) / 8 + t * (e.calm ? .4 : 1.7)) % 1, a = u * 8 - t * (e.calm ? 2 : 7) + (i % 2) * PI, X = mx - 4 - u * L * 1.06, Y = my - u * L * .1 + sin(a) * (8 + 54 * u), r = (7 + 12 * u) * min(1, (1.02 - u) * 5) * g, w = 7 * cos(a); for (const [l, k] of [[O, 1], [N, .66], [M, .34]]) l.push([[X + r * k, Y], [X + r * .6 * k, Y - r * .8 * k], [X - r * .5 * k, Y - r * .72 * k], [X - r * 1.5 * k, Y - r * .5 * k + w * k], [X - r * 2.7 * k, Y + w * 1.6 * k], [X - r * 1.4 * k, Y + r * .4 * k + w * k], [X - r * .4 * k, Y + r * .8 * k], [X + r * .6 * k, Y + r * .76 * k]]); } for (const [l, col, lw] of [[O, BLUE, 3.2], [N, AQUA, 0], [M, FOAM, 0]]) { c.beginPath(); for (const p of l) RANKKIT.soft(c, p); if (lw) ink(c, lw * 2); fill(c, col); }
        const S = []; for (let i = 0; i < 7; i++) { const q = (t * 1.6 + R(i)) % 1; S.push([mx - L * (.5 + .75 * q), my + (R(i + 5) - .5) * 150 * q - 20 * q, 9 * sin(PI * q)]); } dots(c, S, SKY, 2.6); }
      walls(c, t, e, false); if (lv < 3 || t < .6 || sx < -420) return;
      const k = outC(seg(t, .6, .86)); wyrm(c, t, e, sx, y, .02, .5, outC(seg(t, .6, 1.02))); const p = coil(t, e, sx, y, 0), b = coil(t, e, sx, y, .5); cloud(c, b[0] + 4, b[1] + 6, 25 * k, { col: LEMON, shade: GOLD, line: FIRE }); stamp(c, drake('fire', [FIRE, GOLD, LEMON, RED]), p[0] - 48, p[1] + 10, 1.02 * k, e.calm ? -.06 : -.06 + .06 * sin(t * 10));
    }
  };

  // ───────────────────────── 어영담
  const eo1 = {
    under() { },
    over(c, t, e) {
      const y0 = e.y0 - 8, y1 = e.y1 + 10, hx = FXH2.eo1.at(t, e), lv = lvOf(e), g = back(seg(t, .46, .66)) * (1 - inC(seg(t, 1.3, 1.66)));
      const o = porpoise(), b = bream(), n = g < .05 ? 0 : lv > 2 ? 3 : 5; // 파도 등을 타고 뛰는 상괭이와 붉은 도미
      for (let i = 0; i < n; i++) { const q = ((t - .46) * 1.15 + [.1, .55, .28, .8, .42][i]) % 1, yy = mix(y0 + 26, y1 + 4, lv > 2 ? [.02, .2, .98][i] : (i + .5) / n), X = hx + (lv > 2 ? 150 : 128) - 150 * q, j = sin(q * PI), s = 1.05 * g * min(1, j * 2.6); if (e.x1 !== undefined && X > e.x1) continue; pin(c, o, X, yy - 24 - 66 * j, s, s, -.75 * cos(q * PI) * -1, 60, 38); if (q < .24 || q > .78) { const w = q < .24 ? q / .24 : (1 - q) / .22, D = []; for (let k = 0; k < 6; k++) { const a = -PI * (k + .5) / 6; D.push([X + (q < .24 ? 30 : -20) + cos(a) * 26 * (1.3 - w * .4), yy - 12 + sin(a) * 22 * (1.3 - w * .4), 6 * w * g]); } dots(c, D, FOAM, 2.6); } }
      for (let i = 0; i < (n ? 9 : 0); i++) { const q = ((t - .46) * 1.5 + R(i + 30)) % 1, j = sin(q * PI), yy = mix(y0 + 20, y1 - 4, R(i + 12)); pin(c, b, hx + 60 + 90 * R(i + 3) - 60 * q, yy - 20 - 52 * j, .62 * g * min(1, j * 3), .62 * g * min(1, j * 3), .9 * cos(q * PI), 28, 23); }
      if (lv > 2 && t > .45 && t < 1.72) { // 파도 머리가 고래가 되어 밀고 간다
        const o = whale(), up = back(seg(t, .46, .74)), dn = inC(seg(t, 1.28, 1.7)), m = (y0 + y1) / 2 + 26, bob = e.calm ? 0 : 6 * sin(t * 11), sink = (1 - up) * 210 + dn * 230, x = hx + 92, base = m + 92, s = .92, r = -.06 + .3 * (1 - up) - .32 * dn + (e.calm ? 0 : .03 * sin(t * 9));
        c.save(); c.beginPath(); c.rect(x - 330, base - 420, 660, 420); c.clip(); stamp(c, o, x, m - 38 + sink + bob, s, r); c.restore();
        const F = []; for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1; F.push([x + u * 190, base - 4 - 9 * (1 - u * u) + 4 * sin(t * 9 + i * 2), (15 + 9 * R(i + 2)) * min(1, up) * (1 - dn * .85) * (1 - .35 * u * u)]); } dots(c, F, SKY, 4); dots(c, F.map(p => [p[0] - 2, p[1] - 4, p[2] * .78]), WHITE, 0);
        const w = life(t, .72, 1.4, .14, .25); if (w > .04) { const X = x - 44, Y = m - 128 + bob, h = 84 * w, D = []; for (const d of [-1, 1]) { const P = []; for (let i = 0; i < 9; i++) { const u = i / 8; P.push([X + d * 52 * u * u, Y - h * sin(u * 2.25)]); } brush(c, P, u => 11 - 3 * u, { col: MINT, lite: WHITE, fine: false, dry: 0, lw: 3.4 }); } for (let i = 0; i < 8; i++) { const q = (t * 2.2 + i / 8) % 1; D.push([X + (i % 2 ? 1 : -1) * (30 + 46 * q), Y - h * .8 + 70 * q * q, 7 * (1 - q) * w]); } dots(c, D, FOAM, 2.6); } // 숨구멍 물줄기
      }
    }
  };
  const EO = [4, 5.2, 6.4], EOZ = [3, 3.9, 4.8], pool = e => { const s = e.target || e.lane(.5); return [s[0], s[1], EO[lvOf(e) - 1] * e.TX, EOZ[lvOf(e) - 1] * e.TZ]; };
  const eo = {
    under(c, t, e) {
      const [x, y, RX, RY] = pool(e), g = back(seg(t, .56, .86)) * (1 - inC(seg(t, 2.92, 3.2))), sp = e.calm ? 1.1 : 2.6, rot = t * sp;
      if (e.lv > 2) { const k = life(t, 2.86, 3.86, .26, .24); if (k > .04) pin(c, rainbow(), x, y - 26, 1.02 * k, 1.02 * k, 0, 260, 262, min(1, k)); } // 물기둥 뒤로 뜨는 오색 무지개
      if (g < .04) return;
      for (let i = 0; i < 3; i++) { const P = []; for (let j = 0; j < 20; j++) { const u = j / 19, a = rot * 2 + i * TAU / 3 + .5 + u * 2.7, r = 1.04 - .8 * u; P.push([x + cos(a) * RX * r * g, y + 7 * u + sin(a) * RY * r * g]); } brush(c, P, u => (1.5 + 7 * sin(PI * min(1, .1 + u * .9))) * g, { col: i ? i > 1 ? '#FFC1DC' : LILAC : PINK, dry: 0, lw: 2.2 }); } // 자개빛 물줄기
      const n = lvOf(e) > 2 ? 12 : 9, S = []; for (let i = 0; i < n; i++) { const a = rot + i * TAU / n, r = i % 3 === 2 ? .66 : .98, X = x + cos(a) * RX * r * g, Y = y + sin(a) * RY * r * g, o = [clam, pearl, i % 2 ? seaStar : clam][i % 3](), s = [1, .95, .85][i % 3] * g * (.92 + .16 * sin(a)); pin(c, o, X, Y - 4 - 4 * abs(sin(t * 5 + i)), s, s * .88, i % 3 === 1 ? 0 : .5 * sin(rot * 1.4 + i), o.w / 2, o.h / 2); const q = (t * 1.3 + R(i)) % 1; S.push(starPts(X + 14, Y - 20 - 12 * q, 10 * sin(q * PI) * g, 4, .26, -PI / 2)); } batch(c, S, WHITE, 2);
    },
    over(c, t, e) {
      const [x, y, RX, RY] = pool(e), G = seg(t, .8, 2.9); if (G > 0 && G < 1) { const S = []; for (let i = 0; i < 7; i++) { const q = (t * .8 + i / 7) % 1, a = i * 2.4 + t * (e.calm ? .5 : 1.6); S.push([x + cos(a) * RX * .95, y + sin(a) * RY * .95 - 62 * q, 7.5 * sin(PI * q)]); } dots(c, S.filter((_, i) => i % 2), PINK, 2.4); dots(c, S.filter((_, i) => !(i % 2)), '#EBDDFF', 2.4); } // 떠오르는 진주 거품
      for (let i = 0; i < 12; i++) { const u = t - 3.04 - (i % 3) * .05, k = 1 - seg(u, .52, .7); if (u < 0 || k <= 0) continue; const d = i / 11 * 2 - 1, o = [clam, pearl, seaStar][i % 3](), s = [1.05, 1.1, .95][i % 3] * k; pin(c, o, x + d * (30 + 330 * u) * (.75 + .4 * R(i)), y - 70 - (560 + 190 * R(i + 6)) * u + 1080 * u * u, s, s, e.calm ? d : d * u * 9, o.w / 2, o.h / 2); } // 물기둥에서 함께 솟는 조개와 진주
      if (e.lv < 3) return; const up = outC(seg(t, 2.78, 3.12)), dn = inC(seg(t, 3.42, 3.82)); if (up <= 0 || dn >= 1) return;
      // 하늘로 솟는 용오름: 위로 갈수록 넓어지며 비틀린다
      const top = min(y - 60, max(56, y - 280)), h = (y + 10 - top) * up, z = 1 - dn, w = u => (30 + 20 * (1 - u) ** 4 + 74 * u ** 2.2) * z, sw = u => (e.calm ? 0 : 9 * sin(u * 6 - t * 12)) * u, A = [], B = []; for (let i = 0; i <= 18; i++) { const u = i / 18, Y = y + 10 - h * u; A.push([x + sw(u) - w(u), Y]); B.push([x + sw(u) + w(u), Y]); } const P = A.concat(B.reverse()); if (z < .06) return;
      shape(c, P, AQUA, 4.5); c.save(); c.beginPath(); poly(c, P); c.clip(); for (let j = 0; j < 9; j++) { const u = ((j + t * (e.calm ? 1 : 5)) % 9) / 9 * 1.12 - .06, Y = y + 10 - h * u, W = w(cl(u)) + 8, X = x + sw(u); c.beginPath(); c.moveTo(X - W, Y - 26); c.quadraticCurveTo(X - W * .1, Y + 26, X + W, Y - 6); c.lineTo(X + W, Y + 8 + 7 * u); c.quadraticCurveTo(X - W * .1, Y + 44 + 8 * u, X - W, Y - 12); c.closePath(); fill(c, [WHITE, SKY, '#1B8FDB'][j % 3]); } c.restore();
      const k = min(1, up * 1.2) * z, Yt = y + 10 - h, C = []; for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; C.push([x + sw(1) + u * 128 * k, Yt + 14 * u * u + 4 * sin(t * 8 + i), (25 + 9 * R(i)) * k]); } dots(c, C, SKY, 4.5); dots(c, C.map(p => [p[0] - 3, p[1] - 6, p[2] * .76]), WHITE, 0); for (const d of [-1, 1]) { c.beginPath(); curl(c, x + d * 74 * k, Yt - 4, 20 * k, d, d > 0 ? 0 : PI, 1.4); ink(c, 5 * k, '#1B8FDB'); }
      const D = [], N = []; for (let i = 0; i < 26; i++) { const q = ((t - 2.95) * 1.7 + R(i)) % 1; if (t < 3.02) break; const d = (R(i + 40) - .5) * 2, X = x + d * (60 + 190 * q ** .7), Y = Yt + 10 - 40 * sin(min(1, q * 2) * PI) * .6 + (y + 20 - Yt) * q * q, r = (5 + 4 * R(i + 7)) * k; (i % 3 ? D : N).push([[X, Y - r * 2.6], [X + r, Y], [X + r * .6, Y + r * .9], [X - r * .6, Y + r * .9], [X - r, Y]]); } batch(c, D, SKY, 2.4); batch(c, N, WHITE, 2.4); // 쏟아지는 물
      const F = []; for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1; F.push([x + u * 92, y + 12 + 3 * sin(t * 12 + i), (13 + 8 * R(i + 3)) * k]); } dots(c, F, FOAM, 3.6);
    }
  };

  // ───────────────────────── 나대용
  const TOK = [.5, .72, .94], crew = e => e.units && e.units.length ? e.units.slice(0, 14) : [e.hero];
  const na1 = {
    under(c, t, e) {
      if (e.lv > 2) { // 배들 뒤 하늘에 펼쳐지는 거북선 설계도
        const L = crew(e), mx = L.reduce((a, s) => a + s.x, 0) / L.length, k = back(seg(t, .04, .3)) * (1 - inC(seg(t, 1.52, 1.76))), hit = seg(t, .94, 1.12), x = cl(mx - 150, 230, 640), y = 172 + (e.calm ? 0 : 5 * sin(hit * PI) * (hit < 1 ? 1 : 0)), al = 1 - seg(t, 1.6, 1.78); if (k > .03) {
          c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(-.035); c.scale(.86, .86); pin(c, sheet(), 0, 0, k, .82 + .18 * min(1, k), 0, PW / 2, PH / 2); const q = io(seg(t, .24, .84)); if (q > 0) { c.save(); c.beginPath(); c.rect(-PW / 2, -PH / 2, PW * (.06 + .94 * q), PH); c.clip(); pin(c, plan(), 0, 0, k, min(1, k), 0, PW / 2, PH / 2); c.restore(); }
          if (q > 0 && q < 1) { const X = -PW / 2 + PW * (.06 + .94 * q), Y = 40 * sin(t * 24); c.beginPath(); poly(c, [[X, Y], [X + 10, Y - 22], [X + 40, Y - 84], [X + 54, Y - 78], [X + 24, Y - 16]]); ink(c, 7); fill(c, WOOD); shape(c, [[X, Y], [X + 9, Y - 24], [X + 25, Y - 17]], INK, 0); } // 먹선을 긋는 붓
          const s = t < .94 ? mix(2.6, 1, inC(seg(t, .74, .94))) : 1 + .16 * sin(PI * seg(t, .94, 1.08)); if (t > .76) stamp(c, seal(), -150, 56, s * 1.02, .16, seg(t, .76, .86)); if (hit > 0 && hit < 1) { const D = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; D.push([-150 + cos(a) * (58 + 46 * outC(hit)), 56 + sin(a) * (58 + 40 * outC(hit)), 7 * (1 - hit) * (.6 + R(i))]); } dots(c, D, FLAG, 2.4); } c.restore(); }
      }
      for (const [i, s] of crew(e).entries()) { const g = life(t, .5 + (i % 5) * .03, 1.76, .2, .26); if (g > .03) { const D = []; ring(c, s.x, s.y + 2, s.h * .74 * g, s.h * .29 * g, 5, '#55D6A2'); for (let j = 0; j < 6; j++) { const a = j * PI / 3 + t * (e.calm ? .4 : 2); D.push([s.x + cos(a) * s.h * .74 * g, s.y + 2 + sin(a) * s.h * .29 * g, 5]); } dots(c, D, j2(i), 2.2); } }
    },
    over(c, t, e) {
      const L = crew(e), a = deco(), b = nail(); L.forEach((s, n) => { // 단청 널빤지가 붙고 금 못이 꽝꽝 박힌다
        const T = t - (n % 5) * .03, k = s.h / 82, out = 1 - inC(seg(T, 1.5, 1.74)), x = s.x - s.h * .04, y = s.y - s.h * .24, q = seg(T, .34, .5); if (q <= 0 || out <= .02) return; const f = 1 - inC(q), z = k * .98 * out * (1 + .12 * sin(PI * seg(T, .5, .62))); pin(c, a, x + 90 * f, y - 120 * f, z, z, -.05 + f * 3, 68, 20);
        for (let j = 0; j < 2; j++) { const H = TOK[j + 1], u = seg(T, H - .22, H), X = x + (j ? 44 : -44) * k, Y = y; if (u <= 0) continue; const d = (1 - inC(u)) * 96 * k, p = T < H ? 1 : .42; if (u < 1) pin(c, b, X, Y - 4 - d, .9 * k, .9 * k, 0, 20, 78); else { oval(c, X, Y, 9 * k * out, 9 * k * out, GOLD, 3); oval(c, X - 2 * k, Y - 2 * k, 4 * k * out, 3.4 * k * out, LEMON); const v = seg(T, H, H + .3); if (v < 1) { const S = []; for (let i = 0; i < 5; i++) { const w = -PI * (i + .5) / 5, r = (14 + 34 * outC(v)) * k; S.push(starPts(X + cos(w) * r, Y + sin(w) * r, 9 * k * (1 - v), 4, .34, w)); } batch(c, S, GOLD, 2.2); } } }
      });
    }
  };
  const j2 = i => i % 2 ? PINK : GOLD;
  const HIT = [.6, .8, 1], docks = e => { const a = (e.units || []).filter(u => /^(panok|geobuk)/.test(u.id)).slice(0, 6); if (a.length) return a.map(u => ({ x: u.x, y: u.y, h: /^geobuk/.test(u.id) ? u.h : u.h * 104 / 78 })); const p = e.target || e.lane(.5); return [{ x: p[0], y: p[1] + 20, h: 104 }]; };
  // 거북선이 왼쪽으로 뿜는 불(rules의 breath). 0.2초에 끝까지 닿아 적을 때리고, 0.42초부터 입에서 떨어져 나간다. 금빛 거북선은 굵은 금빛 불에 파란 불꽃 테두리가 붙는다
  const drop = (x, y, r, a) => spin(x, y, [[-r * 2.1, 0], [-r * .7, -r * .62], [r * .1, -r * .9], [r * .8, -r * .5], [r, 0], [r * .8, r * .5], [r * .1, r * .9], [-r * .7, r * .62]], a);
  const breath = {
    dur: .7,
    over(c, t, a) {
      const g = a.gold, L = a.len * (g ? 1.12 : .95), W = a.half * (g ? .86 : .5), sl = g ? .1 : .16, u1 = outC(seg(t, 0, .2)), u0 = io(seg(t, .4, .7)) * .96, fat = min(1, t * 9) * (1 - io(seg(t, .46, .69))), ph = a.calm ? 3 : t * 26; if (u1 - u0 < .03 || fat < .04) return;
      const P = (u, w) => [a.x - u * L, a.y + u * L * sl + w], wide = u => { const v = (u - u0) / (u1 - u0), cap = max(0, 1 - max(0, (v - .5) / .5) ** 1.9) * (u0 > 0 ? min(1, v * 5) : 1); return W * fat * (.16 + .84 * u ** .75) * cap; };
      const body = (k, m) => { const A = [], B = [], n = 20; for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * m * i / n, w = wide(u0 + (u1 - u0) * i / n) * k; A.push(P(u, -w * (1 + .3 * abs(sin(u * 8 - ph))))); B.push(P(u, w * (1 + .3 * abs(sin(u * 8 - ph + 1.3))))); } return A.concat(B.reverse()); };
      const T = [], T2 = []; for (let i = 0; i < (g ? 14 : 6); i++) { const q = (t * 2.6 + R(i + 3)) % 1, u = u0 + (u1 - u0) * (.25 + .8 * q), s = i % 2 ? 1 : -1; (i % 4 < 2 ? T : T2).push(drop(...P(u, s * wide(min(u, u0 + (u1 - u0) * .8)) * 1.18), W * (.18 + .16 * R(i)) * fat * sin(PI * min(1, .25 + q * .75)), -s * .5)); } // 옆으로 튀는 불꽃 혀
      batch(c, T, g ? AQUA : FIRE, 3); batch(c, T2, g ? '#2E7BF0' : FIRE, 3);
      shape(c, body(1, 1), g ? '#2E7BF0' : FIRE, g ? 5 : 3.5); if (g) { shape(c, body(.84, .97), AQUA, 0); shape(c, body(.72, .95), FIRE, 0); } shape(c, body(g ? .62 : .64, .92), GOLD, 0); shape(c, body(g ? .38 : .34, .78), LEMON, 0); if (g) shape(c, body(.16, .6), WHITE, 0);
      const h = seg(t, .18, .62); if (h > 0 && h < 1) { const [X, Y] = P(.9, 0), r = W * (g ? 1.05 : 1.25) * back(min(1, h * 3)) * (1 - inC(h)); shape(c, starPts(X, Y, r, 8, .56, h * .6, .82), g ? GOLD : FIRE, 3.5); shape(c, starPts(X, Y, r * .58, 8, .56, .3 - h * .6, .82), g ? WHITE : LEMON, 0);
        const S = []; for (let i = 0; i < (g ? 12 : 6); i++) { const p = fly(X, Y, h * .5, i * 7 + 2, W * 9, W * 7, 700); S.push([p[0], p[1], W * .15 * (1 - h)]); } dots(c, S, g ? LEMON : GOLD, 2.4); } // 맞은 자리에서 터지는 불똥
    }
  };
  // 금빛 거북선이 솟는 자리: 나대용 앞 2.6칸, 가운데 줄
  const isle = e => { const a = e.lane(0), b = e.lane(1), w = (b[0] - a[0]) / (e.len || 24), y = (e.lanes?.[0] || e.lane)(.5)[1]; return { x: e.target ? e.target[0] : cl(e.hero.x - 2.6 * w, a[0] + 4 * w, b[0] - w), y, w }; };
  const near = (c, p, k) => { c.translate(p.x, p.y); c.scale(k, k); c.translate(-p.x, -p.y); }, POP = .55;   // 솟는 장면 전체의 크기: POP × e.size
  const FIVE = [[BLUE, NAVY, SKY], [FLAG, WINE, ROSE], [GOLD, AMBER, WHITE], [WHITE, SKY, BLUE], ['#3A4468', INK, '#9AA6CE']];   // 오방색: 파랑, 빨강, 노랑, 흰, 먹 [바탕, 그늘, 줄]
  // 물 위에 새겨지는 금빛 귀갑무늬 고리
  const goldSeal = () => sprite('r1goldseal', 420, 420, c => { const o = 210; c.beginPath(); c.arc(o, o, 190, 0, TAU); c.lineWidth = 30; c.strokeStyle = INK; c.stroke(); c.lineWidth = 20; c.strokeStyle = GOLD; c.stroke(); c.beginPath(); c.arc(o, o, 193, 0, TAU); c.lineWidth = 6; c.strokeStyle = LEMON; c.stroke();
    c.beginPath(); c.arc(o, o, 112, 0, TAU); c.lineWidth = 16; c.strokeStyle = INK; c.stroke(); c.lineWidth = 9; c.strokeStyle = GOLD; c.stroke(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, H = r => [0, 1, 2, 3, 4, 5].map(k => [o + cos(a) * 151 + cos(a + k * PI / 3) * r, o + sin(a) * 151 + sin(a + k * PI / 3) * r]); shape(c, H(24), i % 2 ? AQUA : GOLD, 4); shape(c, H(12), i % 2 ? WHITE : LEMON, 0); } });
  const na = {
    under(c, t, e) {
      const D = docks(e), lv = lvOf(e), z = .78 * (e.size || 1), g = life(t, .5, lv > 2 ? 1.62 : 2.2, .24, .28), T = e.calm ? t * .6 : t * 3.4;
      if (g > .03) D.forEach((s, i) => { const h = s.h * z; stamp(c, gear(0), s.x + h * .66, s.y - h * .6, h / 120 * 1.1 * g, T + i); stamp(c, gear(1), s.x - h * .6, s.y - h * .74, h / 120 * .86 * g, -T * 1.3 + i); stamp(c, gear(1), s.x + h * 1.08, s.y - h * .12, h / 120 * .66 * g, -T * 1.6 + i); });
      D.forEach(s => { const q = life(t, 1, lv > 2 ? 2.2 : 2.5, .2, .4); if (q > .03) ring(c, s.x, s.y, s.h * .86 * q, s.h * .32 * q, 5, lv > 2 ? GOLD : FIRE); }); // 변신한 배 밑의 빛나는 자국
      if (lv < 3) return; const p = isle(e), sw = seg(t, 1.12, 1.6), k = back(seg(t, 1.56, 1.84)), out = 1 - inC(seg(t, 2.7, 3));
      c.save(); near(c, p, POP * (e.size || 1.3));
      if (sw > 0 && t < 1.9) { const q = outC(sw) * (1 - seg(t, 1.7, 1.9)); oval(c, p.x, p.y, 128 * q, 48 * q, '#0E3E78', 0); oval(c, p.x, p.y, 92 * q, 34 * q, INK, 0); for (let i = 0; i < 3; i++) { const v = (sw * 1.7 + i / 3) % 1; ring(c, p.x, p.y, 150 * (1 - v) * q + 12, 56 * (1 - v) * q + 5, 4 * v + 1, i % 2 ? GOLD : SKY); } } // 물속에서 다가오는 큰 그림자와 빨려드는 물결
      if (k > 0) { c.save(); c.globalAlpha *= out; c.translate(p.x, p.y + 4); c.scale(1, .4); stamp(c, goldSeal(), 0, 0, .98 * k, e.calm ? 0 : t * .5); c.restore(); }
      for (let i = 0; i < 3; i++) { const q = seg(t, 1.6 + i * .16, 2.3 + i * .2); if (q > 0 && q < 1) ring(c, p.x, p.y + 4, 120 + 230 * outC(q), 46 + 92 * outC(q), 15 * (1 - q), i % 2 ? FOAM : GOLD); }
      c.restore();
    },
    over(c, t, e) {
      const lv = lvOf(e), D = docks(e), big = .8 * (e.size || 1); D.forEach((s, n) => { const h = s.h * big; // 변하는 순간 터지는 색 구름과 튀어 나가는 톱니. 불을 뿜는 1.35초에는 걷힌다
        for (let i = 0; i < 6; i++) { const q = seg(t, .96 + i * .02, 1.46 + i * .03); if (q <= 0 || q >= 1) continue; const a = PI * (1.04 + i * .185), r = h * (.5 + .62 * outC(q)); cloud(c, s.x + cos(a) * r, s.y - h * .18 + sin(a) * r * .72, h * .25 * sin(PI * min(1, .3 + q * .7)), { col: ['#FFD9A8', '#FFC7DC', '#C4F1FF'][i % 3], shade: [FIRE, RED, AQUA][i % 3], line: [FLAG, WINE, BLUE][i % 3], flip: i > 2 }); }
        for (let i = 0; i < 5; i++) { const u = t - HIT[i % 3], k = 1 - seg(u, .45, .75); if (u < 0 || k <= 0) continue; const p = fly(s.x, s.y - h * .5, u, i * 5 + n * 17 + 3, 330, 330, 620); stamp(c, gear(i % 2), p[0], p[1], .4 * k, u * 9 * (i % 2 ? 1 : -1)); }
        if (lv > 2) { const q = seg(t, 1.02, 1.5); if (q > 0 && q < 1) { const H = []; for (let j = 0; j < 7; j++) { const a = j * PI / 3, d = j < 6 ? h * .3 * outC(min(1, q * 2)) : 0, X = s.x + cos(a) * d * 1.1, Y = s.y - h * .42 + sin(a) * d * .9, r = h * .15 * sin(PI * min(1, .2 + q * .8)); H.push([0, 1, 2, 3, 4, 5].map(k => [X + cos(k * PI / 3 + PI / 6) * r, Y + sin(k * PI / 3 + PI / 6) * r])); } c.beginPath(); for (const p of H) poly(c, p); ink(c, 8); c.beginPath(); for (const p of H) poly(c, p); ink(c, 4, GOLD); } } // 배마다 켜지는 귀갑무늬
      });
      if (lv < 3 || t < 1.4) return; const p = isle(e), o = spray(), wob = e.calm ? 0 : 1; c.save(); near(c, p, POP * (e.size || 1.3));
      // 오방색 구름이 배 둘레로 피어난다
      FIVE.forEach((K, i) => { const q = seg(t, 1.66 + i * .03, 2.62 + i * .06); if (q <= 0 || q >= 1) return; const a = PI * (1.02 + i * .24), r = 60 + 120 * outC(min(1, q * 1.5)); cloud(c, p.x + 6 + cos(a) * r * 1.12, p.y - 46 + sin(a) * r * .86 - 12 * q, 46 * back(min(1, q * 3.4)) * (1 - inC(seg(q, .5, 1))), { col: K[0], shade: K[1], line: K[2], flip: i > 2 }); });
      // 큰 물기둥: 1.42초부터 부풀어 1.6초에 가장 높고, 좌우로 갈라지며 배가 드러난다
      for (const [dx, sx, sy, t0, t1, push] of [[-34, 1.5, 1.7, 1.46, 1.96, -70], [40, 1.5, 1.8, 1.48, 1.98, 70], [0, 2, 2.05, 1.42, 1.84, 0], [-92, 1, 1, 1.56, 2.12, -46], [98, 1, 1.05, 1.58, 2.14, 46]]) { const u = seg(t, t0, t0 + .17), d = seg(t, t0 + .2, t1); if (u > 0 && d < 1) pin(c, o, p.x + dx + push * outC(d), p.y + 26, sx * (.5 + .5 * outC(u)) * (1 + .15 * d), sy * back(u) * (1 - inC(d)), .02 * wob * sin(t * 40 + dx) + push * .0022 * d, 70, 150); }
      const G = [], F = []; for (let i = 0; i < 34; i++) { const u = t - 1.56 - .012 * (i % 6), k = 1 - seg(u, .7, 1.2); if (u < 0 || k <= 0) continue; const q = fly(p.x, p.y - 40, u, i * 3 + 5, 420, 620, 820); (i % 3 ? G : F).push([q[0], min(q[1], p.y + 34), (5 + 8 * R(i + 20)) * k]); } dots(c, F, FOAM, 2.6); dots(c, G, GOLD, 2.6); // 금빛 물보라
      // 용 울음: 입 앞으로 퍼지는 금빛 소리 물결
      const mx = p.x - 3.6 * p.w, my = p.y - 58; for (let i = 0; i < 3; i++) { const q = seg(t, 2.02 + i * .11, 2.46 + i * .11); if (q <= 0 || q >= 1) continue; const r = 26 + 92 * outC(q), w = 9 * (1 - q) + 1; for (const [d, s] of [[6, INK], [0, i % 2 ? SKY : GOLD]]) { c.beginPath(); c.arc(mx + 10, my, r, PI - .72, PI + .72); c.lineCap = 'round'; c.lineWidth = w + d; c.strokeStyle = s; c.stroke(); } }
      const w = life(t, 2, 2.72, .12, .16); if (w > .05) { c.save(); c.translate(mx - 8, my - 92 + 3 * wob * sin(t * 50) * (1 - seg(t, 2.2, 2.4))); c.rotate(-.1); c.scale(w, w); c.font = '54px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = INK; c.strokeText('크아앙!', 0, 0); c.fillStyle = GOLD; c.fillText('크아앙!', 0, 0); c.restore(); }
      c.restore();
    }
  };
  return { yi1, yi, eo1, eo, na1, na, breath };
})());
