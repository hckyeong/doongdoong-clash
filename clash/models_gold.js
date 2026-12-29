// 금빛 거북선(goldgeo): 나대용 "거북선 변신" 3단계에서 9초 동안 함께 싸우는 커다란 배. models_sea.js 다음에 붙인다.
// 뱃전 띠, 용머리, 불꽃, 흔들림은 models_sea.js의 거북선과 같은 방식이고(도우미는 옮겨 적음) 등딱지는 육각 판을 하나씩 올린 귀갑무늬다.
(() => {
  const { G, m, grp, at, part } = TK, { sin, cos, abs, min, max, PI } = Math, S2 = [-1, 1], old = M3_UNITS.build, flat = { flat: true };
  const c = { gold: 0xffc42e, goldD: 0xe0901c, amber: 0xb8651a, lemon: 0xffeb8c, jade: 0x17a07a, blue: 0x2468dd, red: 0xe44036, redD: 0xb3262e, white: 0xfff6e6, wood: 0xa8623a, woodD: 0x84492c, woodL: 0xdda05a, steel: 0xf1f5ff, eye: 0x1a2140, hole: 0x141a33, ivory: 0xfff3d2, bronze: 0x4f8470, fire: 0xff7a1f, fireY: 0xffe14a, aqua: 0x2cc0f2 };
  const BIG = 1.2, NEAR = 1.3;   // BIG: 크기(보통 거북선의 1.3배쯤으로 보인다). NEAR: 가운데 줄에서 화면 앞으로 나온 거리. 같은 줄의 배와 겹쳐 박히지 않게 한다
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), k01 = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const geoOf = P => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const loft = rings => { const P = [], tri = (...a) => a.forEach(p => P.push(...p)), n = rings[0].length, mid = r => r.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + p[2] / n], [0, 0, 0]);
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = rings[i], b = rings[i + 1]; tri(a[j], b[j], a[e]); tri(a[e], b[j], b[e]); }
    const a = rings[0], b = rings[rings.length - 1], ca = mid(a), cb = mid(b); for (let j = 0; j < n; j++) { const e = (j + 1) % n; tri(ca, a[j], a[e]); tri(cb, b[e], b[j]); } return geoOf(P); };
  const spike = (r, h, n = 5) => { const P = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2; P.push(sin(a) * r, -h / 2, cos(a) * r, sin(b) * r, -h / 2, cos(b) * r, 0, h / 2, 0); } return geoOf(P); };
  const ring = (y, x0, x1, W, bw, sw, up = 0) => { const h = [[x1, bw, up], [x1 - .42, W * .9, up * .4], [x1 - .95, W, 0], [x0 + .7, W, 0], [x0 + .25, W * .94, up * .3], [x0, sw, up * .7]]; return [...h.map(([x, z, u]) => [x, y + u, z]), ...h.slice().reverse().map(([x, z, u]) => [x, y + u, -z])]; };
  const band = (a, b, col) => { const f = ([y, x0, x1, W, bw, sw, up]) => ring(y, x0 * 1.14, x1 * 1.14, W * 1.2, bw * 1.2, sw * 1.2, up); return m(loft([f(a), f(b)]), col); };
  const oar = (x, s, y, z) => at(grp(m(bx(.95, .08, .08), c.gold, [.42, 0, 0]), m(bx(.42, .07, .26), c.red, [1.02, 0, 0])), x, y, z * s, 0, -s * (PI / 2 + .32), -.72);
  const sheet = (f, u0, u1, v0, v1, d, nu = 6, nv = 1) => { const R = []; for (let j = 0; j <= nv; j++) { const L = []; for (let i = nu; i >= 0; i--) L.push(f(u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / nv)); R.push([...L.map(([x, y, z]) => [x, y, z + d]), ...L.slice().reverse().map(([x, y, z]) => [x, y, z - d])]); } return loft(R); };
  const flagF = (W, H, amp, tail) => (u, v) => [-u * W * (1 - tail * u * u * (1 - abs(2 * v - 1))), (v - .5) * H - sin(u * 4) * amp * .5, sin(u * 5.2) * amp * min(1, u * 2)];
  const mast = (x, y0, y1, r) => [m(G.cyl(r * .8, r, y1 - y0, 7), c.gold, [x, (y0 + y1) / 2, 0]), m(G.ball(r * 1.9, 1, 1, 1, 8), c.red, [x, y1 + .06, 0]), m(spike(r * 1.1, .3), c.gold, [x, y1 + .28, 0])];

  // ---------- 등딱지. s: 앞뒤(-1~1), q: 등마루에서 옆으로 내려간 각도, k: 겉으로 띄우는 배율
  const A = 1.98, Bz = 1.04, Hh = 1.2, y0 = .96;
  const sp = (s, q, k = 1) => { const f = (1 - abs(s) ** 2.6) ** .45 * k; return [s * A * k, y0 + Hh * f * cos(q), Bz * f * sin(q)]; };
  const tris = () => { const P = []; P.tri = (a, b, d) => { const u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => d[i] - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], o = a[0] * n[0] * .3 + (a[1] - y0 + .2) * n[1] + a[2] * n[2]; P.push(...a, ...(o < 0 ? [...d, ...b] : [...b, ...d])); }; return P; };
  const shell = () => {
    const base = tris(), side = tris(), top = tris(), core = tris(), nail = [], XS = [-.999, -.94, -.8, -.55, -.25, 0, .25, .55, .8, .94, .999], NQ = 8;
    for (let i = 0; i + 1 < XS.length; i++) for (let j = 0; j < NQ; j++) { const a = -PI / 2 + PI * j / NQ, b = a + PI / NQ, q = [sp(XS[i], a), sp(XS[i + 1], a), sp(XS[i + 1], b), sp(XS[i], b)]; base.tri(q[0], q[1], q[2]); base.tri(q[0], q[2], q[3]); }
    const r = .37, W = 1.12; for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) { const x = (i + (j % 2 ? .5 : 0)) * r * 1.74, q0 = j * r * 1.5 / W; if (abs(x) > A * .9) continue;
      const hex = (k, up) => [0, 1, 2, 3, 4, 5].map(n => { const a = n * PI / 3 + PI / 6; return sp(max(-.97, min(.97, (x + cos(a) * r * k) / A)), max(-1.5, min(1.5, q0 + sin(a) * r * k / W)), up); }), a = hex(.95, 1), b = hex(.84, 1.055), d = hex(.52, 1.06), e = hex(.44, 1.085), o = sp(x / A, q0, 1.09);
      for (let n = 0; n < 6; n++) { const w = (n + 1) % 6; side.tri(a[n], a[w], b[w]); side.tri(a[n], b[w], b[n]); top.tri(b[n], b[w], d[w]); top.tri(b[n], d[w], d[n]); side.tri(d[n], d[w], e[w]); side.tri(d[n], e[w], e[n]); core.tri(e[n], e[w], o); }
      nail.push([o, [x / A / A * .8, (o[1] - y0) / Hh / Hh, o[2] / Bz / Bz]]); }
    return [m(geoOf(base), c.amber), m(geoOf(side), c.goldD, [0, 0, 0], [0, 0, 0], 1, flat), m(geoOf(top), c.gold, [0, 0, 0], [0, 0, 0], 1, flat), m(geoOf(core), c.lemon, [0, 0, 0], [0, 0, 0], 1, flat),
      nail.map(([p, d]) => { const v = new THREE.Vector3(...d).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)); return m(spike(.115, .5), c.steel, [p[0] + v.x * .2, p[1] + v.y * .2, p[2] + v.z * .2], [e.x, e.y, e.z], 1, { w: .04 }); })]; };
  // 단청 뱃전: 옥색 바탕에 붉은 꽃과 파란 꽃이 번갈아 핀다
  const flower = (x, s, i) => at(grp(m(G.cyl(.185, .185, .06, 10), i % 2 ? c.red : c.blue, [0, 0, 0], [PI / 2, 0, 0], 1, { w: .03 }), m(G.cyl(.115, .115, .08, 8), i % 2 ? c.fireY : c.white, [0, 0, .01 * s], [PI / 2, 0, 0], 1, flat), m(G.cyl(.05, .05, .1, 6), i % 2 ? c.blue : c.red, [0, 0, .015 * s], [PI / 2, 0, 0], 1, flat)), x, .7, .95 * s);
  const barrel = (x, s) => at(grp(m(G.cyl(.14, .17, .36, 10), c.bronze, [0, 0, .18], [PI / 2, 0, 0]), m(G.cyl(.21, .2, .17, 10), c.gold, [0, 0, .36], [PI / 2, 0, 0]), m(G.cyl(.13, .13, .04, 9), c.hole, [0, 0, .45], [PI / 2, 0, 0], 1, flat)), x, .72, .86 * s, 0, s < 0 ? PI : 0, 0);
  const hullG = () => grp(band([-.44, -1.3, 1.1, .46, .2, .32], [.02, -1.62, 1.5, .64, .26, .48, .06], c.woodD), band([.02, -1.62, 1.5, .64, .26, .48, .06], [.34, -1.76, 1.66, .73, .3, .55, .1], c.wood), band([.34, -1.86, 1.78, .83, .37, .63, .1], [.48, -1.86, 1.78, .83, .37, .63, .1], c.red), band([.48, -1.76, 1.68, .77, .34, .58, .1], [.92, -1.8, 1.72, .8, .36, .6, .1], c.jade), band([.92, -1.92, 1.86, .9, .43, .7, .1], [1.05, -1.92, 1.86, .9, .43, .7, .1], c.gold),
    S2.map(s => [[-1.3, -.72, -.14, .44, 1.0].map((x, i) => flower(x, s, i)), [-1.01, -.43, .15, .72].map(x => barrel(x, s))]), shell(),
    m(G.tube([[1.3, .5, 0], [1.8, .85, 0], [2.02, 1.42, 0]], .42, .36, 6, 9), c.gold), [[1.62, 1.28, .5], [1.42, 1.62, .8]].map(([x, y, r]) => m(spike(.2, .6), c.blue, [x, y, 0], [0, 0, r])),
    m(G.ball(.3, .5, 1, 1, 12), c.gold, [2.08, .66, 0]), m(G.ball(.17, .6, 1, 1, 10), c.red, [2.2, .66, 0], [0, 0, 0], 1, flat), mast(-.35, 2.0, 3.55, .075), mast(-1.95, .95, 3.0, .07));

  // ---------- 용머리(models_sea.js의 용을 옮겨 적고 갈기를 파란색과 하늘색으로. 붉은 갈기인 보통 거북선과 한눈에 갈린다)
  const headG = () => { const M = [c.blue, c.aqua, c.white, c.blue, c.aqua]; return grp(m(G.ball(.42, 1.05, .92, 1, 12), c.gold, [0, .14, 0]), m(G.ball(.32, 1.45, .62, 1, 12), c.gold, [.5, .2, 0]), m(G.ball(.18, 1, .8, 1.5, 9), c.goldD, [.84, .32, 0]), m(G.ball(.3, 1.3, .3, .82, 10), c.redD, [.42, .05, 0], [0, 0, 0], 1, flat),
    S2.map(s => [m(G.ball(.05, 1, 1, 1, 6), c.hole, [.98, .35, .13 * s], [0, 0, 0], 1, flat), m(G.ball(.17, 1, 1, .8, 9), 0xffffff, [.24, .44, .27 * s]), m(G.ball(.09, 1, 1.2, .8, 7), c.eye, [.345, .45, .345 * s], [0, 0, 0], 1, flat), m(G.cap(.09, .46, 7), c.red, [.22, .62, .29 * s], [0, 0, -1.95]),
      m(G.tube([[-.05, .42, .2 * s], [-.42, .72, .42 * s], [-.62, 1.06, .52 * s], [-.5, 1.42, .5 * s]], .15, .045, 9, 7), c.ivory), m(G.tube([[-.4, .7, .4 * s], [-.78, .82, .56 * s], [-1.05, 1.1, .6 * s]], .11, .035, 6, 6), c.ivory),
      m(G.tube([[.8, .16, .24 * s], [1.0, -.1, .5 * s], [.78, -.42, .66 * s], [.5, -.5, .72 * s]], .05, .02, 8, 5), c.ivory, [0, 0, 0], [0, 0, 0], 1, { w: .04 }),
      [[.3, -.5, .5], [-.02, -.6, .6], [-.36, -.5, .5], [.55, -.3, .5], [.12, -.72, .55]].map(([y, x, L], i) => m(spike(.21, 1.55 * L), M[i], [x - .11, y, .3 * s], [0, -.45 * s, PI / 2 + (y - .1) * -.7])), [.3, .52, .72].map((x, i) => m(spike(.065, i === 2 ? .28 : .19), 0xffffff, [x, i === 2 ? -.02 : 0, (.29 - i * .035) * s], [PI, 0, 0], 1, { w: .035 }))]),
    [[.02, .62, .5, .5], [-.3, .56, .6, .85], [-.55, .34, .66, 1.2]].map(([x, y, L, r], i) => m(spike(.18, L * 1.5), M[i], [x - .15, y + .06, 0], [0, 0, r]))); };
  const jawG = () => grp(m(G.ball(.27, 1.5, .42, .95, 11), c.gold, [.4, -.04, 0]), m(G.ball(.2, 1.5, .3, .8, 8), c.red, [.42, .06, 0], [0, 0, 0], 1, flat), S2.map(s => [.5, .68].map((x, i) => m(spike(.05, .17), 0xffffff, [x, .12, (.2 - i * .05) * s], [0, 0, 0], 1, { w: .03 }))), m(G.cone(.14, .46, 6), c.jade, [.42, -.28, 0], [PI, 0, .3]));
  // 입의 불꽃: 바깥은 파란 불, 속은 금빛 불
  const fireG = () => at(grp(m(G.lathe([[0, 0], [.16, .1], [.34, .5], [.42, .85], [.28, 1.2], [0, 1.7]], 9), c.fire, [0, 0, 0], [0, 0, -PI / 2]), [[.8, .36, .75], [.68, -.34, -.7], [1.15, .18, .35]].map(([x, y, r]) => m(spike(.18, .7), c.aqua, [x, y, 0], [0, 0, -PI / 2 + r])), S2.map(s => m(G.lathe([[0, .1], [.12, .2], [.24, .55], [.26, .82], [0, 1.3]], 8), c.fireY, [0, 0, .2 * s], [0, 0, -PI / 2], 1, flat))), 0, 0, 0);

  const goldgeo = () => {
    const g = new THREE.Group(), hull = part('gold.hull', hullG, .062), hd = part('gold.head', headG, .055), jaw = part('gold.jaw', jawG, .055), fire = at(part('gold.fire', fireG, .05), .62, .02, 0), oars = part('gold.oars', () => grp(S2.map(s => [-1.42, -.86, -.3, .26, .82].map(x => oar(x, s, .42, .84)))), .055), neck = grp(hd, jaw, fire);
    const F = [[-.35, 3.1, 1.25, .8], [-1.95, 2.45, 1.1, .86]].map(([x, y, w, h], i) => at(part('gold.flag' + i, () => { const f = flagF(w, h, .13, .3), dot = (r, col, d) => m(G.cyl(r, r, d, 12), col, f(.42, .5), [PI / 2, 0, 0], 1, flat); return grp(m(sheet(f, 0, 1, 0, 1, .03, 6, 2), i ? c.gold : c.red), [[0, .13], [.87, 1]].map(([a, b]) => m(sheet(f, 0, 1, a, b, .045), i ? c.red : c.gold, [0, 0, 0], [0, 0, 0], 1, flat)), dot(h * .27, i ? c.blue : c.gold, .24), dot(h * .16, i ? c.white : c.red, .3)); }, .06), x, y, 0));
    const rig = grp(hull, neck, oars, F); at(jaw, .02, -.14, 0); neck.scale.setScalar(1.68); rig.scale.setScalar(BIG); g.add(rig); g.userData.muzzle = [2.95, 1.45, 0];
    g.userData.anim = (t, s) => {
      const h = s.shoot ?? 9, b = t * 1.6 + (s.seed || 0), a = s.born ?? 9, k = h < 1 ? k01(h, 0, .07) * (1 - k01(h, .25, .6)) : 0;
      // 나타날 때: 코를 들고 물속에서 솟아 한 번 출렁이고 가라앉는다
      const up = a < 1.6 ? 1 - k01(a, .02, .42) : 0, dip = a < 1.8 ? sin(max(0, a - .3) * 7) * Math.exp(-max(0, a - .3) * 3.2) : 0;
      rig.position.set(-.1 - .2 * k + .333 * NEAR, sin(b) * .06 - 4.6 * up + .5 * dip, -.943 * NEAR); rig.rotation.set(sin(b * .8 + 1) * .03, 0, sin(b * .9) * .022 + .08 * k + .5 * up + .13 * dip);
      const mv = s.move || 0, w = t * (2 + 3.4 * mv) + (s.seed || 0), am = .35 + .65 * mv; oars.position.set(cos(w) * .16 * am, sin(w) * .09 * am + .02, 0);
      const roar = a < 1.7 ? k01(a, .35, .5) * (1 - k01(a, 1.2, 1.5)) : 0;   // 솟자마자 입을 크게 벌리고 운다
      neck.position.set(2.04 + .16 * k, 1.68 + sin(b) * .03, 0); neck.rotation.set(0, sin(b * .7) * .08, .02 + sin(b) * .05 + .14 * k + .26 * roar + .03 * roar * sin(t * 40)); jaw.rotation.z = -.42 - .06 * sin(b * 1.4) - .35 * max(k, roar);
      const j = h < .5 ? k01(h, -.03, .05) * (1 - k01(h, .3, .5)) : 0, q = t * 19 + (s.seed || 0), n = .5 + .35 * j; fire.scale.set(n * (1 + .13 * sin(q)), (.75 + .3 * j) * (1 + .12 * sin(q * 1.3 + 1)), (.75 + .3 * j) * (1 + .12 * cos(q))); fire.rotation.z = -.16 + .07 * sin(q * .7);
      F.forEach((f, i) => { f.rotation.y = sin(t * 3 + i + (s.seed || 0)) * .2; f.scale.z = .65 + .35 * sin(t * 6 + i * 2); });
      if (s.stun) { const d = t * 7; rig.rotation.x += sin(d) * .1; rig.rotation.z += cos(d) * .06; neck.rotation.x += cos(d) * .2; }
    };
    g.userData.anim(0, {}); return g; };

  Object.assign(M3_UNITS.size, { goldgeo: 6.2 });
  M3_UNITS.build = id => id === 'goldgeo' ? goldgeo() : old(id);
})();
