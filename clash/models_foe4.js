// 일본 육지 병사 강화 모형 여섯 개: 창병, 칼잡이, 갑옷 무사의 2단계(은빛 쇠와 검은 옻칠)와 3단계(금빛).
// 1단계(game/models_foes.js)의 얼굴, 몸 비율, 걸음을 그대로 잇는다. TK와 M3_FOES 다음에 붙인다. 앞은 +x.
(() => {
  const { G, m, grp, at, part } = TK, PI = Math.PI, { sin, cos, abs, min, max, hypot } = Math;
  const c = { red: 0xe44036, dark: 0x972638, skin: 0xffcc92, white: 0xfff5e6, ink: 0x1a2140, hair: 0x522e31, lac: 0x30355a, lacL: 0x4d5584, steel: 0xe8eeff, steelD: 0xa3b0cd, gold: 0xffc42e, goldD: 0xe0901c, goldL: 0xffec9c };
  const flat = { flat: true }, thin = { w: .04 }, S2 = [-1, 1], seq = n => Array.from({ length: n }, (_, i) => i);
  const sm = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // 단계별 갑옷 색: 판, 번갈아 놓는 판, 끈, 테두리, 테두리 그늘
  const pal = k => k > 2 ? { plate: c.red, alt: c.lac, chest: c.lac, lace: c.gold, trim: c.gold } : { plate: c.lac, alt: c.red, chest: c.lac, lace: c.red, trim: c.steel };

  // ---------- 도형 도우미
  const oval = (col, x, y, z, a, b = a, d = a, o, seg = 10) => m(G.ball(1, a, b, d, seg), col, [x, y, z], undefined, 1, o);
  const bx = (col, x, y, z, a, b, d, r = 0, o) => m(new THREE.BoxGeometry(a, b, d), col, [x, y, z], [0, 0, r], 1, o);
  const rod = (col, x0, x1, r, o = thin) => m(G.cyl(r, r, x1 - x0, 9), col, [(x0 + x1) / 2, 0, 0], [0, 0, -PI / 2], 1, o);
  const stud = (r, p, col) => m(new THREE.OctahedronGeometry(r), col, p, [0, .4, 0], 1, flat);
  // 단면을 이어 붙인 덩어리. 면이 안쪽을 보면 저절로 뒤집는다
  const loft = R => {
    const T = [], n = R[0].length, mid = r => [0, 1, 2].map(i => r.reduce((a, p) => a + p[i], 0) / n), A = R[0], B = R[R.length - 1], ca = mid(A), cb = mid(B);
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = R[i], b = R[i + 1]; T.push([a[j], b[j], a[e]], [a[e], b[j], b[e]]); }
    for (let j = 0; j < n; j++) { const e = (j + 1) % n; T.push([ca, A[j], A[e]], [cb, B[e], B[j]]); }
    const vol = T.reduce((v, [p, q, r]) => v + p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]), 0);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.flatMap(([p, q, r]) => vol < 0 ? [...p, ...r, ...q] : [...p, ...q, ...r]), 3)); g.computeVertexNormals(); return g;
  };
  // 세로축을 감싸는 휜 판. 각도 0이 앞(+x), 90도가 화면 쪽(+z)
  const arc = (r0, y0, r1, y1, th, a0, a1, n = 3) => loft(seq(n + 1).map(i => { const a = a0 + (a1 - a0) * i / n, p = (r, y) => [cos(a) * r, y, sin(a) * r]; return [p(r0, y0), p(r1, y1), p(r1 - th, y1), p(r0 - th, y0)]; }));
  // 갑옷 판 하나: 판, 아래 테두리, 세로 끈
  const plate = (r0, y0, r1, y1, a0, a1, P, i = 0, n = 3, laces = 0, trim = true) => { const f = t => [r0 + (r1 - r0) * t, y0 + (y1 - y0) * t], [ra, ya] = f(.74), [rb, yb] = f(.06), [rc, yc] = f(.62);
    return [m(arc(r0, y0, r1, y1, .07, a0, a1, n), i % 2 ? P.alt : P.plate, undefined, undefined, 1, thin), trim && m(arc(ra + .025, ya, r1 + .025, y1 - .015, .05, a0 - .01, a1 + .01, n), P.trim, undefined, undefined, 1, flat),
      seq(laces).map(j => { const a = a0 + (a1 - a0) * (j + .5) / laces, d = .05 / r0; return m(arc(rb + .022, yb, rc + .022, yc, .05, a - d, a + d, 1), P.lace, undefined, undefined, 1, flat); })]; };
  // 휜 띠의 윤곽: 가운뎃줄 f(u), 반폭 w(u). 칼날, 뿔, 초승달에 쓴다
  const strip = (f, w, n = 10) => { const L = [], R = []; for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = f(u), a = f(min(1, u + .01)), b = f(max(0, u - .01)), l = hypot(a[0] - b[0], a[1] - b[1]) || 1, h = w(u), nx = -(a[1] - b[1]) / l * h, ny = (a[0] - b[0]) / l * h; L.push([x + nx, y + ny]); R.push([x - nx, y - ny]); } return [...R, ...L.reverse()]; };
  // 나부끼는 천. f(u) → [x, y, z, 반폭, 반두께]
  const cloth = (n, f, tail = 0) => loft(seq(n + 1).map(i => { const [x, y, z, h, d] = f(i / n), q = i === n ? tail : 0; return [[x, y + h, z + d], [x + q, y, z + d], [x, y - h, z + d], [x, y - h, z - d], [x + q, y, z - d], [x, y + h, z - d]]; }));
  // 팔: 소매, 토시, 끝은 손이 덮는다
  const limb = (a, e, b, r, cuff, sleeve = c.red) => { const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...e)).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)); return [m(G.tube([a, e, b], r, r * .92, 6, 7), sleeve), m(G.cyl(r * 1.32, r * 1.16, .24, 8), cuff, [b[0] - v.x * .2, b[1] - v.y * .2, b[2] - v.z * .2], [q.x, q.y, q.z], 1, thin)]; };
  // 여섯 장짜리 나부끼는 천. 도형만 바꿔 끼우므로 메시는 하나다
  const frames = (key, make, w) => { const L = seq(6).map(i => part(key + i, () => make(i / 6 * PI * 2), w).geometry), q = part(key + 0, null); q.userData.play = t => { q.geometry = L[(floorMod(t * 9, 6)) | 0]; }; return q; };
  const floorMod = (a, b) => ((a % b) + b) % b;

  // ---------- 몸
  const legs = P => S2.map(k => [oval(c.ink, 0, .31, k * .236, .16, .24, .16, flat), oval(P.trim, .05, .33, k * .25, .15, .15, .145, thin, 8), oval(c.red, .06, .141, k * .26, .227, .146, .19, thin)]);
  // 가슴 갑옷 o: r 가슴 반지름, skirt [윗반지름, 아랫반지름, 아랫단 높이, 칸 수, 층 수]
  const torso = (P, r, [s0, s1, y1, n, tiers]) => { const y0 = .7, H = (y0 - y1) / tiers;
    return grp(m(G.cyl(.36, .47, .27, 10), c.dark, [0, .5, 0]), m(G.lathe([[0, .64], [r - .06, .64], [r, .76], [r + .02, .92], [r - .07, 1.08], [.26, 1.14], [0, 1.14]], 16), P.chest), [.78, .9].map(y => m(G.cyl(r + .03, r + .03, .05, 16), P.lace, [0, y, 0], undefined, 1, flat)), m(G.lathe([[r - .09, 1.0], [r + .005, 1.0], [r - .04, 1.1], [.3, 1.18], [.24, 1.12]], 16), P.trim, undefined, undefined, 1, thin),
      m(G.cyl(r + .02, r + .03, .1, 14), c.white, [0, .69, 0], undefined, 1, thin), oval(P.trim, r + .04, .69, .06, .085, .085, .11, thin, 8),
      seq(tiers).map(t => seq(n).map(i => { const w = PI * 2 / n, a = (i + (t % 2) * .5) * w, f = (t + 1.25) / tiers, R = q => s0 + (s1 - s0) * min(1, q) + (tiers - t) * .012; return plate(R(t / tiers), y0 - t * H, R(f), y0 - (t + 1.25) * H, a - w / 2 + .05, a + w / 2 - .05, P, tiers - t + (tiers < 2 ? 0 : 1), 2, tiers > 1 ? 0 : 1, t === tiers - 1); })).reverse()); };
  // 어깨 갑옷: 겹친 휜 판이 아래로 갈수록 벌어진다
  const sode = (P, k, r0, r1, n, top, H, all) => at(grp(m(G.dome(r0 + .03, .55, 12), P.trim, [0, top - .03, 0], undefined, 1, thin), seq(n).reverse().map(i => { const R = q => r0 + (r1 - r0) * q / n; return plate(R(i), top - i * H, R(i + 1.2), top - (i + 1.25) * H, k * PI / 2 - 1.45, k * PI / 2 + 1.45, P, P.trim === c.gold ? i : i + 1, 5, 0, all || i === n - 1); })), 0, 0, k * .4, -.16 * k, 0, 0);

  // ---------- 머리(1단계와 같은 얼굴)
  const face = run => grp(oval(c.skin, .08, 0, 0, .46, .43, .49, undefined, 14), oval(run ? c.hair : c.ink, -.12, .035, 0, .461, run ? .51 : .413, .515, thin, 12), S2.map(k => oval(c.ink, .517, run ? .024 : .08, .153 * k, .056, .099, .056, flat)));
  // 목 뒤를 두른 드림
  const guard = (P, n, r0, r1, y0, H, a0) => seq(n).reverse().map(i => { const R = q => r0 + (r1 - r0) * q / n; return plate(R(i), y0 - i * H, R(i + 1.15), y0 - (i + 1.2) * H, a0, PI * 2 - a0, P, i + 1, 9, 0, P.trim === c.gold || i === n - 1); });
  // 삿갓: 2단계는 검은 옻칠에 은테, 3단계는 붉은 두 겹에 두꺼운 금테
  const kasa = k => { const P = pal(k), R = k > 2 ? 1.0 : .94, top = k > 2 ? .54 : .46, col = k > 2 ? c.red : c.lac, sl = (x, d) => [cos(d) * x, .05 + (top - .05) * (1 - x / R) ** .86, sin(d) * x];
    return at(grp(m(G.lathe([[0, 0], [R - .04, -.03], [R, .05], ...[.8, .55, .3, .12].map(q => [q * R, .05 + (top - .05) * (1 - q) ** .86]), [0, top + .02]], 20), col), m(G.lathe([[R - .16, -.05], [R + .05, -.07], [R + .07, .04], [R - .02, .11], [R - .15, .12]], 22), P.trim),
      seq(8).map(i => { const d = (i + .5) * PI / 4; return m(G.tube([sl(R * .86, d), sl(R * .5, d), sl(.1, d)], .036, .03, 4, 5), k > 2 ? c.gold : c.lacL, [0, .015, 0], undefined, 1, flat); }),
      m(G.dome(k > 2 ? .26 : .2, .75, 10), P.trim, [0, top - .1, 0], undefined, 1, thin),
      k > 2 ? [m(G.lathe([[.08, 0], [.13, .06], [.07, .13], [.12, .22], [0, .48]], 8), c.gold, [0, top + .05, 0]), seq(10).map(i => stud(.085, [cos(i * PI / 5) * (R + .05), .0, sin(i * PI / 5) * (R + .05)], c.white))] : oval(c.red, 0, top + .1, 0, .1, .11, .1, thin, 8)), -.08, .25, 0, 0, 0, .36); };
  const headSpear = k => () => grp(face(), S2.map(s => bx(c.red, -.135, -.04, s * .476, .54, .42, .13, 0, thin)), guard(pal(k), 2, .56, .68, .1, .22, 1.35), kasa(k));

  // ---------- 창: +x가 창끝, 원점은 앞손. 2단계는 은빛 큰 날, 3단계는 양쪽 가지가 달린 금빛 날
  const hand = (x, y, z, r = .185) => oval(c.skin, x, y, z, r);
  const tassel = (x, r, col) => m(G.lathe([[0, 0], [r, -.02], [r * .8, .14], [r * .35, .32], [0, .34]], 9), col, [x, 0, 0], [0, 0, -PI / 2]);
  const yari2 = () => [rod(c.lac, -1.25, 1.4, .075), rod(c.steel, -1.38, -1.16, .11), rod(c.red, -.86, -.3, .092), rod(c.red, .2, .5, .092), tassel(1.02, .21, c.red), rod(c.steelD, 1.32, 1.48, .14),
    m(G.ext([[1.46, -.09], [1.7, -.3], [2.46, 0], [1.7, .3], [1.46, .09]], .13), c.steel), m(G.ext([[1.52, -.04], [1.72, -.1], [2.28, 0], [1.72, .1], [1.52, .04]], .19), c.steelD, undefined, undefined, 1, flat)];
  const yari3 = () => { const prong = s => u => [1.7 + .1 * u + .62 * u ** 2.4, s * .7 * sin(min(1, u * 1.12) * PI / 2)];
    return [rod(c.red, -1.25, 1.62, .088), rod(c.gold, -1.42, -1.14, .13), [-.72, .32, .72].map(x => rod(c.gold, x, x + .1, .115, flat)), tassel(1.1, .25, c.white), rod(c.goldD, 1.42, 1.56, .15), oval(c.gold, 1.68, 0, 0, .19, .19, .19),
      m(G.ext([[1.8, -.1], [2.02, -.23], [2.84, 0], [2.02, .23], [1.8, .1]], .15), c.gold), m(G.ext([[1.86, -.04], [2.04, -.09], [2.66, 0], [2.04, .09], [1.86, .04]], .21), c.goldL, undefined, undefined, 1, flat),
      S2.map(s => [m(G.ext(strip(prong(s), u => .125 * (1 - u ** 3) + .008), .14), c.gold), m(G.ext(strip(u => prong(s)(.12 + u * .7), u => .035), .2), c.goldL, undefined, undefined, 1, flat)])]; };
  // 두 팔과 창을 어깨 축에서 함께 돌린다
  const RH = [.1, -.3, .52], DIR = .5, FH = [RH[0] + cos(DIR) * .6, RH[1] + sin(DIR) * .6, .52], TIP = { 2: 2.46, 3: 2.84 };
  const spearArms = k => () => { const u = pal(k).trim; return grp(limb([0, 0, .42], [-.2, -.24, .56], RH, .14, u), limb([.02, 0, -.4], [.5, -.24, -.06], FH, .14, u), at(grp(k > 2 ? yari3() : yari2(), hand(0, 0, .02), hand(-.6, 0, .02)), ...FH, 0, 0, DIR)); };

  // ---------- 칼: +x가 칼끝, 원점은 손, 날은 아래쪽
  const blade = (x0, L, w, bend, k) => { const f = u => [x0 + u * L, bend * L * u * u], W = u => w / 2 * (.86 + .3 * u) * (u < .84 ? 1 : max(.02, (1 - u) / .16)), up = u => { const [x, y] = f(u); return [x, y + w * .24]; };
    return [m(G.ext(strip(f, W, 12), .12), c.steel), m(G.ext(strip(u => up(.01 + u * .83), u => w * .13, 8), .17), k > 2 ? c.gold : c.steelD, undefined, undefined, 1, flat)]; };
  const guardDisc = (x, r, k) => [rod(k > 2 ? c.gold : c.steelD, x, x + .09, r, thin), rod(c.goldD, x + .06, x + .16, r * .5, flat)];

  // ---------- 등 깃발. 원점은 깃대 아래, 천은 뒤로 나부낀다. 무늬는 물결과 세모뿐이다
  const banner = (H, w, h) => ph => { const wave = x => [sin(x * 4.4 - ph) * .11 * min(1, x * 2.4), -sin(x * 3.2 - ph) * .05 * min(1, x * 2)], Y = H - .16;
    const pc = (x0, x1, y, hh, d, col, o, n = 6) => m(cloth(n, u => { const x = x0 + (x1 - x0) * u, [z, dy] = wave(x); return [-x, Y + (typeof y === 'function' ? y(u) : y) + dy, z, typeof hh === 'function' ? hh(u) : hh, d]; }), col, undefined, undefined, 1, o);
    return grp(m(G.cyl(.045, .06, H, 7), c.lac, [0, H / 2, 0]), m(G.cyl(.045, .045, w + .16, 6), c.gold, [-w / 2 + .02, H - .04, 0], [0, 0, PI / 2], 1, thin), m(G.lathe([[.06, 0], [.12, .08], [0, .32]], 7), c.gold, [0, H, 0]),
      pc(0, w + .07, -h / 2, h / 2 + .07, .022, c.gold), pc(.05, w, -h / 2, h / 2, .05, c.red, flat), pc(.05, w, u => -h * .3 + .07 * sin(u * PI * 3), .075, .068, c.white, flat, 9), pc(.05, w, u => -h * .47 + .07 * sin(u * PI * 3), .045, .068, c.gold, flat, 9),
      seq(2).map(i => pc(w * (.12 + .44 * i), w * (.5 + .44 * i), u => -h * .9 + max(.004, h * .13 * (1 - abs(u * 2 - 1))), u => max(.004, h * .13 * (1 - abs(u * 2 - 1))), .068, c.gold, flat, 4))); };

  // ---------- 움직임 공통
  // 공격한 순간부터 0.1초에 끝까지 휘두르고 0.4초에 제자리로 온다
  const swing = h => h < 0 || h >= .4 ? 0 : h < .1 ? 1 - (1 - h / .1) ** 2.4 : 1 - sm(h, .2, .4);
  const read = s => ({ move: s.move || 0, shoot: s.shoot ?? 9, stun: s.stun || 0, seed: s.seed || 0 });
  // 무기 끝이 맞는 자리를 공격 자세에서 재어 둔다
  const finish = (root, tool, tip) => { root.userData.anim(0, { shoot: .1 }); root.updateMatrixWorld(true); root.userData.muzzle = tool.localToWorld(new THREE.Vector3(...tip)).toArray().map(v => +v.toFixed(2)); root.userData.anim(0, {}); return root; };

  // ---------- 창병
  const spear = k => () => { const N = 'foe4.spear' + k, P = pal(k), three = k > 2;
    const body = part(N + '.body', () => grp(legs(P), three ? torso(P, .45, [.44, .68, .32, 7, 2]) : torso(P, .43, [.42, .58, .38, 6, 1]), S2.map(s => sode(P, s, .2, three ? .42 : .34, three ? 3 : 2, 1.08, three ? .17 : .2))));
    const head = at(part(N + '.head', headSpear(k)), 0, 1.425), arms = at(part(N + '.arms', spearArms(k), .055), 0, .98), root = grp(body), fl = three && at(frames(N + '.flag', banner(2.9, .78, 1.5), .055), -.34, .6, -.14); head.rotation.y = -.34; body.add(head, arms); if (fl) body.add(fl);
    root.userData.anim = (t, q) => { const s = read(q), p = t * 9 + s.seed, walk = s.move * sin(p), stun = s.stun * sin(t * 18), st = swing(s.shoot);
      body.position.set(.3 * st, abs(walk) * .12 + .1 * sin(st * PI), 0); body.rotation.set(walk * .08 + stun * .17, 0, .032 * walk - .15 * st);
      head.rotation.z = .08 + .035 * sin(p * .55) + stun * .18 + .1 * st; arms.rotation.z = (three ? .54 : .42) + .06 * walk - (three ? .76 : .64) * st; arms.position.x = .14 * st;
      if (fl) { fl.userData.play(t + s.seed); fl.rotation.set(0, sin(t * 3 + s.seed) * .16, .02 + .14 * st + .05 * walk); } };
    return finish(root, arms, [FH[0] + cos(DIR) * TIP[k], FH[1] + sin(DIR) * TIP[k], FH[2]]); };

  // ---------- 칼잡이
  const headRun = k => () => { const P = pal(k), three = k > 2;
    return grp(face(true), oval(c.hair, 0, .3, 0, .514, .247, .52, flat, 12), m(G.cyl(.565, .575, .2, 16), c.white, [0, .287, 0], undefined, 1, thin), m(arc(.62, .42, .63, .15, .07, -.95, .95, 8), P.trim), oval(c.hair, -.32, .5, 0, .35, .22, .26, thin), oval(three ? c.gold : c.red, -.3, .7, 0, .17, .1, .17, thin, 8), m(G.tube([[-.3, .66, 0], [-.42, .92, 0], [-.7, .98, 0]], .15, .04, 6, 7), c.hair),
      three ? [m(arc(.66, .39, .67, .18, .05, -.3, .3, 3), c.red, undefined, undefined, 1, flat),
        at(grp(S2.map(s => [m(G.tube([[s * .14, 0, 0], [s * .5, .08, 0], [s * .74, .36, 0], [s * .68, .77, 0]], .17, .014, 11, 8), c.gold), m(G.cyl(.185, .185, .09, 9), c.goldD, [s * .36, .045, 0], [0, 0, PI / 2 + s * .15], 1, flat)]), oval(c.gold, 0, .02, .04, .2, .2, .17), oval(c.red, 0, .02, .18, .1, .1, .07, flat, 8)), .43, .42, .16, -.1, .72, 0)]
        : [stud(.075, [.655, .285, .0], c.red), S2.map(s => stud(.06, [cos(.55) * .66, .285, s * sin(.55) * .66], c.red)), oval(c.white, -.57, .22, 0, .17, .16, .19, thin)]); };
  // 머리띠 두 가닥. 끝은 붉다
  const tails = ph => grp(S2.map(k => { const f = u => { const x = u * 2.35; return [-x, k * (.05 + .16 * u) + sin(x * 3 - ph + k * .7) * .13 * min(1, x), k * .1 + sin(x * 2.4 - ph) * .1 * u, .085 + .05 * u]; }; return [m(cloth(10, u => [...f(u), .035], .16), c.white, undefined, undefined, 1, thin), m(cloth(3, u => { const q = f(.78 + .15 * u); return [q[0], q[1], q[2], q[3] + .004, .055]; }), c.red, undefined, undefined, 1, flat)]; }));
  // 붉은 목도리 두 가닥. 뒤로 갈수록 넓어지고 끝에 금빛 줄이 있다
  const scarf = ph => grp(S2.map(k => { const L = k > 0 ? 2.25 : 1.75, f = u => { const x = u * L; return [-x, (k > 0 ? .1 : -.16) * u * 1.4 + sin(x * 2.7 - ph + k * .6) * .17 * min(1, x * .9), k * .13 + sin(x * 2.2 - ph) * .12 * u, .13 + .13 * u]; }; return [m(cloth(11, u => [...f(u), .05], .2), k > 0 ? c.red : c.dark), m(cloth(2, u => { const q = f(.8 + .07 * u); return [q[0], q[1], q[2], q[3] + .004, .07]; }), c.gold, undefined, undefined, 1, flat)]; }));
  const HR = [.5, .02, .1], BETA = -.22;
  const slash = k => () => { const P = pal(k); return grp(limb([0, 0, 0], [.26, -.08, .06], HR, .135, P.trim), at(k > 2 ? grp(rod(c.red, -.36, .3, .085), rod(c.gold, -.46, -.32, .13), [-.2, .12].map(x => rod(c.gold, x, x + .07, .1, flat)), guardDisc(.27, .29, 3), blade(.34, 1.84, .48, .07, 3), hand(0, 0, .02, .2))
    : grp(rod(c.red, -.24, .2, .07), rod(c.steelD, -.3, -.2, .1), guardDisc(.18, .2, 2), blade(.24, 1.18, .25, .09, 2), hand(0, 0, .02)), ...HR, 0, 0, BETA)); };
  const leg = () => grp(oval(c.ink, 0, -.1, 0, .175, .23, .175, thin), m(G.cyl(.125, .115, .16, 8), c.white, [.01, -.26, 0], undefined, 1, thin), oval(c.red, .06, -.36, 0, .2, .115, .155, thin));
  const runner = k => () => { const N = 'foe4.runner' + k, P = pal(k), three = k > 2, tip = three ? 2.18 : 1.42;
    const body = part(N + '.body', () => grp(torso(P, .41, three ? [.42, .6, .44, 7, 2] : [.4, .52, .46, 6, 1]), S2.map(s => sode(P, s, .2, three ? .43 : .38, three ? 3 : 2, 1.1, three ? .16 : .2)), three && [limb([.02, .94, -.42], [.28, .74, -.5], [.52, .92, -.4], .135, P.trim), hand(.55, .94, -.4, .2), m(G.torus(.33, .155, 14, 8), c.red, [0, 1.12, 0], [PI / 2, 0, 0], [1, 1, .85]), oval(c.red, -.36, 1.1, .1, .19)]));
    const head = at(part(N + '.head', headRun(k)), 0, 1.425), near = at(part(N + '.slash', slash(k), .055), 0, .96, .44), far = !three && at(part(N + '.slash', null), 0, .96, -.5), tail = frames(N + '.tail', three ? scarf : tails, .05), L = S2.map(s => at(part('foe4.leg', leg, .05), 0, .46, s * .2)), root = grp(body, L);
    head.rotation.y = -.3; body.add(head, near); if (far) body.add(far); if (three) body.add(at(tail, -.38, 1.12, .06)); else head.add(at(tail, -.6, .22));
    root.userData.anim = (t, q) => { const s = read(q), p = t * 15 + s.seed, walk = s.move * sin(p), stun = s.stun * sin(t * 18), st = swing(s.shoot), s2 = swing(s.shoot - .05), lean = -.53 - .12 * st;
      body.position.set(-.36 + .34 * st, abs(walk) * .12 - .04 + .16 * sin(st * PI), 0); body.rotation.set(walk * .08 + stun * .17, 0, lean + .032 * walk); head.rotation.z = .68 + .035 * sin(p * .55) + stun * .18 + .08 * st;
      near.rotation.z = (three ? 3.36 : 3.5) - lean + .06 * walk - (three ? 3.12 : 3.3) * st; near.rotation.x = -.1 * st;   // 뒤로 늘어뜨린 칼을 머리 위로 크게 넘겨 앞을 벤다
      if (far) far.rotation.z = 1.0 - lean - .06 * walk - 1.25 * s2;
      tail.userData.play(t * 1.25 + s.seed); tail.rotation.z = three ? -lean - .06 - .1 * s.move + .05 * sin(p) : -.095 - .1 * s.move + .06 * sin(p);
      L.forEach((g, i) => { const d = S2[i], a = (1 - min(1, s.move)) * .5 * d + d * walk * .75 + st * .3 * d; g.rotation.z = a; g.position.set(-.13 + .2 * st, .46 + abs(walk) * .06 + .1 * sin(st * PI), .2 * d); }); };
    return finish(root, near, [HR[0] + cos(BETA) * tip, HR[1] + sin(BETA) * tip, HR[2]]); };

  // ---------- 갑옷 무사
  const kabuto = k => { const P = pal(k), three = k > 2;
    const horn = s => u => [s * (.06 + .64 * sin(u * 2.15)), 1.22 * u ** 1.25], moon = u => { const a = -PI / 2 + (u - .5) * 4.75; return [cos(a) * .72, .73 + sin(a) * .72]; };
    return at(grp(guard(P, three ? 3 : 2, .6, three ? .94 : .8, .1, three ? .17 : .2, 1.3), m(G.cyl(.565, .62, .13, 18), P.trim, [0, .06, 0]), m(G.dome(.55, .76, 16), c.lac, [0, .11, 0]), seq(3).map(i => m(G.torus(.545, .04, 12, 5, PI), P.trim, [0, .11, 0], [0, i * PI / 3 + .3, 0], [1, .775, 1], flat)), m(G.lathe([[.14, 0], [.17, .07], [.08, .13], [0, .2]], 9), P.trim, [0, .51, 0], undefined, 1, thin), m(G.ball(.3, .95, .22, 1.6, 12), three ? c.goldD : c.steelD, [.5, .04, 0], [0, 0, -.2], 1, thin),
      S2.map(s => at(grp(m(G.box(.36, .36, .09, .08), P.trim), m(G.box(.22, .22, .13, .05), c.red, undefined, undefined, 1, flat)), .06, -.02, s * .7, 0, s * .35, .2)),
      at(three ? grp(m(G.ext(strip(moon, u => .27 * sin(PI * u) ** .8 + .006, 22), .12), c.gold), m(G.ext(strip(u => { const a = -PI / 2 + (u - .5) * 3.4; return [cos(a) * .79, .73 + sin(a) * .79]; }, u => .055 * sin(PI * u) ** .6 + .004, 16), .18), c.goldL, undefined, undefined, 1, flat), oval(c.gold, 0, .1, .06, .2, .2, .14), oval(c.red, 0, .1, .17, .12, .12, .08, flat, 8))
        : grp(S2.map(s => [m(G.ext(strip(horn(s), u => .13 * (1 - u ** 4) + .008, 12), .11), c.steel), m(G.ext(strip(u => horn(s)(.12 + .68 * u), u => .035, 8), .16), c.steelD, undefined, undefined, 1, flat)]), oval(c.steel, 0, .06, .05, .21, .21, .14), oval(c.red, 0, .06, .16, .13, .13, .08, flat, 8)), three ? .34 : .42, .2, .1, -.42, three ? 1.0 : .68, 0)), -.045, .23, 0, 0, 0, .24); };
  const tachi = k => () => k > 2 ? grp(rod(c.red, -.4, .4, .09), rod(c.gold, -.5, -.36, .14), [-.05, .02].map(x => rod(c.gold, x, x + .05, .105, flat)), tassel(-.86, .15, c.red), guardDisc(.38, .31, 3), blade(.46, 1.74, .5, .08, 3), hand(-.2, 0, .03, .2), hand(.2, 0, -.03, .2))
    : grp(rod(c.red, -.26, .24, .08), rod(c.steelD, -.35, -.22, .12), guardDisc(.22, .27, 2), blade(.29, 1.6, .38, .09, 2), hand(0, 0, .02, .2));
  const HA = { 2: [.52, -.14, .16], 3: [.66, -.14, .22] };
  const armor = k => () => { const N = 'foe4.armor' + k, P = pal(k), three = k > 2, u = P.trim;
    const body = part(N + '.body', () => grp(legs(P), three ? torso(P, .5, [.5, .8, .3, 7, 2]) : torso(P, .47, [.46, .66, .34, 6, 1]), S2.map(s => sode(P, s, three ? .3 : .27, three ? .64 : .52, 3, 1.14, three ? .2 : .17, three)), three ? [m(G.lathe([[.3, 1.0], [.52, 1.02], [.56, 1.1], [.46, 1.16], [.3, 1.14]], 14), c.gold), bx(c.lac, -.52, .86, 0, .2, .56, .7, 0, thin)] : [limb([0, .98, -.46], [.22, .7, -.56], [.44, .8, -.42], .15, u), hand(.47, .82, -.42, .2)]));
    const head = at(part(N + '.head', () => grp(face(), S2.map(s => bx(c.red, -.135, -.04, s * .476, .54, .42, .13, 0, thin)), kabuto(k))), 0, 1.425), H = HA[k];
    const arms = at(part(N + '.arms', () => three ? grp(limb([0, 0, .5], [.24, -.3, .56], H, .155, u), limb([.02, 0, -.46], [.46, -.32, -.22], H, .155, u)) : grp(limb([0, 0, 0], [.2, -.27, .12], H, .155, u))), 0, .99, three ? 0 : .48), sword = at(part(N + '.sword', tachi(k), .06), ...H), root = grp(body), fl = three && [frames(N + '.flag', banner(1.95, .44, 1.1), .055), frames(N + '.flag', banner(1.95, .44, 1.1), .055)];
    arms.add(sword); head.rotation.y = -.34; body.add(head, arms); if (fl) body.add(...fl); body.scale.set(1.15, 1.09, 1.18);
    root.userData.anim = (t, q) => { const s = read(q), p = t * 9 + s.seed, walk = s.move * sin(p), stun = s.stun * sin(t * 18), st = swing(s.shoot), A = three ? .3 - .42 * st : .22 - .5 * st;
      body.position.set(.26 * st, abs(walk) * .12 + .1 * sin(st * PI), 0); body.rotation.set(walk * .08 + stun * .17, 0, .032 * walk - .12 * st);
      head.rotation.z = (three ? -.12 : -.19) * (1 - s.move) * (1 - st) + .035 * sin(p * .55) + stun * .18; arms.rotation.z = A;
      sword.rotation.z = (three ? 1.08 - 1.16 * st : .8 - .94 * st) - A + .05 * walk;   // 팔은 어깨에서, 칼은 손목에서 한 번 더 꺾인다
      if (fl) fl.forEach((g, i) => { g.userData.play(t + s.seed + i * .31); g.position.set(-.44, i ? .7 : .62, i ? -.36 : .16); g.rotation.set(0, sin(t * 3 + s.seed + i) * .16, (i ? .32 : .02) + .12 * st + .05 * walk); }); };
    return finish(root, sword, [three ? 2.2 : 1.89, .12, 0]); };

  const old = M3_FOES.build, make = { spear2: spear(2), spear3: spear(3), runner2: runner(2), runner3: runner(3), armor2: armor(2), armor3: armor(3) };
  Object.assign(M3_FOES.size, { spear2: 3.4, spear3: 3.7, runner2: 3.3, runner3: 3.5, armor2: 3.2, armor3: 3.6 });
  M3_FOES.build = id => Object.prototype.hasOwnProperty.call(make, id) ? make[id]() : old(id);
})();
