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

  // 세 영물의 바깥쪽에 남색 선과 금테를 겹쳐 그린다.
  function unGold(c, path, col) {
    paint(c, path, null, 7);
    paint(c, path, null, 5, GOLD);
    paint(c, path, col, 2);
  }

  // 도깨비 기와의 뿔, 눈썹과 송곳니를 좌우로 맞춰 그린다.
  function mask(c) {
    c.translate(102, 89);
    unGold(c, 'M0 -75 Q10 -49 33 -64 L29 -44 Q55 -64 84 -53 L71 -41 Q104 -19 78 5 L95 2 Q87 45 48 48 Q28 52 0 78 Q-28 52 -48 48 Q-87 45 -95 2 L-78 5 Q-104 -19 -71 -41 L-84 -53 Q-55 -64 -29 -44 L-33 -64 Q-10 -49 0 -75Z', AQUA);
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

  // 정운과 권준이 두 번 이상 치는 자리에 물결을 남긴다.
  function unRipple(c, x, y, k, rx, ry, col) {
    if (k < 0 || k >= 1) return;
    const q = .3 + .7 * outC(k);
    c.save(); c.globalAlpha *= 1 - inC(k);
    oval(c, x, y, rx * q, ry * q, col + '42');
    RANKKIT.ring(c, x, y, rx * q, ry * q, 7 - 5 * k, col);
    RANKKIT.ring(c, x, y, rx * q * .76, ry * q * .76, 3, WHITE);
    c.restore();
  }

  // 닿는 순간 짧게 번쩍인 뒤 양옆으로 별 조각을 튀긴다.
  function unImpact(c, x, y, k, r, col, calm) {
    if (k < 0 || k >= 1) return;
    const q = outC(k), flash = r * (1 - seg(k, .13, .46));
    if (flash > 1) {
      shape(c, starPts(x, y, flash, 6, .51, .24), col, 3);
      shape(c, starPts(x, y, flash * .7, 4, .38), WHITE, 0);
    }
    for (let i = 0; i < (calm ? 3 : 7); i++) {
      const dx = (i % 2 ? 1 : -1) * (.48 + R(i) * 1.2) * q * (calm ? .6 : 1);
      const dy = (.35 + R(i + 17)) * sin(k * PI) * (calm ? .48 : 1.12);
      const s = r * (.16 + .14 * R(i + 8)) * sin(k * PI);
      if (s > 1) shape(c, starPts(x + dx * r, y - dy * r, s, 4, .4, i + (calm ? 0 : q)), i % 2 ? WHITE : col, 2);
    }
  }

  // 두 끝내기의 머리 위치를 전투 규칙과 같은 속도로 옮긴다.
  function unRush(t, e, ram) {
    const { end, run } = e.step, d = t - end;
    const [x, y] = ram ? e.endAt || [e.hero.x, e.from[1]] : e.from;
    const start = x + e.WX * (ram ? .5 : 1), stop = ram ? max(e.x0, x - 10 * e.WX) : e.x0;
    return { x: mix(start, stop, cl(d / run)), y, start, stop, d, run };
  }

  // 지나간 물 위에 금테를 두르고 앞에서부터 차례로 불씨를 터뜨린다.
  function unWake(c, t, e, ram) {
    if (e.lv < 3 || t < e.step.end || (ram && !e.endAt)) return;
    const { x, y, start, stop, d, run } = unRush(t, e, ram);
    const reach = ram ? e.half * e.wide + e.TZ : (e.y1 - e.y0) / 2;
    const h = min(reach, 14 + (start - x) * .31), cy = ram ? y : mix(y, (e.y0 + e.y1) / 2, cl(d / run));
    c.save(); c.globalAlpha *= 1 - seg(d, run, run + .33);
    if (start > x) {
      oval(c, (x + start) / 2, cy, (start - x) / 2, h, '#FFC42E42');
      RANKKIT.ring(c, (x + start) / 2, cy, (start - x) / 2, h, 5, GOLD);
    }
    for (let i = 0; i <= 8; i++) {
      const k = (d - run * i / 8) / .36;
      if (k < 0 || k >= 1) continue;
      const px = mix(start, stop, i / 8), py = cy + (i % 2 ? 1 : -1) * h * .63;
      unRipple(c, px, py, k, 58, 21, GOLD);
      stamp(c, flame(ram), px + 10, py - 26, .56 * sin(PI * k), -1.18);
    }
    for (const foe of e.foes) {
      if (foe.x < x - .6 * e.WX || foe.x > start + e.WX || (ram && abs(foe.y - y) > reach)) continue;
      const k = (d - run * cl((start - foe.x) / max(1, start - stop))) / .28;
      unRipple(c, foe.x, foe.y, k, 42, 18, GOLD);
    }
    c.restore();
  }

  // 방패가 다시 부딪히는 곳과 도깨비가 달린 길을 밝힌다.
  function chargeWater(c, t, e) {
    if (!e.step) return;
    const { echo, run2 } = e.step, d = t - echo - run2;
    unRipple(c, e.hero.x - 1.2 * e.WX, e.from[1], d / .48, e.rx, e.ry, MINT);
    unWake(c, t, e, true);
  }

  // 방패에 붙은 불이 두 번째 돌진에서 터지고 도깨비가 뛰쳐나간다.
  function charge(c, t, e) {
    if (!e.step) return;
    const { echo, run2, end } = e.step, { x, y, h } = e.hero, S = e.size, T = e.calm ? 0 : t;
    const a = fade(t, .2, 1.09), cy = y - h * .42;
    if (a) {
      const sx = x - 44 * S + 14 * (1 - seg(t, .3, .4)) - 14 * S * outC(seg(t, .9, .97));
      for (const f of [-1, 1]) stamp(c, flame(true), sx + 28, cy + f * 39 * S, .52 * S * a, f * .22);
    }
    const b = t - echo - run2, px = x - 1.2 * e.WX, py = e.from[1] - 29;
    const blaze = fade(t, echo - .16, echo + run2 + .24);
    if (blaze) {
      for (const f of [-1, 0, 1]) {
        const s = blaze * (.81 - abs(f) * .15 + .06 * sin(25 * T));
        stamp(c, flame(true), px - 14 + s * 46, py + f * 34, s, f * .29);
      }
      RANKKIT.ring(c, px - 14, py, 17 * blaze, 52 * blaze, 7, MINT);
    }
    if (b >= 0 && b < .46) {
      for (let i = -1; i <= 1; i++) stamp(c, flame(true), px + i * 42, py - 18, (.87 - .2 * abs(i)) * sin(PI * b / .46), -PI / 2 + i * .52);
      unImpact(c, px, py, b / .46, 49 * S, MINT, e.calm);
    }
    if (e.lv < 3 || t < end - .23) return;
    const { x: head, y: water, d, run, stop } = unRush(t, e, true);
    const alpha = fade(d, -.23, run + .22, .15), s = .91 * io(seg(d, -.23, 0));
    const my = water - 62 - (e.calm ? 0 : 46 * (1 - seg(d, -.14, 0)) + 5 * sin(23 * d));
    for (const i of [-1, 0, 1]) stamp(c, flame(i !== 0), head + 91, my + i * 46, 1.14 * s, i * .24, alpha);
    if (d >= 0) unImpact(c, head - 75, water - 22, .24 + .33 * cl(d / run), 40 * alpha, GOLD, e.calm);
    stamp(c, sprite('unMask', 204, 176, mask), head, my, s, -.16, alpha);
    unImpact(c, stop, water - 26, (d - run) / .34, 68, GOLD, e.calm);
  }

  // 포연이 말려 올라가며 뿔과 수염이 난 용이 된다.
  function dragon(c) {
    paint(c, 'M114 54 Q157 3 208 43 C256 91 238 114 311 115 Q246 151 209 95 Q181 54 123 107Z', '#789BD9', 4);
    paint(c, 'M120 58 Q179 2 216 66 Q251 126 292 119 Q244 136 206 80 Q174 39 127 90Z', FOAM, 0);
    for (const [x, y, r] of [[268,113,21],[222,81,28],[181,48,31],[148,68,28]]) cloud(c, x, y, r);
    unGold(c, 'M70 54 L99 13 L97 30 L146 7 L134 28 L177 20 L140 53 L165 55 L119 90Z', AQUA);
    paint(c, 'M85 51 Q109 38 119 11 L124 26 L159 10 Q140 41 103 52Z', GOLD);
    unGold(c, 'M24 71 Q18 55 50 58 Q70 27 105 45 L134 40 L115 61 L142 69 L110 79 L129 94 L93 97 Q73 119 32 112 L24 102 L66 90 L24 88Z', WHITE);
    paint(c, 'M23 83 L82 79 L64 103 L27 106 L52 95Z', WINE);
    shape(c, [[32,82],[49,81],[36,98]], LEMON, 2);
    paint(c, 'M110 57 L128 41 L123 58 L135 55 L112 72Z', FLAG, 2);
    oval(c, 73, 62, 14, 13, GOLD, 3); oval(c, 69, 63, 6, 9, INK);
    paint(c, 'M52 50 Q77 52 102 23 Q98 56 58 60Z', NAVY, 2);
    oval(c, 32, 72, 17, 12, SKY, 3); oval(c, 25, 70, 5, 4, INK);
    paint(c, 'M41 72 Q7 55 11 37 Q14 24 29 32 M59 79 Q113 69 98 114 Q92 133 68 129', null, 4, INK);
    paint(c, 'M41 72 Q7 55 11 37 Q14 24 29 32 M59 79 Q113 69 98 114 Q92 133 68 129', null, 2, GOLD);
  }

  // 뒷줄 총통에 붉은 받침과 금빛 마디를 두른다.
  function unCannon(c) {
    paint(c, 'M18 25 L59 20 L76 37 L17 37Z', WINE);
    paint(c, 'M6 8 L66 8 Q79 17 66 26 L6 26Z', NAVY);
    paint(c, 'M8 10 H65 L69 14 H8Z', AQUA, 0);
    for (const x of [8, 27, 49, 62]) {
      c.fillStyle = GOLD; c.fillRect(x, 6, 6, 22);
      c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, 6, 6, 22);
    }
    oval(c, 8, 17, 6, 12, GOLD, 3); oval(c, 7, 17, 4, 8, INK);
  }

  // 두 번째 포탄이 닿은 순서로 물결을 남긴다.
  function volleyWater(c, t, e) {
    if (!e.step) return;
    const { echo, gap } = e.step;
    for (const [i, [x, y]] of (e.spots2 || []).entries()) {
      const d = t - echo - gap * i;
      if (d < 0 && d > -.26) RANKKIT.ring(c, x, y, e.rx * .6, e.ry * .6, 4, FIRE);
      unRipple(c, x, y, d / .45, e.rx, e.ry, GOLD);
    }
    unWake(c, t, e, false);
  }

  // 포탄이 포물선을 그리는 동안 불꼬리를 진행 방향 뒤에 붙인다.
  function unShot(c, mx, my, x, y, k, size, high) {
    const h = (high ? 105 : 70) + .16 * abs(mx - x);
    const px = mix(mx, x, k), py = mix(my, y - 14, k) - sin(PI * k) * h;
    const rot = atan2(my - y + 14 + PI * h * cos(PI * k), mx - x);
    const s = (high ? .68 : .4) * size * outC(seg(k, 0, .42));
    stamp(c, flame(false), px + 63 * s * cos(rot), py + 63 * s * sin(rot), s, rot);
    oval(c, px, py, 11 * size, 11 * size, high ? FLAG : FIRE, 3);
    oval(c, px - 3, py - 3, 6 * size, 6 * size, high ? GOLD : LEMON);
  }

  // 뒷줄에서 불포탄을 쏘고 포연에서 태어난 용이 왼쪽 끝까지 훑는다.
  function volley(c, t, e) {
    if (!e.step || t < .47) return;
    const skill = FXH3.jeongun, { echo, gap, end } = e.step, { x, y, h } = e.hero;
    if (e.spots?.length && t < skill.at(e.spots.length - 1)) {
      const guns = skill.guns(e, t);
      for (const [i, [px, py]] of e.spots.entries()) {
        const k = 1 + (t - skill.at(i)) / .28;
        if (k > 0 && k < 1) unShot(c, ...skill.mouth(guns[i]), px, py, k, e.size, false);
      }
    }
    const spots = e.spots2 || [];
    for (const [i, [px, py]] of spots.entries()) {
      const d = t - echo - gap * i, k = 1 + d / .26, u = i - (spots.length - 1) / 2;
      const mx = x + 39 * u - 36, my = y - h - 26 - 10 * cos(u);
      const a = fade(t, echo - .35, echo + gap * (spots.length - 1) + .12, .085);
      const recoil = e.calm || k < 0 ? 0 : 14 * (1 - seg(k, 0, .62));
      if (a) stamp(c, sprite('unCannon', 82, 42, unCannon), mx + 24 + recoil, my + 15, .83, .44, a);
      if (k >= 0 && k < 1) {
        unShot(c, mx, my, px, py, k, e.size, true);
        if (k < .55) cloud(c, mx - 13, my - 18 * k, 17 * sin(PI * k / .55));
      }
      if (d >= 0 && d < .39) {
        const q = d / .39;
        stamp(c, flame(false), px, py - 43, .76 * (1 - inC(q)), -PI / 2 + .15 * sin(i));
        unImpact(c, px, py - 30, q, 38 * e.size, GOLD, e.calm);
      }
    }
    if (e.lv < 3 || t < end - .16) return;
    const { x: head, y: water, d, run, stop } = unRush(t, e, false);
    const alpha = fade(d, -.16, run + .09, .09), s = 1.07 * io(seg(d, -.16, 0));
    const my = water - 37 - (e.calm ? 0 : 16 * sin(d * 13) + 42 * (1 - seg(d, -.16, 0)));
    stamp(c, sprite('unDragon', 320, 148, dragon), head + 132 * s, my - 12 * s, s, 0, alpha);
    stamp(c, flame(false), head - 23, my + 17, .62 * s, -.46, alpha, -1);
    if (d >= 0) unImpact(c, head, my + 23, .3 + .22 * cl(d / run), 33 * alpha, GOLD, e.calm);
    unImpact(c, stop, water - 20, (d - run) / .33, 75, FIRE, e.calm);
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
    unGold(c, 'M116 88 L217 65 L201 87 L224 90 L203 102 L215 111 L125 117Z', PUR);
    paint(c, 'M110 93 L204 74 L179 91 L204 94 L178 101 L192 108 L126 106Z', LILAC, 0);
    paint(c, 'M24 91 Q45 58 98 78 Q142 72 176 102 Q131 146 56 127 L38 131 L32 112Z', WHITE, 4);
    paint(c, 'M71 123 Q124 125 165 99 Q121 133 88 128Z', LILAC, 0);
    unGold(c, 'M54 79 Q58 30 95 19 Q145 9 218 0 L183 22 L219 17 L181 42 L210 39 L157 62 L184 62 Q142 84 117 86 L135 95 L74 105Z', PLUM);
    paint(c, 'M66 71 Q73 28 105 24 L187 10 L146 30 L187 26 L143 47 L174 43 L126 65 L145 63 L94 90Z', PUR, 0);
    paint(c, 'M67 72 Q84 22 152 25 L107 39 L133 37 L90 60 L114 53 L77 85Z', MINT, 0);
    paint(c, 'M71 73 Q96 39 119 42 Q85 66 86 82Z', JADE, 0);
    paint(c, 'M133 32 L176 18 L149 35 L174 31 L143 44 L132 43Z', FLAG, 1.6);
    paint(c, 'M131 49 L159 44 L129 59 L140 57 L113 72Z', BLUE, 1.6);
    shape(c, starPts(106, 47, 12, 4, .42), GOLD, 2);
    paint(c, 'M14 103 Q14 62 65 62 L92 55 L81 71 L105 71 L87 90 L103 94 L66 99 L59 118 L46 101Z', PLUM, 4);
    paint(c, 'M14 90 Q32 95 71 76 Q57 110 27 105Z', GOLD, 2);
    oval(c, 37, 96, 7, 8, INK); oval(c, 35, 93, 2, 3, WHITE);
    paint(c, 'M25 103 Q-8 100 3 134 Q10 121 38 118Z', GOLD, 3);
    paint(c, 'M9 114 Q12 103 25 107Z', LEMON, 0);
    paint(c, 'M68 127 L54 143 L71 137 L72 150 L85 137 L95 141 L94 128Z', AMBER);
  }

  // 갈라진 화살의 자국과 매가 적을 떨어뜨린 물결을 그린다.
  function aimWater(c, t, e) {
    if (!e.step) return;
    const { echo, end } = e.step;
    for (const [x, y] of e.spots2 || []) unRipple(c, x, y, (t - echo) / .42, 49, 19, MINT);
    if (e.lv < 3 || !e.endAt) return;
    const [x, y] = e.endAt, d = t - end;
    if (d > -.28 && d < .45) RANKKIT.ring(c, x, y, 38, 14, 5, GOLD);
    unRipple(c, x, y, (d - .45) / .44, 2.4 * e.WX, 2.4 * e.TZ, GOLD);
  }

  // 화살촉은 적을 향하고 깃은 휘어진 빛줄기를 따라간다.
  function junSplit(c, e, k) {
    const [x, y] = e.target, spots = e.spots2;
    for (const [i, [px, py]] of spots.entries()) {
      const col = [MINT, GOLD, LILAC][i % 3], side = i - (spots.length - 1) / 2;
      const h = (abs(py - y) > 24 ? (py < y ? 1 : -1) : -side) * (e.calm ? 25 : 61);
      const bend = (abs(py - y) > 24 ? side : Math.sign(px - x) * .6) * (e.calm ? 20 : 48);
      const u = cl(k), dx = px - x, dy = py - y + 8, tail = cl(k - .48);
      const hx = x + u * dx + bend * sin(u * PI), hy = y - 34 + u * dy - h * sin(u * PI);
      const a = atan2(dy - PI * h * cos(u * PI), dx + PI * bend * cos(u * PI)), P = [];
      for (let j = 0; j <= 10; j++) {
        const v = mix(tail, u, j / 10);
        P.push([x + v * dx + bend * sin(v * PI), y - 34 + v * dy - h * sin(v * PI)]);
      }
      const s = e.size * (1 - seg(k, 1, 1.48));
      RANKKIT.brush(c, P, v => (1 + 6 * v) * s, { col, lite: WHITE, dry: 0, lw: 2 * s });
      if (k < 1) {
        c.save(); c.translate(hx, hy); c.rotate(a); c.scale(s, s);
        shape(c, [[-39,-2],[-13,-2],[-13,2],[-39,2]], col, 1.6);
        shape(c, [[-38,-5],[-52,-7],[-47,0],[-52,7],[-38,5],[-29,0]], col, 2);
        shape(c, [[-20,-9],[0,0],[-20,9],[-15,0]], WHITE, 2);
        c.restore();
      }
    }
  }

  // 한 발이 명중한 자리에서 화살이 갈라지고 매가 발톱으로 적을 낚아챈다.
  function aim(c, t, e) {
    if (!e.step) return;
    const { echo, end } = e.step, a = fade(t, .16, 1.03);
    if (a && e.target) {
      stamp(c, sprite('junTarget', 204, 200, target), e.target[0], e.target[1] - 34,
        .67 + .19 * (1 - seg(t, .2, .9)), e.calm ? 0 : 2 * outC(seg(t, .16, .96)), a);
    }
    if (e.target && t >= 1 && t < 1.28) {
      const q = (t - 1) / .28, r = 29 + 38 * outC(q);
      RANKKIT.ring(c, e.target[0], e.target[1] - 34, r, r, 7 * (1 - q), e.lv > 2 ? GOLD : MINT);
    }
    const k = 1 + (t - echo) / .35;
    if (e.spots2 && e.target && k > 0 && k < 1.48) junSplit(c, e, k);
    if (k >= 1) for (const [x, y] of e.spots2 || []) unImpact(c, x, y - 26, (t - echo) / .4, 37 * e.size, MINT, e.calm);
    if (e.lv < 3 || !e.endAt || t < end - .32) return;
    const [x, y] = e.endAt, d = t - end, lift = sin(PI * seg(d, 0, .45));
    const alpha = fade(d, -.32, .47, .14);
    if (alpha) {
      const dive = 1 - inC(seg(d, -.3, 0)), release = io(seg(d, .17, .47));
      const s = .86 + .1 * (1 - dive), angle = e.calm ? 0 : -.42 * (1 - dive) + .83 * outC(seg(d, 0, .32));
      const tx = x + (e.calm ? 54 : 159) * dive - 58 * release;
      const ty = y - 49 - (e.calm ? 63 : 118) * dive - 2.45 * e.TX * lift - (e.calm ? 48 : 116) * release;
      const bx = tx + s * (40 * cos(angle) + 69 * sin(angle)), by = ty + s * (40 * sin(angle) - 69 * cos(angle));
      stamp(c, sprite('junFalcon', 242, 168, falcon), bx, by, s, angle, alpha);
    }
    unImpact(c, x, y - 30 - 2.45 * e.TX * lift, d / .24, 41, GOLD, e.calm);
    const fall = (d - .45) / .44;
    if (fall >= 0 && fall < 1) {
      for (const f of [-1, 1]) {
        const u = outC(fall);
        cloud(c, x + f * (21 + 52 * u), y - 10 - 28 * u, 24 * sin(PI * fall), { flip: f < 0, shade: LILAC, line: PUR });
      }
      for (const f of [-1, 1]) {
        const a = f * (.42 + .62 * fall), size = sin(PI * fall);
        oval(c, x + f * 43 * size, y - 34 * size, 10 * size, 39 * size, GOLD, 2, a);
        oval(c, x + f * 43 * size, y - 34 * size, 5 * size, 33 * size, WHITE, 0, a);
      }
      unImpact(c, x, y - 22, fall, 64, GOLD, e.calm);
    }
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

  // ───────── 권준·정걸의 "한 번 더"와 끝내기가 함께 쓰는 그림
  // 아래쪽 가운데를 (x, y)에 세워 찍는다.
  function plant(c, o, x, y, sx, sy, al = 1, rot = 0) {
    if (al <= 0 || abs(sx) < .02 || sy < .02) return;
    c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(rot); c.scale(sx, sy); c.drawImage(o, -o.w / 2, 8 - o.h, o.w, o.h); c.restore();
  }
  // 화살촉이 (x, y)에 오고 (vx, vy) 쪽을 보게 찍는다. 그림 속 화살은 아래를 본다.
  function tipAt(c, o, x, y, vx, vy, s, tip, al = 1) {
    if (al <= 0) return;
    c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(atan2(-vx, vy)); c.scale(s, s); c.drawImage(o, -o.w / 2, -tip, o.w, o.h); c.restore();
  }
  // 솟는 기둥: water 물, gold 금빛 물, fire 불
  const JET = { water: [AQUA, SKY, WHITE], gold: [AMBER, GOLD, LEMON], fire: [FLAG, FIRE, LEMON] };
  function jet(kind) {
    return sprite('geolJet_' + kind, 124, 176, c => {
      const d = kind === 'fire' ? 'M60 4 Q86 40 82 68 Q95 56 95 38 Q119 84 109 128 Q100 164 61 166 Q20 164 12 126 Q4 90 28 52 Q30 76 42 80 Q38 36 60 4Z'
        : 'M18 160 Q14 114 5 94 Q27 102 35 128 Q33 72 25 46 Q49 66 53 110 Q54 42 62 8 Q74 46 72 108 Q80 64 100 42 Q92 76 88 128 Q98 102 118 92 Q106 118 104 160 Q60 172 18 160Z';
      JET[kind].forEach((col, i) => { const k = [1, .7, .38][i]; c.save(); c.translate(61, 164); c.scale(k, k); c.translate(-61, -164); paint(c, d, col, i ? 0 : 4); c.restore(); });
      if (kind !== 'fire') for (const [x, y, r] of [[20, 161, 10], [40, 165, 11], [62, 166, 12], [84, 165, 11], [104, 161, 10]]) { oval(c, x, y, r, r * .8, kind === 'gold' ? LEMON : FOAM, 2.5); }
    });
  }
  // 기둥이 확 솟았다가 가라앉는다. n은 닿은 뒤 지난 시간
  function burstUp(c, kind, x, y, n, D, z) {
    if (n <= 0 || n >= D) return;
    const s = back(min(1, n / .12)) * (1 - inC(seg(n, D * .5, D)));
    plant(c, jet(kind), x, y, z * (.85 + .15 * s), z * s);
  }
  // 닿는 순간의 별 모양 번쩍과 튀는 조각
  function strike(c, x, y, n, r, cols, seed, m = 5) {
    if (n > 0 && n < .12) { const g = r * (n < .04 ? .75 + 9 * n : 1.1 - (n - .04) * 6); shape(c, starPts(x, y, g, 7, .46, .3), cols[0], 3.5); shape(c, starPts(x, y, g * .58, 7, .46, .3), WHITE, 0); }
    if (n <= 0 || n >= .5) return;
    for (let i = 0; i < m; i++) {
      const [px, py] = RANKKIT.fly(x, y - 8, n, seed * 7 + i, r * 6, r * 6.5, 700);
      shape(c, starPts(px, py, r * .27 * (1 - n / .5) + 1, 4, .45, i + n * 5), cols[i % cols.length], 2.2);
    }
  }
  const OBANG = [GOLD, FLAG, BLUE, WHITE];
  // 끝내기 때 바다에 넓게 깔리는 금빛 구름무늬 자국
  function seaMark(c) {
    c.save(); c.translate(330, 110);
    for (const [rx, ry, w] of [[318, 98, 6], [286, 84, 2.5]]) { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, PI * 2); RANKKIT.ink(c, w + 5); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, PI * 2); RANKKIT.ink(c, w, GOLD); }
    for (let i = 0; i < 12; i++) { const a = i * PI / 6 + .26, x = cos(a) * 246, y = sin(a) * 64; c.beginPath(); RANKKIT.curl(c, x, y, 17, i % 2 ? 1 : -1, a, 1.3); RANKKIT.ink(c, 7); c.beginPath(); RANKKIT.curl(c, x, y, 17, i % 2 ? 1 : -1, a, 1.3); RANKKIT.ink(c, 3.5, i % 2 ? LEMON : GOLD); }
    c.restore();
  }
  function markAt(c, e, t, a, b) {
    const k = back(seg(t, a, a + .3)), al = 1 - inC(seg(t, b - .3, b)); if (k <= 0 || al <= 0) return;
    const x0 = e.x0 ?? 90, x1 = e.hero.x - 20, y = ((e.y0 ?? 170) + (e.y1 ?? 430)) / 2, w = max(200, x1 - x0 - 40) / 640;
    c.save(); c.globalAlpha *= .8 * al; c.translate((x0 + x1) / 2 + 20, y); c.scale(w * k, k * 1.12); const o = sprite('geolSeaMark', 660, 220, seaMark); c.drawImage(o, -330, -110, 660, 220); c.restore();
  }
  // 그림 둘레에 금빛 테두리를 두른다(한 번만 만든다).
  function gilded(key, w, h, draw) {
    return sprite(key, w + 16, h + 16, c => {
      const a = document.createElement('canvas'), k = 2; a.width = (w + 16) * k; a.height = (h + 16) * k;
      const p = a.getContext('2d'); p.scale(k, k); p.translate(8, 8); p.lineJoin = p.lineCap = 'round'; draw(p);
      const tint = col => { const b = document.createElement('canvas'); b.width = a.width; b.height = a.height; const q = b.getContext('2d'); q.drawImage(a, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, b.width, b.height); return b; };
      for (const [r, col] of [[6.5, INK], [4, GOLD]]) { const b = tint(col); for (let i = 0; i < 16; i++) c.drawImage(b, cos(i * PI / 8) * r, sin(i * PI / 8) * r, w + 16, h + 16); }
      c.drawImage(a, 0, 0, w + 16, h + 16);
    });
  }

  // ───────── 권준: 은빛 물살이 또 지나가고(2.05초) 북두칠성의 별 일곱이 떨어진다(2.7초부터)
  const junStep = e => e.step || { echo: 2.05, end: 2.7, gap: .08 };
  // 물살의 머리와 꼬리. 맞는 때에 적들 자리를 지난다.
  function junRun(e, i, t) {
    const S = junStep(e), { x0, L } = FXH3.gwonjun.row(e, i, t), hx = x0 - L * seg(t, S.echo - .13, S.echo + .07);
    return { x0, L, hx, tx: mix(x0, hx, seg(t, S.echo + .06, S.echo + .36) ** 2) };
  }
  // 하늘에 뜬 북두칠성. 별 하나하나가 spots2로 떨어진다.
  const DIPPER = [[-132, 30], [-84, 2], [-40, 8], [4, 22], [22, 62], [96, 56], [98, 12]];
  const dipAt = (e, i) => [cl(e.hero.x - 190, 190, 760) + DIPPER[i % 7][0] * 1.15, 66 + DIPPER[i % 7][1]];
  function pierceFloor(c, t, e) {
    const S = junStep(e), n = e.rows?.length || 0, W = e.half ? e.half * (e.wide || 1) : 26;
    if (t > S.echo - .13 && t < S.echo + .5) for (let i = 0; i < n; i++) { // 물살이 지난 자리에 빛나는 길
      const { hx, tx } = junRun(e, i, t), y = e.rows[i] + 4, l = tx - hx; if (l < 12) continue;
      const h = min(W, 24) * .72 * (1 - inC(seg(t, S.echo + .12, S.echo + .38)));
      oval(c, hx + l / 2, y, l / 2, h, BLUE, 3); oval(c, hx + l / 2, y, l / 2 * .96, h * .72, AQUA); oval(c, hx + l * .46, y, l / 2 * .82, h * .38, e.lv > 2 ? LEMON : FOAM);
    }
    if (e.lv < 3) return;
    markAt(c, e, t, S.end - .3, 3.85);
    if (t > S.end - .3) (e.spots2 || []).forEach(([x, y], i) => { // 떨어질 자리 표시와 별 모양 자국
      const d = t - S.end - S.gap * i; if (d < 0) { const k = seg(d, -.32, -.12); if (k > 0) RANKKIT.ring(c, x, y + 3, 34 * (1.5 - .5 * k), 13 * (1.5 - .5 * k), 4 * k, GOLD); return; }
      const g = back(seg(d, 0, .14)) * (1 - inC(seg(d, .45, .75))); if (g > .03) { shape(c, starPts(x, y + 4, 54 * g, 5, .52, -PI / 2, .42), GOLD, 3.5); shape(c, starPts(x, y + 4, 34 * g, 5, .52, -PI / 2, .42), LEMON, 0); }
      const q = seg(d, 0, .36); if (q > 0 && q < 1) RANKKIT.ring(c, x, y + 4, 84 * outC(q), 33 * outC(q), 8 * (1 - q), LEMON);
    });
  }
  function pierce(c, t, e) {
    const skill = FXH3.gwonjun, S = junStep(e), n = e.rows?.length || 0, T = e.calm ? 0 : t;
    for (let i = 0; i < n; i++) { // 처음 한 방: 화살 위로 은빛 물살 한 줄
      const { a, hx, x0, off } = skill.row(e, i, t), y = e.rows[i] - 26, len = (x0 - hx) * (1 - inC(off)), k = fade(t - a, 0, .6, .09) * (1 - off * off);
      if (len < 12 || k <= 0) continue;
      c.save(); c.translate(hx, y); c.globalAlpha *= k; c.drawImage(sprite('junSilver', 340, 44, silver), 0, -46, len, 34); c.restore();
      if (e.lv > 2) shape(c, starPts(hx - 6, y, 17 * k, 4, .36, T * 9), GOLD, 3);
    }
    if (t > S.echo - .13 && t < S.echo + .5) { // 한 번 더: 모든 길에 은빛 물살과 번개가 한꺼번에
      for (const i of [...Array(n).keys()].sort((p, q) => e.rows[p] - e.rows[q])) {
        const { hx, tx } = junRun(e, i, t), y = e.rows[i] - 20, l = tx - hx; if (l < 14) continue;
        const o = sprite('junSilver', 340, 44, silver);
        c.save(); c.translate(hx, y); c.drawImage(o, 0, -24, l, 34); c.scale(1, -1); c.drawImage(o, 0, -22, l, 30); c.restore();
        const z = [], m = max(3, Math.round(l / 46)), s = Math.floor(T * 22); for (let j = 0; j <= m; j++) z.push([hx + l * (j + (j % m ? .7 * (R(j + i * 5 + s) - .5) : 0)) / m, y + (j % m ? (j % 2 ? 1 : -1) * (3 + 14 * R(j + i * 9 + s * 5)) : 0)]);
        c.beginPath(); RANKKIT.line(c, z); RANKKIT.ink(c, 9); c.beginPath(); RANKKIT.line(c, z); RANKKIT.ink(c, 5, GOLD); c.beginPath(); RANKKIT.line(c, z); RANKKIT.ink(c, 2, WHITE);
        shape(c, [[hx - 28, y], [hx + 14, y - 16], [hx + 5, y], [hx + 14, y + 16]], e.lv > 2 ? GOLD : WHITE, 4); shape(c, [[hx - 19, y], [hx + 8, y - 8], [hx + 4, y]], LEMON, 0); // 은빛 화살촉
      }
    }
    const X0 = e.hero.x - 46; for (const f of e.foes || []) { // 물살에 맞은 적
      if (f.x > X0 || !e.rows?.some(r => abs(r - f.y) < (e.half || 26) * (e.wide || 1) + 8)) continue;
      const d = t - S.echo; burstUp(c, 'water', f.x + 4, f.y + 8, d, .42, .46); strike(c, f.x, f.y - 24, d, 27, [GOLD, SKY], f.x | 0, 3);
    }
    if (e.lv < 3 || t < S.end - .5) return;
    const show = seg(t, S.end - .5, S.end - .2), last = S.end + S.gap * 6, gone = 1 - inC(seg(t, last - .1, last + .25)); // 북두칠성
    if (gone > 0) {
      const mid = dipAt(e, 3); stamp(c, sprite('junGalaxy', 472, 76, galaxy), mid[0] + 10, mid[1] + 4, .72 * outC(show), -.06, .8 * gone);
      const P = DIPPER.map((_, i) => dipAt(e, i)), k = show * 6, L = P.slice(0, Math.floor(k) + 1); if (k < 6) { const j = Math.floor(k); L.push([mix(P[j][0], P[j + 1][0], k - j), mix(P[j][1], P[j + 1][1], k - j)]); }
      c.save(); c.globalAlpha *= gone; for (const [w, col] of [[7, INK], [3, LEMON]]) { c.beginPath(); RANKKIT.line(c, L); RANKKIT.ink(c, w, col); } c.restore();
    }
    const E = (e.spots2 || []).map((p, i) => [p[0], p[1], i, t - S.end - S.gap * i]);
    for (let i = 0; i < 7; i++) { const d = t - S.end - S.gap * i; if (d > -.27) continue; const [x, y] = dipAt(e, i), g = back(seg(show * 6, i - .4, i + .8)) * (d > -.36 ? 1 + .4 * seg(d, -.36, -.27) : 1); if (g > .05) { shape(c, starPts(x, y, 17 * g, 5, .5, -PI / 2), GOLD, 3.5); shape(c, starPts(x, y, 9 * g, 5, .5, -PI / 2), WHITE, 0); } }
    for (const [x, y, i, d] of E.sort((p, q) => p[1] - q[1])) {
      if (d > 0) { burstUp(c, 'gold', x, y + 8, d, .52, .56 + (i === 6 ? .12 : 0)); strike(c, x, y - 16, d, 40, OBANG, i + 3, 6); continue; }
      if (d < -.27) continue; const [ax, ay] = dipAt(e, i), k = seg(d, -.27, 0) ** 1.5, a = atan2(y - 14 - ay, x - ax), px = mix(ax, x, k), py = mix(ay, y - 14, k), s = .95;
      stamp(c, sprite('junComet', 180, 82, comet), px - 49 * s * cos(a), py - 49 * s * sin(a), s, a - PI);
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

  // 깃의 색이 다른 화살. 아래를 본다. 촉은 y = 71
  const shaft = i => sprite('geolShaft' + i, 24, 76, c => { arrow(c); shape(c, [[4,4],[12,10],[20,4],[20,20],[12,26],[4,20]], [BLUE, FLAG, GOLD][i], 2); });
  // 촉에 불이 붙은 화살. 촉은 y = 122
  const fireShaft = () => sprite('geolFireShaft', 52, 132, c => {
    c.save(); c.translate(14, 2); shape(c, [[10,8],[14,8],[14,92],[10,92]], WOOD3, 2.4); shape(c, [[4,4],[12,10],[20,4],[20,22],[12,28],[4,22]], FLAG, 2); c.restore();
    paint(c, 'M26 126 Q4 118 6 92 Q8 74 18 58 Q17 72 24 76 Q22 54 32 40 Q32 62 40 74 Q50 98 42 114 Q36 124 26 126Z', FLAG, 3);
    paint(c, 'M26 122 Q11 114 13 95 Q15 84 20 78 Q22 88 28 88 Q28 74 32 66 Q43 98 36 112 Q32 120 26 122Z', FIRE, 0); paint(c, 'M26 119 Q18 112 19 101 Q23 92 28 96 Q35 108 26 119Z', LEMON, 0);
  });
  const geol1Step = e => e.step || { echo: 1.3, gap: .08, end: 2.1, gap2: .2 };
  // 구름 돛배의 자리: 오른쪽 위에서 나타나 왼쪽으로 지나간다.
  function cloudBoat(t, e) {
    const S = geol1Step(e), q = seg(t, S.end - .4, S.end + .85), x1 = max(120, (e.x0 ?? 60) + 90);
    return { x: mix(e.hero.x - 30, x1, q), y: max(92, (e.y0 ?? 175) - 84) - 20 * inC(seg(q, .7, 1)) + (e.calm ? 0 : 4 * sin(t * 9)), k: outC(seg(t, S.end - .42, S.end - .2)), a: 1 - inC(seg(t, S.end + .55, S.end + .85)) };
  }
  // 화살비 한 차례가 떨어질 자리: 적마다 하나, 나머지는 싸움터에 고르게
  function rainAt(e, v) {
    const F = (e.foes || []).slice(0, 7), x0 = (e.x0 ?? 90) + 40, x1 = max(x0 + 120, e.hero.x - 90), y0 = (e.y0 ?? 175) + 8, y1 = (e.y1 ?? 430) - 8, L = F.map((f, i) => [f.x + (R(i + v * 9) - .5) * 26, f.y + 4, 1]);
    for (let i = 0; i < 9; i++) L.push([mix(x0, x1, (i + .2 + .6 * R(i + v * 13)) / 9), mix(y0, y1, ((i * 5 + v * 3) % 9 + R(i + v * 7)) / 9.5), 0]);
    return L;
  }
  function supplyFloor(c, t, e) {
    const S = geol1Step(e);
    if (t < S.end + .4) (e.spots2 || []).forEach(([x, y], i) => { // 불화살이 꽂혀 타는 바다
      const d = t - S.echo - S.gap * i; if (d < 0) { const k = seg(d, -.3, -.1); if (k > 0) RANKKIT.ring(c, x, y + 3, 26 * (1.5 - .5 * k), 10 * (1.5 - .5 * k), 4 * k, FIRE); return; }
      const g = back(seg(d, 0, .14)) * (1 - inC(seg(d, .5, .8))); oval(c, x, y + 4, 44 * g, 17 * g, FIRE, g > .1 ? 3.5 : 0); oval(c, x, y + 4, 29 * g, 10 * g, GOLD);
      const q = seg(d, 0, .34); if (q > 0 && q < 1) RANKKIT.ring(c, x, y + 4, 70 * outC(q), 27 * outC(q), 7 * (1 - q), LEMON);
    });
    if (e.lv < 3 || t < S.end - .3) return;
    markAt(c, e, t, S.end - .3, 3.15);
    const B = cloudBoat(t, e); if (B.a > 0) oval(c, B.x, ((e.y0 ?? 175) + (e.y1 ?? 430)) / 2 - 40, 78 * B.k, 15 * B.k, 'rgba(26,33,64,.28)');
    for (let v = 0; v < 3; v++) { const q = seg(t, S.end + S.gap2 * v, S.end + S.gap2 * v + .34); if (q > 0 && q < 1) for (const [x, y] of rainAt(e, v)) RANKKIT.ring(c, x, y + 2, 34 * outC(q), 13 * outC(q), 5 * (1 - q), v > 1 ? GOLD : FOAM); }
  }
  // 불화살이 우리 배에서 날아가고(1.3초부터), 구름 돛배가 화살비를 세 번 뿌린다(2.1, 2.3, 2.5초).
  function supply(c, t, e) {
    const S = geol1Step(e), units = e.units?.length ? e.units : [e.hero], n = units.length;
    for (let i = 0; i < n; i++) { // 다발에 매는 오방색 매듭
      const u = units[i], d = t - .9 - i * min(.07, .4 / n), h = min(u.h || 80, 120), k = h / 90 * .82, s = back(seg(d, 0, .15)) * (1 - inC(seg(t, 1.66, 1.88)));
      if (s > 0) stamp(c, sprite('geolRibbon', 160, 64, ribbon), u.x, u.y - h - 20 * k, k * s, e.calm ? 0 : .07 * sin(d * 10));
    }
    const E = (e.spots2 || []).map((p, i) => [p[0], p[1], i, t - S.echo - S.gap * i]);
    if (t < S.end + .5) for (const [x, y, i, d] of E.sort((p, q) => p[1] - q[1])) {
      if (d < -.34 || d > .8) continue; const u = units[i % n], ax = u.x - 10, ay = u.y - min(u.h || 80, 120) * .9;
      if (d < 0) { const k = 1 + d / .34, H = 96; tipAt(c, fireShaft(), mix(ax, x, k), mix(ay, y - 4, k) - sin(PI * k) * H, x - ax, y - 4 - ay - PI * H * cos(PI * k), .82 * e.size / 1.15, 122); continue; }
      const z = 1 - inC(seg(d, .5, .8)), w = e.calm ? 1 : 1 + .1 * sin(t * 30 + i * 2); tipAt(c, shaft(1), x + 2, y + 6, -.3, 1, .72 * z, 64, z);
      plant(c, jet('fire'), x, y + 8, .4 * back(seg(d, 0, .13)) * z, .46 * w * back(seg(d, 0, .13)) * z); strike(c, x, y - 18, d, 34, [LEMON, FIRE, GOLD], i + 11, 5);
    }
    if (e.lv < 3 || t < S.end - .42) return;
    const B = cloudBoat(t, e);
    if (B.a > 0) { // 돛배 뒤로 흐르는 오방색 띠와 돛배
      [BLUE, WHITE, GOLD, FLAG].forEach((col, j) => { const P = []; for (let i = 0; i < 12; i++) { const u = i / 11; P.push([B.x + 70 + (150 - 14 * j) * u * B.k, B.y + 14 + j * 9 - 34 * u * u + (e.calm ? 0 : 7 * u * sin(t * 10 - u * 6))]); } c.save(); c.globalAlpha *= B.a; RANKKIT.brush(c, P, u => 7 * (1 - u * .8), { col, dry: 0, lw: 2.6 }); c.restore(); });
      const kick = [0, 1, 2].reduce((s, v) => s + max(0, 1 - abs(t - S.end - S.gap2 * v + .17) / .07), 0);
      stamp(c, gilded('geolSupplyGold', 204, 166, supplyBoat), B.x, B.y - 6 * kick, .86 * back(seg(t, S.end - .42, S.end - .18)), -.04 - .05 * kick, B.a);
    }
    for (let v = 0; v < 3; v++) {
      const at = S.end + S.gap2 * v, d = t - at; if (d < -.2 || d > .72) continue; const O = cloudBoat(at - .18, e), L = rainAt(e, v).sort((p, q) => p[1] - q[1]);
      L.forEach(([x, y, hit], i) => {
        const j = (R(i + v * 5) - .5) * .05, k = seg(d, -.19 + j, min(0, j)), ax = O.x + (R(i + 40) - .5) * 90, ay = O.y + 40, vx = x - ax, vy = y - ay;
        if (k < 1) { if (k <= 0) return; const l = Math.hypot(vx, vy) || 1, px = mix(ax, x, k), py = mix(ay, y, k), m = min(70, l * k), ux = vx / l, uy = vy / l; shape(c, [[px, py], [px - ux * m - uy * 4, py - uy * m + ux * 4], [px - ux * m + uy * 4, py - uy * m - ux * 4]], [SKY, FIRE, LEMON][v], 2.2); tipAt(c, shaft(v), px, py, vx, vy, .98, 71); return; }
        const z = 1 - inC(seg(d, .4, .7)); if (z > 0) tipAt(c, shaft(v), x, y + 6, vx * .4, vy, .82 * z, 62); // 물에 꽂힌 화살
        if (hit) { strike(c, x, y - 22, d, 33, [GOLD, [SKY, FIRE, WHITE][v]], i + v * 9, 4); burstUp(c, v > 1 ? 'gold' : 'water', x, y + 6, d, .36, .4); } else burstUp(c, v > 1 ? 'gold' : 'water', x, y + 5, d, .3, .24);
      });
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


  const geolStep = e => e.step || { echo: 1.6, end: 2.35, gap: .08 };
  // 뱃머리에서 왼쪽으로 말려 달려가는 물마루
  const surf = () => sprite('geolSurf', 176, 126, c => {
    paint(c, 'M6 64 Q2 22 46 10 Q98 0 126 46 Q142 78 170 116 L28 118 Q62 106 64 82 Q62 60 42 60 Q26 62 27 78 Q10 80 6 64Z', AQUA, 4);
    paint(c, 'M60 116 Q90 92 78 54 Q100 62 112 84 Q126 104 150 116Z', BLUE, 0); paint(c, 'M10 58 Q12 26 48 18 Q92 12 116 46 Q82 28 56 36 Q28 44 10 58Z', FOAM, 0);
    for (const [x, y, r] of [[12, 74, 9], [24, 86, 7], [8, 54, 9], [22, 30, 9], [44, 12, 9], [70, 8, 7], [30, 116, 9], [52, 118, 8]]) oval(c, x, y, r, r, WHITE, 2.4);
  });
  // 큰 판옥선은 병사들 뒤에서 솟았다가 다 쏘고 물안개로 사라진다.
  function giant(t, e) {
    const S = geolStep(e), up = back(seg(t, S.end - .55, S.end - .25)), off = inC(seg(t, S.end + .85, S.end + 1.2)), f = (t - S.end + .3) / S.gap, kick = f > 0 && f < 9 && !e.calm ? 5 * (1 - f % 1) : 0;
    return { x: cl(e.hero.x - 150, 175, 760) + kick, y: (e.y0 ?? 180) - 46 + 60 * (1 - up) + 24 * off, s: .92 * (.6 + .4 * up), a: min(1, seg(t, S.end - .55, S.end - .4)) * (1 - off) };
  }
  const port = (g, i) => [g.x + (46 + 25 * i - 162) * g.s, g.y + (103 - 91) * g.s];
  function fleet(c, t, e) {
    const S = geolStep(e), d = t - S.echo;
    if (d > -.1 && d < .6) for (const [x, y] of e.spots || []) for (let j = 0; j < 2; j++) { const q = seg(d, j * .08, .4 + j * .1); if (q > 0 && q < 1) RANKKIT.ring(c, x - 20 - 60 * q, y + 6, 128 * outC(q), 48 * outC(q), 10 * (1 - q), j ? GOLD : FOAM); }
    if (e.lv < 3 || t < S.end - .55) return;
    markAt(c, e, t, S.end - .3, 3.5);
    const g = giant(t, e), mist = sprite('geolMist', 128, 84, seaMist);
    if (g.a > 0) {
      stamp(c, gilded('geolGiant', 324, 182, flagship), g.x, g.y, g.s, 0, g.a);
      for (const [u, v, s] of [[-118, 66, .8], [-52, 76, .9], [26, 78, .94], [98, 68, .84]]) stamp(c, mist, g.x + u, g.y + v, s * (e.calm ? 1 : 1 + .05 * sin(t * 8 + u)), 0, g.a, u < 0 ? -1 : 1);
    }
    if (t > S.end - .3) (e.spots2 || []).forEach(([x, y], i) => { // 떨어질 자리와 불붙은 바다
      const n = t - S.end - S.gap * i; if (n < 0) { const k = seg(n, -.3, -.1); if (k > 0) RANKKIT.ring(c, x, y + 3, 32 * (1.5 - .5 * k), 12 * (1.5 - .5 * k), 4 * k, FIRE); return; }
      const r = back(seg(n, 0, .14)) * (1 - inC(seg(n, .4, .65))); oval(c, x, y + 4, 54 * r, 20 * r, FIRE, r > .1 ? 3.5 : 0); oval(c, x, y + 4, 37 * r, 13 * r, GOLD);
      const q = seg(n, 0, .36); if (q > 0 && q < 1) RANKKIT.ring(c, x, y + 4, 88 * outC(q), 34 * outC(q), 8 * (1 - q), LEMON);
    });
  }
  // 초롱, 1.6초의 물보라 밀치기, 큰 판옥선의 여덟 발
  function lights(c, t, e) {
    const S = geolStep(e), spots = e.spots || [], d = t - S.echo;
    for (let i = 0; i < spots.length; i++) {
      const [x, y] = spots[i], q = t - FXH3.jeonggeol.at(i), k = back(seg(q, -.2, .06)) * (1 - inC(seg(t, S.echo - .15, S.echo + .1)));
      if (k <= 0) continue; const tilt = e.calm ? 0 : .12 * sin(q * 6 + i);
      stamp(c, sprite('geolLantern', 86, 98, lantern), x - 44 + tilt * 30, y - 38 - 44 * outC(seg(q, -.2, .4)), .58 * k, tilt);
    }
    if (d > -.12 && d < .62) {
      for (const [x, y] of spots.slice().sort((p, q) => p[1] - q[1])) { // 뱃머리 불꽃과 함께 물마루가 달려간다
        const go = outC(seg(d, -.12, .46)), s = back(seg(d, -.12, .06)) * (1 - inC(seg(d, .3, .6))), b = fade(d, -.04, .26, .06);
        plant(c, surf(), x - 44 - 116 * go, y + 20, .66 * (.75 + .25 * s), .66 * s);
        if (b > 0) stamp(c, flame(false), x - 92, y - 20, .62 * b, .1, 1, -1);
        strike(c, x - 62, y - 24, max(d, .121) * (d > 0), 30, [GOLD, FIRE, SKY], x | 0, 5);
      }
      const edge = min(...spots.map(s => s[0])) - 2.4 * (e.WX || 38); for (const f of e.foes || []) if (f.x > edge - 90) { strike(c, f.x + 8, f.y - 24, d - .02, 34, [LEMON, SKY], f.x | 0, 4); burstUp(c, 'water', f.x + 18, f.y + 8, d - .02, .4, .34); }
    }
    if (e.lv < 3 || t < S.end - .34) return;
    const g = giant(t, e), E = (e.spots2 || []).map((p, i) => [p[0], p[1], i, t - S.end - S.gap * i]), mist = sprite('geolMist', 128, 84, seaMist);
    for (const [, , i, n] of E) { const [x, y] = port(g, i % 8), a = n + .3; if (a <= 0 || a > .5) continue; const k = seg(a, 0, .5); stamp(c, mist, x - 16 - 26 * outC(k), y + 6 - 18 * k, .34 + .3 * outC(k), 0, .95 * (1 - k * k), -1); if (a < .16) stamp(c, flame(false), x - 34, y + 14, .56 * (1 - a / .2), -.45, 1, -1); }
    for (const [x, y, i, n] of E.sort((p, q) => p[1] - q[1])) {
      if (n > 0) { burstUp(c, 'fire', x, y + 8, n, .48, .52); strike(c, x, y - 20, n, 42, OBANG, i + 5, 6); continue; }
      if (n < -.3) continue; const k = 1 + n / .3, [ax, ay] = port(g, i % 8), H = 46, at = u => [mix(ax, x, u), mix(ay, y - 12, u) - sin(PI * u) * H], P = []; for (let j = 0; j < 8; j++) P.push(at(mix(max(0, k - .45), k, j / 7)));
      if (k > .06) { RANKKIT.brush(c, P, u => 1 + 11 * u, { col: FIRE, dry: 0, lw: 3 }); RANKKIT.brush(c, P.slice(2), u => .6 + 6 * u, { col: GOLD, dry: 0, lw: 0 }); } const p = at(k); oval(c, p[0], p[1], 10, 10, RANKKIT.IRON, 3.2); oval(c, p[0] - 3, p[1] - 3, 3.2, 3.2, LEMON);
    }
  }
  // 물안개 구름 두 겹을 그린다.
  function seaMist(c) {
    cloud(c, 65, 39, 32); cloud(c, 31, 51, 19);
  }

  return { jeongun1: { under: chargeWater, over: charge }, jeongun: { under: volleyWater, over: volley },
    gwonjun1: { under: aimWater, over: aim }, gwonjun: { under: pierceFloor, over: pierce },
    jeonggeol1: { under: supplyFloor, over: supply }, jeonggeol: { under: fleet, over: lights } };
})());
