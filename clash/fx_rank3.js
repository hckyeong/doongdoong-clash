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

  // 머리깃과 날개 바깥에 금테를 두른다.
  function gilt(c, d, color) {
    const p = new Path2D(d);
    c.strokeStyle = INK; c.lineWidth = 15; c.stroke(p);
    c.strokeStyle = GOLD; c.lineWidth = 8; c.stroke(p);
    c.fillStyle = color; c.fill(p);
  }

  // 다섯 빛깔 꼬리깃과 먼 쪽 날개, 부리와 볏을 한 장에 그린다.
  function phoenix(c) {
    c.translate(144, 210);
    const colors = [INK, BLUE, WHITE, GOLD, RED];
    for (let i = 0; i < colors.length; i++) {
      c.save(); c.translate(30, 0); c.rotate(.31 - i * .18); c.scale(1 - .08 * Math.abs(i - 2), 1);
      motif(c, 'M0 0 C112 34 151 -68 293 -18 C171 -35 136 72 0 17Z', colors[i], 4);
      motif(c, 'M41 17 Q103 19 152 -9 Q107 26 41 17', i === 2 || i === 3 ? FIRE : GOLD, 0);
      oval(c, 198, -16, 20, 7, GOLD, 2, -.21); oval(c, 198, -16, 11, 4, i === 3 ? RED : NAVY, 0, -.21);
      c.restore();
    }
    gilt(c, 'M-34 -7 C-26 -129 94 -100 155 -195 Q153 -153 116 -123 L189 -164 Q174 -117 133 -103 L190 -117 Q171 -81 131 -71 L175 -74 Q107 -17 58 -12 L87 -2 Q36 22 -34 -7Z', WINE);
    motif(c, 'M-25 -14 Q-14 -83 60 -98 L111 -131 L73 -85 L138 -111 L87 -67 L139 -79 Q109 -56 74 -48 L101 -47 Q50 -13 -25 -14', FIRE, 0);
    motif(c, 'M-19 -11 Q-9 -66 62 -82 L34 -51 L83 -64 L49 -40 L73 -38 Q18 -2 -19 -11', GOLD, 0);
    motif(c, 'M-18 -8 Q-4 -53 32 -52 L17 -34 L51 -38 Q32 -16 -18 -8', RED, 3);
    gilt(c, 'M-99 -31 C-113 -86 -61 -66 -21 -105 L-42 -70 L-1 -79 Q-16 -51 -58 -45 L-30 -40 L-79 -18Z', RED);
    motif(c, 'M-94 -35 Q-95 -56 -53 -66 L-71 -49 L-44 -54 L-81 -32', LEMON, 0);
    motif(c, 'M-102 -32 Q-133 -31 -134 1 Q-111 -11 -85 -9Z', GOLD, 4);
    gilt(c, 'M-111 -20 Q-94 -67 -55 -37 C-26 -9 16 -40 77 -7 L105 -7 L73 12 L97 21 Q-12 62 -58 10 Q-78 -16 -111 -20Z', RED);
    motif(c, 'M-93 -17 Q-56 -24 -35 1 Q-11 22 52 18 Q-22 49 -59 2 Q-69 -11 -93 -17', LEMON, 0);
    motif(c, 'M-101 -34 L-65 -39 Q-82 -6 -101 -34Z', WHITE, 3);
    oval(c, -88, -29, 6, 6, INK); oval(c, -90, -31, 2, 2, WHITE);
    motif(c, 'M-72 -15 L-46 -24 L-58 -13 L-36 -13 L-52 -5Z', GOLD, 0);
  }

  // 가까운 날개는 어깨를 축으로 움직여 아래쪽 깃으로 땅을 쓴다.
  function sweepWing(c) {
    c.translate(110, 32);
    gilt(c, 'M-25 5 Q-9 -32 43 -11 Q86 18 174 3 Q136 36 98 39 L162 51 Q123 75 80 70 L131 91 Q89 110 35 92 L78 126 Q25 132 -11 109 L9 139 Q-51 132 -90 108 Q-27 96 -25 5Z', WINE);
    motif(c, 'M-21 10 Q6 -21 60 5 L136 16 L73 29 L125 53 L51 52 L96 86 L11 72 L44 111 L-29 89 L-15 121 L-71 108 Q-21 87 -21 10', FIRE, 0);
    motif(c, 'M-19 9 Q3 -14 38 3 L85 21 L42 25 L76 46 L22 43 L52 71 L-1 59 L9 91 L-40 87 Q-19 56 -19 9', GOLD, 0);
    motif(c, 'M-23 7 Q-1 -23 50 13 L21 15 L47 35 L4 30 L20 54 L-13 44 L-19 62 Q-35 33 -23 7Z', RED);
    oval(c, -5, 12, 14, 10, GOLD, 2); oval(c, -5, 12, 7, 5, BLUE);
  }

  // 세 겹의 불꽃을 발굽과 불기둥에 함께 쓴다.
  function hoofFire(c) {
    motif(c, 'M30 97 Q-4 94 7 49 L17 66 C10 36 39 28 32 4 Q55 27 39 62 L55 44 Q63 89 30 97Z', RED);
    motif(c, 'M29 94 Q6 87 11 64 L23 76 Q18 61 36 31 L33 68 L48 60 Q49 88 29 94', GOLD, 0);
    motif(c, 'M30 93 Q17 88 25 76 L29 80 L36 66 Q42 88 30 93', LEMON, 0);
  }

  // 불길 사이로 보이는 편자에 못 자국을 새긴다.
  function hoof(c) {
    motif(c, 'M47 8 C-10 -13 -10 49 47 28 L43 20 C9 31 9 5 43 16Z', LEMON, 2);
    for (const y of [10, 26]) oval(c, 24, y, 2, 2, WINE);
  }

  // 끝에서 흩어질 작은 불깃털을 그린다.
  function ember(c) {
    motif(c, 'M3 18 Q5 1 22 6 L36 3 L27 13 L34 13 Q22 25 3 18Z', FIRE, 2);
    motif(c, 'M3 18 Q13 9 26 10 L15 15 L20 15Z', LEMON, 0);
  }

  // 가운데 살짝 갈라진 꽃잎 하나를 그린다.
  function petal(c) {
    motif(c, 'M2 11 Q7 -3 20 4 L18 10 L24 9 Q22 23 2 11', RED, 2);
    motif(c, 'M4 11 L17 6 L13 10 L21 11 Q15 16 4 11', ROSE, 0);
  }

  // 붓 끝이 갈라진 듯한 자국 안에 타오르는 금빛 가장자리를 넣는다.
  function scorchTrack(c) {
    c.translate(318, 58);
    motif(c, 'M-308 0 Q-269 -54 -167 -36 L-197 -49 L-89 -33 L-115 -47 Q-26 -40 11 -4 L-10 14 L11 25 L-69 32 L-43 45 L-144 39 L-125 51 Q-269 44 -308 0Z', GOLD);
    motif(c, 'M-300 0 Q-230 -43 -127 -24 L-154 -36 L-38 -21 L-65 -30 L3 -7 L-48 18 L-19 23 L-111 26 L-78 36 L-174 29 L-153 44 Q-245 33 -300 0', FIRE, 0);
    motif(c, 'M-292 0 Q-219 -36 -143 -17 L-165 -27 L-25 -9 L-53 1 L-20 7 L-167 22 L-158 30 Q-227 28 -292 0', WINE, 0);
  }

  // 3단계 돌진 거리 11.4칸을 기준으로 장수 뒤 두 칸부터 날개 끝의 위치를 구한다.
  function sweep(e, t) {
    const unit = e.reach / 11.4, start = e.hero.x + 2 * unit, stop = e.hero.x - e.reach * 1.35;
    const age = t - e.step.end, u = cl(age / e.step.run);
    return { age, u, unit, start, stop, front: mix(start, stop, u) };
  }

  const gwak1 = {
    // 말이 달린 만큼만 땅을 불태우고, 주작이 지나간 순서로 불기둥을 올린다.
    under(c, t, e) {
      const { echo, end, run } = e.step;
      if (t < echo) return;
      const { x, y } = e.hero, s = e.size, fire = sprite('gwak-fire', 62, 102, hoofFire);
      if (t < 2.2) {
        const length = e.reach * FXH.gwak1.head(min(t, .7)), half = e.half * e.wide;
        const mark = sprite('gwak-hoof', 52, 36, hoof), count = Math.ceil(e.reach / 43);
        c.save(); c.globalAlpha *= 1 - seg(t, 2.08, 2.2);
        c.save(); c.translate(x, y); c.scale(length / 300, half / (e.lv > 2 ? 55 : 70));
        stamp(c, sprite('gwak-trace', 336, 116, scorchTrack), -150, 0, 1, 0, e.lv > 2 ? 1 : .7);
        c.restore();
        for (let i = 0; i < count; i++) {
          const u = (i + .5) / count, age = t - max(echo, .25 + u * .45);
          if (age < 0) break;
          const px = x - u * e.reach, py = y + (i % 2 ? .39 : -.17) * half;
          const flick = e.calm ? 0 : sin(age * 17 + i * 4), h = s * (.47 + R(i) * .13 + flick * .07) * back(seg(age, -.02, .14));
          stamp(c, fire, px, py - 43 * h, h, .09 * flick);
          stamp(c, mark, px, py + 3, .49 * s, i % 2 ? .18 : -.18);
          if (!e.calm) {
            const q = (age * 2 + R(i)) % 1;
            oval(c, px + 11 * flick, py - 40 * h - q * 58, 3 * (1 - q), 7 * (1 - q), GOLD, 0, .32);
          }
        }
        c.restore();
      }
      if (e.lv < 3 || t < end) return;
      const { age, u, start, stop, front } = sweep(e, t), rise = seg(age, run, run + .36);
      if (rise < 1) {
        const s = e.size * .56 * outC(seg(age, 0, .12)), lift = e.calm ? 0 : io(rise);
        const flap = e.calm ? 0 : sin(u * TAU - .6) * .14;
        c.save(); c.globalAlpha *= 1 - io(seg(rise, .37, 1));
        c.translate(front + 90 * s, y - 101 * s - 310 * lift);
        c.rotate(lift * 1.08); c.scale(s, s);
        stamp(c, sprite('gwak-phoenix', 480, 320, phoenix), 96, -50);
        c.rotate(flap); stamp(c, sprite('gwak-wing', 300, 186, sweepWing), 40, 61);
        c.restore();
        ring(c, front, y + 4, 62 * s, 21 * s, 7 * (1 - rise), GOLD);
      }
      for (let i = 0; i <= 9; i++) {
        const delay = age - run * i / 9;
        if (delay < 0 || delay >= .53) continue;
        const px = mix(start, stop, i / 9), q = outC(seg(delay, 0, .27));
        const h = outC(seg(delay, .085, .23)) * (1 - io(seg(delay, .28, .53))) * (e.calm ? .94 : 1.22 + .62 * R(i));
        ring(c, px, y, 72 * q, 27 * q, 9 * (1 - q), LEMON);
        stamp(c, fire, px, y - 45 * h, h, .09 * sin(i), .94, i % 2 ? 1 : -1);
      }
    },
    // 날개에 부딪친 적 앞에 빛을 찍고, 끝에서 불깃털을 흩뿌린다.
    over(c, t, e) {
      const { end, run } = e.step;
      if (e.lv < 3 || t < end) return;
      const { age, unit, start, stop, front } = sweep(e, t), y = e.hero.y;
      const feather = sprite('gwak-ember', 40, 24, ember);
      if (age < run + .1) {
        for (const f of e.foes) {
          if (f.x < front - .8 * unit || f.x > min(start, front + 1.4 * unit) || Math.abs(f.y - y) > e.half * e.wide + .6 * e.TZ) continue;
          shape(c, starPts(f.x, f.y - f.h * .46, 31 * (1 - seg(age, run, run + .1)), 4, .32, -.28), LEMON, 3);
        }
      }
      for (let i = 0; i < (e.calm ? 7 : 21); i++) {
        const q = (age - run - .05 - .08 * R(i + 30)) / .61;
        if (q < 0 || q >= 1) continue;
        const drift = e.calm ? .3 : 1, px = stop + 80 + (440 * R(i) - 134) * outC(q) * drift;
        const py = y - 40 - (92 + R(i + 8) * 220) * sin(PI * q) * drift;
        stamp(c, feather, px, py, (.65 + R(i + 3) * .65) * (1 - q * q), i + 5 * q * drift);
      }
    }
  };

  // 모란의 겹꽃잎이 바깥쪽부터 포개지고 가운데에 금빛 꽃술이 맺힌다.
  function peony(c) {
    c.translate(114, 84);
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      gilt(c, 'M0 26 Q43 -8 108 9 L91 23 L103 31 Q77 59 0 38', BLUE);
      motif(c, 'M28 32 L92 14 L65 29 L79 32Z', SKY, 0); c.restore();
    }
    for (let j = 0; j < 3; j++) {
      const n = 9 - 2 * j, s = 1 - j * .25;
      c.save(); c.scale(1.12 * s, s); c.rotate(j * .5);
      for (let i = 0; i < n; i++) {
        c.rotate(TAU / n);
        (j ? motif : gilt)(c, 'M-3 -4 Q-51 -34 -27 -57 Q-19 -76 -4 -70 Q10 -85 24 -63 Q51 -45 -3 -4Z', [WINE, RED, ROSE][j], 2.5);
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

  // 꽃잎 끝에서 흰 날이 휘어져 나오는 반달 칼날을 그린다.
  function petalBlade(c) {
    gilt(c, 'M9 52 Q31 -21 147 31 L120 29 L133 42 Q57 15 9 52Z', RED);
    motif(c, 'M9 52 Q38 1 121 24 Q50 13 9 52', WHITE, 0);
    motif(c, 'M88 24 Q123 11 135 22 L129 26 L150 32 Q133 55 88 24', ROSE, 2);
    motif(c, 'M99 25 L138 34 L121 36Z', LEMON, 0);
  }

  const gwak = {
    // 베는 자리와 모란이 터지는 자리의 실제 범위에 고리를 펼친다.
    under(c, t, e) {
      const top = e.lv === 3, finish = top && t >= e.step.end - .24;
      const n = t - (finish ? e.step.end : e.step.echo);
      if (n < -.24 || n >= .83) return;
      const rx = finish ? e.rx + .6 * e.WX : e.rx / e.wide, ry = (finish ? e.ry + .6 * e.TZ : e.ry / e.wide) / .8;
      const q = outC(seg(n, -.24, .07)), fade = 1 - seg(n, .24, .83);
      c.save(); c.globalAlpha *= fade;
      for (const [x, y] of e.spots) {
        oval(c, x, y, rx * q, ry * q, finish ? 'rgba(255,188,32,.28)' : 'rgba(230,25,61,.2)');
        ring(c, x, y, rx * q, ry * q, top ? 6 : 4, top ? GOLD : RED);
        const k = outC(seg(n, 0, .42));
        ring(c, x, y, rx * k, ry * k, 8 * (1 - k), LEMON);
      }
      if (finish && n < .48) {
        const open = seg(n, -.2, .09), fall = io(seg(n, .19, .48));
        const s = .55 * e.size * (e.calm ? io(open) : back(open)) * (1 - .48 * fall);
        for (const [x, y] of e.spots) {
          stamp(c, sprite('gwak-peony', 228, 168, peony), x, y - 82 * s - 12, s, e.calm ? 0 : (open - 1) * .6, 1 - fall);
        }
      }
      c.restore();
    },
    // 말발굽을 감싼 띠가 칼날로 갈라지고 마지막에는 꽃잎과 금빛 꽃술이 튄다.
    over(c, t, e) {
      if (t < 1.16) return;
      const ribbon = sprite('gwak-aura', 146, 46, aura), leaf = sprite('gwak-petal', 27, 21, petal);
      const n = t - e.step.echo, end = t - e.step.end, drift = e.calm ? .25 : 1;
      for (const [i, [x, y]] of e.spots.entries()) {
        const u = i / max(1, e.spots.length - 1), start = 1.16 + .14 * u;
        const a = seg(t, start, start + .18) * (1 - seg(t, 4.46, 4.6 + .26 * (1 - u)));
        if (a > 0) {
          const ph = t * drift * 3 + i;
          stamp(c, ribbon, x, y - 6, .64 * a * e.size, .14 * sin(ph), 1, i % 2 ? -1 : 1);
          for (let j = 0; j < (e.lv === 3 ? 3 : 1); j++) {
            const v = ph + j * TAU / 3;
            stamp(c, leaf, x + cos(v) * 54, y - 44 + sin(v) * 41, a * .8, v);
          }
        }
        if (n >= -.22 && n < .53) {
          const q = seg(n, -.22, .53), k = outC(seg(n, -.22, .09)) * (1 - seg(n, .25, .53));
          c.save(); c.translate(x, y - 27); c.scale(1, .54);
          c.rotate(i + drift * (io(q) * TAU + q));
          for (let j = 0; j < 2; j++) {
            c.rotate(PI);
            stamp(c, sprite('gwak-blade', 160, 64, petalBlade), 0, -e.rx / e.wide * .77 * k, k * e.size * .83);
          }
          c.restore();
        }
        if (e.lv < 3 || end < 0 || end >= .85) continue;
        const q = end / .85;
        for (let j = 0; j < (e.calm ? 4 : 9); j++) {
          const v = i + j * 2.4, r = (50 + 85 * drift) * outC(q), px = x + cos(v) * r;
          const py = y - 51 + sin(v) * r * .44 - sin(PI * q) * (33 + R(j + i) * 90) * drift + q * q * 40;
          if (j % 3) stamp(c, leaf, px, py, 1.14 * (1 - q * q), v + 6 * q * drift);
          else shape(c, starPts(px, py, 13 * (1 - q), 4, .4, v), j ? GOLD : WHITE, 1.8 * (1 - q));
        }
      }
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

  // 성돌에 붙이는 도깨비기와에 금빛 뿔과 흰 눈썹을 새긴다.
  function guardian(c) {
    oval(c, 0, 0, 57, 57, GOLD, 4); oval(c, 0, 0, 50, 50, IRON, 2);
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      motif(c, 'M14 -32 Q41 -39 39 -64 Q57 -38 36 -17', GOLD);
      motif(c, 'M2 11 Q10 4 34 0 Q56 4 39 26 L16 34 L0 28', IRON2);
      motif(c, 'M2 -7 Q17 -20 37 -16 Q35 12 14 7 Q4 5 2 -7', WHITE);
      oval(c, 17, -4, 7, 9, INK); oval(c, 15, -6, 2.5, 3, WHITE);
      motif(c, 'M1 -8 C9 -32 32 -20 40 -36 Q47 -14 11 -11 L2 -3', WHITE, 2.5);
      c.restore();
    }
    shape(c, starPts(0, -34, 11, 4, .46), GOLD, 2);
    motif(c, 'M-31 16 Q0 24 31 16 Q26 43 0 43 Q-26 43 -31 16', INK, 1);
    motif(c, 'M-16 36 Q0 21 16 36 Q0 46 -16 36', RED, 0);
    for (const d of [-1, 1]) shape(c, [[d * 26, 16], [d * 11, 18], [d * 17, 32]], WHITE, 1.5);
    oval(c, 0, 8, 14, 9, GOLD, 3);
    for (const d of [-1, 1]) oval(c, 6 * d, 10, 3, 3, INK);
  }

  // 쐐기처럼 기울어진 말뚝에 파란 띠와 쇠촉을 씌운다.
  function gwonStake(c) {
    shape(c, [[4, 6], [39, 21], [67, 82], [34, 94]], RANKKIT.WOOD, 3);
    shape(c, [[12, 15], [26, 22], [53, 86], [40, 90]], RANKKIT.WOOD3, 0);
    shape(c, [[4, 6], [39, 21], [16, 35]], SKY, 3);
    shape(c, [[6, 8], [26, 26], [16, 31]], WHITE, 0);
    shape(c, [[20, 48], [45, 35], [51, 48], [25, 61]], BLUE, 3);
    oval(c, 35, 48, 5, 5, GOLD, 2);
  }

  // 세 줄로 엇갈려 쌓은 성돌에 여장과 기와를 길게 이으며 도깨비기와 세 장을 붙인다.
  function gwonWall(c) {
    gilt(c, 'M10 28 L79 12 L97 21 L97 297 L79 315 L10 325Z', IRON);
    const stone = ['#A49F99', '#C1BDB2', '#B2ACA7', '#D3CEC3'];
    for (let i = 0; i < 3; i++) {
      const x = 11 + 23 * i;
      for (let j = 0; j < 8; j++) {
        const y = max(0, j * 43 - (i % 2) * 21), h = min(298, (j + 1) * 43 - (i % 2) * 21) - y;
        if (h <= 0) continue;
        c.save(); c.translate(x, y + 26 - i * 4);
        shape(c, [[0, 2], [20, -3], [23, 0], [23, h - 4], [3, h], [0, h - 3]], stone[(j + i * 2) % 4], 1.6);
        shape(c, [[2, 4], [19, 0], [19, 4], [6, 7], [3, h - 8]], '#F5EDDA', 0);
        shape(c, [[3, h - 5], [17, h - 9], [21, 5], [21, h - 5], [4, h - 2]], '#807D7C', 0);
        c.restore();
      }
    }
    // 단청 띠를 따라 기와 골과 둥근 막새를 잇는다.
    c.save(); c.scale(.9, 1);
    shape(c, [[78, 15], [95, 10], [95, 308], [78, 315]], RED, 2);
    shape(c, [[87, 12], [104, 6], [104, 302], [87, 308]], NAVY, 3);
    for (let i = 0; i < 25; i++) {
      const y = 15 + 12 * i;
      c.beginPath(); c.moveTo(87, y + 3); c.lineTo(104, y - 3); ink(c, 7); ink(c, 3, '#6482BD');
      oval(c, 84, y + 5, 4, 4, GOLD, 1.5);
    }
    for (let i = 0; i < 7; i++) {
      const y = 9 + 44 * i;
      shape(c, [[88, y + 3], [109, y], [109, y + 24], [88, y + 29]], IRON2, 2);
      shape(c, [[85, y + 3], [111, y - 2], [111, y + 6], [85, y + 11]], NAVY, 2);
      oval(c, 99, y + 17, 3, 5, INK);
    }
    c.restore();
    for (const y of [69, 169, 269]) {
      const s = y === 169 ? .59 : .43;
      c.save(); c.translate(40, y); c.scale(s, s * .74); guardian(c); c.restore();
    }
  }

  // 말뚝 밑의 길쭉한 흙 틈에 금빛이 번지며 낮게 물결친다.
  function gwonEarth(c, x, y, span, n, finish, e) {
    const grow = outC(seg(n, finish ? -.25 : -.14, .04)), k = outC(seg(n, 0, .45));
    const fade = 1 - seg(n, finish ? .56 : .21, finish ? .88 : .5);
    if (!grow || !fade) return;
    c.save(); c.globalAlpha *= fade;
    const h = span * .5 * grow, w = (finish ? 29 : 19) * grow;
    const edge = [];
    for (let i = 0; i < 38; i++) {
      const a = TAU * i / 38, r = i % 2 ? .79 : 1 + .65 * R(i);
      edge.push([x + w * cos(a) * r, y + h * sin(a) + 5 * grow * R(i + 9)]);
    }
    shape(c, edge, '#885134', 2);
    oval(c, x, y, w * .7, h * .98, finish ? GOLD : '#4E302A');
    if (k > 0 && k < 1) {
      for (const [, py] of e.spots) {
        const width = (finish ? 2.55 : 1.45) * e.WX * k;
        ring(c, x, py, width, 15 * k, 6 * (1 - k), finish ? LEMON : RANKKIT.DUST);
      }
    }
    c.restore();
  }

  const gwon1 = {
    // 땅속에서 한 덩이로 솟는 성벽의 발치를 흙 틈에 고정한다.
    under(c, t, e) {
      if (!e.spots.length) return;
      const finish = e.lv === 3 && t >= e.step.end - .25;
      const n = t - (finish ? e.step.end : e.step.echo);
      if (n < (finish ? -.25 : -.14) || n >= (finish ? .88 : .5)) return;
      const x = e.spots[0][0], y = (e.y0 + e.y1) / 2, span = e.y1 - e.y0 + 23;
      const front = x - (finish ? 2.95 : 1.45) * e.WX;
      gwonEarth(c, front, y, span, n, finish, e);
      if (!finish) {
        const rise = seg(n, -.14, 0), fade = 1 - io(seg(n, .17, .46));
        const s = .63 * e.size * (e.calm ? io(rise) : back(rise)) * fade;
        for (const [, py] of e.spots) stamp(c, sprite('gwon-stake', 72, 100, gwonStake), front + 9, py - 39 * s, s);
        return;
      }
      const q = io(seg(n, -.25, 0)) * (1 - io(seg(n, .55, .86)));
      if (q <= 0) return;
      const wall = sprite('gwon-wall', 118, 336, gwonWall);
      const w = 3.12 * e.WX, h = span + 46;
      c.save(); c.translate(front, y + span / 2);
      c.beginPath(); c.rect(-4, -h - 5, w + 10, h + 9); c.clip();
      c.globalAlpha *= seg(q, 0, e.calm ? 1 : .17);
      c.translate((q - 1) * w * (e.calm ? .18 : 1), (1 - q) * (e.calm ? 9 : 48));
      c.scale(w / 104, h / 316);
      stamp(c, wall, 51, -157);
      c.restore();
      // 벽을 따라 흩어지는 흙먼지는 병사 뒤에 깐다.
      const k = seg(n, 0, .45);
      if (k > 0 && k < 1) {
        for (const [i, [, py]] of e.spots.entries()) {
          RANKKIT.cloud(c, front - 7 - (e.calm ? 5 : 22 + 15 * R(i)) * outC(k), py - 7 * k,
            (12 + 7 * R(i)) * (1 - k * k), { shade: RANKKIT.DUST2, col: '#FFF2D3', line: RANKKIT.WOOD, flip: true });
        }
      }
    },
    // 목책을 조이고 벽 앞에서 흙과 돌을 튀긴 뒤 밀려나는 적 머리 위에 별을 띄운다.
    over(c, t, e) {
      if (t < .6 || !e.spots.length) return;
      const finish = e.lv === 3 && t >= e.step.end - .25, x = e.spots[0][0];
      const n = t - (finish ? e.step.end : e.step.echo), front = x - (finish ? 2.95 : 1.45) * e.WX;
      if (!finish && n < .46) {
        for (const [i, [px, py]] of e.spots.entries()) {
          const q = seg(t - FXH2.gwon1.at(i), .03, .16);
          stamp(c, sprite('gwon-band', 65, 23, brace), px, py - 14, .73 * back(q), 0, 1 - seg(n, .17, .46));
        }
      }
      const k = seg(n, 0, .53);
      if (k <= 0 || k >= 1) return;
      if (finish) {
        for (const f of e.foes) {
          if (f.x < x - 6.9 * e.WX || f.x > x + 2 * e.WX || !(f.e.stun > 0)) continue;
          const r = 12 * (1 - k * k), a = e.calm ? 0 : k * PI;
          for (const d of [-1, 1]) {
            shape(c, starPts(f.x + d * 18 * cos(a), f.y - f.h - 11 + d * 7 * sin(a), r, 5, .48, a - PI / 2), GOLD, 1.8);
          }
        }
      }
      for (const [i, [, py]] of e.spots.entries()) {
        const dx = (finish ? 2.55 : 1.35) * e.WX;
        const px = front - dx * (e.calm ? .84 : outC(k)), hop = sin(PI * k) * (e.calm ? 9 : 34 + R(i) * 40);
        if (!finish) shape(c, starPts(px, py - hop, 17 * (1 - k), 4, .35, .24), SKY, 2);
        if (!e.calm) shape(c, RANKKIT.spin(px - 22 * k, py - hop * .57, [[-9, -4], [1, -9], [10, 1], [5, 7], [-7, 5]], i + k * 4, (finish ? .76 : 1) * (1 - k * k)), finish ? IRON2 : RANKKIT.WOOD3, 2);
      }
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

  // 푸른 불꼬리와 쇠촉이 달린 신기전의 끝을 그림 오른쪽에 맞춘다.
  function blueArrow(c) {
    c.translate(0, 4); jet(c);
    shape(c, [[55, 13], [101, 13], [101, 17], [55, 17]], GOLD, 2);
    shape(c, [[68, 9], [88, 9], [88, 21], [68, 21]], BLUE, 2);
    shape(c, [[92, 6], [115, 15], [92, 24]], WHITE, 2.5);
    shape(c, [[93, 15], [111, 15], [93, 22]], SKY, 0);
  }

  // 땅에서 터지는 불꽃 안에 푸른 심지와 흰 불길을 새긴다.
  function gwonBlast(c) {
    c.translate(108, 161);
    gilt(c, 'M0 0 Q-95 -4 -99 -77 L-63 -49 L-70 -131 L-27 -80 L-10 -153 L24 -88 L68 -129 L61 -61 L98 -92 Q98 -9 0 0Z', RED);
    motif(c, 'M0 -3 Q-66 -11 -83 -54 L-42 -34 L-57 -102 L-19 -59 L-6 -119 L21 -61 L55 -101 L43 -39 L82 -66 Q68 -11 0 -3', GOLD, 0);
    motif(c, 'M0 -4 Q-44 -8 -57 -54 L-19 -32 L-7 -95 L16 -41 L47 -64 Q46 -9 0 -4Z', BLUE, 3);
    motif(c, 'M0 -6 Q-25 -9 -32 -32 L-12 -24 L-5 -64 L10 -27 L30 -41 Q23 -10 0 -6', FOAM, 0);
  }

  // 푸른 불기둥을 그려 작은 화살이 떨어진 곳을 표시한다.
  function blueFlare(c) {
    motif(c, 'M28 73 Q3 73 4 34 L16 45 L21 4 L35 43 L50 20 Q57 69 28 73Z', BLUE);
    motif(c, 'M28 71 Q12 64 11 48 L22 54 L23 26 L33 54 L46 39 Q44 63 28 71', SKY, 0);
    motif(c, 'M28 70 L20 59 L26 61 L26 46 L35 60Z', WHITE, 0);
  }

  const gwon = {
    // 두 번째 소나기의 불자국과 대신기전의 실제 폭발 범위를 병사 뒤에 그린다.
    under(c, t, e) {
      const n = t - e.step.echo, end = t - e.step.end;
      if (n >= 0 && n < .64) {
        const q = outC(seg(n, 0, .22)), fade = 1 - io(seg(n, .17, .64));
        for (const f of e.foes) {
          ring(c, f.x, f.y, 37 * q, 15 * q, 5 * fade, SKY);
          const s = e.size * .73 * back(seg(n, 0, .16)) * fade;
          stamp(c, sprite('gwon-blue-flare', 56, 78, blueFlare), f.x, f.y - 33 * s, s);
        }
      }
      if (e.lv < 3 || !e.endAt || end < -.56 || end >= .92) return;
      const [x, y] = e.endAt, rx = e.step.r * e.WX, ry = e.step.r * e.TZ / .85;
      const k = outC(seg(end, -.56, -.22)), q = outC(seg(end, 0, .43)), fade = 1 - seg(end, .43, .92);
      c.save(); c.globalAlpha *= fade;
      oval(c, x, y, rx * k, ry * k, end < 0 ? 'rgba(232,48,90,.28)' : 'rgba(133,37,42,.69)');
      ring(c, x, y, rx * k, ry * k, end < 0 ? 4 : 8, GOLD);
      if (end < 0) {
        const aim = 1 - io(seg(end, -.45, 0));
        ring(c, x, y, rx * aim, ry * aim, 4, LEMON);
      } else {
        ring(c, x, y, rx * q, ry * q, 14 * (1 - q), WHITE);
        ring(c, x, y, rx * q * .79, ry * q * .79, 7 * fade, FIRE);
        const s = .76 * e.size * (e.calm ? io : back)(seg(end, 0, .16)) * (1 - io(seg(end, .26, .61)));
        stamp(c, sprite('gwon-blast', 216, 172, gwonBlast), x, y - 74 * s, s);
      }
      c.restore();
    },
    // 적마다 푸른 신기전을 꽂고 금빛 촉이 목표에 닿을 때 오방색 불씨를 튀긴다.
    over(c, t, e) {
      const n = t - e.step.echo, end = t - e.step.end;
      if (n >= -.38 && n < .34) {
        const arrow = sprite('gwon-blue-arrow', 120, 30, blueArrow);
        for (const [i, f] of e.foes.entries()) {
          const p = seg(n, -.38 + R(i) * .12, 0);
          if (!p) continue;
          const dx = e.calm ? 34 : 110 + 55 * R(i), dy = e.calm ? 130 : f.y + 40;
          const a = atan2(dy, -dx), s = e.size * .84, dist = 55 * s;
          const x = f.x + dx * (1 - p * p), y = f.y - dy * (1 - p * p);
          stamp(c, arrow, x - dist * cos(a), y - dist * sin(a), s, a, 1 - seg(n, 0, .11));
          if (n >= 0) {
            const r = 23 * (1 - n / .34);
            shape(c, starPts(x, y - 18, r, 5, .45, i), SKY, 2);
            shape(c, starPts(x, y - 18, r * .59, 5, .45, i), WHITE, 0);
          }
        }
      }
      if (e.lv < 3 || !e.endAt || end < -.49 || end >= .84) return;
      const [x, y] = e.endAt, drift = e.calm ? .32 : 1;
      if (end < .12) {
        const p = seg(end, -.49, 0), h = (1 - p * p) * (y + 22) * drift;
        const a = .38, s = .64 * e.size, tip = 107 * s;
        stamp(c, sprite('gwon-great', 68, 228, greatArrow), x + h * Math.tan(a) + tip * sin(a),
          y - h - tip * cos(a), s, a, seg(p, 0, .18) * (1 - seg(end, 0, .12)));
      }
      if (end < 0) return;
      const q = end / .84;
      for (let i = 0; i < (e.calm ? 7 : 20); i++) {
        const dx = (R(i) * 2 - 1) * e.step.r * e.WX * 1.38 * outC(q) * drift;
        const dy = (32 + 154 * R(i + 15)) * sin(PI * q) * drift;
        const r = (7 + 9 * R(i + 9)) * (1 - q * q);
        shape(c, starPts(x + dx, y - 16 - dy + q * q * 24, r, 4, .4, i + q * drift * 4), [GOLD, WHITE, SKY, RED][i % 4], 2 * (1 - q * q));
      }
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

  // 종을 치는 통나무(당목). 앞머리에 금띠와 연꽃을 두른다.
  function bellLog(c) {
    motif(c, 'M10 13 L104 9 Q113 22 104 35 L10 31 Q2 22 10 13Z', '#B4713A', 3.5);
    motif(c, 'M12 14 L103 11 L104 18 L10 20Z', '#E0A765', 0);
    for (const [x, col] of [[12, GOLD], [30, RED], [38, BLUE], [90, GOLD]]) shape(c, [[x, 11], [x + 8, 11], [x + 8, 33], [x, 33]], col, 2);
    oval(c, 10, 22, 6, 10, LEMON, 3); oval(c, 10, 22, 2.5, 5, AMBER);
  }

  // 가늘어진 고리는 먹선만 남지 않게 함께 옅어진다
  const samRing = (c, x, y, rx, ry, w, col) => { if (w < .8) return; c.save(); c.globalAlpha *= min(1, w / 5); ring(c, x, y, rx, ry, w, col); c.restore(); };

  // 땅에 비치는 금빛 수막새 무늬. 둥근 연꽃잎 여덟 장과 오방색 구슬 테.
  function lotusSeal(c) {
    c.translate(240, 100); c.scale(1, .4);
    oval(c, 0, 0, 226, 226, GOLD, 6); oval(c, 0, 0, 206, 206, AMBER);
    for (let i = 0; i < 20; i++) oval(c, 216 * cos(i * TAU / 20), 216 * sin(i * TAU / 20), 10, 10, [BLUE, RED, LEMON, WHITE, INK][i % 5], 3);
    oval(c, 0, 0, 190, 190, GOLD, 5);
    for (let i = 0; i < 8; i++) {
      c.save(); c.rotate(i * PI / 4 + .2);
      motif(c, 'M0 -56 C-66 -78 -66 -160 -24 -170 Q-8 -174 0 -164 Q8 -174 24 -170 C66 -160 66 -78 0 -56Z', LEMON, 5);
      motif(c, 'M0 -76 C-38 -94 -40 -142 -18 -150 Q0 -146 0 -138 Q0 -146 18 -150 C40 -142 38 -94 0 -76Z', AMBER, 0);
      c.restore();
    }
    oval(c, 0, 0, 52, 52, LEMON, 6); for (let i = 0; i < 6; i++) oval(c, 30 * cos(i * PI / 3), 30 * sin(i * PI / 3), 9, 9, AMBER); oval(c, 0, 0, 10, 10, AMBER);
  }

  // 터진 연꽃에서 날리는 꽃잎과 그 속의 뜨거운 불꽃 심.
  function lotusPetal(c) { motif(c, 'M4 14 Q8 -1 32 3 Q26 25 4 14Z', ROSE, 2.5); motif(c, 'M7 13 Q14 4 29 5 Q20 13 7 13Z', '#FFE4EC', 0); }
  function lotusFlare(c) {
    c.translate(50, 68);
    motif(c, 'M-42 0 Q-44 -26 -28 -40 Q-26 -26 -18 -26 Q-18 -52 2 -64 Q0 -44 14 -34 Q18 -42 28 -46 Q46 -22 42 0 Q0 16 -42 0Z', FIRE, 4);
    motif(c, 'M-28 0 Q-28 -16 -20 -22 Q-8 -14 -6 -34 Q4 -48 4 -30 Q14 -14 22 -24 Q32 -10 28 0 Q0 10 -28 0Z', GOLD, 0);
    motif(c, 'M-14 1 Q-12 -12 0 -20 Q14 -10 14 1 Q0 7 -14 1Z', LEMON, 0);
  }

  // 줄마다 핀 연꽃의 자리와 터지는 때. 규칙처럼 가까운 곳부터 왼쪽으로 간다.
  function lotusBeds(e) {
    const { echo, run2 } = e.step, far = e.reach + 34, list = [];
    e.rows.forEach((y, i) => { for (let j = 0; j < 3; j++) { const u = (j + .5 + (i % 2) * .4) / 3; list.push({ x: e.hero.x - u * far, y, pop: echo + u * run2, i: i * 3 + j }); } });
    return list;
  }
  // 범종이 걸리는 자리와 소리가 닿는 넓이.
  const bellAt = e => { const far = e.reach + 34, top = min(...e.rows); return { x: e.hero.x - far * .6, y: max(104, top - 92), gy: (top + max(...e.rows)) / 2, rx: far * .68 }; };

  const samyeong1 = {
    // 염주가 지나간 줄에 봉오리가 맺히고, 차례로 활짝 피며 터진다. 3단계는 땅에 금빛 연꽃 무늬가 뜬다.
    under(c, t, e) {
      if (t < .5) return;
      const { end, gap, dur } = e.step, last = e.lv > 2, flower = sprite('sam-lotus', 68, 45, lotus), head = FXH2.samyeong1.at(t, e);
      const stop = dur[1] - .08;
      if (t < stop) for (const { x, y, pop, i } of lotusBeds(e)) {
        const n = t - pop, grow = seg(x - head, 14, 60), gone = 1 - io(seg(t, stop - .22, stop));
        if (n < 0) { if (grow) stamp(c, flower, x, y + 1, .46 * e.size * (e.calm ? io(grow) : back(grow))); continue; }
        const q = outC(seg(n, 0, .34));
        c.save(); c.globalAlpha *= gone * .9; oval(c, x, y + 6, 40 * e.size * q, 14 * e.size * q, last ? GOLD : FIRE); oval(c, x, y + 6, 27 * e.size * q, 9 * e.size * q, LEMON); c.restore();
        if (n < .36) samRing(c, x, y + 5, 54 * e.size * q, 19 * e.size * q, 8 * (1 - n / .36), last ? GOLD : ROSE);
        const s = e.size * (n < .3 ? (e.calm ? .9 : .55 + .5 * back(seg(n, 0, .13))) : .92);
        if (n < .22) stamp(c, sprite('sam-flare', 100, 80, lotusFlare), x, y - 15 * s, s * (.66 - .3 * seg(n, .1, .22)), 0, 1 - seg(n, .14, .22));
        stamp(c, flower, x, y + 1, s, 0, gone);
      }
      if (!last || t < end - .3) return;
      const b = bellAt(e), a = seg(t, end - .3, end) * (1 - io(seg(t, dur[2] - .4, dur[2] - .04))), k = b.rx / 226;
      const beat = e.calm ? 0 : max(0, ...[0, 1, 2].map(i => t < end + gap * i ? 0 : 1 - seg(t, end + gap * i, end + gap * i + .2)));
      c.save(); c.translate(b.x, b.gy); c.scale(k * (.9 + .1 * a + .05 * beat), k * .92 * (.9 + .1 * a + .05 * beat)); stamp(c, sprite('sam-seal', 480, 200, lotusSeal), 0, 0, 1, 0, a * (.76 + .2 * beat)); c.restore();
      for (let i = 0; i < 3; i++) { // 한 번 칠 때마다 색이 다른 소리 고리 셋이 땅을 따라 퍼진다
        for (let j = 0; j < 3; j++) {
          const q = seg(t, end + gap * i + j * .06, end + gap * i + .46 + j * .06); if (!q || q >= 1) continue;
          const r = b.rx * (.18 + (1.02 - j * .14) * outC(q)); samRing(c, b.x, b.gy, r, r * .4, (j ? 8 : 15) * (1 - q * q), j ? LEMON : [GOLD, ROSE, SKY][i]);
        }
      }
      // 종은 병사 뒤 하늘에 걸리고, 통나무가 세 번 친다
      const g = back(seg(t, end - .34, end - .1)), out = io(seg(t, end + gap * 2 + .26, end + gap * 2 + .54)); if (g <= 0 || out >= 1) return;
      let sway = 0; for (let i = 0; i < 3; i++) { const n = t - end - gap * i; if (n > 0) sway = .2 * sin(n * 17) * (1 - seg(n, 0, .6)); }
      const x = b.x, y = b.y - 40 * (1 - seg(t, end - .34, end - .1)) - 46 * out, s = 1.1 * g, p = (t - end) / gap;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const q = seg(t, end + gap * i + j * .07, end + gap * i + .34 + j * .07); if (q && q < 1) samRing(c, x, y + 50, 60 + 78 * outC(q), 15 + 26 * outC(q), 9 * (1 - q), j ? LEMON : GOLD); }
      stamp(c, sprite('sam-bell', 130, 144, bell), x, y, s, e.calm ? 0 : sway, 1 - out);
      const pull = p > 2 ? 74 * outC(seg(p, 2, 3)) : 42 * Math.abs(sin(PI * p));
      stamp(c, sprite('sam-log', 118, 44, bellLog), x + 50 * s + pull + 56, y + 12, .98, 0, seg(t, end - .24, end - .12) * (1 - out));
      const hit = p < 0 ? 1 : (p % 1) * gap / .13; if (p >= 0 && p < 2.9 && hit < 1) shape(c, starPts(x + 52 * s, y + 12, 34 * (1 - hit * hit), 7, .46, .3), LEMON, 3.5);
    },
    // 꽃잎이 튀고, 종이 울릴 때마다 적 앞에 빛이 번쩍인다.
    over(c, t, e) {
      const { echo, end, gap, dur } = e.step; if (t < echo) return;
      const leaf = sprite('sam-petal', 38, 26, lotusPetal);
      if (t < dur[1]) for (const { x, y, pop, i } of lotusBeds(e)) for (let j = 0; j < (e.calm ? 2 : 4); j++) {
        const q = seg(t, pop, pop + .5); if (!q || q >= 1) break;
        const d = (j - 1.5) * (22 + 14 * R(i + j)), py = y - 16 - 150 * q * (1 - q) * (1 + .7 * R(i * 3 + j)) + 22 * q;
        stamp(c, leaf, x + d * outC(q) * 1.3, py, e.size * .62 * (1 - q * q), i + j * 1.7 + q * 5);
      }
      const flash = (f, n) => { if (n >= 0 && n < .17) shape(c, starPts(f.x, f.y - f.h * .5, 27 * e.size * (1 - (n / .17) ** 2), 5, .42, .4), LEMON, 3); };
      for (const f of e.foes) { const u = (e.hero.x - f.x) / (e.reach + 34); if (u > -.05 && u <= 1.02 && e.rows.some(y => Math.abs(y - f.y) <= 1.95 * e.TZ)) flash(f, t - echo - max(0, u) * e.step.run2); }
      if (e.lv > 2 && t >= end) for (const f of e.foes) if (e.hero.x - f.x < (e.reach + 34) * 1.25) for (let i = 0; i < 3; i++) {
        const n = t - end - gap * i; flash(f, n); if (n >= 0 && n < .3) { const q = n / .3; samRing(c, f.x, f.y - f.h * .45, 12 + 30 * outC(q), 14 + 34 * outC(q), 7 * (1 - q), GOLD); }
      }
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

  // 왼쪽을 보는 얼음 용의 머리. 금빛 뿔과 눈썹, 오방색 갈기.
  function iceHead(c) {
    c.translate(12, 8);
    const mane = [['M112 66 L196 18 L178 48 L214 44 L172 76Z', BLUE], ['M116 78 L212 66 L188 86 L216 98 L166 102Z', RED], ['M114 90 L198 112 L172 116 L188 136 L142 124Z', GOLD], ['M104 100 L168 140 L144 138 L146 158 L108 128Z', NAVY]];
    for (const [d, col] of mane) motif(c, d, col, 4.5);
    motif(c, 'M94 52 C98 26 116 12 148 2 C134 14 128 22 128 30 C142 24 154 24 166 28 C144 34 126 44 116 60Z', GOLD, 4.5); motif(c, 'M102 48 C108 28 120 18 134 10 C120 24 116 34 112 52Z', LEMON, 0);
    motif(c, 'M40 116 C68 126 90 124 112 112 L126 134 C96 150 62 146 38 130Z', WINE, 4.5); motif(c, 'M52 132 C66 120 92 120 104 130 C90 142 66 142 52 132Z', ROSE, 0);
    motif(c, 'M38 130 C62 142 90 142 116 128 C130 134 128 150 112 156 C86 166 52 160 38 146Z', AQUA, 4.5);
    motif(c, 'M10 96 C8 78 22 66 42 68 C54 54 70 48 84 50 C100 38 130 44 144 64 C156 84 150 110 128 124 C112 112 100 110 88 116 C64 124 36 122 22 114 C14 110 10 104 10 96Z', FOAM, 5);
    motif(c, 'M20 110 C44 116 66 114 88 108 C104 100 122 106 130 118 C152 104 154 82 144 66 C140 88 124 98 104 96 C80 98 50 108 14 102Z', SKY, 0);
    for (const x of [30, 52, 74]) motif(c, `M${x} 114 L${x + 13} 116 L${x + 5} 134Z`, WHITE, 2.6);
    motif(c, 'M20 84 C20 74 34 72 38 80 C38 86 30 90 24 88Z', BLUE, 2.6);
    motif(c, 'M70 78 L112 62 Q116 92 90 94 Q74 92 70 78Z', WHITE, 4); oval(c, 92, 80, 8, 10, INK); oval(c, 89, 76, 3, 3.4, WHITE); motif(c, 'M62 72 Q86 60 120 46 Q112 66 70 80Z', GOLD, 3.4);
    c.beginPath(); c.moveTo(26, 98); c.bezierCurveTo(-8, 104, -6, 142, 20, 150); c.moveTo(34, 104); c.bezierCurveTo(24, 134, 34, 168, 62, 170); ink(c, 10); ink(c, 4.5, GOLD);
  }

  // 땅에서 솟는 얼음 기둥. 가장자리에 금빛이 맺힌다.
  function icePillar(c) {
    c.translate(46, 112);
    for (const [d, a, b] of [['M-40 0 L-44 -38 L-34 -62 L-20 -40 L-14 2Z', FOAM, 'M-26 0 L-31 -38 L-34 -62 L-20 -40 L-14 2Z'], ['M14 2 L20 -46 L36 -72 L44 -42 L38 0Z', FOAM, 'M28 1 L33 -44 L36 -72 L44 -42 L38 0Z'], ['M-20 4 L-22 -70 L-2 -104 L20 -66 L20 4Z', WHITE, 'M2 4 L4 -66 L-2 -104 L20 -66 L20 4Z']]) { const p = new Path2D(d); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(p); c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke(p); c.fillStyle = a; c.fill(p); motif(c, b, AQUA, 0); }
  }

  // 깨진 얼음이 사방으로 솟은 꽃. 가운데는 노랗게 달아오른다.
  function iceBurst(c) {
    c.translate(80, 80);
    for (let i = 0; i < 11; i++) { const l = 44 + 32 * R(i * 3 + 1), w = 9 + 5 * R(i + 4); c.save(); c.rotate(i * TAU / 11 + .3 * R(i)); shape(c, [[-w, -14], [-w * .8, -l * .7], [0, -l], [w * .8, -l * .62], [w, -14]], i % 3 ? FOAM : SKY, 3.5); shape(c, [[1, -14], [0, -l], [w * .8, -l * .62], [w, -14]], AQUA, 0); c.restore(); }
    oval(c, 0, 0, 24, 24, GOLD, 3); oval(c, 0, 0, 16, 16, LEMON); oval(c, 0, 0, 8, 8, WHITE);
  }

  // 용이 지나간 자리: 금테를 두른 서릿길.
  function frostTrack(c) {
    c.translate(300, 60);
    motif(c, 'M-292 4 L-262 -28 L-226 -20 L-196 -48 L-132 -34 L-96 -54 L-30 -40 L20 -56 L84 -38 L140 -50 L196 -28 L250 -34 L290 0 L252 30 L204 26 L150 50 L92 36 L30 55 L-34 40 L-92 53 L-150 34 L-206 46 L-250 24Z', GOLD, 5);
    motif(c, 'M-270 3 L-246 -18 L-216 -10 L-188 -36 L-130 -23 L-92 -42 L-28 -29 L22 -44 L82 -27 L136 -38 L190 -18 L242 -24 L272 0 L242 20 L200 16 L148 38 L90 25 L30 43 L-34 29 L-92 41 L-148 23 L-204 34 L-240 15Z', SKY, 0);
    motif(c, 'M-230 2 L-180 -20 L-96 -26 L24 -28 L134 -22 L226 0 L144 22 L28 27 L-94 25 L-190 18Z', FOAM, 0);
  }

  // 적과 적 사이로 튀는 노란 번개 한 가닥.
  function iceSpark(c, a, b, w, i) {
    const up = [], down = [], n = 6; for (let j = 0; j <= n; j++) { const u = j / n, d = j && j < n ? (j % 2 ? 1 : -1) * (9 + 9 * R(i + j)) : 0, x = mix(a[0], b[0], u) + d * .5, y = mix(a[1], b[1], u) + d, h = w * (.35 + .65 * sin(PI * u)); up.push([x, y - h]); down.push([x, y + h]); }
    shape(c, up.concat(down.reverse()), LEMON, 3);
  }

  // 규칙과 같은 자리로 달리는 용. front가 코끝이다.
  function iceFlight(e, t) {
    const { end, run } = e.step, start = e.hero.x + e.WX, n = t - end, u = cl(n / run), y = (e.y0 + e.y1) / 2 - 16;
    return { n, u, start, stop: e.x0, y, run, front: mix(start, e.x0, u) };
  }

  const samyeong = {
    // 얼음이 깨진 자리가 빛나고, 3단계는 얼음 용이 서릿길을 내며 왼쪽 끝까지 난다.
    under(c, t, e) {
      const { echo, end, dur } = e.step; if (t < echo) return;
      const m = t - echo, off = e.lv > 2 ? end : dur[1], fade = 1 - io(seg(t, off - .22, off));
      if (fade > 0) for (const f of e.foes.slice(0, 14)) {
        const q = outC(seg(m, 0, .2)), r = 46 * e.size * q; c.save(); c.globalAlpha *= fade; oval(c, f.x, f.y + 2, r, r * .4, AQUA, 3); oval(c, f.x, f.y + 2, r * .72, r * .28, LEMON); c.restore();
        if (m < .4) samRing(c, f.x, f.y + 2, r * (1 + m * 2), r * .4 * (1 + m * 2), 9 * (1 - m / .4), WHITE);
      }
      if (e.lv < 3 || t < end - .2) return;
      const d = iceFlight(e, t), over = seg(d.n, d.run, d.run + .3), keep = 1 - io(seg(t, dur[2] - .3, dur[2])), wide = (e.y1 - e.y0) * .4;
      if (d.u > .02) { // 서릿길과 뒤따라 솟는 얼음 기둥
        c.save(); c.globalAlpha *= keep * .92; c.translate((d.start + d.front) / 2, d.y + 26); c.scale(max(1, d.start - d.front) / 584, wide / 84); stamp(c, sprite('sam-track', 600, 120, frostTrack), 0, 0); c.restore();
        const ice = sprite('sam-pillar', 94, 122, icePillar), L = [];
        for (let i = 0; i < 11; i++) { const u = (i + .6) / 11, a = d.n - u * d.run - .05; if (a > 0) L.push([mix(d.start, d.stop, u), d.y + 26 + wide * .8 * [-1.05, .95, -.8, .75][i % 4], a, i]); }
        for (const [x, y, a, i] of L.sort((p, q) => p[1] - q[1])) { const s = (.5 + .24 * R(i)) * (e.calm ? io(seg(a, 0, .12)) : back(seg(a, 0, .14))) * (1 - io(seg(a, .42, .68))); if (s > .04) stamp(c, ice, x, y - 52 * s, s, 0, 1, i % 2 ? 1 : -1); }
      }
      if (over >= 1) return;
      const come = seg(t, end - .2, end), s = .98 * back(come), al = come * (1 - over), len = min(330, 40 + d.start - d.front + 60 * come), wave = e.calm ? 0 : t * 9, lift = 70 * io(over);
      const hx = d.front - 60 * over, neck = hx + 128 * s, Y = u => d.y - 34 - lift + 30 * sin((1 - u) * 6.4 + wave) * (1 - u) ** .5, P = [];
      for (let i = 0; i <= 26; i++) { const u = i / 26; P.push([neck + (1 - u) * len, Y(u)]); }
      c.save(); c.globalAlpha *= al;
      for (let i = 0; i < 5; i++) { const u = .12 + i * .17, q = P[Math.round(u * 26)]; stamp(c, sprite('sam-cloud' + i, 92, 62, k => RANKKIT.cloud(k, 36, 33, 25, { col: [FOAM, LEMON, WHITE, '#FFD3DC', '#C9D6F5'][i], shade: [BLUE, GOLD, SKY, RED, NAVY][i], line: [BLUE, AMBER, AQUA, RED, INK][i] })), q[0] + 12, q[1] + (i % 2 ? 26 : -20), .9); }
      const w = u => 30 * s * min(1, .08 + u * 1.7), fin = [], scale = [];
      for (let i = 3; i < 26; i += 2) { const [x, y] = P[i], h = w(i / 26); fin.push([[x - 9, y - h * .7], [x + 12, y - h * 1.95], [x + 13, y - h * .7]]); scale.push([x, y, h]); }
      RANKKIT.batch(c, fin, GOLD, 3.5); RANKKIT.brush(c, P, w, { col: SKY, shade: BLUE, lite: WHITE, dry: 0, lw: 4.5, cap: .3 });
      c.beginPath(); for (const [x, y, h] of scale) if (h > 7) { c.moveTo(x + h * .1, y - h * .5); c.quadraticCurveTo(x + h * .75, y, x + h * .1, y + h * .5); } ink(c, 3, AQUA);
      stamp(c, sprite('sam-icehead', 240, 190, iceHead), hx + 110 * s, Y(1) + 4, s, e.calm ? 0 : .07 * sin(wave)); c.restore();
    },
    // 2단계는 얼음 꽃과 번개가 적마다 터지고, 3단계는 용에 닿은 적이 번쩍인다.
    over(c, t, e) {
      const { echo, end } = e.step, snow = sprite('sam-snow', 52, 52, snowflake);
      if (t > .7 && t < echo) { // 싸움터 둘레에만 드문드문 날리는 눈꽃
        const a = seg(t, .7, 1.02) * (1 - seg(t, 3.8, echo)), speed = e.calm ? .22 : 1;
        for (let i = 0; i < 12; i++) { const q = (R(i + 90) + t * speed * (.47 + R(i) * .38)) % 1, d = i % 2 ? -1 : 1; stamp(c, snow, e.W * .5 + d * (190 + R(i + 21) * 190 + 40 * q), 60 + q * (e.y1 - 70), (i < 6 ? .82 : .5) * sin(PI * q), i + q * 2, a); }
      }
      const m = t - echo, foes = e.foes.slice(0, 14);
      if (m >= 0 && m < .5) {
        if (m < .3) for (let i = 1; i < foes.length; i++) { const a = foes[i - 1], b = foes[i]; if (Math.hypot(a.x - b.x, a.y - b.y) < 260) iceSpark(c, [a.x, a.y - a.h * .5], [b.x, b.y - b.h * .5], 6 * (1 - m / .3), i + Math.floor(e.calm ? 0 : m * 20) * 7); }
        for (const [i, f] of foes.entries()) stamp(c, sprite('sam-burst', 160, 160, iceBurst), f.x, f.y - f.h * .5, .64 * e.size * (e.calm ? io(seg(m, 0, .1)) : back(seg(m, 0, .1))) * (1 - seg(m, .16, .4)), i + m * .5);
        for (const [i, f] of foes.entries()) for (let j = 0; j < 3; j++) { const q = seg(m, 0, .42 + .08 * j), a = j * 2.1 + i; if (q < 1) stamp(c, snow, f.x + cos(a) * 80 * outC(q), f.y - f.h * .5 + sin(a) * 46 * outC(q) + 40 * q * q, .6 * (1 - q), a + q * 3); }
      }
      if (e.lv < 3 || t < end) return;
      const d = iceFlight(e, t);
      for (const f of e.foes) { const hit = cl((d.start - e.WX - f.x + .4 * e.WX) / max(1, d.start - d.stop)) * d.run, n = d.n - hit; if (n < 0 || n > .24) continue; const q = n / .24; shape(c, starPts(f.x, f.y - f.h * .5, 38 * (1 - q * q), 6, .42, .3), LEMON, 3.5); }
      for (let i = 0; i < (e.calm ? 6 : 16); i++) { const q = seg(d.n, d.run + .02 + .08 * R(i), d.run + .3 + .35 * R(i + 5)); if (!q || q >= 1) continue; const a = -.2 - R(i + 3) * 2.8; stamp(c, snow, d.stop + 66 + cos(a) * 170 * outC(q), d.y - 40 + sin(a) * 130 * outC(q) + 90 * q * q, (.5 + .5 * R(i)) * (1 - q * q), i + q * 4); }
    }
  };
  return { gwak1, gwak, gwon1, gwon, samyeong1, samyeong };
})());
