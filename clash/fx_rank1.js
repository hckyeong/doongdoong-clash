// 이순신, 어영담, 나대용의 2단계, 3단계 스킬에 덧그리는 그림
//  - 이순신: 학 깃털과 흰 학(학익진), 푸른 불을 뿜는 두 번째 거북선과 불용(거북선 돌격)
//  - 어영담: 상괭이와 도미가 타는 두 번째 파도와 고래(밀물), 자개빛 물기둥과 푸른 용이 감긴 용오름(소용돌이)
//  - 나대용: 단청 널빤지와 금 못, 거북 도장과 큰 방패(수리), 톱니바퀴와 금빛 거북선이 솟는 물기둥(변신), 거북선이 뿜는 불(breath)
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
  // ───────────────────────── 이순신의 거북선 돌격, 어영담, 나대용이 함께 쓰는 것
  const Y0 = e => e.from || e.caster, stepOf = (e, d) => e.step || d, leftOf = e => e.x0 === undefined ? e.lane(0)[0] : e.x0, wx = e => e.WX || 28;
  // 쓸고 가는 머리: 규칙과 같은 빠르기로 a에서 b까지 곧게 간다. at은 x를 지나는 시각
  const dash = (t, s, run, a, b) => ({ q: (t - s) / run, x: a + (b - a) * (t - s) / run, a, b, at: x => s + run * (a - x) / max(1, a - b) });
  const foesOf = e => (e.foes || []).map(f => f.x === undefined ? { x: f[0], y: f[1] } : f);
  // 맞은 적: 별 번쩍과 튀는 조각
  const smack = (c, x, y, n, r, col, bit, sd = 0) => { if (n <= 0 || n > .42) return; spark(c, x, y, r, n * .6, col); const L = [], q = n / .42; for (let j = 0; j < 5; j++) { const p = fly(x, y, n, sd * 7 + j, 210, 230, 700); L.push([p[0] - 60 * n, p[1], 7 * (1 - q)]); } dots(c, L, bit, 2.6); };
  // 물 위의 불꽃 하나. 밑변 가운데가 (40, 112)
  const flame = blue => sprite('r1flame' + !!blue, 80, 120, c => { const [a, b, d] = blue ? [BLUE, AQUA, FOAM] : [FIRE, GOLD, LEMON]; pth(c, 'M40 112 C8 112 4 82 16 62 C20 72 26 74 28 68 C22 44 34 24 50 8 C48 30 58 38 64 54 C68 50 68 44 66 38 C82 62 80 112 40 112Z', a, 4); pth(c, 'M40 110 C18 110 16 90 24 76 C28 84 34 82 34 74 C32 56 40 46 48 36 C48 52 56 58 58 72 C68 88 62 110 40 110Z', b, 0); pth(c, 'M41 109 C28 109 28 96 34 88 C38 92 41 84 42 72 C50 84 56 106 41 109Z', d, 0); });
  const lick = (c, blue, x, y, s, t, i, calm) => { if (s > .04) pin(c, flame(blue), x, y, s * (i % 2 ? 1 : -1), s * (calm ? 1 : 1 + .1 * sin(t * 17 + i * 2)), 0, 40, 112); };
  // 왼쪽으로 곧게 뿜는 불길 K: [겉, 가운데, 속]
  const jet = (c, x, y, L, W, t, K, calm) => {
    if (L < 10) return; const ph = t * (calm ? 4 : 17), P = (u, w) => [x - u * L, y + u * L * .1 + w], T = [];
    const body = (m, k, z) => { const A = [], B = []; for (let i = 0; i <= 18; i++) { const u = i / 18, cap = u > .8 ? Math.sqrt(max(0, 1 - ((u - .8) / .2) ** 2)) : 1, h = d => W * k * (.22 + .78 * u ** .8) * (1 + .32 * abs(sin(u * 8 - ph + z + d))) * cap; A.push(P(u * m, -h(0))); B.push(P(u * m, h(1.3))); } return A.concat(B.reverse()); };
    for (let i = 0; i < 7; i++) { const q = (t * (calm ? .6 : 2) + R(i + 3)) % 1, r = W * (.24 + .2 * R(i)) * sin(PI * min(1, .25 + q * .75)), p = P(.4 + .75 * q, (i % 2 ? 1 : -1) * W * (.7 + .5 * q)); T.push(spin(p[0], p[1], [[-r * 2.1, 0], [-r * .7, -r * .62], [r * .1, -r * .9], [r, 0], [r * .1, r * .9], [-r * .7, r * .62]], (i % 2 ? -1 : 1) * .4)); } batch(c, T, K[0], 3);
    shape(c, body(1, 1, 0), K[0], 4); shape(c, body(.84, .66, .5), K[1], 0); shape(c, body(.6, .34, 1), K[2], 0);
  };
  // 용의 몸: P는 머리에서 꼬리까지의 점, w(v)는 굵기. K: [몸, 배, 등지느러미, 비늘]
  function snake(c, t, P, w, K, calm) {
    const n = P.length; if (n < 4) return; const D = []; for (let i = 1; i < n - 1; i++) { const p = P[i], q = P[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / d, ty = (q[1] - p[1]) / d, r = w(i / (n - 1)), f = 1 + (calm ? 0 : .25 * sin(t * 26 + i * 2)); D.push([[p[0] + ty * r * .7 - tx * 9, p[1] - tx * r * .7 - ty * 9], [p[0] + ty * r * 1.85 * f + tx * 17, p[1] - tx * r * 1.85 * f + ty * 17], [p[0] + ty * r * .7 + tx * 9, p[1] - tx * r * .7 + ty * 9]]); } batch(c, D, K[2], 3);
    brush(c, P, w, { col: K[0], dry: 0, lw: 4, cap: .9 }); const B = P.map((p, i) => { const q = P[min(n - 1, i + 1)], o = P[max(0, i - 1)], d = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, r = w(i / (n - 1)) * .5; return [p[0] - (q[1] - o[1]) / d * r, p[1] + (q[0] - o[0]) / d * r]; }); brush(c, B, v => w(v) * .4, { col: K[1], dry: 0, lw: 0 });
    c.beginPath(); for (let i = 2; i < n - 2; i += 2) { const p = P[i], q = P[i + 1], an = Math.atan2(q[1] - p[1], q[0] - p[0]), r = w(i / (n - 1)) * .5, x = p[0] + sin(an) * r * .5, z = p[1] - cos(an) * r * .5; c.moveTo(x + cos(an + 1.3) * r, z + sin(an + 1.3) * r); c.arc(x, z, r, an + 1.3, an - 1.3, true); } ink(c, 2.6, K[3]);
  }

  // ───────────────────────── 이순신 「거북선 돌격」
  const YI = { echo: 1.15, run2: 1.3, end: 2.55, run: .7 }, second = (t, e) => { const S = stepOf(e, YI), f = e.from2 || [Y0(e)[0], Y0(e)[1] + 50]; return Object.assign(dash(t, S.echo, S.run2, f[0], leftOf(e)), { y: f[1], H: 132 * (e.size || 1.15) }); };
  function walls(c, t, W, back1, calm) { const F = [], o = spray(); // 두 번째 배가 지나간 양옆으로 솟는 물보라
    for (let i = 0; i < 9; i++) { const x = mix(W.a - 20, W.b + 30, i / 8), n = t - W.at(x) - .1, q = n / .5; if (q <= 0 || q >= 1) continue; const s = back(min(1, q * 3.2)) * (1 - inC(seg(q, .45, 1))) * (.5 + .16 * R(i)); pin(c, o, x, W.y + (back1 ? -16 : 40), .62 * (i % 2 ? 1 : -1), s * (back1 ? 1 : .62), calm ? 0 : .05 * sin(t * 12 + i), 70, 148); for (const d of [-20, 0, 20]) F.push([x + d, W.y + (back1 ? -15 : 40) + 2 * sin(d + i), (9 + 4 * R(i + d + 40)) * min(1, s * 1.6)]); } dots(c, F, FOAM, 3);
  }
  // 불용이 나는 길: 싸움터 위아래로 크게 굽이친다. 머리의 x가 곧 태우는 자리다
  const wyrm = (t, e) => { const S = stepOf(e, YI), W = dash(t, S.end, S.run, e.hero.x + wx(e), leftOf(e)), m = (e.y0 + e.y1) / 2, A = (e.y1 - e.y0) * .24; W.up = seg(t, S.end - .3, S.end); W.end = S.end; W.floor = x => m + 14 + A * sin((W.a - x) / max(1, W.a - W.b) * TAU * 1.2 + .3); W.m = m; W.h = W.q < 0 ? W.a : W.x - 260 * max(0, W.q - 1); return W; };
  const yi = {
    under(c, t, e) {
      if (lvOf(e) < 2) return; const W = second(t, e), top = lvOf(e) > 2;
      if (W.q > 0) { // 두 번째 배가 지나간 자리에 남는 빛나는 뱃길과 푸른 불
        const x = max(W.x + W.H * .5, -20), z = 1 - inC(seg(t, 2.6, 3.05)), P = []; if (W.a - x > 30 && z > .03) { for (let i = 0; i <= 20; i++) P.push([mix(W.a, x, i / 20), W.y + 6 + 3 * sin(i * 1.7)]); const w = m => u => m * z * (.45 + .55 * min(1, u * 3)); brush(c, P, w(25), { col: top ? GOLD : FIRE, dry: 16, lw: 3.5 }); brush(c, P, w(17), { col: FOAM, dry: 0, lw: 0 }); brush(c, P, w(9), { col: AQUA, dry: 0, lw: 0 }); }
        for (let i = 0; i < 12; i++) { const X = mix(W.a - 30, W.b + 20, (i + .5) / 12), n = t - W.at(X) - .22; if (n > 0 && n < .85) lick(c, i % 3 === 0 ? 0 : 1, X, W.y + (i % 2 ? 34 : -14) + 6 * R(i), (.32 + .12 * R(i + 4)) * back(min(1, n / .14)) * (1 - inC(seg(n, .45, .85))), t, i, e.calm); }
        walls(c, t, W, true, e.calm);
      }
      if (!top) return; const D = wyrm(t, e); if (D.up <= 0) return;
      const pr = back(D.up) * (1 - inC(seg(t, D.end + .4, D.end + .65))); if (pr > .03) { ring(c, D.a, e.hero.y + 4, 92 * pr, 35 * pr, 8, GOLD); ring(c, D.a, e.hero.y + 4, 62 * pr, 23 * pr, 6, FIRE); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + (e.calm ? 0 : t * 5); lick(c, 0, D.a + cos(a) * 80 * pr, e.hero.y + 8 + sin(a) * 30 * pr, .34 * pr, t, i, e.calm); } } // 용이 솟는 불고리
      if (D.q <= 0) return; const z = 1 - inC(seg(t, D.end + .8, D.end + 1.12)), x = max(D.x, D.b - 30); // 넓게 탄 금빛 자국
      if (D.a - x > 30 && z > .03) { const band = (k, d) => { const A = [], B = [], n = 34; for (let i = 0; i <= n; i++) { const u = i / n, X = mix(x + d, D.a + 20 - d * 2, u), h = (e.y1 - e.y0) * .33 * k * z * Math.sqrt(min(1, u * 9, (1 - u) * 5)), j = i % 2 ? .78 + .1 * R(i) : .98 + .14 * R(i); A.push([X, D.m + 6 - h * j]); B.push([X + 8, D.m + 6 + h * (1.86 - j)]); } return A.concat(B.reverse()); }; shape(c, band(1, 0), GOLD, 4); shape(c, band(.82, 9), FIRE, 0); shape(c, band(.56, 22), WINE, 0); }
      for (let i = 0; i < 22; i++) { const X = mix(D.a - 40, D.b + 10, (i + .5) / 22), n = t - D.at(X) - .02; if (n <= 0) continue; const y = mix(e.y0 + 20, e.y1 - 4, (i * .618) % 1), s = (.52 + .3 * R(i + 3)) * back(min(1, n / .13)) * mix(1, .5, seg(n, .2, .5)) * z; lick(c, 0, X + 10 * R(i), y, s, t, i, e.calm); } // 지나간 자리마다 솟는 불기둥과 남은 불씨
    },
    over(c, t, e) {
      const lv = lvOf(e), S = stepOf(e, YI), W = second(t, e), H = W.H, up = back(seg(t, S.echo - .22, S.echo)), T = e.calm ? 0 : t; if (lv < 2) return;
      if (t > S.echo - .22 && W.x > -H * 1.2) { // 한 번 더: 푸른 불을 뿜는 두 번째 거북선. 뱃머리가 규칙의 자리다
        const x = W.x + .5 * H, y = W.y, h = H * up, im = e.img && e.img.geobuk, bob = 3 * sin(T * 17), k = seg(t, S.echo - .22, S.echo + .2);
        if (k < 1) { ring(c, W.a + H * .4, y + 6, 100 * outC(k), 38 * outC(k), 9 * (1 - k), FOAM); }
        c.save(); c.translate(x, y + 20 + bob); c.rotate(-.05 * cos(T * 11)); if (im && im.naturalWidth) { const w = h * im.naturalWidth / im.naturalHeight; c.drawImage(im, -w / 2, -h, w, h); } else SHIP.forEach((p, i) => shape(c, p.map(q => [q[0] * h, q[1] * h]), [WOOD, BLUE, IRON, GOLD][i], 3));
        jet(c, -.44 * h, -.465 * h, h * .92 * back(seg(t, S.echo - .05, S.echo + .15)), 25 * (e.size || 1.15), t, [BLUE, AQUA, WHITE], e.calm); c.restore();
        const B = []; for (let i = 0; i < 14; i++) { const q = (t * 2.6 + i / 14) % 1; B.push([x - h * .44 + q * h, y + 16 - (i % 3) * 6 * sin(q * PI), (6 + 7 * R(i)) * sin(PI * min(1, q * .8 + .22)) * up]); } dots(c, B, FOAM, 3);
      }
      if (W.q > 0) walls(c, t, W, false, e.calm);
      const hf = e.half || 60; foesOf(e).forEach((f, i) => { if (abs(f.y - W.y) < hf + 16 && f.x < W.a) smack(c, f.x, f.y - 24, t - W.at(f.x), 34 * (e.size || 1), GOLD, SKY, i); });
      const b = t - S.echo - S.run2; if (b > 0) { smack(c, W.b + 14, W.y - 30, b, 58, FIRE, GOLD, 40); ring(c, W.b + 14, W.y, 90 * outC(seg(b, 0, .4)), 36 * outC(seg(b, 0, .4)), 9 * (1 - seg(b, 0, .4)), GOLD); } // 왼쪽 끝 진지를 들이받는다
      if (lv < 3) return; const D = wyrm(t, e); if (D.up <= 0) return; // 끝내기: 불용
      const g = outC(D.up), LEN = 390, N = 26, lift = x => D.floor(x) - 74, P = [], rise = 1 - g, hy = mix(e.hero.y, lift(D.a), g);
      for (let i = 0; i <= N; i++) { const X = D.h + LEN * i / N, in1 = seg(X, D.a - 60, D.a + 6); if (X > D.a + 8) break; P.push([X, D.q < 0 ? hy : mix(lift(X), e.hero.y, in1 * in1)]); }
      if (D.q > 0 && D.q < 1.14) for (let i = 0; i < 6; i++) lick(c, 0, D.x + 8 + 30 * abs(i / 2.5 - 1), mix(e.y0 + 12, e.y1 + 6, i / 5), (.62 + .12 * (i % 2)) * min(1, D.q * 6) * (1 - seg(D.q, .98, 1.14)), t, i, e.calm); // 용과 함께 싸움터를 훑는 불줄
      const n = P.length; snake(c, t, P, v => 21 * min(1, (1.03 - v * (n - 1) / N) * 2.2) * (.82 + .3 * sin(min(1, v * 2.4) * PI / 2)), [FIRE, GOLD, RED, WINE], e.calm);
      const hd = lift(D.h - 20) - lift(D.h + 20); stamp(c, drake('fire', [FIRE, GOLD, LEMON, RED]), D.h + 44, (D.q < 0 ? hy : lift(D.h)) + 4 + 40 * rise, .74 * mix(.4, 1, back(D.up)), D.q < 0 ? .5 * rise : cl(-hd / 60, -.4, .4));
      if (D.q > 0) { foesOf(e).forEach((f, i) => { if (f.x < D.a) smack(c, f.x, f.y - 24, t - D.at(f.x), 44, LEMON, FIRE, i + 60); }); // 오방색 불똥이 용을 따라 흩날린다
        FIVE.forEach((K, j) => { const L = []; for (let i = 0; i < 4; i++) { const u = (i * 5 + j + .5) / 20, X = mix(D.a - 20, D.b + 20, u), m = t - D.at(X) - .04; if (m <= 0 || m > .7) continue; const p = fly(X, lift(X) + 20, m, i * 5 + j, 150, 190, 420); L.push(starPts(p[0], p[1], 11 * (1 - m / .7) + 1, 4, .42, m * 5 + i)); } batch(c, L, K[0], 2.4); }); }
    }
  };

  // ───────────────────────── 어영담 「밀물」
  const EO1 = { echo: 1.35, run2: .7, end: 2.3, run: .8 };
  // 두 번째 파도의 물마루 하나. 밑변 가운데가 (100, 164). 파란 물에 금빛 물결줄, 흰 거품
  const surf = gold => sprite('r1surf' + !!gold, 200, 176, c => {
    const B = 'M188 164 C178 96 146 38 92 24 C56 14 20 32 16 62 C14 84 32 94 46 84 C38 70 50 58 64 66 C88 80 86 126 58 164Z'; if (gold) { pen(c, B, 17); pen(c, B, 10, GOLD); } const b = pth(c, B, '#2E7BF0', gold ? 1.5 : 4.5); c.save(); c.clip(b); pth(c, 'M190 170 C172 112 142 76 96 62 C112 92 108 140 82 170Z', NAVY, 0); pth(c, 'M10 70 C12 28 60 8 100 22 C140 36 164 74 176 112 C146 68 110 44 78 46 C48 46 34 58 34 92Z', AQUA, 0); pth(c, 'M10 70 C12 28 60 8 100 22 C122 30 138 46 150 62 C122 40 96 32 74 34 C44 36 28 54 26 88Z', WHITE, 0); c.restore();
    pen(c, 'M166 158 C156 118 138 90 116 78 M138 160 C134 134 126 114 116 102', 4.5, gold ? GOLD : SKY); c.beginPath(); curl(c, 122, 132, 15, 1, 0, 1.3); ink(c, 4, SKY);
    dots(c, [[18, 72, 13], [32, 88, 10], [14, 50, 10], [30, 32, 11], [54, 20, 10], [82, 17, 9], [44, 160, 11], [64, 164, 13], [92, 166, 11], [122, 167, 12], [152, 166, 11], [180, 166, 9]], WHITE, 3.4);
  });
  const bigFish = (i, col) => sprite('r1obang' + i, 62, 46, c => { pth(c, 'M40 22 L58 8 L54 23 L58 38Z M22 10 C30 2 40 6 44 14Z', i === 3 ? SKY : FIVE[i][1], 3); const b = pth(c, 'M4 24 C12 6 36 6 46 23 C36 40 14 40 4 24Z', col, 3); c.save(); c.clip(b); pth(c, 'M0 28 C14 34 34 34 48 26 L40 46 L8 46Z', FOAM, 0); c.restore(); oval(c, 14, 21, 4.5, 4.8, WHITE); oval(c, 14, 21, 3, 3.4, INK); dots(c, [[26, 16, 2], [33, 18, 2], [30, 23, 2]], LEMON, 0); });
  const tide = (t, e) => { const S = stepOf(e, EO1); return dash(t, S.echo, S.run2, e.hero.x, e.hero.x - (e.reach || 250) - 34); };
  const leviathan = (t, e) => { const S = stepOf(e, EO1), W = dash(t, S.end, S.run, e.hero.x + 2 * wx(e), leftOf(e)); W.up = back(seg(t, S.end - .04, S.end + .2)); W.dn = inC(seg(t, S.end + S.run - .06, S.end + S.run + .3)); W.end = S.end; W.nose = W.q < 0 ? W.a + 30 * (1 - seg(t, S.end - .26, S.end)) : max(W.x, W.b - 6); W.m = (e.y0 + e.y1) / 2 + 26; return W; };
  const eo1 = {
    under(c, t, e) {
      if (lvOf(e) < 2) return; const W = tide(t, e), top = lvOf(e) > 2, y0 = e.y0 - 4, y1 = e.y1 + 8;
      if (W.q > 0) { // 두 번째 파도가 지나간 빛나는 물길
        const x = max(W.x, W.b), z = 1 - inC(seg(W.q, 1, 1.55)); if (z > .03) for (let j = 0; j < 6; j++) { const y = mix(y0 + 18, y1 - 10, j / 5), P = []; for (let i = 0; i <= 12; i++) P.push([mix(W.a - 26 - 30 * R(j), x + 20, i / 12), y + 6 * sin(i * .9 + j * 2 + (e.calm ? 0 : t * 8))]); if (P[0][0] - x > 40) brush(c, P, u => (j % 2 ? 6 : 9) * z * sin(PI * min(1, .1 + u * .9)), { col: j % 2 ? LEMON : AQUA, dry: 0, lw: 3 }); }
      }
      if (!top) return; const L = leviathan(t, e); if (t < L.end - .26) return;
      const k = seg(t, L.end - .26, L.end + .2); if (k < 1) for (let i = 0; i < 2; i++) ring(c, L.a + 60, L.m + 30, (90 + 70 * i) * outC(k), (34 + 26 * i) * outC(k), 11 * (1 - k), i ? FOAM : GOLD);
      if (L.q > 0) { // 고래가 가른 금빛 물길
        const z = 1 - inC(seg(t, L.end + .82, L.end + 1.18)), x = L.nose, A = [], B = []; for (let i = 0; i <= 18; i++) { const u = i / 18, X = mix(x + 12, L.a + 10, u), h = (18 + 92 * u ** .6 * min(1, L.q * 2.2)) * z * Math.sqrt(min(1, (1 - u) * 4)); A.push([X, L.m + 4 - h * .8 + 5 * sin(i * 1.9)]); B.push([X, L.m + 18 + h * .62 + 5 * sin(i * 1.7 + 1)]); } const sq = (k, d) => { const n = A.length, a = [], b = []; for (let i = 0; i < n; i++) { const m = (A[i][1] + B[i][1]) / 2; a.push([A[i][0] + d, m + (A[i][1] - m) * k]); b.push([B[i][0] + d, m + (B[i][1] - m) * k]); } return a.concat(b.reverse()); }; if (z > .03 && L.a - x > 20) { shape(c, sq(1, 0), GOLD, 4); shape(c, sq(.86, 6), FOAM, 0); shape(c, sq(.7, 12), AQUA, 0); shape(c, sq(.38, 26), '#1B8FDB', 0); }
      }
    },
    over(c, t, e) {
      const lv = lvOf(e); if (lv < 2) return; const S = stepOf(e, EO1), W = tide(t, e), y0 = e.y0 - 4, y1 = e.y1 + 8, sz = e.size || 1.15;
      const g = back(seg(t, S.echo - .16, S.echo + .06)) * (1 - inC(seg(W.q, .96, 1.3))), x = max(W.x, W.b - 14); // 한 번 더: 상괭이와 도미가 타고 노는 두 번째 파도
      if (g > .04) {
        const o = surf(lv > 2), pr = porpoise(), n = 5; for (let i = 0; i < n; i++) { const y = mix(y0 + 52, y1 + 4, i / (n - 1)), s = .63 * sz * g * (.94 + .1 * R(i)); pin(c, o, x + 40 * sz + 14 * abs(i - 2), y, s, s * (1 + (e.calm ? 0 : .06 * sin(t * 15 + i * 1.7))), 0, 100, 164);
          if (i % 2 === 0) { const q = ((t - S.echo) * 1.5 + [.05, 0, .4, 0, .72][i]) % 1; if (q > 0) { const j = sin(q * PI), z = .74 * g * min(1, j * 3); pin(c, pr, x + 104 - 128 * q, y - 34 - 62 * j, z, z, .75 * cos(q * PI), 60, 38); } }
          else { const q = ((t - S.echo) * 1.7 + .3 * i) % 1; if (q > 0) { const j = sin(q * PI), z = .66 * g * min(1, j * 3); pin(c, bream(), x + 90 - 90 * q, y - 30 - 66 * j, z, z, .9 * cos(q * PI), 28, 23); } } }
        const D = []; for (let i = 0; i < 14; i++) { const q = (t * 2.2 + R(i)) % 1; D.push([x - 10 - 46 * q, mix(y0 + 6, y1, R(i + 20)) - 34 - 34 * sin(q * PI), (4 + 4 * R(i + 2)) * (1 - q) * g]); } dots(c, D, FOAM, 2.5);
      }
      const d = seg(W.q, 1, 1.6); if (d > 0 && d < 1) { const D = []; for (let i = 0; i < 20; i++) { const p = fly(W.b + 10, mix(y0 + 20, y1, R(i)) - 20, d * .42, i + 60, 260, 380, 1000); D.push([p[0], p[1], 9 * (1 - d) * (.5 + R(i + 5))]); } dots(c, D, FOAM); }
      foesOf(e).forEach((f, i) => { if (f.x < W.a && f.x > W.b - 30) smack(c, f.x, f.y - 24, t - W.at(f.x), 26 * sz, SKY, FOAM, i); });
      if (lv < 3 || t < S.end - .26) return; const L = leviathan(t, e); if (L.dn >= 1) return; // 끝내기: 고래가 물을 밀며 왼쪽 끝까지
      const s = .64, X = L.nose + 215 * s - 8, hop = L.q > 0 && L.q < 1 ? 20 * sin(L.q * PI) : 0, wb = e.calm ? 0 : 1, base = L.m + 48, r = .32 * (1 - L.up) - .5 * L.dn + .035 * wb * sin(t * 10);
      const ob = (t2, i) => ((t2 - S.end) * 1.5 + i / 5) % 1; if (L.q > .02 && L.dn < .5) FIVE.forEach((K, i) => { const q = ob(t, i), j = sin(q * PI), z = .8 * min(1, j * 3) * (1 - L.dn * 2); pin(c, bigFish(i, i === 4 ? '#5A6694' : K[0]), X + 150 - 100 * q + 26 * (i % 2), mix(y0 + 50, y1 - 6, i / 4) - 24 - 62 * j, z, z, .9 * cos(q * PI), 28, 23); }); // 고래를 따라 뛰는 오방색 물고기
      const crest = (i, y) => { const k = .5 * min(1, L.q * 5) * (1 - L.dn) * (.94 + .12 * R(i)); if (k > .03) pin(c, surf(true), L.nose + 26 + 17 * abs(i - 2) ** 1.4, y, k, k * (1 + (e.calm ? 0 : .06 * sin(t * 15 + i * 1.7))), 0, 100, 164); }, cy = i => mix(y0 + 44, y1 + 4, i / 4); // 고래가 밀고 가는 금빛 물마루. 위의 둘은 고래 뒤, 나머지는 앞
      crest(0, cy(0)); crest(1, cy(1)); c.save(); c.beginPath(); c.rect(X - 300, base - 420, 640, 420); c.clip(); stamp(c, whale(), X, L.m - 40 - hop + 165 * (1 - L.up) + 190 * L.dn, s, r); c.restore();
      const u = min(1, L.up) * (1 - L.dn); { const F = []; for (let i = 0; i < 15; i++) { const v = i / 14 * 2 - 1; F.push([X + v * 142, base - 3 - 7 * (1 - v * v) + 3 * wb * sin(t * 14 + i * 2), (11 + 7 * R(i + 2)) * u * (1.25 - .5 * (v + 1) / 2)]); } dots(c, F, SKY, 3.6); dots(c, F.map(p => [p[0] - 2, p[1] - 3, p[2] * .78]), WHITE, 0); }
      crest(2, cy(2)); crest(3, cy(3)); crest(4, cy(4));
      const w = life(t, S.end + .06, S.end + S.run, .12, .2); if (w > .04) { const qx = X - 32, qy = L.m - 104 - hop, h = 54 * w, D = [], G = []; for (const m of [-1, 1]) { const P = []; for (let i = 0; i < 9; i++) { const v = i / 8; P.push([qx + m * 38 * v * v, qy - h * sin(v * 2.25)]); } brush(c, P, v => 8 - 2 * v, { col: MINT, lite: WHITE, fine: false, dry: 0, lw: 3.2 }); } for (let i = 0; i < 8; i++) { const q = (t * 2.2 + i / 8) % 1; (i % 2 ? D : G).push([qx + (i % 4 < 2 ? 1 : -1) * (22 + 36 * q), qy - h * .8 + 60 * q * q, 6 * (1 - q) * w]); } dots(c, D, FOAM, 2.6); dots(c, G, GOLD, 2.6); }
      foesOf(e).forEach((f, i) => { if (f.x < L.a) smack(c, f.x - 10, f.y - 24, t - L.at(f.x), 46, GOLD, FOAM, i + 90); });
      const z = seg(t, S.end + S.run - .02, S.end + S.run + .4); if (z > 0 && z < 1) { const D = []; for (let i = 0; i < 24; i++) { const p = fly(L.b + 60, L.m, z * .5, i + 130, 420, 520, 1000); D.push([p[0], p[1], 10 * (1 - z) * (.5 + R(i + 5))]); } dots(c, D, FOAM, 3); }
    }
  };

  // ───────────────────────── 어영담 「물길 소용돌이」
  const EOS = { echo: 1.7, lift: 2.7, end: 3.3 }, pool = e => { const s = e.target || e.lane(.5), k = e.wide || 1; return [s[0], s[1], 4 * k * e.TX, 3.4 * k * e.TZ]; };
  const GEYSER = [[-.62, -.3], [.6, -.36], [0, -.66], [-.34, .42], [.42, .4]];
  // 용오름을 감고 오르는 푸른 용의 길. v가 0에서 1까지는 감아 오르고, 1에서 2까지는 꼭대기에서 곤두박질친다
  const FUN = (x, y) => { const top = max(96, y - 196); return { top, h: y - top, w: u => 24 + 46 * u ** 1.6 }; };
  const spire = (x, y, v) => { const F = FUN(x, y); if (v <= 1) { const a = 1.1 + v * 1.75 * TAU; return [x + cos(a) * (F.w(v) + 12), y - F.h * v + 12 * sin(a), sin(a)]; } const k = v - 1, a = 1.1 + 1.75 * TAU + k * PI * 1.2; return [x + cos(a) * (F.w(1) + 12) * (1 - k) ** .8, F.top + 12 * sin(1.1 + 1.75 * TAU) * (1 - k) - 34 * sin(min(1, k * 2) * PI) + F.h * k * k * k, 1]; };
  const WATER = ['#2E7BF0', FOAM, GOLD, NAVY];
  function aqua(c, t, e, x, y, frontOnly) {
    const S = stepOf(e, EOS), v1 = t < S.end - .2 ? 1.04 * io(seg(t, S.lift, S.end - .2)) : 1.04 + .96 * inC(seg(t, S.end - .2, S.end)) ** .8, v0 = max(0, v1 - .78), n = 30, gone1 = seg(t, S.end, S.end + .1); if (v1 <= .02 || gone1 >= 1) return;
    const P = []; for (let i = 0; i <= n; i++) P.push(spire(x, y, mix(v1, v0, i / n))); const w = i => 15 * min(1, (1.03 - i / n) * 2.2) * (1 - gone1); // 뒤로 도는 몸은 병사 아래, 앞으로 도는 몸은 병사 위
    let a = -1; for (let i = 0; i <= n + 1; i++) { const on = i <= n && (P[i][2] >= -.12) === frontOnly; if (on && a < 0) a = max(0, i - 1); if (!on && a >= 0) { const Q = P.slice(a, i), s = a, m = Q.length - 1; if (m > 2) snake(c, t, Q, u => w(s + u * m), WATER, e.calm); a = -1; } }
    if ((P[0][2] >= -.12) !== frontOnly) return; const d = [P[0][0] - P[2][0], P[0][1] - P[2][1]], th = Math.atan2(d[1], d[0]), l = d[0] <= 0; stamp(c, drake('sea', ['#2E7BF0', FOAM, GOLD, AQUA]), P[0][0], P[0][1], .56 * min(1, v1 * 6) * (1 - gone1), l ? th - PI : th, 1, l ? 1 : -1);
  }
  const eo = {
    under(c, t, e) {
      const lv = lvOf(e); if (lv < 2) return; const S = stepOf(e, EOS), [x, y, RX, RY] = pool(e), g = back(seg(t, .56, .86)) * (1 - inC(seg(t, lv > 2 ? 3.3 : 2.92, lv > 2 ? 3.4 : 3.2))), sp = e.calm ? 1.1 : 2.6, rot = t * sp;
      if (g > .04) {
        for (let i = 0; i < 3; i++) { const P = []; for (let j = 0; j < 20; j++) { const u = j / 19, a = rot * 2 + i * TAU / 3 + .5 + u * 2.7, r = 1.04 - .8 * u; P.push([x + cos(a) * RX * r * g, y + 7 * u + sin(a) * RY * r * g]); } brush(c, P, u => (1.5 + 6 * sin(PI * min(1, .1 + u * .9))) * g, { col: i ? i > 1 ? '#FFC1DC' : LILAC : PINK, dry: 0, lw: 2.2 }); } // 자개빛 물줄기
        for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6, o = [clam, pearl, seaStar][i % 3](), s = .8 * g; pin(c, o, x + cos(a) * RX * .98 * g, y + sin(a) * RY * .98 * g - 4 - 4 * abs(sin(t * 5 + i)), s, s * .88, i % 3 === 1 ? 0 : .5 * sin(rot * 1.4 + i), o.w / 2, o.h / 2); }
      }
      const m = t - S.echo; if (m > -.28 && m < .9) { // 한 번 더: 물기둥 다섯이 적을 받쳐 올린다
        for (const [i, [u, v]] of GEYSER.entries()) { const X = x + u * RX, Y = y + v * RY, k = seg(m, -.28, 0); if (m < 0) ring(c, X, Y, 30 * (1.5 - .5 * k), 12 * (1.5 - .5 * k), 5 * k, GOLD); else { const q = seg(m, 0, .5); ring(c, X, Y, 52 * outC(q), 20 * outC(q), 8 * (1 - q), i % 2 ? PINK : FOAM); surge(c, 0, X, Y + 6, m, .74, .5 * e.size * (.86 + .2 * R(i))); } }
        const q = seg(m, 0, .55); if (q > 0 && q < 1) ring(c, x, y, RX * (.7 + .5 * outC(q)), RY * (.7 + .5 * outC(q)), 12 * (1 - q), lv > 2 ? GOLD : LEMON);
      }
      if (lv < 3) return; const up = outC(seg(t, S.lift, S.lift + .26)), n = t - S.end, z = 1 - seg(n, -.02, .1), F = FUN(x, y);
      if (up > 0 && n < 1) { const q = up * (1 - inC(seg(n, .55, .95))); ring(c, x, y + 4, RX * 1.06 * q, RY * 1.06 * q, 9, GOLD); ring(c, x, y + 4, RX * .82 * q, RY * .82 * q, 5, LEMON); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + (e.calm ? 0 : t * 1.4), k = FIVE[i % 5][0]; oval(c, x + cos(a) * RX * .94 * q, y + 4 + sin(a) * RY * .94 * q, 9 * q, 6 * q, k === '#3A4468' ? '#5A6694' : k, 2.6); } } // 금빛 고리에 박힌 오방색 구슬
      if (n > .1) { const k = life(t, S.end + .12, S.end + .95, .2, .22); if (k > .04) pin(c, rainbow(), x, y - 6, .56 * k, .56 * k, 0, 260, 262, min(1, k)); } // 물보라 뒤에 뜨는 무지개
      if (up > 0 && z > .02) { // 솟아오르는 용오름. 적은 이 앞에 떠 있다
        const h = F.h * up, sw = u => (e.calm ? 0 : 7 * sin(u * 6 - t * 14)) * u, A = [], B = []; for (let i = 0; i <= 16; i++) { const u = i / 16, W = F.w(u) * z + 14 * (1 - u) ** 4; A.push([x + sw(u) - W, y + 8 - h * u]); B.push([x + sw(u) + W, y + 8 - h * u]); } const P = A.concat(B.reverse()); shape(c, P, AQUA, 4.5); c.save(); c.beginPath(); poly(c, P); c.clip();
        for (let j = 0; j < 8; j++) { const u = ((j + t * (e.calm ? 1 : 6)) % 8) / 8 * 1.12 - .06, Y = y + 8 - h * u, W = F.w(cl(u)) + 8, X = x + sw(u); c.beginPath(); c.moveTo(X - W, Y - 20); c.quadraticCurveTo(X, Y + 20, X + W, Y - 6); c.lineTo(X + W, Y + 7 + 5 * u); c.quadraticCurveTo(X, Y + 34, X - W, Y - 8); c.closePath(); fill(c, [WHITE, SKY, '#1B8FDB'][j % 3]); } c.restore();
        const C = []; for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1; C.push([x + sw(1) + u * 78 * up * z, y + 8 - h + 9 * u * u, (16 + 6 * R(i)) * up * z]); } dots(c, C, SKY, 4); dots(c, C.map(p => [p[0] - 2, p[1] - 4, p[2] * .76]), WHITE, 0); aqua(c, t, e, x, y, false);
      }
    },
    over(c, t, e) {
      const lv = lvOf(e); if (lv < 2) return; const S = stepOf(e, EOS), [x, y, RX, RY] = pool(e), m = t - S.echo;
      if (m > 0 && m < .8) { for (let i = 0; i < 10; i++) { const o = [clam, pearl, seaStar][i % 3](), k = .7 * (1 - seg(m, .5, .8)), p = fly(x + GEYSER[i % 5][0] * RX, y + GEYSER[i % 5][1] * RY - 40, m, i + 11, 170, 330, 860); pin(c, o, p[0], p[1], k, k, e.calm ? 0 : m * 8 * (i % 2 ? 1 : -1), o.w / 2, o.h / 2); } // 함께 솟는 조개와 진주
        foesOf(e).forEach((f, i) => { if (Math.hypot((f.x - x) / RX, (f.y - y) / RY) < 1.15) spark(c, f.x, f.y - 2, 19 * e.size, m * .6, LEMON); }); }
      if (lv < 3) return; const n = t - S.end; if (t > S.lift && n < .1) { aqua(c, t, e, x, y, true); const D = [], F = FUN(x, y); for (let i = 0; i < 16; i++) { const q = (t * 1.9 + R(i)) % 1, a = i * 2.4 + t * (e.calm ? 1 : 9), w = F.w(q) + 26; D.push([x + cos(a) * w, y - F.h * q + sin(a) * 12, 6 * sin(PI * q) * min(1, (t - S.lift) * 6)]); } dots(c, D, FOAM, 2.6); } // 빨려 오르는 물방울
      if (n > 0 && n < .95) { // 끝내기: 쾅 떨어지며 솟는 큰 물보라
        for (let i = 0; i < 9; i++) { const a = PI * (1 + (i % 2 ? .06 : 0)) + i * TAU / 9, d = .5 + .26 * outC(seg(n, 0, .3)); if (sin(a) > .86) continue; pin(c, spray(), x + cos(a) * RX * d, y + 10 + sin(a) * RY * d, .6, (.72 - .2 * sin(a)) * back(seg(n, .01 * (i % 3), .13)) * (1 - inC(seg(n, .22, .56))), cos(a) * .42, 70, 150); }
        for (let i = 0; i < 3; i++) { const q = seg(n, i * .07, .5 + i * .1); if (q > 0 && q < 1) ring(c, x, y + 4, RX * (.3 + 1.05 * outC(q)), RY * (.3 + 1.05 * outC(q)), 14 * (1 - q), [GOLD, FOAM, SKY][i]); }
        spark(c, x, y - 26, 74, n * .7, GOLD); const A = [], B = []; for (let i = 0; i < 26; i++) { const p = fly(x, y - 26, n, i * 3 + 200, 420, 520, 1050), k = 1 - seg(n, .45, .85); (i % 3 ? A : B).push([p[0], min(p[1], y + 60), (4 + 7 * R(i + 9)) * k]); } dots(c, A, FOAM, 2.6); dots(c, B, GOLD, 2.6);
        foesOf(e).forEach((f, i) => { if (Math.hypot((f.x - x) / RX, (f.y - y) / RY) < 1.25) spark(c, f.x, f.y - 18, 28, (n - .03) * .6, LEMON); });
      }
    }
  };

  // ───────────────────────── 나대용 「뚝딱 수리」
  const NA1 = { echo: 1.15, end: 1.8 }, crew = e => e.units && e.units.length ? e.units.slice(0, 14) : [e.hero];
  // 거북 손잡이가 달린 나무 도장(밑면이 (70, 196))과 큰 방패(밑이 (75, 186)): 귀갑무늬, 오방색 단청 띠, 삼태극
  const woodSeal = () => sprite('r1woodseal', 140, 204, c => { pth(c, 'M112 92 C128 92 134 100 136 110 L112 112Z M30 100 L52 100 L50 120 L28 120Z M90 100 L112 100 L114 120 L92 120Z', AMBER, 4); pth(c, 'M44 100 C34 104 14 98 8 84 C2 68 14 54 28 56 C42 58 44 72 54 80Z', GOLD, 4.5); oval(c, 22, 72, 4.4, 5, INK); pen(c, 'M10 86 C16 92 24 92 30 88', 3.4); pth(c, 'M34 104 C32 62 54 38 78 38 C104 38 122 64 122 104Z', GOLD, 4.5); pth(c, 'M44 98 C44 68 58 48 78 48 C98 48 112 70 112 98Z', AMBER, 0); [[78, 62], [60, 84], [96, 84], [78, 106]].forEach(([x, y]) => shape(c, [0, 1, 2, 3, 4, 5].map(k => [x + cos(k * PI / 3 + PI / 6) * 13, y + sin(k * PI / 3 + PI / 6) * 13]), LEMON, 1.6));  pth(c, 'M14 116 L126 116 L130 176 L10 176Z', WOOD, 4.5); pth(c, 'M18 119 L122 119 L123 132 L17 132Z', WOOD3, 0); pth(c, 'M10 142 L130 142 L130 156 L10 156Z', GOLD, 3); pth(c, 'M8 174 L132 174 L130 194 L10 194Z', FLAG, 4.5); });
  const guard = () => sprite('r1guard', 150, 192, c => {
    const B = 'M20 20 C52 6 98 6 130 20 L138 128 C122 164 98 178 75 186 C52 178 28 164 12 128Z'; pth(c, B, GOLD, 5); const b = pth(c, 'M31 31 C58 20 92 20 119 31 L126 125 C112 153 94 165 75 172 C56 165 38 153 24 125Z', BLUE, 3); c.save(); c.clip(b); for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const X = 12 + i * 28 + (j % 2) * 14, Y = 60 + j * 24, H = r => [0, 1, 2, 3, 4, 5].map(k => [X + cos(k * PI / 3 + PI / 6) * r, Y + sin(k * PI / 3 + PI / 6) * r]); shape(c, H(14.5), (i + j) % 2 ? '#3F86F2' : NAVY, 1.4); }
    [BLUE, FLAG, GOLD, WHITE, '#3A4468'].forEach((k, i) => { c.beginPath(); c.rect(22 + i * 21.4, 14, 21.4, 32); ink(c, 5); fill(c, k); }); c.restore(); pen(c, 'M26 48 L124 48', 5, GOLD);
    oval(c, 75, 106, 36, 36, GOLD, 4); oval(c, 75, 106, 28, 28, WHITE, 2.5); [FLAG, BLUE, GOLD].forEach((k, i) => { c.save(); c.translate(75, 106); c.rotate(i * TAU / 3); pth(c, 'M0 0 C4 -14 16 -18 25 -8 A26 26 0 0 1 -9 24 C6 22 10 8 0 0Z', k, 0); c.restore(); }); dots(c, [[26, 126, 5], [124, 126, 5], [75, 178, 5]], IRON2, 2.5);
  });
  const blow = (t, e) => { const S = stepOf(e, NA1), p = e.endAt || [e.hero.x - 60, e.hero.y]; return { n: t - S.end, x: p[0] - 44, y: p[1] + 8, S }; };
  const na1 = {
    under(c, t, e) {
      const lv = lvOf(e); if (lv < 2) return; const S = stepOf(e, NA1), L = crew(e), off = lv > 2 ? 2.7 : 2.05;
      if (lv > 2) { // 배들 뒤 하늘에 잠깐 펼쳐지는 거북선 설계도
        const mx = L.reduce((a, s) => a + s.x, 0) / L.length, k = back(seg(t, .84, 1.02)) * (1 - inC(seg(t, 1.5, 1.72))), al = 1 - seg(t, 1.56, 1.72); if (k > .03) { c.save(); c.globalAlpha *= al; c.translate(cl(mx, 200, 760), 128); c.rotate(-.03); c.scale(.5, .5); pin(c, sheet(), 0, 0, k, .82 + .18 * min(1, k), 0, PW / 2, PH / 2); const q = io(seg(t, .94, 1.24)); if (q > 0) { c.save(); c.beginPath(); c.rect(-PW / 2, -PH / 2, PW * (.06 + .94 * q), PH); c.clip(); pin(c, plan(), 0, 0, k, min(1, k), 0, PW / 2, PH / 2); c.restore(); } c.restore(); }
      }
      L.forEach((s, i) => { // 다시 고친 배 밑의 빛나는 고리
        const d = (i % 5) * .03, g = life(t, S.echo + d, off, .18, .26); if (g > .03) { ring(c, s.x, s.y + 2, s.h * .72 * g, s.h * .28 * g, 5, lv > 2 ? GOLD : '#55D6A2'); const D = []; for (let j = 0; j < 6; j++) { const a = j * PI / 3 + t * (e.calm ? .4 : 2); D.push([s.x + cos(a) * s.h * .72 * g, s.y + 2 + sin(a) * s.h * .28 * g, 5]); } dots(c, D, i % 2 ? PINK : lv > 2 ? '#55D6A2' : GOLD, 2.2); }
        const q = seg(t, S.echo + d, S.echo + d + .42); if (q > 0 && q < 1) ring(c, s.x, s.y + 2, s.h * (.5 + .7 * outC(q)), s.h * (.2 + .28 * outC(q)), 9 * (1 - q), LEMON);
      });
      if (lv < 3) return; const { n, x, y } = blow(t, e); if (n < -.34 || !e.endAt) return;
      if (n < 0) { const k = seg(n, -.34, 0); oval(c, x, y, 58 * k, 22 * k, 'rgba(26,33,64,.4)'); ring(c, x, y, 120 - 56 * k, 46 - 22 * k, 5 * k, GOLD); return; }
      const g = back(seg(n, 0, .12)) * (1 - inC(seg(n, .66, .95))); if (g > .03) { ring(c, x, y, 112 * g, 43 * g, 8, GOLD); ring(c, x, y, 90 * g, 34 * g, 4, LEMON); c.save(); c.translate(x, y); c.scale(1, .42); stamp(c, seal(), 0, 0, 1.15 * g, .1); c.restore(); } // 물 위에 찍힌 붉은 도장과 금빛 고리
      for (let i = 0; i < 3; i++) { const q = seg(n, i * .08, .5 + i * .1); if (q > 0 && q < 1) ring(c, x, y, 60 + 200 * outC(q), 24 + 78 * outC(q), 13 * (1 - q), i % 2 ? FOAM : GOLD); }
    },
    over(c, t, e) {
      const lv = lvOf(e); if (lv < 2) return; const S = stepOf(e, NA1), L = crew(e), a = deco(), b = nail(), off = lv > 2 ? 2.6 : 2;
      L.forEach((s, n) => { // 한 번 더: 단청 널빤지가 날아와 붙고 금 못이 꽝꽝 박힌다
        const T = t - (n % 5) * .03, k = s.h / 82, out = 1 - inC(seg(T, off - .24, off)), x = s.x - s.h * .04, y = s.y - s.h * .2, q = seg(T, S.echo - .22, S.echo - .04); if (q <= 0 || out <= .02) return; const f = 1 - inC(q), z = k * .72 * out * (1 + .14 * sin(PI * seg(T, S.echo - .04, S.echo + .08))); pin(c, a, x + 80 * f, y - 110 * f, z, z, -.05 + f * 3, 68, 20);
        for (let j = 0; j < 2; j++) { const H = S.echo + .12 * j, u = seg(T, H - .2, H), X = x + (j ? 33 : -33) * k; if (u <= 0) continue; const d = (1 - inC(u)) * 90 * k; if (u < 1) { pin(c, b, X, y - 4 - d, .72 * k, .72 * k, 0, 20, 78); continue; } oval(c, X, y, 7 * k * out, 7 * k * out, GOLD, 2.8); oval(c, X - 2 * k, y - 2 * k, 3 * k * out, 2.6 * k * out, LEMON); const v = seg(T, H, H + .3); if (v < 1) { spark(c, X, y, 20 * k, T - H, GOLD); const G = []; for (let i = 0; i < 5; i++) { const w = -PI * (i + .5) / 5, r = (14 + 34 * outC(v)) * k; G.push(starPts(X + cos(w) * r, y + sin(w) * r, 9 * k * (1 - v), 4, .34, w)); } batch(c, G, j ? GOLD : FIRE, 2.2); } }
        const P = []; for (let i = 0; i < 3; i += 2) { const v = seg(T, S.echo + .06 + i * .08, S.echo + .6 + i * .08); if (v <= 0 || v >= 1) continue; const X = s.x + (i - 1) * s.h * .34, Y = s.y - s.h * (.5 + .7 * v), r = 10 * k * sin(PI * min(1, .2 + v * .8)); P.push([[-1, -3], [1, -3], [1, -1], [3, -1], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1], [-3, 1], [-3, -1], [-1, -1]].map(p => [X + p[0] * r / 2.4, Y + p[1] * r / 2.4])); } batch(c, P, '#55E07A', 2.6); // 낫는 표시
      });
      if (lv < 3 || !e.endAt) return; const { n, x, y } = blow(t, e), wob = e.calm ? 0 : 1; if (n < -.3 || n > 1) return;
      L.forEach((s, i) => { const g = life(n, .06 + (i % 5) * .03, .92, .16, .2), z = .27 * s.h / 82 * g; if (g > .03) pin(c, guard(), s.x, s.y - s.h * 1.02, z, z, 0, 75, 186); }); // 배마다 방패
      if (n > 0) { // 큰 방패 셋이 서서 앞의 적을 민다
        const q = outC(seg(n, .02, .34)), X = x - 30 - q * 3 * wx(e), g = back(seg(n, 0, .15)) * (1 - inC(seg(n, .6, .86))), y0 = e.y0 + 34, y1 = e.y1 + 6;
        for (const [Y, s, d] of [[y0, .58, 24], [y1, .58, 24], [(y0 + y1) / 2 + 6, .84, 0]]) { pin(c, guard(), X + d, Y, s * .8 * min(1, g * 1.2), s * g, -.07 + .03 * wob * sin(n * 40) * (1 - seg(n, .1, .35)), 75, 186); if (g > .1) dots(c, [-34, -16, 2, 20, 38].map((v, i) => [X + d + v * s * 1.2, Y + 2, (9 + 4 * (i % 2)) * s * g]), FOAM, 3); }
        foesOf(e).forEach((f, i) => { if (f.x > x + 44 - 3.6 * wx(e) - 70 && f.x < x + 40) smack(c, f.x, f.y - 24, n - .05, 36, GOLD, LEMON, i); });
      }
      const dn = inC(seg(n, -.26, 0)), up = inC(seg(n, .3, .6)), sq = n > 0 ? 1 - .16 * sin(PI * seg(n, 0, .14)) : 1.06; if (up < 1) pin(c, woodSeal(), x, y + 4 - 250 * (1 - dn) - 190 * up, .62 * (2 - sq), .62 * sq, .12 * (1 - dn) - .2 * up, 70, 196, min(1, (n + .3) * 12) * (1 - up)); // 하늘에서 떨어지는 나무 도장
      if (n > 0 && n < .5) { spark(c, x - 34, y + 8, 38, n * .7, LEMON); FIVE.forEach((K, j) => { const G = []; for (let i = 0; i < 3; i++) { const p = fly(x, y - 12, n, i * 5 + j + 70, 330, 360, 900); G.push(starPts(p[0], min(p[1], y + 30), 12 * (1 - n / .5) + 1, 4, .42, n * 6 + i)); } batch(c, G, K[0], 2.4); }); }
    }
  };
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
