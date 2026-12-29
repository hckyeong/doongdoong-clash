// 정운, 권준, 정걸의 2단계, 3단계 스킬에 덧그리는 그림
Object.assign(FXRANK, (() => {
  const { INK, BLUE, NAVY, SKY, AQUA, FOAM, WHITE, GOLD, AMBER, LEMON, RED, WINE, FIRE, FLAG, WOOD, WOOD2, WOOD3,
    PI, cl, mix, seg, outC, inC, io, back, R, shape, oval, starPts, cloud, sprite, stamp } = RANKKIT;
  const { sin, cos, abs, min, max, atan2 } = Math;
  const MINT = '#61FFE4', JADE = '#009D95', PUR = '#7954CE', PLUM = '#432882', LILAC = '#D6BDFF';

  // 고정 그림의 굽은 윤곽을 따고 안을 칠한다.
  function paint(c, d, col, w = 3, edge = INK) {
    const p = new Path2D(d);
    if (w) { c.lineWidth = w * 2; c.strokeStyle = edge; c.stroke(p); }
    if (col) { c.fillStyle = col; c.fill(p); }
  }

  // 등장과 퇴장 때만 부드럽게 흐려진다.
  function fade(t, start, end, span = .12) {
    return io(seg(t, start, start + span)) * (1 - io(seg(t, end - span, end)));
  }

  // 도깨비불과 포구의 불꽃은 같은 모양에 다른 색을 쓴다.
  function flame(blue) {
    return sprite(blue ? 'unBlue' : 'unFire', 144, 58, blue ? blueFire : gunFire);
  }
  // 푸른 불꽃을 그린다.
  function blueFire(c) { fire(c, BLUE, MINT, WHITE); }
  // 포구에서 뿜는 불꽃을 그린다.
  function gunFire(c) { fire(c, FLAG, FIRE, LEMON); }
  // 불꽃 끝을 세 가닥으로 나눈다.
  function fire(c, outer, mid, core) {
    paint(c, 'M6 29 Q10 8 43 13 Q57 17 76 5 L65 17 Q90 21 138 9 Q118 28 92 31 L109 36 Q89 45 55 40 L70 51 Q12 50 6 29Z', outer);
    paint(c, 'M7 29 Q15 14 46 20 L60 15 L53 24 Q80 26 110 19 Q89 36 54 33 L64 38 Q28 44 7 29', mid, 0);
    paint(c, 'M8 29 Q20 20 44 27 L77 27 Q32 40 8 29', core, 0);
  }

  // 도깨비 기와의 뿔, 눈썹과 송곳니를 좌우로 맞춰 그린다.
  function mask(c) {
    c.translate(102, 89);
    paint(c, 'M0 -75 Q10 -49 33 -64 L29 -44 Q55 -64 84 -53 L71 -41 Q104 -19 78 5 L95 2 Q87 45 48 48 Q28 52 0 78 Q-28 52 -48 48 Q-87 45 -95 2 L-78 5 Q-104 -19 -71 -41 L-84 -53 Q-55 -64 -29 -44 L-33 -64 Q-10 -49 0 -75Z', AQUA, 4);
    oval(c, 0, 3, 65, 60, NAVY, 4);
    oval(c, 0, -1, 58, 51, BLUE);
    paint(c, 'M-42 20 Q0 30 42 20 Q34 55 0 54 Q-34 55 -42 20Z', INK);
    oval(c, 0, 44, 20, 7, RED);
    for (const f of [-1, 1]) {
      c.save(); c.scale(f, 1);
      paint(c, 'M25 -40 Q52 -53 47 -82 Q84 -56 54 -23Z', GOLD, 4);
      paint(c, 'M49 -73 Q58 -53 37 -42 L48 -38 Q66 -52 49 -73', LEMON, 0);
      paint(c, 'M54 -4 Q79 -14 85 -31 Q89 -4 72 9 L83 10 Q75 28 50 21Z', MINT);
      oval(c, 25, -5, 18, 16, LEMON, 3);
      oval(c, 20, -4, 8, 11, INK);
      oval(c, 18, -8, 3, 4, WHITE);
      paint(c, 'M5 -15 Q12 -39 38 -34 Q51 -33 60 -42 Q59 -21 39 -21 Q23 -22 9 -10Z', MINT);
      paint(c, 'M18 22 L39 19 Q39 36 27 43Z M2 24 L15 24 L11 34 L3 34Z', WHITE, 2);
      paint(c, 'M6 14 Q21 6 35 13 Q49 17 51 6 Q60 34 6 21Z', SKY, 2);
      c.restore();
    }
    shape(c, starPts(0, -38, 14, 4, .45), GOLD, 2);
    paint(c, 'M-17 13 Q0 -14 17 13 Q13 24 0 20 Q-13 24 -17 13Z', GOLD);
    oval(c, 0, 10, 6, 3, LEMON);
  }

  // 앞장서라의 방패와 같은 중심과 기울기로 눈에 불을 붙인다.
  function charge(c, t, e) {
    const a = fade(t, .13, 1.18);
    if (!a) return;
    const { x, y, h } = e.hero, S = e.lv > 2 ? 1.32 : 1.15, T = e.calm ? 0 : t, run = t > .33 && t < .97;
    const sx = x - 44 * S + 14 * (1 - seg(t, .3, .4)) - 26 * S * outC(seg(t, .9, .97));
    const sy = y - h * .42 - 22 * (1 - seg(t, .24, .36)) + (run ? 3 * sin(T * 40) : 0);
    const r = 45 * S * back(seg(t, .02, .2)) * (t >= .95 ? 1 + .4 * (1 - seg(t, .95, 1.12)) : 1);
    const k = fade(t, .2, 1.09, .15);
    const size = k * (.86 + .09 * sin(24 * T));
    stamp(c, flame(true), sx + 14 * k, sy - r - 51 * k, size, -.86, .95);
    stamp(c, flame(true), sx + 49 * k, sy + r * 1.04, size, .05, .95);
    c.save(); c.globalAlpha *= a; c.translate(sx, sy); c.rotate(-.1 + (run ? .05 * sin(T * 34) : 0));
    for (const f of [-1, 1]) {
      oval(c, f * r * .21, -r * .076, r * .135, r * .13, MINT, 1.6);
      shape(c, starPts(f * r * .21, -r * .076, r * .22, 4, .31), WHITE, 0);
    }
    c.restore();
    if (e.lv > 2 && k) {
      const q = outC(seg(t, .24, .52)), dive = inC(seg(t, .78, .98));
      stamp(c, sprite('unMask', 204, 176, mask), max(83, sx - 92 * q), sy - 96 * q + 60 * dive,
        .84 * q + .1 * dive, -.09, k);
    }
  }

  // 포연이 말려 올라가며 뿔과 수염이 난 용이 된다.
  function dragon(c) {
    paint(c, 'M114 54 Q157 3 208 43 C256 91 238 114 311 115 Q246 151 209 95 Q181 54 123 107Z', '#789BD9', 4);
    paint(c, 'M120 58 Q179 2 216 66 Q251 126 292 119 Q244 136 206 80 Q174 39 127 90Z', FOAM, 0);
    for (const [x, y, r] of [[268,113,21],[222,81,28],[181,48,31],[148,68,28]]) cloud(c, x, y, r);
    paint(c, 'M70 54 L99 13 L97 30 L146 7 L134 28 L177 20 L140 53 L165 55 L119 90Z', AQUA);
    paint(c, 'M85 51 Q109 38 119 11 L124 26 L159 10 Q140 41 103 52Z', GOLD);
    paint(c, 'M24 71 Q18 55 50 58 Q70 27 105 45 L134 40 L115 61 L142 69 L110 79 L129 94 L93 97 Q73 119 32 112 L24 102 L66 90 L24 88Z', WHITE, 4);
    paint(c, 'M23 83 L82 79 L64 103 L27 106 L52 95Z', WINE);
    shape(c, [[32,82],[49,81],[36,98]], LEMON, 2);
    oval(c, 73, 62, 14, 13, GOLD, 3); oval(c, 69, 63, 6, 9, INK);
    paint(c, 'M52 50 Q77 52 102 23 Q98 56 58 60Z', NAVY, 2);
    oval(c, 32, 72, 17, 12, SKY, 3); oval(c, 25, 70, 5, 4, INK);
    paint(c, 'M41 72 Q7 55 11 37 Q14 24 29 32 M59 79 Q113 69 98 114 Q92 133 68 129', null, 4, INK);
    paint(c, 'M41 72 Q7 55 11 37 Q14 24 29 32 M59 79 Q113 69 98 114 Q92 133 68 129', null, 2, GOLD);
  }

  // 포탄의 원래 포물선을 따라 불길을 잇고 터지는 자리에 별불꽃을 흩뿌린다.
  function volley(c, t, e) {
    if (!e.spots?.length || t < .47) return;
    const skill = FXH3.jeongun, S = e.lv > 2 ? 1.32 : 1.15, guns = skill.guns(e, t);
    for (let i = 0; i < e.spots.length; i++) {
      const d = t - skill.at(i);
      if (d < -.28 || d > .44) continue;
      const [x, y] = e.spots[i];
      if (d < 0) {
        const [mx, my] = skill.mouth(guns[i * 2 % guns.length]), h = 70 + .16 * abs(mx - x);
        const u = 1 + d / .28, px = mix(mx, x, u), py = mix(my, y - 14, u) - sin(PI * u) * h;
        const rot = atan2(my - y + 14 + PI * h * cos(PI * u), mx - x), s = .85 * outC(seg(u, 0, .45));
        stamp(c, flame(false), px + 63 * s * cos(rot), py + 63 * s * sin(rot), s, rot);
        oval(c, px, py, 13 * S, 13 * S, WINE, 3);
        oval(c, px, py, 10 * S, 10 * S, FIRE);
        oval(c, px - 4, py - 5, 6, 6, LEMON);
      } else {
        const u = d / .44, r = (e.calm ? 65 : 97) * outC(u);
        for (let j = 0; j < 5; j++) {
          const b = PI * (1.08 + j * .21), size = sin(PI * u) * (j % 2 ? 13 : 19);
          if (size > 2) shape(c, starPts(x + cos(b) * r, y - 31 + sin(b) * r, size, 5, .5, b), j % 2 ? LEMON : GOLD, 2.5);
        }
      }
    }
    const d = t - skill.at(e.spots.length - 1) + .28, a = fade(d, -.1, .52);
    if (e.lv < 3 || !a) return;
    for (const g of guns) {
      const [mx, my] = skill.mouth(g), k = fade(d, -.04, .25, .05);
      stamp(c, flame(false), mx - 48 * k, my - 26 * k, .78 * k, g.a, 1, -1);
    }
    const q = outC(seg(d, -.1, .37)), { x, y, h } = e.hero;
    stamp(c, sprite('unDragon', 320, 148, dragon), max(136, x - 90 - (e.calm ? 58 : 115) * q),
      max(77, y - h - 18 - 46 * q), .65 + .3 * q, 0, a);
  }

  // 과녁 둘레의 끊어진 바람과 가운데 홍심을 그린다.
  function target(c) {
    c.translate(102, 100);
    for (const f of [-1, 1]) {
      c.save(); c.scale(f, f);
      paint(c, 'M-90 9 Q-82 -93 28 -85 Q-49 -75 -66 -30 Q-60 -46 -32 -52 Q-76 -22 -79 24Z', MINT);
      paint(c, 'M-72 -49 Q-34 -96 28 -85 Q-28 -85 -72 -49', WHITE, 0);
      c.restore();
    }
    oval(c, 0, 0, 33, 33, GOLD, 3);
    oval(c, 0, 0, 28, 28, RED, 2);
    oval(c, 0, 0, 20, 20, WHITE);
    oval(c, 0, 0, 13, 13, FLAG);
    oval(c, 0, 0, 5, 5, GOLD);
  }

  // 매의 날개 끝마다 공작 깃의 색을 넣는다.
  function falcon(c) {
    c.translate(8, 8);
    paint(c, 'M72 81 Q83 26 183 15 L155 40 L198 28 Q172 66 111 87Z', PLUM, 4);
    paint(c, 'M116 88 L217 65 L201 87 L224 90 L203 102 L215 111 L125 117Z', PUR, 4);
    paint(c, 'M110 93 L204 74 L179 91 L204 94 L178 101 L192 108 L126 106Z', LILAC, 0);
    paint(c, 'M24 91 Q45 58 98 78 Q142 72 176 102 Q131 146 56 127 L38 131 L32 112Z', WHITE, 4);
    paint(c, 'M71 123 Q124 125 165 99 Q121 133 88 128Z', LILAC, 0);
    paint(c, 'M54 79 Q58 30 95 19 Q145 9 218 0 L183 22 L219 17 L181 42 L210 39 L157 62 L184 62 Q142 84 117 86 L135 95 L74 105Z', PLUM, 4);
    paint(c, 'M66 71 Q73 28 105 24 L187 10 L146 30 L187 26 L143 47 L174 43 L126 65 L145 63 L94 90Z', PUR, 0);
    paint(c, 'M67 72 Q84 22 152 25 L107 39 L133 37 L90 60 L114 53 L77 85Z', MINT, 0);
    paint(c, 'M71 73 Q96 39 119 42 Q85 66 86 82Z', JADE, 0);
    paint(c, 'M14 103 Q14 62 65 62 L92 55 L81 71 L105 71 L87 90 L103 94 L66 99 L59 118 L46 101Z', PLUM, 4);
    paint(c, 'M14 90 Q32 95 71 76 Q57 110 27 105Z', GOLD, 2);
    oval(c, 37, 96, 7, 8, INK); oval(c, 35, 93, 2, 3, WHITE);
    paint(c, 'M25 103 Q-8 100 3 134 Q10 121 38 118Z', GOLD, 3);
    paint(c, 'M9 114 Q12 103 25 107Z', LEMON, 0);
    paint(c, 'M68 127 L54 143 L71 137 L72 150 L85 137 L95 141 L94 128Z', AMBER);
  }

  // 활시위를 놓기 전 매가 떠오르고 명중하는 순간 부리가 홍심에 닿는다.
  function aim(c, t, e) {
    const a = fade(t, .16, 1.04), { x, y, h } = e.hero;
    if (!a) return;
    const [px, py] = e.target || [x - 330, y], ty = py - 34;
    stamp(c, sprite('junTarget', 204, 200, target), px, ty, .92 + .26 * (1 - seg(t, .2, .9)),
      e.calm ? 0 : 3 * outC(seg(t, .16, .96)), a * .87);
    const k = fade(t, .38, 1.04, .13);
    if (e.lv < 3 || !k) return;
    const q = seg(t, .38, 1), dive = inC(q), dx = x - 46 - px, f = dx < 0 ? -1 : 1;
    const bx = mix(x - 46, px, .49 + .51 * (q * .58 + dive * .42));
    const by = mix(y - h * .48, ty, q) - (e.calm ? 50 : 72) * (1 - dive);
    const s = .58 + .32 * sin(q * PI), angle = -.48 * dive;
    stamp(c, sprite('junFalcon', 242, 168, falcon), bx + f * s * (106 * cos(angle) + 53 * sin(angle)),
      max(79, by + s * (106 * sin(angle) - 53 * cos(angle))), s, angle * f, k, f);
  }

  // 은빛 물살 한 줄이 양 끝에서 가늘어지도록 만든다.
  function silver(c) {
    paint(c, 'M4 20 Q31 -2 90 14 C164 36 223 -5 333 19 Q227 11 159 32 Q94 43 46 23 L63 33Z', SKY, 2);
    paint(c, 'M5 20 Q48 6 99 22 Q144 30 211 16 Q107 47 57 21Z', WHITE, 0);
    paint(c, 'M24 19 Q38 7 64 14 Q42 10 39 23 Q44 29 51 21 Q48 30 38 27Z', BLUE, 0);
  }

  // 별빛 띠와 크기가 다른 별을 미리 그린다.
  function galaxy(c) {
    paint(c, 'M2 31 C180 -19 255 68 467 25 Q346 77 164 45 Q65 25 2 31Z', PLUM, 2);
    paint(c, 'M8 31 Q130 5 266 42 Q114 24 8 31 M231 49 Q379 59 456 28 Q399 66 231 49', PUR, 0);
    for (let i = 0; i < 53; i++) {
      const x = 14 + 432 * R(i), y = 35 - 10 * sin(x / 72) + (R(i + 80) - .5) * 21;
      oval(c, x, y, 1.5, 1.5, WHITE);
    }
    for (let i = 0; i < 7; i++) {
      const x = 66 + i * 52, y = 35 - 10 * sin(x / 72) + (i % 2 ? -6 : 6);
      shape(c, starPts(x, y, i % 3 ? 8 : 13, 4, .3), i % 2 ? SKY : LEMON, 1.4);
    }
  }

  // 편전 끝의 별똥별과 꼬리를 그린다.
  function comet(c) {
    paint(c, 'M37 39 L154 12 L116 35 L173 42 L43 55Z', PUR);
    paint(c, 'M37 39 L134 20 L80 39 L147 43 L43 49Z', MINT, 0);
    shape(c, starPts(41, 41, 36, 5, .52, PI), GOLD, 4);
    shape(c, starPts(41, 41, 23, 5, .52, PI), LEMON, 0);
    shape(c, starPts(41, 41, 12, 4, .35), WHITE, 0);
  }

  // 줄마다 편전이 지난 거리만큼 물살과 은하수를 펼친다.
  function pierce(c, t, e) {
    const skill = FXH3.gwonjun;
    for (let i = 0; i < (e.rows?.length || 0); i++) {
      const { a, hx, x0, off } = skill.row(e, i, t), y = e.rows[i] - 26;
      const len = (x0 - hx) * (1 - inC(off)), k = fade(t - a, 0, .72, .09) * (1 - off * off);
      if (len < 12 || k <= 0) continue;
      c.save(); c.translate(hx, y); c.globalAlpha *= k;
      const s = sprite('junSilver', 340, 44, silver);
      c.drawImage(s, 0, -58, len, 43);
      if (e.lv > 2) c.drawImage(sprite('junGalaxy', 472, 76, galaxy), 0, -36, len, 72);
      c.scale(1, -1); c.drawImage(s, 0, -54, len, 38);
      c.restore();
      if (e.lv > 2) stamp(c, sprite('junComet', 180, 82, comet), hx + 44, y, .94, 0, k);
    }
  }

  // 오방색 띠가 화살 다발 양옆으로 풀린다.
  function ribbon(c) {
    c.translate(80, 32);
    for (const f of [-1, 1]) {
      c.save(); c.scale(f, 1); c.rotate(.3);
      paint(c, 'M1 -9 Q18 -30 44 -18 Q60 -11 74 -25 L67 -3 L75 9 Q55 21 37 11 Q22 2 4 14Z', INK);
      for (const [i, col] of [BLUE, WHITE, GOLD, FLAG].entries()) {
        c.save(); c.translate(0, i * 6);
        paint(c, 'M2 -9 Q18 -30 44 -18 Q60 -11 74 -25 L70 -17 Q58 -5 44 -11 Q18 -23 2 -2Z', col, 0);
        c.restore();
      }
      c.restore();
    }
    shape(c, [[-19, -4],[0,-13],[19,-4],[15,9],[0,13],[-15,9]], FLAG, 2);
    shape(c, starPts(0, 0, 13, 4, .52), GOLD, 2);
  }

  // 구름배에서 나눠 주는 파란 깃의 화살 한 발이다.
  function arrow(c) {
    shape(c, [[10,8],[14,8],[14,58],[10,58]], WOOD3, 2.4);
    shape(c, [[4,4],[12,10],[20,4],[20,20],[12,26],[4,20]], BLUE, 2);
    shape(c, [[3,50],[12,54],[21,50],[12,71]], GOLD, 2);
  }

  // 금빛 돛 아래에 화살을 가득 실은 보급선을 그린다.
  function supplyBoat(c) {
    paint(c, 'M94 10 L180 12 L154 25 L178 34 L94 31Z', BLUE, 3);
    oval(c, 118, 21, 7, 7, GOLD);
    shape(c, [[91,8],[98,8],[98,114],[91,114]], WOOD2);
    oval(c, 94, 9, 6, 6, GOLD, 2);
    paint(c, 'M93 23 Q60 39 60 95 L21 89 Q21 58 93 23Z', WHITE);
    paint(c, 'M93 23 Q75 54 79 99 L25 89 Q53 84 58 57Z', SKY, 0);
    paint(c, 'M102 33 Q121 59 110 101 L53 93 Q47 45 102 33Z', GOLD);
    paint(c, 'M98 36 Q109 58 102 93 L55 87 Q54 53 98 36Z', LEMON, 0);
    paint(c, 'M66 57 L108 57 M56 74 L110 76', null, 1.6, AMBER);
    oval(c, 83, 68, 17, 17, FLAG, 2);
    shape(c, [[71,69],[83,54],[95,69],[87,67],[87,80],[79,80],[79,67]], WHITE, 0);
    const a = sprite('geolArrow', 24, 76, arrow);
    for (let i = 0; i < 5; i++) stamp(c, a, 128 + i * 11, 84 + abs(2 - i) * 4, .93, .15 * i);
    paint(c, 'M9 85 Q83 106 192 91 L175 124 Q97 147 43 123Z', WOOD, 4);
    paint(c, 'M16 91 Q95 114 188 96 L180 109 Q99 126 30 106Z', BLUE, 2);
    for (let i = 0; i < 6; i++) oval(c, 46 + i * 24, 104 + 6 * sin(i * .6), 4, 4, GOLD, 1.6);
    cloud(c, 57, 130, 25); cloud(c, 151, 128, 23); cloud(c, 104, 136, 24);
  }

  // 보급선에서 화살을 내리고 기존 다발이 내려앉을 때 매듭을 맨다.
  function supply(c, t, e) {
    const { x, y } = e.hero, units = e.units?.length ? e.units : [e.hero], n = units.length;
    const q = seg(t, .48, 1.28), a = fade(t, .48, 1.28, .13);
    if (e.lv > 2 && a) {
      const bx = cl(x - 258 - (e.calm ? 35 : 123) * q, 95, 865), by = max(96, y - 136 - 16 * sin(PI * q));
      stamp(c, sprite('geolSupply', 204, 166, supplyBoat), bx, by, .93, -.035, a);
      for (let i = 0; i < 5; i++) {
        const k = seg(t, .6 + .062 * i, 1 + .062 * i);
        if (!k || k === 1) continue;
        const u = units[i % n], dx = u.x - bx, dy = u.y - min(u.h || 80, 120) - by;
        stamp(c, sprite('geolArrow', 24, 76, arrow), bx + dx * k, by + 54 * (1 - k) + dy * k - 26 * sin(PI * k),
          .71, atan2(-dx, dy - 54 - 26 * PI * cos(PI * k)), a * sin(PI * k));
      }
    }
    for (let i = 0; i < n; i++) {
      const u = units[i], d = t - .9 - i * min(.07, .4 / n), h = min(u.h || 80, 120);
      const k = h / 90 * Math.sqrt(e.lv > 2 ? 1.32 : 1.15), s = back(seg(d, 0, .15)) * (1 - inC(seg(t, 1.66, 1.88)));
      if (s > 0) stamp(c, sprite('geolRibbon', 160, 64, ribbon), u.x, u.y - h - 24 * k, .98 * k * s,
        e.calm ? 0 : .07 * sin(d * 10));
    }
  }

  // 청사초롱의 푸른 윗단, 붉은 비단과 금빛 술을 그린다.
  function lantern(c) {
    oval(c, 43, 48, 42, 42, 'rgba(255,187,33,.24)');
    oval(c, 43, 48, 33, 34, 'rgba(255,238,103,.46)');
    paint(c, 'M30 26 L43 8 L56 26', null, 2);
    shape(c, [[43,61],[51,92],[43,87],[35,92]], GOLD, 2);
    oval(c, 43, 76, 5, 6, FLAG, 2);
    paint(c, 'M27 25 L59 25 Q68 44 59 68 L27 68 Q18 44 27 25Z', WINE);
    oval(c, 43, 49, 16, 21, FLAG);
    oval(c, 43, 50, 11, 15, FIRE);
    shape(c, starPts(43, 51, 13, 4, .5, 0, 1.2), LEMON, 0);
    paint(c, 'M26 26 L60 26 L63 38 Q43 34 23 38Z', BLUE, 2);
    paint(c, 'M28 23 H58 M28 68 H58', null, 4);
    paint(c, 'M28 23 H58 M28 68 H58', null, 2, GOLD);
  }

  // 소환되는 판옥선마다 뱃머리에서 초롱이 한 개씩 떠오른다.
  function lights(c, t, e) {
    for (let i = 0; i < (e.spots?.length || 0); i++) {
      const [x, y] = e.spots[i], d = t - FXH3.jeonggeol.at(i);
      const k = back(seg(d, -.26, .04)) * (1 - inC(seg(t, 2, 2.35)));
      if (k <= 0) continue;
      const tilt = e.calm ? 0 : .12 * sin(d * 6 + i);
      stamp(c, sprite('geolLantern', 86, 98, lantern), x - 50 + tilt * 34, y - 41 - 58 * outC(seg(d, -.26, .48)), .8 * k, tilt);
    }
  }

  // 안개 속 판옥선은 층진 갑판과 기와지붕, 고물의 큰 깃발로 구분한다.
  function flagship(c) {
    paint(c, 'M239 12 Q260 18 311 9 L293 26 L318 41 Q269 50 239 41Z', NAVY);
    oval(c, 265, 29, 10, 10, GOLD);
    paint(c, 'M238 9 V114 M57 52 V116 M208 36 V112', null, 4);
    paint(c, 'M238 9 V114 M57 52 V116 M208 36 V112', null, 1.5, GOLD);
    paint(c, 'M57 54 L16 45 L26 61 L10 69 L57 77Z', FLAG);
    paint(c, 'M100 57 H194 V109 H100Z', NAVY);
    for (let i = 0; i < 5; i++) shape(c, [[109+i*17,67],[119+i*17,67],[119+i*17,86],[109+i*17,86]], LEMON, 2);
    paint(c, 'M75 48 Q99 54 127 28 L164 28 Q188 52 216 48 Q202 64 146 62 Q87 64 75 48Z', INK);
    paint(c, 'M76 48 Q146 67 215 48 M123 28 L169 28', null, 2, SKY);
    paint(c, 'M33 86 Q161 103 274 84 L272 117 L37 116Z', BLUE);
    for (let i = 0; i < 10; i++) oval(c, 48 + i * 23, 98 + 6 * sin(i * .36), 5, 5, INK, 1);
    paint(c, 'M7 97 Q127 132 305 98 L270 154 Q166 187 51 151Z', INK, 4);
    paint(c, 'M12 100 Q132 133 300 101 L291 115 Q122 146 23 115Z', JADE, 0);
    paint(c, 'M8 97 Q125 133 304 98 M35 130 Q120 154 283 130', null, 2, GOLD);
    for (let i = 0; i < 7; i++) {
      const x = 68 + 29 * i;
      paint(c, 'M' + x + ' 134 l22 39', null, 4);
      paint(c, 'M' + x + ' 134 l22 39', null, 1.6, SKY);
    }
  }

  // 소환 지점 뒤에서 안개가 양쪽으로 갈라지며 큰 배가 떠오른다.
  function fleet(c, t, e) {
    const a = fade(t, .54, 1.34, .17);
    if (e.lv < 3 || !a) return;
    const { x, y } = e.hero, q = outC(seg(t, .54, 1.14)), bx = cl(x - 322, 161, 799);
    const by = max(106, y - 109 + (e.calm ? 16 : 64) * (1 - q));
    stamp(c, sprite('geolFlagship', 324, 182, flagship), bx, by, .85 + .12 * q, 0, a * .9);
    const mist = sprite('geolMist', 128, 84, seaMist);
    for (const f of [-1, 1]) {
      stamp(c, mist, bx + f * (30 + 98 * q), by + 57, .96, 0, a, f);
      stamp(c, mist, bx + f * 46 * q, by + 73, .84, 0, a, f);
    }
  }

  // 물안개 구름 두 겹을 그린다.
  function seaMist(c) {
    cloud(c, 65, 39, 32); cloud(c, 31, 51, 19);
  }

  return { jeongun1: { over: charge }, jeongun: { over: volley },
    gwonjun1: { over: aim }, gwonjun: { over: pierce },
    jeonggeol1: { over: supply }, jeonggeol: { under: fleet, over: lights } };
})());
