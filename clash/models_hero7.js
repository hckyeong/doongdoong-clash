// 맞붙기 장수 허준의 강화 1·2·3단계. 앞은 +x, 오른손 쪽은 +z. 원점은 발밑 가운데. models_hero6.js 다음에 붙인다.
// 싸우지 않고 약을 던져 병사를 고친다: 던져 주는 동작 세 가지(s.n = 0, 1, 2)와 침을 하늘로 드는 스킬 자세(s.cast)가 들어 있다.
(() => {
  const { G, m, grp, at, part } = TK, PI = Math.PI, F = { flat: true }, { sin, cos, abs, min, max } = Math, V3 = THREE.Vector3;
  const CREAM = 0xfbeed2, GOLD = 0xffbe2e, PALE = 0xfff0b0, DGOLD = 0xe0951a, BLUE = 0x2a63ea, BLUE2 = 0x1d47b4, SKIN = 0xffd2a1, HAIR = 0x23263a, BLACK = 0x3a3c4e, BOOT = 0x32364a, WOOD = 0x8f5230, WOOD2 = 0x6e3c22, WOOD3 = 0xb87342, WHITE = 0xffffff, INK = 0x151a30, RED = 0xe8343c;
  const LEAF = 0x92cb2e, LEAF2 = 0x5c9129, LEAF3 = 0xc3ec7a, HERB = 0x3f9e3a, BELT = 0x7d4a30, ONGGI = 0x7a4a36, ONGGI2 = 0x5c3426, ROPE = 0xf0c268, GIN = 0xf3d9a0, BREW = 0x9fd84a, BREW2 = 0xe2f9a8;

  // ---------- 작은 도구(models_hero5.js와 같다)
  // 두께 있는 휘어진 천. fn(u, v) → [x, y, z], u와 v는 0~1
  const sheet = (fn, nu, nv, th = 0.06) => { const V = [], A = new THREE.Vector3(), B = new THREE.Vector3(), e = 0.01, pos = [], idx = [], id = (i, j, k) => (k * (nu + 1) * (nv + 1)) + j * (nu + 1) + i;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = fn(u, v), a = fn(u + e, v), b = fn(u - e, v), c = fn(u, v + e), d = fn(u, v - e); A.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); B.set(c[0] - d[0], c[1] - d[1], c[2] - d[2]); A.cross(B).normalize(); V.push([p, [A.x, A.y, A.z]]); }
    for (const s of [0.5, -0.5]) for (const [p, n] of V) pos.push(p[0] + n[0] * th * s, p[1] + n[1] * th * s, p[2] + n[2] * th * s);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id(i, j, 0), b = id(i + 1, j, 0), c = id(i + 1, j + 1, 0), d = id(i, j + 1, 0), n = V.length; idx.push(a, b, c, a, c, d, a + n, c + n, b + n, a + n, d + n, c + n); }
    const side = (a, b) => { const n = V.length; idx.push(a, a + n, b, b, a + n, b + n); };
    for (let i = 0; i < nu; i++) { side(id(i, 0, 0), id(i + 1, 0, 0)); side(id(i + 1, nv, 0), id(i, nv, 0)); }
    for (let j = 0; j < nv; j++) { side(id(0, j + 1, 0), id(0, j, 0)); side(id(nu, j, 0), id(nu, j + 1, 0)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  // 세로(y축) 도형을 a에서 b 방향으로 눕혀 가운데에 놓는다
  const Y = new THREE.Vector3(0, 1, 0), dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const along = (geo, c, a, b, o) => { const q = m(geo, c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [0, 0, 0], 1, o); q.quaternion.setFromUnitVectors(Y, new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); return q; };
  const rod = (a, b, r0, r1, c, seg = 8, o) => along(G.cyl(r1, r0, dist(a, b), seg), c, a, b, o);
  // 얼굴처럼 늘 밝아야 하는 면: 빛을 받는 쪽으로 법선을 기울인 껍질을 한 겹 덧씌운다
  const lit = g => { g = g.clone(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const x = n.getX(i) * 0.45 + 0.25, y = n.getY(i) * 0.45 + 0.95, z = n.getZ(i) * 0.45 + 0.15, l = Math.hypot(x, y, z); n.setXYZ(i, x / l, y / l, z / l); } return g; };
  const glow = (geo, c, p, r, s = 1, o = {}) => [m(geo, c, p, r, s, o), m(lit(geo), c, p, r, Array.isArray(s) ? s.map(v => v * 1.012) : s * 1.012, F)];
  const ring = (R, r, c, y, o, seg = 20, tube = 6) => m(G.torus(R, r, seg, tube), c, [0, y, 0], [PI / 2, 0, 0], 1, o);
  const slab = (w, h, d) => new THREE.BoxGeometry(w, h, d), pipe = (r, h, seg) => new THREE.CylinderGeometry(r, r, h, seg, 1, true);   // 외곽선 없는 작은 조각용(가볍다)
  const prof = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const [r0, y0] = P[i - 1], [r1, y1] = P[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1); } return P[P.length - 1][0]; };
  // 몸통 겉을 따라 두르는 천 조각. a0, a1은 각도(0 = 앞), v에 따라 바뀔 수 있다
  const wrap = (P, a0, a1, y1, y0, off = 0.04, nu = 8, nv = 6, th = 0.06) => sheet((u, v) => { const y = y1 + (y0 - y1) * v, a = a0(v) + (a1(v) - a0(v)) * u, r = prof(P, y) + off; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, nu, nv, th);
  const both = f => [-1, 1].map(f), tube = (p, a, b, c, n = 7, r = 6, o) => m(G.tube(p, a, b, n, r), c, [0, 0, 0], [0, 0, 0], 1, o), gtube = (p, a, b, c, n = 7, r = 6, o = {}) => glow(G.tube(p, a, b, n, r), c, [0, 0, 0], [0, 0, 0], 1, o);

  // ---------- 사람 조각
  const feet = (pants = CREAM, z = 0.38) => [-1, 1].flatMap(s => [m(G.cyl(0.25, 0.25, 0.3, 9), pants, [0.03, 0.38, z * s]), m(G.dome(0.27, 0.82, 10), BOOT, [0.14, 0.06, z * s], [0, -0.22 * s, 0], [1.5, 1, 1.08]), m(G.cyl(0.275, 0.275, 0.05, 10), CREAM, [0.14, 0.035, z * s], [0, -0.22 * s, 0], [1.5, 1, 1.08], { w: 0.05 })]);
  const eyes = (R, y = 0.03, dz = 0.2, wink = 0, s = 1) => [-1, 1].map(k => { const x = Math.sqrt(R * R - y * y - dz * dz); return k === wink ? m(G.tube([[x - 0.02, y - 0.04, k * (dz - 0.11)], [x + 0.03, y + 0.06, k * dz], [x - 0.05, y - 0.04, k * (dz + 0.11)]], 0.035, 0.035, 6, 5), INK, [0, 0, 0], [0, 0, 0], 1, F) : m(G.ball(0.082 * s, 0.5, 1.5, 1, 10), INK, [x, y, k * dz], [0, -k * 0.35, 0], 1, F); });
  const brows = (R, y, dz, c = INK, r = 0.035, slope = 0.06) => [-1, 1].map(k => { const f = (z, h) => [Math.sqrt(R * R - h * h - z * z) + 0.015, h, k * z]; return m(G.tube([f(dz - 0.1, y - slope), f(dz, y), f(dz + 0.12, y + slope * 0.7)], r, r, 5, 5), c, [0, 0, 0], [0, 0, 0], 1, F); });
  const skull = (R, ears = 1) => [glow(G.ball(R, 1, 0.95, 1, 16), SKIN), ears ? [-1, 1].map(k => m(G.ball(0.13, 0.8, 1, 0.6, 8), SKIN, [0, -0.06, k * R], [0, 0, 0], 1)) : null];
  const hand = (pts, q = 0.22) => { const e = pts[pts.length - 1], d = pts[pts.length - 2], l = dist(d, e); return e.map((v, i) => v + (v - d[i]) / l * q); };

  // ---------- 움직임 도구. 표는 [시각, 값, 시각, 값, ...]
  const EASE = { l: k => k, s: k => k * k * (3 - 2 * k), o: k => 1 - Math.pow(1 - k, 2.2), i: k => k * k };
  // 자세 표. [시각, 빠르기, 바뀌는 값]. 적지 않은 값은 앞 자세를 잇고, 마지막(end)은 쉬는 자세로 돌아간다
  const track = (R, K) => { let q = R; const N = Object.keys(R), L = [[0, 'l', R], ...K.map(([t, e, o]) => [t, e, q = o.end ? { ...R, ...o } : { ...q, ...o }])], end = L[L.length - 1][0], f = c => { let i = 1; while (c >= L[i][0]) i++; const a = L[i - 1], b = L[i], k = EASE[b[1]]((c - a[0]) / (b[0] - a[0])), out = {}; for (const n of N) out[n] = a[2][n] + (b[2][n] - a[2][n]) * k; return out; }; f.end = end; return f; };
  const pose = (R, A, C, s) => { const c = s.cast ?? 9, h = s.shoot ?? 9, n = (((s.n | 0) % 3) + 3) % 3, f = A[n], on = c >= 0 && c < C.end, hit = !on && h >= 0 && h < f.end; return { p: on ? C(c) : hit ? f(h) : R, on, hit, c: on ? c : 9, h: hit ? h : 9, n }; };
  // 팔: 어깨 S에 매달린 팔을, 쉴 때 손 자리 H가 목표에 닿게 돌리고 늘인다
  const fist = () => part('h7.fist', () => grp(glow(G.ball(0.215, 1, 1, 1, 10), SKIN)), 0.075);
  const reach = (mesh, H, S) => { const ha = fist(); const n = new V3(...H), L = n.length(), A = new THREE.Quaternion(), q = new THREE.Quaternion(), d = new V3(), o = new THREE.Group(), i = grp(mesh); n.normalize(); A.setFromUnitVectors(new V3(1, 0, 0), n); i.quaternion.copy(A).invert(); o.add(i); at(o, ...S); return { o, ha, to: (x, y, z) => { ha.position.set(x, y, z); d.set(x - S[0], y - S[1], z - S[2]); const k = min(1.8, max(0.7, d.length() / L)); o.quaternion.copy(q.setFromUnitVectors(n, d.normalize())).multiply(A); o.scale.set(k, 1 + (k - 1) * 0.2, 1 + (k - 1) * 0.2); } }; };
  // 얼굴과 몸을 늘 보는 사람 쪽으로 조금 돌린다
  const face = (g, head, body, pl) => { const q = -cos(g.rotation.y); head.rotation.y = q * 0.6; if (pl) pl.rotation.y = -q * 0.75; body.rotation.y = q * 0.35; };
  // 숨쉬기, 어질어질, 걷기에 자세의 온몸 값(dx 내딛기, jy 뛰기, ln 기울기, yw 돌기, sq 늘고 눌림)을 더한다
  const common = (r, head, hy, t, s, p) => { const a = t + (s.seed || 0) * 1.7, mv = s.move || 0, st = s.stun || 0; r.position.set(p.dx, mv * abs(sin(a * 9)) * 0.16 + p.jy, 0); r.scale.set(1 - p.sq * 0.5, (1 + 0.018 * sin(a * 2.6)) * (1 + p.sq), 1 - p.sq * 0.5); r.rotation.set(st * sin(a * 7) * 0.12 + mv * sin(a * 9) * 0.05, p.yw, st * sin(a * 5) * 0.08 + p.ln); head.position.y = hy + 0.022 * sin(a * 2.6 - 0.7); head.rotation.z = 0.025 * sin(a * 2.6 - 0.4) + st * sin(a * 9) * 0.12 - p.ln * 0.45; head.rotation.x = st * sin(a * 6) * 0.25; return a; };
  const M = {}, SHINE = new THREE.MeshBasicMaterial({ vertexColors: true }), HY = 1.8, seq = n => Array.from({ length: n }, (_, i) => i), cl01 = v => min(1, max(0, v)), ZA = new V3(0, 0, 1);

  // ---------- 약초와 소품
  // 잎: 밑동이 원점, +y로 자란다
  const leaf = (l, w, c = HERB, o = { w: 0.045 }) => [m(G.ext([[0, 0], [w * 0.42, l * 0.24], [w * 0.5, l * 0.48], [w * 0.3, l * 0.78], [0, l], [-w * 0.3, l * 0.78], [-w * 0.5, l * 0.48], [-w * 0.42, l * 0.24]], 0.07), c, [0, 0, 0], [0, 0, 0], 1, o), m(slab(0.035, l * 0.7, 0.1), LEAF3, [0, l * 0.42, 0], [0, 0, 0], 1, F)];
  // 인삼: 통통한 뿌리와 갈라진 다리. 머리(잎 나는 곳)가 위
  const ginseng = () => [m(G.lathe([[0, -0.24], [0.1, -0.18], [0.16, -0.02], [0.13, 0.14], [0.06, 0.2], [0.06, 0.27], [0, 0.28]], 7), GIN), [[-0.05, -0.17, -0.3], [0.04, -0.03, -0.42], [0.06, 0.17, -0.32]].map(([x, x2, y], i) => tube([[x, -0.12, 0], [(x + x2) * 0.6, y * 0.75, 0.03], [x2, y - 0.12, 0]], 0.07, 0.015, GIN, 4, 5, { w: 0.045 })), [0.04, -0.06].map(y => m(slab(0.2, 0.025, 0.27), 0xd2ac66, [0, y, 0], [0, 0, 0], 1, F))];
  const gourd = lv => grp(m(G.lathe([[0, -0.3], [0.16, -0.28], [0.23, -0.13], [0.17, 0.02], [0.09, 0.07], [0.14, 0.17], [0.1, 0.27], [0.045, 0.31], [0, 0.31]], 10), 0xe89a3c), m(G.cyl(0.125, 0.125, 0.06, 8), RED, [0, 0.065, 0], [0, 0, 0], 1, F), m(G.cyl(0.055, 0.045, 0.1, 6), lv > 2 ? GOLD : WOOD2, [0, 0.35, 0], [0, 0, 0], 1, { w: 0.04 }));
  // 약첩: 접은 흰 종이를 빨간 끈으로 묶었다
  const pack = () => grp(m(slab(0.4, 0.2, 0.36), WHITE), m(slab(0.08, 0.23, 0.39), RED, [0, 0, 0], [0, 0, 0], 1, F), m(slab(0.43, 0.23, 0.08), RED, [0, 0, 0], [0, 0, 0], 1, F), both(k => m(G.ball(0.085, 1.2, 0.6, 0.8, 5), RED, [k * 0.08, 0.14, 0], [0, 0, k * 0.4], 1, { w: 0.035 })));
  // 약탕기: 받친 손바닥이 원점. 고리 손잡이는 바깥(-x, -z)으로 난다
  const pot = lv => () => { const tr = lv > 1 ? GOLD : ONGGI2; return at(grp(m(G.lathe([[0, 0], [0.24, 0], [0.36, 0.13], [0.41, 0.3], [0.33, 0.47], [0.29, 0.5], [0, 0.5]], 16), ONGGI), m(G.ball(0.1, 0.35, 1.2, 1, 6), 0xb98060, [-0.05, 0.36, -0.36], [0.2, PI / 2 + 0.1, 0], 1, F), lv > 1 ? m(pipe(0.418, 0.06, 16), GOLD, [0, 0.29, 0], [0, 0, 0], 1, F) : null,
    ring(0.32, 0.045, tr, 0.5, { w: 0.045 }, 16, 5), m(G.lathe([[0, 0], [0.3, 0], [0.26, 0.08], [0.12, 0.14], [0, 0.15]], 14), ONGGI, [0, 0.52, 0], [0, 0, 0], 1, { w: 0.045 }), m(G.ball(0.085, 1.1, 0.8, 1.1, 8), tr, [0, 0.71, 0], [0, 0, 0], 1, { w: 0.045 }), at(grp(m(G.torus(0.16, 0.06, 12, 6), ONGGI2, [0.44, 0.3, 0])), 0, 0, 0, 0, PI - 0.5, 0)), 0.06, 0.1, 0, 0, 0, 0, [0, 0.88, 0.96, 1.06][lv]); };
  // 커다란 금빛 침. 쥔 자리가 원점, 고리가 +y, 뾰족한 끝이 -y
  const ZN = [0, { up: 1.35, dn: 1.42, r: 0.075, R: 0.27 }, { up: 1.6, dn: 1.55, r: 0.085, R: 0.32 }, { up: 1.8, dn: 1.7, r: 0.1, R: 0.37 }];
  const needle = lv => () => { const { up, dn, r, R } = ZN[lv]; return grp(m(G.lathe([[0, -dn], [r * 0.5, -dn + 0.45], [r * 0.85, -dn + 1.1], [r, 0.1], [r, up], [0, up]], 9), GOLD), m(slab(r * 0.45, up - 0.1, r * 0.45), PALE, [r * 0.5, up / 2, -r * 0.72], [0, 0.6, 0], 1, F),
    lv > 1 ? seq(lv).map(i => m(G.cyl(r + 0.045, r + 0.045, 0.08, 8), i % 2 ? PALE : DGOLD, [0, 0.34 + i * 0.16, 0], [0, 0, 0], 1, { w: 0.045 })) : null, m(G.cyl(r + 0.075, r + 0.03, 0.16, 9), GOLD, [0, up, 0]), m(G.torus(R, 0.07 + lv * 0.006, 14, 5), GOLD, [0, up + R + 0.08, 0]),
    // 빨간 매듭과 술. 옆에서도 보이게 십자로 엮는다
    at(grp(m(G.ball(0.15, 1, 1, 1, 8), RED), seq(4).map(i => { const q = i * PI / 2; return m(G.torus(0.09, 0.045, 7, 4), RED, [cos(q) * 0.17, sin(q) * 0.15, 0], [0, 0, 0], 1, { w: 0.045 }); }), both(k => m(G.torus(0.08, 0.045, 7, 4), RED, [0, 0, k * 0.17], [0, PI / 2, 0], 1, { w: 0.045 })), tube([[0.08, -0.1, 0], [0.23, -0.2, 0], [0.25, -0.34, 0]], 0.03, 0.03, RED, 5, 4, { w: 0.04 }), m(G.cyl(0.06, 0.13, 0.38, 8), RED, [0.25, -0.52, 0], [0, 0, 0], 1, { w: 0.05 }), m(G.cyl(0.075, 0.08, 0.07, 8), GOLD, [0.25, -0.33, 0], [0, 0, 0], 1, F)), 0, up - 0.24, 0, 0, 0, 0, 0.95 + lv * 0.08),
    lv > 1 ? m(G.ball(0.12 + lv * 0.01, 1, 1, 1, 8), lv > 2 ? LEAF : PALE, [0, up + R * 2 + 0.2, 0], [0, 0, 0], 1, { w: 0.05 }) : null,
    // 3단계: 두 갈래 금빛 장식
    lv > 2 ? both(k => tube([[0, up + 0.02, 0], [k * 0.42, up + 0.02, 0], [k * 0.62, up + 0.38, 0], [k * 0.46, up + 0.86, 0]], 0.085, 0.02, GOLD, 9, 6)) : null); };
  const steam = () => grp([[0, 0, 0.13], [0.11, -0.05, 0.09], [-0.1, -0.04, 0.1]].map(([x, y, q]) => m(lit(G.ball(q, 1, 0.95, 1, 5)), 0xf6fff0, [x, y, 0], [0, 0, 0], 1, { w: 0.025 })));
  // 약탕기에서 날아가는 탕약 방울. +x로 퍼진다
  const splash = () => grp([-0.3, 0, 0.3].map((a, i) => { const L = [1.0, 1.4, 1.05][i], f = (q, y) => [cos(a) * q * L, y, sin(a) * q * L]; return [tube([f(0, 0), f(0.4, 0.2), f(0.75, 0.2), f(1, 0.02)], 0.07, 0.17, BREW, 5, 5), m(G.ball(0.2, 1.15, 0.95, 1, 6), BREW, f(1, 0.02)), m(G.ball(0.07, 1.4, 0.7, 1, 5), BREW2, f(0.98, 0.16), [0, 0, 0], 1, F), m(G.ball(0.1, 1, 1, 1, 5), i % 2 ? BREW2 : BREW, f(1.28, 0.16 - i * 0.05), [0, 0, 0], 1, { w: 0.045 })]; }));
  const twinkle = () => grp([0, PI / 2].map(a => m(G.ext([[0, 0.42], [0.09, 0.09], [0.42, 0], [0.09, -0.09], [0, -0.42], [-0.09, -0.09], [-0.42, 0], [-0.09, 0.09]], 0.06), 0xfffbe0, [0, 0, 0], [0, a, 0], 1, a ? F : { w: 0.05 })));

  // ---------- 약장. 등에 닿는 앞면 아래 가운데가 원점, 뒤(-x)로 뻗는다. 서랍은 옆 두 면과 뒷면에 있다
  const ZC = [0, { w: 0.95, h: 1.02, d: 0.68, row: 3 }, { w: 1.08, h: 1.3, d: 0.78, row: 4 }, { w: 1.25, h: 1.55, d: 0.9, row: 4 }];
  const chest = lv => () => { const { w, h, d, row } = ZC[lv], tr = lv > 1 ? GOLD : WOOD2, cx = -d / 2, H = (h - 0.12) / row, o = [m(slab(d, h, w), WOOD, [cx, h / 2, 0]), m(slab(d + 0.16, 0.12, w + 0.16), lv > 2 ? GOLD : WOOD2, [cx, h, 0]), m(slab(d + 0.12, 0.13, w + 0.12), lv > 2 ? GOLD : WOOD2, [cx, 0, 0])];
    // 서랍 한 칸: 밝은 나무판과 고리
    const drawer = (x, y, z, ry, W) => at(grp(m(slab(W, H * 0.78, 0.05), WOOD3, [0, 0, 0], [0, 0, 0], 1, { w: 0.028 }), lv > 1 ? [m(G.torus(0.065, 0.026, 6, 3), GOLD, [0, -0.045, 0.05], [0, 0, 0], 1, F), m(slab(0.09, 0.06, 0.05), GOLD, [0, 0.03, 0.04], [0, 0, 0], 1, F)] : m(new THREE.SphereGeometry(0.065, 5, 3), GOLD, [0, 0, 0.035], [0, 0, 0], 1, F)), x, y, z, 0, ry, 0);
    seq(row).forEach(j => { const y = 0.09 + H * (j + 0.5); both(k => both(i => k > 0 || i < 0 ? o.push(drawer(cx + i * d * 0.235, y, k * w / 2, k > 0 ? 0 : PI, d * 0.41)) : 0)); [-1, 0, 1].forEach(i => o.push(drawer(-d, y, i * w * 0.31, -PI / 2, w * 0.28))); });
    // 위로 삐죽 나온 약초와 인삼
    const Y = h + 0.02; o.push([[-0.12, -0.36, 0.6, 0.44, -0.5, -0.45, LEAF], [-0.34, -0.16, 0.78, 0.46, 0.05, -0.05, HERB], [-0.12, 0.08, 0.66, 0.42, -0.4, 0.1, HERB], [-0.52, 0.12, 0.7, 0.44, 0.6, 0.1, LEAF], [-0.3, 0.36, 0.62, 0.42, 0.1, 0.55, HERB], [-0.56, -0.42, 0.56, 0.4, 0.7, -0.5, HERB], ...(lv > 1 ? [[-0.3, 0.1, 0.92, 0.46, 0.2, 0.15, LEAF]] : []), ...(lv > 2 ? [[-0.1, 0.44, 0.75, 0.42, -0.5, 0.5, LEAF]] : [])].map(([x, z, l, q, rz, rx, c]) => at(grp(leaf(l * (0.92 + lv * 0.1), q, c)), x * d / 0.68, Y, z * w / 0.95, rx, z < 0.05 ? -0.5 : 0.5, rz)));
    o.push(at(grp(ginseng()), -d * 0.98, Y + 0.3, -w * 0.2, 0.15, -0.5, -0.3, 1.2 + lv * 0.08)); if (lv > 1) o.push(at(grp(ginseng()), -d * 0.35, Y + 0.32, w * 0.42, 0.3, 0.2, 0.3, 1.15 + lv * 0.06));
    seq(3 + lv).forEach(i => o.push(m(new THREE.SphereGeometry(0.095, 5, 4), RED, [-d * 0.5 + 0.09 * cos(i * 2.4), Y + 0.72 + 0.04 * (i % 3) + lv * 0.05, 0.05 + 0.1 * sin(i * 2.4)], [0, 0, 0], 1, { w: 0.035 })));
    // 왼쪽 옆에 밧줄로 묶은 파란 책
    o.push(at(grp(m(slab(0.46, 0.92, 0.26), BLUE), m(slab(0.4, 0.97, 0.17), CREAM, [0.05, 0, 0], [0, 0, 0], 1, F), [-0.26, 0.2].map(y => m(slab(0.54, 0.09, 0.34), ROPE, [0, y, 0], [0, 0, 0], 1, { w: 0.04 })), at(grp(leaf(0.3, 0.2, LEAF, F)), 0, -0.16, -0.13, 0, 0, 0.3)), -0.08, h * 0.5, -w / 2 - 0.16, 0, 0, 0.06, 0.95 + lv * 0.07));
    // 호리병
    if (lv > 1) both(k => { if (lv > 2 || k < 0) o.push(at(gourd(lv), -d - 0.12, h * 0.42, k * (w / 2 + 0.16), 0, 0, 0.1, 1.15 + lv * 0.08), rod([-d, h * 0.95, k * w / 2], [-d - 0.12, h * 0.42 + 0.44, k * (w / 2 + 0.16)], 0.03, 0.03, RED, 4, F)); });
    both(k => [0, -d].forEach(x => [0.04, h - 0.04].forEach(y => o.push(m(slab(0.2, 0.22, 0.2), GOLD, [x, y, k * w / 2], [0, 0, 0], 1, { w: 0.04 }))))); return grp(o); };
  // 등 뒤에 떠 있는 펼친 큰 책. 책장이 +z를 본다
  const bigBook = () => grp(both(k => { const S = (u, v) => [k * (0.05 + 0.86 * u), 0.62 - 1.2 * v + 0.1 * u, 0.2 * sin(min(1, u * 1.25) * PI * 0.72) - 0.02 + 0.12 * u]; return [m(G.box(1.02, 1.36, 0.1, 0.05), BLUE, [k * 0.52, 0.03, -0.03], [0, -k * 0.16, k * 0.05]), m(lit(sheet((u, v) => S(k > 0 ? u : 1 - u, v), 5, 1, 0.12)), 0xfffaea, [0, 0, 0.06], [0, 0, 0], 1, { w: 0.045 }), both(j => m(slab(0.2, 0.2, 0.15), GOLD, [k * 0.98, 0.07 + j * 0.62, 0.05], [0, -k * 0.16, k * 0.05], 1, { w: 0.045 })),
    k > 0 ? at(grp(leaf(0.62, 0.42, HERB, F), at(grp(leaf(0.4, 0.26, LEAF, F)), 0.03, 0.05, 0, 0, 0, -0.9), at(grp(leaf(0.4, 0.26, LEAF, F)), -0.03, 0.05, 0, 0, 0, 0.9)), 0.5, -0.22, 0.44, 0, 0, 0) : [0.36, 0.14, -0.08, -0.3].map((y, i) => m(slab([0.52, 0.44, 0.5, 0.3][i], 0.06, 0.03), 0x9bb0c8, [-0.5 - (i === 3 ? 0.09 : 0), y + 0.06, 0.4], [0, 0, -0.05], 1, F))]; }), m(G.cyl(0.07, 0.07, 1.36, 7), BLUE2, [0, 0, -0.03]), m(G.ext([[-0.06, 0], [0.06, 0], [0.06, -0.42], [0, -0.34], [-0.06, -0.42]], 0.04), RED, [0.04, -0.56, 0.12], [0, 0, 0], 1, { w: 0.04 }));

  // ---------- 머리: 갓, 웃는 눈, 통통한 볼, 콧수염과 턱수염
  const gat = lv => at(grp(m(G.lathe([[0, 0.02], [0.5, 0.0], [0.88, -0.05], [0.93, -0.01], [0.88, 0.04], [0.45, 0.11], [0, 0.12]], 20), BLACK), m(G.lathe([[0, 0], [0.43, 0], [0.37, 0.48], [0.35, 0.57], [0.3, 0.6], [0, 0.6]], 14), BLACK, [0, 0.08, 0]), m(G.cyl(0.432, 0.445, 0.1, 16), lv > 1 ? GOLD : LEAF2, [0, 0.15, 0], [0, 0, 0], 1, F), lv > 1 ? ring(0.92, 0.03 + lv * 0.01, GOLD, -0.01, lv > 2 ? {} : F, 20, 4) : null, lv > 2 ? ring(0.33, 0.045, GOLD, 0.66, F, 11, 4) : null,
    // 챙에 꽂은 약초 잎: 어느 쪽을 봐도 보이게 앞에 세운다
    at(grp(leaf(0.52 + lv * 0.06, 0.34, LEAF)), 0.42, 0.1, -0.12, 0.25, PI / 2 - 0.3, 0, 1), at(grp(leaf(0.4 + lv * 0.05, 0.26, HERB)), 0.44, 0.09, 0.04, 0.9, PI / 2, 0.1, 1), m(G.ball(0.08, 1, 1, 1, 6), lv > 1 ? GOLD : RED, [0.46, 0.13, -0.03], [0, 0, 0], 1, { w: 0.04 })), -0.09, 0.27, 0, 0, 0, 0.32, 1 + (lv - 1) * 0.07);
  const headOf = lv => () => grp(skull(0.57), m(G.ball(0.44, 0.98, 0.62, 1.2, 9), SKIN, [0.1, -0.24, 0], [0, 0, 0], 1, F), m(G.dome(0.585, 0.95, 12), HAIR, [-0.05, 0, 0], [0, 0, 0.5]), both(k => m(G.ball(0.11, 0.8, 1.5, 0.5, 6), HAIR, [0.15, 0.0, k * 0.52], [0, 0, 0.1], 1, F)), both(k => eyes(0.585, -0.0, 0.2, k).filter((_, i) => i === (k + 1) / 2)), both(k => tube([[0.36, 0.16, k * 0.45], [0.27, 0.02, k * 0.515], [0.22, -0.16, k * 0.54]], 0.045, 0.02, WHITE, 5, 4, F)), brows(0.59, 0.165, 0.21, INK, 0.045, -0.035), both(k => m(G.ball(0.1, 0.4, 0.75, 1, 8), 0xff9f7e, [0.5, -0.14, k * 0.33], [0, -k * 0.55, 0], 1, F)), m(G.ball(0.075, 1, 0.9, 1.1, 7), 0xffb98a, [0.6, -0.08, 0], [0, 0, 0], 1, F),
    both(k => tube([[0.58, -0.17, k * 0.015], [0.575, -0.19, k * 0.12], [0.51, -0.225, k * 0.25], [0.455, -0.15, k * 0.34]], 0.068, 0.018, HAIR, 6, 5, F)), tube([[0.555, -0.28, -0.08], [0.57, -0.315, 0], [0.555, -0.28, 0.08]], 0.02, 0.02, 0x9c3a34, 4, 4, F),
    m(G.tube([[0.42, -0.4, 0], [0.52, -0.48, 0], [0.54, -0.64, 0]], 0.15, 0.03, 5, 7), HAIR, [0, 0, 0], [0, 0, 0], 1, { w: 0.045 }), tube([[0.55, -0.4, 0], [0.645, -0.5, 0], [0.575, -0.63, 0]], 0.028, 0.018, WHITE, 4, 4, F),
    both(k => [tube([[0.08, 0.05, k * 0.6], [0.16, -0.25, k * 0.58], [0.27, -0.5, k * 0.42]], 0.04, 0.04, BLACK, 5, 4, { w: 0.03 }), lv > 1 ? seq(3).map(i => m(new THREE.SphereGeometry(0.07, 5, 3), i % 2 ? LEAF : GOLD, [0.1 + i * 0.05, -0.05 - i * 0.16, k * (0.62 - i * 0.045)], [0, 0, 0], 1, { w: 0.03 })) : null]), gat(lv));
  // ---------- 몸: 연둣빛 도포, 하얀 깃, 갈색 허리띠
  const COAT2 = [[0, 0.36], [0.78, 0.36], [0.8, 0.42], [0.66, 0.78], [0.56, 0.98], [0.59, 1.18], [0.41, 1.42], [0, 1.45]], CP = COAT2.slice(1, 7);
  const bodyOf = lv => () => grp(feet(), m(G.lathe(COAT2, 16), LEAF), ring(0.79, lv > 1 ? 0.06 : 0.045, lv > 1 ? GOLD : LEAF2, 0.41, lv > 1 ? {} : F, 20, 5), m(wrap(CP, () => 0.1, () => 0.16, 0.86, 0.44, 0.012, 1, 3, 0.03), LEAF2, [0, 0, 0], [0, 0, 0], 1, F), [-1.0, 1.25].map(q => m(wrap(CP, () => q, () => q + 0.05, 0.8, 0.44, 0.01, 1, 2, 0.03), LEAF2, [0, 0, 0], [0, 0, 0], 1, F)),
    tube([[0.2, 1.47, 0.34], [0.52, 1.32, 0.18], [0.64, 1.14, -0.04], [0.61, 1.0, -0.2]], 0.058, 0.05, WHITE, 6, 5, { w: 0.045 }), tube([[0.2, 1.47, -0.34], [0.5, 1.33, -0.17], [0.6, 1.2, 0.0]], 0.055, 0.045, WHITE, 5, 5, { w: 0.045 }), m(G.cyl(0.61, 0.64, 0.21, 14), BELT, [0, 0.94, 0]), m(G.ball(0.13, 0.8, 0.95, 1.1, 8), BELT, [0.67, 0.94, 0]), both(k => [m(G.ball(0.15, 0.45, 0.65, 1.25, 8), BELT, [0.66, 0.97, k * 0.2], [k * 0.3, 0, 0], 1, { w: 0.05 }), m(G.ext([[-0.08, 0], [0.08, 0], [0.13, -0.42], [-0.08, -0.46]], 0.05), BELT, [0.72, 0.9, k * 0.1], [k * 0.12, PI / 2, 0.2, 'YXZ'], 1, { w: 0.05 })]),
    // 어깨끈
    both(k => tube([[-0.45, 1.34, k * 0.36], [-0.05, 1.5, k * 0.42], [0.36, 1.36, k * 0.4], [0.5, 1.06, k * 0.42], [0.1, 0.88, k * 0.66], [-0.45, 0.84, k * 0.5]], 0.065, 0.065, ROPE, 9, 4, { w: 0.05 })), lv > 1 ? m(G.cyl(0.17, 0.17, 0.08, 10), lv > 2 ? LEAF : GOLD, [0.7, 0.95, 0], [0, 0, PI / 2], 1, { w: 0.05 }) : null);

  const heo = lv => g => { const r = new THREE.Group(), K = 'h7.heo' + lv + '.', N = ZN[lv], C = ZC[lv]; g.add(r);
    const bo = part(K + 'body', bodyOf(lv), 0.075); r.add(bo); const head = part(K + 'head', headOf(lv), 0.075); at(head, 0.03, HY, 0); r.add(head);
    const ch = part(K + 'chest', chest(lv), 0.065); at(ch, -0.6, 0.5, 0, 0, 0, 0.06); r.add(ch);
    // 팔: 어깨는 연둣빛, 소매는 하얗고 넓다
    const mk = (k, P) => { const a = reach(part(K + 'arm' + k, () => grp(tube(P, 0.23, 0.3, WHITE, 7, 9), m(G.tube([[-0.02, 0.02, 0], P[1].map(v => v * 0.55)], 0.285, 0.3, 3, 9), LEAF), m(G.ball(0.285, 1, 1, 1, 9), LEAF, [-0.02, 0.02, 0]), rod(hand(P, -0.03), hand(P, 0.09), 0.345, 0.34, lv > 1 ? GOLD : 0xe8e2f0, 11)), 0.075), hand(P), [0, 1.2, k * 0.46]); r.add(a.o, a.ha); return a; };
    const aL = mk(-1, [[0, 0, 0], [0.2, -0.24, -0.14], [0.5, -0.3, -0.14]]), aR = mk(1, [[0, 0, 0], [0.32, -0.18, 0.08], [0.68, -0.08, 0]]);
    const nd = part(K + 'needle', needle(lv), 0.065), pt = part(K + 'pot', pot(lv), 0.065), pk = part('h7.heo.pack', pack, 0.05), sp = part('h7.heo.splash', splash, 0.055), tw = part('h7.heo.twinkle', twinkle, 0.05); tw.material = SHINE; tw.userData.keep = true; tw.castShadow = false; r.add(nd, pt, pk, sp, tw); const PS = [0, 0.88, 0.96, 1.06][lv];
    const pf = seq(2).map(() => { const q = part('h7.heo.steam', steam, 0.03); r.add(q); return q; });
    // 3단계: 연둣빛 망토와 떠 있는 큰 책
    const S1 = (u, v) => { const q = u * 2 - 1, e = max(0, v); return [-1.15 * e + 0.42 * q * q * (1 - e * 0.3) + 0.07 * cos(q * 9) * e, -0.66 * Math.pow(e, 0.7) + 0.12 * e * e + 0.07 * cos(q * 8) * e, -q * (0.62 + 0.52 * Math.pow(e, 0.7))]; };
    const cp = lv > 2 ? part(K + 'cape', () => grp(m(sheet(S1, 12, 5, 0.08), LEAF), m(sheet((u, v) => S1(u, 0.88 + 0.14 * v), 12, 1, 0.13), GOLD, [0, 0, 0], [0, 0, 0], 1, F)), 0.075) : null; if (cp) { at(cp, -0.52, 0.92, 0); r.add(cp); }
    const bb = lv > 2 ? part(K + 'book', bigBook, 0.065) : null; if (bb) r.add(bb);

    // ----- 움직임. l* 왼손(약탕기), r* 오른손, np 침이 앞뒤로 기운 각도, tp 약탕기 앞으로 엎기, ty 옆으로 돌리기, hd 손이 침을 쥔 정도(0이면 침은 땅에 서 있다)
    const NX = 1.14, NY = N.dn * 0.985, NR = 0.36, RP = -0.1, R = { lx: 0.27, ly: 0.68, lz: -0.94, tp: 0.03, rx: NX, ry: 1.12, rz: NR, nx: NX, ny: NY, nz: NR, np: RP, dx: 0, jy: 0, ln: 0, yw: 0, sq: 0 };
    // 0: 침을 땅에 세워 두고 품에서 약첩을 꺼내 휙. 1: 약탕기를 아래에서 위로 떠 올리듯 촤악. 2: 폴짝 뛰며 약탕기를 크게
    const ATK = [
      track(R, [[0.045, 'o', { rx: 0.5, ry: 1.12, rz: 0.12, yw: 0.12, ln: 0.12, dx: -0.12, sq: -0.05 }], [0.1, 'i', { rx: 1.2, ry: 1.75, rz: 0.1, yw: -0.12, ln: -0.12, dx: 0.2, sq: 0.05 }], [0.18, 'o', { rx: 1.45, ry: 1.4, rz: 0.1, ln: -0.16, dx: 0.24, sq: 0 }], [0.3, 's', { rx: 1.4, ry: 1.42 }], [0.52, 's', { end: 1 }]]),
      track(R, [[0.05, 'o', { lx: -0.35, ly: 0.62, lz: -0.95, tp: 0.35, yw: 0.4, ln: -0.06, dx: -0.12, sq: -0.09 }], [0.11, 'i', { lx: 0.98, ly: 1.0, lz: -0.66, tp: -0.95, yw: -0.12, ln: 0.02, dx: 0.16, sq: 0.04 }], [0.19, 'o', { lx: 0.95, ly: 1.5, lz: -0.6, tp: -1.15, ln: 0.12, sq: 0.07, jy: 0.08 }], [0.3, 's', { ly: 1.4, tp: -1.0, jy: 0, sq: 0 }], [0.54, 's', { end: 1 }]]),
      track(R, [[0.05, 'o', { lx: -0.1, ly: 2.05, lz: -0.92, tp: 0.45, yw: 0.45, ln: 0.18, dx: -0.2, jy: 0.3, sq: 0.1 }], [0.11, 'i', { lx: 0.95, ly: 1.95, lz: -0.66, tp: -0.9, yw: -0.1, ln: -0.08, dx: 0.25, jy: 0.4 }], [0.2, 'i', { lx: 1.15, ly: 1.0, lz: -0.6, tp: -1.35, yw: -0.2, ln: -0.24, dx: 0.4, jy: 0, sq: -0.13 }], [0.34, 'o', { sq: 0.02, ln: -0.18, tp: -1.2 }], [0.66, 's', { end: 1 }]])];
    // 스킬: 침을 잡아 뽑아 몸 앞에서 한 바퀴 돌리고, 0.5초에 뾰족한 끝을 하늘로 번쩍. 0.7초 뒤까지 그대로 든다
    const CAST = track(R, [[0.14, 's', { rx: 0.95, ry: 0.9, nx: 0.95, ny: 1.0, nz: 0.5, rz: 0.5, sq: -0.14, ln: -0.1, dx: -0.1, np: 0.35 }], [0.42, 'o', { rx: 0.86, ry: 2.12, rz: 0.5, nx: 0.86, ny: 2.12, nz: 0.5, np: PI - 0.02, sq: 0.13, ln: 0.09, jy: 0.26, dx: 0.05, ly: 1.0, lx: 0.2 }], [0.54, 'i', { jy: 0, sq: -0.05, np: PI + 0.14 }], [0.64, 'o', { sq: 0.03 }], [1.3, 'l', { ln: 0.06 }], [1.7, 's', { end: 1 }]]);
    const LET = [0.02, 0.4], SPL = [null, [0.08, 0.34], [0.11, 0.42]]; g.userData.muzzle = [1.5 + lv * 0.1, 1.6 + lv * 0.05, 0]; let q3 = new V3();
    return (t, s) => { const { p, on, hit, c, h, n } = pose(R, ATK, CAST, s), a = common(r, head, HY, t, s, p), mv = s.move || 0, st = s.stun || 0, sw = 0.022 * sin(a * 2.6); face(g, head, bo);
      // 침: 쉴 때와 던질 때는 끝이 땅을 짚고, 걸을 때는 지팡이처럼 짚는다
      const step = mv * max(0, sin(a * 9)) * 0.2, free = hit && n === 0 && h > LET[0] && h < LET[1], ny = p.ny + (on ? sw : step), w = on ? 0.05 * sin(c * 22) * cl01((c - 0.5) * 8) * cl01((1.3 - c) * 3) : 0; nd.position.set(p.nx, ny, p.nz); nd.rotation.set(st * 0.14 * sin(a * 6), 0, p.np + w + (on ? 0 : -mv * 0.13 * sin(a * 9) - p.ln * 0.7));
      aR.to(p.rx, p.ry + (on ? sw : free ? 0 : step), p.rz); aL.to(p.lx, p.ly + sw, p.lz);
      // 약탕기
      const py = p.ly + sw; pt.position.set(p.lx, py, p.lz); pt.rotation.set(st * 0.16 * sin(a * 7), 0, p.tp + 0.03 * sin(a * 2.3) + mv * 0.07 * sin(a * 9 + 1), 'YZX');
      pk.visible = hit && n === 0 && h > 0.035 && h < 0.13; if (pk.visible) { pk.position.set(p.rx + 0.22, p.ry + 0.12, p.rz); pk.rotation.set(0.3, 0.4, 0.3 - h * 6); }
      const S = !on && hit && SPL[n], k = S ? (h - S[0]) / (S[1] - S[0]) : -1; sp.visible = k > 0 && k < 1; if (sp.visible) { const f = 1 - Math.pow(1 - k, 3), z = 1 - k * k * k, b = PS * (n === 2 ? 1.2 : 0.95); q3.set(0.34 * PS, 0.42 * PS, 0).applyAxisAngle(ZA, p.tp); sp.position.set(p.lx + q3.x, py + q3.y, p.lz); sp.rotation.set(0, -0.12, (n === 1 ? 0.5 : -0.15) - k * 0.5); sp.scale.set(b * (0.35 + 0.75 * f), b * z, b * (0.5 + 0.5 * f) * z); }
      // 하늘로 든 침 끝의 반짝임
      const e = on ? cl01((c - 0.44) / 0.1) * cl01((1.25 - c) / 0.3) : 0; tw.visible = e > 0.02; if (tw.visible) { q3.set(0, -(N.dn + 0.12), 0).applyAxisAngle(ZA, nd.rotation.z); tw.position.set(p.nx + q3.x, ny + q3.y, p.nz); tw.rotation.z = c * 3; tw.scale.setScalar((0.9 + lv * 0.2) * e * (1 + 0.25 * sin(c * 26))); }
      pf.forEach((o, i) => { const u = (a * 0.45 + i / 2) % 1, z = sin(PI * Math.pow(u, 0.7)); o.position.set(p.lx - 0.12 - u * 0.4 + 0.08 * sin(u * 6 + i) - mv * u * 0.4, py + (0.74 + u * 0.4) * PS, p.lz - 0.1); o.scale.setScalar(max(0.01, z * (0.75 + 0.35 * u) * PS * (1 - 0.95 * min(1, abs(p.tp - R.tp) * 2)))); });
      ch.rotation.z = 0.06 + mv * 0.05 * sin(a * 9 + 0.9) - p.ln * 0.2 - p.sq * 0.3; ch.rotation.x = mv * 0.04 * sin(a * 9); if (cp) { cp.rotation.z = 0.05 * sin(a * 2) + p.ln * 0.6 - mv * 0.15 - p.sq * 0.8; cp.rotation.x = 0.05 * sin(a * 1.6); }
      // 큰 책은 늘 보는 사람을 향해 펼쳐져 둥실둥실
      if (bb) { bb.position.set(-1.45, 3.0 + 0.08 * sin(a * 1.9) + p.sq * 0.6 + (on ? 0.25 * e : 0), 0); bb.rotation.set(-0.18, -g.rotation.y - p.yw, 0.05 * sin(a * 1.4) + (cos(g.rotation.y) < 0 ? -0.1 : 0.1)); bb.scale.setScalar(1 + 0.1 * e); } }; };
  M.heojunA = heo(1); M.heojun2 = heo(2); M.heojun3 = heo(3);

  // ---------- 등록
  const old = M3_HEROES.build;
  Object.assign(M3_HEROES.size, { heojunA: 2.8, heojun2: 3.1, heojun3: 3.5 });
  M3_HEROES.build = id => { if (!M[id]) return old(id); const g = new THREE.Group(); g.userData.anim = M[id](g); g.userData.anim(0, { move: 0, shoot: 9, stun: 0, seed: 0, cast: 9, n: 0 }); return g; };
})();
