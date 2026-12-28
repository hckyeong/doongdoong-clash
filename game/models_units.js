// 조선 병기와 병사. TK(toonkit.js) 다음에 붙인다. 전역은 M3_UNITS 하나
// 강화 단계와 자세에 따라 달라지는 조각은 도형을 여러 벌 구워 두고 mesh.geometry를 바꿔 끼운다(그리기 호출이 늘지 않는다)
const M3_UNITS = (() => {
  const { G, m, grp, at, part } = TK, PI = Math.PI, { sin, cos, abs, min, max } = Math;
  const c = { blue: 0x2468dd, navy: 0x1a49ad, white: 0xfff6e6, skin: 0xffd9b0, hat: 0x343a58, boot: 0x3a3f5c, hair: 0x2b3050, wood: 0xa8623a, woodD: 0x84492c, woodL: 0xdda05a, rattan: 0xeeb458, rattanD: 0xb4702c, gold: 0xffc42e, goldD: 0xe0901c, steel: 0xe3eaf5, iron: 0x4b526c, ironL: 0x6d7592, bronze: 0x4f8470, brass: 0xcf9f3f, olive: 0xa58a45, red: 0xe44036, eye: 0x1a2140, tile: 0x34538f, slate: 0x6c7593, slateD: 0x525a78, hole: 0x141a33, sweat: 0x8ceaf4 };
  const flat = { flat: true }, S2 = [-1, 1];
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  // 도형만 꺼내기(자세별, 단계별 도형)
  const geo = (key, make, w) => part(key, make, w).geometry;
  const k01 = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // 고리(ring)들을 아래에서 위로 이어 붙인 덩어리. 선체와 지붕. 고리는 위에서 볼 때 +x에서 +z 쪽으로 도는 점들
  const loft = rings => { const P = [], tri = (...a) => a.forEach(p => P.push(...p)), n = rings[0].length, mid = r => r.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + p[2] / n], [0, 0, 0]);
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = rings[i], b = rings[i + 1]; tri(a[j], b[j], a[e]); tri(a[e], b[j], b[e]); }
    const a = rings[0], b = rings[rings.length - 1], ca = mid(a), cb = mid(b); for (let j = 0; j < n; j++) { const e = (j + 1) % n; tri(ca, a[j], a[e]); tri(cb, b[e], b[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };

  const spike = (r, h, n = 5) => { const P = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2; P.push(sin(a) * r, -h / 2, cos(a) * r, sin(b) * r, -h / 2, cos(b) * r, 0, h / 2, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };

  // ---------- 사람 공통. 키 2.3, +x를 본다. 오른손 = +z
  const boot = (x, y, z, rz = 0) => at(grp(m(G.ball(.23, 1.35, .72, 1.08, 10), c.boot, [.06, .05, 0]), m(G.cyl(.25, .25, .09, 10), c.white, [.06, -.1, 0], [0, 0, 0], [1.34, 1, 1.08])), x, y, z, 0, 0, rz);
  const legs = pose => S2.map(s => pose === 'sit' ? [boot(.82, .28, .3 * s, 1.1), m(G.cap(.2, .75, 8), c.white, [.42, .24, .26 * s], [0, 0, PI / 2])]
    : pose === 'air' ? [boot(.62, .62, .34 * s, 1.0), m(G.cap(.2, .7, 8), c.white, [.3, .52, .28 * s], [0, 0, -1.2])]
    : [boot(.07, .15, .33 * s), m(G.cyl(.23, .23, .4, 8), c.white, [0, .42, .27 * s])]);
  const robe = (dy = 0) => at(grp(m(G.lathe([[0, .56], [.56, .56], [.61, .63], [.46, .88], [.42, 1.08], [.3, 1.32], [0, 1.36]], 14), c.blue), m(G.cyl(.475, .49, .15, 14), c.navy, [0, .86, 0]),
    m(G.ball(.12, .7, .9, 1.2, 8), c.navy, [.5, .86, 0]), ...S2.map(s => m(bx(.07, .34, .13), c.navy, [.58, .66, .1 * s], [.2 * s, 0, .2])),
    ...S2.map(s => m(bx(.06, .34, .11), c.white, [.4, 1.12, .1 * s], [-.55 * s, 0, .42], 1, flat))), 0, dy, 0);
  // 머리(원점 = 목). hat: 모자 조각들
  const head = (hat, o = {}) => at(grp(m(G.ball(.5, 1, .92, 1.02, 14), c.skin), m(G.ball(.54, 1, .93, 1, 14), c.hair, [-.15, .03, 0]),
    ...S2.map(s => [m(G.ball(.12, .8, 1, .7, 8), c.skin, [.02, -.06, .5 * s]), m(G.ball(.1, .5, 1.45, 1, 8), c.eye, [.475, -.05, .2 * s], [0, 0, 0], 1, flat), o.brow && m(bx(.05, .055, .2), c.eye, [.47, .145, .21 * s], [.34 * s, 0, 0], 1, flat)]), hat), .02, .42, 0, 0, 0);
  const band = (gold) => [m(G.dome(.54, .92, 14), c.hat, [-.03, .25, 0], [0, 0, .12]), m(G.cyl(.54, .555, .2, 16), c.white, [-.03, .26, 0], [0, 0, .14]),
    m(G.ball(.1, 1, 1, 1.3, 8), c.white, [-.58, .14, 0]), ...S2.map(s => m(bx(.09, .42, .17), c.white, [-.7, -.06, .12 * s], [.28 * s, 0, -.42]))];
  // 팔: 소매, 흰 소맷부리, 큰 손. from 어깨, to 손
  const arm = (from, el, to, r = .15) => { const a = new THREE.Vector3(...to).sub(new THREE.Vector3(...el)).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a));
    return [m(G.tube([from, el, to], r * .95, r, 5, 7), c.blue), m(G.cyl(r * 1.32, r * 1.32, .13, 9), c.white, [to[0] - a.x * .12, to[1] - a.y * .12, to[2] - a.z * .12], [q.x, q.y, q.z]), m(G.ball(r * 1.32, 1, 1, 1, 9), c.skin, [to[0] + a.x * .06, to[1] + a.y * .06, to[2] + a.z * .06])]; };
  // 깃발 천: x 0에서 w까지, 높이 h, 물결지게
  const cloth = (w, h, tail = .22, amp = .1) => { const n = 6, W = abs(w), sg = Math.sign(w), R = []; for (let i = 0; i <= n; i++) { const u = i / n, z = sin(u * 5.2) * amp * min(1, u * 2), y = -sin(u * 4) * amp * .5, X = u * W, xm = X * (1 - (i === n ? tail : 0)), q = (x, yy, d) => sg > 0 ? [yy + y, x, -(z + d)] : [yy + y, x, z + d]; R.push([q(X, h / 2, .025), q(xm, 0, .025), q(X, -h / 2, .025), q(X, -h / 2, -.025), q(xm, 0, -.025), q(X, h / 2, -.025)]); }
    return loft(R).rotateZ(-PI / 2 * sg); };
  // 3단계에서 켜지는 작은 깃발
  const pennant = (x, y, z, h, s = 1) => at(grp(m(G.cyl(.045, .045, h, 5), c.goldD, [0, h / 2, 0]), m(G.ball(.1, 1, 1, 1, 7), c.gold, [0, h + .05, 0]), m(cloth(-.85, .5, .25), c.blue, [0, h - .32, 0]), m(G.cyl(.13, .13, .16, 8), c.gold, [-.32, h - .36, .06], [PI / 2, 0, 0], 1, flat)), x, y, z, 0, 0, 0, s);
  // 어질어질(모두 같이 쓴다)
  const dizzy = (rig, hd, t, s) => { if (hd) hd.rotation.x = 0; if (!s.stun) return; const w = t * 7 + (s.seed || 0); rig.rotation.x += sin(w) * .13; rig.rotation.z += cos(w) * .08; if (hd) { hd.rotation.x += cos(w) * .22; hd.rotation.z += sin(w) * .16; } };
  const reset = o => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); };
  const lvOf = s => min(3, max(1, s.lv || 1)) - 1;

  // ---------- 궁수
  const bowPts = [[-.3, 1.36, 0], [-.52, 1.16, 0], [-.46, .8, 0], [-.14, .36, 0], [0, 0, 0], [-.14, -.36, 0], [-.46, -.8, 0], [-.52, -1.16, 0], [-.3, -1.36, 0]];
  const arrowG = (x0, L, big = 1) => [m(G.cyl(.045 * big, .045 * big, L, 6), c.woodL, [x0 + L / 2, 0, 0], [0, 0, -PI / 2]), m(G.cone(.13 * big, .3 * big, 8), c.steel, [x0 + L + .14, 0, 0], [0, 0, -PI / 2]), ...[0, 1, 2].map(i => m(bx(.26, .17 * big, .04), i ? c.white : c.red, [x0 + .1, cos(i * 2.09) * .1 * big, sin(i * 2.09) * .1 * big], [i * 2.09, 0, 0]))];
  const archer = () => {
    const g = new THREE.Group(), rig = grp(), aim = grp(); g.add(rig);
    const B = [0, 1, 2].map(l => geo('archer.body' + l, () => grp(legs(), robe(), at(grp(m(G.cyl(.24, .19, .82, 9), c.wood), m(G.cyl(.265, .265, .12, 9), l ? c.gold : c.woodL, [0, .38, 0]), ...[[-.1, -.09], [.09, -.1], [0, .11]].map(([x, z]) => [m(bx(.05, .3, .17), c.white, [x, .58, z]), m(bx(.055, .1, .175), c.red, [x, .66, z], [0, 0, 0], 1, flat)])), -.5, 1.02, 0, 0, 0, .42),
      l > 1 && m(G.cyl(.6, .625, .1, 14), c.gold, [0, .62, 0]), l > 0 && S2.map(s => m(G.dome(.21, .8, 9), c.gold, [0, 1.14, .36 * s], [.7 * s, 0, 0]))), .07));
    const H = [0, 1, 2].map(l => geo('archer.head' + l, () => grp(head(at(grp(m(G.lathe([[0, 0], [.7, .03], [.8, .1], [.78, .15], [.5, .1], [0, .1]], 18), l > 1 ? c.gold : c.hat), l > 1 && m(G.lathe([[0, .1], [.7, .14], [0, .16]], 18), c.hat, [0, .01, 0], [0, 0, 0], 1, flat), m(G.lathe([[.47, .05], [.45, .3], [.3, .52], [0, .6]], 14), c.hat), m(G.torus(.475, .085, 16, 6), c.white, [0, .17, 0], [PI / 2, 0, 0]), ...[0, 1, 2, 3, 4, 5].map(i => m(G.torus(.475, .097, 2, 6, .5), c.blue, [0, .17, 0], [PI / 2, 0, i * PI / 3], 1, flat)),
      m(G.ball(.12, 1, 1, 1, 8), l ? c.gold : c.red, [0, .64, 0]), m(G.tube([[0, .66, 0], [-.32, .86, 0], [-.72, .66, 0], [-1.0, .22, 0]], .09, .19, 9, 7), c.red)), -.06, .22, 0, 0, 0, .22), { brow: 1 })), .07));
    const body = part('archer.body0', null), hd = part('archer.head0', null); at(hd, 0, 1.3, 0); at(aim, 0, 1.13, 0);
    const bow = [0, 1, 2].map(l => geo('archer.bow' + l, () => grp(at(grp(m(G.tube(bowPts, .085, .085, 22, 7), c.wood), m(G.cyl(.115, .115, .34, 8), l ? c.gold : c.woodL), ...S2.map(s => m(G.cyl(.1, .1, .13, 7), l > 1 ? c.gold : c.white, [-.42, .72 * s, 0], [0, 0, .62 * s])), l > 0 && S2.map(s => m(G.ball(.12, 1, 1, 1, 7), c.gold, [-.3, 1.38 * s, 0]))), 1.22, 0, 0), arm([.02, -.04, -.32], [.55, -.02, -.28], [1.1, 0, -.05])), .065))[0];
    const bowM = part('archer.bow0', null), BW = [0, 1, 2].map(l => geo('archer.bow' + l, null));
    const D1 = geo('archer.draw1', () => grp(arm([-.12, -.06, .32], [-.42, .06, .56], [-.04, .02, .12]), arrowG(-.02, 1.42)), .06), D0 = geo('archer.draw0', () => grp(arm([-.12, -.06, .32], [-.42, .06, .56], [-.04, .02, .12])), .06);
    const dr = part('archer.draw1', null), str = part('archer.str', () => grp(...S2.map(s => m(G.tube([[0, 1.14 * s, 0], [-.5, .57 * s, 0], [-1, 0, 0]], .022, .022, 2, 4), c.white))), .025); str.position.x = .72;
    aim.add(bowM, dr, str); rig.add(body, hd, aim);
    g.userData.muzzle = [1.6, 1.25, 0];
    g.userData.anim = (t, s) => { const l = lvOf(s), h = s.shoot ?? 9, b = t * 2.6 + (s.seed || 0) * 2.1; body.geometry = B[l]; hd.geometry = H[l]; bowM.geometry = BW[l];
      reset(rig); const rel = 1 - k01(h, .02, .1), nock = k01(h, .1, .2), pull = k01(h, .2, .42), over = sin(min(1, max(0, (h - .3) / .35)) * PI) * .1;   // 놓기, 메기기, 당기기
      const shot = h < .1 ? 1 : 0, d = shot ? 0 : pull; dr.geometry = h < .12 ? D0 : D1;
      dr.position.set(h < .1 ? .1 - .38 * k01(h, 0, .05) : -.28 + .98 * nock - .6 * pull, h < .2 && h >= .1 ? -.05 : 0, 0); str.scale.x = max(.03, h < .1 ? .1 + rel * .05 * sin(h * 160) : .62 * d);
      const lean = .15 * d + over + (h < .1 ? -.16 : -.1 * (1 - d) * (h < .5 ? 1 : 0)) + sin(b) * .012; rig.rotation.z = lean; aim.rotation.z = -lean * .45 + .06; hd.rotation.z = -lean * .4 + sin(b) * .02;
      rig.scale.set(1 - sin(b) * .008, 1 + sin(b) * .016, 1); const mv = s.move || 0; rig.position.y = abs(sin(t * 9 + (s.seed || 0))) * .16 * mv; rig.rotation.x = sin(t * 9 + (s.seed || 0)) * .09 * mv; dizzy(rig, hd, t, s); };
    return g; };

  // ---------- 보병
  const shieldG = l => { const R = .76, h = r => .2 * (1 - (r / R) ** 2), bandS = (a, b, col) => m(G.lathe([[a, h(a) + .012], [b, h(b) + .012]].reverse(), 20), col, [0, 0, 0], [0, 0, -PI / 2], 1, flat);
    return [m(G.lathe([[0, -.08], [R, -.06], [R, .02], [.52, .115], [.28, .18], [0, .2]], 20), c.rattan, [0, 0, 0], [0, 0, -PI / 2]), m(G.torus(R, .085, 22, 6), l > 1 ? c.gold : c.rattanD, [0, 0, 0], [0, PI / 2, 0]), bandS(.58, .65, c.rattanD), bandS(.42, .48, c.rattanD), ...Array.from({ length: 12 }, (_, i) => m(bx(.03, .4, .05), c.rattanD, [.12, cos(i * PI / 6) * .46, sin(i * PI / 6) * .46], [i * PI / 6, 0, 0], 1, flat)),
      m(G.dome(.24, .75, 12), l ? c.gold : c.iron, [.17, 0, 0], [0, 0, -PI / 2]), l > 0 && [0, 1, 2, 3].map(i => m(G.ball(.075, 1, 1, 1, 6), c.gold, [.1, cos(i * PI / 2 + .78) * .6, sin(i * PI / 2 + .78) * .6]))]; };
  const spearG = l => [m(G.cyl(.06, .06, 2.7, 7), c.wood, [0, .3, 0]), m(G.cyl(.085, .085, .16, 7), c.gold, [0, -1.0, 0]), m(G.lathe([[.06, 0], [.1, .08], [.2, .2], [0, .72]], 4), c.steel, [0, 1.62, 0], [0, .78, 0], [1, 1, .62]), m(G.cyl(.1, .1, .1, 8), l ? c.gold : c.navy, [0, 1.58, 0]), m(G.cone(.2, .34, 8), c.blue, [0, 1.4, 0]), l > 1 && m(cloth(-.8, .46, .3), c.blue, [0, 1.02, 0]), l > 1 && m(G.cyl(.12, .12, .16, 8), c.gold, [-.3, .98, .05], [PI / 2, 0, 0], 1, flat)];
  const foot = () => {
    const g = new THREE.Group(), rig = grp(), up = [0, 1, 2], hatOf = l => [band(), m(G.cyl(.07, .1, .12, 8), l ? c.gold : c.steel, [-.1, .72, 0]), m(G.ball(.12, 1, 1, 1, 8), l ? c.gold : c.steel, [-.11, .82, 0])]; g.add(rig);
    const drop = (x, y, z) => [m(G.ball(.1, 1, 1, 1, 8), c.sweat, [x, y, z], [0, 0, 0], 1, { w: .035 }), m(G.cone(.075, .17, 8), c.sweat, [x, y + .13, z], [0, 0, 0], 1, flat)];
    const B = up.map(l => geo('foot.body' + l, () => grp(legs(), robe(), l > 0 && S2.map(s => m(G.dome(.22, .8, 9), c.gold, [0, 1.12, .36 * s], [.7 * s, 0, 0])))));
    const BD = up.map(l => geo('foot.sit' + l, () => grp(legs('sit'), robe(-.38), at(grp(spearG(l)), -.62, 1.05, .1, 0, 0, .12))));
    const H = up.map(l => geo('foot.head' + l, () => grp(head(hatOf(l))))), HD = up.map(l => geo('foot.headD' + l, () => grp(head(hatOf(l)), S2.map(s => [drop(.12, .78, .66 * s), drop(-.3, 1.05, .6 * s)]))));
    const SH = up.map(l => geo('foot.sh' + l, () => grp(shieldG(l), arm([-.6, .2, .1], [-.42, .06, -.02], [-.18, 0, 0])), .06)), SD = up.map(l => geo('foot.shD' + l, () => grp(shieldG(l)), .06));
    const PU = up.map(l => geo('foot.sp' + l, () => grp(spearG(l), arm([.04, .12, -.42], [.06, .0, -.14], [.02, -.02, 0], .16)), .06)), PF = up.map(l => geo('foot.spF' + l, () => grp(at(grp(spearG(l)), .2, 0, 0, 0, 0, -1.45), arm([-.42, .06, -.26], [-.24, -.04, -.04], [0, 0, 0], .16)), .06));
    const AW = geo('foot.wipe', () => grp(arm([-.3, -.42, 0], [-.12, -.3, .16], [.02, -.02, .02], .15), m(G.box(.12, .26, .34, .05), c.white, [.03, .06, -.04])), .06);
    const body = part('foot.body0', null), hd = part('foot.head0', null), sh = part('foot.sh0', null), sp = part('foot.sp0', null); rig.add(body, hd, sh, sp);
    g.userData.muzzle = [1.6, 1.1, .3];
    g.userData.anim = (t, s) => { const l = lvOf(s), h = s.shoot ?? 9, sd = (s.seed || 0) * 1.7, b = t * 2.6 + sd, mv = s.move || 0, w = t * 9 + sd; reset(rig); sh.rotation.set(0, 0, 0); sp.rotation.set(0, 0, 0); hd.rotation.set(0, 0, 0);
      if (s.down) { body.position.set(0, 0, 0); body.scale.setScalar(1); sh.scale.setScalar(1); body.geometry = BD[l]; hd.geometry = HD[l]; sh.geometry = SD[l]; sp.geometry = AW; const p = sin(t * 5 + sd), q = sin(t * 3 + sd);   // 주저앉아 땀 닦기
        hd.position.set(0, .92 + q * .03, 0); hd.rotation.set(p * .07, 0, .12 + q * .05); sh.position.set(-.42, .78, -.78); sh.rotation.set(0, .95, .3); sp.position.set(.36, 1.72 + p * .05, .22 + p * .12); rig.scale.y = 1 + q * .025; dizzy(rig, hd, t, s); return; }
      body.geometry = B[l]; hd.geometry = H[l]; sh.geometry = SH[l];
      const st = h < .4 ? sin(min(1, h / .1) * PI / 2) * (1 - k01(h, .14, .4)) : 0, hold = s.hold ? 1 : 0; sp.geometry = hold || st > .1 ? PF[l] : PU[l];
      if (hold) { const p = sin(b * 1.6) * .015; body.scale.set(1.06, .74 + p, 1.06); hd.position.set(.06, .9 + p * 2, 0); hd.rotation.z = .16; body.position.set(-.04, 0, 0); sh.position.set(.64 + st * .22, .84, -.12); sh.rotation.set(0, .2, .16); sh.scale.setScalar(1.08); sp.position.set(-.1 + st * .4, 1.0, .72); sp.rotation.z = -.02 + p; }
      else { body.position.set(0, 0, 0); body.scale.setScalar(1); sh.scale.setScalar(1); hd.position.set(0, 1.36, 0); sh.position.set(.7 + st * .05, .76 + sin(b) * .02, -.5); sh.rotation.set(0, .34, .24);
        if (st > .1) { rig.rotation.z = -.16 * st; rig.position.x = .18 * st; sp.position.set(-.05 + st * .7, 1.0, .5); } else { sp.position.set(-.06, 1.02 + sin(b) * .02, .74); sp.rotation.z = -.06 - .04 * sin(b); }
        rig.scale.y = 1 + sin(b) * .016; hd.rotation.z = sin(b) * .02; }
      rig.position.y = abs(sin(w)) * .17 * mv; rig.rotation.x = sin(w) * .1 * mv; dizzy(rig, hd, t, s); };
    g.userData.anim(0, {}); return g; };

  // ---------- 포수(화포와 비격진천뢰가 같이 쓴다). 키 1.85로 줄여 쓴다
  const GS = .8;
  const gunner = () => { const p = grp(), o = { p, B: geo('gun.body', () => grp(legs(), robe())), BA: geo('gun.air', () => grp(legs('air'), robe(.08))) };
    o.body = part('gun.body', null); o.head = part('gun.head', () => grp(head([band(), m(G.ball(.17, 1, .95, 1, 9), c.hat, [-.12, .8, 0])]))); o.arms = part('gun.arms', () => grp(S2.map(s => arm([0, 0, .32 * s], [.28, -.14, .42 * s], [.6, -.04, .2 * s], .16))));
    at(o.head, 0, 1.3, 0); at(o.arms, .02, 1.1, 0); p.scale.setScalar(GS); p.add(o.body, o.head, o.arms); return o; };
  const ringX = (r, w, x, col, seg = 14) => m(G.cyl(r, r, w, seg), col, [x, 0, 0], [0, 0, -PI / 2]);
  const hoop = (x, y, r, col) => m(G.torus(r, .05, 9, 4), col, [x, y, 0]);

  // ---------- 화포
  const cannon = () => { const g = new THREE.Group(), rig = grp(), up = [0, 1, 2]; g.add(rig);
    const BA = up.map(l => geo('can.bar' + l, () => { const k = l ? c.gold : c.brass; return grp(m(G.lathe([[0, -.78], [.24, -.74], [.32, -.6], [.31, 0], [.27, .6], [.27, .98], [.2, .98]], 14), c.bronze, [0, 0, 0], [0, 0, -PI / 2]), m(G.ball(.12, 1, 1, 1, 8), k, [-.84, 0, 0]), ringX(.36, .1, -.56, k), ringX(.35, .1, -.02, k), l > 0 && ringX(.35, .1, -.29, k), ringX(.31, .09, .54, k),
      m(G.lathe([[.27, .9], [.38, .94], [.45, 1.06], [.45, 1.22], [.41, 1.28], [.3, 1.28], [.25, 1.14]], 16), l > 1 ? c.gold : k, [0, 0, 0], [0, 0, -PI / 2]), m(G.cyl(.29, .29, .02, 14), c.hole, [1.22, 0, 0], [0, 0, -PI / 2], 1, flat), hoop(-.16, .4, .1, k), hoop(.32, .36, .1, k), ...S2.map(s => m(G.torus(.12, .035, 10, 5, 4.6), k, [.2, .06, .29 * s], [0, 0, .6], 1, flat))); }, .07));
    const CA = up.map(l => geo('can.car' + l, () => grp(m(bx(1.5, .2, .62), c.wood, [.02, .5, 0]), ...S2.map(s => [m(bx(.86, .3, .15), c.wood, [-.02, .7, .32 * s]), m(bx(.3, .26, .17), c.woodL, [.14, .86, .33 * s]), ...[-.5, .56].map(x => [m(G.cyl(.34, .34, .17, 14), c.woodD, [x, .34, .47 * s], [PI / 2, 0, 0]), m(G.cyl(.24, .24, .18, 12), c.wood, [x, .34, .48 * s], [PI / 2, 0, 0], 1, flat), m(G.cyl(.09, .09, .25, 8), l ? c.gold : c.iron, [x, .34, .48 * s], [PI / 2, 0, 0], 1, { w: .04 })])]), m(bx(.16, .22, .74), l ? c.gold : c.woodL, [.78, .52, 0]), l > 1 && pennant(-1.62, 0, 0, 2.3)), .07));
    const car = part('can.car0', null), bar = part('can.bar0', null), hinge = grp(bar), u = gunner(); at(hinge, .16, 1.0, 0, 0, 0, .15); rig.add(car, hinge, u.p); g.userData.muzzle = [1.45, 1.27, 0];
    g.userData.anim = (t, s) => { const l = lvOf(s), h = s.shoot ?? 9, b = t * 2.6 + (s.seed || 0) * 2, mv = s.move || 0; bar.geometry = BA[l]; car.geometry = CA[l]; reset(rig); rig.position.x = .1;
      const kick = h < .6 ? k01(h, 0, .05) * (1 - k01(h, .12, .5)) : 0, air = h < .42 ? sin(h / .42 * PI) : 0, sq = h < .15 ? sin(h / .15 * PI) : 0;
      bar.position.x = -.42 * kick; bar.scale.set(1 - .12 * sq, 1 + .12 * sq, 1 + .12 * sq); hinge.rotation.z = .15 + .14 * kick; car.position.x = -.12 * kick; car.rotation.z = .07 * kick;
      u.body.geometry = air > .15 ? u.BA : u.B; u.p.position.set(-1.14 - .2 * kick, .02 + .62 * air, 0); u.p.rotation.x = 0; u.p.rotation.z = -.03 * (1 - k01(h, 0, .05) * (h < .45 ? 1 : 0)) + .3 * air; u.arms.rotation.z = .12 + 2.75 * k01(h, 0, .06) * (1 - k01(h, .3, .45)); u.head.rotation.z = .16 + sin(b) * .03 + .1 * air; u.head.position.y = 1.4; u.p.scale.set(GS, GS * (1 + sin(b) * .015), GS);
      rig.rotation.x = sin(t * 10) * .04 * mv; dizzy(u.p, u.head, t, s); };
    g.userData.anim(0, {}); return g; };

  // ---------- 비격진천뢰: 완구와 쇠공을 안은 포수
  const shell = (r, x, y, z, seg = 12) => [m(G.ball(r, 1, 1, 1, seg), c.iron, [x, y, z]), m(G.ball(r * .3, 1, .7, 1, 7), c.ironL, [x - r * .3, y + r * .78, z + r * .3], [0, 0, 0], 1, flat)];
  const bomb = () => { const g = new THREE.Group(), rig = grp(), up = [0, 1, 2]; g.add(rig);
    const MO = up.map(l => geo('bomb.mor' + l, () => { const k = l ? c.gold : c.brass; return grp(m(G.lathe([[0, -.02], [.3, .0], [.52, .16], [.6, .42], [.54, .68], [.42, .84], [.42, 1.12], [.3, 1.12]], 16), c.olive), m(G.cyl(.6, .62, .12, 16), k, [0, .42, 0]), m(G.cyl(.47, .5, .12, 16), k, [0, .84, 0]), m(G.lathe([[.4, 1.04], [.5, 1.08], [.56, 1.16], [.56, 1.28], [.5, 1.34], [.37, 1.34], [.33, 1.2]], 16), l > 1 ? c.gold : k), m(G.cyl(.38, .38, .02, 14), c.hole, [0, 1.28, 0], [0, 0, 0], 1, flat), ...S2.map(s => m(G.torus(.15, .045, 9, 4), k, [-.1, .62, .6 * s], [0, 0, 0]))); }, .075));
    const CR = up.map(l => geo('bomb.cra' + l, () => grp(m(bx(1.3, .2, .9), c.wood, [.52, .24, 0]), ...S2.map(s => [m(bx(1.42, .22, .2), c.wood, [.52, .3, .5 * s]), ...[.02, 1.02].map(x => [m(bx(.24, .62, .24), c.woodL, [x, .34, .5 * s]), m(G.cyl(.07, .07, .3, 7), l ? c.gold : c.iron, [x, .42, .5 * s], [PI / 2, 0, 0], 1, flat)])]), shell(.23, -.38, .23, -.78, 8), shell(.23, .06, .23, -.88, 8), shell(.23, -.16, .58, -.82, 8), shell(.23, -.3, .23, .84, 8), l > 1 && pennant(-1.42, 0, 0, 2.4)), .07));
    const cra = part('bomb.cra0', null), mor = part('bomb.mor0', null), hinge = grp(mor), u = gunner(); at(hinge, .4, .5, 0, 0, 0, -.5); rig.add(cra, hinge, u.p);
    const A1 = geo('bomb.arm1', () => grp(S2.map(s => arm([0, 0, .32 * s], [.3, -.2, .56 * s], [.62, -.08, .38 * s], .16)), shell(.44, .7, .1, 0, 14), m(G.cyl(.09, .09, .16, 7), c.brass, [.7, .56, 0]), m(G.tube([[.7, .62, 0], [.74, .74, 0], [.66, .82, 0]], .035, .035, 4, 5), c.white, [0, 0, 0], [0, 0, 0], 1, { w: .035 }))), A0 = geo('gun.arms', null);
    g.userData.muzzle = [1.05, 1.65, 0];
    g.userData.anim = (t, s) => { const l = lvOf(s), h = s.shoot ?? 9, b = t * 2.6 + (s.seed || 0) * 2; mor.geometry = MO[l]; cra.geometry = CR[l]; reset(rig); rig.position.x = -.06;
      const q = h < .1 ? -sin(h / .1 * PI / 2) : h < .7 ? cos((h - .1) * 15) * -Math.exp(-(h - .1) * 6) : 0;   // 눌렸다가 튄다
      mor.scale.set(1 - q * .22, 1 + q * .38, 1 - q * .22); mor.position.y = q > 0 ? q * .22 : 0; cra.scale.y = 1 + q * .1; hinge.position.y = .5 + q * .06;
      const air = h < .4 ? sin(h / .4 * PI) : 0, empty = h < .55, back = h < .85 ? sin(k01(h, .5, .85) * PI) * .12 : 0; u.arms.geometry = empty ? A0 : A1; u.body.geometry = air > .15 ? u.BA : u.B;
      u.p.position.set(-.86 - .12 * air, .5 * air + back, 0); u.p.rotation.set(0, 0, (empty ? 0 : .1) + .22 * air); u.arms.rotation.z = empty ? .1 + 2.75 * k01(h, 0, .06) * (1 - k01(h, .35, .55)) : sin(b) * .04; u.head.rotation.z = .14 + sin(b) * .03; u.head.position.set(-.06, 1.3, 0); u.p.scale.set(GS, GS * (1 + sin(b) * .015), GS);
      const mv = s.move || 0; rig.rotation.x = sin(t * 10) * .04 * mv; dizzy(u.p, u.head, t, s); };
    g.userData.anim(0, {}); return g; };

  // ---------- 배 공통
  const ring = (y, x0, x1, W, bw, sw, up = 0) => { const h = [[x1, bw, up], [x1 - .42, W * .9, up * .4], [x1 - .95, W, 0], [x0 + .7, W, 0], [x0 + .25, W * .94, up * .3], [x0, sw, up * .7]]; return [...h.map(([x, z, u]) => [x, y + u, z]), ...h.slice().reverse().map(([x, z, u]) => [x, y + u, -z])]; };
  const bandH = (a, b, col, o) => m(loft([ring(...a), ring(...b)]), col, [0, 0, 0], [0, 0, 0], 1, o);
  const oar = (x, s, y, z) => at(grp(m(bx(.95, .08, .08), c.woodL, [.42, 0, 0]), m(bx(.42, .07, .24), c.woodL, [1.02, 0, 0])), x, y, z * s, 0, -s * (PI / 2 + .32), -.72);
  const furled = (x, h, y0, w = .5) => [m(G.cyl(.06, .08, h - y0, 7), c.wood, [x, (h + y0) / 2, 0]), m(G.ball(.1, 1, 1, 1, 8), c.gold, [x, h + .04, 0]), at(grp(m(G.cyl(.05, .05, w * 2.3, 6), c.woodL, [0, .1, 0], [PI / 2, 0, 0]), m(G.cyl(.14, .14, w * 1.9, 9), c.white, [0, 0, 0], [PI / 2, 0, 0]), ...S2.map(s => m(G.cyl(.15, .15, .06, 9), c.woodL, [0, 0, w * .45 * s], [PI / 2, 0, 0], 1, flat))), x + .1, h - .3, 0, 0, .5, 0)];
  const shipFlag = () => part('ship.flag', () => grp(m(cloth(-1.0, .62, 0, .13), c.blue), m(G.cyl(.05, .05, .66, 6), c.woodL, [0, 0, 0], [0, 0, 0], 1, flat)), .07);
  const sway = (rig, t, s) => { const b = t * 1.7 + (s.seed || 0) * 2.3; rig.position.y = sin(b) * .05; rig.rotation.x = sin(b * .8 + 1) * .035; rig.rotation.z = sin(b * .9) * .025; };
  const row = (oars, t, s) => { const mv = s.move || 0, w = t * (2.2 + 4.2 * mv) + (s.seed || 0), a = .35 + .65 * mv; oars.position.set(cos(w) * .16 * a, sin(w) * .09 * a + .02, 0); };
  const gun = (x, y, z, s, k) => [m(G.cyl(.105, .105, .3, 9), c.iron, [x, y, z * s], [PI / 2, 0, 0], 1, { w: .05 }), m(G.cyl(.07, .07, .31, 8), c.hole, [x, y, (z + .006) * s], [PI / 2, 0, 0], 1, flat)];

  // ---------- 판옥선
  const panok = () => { const g = new THREE.Group(), rig = grp(), up = [0, 1, 2]; g.add(rig);
    const HU = up.map(l => geo('pan.hull' + l, () => { const trim = l ? c.gold : c.woodL; return grp(
      bandH([-.42, -1.1, 1.0, .44, .2, .3], [.02, -1.42, 1.4, .6, .26, .44, .06], c.woodD), bandH([.02, -1.42, 1.4, .6, .26, .44, .06], [.2, -1.52, 1.52, .66, .28, .5, .08], c.wood), bandH([.2, -1.52, 1.52, .66, .28, .5, .08], [.36, -1.6, 1.62, .7, .3, .54, .1], c.woodD),
      bandH([.36, -1.66, 1.68, .77, .34, .58, .1], [.45, -1.66, 1.68, .77, .34, .58, .1], c.woodL), bandH([.45, -1.6, 1.62, .72, .3, .53, .1], [.95, -1.64, 1.66, .75, .32, .56, .1], c.blue), bandH([.95, -1.74, 1.77, .82, .38, .62, .1], [1.05, -1.74, 1.78, .82, .38, .62, .1], trim),
      ...S2.map(s => [-1.0, -.6, -.2, .2, .6, .95].map(x => m(bx(.09, .5, .05), c.woodL, [x, .7, .745 * s], [0, 0, 0], 1, flat))), at(grp(...S2.map(s => [m(bx(2.3, .09, .08), c.woodL, [-.1, 1.28, .78 * s]), [-1.2, -.75, -.3, .15, .6, 1.0].map(x => m(bx(.08, .3, .08), c.wood, [x, 1.12, .78 * s])), m(bx(.62, .09, .08), c.woodL, [1.35, 1.32, .6 * s], [0, .62 * s, .1])]),
      m(bx(.09, .09, 1.1), c.woodL, [-1.7, 1.32, 0]), m(bx(.09, .09, .76), c.woodL, [1.72, 1.4, 0]), ...S2.map(s => [m(bx(.1, .38, .1), c.wood, [1.72, 1.2, .34 * s]), m(bx(.1, .36, .1), c.wood, [-1.7, 1.14, .54 * s])]),
      // 2층과 지휘 누각
      m(bx(1.5, .2, 1.02), c.wood, [-.08, 1.06, 0]), m(bx(1.02, .22, .84), c.red, [-.08, 1.26, 0]), m(bx(.6, .42, .5), 0x7c2a30, [-.08, 1.5, 0], [0, 0, 0], 1, flat), ...S2.map(s => S2.map(q => m(bx(.11, .5, .11), c.red, [-.08 + .43 * q, 1.56, .34 * s]))),
      at(grp(roof(l)), -.08, 1.8, 0)), 0, .09, 0), furled(1.0, 2.75, 1.0, .55), furled(-1.0, 2.75, 1.0, .55), m(G.cyl(.05, .06, 1.75, 6), c.wood, [-1.62, 1.75, 0]), m(G.ball(.09, 1, 1, 1, 7), c.gold, [-1.62, 2.66, 0]), l > 0 && m(G.cyl(.2, .2, .1, 12), c.gold, [1.68, .8, 0], [0, 0, PI / 2]), l > 1 && S2.map(s => pennant(-.7, 1.0, .74 * s, 1.6, .78))); }, .075));
    const hull = part('pan.hull0', null), oars = part('pan.oars', () => grp(S2.map(s => [-1.0, -.55, -.1, .35, .8].map(x => oar(x, s, .4, .62)))), .06), guns = part('pan.guns', () => grp(S2.map(s => [-.8, -.4, 0, .4, .78].map(x => gun(x, .72, .82, s)))), .05), flag = shipFlag(), crew = part('pan.crew', () => at(grp(robe(-.4), at(grp(head(band())), 0, .92, 0)), 0, 0, 0, 0, 0, 0, 1), .13);
    at(flag, -1.62, 2.26, 0); crew.scale.setScalar(.5); rig.add(hull, oars, guns, flag, crew); g.userData.muzzle = [1.75, .8, 0];
    g.userData.anim = (t, s) => { const h = s.shoot ?? 9; hull.geometry = HU[lvOf(s)]; reset(rig); sway(rig, t, s); row(oars, t, s); const k = h < 1 ? k01(h, 0, .09) * Math.exp(-max(0, h - .09) * 4.5) * cos(max(0, h - .09) * 7) : 0, sd = s.side || 1;
      rig.rotation.x -= .17 * k * sd; rig.rotation.z += .13 * k; rig.position.x = -.16 * k; guns.scale.z = 1 - .16 * max(0, k); flag.rotation.y = sin(t * 3 + (s.seed || 0)) * .2; flag.scale.z = .65 + .35 * sin(t * 6); crew.position.set(1.32, 1.05 + abs(sin(t * 4 + (s.seed || 0))) * .05 + max(0, k) * .3, 0); crew.rotation.set(0, sin(t * 1.3) * .3, 0); dizzy(rig, null, t, s); };
    g.userData.anim(0, {}); return g; };
  // 기와지붕: 처마 끝이 들린 팔작지붕 느낌. 바닥 y=0
  const roof = l => { const e = (y, a, b, u) => [[a, y + u, b * .8], [a * .9, y + u, b * .92], [a * .45, y, b], [-a * .45, y, b], [-a * .9, y + u, b * .92], [-a, y + u, b * .8]], R = (y, a, b, u) => { const h = e(y, a, b, u); return [...h, ...h.slice().reverse().map(([x, yy, z]) => [x, yy, -z])]; }, rid = l > 1 ? c.gold : c.white;
    return [m(loft([R(-.02, .74, .64, .1), R(.08, .78, .68, .12), R(.2, .56, .44, .04), R(.42, .4, .1, 0)]), c.tile), ...S2.map(s => [[-.4, -.2, 0, .2, .4].map(x => m(bx(.05, .05, .52), 0x5f86cf, [x * 1.1, .24, .42 * s], [.62 * s, 0, 0], 1, flat))]),
      m(G.tube([[-.5, .56, 0], [-.3, .45, 0], [.3, .45, 0], [.5, .56, 0]], .075, .075, 8, 6), rid), ...S2.map(s => S2.map(q => m(G.tube([[.38 * q, .42, .08 * s], [.55 * q, .24, .4 * s], [.8 * q, .22, .64 * s]], .055, .055, 4, 5), rid)))]; };

  // ---------- 거북선
  const dragonTop = l => { const A = c.gold, B = c.goldD; return [m(G.ball(.42, 1.05, .92, 1, 12), A, [0, .14, 0]), m(G.ball(.32, 1.45, .62, 1, 12), A, [.5, .2, 0]), m(G.ball(.18, 1, .8, 1.5, 9), A, [.84, .32, 0]), ...S2.map(s => [m(G.ball(.05, 1, 1, 1, 6), c.hole, [.98, .35, .13 * s], [0, 0, 0], 1, flat),
    m(G.ball(.15, 1, 1, .8, 9), 0xffffff, [.24, .43, .27 * s]), m(G.ball(.08, 1, 1.2, .8, 7), c.eye, [.335, .45, .335 * s], [0, 0, 0], 1, flat), m(G.cap(.085, .42, 7), B, [.22, .59, .29 * s], [0, 0, -1.95]),
    m(G.tube([[-.1, .42, .2 * s], [-.4, .72, .3 * s], [-.62, 1.08, .34 * s]], .1, .035, 6, 6), l > 1 ? A : c.white), m(G.tube([[-.28, .62, .28 * s], [-.55, .68, .4 * s], [-.75, .8, .44 * s]], .07, .025, 4, 5), l > 1 ? A : c.white),
    ...[[.3, -.5, .5], [-.02, -.6, .6], [-.36, -.5, .5], [.55, -.3, .5], [.12, -.72, .55]].map(([y, x, L], i) => m(spike(.17, L, 5), i % 2 ? A : B, [x, y, .3 * s], [0, -.45 * s, PI / 2 + (y - .1) * -.7])), ...[.3, .52, .72].map((x, i) => m(spike(.06, i === 2 ? .24 : .17), 0xffffff, [x, .0 - (i === 2 ? .02 : 0), (.29 - i * .035) * s], [PI, 0, 0], 1, { w: .035 }))]),
    m(G.ball(.3, 1.3, .3, .82, 10), 0xb3262e, [.42, .05, 0], [0, 0, 0], 1, flat)]; };
  const geobuk = () => { const g = new THREE.Group(), rig = grp(), up = [0, 1, 2]; g.add(rig);
    const A = 1.72, Bz = .85, Hh = 1.0, y0 = .94, HS = [0, .3, .58, .8, .94], XS = [.94, .75, .5, .25, 0, -.25, -.5, -.75, -.94], NU = 20, zOf = x => (1 - abs(x) ** 2.8) ** .36, UV = [[1, 0], ...XS.map(x => [x, zOf(x)]), [-1, 0], ...XS.slice().reverse().map(x => [x, -zOf(x)])];
    const sp = (x, z, h, k = 1) => { const f = (1 - h * h) ** .5 * k; return [x * A * f, h * Hh * k, z * Bz * f]; }, rings = k => HS.map(h => UV.map(([x, z]) => sp(x, z, h, k)));
    const HU = up.map(l => geo('geo.hull' + l, () => { const trim = l ? c.gold : c.woodL, plate = [[], []], nail = [], R = rings(1.012);
      for (let r = 0; r < HS.length - 1; r++) for (let i = 0; i < NU; i++) { const e = (i + 1) % NU; plate[(i + r) % 2].push(...R[r][i], ...R[r + 1][i], ...R[r][e], ...R[r][e], ...R[r + 1][i], ...R[r + 1][e]); }
      [[.16, [-.86, -.62, -.37, -.12, .12, .37, .62]], [.46, [-.76, -.5, -.25, 0, .25, .5, .76]], [.72, [-.75, -.42, -.12, .2, .55]]].forEach(([h, xs]) => xs.forEach(x => S2.forEach(q => nail.push(sp(x, zOf(x) * q, h))))); [[-.75, 0, .72], [-1, 0, .4], [-.62, 0, .93], [.35, 0, .97], [.8, 0, .85]].forEach(v => nail.push(sp(...v)));
      const pg = P => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); return q; };
      return grp(bandH([-.44, -1.3, 1.1, .46, .2, .32], [.02, -1.62, 1.5, .64, .26, .48, .06], c.woodD), bandH([.02, -1.62, 1.5, .64, .26, .48, .06], [.2, -1.72, 1.6, .7, .28, .52, .08], c.wood), bandH([.2, -1.72, 1.6, .7, .28, .52, .08], [.38, -1.78, 1.68, .74, .3, .56, .1], c.woodD),
        bandH([.38, -1.84, 1.76, .82, .36, .62, .1], [.48, -1.84, 1.76, .82, .36, .62, .1], c.woodL), bandH([.48, -1.76, 1.68, .77, .34, .58, .1], [.9, -1.8, 1.72, .8, .36, .6, .1], c.blue), bandH([.9, -1.88, 1.82, .88, .42, .68, .1], [1.0, -1.88, 1.82, .88, .42, .68, .1], trim),
        ...S2.map(s => [[-1.15, -.7, -.25, .2, .65, 1.0].map(x => m(bx(.09, .42, .05), c.woodL, [x, .69, .795 * s], [0, 0, 0], 1, flat)), [-.92, -.47, -.02, .43, .84].map(x => gun(x, .7, .87, s))]),
        m(loft(rings(1)), c.slate, [0, y0, 0]), m(pg(plate[0]), c.slate, [0, y0, 0], [0, 0, 0], 1, flat), m(pg(plate[1]), c.slateD, [0, y0, 0], [0, 0, 0], 1, flat),
        nail.map(p => { const q = new THREE.Vector3(p[0] / A / A, p[1] / Hh / Hh, p[2] / Bz / Bz).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q)); return m(spike(.095, .3), l > 1 ? c.gold : c.steel, [p[0] + q.x * .12, p[1] + y0 + q.y * .12, p[2] + q.z * .12], [e.x, e.y, e.z], 1, { w: .045 }); }),
        m(G.tube([[1.25, .45, 0], [1.55, .75, 0], [1.72, 1.2, 0]], .27, .23, 6, 9), c.goldD), m(G.cyl(.05, .06, 1.8, 6), c.wood, [-1.6, 1.8, 0]), m(G.ball(.09, 1, 1, 1, 7), c.gold, [-1.6, 2.72, 0]), furled(-.1, 2.8, 1.8, .55)); }, .075));
    const HD = up.map(l => geo('geo.head' + l, () => grp(dragonTop(l)), .07)), hull = part('geo.hull0', null), hd = part('geo.head0', null), jaw = part('geo.jaw', () => grp(m(G.ball(.27, 1.5, .42, .95, 11), c.gold, [.4, -.04, 0]), m(G.ball(.2, 1.5, .3, .8, 8), c.red, [.42, .06, 0], [0, 0, 0], 1, flat), ...S2.map(s => [.5, .68].map((x, i) => m(spike(.05, .17), 0xffffff, [x, .12, (.2 - i * .05) * s], [0, 0, 0], 1, { w: .03 }))), m(G.cone(.12, .36, 6), c.goldD, [.42, -.26, 0], [PI, 0, .3])), .07);
    const oars = part('geo.oars', () => grp(S2.map(s => [-1.15, -.7, -.25, .2, .65].map(x => oar(x, s, .42, .68)))), .06), flag = shipFlag(), neck = grp(hd, jaw); at(flag, -1.6, 2.32, 0); at(jaw, .02, -.14, 0); neck.scale.setScalar(1.28); rig.add(hull, neck, oars, flag);
    g.userData.muzzle = [2.45, 1.5, 0];
    g.userData.anim = (t, s) => { const h = s.shoot ?? 9, l = lvOf(s), b = t * 2 + (s.seed || 0); hull.geometry = HU[l]; hd.geometry = HD[l]; reset(rig); sway(rig, t, s); row(oars, t, s); const k = h < 1 ? k01(h, 0, .07) * (1 - k01(h, .25, .6)) : 0;
      rig.position.x = -.1 - .16 * k; rig.rotation.z += .09 * k; neck.position.set(1.68 + .14 * k, 1.46 + sin(b) * .03, 0); neck.rotation.set(0, sin(b * .7) * .08, .02 + sin(b) * .05 + .16 * k); jaw.rotation.z = -.42 - .06 * sin(b * 1.4) - .35 * k; flag.rotation.y = sin(t * 3 + (s.seed || 0)) * .2; flag.scale.z = .65 + .35 * sin(t * 6); dizzy(rig, neck, t, s); };
    g.userData.anim(0, {}); return g; };

  // ---------- 소품. 원점은 가운데, 날아가는 쪽이 +x. 쇠공만 바닥이 y=0
  const ball = () => { const g = new THREE.Group(), b = part('p.ball', () => grp(shell(.36, 0, .37, 0, 14), m(G.torus(.36, .035, 16, 5), c.ironL, [0, .37, 0], [PI / 2, 0, 0], 1, flat), m(G.cyl(.12, .13, .12, 8), c.brass, [0, .74, 0]), m(G.tube([[0, .78, 0], [.04, .92, 0], [.16, 1.0, 0]], .04, .035, 4, 5), c.white)), .055), f = part('p.fire', () => grp(m(G.lathe([[0, -.16], [.15, -.05], [.16, .06], [.07, .24], [0, .4]], 7), 0xff7a1c), m(G.lathe([[0, -.1], [.1, -.02], [.09, .08], [0, .24]], 7), 0xffe14a, [.05, .0, .1], [0, 0, 0], 1, flat)), .05); at(f, .2, 1.06, 0); g.add(b, f);
    g.userData.anim = (t, s) => { const w = t * 17 + (s?.seed || 0); f.scale.set(1 + sin(w) * .22, 1 + cos(w * 1.3) * .3, 1 + sin(w) * .22); f.rotation.z = sin(w * .7) * .25; b.scale.set(1 + sin(w * .5) * .03, 1 - sin(w * .5) * .03, 1 + sin(w * .5) * .03); }; return g; };
  const bolt = () => { const g = new THREE.Group(), b = part('p.bolt', () => grp(m(G.cyl(.13, .13, 1.15, 9), c.wood, [-.08, 0, 0], [0, 0, -PI / 2]), m(G.lathe([[.16, 0], [.19, .06], [.17, .16], [0, .44]], 9), c.iron, [.42, 0, 0], [0, 0, -PI / 2]), ringX(.165, .1, .3, c.gold, 9), ringX(.165, .1, -.2, c.gold, 9), ...[0, 1, 2].map(i => m(G.ext([[-.78, .1], [-.86, .4], [-.62, .4], [-.3, .1]], .06), c.blue, [0, 0, 0], [i * 2.094, 0, 0]))), .055); g.add(b); g.userData.anim = t => { b.rotation.x = t * 9; }; return g; };
  const arrow = () => { const g = new THREE.Group(), b = part('p.arrow', () => grp(m(G.cyl(.05, .05, .66, 6), c.woodL, [-.04, 0, 0], [0, 0, -PI / 2]), m(G.cone(.13, .26, 7), c.steel, [.34, 0, 0], [0, 0, -PI / 2]), ...[0, 1, 2].map(i => m(bx(.26, .17, .04), i ? c.white : c.blue, [-.32, cos(i * 2.09) * .11, sin(i * 2.09) * .11], [i * 2.09, 0, 0]))), .045); g.add(b); g.userData.anim = t => { b.rotation.x = t * 12; }; return g; };

  const make = { archer, foot, cannon, bomb, panok, geobuk, ball, bolt, arrow };
  return { build: id => make[id](), size: { archer: 2.4, foot: 2.4, cannon: 2.6, bomb: 2.3, panok: 3.6, geobuk: 4.2, ball: 1.2, bolt: 1.6, arrow: 1.0 } };
})();
