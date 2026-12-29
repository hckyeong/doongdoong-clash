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
  const simin1 = {
    // 용이 지나가는 길: 물에서 솟아 머리 위를 돌아 앞으로 덮친다
    way(e) { const { x, y } = hero(e), W = e.reach || 187; return way([[x - 34, y + 22], [x + 20, y - 40], [x + 6, y - 124], [x - 70, y - 150], [x - W * .62, y - 108], [x - W * .98, y - 128], [x - W * 1.3, y - 84], [x - W * 1.42, y - 36]]); },
    under(c, t, e) {
      const { x, y } = hero(e), W = e.reach || 187, hf = e.half || 54, g = life(t, .78, 2.3, .3, .4); if (g < .04) return; const n = 9; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = seg(t, .74 + u * .4, .94 + u * .4); put(c, A('puff'), x - 24 - u * W * 1.04, y - hf * 1.08 - 6 * sin(i * 2.4) - 4 * (e.calm ? 0 : sin(t * 4 + i)), (.72 + .28 * R(i)) * back(a) * g * (i % 2 ? -1 : 1), (.72 + .28 * R(i)) * back(a) * g); } // 물가 뒤쪽에 뭉게뭉게
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), W = e.reach || 187, hf = e.half || 54, B = A('bubble'), n = e.lv > 2 ? 13 : 15;
      for (let i = 0; i < n; i++) { const t0 = .74 + .9 * R(i), q = seg(t, t0, t0 + .85); if (q <= 0 || q >= 1) continue; const s = (.3 + .58 * R(i + 6)) * min(1, q * 5) * (q > .92 ? 1.25 : 1), X = x - 40 - W * .98 * R(i + 3) + 9 * sin(q * 7 + i), Y = y + (1.7 * R(i + 11) - .85) * hf - 120 * q; put(c, B, X, Y, s, s, 0, q > .92 ? .5 : 1); } // 무지개 물거품
      if (t < .6) for (let i = 0; i < 6; i++) { const q = seg(t, .08 + i * .05, .6 + i * .03); if (q > 0 && q < 1) put(c, B, x + (R(i) - .5) * 70, y - h * 1.5 - 50 * q, .6 * sin(PI * q)); }
      if (e.lv < 3) return; const f = this.way(e), u1 = io(seg(t, .7, 1.5)), u0 = io(seg(t, 1.34, 2.02)); if (t < .7 || u1 - u0 < .05) return; const w = 21;
      for (const [i, u] of [.12, .3, .5, .68, .84].entries()) if (u > u0 + .02 && u < u1) { const p = f(u); put(c, A('puff'), p[0] + 10, p[1] + 12, .5 * min(1, (u1 - u) * 6, (u - u0) * 8) * (i % 2 ? -1 : 1), .5 * min(1, (u1 - u) * 6, (u - u0) * 8)); }
      serpent(c, f, u0, u1, w); const p = f(u1), q = f(max(0, u1 - .03)), z = min(1, seg(t, .7, .84) * 1.2) * (1 - inC(seg(t, 1.86, 2.02))) * .74, a = atan2(p[1] - q[1], p[0] - q[0]), left = cos(a) < .2; if (left) put(c, A('dragon'), p[0], p[1], z, z, cl(Math.atan(-sin(a) / max(.35, abs(cos(a)))), -.7, .5), 1, .62, .55); else put(c, A('dragon'), p[0], p[1], -z, z, .5 * sin(a), 1, .62, .55);
      const b = seg(t, 1.42, 1.86); if (b > 0 && b < 1) for (let i = 0; i < 5; i++) put(c, A('puff'), p[0] - 74 - 74 * outC(b) * (.6 + .5 * R(i)), p[1] + 22 + (i - 2) * 44 * outC(b), .62 * sin(PI * b)); // 후욱 내뿜는 김
    }
  };
  const simin = {
    lamps(c, t, e, n, sc) { const y1 = 236; for (let i = 0; i < n; i++) { const t0 = .72 + .9 * (i / n) * (n > 10 ? 1.2 : 1), q = seg(t, t0, 3.15); if (q <= 0) continue; const s = sc * (.62 + .5 * R(i + 2)) * back(seg(t, t0, t0 + .22)) * (1 - inC(seg(t, 2.86, 3.16))), u = (i * .618 + .1) % 1, X = 330 + 500 * u + 12 * sin((e.calm ? 0 : t * 1.7) + i * 2), Y = mix(y1 + 74 + 40 * R(i + 8), 56 + 60 * (i % 3) + 34 * R(i + 5), outC(q)); put(c, A('lamp' + (i * 2 + floor(i / 3)) % 3), X, Y, s, s, e.calm ? 0 : .1 * sin(t * 2.4 + i)); } },
    under(c, t, e) {
      const big = e.lv > 2, [cx] = at(e.castle || [873, 357]), y0 = e.y0 ?? 237, y1 = e.y1 ?? 513, x = cx + 14 - (176 + 26 * e.lv), y = (y0 + y1) / 2;
      if (big) { const g = life(t, .72, 2.95, .34, .4) * mix(1, .64, io(seg(t, 1.5, 1.95))); if (g > .03) { const b = e.calm ? 1 : 1 + .025 * sin(t * 5), k = seg(t, .8, 1.3); if (k > 0 && k < 1) ring(c, x + 40, y + 62, 120 + 190 * outC(k), 40 + 62 * outC(k), 13 * (1 - k), PINK); put(c, A('lotus'), x + 40, y + 82, .98 * g * b, .98 * g / b, 0, .94, .5, .93); } } // 활짝 피었다가 작아져 성벽을 받친다
      this.lamps(c, t, e, big ? 22 : 9, big ? .86 : .92);
      // 강물처럼 발치로 흘러오는 연꽃등
      for (let i = 0; i < 4; i++) { const q = seg(t, .85 + i * .1, 2.95), g = life(t, .85 + i * .1, 3, .2, .3), a = (i + .5) / 4; if (g > .03) { const X = x - 50 - 34 * outC(q) * (1 + R(i)) - 60 * sin(a * PI) + 60, Y = mix(y0 + 24, y1 - 30, a) + (e.calm ? 0 : 3 * sin(t * 4 + i)); ring(c, X, Y + 12, 34 * g, 11 * g, 3, SKY); put(c, A('lamp0'), X, Y - 8, .66 * g); } }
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
  const deok = {
    under(c, t, e) {
      const { x, y, h } = hero(e), rx = e.rx || 87, ry = e.ry || 59;
      if (e.lv > 2) { // 회오리에서 고개를 내민 바람 호랑이. 몸은 줄무늬 바람, 꼬리는 뒤로 말린다
        const g = life(t, .62, 2.72, .28, .16), T = e.calm ? 0 : t; if (g > .03) {
          const K = way([[x + 26, y + 6], [x + 108, y - 18], [x + 142, y - 86], [x + 104, y - 142], [x + 134, y - 190], [x + 186, y - 178]]);
          brush(c, path(u => { const p = K(u); return [mix(x, p[0], g) + 7 * sin(u * 7 - T * 8) * u, mix(y, p[1], g)]; }, 26), u => (25 - 13 * u) * g, { col: TIGER, shade: TIGER2, lite: TIGER3, dry: 0, lw: 4.4, cap: 1 }); const L = []; for (let i = 0; i < 6; i++) { const u = .2 + i * .14, p = K(u), q = K(u + .02), a = atan2(q[1] - p[1], q[0] - p[0]), w = (25 - 13 * u) * g, X1 = mix(x, p[0], g) + 7 * sin(u * 7 - T * 8) * u, Y1 = mix(y, p[1], g); L.push(spin(X1, Y1, [[-6, -w], [7, -w], [2, w * .5]], a)); } batch(c, L, INK, 0);
          for (const d of [-1, 1]) put(c, A('foot'), x + d * 84 * g, y - h * 1.18 + 7 * sin(T * 7 + d), d < 0 ? .8 * g : -.8 * g, .8 * g, d * -.12);
        }
      }
      if (t > .5 && t < 3.05) { const g = min(1, (t - .5) * 6) * (1 - seg(t, 2.8, 3.05)), k = floor(t * (e.calm ? 3 : 9)); glow(c, x, y + 4, rx * 1.35 * g, ry * 1.35 * g, '#6C7CF0', .34); for (let i = 0; i < 4; i++) { const a = R(k * 3 + i) * .9 + i * TAU / 4; bolt(c, x + cos(a) * rx * .3, y + sin(a) * ry * .3, x + cos(a) * rx * 1.6 * g, y + sin(a) * ry * 1.6 * g, 6.5 * g, k + i * 7, i % 2 ? SKY : LEMON); } } // 땅으로 번지는 번개
    },
    over(c, t, e) {
      const { x, y, h } = hero(e), rx = e.rx || 87, ry = e.ry || 59; if (t < .5 || t > 3.1) return; if (e.lv > 2) { // 회오리 꼭대기의 얼굴과 어흥 소리 고리. 크게 으르렁, 도는 동안은 작게, 끝나기 전에 다시 크게
        const g = life(t, .62, 2.72, .28, .16), T = e.calm ? 0 : t, ro = e.calm ? 0 : max(0, sin((t - .9) * 5.2)) ** 3, X = x + 5 * sin(T * 4), Y = y - h * 2.42 - 4 * sin(T * 6), z = .72 - .24 * io(seg(t, 1.35, 1.55)) * (1 - io(seg(t, 2.1, 2.3))); if (g > .03) { for (let i = 0; i < 2; i++) { const k = (T * 1.65 + i * .5) % 1; if (ro > .05) { c.save(); c.globalAlpha = 1 - k; ring(c, X, Y + 46, 70 + 110 * k, 36 + 52 * k, 8 * (1 - k), WHITE); c.restore(); } } put(c, A('tiger'), X, Y, z * g * (1 + .07 * ro), z * g * (1 + .1 * ro), e.calm ? 0 : .05 * sin(T * 5)); }
      }
      const g = min(1, (t - .5) * 5) * (1 - seg(t, 2.85, 3.1)), sp = e.calm ? 3 : 10, k = floor(t * sp), f = t * sp - k;
      for (let i = 0; i < 3; i++) { if (f > .8 && !e.calm) break; const a = R(k * 5 + i * 3) * TAU, d = cos(a), X0 = x + d * rx * 1.12, Y0 = y - h * (1.7 + .4 * R(k + i)), X1 = x + d * rx * (1.3 + .3 * R(k + i + 4)), Y1 = y + sin(a) * ry * .8 + 14; bolt(c, X0, Y0, X1, Y1, 8.5 * g, k * 2 + i * 11, i === 1 ? SKY : LEMON); shape(c, starPts(X1, Y1, 12 * g, 4, .4, k), WHITE, 2.6); }
      if (t > 2.7) { const q = seg(t, 2.7, 3.02); for (let i = 0; i < 8; i++) { const a = (i + .3 * R(i)) / 8 * TAU, r0 = .9 + 1 * outC(q); bolt(c, x + cos(a) * rx * r0, y + sin(a) * ry * r0, x + cos(a) * rx * (r0 + .75 * (1 - q)), y + sin(a) * ry * (r0 + .75 * (1 - q)), 8 * (1 - q), i * 9 + floor(t * 20), i % 2 ? SKY : LEMON); } }
    }
  };

  // ═════════════════════════ 정문부
  const NAME = [...'북관대첩'], glyph = i => sprite('r4name' + i, 64, 64, c => { pt(c, 'M10 6 L54 6 L58 10 L58 54 L54 58 L10 58 L6 54 L6 10 Z', NAVY, 4); ln(c, 'M12 12 L52 12 L52 52 L12 52 Z', GOLD, 2.6); c.font = '38px Jua,"Malgun Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = AMBER; c.strokeText(NAME[i], 32, 34); c.fillStyle = LEMON; c.fillText(NAME[i], 32, 34); });
  const munbu1 = {
    under(c, t, e) {
      const [x, y] = e.target || [450, 356], rx = e.rx || 87, ry = e.ry || 59, n = t - .8;
      if (e.lv > 2 && t > .52) { // 땅에서 솟은 돌거북이 떨어지는 비석을 등으로 받는다
        const g = back(seg(t, .56, .8)) * (1 - inC(seg(t, 1.74, 1.98))), sq = n > 0 ? .13 * Math.exp(-n * 9) * cos(n * 30) : 0; if (g > .03) { for (let i = 0; i < 3; i++) { const k = seg(n, .04 + i * .16, .62 + i * .16); if (k > 0 && k < 1) ring(c, x, y + 66, rx * (1.2 + 1.5 * outC(k)), ry * (.8 + 1.2 * outC(k)), 15 * (1 - k), i % 2 ? GOLD : STONE3); } glow(c, x, y + 92, 180 * g, 34 * g, INK, .3); put(c, A('turtle'), x - 6, y + 96, .82 * g * (1 + sq), .82 * g * (1 - sq), 0, 1, .56, .94); }
      }
      if (n > 0) { const g = back(seg(n, 0, .2)) * (1 - inC(seg(t, 1.7, 1.98))), k = e.lv > 2 ? 1.45 : 1.18; if (g > .03) { const L = [], q = e.calm ? 0 : t * .7; ring(c, x, y + 8, rx * k * g, ry * k * g, 6, GOLD); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + q; L.push(spin(x + cos(a) * rx * k * g, y + 8 + sin(a) * ry * k * g, [[-7, -7], [7, -7], [7, 7], [-7, 7]], a, i % 2 ? .6 : 1)); } batch(c, L, LEMON, 2.8); } } // 금빛 돌림무늬
    },
    over(c, t, e) {
      const [x, y] = e.target || [450, 356], h = hero(e).h, n = t - .8, H = h * 1.5; if (n < 0) return;
      const g = life(n, .08, 1.18, .2, .24); // 비석에서 떠오르는 금빛 글자 넷
      if (g > .03) { c.save(); c.globalAlpha = .5 * min(1, g); batch(c, [[[x - 17, y - 12], [x - 44, y - H - 40], [x + 44, y - H - 40], [x + 17, y - 12]]], LEMON, 0); c.restore(); for (let i = 0; i < 4; i++) { const s = life(n, .1 + i * .07, 1.18, .18, .22); put(c, glyph(i), x + (i - 1.5) * 50, y - H - 38 - 12 * outC(seg(n, .1 + i * .07, .5 + i * .07)) - 5 * sin(PI * i / 3), .78 * s * (e.lv > 2 ? 1.08 : 1), .78 * s * (e.lv > 2 ? 1.08 : 1), (i - 1.5) * .05); } }
      const L = []; for (let i = 0; i < 9; i++) { const u = seg(n, .02 + .05 * i, .5 + .06 * i); if (u > 0 && u < 1) L.push(spin(x + (R(i + 3) - .5) * 60, y - 20 - H * 1.1 * u, [[-3.4, -9], [3.4, -9], [3.4, 9], [-3.4, 9]], 0, sin(PI * u))); } batch(c, L, GOLD, 2.6); // 글자획 조각
    }
  };
  const munbu = {
    // 뒤편 산마루: 봉우리마다 깃발과 횃불이 차례로 선다
    under(c, t, e) {
      const y0 = (e.y0 ?? 237) - 6, S = (e.spots || []).map(at);
      if (e.lv > 2) { const g = life(t, .56, 2.36, .34, .4), z = .54; if (g > .02) { const y = y0 + 12 + 120 * (1 - g), P = [[96, 74], [250, 44], [370, 120], [480, 12], [598, 120], [708, 44], [866, 74]]; c.save(); c.beginPath(); c.rect(0, 0, 960, y0 + 26); c.clip();
        for (const d of [-1, 0, 1]) { const X = d * 480 * 2 * z; for (const [i, [px, py]] of P.entries()) { const gx = 480 + X + (px - 480) * z, j = (gx / 60 | 0); if (gx < -20 || gx > 980) continue; const k = back(seg(t, .7 + .024 * j, .9 + .024 * j)), Y = y - 204 * z + py * z; if (k <= 0) continue; if (i % 2) { put(c, A('banner'), gx, Y + 18, .76 * k, .76 * k, e.calm ? 0 : .06 * sin(t * 6 + i), 1, .82, .92); } else { put(c, A('torch'), gx, Y + 18, .62 * k, .62 * k, 0, 1, .5, .9); flame(c, gx, Y - 20 * k, .64 * k, e.calm ? 0 : t, i); } } put(c, A('ridge'), 480 + X, y, z, z, 0, 1, .5, .97); } c.restore(); } }
      S.forEach(([x, y], i) => { const T = t - .7 - .12 * i, g = life(T, .04, 2.3 - .7 - .12 * i, .18, .28); if (g > .03) { glow(c, x - 12, y + 4, 48 * g * (e.calm ? 1 : 1 + .06 * sin(t * 15 + i)), 21 * g, GOLD, .5); } }); // 발치를 비추는 불빛
    },
    over(c, t, e) {
      const S = (e.spots || []).map(at).map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]), T0 = e.calm ? 0 : t;
      for (const [[x, y], i] of S) { const T = t - .7 - .12 * i, end = 2.34 - .7 - .12 * i, g = life(T, .06, end, .18, .26); if (g < .04) continue; const X = x - 27, Y = y - 20 - 10 * outC(seg(T, .06, .3)); put(c, A('torch'), X, Y, .66 * g, .66 * g, -.14, 1, .5, .5); flame(c, X - 3, Y - 17 * g, .6 * g, T0, i); const L = []; for (let j = 0; j < 2; j++) { const q = loop(t, i * 4 + j, 1.5); L.push([X - 4 + 12 * sin(q * 6 + j * 2 + i), Y - 46 - 26 * q, 3 * (1 - q)]); } dots(c, L, GOLD, 1.8); } // 의병이 치켜든 횃불
    }
  };

  // ═════════════════════════ 허준
  const DOT = [[165, 56], [165, 104], [128, 104], [92, 99], [202, 104], [238, 99], [165, 128], [165, 150], [153, 182], [144, 212], [177, 182], [186, 212]];
  const heojun1 = {
    sky(e) { const S = (e.spots || []).map(at), { x } = hero(e), m = S.length ? S.reduce((s, p) => s + p[0], 0) / S.length : x - 140; return [cl(m, 170, 790), 186]; },
    under(c, t, e) {
      const S = (e.spots || []).map(at);
      if (e.lv > 2) { const g = life(t, .06, 1.72, .26, .3), [X, Y] = this.sky(e), s = .84; if (g > .03) { put(c, A('body'), X, Y, s * g, s * g); if (g > .9) DOT.forEach(([a, b], i) => { const k = back(seg(t, .3 + i * .035, .44 + i * .035)); put(c, A('star'), X + (a - 165) * s, Y + (b - 125) * s, k * (.5 + (e.calm ? 0 : .09 * sin(t * 12 + i * 2)))); }); } }
      S.forEach(([x, y], i) => { const T = t - .65 - .15 * i, g = back(seg(T, 0, .2)) * (1 - inC(seg(t, 1.62, 1.86))); if (g < .04) return; glow(c, x, y + 3, 46 * g, 20 * g, HERB3, .6); for (const [d, r] of [[-1, 1.25], [1, 1.25], [-1, .4], [1, .4]]) put(c, A('ginseng'), x + d * (r > 1 ? 21 : 9), y + (r > 1 ? 3 : -5), .56 * g, .56 * g, d * r, 1, .5, .82); });
    },
    over(c, t, e) {
      const S = (e.spots || []).map(at);
      S.forEach(([x, y], i) => { const T = t - .65 - .15 * i; // 잎과 붉은 열매가 톡 피어난다
        const g = back(seg(T, .02, .22)) * (1 - inC(seg(t, 1.6, 1.84))); if (g > .04) for (const d of [-1, 1]) put(c, A('ginseng'), x + d * 29, y + 15, .4 * g, .4 * g, d * .55 + (e.calm ? 0 : .06 * sin(t * 7 + i)), 1, .5, .82);
        if (T > 0 && T < .6) { const L = []; for (let j = 0; j < 7; j++) { const a = R(i * 9 + j) * TAU, v = 90 + 60 * R(j); L.push([x + cos(a) * v * T, y - 30 + sin(a) * v * .5 * T - 150 * T + 420 * T * T, 6 * (1 - T / .6)]); } dots(c, L, RED, 2.6); } });
      if (e.lv < 3) return; const [X, Y] = this.sky(e), L = [], M = []; // 별자리에서 내리는 가는 금침
      S.forEach(([x, y], i) => { for (let j = 0; j < 5; j++) { const q = seg(t, .56 + .15 * i + j * .06, .8 + .15 * i + j * .06); if (q <= 0 || q >= 1) continue; const D = DOT[(i * 5 + j * 3) % 12], a = [X + (D[0] - 165) * .84, Y + (D[1] - 125) * .84], b = [x + (R(i * 5 + j) - .5) * 74, y + (R(i * 5 + j + 40) - .5) * 34], k = inC(q) * .8 + q * .2, p = [mix(a[0], b[0], k), mix(a[1], b[1], k)], g = atan2(b[1] - a[1], b[0] - a[0]); L.push(spin(p[0], p[1], [[8, 0], [-36, -4], [-36, 4]], g)); M.push([p[0] - cos(g) * 38, p[1] - sin(g) * 38, 5]); } }); batch(c, L, GOLD, 2.8); dots(c, M, RED, 2.4);
    }
  };
  const heojun = {
    book(e) { const { x, y, h } = hero(e), s = [1, 1.12, 1.24][e.lv - 1]; return [cl(x - 6, 122 * s, 960 - 122 * s), max(y - h * 1.12 - 78 * s, 92 * s), s]; },
    under(c, t, e) {
      const { x, y } = hero(e), U = (e.units || []).slice(0, 18);
      for (let k = 0; k < 2; k++) { const q = seg(t, .76 + k * .3, 1.8 + k * .3); if (q <= 0 || q >= 1) continue; const o = outC(q), rx = (60 + 250 * o) * 1.15, n = 12; for (let j = 0; j < n; j++) { const a = (j + k * .5) / n * TAU + q; const s = .62 * min(1, q * 6) * (1 - inC(q)); put(c, A('bloom' + (j + k) % 3), x + cos(a) * rx, y + 2 + sin(a) * rx * .42, s, s * .8, a); } } // 꽃 고리
      if (e.lv < 3) return; const [bx, by] = this.book(e), T = e.calm ? 0 : t;
      for (const [i, u] of U.entries()) { const g = life(t, 1.1 + .03 * i, 2.55, .2, .3); if (g > .04 && u.x < x - 60) put(c, A('herb'), u.x + 26, u.y + 5, .4 * g, .4 * g, 0, 1, .5, .95); } // 병사 곁에 돋는 불로초
      const q = seg(t, .92, 2.62), g = life(t, .92, 2.62, .22, .24); if (g > .03) { const p = q < .22 ? [mix(bx - 60, bx - 142, q / .22), mix(by + 40, y + 56, io(q / .22))] : [bx - 142 - 128 * seg(q, .22, 1), y + 56], hop = abs(sin(q * 22)) * (e.calm ? 2 : 11), s = .84 * g * min(1, .5 + q * 2.5); glow(c, p[0], p[1] + 2, 78 * s, 15 * s, INK, .25); put(c, A('deer'), p[0], p[1] - hop, s, s, e.calm ? 0 : .06 * sin(q * 22), 1, .5, .95); } // 책에서 걸어 나온 사슴
    },
    over(c, t, e) {
      const [bx, by, bs] = this.book(e), { x, y, h } = hero(e), T = e.calm ? 0 : t, n = e.lv > 2 ? 20 : 17;
      for (let i = 0; i < n; i++) { const t0 = .74 + .085 * i, q = seg(t, t0, t0 + .95); if (q <= 0 || q >= 1) continue; const a = -PI * (.1 + .95 * ((i * .618) % 1)), r = (110 + 120 * R(i + 2)) * outC(q) * bs, X = bx - 26 + cos(a) * r * 1.35 - 40 * q, Y = by + sin(a) * r * .5 + 175 * q * q, s = (.56 + .4 * R(i + 6)) * min(1, q * 6) * (1 - inC(q)); put(c, A('bloom' + i % 3), X, Y, s, s * (.7 + .3 * abs(cos(q * 6 + i))), i + q * 5 * (i % 2 ? 1 : -1)); } // 책장에서 흩날리는 꽃
      if (e.lv < 3) return;
      for (const [i, t0, dy, s0] of [[0, .82, -18, .86], [1, 1.04, 48, .62]]) { const q = seg(t, t0, 2.66), g = life(t, t0, 2.66, .22, .26); if (g < .04) continue; const u = io(q) * .5 + q * .5, X = bx - 110 - 300 * u, Y = by + 10 + dy - 34 * sin(PI * u), f = e.calm ? .7 : .25 + .75 * (.5 + .5 * sin(T * 11 + i)), s = s0 * g; put(c, A('wing'), X - 26 * s, Y - 4 * s, s * .6, s * (1.1 * f - .4), -.35, 1, .1, .95); put(c, A('crane'), X, Y, s, s, .06 * sin(T * 5)); put(c, A('wing'), X + 2 * s, Y - 1 * s, s * .82, s * (1.35 * f - .45), 0, 1, .1, .95); } // 날아 나온 학 두 마리
    }
  };
  return { simin1, simin, deok1, deok, munbu1, munbu, heojun1, heojun };
})());
