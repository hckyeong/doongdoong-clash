// 조선의 쌀 나르는 배, 조운선(joun) 1·2·3단계. 싸우지 않고 다친 배에 주먹밥을 던져 준다. models_boat2.js 다음에 붙인다.
// 앞은 +x, 원점은 물 위 가운데. 뱃사람의 얼굴과 몸, 흔들림은 포작선 어부(models_boat2.js)와 같다. 눈에 잘 띄는 쪽은 -z다.
(() => {
  const { G, m, grp, at, part } = TK, { sin, cos, abs, min, max, PI } = Math, S2 = [-1, 1], flat = { flat: true }, N0 = [0, 0, 0];
  const c = { blue: 0x2468dd, navy: 0x1a49ad, white: 0xfff6e6, skin: 0xffd9b0, hair: 0x2b3050, wood: 0xa8623a, woodD: 0x84492c, woodL: 0xdda05a, hull: 0xbb7a45, gold: 0xffc42e, steel: 0xe3eaf5, iron: 0x4b526c, ironD: 0x343a58, red: 0xe44036, eye: 0x1a2140, straw: 0xf6cd6c, strawD: 0xb8803a, thatch: 0xe0a945, sail: 0xd58f3c, sailD: 0x9a5a2a, net: 0xf3e4b6, rice: 0xffffff, riceD: 0xe3e6f0, riceG: 0xffdf6b, fire: 0xff7a1f };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), k01 = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;

  // ---------- 천. f(u, v)가 자리를 정한다(models_boat2.js와 같은 방법)
  const loft = rings => { const P = [], tri = (...a) => a.forEach(p => P.push(...p)), n = rings[0].length, mid = r => r.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + p[2] / n], [0, 0, 0]);
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = rings[i], b = rings[i + 1]; tri(a[j], b[j], a[e]); tri(a[e], b[j], b[e]); }
    const a = rings[0], b = rings[rings.length - 1], ca = mid(a), cb = mid(b); for (let j = 0; j < n; j++) { const e = (j + 1) % n; tri(ca, a[j], a[e]); tri(cb, b[e], b[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const sheet = (f, u0, u1, v0, v1, d, nu = 5, nv = 1) => { const R = [], back = f(u1, v0)[0] > f(u0, v0)[0]; for (let j = 0; j <= nv; j++) { const L = []; for (let i = 0; i <= nu; i++) L.push(f(u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / nv)); if (back) L.reverse(); R.push([...L.map(([x, y, z]) => [x, y, z + d]), ...L.slice().reverse().map(([x, y, z]) => [x, y, z - d])]); } return loft(R); };
  const mast = (x, y0, y1, z = 0, r = .07) => [m(G.cyl(r * .8, r, y1 - y0, 7), c.woodD, [x, (y0 + y1) / 2, z]), m(G.ball(r * 1.6, 1, 1, 1, 8), c.gold, [x, y1 + .04, z])];
  const flag = (key, W, H, rim, dot) => part(key, () => { const f = (u, v) => [-u * W * (1 - .25 * u * u * (1 - abs(2 * v - 1))), (v - .5) * H - sin(u * 4) * .05, sin(u * 5.2) * .1 * min(1, u * 2)]; return grp(m(sheet(f, 0, 1, 0, 1, .03, 6, 2), c.blue), rim && [[0, .14], [.86, 1]].map(([a, b]) => m(sheet(f, 0, 1, a, b, .045, 6), rim, N0, N0, 1, flat)), m(G.cyl(H * .23, H * .23, .24, 12), dot, f(.42, .5), [PI / 2, 0, 0], 1, flat)); }, .06);
  // 황토빛 네모 돛: 대나무 활대 줄과 기운 자국 하나
  const sail = (key, w, h, lv) => part(key, () => { const f = (u, v) => [(u - .5) * w * (1 - .06 * v), v * h + (u - .5) * w * .1 * v, -.26 * (.5 * (1 - (2 * u - 1) ** 2) + .6 * sin(PI * min(1, max(0, v))))], rim = [c.woodL, c.steel, c.gold][lv - 1];
    return grp(m(sheet(f, 0, 1, 0, 1, .03, 6, 5), c.sail), [.25, .5, .75].map(v => m(sheet(f, 0, 1, v - .016, v + .016, .055, 6), c.sailD, N0, N0, 1, flat)), m(sheet(f, .62, .84, .3, .45, .05, 2), 0xeab666, N0, N0, 1, flat), [0, 1].map(v => m(sheet(f, -.05, 1.05, v - .035, v + .035, .07, 6), v ? rim : c.woodL))); }, .06);

  // 물결: 다른 배와 같은 박자
  const bob = (rig, t, s) => { const b = t * 1.9 + (s.seed || 0) * 2.1; rig.position.set(0, sin(b) * .05, 0); rig.rotation.set(sin(b * .8) * .04, 0, sin(b * .9) * .03); return b; };
  const stroke = (t, s) => t * (2.4 + 4 * (s.move || 0)) + (s.seed || 0);

  // ---------- 뱃사람: 머릿수건, 흰 저고리, 파란 조끼
  const sash = lv => [c.navy, c.red, c.gold][lv - 1];
  const head = lv => at(grp(m(G.ball(.5, 1, .92, 1.02, 12), c.skin), m(G.ball(.54, 1, .93, 1, 12), c.hair, [-.15, .03, 0]), S2.map(s => [m(G.ball(.12, .8, 1, .7, 7), c.skin, [.02, -.06, .5 * s]), m(G.ball(.1, .5, 1.45, 1, 8), c.eye, [.475, -.05, .2 * s], N0, 1, flat)]),
    m(G.dome(.55, .82, 12), c.white, [-.04, .2, 0], [0, 0, .14]), m(G.cyl(.555, .565, .15, 13), lv > 1 ? sash(lv) : c.blue, [-.04, .22, 0], [0, 0, .16]), S2.map(s => m(bx(.1, .36, .16), c.white, [-.68, -.02, .11 * s], [.3 * s, 0, -.5]))), .02, .42, 0);
  const sailor = lv => [S2.map(s => [m(G.cyl(.23, .21, .4, 8), c.white, [0, .38, .27 * s]), m(G.ball(.22, 1.35, .7, 1.08, 8), c.strawD, [.07, .15, .3 * s])]), m(G.lathe([[0, .56], [.54, .56], [.58, .63], [.45, .88], [.4, 1.08], [.28, 1.32], [0, 1.36]], 12), c.white),
    m(G.lathe([[.5, .8], [.51, .84], [.47, 1.02], [.42, 1.16], [.31, 1.34], [.2, 1.34]], 12), c.blue), m(bx(.1, .44, .2), c.white, [.4, 1.06, 0], [0, 0, .34], 1, flat), m(G.cyl(.5, .52, .13, 12), sash(lv), [0, .82, 0]), m(bx(.07, .32, .13), sash(lv), [.55, .66, -.1], [0, 0, .2])];
  const arm = (from, el, to, r = .15) => { const a = new THREE.Vector3(...to).sub(new THREE.Vector3(...el)).normalize(); return [m(G.tube([from, el, to], r * 1.05, r * 1.1, 5, 7), c.white), m(G.ball(r * 1.32, 1, 1, 1, 8), c.skin, [to[0] + a.x * .08, to[1] + a.y * .08, to[2] + a.z * .08])]; };
  // 큰 주먹밥: 둥근 밥 덩이에 밥알이 도톨도톨. 3단계는 황금빛
  const riceball = lv => part('boat3.rice' + (lv > 2 ? 3 : 1), () => grp(m(G.ball(.4, 1.02, .95, 1.02, 12), lv > 2 ? c.riceG : c.rice), Array.from({ length: 16 }, (_, i) => { const y = 1 - (i + .5) / 8, r = Math.sqrt(1 - y * y), a = i * 2.4; return m(G.ball(.07, 1.7, .9, 1, 5), i % 3 ? (lv > 2 ? 0xfff3b8 : c.riceD) : c.white, [cos(a) * r * .365, y * .34, sin(a) * r * .365], [0, -a, i], 1, flat); })), .06);
  const twinkle = () => part('boat3.twinkle', () => grp(m(G.ext(Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5 + PI / 2, r = i % 2 ? .055 : .14; return [cos(a) * r, sin(a) * r]; }), .05), 0xfff3b8)), .035);

  // ---------- 쌀섬: 볏짚으로 엮어 새끼줄을 두른 둥근 가마니. 눕혀서 마구리가 옆(-z)을 본다
  const bale = (x, y, z, r, L, lv, tone) => { const h = L / 2; return at(grp(m(G.lathe([[0, -h], [r * .78, -h], [r * .97, -h * .8], [r * 1.02, 0], [r * .97, h * .8], [r * .78, h], [0, h]], 10), tone ? c.straw : 0xecbd58), [-.62, 0, .62].map(k => m(G.lathe([[r * 1.0, h * k - .035], [r * 1.12, h * k], [r * 1.0, h * k + .035]], 10), lv > 1 && !k ? (lv > 2 && tone ? c.gold : c.red) : c.strawD, N0, N0, 1, flat)),
    m(G.cyl(r * .66, r * .66, .03, 10), c.strawD, [0, -h, 0], N0, 1, flat), m(G.cyl(r * .52, r * .52, .05, 10), 0xffe3a0, [0, -h, 0], N0, 1, flat), m(G.cyl(r * .2, r * .2, .07, 8), c.strawD, [0, -h, 0], N0, 1, flat)), x, y, z, PI / 2, 0, 0); };
  const pile = (x, y, z, rows, r, L, lv) => rows.map((n, j) => Array.from({ length: n }, (_, i) => bale(x + (i - (n - 1) / 2) * r * 2.06, y + r + j * r * 1.78, z + ((i * 2 + j) % 3 - 1) * .05, r, L, lv, (i + j) % 2)));

  // ---------- 짐배: 밑이 넓고 납작하며 앞뒤가 널빤지로 네모지게 막혔다
  const barge = (kx, W, lv) => { const X = P => P.map(([x, y]) => [x * kx, y]), h = W / 2, rim = [c.woodL, c.steel, c.gold][lv - 1]; return [m(G.ext(X([[-1.42, .62], [-1.32, -.1], [1.22, -.1], [1.44, .62], [1.3, .44], [-1.3, .44]]), W, .06), c.hull),
    S2.map(s => [[.06, c.wood], [.27, c.blue]].map(([y, col]) => m(G.ext(X([[-1.33 - y * .1, y], [-1.34 - y * .1, y + .1], [1.29 + y * .2, y + .1], [1.26 + y * .2, y]]), .03), col, [0, 0, (h + .06) * s], N0, 1, flat))),
    S2.map(s => m(G.ext(X([[-1.46, .5], [1.48, .5], [1.5, .66], [-1.48, .66]]), .16, .02), c.woodL, [0, 0, (h + .0) * s])), m(bx(2.62 * kx, .06, W - .16), c.woodL, [0, .43, 0], N0, 1, flat),
    // 네모난 뱃머리와 꼬리: 가로 널을 켜켜이
    [[1.36, -.26, .82], [-1.4, .12, .92]].map(([x, a, y], i) => [m(G.box(.17, y, W + .2, .04), c.hull, [x * kx, y / 2 + .02, 0], [0, 0, a]), [.3, .58].map(q => m(bx(.2, .04, W + .1), c.wood, [x * kx - sin(a) * (q * y - y / 2), y * q + .02, 0], [0, 0, a], 1, flat)), m(G.box(.25, .15, W + .34, .04), i && lv < 2 ? c.woodL : rim, [x * kx - sin(a) * y / 2, y + .02, 0], [0, 0, a])])]; };
  const paddles = (key, z, xs) => part(key, () => grp(S2.map(s => xs.map(x => m(bx(.1, .09, 1.1), 0xeec07a, [x, .22, (z + .42) * s], [.42 * s, .25 * s, 0])))), .05);
  // 김이 나는 가마솥: 쇠솥에 흰 밥이 봉긋
  const pot = (x, y, z, k, lv) => at(grp([0, 1, 2].map(i => m(G.cyl(.07, .06, .3, 5), c.ironD, [cos(i * 2.1 + .5) * .27, .12, sin(i * 2.1 + .5) * .27])), S2.map(s => m(G.ball(.12, 1, .9, 1, 6), c.fire, [.1 * s, .1, -.1 * s], N0, 1, flat)), m(G.lathe([[0, .2], [.28, .24], [.46, .44], [.46, .6], [.36, .7], [0, .7]], 12), c.iron), m(G.lathe([[.38, .54], [.58, .56], [.58, .63], [.4, .67]], 14), lv > 2 ? c.gold : c.steel), m(G.ball(.36, 1, .62, 1, 10), c.rice, [0, .7, 0]), [[-.12, .9, -.12], [.13, .88, -.16], [.02, .92, .05]].map(p => m(G.ball(.06, 1.5, .8, 1, 5), c.riceD, p, [0, p[0] * 9, 0], 1, flat))), x, y, z, 0, 0, 0, k);
  const steam = () => part('boat3.steam', () => grp(m(G.ball(.17, 1, 1, 1, 8), 0xffffff), m(G.ball(.12, 1, 1, 1, 7), 0xffffff, [.14, -.05, 0]), m(G.ball(.1, 1, 1, 1, 7), 0xf1f6ff, [-.13, -.06, -.02])), .04);
  // 볏짚 지붕: 기둥 넷에 두툼한 짚을 얹고 용마루에 금빛 띠. 앞뒤로 길고 처마가 들쭉날쭉하다
  const roof = (x, y0, y1, w, d) => { const L = w / 2, D = d / 2, slope = s => { const f = (u, v) => [x + (u - .5) * w * (1 + .1 * v), y1 + .52 - v * .62 - .1 * sin(v * PI) - (v > .9 ? .06 * abs(sin(u * PI * 4)) : 0), s * v * (D + .14)]; return [m(sheet((u, v) => f(u, 1 - v), 0, 1, 0, 1, .07, 16, 4), c.thatch), [.34, .68].map(v => m(sheet((u, q) => { const p = f(u, v + q * .05); return [p[0], p[1] + .03, p[2] + .05 * s]; }, 0, 1, 1, 0, .05, 8), c.strawD, N0, N0, 1, flat))]; };
    return [S2.map(a => S2.map(b => m(G.cyl(.055, .055, y1 - y0 - .16, 6), c.woodD, [x + a * (L - .16), (y0 + y1 - .16) / 2, b * (D - .04)]))), S2.map(slope), m(G.cap(.13, w + .16, 8), c.gold, [x, y1 + .56, 0], [0, 0, PI / 2]), [-.36, 0, .36].map(k => m(G.torus(.14, .045, 10, 5), c.red, [x + k * w, y1 + .56, 0], [0, PI / 2, 0]))]; };

  const joun = lv => () => { const g = new THREE.Group(), rig = grp(), id = 'boat3.joun' + lv, Y = .46;
    // S: 돛대마다 [x, 꼭대기, z, 폭, 높이], P: 가마니 [x, z, 줄, 반지름, 길이], fl: 깃발 [x, 꼭대기, z, 폭, 높이]
    const O = [, { kx: 1, W: 1.4, k: .7, nx: .88, S: [[-.5, 2.95, .42, 1.6, 1.36]], P: [-.5, -.06, [3, 2, 1], .25, .92], fl: [-1.3, 1.95, -.4, .56, .36], ore: [-.7, .1] },
      { kx: 1.16, W: 1.52, k: .72, nx: 1.16, S: [[-1.05, 3.05, .5, 1.36, 1.3], [.3, 3.35, .5, 1.5, 1.6]], P: [-.66, -.1, [4, 3, 2, 1], .235, .92], pot: [.52, -.36, .72], fl: [-1.52, 2.1, -.45, .68, .44], ore: [-1.0, -.3, .4] },
      { kx: 1.32, W: 1.66, k: .74, nx: 1.42, S: [[-1.02, 3.6, .56, 1.75, 1.62], [.62, 3.75, .56, 1.7, 1.95]], P: [-.66, -.1, [4, 3, 2], .25, 1.0], pot: [.66, -.4, .8], roof: [-.66, Y, 1.76, 2.2, 1.5], fl: [-1.76, 2.45, -.5, .84, .56], ore: [-1.2, -.5, .2, .9] }][lv], { kx, W, k, nx } = O, h = W / 2;
    const hull = part(id, () => grp(barge(kx, W, lv), O.S.map(([x, y, z]) => mast(x, .45, y, z)), pile(O.P[0], Y, O.P[1], O.P[2], O.P[3], O.P[4], lv), O.pot && pot(O.pot[0], Y, O.pot[1], O.pot[2], lv), O.roof && roof(...O.roof), mast(O.fl[0], .5, O.fl[1], O.fl[2], .045),
      lv > 1 && S2.map(s => [-1.0, -.5, 0, .5, 1.0].map(x => m(G.ball(.08, 1, 1, .7, 6), lv > 2 ? c.gold : c.steel, [x * kx, .32, (h + .1) * s]))),
      // 난간에 묶은 붉은 끈
      lv > 1 && [-.76, -.1, .7].map(x => [m(bx(.12, .2, .2), c.red, [x * kx, .58, -h], N0, 1, { w: .035 }), S2.map(q => m(bx(.07, .24, .05), c.red, [(x + .04 * q) * kx, .4, -h - .11], [0, 0, .25 * q], 1, { w: .03 }))]), lv > 2 && m(G.ball(.17, 1, 1, 1, 9), c.gold, [1.62 * kx - .12, .98, 0])), .06);
    const fl = flag(id + 'f', O.fl[3], O.fl[4], [null, c.white, c.gold][lv - 1], lv > 2 ? c.red : c.gold), o = paddles(id + 'o', h, O.ore), SL = O.S.map(([x, y, z, w, sh], i) => at(sail(id + 's' + i, w, sh, lv), x, y - sh - .12, z - .1)); at(fl, O.fl[0], O.fl[1] - O.fl[4] * .62, O.fl[2]);
    // 주먹밥을 든 뱃사람
    const p = grp(), body = part('boat3.body' + lv, () => grp(sailor(lv)), .07), hd = part('boat3.head' + lv, () => grp(head(lv)), .07), arms = grp(part('boat3.arms', () => grp(S2.map(s => arm([0, 0, .32 * s], [.32, -.16, .44 * s], [.6, -.02, .27 * s]))), .06)), rice = riceball(lv); p.add(body, hd, arms); at(p, nx, Y, -.08, 0, 0, 0, k);
    const ST = O.pot ? [0, 1, 2].map(steam) : [], TW = lv > 2 ? [0, 1, 2].map(twinkle) : []; arms.add(rice, ...TW);
    rig.add(hull, o, fl, p, ...SL, ...ST); g.add(rig); g.userData.muzzle = [nx + .3, Y + 2.7 * k, -.08];
    g.userData.anim = (t, s) => { const q = s.shoot ?? 9, b = bob(rig, t, s), w = stroke(t, s), sd = s.seed || 0, mv = s.move || 0; o.position.set(cos(w) * .13, sin(w) * .05, 0); fl.rotation.y = sin(t * 3 + b) * .2;
      SL.forEach((l, i) => { l.scale.z = 1 + .2 * sin(b * 1.3 + i) + .25 * mv; l.rotation.y = .1 + sin(b * .7 + i * .8) * .05; });
      // 0.06초에 머리 위로 번쩍 들고 0.12초에 손을 떠난다. 팔은 앞으로 쭉 뻗었다가 돌아오고, 새 주먹밥이 뿅
      const lift = k01(q, 0, .06) * (1 - k01(q, .09, .18)), go = q < .6 ? k01(q, .09, .18) * (1 - k01(q, .3, .6)) : 0, up = q <= .12 ? 1 : q < .62 ? 0 : k01(q, .62, .82), pop = q > .62 && q < 1 ? sin((q - .62) / .38 * PI) * .18 : 0;
      p.rotation.set(0, .1 * go, .26 * lift - .32 * go); p.position.set(nx + .12 * go - .06 * lift, Y + .16 * lift + .05 * go, -.08); p.scale.set(k, k * (1 + sin(b * 1.4) * .015 + .05 * lift), k); arms.position.set(.1 * lift, 1.08 + .5 * lift, 0); arms.rotation.set(0, 0, -.02 + sin(b * 1.4) * .06 + 1.2 * lift + .5 * go); arms.scale.x = 1 + .35 * max(go, lift);
      rice.visible = up > .02; at(rice, .84, .14, 0, 0, 0, b * .1, max(.01, up * (1 + pop))); rice.scale.x /= arms.scale.x; at(hd, 0, 1.3, 0, 0, 0, sin(b) * .03 + .16 * lift - .06 * go);
      ST.forEach((e, i) => { const u = (t * .55 + sd * .3 + i / 3) % 1, z = O.pot[2] * 1.15 * sin(PI * min(1, u * 1.15 + .06)); at(e, O.pot[0] - .16 * u + sin(u * 6 + i) * .07, Y + O.pot[2] * .95 + u * .85, O.pot[1], 0, i, 0, max(.01, z)); });
      TW.forEach((e, i) => { const a = i * 2.1 + .6, z = max(.01, sin(t * 4 + sd + i * 2.1)) * up; at(e, .84 + cos(a) * .5, .16 + sin(a) * .48, -.34, 0, 0, t + i, max(.01, z * 1.3)); e.visible = z > .05; });
      if (s.stun) { const e = t * 7 + sd; p.rotation.x += sin(e) * .13; p.rotation.z += cos(e) * .08; hd.rotation.x += cos(e) * .22; } }; g.userData.anim(0, {}); return g; };

  const old = M3_UNITS.build, make = { joun: joun(1), joun2: joun(2), joun3: joun(3) };
  Object.assign(M3_UNITS.size, { joun: 3.1, joun2: 3.5, joun3: 3.9 });
  M3_UNITS.build = id => make[id] ? make[id]() : old(id);
})();
