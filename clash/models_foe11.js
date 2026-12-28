// 일본 갈고리 배(grapple)와 대나무 방패 배(bamboat) 1·2·3단계. models_foe3.js 다음에 붙인다.
// 선체 곡선, 병사 얼굴, 물결 박자는 models_foe2.js의 작은 배와 같다. 2단계는 은빛 쇠와 검은 옻칠, 3단계는 금빛이다.
(() => {
  const { G, m, grp, at, part, INK } = TK, old = M3_FOES.build, { sin, cos, abs, sign, min, max, PI } = Math, S2 = [-1, 1], N0 = [0, 0, 0];
  const flat = { flat: true }, thin = { w: .04 };
  const c = { red: 0xe44036, gold: 0xffc42e, skin: 0xffcc92, white: 0xfff5e6, wood: 0x995335, woodD: 0x643329, oak: 0xe89547, steel: 0xe8eeff, steelD: 0xaab6d2, iron: 0x7d88a8, black: 0x2c2f48, tile: 0x404567, line: 0x616581, rope: 0xf3dda6, ropeD: 0xc9a267, bamA: 0xf2ce65, bamB: 0xb7be46, bamC: 0x8fa53a, node: 0x7f8431 };
  const LV = [, { body: c.wood, band: c.wood, belt: c.woodD, top: c.oak, cap: c.oak, trim: c.woodD, claw: c.steelD, pole: c.oak, knob: c.gold }, { body: c.wood, band: c.black, belt: c.steelD, top: c.oak, cap: c.steel, trim: c.steel, claw: c.steel, pole: c.black, knob: c.steel }, { body: c.black, band: c.red, belt: c.gold, top: c.gold, cap: c.gold, trim: c.gold, claw: c.gold, pole: c.black, knob: c.gold }];
  const bx = (col, x, y, z, w, h, d, rz = 0, o) => m(new THREE.BoxGeometry(w, h, d), col, [x, y, z], [0, 0, rz], 1, o);
  const oval = (col, x, y, z, a, b = a, d = a, o = thin, n = 8) => m(G.ball(1, a, b, d, n), col, [x, y, z], N0, 1, o);
  const rod = (col, x, y, z, r, l, o = thin, n = 8) => m(G.cyl(r, r, l, n), col, [x, y, z], [0, 0, -PI / 2], 1, o);
  const cord = (col, p, r, e = r, o = thin, n = 6) => m(G.tube(p, r, e, n, 6), col, N0, N0, 1, o);
  const pole = (x, y0, y1, z, r, q) => [m(G.cyl(r * .8, r, y1 - y0, 7), q.pole, [x, (y0 + y1) / 2, z], N0, 1, thin), oval(q.knob, x, y1, z, r * 1.8)];
  // 시각과 값을 번갈아 적은 표를 부드럽게 잇는다
  const kf = (t, K) => { if (t <= K[0]) return K[1]; for (let i = 2; i < K.length; i += 2) if (t < K[i]) { const u = (t - K[i - 2]) / (K[i] - K[i - 2]); return K[i - 1] + (K[i + 1] - K[i - 1]) * u * u * (3 - 2 * u); } return K[K.length - 1]; };

  // ---------- 깃발(models_foe2.js에서 옮겨 적었다)
  const loft = R => { const P = [], n = R[0].length, tri = (...a) => a.forEach(p => P.push(...p)), mid = r => r.reduce((a, p) => a.map((v, i) => v + p[i] / n), [0, 0, 0]);
    for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = R[i], b = R[i + 1]; tri(a[j], b[j], a[e]); tri(a[e], b[j], b[e]); }
    const a = R[0], b = R[R.length - 1], ca = mid(a), cb = mid(b); for (let j = 0; j < n; j++) { const e = (j + 1) % n; tri(ca, a[j], a[e]); tri(cb, b[e], b[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const sheet = (f, d, nu = 5, nv = 1) => { const R = [], back = f(1, 0)[0] > f(0, 0)[0]; for (let j = 0; j <= nv; j++) { const L = []; for (let i = 0; i <= nu; i++) L.push(f(i / nu, j / nv)); if (back) L.reverse(); R.push([...L.map(([x, y, z]) => [x, y, z + d]), ...L.slice().reverse().map(([x, y, z]) => [x, y, z - d])]); } return loft(R); };
  const strip = (f, a, b, col) => m(sheet((u, v) => f(u, a + (b - a) * v), .045, 6), col, N0, N0, 1, flat);
  // 옆으로 날리는 깃발. cut은 꼬리를 제비꼬리처럼 판 깊이
  const flag = (key, W, H, cut, deco = () => 0) => part(key, () => { const f = (u, v) => [-u * W * (1 - cut * (1 - abs(2 * v - 1))), (v - .5) * H - sin(u * 4) * .06, sin(u * 5.2) * .12 * min(1, u * 2)]; return grp(m(sheet(f, .03, 6, 2), c.red), deco(f)); }, .06);
  const banner = (key, W, H, deco) => part(key, () => { const f = (u, v) => [-.03 - u * W, (v - 1) * H, sin((1 - v) * 5) * .09 + sin(u * 3) * .03]; return grp(m(sheet(f, .03, 3, 6), c.red), rod(c.gold, -W / 2, .02, 0, .045, W + .16), deco(f)); }, .06);

  // ---------- 선체. 1단계 작은 배와 같은 곡선
  const plank = (l, w, y, h, col, base, o = thin) => { const g = new THREE.CylinderGeometry(1, base, h, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, x * l / 2, p.getY(i) + .064 * l * x ** 4, sign(z) * abs(z) ** .58 * w / 2); } g.computeVertexNormals(); return m(g, col, [0, y, 0], N0, 1, o); };
  const hull = (l, w, h, q) => { const R = y => 1 - .28 * (h - y) / (h + .28), band = (a, b, col, k = 1.03) => plank(l * .89 * R(b) * k, w * .91 * R(b) * k, (a + b) / 2, b - a, col, R(a) / R(b));
    return [plank(l * .89, w * .91, (h - .28) / 2, h + .28, q.body, .72), q.band !== q.body && band(h * .5, h * .86, q.band), band(h * .26, h * .38, q.belt, 1.045), plank(l, w, h, .14, q.top, .96), plank(l * .93, w * .86, h + .055, .05, c.oak, 1, flat), S2.map(k => [bx(q.top, k * l * .438, h + .035, 0, .18, .6, .36, -k * .43, thin), bx(q.cap, k * l * .482, h + .28, 0, .23, .13, .42, -k * .43, thin)])]; };
  const sideZ = (x, l, w) => w / 2 * max(0, 1 - (2 * x / l) ** 2) ** .29;
  const oar = (x, s, y, z, col) => at(grp(bx(c.oak, .42, 0, 0, .95, .08, .08), bx(col, 1.02, 0, 0, .42, .07, .24)), x, y, z * s, 0, -s * (PI / 2 + .32), -.72, .84);

  // ---------- 병사. 노잡이와 같은 얼굴에 검은 머리와 붉은 띠
  const man = lv => grp(oval(c.red, 0, .155, 0, .21, .22, .234), m(G.cyl(.217, .228, .09, 9), lv > 1 ? LV[lv].trim : c.white, [0, .14, 0], N0, 1, flat), lv > 2 && S2.map(k => bx(c.black, 0, .27, k * .2, .24, .1, .15, 0, thin)),
    oval(c.skin, .047, .442, 0, .21, .205, .222), S2.map(k => oval(INK, .241, .45, k * .076, .027, .055, .03, flat, 6)), oval(INK, -.03, .535, 0, .215, .17, .228), m(G.cyl(.236, .243, .095, 11), c.red, [.022, .545, 0], [0, 0, .08], 1, thin),
    lv > 1 && m(G.ext([[0, -.05], [.05, 0], [0, .09], [-.05, 0]], .1), LV[lv].trim, [.262, .575, 0], [0, PI / 2, 0], 1.3, flat), oval(INK, -.1, .715, 0, .07, .09, .07), S2.map(k => cord(c.red, [[-.2, .54, k * .03], [-.34, .56, k * .07], [-.45, .46, k * .1]], .05, .03, thin, 3)));
  const rower = lv => part('foe11.rower' + lv, () => grp(man(lv), S2.map(k => [oval(c.skin, .164, .224, k * .236, .087, .087, .087, thin, 6), cord(c.oak, [[.164, .224, k * .236], [-.229, -.372, k * .91]], .04, .05, thin, 2), m(new THREE.BoxGeometry(.187, .46, .072), lv > 1 ? LV[lv].trim : c.oak, [-.233, -.387, k * .91], [-k * .81, 0, -.56], 1, thin)])), .043);

  // ---------- 갈고리와 밧줄
  // 곰 발톱처럼 벌어져 앞으로 굽은 쇠갈퀴. 원점은 자루 끝, 자루는 -x 쪽
  const claw = (q, k = 1) => at(grp([-1, 0, 1].map(z => cord(q.claw, [[-.02, 0, z * .05], [.27, .03, z * .17], [.51, -.12, z * .3], [.56, -.4, z * .35], [.4, -.66, z * .33]], .115, .012, { w: .05 }, 9)), rod(q === LV[1] ? c.iron : c.red, -.05, 0, 0, .13, .3), rod(q.claw, .1, 0, 0, .16, .1)), 0, 0, 0, 0, 0, 0, k);
  const coil = (x, y, z, k = 1, n = 3) => at(grp(Array.from({ length: n }, (_, i) => m(G.torus(.25 - i * .012, .078, 13, 6), i % 2 ? c.ropeD : c.rope, [i % 2 * .02, .07 + i * .12, 0], [PI / 2, 0, 0], 1, thin)), m(G.cyl(.2, .2, .1, 9), c.woodD, [0, .06, 0], N0, 1, flat)), x, y, z, 0, 0, 0, k);
  // 도르래 기둥. (x, y)에서 dir 쪽으로 기울어 올라가고 끝에 바퀴가 달린다
  const crane = (x, y, dir, H, q) => { const X = x + dir * H * .42, Y = y + H; return [S2.map(s => m(G.cyl(.065, .085, H * 1.09, 6), q.pole, [(x + X) / 2, y + H / 2, s * .17], [0, 0, -dir * .4], 1, thin)), bx(q.trim, x + dir * H * .17, y + H * .4, 0, .11, .11, .5, -dir * .4, thin),
    m(G.cyl(.23, .23, .15, 11), c.wood, [X, Y, 0], [PI / 2, 0, 0], 1, thin), m(G.torus(.215, .055, 12, 5), c.rope, [X, Y, 0], N0, 1, flat), m(G.cyl(.09, .09, .52, 7), q.trim, [X, Y, 0], [PI / 2, 0, 0], 1, thin), cord(c.rope, [[X - dir * .2, Y + .06, 0], [x - dir * .16, y + H * .45, .02], [x - dir * .32, y + .12, .1]], .045)]; };
  // 도르래에 매달린 갈고리. 원점은 밧줄이 바퀴를 떠나는 자리
  const hang = (lv, L) => part('foe11.hang' + lv + L, () => grp(cord(c.rope, [[0, 0, 0], [0, -L / 2, 0], [0, -L, 0]], .05), at(grp(claw(LV[lv], .92)), 0, -L - .1, 0, 0, 0, -PI / 2 + .1)), .05);

  // 모두 같은 물결 위에 띄운다
  const float = (kids, muzzle, roll, act) => { const boat = grp(kids), root = grp(boat); root.userData.muzzle = muzzle;
    root.userData.anim = (t, { move = 0, seed = 0, stun = 0, shoot = 9, hit = 0 } = {}) => { const p = t * 3.8 + seed, w = sin(p); boat.rotation.set(w * roll + stun * .16 * sin(p * 4), 0, .037 * cos(p)); boat.position.set(0, .047 * w, 0); act({ boat, p, t, move, seed, h: shoot, hit }); };
    root.userData.anim(0, {}); return root; };

  // ---------- 갈고리 배
  const grapple = lv => { const q = LV[lv], l = [, 2.75, 2.95, 3.2][lv], w = [, 1.1, 1.18, 1.28][lv], h = [, .42, .45, .5][lv], K = [, 1.2, 1.26, 1.34][lv], H = [, .95, 1.25, 1.45][lv], cx = l * .33, top = h + H + .05;
    const b = part('foe11.gra' + lv, () => grp(hull(l, w, h, q), crane(cx, h + .05, 1, H, q), coil(cx - .34, h + .07, .34, 1, lv + 1), coil(-l * .36, h + .1, lv > 2 ? .34 : 0, 1.12, lv + 1), lv > 1 && coil(-.12, h + .07, -.36, .95, 3),
      lv < 2 && cord(c.rope, [[cx + H * .42 + .22, top - .05, 0], [cx + H * .42 + .26, top - .35, 0], [cx + H * .42 + .24, top - .52, 0]], .045, .06),
      lv > 1 && S2.map(s => [-.55, .1].map(x => [bx(q.trim, x, h + .02, s * (w / 2 + .02), .44, .34, .08, 0, thin), bx(c.red, x, h + .02, s * (w / 2 + .05), .3, .2, .08, 0, flat)])),
      lv > 2 ? [crane(-cx, h + .05, -1, H * .8, q), pole(-.62, h, 3.0, -.3, .06, q)] : pole(-l * .34, h, lv > 1 ? 2.3 : 1.62, -.3, .042, q)), .07);
    // 던지는 병사. 팔과 갈고리는 어깨를 축으로 함께 돈다
    const X = lv > 2 ? .16 : .1, body = part('foe11.thr' + lv, () => man(lv), .045), arms = part('foe11.arm' + lv, () => grp(cord(c.red, [[-.04, -.1, .02], [.05, -.13, .1], [.13, -.01, .06]], .085, .065), cord(c.red, [[.02, -.1, -.4], [.26, -.13, -.28], [.42, -.01, -.02]], .085, .065), oval(c.skin, .14, 0, .06, .09), oval(c.skin, .43, 0, .03, .09)), .035);
    const hook = part('foe11.hook' + lv, () => grp(rod(c.oak, .27, 0, .05, .05, 1.16), at(claw(q, lv > 1 ? .92 : .86), .86, 0, .05), cord(c.rope, [[-.26, 0, .05], [-.42, -.08, .08], [-.36, -.34, .12], [-.2, -.42, .14]], .042)), .045);
    const arm = at(grp(arms, hook), .02, .3, .2), thr = at(grp(body, arm), X, h + .1, .02, 0, 0, 0, K), R = (lv > 2 ? [-.42] : lv > 1 ? [-.6] : [-.5]).map(x => at(rower(lv), x, h + .03, lv > 2 ? .12 : 0));
    const L = lv > 1 ? [at(hang(lv, .3), cx + H * .42 + .22, top, 0)] : []; if (lv > 2) L.push(at(hang(lv, .16), -cx - H * .8 * .42 - .22, h + H * .8 + .05, 0, 0, PI));
    const F = lv > 2 ? at(banner('foe11.gra3f', .8, 1.15, f => [strip(f, .84, .94, c.gold), strip(f, .42, .5, c.white), strip(f, .28, .36, c.white), strip(f, 0, .1, c.gold)]), -.62, 2.94, -.3) : at(flag('foe11.gra' + lv + 'f', lv > 1 ? .9 : .74, lv > 1 ? .58 : .5, .32, lv > 1 ? f => strip(f, .42, .58, c.steel) : undefined), -l * .34, lv > 1 ? 2.0 : 1.38, -.3);
    return float([b, R, thr, L, F], [X + .75, h + .75, .3], .1, ({ boat, p, t, move, seed, h: q0, hit }) => {
      // 뒤로 젖혔다가 앞으로 크게 휘두르며 놓는다. 0.55초부터 새 갈고리를 다시 든다
      arm.rotation.z = kf(q0, [0, 1.6, .05, 2.15, .15, -.5, .32, -.38, .5, 1.6]) + .04 * sin(p); hook.visible = q0 < .11 || q0 > .4; hook.scale.setScalar(q0 < .4 ? 1 : kf(q0, [.4, .3, .5, 1.12, .6, 1]));
      thr.rotation.z = kf(q0, [0, 0, .05, .24, .15, -.36, .32, -.3, .5, 0]); thr.position.x = X + kf(q0, [0, 0, .05, -.08, .15, .16, .32, .14, .5, 0]);
      boat.rotation.z -= kf(q0, [0, 0, .15, .07, .5, 0]); boat.rotation.x += .1 * hit * sin(t * 50);
      R.forEach((r, i) => { r.rotation.z = move * .37 * sin(t * 11 + seed + i * .75); }); L.forEach((g, i) => { g.rotation.z = .13 * sin(p * 1.3 + i * 2) + .3 * hit; }); F.rotation.y = .26 * sin(2 * p); }); };

  // ---------- 대나무 다발(죽속). 앞면은 +z, 원점은 바닥 가운데. n개를 볼록하게 묶는다
  const bam = [c.bamA, c.bamB, c.bamA, c.bamC];
  const bundle = (n, H, q, seed = 0, y0 = 0) => { const r = .1, W = n * r * .88; return grp(Array.from({ length: n }, (_, i) => { const u = n > 1 ? 2 * i / (n - 1) - 1 : 0, x = u * (W - r * .9), z = .09 * (1 - u * u), k = H + .1 * sin(i * 2.4 + seed * 1.7), col = bam[(i + seed) % 4]; return [m(G.cyl(r, r, k, 6), col, [x, y0 + k / 2, z], N0, 1, thin), H > .7 && m(new THREE.CylinderGeometry(r * 1.1, r * 1.1, .035, 6, 1, true), c.node, [x, y0 + k * (i % 2 ? .52 : .42), z], N0, 1, flat), m(new THREE.CircleGeometry(r * .6, 6), c.node, [x, y0 + k + .012, z], [-PI / 2, 0, 0], 1, flat)]; }),
    (H > .5 ? [.2, .76] : [.5]).map(k => m(G.cyl(1, 1, .1, 10), q.trim, [0, y0 + H * k, .02], N0, [W + .035, 1, .2], thin))); };
  // 가운데가 뚫려 병사의 눈만 보이는 다발
  const peep = (n, H, q, seed) => { const e = H * .5; return grp(bundle(n, e - .13, q, seed), bundle(n, H - e - .15, q, seed + 1, e + .15), bx(INK, 0, e, .02, n * .17, .36, .12, 0, flat), S2.map(s => [oval(c.white, s * .115, e + .005, .1, .088, .1, .05, flat), oval(INK, s * .115 + .025, e, .145, .042, .06, .03, flat, 6)])); };
  const bamboat = lv => { const q = lv > 1 ? LV[lv] : { ...LV[1], trim: c.ropeD }, l = [, 3.15, 3.4, 3.6][lv], w = [, 1.36, 1.44, 1.54][lv], h = [, .55, .58, .62][lv], Hs = [, 1.0, 1.12, 1.2][lv], Hf = [, 1.22, 1.42, 1.58][lv], xs = [-.93, -.42, .09, .6].map(x => x * l / 3.15), qo = { ...q, trim: lv > 1 ? c.red : q.trim };
    const b = part('foe11.bam' + lv, () => grp(hull(l, w, h, q), S2.map(s => (lv > 1 ? [-.95, -.35, .25, .85] : [-.7, 0, .7]).map(x => oar(x, s, h * .55, w * .4, lv > 1 ? q.trim : c.oak))), bx(c.wood, -l * .39, h + .12, 0, .5, .2, .7), pole(-l * .44, h, [, 2.3, 2.75, 3.3][lv], -.22, .05, q),
      lv > 2 && [S2.map(s => [-1.28, -.28].map(x => bx(c.red, x, h + .95, s * .42, .1, 1.8, .1, 0, thin))), at(grp(m(G.cyl(.32, 1, .42, 4), c.tile, [0, .27, 0], [0, PI / 4, 0], [1.2, 1, .98]), bx(c.gold, 0, .03, 0, 1.78, .11, 1.46, 0, thin), S2.map(s => [-.5, -.17, .17, .5].map(x => m(new THREE.BoxGeometry(.055, .055, .56), c.line, [x * .85, .29, s * .48], [s * .72, 0, 0], 1, flat))), bx(c.gold, 0, .5, 0, .66, .13, .16, 0, thin), S2.map(k => oval(c.gold, k * .36, .54, 0, .12))), -.78, h + 1.84, 0)]), .075);
    // 벽 다섯 조각(앞, 양옆 앞뒤). 단계가 오르면 바깥에 낮은 겹을 더 두른다
    const S = (x, s, out) => [x, h + .03, s * (sideZ(x, l, w) - .06 + out)], ry = (s, a) => s > 0 ? a : PI - a, put = (o, p, a, lean = 0) => at(grp(at(o, 0, 0, 0, lean)), ...p, 0, a);
    const side = (i, s) => part(`foe11.bam${lv}s${i}${s}`, () => grp([0, 1].map(j => { const x = xs[i * 2 + j], a = ry(s, [-.1, 0, 0, .12][i * 2 + j]), eye = lv < 2 && i * 2 + j === 2; return [put(eye ? peep(3, Hs + .04, q, 3) : bundle(3, Hs + (lv > 1 ? .12 : 0) + .05 * j, q, i * 2 + j), S(x, s, 0), a, .05),
      lv > 1 && put(i * 2 + j === 2 ? peep(3, Hs * .8, qo, 2) : bundle(3, Hs * .66, qo, i + j + 2), S(x + .04, s, .22), a, .07), lv > 2 && j && put(bundle(5, Hs * .36, q, i + 1), S(x - .22, s, .43), a, .1)]; })), .05);
    const front = part('foe11.bam' + lv + 'wall', () => { const D = [[0, Hf, 0, q], ...(lv > 1 ? [[.24, Hf * .7, .08, qo]] : []), ...(lv > 2 ? [[.47, Hf * .4, .12, q]] : [])]; return grp(D.map(([o, H, k, t], i) => { const last = i === min(1, D.length - 1); return [put(last ? peep(4, H, t, 1) : bundle(4, H, t, i), [l * .425 + o, h + .06, 0], PI / 2, .08 + k), S2.map(s => put(bundle(4, H * .95, t, i + 2), [l * .345 + o * .7, h + .04, s * (w * .33 + o * .72)], ry(s, .82), .06 + k))]; })); }, .05);
    const P = [front, side(1, 1), side(0, 1), side(1, -1), side(0, -1)], py = P.map(g => at(grp(at(g, 0, -h, 0)), 0, h, 0));
    const mate = at(part('foe11.mate' + lv, () => grp(man(lv), S2.map(k => oval(c.skin, .17, .23, k * .22, .09)), cord(c.oak, [[.3, .5, .3], [.17, .23, .24], [-.6, -.62, .1]], .045, .06, thin, 3)), .045), -l * .385, h + (lv > 2 ? .34 : .3), .1, 0, 0, 0, 1.22);
    const F = lv > 2 ? at(banner('foe11.bam3f', .85, 1.25, f => [strip(f, .85, .94, c.gold), strip(f, 0, .1, c.gold)]), -l * .44, 3.24, -.22) : at(flag('foe11.bam' + lv + 'f0', lv > 1 ? .95 : .78, lv > 1 ? .64 : .54, 0, f => lv > 1 ? [strip(f, .84, 1, c.black), strip(f, 0, .16, c.black)] : 0), -l * .44, lv > 1 ? 2.36 : 1.98, -.22);
    return float([b, py, mate, F], [l * .5, h + .4, 0], .085, ({ boat, p, t, move, seed, h: q0, hit }) => {
      const k = kf(q0, [0, 0, .06, 1, .12, 1, .45, 0]); boat.position.x = .26 * k; boat.rotation.z -= .05 * k;
      // 맞으면 다발마다 다른 박자로 덜컹거리고, 노를 저을 때는 조금만 달그락거린다
      const j = max(hit, k * .5); py.forEach((g, i) => { const u = t * 62 + i * 2.1; g.position.y = h + j * .09 * abs(sin(u)) + move * .012 * sin(t * 11 + i * 1.7); g.rotation.set(j * .075 * sin(u), 0, j * .065 * cos(u * 1.2) + (i ? 0 : .05 * j)); });
      mate.rotation.z = move * .2 * sin(t * 9 + seed) - .12 * hit; mate.position.y = h + (lv > 2 ? .34 : .3) - .14 * hit; F.rotation.y = .26 * sin(2 * p); }); };

  const make = { grapple: () => grapple(1), grapple2: () => grapple(2), grapple3: () => grapple(3), bamboat: () => bamboat(1), bamboat2: () => bamboat(2), bamboat3: () => bamboat(3) };
  Object.assign(M3_FOES.size, { grapple: 3.1, grapple2: 3.4, grapple3: 3.8, bamboat: 3.5, bamboat2: 3.9, bamboat3: 4.4 });
  M3_FOES.build = id => Object.prototype.hasOwnProperty.call(make, id) ? make[id]() : old(id);
})();
