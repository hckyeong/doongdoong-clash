// 맞붙기에서 새로 필요한 모형 넷. 병사와 무기는 있던 모형을 그대로 태우고, 배 바닥과 적 진영만 더한다.
(() => {
  const { G, m, grp, at, part } = TK, { sin, cos, PI } = Math, old = M3_UNITS.build, flat = { flat: true };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  // 작은 배: 궁수와 화포를 태운다
  const hull = () => part('cl.hull', () => grp(
    m(G.ext([[-1.75, 0.5], [-1.2, -0.12], [1.25, -0.12], [1.95, 0.62], [1.3, 0.42], [-1.2, 0.36]], 1.5, 0.08), 0xa8623a), m(bx(2.7, 0.06, 1.26), 0xdda05a, [0.02, 0.42, 0], [0, 0, 0], 1, flat), [-0.9, -0.3, 0.3, 0.9].map(x => m(bx(0.05, 0.02, 1.26), 0xb4713a, [x, 0.46, 0], [0, 0, 0], 1, flat)),
    [-1, 1].map(s => m(G.ext([[-1.8, 0.56], [-1.2, 0.36], [1.3, 0.42], [2.0, 0.7], [1.94, 0.82], [1.28, 0.56], [-1.2, 0.5], [-1.76, 0.7]], 0.14, 0.02), 0x2468dd, [0, 0, 0.78 * s])), m(G.cyl(0.05, 0.06, 1.9, 6), 0x84492c, [-1.45, 1.3, -0.45]), m(G.ball(0.1, 1, 1, 1, 7), 0xffc42e, [-1.45, 2.3, -0.45])), 0.07);
  const oars = () => part('cl.oars', () => grp([-1, 1].map(s => [-0.75, 0.05, 0.85].map(x => m(bx(0.1, 0.09, 1.25), 0xeec07a, [x, 0.2, 1.25 * s], [0.42 * s, 0.25 * s, 0])))), 0.05);
  const flag = () => part('cl.flag', () => grp(m(bx(0.95, 0.55, 0.05), 0x2468dd, [-0.5, 0, 0]), m(G.cyl(0.13, 0.13, 0.08, 10), 0xffc42e, [-0.5, 0, 0], [PI / 2, 0, 0], 1, flat)), 0.06);
  const afloat = (id, k, x) => { const g = new THREE.Group(), rig = grp(), a = old(id), f = flag(), o = oars(); a.scale.setScalar(k); at(a, x, 0.42, 0, 0, 0, 0, k); at(f, -1.45, 1.95, -0.45); rig.add(hull(), o, a, f); g.add(rig);
    g.userData.anim = (t, s) => { const b = t * 1.9 + (s.seed || 0) * 2.1, w = t * (2.4 + 4 * (s.move || 0)) + (s.seed || 0); rig.position.y = sin(b) * 0.05; rig.rotation.set(sin(b * 0.8) * 0.04, 0, sin(b * 0.9) * 0.03); o.position.set(cos(w) * 0.14, sin(w) * 0.05, 0); f.rotation.y = sin(t * 3 + b) * 0.2; a.userData.anim?.(t, { ...s, move: 0 }); }; g.userData.anim(0, {}); return g; };
  // 육지의 적 진영: 나무 울타리, 망루 둘, 붉은 깃발
  const camp = () => { const g = new THREE.Group(), wood = [0x8a5a36, 0x9c6a40, 0x7a4c2e], red = 0xd93a30, flags = [];
    const stake = (x, z, h, i) => [m(G.cyl(0.2, 0.22, h, 7), wood[i % 3], [x, h / 2, z]), m(G.cone(0.21, 0.45, 7), 0xe0b070, [x, h + 0.2, z])];
    const tower = z => at(grp([-1, 1].map(a => [-1, 1].map(b => m(G.cyl(0.13, 0.16, 3.1, 7), wood[0], [a * 0.75, 1.55, b * 0.75]))), m(G.box(2.1, 0.22, 2.1, 0.04), 0xc98a4e, [0, 2.5, 0]), [-1, 1].map(b => [m(bx(2.0, 0.5, 0.1), 0x5a3324, [0, 2.95, b]), m(bx(0.1, 0.5, 2.0), 0x5a3324, [b, 2.95, 0])]), [-1, 1].map(a => [-1, 1].map(b => m(G.cyl(0.08, 0.08, 1.2, 6), wood[2], [a * 0.9, 3.6, b * 0.9]))), m(G.cone(1.85, 1.15, 4), 0x7c2430, [0, 4.75, 0], [0, PI / 4, 0]), m(G.cone(1.95, 0.3, 4), 0x4a1a26, [0, 4.25, 0], [0, PI / 4, 0]), m(G.ball(0.17, 1, 1, 1, 8), 0xffc42e, [0, 5.4, 0])), -0.6, 0, z);
    const body = part('cl.camp', () => { const o = []; let i = 0; for (let z = -4.6; z <= 6.2; z += 0.46) if (Math.abs(z - 1) > 1.25) o.push(stake(0.25 * sin(z * 2), z, 1.55 + 0.25 * sin(z * 5.1), i++)); return grp(o, m(bx(0.14, 0.16, 4.2), 0x5a3324, [0.25, 1.05, -2.5]), m(bx(0.14, 0.16, 4.2), 0x5a3324, [0.25, 1.05, 4.5]), tower(-1.6), tower(3.7), m(G.box(0.4, 0.4, 3.3, 0.06), 0x5a3324, [0, 2.75, 1]), m(bx(0.08, 0.85, 2.7), red, [0.12, 2.2, 1]), [-0.7, 0, 0.7].map(z => m(G.cyl(0.2, 0.2, 0.05, 12), 0xffffff, [0.18, 2.2, 1 + z], [0, 0, PI / 2], 1, flat)), [-4.4, 6.1].map(z => m(G.cyl(0.07, 0.09, 4.4, 6), wood[2], [-0.5, 2.2, z]))); }, 0.075); g.add(body);
    for (const z of [-4.4, 6.1]) { const f = part('cl.banner', () => grp(m(bx(0.95, 2.4, 0.06), red, [0.52, -1.2, 0]), m(G.cyl(0.24, 0.24, 0.09, 12), 0xffffff, [0.52, -0.7, 0], [PI / 2, 0, 0], 1, flat), m(bx(1.1, 0.09, 0.09), 0x5a3324, [0.5, 0.02, 0])), 0.06); f.position.set(-0.5, 4.3, z); flags.push(f); g.add(f); }
    g.userData.anim = t => flags.forEach((f, i) => { f.rotation.y = -0.5 + 0.18 * sin(t * 2.2 + i * 2); }); g.userData.anim(0); return g; };
  // 바다의 적 진영: 있던 큰 배를 두 배 가까이 키우고 깃발을 더한다
  const fort = () => { const g = new THREE.Group(), a = M3_FOES.build('atake'); a.scale.setScalar(1.72); g.add(a); g.userData.anim = (t, s) => { a.userData.anim?.(t, { ...s, move: 0 }); a.position.y = 0.06 * sin(t * 1.1); }; return g; };
  Object.assign(M3_UNITS.size, { boat: 3.3, gunboat: 3.3, camp: 7, fort: 7 }); const make = { boat: () => afloat('archer', 0.86, 0.1), gunboat: () => afloat('cannon', 0.74, 0.05), camp, fort };
  M3_UNITS.build = id => make[id] ? make[id]() : old(id);
})();
