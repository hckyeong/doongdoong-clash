// 수레 유닛 여섯 개: 조선 화차(hwacha 1·2·3단계)와 일본 귀갑차(kikko 1·2·3단계). TK, M3_UNITS, M3_FOES 다음에 붙인다. 앞은 +x.
// 화차는 총구가 벌집처럼 늘어선 네모 상자, 귀갑차는 소가죽을 덮은 둥근 등딱지와 앞의 나무 들보가 주인공이다.
(() => {
  const { G, m, grp, at, part } = TK, PI = Math.PI, { sin, cos, abs, min, max } = Math;
  const c = { blue: 0x2468dd, navy: 0x1a49ad, white: 0xfff6e6, skin: 0xffd9b0, skinJ: 0xffcc92, hat: 0x343a58, boot: 0x3a3f5c, hair: 0x2b3050, wood: 0xa8623a, woodD: 0x84492c, woodL: 0xdda05a, gold: 0xffc42e, goldD: 0xe0901c, steel: 0xe3eaf5, steelD: 0xa9b5cf, iron: 0x4b526c, ironL: 0x6d7592, brass: 0xcf9f3f, red: 0xe44036, redD: 0xb3262e, eye: 0x1a2140, hole: 0x141a33, fire: 0xff7a1f, fireL: 0xffe14a, hideA: 0xb8713f, hideB: 0x9f5c33, seam: 0x5c3423 };
  const flat = { flat: true }, thin = { w: .04 }, S2 = [-1, 1], N0 = [0, 0, 0], seq = n => Array.from({ length: n }, (_, i) => i);
  const bx = (col, x, y, z, w, h, d, o, r = N0) => m(new THREE.BoxGeometry(w, h, d), col, [x, y, z], r, 1, o);
  const rodX = (col, x0, x1, y, z, r, o, n = 10) => m(G.cyl(r, r, x1 - x0, n), col, [(x0 + x1) / 2, y, z], [0, 0, -PI / 2], 1, o);
  const rodZ = (col, x, y, z, r, l, o, n = 10) => m(G.cyl(r, r, l, n), col, [x, y, z], [PI / 2, 0, 0], 1, o);
  const stud = (r, p, col) => m(new THREE.OctahedronGeometry(r), col, p, [0, .4, 0], 1, flat);
  const k01 = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const reset = o => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); };
  const mesh = P => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const loft = R => { const P = [], tri = (...a) => a.forEach(p => P.push(...p)), n = R[0].length, mid = r => [0, 1, 2].map(i => r.reduce((a, p) => a + p[i], 0) / n), A = R[0], B = R[R.length - 1], ca = mid(A), cb = mid(B);
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = R[i], b = R[i + 1]; tri(a[j], b[j], a[e]); tri(a[e], b[j], b[e]); }
    for (let j = 0; j < n; j++) { const e = (j + 1) % n; tri(ca, A[j], A[e]); tri(cb, B[e], B[j]); } return mesh(P); };
  const cloth = (x0, x1, h, th, amp = .08) => loft(seq(7).map(i => { const X = x0 + (x1 - x0) * i / 6, z = sin(X * 4.6) * amp * min(1, X * 2), q = (y, d) => [-X, y - sin(X * 3.4) * amp * .5, z + d]; return [q(h / 2, th), q(0, th), q(-h / 2, th), q(-h / 2, -th), q(0, -th), q(h / 2, -th)]; }));
  // 뒤로 나부끼는 깃발. 원점은 깃대 아래
  const flag = (H, w, h, col, mark) => grp(m(G.cyl(.05, .06, H, 6), c.woodD, [0, H / 2, 0]), m(G.cone(.1, .28, 6), c.gold, [0, H + .12, 0]), m(cloth(0, w + .08, h + .17, .02), c.gold, [0, H - h / 2 - .1, 0]), m(cloth(.02, w, h, .05), col, [0, H - h / 2 - .1, 0], N0, 1, flat), mark);
  // 살이 있는 바퀴. 굴대가 z
  const wheel = (r, x, z, rim, spoke, hub, n = 4, tk = .1) => at(grp(m(G.torus(r - tk * .8, tk, 16, 6), rim), seq(n).map(i => m(new THREE.BoxGeometry(2 * r - tk * 2, .11, .09), spoke, N0, [0, 0, i * PI / n], 1, { w: .045 })), rodZ(hub, 0, 0, 0, .16, .28)), x, 0, z);

  // ---------- 화차의 병사: 1단계는 화포 포수의 군복과 머릿수건, 2·3단계는 두정갑과 투구
  const boot = (x, y, z) => at(grp(m(G.ball(.23, 1.35, .72, 1.08, 10), c.boot, [.06, .05, 0]), m(G.cyl(.25, .25, .09, 10), c.white, [.06, -.1, 0], N0, [1.34, 1, 1.08])), x, y, z);
  const legs = () => S2.map(s => [boot(.07, .15, .33 * s), m(G.cyl(.23, .23, .4, 8), c.white, [0, .42, .27 * s])]);
  const coat = k => { const M = k > 2 ? c.gold : c.steel;
    return k < 2 ? [m(G.lathe([[0, .56], [.56, .56], [.61, .63], [.46, .88], [.42, 1.08], [.3, 1.32], [0, 1.36]], 14), c.blue), m(G.cyl(.475, .49, .15, 14), c.navy, [0, .86, 0]), m(G.ball(.12, .7, .9, 1.2, 8), c.navy, [.5, .86, 0])]
      : [m(G.lathe([[0, .42], [.6, .42], [.66, .5], [.5, .88], [.47, 1.08], [.34, 1.32], [0, 1.37]], 14), c.blue), m(G.cyl(.66, .68, .12, 14), k > 2 ? c.gold : c.red, [0, .48, 0]), m(G.cyl(.525, .545, .15, 14), c.red, [0, .87, 0]), m(G.ball(.15, .7, 1, 1.2, 8), M, [.52, .87, 0]), seq(9).map(i => stud(.07, [cos(i * PI / 4.5) * .6, .66, sin(i * PI / 4.5) * .6], c.gold)), S2.map(s => m(G.dome(.3, .72, 10), M, [0, 1.13, .4 * s], [.75 * s, 0, 0]))]; };
  const band = () => [m(G.dome(.54, .92, 14), c.hat, [-.03, .25, 0], [0, 0, .12]), m(G.cyl(.54, .555, .2, 16), c.white, [-.03, .26, 0], [0, 0, .14]), m(G.ball(.2, 1, 1, 1, 9), c.hat, [-.08, .82, 0]), m(G.ball(.1, 1, 1, 1.3, 8), c.white, [-.58, .14, 0]), S2.map(s => bx(c.white, -.7, -.06, .12 * s, .09, .42, .17, undefined, [.28 * s, 0, -.42]))];
  const helmet = k => { const A = k > 2 ? c.gold : c.steel; return at(grp(m(G.lathe([[0, 0], [.62, 0], [.6, .16], [.5, .42], [.3, .63], [.12, .74], [0, .75]], 14), A), m(G.cyl(.635, .65, .17, 16), k > 2 ? c.navy : c.red, [0, .06, 0]), m(G.ball(.3, .95, .2, 1.5, 10), A, [.54, .06, 0], [0, 0, -.22]),
    S2.map(s => [m(G.box(.42, .62, .12, .12), c.blue, [-.29, -.3, .56 * s], [-.14 * s, 0, 0]), [[-.39, -.2], [-.18, -.2], [-.39, -.44], [-.18, -.44]].map(([x, y]) => stud(.06, [x, y, .645 * s + (y + .3) * .14 * s], c.gold))]), m(G.box(.12, .62, .92, .05), c.blue, [-.64, -.28, 0], [0, 0, -.14]),
    m(G.cone(.24, .42, 8), c.red, [0, .92, 0]), m(G.cone(.09, .34, 5), k > 2 ? c.gold : c.steel, [0, 1.2, 0]), k > 2 && m(G.tube([[0, .92, 0], [-.4, 1.16, 0], [-.86, .92, 0], [-1.12, .36, 0]], .12, .25, 9, 7), c.red)), -.07, .25, 0, 0, 0, .16); };
  const head = k => at(grp(m(G.ball(.5, 1, .92, 1.02, 14), c.skin), m(G.ball(.54, 1, .93, 1, 12), c.hair, [-.15, .03, 0]), S2.map(s => [m(G.ball(.12, .8, 1, .7, 7), c.skin, [.02, -.06, .5 * s]), m(G.ball(.1, .5, 1.45, 1, 8), c.eye, [.475, -.05, .2 * s], N0, 1, flat), k > 1 && bx(c.eye, .47, .145, .21 * s, .05, .055, .2, flat, [.34 * s, 0, 0])]), k < 2 ? band() : helmet(k)), .02, .42, 0);
  const arm = (from, el, to, cuff, r = .16) => { const a = new THREE.Vector3(...to).sub(new THREE.Vector3(...el)).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a)), p = d => [to[0] + a.x * d, to[1] + a.y * d, to[2] + a.z * d];
    return [m(G.tube([from, el, to], r * .95, r, 5, 7), c.blue), m(G.cyl(r * 1.3, r * 1.15, .2, 8), cuff, p(-.15), [q.x, q.y, q.z]), m(G.ball(r * 1.32, 1, 1, 1, 9), c.skin, p(.06))]; };
  const fireG = () => grp(m(G.lathe([[0, -.1], [.2, .03], [.25, .2], [.13, .46], [0, .8]], 7), c.fire), m(G.lathe([[0, 0], [.13, .07], [.13, .2], [0, .46]], 6), c.fireL, [.02, 0, 0], N0, [1, 1, 2.1], flat));

  // ---------- 화차. 상자 앞면에 총구가 엇갈려 늘어선다. 단계마다 한 줄씩 는다
  const GX = .4, GY = .29, hwacha = k => () => {
    const N = 'cart.hwa' + k, three = k > 2, rows = k + 2, W = 1.74, H = rows * GY + .3, L = .86, Y = .8, CS = [.94, .92, .9][k - 1], R = [.6, .66, .7][k - 1], M = [c.brass, c.steel, c.gold][k - 1], E = [c.woodL, c.steel, c.gold][k - 1], GS = .78;
    const g = new THREE.Group(), rig = grp(), cart = grp(), box = grp(), man = grp(), arms = grp(); g.add(rig);
    const cell = seq(rows).flatMap(r => seq(r % 2 ? 3 : 4).map(i => [.24 + GY * (r + .2), (i - (r % 2 ? 1 : 1.5)) * GX]));
    // 상자: 나무 판자, 모서리 쇠띠, 파란 옆판과 뚜껑
    const body = part(N + '.box', () => grp(bx(c.wood, 0, H / 2, 0, L, H, W), bx(c.woodD, L / 2 + .01, H / 2, 0, .04, H - .16, W - .18, flat),
      S2.map(s => [bx(E, L / 2 + .03, H / 2, s * (W / 2 - .03), .16, H + .08, .16), bx(E, -L / 2, H / 2, s * (W / 2 - .03), .13, H + .06, .15), bx(c.blue, 0, H / 2 + .02, s * (W / 2 + .02), L - .3, H - .34, .07, thin), three ? rodZ(c.gold, 0, H / 2 + .02, s * (W / 2 + .06), .2, .06, thin, 8) : seq(2).map(i => bx(k > 1 ? c.steel : c.woodD, (i - .5) * .24, H / 2 + .02, s * (W / 2 + .06), .07, H - .34, .02, flat))]),
      bx(E, L / 2 + .03, .04, 0, .16, .14, W), bx(E, L / 2 + .03, H, 0, .16, .15, W), three ? null : bx(c.blue, -.02, H + .07, 0, L + .1, .13, W + .08), k === 2 && bx(c.red, -.02, H + .18, 0, L - .2, .11, W - .3),
      // 3단계는 기와지붕을 얹는다
      three && [m(loft([[.06, .72, 1.08], [.16, .76, 1.12], [.4, .44, .5], [.46, .4, .1]].map(([y, a, b]) => [[a, H + y, b], [-a, H + y, b], [-a, H + y, -b], [a, H + y, -b]])), c.navy), bx(c.gold, 0, H + .48, 0, .94, .14, .2), S2.map(s => [bx(c.gold, .74 * s, H + .13, 0, .1, .13, 2.26), bx(c.gold, 0, H + .13, 1.11 * s, 1.5, .13, .1), m(G.ball(.13, 1, 1.2, 1, 7), c.gold, [.48 * s, H + .57, 0])])]), .07);
    const guns = part(N + '.guns', () => grp(cell.map(([y, z]) => [rodX(M, L / 2 - .1, L / 2 + .27, y, z, .155, { w: .05 }, 10), rodX(c.hole, L / 2 + .27, L / 2 + .285, y, z, .108, flat, 8)])), .05);
    const base = part(N + '.base', () => grp(bx(c.woodD, .05, Y - .09, 0, 1.36, .2, 1.3), S2.map(s => [bx(c.woodL, -.55, Y - .16, s * .5, 1.9, .15, .15), k > 1 && stud(.1, [.75, Y - .09, s * .5], M)]), rodZ(c.iron, .02, R, 0, .08, 2.2)), .07);
    const wh = part(N + '.wh', () => grp(S2.map(s => wheel(R, 0, 1.04 * s, three ? c.gold : c.woodD, k > 1 ? c.red : c.woodL, three ? c.gold : k > 1 ? c.steel : c.iron))), .065);
    const mb = part(N + '.man', () => grp(legs(), coat(k)), .07), hd = part(N + '.head', () => grp(head(k)), .07), cf = [c.white, c.steel, c.gold][k - 1];
    const la = part(N + '.la', () => grp(arm([0, 0, .32], [.28, -.2, .42], [.6, -.2, .36], cf))), ra = part(N + '.ra', () => grp(arm([0, 0, -.34], [.3, -.16, -.6], [.7, .02, -.72], cf), m(G.cyl(.065, .055, 1.0, 7), c.woodL, [.76, .28, -.74], [0, 0, -.16]), m(G.cyl(.13, .09, .26, 8), three ? c.gold : c.woodD, [.84, .78, -.74], [0, 0, -.16]))), fi = part('cart.fire', fireG, .055);
    const fl = three && part(N + '.flag', () => flag(1.22, .8, .56, c.blue, rodZ(c.gold, -.38, .84, .02, .14, .2, flat)), .06);
    at(guns, 0, 0, 0); at(box, .06, Y, 0); box.add(body, guns); if (fl) { at(fl, -.44, H + .1, -.5); box.add(fl); }
    at(fi, .86, .92, -.74, 0, 0, 0); arms.add(ra, fi); at(arms, .02, 1.1, 0); at(la, .02, 1.1, 0); at(hd, 0, 1.3, 0); man.add(mb, hd, la, arms); man.scale.setScalar(GS); cart.add(base, wh, box); cart.scale.setScalar(CS); rig.add(cart, man);
    cart.rotation.y = .24;   // 벌집 앞면이 잘 보이게 화면 쪽으로 조금 더 돌려 세운다
    g.userData.muzzle = [.95, (Y + H / 2) * CS + .05, .2];
    g.userData.anim = (t, s) => { const h = s.shoot ?? 9, sd = s.seed || 0, b = t * 2.6 + sd * 2, mv = s.move || 0; reset(rig);
      const kick = h < .6 ? k01(h, 0, .05) * (1 - k01(h, .2, .6)) : 0, rat = h < .45 ? sin(h * 95) * (1 - h / .45) : 0, land = h > .5 && h < .72 ? sin((h - .5) / .22 * PI) : 0;   // 통째로 물러나며 따다닥 떨고, 돌아올 때 한 번 덜컹
      rig.position.x = .22 - .4 * kick + .05 * land; rig.position.y = abs(sin(t * 10 + sd)) * .05 * mv + .03 * abs(rat); rig.rotation.x = sin(t * 10 + sd) * .035 * mv;
      box.rotation.z = .05 + .13 * kick - .05 * land + .02 * rat; guns.position.x = -.15 * kick + .05 * rat; wh.position.set(.08, R, 0); wh.rotation.z = -t * 3.2 * mv + .55 * kick; base.rotation.z = .04 * kick;
      const dip = max(k01(h, 0, .03) * (1 - k01(h, .3, .55)), 0), w = t * 15 + sd, st = t * 9 + sd;   // 쏠 때 횃불을 상자에 갖다 댄다. 횃불은 화면에 가까운 손에 든다
      man.position.set(-1.32 - .1 * kick, .02 + abs(sin(st)) * .08 * mv, -.22); man.rotation.set(0, 0, -.04 - .08 * mv + .1 * kick); man.scale.set(GS, GS * (1 + sin(b) * .015), GS); arms.rotation.z = -.42 - .3 * dip + sin(b) * .03; hd.rotation.set(0, 0, .12 + sin(b) * .03 + .1 * kick);
      fi.scale.set(1 + sin(w) * .15, 1 + cos(w * 1.3) * .22, 1); fi.rotation.z = sin(w * .7) * .2 + .42 + .3 * dip; if (fl) { fl.rotation.y = sin(t * 3 + sd) * .2; fl.scale.z = 1 + .5 * sin(t * 6 + sd); }
      if (s.stun) { const q = t * 7 + sd; man.rotation.x = sin(q) * .13; man.rotation.z += cos(q) * .08; hd.rotation.x = cos(q) * .22; hd.rotation.z += sin(q) * .16; } };
    g.userData.anim(0, {}); return g; };

  // ---------- 귀갑차. 앞이 트인 둥근 등딱지. q는 앞뒤 자리, a는 옆에서 옆으로 넘어가는 각도(0~PI)
  const kikko = k => () => {
    const N = 'cart.kik' + k, three = k > 2, X0 = -1.2, X1 = .92, B = [.86, .9, .94][k - 1], H = [1.12, 1.18, 1.26][k - 1], Y = .56, metal = three ? c.gold : c.iron;
    const wid = x => { const u = x < 0 ? x / X0 : x / X1 * .62; return max(.02, 1 - abs(u) ** 2.6) ** .5; }, on = (x, a, f = 1) => { const w = wid(x) * f; return [x * (f > 1 && x < 0 ? f : 1), Y + sin(a) ** .82 * H * w, cos(a) * B * w]; };
    const arch = (x, f, r, col, o) => m(G.tube(seq(11).map(i => on(x, i / 10 * PI, f)), r, r, 16, 6), col, N0, N0, 1, o);
    // 육각 가죽 조각. 가운데가 볼록하다
    const hide = odd => { const P = [], nx = 6, na = 5, sx = (X1 - X0) / nx, sa = PI / na, O = [-.1, Y, 0];
      for (let i = 0; i <= nx; i++) for (let j = 0; j < na + (i % 2); j++) { if ((i + j * 2) % 3 % 2 !== odd) continue; const cx = X0 + sx * (i + .12), ca = sa * (j + (i % 2 ? 0 : .5)), q = (dx, da, f) => on(min(X1 - .03, max(X0 + .03, cx + dx * sx)), min(PI, max(0, ca + da * sa)), f), C = q(0, 0, 1.085);
        const V = [[.62, 0], [.3, .46], [-.3, .46], [-.62, 0], [-.3, -.46], [.3, -.46]].map(([x, a]) => q(x, a, 1.035));
        V.forEach((p, e) => { const r = V[(e + 1) % 6], u = p.map((v, n) => v - C[n]), v = r.map((v, n) => v - C[n]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], out = n.reduce((s, v, n) => s + v * (C[n] - O[n]), 0); out > 0 ? P.push(...C, ...p, ...r) : P.push(...C, ...r, ...p); }); } return mesh(P); };
    const shellRings = seq(12).map(i => { const x = X0 + (X1 - X0) * i / 11; return [...seq(13).map(j => on(x, j / 12 * PI)), [x, Y - .02, 0]]; });
    // 앞 틈으로 내다보는 병사 얼굴
    const peek = z => at(grp(m(G.ball(.25, .8, .95, 1, 10), c.skinJ), m(G.cyl(.02, .3, .17, 12), three ? c.gold : k > 1 ? c.ironL : c.red, [-.05, .24, 0], [0, 0, .16], 1, thin), S2.map(s => m(G.ball(.068, .6, 1.5, 1, 7), c.eye, [.195, -.0, .1 * s], N0, 1, flat))), X1 + .1, Y + .47, z);
    const g = new THREE.Group(), rig = grp(), top = grp(); g.add(rig);
    const shell = part(N + '.shell', () => grp(m(loft(shellRings), c.seam), m(hide(0), c.hideA, N0, N0, 1, flat), m(hide(1), c.hideB, N0, N0, 1, flat), m(loft([X1 + .005, X1 + .02].map(x => [...seq(13).map(j => { const p = on(X1, j / 12 * PI, .93); return [x, p[1], p[2]]; }), [x, Y, 0]])), c.hole, N0, N0, 1, flat), arch(X1, 1.03, .1, k > 1 ? metal : c.woodL),
      peek(.4), peek(-.4), k > 1 && [-.72, .06].map(x => arch(x, 1.06, .075, metal, thin)), three && m(G.tube(seq(8).map(i => on(X0 * .82 + (X1 - X0 * .82) * i / 7, PI / 2, 1.08)), .09, .09, 12, 6), c.gold, N0, N0, 1, thin),
      // 둘레의 나무 테와 붉은 천 자락
      S2.map(s => [bx(k > 1 ? metal : c.woodL, -.08, Y, s * (B + .06), 1.7, .15, .13), seq(5).map(i => bx(i % 2 ? c.redD : c.red, -.72 + i * .32, Y - .15, s * (B + .02), .3, .2, .06, thin))]), bx(c.woodL, X0 + .1, Y, 0, .13, .14, B * 1.1)), .07);
    const under = part(N + '.under', () => grp(bx(c.hole, -.1, .42, 0, 1.7, .32, 1.2, flat), S2.map(s => rodZ(c.iron, .56 * s - .1, .27, 0, .06, 1.7, thin, 7))), .06);
    const whs = [-.76, .54].map(x => at(part(N + '.wh', () => grp(S2.map(s => grp(rodZ(c.woodD, 0, 0, s * .8, .27, .17), rodZ(c.wood, 0, 0, s * .895, .18, .02, flat), bx(c.woodL, 0, 0, s * .91, .34, .07, .02, flat), rodZ(k > 1 ? metal : c.iron, 0, 0, s * .9, .08, .12, thin, 8)))), .06), x, .27, 0));
    const feet = [0, 1].map(i => part(N + '.ft' + i, () => grp(S2.map(s => [-.36, .04].map((x, j) => (j + (s > 0)) % 2 === i && m(G.ball(1, .19, .13, .15, 8), c.red, [x, .13, s * .72], N0, 1, thin)))), .05));
    // 들보: 뭉툭한 통나무, 밧줄 두 줄. 2단계는 쇠 머리, 3단계는 금테
    const ram = part(N + '.ram', () => grp(rodX(c.wood, -.2, 1.5, 0, 0, .19), k < 2 ? [rodX(c.woodL, 1.5, 1.56, 0, 0, .2), rodX(c.woodD, 1.555, 1.57, 0, 0, .1, flat)] : [rodX(three ? c.steel : c.iron, 1.36, 1.7, 0, 0, .27), rodX(three ? c.gold : c.steel, 1.3, 1.4, 0, 0, .3, thin)], rodX(three ? c.red : c.white, 1.08, 1.2, 0, 0, .225, thin)), .07);
    const fls = three && S2.map(s => part(N + '.flag', () => flag(1.02, .62, .54, c.red, bx(c.white, -.34, .65, .02, .22, .22, .18, flat)), .055));
    top.add(shell); if (fls) top.add(...fls); rig.add(under, ...whs, ...feet, ram, top); g.userData.muzzle = [1.9, .66, 0];
    g.userData.anim = (t, s) => { const h = s.shoot ?? 9, sd = s.seed || 0, mv = s.move || 0, w = t * 9 + sd, b = t * 2.6 + sd; reset(rig); reset(top);
      const hit = h < .55 ? k01(h, 0, .07) * (1 - k01(h, .17, .55)) : 0, q = h < .5 ? sin(h * 24) * (1 - h / .5) : 0;   // 들보를 쿵 내밀고 등판이 출렁인다
      rig.position.x = -.12 + .24 * hit; rig.position.y = abs(sin(w)) * .04 * mv; rig.rotation.z = -.05 * hit + .02 * sin(w) * mv; rig.rotation.x = .035 * sin(w) * mv + (s.stun ? .1 * sin(t * 18) : 0);
      ram.position.set(.56 * hit + .02 * sin(w) * mv, .66, 0); top.position.y = .02 * sin(b) + .05 * q; top.scale.set(1 + .03 * q, 1 - .05 * q, 1 + .03 * q); whs.forEach(o => { o.rotation.z = -t * 4.6 * mv - .8 * hit; });
      feet.forEach((o, i) => { const p = w + i * PI; o.position.set(.13 * cos(p) * min(1, mv), max(0, sin(p)) * .1 * mv, 0); });
      if (fls) fls.forEach((f, i) => { f.position.set(-.62 - i * .1, Y + H * .8, i ? .34 : -.34); f.rotation.set(i ? .16 : -.16, sin(t * 3 + sd + i) * .18, .1 - .1 * hit); f.scale.z = 1 + .5 * sin(t * 6 + sd + i); }); };
    g.userData.anim(0, {}); return g; };

  const has = (o, id) => Object.prototype.hasOwnProperty.call(o, id), oldU = M3_UNITS.build, oldF = M3_FOES.build, jo = { hwacha: hwacha(1), hwacha2: hwacha(2), hwacha3: hwacha(3) }, jp = { kikko: kikko(1), kikko2: kikko(2), kikko3: kikko(3) };
  Object.assign(M3_UNITS.size, { hwacha: 2.8, hwacha2: 3.0, hwacha3: 3.3 }); Object.assign(M3_FOES.size, { kikko: 2.6, kikko2: 2.8, kikko3: 3.1 });
  M3_UNITS.build = id => has(jo, id) ? jo[id]() : oldU(id);
  M3_FOES.build = id => has(jp, id) ? jp[id]() : oldF(id);
})();
