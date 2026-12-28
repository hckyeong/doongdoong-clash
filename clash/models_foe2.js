// 일본 배의 강화 2단계와 3단계 모형 여섯 개. models_foes.js(1단계) 다음에 붙인다.
// 선체의 곡선, 노잡이, 물결 박자는 1단계와 같다. 2단계는 은빛 쇠와 검은 옻칠, 3단계는 금빛 장식과 큰 깃발이다.
(() => {
  const { G, m, grp, at, part, INK } = TK, old = M3_FOES.build, { sin, cos, abs, sign, min, max, PI } = Math, S2 = [-1, 1], N0 = [0, 0, 0];
  const flat = { flat: true }, thin = { w: .04 };
  const c = { red: 0xe44036, dark: 0x972638, gold: 0xffc42e, goldD: 0xe0901c, skin: 0xffcc92, white: 0xfff5e6, wood: 0x995335, woodD: 0x643329, oak: 0xe89547, steel: 0xe8eeff, steelD: 0xaab6d2, iron: 0x5b6482, ironD: 0x474f6b, black: 0x2c2f48, tile: 0x404567, line: 0x616581, hole: 0x0c1125, lit: 0xffe07a, bamA: 0xf2ce65, bamB: 0xb7be46, bronze: 0x458b78 };
  const bx = (col, x, y, z, w, h, d, rz = 0, o) => m(new THREE.BoxGeometry(w, h, d), col, [x, y, z], [0, 0, rz], 1, o);
  const oval = (col, x, y, z, a, b = a, d = a, o = thin, n = 8) => m(G.ball(1, a, b, d, n), col, [x, y, z], N0, 1, o);
  const rod = (col, x, y, z, r, l, o = thin, n = 8) => m(G.cyl(r, r, l, n), col, [x, y, z], [0, 0, -PI / 2], 1, o);
  const pole = (x, y0, y1, z = 0, r = .045, col = c.black) => [m(G.cyl(r * .8, r, y1 - y0, 7), col, [x, (y0 + y1) / 2, z], N0, 1, thin), oval(c.gold, x, y1, z, r * 1.8)];
  const step = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const kickOf = h => h < .45 ? step(h, 0, .06) * (1 - step(h, .1, .45)) : 0;   // 쏘거나 부딪친 뒤 0.45초 동안의 반동

  // ---------- 면을 이어 만드는 도형과 천(models_sea.js에서 옮겨 적었다)
  const loft = rings => { const P = [], tri = (...a) => a.forEach(p => P.push(...p)), n = rings[0].length, mid = r => r.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + p[2] / n], [0, 0, 0]);
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = rings[i], b = rings[i + 1]; tri(a[j], b[j], a[e]); tri(a[e], b[j], b[e]); }
    const a = rings[0], b = rings[rings.length - 1], ca = mid(a), cb = mid(b); for (let j = 0; j < n; j++) { const e = (j + 1) % n; tri(ca, a[j], a[e]); tri(cb, b[e], b[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const sheet = (f, d, nu = 5, nv = 1) => { const R = [], back = f(1, 0)[0] > f(0, 0)[0]; for (let j = 0; j <= nv; j++) { const L = []; for (let i = 0; i <= nu; i++) L.push(f(i / nu, j / nv)); if (back) L.reverse(); R.push([...L.map(([x, y, z]) => [x, y, z + d]), ...L.slice().reverse().map(([x, y, z]) => [x, y, z - d])]); } return loft(R); };
  // 천 위의 무늬: 가로띠, 물결, 톱니 세모. 실제 문장과 해 무늬는 쓰지 않는다
  const strip = (f, a, b, col) => m(sheet((u, v) => f(u, a + (b - a) * v), .045, 6), col, N0, N0, 1, flat);
  const wave = (f, y, th, col, k = 11, amp = .05) => m(sheet((u, v) => f(u, y + amp * sin(u * k) + (v - .5) * th), .05, 12), col, N0, N0, 1, flat);
  const teeth = (f, n, y, h, col) => Array.from({ length: n }, (_, i) => m(sheet((u, v) => f((i + .04 + u * .92) / n, y + v * h * (1.02 - abs(2 * u - 1))), .052, 2), col, N0, N0, 1, flat));
  // 옆으로 날리는 깃발(원점은 깃대 쪽 가운데)과 위에서 늘어뜨린 긴 깃발(원점은 깃대 쪽 위 끝)
  const flag = (key, W, H, deco) => part(key, () => { const f = (u, v) => [-u * W, (v - .5) * H - sin(u * 4) * .06, sin(u * 5.2) * .12 * min(1, u * 2)]; return grp(m(sheet(f, .03, 6, 2), c.red), deco(f)); }, .06);
  const banner = (key, W, H, deco) => part(key, () => { const f = (u, v) => [-.03 - u * W, (v - 1) * H, sin((1 - v) * 5) * .09 + sin(u * 3) * .03]; return grp(m(sheet(f, .03, 3, 6), c.red), rod(c.gold, -W / 2, .02, 0, .045, W + .16), deco(f)); }, .06);

  // ---------- 선체. 1단계와 같은 곡선으로 판자를 쌓고 띠를 두른다
  const plank = (l, w, y, h, col, base, o = thin) => { const g = new THREE.CylinderGeometry(1, base, h, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, x * l / 2, p.getY(i) + .064 * l * x ** 4, sign(z) * abs(z) ** .58 * w / 2); } g.computeVertexNormals(); return m(g, col, [0, y, 0], N0, 1, o); };
  const hull = (l, w, h, o) => { const R = y => 1 - .28 * (h - y) / (h + .28), band = (a, b, col, k = 1.03) => plank(l * .89 * R(b) * k, w * .91 * R(b) * k, (a + b) / 2, b - a, col, R(a) / R(b));
    return [plank(l * .89, w * .91, (h - .28) / 2, h + .28, o.body, .72), band(h * .5, h * .86, o.band), band(h * .26, h * .36, o.belt, 1.045), plank(l, w, h, .14, o.top, .96), plank(l * .93, w * .86, h + .055, .05, c.oak, 1, flat), S2.map(k => [bx(o.top, k * l * .438, h + .035, 0, .18, .6, .36, -k * .43, thin), bx(o.cap, k * l * .482, h + .28, 0, .23, .13, .42, -k * .43, thin)])]; };
  const sideZ = (x, l, w) => w / 2 * max(0, 1 - (2 * x / l) ** 2) ** .29;   // 갑판 가장자리의 z
  const oar = (x, s, y, z) => at(grp(bx(c.oak, .42, 0, 0, .95, .08, .08), bx(c.oak, 1.02, 0, 0, .42, .07, .24)), x, y, z * s, 0, -s * (PI / 2 + .32), -.72);
  const oars = (key, xs, y, z) => part(key, () => grp(S2.map(s => xs.map(x => oar(x, s, y, z)))), .05);

  // ---------- 무기
  // 앞(+x)을 겨눈 포. 원점은 포 꽁무니
  const gun = (r, L, col, trim) => grp(oval(col, 0, 0, 0, r * 1.15), m(G.cyl(r * .95, r * 1.18, L, 11), col, [L / 2, 0, 0], [0, 0, -PI / 2]), [.12, .52].map(k => rod(trim, L * k, 0, 0, r * 1.3, r * .5, flat, 11)), m(G.cyl(r * 1.5, r * 1.2, r * 1.1, 12), trim, [L, 0, 0], [0, 0, -PI / 2]), rod(c.hole, L + r * .56, 0, 0, r * 1.02, .03, flat, 11));
  const sideGuns = (key, xs, y, z, r, L, col, trim) => part(key, () => grp(S2.map(s => xs.map(x => at(gun(r, L, col, trim), x, y, z * s, 0, -s * PI / 2, 0)))), .05);
  // 세운 방패판. 앞면은 +z
  const board = (w, h, col, rim, boss) => grp(bx(rim, 0, h / 2, 0, w, h, .1), bx(col, 0, h / 2, 0, w * .74, h * .76, .14, 0, flat), m(G.cyl(w * .16, w * .16, .19, 8), boss, [0, h * .54, 0], [PI / 2, 0, 0], 1, flat));
  const bamboo = (n, h) => grp(Array.from({ length: n }, (_, i) => m(G.cyl(.062, .064, h + .05 * cos(i * 3), 7), i % 2 ? c.bamB : c.bamA, [(i - (n - 1) / 2) * .115, h / 2, 0], N0, 1, thin)), [.24, .74].map(k => bx(c.woodD, 0, h * k, 0, n * .115 + .04, .05, .16, 0, flat)));

  // ---------- 사람. 1단계 노잡이와 같은 얼굴과 비율이고 삿갓 테와 갑옷만 바뀐다
  const LOOK = { 2: [c.red, c.steel, c.black], 3: [c.black, c.gold, c.gold] };
  const man = lv => { const [hat, rim, belt] = LOOK[lv]; return grp(oval(c.red, 0, .155, 0, .21, .22, .234), m(G.cyl(.215, .225, .09, 9), belt, [0, .14, 0], N0, 1, flat), oval(c.skin, .047, .442, 0, .21, .205, .222), S2.map(k => oval(INK, .241, .464, k * .076, .027, .055, .03, flat, 6)), at(grp(m(G.cyl(.326, .336, .05, 12), rim, [0, -.085, 0], N0, 1, thin), m(G.cone(.32, .22, 12), hat, [0, .04, 0], N0, 1, thin), oval(rim, 0, .16, 0, .05, .05, .05, flat, 6)), -.02, .715, 0, 0, 0, .25)); };
  const rower = lv => part('foe2sea.rower' + lv, () => grp(man(lv), S2.map(k => [oval(c.skin, .164, .224, k * .236, .087, .087, .087, thin, 6), m(G.tube([[.164, .224, k * .236], [-.229, -.372, k * .91]], .04, .05, 2, 6), c.oak, N0, N0, 1, thin), m(new THREE.BoxGeometry(.187, .46, .072), LOOK[lv][lv === 3 ? 1 : 0], [-.233, -.387, k * .91], [-k * .81, 0, -.56], 1, thin)])), .043);

  // ---------- 지붕. 처마 끝이 들린 검은 기와에 앞뒤로 세모 박공을 단다. 원점은 처마 높이의 가운데
  const roof = (a, b, h, eave, gable) => { const half = (y, p, q, u) => [[p, y + u, q * .84], [p * .86, y + u * .8, q], [p * .4, y, q], [-p * .4, y, q], [-p * .86, y + u * .8, q], [-p, y + u, q * .84]], R = (...v) => { const L = half(...v); return [...L, ...L.slice().reverse().map(([x, y, z]) => [x, y, -z])]; }, u = h * .22;
    const bar = (x, z0, y0, z1, y1, s) => m(new THREE.BoxGeometry(.055, .055, Math.hypot(z1 - z0, y1 - y0)), c.line, [x, (y0 + y1) / 2 + .03, s * (z0 + z1) / 2], [s * Math.atan2(y1 - y0, z0 - z1), 0, 0], 1, flat), tri = (w, t) => [[-w, 0], [w, 0], [0, t]];
    return [m(loft([R(-.05, a, b, u), R(.09, a * 1.03, b * 1.03, u)]), eave), m(loft([R(.07, a * .97, b * .96, u), R(h * .45, a * .74, b * .52, u * .3), R(h, a * .6, b * .1, 0)]), c.tile), S2.map(s => [-2, -1, 0, 1, 2].map(i => [bar(i * a * .3, b * .96, .07 + (abs(i) > 1 ? u * .4 : 0), b * .52, h * .45, s), bar(i * a * .26, b * .52, h * .45, b * .1, h, s)])),
      bx(eave, 0, h + .02, 0, a * 1.32, .13, .2), S2.map(k => oval(eave, k * a * .66, h + .05, 0, .13, .15, .15)),
      gable && S2.map(s => at(grp(m(G.ext(tri(a * .34, h * .7), b * .5), c.tile), m(G.ext(tri(a * .42, h * .86), .09), eave, [0, -.03, b * .27]), m(G.ext(tri(a * .22, h * .46), .15), gable, [0, .04, b * .27], N0, 1, flat)), 0, h * .13, s * b * .62, 0, s < 0 ? PI : 0, 0))]; };
  // 지붕 끝의 금빛 물고기: 머리를 박고 꼬리를 치켜든다
  const fish = k => at(grp(oval(c.gold, 0, .1, 0, .17, .16, .15), m(G.tube([[.02, .1, 0], [.13, .3, 0], [.08, .5, 0], [-.04, .62, 0]], .14, .055, 6, 7), c.gold), m(G.ext([[-.03, 0], [-.3, .2], [-.12, .24], [-.06, .42], [.05, .27], [.24, .3], [.07, 0]], .09), c.gold, [-.04, .58, 0]), S2.map(s => oval(INK, -.09, .15, s * .13, .035, .045, .03, flat, 6)), m(G.ext([[0, 0], [.24, .12], [.06, .26]], .07), c.goldD, [.14, .16, 0])), 0, 0, 0, 0, 0, 0, k);
  // 누각 한 층: 벽, 붉은 기둥, 불 켜진 창
  const floor = (w, h, d, wall, win, n) => [bx(wall, 0, h / 2, 0, w, h, d), S2.map(s => [Array.from({ length: n }, (_, i) => bx(win, (i - (n - 1) / 2) * w / n, h * .52, s * d / 2, w / n * .55, h * .5, .05, 0, flat)), Array.from({ length: n + 1 }, (_, i) => bx(c.red, (i - n / 2) * w / n, h / 2, s * d / 2, .11, h, .11, 0, thin))]), S2.map(k => bx(win, k * w / 2, h * .52, 0, .05, h * .5, d * .45, 0, flat))];
  // 쇠판을 두른 벽: 엇갈린 두 가지 쇠빛과 못
  const armor = (w, h, nx, ny, z) => S2.map(s => [bx(c.ironD, 0, h / 2, z * s, w, h, .14), Array.from({ length: nx * ny }, (_, i) => { const X = i % nx, Y = i / nx | 0, x = (X - (nx - 1) / 2) * w / nx, y = (Y + .5) * h / ny; return [bx((X + Y) % 2 ? c.iron : c.steelD, x, y, (z + .055) * s, w / nx * .93, h / ny * .9, .07, 0, flat), S2.map(k => bx(c.steel, x + k * w / nx * .34, y + h / ny * .26, (z + .095) * s, .055, .055, .03, PI / 4, flat))]; })]);

  // ---------- 모두 같은 물결 위에 띄운다. 1단계의 박자와 기울기 그대로이고, 공격의 반동만 더했다
  const float = (kids, muzzle, roll, act) => { const boat = grp(kids), root = grp(boat); root.userData.muzzle = muzzle;
    root.userData.anim = (t, { move = 0, seed = 0, stun = 0, shoot = 9 } = {}) => { const p = t * 3.8 + seed, w = sin(p); boat.rotation.set(w * roll + stun * .16 * sin(p * 4), 0, .037 * cos(p)); boat.position.set(0, .047 * w, 0); act({ boat, p, t, move, seed, k: kickOf(shoot), h: shoot }); };
    root.userData.anim(0, {}); return root; };
  const flutter = (L, p) => L.forEach((f, i) => { f.rotation.y = .26 * sin(2 * p - i * .8); });
  const rowing = (L, t, seed, move) => L.forEach((r, i) => { r.rotation.z = move * .37 * sin(t * 11 + seed + i * .75); });
  const sweep = (o, t, seed, move) => { const w = t * (2.4 + 8.6 * min(1, move)) + seed, a = .35 + .65 * min(1.2, move); o.position.set(cos(w) * .15 * a, sin(w) * .08 * a, 0); };

  // ---------- 작은 배
  // 2단계: 은빛 쇠 충각, 대나무 방패, 노잡이 셋
  const kobaya2 = () => { const l = 2.62, w = 1.06, h = .4;
    const b = part('foe2sea.kob2', () => grp(hull(l, w, h, { body: c.wood, band: c.black, belt: c.steelD, top: c.oak, cap: c.steel }),
      m(G.cone(.28, .74, 6), c.steel, [1.4, .4, 0], [0, 0, -PI / 2 + .2], [1, 1, .82]), at(grp(m(G.cyl(.31, .33, .15, 8), c.steelD, N0, [0, 0, -PI / 2 + .2]), S2.map(s => bx(c.black, 0, .08, s * .27, .07, .07, .05, 0, flat))), 1.12, .34, 0), m(G.ext([[.98, .5], [1.38, .56], [1.24, 1.0], [1.0, .84]], .16, .02), c.steel),
      S2.map(s => [-.34, .33].map(x => at(bamboo(4, .46), x, .36, s * (sideZ(x, l, w) + .03), s * .12))), S2.map(s => at(bamboo(3, .44), .88, .4, s * .4, 0, s * .5)), pole(-1.04, h, 1.98)), .07);
    const R = [-.68, 0, .67].map(x => at(rower(2), x, .43)), f = at(flag('foe2sea.kob2f', .79, .62, f => [strip(f, .86, 1, c.black), strip(f, 0, .14, c.black), wave(f, .5, .17, c.white, 11, .08)]), -1.04, 1.62);
    return float([b, R, f], [1.75, .5, 0], .1, ({ boat, p, t, move, seed, k }) => { boat.position.x = .24 * k; boat.rotation.z -= .07 * k; rowing(R, t, seed, move); flutter([f], p); }); };

  // 3단계: 금빛 뿔 뱃머리, 큰 붉은 돛, 긴 창을 든 사공
  const kobaya3 = () => { const l = 2.7, w = 1.14, h = .43;
    const b = part('foe2sea.kob3', () => grp(hull(l, w, h, { body: c.black, band: c.red, belt: c.gold, top: c.gold, cap: c.gold }),
      m(G.ext([[1.0, .12], [1.62, .5], [1.66, .92], [1.3, .86], [1.0, .6]], .36, .04), c.gold), S2.map(s => [m(G.tube([[1.44, .72, .16 * s], [1.68, .84, .4 * s], [1.8, 1.16, .5 * s], [1.66, 1.52, .44 * s]], .135, .02, 9, 7), c.gold), oval(c.red, 1.5, .66, .2 * s, .09)]),
      S2.map(s => [-.46, .18].map(x => at(board(.4, .5, c.red, c.gold, c.gold), x, .38, s * (sideZ(x, l, w) + .03), s * .1))), bx(c.wood, .98, h + .1, 0, .5, .14, .62), pole(-.42, h, 1.99, -.3, .055), pole(-1.16, h, 1.72, 0, .04)), .07);
    const F = (u, v) => [(u - .5) * 1.75 * (1 - .1 * v), v * 1.02, .2 * (.6 * (1 - (2 * u - 1) ** 2) + .5 * sin(PI * v))];
    const s = at(part('foe2sea.kob3s', () => grp(m(sheet(F, .03, 6, 4), c.red), wave(F, .3, .13, c.white, 13, .06), wave(F, .56, .13, c.white, 13, .06), strip(F, .84, .92, c.gold), [0, 1].map(v => rod(c.gold, 0, v * 1.02, .02, .05, 1.9 - .16 * v))), .06), -.42, .97, -.22);
    const R = [-.8, -.14, .5].map(x => at(rower(3), x, .45, 0, 0, 0, 0, .92)), f = at(flag('foe2sea.kob3f', .5, .46, f => [strip(f, .84, 1, c.gold), strip(f, 0, .16, c.gold)]), -1.16, 1.44);
    const guard = at(part('foe2sea.kob3g', () => grp(m(G.cyl(.17, .27, .3, 9), c.red, [0, .13, 0]), at(man(3), 0, .22, 0), m(G.cyl(.23, .25, .2, 9), c.black, [0, .43, 0]), S2.map(s => [bx(c.gold, 0, .52, s * .24, .24, .07, .13, 0, thin), oval(c.black, 0, .45, s * .27, .1, .12, .09)])), .045), .98, h + .16);
    const spear = at(part('foe2sea.kob3y', () => grp(rod(c.woodD, .12, 0, 0, .042, 1.6), rod(c.gold, .92, 0, 0, .085, .13), oval(c.red, .8, -.05, 0, .1, .14, .1), m(G.ext([[.97, -.05], [1.1, -.17], [1.54, 0], [1.1, .17], [.97, .05]], .1), c.steel), oval(c.skin, 0, 0, .03, .1), oval(c.skin, .34, 0, .03, .1)), .04), .96, .94, .3);
    return float([b, R, s, f, guard, spear], [2.2, .95, .3], .1, ({ boat, p, t, move, seed, k }) => { boat.position.x = .24 * k; boat.rotation.z -= .05 * k; rowing(R, t, seed, move); flutter([f], p); s.scale.z = 1 + .25 * sin(p * .7); s.rotation.y = .1 + .06 * sin(p); guard.rotation.z = -.16 * k; spear.position.x = .96 + .36 * k; spear.rotation.z = .9 * (1 - k) + .04 * sin(p) - .04 * k; }); };

  // ---------- 싸움배
  const warship = (b, o, guns, bow, crew, flags, muzzle, roll, cy) => { const bx0 = bow.position.x; return float([b, o, guns, bow, crew, flags], muzzle, roll, ({ boat, p, t, move, seed, k }) => { boat.position.x = -.13 * k; boat.rotation.z += .055 * k; bow.position.x = bx0 - .26 * k; bow.rotation.z = .05 + .1 * k; guns.scale.z = 1 - .1 * k; crew.position.y = cy * (abs(sin(p)) * .04 + .16 * k); sweep(o, t, seed, move); flutter(flags, p); }); };
  // 2단계: 검은 옻칠 선체, 옆면 나무 방패벽, 뱃머리 포와 옆 포
  const seki2 = () => { const l = 3.35, w = 1.44, h = .68;
    const b = part('foe2sea.sek2', () => grp(hull(l, w, h, { body: c.wood, band: c.black, belt: c.steelD, top: c.black, cap: c.steel }), bx(c.wood, -.25, h + .12, 0, 2.0, .12, 1.1),
      S2.map(s => [-1.12, -.68, -.24, .2, .64].map((x, i) => at(board(.42, i % 2 ? .62 : .74, c.oak, c.black, c.steel), x, h + .04, s * .63, s * .08))), S2.map(s => at(board(.4, .56, c.oak, c.black, c.steel), 1.02, h + .04, s * .5, 0, s * .55)), S2.map(k => bx(c.wood, k * .95 - .28, h + .24, 0, .12, .34, 1.12, 0, thin)),
      bx(c.woodD, .98, h + .22, 0, .62, .3, .4), S2.map(s => m(G.cyl(.17, .17, .1, 10), c.black, [.98, h + .24, s * .25], [PI / 2, 0, 0], 1, thin)), pole(-1.18, h, 2.72, 0, .055)), .075);
    const o = oars('foe2sea.sek2o', [-.95, -.35, .25, .85], .3, .56), g = sideGuns('foe2sea.sek2g', [-.24], h + .4, .6, .13, .48, c.iron, c.steel), bow = at(part('foe2sea.sek2b', () => gun(.185, 1.12, c.iron, c.steel), .06), .78, h + .56);
    const crew = part('foe2sea.sek2c', () => grp(at(man(2), .3, h + .34, 0, 0, 0, 0, 1.08), at(man(2), -.5, h + .34, 0, 0, 0, 0, 1.08)), .045), f = at(flag('foe2sea.sek2f', 1.2, .82, f => [strip(f, .88, 1, c.black), strip(f, 0, .12, c.black), teeth(f, 4, .2, .5, c.white)]), -1.18, 2.24);
    return warship(b, o, g, bow, crew, [f], [2.0, h + .62, 0], .13, 1); };

  // 3단계: 금빛 처마 누각, 양쪽 포 세 문씩, 길게 드리운 큰 깃발 둘
  const seki3 = () => { const l = 3.65, w = 1.6, h = .74;
    const b = part('foe2sea.sek3', () => grp(hull(l, w, h, { body: c.black, band: c.red, belt: c.gold, top: c.gold, cap: c.gold }), bx(c.wood, -.2, h + .1, 0, 2.3, .14, 1.26),
      S2.map(s => [bx(c.black, -.2, h + .3, s * .69, 2.34, .5, .12), bx(c.gold, -.2, h + .57, s * .69, 2.46, .1, .19, 0, thin), [-1.0, -.2, .6].map(x => bx(c.red, x, h + .29, s * .75, .5, .34, .06, 0, flat))]), S2.map(k => bx(c.black, -.2 + k * 1.14, h + .3, 0, .12, .5, 1.36)),
      S2.map(k => m(G.tube([[1.38, .78, .38 * k], [1.76, .84, .52 * k], [1.96, 1.08, .62 * k], [1.92, 1.48, .64 * k]], .145, .02, 9, 7), c.gold)),
      at(grp(floor(1.24, .62, .86, c.white, c.lit, 3), at(grp(roof(.98, .84, .56, c.gold, c.red)), 0, .64)), -.36, h + .52, 0), pole(1.3, h, 2.78, -.42, .055), pole(-1.4, h, 2.88, 0, .06)), .075);
    const o = oars('foe2sea.sek3o', [-1.15, -.6, -.05, .5, 1.0], .3, .62), g = sideGuns('foe2sea.sek3g', [-1.0, -.2, .6], h + .28, .68, .155, .5, c.bronze, c.gold), bow = at(part('foe2sea.sek3b', () => grp(gun(.2, 1.1, c.bronze, c.gold)), .06), 1.0, h + .6);
    const crew = part('foe2sea.sek3c', () => grp(at(man(3), .86, h + .4, .44, 0, 0, 0, 1.1)), .045), F = [[1.3, 2.7, -.42], [-1.4, 2.84, 0]].map(([x, y, z]) => at(banner('foe2sea.sek3f', .86, 1.46, f => [strip(f, .86, .95, c.gold), teeth(f, 2, .52, .24, c.gold), wave(f, .34, .07, c.white, 9, .025), wave(f, .2, .07, c.white, 9, .025), strip(f, 0, .08, c.gold)]), x, y, z));
    return warship(b, o, g, bow, crew, F, [2.25, h + .66, 0], .11, 1); };

  // ---------- 큰 배
  // 2단계: 쇠판을 두른 벽과 누각, 뱃머리의 큰 포
  const atake2 = () => { const l = 4.45, w = 1.98, h = 1.06;
    const b = part('foe2sea.ata2', () => grp(hull(l, w, h, { body: c.wood, band: c.black, belt: c.steelD, top: c.black, cap: c.steel }), bx(c.wood, -.1, h + .14, 0, 3.0, .16, 1.56),
      at(grp(armor(3.0, .62, 6, 2, .82)), -.12, h + .04), S2.map(s => bx(c.steel, -.12, h + .7, s * .83, 3.14, .1, .22, 0, thin)), S2.map(k => bx(c.ironD, -.12 + k * 1.47, h + .33, 0, .14, .58, 1.6)),
      at(grp(armor(1.95, .72, 4, 2, .58), bx(c.ironD, 0, .36, 0, 1.95, .72, 1.1), S2.map(s => [-1, 0, 1].map(i => bx(c.red, i * .97, .36, s * .64, .15, .74, .15, 0, thin))), at(grp(roof(1.4, 1.06, .66, c.steel, c.red)), 0, .76)), -.55, h + .56, 0),
      bx(c.woodD, 1.18, h + .42, 0, .86, .5, .62), S2.map(s => m(G.cyl(.25, .25, .13, 11), c.black, [1.18, h + .4, s * .38], [PI / 2, 0, 0], 1, thin)), pole(-.55, h + 1.8, 4.02, 0, .055), pole(-1.95, h, 2.9, 0, .045)), .085);
    const o = oars('foe2sea.ata2o', [-1.35, -.8, -.25, .3, .85, 1.35], .5, .8), g = sideGuns('foe2sea.ata2g', [-1.12, -.12, .88], h + .36, .84, .135, .42, c.iron, c.steel), bow = at(part('foe2sea.ata2b', () => gun(.29, 1.5, c.iron, c.steel), .075), .92, h + .9);
    const crew = part('foe2sea.ata2c', () => grp(at(man(2), .66, h + .62, .46, 0, 0, 0, 1.1), at(man(2), .66, h + .62, -.46, 0, 0, 0, 1.1)), .045);
    const F = [at(flag('foe2sea.ata2f', 1.45, .92, f => [strip(f, .88, 1, c.black), strip(f, 0, .12, c.black), wave(f, .5, .16, c.white, 11, .08)]), -.55, 3.5), at(flag('foe2sea.ata2h', .72, .5, f => strip(f, 0, .2, c.black)), -1.95, 2.6)];
    return warship(b, o, g, bow, crew, F, [2.55, h + .98, 0], .05, 1); };

  // 3단계: 금빛 물고기를 얹은 이층 누각, 옆면 포 네 문씩, 아주 큰 깃발
  const atake3 = () => { const l = 4.85, w = 2.12, h = 1.1;
    const b = part('foe2sea.ata3', () => grp(hull(l, w, h, { body: c.black, band: c.red, belt: c.gold, top: c.gold, cap: c.gold }), bx(c.wood, -.1, h + .12, 0, 3.3, .16, 1.68),
      S2.map(s => [bx(c.black, -.14, h + .34, s * .89, 3.36, .6, .14), bx(c.gold, -.14, h + .67, s * .89, 3.5, .12, .24, 0, thin), [-1.38, -.56, .27, 1.1].map(x => bx(c.red, x, h + .33, s * .97, .56, .42, .06, 0, flat))]), S2.map(k => bx(c.black, -.14 + k * 1.62, h + .34, 0, .14, .6, 1.76)),
      S2.map(k => m(G.tube([[1.8, 1.16, .56 * k], [2.3, 1.22, .74 * k], [2.56, 1.52, .86 * k], [2.5, 2.02, .9 * k]], .19, .025, 10, 7), c.gold)),
      at(grp(floor(2.1, .74, 1.24, c.white, c.lit, 4), at(grp(roof(1.5, 1.18, .62, c.gold, c.red)), 0, .76), at(grp(floor(1.12, .56, .74, c.white, c.lit, 2), at(grp(roof(.98, .84, .56, c.gold)), 0, .58), S2.map(k => at(grp(k > 0 ? fish(.68) : at(grp(fish(.68)), 0, 0, 0, 0, PI, 0)), k * .62, 1.12))), 0, 1.24)), -.4, h + .5, 0),
      bx(c.woodD, 1.36, h + .46, 0, .8, .56, .66), S2.map(s => m(G.cyl(.27, .27, .13, 11), c.gold, [1.36, h + .44, s * .4], [PI / 2, 0, 0], 1, thin)), pole(-1.72, h, 4.32, 0, .075)), .085);
    const o = oars('foe2sea.ata3o', [-1.5, -.9, -.3, .3, .9, 1.45], .5, .86), g = sideGuns('foe2sea.ata3g', [-1.38, -.56, .27, 1.1], h + .33, .9, .175, .5, c.bronze, c.gold), bow = at(part('foe2sea.ata3b', () => gun(.33, 1.45, c.bronze, c.gold), .075), 1.1, h + 1.0);
    const crew = part('foe2sea.ata3c', () => grp(at(man(3), 1.16, h + .74, .56, 0, 0, 0, 1.15), at(man(3), 1.16, h + .74, -.56, 0, 0, 0, 1.15)), .045);
    const f = at(flag('foe2sea.ata3f', 1.5, 1.6, f => [strip(f, .9, 1, c.gold), strip(f, 0, .1, c.gold), teeth(f, 4, .6, .24, c.gold), wave(f, .46, .08, c.white), wave(f, .27, .08, c.white)]), -1.72, 3.37);
    return warship(b, o, g, bow, crew, [f], [2.75, h + 1.08, 0], .05, 1); };

  const make = { kobaya2, kobaya3, seki2, seki3, atake2, atake3 };
  Object.assign(M3_FOES.size, { kobaya2: 3.1, kobaya3: 3.5, seki2: 3.7, seki3: 4.2, atake2: 5, atake3: 5.5 });
  M3_FOES.build = id => Object.prototype.hasOwnProperty.call(make, id) ? make[id]() : old(id);
})();
