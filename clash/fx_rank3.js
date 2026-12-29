// 곽재우, 권율, 사명대사의 2단계와 3단계 스킬에 덧그리는 그림
Object.assign(FXRANK, (() => {
  const { INK, BLUE, NAVY, SKY, AQUA, FOAM, WHITE, GOLD, AMBER, LEMON, RED, ROSE, WINE, FIRE,
    IRON, IRON2, PI, TAU, cl, mix, seg, io, back, outC, R, ink, shape, oval, ring, starPts, sprite, stamp } = RANKKIT;
  const { sin, cos, min, max, atan2 } = Math;

  // 곡선이 많은 민화 문양은 그림을 처음 만들 때만 먹선을 두른다.
  function motif(c, d, color, w = 3) {
    const p = new Path2D(d);
    if (w) { c.strokeStyle = INK; c.lineWidth = w * 2; c.stroke(p); }
    c.fillStyle = color; c.fill(p);
  }

  // 붉은 옷자락처럼 세 갈래로 휘날리는 주작의 꼬리와 금빛 날개깃을 그린다.
  function phoenix(c) {
    c.translate(91, 64);
    motif(c, 'M-41 3 Q-55 -34 -13 -56 Q-18 -42 -23 -37 L3 -44 Q-6 -15 -41 3', WINE);
    motif(c, 'M-20 7 C37 27 53 -36 121 -19 Q88 -14 83 -1 Q122 -12 150 -1 C101 -3 95 44 19 27 Q44 50 91 41 Q48 69 -19 31Z', RED);
    motif(c, 'M-6 14 C50 27 57 -22 104 -19 C74 -14 52 20 36 20 Q95 21 109 6 Q79 37 -6 14', GOLD, 0);
    motif(c, 'M-63 -4 Q-69 -24 -39 -35 L-45 -25 Q-21 -34 -9 -26 Q-32 -21 -48 -5', FIRE);
    motif(c, 'M-65 -6 L-85 8 L-56 5', GOLD);
    motif(c, 'M-69 0 Q-60 -25 -38 -8 Q-22 5 8 10 L22 21 L5 23 L21 34 Q-21 42 -41 16 Q-51 2 -69 0', RED);
    motif(c, 'M-60 0 Q-44 1 -35 9 L-39 10 Q-28 24 -11 28 Q-32 26 -43 12 Q-48 4 -60 0', LEMON, 0);
    oval(c, -53, -5, 6, 5, WHITE, 2); oval(c, -55, -5, 3, 3, INK);
    motif(c, 'M-34 9 C-21 -34 19 -19 54 -57 Q51 -40 42 -31 L69 -45 Q64 -26 49 -17 L77 -25 Q55 9 12 12 Q-16 30 -34 9', FIRE);
    motif(c, 'M-29 6 Q-17 -15 10 -13 Q32 -17 44 -27 L27 -7 L55 -12 Q33 6 6 5 Q-15 23 -29 6', GOLD, 0);
    motif(c, 'M-32 9 Q-25 -8 -3 -7 L-9 0 L15 -3 Q-13 23 -32 9', RED, 2);
    oval(c, -18, 5, 6, 3, LEMON, 0, -.4);
  }

  // 말발굽 자리에 남는 불꽃을 그린다.
  function hoof(c) {
    motif(c, 'M2 18 Q2 5 19 7 L38 2 L31 12 L54 8 Q46 30 16 28 Q4 28 2 18', FIRE, 2);
    motif(c, 'M5 19 Q8 10 23 13 L18 18 L39 16 Q21 31 5 19', LEMON, 0);
  }

  // 가운데 살짝 갈라진 꽃잎 하나를 그린다.
  function petal(c) {
    motif(c, 'M2 11 Q7 -3 20 4 L18 10 L24 9 Q22 23 2 11', RED, 2);
    motif(c, 'M4 11 L17 6 L13 10 L21 11 Q15 16 4 11', ROSE, 0);
  }

  const gwak1 = {
    // 말이 달려갔다 돌아오는 길에 발굽 불꽃과 꽃잎을 남긴다.
    over(c, t, e) {
      if (t < .25) return;
      const { x, y } = e.hero, reach = e.reach, fire = sprite('gwak-hoof', 58, 32, hoof), leaf = sprite('gwak-petal', 27, 21, petal);
      for (let i = 0; i < 22; i++) {
        const ret = i >= 11, u = (i % 11) / 10, d = ret ? -1 : 1;
        const a = t - (ret ? .85 + u * .4 : .25 + u * .45);
        if (a < 0 || a > .48) continue;
        const q = a / .48, px = x - reach * (ret ? 1 - u : u), py = y + (ret ? 15 : -5) * sin(PI * io(u));
        const fade = 1 - seg(t, 1.32, 1.5);
        stamp(c, fire, px + d * 20, py + 14 + 7 * (i % 2), .92 * (1 - seg(a, .1, .32)), -.1 * d, fade, d);
        const drift = e.calm ? .3 : 1;
        stamp(c, leaf, px + d * (22 + drift * 68 * q), py - 18 - (40 + R(i) * 92) * sin(q * 2.7) * drift,
          (.65 + R(i + 10) * .55) * sin(q * PI), i + q * 5 * drift, fade);
      }
    },
    // 주작이 돌진을 앞장서 이끌고 돌아서기 전에 하늘로 솟는다.
    under(c, t, e) {
      if (e.lv < 3 || t < .25 || t > .99) return;
      const u = FXH.gwak1.head(min(t, .7)), k = seg(t, .68, .99), a = seg(t, .25, .43);
      const x = e.hero.x - e.reach * u - 18 * (1 - u), y = max(116, e.hero.y - 145) - (e.calm ? 0 : 25 * k);
      stamp(c, sprite('gwak-phoenix', 248, 130, phoenix), x, y, .82 * outC(a), e.calm ? 0 : k * .42, 1 - io(k));
    }
  };

  // 모란의 겹꽃잎이 바깥쪽부터 포개지고 가운데에 금빛 꽃술이 맺힌다.
  function peony(c) {
    c.translate(114, 84);
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      motif(c, 'M0 26 Q43 -8 108 9 L91 23 L103 31 Q77 59 0 38', '#168876');
      motif(c, 'M28 32 L92 14 L65 29 L79 32Z', '#85E5A5', 0); c.restore();
    }
    for (let j = 0; j < 3; j++) {
      const n = 9 - 2 * j, s = 1 - j * .25;
      c.save(); c.scale(1.12 * s, s); c.rotate(j * .5);
      for (let i = 0; i < n; i++) {
        c.rotate(TAU / n);
        motif(c, 'M-3 -4 Q-51 -34 -27 -57 Q-19 -76 -4 -70 Q10 -85 24 -63 Q51 -45 -3 -4', [WINE, RED, ROSE][j], 2.5);
        motif(c, 'M-28 -45 Q-20 -70 -4 -64 Q13 -78 23 -51 Q1 -66 -28 -45', j === 2 ? '#FFE9DB' : ROSE, 0);
      }
      c.restore();
    }
    oval(c, 0, 0, 20, 17, AMBER, 3);
    for (let j = 0; j < 8; j++) oval(c, 15 * cos(j * PI / 4), 12 * sin(j * PI / 4), 4, 5, LEMON);
    oval(c, 0, 0, 7, 6, GOLD);
  }

  // 얇은 금 테를 두른 붉은 기운이 말발굽을 감싸고 위로 감긴다.
  function aura(c) {
    motif(c, 'M4 5 Q17 38 119 23 L106 13 L127 16 L124 5 L142 20 Q118 52 41 39 Q1 31 4 5', RED, 2.5);
    motif(c, 'M10 18 Q52 39 132 23 Q64 54 10 18', GOLD, 0);
  }

  const gwak = {
    // 분신이 선 순서에 맞춰 기운을 감고 끝에서 한 송이 큰 모란을 피운다.
    over(c, t, e) {
      if (t < 1.16) return;
      const ribbon = sprite('gwak-aura', 146, 46, aura), leaf = sprite('gwak-petal', 27, 21, petal);
      let cx = 0, top = 540;
      for (const [i, [x, y]] of e.spots.entries()) {
        const u = i / (e.spots.length - 1), start = 1.16 + .14 * u, end = 4.6 + .26 * (1 - u);
        const a = seg(t, start, start + .2) * (1 - seg(t, end, end + .24)), ph = t * (e.calm ? 1 : 4) + i;
        cx += x; top = min(top, y);
        if (t >= end && t < end + .34) {
          const k = seg(t, end, end + .34);
          for (let j = 0; j < 5; j++) {
            const v = j * TAU / 5 + i, r = (e.calm ? 55 : 90) * outC(k);
            stamp(c, leaf, x + cos(v) * r, y - 43 + sin(v) * r, 1.42 * sin(PI * k), v + .6);
          }
        }
        if (!a) continue;
        stamp(c, ribbon, x, y - 7, .92 * a, .24 * sin(ph), 1, i % 2 ? -1 : 1);
        for (let j = 0; j < 3; j++) {
          const v = ph + j * TAU / 3;
          stamp(c, leaf, x + cos(v) * 67, y - 54 + sin(v) * 57, .8 * a, v + 1);
        }
      }
      if (e.lv < 3 || t < 4.53) return;
      const q = seg(t, 4.53, 4.94), a = 1 - seg(t, 5.01, 5.2);
      stamp(c, sprite('gwak-peony', 228, 168, peony), cl(cx / e.spots.length - 107, 110, 850),
        max(192, top - 75) + (e.calm ? 0 : 60 * (1 - outC(q))), .86 * (e.calm ? io(q) : back(q)), 0, a);
    }
  };

  // 목책에 덧대는 쇠띠 양끝에 여섯모 못을 박는다.
  function brace(c) {
    shape(c, [[3, 4], [56, 4], [61, 10], [56, 18], [3, 18]], IRON, 2.5);
    shape(c, [[4, 5], [55, 5], [58, 9], [4, 9]], FOAM, 0);
    for (const x of [12, 48]) {
      shape(c, starPts(x, 11, 6, 3, 1), IRON2, 2);
      oval(c, x - 1, 10, 2.5, 2, WHITE);
    }
    shape(c, starPts(30, 11, 8, 4, .6), GOLD, 2);
  }

  // 도깨비기와를 가운데 두고 푸른 성벽과 처마를 양쪽으로 펼친다.
  function guardian(c) {
    c.translate(114, 70);
    shape(c, [[-99, -17], [99, -17], [99, 39], [0, 63], [-99, 39]], NAVY);
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      for (let j = 0; j < 3; j++) {
        const y = j * 17 - 7;
        shape(c, [[43, y], [96, y - 4], [96, y + 10], [43, y + 17]], j === 1 ? BLUE : '#477FC2', 1.6);
      }
      motif(c, 'M0 -45 Q79 -9 110 -43 L100 -10 Q80 8 0 -8', BLUE);
      motif(c, 'M4 -45 Q78 -20 109 -46 L105 -34 Q71 -7 4 -32', SKY, 2);
      for (let j = 0; j < 4; j++) oval(c, 57 + j * 13, -10 - j * j, 5, 5, GOLD, 2);
      c.restore();
    }
    oval(c, 0, 0, 57, 57, GOLD, 4); oval(c, 0, 0, 50, 50, NAVY, 2);
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      motif(c, 'M14 -32 Q41 -39 39 -64 Q57 -38 36 -17', GOLD);
      motif(c, 'M2 11 Q10 4 34 0 Q56 4 39 26 L16 34 L0 28', AQUA);
      motif(c, 'M2 -7 Q17 -20 37 -16 Q35 12 14 7 Q4 5 2 -7', WHITE);
      oval(c, 17, -4, 7, 9, INK); oval(c, 15, -6, 2.5, 3, WHITE);
      motif(c, 'M1 -8 C9 -32 32 -20 40 -36 Q47 -14 11 -11 L2 -3', SKY, 2.5);
      c.restore();
    }
    shape(c, starPts(0, -34, 11, 4, .46), GOLD, 2);
    motif(c, 'M-31 16 Q0 24 31 16 Q26 43 0 43 Q-26 43 -31 16', INK, 1);
    motif(c, 'M-16 36 Q0 21 16 36 Q0 46 -16 36', RED, 0);
    for (const d of [-1, 1]) shape(c, [[d * 26, 16], [d * 11, 18], [d * 17, 32]], WHITE, 1.5);
    oval(c, 0, 8, 14, 9, GOLD, 3);
    for (const d of [-1, 1]) oval(c, 6 * d, 10, 3, 3, INK);
  }

  const gwon1 = {
    // 마지막 말뚝이 서면 기와 벽이 목책 위로 솟았다가 스며든다.
    under(c, t, e) {
      if (e.lv < 3 || t < .64) return;
      const [x, y] = e.spots[0], k = seg(t, .64, .91), end = io(seg(t, 1.16, 1.49));
      stamp(c, sprite('gwon-wall', 228, 140, guardian), x - 148 + 137 * end,
        y - 19 + (e.calm ? 0 : 74 * (1 - outC(k))), .93 * (e.calm ? io(k) : back(k)), 0, 1 - end);
    },
    // 말뚝이 솟은 뒤 쇠띠를 채우며 못을 박는 자리에 금빛 불꽃을 튀긴다.
    over(c, t, e) {
      if (t < .6) return;
      const band = sprite('gwon-band', 65, 23, brace);
      c.save();
      for (const [i, [x, y]] of e.spots.entries()) {
        const n = t - FXH2.gwon1.at(i) - .1;
        if (n < 0) continue;
        const q = seg(n, 0, .12), fade = 1 - seg(t, 1.28, 1.49);
        stamp(c, band, x - (e.calm ? 0 : 33 * (1 - q)), y - 16, .94 * back(q), 0, fade);
        const a = seg(n, .05, .37);
        if (a <= 0 || a >= 1) continue;
        for (const d of [-1, 1]) {
          const px = x + d * (19 + 26 * outC(a)), py = y - 17 - (e.calm ? 8 : 25) * sin(PI * a);
          shape(c, starPts(px, py, 13 * sin(PI * a), 4, .33, .2), GOLD, 2);
          oval(c, px, py, 4 * sin(PI * a), 4 * sin(PI * a), LEMON);
        }
      }
      c.restore();
    }
  };

  // 작은 신기전의 연기 위에 푸른 불길과 하얀 불심을 겹친다.
  function jet(c) {
    motif(c, 'M78 11 Q65 -3 46 6 L49 2 L3 12 L37 15 L29 21 Q62 21 78 11', BLUE, 1.5);
    motif(c, 'M78 11 L54 6 L22 11 L49 12 L43 16Z', SKY, 0);
    motif(c, 'M78 11 L58 8 L40 11 L61 13Z', WHITE, 0);
  }

  // 금빛 촉과 화약통, 파란 깃을 단 대신기전 한 발을 그린다.
  function greatArrow(c) {
    c.translate(34, 132);
    motif(c, 'M-11 -19 L-23 -88 L-12 -75 L0 -127 L12 -81 L23 -98 L12 -19Z', BLUE);
    motif(c, 'M-9 -20 L-14 -65 L-6 -54 L0 -101 L11 -20Z', SKY, 0);
    shape(c, [[-6, -55], [6, -55], [6, 61], [-6, 61]], AMBER);
    for (const d of [-1, 1]) shape(c, [[0, -20], [d * 26, -46], [d * 23, -13], [0, 9]], AQUA, 3);
    shape(c, [[-15, -14], [15, -14], [15, 37], [-15, 37]], RED, 4);
    shape(c, [[-11, -12], [-5, -12], [-5, 35], [-11, 35]], ROSE, 0);
    for (const y of [-15, 28]) shape(c, [[-17, y], [17, y], [17, y + 9], [-17, y + 9]], GOLD, 2);
    shape(c, starPts(0, 11, 13, 4, .46), LEMON, 2);
    shape(c, [[0, 89], [-25, 46], [0, 54], [25, 46]], GOLD, 4);
    shape(c, [[0, 84], [0, 55], [20, 50]], LEMON, 0);
  }

  // 원래 신기전의 수레 자리와 세 차례 낙하 궤적을 그대로 따라간다.
  function trails(c, t, e) {
    const n = e.lv === 3 ? 60 : 45, [x, y] = e.caster, side = x + 80 > e.W - 44 ? -1 : 1;
    const x0 = e.lane(0)[0] + 14, x1 = e.lane(1)[0] - 50, flame = sprite('gwon-jet', 82, 23, jet);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i * 5 / n), w = Math.floor(i * 3 / n), j = i - w * n / 3;
      const go = .7 + row * .1 + i % 9 * .009, land = 1.3 + .45 * w + j % 5 * .022;
      if (t < go || t >= land) continue;
      const sx = x + side * (e.lv === 2 ? 78 : i % 2 ? 92 : 74) - 26 + i % 6 * 9;
      const sy = y + (e.lv === 2 ? 8 : i % 2 ? 20 : -34) - 84 + row * 5;
      const dx = mix(x0, x1, (.5 + j * .7548777 + w * .33) % 1) - sx;
      const dy = mix(e.y0 + 8, e.y1 - 4, (.5 + j * .5698403 + w * .21) % 1) - sy;
      const h = 210 + 80 * w + 50 * R(i + 4), q = (t - go) / (land - go), p = max(0, q - .03 / (land - go));
      const px = sx + dx * q ** .92, py = sy + dy * q - 4 * q * (1 - q) * h;
      if (py < -90) continue;
      const a = atan2((q - p) * (dy - 4 * (1 - p - q) * h), dx * (q ** .92 - p ** .92) - .01);
      stamp(c, flame, px - 40 * cos(a), py - 40 * sin(a), e.calm ? .9 : .95 + .08 * sin(i + t * 18), a);
    }
  }

  // 둥글게 퍼져 떨어지는 색색의 별불꽃을 그린다.
  function fireworks(c, t, calm) {
    c.save();
    for (let j = 0; j < 3; j++) {
      const q = seg(t, 1.73 + j * .2, 2.68 + j * .15);
      if (!q || q >= 1) continue;
      const r = (calm ? 58 : 85) * outC(q);
      for (let i = 0; i < 11; i++) {
        const a = i * TAU / 11 + j, x = [268, 618, 430][j] + r * cos(a);
        const y = [153, 138, 105][j] + r * sin(a) * .76 + q * q * 63;
        const size = (i % 2 ? 6 : 11) * sin(PI * q);
        if (size > 1) shape(c, starPts(x, y, size, 4, .4, a), [GOLD, ROSE, SKY][(j + i) % 3], 2);
      }
    }
    c.restore();
  }

  const gwon = {
    // 세 번째 소나기에 맞춰 대신기전이 비스듬히 내려꽂히고 하늘에서 별이 터진다.
    over(c, t, e) {
      if (t < .7) return;
      if (t < 2.29) trails(c, t, e);
      if (e.lv < 3 || t < 1.51) return;
      fireworks(c, t, e.calm);
      if (t >= 2.4) return;
      // 셋째 물결의 네 번째 화살과 같은 자리에 촉이 닿는다.
      const land = 2.2 + .022 * 3, q = seg(t, 1.51, land);
      const x = mix(e.lane(0)[0] + 14, e.lane(1)[0] - 50, (.5 + 3 * .7548777 + .66) % 1);
      const y = mix(e.y0 + 8, e.y1 - 4, (.5 + 3 * .5698403 + .42) % 1);
      stamp(c, sprite('gwon-great', 68, 228, greatArrow), x + 45 + 155 * (1 - q),
        mix(-73, y - 100, q), 1, .43, 1 - seg(t, land, 2.4));
    }
  };

  // 연잎 두 장과 겹겹의 분홍 연꽃을 그린다.
  function lotus(c) {
    c.translate(34, 31);
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      oval(c, 13, 4, 16, 6, '#27BA92', 2, -.15);
      motif(c, 'M0 1 Q-5 -16 30 -18 Q26 7 0 1', RED, 2);
      motif(c, 'M0 1 Q-4 -19 16 -26 Q24 -2 0 1', ROSE, 2);
      c.restore();
    }
    motif(c, 'M0 -29 Q19 -10 0 1 Q-19 -10 0 -29', '#FFE4EC', 2);
    oval(c, 0, 0, 10, 4, GOLD, 2);
  }

  // 용뉴와 유두 장식, 꽃무늬 당좌가 있는 금빛 범종을 그린다.
  function bell(c) {
    c.translate(65, 80);
    motif(c, 'M-24 -45 Q-24 -73 1 -75 Q26 -75 23 -46 L11 -48 Q10 -67 -3 -63 Q-12 -62 -11 -46Z', GOLD);
    shape(c, [[22, -44], [24, -71], [37, -69], [32, -40]], AMBER);
    oval(c, 30, -70, 9, 4, GOLD, 2);
    motif(c, 'M-56 37 Q-46 7 -44 -29 Q-41 -54 0 -54 Q41 -54 44 -29 Q46 7 56 37Z', AMBER, 4);
    motif(c, 'M-46 33 L-39 -24 Q-37 -51 -2 -51 Q24 -49 20 -25 L24 31Z', GOLD, 0);
    motif(c, 'M-34 28 L-28 -41 L-17 -45 L-23 28Z', LEMON, 0);
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      shape(c, [[12, -35], [39, -31], [43, -4], [13, -8]], '#138775', 2);
      for (let j = 0; j < 9; j++) oval(c, 18 + j % 3 * 8, -29 + Math.floor(j / 3) * 8 + j % 3, 3, 3, GOLD);
      c.restore();
    }
    motif(c, 'M-44 -37 Q0 -49 44 -37 L46 -29 Q0 -39 -46 -29Z', GOLD);
    oval(c, 0, 6, 20, 20, '#168878', 2.5);
    for (let j = 0; j < 8; j++) {
      const a = j * PI / 4;
      oval(c, 11 * cos(a), 11 * sin(a) + 6, 6, 3.5, LEMON, 0, a);
    }
    oval(c, 0, 6, 7, 7, AMBER, 2);
    motif(c, 'M-54 23 Q0 32 54 23 L60 38 Q0 55 -60 38Z', GOLD);
    oval(c, 0, 42, 59, 10, '#8E4828', 3); oval(c, 0, 48, 10, 11, GOLD, 3);
  }

  const samyeong1 = {
    // 맨 뒤 염주가 지나간 줄부터 얼음 사이에 연꽃을 피운다.
    under(c, t, e) {
      if (t < .5) return;
      const flower = sprite('sam-lotus', 68, 45, lotus), head = FXH2.samyeong1.at(t, e);
      for (const [i, y] of e.rows.entries()) {
        const rear = head + (i * .37 % 1) * 24 + (e.lv - 1) * 64;
        for (let j = 0; j < 3; j++) {
          const x = e.hero.x - 56 - j * 74 - (i % 2) * 21;
          const k = max(seg(x - rear, 12, 57), seg(t, 1.67 + .06 * j, 1.86 + .06 * j));
          if (k) stamp(c, flower, x, y + 1, .84 * (e.calm ? io(k) : back(k)), 0, 1 - seg(t, 1.98, 2.19));
        }
      }
    },
    // 염주가 굴러가는 동안 범종이 기울며 금빛 소리 고리를 두 번 보낸다.
    over(c, t, e) {
      if (e.lv < 3 || t < .94 || t > 1.74) return;
      const x = e.hero.x - 128, y = e.rows[0] - 57, q = seg(t, .94, 1.74);
      const a = seg(q, 0, .22) * (1 - seg(q, .78, 1));
      c.save();
      for (let i = 0; i < 2; i++) {
        const k = seg(q, .15 + i * .2, .84 + i * .16);
        c.globalAlpha = a * (1 - k * k);
        ring(c, x, y + 32, 38 + 134 * k, 10 + 17 * k, 7 - 4 * k, i ? LEMON : GOLD);
      }
      c.restore();
      stamp(c, sprite('sam-bell', 130, 144, bell), x, y, .84 * outC(seg(q, 0, .24)),
        e.calm ? 0 : .22 * sin(q * 13) * (1 - q), a);
    }
  };

  // 눈 결정의 여섯 가지에 작은 갈래를 두 개씩 단다.
  function snowflake(c) {
    c.translate(26, 26);
    c.beginPath();
    for (let j = 0; j < 6; j++) {
      c.rotate(PI / 3); c.moveTo(0, 0); c.lineTo(0, -22);
      c.moveTo(-6, -16); c.lineTo(0, -10); c.lineTo(6, -16);
    }
    ink(c, 7, NAVY); ink(c, 3.4, FOAM);
    oval(c, 0, 0, 5, 5, SKY, 2);
  }

  // 두 번 휘감긴 비늘 몸통과 얼음 갈기, 사슴뿔, 긴 수염을 그린다.
  function dragon(c) {
    c.translate(102, 114);
    motif(c, 'M-3 8 C44 -127 187 -98 161 3 C151 41 114 29 119 -4 C136 -89 250 -77 279 -38 Q303 -10 334 -30 Q319 12 269 -11 C210 -55 160 -25 155 20 C141 106 54 42 82 -15 Q102 -67 21 32Z', BLUE, 4);
    motif(c, 'M0 13 C45 -114 172 -99 155 3 Q147 33 124 9 C154 -56 229 -67 273 -33 Q300 -8 324 -22 Q303 -2 271 -18 C213 -59 152 -19 148 18 C136 79 66 47 87 -11 C109 -81 42 -19 22 25Z', SKY, 0);
    motif(c, 'M3 7 Q40 -93 115 -72 Q57 -74 22 16 M151 -24 Q204 -78 264 -39 Q210 -65 151 -13', WHITE, 0);
    for (const [x, y, a] of [[37, -47, -.6], [60, -66, -.3], [86, -75, 0], [111, -72, .3], [192, -51, -.2], [220, -54, .18], [245, -50, .35]]) {
      c.save(); c.translate(x, y); c.rotate(a);
      motif(c, 'M-12 5 L13 -22 L8 5', FOAM, 2); c.restore();
    }
    motif(c, 'M-8 -17 L54 -70 L43 -48 L82 -55 L50 -22 L81 -25 L43 9 L74 13 L31 30 L51 49 L-2 38Z', AQUA, 4);
    motif(c, 'M-14 -25 L3 -68 L13 -49 L47 -88 L43 -63 L69 -78 L58 -54 L22 -36 L5 -14Z', LEMON);
    motif(c, 'M-12 11 Q7 21 20 55 L-13 46 L-42 71 L-36 47 L-72 39 L-40 18Z', SKY);
    motif(c, 'M-69 20 L-27 7 L3 15 Q-12 50 -67 35Z', NAVY);
    motif(c, 'M-66 16 L-23 11 L-43 30 L-47 17 L-58 31Z', WHITE, 2);
    motif(c, 'M-80 15 Q-91 -11 -63 -13 L-45 -11 Q-32 -49 1 -32 Q26 -24 24 4 L46 -4 Q30 22 3 26 L-18 12 Q-43 5 -68 21Z', SKY, 4);
    motif(c, 'M-79 4 Q-76 -11 -54 -6 L-47 -1 L-68 -1', WHITE, 0);
    oval(c, -68, 3, 5, 3.5, INK);
    motif(c, 'M-39 -17 L-5 -20 Q-20 14 -39 -17', WHITE);
    oval(c, -26, -13, 5.5, 7, INK); oval(c, -28, -15, 2, 2, WHITE);
    motif(c, 'M-44 -28 Q-16 -24 21 -41 Q11 -17 -33 -17Z', FOAM, 2);
    c.beginPath(); c.moveTo(-57, 8); c.bezierCurveTo(-5, -5, 3, 60, 54, 30); c.quadraticCurveTo(85, 12, 91, 42);
    ink(c, 8); ink(c, 4, LEMON);
    oval(c, -76, 52, 13, 13, AQUA, 3); oval(c, -79, 49, 6, 6, WHITE);
  }

  const samyeong = {
    // 글자가 얼자마자 용이 왼쪽으로 휘돌아 글씨 뒤로 사라진다.
    under(c, t, e) {
      if (e.lv < 3 || t < .78 || t > 1.58) return;
      const q = seg(t, .78, 1.58), k = sin(q * PI), a = seg(q, 0, .22) * (1 - seg(q, .77, 1));
      const x = e.W * .5 - k * (e.calm ? 177 : 203), y = 131 - (e.calm ? 0 : 20 * sin(q * TAU));
      stamp(c, sprite('sam-dragon', 444, 208, dragon), x, y, .74 + .28 * k, e.calm ? 0 : .12 * cos(q * TAU), a);
    },
    // 2단계부터 눈꽃과 눈보라가 싸움터 양쪽으로 흩날린다.
    over(c, t, e) {
      if (t < .7 || t > 4.3) return;
      const snow = sprite('sam-snow', 52, 52, snowflake), a = seg(t, .7, 1.02) * (1 - seg(t, 3.87, 4.3));
      const speed = e.calm ? .22 : 1;
      for (let i = 0; i < 28; i++) {
        const q = (R(i + 90) + t * speed * (.47 + R(i) * .38)) % 1, d = i % 2 ? -1 : 1;
        const x = e.W * .5 + d * (160 + R(i + 21) * 211 + 58 * q + 17 * sin(i + q * 6));
        const y = 39 + q * (e.y1 - 46);
        stamp(c, snow, x, y, (i < 13 ? 1.17 : .54) * sin(PI * q), i + q * 2, a);
      }
    }
  };
  return { gwak1, gwak, gwon1, gwon, samyeong1, samyeong };
})());
