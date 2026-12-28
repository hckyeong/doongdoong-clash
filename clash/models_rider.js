// 말 탄 병사: 조선 기병 rider 1·2·3단계와 일본 기마 무사 kiba 1·2·3단계.
// 말은 만드는 법 하나를 색과 갑옷만 바꿔 나눠 쓴다. TK, M3_UNITS, M3_FOES와 다른 모형 파일 다음에 붙인다.
(() => {
  const { G, m, grp, at, part, INK } = TK, PI = Math.PI, { sin, cos, abs, min, max, sqrt } = Math, S2 = [-1, 1], N0 = [0, 0, 0];
  const c = { blue: 0x2468dd, navy: 0x1a49ad, white: 0xfff6e6, hat: 0x343a58, boot: 0x3a3f5c, hair: 0x2b3050, wood: 0xa8623a, woodD: 0x84492c, gold: 0xffc42e, goldD: 0xe0901c, steel: 0xe3eaf5, steelD: 0xa9b5cf, iron: 0x5b6482, black: 0x2c2f48, red: 0xe44036, redD: 0xb3262e };
  const flat = { flat: true }, thin = { w: .04 }, seq = n => Array.from({ length: n }, (_, i) => i);
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), geo = (key, make, w) => part(key, make, w).geometry;
  const k01 = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const stud = (r, p, col) => m(new THREE.OctahedronGeometry(r), col, p, [0, .4, 0], 1, flat);
  const tube = (col, pts, a, b = a, o, seg = 6, rad = 6) => m(G.tube(pts, a, b, seg, rad), col, N0, N0, 1, o);
  const oval = (col, x, y, z, a, b = a, d = a, o, n = 8) => m(G.ball(1, a, b, d, n), col, [x, y, z], N0, 1, o);
  const rod = (col, x, r, l, o, r2 = r) => m(G.cyl(r2, r, l, 8), col, [x, 0, 0], [0, 0, -PI / 2], 1, o);   // 앞(+x)으로 누운 봉
  const loft = rings => { const P = [], tri = (...a) => a.forEach(p => P.push(...p)), n = rings[0].length, mid = r => r.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + p[2] / n], [0, 0, 0]);
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = rings[i], b = rings[i + 1]; tri(a[j], b[j], a[e]); tri(a[e], b[j], b[e]); }
    const a = rings[0], b = rings[rings.length - 1], ca = mid(a), cb = mid(b); for (let j = 0; j < n; j++) { const e = (j + 1) % n; tri(ca, a[j], a[e]); tri(cb, b[e], b[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  // 뒤로(-x) 나부끼는 천. 원점은 깃대 쪽 가운데
  const cloth = (w, h, d = .03, tail = 0, y0 = 0) => { const R = []; for (let i = 0; i <= 5; i++) { const x = w * i / 5, z = sin(x * 5) * .08 * min(1, x * 3), y = y0 - sin(x * 4) * .04, xm = i === 5 ? x - tail : x, q = (X, Y, D) => [-X, y + Y, z + D]; R.push([q(x, h / 2, d), q(xm, 0, d), q(x, -h / 2, d), q(x, -h / 2, -d), q(xm, 0, -d), q(x, h / 2, -d)]); } return loft(R); };

  // ---------- 말. 통통한 몸통과 짧은 다리. 원점은 발밑, 앞은 +x
  const CY = .92, BODY = [[0, -.92], [.27, -.87], [.44, -.68], [.51, -.38], [.49, 0], [.51, .36], [.41, .62], [.22, .76], [0, .8]];
  const RX = x => { for (let i = 0; i + 1 < BODY.length; i++) if (x <= BODY[i + 1][1]) { const [a, p] = BODY[i], [b, q] = BODY[i + 1]; return a + (b - a) * max(0, x - p) / (q - p); } return 0; };
  // 등에 걸친 천이나 갑옷: x0에서 x1까지 몸을 감싸고 양옆으로 y까지 내려온다
  const drape = (x0, x1, off, y, flare = .05, lo = .3, n = 4) => { const R = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, r = max(lo, RX(x)) + off, o = [], u = []; for (let j = 0; j <= 8; j++) { const a = PI * j / 8; o.push([x, CY + sin(a) * r, cos(a) * r]); u.push([x, CY + sin(a) * (r - .09), cos(a) * (r - .09)]); }
      R.push([[x, y, r + flare], ...o, [x, y, -r - flare], [x, y, -r - flare + .09], ...u.reverse(), [x, y, r + flare - .09]]); } return loft(R); };
  const HORSE = {
    rider: { coat: 0xb5673a, dark: 0x6b3a26, muz: 0xf0c491, sock: c.white, blaze: c.white, hoof: 0x4a3038, cloth: c.blue, strap: c.redD },
    kiba: { coat: 0x434968, dark: 0x1f2238, muz: 0x737b9e, sock: 0x5a6184, blaze: 0xd9deee, hoof: 0x1f2238, cloth: c.red, strap: c.red }
  };
  const metal = k => k > 2 ? c.gold : c.steel;
  const trunk = (id, k) => { const h = HORSE[id], jp = id === 'kiba', M = metal(k), rim = k > 2 ? c.gold : k > 1 ? c.steel : jp ? c.white : c.gold, skirt = k > 1 && (jp ? k > 2 ? c.black : c.iron : k > 2 ? c.navy : c.steelD), low = k > 2 ? .5 : .62;
    return grp(m(G.lathe(BODY, 14), h.coat, [0, CY, 0], [0, 0, -PI / 2]), S2.map(s => [oval(h.coat, -.52, .8, .27 * s, .32, .38, .26), oval(h.coat, .44, .78, .25 * s, .27, .34, .24)]),
      // 안장 천과 안장
      m(drape(-.5, .26, .07, .56, .08), rim), m(drape(-.44, .2, .1, .66, .075), h.cloth, N0, N0, 1, flat), m(G.box(.7, .16, .56, .07), c.woodD, [-.12, 1.46, 0]), S2.map(s => m(G.box(.14, .3, .5, .06), k > 1 ? M : c.wood, [-.12 + .36 * s, 1.55, 0], [0, 0, -.2 * s])),
      // 1단계는 가슴띠, 2단계부터 앞뒤로 말 갑옷
      !skirt && [m(G.torus(.5, .055, 16, 5), h.strap, [.38, .98, 0], [0, PI / 2, .25], 1, thin), oval(c.gold, .79, .86, 0, .1, .12, .12)],
      skirt && [[-.93, -.5], [.27, .8]].map(([a, b]) => [m(drape(a, b, .07, low, .08, .48), skirt), S2.map(s => seq(k > 2 ? 3 : 2).map(j => [seq(2).map(q => { const x = a + (b - a) * (.28 + .44 * q), y = low + .16 + j * .22; return m(bx(.13, .13, .05), j % 2 ? M : jp || k > 2 ? c.red : c.blue, [x, y, s * (.645 - j * .035)], [0, 0, PI / 4], 1, flat); })])), S2.map(s => m(bx(b - a + .06, .1, .12), rim, [(a + b) / 2, low, s * .6], N0, 1, thin))]),
      skirt && [m(G.box(.14, .62, .74, .06), k > 2 ? c.gold : skirt, [.87, .8, 0], [0, 0, .1]), oval(k > 2 ? c.red : M, .96, .84, 0, .09, .16, .16)]); };
  // 머리와 목. 원점은 목 밑동. 큰 눈과 넓은 콧잔등으로 옆에서도 말로 읽히게 한다
  const face = (id, k) => { const h = HORSE[id], M = metal(k), jp = id === 'kiba';
    return grp(tube(h.coat, [[-.12, -.22, 0], [.1, .16, 0], [.3, .5, 0]], .4, .29), oval(h.coat, .4, .6, 0, .36, .33, .31, undefined, 10), m(G.cap(.25, .66, 8), h.coat, [.62, .46, 0], [0, 0, 1.05]), oval(h.muz, .84, .33, 0, .25, .235, .27, undefined, 10),
      S2.map(s => [oval(INK, 1.03, .4, .11 * s, .035, .05, .04, flat, 6), oval(c.white, .52, .64, .265 * s, .115, .135, .07, thin, 9), oval(INK, .55, .63, .315 * s, .065, .095, .04, flat, 8), at(grp(m(G.cone(.12, .34, 6), h.coat, [0, .15, 0], N0, [1, 1, .7])), .26, .84, .17 * s, .25 * s, 0, .15)]),
      // 갈기: 앞머리와 목덜미의 덩어리
      [[.42, .92, .15, .14], [.12, .86, .21, .19], [-.1, .64, .22, .19], [-.26, .38, .22, .19], [-.38, .12, .2, .18]].map(([x, y, r, z]) => oval(k > 2 ? jp ? c.red : h.dark : h.dark, x, y, 0, r, r, z, undefined, 7)),
      k < 2 ? m(G.box(.4, .07, .15, .03), h.blaze, [.72, .73, 0], [0, 0, -.6], 1, flat) : [m(G.box(.62, .13, .36, .05), M, [.71, .73, 0], [0, 0, -.62]), oval(k > 2 && !jp ? c.blue : c.red, .67, .83, 0, .08, .08, .09, flat, 7)],
      // 굴레와 고삐
      m(G.torus(.275, .042, 12, 4), h.strap, [.7, .42, 0], [0, PI / 2 - .05, 0], 1, flat), S2.map(s => [tube(h.strap, [[.68, .42, .28 * s], [.42, .32, .36 * s], [.05, .36, .36 * s], [-.3, .56, .22 * s]], .04, .04, flat, 6, 5), oval(c.gold, .68, .42, .28 * s, .07, .07, .05, flat, 7)]),
      // 이마 장식: 조선은 붉은 술, 일본은 금빛 뿔
      k > 1 && (jp ? S2.map(s => tube(c.gold, [[.36, .9, .1 * s], [.5, 1.1, .2 * s], [.44, k > 2 ? 1.42 : 1.26, .24 * s]], .075, .015, undefined, 5, 6)) : [m(G.cyl(.05, .07, .2, 7), c.gold, [.4, 1.02, 0]), oval(c.red, .38, 1.2, 0, .13, k > 2 ? .24 : .17, .13)])); };
  const leg = id => { const h = HORSE[id]; return grp(m(G.cyl(.19, .15, .5, 8), h.coat, [0, -.2, 0]), m(G.cyl(.165, .185, .15, 8), h.sock, [.01, -.36, 0]), m(G.cyl(.18, .215, .17, 9), h.hoof, [.03, -.5, 0])); };
  const tail = (id, k) => grp(tube(HORSE[id].dark, [[.08, 0, 0], [-.2, .1, 0], [-.42, -.12, 0], [-.46, -.5, 0]], .13, .2, undefined, 6, 6), oval(HORSE[id].dark, -.45, -.52, 0, .19, .24, .17, undefined, 7), k > 1 && m(G.cyl(.18, .18, .11, 8), k > 2 ? c.gold : c.red, [-.2, .08, 0], [0, 0, 1.1], 1, thin));

  // ---------- 사람. 원점은 안장 위 엉덩이. 얼굴과 비율은 걷는 병사와 같다
  const boot = (s, col, trim) => at(grp(m(G.ball(.21, 1.35, .75, 1.05, 9), col, [.07, 0, 0]), m(G.cyl(.21, .21, .08, 9), trim, [.07, -.12, 0], N0, [1.3, 1, 1])), .2, -.42, .62 * s);
  const arm = (from, el, to, r, sleeve, cuff, skin) => { const a = new THREE.Vector3(...to).sub(new THREE.Vector3(...el)).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a)), p = d => [to[0] + a.x * d, to[1] + a.y * d, to[2] + a.z * d];
    return [m(G.tube([from, el, to], r * .95, r, 5, 7), sleeve), m(G.cyl(r * 1.3, r * 1.2, .16, 8), cuff, p(-.14), [q.x, q.y, q.z]), m(G.ball(r * 1.32, 1, 1, 1, 9), skin, p(.06))]; };
  const LOOK = { rider: { skin: 0xffd9b0, main: c.blue, pant: c.white, boot: c.boot, sole: c.white, belt: c.navy, cuff: c.white }, kiba: { skin: 0xffcc92, main: c.red, pant: c.black, boot: c.red, sole: c.redD, belt: c.white, cuff: c.redD } };
  const torso = (id, k) => { const L = LOOK[id], jp = id === 'kiba', M = metal(k), rim = k > 1 ? M : jp ? c.black : c.navy, P = [[0, -.12], [.55, -.12], [.6, -.04], [.48, .24], [.45, .44], [.32, .7], [0, .75]];
    return grp(m(G.lathe(P, 14), L.main), m(G.cyl(.49, .515, .14, 14), k > 1 ? jp ? c.black : c.red : L.belt, [0, .22, 0]), oval(k > 1 ? M : L.belt, .5, .22, 0, .08, .11, .14),
      S2.map(s => [tube(L.pant, [[.02, -.02, .3 * s], [.2, -.1, .56 * s], [.14, -.4, .6 * s]], .2, .16), boot(s, L.boot, L.sole), m(G.box(.44, .44, .1, .07), k > 1 && !jp ? c.navy : L.main, [.02, -.1, .62 * s], [-.3 * s, 0, 0]), m(bx(.46, .07, .12), rim, [.02, -.3, .69 * s], [-.3 * s, 0, 0], 1, flat)]),
      jp ? [[.4, .5].map((y, i) => m(G.cyl(.46 - i * .04, .48 - i * .02, .05, 14), k > 2 ? c.gold : k > 1 ? c.steel : c.black, [0, y, 0], N0, 1, flat)), S2.map(s => at(grp(m(G.box(.46, .17, .14, .04), k > 1 ? c.black : c.red, [0, 0, 0]), m(G.box(.48, .17, .14, .04), c.red, [0, -.17, .05]), m(bx(.5, .06, .17), k > 2 ? c.gold : k > 1 ? c.steel : c.black, [0, -.28, .06], N0, 1, flat)), 0, .56, .5 * s, -.35 * s, s < 0 ? PI : 0, 0))]
        : k > 1 ? [S2.map(s => [m(G.dome(.29, .72, 10), M, [0, .5, .4 * s], [.75 * s, 0, 0]), m(G.cyl(.305, .315, .08, 10), k > 2 ? c.red : c.redD, [0, .49, .4 * s], [.75 * s, 0, 0])]), seq(8).map(i => stud(.07, [cos(i * PI / 4) * .47, .42, sin(i * PI / 4) * .47], c.gold))] : S2.map(s => m(bx(.06, .32, .11), c.white, [.43, .5, .1 * s], [-.55 * s, 0, .42], 1, flat)),
      arm([.02, .52, -.36], [.18, .3, -.56], [.5, .26, -.26], .15, L.main, k > 1 ? M : L.cuff, L.skin)); };
  // 전립: 넓은 챙과 둥근 모자, 뒤로 흐르는 붉은 술
  const felt = () => [m(G.lathe([[0, 0], [.76, .02], [.86, .09], [.83, .15], [.5, .1], [0, .1]], 18), c.hat), m(G.lathe([[.47, .05], [.46, .3], [.32, .5], [0, .57]], 14), c.hat), m(G.cyl(.485, .495, .13, 16), c.red, [0, .15, 0], N0, 1, thin), oval(c.gold, .5, .17, 0, .06, .1, .1, flat, 7), oval(c.gold, 0, .6, 0, .11), tube(c.red, [[0, .66, 0], [-.34, .84, 0], [-.74, .62, 0], [-.98, .2, 0]], .1, .2, undefined, 7, 6)];
  const helm = k => { const A = metal(k), T = k > 2 ? c.red : c.gold; return [m(G.lathe([[0, 0], [.62, 0], [.6, .16], [.5, .42], [.3, .63], [.12, .74], [0, .75]], 14), A), tube(k > 2 ? c.goldD : c.steelD, [[.61, .1, 0], [.5, .43, 0], [.27, .67, 0], [0, .77, 0], [-.27, .67, 0], [-.5, .43, 0], [-.61, .1, 0]], .055, .055, flat, 10, 5), m(G.cyl(.635, .65, .17, 16), k > 2 ? c.navy : c.red, [0, .06, 0]), m(G.ball(.3, .95, .2, 1.5, 10), A, [.54, .06, 0], [0, 0, -.22]),
    S2.map(s => [m(G.box(.42, .56, .12, .12), c.blue, [-.29, -.27, .56 * s], [-.14 * s, 0, 0]), [[-.39, -.17], [-.18, -.17], [-.39, -.4], [-.18, -.4]].map(([x, y]) => stud(.06, [x, y, .645 * s + (y + .3) * .14 * s], c.gold))]), m(G.cyl(.05, .09, .3, 7), T, [0, .85, 0]), m(G.cone(k > 2 ? .13 : .1, .34, 5), k > 2 ? c.gold : c.steel, [0, 1.14, 0]), tube(c.red, k > 2 ? [[0, .92, 0], [-.42, 1.16, 0], [-.9, .92, 0], [-1.16, .36, 0]] : [[0, .9, 0], [-.3, 1.02, 0], [-.66, .84, 0], [-.84, .46, 0]], .11, k > 2 ? .25 : .19, undefined, 7, 6)]; };
  // 뿔 투구: 둥근 바가지, 목을 가리는 드림, 앞에 세운 금빛 뿔. 단계가 오르면 뿔이 커진다
  const kabuto = k => { const A = k > 1 ? c.black : c.red, T = k > 2 ? c.gold : k > 1 ? c.steel : c.black, H = [0, .84, .98, 1.24][k], W = [0, .52, .6, .74][k];
    return [m(G.dome(.6, .92, 14), A), S2.map(s => tube(T, [[.58, .1, .1 * s], [.36, .46, .2 * s], [0, .575, .12 * s]], .035, .035, flat, 5, 4)), m(G.cyl(.62, .64, .13, 16), T, [0, .05, 0]), m(G.ball(.28, .95, .2, 1.6, 9), T, [.52, .05, 0], [0, 0, -.2]), oval(c.gold, 0, .57, 0, .11, .09, .11), S2.map(s => [m(G.box(.62, .3, .13, .06), c.red, [-.2, -.16, .6 * s], [-.4 * s, 0, 0]), m(bx(.62, .07, .15), T, [-.2, -.3, .66 * s], [-.4 * s, 0, 0], 1, flat)]), m(G.box(.13, .32, .95, .05), c.red, [-.66, -.16, 0], [0, 0, -.4]),
      S2.map(s => tube(c.gold, [[.56, .16, .08 * s], [.58, .32, W * .7 * s], [.52, H * .72, W * s], [.44, H, W * .86 * s]], .13, .025, undefined, 8, 6)), oval(k > 2 ? c.red : c.gold, .62, .2, 0, .08, .13, .13)]; };
  const head = (id, k) => { const jp = id === 'kiba', L = LOOK[id]; return at(grp(m(G.ball(.5, 1, .92, 1.02, 12), L.skin), m(G.ball(.54, 1, .93, 1, 10), c.hair, [-.15, .03, 0]), S2.map(s => [m(G.ball(.12, .8, 1, .7, 7), L.skin, [.02, -.06, .5 * s]), m(G.ball(.1, .5, 1.45, 1, 8), INK, [.475, -.05, .2 * s], N0, 1, flat), m(bx(.05, .055, .2), INK, [.47, .145, .21 * s], [.34 * s, 0, 0], 1, flat)]),
    at(grp(jp ? kabuto(k) : k > 1 ? helm(k) : felt()), -.06, .23, 0, 0, 0, k > 1 || jp ? .16 : .2)), .02, .42, 0); };

  // ---------- 긴 창. 앞(+x)으로 누워 있고 원점은 오른손. a는 창을 세운 각도: 팔이 어깨에서 이어지게 맞춘다
  const HAND = [.52, .34, .58];
  const lance = (id, k, a) => { const L = LOOK[id], jp = id === 'kiba', M = metal(k), sh = [-.5, .2, -.2], el = [-.3, -.1, 0], inv = ([x, y, z]) => [x * cos(a) + y * sin(a), y * cos(a) - x * sin(a), z], tip = jp ? 1.62 : 1.56, B = k > 2 ? 1.25 : k > 1 ? 1.12 : 1;
    return grp(rod(jp ? k > 1 ? c.black : c.redD : k > 1 ? c.redD : c.wood, .36, .07, 2.5), rod(k > 1 ? M : c.gold, -.86, .1, .16), rod(k > 1 ? M : c.gold, tip, .11, .14),
      m(G.lathe([[.08, 0], [.12, .08], [.23 * B, .26], [.17 * B, .5], [0, .86 * B]], 4), c.steel, [tip + .06, 0, 0], [0, 0, -PI / 2], [1, 1, .6]), oval(jp ? c.white : c.red, tip - .18, -.02, 0, .15, .17, .17), jp ? null : m(G.cone(.17, .3, 7), c.red, [tip - .34, -.06, 0], [0, 0, -PI / 2 - .2]),
      k > 2 && S2.map(s => tube(c.gold, jp ? [[tip, 0, 0], [tip + .1, .26 * s, 0], [tip + .42, .36 * s, 0]] : [[tip, 0, 0], [tip + .02, .22 * s, 0], [tip + .2, .32 * s, 0]], .08, .02, undefined, 5, 6)),
      // 창에 단 작은 파란 깃발(조선만)
      !jp && at(grp(m(cloth(k > 1 ? .74 : .6, .4, .03, .2), c.blue), k > 1 && m(cloth(.76, .1, .04, 0, .17), M, N0, N0, 1, flat)), tip - .72, -.24, 0, 0, 0, 0),
      arm(inv(sh), inv(el), [0, 0, 0], .16, L.main, k > 1 ? M : L.cuff, L.skin)); };
  // 등에 꽂은 깃발. 원점은 허리 뒤. 일본은 흰 네모 하나, 조선은 금빛 동그라미
  const flags = (id, k) => { const jp = id === 'kiba', H = jp ? [0, 1.75, 2.0, 2.35][k] : 2.2, w = jp ? [0, .46, .54, .66][k] : .92, h = jp ? [0, .86, 1.0, 1.25][k] : .82, T = k > 2 ? c.gold : k > 1 ? c.steel : c.black, y = H - h / 2 - .06;
    return grp(m(G.cyl(.045, .055, H, 6), jp ? c.black : c.woodD, [0, H / 2, 0]), jp ? m(G.box(w + .1, .08, .09, .03), T, [-w / 2, H - .02, 0]) : m(G.cone(.11, .3, 6), c.gold, [0, H + .12, 0]), m(cloth(w + (jp ? .03 : .08), h + (jp ? k > 1 ? .1 : 0 : .16), .025), jp ? k > 1 ? T : c.red : c.gold, [0, y, 0]), m(cloth(w, h, .05), jp ? c.red : c.blue, [0, y, 0], N0, 1, flat),
      jp ? m(bx(w * .5, w * .5, .16), c.white, [-w * .52, y + .02, sin(w * 2.6) * .06], N0, 1, flat) : [m(G.cyl(.22, .22, .24, 12), c.gold, [-.48, y, .04], [PI / 2, 0, 0], 1, flat), m(G.cyl(.12, .12, .27, 10), c.blue, [-.48, y, .04], [PI / 2, 0, 0], 1, flat)]); };

  // ---------- 조립과 동작
  const HIP = [[.46, .27, 0], [.4, -.27, PI], [-.5, .28, PI + .5], [-.56, -.28, .5]], UP = .98;   // 다리 넷의 x, z, 박자
  const horseman = (id, k) => () => { const jp = id === 'kiba', N = 'rider.' + id, g = new THREE.Group(), rig = grp(), man = grp();
    const body = part(N + '.trunk' + k, () => trunk(id, k), .07), neck = at(part(N + '.face' + k, () => face(id, k), .065), .56, 1.16), tl = at(part(N + '.tail' + k, () => tail(id, k), .06), -.86, 1.16), legs = HIP.map(([x, z]) => at(part(N + '.leg', () => leg(id), .06), x, .56, z));
    const tor = part(N + '.torso' + k, () => torso(id, k), .07), hd = at(part(N + '.head' + k, () => head(id, k), .07), 0, .7), PU = geo(N + '.lanceU' + k, () => lance(id, k, UP), .06), PF = geo(N + '.lanceF' + k, () => lance(id, k, 0), .06), sp = part(N + '.lanceU' + k, null), fl = (jp || k > 2) && at(part(N + '.flag' + k, () => flags(id, k), .055), -.44, .3, jp ? 0 : -.1);
    man.add(tor, hd, sp); if (fl) man.add(fl); man.scale.setScalar(.86); rig.add(body, neck, tl, ...legs, man); g.add(rig); g.userData.muzzle = [2.3, 1.7, .5];
    g.userData.anim = (t, s) => { const h = s.shoot ?? 9, sd = (s.seed || 0) * 1.7, mv = s.move || 0, run = k01(mv, 1.1, 1.5), go = min(1, mv), b = t * 2.4 + sd, w = t * (mv >= 1.5 ? 19 : 11) + sd, q = sin(w), sun = s.stun ? 1 : 0;
      const back = h < .5 ? k01(h, 0, .05) * (1 - k01(h, .05, .12)) : 0, st = h < .5 ? k01(h, .04, .13) * (1 - k01(h, .24, .5)) : 0, low = max(run, h < .42 ? 1 : 0);   // 살짝 당겼다가 크게 찌른다
      // 말: 네 다리가 엇갈리고 몸이 출렁인다. 돌진하면 앞다리와 뒷다리가 크게 뻗는다
      legs.forEach((l, i) => { const [x, z, p] = HIP[i], f = w + (run > .5 ? (i > 1 ? PI * .85 : 0) + (i % 2) * .7 : p); l.position.set(x, .56 + max(0, cos(f)) * .13 * go, z); l.rotation.z = sin(f) * (.5 + .42 * run) * go + (i < 2 ? .5 : -.25) * st * (1 - go); });
      rig.position.set(.38 * st - .1 * back, abs(q) * (.11 + .07 * run) * go + .06 * st, 0); rig.rotation.set(q * .03 * go, 0, cos(w) * (.05 + .05 * run) * go - .03 * run + .09 * back - .05 * st); rig.scale.set(1, 1 + sin(b) * .012 * (1 - go) + q * .02 * go, 1);
      neck.rotation.set(0, 0, -.16 * run - sin(w + .8) * .08 * go + sin(b) * .035 * (1 - go) + .16 * back - .1 * st); neck.position.x = .56 + .06 * run; tl.rotation.set(sin(b * 1.7) * .22 * (1 - go), 0, -.75 * run - .3 * go + sin(w * .5) * .12 * go);
      // 사람: 돌진하면 몸을 숙이고 창을 앞으로 눕힌다
      const lean = -.34 * run - .2 * st + .1 * back + sin(w + 1.2) * .03 * go; man.position.set(-.12 + .06 * run, 1.54 + abs(sin(w - .6)) * .05 * go, 0); man.rotation.set(0, 0, lean); hd.rotation.set(0, 0, -lean * .7 + sin(b) * .02);
      sp.geometry = low > .5 ? PF : PU; if (low > .5) { sp.position.set(HAND[0] - .1 + .08 * run + .62 * st - .3 * back, HAND[1] + .24 + .04 * st, HAND[2] - .04); sp.rotation.set(0, 0, -lean + .1 + sin(w) * .02 * go); } else { sp.position.set(HAND[0], HAND[1] + sin(b) * .015, HAND[2]); sp.rotation.set(0, 0, UP + sin(b) * .03 + q * .04 * go); }
      if (fl) { fl.rotation.set(0, sin(t * 3 + sd) * .2, .1 + .22 * run + sin(w * .5) * .04 * go); fl.scale.z = 1 + .4 * sin(t * 6 + sd); }
      if (sun) { const a = t * 7 + sd; rig.rotation.x += sin(a) * .07; man.rotation.x = sin(a) * .13; man.rotation.z += cos(a) * .08; hd.rotation.x = cos(a) * .22; hd.rotation.z += sin(a) * .16; neck.rotation.z += sin(a * .8) * .12; } };
    g.userData.anim(0, {}); return g; };

  const has = (o, id) => Object.prototype.hasOwnProperty.call(o, id), oldU = M3_UNITS.build, oldF = M3_FOES.build;
  const our = { rider: horseman('rider', 1), rider2: horseman('rider', 2), rider3: horseman('rider', 3) }, foe = { kiba: horseman('kiba', 1), kiba2: horseman('kiba', 2), kiba3: horseman('kiba', 3) };
  Object.assign(M3_UNITS.size, { rider: 3.2, rider2: 3.4, rider3: 3.7 }); Object.assign(M3_FOES.size, { kiba: 3.2, kiba2: 3.4, kiba3: 3.7 });
  M3_UNITS.build = id => has(our, id) ? our[id]() : oldU(id); M3_FOES.build = id => has(foe, id) ? foe[id]() : oldF(id);
})();
