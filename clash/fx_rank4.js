// 김시민, 김덕령, 정문부, 허준의 2단계, 3단계 스킬에 덧그리는 그림
//  - 2단계: 노을빛 김과 무지개 물거품 / 유등 / 불꽃 틈과 돌기둥 / 번개 / 금빛 글자 / 횃불 / 약초와 붉은 열매 / 꽃보라
//  - 3단계: 김으로 된 용 / 하늘 가득 유등과 연꽃 방패 / 호랑이 앞발 / 바람 호랑이 / 돌거북 / 봉우리의 깃발과 횃불 / 경혈 별자리 / 십장생
//  - 큰 그림은 되도록 under(유닛 아래)에 두어 싸움이 가려지지 않게 한다
Object.assign(FXRANK, (() => {
  const { INK, BLUE, NAVY, SKY, AQUA, FOAM, WHITE, GOLD, AMBER, LEMON, RED, ROSE, WINE, FIRE, FLAG, DUST2, WOOD, WOOD2, WOOD3, PI, TAU, cl, mix, seg, outC, inC, io, back, R, ink, fill, poly, shape, oval, batch, dots, spin, starPts, curl, brush, cloud, ring, sprite, stamp } = RANKKIT;
  const { sin, cos, min, max, abs, atan2, hypot, floor } = Math;
  const HOT = '#1FB8A2', HOT2 = '#0F7F7C', HOT3 = '#7FEBD8', MIST = '#C4EDE8', TIGER = '#F08A2C', TIGER2 = '#B4511B', TIGER3 = '#FFC46B', CREAM = '#FFF6E6',
    PINK = '#FF9DB8', PINK2 = '#FFD3E0', PINK3 = '#E8608A', HERB = '#8CC63F', HERB2 = '#5C9129', HERB3 = '#C3EC7A', NIGHT = '#22337A', STONE = '#8E97A8', STONE2 = '#667087', STONE3 = '#C3CAD6';
  const life = (t, a, b, i = .15, o = .25) => t < a || t > b ? 0 : min(back(seg(t, a, a + i)), 1 - inC(seg(t, b - o, b)));
  const at = p => Array.isArray(p) ? p : [p.x, p.y], hero = e => e.hero || { x: 620, y: 360, h: 69 }, path = (f, n, u0 = 0, u1 = 1) => { const P = []; for (let i = 0; i <= n; i++) P.push(f(mix(u0, u1, i / n))); return P; };
  const bez = (a, b, d, u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * d[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * d[1]];
  // 점들을 부드럽게 잇는 길(u: 0~1)
  const way = K => u => { const n = K.length - 1, s = cl(u) * n, i = min(n - 1, floor(s)), f = s - i, a = K[max(0, i - 1)], b = K[i], c = K[i + 1], d = K[min(n, i + 2)], g = j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f); return [g(0), g(1)]; };
  // 가로세로를 다르게 줄여 찍기. (ax, ay)는 그림에서 자리에 맞출 점(0~1)
  const put = (c, o, x, y, sx, sy = sx, rot = 0, al = 1, ax = .5, ay = .5) => { if (al <= .01 || abs(sx) < .02 || abs(sy) < .02) return; c.save(); c.globalAlpha *= min(1, al); c.translate(x, y); if (rot) c.rotate(rot); c.scale(sx, sy); c.drawImage(o, -o.w * ax, -o.h * ay, o.w, o.h); c.restore(); };

  // ───────────────────────── 한 번만 그려 두는 그림
  const pt = (c, d, col, w = 4) => { const p = new Path2D(d); if (w) { c.lineWidth = w * 2; c.strokeStyle = INK; c.stroke(p); } if (col) { c.fillStyle = col; c.fill(p); } };
  const ln = (c, d, col, w, o = 0) => { const p = new Path2D(d); if (o) { c.lineWidth = w + o * 2; c.strokeStyle = INK; c.stroke(p); } c.lineWidth = w; c.strokeStyle = col; c.stroke(p); };
  const two = (c, x, f) => { f(1); c.save(); c.translate(x * 2, 0); c.scale(-1, 1); f(-1); c.restore(); }; // 좌우 짝
  // 꽃잎 하나: 밑동 (x, y)에서 a 쪽으로 길이 l, 너비 w
  const petal = (c, x, y, l, w, a, C, lw = 4) => { c.save(); c.translate(x, y); c.rotate(a); pt(c, `M0 0 C${-w * .9} ${-l * .3} ${-w * .75} ${-l * .78} 0 ${-l} C${w * .75} ${-l * .78} ${w * .9} ${-l * .3} 0 0 Z`, C[0], lw); c.save(); c.clip(new Path2D(`M0 0 C${-w * .9} ${-l * .3} ${-w * .75} ${-l * .78} 0 ${-l} C${w * .75} ${-l * .78} ${w * .9} ${-l * .3} 0 0 Z`)); pt(c, `M${-w} ${-l * .74} C${-w * .3} ${-l * .6} ${w * .3} ${-l * .6} ${w} ${-l * .74} L${w} ${-l * 1.1} L${-w} ${-l * 1.1} Z`, C[1], 0); c.restore(); ln(c, `M0 ${-l * .12} L0 ${-l * .56} M${-w * .14} ${-l * .14} L${-w * .26} ${-l * .46} M${w * .14} ${-l * .14} L${w * .26} ${-l * .46}`, C[2], 2.2); c.restore(); };
  const ART = {
    // 용머리(왼쪽을 본다). 목은 오른쪽 가운데
    dragon: () => sprite('r4dragon', 230, 200, c => {
      pt(c, 'M112 52 C138 22 182 14 212 30 C194 36 188 44 188 52 C206 50 220 60 224 74 C206 70 196 76 194 84 C210 90 218 104 214 120 C202 108 190 108 184 114 C194 128 192 146 182 160 C174 142 158 136 136 138 Z', HOT, 4.5); pt(c, 'M122 60 C142 38 170 30 190 34 C174 42 172 52 174 60 C186 62 196 68 200 72 C186 74 180 82 180 92 C190 98 196 106 196 110 C182 104 172 110 168 122 L136 124 Z', HOT3, 0);
      ln(c, 'M114 58 C116 36 128 20 152 10 M125 34 C122 24 116 16 108 12 M136 60 C144 44 158 34 180 30', GOLD, 9, 4); ln(c, 'M112 54 C116 36 128 22 148 13', LEMON, 3);
      pt(c, 'M42 118 C68 128 92 124 112 118 L128 146 C100 152 68 148 46 136 Z', WINE, 4); pt(c, 'M58 140 C70 128 92 128 104 138 C90 146 72 148 58 140 Z', ROSE, 0);
      pt(c, 'M46 136 C70 144 92 144 116 136 C130 142 130 160 116 168 C94 176 60 170 46 154 C40 146 40 138 46 136 Z', FOAM, 4.5); pt(c, 'M52 150 C72 160 96 162 122 152 C120 162 114 168 104 170 C82 174 60 166 52 150 Z', MIST, 0);
      pt(c, 'M18 98 C16 82 28 72 46 74 C58 62 72 58 84 60 C92 44 116 40 134 50 C162 62 178 86 178 112 C176 136 154 150 124 146 C114 134 104 128 94 124 C74 128 48 126 32 120 C22 116 18 108 18 98 Z', WHITE, 4.5); pt(c, 'M32 120 C50 124 74 126 94 122 C106 126 116 134 126 145 C154 148 174 134 178 112 C178 104 176 96 174 92 C166 116 148 128 126 124 C100 112 66 118 26 112 Z', MIST, 0);
      batch(c, [[[42, 122], [54, 124], [48, 137]], [[64, 125], [74, 125], [69, 135]], [[84, 124], [96, 125], [92, 137]]], WHITE, 2.4);
      pt(c, 'M30 90 C28 80 40 76 46 84 C48 90 42 96 36 94', HOT, 2.4); ln(c, 'M134 118 C150 122 162 108 154 98 C146 92 138 100 144 106', HOT, 4);
      oval(c, 100, 84, 15, 16, LEMON, 3.5); oval(c, 96, 86, 7.5, 9.5, INK); oval(c, 93, 82, 3, 3.4, WHITE); ln(c, 'M80 72 C90 58 110 58 124 72', HOT2, 9, 3);
      ln(c, 'M30 106 C8 108 -2 128 12 146 C18 152 24 146 20 140', GOLD, 5, 3.4); pt(c, 'M74 168 C74 184 88 194 106 192 C98 184 100 176 108 168 Z', HOT3, 3.4);
    }),
    // 무지개 물거품
    bubble: () => sprite('r4bubble', 52, 52, c => { c.globalAlpha = .5; oval(c, 26, 26, 20, 20, '#FFD9EC'); c.globalAlpha = 1; ln(c, 'M26 6 A20 20 0 1 1 25.9 6', WHITE, 3, 1.8); ln(c, 'M41 30 A16 16 0 0 1 25 42', PINK, 5); ln(c, 'M38 36 A18 18 0 0 1 20 42', GOLD, 2.4); oval(c, 19, 18, 5, 4, WHITE, 0, -.7); }),
    // 노을빛 김 구름
    puff: () => sprite('r4puff', 120, 82, c => cloud(c, 48, 46, 33, { col: WHITE, shade: PINK2, line: PINK3 })),
    dust: () => sprite('r4dust', 120, 82, c => cloud(c, 48, 46, 33, { col: WHITE, shade: TIGER3, line: TIGER })),
    // 유등 세 가지: 연꽃, 청사초롱, 노란 항아리
    lamp0: () => sprite('r4lamp0', 96, 92, c => { c.globalAlpha = .34; oval(c, 48, 42, 46, 40, LEMON); c.globalAlpha = 1; pt(c, 'M40 48 L42 18 C44 10 52 10 54 18 L56 48 Z', LEMON, 3); for (const a of [-1.15, 1.15, -.6, .6, 0]) petal(c, 48, 72, a ? 46 : 42, 17, a, [abs(a) > 1 ? PINK3 : PINK, PINK3, PINK2], 3); pt(c, 'M20 66 C34 78 62 78 76 66 C72 84 24 84 20 66 Z', HERB, 3); }),
    lamp1: () => sprite('r4lamp1', 84, 112, c => { c.globalAlpha = .34; oval(c, 42, 50, 40, 44, LEMON); c.globalAlpha = 1; ln(c, 'M42 4 L42 18 M42 86 L42 108', GOLD, 4, 2.6); pt(c, 'M22 22 L62 22 L66 54 L18 54 Z', FLAG, 3.4); pt(c, 'M18 54 L66 54 L62 84 L22 84 Z', '#2F6FE0', 3.4); pt(c, 'M34 26 L50 26 L52 80 L32 80 Z', LEMON, 0); pt(c, 'M18 14 L66 14 L62 24 L22 24 Z M22 82 L62 82 L58 90 L26 90 Z', GOLD, 3); }),
    lamp2: () => sprite('r4lamp2', 92, 96, c => { c.globalAlpha = .34; oval(c, 46, 48, 44, 44, LEMON); c.globalAlpha = 1; oval(c, 46, 48, 30, 28, '#FFB02E', 3.4); oval(c, 46, 48, 14, 28, LEMON); ln(c, 'M46 20 C22 30 22 66 46 76 C70 66 70 30 46 20', AMBER, 2.6); pt(c, 'M32 18 L60 18 L56 26 L36 26 Z M34 70 L58 70 L54 80 L38 80 Z', HOT, 3); ln(c, 'M46 80 L46 92', FLAG, 5, 2.4); }),
    // 커다란 연꽃(가운데가 비치는 방패)
    lotus: () => sprite('r4lotus', 460, 300, c => {
      const A = [PINK, PINK3, WHITE], B = [PINK2, PINK, WHITE], C = [WHITE, PINK, PINK2]; for (const a of [-1.36, 1.36]) petal(c, 230, 262, 214, 46, a, [HERB, HERB2, HERB3], 5); for (const a of [-1.08, 1.08, -.72, .72, -.36, .36, 0]) petal(c, 230, 258, 232 - 12 * abs(a), 62, a, A, 5.5); for (const a of [-.92, .92, -.54, .54, -.18, .18]) petal(c, 230, 266, 188 - 10 * abs(a), 56, a, B, 5); for (const a of [-1.2, 1.2, -.7, .7, 0]) petal(c, 230, 274, 134, 50, a, C, 4.5);
      oval(c, 230, 262, 56, 20, GOLD, 5); dots(c, [[200, 260, 6], [220, 266, 6], [240, 258, 6], [260, 264, 6]], AMBER, 0); pt(c, 'M150 268 C190 290 270 290 310 268 C300 298 160 298 150 268 Z', HERB, 4.5);
    }, 1.5),
    // 단청 구름을 두르고 금빛 발톱을 내민 호랑이 앞발을 한 번 그린다.
    paw: () => sprite('r4paw', 400, 620, c => {
      // 맨 아래 전열을 때릴 때도 다리가 화면 위까지 이어진다.
      c.translate(0, 160);
      const leg = 'M127 -170 H273 V0 Q268 151 293 254 C381 302 357 399 200 405 C43 399 19 302 107 254 Q132 151 127 0 Z';
      ln(c, leg, GOLD, 22, 4);
      pt(c, leg, TIGER, 6);
      pt(c, 'M243 -160 H270 V0 Q266 150 290 255 Q348 286 337 336 Q309 304 260 280 Q240 178 243 0 Z', '#D8701E', 0);
      pt(c, 'M132 -160 H154 V0 Q157 146 131 254 L89 279 L111 254 Q136 139 132 0 Z', TIGER3, 0);
      // 양옆의 줄무늬와 구름을 거울처럼 마주 보게 그린다.
      two(c, 200, () => {
        pt(c, 'M127 -113 L185 -91 L127 -80 Z M127 -43 Q153 -32 195 -17 Q167 -8 127 -11 Z', INK, 0);
        pt(c, 'M129 32 Q154 54 191 57 Q160 71 126 66 Z M125 96 L181 121 Q150 118 124 130 Z M106 253 Q142 272 175 264 Q152 288 78 287 Z', INK, 0);
        cloud(c, 100, 171, 45, { col: BLUE, shade: NAVY, line: SKY, flip: true });
        cloud(c, 129, 203, 37, { col: FLAG, shade: WINE, line: GOLD, flip: true });
        cloud(c, 75, 223, 33, { col: CREAM, shade: GOLD, line: FIRE, flip: true });
      });
      cloud(c, 194, 205, 43, { col: GOLD, shade: AMBER, line: INK });
      for (const [x, y, r] of [[93, 341, 41], [307, 341, 41], [162, 357, 45], [238, 357, 45]]) {
        oval(c, x, y, r + 6, r + 6, GOLD, 3);
        oval(c, x, y, r, r, '#F1C88B', 5);
        oval(c, x, y - 6, r - 2, r - 7, CREAM);
        c.save(); c.translate(x, y); c.scale(x < 200 ? 1 : -1, 1);
        pt(c, 'M-20 22 Q-3 7 17 23 Q9 64 -23 88 Q-13 58 -20 22 Z', GOLD, 5);
        pt(c, 'M-17 23 Q-10 17 0 20 Q1 42 -16 73 Q-10 48 -17 23', LEMON, 0);
        pt(c, 'M14 25 Q10 54 -17 78 Q2 50 5 23', AMBER, 0);
        c.restore();
      }
    }, 1.5),
    // 같은 발바닥 모양으로 내리치기 전 그림자와 찍고 난 금빛 자국을 만든다.
    print: dark => sprite(dark ? 'r4pawShadow' : 'r4print', 320, 216, c => {
      const pad = 'M160 117 C126 117 122 80 89 83 C49 87 62 18 101 17 Q117 15 132 20 Q160 0 188 20 Q203 15 219 17 C258 18 271 87 231 83 C198 80 194 117 160 117 Z';
      pt(c, pad, dark ? INK : GOLD, 5);
      if (!dark) ln(c, pad, LEMON, 5);
      for (const [x, y, rot] of [[46, 121, -.44], [119, 152, -.15], [201, 152, .15], [274, 121, .44]]) {
        c.save(); c.translate(x, y); c.rotate(rot);
        pt(c, 'M0 -35 C-39 -35 -34 39 0 39 C34 39 39 -35 0 -35 Z', dark ? INK : GOLD, 5);
        pt(c, 'M-8 46 Q-5 59 0 60 Q6 58 9 46 Z', dark ? INK : LEMON, 3);
        if (!dark) ln(c, 'M-10 -26 Q-29 -10 -14 16', LEMON, 7);
        c.restore();
      }
    }),
    // 불쑥 솟는 돌기둥
    spire: () => sprite('r4spire', 74, 96, c => { pt(c, 'M8 90 L16 44 L30 8 L46 26 L58 52 L66 90 Z', '#A79A8C', 4.5); pt(c, 'M8 90 L16 44 L30 8 L34 46 L26 90 Z', '#D6CBBB', 0); pt(c, 'M46 26 L58 52 L66 90 L44 90 Z', '#756A62', 0); ln(c, 'M36 92 L42 72 L36 58 L44 40', FIRE, 5); ln(c, 'M37 88 L42 72 L38 60', LEMON, 2); }),
    // 민화 호랑이 얼굴: 동그란 노란 눈, 바람 갈기
    tiger: () => sprite('r4tiger', 340, 300, c => {
      two(c, 170, d => { pt(c, 'M62 150 C22 140 6 104 22 70 C30 92 44 100 58 100 C40 72 50 38 80 22 C78 48 90 64 108 70 Z', '#EAF1F8', 5); pt(c, 'M66 140 C40 130 26 112 26 90 C38 108 54 112 70 110 C56 84 62 58 76 42 C78 62 92 78 110 82 Z', '#A9C8E8', 0); pt(c, 'M52 236 C24 246 6 230 4 206 C20 218 38 214 54 196 Z', '#EAF1F8', 5); });
      two(c, 170, () => { oval(c, 92, 66, 30, 30, TIGER, 5); oval(c, 94, 68, 16, 16, CREAM); });
      pt(c, 'M170 44 C236 44 286 82 290 142 L306 158 L288 172 L298 196 L276 200 C262 250 220 278 170 278 C120 278 78 250 64 200 L42 196 L52 172 L34 158 L50 142 C54 82 104 44 170 44 Z', TIGER, 6); pt(c, 'M170 52 C222 52 268 80 278 128 C250 98 210 88 170 88 C130 88 90 98 62 128 C72 80 118 52 170 52 Z', '#FBA143', 0);
      pt(c, 'M170 48 L180 48 L170 98 L160 48 Z M140 50 L152 48 L152 86 Z M200 50 L188 48 L188 86 Z', INK, 0); two(c, 170, () => { pt(c, 'M50 142 L94 146 L46 158 Z M44 172 L88 168 L50 188 Z M64 204 L98 190 L74 222 Z M108 58 L124 53 L128 80 Z', INK, 0); });
      two(c, 170, () => { pt(c, 'M104 196 C104 172 136 162 166 172 L166 232 C130 240 104 224 104 196 Z', CREAM, 0); });
      pt(c, 'M116 214 C140 206 200 206 224 214 C230 246 206 268 170 268 C134 268 110 246 116 214 Z', '#A8324A', 5); pt(c, 'M136 250 C146 236 194 236 204 250 C194 264 146 264 136 250 Z', '#FF8FA0', 0); batch(c, [[[126, 212], [148, 209], [138, 238]], [[214, 212], [192, 209], [202, 238]], [[144, 266], [154, 267], [149, 252]], [[196, 266], [186, 267], [191, 252]]], WHITE, 2.4);
      two(c, 170, () => { oval(c, 144, 198, 32, 22, CREAM); dots(c, [[128, 196, 3], [138, 204, 3], [146, 195, 3]], INK, 0); }); ln(c, 'M170 186 L170 202 M170 202 C160 216 132 220 114 208 M170 202 C180 216 208 220 226 208', INK, 5); pt(c, 'M148 168 C156 162 184 162 192 168 C190 184 178 190 170 190 C162 190 150 184 148 168 Z', '#F0708A', 4);
      two(c, 170, () => { oval(c, 118, 136, 30, 29, WHITE, 5); oval(c, 121, 138, 22, 22, GOLD); oval(c, 126, 140, 12, 14, INK); oval(c, 121, 133, 5, 5, WHITE); pt(c, 'M80 112 C96 92 130 96 154 122 L148 130 C126 112 102 108 84 122 Z', INK, 2); ln(c, 'M100 204 L62 212 M102 214 L70 232', WHITE, 3.4, 2.4); });
    }, 1.5),
    // 바람으로 된 앞발(왼쪽)
    foot: () => sprite('r4foot', 120, 96, c => { pt(c, 'M116 6 C84 4 44 18 22 44 C6 62 14 86 40 88 C66 92 88 78 96 62 C104 58 112 56 118 56 Z', TIGER, 5); pt(c, 'M112 50 C96 52 90 60 82 70 C70 84 50 88 34 86 C62 86 74 68 84 54 C94 44 104 42 114 42 Z', TIGER2, 0); pt(c, 'M76 10 L84 34 L60 18 Z M100 6 L104 28 L88 10 Z', INK, 0); for (const [x, y] of [[24, 58], [36, 74], [56, 78]]) oval(c, x, y, 14, 12, CREAM, 4); batch(c, [[[8, 58], [18, 52], [18, 66]], [[20, 84], [26, 74], [36, 84]], [[46, 92], [48, 82], [60, 88]]], WHITE, 2.6); }),
    // 비석을 진 돌거북(왼쪽을 본다)
    turtle: () => sprite('r4turtle', 420, 230, c => {
      pt(c, 'M372 150 C396 150 412 140 414 124 C416 146 400 176 366 172 Z', STONE, 5); for (const [x, y] of [[150, 176], [318, 176]]) { pt(c, `M${x - 40} ${y - 26} C${x - 52} ${y + 14} ${x - 50} ${y + 38} ${x - 34} ${y + 42} L${x + 28} ${y + 42} C${x + 42} ${y + 30} ${x + 42} ${y - 4} ${x + 34} ${y - 26} Z`, STONE, 5); for (const d of [-26, -8, 10]) pt(c, `M${x + d - 8} ${y + 42} C${x + d - 9} ${y + 28} ${x + d + 9} ${y + 28} ${x + d + 9} ${y + 42} Z`, STONE3, 3); }
      pt(c, 'M112 156 C92 160 78 150 72 136 C48 146 18 138 12 112 C6 84 26 56 58 50 C64 34 82 26 100 32 C122 42 128 60 128 78 L146 112 Z', STONE3, 5.5); pt(c, 'M72 136 C84 132 92 124 96 110 L132 108 L112 154 C92 158 78 150 72 136 Z', STONE, 0); pt(c, 'M14 108 C34 118 58 118 82 106 C76 126 58 136 40 134 C26 130 16 122 14 108 Z', '#A8324A', 3.4); batch(c, [[[26, 113], [36, 116], [30, 126]], [[60, 115], [70, 111], [68, 124]]], WHITE, 2);
      oval(c, 62, 74, 14, 15, WHITE, 4); oval(c, 58, 76, 7, 9, INK); oval(c, 55, 72, 2.8, 3, WHITE); ln(c, 'M42 60 C52 48 70 50 82 62', STONE2, 8, 3); pt(c, 'M20 84 C18 76 30 74 32 82 C32 88 24 90 20 84 Z', STONE2, 2.4); ln(c, 'M96 44 C104 26 120 20 136 24 M104 58 C116 48 130 46 142 52', GOLD, 7, 3.4); ln(c, 'M92 100 C104 104 114 94 108 86 C102 82 96 88 100 92', STONE2, 4);
      pt(c, 'M100 150 C102 74 168 26 244 26 C324 26 384 80 388 150 C350 172 140 172 100 150 Z', STONE, 6); pt(c, 'M112 140 C116 80 176 36 244 36 C268 36 290 42 310 52 C240 46 170 72 150 146 Z', STONE3, 0);
      const H = (x, y, r, q = 1) => { const p = []; for (let i = 0; i < 6; i++) { const a = i * PI / 3; p.push([x + cos(a) * r, y + sin(a) * r * .84 * q]); } return p; }, L = [H(244, 104, 40), H(184, 88, 34, .9), H(304, 88, 34, .9), H(244, 48, 34, .5), H(170, 138, 24, .7), H(318, 138, 24, .7)]; batch(c, L, STONE2, 0); c.beginPath(); for (const p of L) poly(c, p); ink(c, 9); c.beginPath(); for (const p of L) poly(c, p); ink(c, 4.6, GOLD); batch(c, L.map(p => { const m = p.reduce((s, q) => [s[0] + q[0] / 6, s[1] + q[1] / 6], [0, 0]); return p.map(q => [mix(m[0], q[0], .45), mix(m[1], q[1], .45)]); }), STONE3, 0);
      pt(c, 'M92 146 C140 168 350 168 396 146 C404 160 396 172 380 176 C320 188 168 188 108 176 C92 172 86 160 92 146 Z', '#4C7BD9', 5); ln(c, 'M108 162 C168 176 320 176 382 162', SKY, 4);
    }, 1.5),
    // 봉우리 다섯과 구름(일월오봉도에서 가져온 모양)
    ridge: () => sprite('r4ridge', 960, 210, c => {
      const M = [[96, 70, 150], [250, 40, 170], [480, 8, 230], [708, 40, 170], [866, 70, 150]], hill = ([x, y, w], C) => { const b = 196, g = `M${x - w * .72} ${b} C${x - w * .5} ${b - 20} ${x - w * .42} ${y + 46} ${x - w * .2} ${y + 20} C${x - w * .1} ${y} ${x + w * .1} ${y} ${x + w * .2} ${y + 20} C${x + w * .42} ${y + 46} ${x + w * .5} ${b - 20} ${x + w * .72} ${b} Z`; pt(c, g, C[0], 5.5); c.save(); c.clip(new Path2D(g)); pt(c, `M${x + w * .02} ${y - 6} C${x + w * .1} ${y + 60} ${x + w * .3} ${y + 90} ${x + w * .2} ${b + 10} L${x + w} ${b + 10} L${x + w} ${y - 6} Z`, C[1], 0); pt(c, `M${x - w * .3} ${y - 10} L${x + w * .3} ${y - 10} L${x + w * .22} ${y + 34} L${x + w * .1} ${y + 22} L${x + w * .02} ${y + 44} L${x - w * .08} ${y + 24} L${x - w * .2} ${y + 40} Z`, WHITE, 0); ln(c, `M${x - w * .2} ${y + 62} C${x - w * .3} ${y + 90} ${x - w * .36} ${y + 120} ${x - w * .44} ${b}`, C[2], 6); c.restore(); };
      hill(M[1], ['#2C8C8A', '#1B6470', '#5FC4B4']); hill(M[3], ['#2C8C8A', '#1B6470', '#5FC4B4']); hill(M[0], ['#2F6FE0', '#1D459F', '#74A9FF']); hill(M[4], ['#2F6FE0', '#1D459F', '#74A9FF']); hill(M[2], ['#2F6FE0', '#1D459F', '#74A9FF']);
      for (let i = 0; i < 13; i++) cloud(c, 24 + i * 76, 176 + 6 * (i % 2), 27, { shade: '#BBD6F2', line: '#2F6FE0', flip: i % 2 });
    }, 1.25),
    // 산마루에 꽂는 깃발
    banner: () => sprite('r4banner', 74, 92, c => { ln(c, 'M62 6 L62 88', WOOD3, 5, 3); pt(c, 'M60 12 C40 4 26 22 6 12 L14 30 L6 50 C26 58 42 40 60 50 Z', '#2F6FE0', 4); pt(c, 'M60 16 C42 10 28 26 14 20 L17 28 C32 32 44 18 60 24 Z', '#74A9FF', 0); pt(c, 'M55 8 L62 -2 L69 8 Z', GOLD, 3); }),
    torch: () => sprite('r4torch', 34, 74, c => { pt(c, 'M12 22 L22 22 L20 70 L14 70 Z', WOOD, 3.4); pt(c, 'M5 8 L29 8 L24 28 L10 28 Z', WOOD2, 3.4); ln(c, 'M8 18 L26 18', GOLD, 4); }),
    flame: () => sprite('r4flame', 54, 72, c => { pt(c, 'M27 68 C6 68 2 48 12 34 C14 42 18 42 20 38 C16 24 24 12 32 4 C32 16 38 20 42 28 C46 26 46 22 46 20 C54 34 54 66 27 68 Z', FIRE, 3.6); pt(c, 'M27 64 C14 64 12 52 18 44 C22 48 26 46 26 38 C28 30 32 26 34 24 C34 34 44 40 42 52 C40 60 36 64 27 64 Z', GOLD, 0); pt(c, 'M28 62 C20 62 20 54 24 50 C28 50 30 46 30 42 C38 50 36 62 28 62 Z', LEMON, 0); }),
    // 빨간 열매가 달린 산삼 잎
    ginseng: () => sprite('r4ginseng', 130, 104, c => { const leaf = (a, l) => { c.save(); c.translate(65, 78); c.rotate(a); pt(c, `M0 0 C-19 ${-l * .3} -15 ${-l * .75} 0 ${-l} C15 ${-l * .75} 19 ${-l * .3} 0 0 Z`, HERB, 4); pt(c, `M0 0 C13 ${-l * .3} 11 ${-l * .7} 0 ${-l} Z`, HERB2, 0); ln(c, `M0 -8 L0 ${-l * .8}`, HERB3, 2.6); c.restore(); }; for (const [a, l] of [[-1.45, 54], [1.45, 54], [-.78, 62], [.78, 62], [0, 60]]) leaf(a, l); dots(c, [[52, 78, 9], [78, 78, 9], [65, 88, 9], [65, 71, 9]], RED, 3.4); dots(c, [[49, 75, 3], [75, 75, 3], [62, 85, 3], [62, 68, 3]], '#FFC2CE', 0); }),
    // 별밤에 뜬 몸 그림
    body: () => sprite('r4body', 330, 250, c => {
      const L = [[70, 74, 44], [128, 50, 46], [196, 48, 48], [258, 72, 44], [292, 124, 32], [264, 176, 42], [196, 200, 44], [128, 202, 42], [68, 178, 42], [38, 126, 34]]; dots(c, L, '#6C86E8', 5); dots(c, L.map(p => [mix(165, p[0], .93), mix(125, p[1], .92), p[2] * .9]), NIGHT, 0); oval(c, 165, 125, 104, 76, NIGHT); dots(c, [[64, 96, 2.4], [92, 58, 3], [236, 60, 2.6], [282, 110, 3], [262, 190, 2.4], [70, 176, 3], [118, 216, 2.2], [214, 214, 2.6], [48, 132, 2.2]], WHITE, 0);
      const B = 'M165 92 L165 150 M165 100 C140 100 118 108 88 98 M165 100 C190 100 212 108 242 98 M158 150 C154 172 148 190 142 214 M172 150 C176 172 182 190 188 214'; const body = (w, col) => { ln(c, B, col, w); oval(c, 165, 56, 12 + w / 2 - 5, 13 + w / 2 - 5, col); ln(c, 'M165 104 L165 146', col, w + 14); }; body(27, INK); body(21, HERB3); body(14, '#2E4A8C'); oval(c, 165, 36, 9, 7, HERB3, 2.6);
      c.setLineDash([2, 8]); ln(c, 'M165 42 L165 150 M165 104 L92 99 M165 104 L238 99 M165 150 L145 210 M165 150 L185 210', GOLD, 3.2); c.setLineDash([]);
    }, 1.5),
    star: () => sprite('r4star', 44, 44, c => { c.globalAlpha = .4; oval(c, 22, 22, 20, 20, LEMON); c.globalAlpha = 1; shape(c, starPts(22, 22, 17, 4, .36, -PI / 2), GOLD, 2.6); oval(c, 22, 22, 5, 5, WHITE); }),
    // 꽃 세 가지: 매화, 도라지, 국화
    bloom0: () => sprite('r4bloom0', 60, 60, c => { const P = []; for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; P.push([30 + cos(a) * 14, 30 + sin(a) * 14, 11.5]); } dots(c, P, PINK, 3.4); dots(c, P.map(p => [p[0] - 2, p[1] - 2, 6.5]), PINK2, 0); oval(c, 30, 30, 7, 7, GOLD, 2.2); }),
    bloom1: () => sprite('r4bloom1', 60, 60, c => { shape(c, starPts(30, 30, 26, 5, .62, -PI / 2), '#8A6BE8', 3.4); c.beginPath(); poly(c, starPts(30, 30, 16, 5, .5, -PI / 2)); fill(c, '#C5B4FF'); oval(c, 30, 30, 5, 5, WHITE, 2); }),
    bloom2: () => sprite('r4bloom2', 60, 60, c => { const P = []; for (let i = 0; i < 11; i++) { const a = i * TAU / 11; P.push([30 + cos(a) * 17, 30 + sin(a) * 17, 6.6]); } dots(c, P, '#FF8A5C', 3.2); dots(c, P.map(p => [mix(30, p[0], .7), mix(30, p[1], .7), 5]), '#FFC46B', 0); oval(c, 30, 30, 8, 8, AMBER, 2.4); }),
    // 십장생: 사슴, 학(몸과 날개), 불로초
    deer: () => sprite('r4deer', 220, 210, c => {
      const D = '#E8A05C', D2 = '#B86E32'; pt(c, 'M172 118 L190 124 L186 196 L174 196 Z M96 126 L112 126 L112 196 L100 196 Z', D2, 4); pt(c, 'M84 122 L100 124 L96 200 L84 200 Z M152 122 L172 118 L172 200 L160 200 Z', D, 4.5); batch(c, [[[83, 190], [97, 190], [97, 202], [83, 202]], [[159, 190], [173, 190], [173, 202], [159, 202]], [[100, 188], [112, 188], [112, 198], [100, 198]], [[175, 188], [187, 188], [187, 198], [175, 198]]], INK, 0);
      ln(c, 'M62 52 C58 34 62 18 74 6 M62 34 C54 30 48 22 48 12 M66 24 C76 24 84 18 88 10 M78 54 C86 38 98 32 112 30 M92 40 C94 30 102 22 110 18', GOLD, 7, 3.4); pt(c, 'M190 92 C204 84 212 92 208 106 C202 114 192 112 186 106 Z', WHITE, 4);
      pt(c, 'M52 60 C62 48 82 50 88 64 C92 80 98 84 116 84 C146 82 178 78 192 94 C200 110 194 132 176 134 C150 138 112 142 92 134 C78 128 74 110 70 96 C58 98 38 94 34 84 C32 76 42 66 52 60 Z', D, 5); pt(c, 'M90 126 C116 138 150 134 184 126 C178 134 168 136 160 137 C130 142 104 142 92 134 Z M72 96 C78 96 80 90 80 84 L90 116 L84 124 C76 116 74 106 72 96 Z', CREAM, 0); pt(c, 'M84 56 C94 46 104 48 108 54 C102 64 92 66 86 64 Z', D, 4);
      dots(c, [[118, 98, 5], [136, 94, 5], [154, 96, 5], [172, 100, 5], [128, 112, 5], [148, 112, 5], [166, 114, 4.4]], WHITE, 0); oval(c, 60, 70, 5, 6.4, INK); oval(c, 58, 68, 1.8, 2, WHITE); oval(c, 36, 82, 5, 4, INK); oval(c, 72, 80, 6, 4, PINK); ln(c, 'M42 90 C48 92 54 92 58 90', INK, 3);
    }),
    crane: () => sprite('r4crane', 210, 120, c => { ln(c, 'M150 74 L204 92 M150 78 L200 102', INK, 5); pt(c, 'M132 56 C160 50 182 62 192 78 C172 74 168 84 150 80 Z', INK, 3); pt(c, 'M74 58 C92 42 136 42 156 62 C146 84 104 90 84 78 C66 72 46 62 34 48 L40 38 C54 50 64 54 74 58 Z', WHITE, 4.5); pt(c, 'M90 76 C112 82 138 78 152 66 C144 84 106 90 90 76 Z', '#C9DCF2', 0); pt(c, 'M58 52 C50 48 44 42 40 38 L34 48 C44 60 60 68 72 72 Z', INK, 0); oval(c, 36, 40, 11, 10, WHITE, 4); pt(c, 'M28 34 C32 26 44 28 46 34 C40 38 32 38 28 34 Z', FLAG, 2); pt(c, 'M28 40 L4 50 L28 47 Z', GOLD, 3); oval(c, 33, 41, 2.4, 2.8, INK); }),
    wing: () => sprite('r4wing', 150, 130, c => { pt(c, 'M8 122 C14 70 44 22 100 6 C132 4 146 14 144 22 L132 28 L144 38 L128 44 L138 56 L118 60 L126 72 L106 74 L110 88 C84 90 60 104 48 126 Z', INK, 4.5); pt(c, 'M14 120 C20 74 48 32 104 12 C126 12 122 24 116 34 L112 48 L104 62 L96 78 C74 86 54 100 44 122 Z', WHITE, 0); ln(c, 'M30 112 C38 82 60 52 96 34 M40 114 C50 92 66 72 90 58', '#A9C8E8', 4.5); }),
    herb: () => sprite('r4herb', 120, 110, c => { ln(c, 'M46 104 C46 86 42 78 44 62 M74 104 C74 92 82 82 80 72', AMBER, 9, 3.6); pt(c, 'M8 52 C10 22 34 10 50 14 C74 18 82 36 78 54 C60 70 24 70 8 52 Z', WINE, 4.5); pt(c, 'M16 48 C20 28 36 20 50 22 C64 26 72 36 70 48 C54 58 32 58 16 48 Z', RED, 0); ln(c, 'M24 46 C30 34 42 30 52 34 C58 38 58 46 52 46', GOLD, 5); pt(c, 'M58 76 C60 58 78 52 92 56 C106 62 112 72 108 80 C94 88 70 88 58 76 Z', WINE, 4.5); pt(c, 'M66 74 C70 64 80 60 90 62 C100 66 102 72 100 76 C88 80 74 80 66 74 Z', ROSE, 0); })
  };
  const A = k => ART[k]();
  const flame = (c, x, y, s, t, i) => put(c, A('flame'), x, y, s * (1 + .1 * sin(t * 17 + i * 2)), s * (1 + .2 * sin(t * 13 + i * 3.1)), .1 * sin(t * 9 + i), 1, .5, .95);
  const glow = (c, x, y, rx, ry, col, al) => { c.save(); c.globalAlpha *= al; oval(c, x, y, rx, ry, col); c.restore(); };
  // 꺾인 번개 한 줄기
  function bolt(c, x0, y0, x1, y1, w, sd, col = LEMON) { const n = 5, L = [], M = [], l = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let i = 0; i <= n; i++) { const u = i / n, d = i && i < n ? (i % 2 ? 1 : -1) * l * (.07 + .08 * R(sd + i)) : 0, X = mix(x0, x1, u) + nx * d, Y = mix(y0, y1, u) + ny * d, h = w * (1 - u * .82); L.push([X + nx * h, Y + ny * h]); M.push([X - nx * h, Y - ny * h]); } const p = L.concat(M.reverse()); shape(c, p, col, 3); return p; }
  // 굵은 용 몸: 비늘 줄, 배, 등지느러미
  function serpent(c, f, u0, u1, w, n = 30) {
    if (u1 - u0 < .04) return; const P = path(f, n, u0, u1), W = u => w * (.12 + .88 * min(1, u * 2.2)) * (u > .94 ? .9 : 1), F = [], S = []; for (let i = 2; i < n - 1; i += 2) { const a = P[i - 1], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, h = W(i / n), nx = ty, ny = -tx, p = P[i]; F.push([[p[0] - tx * h * .5 + nx * h * .8, p[1] - ty * h * .5 + ny * h * .8], [p[0] - tx * h * .9 + nx * h * 1.75, p[1] - ty * h * .9 + ny * h * 1.75], [p[0] + tx * h * .55 + nx * h * .8, p[1] + ty * h * .55 + ny * h * .8]]); S.push([p, h, atan2(ty, tx)]); }
    batch(c, F, HOT, 3.4); brush(c, P, W, { col: WHITE, dry: 0, lw: 4, cap: .3 }); c.beginPath(); for (const [p, h, a] of S) { if (h < 5) continue; c.moveTo(p[0] + cos(a + 1.9) * h * .5, p[1] + sin(a + 1.9) * h * .5); c.arc(p[0], p[1], h * .5, a + 1.9, a + 4.4); } ink(c, max(2, w * .13), HOT3); return P;
  }
  const loop = (t, i, sp) => (t * sp + R(i)) % 1;

  // ═════════════════════════ 김시민
  // 가늘어진 고리는 먹선만 남지 않게 함께 옅어진다
  const simRing = (c, x, y, rx, ry, w, col) => { if (w < .8) return; c.save(); c.globalAlpha *= min(1, w / 5); ring(c, x, y, rx, ry, w, col); c.restore(); };
  // 바닥에서 뿜어 오르는 뜨거운 김 기둥: 밑동은 벌겋고 위는 노을빛 뭉게구름
  const simJet = () => sprite('r4jet', 100, 170, c => {
    pt(c, 'M22 160 C24 128 34 112 32 82 C30 62 38 46 50 40 C64 46 70 62 68 82 C66 112 76 128 78 160 Q50 172 22 160 Z', WHITE, 4.5); pt(c, 'M26 160 C30 130 40 120 40 92 L50 108 L58 90 C60 118 70 130 74 160 Q50 170 26 160 Z', PINK, 0);
    pt(c, 'M28 160 C32 138 40 134 42 116 L51 128 L58 114 C60 134 68 138 72 160 Q50 169 28 160 Z', FIRE, 0); pt(c, 'M36 161 C40 148 46 146 50 134 C54 146 60 148 64 161 Q50 167 36 161 Z', LEMON, 0);
    dots(c, [[26, 56, 15], [74, 54, 16], [36, 34, 18], [64, 32, 19], [50, 20, 15]], WHITE, 4.5); dots(c, [[30, 62, 10], [72, 61, 10], [50, 48, 14]], PINK2, 0); dots(c, [[34, 32, 13], [62, 29, 14], [50, 20, 11]], WHITE, 0); c.beginPath(); curl(c, 47, 36, 13, 1, .8, 1.4); ink(c, 3.4, PINK3);
  });
  // 용이 지나간 자리: 금테 두른 뜨거운 물결 길
  const simTrack = () => sprite('r4simtrack', 600, 130, c => { const d = 'M10 66 C40 24 90 40 130 26 C170 6 220 30 262 18 C312 4 350 26 396 16 C446 6 480 30 524 24 C566 24 592 44 590 66 C588 92 556 104 516 102 C470 124 430 102 384 114 C334 126 300 102 250 114 C204 124 170 102 128 106 C80 108 28 100 10 66 Z'; pt(c, d, GOLD, 5); c.save(); c.translate(300, 65); c.scale(.94, .78); c.translate(-300, -65); pt(c, d, FIRE, 0); c.translate(300, 65); c.scale(.93, .72); c.translate(-300, -65); pt(c, d, '#FFB45A', 0); c.restore(); for (let i = 0; i < 6; i++) { c.beginPath(); curl(c, 80 + i * 90, 66 + (i % 2 ? 9 : -9), 17, i % 2 ? 1 : -1, .6, 1.4); ink(c, 5, LEMON); } });
  // 오방색 구름 다섯
  const simCloud = i => sprite('r4sim5' + i, 92, 62, c => cloud(c, 36, 33, 25, { col: ['#CFE0FF', '#FFD0D8', LEMON, WHITE, '#C6CCE4'][i], shade: [BLUE, RED, GOLD, SKY, NIGHT][i], line: [BLUE, RED, AMBER, HOT, INK][i] }));
  const simin1 = {
    // 김이 솟는 자리(뜨거운 물 위에 고르게)
    vents(e) { const { x, y } = hero(e), W = e.reach || 230, hf = (e.half || 54) * (e.wide || 1), L = []; for (let i = 0; i < 7; i++) L.push({ x: x - 34 - W * (.06 + .13 * i + .05 * R(i)), y: y + 4 + hf * [-.72, .62, -.1, -.8, .72, .05, -.55][i], d: .014 * i, i }); return L; },
    // 규칙과 같은 자리로 달리는 김 용. front가 코끝이다
    ride(e, t) { const { end, run } = e.step, { x, y } = hero(e), WX = e.WX || 28, start = x + WX, stop = max(e.x0 ?? 0, x - 12 * WX), n = t - end, u = cl(n / run); return { n, u, run, start, stop, y: y - 4, front: mix(start, stop, u), WX }; },
    under(c, t, e) {
      const { echo, end, dur } = e.step, { x, y } = hero(e), W = e.reach || 230, hf = (e.half || 54) * (e.wide || 1), z = e.size || 1; if (t < echo - .22) return;
      const m = t - echo, g = min(1, seg(m, -.22, 0)) * (1 - io(seg(m, .62, .86))); // 물이 벌겋게 달아올랐다가 터진다
      if (g > .02) { const cx = x - 26 - W * .5; simRing(c, cx, y + 4, W * .53, hf * 1.04, 9 * g, FIRE); simRing(c, cx, y + 4, W * .53, hf * 1.04, 4 * g, LEMON); }
      const V = this.vents(e).sort((a, b) => a.y - b.y);
      for (const v of V) {
        if (g > .02) { glow(c, v.x, v.y, 30 * z * g, 11 * z * g, FIRE, .85); glow(c, v.x, v.y, 18 * z * g, 6.5 * z * g, LEMON, .95); }
        const n = m - v.d; if (n < 0 || n > .74) continue; const up = e.calm ? io(seg(n, 0, .12)) : back(seg(n, 0, .12)), off = seg(n, .4, .74), s = z * (.62 + .16 * R(v.i + 2));
        if (n < .34) simRing(c, v.x, v.y, (18 + 34 * outC(n / .34)) * z, (7 + 13 * outC(n / .34)) * z, 8 * (1 - n / .34), WHITE);
        put(c, simJet(), v.x, v.y + 4 - 34 * io(off), s * (1 + .3 * off) * (v.i % 2 ? -1 : 1), s * up * (1 + (e.calm ? 0 : .05 * sin(n * 26))), 0, 1 - io(off), .5, .95);
      }
      if (e.lv < 3 || t < end - .22) return;
      const d = this.ride(e, t), keep = 1 - io(seg(t, dur[2] - .28, dur[2])), wd = hf * .72;
      if (d.u > .02) { // 금빛 물결 길과 용 뒤로 줄지어 솟는 김
        put(c, simTrack(), (d.start + d.front) / 2, d.y + 6, max(1, d.start - d.front) / 580, wd / 50, 0, keep * .95);
        const L = []; for (let i = 0; i < 10; i++) { const u = (i + .6) / 10, a = d.n - u * d.run - .06; if (a > 0 && a < .6) L.push([mix(d.start, d.stop, u), d.y + 8 + wd * (i % 2 ? .95 : -.95), a, i]); }
        for (const [X, Y, a, i] of L.sort((p, q) => p[1] - q[1])) { const off = seg(a, .3, .6), s = .5 + .14 * R(i); put(c, simJet(), X, Y - 26 * off, s * (i % 2 ? -1 : 1), s * (e.calm ? io(seg(a, 0, .12)) : back(seg(a, 0, .12))), 0, 1 - off, .5, .95); }
      }
      const over = seg(d.n, d.run, d.run + .24), come = seg(t, end - .22, end); if (over >= 1 || come <= 0) return;
      const s = .9 * back(come), len = min(340, 60 * come + d.start - d.front), wv = e.calm ? 0 : t * 10, top = d.y - 46, neck = d.front + 118 * s, f = u => [neck + (1 - u) * len, top + 34 * sin((1 - u) * 6.6 + wv) * (1 - u) ** .5];
      c.save(); c.globalAlpha *= come * (1 - over);
      for (let i = 0; i < 5; i++) { const p = f(.1 + i * .17); put(c, simCloud(i), p[0] + 8, p[1] + (i % 2 ? 30 : -24), .95 * come); }
      const P = serpent(c, f, 0, 1, 27 * s, 26); if (P) { const G = []; for (let i = 3; i < 26; i += 2) { const p = P[i], h = 27 * s * min(1, .12 + i / 13); G.push([[p[0] - 8, p[1] - h * .85], [p[0] + 9, p[1] - h * 1.62], [p[0] + 9, p[1] - h * .85]]); } batch(c, G, GOLD, 3); }
      const h = f(1), bob = e.calm ? 0 : .06 * sin(wv); put(c, A('dragon'), d.front, h[1] + 6, s, s, bob, 1, .02, .55);
      for (let i = 0; i < 4; i++) { const q = e.calm ? .4 : (t * 3.4 + i * .25) % 1; put(c, A('puff'), d.front - 8 - 46 * q, h[1] + 24 + (i - 1.5) * 24 * q, .5 * sin(PI * q) + .05); } // 앞으로 훅훅 뿜는 김
      c.restore();
    },
    over(c, t, e) {
      const { echo, end } = e.step, { x, y } = hero(e), W = e.reach || 230, hf = (e.half || 54) * (e.wide || 1), z = e.size || 1, m = t - echo; if (m < 0) return;
      const pow = (f, n, col, k = 1) => { if (n < 0 || n > .26) return; const q = n / .26; shape(c, starPts(f.x, f.y - f.h * .42, 34 * k * z * (1 - q * q), 7, .46, .3), col, 3.5); shape(c, starPts(f.x, f.y - f.h * .42, 18 * k * z * (1 - q * q), 7, .5, .3), LEMON, 0); };
      if (m < .62) { // 덴 적 앞의 불똥과 튀어 오르는 뜨거운 방울
        for (const f of e.foes || []) if (x - f.x > -1.2 * (e.WX || 28) && x - f.x < W && abs(f.y - y) <= hf + 6) pow(f, m, FIRE);
        const S = [], B = A('bubble'); for (const v of this.vents(e)) for (let j = 0; j < (e.calm ? 1 : 3); j++) { const q = seg(m, v.d, .4 + .2 * R(v.i + j)); if (q <= 0 || q >= 1) continue; const X = v.x + (j - 1) * 34 * outC(q) + 8 * R(v.i), Y = v.y - 14 - 300 * q * (1 - q) * (.55 + .4 * R(v.i * 2 + j)); if (j === 1) put(c, B, X, Y - 20, .5 * z * sin(PI * min(1, .2 + q))); else S.push(starPts(X, Y, 10 * z * (1 - q * q), 4, .4, v.i + q * 4)); } batch(c, S, GOLD, 2.4);
      }
      if (e.lv < 3 || t < end) return;
      const d = this.ride(e, t); for (const f of e.foes || []) if (f.x > d.stop - 10 && f.x < d.start + 6 && abs(f.y - y) <= hf + (e.TZ || 14)) pow(f, d.n - cl((d.start - f.x) / max(1, d.start - d.stop)) * d.run, GOLD, .74);
      for (let i = 0; i < (e.calm ? 4 : 10); i++) { const q = seg(d.n, d.run + .02 + .05 * R(i), d.run + .32 + .3 * R(i + 4)), a = -.2 - R(i + 7) * 2.8; if (q > 0 && q < 1) put(c, i % 2 ? simCloud(i % 5) : A('puff'), d.stop + 70 + cos(a) * 150 * outC(q), d.y - 46 + sin(a) * 96 * outC(q), (.4 + .4 * R(i)) * sin(PI * min(1, .3 + .7 * q))); } // 끝에서 뭉게구름으로 흩어진다
    }
  };

  // 활짝 핀 금빛 겹연꽃. 뒤는 금잎, 앞은 분홍잎, 밑은 오방색 구슬 띠
  const simBloom = () => sprite('r4simbloom', 420, 270, c => {
    for (const a of [-1.42, 1.42]) petal(c, 210, 232, 196, 42, a, [HERB, HERB2, HERB3], 5); for (const a of [-1.2, 1.2, -.86, .86, -.5, .5, -.16, .16]) petal(c, 210, 230, 214 - 14 * abs(a), 50, a, [GOLD, AMBER, LEMON], 5.5);
    for (const a of [-1.02, 1.02, -.68, .68, -.34, .34, 0]) petal(c, 210, 234, 186 - 10 * abs(a), 54, a, [PINK, PINK3, WHITE], 5); for (const a of [-1.14, 1.14, -.76, .76, -.38, .38, 0]) petal(c, 210, 242, 132, 44, a, [CREAM, PINK, PINK2], 4.5);
    pt(c, 'M118 236 C160 264 260 264 302 236 C296 268 124 268 118 236 Z', GOLD, 5); [BLUE, RED, WHITE, INK, WHITE, RED, BLUE].forEach((q, i) => oval(c, 147 + i * 21, 251 - abs(i - 3) * 1.6, 7, 6, q, 2.4));
  }, 1.5);
  // 땅에 남는 금빛 연못 무늬
  const simPond = () => sprite('r4simpond', 420, 170, c => { c.translate(210, 85); const w = (k, n = 12) => { const P = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, q = k * (.93 + .07 * abs(sin(a * n / 2))); P.push([cos(a) * 196 * q, sin(a) * 74 * q]); } return P; }; shape(c, w(1), GOLD, 5); shape(c, w(.88), LEMON, 0); shape(c, w(.8), AMBER, 0); shape(c, w(.7), GOLD, 0); shape(c, w(.5), LEMON, 0); });
  const simPetal = i => sprite('r4simp' + i, 44, 60, c => petal(c, 22, 56, 50, 20, 0, [[BLUE, NAVY, SKY], [RED, WINE, PINK], [GOLD, AMBER, LEMON], [WHITE, PINK2, PINK], [NIGHT, INK, SKY]][i], 3));
  const simin = {
    // 유등 하나하나: 성벽 위로 떠올라 기다리다가 정해진 자리로 떨어진다
    lamp(e, t, i) {
      const { echo, gap, n } = e.step, G = FXH4.simin.geo(e), p = e.spots2 && e.spots2[i], land = echo + gap * i, go = land - .32, th = -1.05 + 1.9 * (i + .5) / (e.spots2 ? e.spots2.length : n), born = .82 + i * .07, u = outC(seg(t, born, born + .5)), bob = e.calm ? 0 : 4 * sin(t * 3 + i * 2);
      const home = [G.cx - (G.rx - 6) * cos(th), G.cy + G.ry * sin(th) - 58 - 66 * u + bob], q = p ? seg(t, go, land) : 0, k = q ** 1.7; return { land, p, q, born, x: p ? mix(home[0], p[0], q) : home[0], y: p ? mix(home[1], p[1] - 16, k) - 46 * sin(PI * q) * (1 - q) : home[1], s: back(seg(t, born, born + .2)) };
    },
    count: e => e.spots2 ? e.spots2.length : e.step.n,
    under(c, t, e) {
      const { echo, end, dur, r } = e.step, z = e.size || 1, RX = (r || 2) * (e.WX || 28), RY = (r || 2) * (e.TZ || 14), last = e.lv > 2;
      for (let i = 0; t >= echo && i < this.count(e); i++) { // 유등이 터진 자리의 불빛 연꽃 자국
        const L = this.lamp(e, t, i), n = t - L.land; if (!L.p || n < 0) continue; const off = L.land + .78, g = back(seg(n, 0, .12)) * (1 - io(seg(t, off - .3, off))); if (g < .03) continue; const [x, y] = L.p;
        oval(c, x, y, RX * g, RY * g, FIRE, 2.5); const F = []; for (let j = 0; j < 8; j++) { const a = j * TAU / 8 + .3; F.push([x + cos(a) * RX * .62 * g, y + sin(a) * RY * .62 * g, 0]); } for (const q of F) oval(c, q[0], q[1], RX * .24 * g, RY * .24 * g, GOLD); oval(c, x, y, RX * .56 * g, RY * .56 * g, LEMON);
        if (n < .36) simRing(c, x, y, RX * (.5 + .75 * outC(n / .36)), RY * (.5 + .75 * outC(n / .36)), 10 * (1 - n / .36), GOLD);
      }
      if (!last || t < end - .34) return;
      // 성 앞에 봉오리가 솟아 end에 활짝 핀다. 꽃잎 물결이 왼쪽으로 밀려 나간다
      const G = FXH4.simin.geo(e), x = G.cx - G.rx - 36, y = G.cy + 48, d = t - end, off = io(seg(t, dur[2] - .34, dur[2] - .02)), open = d < 0 ? 0 : e.calm ? io(seg(d, 0, .16)) : back(seg(d, 0, .16)), bud = back(seg(d, -.34, -.08));
      if (d >= 0) put(c, simPond(), x, y - 4, .76 * open, .76 * open, 0, 1 - off);
      if (d >= 0) for (let i = 0; i < 3; i++) { const q = seg(d, i * .09, .5 + i * .09); if (q <= 0 || q >= 1) continue; const far = (e.WX || 28) * 13.7 - G.rx, P = path(u => { const p = FXH4.simin.pt(G, (u * 2 - 1) * 1.15, 10 + far * outC(q)); return [p[0], p[1]]; }, 26); brush(c, P, u => (5 + (24 - 6 * i) * sin(PI * u) ** .8) * (1 - inC(q)), { col: [GOLD, ROSE, SKY][i], shade: [AMBER, RED, BLUE][i], lite: WHITE, dry: 0, lw: 4 }); }
      const s = .62, wide = d < 0 ? .2 : .2 + .8 * open, tall = d < 0 ? .62 * bud * (1 - .12 * seg(d, -.08, 0)) : mix(.6, 1, open); put(c, simBloom(), x, y + 14, s * wide * (1 - .7 * off), s * tall * (1 - .5 * off), 0, min(1, bud) * (1 - off), .5, .94);
      if (d < 0) { const q = seg(d, -.3, 0); simRing(c, x, y, 150 * (1 - q), 56 * (1 - q), 7 * q, GOLD); }
    },
    over(c, t, e) {
      const { echo, end, dur } = e.step, z = e.size || 1, last = e.lv > 2, d = t - end;
      for (let i = 0; t > .8 && i < this.count(e); i++) {
        const L = this.lamp(e, t, i), n = t - L.land;
        if (t < L.land || !L.p) { if (t > end) continue; if (L.q > 0) for (let j = 1; j < 4; j++) { const P = this.lamp(e, t - j * .035, i); shape(c, starPts(P.x, P.y, (11 - 2.4 * j) * z, 4, .42, j + i), j % 2 ? GOLD : FIRE, 2); } put(c, A('lamp' + i % 3), L.x, L.y, .6 * z * L.s, .6 * z * L.s, e.calm ? 0 : .1 * sin(t * 3 + i) - .35 * L.q); continue; }
        const [x, y] = L.p; if (n < .22) { const q = n / .22; shape(c, starPts(x, y - 22, 46 * z * (1 - q * q), 8, .5, .2 + i), FIRE, 4); shape(c, starPts(x, y - 22, 30 * z * (1 - q * q), 8, .52, .3 + i), GOLD, 0); oval(c, x, y - 22, 12 * z * (1 - q), 12 * z * (1 - q), LEMON); }
        const g = 1 - seg(n, .4, .62); if (n > .06 && g > .05) for (let j = 0; j < 3; j++) flame(c, x + (j - 1) * 24, y + (j === 1 ? 7 : 0), (.42 + .14 * R(i + j)) * g, e.calm ? 0 : t, i + j);
        for (let j = 0; j < (e.calm ? 2 : 5); j++) { const q = seg(n, 0, .46 + .12 * R(j)); if (q <= 0 || q >= 1) continue; put(c, simPetal([1, 2, 3][j % 3]), x + (j - 2) * 30 * outC(q), y - 16 - 210 * q * (1 - q) * (.6 + .5 * R(i + j)), .42 * z * (1 - q * q), .42 * z * (1 - q * q), i + j + q * 6); } // 찢겨 날리는 유등 꽃잎
      }
      if (!last || d < 0) return;
      const G = FXH4.simin.geo(e), x = G.cx - G.rx - 36, y = G.cy + 16, WX = e.WX || 28;
      if (d < .2) for (const f of e.foes || []) if (f.x > (e.x1 ?? 860) - 13.2 * WX) { const q = d / .2; shape(c, starPts(f.x, f.y - f.h * .45, 36 * (1 - q * q), 6, .44, .3), LEMON, 3.5); }
      for (let i = 0; i < (e.calm ? 8 : 20); i++) { const q = seg(d, .02 + .06 * R(i), .6 + .4 * R(i + 9)); if (q <= 0 || q >= 1) continue; const a = PI + (R(i + 3) - .45) * 1.9, l = (170 + 210 * R(i + 6)) * outC(q); put(c, simPetal(i % 5), x + cos(a) * l, y + sin(a) * l * .55 - 60 * sin(PI * q), .56 * (1 - q ** 3), .56 * (1 - q ** 3), a - PI / 2 + q * 5 * (i % 2 ? 1 : -1)); } // 오방색 꽃잎이 왼쪽으로 쏟아진다
      const g = io(seg(d, 0, .14)), fall = 1 - io(seg(t, 2.92, 3.16)), [cx, cy] = at(e.castle || [873, 357]); // 성벽과 성에 금빛이 돈다
      if (fall > .03) { const P = path(u => { const p = FXH4.simin.pt(G, (u * 2 - 1) * 1.42); return [p[0], p[1] - G.H * 1.22 * fall]; }, 24); brush(c, P, u => 7 * g * fall, { col: GOLD, lite: LEMON, dry: 0, lw: 3, cap: .4 }); }
      const out = 1 - io(seg(t, dur[2] - .35, dur[2])); for (let i = 0; i < 2; i++) { const q = e.calm ? .5 : (d * 1.5 + i * .5) % 1; simRing(c, cx - 30, cy + 26 - 120 * q, (70 - 16 * q) * g, 22 * g, 7 * sin(PI * q) * out, i ? LEMON : GOLD); }
      const S = []; for (let i = 0; i < 12; i++) { const q = seg(d, .5 * R(i), .55 + .5 * R(i)); if (q > 0 && q < 1) S.push(starPts(cx - 80 + 120 * R(i + 4), cy + 40 - 170 * q - 20 * R(i), 11 * sin(PI * q), 4, .36, -PI / 2)); } batch(c, S, GOLD, 2.4);
    }
  };

  // ═════════════════════════ 김덕령
  // 돌기둥 밑을 따라 들쭉날쭉 이어지는 불빛을 그린다.
  function magma(c, x, y, rx, ry, g) {
    c.beginPath();
    for (let i = 0; i < 48; i++) {
      const a = i * TAU / 48, q = i % 2 ? .83 + .19 * R(i) : 1 + .2 * R(i);
      const X = x + rx * q * cos(a), Y = y + ry * q * sin(a);
      if (i) c.lineTo(X, Y); else c.moveTo(X, Y);
    }
    c.closePath(); ink(c, 21 * g); ink(c, 15 * g, FIRE); ink(c, 6 * g, LEMON);
  }
  const deok1 = {
    // 두 번째 타격에 돌기둥을 세우고 마지막 타격에 그림자를 발자국으로 바꾼다.
    under(c, t, e) {
      const { echo, end, dur } = e.step;
      if (t < echo) return;
      const [x, y] = e.target, { rx, ry } = e, n = t - echo, d = t - end, last = e.lv === 3;
      const fade = 1 - io(last ? seg(d, -.26, -.04) : seg(t, dur[1] - .36, dur[1]));
      if (fade > 0) {
        const g = (.48 + .52 * outC(seg(n, 0, .1))) * fade, count = last ? 12 : 10;
        glow(c, x, y, rx, ry, FIRE, .4 * g);
        magma(c, x, y, rx, ry, g);
        for (let i = 0; i < count; i++) {
          const a = i * TAU / count - PI / 2, X = cos(a), Y = sin(a);
          const u = seg(n - i * .015, 0, .12), h = (e.calm ? io(u) : back(u)) * fade;
          if (h <= 0) continue;
          const z = (.92 + .28 * R(i)) * (last ? .86 : .78);
          put(c, A('spire'), x + X * rx, y + Y * ry + 4, (X < 0 ? -1 : 1) * z * .84, h * z * (1 - .4 * max(0, Y)), X * .32, fade, .5, .94);
        }
      }
      if (!last || d < -.4) return;
      const alpha = io(seg(d, -.4, -.12)) * (1 - io(seg(t, dur[2] - .38, dur[2])));
      const scale = d < 0 && !e.calm ? .65 + .35 * outC(seg(d, -.4, 0)) : 1;
      put(c, ART.print(d < 0), x, y, scale * rx / 135, scale * ry / 99, 0, alpha * (d < 0 ? .88 : .96));
      if (d < 0 || d >= .55) return;
      const k = d / .55, q = 1 + (e.calm ? .23 : .72) * outC(k);
      c.save(); c.globalAlpha *= 1 - io(seg(k, .66, 1));
      ring(c, x, y, rx * q, ry * q, 19 * (1 - k), GOLD);
      ring(c, x, y, rx * (q - .25), ry * (q - .25), 10 * (1 - k), LEMON);
      c.restore();
    },
    // 호랑이 얼굴이 비친 뒤 앞발이 내려찍고 곧바로 걷혀 기절한 적을 드러낸다.
    over(c, t, e) {
      const { echo, end, dur } = e.step;
      if (t < echo) return;
      const [x, y] = e.target, { rx, ry } = e, n = t - echo, d = t - end;
      if (n < .45 && !e.calm) {
        const sparks = [];
        for (let i = 0; i < 14; i++) {
          const k = seg(n - i * .012, 0, .28), a = i * TAU / 14 - PI / 2;
          if (k > 0 && k < 1) sparks.push(starPts(x + cos(a) * rx * (1 + .32 * k), y + sin(a) * ry - (70 + 65 * R(i)) * outC(k), 9 * sin(k * PI), 4, .42, k));
        }
        batch(c, sparks, GOLD, 2);
      }
      if (e.lv < 3 || d < -.4) return;
      if (d < .12) {
        const a = life(d, -.4, .12, .16, .24);
        stamp(c, A('tiger'), x + (x > 480 ? -1 : 1) * 195, max(143, y - 187), .74, 0, .75 * a);
      }
      if (d > -.28 && d < .4) {
        const down = seg(d, -.28, 0), up = io(seg(d, .13, .4));
        const squash = e.calm || d < 0 ? 0 : .1 * sin(PI * seg(d, 0, .14));
        const height = e.calm ? 60 : y + 86, lift = height * (1 - down * down + up);
        put(c, A('paw'), x, min(530, y + .74 * ry) - lift, 1.04 + squash, 1.04 - squash, 0, seg(d, -.28, -.14) * (1 - up), .5, .98);
      }
      // 바위는 앞발 가장자리에서 튀어 올랐다가 땅에 닿으며 사라진다.
      if (d >= 0 && d < .64 && !e.calm) {
        for (let i = 0; i < 12; i++) {
          const k = seg(d, 0, .42 + .22 * R(i)), a = i * 2.4, z = (.52 + .55 * R(i + 12)) * (1 - inC(k));
          if (z < .1) continue;
          const X = x + (i % 2 ? -1 : 1) * (rx * (.89 + .21 * cos(a)) + (60 + R(i + 4) * 100) * k);
          const Y = y + sin(a) * ry * (.68 + .44 * k) - (320 + 300 * R(i + 2)) * k * (1 - k);
          shape(c, spin(X, Y, [[-17, 1], [-8, -15], [7, -14], [16, -4], [10, 11], [-10, 13]], a + 6 * k, z), STONE2, 3 * z);
          shape(c, spin(X, Y, [[-16, 1], [-8, -15], [7, -14], [2, -3]], a + 6 * k, z), STONE3, 0);
        }
      }
      if (d > .22) for (const v of e.foes) {
        if (!(v.e.stun > 0) || ((v.x - x) / rx) ** 2 + ((v.y - y) / ry) ** 2 > 1.6) continue;
        const a = e.calm ? 0 : d * 6, g = life(t, end + .22, dur[2], .13, .18);
        for (let i = 0; i < 3; i++) {
          const b = a + i * TAU / 3;
          shape(c, starPts(v.x + 19 * cos(b), v.y - v.h - 8 + 7 * sin(b), 9 * g, 5, .5, b), GOLD, 2.2 * g);
        }
      }
    }
  };
  // 바람 호랑이와 돌거북의 윤곽에 금테를 한 번만 입혀 둔다.
  function deokMunbuGold(key, art) {
    const w = art.w + 16, h = art.h + 16;
    return sprite('r4gold' + key, w, h, c => {
      for (let i = 0; i < 12; i++) stamp(c, art, w / 2 + 6 * cos(i * PI / 6), h / 2 + 6 * sin(i * PI / 6));
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = GOLD; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'source-over';
      stamp(c, art, w / 2, h / 2);
    }, 1.5);
  }
  // 호랑이가 물 때 벌린 턱을 닫고 송곳니 두 개만 드러낸다.
  const deokBite = () => sprite('r4deokBite', 340, 300, c => {
    stamp(c, A('tiger'), 170, 150);
    pt(c, 'M109 215 Q170 192 231 215 L231 245 Q170 300 109 245Z', TIGER, 0);
    pt(c, 'M124 218 L137 244 L150 220Z M190 220 L203 244 L216 218Z', WHITE, 3);
    pt(c, 'M108 204 Q139 228 170 203 Q201 228 232 204 Q211 240 170 220 Q129 240 108 204Z', CREAM, 3);
  });
  const deok = {
    // 번개가 맞은 자리에 푸른 불꽃을 남기고 마지막에는 금빛 발자국이 찍힌다.
    under(c, t, e) {
      const { x, y } = hero(e), top = e.lv === 3, d = t - e.step.end;
      const g = life(t, .48, 2.89, .23, .24);
      if (g > 0) {
        glow(c, x, y, e.rx, e.ry, BLUE, .28 * g);
        ring(c, x, y, e.rx * g, e.ry * g, 4 * g, top ? GOLD : SKY);
      }
      for (const b of e.bolts || []) {
        const k = seg(t - b.t, 0, .5), r = 18 + 28 * outC(k);
        if (k >= 1) continue;
        glow(c, b.x, b.y, r, r * .51, AQUA, .75 * (1 - k));
        ring(c, b.x, b.y, r, r * .51, 8 * (1 - k), top ? GOLD : SKY);
      }
      if (!top || !e.endAt || d < -.3) return;
      const [X, Y] = e.endAt, rx = e.step.r * e.WX, ry = e.step.r * e.TZ / .85;
      const a = io(seg(d, -.3, -.04)) * (1 - io(seg(d, .54, .98)));
      put(c, ART.print(d < 0), X, Y, rx / 135, ry / 99, 0, a);
      if (d < 0 || d > .55) return;
      const k = d / .55, q = .7 + (e.calm ? .45 : .88) * outC(k);
      ring(c, X, Y, rx * q, ry * q, 16 * (1 - k), GOLD);
      ring(c, X, Y, rx * q * .85, ry * q * .85, 7 * (1 - k), WHITE);
    },
    // 철퇴에서 세 차례 번개가 튀고 바람 호랑이가 달려들어 적을 왼쪽으로 던진다.
    over(c, t, e) {
      const { x, y, h } = hero(e), top = e.lv === 3, d = t - e.step.end;
      const a = FXH4.deok.angle(t, e.calm);
      if (t >= .63 && t < 2.7) for (const s of [-1, 1]) {
        const X = x + s * cos(a) * e.rx * .84, Y = y - h * .46 + s * sin(a) * e.ry * .8;
        const on = life(t, .63, 2.7, .12, .12);
        bolt(c, X - 13, Y - 10, X + 13, Y + 10, 4 * on, s, top ? GOLD : SKY);
        if (top) shape(c, starPts(X + 11, Y - 13, 8 * on, 4, .4), LEMON, 2);
      }
      for (const [i, b] of (e.bolts || []).entries()) {
        const n = t - b.t;
        if (n < 0 || n >= .39) continue;
        // 적과 먼 철퇴에서 뻗어야 가까운 적에게도 번개가 또렷하다.
        const start = FXH4.deok.angle(b.t, e.calm);
        const s = (b.x - x) * cos(start) * e.rx + (b.y - y + h * .46) * sin(start) * e.ry < 0 ? 1 : -1;
        const X = x + s * cos(a) * e.rx * .84, Y = y - h * .46 + s * sin(a) * e.ry * .8;
        const k = 1 - io(seg(n, .05, .24)), seed = i * 17 + (e.calm ? 0 : floor(n * 15));
        if (k > .05) {
          const edge = bolt(c, X, Y, b.x, b.y, 11 * k, seed, top ? GOLD : AQUA);
          c.beginPath(); c.moveTo(X, Y);
          for (let j = 1; j < edge.length / 2; j++) {
            const p = edge[j], q = edge[edge.length - 1 - j];
            c.lineTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
          }
          ink(c, 4 * k, WHITE);
        }
        const r = (e.calm ? 17 : 27) * (1 - io(seg(n, .08, .39)));
        shape(c, starPts(b.x, b.y - 6, r, 5, .49, -.5), top ? FIRE : SKY, r * .1);
        shape(c, starPts(b.x, b.y - 6, r * .7, 4, .35), WHITE, 0);
      }
      if (!top || !e.endAt || d < -.3 || d > .63) return;
      const [X, Y] = e.endAt, leap = 1 - inC(seg(d, -.3, 0)), toss = outC(seg(d, .045, .36));
      const fade = life(d, -.3, .55, .13, .26), motion = e.calm ? .22 : 1;
      const tx = X + (115 * leap - 5 * e.WX * toss) * motion, ty = Y - 58 - (89 * leap + 78 * toss) * motion;
      const z = .61 * (1 - .26 * leap - .14 * toss), turn = (.18 * toss - .19 * leap) * motion;
      if (fade > .02) {
        for (const s of [-1, 1]) {
          const offset = s * (76 + 23 * leap - 24 * toss);
          cloud(c, tx + offset, ty + 22, 23 * fade, { shade: s < 0 ? SKY : GOLD, line: s < 0 ? BLUE : RED, flip: s < 0 });
          stamp(c, A('foot'), tx + offset, ty + 43, .57, turn, fade, -s);
        }
        const closed = d >= 0 && d < .27;
        stamp(c, deokMunbuGold(closed ? 'bite' : 'tiger', closed ? deokBite() : A('tiger')), tx, ty, z, turn, fade);
      }
      if (d < 0 || e.calm) return;
      const k = seg(d, 0, .62);
      for (let i = 0; i < 12; i++) {
        const px = X - (35 + 175 * R(i)) * outC(k), py = Y + (R(i + 8) - .5) * 94 - 110 * sin(k * PI) * R(i + 2);
        const r = (7 + R(i + 6) * 7) * (1 - inC(k));
        shape(c, starPts(px, py, r, 4, .39, i + k * 4), [GOLD, WHITE, RED, SKY][i % 4], r * .22);
      }
    }
  };

  // ═════════════════════════ 정문부
  const NAME = [...'북관대첩만세'];
  // 비석에서 날아갈 글자를 금테 두른 남색 글자판에 새긴다.
  const glyph = i => sprite('r4name' + i, 64, 64, c => { pt(c, 'M10 6 L54 6 L58 10 L58 54 L54 58 L10 58 L6 54 L6 10 Z', NAVY, 4); ln(c, 'M12 12 L52 12 L52 52 L12 52 Z', GOLD, 2.6); c.font = '38px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = AMBER; c.strokeText(NAME[i], 32, 34); c.fillStyle = LEMON; c.fillText(NAME[i], 32, 34); });
  // 글자와 횃불이 떨어진 자리에 판정 범위만큼 빛이 번진다.
  function munbuMarks(c, t, e, color) {
    const { echo, gap, r } = e.step;
    for (const [i, [x, y]] of (e.spots2 || []).entries()) {
      const n = t - echo - gap * i;
      if (n < -.16 || n > .46) continue;
      const k = seg(n, 0, .46), q = .4 + .6 * outC(k), fade = 1 - io(k);
      const rx = e.WX * r * q, ry = e.TZ * r * q / .85;
      glow(c, x, y, rx, ry, color, n < 0 ? .22 : .63 * fade);
      ring(c, x, y, rx, ry, n < 0 ? 2 : 7 * fade, n < 0 ? color : LEMON);
    }
  }
  const munbu1 = {
    // 돌거북의 앞발이 닿는 순간 등딱지 모양의 금빛 균열과 충격파가 퍼진다.
    under(c, t, e) {
      munbuMarks(c, t, e, GOLD);
      const [x, y] = e.target, d = t - e.step.end, rx = e.rx * 1.4, ry = e.ry * 1.4 / .85;
      if (e.lv < 3 || d < -.29) return;
      const fade = life(d, -.29, .93, .23, .34);
      glow(c, x, y, rx, ry, NAVY, .61 * fade);
      c.save(); c.globalAlpha *= fade;
      ring(c, x, y, rx, ry, 6, GOLD);
      if (d >= 0) {
        const q = e.calm ? 1 : .22 + .78 * outC(seg(d, 0, .19));
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i + .5) * PI / 3, u = cos(a) * rx * q, v = sin(a) * ry * q;
          c.moveTo(x + u, y + v); c.lineTo(x + .49 * u, y + .49 * v);
          c.lineTo(x + .49 * rx * q * cos(a + PI / 3), y + .49 * ry * q * sin(a + PI / 3));
        }
        ink(c, 10); ink(c, 5, GOLD);
        for (let i = 0; i < 2; i++) {
          const k = seg(d - i * .1, 0, .52), f = .5 + (e.calm ? .62 : .95) * outC(k);
          if (k > 0) ring(c, x, y, rx * f, ry * f, 15 * (1 - k), i ? LEMON : GOLD);
        }
      }
      c.restore();
    },
    // 여섯 글자가 차례로 내리꽂히고 비석 받침의 돌거북이 앞발을 구른다.
    over(c, t, e) {
      const { echo, gap, end } = e.step, [x, y] = e.target, d = t - end, P = e.spots2 || [];
      for (const [i, [X, Y]] of P.entries()) {
        const n = t - echo - i * gap;
        if (t < echo - .35 || n > .32) continue;
        const u = seg(n, -.29, 0), f = u * u, g = life(t, echo - .35, echo + i * gap + .1, .11, .1);
        const dx = (i - (P.length - 1) / 2) * 46, sx = cl(x, 150, 810) + dx, sy = max(54, y - hero(e).h * 1.65 - 42) + abs(dx) * .09;
        const px = mix(sx, X, f), py = mix(sy, Y - 18, f) - 34 * sin(u * PI);
        if (!e.calm && u > .05 && u < 1) {
          const tail = max(0, u - .19);
          const tx = mix(sx, X, tail * tail), ty = mix(sy, Y - 18, tail * tail) - 34 * sin(tail * PI);
          shape(c, [[tx, ty], [px - 15, py], [px + 15, py]], GOLD, 2);
          shape(c, [[tx, ty], [px - 6, py], [px + 6, py]], LEMON, 0);
        }
        if (g > .02) {
          const tile = glyph(i % NAME.length);
          if (e.calm) {
            // 글자판이 한데 겹치지 않게 한 줄로 읽힌 뒤 맞는 자리에만 잠깐 비친다.
            const drop = io(seg(n, -.11, -.02));
            stamp(c, tile, sx, sy, .62 * e.size, 0, g * (1 - drop));
            stamp(c, tile, X, Y - 19, .48 * e.size, 0, g * drop);
          } else stamp(c, tile, px, py, .62 * e.size * g, 0, g);
        }
        if (n < 0) continue;
        const k = n / .32;
        for (const s of [-1, 1]) {
          const r = 13 * (1 - k);
          shape(c, starPts(X + s * (12 + (e.calm ? 0 : 27 * k)), Y - 14 - 40 * sin(PI * k), r, 4, .36), LEMON, r * .23);
        }
      }
      if (e.lv < 3 || d < -.32 || d > .61) return;
      const g = life(d, -.32, .49, .18, .21), up = 1 - inC(seg(d, -.18, 0));
      const z = .65 * (e.calm ? 1 : .35 + .65 * outC(seg(d, -.32, -.1)));
      const squash = e.calm ? 0 : .14 * sin(PI * seg(d, 0, .17));
      if (g > .01) {
        // 뒤쪽 발을 축으로 들었다가 앞발이 비석 자리에 닿게 한다.
        put(c, deokMunbuGold('turtle', A('turtle')), x + 168 * z * (1 + squash), y, z * (1 + squash), z * (1 - squash), (e.calm ? .07 : .39) * up, g, 326 / 436, 226 / 246);
      }
      if (d < 0) return;
      const k = d / .61;
      for (const s of [-1, 1]) {
        cloud(c, x + s * (40 + (e.calm ? 20 : 95) * outC(k)), y - 8, 24 * (1 - inC(k)), { shade: GOLD, line: FIRE, flip: s < 0 });
        if (!e.calm) for (let i = 0; i < 5; i++) {
          const X = x + s * (23 + (88 + 124 * R(i)) * k), Y = y - (60 + 74 * R(i + 5)) * sin(PI * k);
          const r = (1 - inC(k)) * (.65 + .45 * R(i + 12));
          shape(c, spin(X, Y, [[-12, 0], [-7, -10], [9, -9], [14, 4], [0, 12]], k * 6 + i, r), [STONE3, GOLD, BLUE, RED, WHITE][i], 3 * r);
        }
      }
    }
  };
  // 흰 두건에 붉은 띠를 두르고 각궁을 당기는 산마루 의병을 그린다.
  const munbuArcher = drawn => sprite('r4archer' + drawn, 102, 94, c => {
    pt(c, 'M72 22 Q84 12 96 18 L89 25 L97 31 Q84 32 75 28Z', FLAG, 3);
    pt(c, 'M46 57 Q62 46 78 58 L86 86 L36 86Z', WHITE, 4);
    pt(c, 'M53 54 L68 70 L77 55 L83 84 L58 84Z', BLUE, 0);
    ln(c, 'M43 77 L81 77', RED, 6, 2);
    oval(c, 59, 36, 23, 21, '#FFD19D', 4);
    pt(c, 'M35 33 Q30 4 62 6 Q86 6 83 32 Q63 24 35 33Z', FOAM, 4);
    ln(c, 'M36 30 Q57 22 82 29', FLAG, 6, 2);
    oval(c, 45, 40, 3, 5, INK); oval(c, 61, 39, 3, 5, INK);
    ln(c, 'M41 34 L48 36 M58 35 L65 32', INK, 3);
    ln(c, 'M46 63 L21 53', WHITE, 10, 3);
    ln(c, 'M28 14 C36 36 12 30 15 53 C18 72 36 62 31 86', WOOD3, 6, 3);
    const x = drawn ? 58 : 25;
    ln(c, 'M28 14 L' + x + ' 53 L31 86', LEMON, 2, 1);
    if (drawn) {
      ln(c, 'M6 53 L62 53', GOLD, 3, 1.5);
      shape(c, [[3, 53], [12, 48], [12, 58]], WHITE, 2);
    }
    oval(c, 21, 54, 6, 6, '#FFD19D', 2.5);
    oval(c, x + 6, 54, 6, 6, '#FFD19D', 2.5);
  });
  // 금촉에 붉은 깃을 매단 화살의 끝을 타격 지점에 맞춰 찍는다.
  const munbuArrow = () => sprite('r4munbuArrow', 86, 24, c => {
    ln(c, 'M8 12 L70 12', GOLD, 4, 2);
    pt(c, 'M5 4 L21 4 L29 12 L21 20 L5 20 L11 12Z', FLAG, 2.5);
    pt(c, 'M62 3 L83 12 L62 21 L66 12Z', LEMON, 2.5);
    ln(c, 'M12 12 L25 12', WHITE, 2);
  });
  // 횃불은 소환된 의병에게서 출발해 지정된 곳에 불씨를 남긴다.
  function munbuTorches(c, t, e) {
    const { echo, gap } = e.step, P = e.spots || [];
    if (!P.length) return;
    for (const [i, [x, y]] of (e.spots2 || []).entries()) {
      const n = t - echo - i * gap;
      if (n < -.35 || n > .48) continue;
      const [sx, sy] = P[i % P.length], u = seg(n, -.35, 0), k = seg(n, 0, .48);
      const T = e.calm ? 0 : t, g = life(n, -.35, .48, .07, .22);
      if (n < 0) {
        const X = mix(sx - 18, x, u), Y = mix(sy - 36, y, u) - (e.calm ? 24 : 115) * sin(u * PI);
        const a = e.calm ? 0 : -.32 - 1.22 * u;
        c.save(); c.translate(X, Y); c.rotate(a);
        put(c, A('torch'), 0, 0, .64 * g, .64 * g, 0, 1, .5, .15);
        flame(c, 0, 0, .58 * g, T, i); c.restore();
        if (!e.calm) dots(c, [[X + 18, Y - 30, 3], [X + 31, Y - 27, 4]], LEMON, 1.6);
      } else {
        flame(c, x, y, (.93 - .5 * k) * g, T, i);
        if (!e.calm) for (const s of [-1, 1]) {
          const r = 9 * (1 - k);
          shape(c, starPts(x + s * 40 * outC(k), y - 43 * sin(PI * k), r, 4, .45, k * 3), GOLD, r * .23);
        }
      }
    }
  }
  // 산마루 그림에 맞춘 봉우리와 활의 위치를 화살의 출발점으로 쓴다.
  const munbuPeaks = [[96, 70], [250, 40], [480, 8], [708, 40], [866, 70]].map(([x, y]) => [480 + (x - 480) * .81, (y - 210) * .5 + 19]);
  // 다섯 봉우리에서 세 번 활을 쏘고 적의 발밑에 금빛 고리를 남긴다.
  const munbu = {
    // 봉우리마다 깃발을 꽂고 화살을 쏘는 박자에 맞춰 활시위를 놓는다.
    under(c, t, e) {
      munbuMarks(c, t, e, FIRE);
      const d = t - e.step.end, gap = e.step.gap2;
      if (e.lv < 3 || d < -.43 || d >= .96) return;
      const g = life(d, -.43, .57, .2, .24), base = e.y0 + 8 + (e.calm ? 0 : 54 * (1 - g));
      const wave = floor((d + .23) / gap), released = wave >= 0 && wave < 3 && d + .23 - wave * gap < .088;
      c.save(); c.globalAlpha *= g;
      put(c, A('ridge'), 480, base, .81, .5, 0, 1, .5, 1);
      for (const [i, [X, y]] of munbuPeaks.entries()) {
        const Y = base + y;
        put(c, A('banner'), X - 28, Y + 3, .81, .81, e.calm ? 0 : .06 * sin(t * 6 + i), 1, .83, .96);
        put(c, munbuArcher(!released), X + 13, Y, .74, .74, 0, 1, .5, .93);
      }
      c.restore();
      for (let i = 0; i < 3; i++) {
        const n = d - i * gap;
        if (n < 0 || n > .52) continue;
        const k = n / .52, q = 1 - k;
        for (const f of e.foes) {
          const r = 16 + (e.calm ? 19 : 37) * outC(k);
          glow(c, f.x, f.y, r, r * .46, GOLD, .48 * q);
          ring(c, f.x, f.y, r, r * .46, 6 * q, i === 1 ? SKY : GOLD);
        }
      }
    },
    // 화살비가 날아오는 동안에는 깃이 보이고 명중하면 금빛 조각이 튄다.
    over(c, t, e) {
      munbuTorches(c, t, e);
      if (e.lv < 3) return;
      const d = t - e.step.end;
      for (let i = 0; i < 3; i++) {
        const n = d - i * e.step.gap2;
        if (n < -.23 || n > .31) continue;
        const k = seg(n, -.23, 0), q = seg(n, 0, .31);
        for (const [j, f] of e.foes.entries()) {
          const x = f.x, y = f.y - f.h * .26;
          if (n < 0) {
            const u = e.calm ? .72 + .28 * k : k;
            const count = !e.calm && e.foes.length < 6 ? 3 : 1;
            for (let m = 0; m < count; m++) {
              const [px, py] = munbuPeaks[(j * count + m + i) % munbuPeaks.length];
              const sx = px - 9, sy = e.y0 + py - 17, tx = x + [0, -38, 38][m];
              const ty = m ? f.y + 4 : y, arc = e.calm ? 0 : 32;
              const X = mix(sx, tx, u), Y = mix(sy, ty, u) - arc * sin(PI * u);
              const a = atan2(ty - sy - arc * PI * cos(PI * u), tx - sx);
              const z = m ? .63 : .86;
              if (!e.calm) shape(c, spin(X, Y, [[-115, 0], [-15, -6], [-15, 6]], a, z), [GOLD, SKY, LEMON][i], 0);
              put(c, munbuArrow(), X, Y, z, z, a, seg(k, 0, .24), .96, .5);
            }
          } else {
            const r = 17 * (1 - q);
            shape(c, starPts(x, y, r, 4, .39, .35), LEMON, .16 * r);
            if (!e.calm) dots(c, [[x - q * 35, y - q * 46, r * .3], [x + q * 25, y - q * 27, r * .26]], i === 1 ? SKY : GOLD, 1.4);
          }
        }
      }
    }
  };

  // ═════════════════════════ 허준
  const DOT = [[165, 56], [165, 104], [128, 104], [92, 99], [202, 104], [238, 99], [165, 128], [165, 150], [153, 182], [144, 212], [177, 182], [186, 212]];
  // 허준만 쓰는 그림: 산삼 덩굴, 금침, 꽃 화환, 금빛 약초 자국
  const OBANG = ['#2F6FE0', FLAG, GOLD, WHITE, '#3A4468'];
  // 이미 그려 둔 그림에 금빛 테두리를 둘러 새로 한 장 만든다(3단계 영물)
  const gilt = (key, src) => sprite('r4hj_' + key, src.w + 28, src.h + 28, c => {
    const tint = (w, col) => { const m = document.createElement('canvas'); m.width = (src.w + 28) * 2; m.height = (src.h + 28) * 2; const q = m.getContext('2d'); q.scale(2, 2); for (let i = 0; i < 16; i++) q.drawImage(src, 14 + cos(i * TAU / 16) * w, 14 + sin(i * TAU / 16) * w, src.w, src.h); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, src.w + 28, src.h + 28); c.drawImage(m, 0, 0, src.w + 28, src.h + 28); };
    tint(9.5, INK); tint(6, GOLD); c.drawImage(src, 14, 14, src.w, src.h);
  });
  const HJ = {
    // 안쪽(오른쪽)으로 휘감는 산삼 덩굴. 밑동은 가운데 아래
    vine: () => sprite('r4hj_vine', 100, 120, c => {
      const d = 'M46 114 C20 92 18 54 40 34 C58 18 84 28 82 48 C80 62 62 62 62 50'; ln(c, d, HERB2, 11, 4); ln(c, d, HERB, 6);
      for (const [x, y, a, s] of [[28, 86, -1.7, .95], [26, 56, -1, .9], [52, 26, 0, .95]]) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); pt(c, 'M0 0 C-13 -9 -11 -23 0 -33 C11 -23 13 -9 0 0 Z', HERB, 3.4); pt(c, 'M0 0 C9 -9 8 -22 0 -32 Z', HERB2, 0); ln(c, 'M0 -5 L0 -24', HERB3, 2.2); c.restore(); }
      dots(c, [[78, 60, 8], [88, 50, 7], [44, 104, 7]], RED, 3); dots(c, [[76, 57, 2.6], [86, 48, 2.4], [42, 102, 2.4]], '#FFC2CE', 0);
    }),
    // 끝(가운데 아래)이 뾰족한 금침. 고리에 빨간 매듭
    pin: () => sprite('r4hj_pin', 56, 150, c => {
      ln(c, 'M28 6 A11 11 0 1 1 27.9 6', GOLD, 6, 3.6); ln(c, 'M20 11 A11 11 0 0 1 30 6', LEMON, 2.6); pt(c, 'M22 32 L34 32 L33 78 L28 146 L23 78 Z', GOLD, 3.8); pt(c, 'M29 32 L34 32 L33 78 L28 146 Z', AMBER, 0); pt(c, 'M23.5 36 L26 36 L26 92 Z', WHITE, 0);
      for (const y of [42, 52, 62]) ln(c, `M22 ${y + 4} L34 ${y}`, '#A8620F', 3); for (const d of [-1, 1]) ln(c, `M28 32 Q${28 + d * 15} 30 ${28 + d * 15} 52`, FLAG, 4.4, 3); oval(c, 28, 31, 5, 5, FLAG, 3);
    }),
    // 발치에 피는 꽃 화환
    wreath: () => sprite('r4hj_wreath', 150, 78, c => { c.lineWidth = 13; c.strokeStyle = INK; c.beginPath(); c.ellipse(75, 39, 56, 23, 0, 0, TAU); c.stroke(); c.lineWidth = 6; c.strokeStyle = HERB; c.stroke(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .3, s = i % 2 ? .42 : .52, o = A('bloom' + i % 3); c.drawImage(o, 75 + cos(a) * 56 - 30 * s, 39 + sin(a) * 23 - 30 * s, 60 * s, 60 * s); } }),
    // 넓은 금빛 바닥 자국: 오방색 구슬과 영지 구름
    mat: () => sprite('r4hj_mat', 440, 190, c => {
      const E = (rx, ry, w, col) => { c.beginPath(); c.ellipse(220, 95, rx, ry, 0, 0, TAU); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
      c.globalAlpha = .42; oval(c, 220, 95, 200, 80, GOLD); c.globalAlpha = 1; E(204, 82, 14, INK); E(204, 82, 7, GOLD); E(160, 63, 9, INK); E(160, 63, 4, LEMON);
      for (let i = 0; i < 20; i++) { const a = i * TAU / 20; oval(c, 220 + cos(a) * 182, 95 + sin(a) * 73, 8, 5.6, OBANG[i % 5], 2.6); }
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; cloud(c, 220 + cos(a) * 104, 95 + sin(a) * 40, 15, { col: LEMON, shade: GOLD, line: AMBER, flip: cos(a) < 0 }); }
    })
  };
  const aid = (c, x, y, s, col, low) => { if (s < .12) return; const p = [[-4, -12], [4, -12], [4, -4], [12, -4], [12, 4], [4, 4], [4, 12], [-4, 12], [-4, 4], [-12, 4], [-12, -4], [-4, -4]]; shape(c, spin(x, y, p, 0, s), col, 3); batch(c, [spin(x, y, [[-12, 1], [12, 1], [12, 4], [4, 4], [4, 12], [-4, 12], [-4, 4], [-12, 4]], 0, s)], low, 0); };
  const crowd = e => (e.units || []).slice(0, 18);
  const heojun1 = {
    sky(e) { const S = this.goals(e), { x } = hero(e), m = S.length ? S.reduce((s, p) => s + p[0], 0) / S.length : x - 140; return [cl(m + 20, 170, 790), 150]; },
    // 금침이 떨어질 적: 정해지기 전에는 규칙과 같은 순서로 고른 지금의 적
    goals(e) { const L = e.spots2 || (e.foes || []).slice().sort((a, b) => b.x - a.x).slice(0, 12).map(f => [f.x, f.y]); return L.length ? L : (e.spots || []).map(at); },
    under(c, t, e) {
      const S = (e.spots || []).map(at), { echo, end, dur, r } = e.step, T = t - echo, last = e.lv > 2, off = last ? end - .16 : dur[1] - .04, rx = r * e.wide * (e.WX || 25), ry = rx * (e.TZ || 13) / (e.WX || 25) / .85;
      // 한 번 더: 뜨거운 땅에서 덩굴이 돋아 둘레를 묶는다
      if (T > 0 && t < off) for (const [i, [x, y]] of S.entries()) {
        const g = back(seg(T, 0, .16)) * (1 - inC(seg(t, off - .22, off))); if (g < .04) continue;
        glow(c, x, y + 2, rx * g, ry * g, FIRE, .5); glow(c, x, y + 2, rx * .68 * g, ry * .68 * g, LEMON, .6); ring(c, x, y + 2, rx * g, ry * g, 6, last ? GOLD : HERB);
        for (const [j, a] of [-2.5, -1.57, -.64].entries()) { const k = back(seg(T, .02 * j, .16 + .02 * j)) * g; put(c, HJ.vine(), x + cos(a) * rx * .94, y + sin(a) * ry * .94 + 5, (cos(a) < 0 ? 1 : -1) * .54 * k, .54 * k, 0, 1, .46, .95); }
        const k = seg(T, 0, .34); if (k < .75) ring(c, x, y + 2, rx * (1 + .5 * outC(k)), ry * (1 + .5 * outC(k)), 10 * (1 - k), FIRE);
      }
      if (!last || t < end - .42) return;
      const d = t - end, [X, Y] = this.sky(e), s = .66, g = life(d, -.42, .42, .16, .24), G = this.goals(e); // 끝내기: 경혈 별자리
      if (g > .03) { put(c, gilt('body', A('body')), X, Y, s * g, s * g); if (g > .9) DOT.forEach(([a, b], i) => { const k = back(seg(d, -.32 + i * .012, -.22 + i * .012)); put(c, A('star'), X + (a - 165) * s, Y + (b - 125) * s, k * .56); }); }
      if (d < 0) { for (const [x, y] of G) ring(c, x, y + 1, 30 - 12 * seg(d, -.3, 0), 12 - 5 * seg(d, -.3, 0), 3.4 * seg(d, -.36, -.2), GOLD); return; }
      const f = 1 - io(seg(t, dur[2] - .3, dur[2])); c.save(); c.globalAlpha *= f; // 맞은 적들이 땅 위의 금빛 별자리로 이어진다
      for (const [i, [x, y]] of G.entries()) { const z = back(seg(d, 0, .16)) * e.size ** .5; glow(c, x, y + 1, 45 * z, 18 * z, GOLD, .65); ring(c, x, y + 1, 45 * z, 18 * z, 5, GOLD); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + i + (e.calm ? 0 : d * 1.4); oval(c, x + cos(a) * 34 * z, y + 1 + sin(a) * 13 * z, 5.5, 4, OBANG[j], 2.2); } const k = seg(d, 0, .4); if (k < .75) ring(c, x, y + 1, 30 + 52 * outC(k), 12 + 21 * outC(k), 10 * (1 - k), i % 2 ? LEMON : GOLD); }
      const n = seg(d, 0, .18) * (G.length - 1), P = G.slice(0, floor(n) + 1); if (floor(n) < G.length - 1) { const a = G[floor(n)], b = G[floor(n) + 1], u = n - floor(n); P.push([mix(a[0], b[0], u), mix(a[1], b[1], u)]); }
      if (P.length > 1) { c.beginPath(); RANKKIT.line(c, P); ink(c, 13); ink(c, 7, GOLD); ink(c, 2.6, WHITE); }
      c.restore();
    },
    over(c, t, e) {
      const S = (e.spots || []).map(at), { echo, end, dur, r } = e.step, T = t - echo, last = e.lv > 2, off = last ? end - .16 : dur[1] - .04, rx = r * e.wide * (e.WX || 25), ry = rx * (e.TZ || 13) / (e.WX || 25) / .85;
      S.forEach(([x, y], i) => { // 처음 침: 붉은 열매가 톡 튄다
        const q = t - .65 - .15 * i; if (q > 0 && q < .5) { const L = []; for (let j = 0; j < 6; j++) { const a = R(i * 9 + j) * TAU, v = 90 + 60 * R(j); L.push([x + cos(a) * v * q, y - 30 + sin(a) * v * .5 * q - 150 * q + 420 * q * q, 6 * (1 - q / .5)]); } dots(c, L, RED, 2.6); }
        if (T <= 0 || t >= off) return; const g = back(seg(T, 0, .16)) * (1 - inC(seg(t, off - .22, off)));
        const b = seg(T, 0, .2); if (b < 1) for (const [k, col] of [[1, FIRE], [.7, GOLD], [.42, WHITE]]) shape(c, starPts(x, y - 14, 44 * k * (1 - inC(b)) * (.7 + .3 * outC(min(1, b * 4))), 8, .5, i + k, .8), col, k === 1 ? 3.6 : 0);
        for (const [j, a] of [2.8, .34].entries()) { const k = back(seg(T, .03 + .02 * j, .2 + .02 * j)) * g * .5; put(c, HJ.vine(), x + cos(a) * rx * .94, y + sin(a) * ry * .94 + 5, (cos(a) < 0 ? 1 : -1) * k, k, 0, 1, .46, .95); }
        if (T < .6) { const L = [], M = []; for (let j = 0; j < 9; j++) { const a = -PI * (.08 + .84 * (j + .5) / 9), v = (150 + 90 * R(i * 7 + j)) * (e.calm ? .5 : 1), p = [x + cos(a) * v * T, y - 18 + sin(a) * v * T + 420 * T * T]; if (j % 2) L.push([...p, 6.5 * (1 - T / .6)]); else M.push(starPts(p[0], p[1], 10 * (1 - T / .6), 4, .4, j)); } dots(c, L, RED, 2.4); batch(c, M, GOLD, 2.2); }
      });
      if (!last || t < end - .32) return;
      const d = t - end, [X, Y] = this.sky(e), G = this.goals(e), Z = G.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]);
      for (const [[x, y], i] of Z) { // 별마다 금침이 날아와 한꺼번에 꽂힌다
        const f = (e.foes || []).find(f => abs(f.x - x) < 30 && abs(f.y - y) < 18), tip = f ? [f.x, f.y - (f.h || 60) * .7] : [x, y], D = DOT[(i * 5 + 2) % 12], a = [X + (D[0] - 165) * .66, Y + (D[1] - 125) * .66], lean = cl((a[0] - tip[0]) / 260, -.75, .75), top = [tip[0] + lean * 150, tip[1] - 175];
        if (d < 0) {
          const q = seg(d, -.32, -.12), k = inC(seg(d, -.12, 0)), p = q < 1 ? [mix(a[0], top[0], io(q)), mix(a[1], top[1], io(q)) - 30 * sin(PI * q)] : [mix(top[0], tip[0], k), mix(top[1], tip[1], k)], L = hypot(150 * lean, 175), ux = lean * 150 / L, uy = -175 / L, rot = Math.atan2(ux, -uy);
          if (k > 0) brush(c, [0, .25, .5, .75, 1].map(u => [mix(p[0] + ux * 190 * k, p[0] + ux * 40, u), mix(p[1] + uy * 190 * k, p[1] + uy * 40, u)]), u => 9 * u, { col: GOLD, lite: WHITE, lw: 2.8, dry: 0 });
          put(c, HJ.pin(), p[0], p[1], .66 * back(q), .66 * back(q), rot, 1, .5, .97); continue;
        }
        const o = seg(d, .5, .72), rot = Math.atan2(lean * 150, 175) + (e.calm ? .04 : .2) * Math.exp(-d * 7) * sin(d * 55); if (o < 1) put(c, HJ.pin(), tip[0], tip[1] - 26 * outC(o), .66 * (1 - inC(o)), .66 * (1 - inC(o)), rot, 1, .5, .97);
        const b = seg(d, 0, .2); if (b < 1) for (const [k, col] of [[1, GOLD], [.68, LEMON], [.4, WHITE]]) shape(c, starPts(tip[0], tip[1], (e.calm ? 28 : 42) * k * (1 - .8 * inC(b)), 8, .48, i + k * .4), col, k === 1 ? 3.6 : 0);
        if (d < .55) { const q = d / .55; for (let j = 0; j < 5; j++) { const g = -PI * (.1 + .8 * j / 4), v = 74 * outC(q); shape(c, starPts(tip[0] + cos(g) * v, tip[1] + sin(g) * v * .8 + 60 * q * q, 8.5 * (1 - inC(q)), 4, .42, j + q * 4), OBANG[j], 2.2); } }
        const w = life(t, end + .12, dur[2] - .04, .12, .2); if (w > .05 && f) for (let j = 0; j < 3; j++) { const g = (e.calm ? 0 : d * 6) + j * TAU / 3; shape(c, starPts(x + 20 * cos(g), y - (f.h || 60) - 6 + 7 * sin(g), 8 * w, 5, .5, g), GOLD, 2.2); }
      }
      if (d > 0) for (const u of crowd(e)) { const g = life(d, .04, .72, .14, .2); aid(c, u.x, u.y - (u.h || 62) - 14 - 16 * outC(seg(d, 0, .6)), .95 * g, WHITE, HERB3); } // 우리 편도 조금 낫는다
    }
  };
  const heojun = {
    book(e) { const { x, y, h } = hero(e), s = [.74, .8, .86][e.lv - 1]; return [cl(x - 6, 122 * s, 960 - 122 * s), max(y - h * 1.12 - 78 * s, 92 * s), s]; },
    // 우리 편이 모인 한가운데: 학과 사슴이 지나가는 자리
    mid(e) { const { x, y } = hero(e), U = crowd(e).filter(u => abs(u.x - x) > 24); return U.length ? [U.reduce((s, u) => s + u.x, 0) / U.length, U.reduce((s, u) => s + u.y, 0) / U.length] : [x - 150, y]; },
    under(c, t, e) {
      const { echo, end, dur } = e.step, U = crowd(e), T = t - echo, last = e.lv > 2, off = last ? end + .05 : dur[1];
      // 한 번 더: 병사 발치마다 꽃 화환이 활짝
      if (T > 0 && t < off) for (const u of U) { const g = back(seg(T, 0, .2)) * (1 - inC(seg(t, off - .25, off))), z = (u.h || 62) / 62 * g; if (z < .04) continue; glow(c, u.x, u.y, 44 * z, 18 * z, LEMON, .7); put(c, HJ.wreath(), u.x, u.y, .74 * z, .74 * z); const k = seg(T, 0, .42); if (k < .75) ring(c, u.x, u.y, 30 + 36 * outC(k), 12 + 15 * outC(k), 9 * (1 - k), FIRE); }
      if (!last || t < end - .5) return;
      const d = t - end, [cx, cy] = this.mid(e);
      if (d > 0) { // 사슴이 구르면 넓은 금빛 자국이 퍼진다
        const f = 1 - io(seg(t, dur[2] - .32, dur[2])), z = .55 + .45 * outC(seg(d, 0, .22)); put(c, HJ.mat(), cx, cy + 4, 1.12 * z, 1.12 * z, 0, f * .95); for (const [a, col] of [[0, GOLD], [.1, HERB3]]) { const k = seg(d, a, a + .5); if (k > 0 && k < .85) ring(c, cx, cy + 4, 60 + 260 * outC(k), 24 + 106 * outC(k), 17 * (1 - k), col); }
        for (const u of U) { const g = back(seg(d, .02, .2)) * f * (u.h || 62) / 62; glow(c, u.x, u.y, 36 * g, 15 * g, LEMON, .85); ring(c, u.x, u.y, 36 * g, 15 * g, 5, GOLD); }
      }
    },
    over(c, t, e) {
      const { echo, end, dur } = e.step, [bx, by, bs] = this.book(e), U = crowd(e), T = t - echo, last = e.lv > 2;
      for (let i = 0; i < 6; i++) { const q = seg(t, .74 + .07 * i, 1.5 + .07 * i); if (q <= 0 || q >= 1) continue; const a = -PI * (.1 + .95 * ((i * .618) % 1)), r = (90 + 80 * R(i + 2)) * outC(q), s = .5 * min(1, q * 6) * (1 - inC(q)); put(c, A('bloom' + i % 3), bx + cos(a) * r * 1.3, by + sin(a) * r * .6 + 120 * q * q, s, s, i + q * 4); } // 처음에 흩날리는 꽃 몇 송이
      // 한 번 더: 책에서 꽃 줄기가 병사마다 날아간다
      const k = seg(T, -.42, -.02); if (k > 0 && k < 1) { ring(c, bx, by, (60 + 70 * outC(k)) * bs, (42 + 50 * outC(k)) * bs, 12 * (1 - k), FIRE); ring(c, bx, by, (40 + 60 * outC(k)) * bs, (28 + 42 * outC(k)) * bs, 8 * (1 - k), LEMON); }
      for (const [i, u] of U.entries()) {
        const h = u.h || 62, t0 = -.4 + .02 * (i % 5), q = seg(T, t0, 0), B = [u.x, u.y - h * .5], M = [(bx + B[0]) / 2 + (i % 2 ? 40 : -40), min(by, B[1]) - 60 - 18 * (i % 3)], f = v => bez([bx, by], M, B, v);
        if (q > 0 && q < 1) { const g = io(q) * .5 + q * .5, p = f(g); brush(c, path(f, 10, max(0, g - .45), g), v => 8 * v, { col: i % 2 ? FIRE : PINK3, lite: i % 2 ? LEMON : PINK2, lw: 2.8, dry: 0 }); put(c, A('bloom' + i % 3), p[0], p[1], .62, .62, q * 7); }
        if (T >= 0 && T < .9) {
          const b = seg(T, 0, .18), v = T / .9; if (b < 1) for (const [w, col] of [[1, PINK3], [.68, LEMON], [.38, WHITE]]) shape(c, starPts(B[0], B[1], 32 * w * (1 - .8 * inC(b)), 7, .55, i + w), col, w === 1 ? 3.4 : 0);
          if (!last || t < end - .1) { for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + i + v * (e.calm ? 1 : 7), s = .36 * min(1, v * 7) * (1 - inC(v)); put(c, A('bloom' + (i + j) % 3), u.x + cos(a) * h * .56, u.y - h * (.1 + .85 * outC(v)) + sin(a) * h * .16, s, s, a); } const m = life(T, .06, .8, .14, .2); aid(c, u.x, u.y - h * 1.12 - 14 * outC(v), 1.05 * m, WHITE, PINK); }
        }
      }
      if (!last || t < end - .65) return;
      const d = t - end, [cx, cy] = this.mid(e);
      // 책에서 뛰어나온 사슴: 0초에 한가운데를 구르고 다시 뛰어 사라진다
      const g = life(d, -.46, .56, .16, .2); if (g > .04) { const a = [bx - 40, by + 50], q = seg(d, -.46, 0), k = seg(d, .1, .56), hop = e.calm ? .4 : 1, p = d < 0 ? [mix(a[0], cx, q), mix(a[1], cy + 8, q * q) - 74 * hop * sin(PI * q)] : [cx - 150 * k, cy + 8 - 62 * hop * sin(PI * k)], sq = d > 0 && !e.calm ? .12 * sin(PI * seg(d, 0, .14)) : 0, s = .66 * g;
      glow(c, p[0], cy + 10, 62 * s, 14 * s, INK, .3); put(c, gilt('deer', A('deer')), p[0], p[1], s * (1 + sq), s * (1 - sq), e.calm ? 0 : d < 0 ? mix(.2, -.12, q) : .16 * sin(TAU * k), 1, .5, .93); }
      // 학 두 마리가 병사들 머리 위를 스치며 금빛 깃과 오방색 꽃잎을 뿌린다
      for (const [i, t0, dy, s0] of [[0, -.3, -168, .68], [1, -.18, -140, .5]]) { const q = seg(d, t0, t0 + .95), g = life(d, t0, t0 + .95, .14, .2); if (g < .04) continue; const u = q, X = mix(bx - 30, 2 * cx - bx - 40, u), Y = mix(by - 24, cy + dy, min(1, u * 1.8)) - 26 * sin(PI * u), w = e.calm ? .8 : .3 + .7 * (.5 + .5 * sin(t * 17 + i)), s = s0 * g; put(c, A('wing'), X - 26 * s, Y - 4 * s, s * .6, s * (1.1 * w - .3), -.35, 1, .1, .95); put(c, gilt('crane', A('crane')), X, Y, s, s, .05 * sin(t * 6)); put(c, A('wing'), X + 2 * s, Y - s, s * .82, s * (1.35 * w - .4), 0, 1, .1, .95); }
      const L = OBANG.map(() => []); for (let i = 0; i < (e.calm ? 10 : 25); i++) { const q = seg(d, -.3 + .024 * i, .25 + .024 * i); if (q <= 0 || q >= 1) continue; const X = mix(bx - 30, 2 * cx - bx, i / 25) + 40 * (R(i) - .5) + 8 * sin(q * 9 + i), Y = cy - 100 + 40 * R(i + 5) + 110 * q; L[i % 5].push(spin(X, Y, [[-9, 0], [-2, -5], [9, 0], [-2, 5]], i + q * 5, sin(PI * q) ** .5)); } L.forEach((l, i) => batch(c, l, OBANG[i], 2.2));
      if (d <= 0) return;
      for (let i = 0; i < 6; i++) { const q = seg(d, 0, .42), w = i % 2 ? 1 : -1; if (q < 1) put(c, A('dust'), cx + w * (34 + (40 + 26 * i) * outC(q)), cy + 6 - 8 * (i >> 1), w * .4 * sin(PI * min(1, .3 + q * .7)), .4 * sin(PI * min(1, .3 + q * .7))); }
      for (const [i, u] of U.entries()) { // 모두 크게 낫고, 금빛 더하기가 떠오른다
        const h = u.h || 62, g = life(d, .03, .85, .16, .2), q = seg(d, 0, .7), y = u.y - h * 1.62 - 16 * outC(seg(d, 0, .3)); aid(c, u.x, y, 1.3 * g, LEMON, GOLD);
        if (q < 1) batch(c, [-1, 1].map(j => starPts(u.x + j * (h * .5 + 8 * sin(q * 6 + i)), u.y - h * (.2 + 1.1 * outC(q)), 10 * sin(PI * q), 4, .4, 0)), i % 2 ? GOLD : HERB3, 2.2);
      }
    }
  };
  return { simin1, simin, deok1, deok, munbu1, munbu, heojun1, heojun };
})());
