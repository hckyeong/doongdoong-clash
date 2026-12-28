// 맞붙기 장수 둘(김덕령, 정문부)의 강화 1·2·3단계와 비석 세 단계, 의병 세 단계. 앞은 +x, 오른손 쪽은 +z. 원점은 발밑 가운데.
// 기본 공격 세 가지(s.n = 0, 1, 2)와 스킬 자세(s.cast), 김덕령의 회오리 자세(s.whirl)가 들어 있다. 비석만은 적 쪽이 -x다.
(() => {
  const { G, m, grp, at, part } = TK, PI = Math.PI, F = { flat: true };
  const NAVY = 0x3b4878, NAVY2 = 0x2c3760, CREAM = 0xfbeed2, GOLD = 0xffbe2e, BLUE = 0x2a63ea, RED = 0xe8343c, SKIN = 0xffd2a1, BLACK = 0x343850, HAIR = 0x23263a, BOOT = 0x32364a, WOOD = 0xb06a35, WOOD2 = 0x8a4c26, WHITE = 0xffffff, STEEL = 0xdfe8f4, INK = 0x151a30, PINK = 0xe8305a;

  // ---------- 작은 도구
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
  const stud = (p, r = 0.062, c = GOLD) => m(new THREE.SphereGeometry(r, 5, 3), c, p, [0, 0, 0], 1, F);
  const prof = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const [r0, y0] = P[i - 1], [r1, y1] = P[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1); } return P[P.length - 1][0]; };
  // 몸통 겉을 따라 두르는 천 조각. a0, a1은 각도(0 = 앞), v에 따라 바뀔 수 있다
  const wrap = (P, a0, a1, y1, y0, off = 0.04, nu = 8, nv = 6, th = 0.06) => sheet((u, v) => { const y = y1 + (y0 - y1) * v, a = a0(v) + (a1(v) - a0(v)) * u, r = prof(P, y) + off; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, nu, nv, th);

  // ---------- 사람 조각
  const feet = (pants = CREAM, z = 0.38) => [-1, 1].flatMap(s => [m(G.cyl(0.25, 0.25, 0.3, 9), pants, [0.03, 0.38, z * s]), m(G.dome(0.27, 0.82, 10), BOOT, [0.14, 0.06, z * s], [0, -0.22 * s, 0], [1.5, 1, 1.08]), m(G.cyl(0.275, 0.275, 0.05, 10), CREAM, [0.14, 0.035, z * s], [0, -0.22 * s, 0], [1.5, 1, 1.08], { w: 0.05 })]);
  const COAT = [[0, 0.42], [0.76, 0.42], [0.78, 0.47], [0.65, 0.8], [0.55, 0.98], [0.58, 1.18], [0.4, 1.42], [0, 1.45]], CP = COAT.slice(1, 7);
  const eyes = (R, y = 0.03, dz = 0.2, wink = 0, s = 1) => [-1, 1].map(k => { const x = Math.sqrt(R * R - y * y - dz * dz); return k === wink ? m(G.tube([[x - 0.02, y - 0.04, k * (dz - 0.11)], [x + 0.03, y + 0.06, k * dz], [x - 0.05, y - 0.04, k * (dz + 0.11)]], 0.035, 0.035, 6, 5), INK, [0, 0, 0], [0, 0, 0], 1, F) : m(G.ball(0.082 * s, 0.5, 1.5, 1, 10), INK, [x, y, k * dz], [0, -k * 0.35, 0], 1, F); });
  const brows = (R, y, dz, c = INK, r = 0.035, slope = 0.06) => [-1, 1].map(k => { const f = (z, h) => [Math.sqrt(R * R - h * h - z * z) + 0.015, h, k * z]; return m(G.tube([f(dz - 0.1, y - slope), f(dz, y), f(dz + 0.12, y + slope * 0.7)], r, r, 5, 5), c, [0, 0, 0], [0, 0, 0], 1, F); });
  const skull = (R, ears = 1) => [glow(G.ball(R, 1, 0.95, 1, 16), SKIN), ears ? [-1, 1].map(k => m(G.ball(0.13, 0.8, 1, 0.6, 8), SKIN, [0, -0.06, k * R], [0, 0, 0], 1)) : null];
  // 소매와 손. pts는 어깨(0,0,0)에서 손목까지
  const arm = (pts, c, trim = CREAM, o = {}) => { const e = pts[pts.length - 1], d = pts[pts.length - 2], l = dist(d, e), k = q => e.map((v, i) => v + (v - d[i]) / l * q), r = o.r ?? 0.27; return [m(G.tube(pts, o.r0 ?? 0.23, r, 7, 10), c), trim != null ? rod(k(-0.03), k(0.1), r + 0.045, r + 0.035, trim, 12) : null, m(G.ball(o.hand ?? 0.215, 1, 1, 1, 10), SKIN, k(0.22), [0, 0, 0], 1)]; };
  const hand = (pts, q = 0.22) => { const e = pts[pts.length - 1], d = pts[pts.length - 2], l = dist(d, e); return e.map((v, i) => v + (v - d[i]) / l * q); };
  const sash = (c, y = 0.94, R = 0.57) => [m(G.cyl(R + 0.03, R + 0.05, 0.17, 18), c, [0, y, 0]), m(G.ball(0.13, 0.8, 0.9, 1.1, 8), c, [R + 0.06, y, 0]), ...[-1, 1].map(k => m(G.ext([[-0.07, 0], [0.07, 0], [0.11, -0.38], [-0.06, -0.41]], 0.05), c, [R + 0.12, y - 0.04, k * 0.07], [0, PI / 2, 0.24], 1, { w: 0.05 })), ...[-1, 1].map(k => m(G.ball(0.14, 0.45, 0.65, 1.2, 8), c, [R + 0.09, y + 0.05, k * 0.17], [k * 0.4, 0, 0], 1, { w: 0.05 }))];

  // ---------- 움직임 도구
  const kf = (c, K) => { if (!(c >= 0) || c >= K[K.length - 2]) return K[K.length - 1]; for (let i = 2; i < K.length; i += 2) if (c < K[i]) { let k = (c - K[i - 2]) / (K[i] - K[i - 2]); k = Math.max(0, k); k = k * k * (3 - 2 * k); return K[i - 1] + (K[i + 1] - K[i - 1]) * k; } return 0; };
  const HOP = [0, 0, 0.12, -0.05, 0.28, 0.16, 0.42, 0, 1.2, 0], sin = Math.sin;
  // 모두 같은 숨쉬기, 어질어질, 걷기. root는 안쪽 묶음
  // 게임이 준 좌우 방향(rotation.y)을 보고 얼굴과 몸을 늘 보는 사람 쪽으로 조금 돌린다
  const face = (g, head, body, pl, k = 0.6, b = 0.35) => { const q = -Math.cos(g.rotation.y); head.rotation.y = q * k; if (pl) pl.rotation.y = -q * 0.75; if (body) body.rotation.y = q * b; };
  const common = (root, head, hy, t, s) => { const a = t + (s.seed || 0) * 1.7, mv = s.move || 0, st = s.stun || 0; root.scale.y = 1 + 0.018 * sin(a * 2.6); root.position.y = mv * Math.abs(sin(a * 9)) * 0.16 + kf(s.cast ?? 9, HOP); root.rotation.x = st * sin(a * 7) * 0.12 + mv * sin(a * 9) * 0.05; root.rotation.z = st * sin(a * 5) * 0.08; head.position.y = hy + 0.022 * sin(a * 2.6 - 0.7); head.rotation.z = 0.025 * sin(a * 2.6 - 0.4) + st * sin(a * 9) * 0.12; head.rotation.x = st * sin(a * 6) * 0.25; return a; };
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), TAU = PI * 2, PALE = 0xfff0b0, DGOLD = 0xe0951a, IRON = 0x6a708c, IRON2 = 0xa4abc4, LEA = 0x7a4630, ROPE = 0xf0c268, ROPE2 = 0xc98f37;
  const ORG = 0xf58a1f, ORG2 = 0xc9611a, TIG = 0xffb52e, PANT = 0x4a5070, SASH = 0x4d63d6, SKY = 0x8db4f5, ROBE = 0xfff8ec, FUR = 0xfff3dc, STN = 0xc6cbdb, STN2 = 0x9aa1b8, STN3 = 0x747b96;
  const S2 = [-1, 1], seq = n => Array.from({ length: n }, (_, i) => i), both = f => S2.map(f), bx = slab;
  // 자세 표를 시각 h에서 읽는다. 한 줄 = [시각, 가는 방법(0 고르게, 1 부드럽게, 2 확 가서 멈춤, 3 점점 빠르게), 값...]
  const pose = (h, K) => { const Z = K[K.length - 1]; if (!(h >= 0) || h >= Z[0]) return Z; let i = 1; while (h >= K[i][0]) i++; const a = K[i - 1], b = K[i], e = b[1]; let k = (h - a[0]) / (b[0] - a[0]); k = e === 1 ? k * k * (3 - 2 * k) : e === 2 ? 1 - (1 - k) * (1 - k) : e === 3 ? k * k : k; return a.map((v, j) => v + (b[j] - v) * k); };
  const M = {}, faceted = geo => { const q = geo.index ? geo.toNonIndexed() : geo; q.computeVertexNormals(); return q; };
  const gem = (r, h = r) => faceted(new THREE.LatheGeometry([[0, 0], [r, h * 0.4], [0, h]].map(q => new THREE.Vector2(...q)), 5));

  // ================= 비석. 넓은 면이 ±z, 바닥이 원점. 장수의 등짐과 땅에 선 비석이 함께 쓴다
  // w 폭, h 몸돌 높이, d 두께, lv 단계, base 받침을 둘지
  const stone = (w, h, d, lv, base) => { const o = [], B = base ? [0, 0.24, 0.4, 0.52][lv] : 0, y1 = B + h, gold = lv > 1;
    if (base) { o.push(m(G.box(w + 0.42, 0.26, d + 0.42, 0.06), STN2, [0, 0.13, 0])); if (lv > 1) o.push(m(G.box(w + 0.24, 0.2, d + 0.24, 0.05), lv > 2 ? GOLD : STN, [0, 0.33, 0])); if (lv > 2) o.push(m(G.box(w + 0.56, 0.12, d + 0.56, 0.05), GOLD, [0, 0.1, 0]), m(G.box(w + 0.14, 0.12, d + 0.14, 0.04), STN2, [0, 0.47, 0])); }
    o.push(m(G.box(w, h, d, 0.05), STN, [0, B + h / 2, 0]));
    // 앞뒤 면: 살짝 파인 판과 짧은 세로 홈
    both(k => { o.push(m(bx(w * 0.78, h * 0.76, 0.02), 0xb1b7ca, [0, B + h * 0.49, k * d / 2], [0, 0, 0], 1, F)); [-0.27, -0.09, 0.09, 0.27].forEach((x, i) => { let y = B + h * 0.82; [[0.2, 0.13, 0.17], [0.12, 0.22, 0.14], [0.17, 0.1, 0.2], [0.24, 0.13]][i].forEach(l => { o.push(m(bx(w * 0.062, l * h, 0.03), STN3, [x * w, y - l * h / 2, k * (d / 2 + 0.004)], [0, 0, 0], 1, F)); y -= (l + 0.06) * h; }); }); });
    // 금빛 띠
    if (gold) [[0.045, 0.09], ...(lv > 2 ? [[0.95, 0.1]] : [])].forEach(([v, q]) => o.push(m(G.box(w + 0.08, q, d + 0.08, 0.03), GOLD, [0, B + h * v + 0.02, 0], [0, 0, 0], 1, { w: 0.045 })));
    // 지붕돌: 처마가 살짝 들린 기와지붕
    const W = w * 0.5 + 0.2, D = d * 0.5 + 0.2, H = 0.3 + (lv - 1) * 0.03, R = W * 0.62, cap = lv > 2 ? GOLD : STN2, Y1 = y1 + 0.06;
    o.push(m(G.box(w + 0.2, 0.12, d + 0.2, 0.04), STN2, [0, y1 + 0.02, 0]));
    const eave = u => 0.1 * Math.pow(Math.abs(u), 3), top = (u, v, k) => [u * (R + (W - R) * v), Y1 + H * (1 - v) * (1 - 0.25 * v) + 0.07 + eave(u) * v, k * D * v];
    both(k => { o.push(m(sheet((u, v) => top((u * 2 - 1) * -k, v, k), 8, 3, 0.09), STN2)); seq(6).forEach(i => { const u = -1 + 2 * i / 5, P = [0.05, 0.5, 1.03].map(v => { const q = top(u, v, k); return [q[0], q[1] + 0.05, q[2]]; }); o.push(m(G.tube(P, 0.05, 0.062, 4, 5), i % 2 ? STN : 0xb4bacc, [0, 0, 0], [0, 0, 0], 1, { w: 0.04 })); }); });
    both(k => o.push(m(faceted(new THREE.CylinderGeometry(0.02, D * 0.72, H * 0.95, 4)), STN2, [k * (R + 0.03), Y1 + H * 0.45, 0], [0, 0, 0], [0.6, 1, 1.25], F)));
    o.push(m(G.tube([[-R - 0.1, Y1 + H + 0.2, 0], [-R * 0.6, Y1 + H + 0.1, 0], [R * 0.6, Y1 + H + 0.1, 0], [R + 0.1, Y1 + H + 0.2, 0]], 0.085, 0.085, 8, 7), cap)); both(k => o.push(m(G.ball(0.12, 1, 1, 1, 8), lv > 1 ? GOLD : STN, [k * (R + 0.1), Y1 + H + 0.2, 0])));
    if (lv > 2) o.push(m(G.lathe([[0, 0], [0.13, 0], [0.13, 0.05], [0.07, 0.08], [0.13, 0.17], [0.09, 0.26], [0, 0.36]], 9), GOLD, [0, Y1 + H + 0.1, 0]));
    return grp(o); };
  // 땅에 선 비석: 화면은 돌리지 않고 놓으므로, 넓은 면이 적(-x)과 보는 사람(+z) 사이를 보게 미리 돌려 둔다
  const ST = [0, [1.1, 1.52, 0.62], [1.2, 1.55, 0.68], [1.3, 1.52, 0.74]];
  const stele = lv => () => { const g = new THREE.Group(), rig = new THREE.Group(), [w, h, d] = ST[lv];
    const body = part('h6.stele' + lv, () => grp(at(stone(w, h, d, lv, true), 0, 0, 0, 0, -0.52, 0), [[-0.85, 0.35, 0.17], [-0.62, 0.72, 0.13], [0.5, 0.82, 0.16], [0.92, 0.2, 0.12], [-0.75, -0.5, 0.14]].map(([x, z, q], i) => m(gem(q, q * 1.1), i % 2 ? STN2 : 0xb98a5a, [x, 0, z], [0, i, 0], 1, { w: 0.045 }))), 0.065); rig.add(body); g.add(rig);
    // 쿵 내려앉을 때만 살짝 눌렸다 펴지고, 맞아도 조금만 떨린다
    g.userData.anim = (t, s) => { const b = s.born ?? 9, h = s.hit || 0, y = kf(b, [0, 0.86, 0.07, 0.8, 0.16, 1.05, 0.26, 1]); rig.scale.set(2 - y > 1 ? 1 + (1 - y) * 0.6 : 1, y, 2 - y > 1 ? 1 + (1 - y) * 0.6 : 1); rig.rotation.z = h * 0.035 * sin(t * 52); rig.position.x = h * 0.035 * sin(t * 63 + 1); };
    g.userData.anim(0, {}); return g; };

  // ================= 김덕령
  // 어깨가 넓은 몸통: 옆(z)으로 늘인 물레 도형
  const ZW = 1.34, TB = [[0.62, 0.56], [0.66, 0.6], [0.55, 0.86], [0.5, 0.98], [0.6, 1.2], [0.64, 1.38], [0.5, 1.56], [0.28, 1.66]];
  const stripe = (P, r = 0.06) => m(G.tube(P, r, 0.012, 5, 4), HAIR, [0, 0, 0], [0, 0, 0], 1, F);
  // 호랑이 머리. 앞이 +x, 입을 크게 벌렸다
  const tiger = () => grp(m(G.ball(0.36, 1, 0.92, 1.05, 12), TIG), both(k => [m(G.ball(0.13, 0.6, 1, 1, 7), TIG, [-0.1, 0.32, k * 0.27]), m(G.ball(0.07, 0.6, 1, 1, 6), 0xffa39a, [-0.04, 0.33, k * 0.27], [0, 0, 0], 1, F), m(G.ball(0.085, 0.6, 1, 1.2, 7), WHITE, [0.3, 0.12, k * 0.16], [0, 0, 0], 1, F), m(G.ball(0.045, 0.6, 1.3, 1, 6), INK, [0.35, 0.115, k * 0.15], [0, 0, 0], 1, F), stripe([[0.33, 0.22, k * 0.05], [0.29, 0.26, k * 0.17], [0.18, 0.24, k * 0.3]], 0.045), stripe([[0.1, 0.02, k * 0.38], [0.02, 0.1, k * 0.37], [-0.12, 0.12, k * 0.36]], 0.05), stripe([[0.08, -0.13, k * 0.37], [-0.02, -0.08, k * 0.38], [-0.14, -0.08, k * 0.36]], 0.05), m(G.ball(0.14, 1.1, 0.75, 1, 8), FUR, [0.36, -0.03, k * 0.1], [0, 0, 0], 1, { w: 0.05 }), m(G.cone(0.045, 0.16, 5), WHITE, [0.44, -0.15, k * 0.13], [PI, 0, 0], 1, { w: 0.03 }), m(G.cone(0.035, 0.11, 5), WHITE, [0.36, -0.22, k * 0.1], [0, 0, 0], 1, F)]),
    m(G.ball(0.075, 0.9, 0.8, 1.3, 7), 0xff8f86, [0.5, 0.05, 0], [0, 0, 0], 1, { w: 0.03 }), m(G.ball(0.2, 1, 0.75, 0.95, 9), 0xc4283a, [0.24, -0.17, 0], [0, 0, 0], 1, F), m(G.ball(0.1, 1.5, 0.45, 1, 7), 0xff8f9a, [0.32, -0.23, 0], [0, 0, -0.15], 1, F), m(G.ball(0.17, 1.25, 0.45, 1, 8), FUR, [0.22, -0.32, 0], [0, 0, -0.18], 1, { w: 0.05 }), [-0.12, 0, 0.12].map(z => stripe([[0.26, 0.3, z * 0.7], [0.06, 0.35, z], [-0.1, 0.34, z * 1.2]], 0.042)));
  // 털 뭉치 목도리: 뾰족한 흰 털을 고리로 두른다
  const ruff = (R, n, r, l) => seq(n).map(i => { const a = i / n * TAU; return along(G.cone(r, l, 5), FUR, [0, Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.75], [-0.08, Math.cos(a) * (R + l * 0.5), Math.sin(a) * (R + l * 0.5)], { w: 0.05 }); });
  // 호피 자락. 줄무늬와 흰 털 끝. S(u, v) → 자리
  const pelt = (S, rows, trim, nu = 10, nv = 6) => { const Sx = (d, a, b) => (u, v) => { const u1 = a[0] + (a[1] - a[0]) * u, v1 = b[0] + (b[1] - b[0]) * v, p = S(u1, v1), e = 0.01, q = S(u1 + e, v1), w = S(u1, v1 + e), n = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).cross(new THREE.Vector3(w[0] - p[0], w[1] - p[1], w[2] - p[2])).normalize(); return [p[0] + n.x * d, p[1] + n.y * d, p[2] + n.z * d]; };
    return [m(sheet(S, nu, nv, 0.08), TIG), m(sheet(Sx(0, [0, 1], [0.88, 1.04]), nu, 1, 0.14), trim, [0, 0, 0], [0, 0, 0], 1, F), both(k => rows.map(([v, l, h = 0.045]) => both(s => { const c = s < 0 ? 0 : 1; return m(sheet((u, q) => { const uu = c + (s < 0 ? 1 : -1) * u * l, t = (1 - u) * h * 2; return Sx(k * 0.05, [0, 1], [0, 1])(uu, v + 0.07 * u + (q - 0.5) * t); }, 4, 1, 0.02), HAIR, [0, 0, 0], [0, 0, 0], 1, F); })))]; };
  // 철퇴. 손잡이가 원점, 쇠뭉치는 +y로 T만큼 떨어져 있다
  const DK = [0, { R: 0.42, T: 0.6 }, { R: 0.54, T: 0.76 }, { R: 0.66, T: 0.92 }];
  const mace = lv => { const { R, T } = DK[lv], o = [rod([0, -0.36, 0], [0, T - R * 0.7, 0], 0.085 + lv * 0.01, 0.085 + lv * 0.01, lv > 2 ? 0x9c4a2a : WOOD2), m(G.ball(0.14 + lv * 0.015, 1, 0.85, 1, 9), lv > 1 ? GOLD : WOOD, [0, -0.4, 0]), m(G.cyl(0.15, 0.13, 0.08, 9), GOLD, [0, -0.29, 0]), m(G.cyl(0.2 + lv * 0.02, 0.17 + lv * 0.02, 0.13, 10), GOLD, [0, T - R - 0.01, 0]), m(G.ball(R, 1, 1, 1, 16), IRON, [0, T, 0]), m(G.ball(R * 0.3, 1.5, 0.8, 1, 7), IRON2, [-R * 0.3, T + R * 0.62, R * 0.55], [0.7, 0, 0.4], 1, F)];
    if (lv > 1) o.push(m(G.torus(R * 1.0, 0.075 + lv * 0.01, 18, 5), GOLD, [0, T, 0], [PI / 2, 0, 0], 1, { w: 0.05 })); if (lv > 2) o.push(m(G.torus(R * 1.0, 0.08, 18, 5), GOLD, [0, T, 0], [0, PI / 4, 0], 1, { w: 0.05 }), m(G.torus(R * 1.0, 0.08, 18, 5), GOLD, [0, T, 0], [0, -PI / 4, 0], 1, { w: 0.05 }));
    const D = []; [[0.5, 5, 0], [-0.05, 6, 0.5], [-0.6, 4, 0]].forEach(([y, n, h]) => seq(n).forEach(i => { const a = (i + h) / n * TAU, q = Math.sqrt(1 - y * y); D.push([Math.cos(a) * q, y, Math.sin(a) * q]); })); D.push([0, 1, 0]);
    D.forEach(v => { const f = k => [v[0] * R * k, T + v[1] * R * k, v[2] * R * k]; o.push(lv === 1 ? m(G.ball(0.1, 1, 1, 1, 6), IRON2, f(1.02), [0, 0, 0], 1, { w: 0.05 }) : along(G.cone(0.13 + lv * 0.012, [0, 0, 0.27, 0.36][lv], 6), lv > 2 ? PALE : IRON2, f(0.96), f(0.96 + [0, 0, 0.5, 0.55][lv]), { w: 0.055 })); });
    return grp(o); };
  const bigArm = (k, lv) => { const Pn = [[0, 0, 0], [0.3, -0.16, 0.16 * k], [0.7, -0.08, 0.06 * k]]; return grp(m(G.tube(Pn, 0.27, 0.21, 7, 10), SKIN), m(G.ball(0.34, 1.05, 1, 1, 11), SKIN, [0.04, 0.0, 0.03 * k]), m(G.ball(0.27, 1.15, 0.95, 0.95, 10), SKIN, [0.44, -0.14, 0.14 * k]), rod([0.56, -0.115, 0.1 * k], [0.8, -0.06, 0.035 * k], 0.27, 0.265, lv > 2 ? GOLD : LEA, 11), lv > 1 ? [ring(0.35, 0.05, GOLD, 0, {}, 14, 5)].map(q => (q.rotation.set(0, PI / 2 - 0.3 * k, 0), q.position.set(0.19, -0.08, 0.09 * k), q)) : null, m(G.ball(0.25, 1, 1, 1.05, 11), SKIN, [0.94, -0.03, 0]), [-0.1, 0.03, 0.14].map(x => m(G.ball(0.085, 1, 1.2, 1, 6), SKIN, [0.96 + x * 0.7, 0.12 - Math.abs(x) * 0.2, 0.17 * k], [0, 0, 0], 1, { w: 0.035 }))); };
  const DH = [0.94, -0.03, 0];

  const deok = lv => g => { const r = new THREE.Group(), HY = 2.08, K = 'h6.deok' + lv + '.', { R, T } = DK[lv], SY = 1.42, SZ = 0.8; g.add(r);
    const TS = [0.86, 0.98, 1.1][lv - 1];
    const bo = part(K + 'body', () => { const Z = at(grp(m(G.lathe([[0, 0.56], ...TB, [0, 1.68]], 20), ORG), m(wrap(TB, () => 0.03, () => 0.06, 0.94, 0.58, 0.012, 1, 3, 0.03), ORG2, [0, 0, 0], [0, 0, 0], 1, F), m(G.cyl(0.53, 0.55, 0.19, 18), SASH, [0, 0.97, 0])), 0, 0, 0); Z.scale.z = ZW;
      return grp(both(k => [m(G.dome(0.29, 0.82, 10), BOOT, [0.14, 0.06, 0.44 * k], [0, -0.22 * k, 0], [1.5, 1, 1.08]), m(G.cyl(0.295, 0.295, 0.05, 10), CREAM, [0.14, 0.035, 0.44 * k], [0, -0.22 * k, 0], [1.5, 1, 1.08], { w: 0.05 }), m(G.cyl(0.25, 0.26, 0.2, 9), CREAM, [0.04, 0.33, 0.42 * k]), m(G.ball(0.36, 1.05, 0.72, 1, 10), PANT, [0.03, 0.54, 0.4 * k])]), Z,
        // 깃: 왼쪽 어깨에서 오른쪽 허리로 내려오는 흰 깃, 열린 가슴
        m(G.ball(0.26, 0.6, 0.8, 1.2, 9), SKIN, [0.38, 1.52, 0.02], [0, 0, 0], 1, F), m(G.tube([[0.2, 1.68, 0.36], [0.54, 1.44, 0.2], [0.63, 1.2, -0.08], [0.55, 1.04, -0.3]], 0.075, 0.06, 9, 6), FUR), m(G.tube([[0.22, 1.68, -0.34], [0.52, 1.48, -0.14], [0.6, 1.36, 0.04]], 0.07, 0.05, 6, 6), FUR, [0, 0, 0], [0, 0, 0], 1, F),
        both(k => seq(5).map(i => { const a = -0.5 + i * 0.62; return m(G.cone(0.1, 0.24, 5), FUR, [0.26 * sin(a * 1.2), 1.48 + 0.13 * Math.cos(a), k * (0.74 + 0.05 * i % 0.1)], [k * 1.15, 0, -a], 1, { w: 0.05 }); })),
        m(G.ball(0.15, 0.8, 0.85, 1.1, 8), SASH, [0.6, 0.97, 0.12]), both(k => m(G.ball(0.15, 0.45, 0.62, 1.25, 8), SASH, [0.57, 1.02, 0.12 + k * 0.2], [k * 0.4, 0, 0], 1, { w: 0.05 })), [[0.06, 0.52, SASH], [0.2, 0.42, SKY]].map(([z, l, c]) => m(G.ext([[-0.08, 0], [0.08, 0], [0.12, -l], [-0.08, -l - 0.05]], 0.05), c, [0.67, 0.93, z], [0, PI / 2, 0.16], 1, { w: 0.05 })),
        // 호피: 왼쪽 어깨를 덮고 옆구리로 흐른다. 머리는 가슴 앞에서 으르렁
        pelt((u, v) => { const a = -2.35 + 2.0 * u - 0.12 * v, y = 1.6 - (0.98 + 0.12 * sin(u * 3)) * v, q = prof(TB, Math.min(y, 1.5)) + 0.07 + 0.05 * v + (y > 1.5 ? (1.5 - y) * 0.8 : 0); return [Math.cos(a) * q, y, Math.sin(a) * q * (ZW + 0.03)]; }, [[0.22, 0.42], [0.45, 0.46], [0.68, 0.42]], lv > 2 ? GOLD : FUR),
        at(grp(m(G.ball(0.36, 1.15, 0.62, 1, 10), TIG), both(k => [stripe([[0.32, 0.12, k * 0.12], [0.1, 0.24, k * 0.16], [-0.2, 0.2, k * 0.1]], 0.055), stripe([[0.1, 0.08, k * 0.36], [0.02, 0.19, k * 0.24], [-0.04, 0.24, k * 0.08]], 0.05)])), -0.02, 1.56, -0.58, -0.45, 0, 0, TS ** 0.5), at(grp(ruff(0.33, 11, 0.12, 0.3), tiger()), 0.5, 1.24, -0.5, 0, 0.3, -0.05, TS),
        lv > 1 ? [m(G.cyl(0.2, 0.2, 0.09, 12), GOLD, [0.6, 0.97, 0.12], [0, 0, PI / 2]), m(G.cyl(0.1, 0.1, 0.11, 8), lv > 2 ? RED : PALE, [0.62, 0.97, 0.12], [0, 0, PI / 2], 1, F)] : null,
        lv > 2 ? [at(grp(m(G.cyl(0.46, 0.54, 0.2, 11), GOLD, [0, -0.1, 0]), m(G.dome(0.46, 0.8, 11), GOLD), ring(0.47, 0.06, PALE, 0, F, 14, 4), seq(8).map(i => stud([Math.cos(i * PI / 4) * 0.51, -0.1, Math.sin(i * PI / 4) * 0.51], 0.08, RED)), m(G.cone(0.13, 0.4, 6), PALE, [0, 0.5, 0])), 0, 1.54, 0.84, 0.5, 0, 0), m(new THREE.TorusGeometry(0.7, 0.07, 5, 20), GOLD, [0, 0.6, 0], [PI / 2, 0, 0], [0.98, ZW, 1])] : null); }, 0.075); r.add(bo);
    const head = part(K + 'head', () => grp(skull(0.57), m(G.ball(0.42, 1, 0.6, 1.12, 10), SKIN, [0.13, -0.27, 0], [0, 0, 0], 1, F), m(G.ball(0.6, 1, 0.98, 1, 14), HAIR, [-0.1, 0.09, 0]), both(k => m(G.ball(0.13, 0.8, 1.5, 0.5, 7), HAIR, [0.17, 0.0, k * 0.51], [0, 0, 0.1], 1, F)), eyes(0.575, 0.0, 0.19), brows(0.59, 0.13, 0.2, INK, 0.05, 0.05), m(G.tube([[0.53, -0.2, -0.12], [0.555, -0.245, 0.02], [0.52, -0.2, 0.17]], 0.028, 0.028, 6, 4), INK, [0, 0, 0], [0, 0, 0], 1, F), m(G.ball(0.065, 1, 0.9, 1.1, 7), 0xffb98a, [0.585, -0.09, 0], [0, 0, 0], 1, F),
      at(grp(m(G.lathe([[0.55, -0.1], [0.62, -0.1], [0.625, 0.1], [0.55, 0.12]], 20), WHITE), lv > 1 ? [m(G.cyl(0.13 + lv * 0.02, 0.13 + lv * 0.02, 0.08, 9), GOLD, [0.63, 0.01, 0], [0, 0, PI / 2], 1, { w: 0.05 }), m(G.cyl(0.08, 0.08, 0.1, 7), lv > 2 ? RED : SASH, [0.645, 0.01, 0], [0, 0, PI / 2], 1, F)] : null, lv > 2 ? both(k => ring(0.625, 0.03, GOLD, k * 0.1, F, 20, 4)) : null), -0.03, 0.27, 0, 0, 0, 0.12), m(G.cyl(0.17, 0.2, 0.12, 9), GOLD, [-0.13, 0.7, 0], [0, 0, 0.15]), m(G.ball(0.235, 1.05, 0.85, 1, 11), HAIR, [-0.16, 0.88, 0]), lv > 2 ? m(G.cyl(0.04, 0.04, 0.85, 6), GOLD, [-0.15, 0.86, 0], [PI / 2, 0, 0], 1, { w: 0.05 }) : null, m(G.ball(0.12, 1, 1, 1.1, 8), WHITE, [-0.67, 0.18, 0])), 0.075); at(head, 0.04, HY, 0); r.add(head);
    // 이마띠 끝 두 가닥
    const TL = [0, 0.85, 1.15, 1.6][lv], tails = [0, 1].map(i => { const q = part(K + 'tail' + i, () => grp(m(sheet((u, v) => { const x = u * TL * (i ? 0.82 : 1); return [-x, 0.12 * sin(x * 4 + i) - (i ? 0.3 : 0.02) * x, (v - 0.5) * 0.12 + 0.05 * sin(x * 5)].map((c, j) => j === 1 ? c - (v - 0.5) * (0.17 + 0.16 * x) : c); }, 8, 2, 0.07), WHITE), lv > 2 ? m(sheet((u, v) => { const x = (0.86 + 0.15 * u) * TL * (i ? 0.82 : 1); return [-x, 0.12 * sin(x * 4 + i) - (i ? 0.3 : 0.02) * x - (v - 0.5) * (0.2 + 0.16 * x), (v - 0.5) * 0.12 + 0.05 * sin(x * 5)]; }, 2, 2, 0.1), GOLD, [0, 0, 0], [0, 0, 0], 1, F) : null), 0.06); at(q, -0.7, 0.18, 0); head.add(q); return q; });
    // 두 팔과 철퇴
    const arms = S2.map(k => { const q = part(K + 'arm' + k, () => bigArm(k, lv), 0.075); at(q, 0, SY, SZ * k); r.add(q); const w = part(K + 'mace', () => mace(lv), 0.075); at(w, ...DH); q.add(w); return [q, w]; });
    // 2단계부터 등에 호피 망토, 3단계는 꼬리까지 달린 커다란 망토
    let cp = null, tl = null; if (lv > 1) { const L = lv === 2 ? 1.3 : 1.65, W = lv === 2 ? 1.3 : 1.95, C = (u, v) => { const q = u * 2 - 1, e = Math.max(0, v); return [-L * 0.78 * Math.pow(e, 1.15) + 0.3 * q * q * (1 - 0.3 * e) + 0.09 * Math.cos(q * 8) * e, -L * 0.92 * v + 0.16 * Math.pow(e, 4) * L + 0.07 * Math.cos(q * 9) * e, -q * (0.62 + (W - 0.62) * Math.pow(e, 0.8))]; };
      cp = part(K + 'cape', () => grp(pelt(C, [[0.12, 0.4, 0.035], [0.32, 0.44, 0.04], [0.52, 0.42, 0.045], [0.72, 0.44, 0.045]], lv > 2 ? GOLD : FUR, 12, 7), at(grp(ruff(0.62, 9, 0.14, 0.28)), 0.05, -0.02, 0, 0, 0, 0.5)), 0.075); at(cp, -0.44, 1.56, 0); r.add(cp);
      if (lv > 2) { tl = part(K + 'ttail', () => { const P = [[0, 0, 0], [-0.4, -0.22, 0], [-0.85, 0.0, 0], [-1.0, 0.5, 0], [-0.75, 0.85, 0]]; return grp(m(G.tube(P, 0.13, 0.13, 14, 8), TIG), [[-0.3, -0.18, 0.9], [-0.72, -0.1, -0.6], [-0.95, 0.28, -1.4]].map(([x, y, a]) => m(G.torus(0.13, 0.035, 9, 4), HAIR, [x, y, 0], [0, PI / 2, a, 'ZYX'], 1, F)), m(G.ball(0.17, 1, 1.2, 1, 8), HAIR, [-0.74, 0.88, 0])); }, 0.07); at(tl, -L * 0.62, -L * 0.6, 0); cp.add(tl); } }

    // ----- 움직임. 줄 = [시각, 방법, 왼팔 각도, 왼 철퇴 각도, 왼팔 벌림, 오른팔 세 값, 몸 돌기, 기울기, 내딛기, 뛰기, 철퇴 늘림, 눌림]
    const RA = [0, -0.32, -0.1, 0.1][lv], RP = [0, -2.9, -2.6, -2.35][lv], RW = [0, 1.0, 1.08, 1.12][lv], RS = [RA, RP, RW, RA, RP, RW], rest = t => [t, 1, ...RS, 0, 0, 0, 0, 1, 1];
    // 쇠뭉치가 땅에 닿는 각도
    const gd = (A, L, Gx, dy = 0) => -Math.acos(cl((R * Gx * 0.85 - dy - (SY * Math.cos(L) + 0.94 * sin(A + L))) / (T * Gx), -0.99, 0.99));
    const G1 = 1.2, d1 = gd(-0.4, -0.3, G1), d2 = gd(-0.38, -0.36, 1.32), X = [-0.5, -2.9, 0.95];
    const ATK = [
      [rest(0), [0.04, 2, 1.85, 0.75, 0.25, ...X, 0.35, 0.2, -0.15, 0.08, 1.12, 1.07], [0.11, 3, -0.5, d1 - 0.1, 0.02, ...X, -0.4, -0.34, 0.45, 0, G1, 0.86], [0.17, 1, -0.38, d1 + 0.05, 0.02, ...X, -0.35, -0.28, 0.42, 0, G1, 0.97], [0.27, 0, -0.4, d1, 0.02, ...X, -0.35, -0.29, 0.42, 0, G1, 0.98], rest(0.48)],
      [rest(0), [0.04, 2, ...X, 0.9, 0.35, 1.7, -0.75, 0.1, 0.02, 0.03, 1.12, 1.04], [0.08, 0, ...X, 1.25, -0.3, 0.85, 0.05, -0.08, 0.3, 0.16, G1, 1.05], [0.125, 3, ...X, -0.5, d1 - 0.1, -0.15, 0.5, -0.34, 0.48, 0, G1, 0.86], [0.18, 1, ...X, -0.38, d1 + 0.05, -0.12, 0.44, -0.28, 0.45, 0, G1, 0.97], [0.27, 0, ...X, -0.4, d1, -0.12, 0.44, -0.29, 0.45, 0, G1, 0.98], rest(0.48)],
      [rest(0), [0.035, 2, -0.6, -2.7, 0.5, -0.6, -2.7, 0.5, 0, -0.08, 0, -0.02, 1, 0.82], [0.12, 2, 1.9, 0.9, 0.3, 1.9, 0.9, 0.3, 0, 0.24, 0.2, 0.75, 1.25, 1.12], [0.2, 3, -0.5, d2 - 0.1, 0.02, -0.5, d2 - 0.1, 0.02, 0, -0.42, 0.6, 0, 1.32, 0.76], [0.27, 1, -0.36, d2 + 0.05, 0.02, -0.36, d2 + 0.05, 0.02, 0, -0.34, 0.56, 0, 1.32, 0.98], [0.4, 0, -0.38, d2, 0.02, -0.38, d2, 0.02, 0, -0.35, 0.55, 0, 1.3, 0.97], rest(0.62)]];
    // 스킬: 0.55초에 내려친다
    const CAST = [rest(0), [0.16, 1, -0.7, -2.6, 0.6, -0.7, -2.6, 0.6, 0, -0.12, -0.1, 0, 1, 0.8], [0.36, 2, 1.95, 1.0, 0.35, 1.95, 1.0, 0.35, 0, 0.28, 0.1, 1.05, 1.25, 1.12], [0.44, 0, 1.9, 0.8, 0.3, 1.9, 0.8, 0.3, 0, 0.2, 0.3, 1.0, 1.3, 1.08], [0.55, 3, -0.5, d2 - 0.1, 0.02, -0.5, d2 - 0.1, 0.02, 0, -0.42, 0.62, 0, 1.36, 0.74], [0.66, 1, -0.36, d2 + 0.05, 0.02, -0.36, d2 + 0.05, 0.02, 0, -0.34, 0.58, 0, 1.32, 1.0], [1.05, 0, -0.38, d2, 0.02, -0.38, d2, 0.02, 0, -0.35, 0.56, 0, 1.3, 0.97], rest(1.35)];
    // 회오리(s.whirl이 0보다 클 때): 두 팔을 옆으로 쭉
    const WH = [0, 1, 0.06, -PI / 2, PI / 2, 0.06, -PI / 2, PI / 2, 0, 0, 0, 0.06, 1.3, 0.97];
    g.userData.muzzle = [1.9 + lv * 0.15, 0.4, 0]; let wk = 0, lt = 0;
    return (t, s) => { const a = common(r, head, HY, t, { ...s, cast: 9 }), c = s.cast ?? 9, h = s.shoot ?? 9, on = c < 1.35, n = (s.n | 0) % 3, mv = s.move || 0, W = s.whirl > 0, dt = cl(t - lt, 0, 0.1); lt = t; wk = W ? Math.min(1, wk + dt * 9 + (dt ? 0 : 1)) : Math.max(0, wk - dt * 5);
      let p = on ? pose(c, CAST) : pose(h, ATK[n]); if (wk) p = p.map((v, i) => i < 2 ? v : v + (WH[i] - v) * wk); const [, , AL, PL, WL, AR, PR, WR, Yw, L, dx, dy, Gx, Q] = p;
      // 쉴 때는 가슴이 보이게 몸을 보는 사람 쪽으로 튼다. 때릴 때는 적을 똑바로 본다
      const fr = (on ? kf(c, [0, 1, 0.16, 0.25, 1.05, 0.25, 1.35, 1]) : kf(h, [0, 1, 0.05, 0.25, n === 2 ? 0.4 : 0.27, 0.25, n === 2 ? 0.62 : 0.48, 1])) * (1 - wk); face(g, head, bo, null, 0.55 - 0.45 * fr, 0); head.rotation.z -= L * 0.45; r.rotation.y = Yw - Math.cos(g.rotation.y) * 0.62 * fr; r.rotation.z += L; r.position.x = dx; r.position.y += dy; r.scale.y *= Q; r.scale.x = r.scale.z = 1 + (1 - Q) * 0.6;
      arms.forEach(([q, w], i) => { const k = i ? 1 : -1, A = i ? AR : AL, P = i ? PR : PL, O = i ? WR : WL, sw = mv * sin(a * 9 + i * PI) * 0.14; q.rotation.set(0, -k * O, A + 0.03 * sin(a * 2.6 + i) + sw); w.rotation.z = P - A - (O > 1.2 ? 0 : L) + 0.04 * sin(a * 2.2 + i) + sw; w.scale.setScalar(Gx); });
      const lag = cl(-L * 0.9 + dy * 0.5, -0.4, 0.7); tails.forEach((q, i) => { q.rotation.z = 0.12 * sin(a * 3 + i * 1.3) + 0.12 - lag * 0.9 - mv * 0.12; q.rotation.y = 0.22 * sin(a * 2.3 + i) + wk * 0.9; q.scale.x = 1 + 0.06 * sin(a * 4.1 + i) + wk * 0.3; });
      if (cp) { cp.rotation.z = 0.05 + 0.06 * sin(a * 2.1) - lag * 0.8 - mv * 0.16 - wk * 0.5; cp.rotation.x = 0.05 * sin(a * 1.6); } if (tl) { tl.rotation.z = 0.16 * sin(a * 2.8) - lag * 0.4; tl.rotation.y = 0.2 * sin(a * 1.9); } }; };
  M.deokA = deok(1); M.deok2 = deok(2); M.deok3 = deok(3);

  // ================= 정문부
  // 제비꼬리 깃발. 깃대에서 +x로 날린다
  const banner = (w, h, trim, col = BLUE) => { const f = (u, v) => { const x = u * (w - 0.3 * w * (1 - Math.abs(2 * v - 1)) * Math.max(0, u)); return [x, -h * v * (1 - 0.06 * u) + 0.12 * sin(x * 4.4) * (0.6 + w * 0.3) - 0.08 * x, (0.1 + 0.04 * w) * sin(x * 4 + 0.6)]; }, E = [...seq(7).map(i => f(i / 6, 0)), ...seq(4).map(i => f(1, (i + 1) / 4)), ...seq(6).map(i => f((5 - i) / 6, 1))]; return grp(m(sheet(f, 12, 6, 0.07), col), trim ? m(G.tube(E, 0.07, 0.07, 26, 4), trim) : null, trim === GOLD && w > 1.5 ? both(k => [[0.21, GOLD, 0.05], [0.115, col, 0.075]].map(([q, c, o]) => m(sheet((u, v) => { const a = u * TAU * k, d = q * (0.02 + 0.98 * v), e = f(0.42 + Math.cos(a) * d * h / w, 0.48 + sin(a) * d); return [e[0], e[1], e[2] + k * o]; }, 12, 1, 0.02), c, [0, 0, 0], [0, 0, 0], 1, F))) : null); };
  const MB = [0, { U: 1.95, w: 1.2, h: 0.86, sp: 1, st: [0.8, 1.1, 0.5], sx: -1.08 }, { U: 2.3, w: 1.65, h: 1.15, sp: 1.3, st: [0.95, 1.3, 0.56], sx: -1.14 }, { U: 2.6, w: 2.1, h: 1.5, sp: 1.6, st: [1.1, 1.45, 0.62], sx: -1.2 }];
  const REST = [0, 0, 0, -0.16, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0];
  const munbu = lv => g => { const r = new THREE.Group(), HY = 1.8, Z = MB[lv], K = 'h6.munbu' + lv + '.', trim = lv > 1 ? GOLD : SKY; g.add(r);
    const V = [[0.73, 0.6], [0.69, 0.78], [0.59, 0.98], [0.62, 1.18], [0.47, 1.41]];
    const bo = part(K + 'body', () => grp(feet(), m(G.lathe(COAT, 20), ROBE), ring(0.77, 0.045, 0xd9cfe0, 0.45, F),
      m(wrap(CP, v => -1.05 - 0.35 * (1 - v), v => 1.05 + 0.35 * (1 - v), 1.36, 0.6, 0.05, 14, 6, 0.08), BLUE), m(wrap(CP, () => PI - 1.15, () => PI + 1.15, 1.36, 0.6, 0.05, 12, 6, 0.08), BLUE), m(wrap(CP, v => 0.02, v => 0.07, 0.92, 0.62, 0.1, 1, 3, 0.02), NAVY, [0, 0, 0], [0, 0, 0], 1, F),
      lv > 1 ? [m(wrap(CP, () => -1.06, () => 1.06, 0.67, 0.6, 0.08, 12, 1, 0.09), GOLD, [0, 0, 0], [0, 0, 0], 1, F), m(wrap(CP, () => PI - 1.16, () => PI + 1.16, 0.67, 0.6, 0.08, 10, 1, 0.09), GOLD, [0, 0, 0], [0, 0, 0], 1, F)] : null,
      both(k => m(G.tube([[0.28, 1.46, k * 0.3], [0.56, 1.24, k * 0.12], [0.64, 1.04, 0]], 0.075, 0.055, 6, 6), WHITE)), both(k => m(G.tube([[-0.3, 1.36, k * 0.42], [0.1, 1.5, k * 0.44], [0.46, 1.28, k * 0.38], [0.5, 1.02, k * 0.42], [0.1, 0.86, k * 0.66], [-0.4, 0.84, k * 0.5]], 0.06, 0.06, 12, 5), ROPE, [0, 0, 0], [0, 0, 0], 1, { w: 0.05 })), sash(SKY, 0.96, 0.6),
      lv > 1 ? both(k => at(grp(m(G.cyl(0.36, 0.45, 0.2, 10), lv > 2 ? GOLD : BLUE, [0, -0.1, 0]), m(G.dome(0.36, 0.8, 10), lv > 2 ? GOLD : BLUE), ring(0.44, 0.055, lv > 2 ? PALE : GOLD, -0.2, {}, 14, 4), lv > 2 ? seq(6).map(i => stud([Math.cos(i * PI / 3) * 0.42, -0.1, Math.sin(i * PI / 3) * 0.42], 0.07, BLUE)) : null), 0, 1.28, k * 0.5, k * 0.45, 0, 0)) : null), 0.075); r.add(bo);
    const ar = part(K + 'armR', () => grp(arm([[0, 0, 0], [0.0, -0.3, 0.26], [0.26, -0.44, 0.2]], ROBE, trim, { r: 0.3 })), 0.075); at(ar, 0, 1.2, 0.46); r.add(ar);
    // 유건: 이마를 두르는 띠와 뒤로 젖힌 네모난 윗부분
    const head = part(K + 'head', () => grp(skull(0.57), m(G.ball(0.585, 1, 0.95, 1, 14), HAIR, [-0.1, 0.06, 0]), both(k => m(G.ball(0.12, 0.8, 1.7, 0.5, 7), HAIR, [0.16, -0.05, k * 0.51], [0, 0, 0.1], 1, F)), eyes(0.575, -0.01, 0.19), brows(0.59, 0.14, 0.2, INK, 0.045, 0.05), m(G.ball(0.065, 1, 0.9, 1.1, 7), 0xffb98a, [0.585, -0.09, 0], [0, 0, 0], 1, F),
      both(k => m(G.tube([[0.57, -0.17, k * 0.02], [0.54, -0.18, k * 0.13], [0.46, -0.3, k * 0.21], [0.44, -0.4, k * 0.14]], 0.05, 0.04, 6, 5), HAIR, [0, 0, 0], [0, 0, 0], 1, F)), m(G.tube([[0.44, -0.36, 0], [0.55, -0.48, 0], [0.58, -0.72, 0]], 0.16, 0.03, 6, 7), HAIR, [0, 0, 0], [0, 0, 0], 1, { w: 0.05 }),
      at(grp(m(G.lathe([[0, -0.1], [0.6, -0.1], [0.645, -0.06], [0.64, 0.16], [0.6, 0.2], [0, 0.2]], 20), BLACK), m(faceted(new THREE.CylinderGeometry(0.62, 0.7, 0.46, 4).rotateY(PI / 4)), BLACK, [-0.06, 0.37, 0], [0, 0, 0.1]), m(G.ext([[0.1, 0], [0.18, 0.5], [-0.18, 0.56], [-0.5, 0.32], [-0.34, -0.1]], 0.62, 0.02), 0x454b6a, [-0.42, 0.14, 0]), m(bx(0.03, 0.4, 0.05), 0x5a628a, [0.42, 0.38, 0], [0, 0, 0.17], 1, F), ring(0.645, 0.03, lv > 1 ? GOLD : 0x5a628a, 0.17, F, 20, 4), lv > 1 ? [ring(0.65, 0.035, GOLD, -0.07, {}, 20, 4), m(G.cyl(0.13 + lv * 0.015, 0.13 + lv * 0.015, 0.08, 9), GOLD, [0.65, 0.05, 0], [0, 0, PI / 2]), m(G.cyl(0.075, 0.075, 0.1, 7), lv > 2 ? RED : BLUE, [0.665, 0.05, 0], [0, 0, PI / 2], 1, F)] : null), -0.04, 0.34, 0, 0, 0, 0.16)), 0.075); at(head, 0.02, HY, 0); r.add(head);
    // 등에 진 비석과 밧줄
    const [sw, sh, sd] = Z.st, bk = part(K + 'back', () => grp(at(stone(sw, sh, sd, lv, false), 0, 0, 0, 0, -PI / 2, 0), [0.24, 0.66].flatMap(v => [0, 0.1].map(q => m(G.box(sd + 0.14, 0.1, sw + 0.14, 0.045), q ? ROPE : ROPE2, [0, sh * v + q, 0], [0, 0, 0], 1, { w: 0.045 }))), both(k => m(G.box(0.1, sh * 0.95, 0.1, 0.03), WOOD, [sd / 2 + 0.09, sh * 0.5, k * sw * 0.32])), both(k => m(G.box(0.62, 0.1, 0.1, 0.03), WOOD, [0.1, 0.0, k * sw * 0.32]))), 0.075); at(bk, Z.sx, 0.52, 0, 0, 0, 0.07); r.add(bk);
    // 3단계: 등짐 양옆의 작은 깃발. 2단계부터 뒤로 흐르는 긴 옷자락
    const fs = lv > 2 ? S2.map(k => { const p = part(K + 'sidepole', () => grp(rod([0, 0, 0], [0, 2.15, 0], 0.06, 0.05, 0x9c4a2a, 6), m(G.cone(0.11, 0.32, 6), GOLD, [0, 2.26, 0])), 0.065); at(p, Z.sx + 0.05, 0.85, k * 0.62, k * 0.34, 0, 0.28); r.add(p); const f = part(K + 'sideflag', () => grp(banner(1.0, 0.72, GOLD)), 0.065); at(f, 0, 2.05, 0, 0, PI, 0); p.add(f); return f; }) : [];
    const cw = [0, 0, 0.85, 1.2][lv], cp = lv > 1 ? part(K + 'cape', () => { const S = (u, v) => { const q = u * 2 - 1, e = Math.max(0, v); return [-0.95 * cw * e + 0.42 * q * q * (1 - e * 0.3) + 0.07 * Math.cos(q * 9) * e, -0.62 * Math.pow(e, 0.7) + 0.1 * e * e * cw + 0.07 * Math.cos(q * 8) * e, -q * (0.6 + 0.42 * cw * Math.pow(e, 0.7))]; }; return grp(m(sheet(S, 12, 6, 0.08), BLUE), m(sheet((u, v) => S(u, 0.88 + 0.14 * v), 12, 1, 0.13), GOLD, [0, 0, 0], [0, 0, 0], 1, F)); }, 0.075) : null; if (cp) { at(cp, -0.52, 0.9, 0); r.add(cp); }
    // 깃발 창
    const P = [[0, 0, 0], [0.32, -0.26, -0.12], [0.76, -0.24, -0.1]], H = hand(P), U = Z.U, pr = [0, 0.078, 0.09, 0.105][lv];
    const al = part(K + 'armL', () => grp(arm(P, ROBE, trim, { r: 0.3 })), 0.075); at(al, 0, 1.2, -0.46); r.add(al);
    const po = part(K + 'pole', () => grp(rod([0, -0.94, 0], [0, U, 0], pr, pr, lv > 2 ? 0x9c4a2a : WOOD), m(G.cyl(pr + 0.05, pr + 0.05, 0.2, 9), GOLD, [0, -0.86, 0]), [U - 0.02, U - 0.22, U - Z.h - 0.24, ...(lv > 1 ? [0.45] : []), ...(lv > 2 ? [-0.5] : [])].map(y => m(G.cyl(pr + 0.055, pr + 0.055, 0.11, 9), GOLD, [0, y, 0])), at(grp(m(faceted(G.lathe([[0.07, 0], [0.1, 0.08], [0.2, 0.26], [0.16, 0.46], [0, 0.82]], 4)), 0xf2f6ff, [0, 0, 0], [0, PI / 4, 0], [1, 1, 1]), lv > 1 ? both(k => m(G.tube([[0, 0.02, 0], [0.24 * k, 0.05, 0], [0.33 * k, 0.26, 0], [0.24 * k, 0.42, 0]], 0.065, 0.02, 7, 5), GOLD)) : null), 0, U, 0, 0, 0, 0, Z.sp), lv > 1 ? m(G.cone(0.2, 0.42, 8), lv > 2 ? RED : BLUE, [0, U - 0.36, 0], [0, 0, 0], 1) : null), 0.07); at(po, ...H); al.add(po);
    const fg = part(K + 'flag', () => banner(Z.w, Z.h, lv > 1 ? GOLD : 0), 0.08); at(fg, 0.05, U - 0.22, 0); po.add(fg);

    // ----- 움직임. 줄 = [시각, 방법, 팔 각도, 창 각도, 팔 벌림, 팔 안쪽, 몸 돌기, 기울기, 내딛기, 뛰기, 창 늘림, 깃발 접힘, 눌림, 창 밀기]
    const rest = (t, spin = 0) => { const q = [...REST]; q[0] = t; q[1] = 1; q[6] = spin; return q; }, HP = -PI / 2;
    const ATK = [
      // 찌르기: 뒤로 당겼다가 곧게
      [REST, [0.045, 2, -0.1, HP + 0.12, 0, 0.1, -0.55, 0.12, -0.3, -0.02, 1, -0.9, 0.94, -0.9], [0.1, 3, 0.1, HP + 0.02, 0, 0.35, 0.4, -0.22, 0.55, 0, 1.18, -1.35, 0.94, 0.55], [0.18, 1, 0.08, HP + 0.04, 0, 0.32, 0.36, -0.2, 0.52, 0, 1.14, -1.2, 0.97, 0.45], [0.27, 0, 0.08, HP + 0.04, 0, 0.32, 0.35, -0.2, 0.5, 0, 1.12, -1.05, 0.98, 0.42], rest(0.46)],
      // 아래에서 위로 찔러 올리기
      [REST, [0.045, 2, -0.5, HP - 0.3, 0.1, 0.1, -0.4, -0.14, 0, -0.05, 1, -0.6, 0.86, -0.7], [0.105, 3, 0.75, HP + 0.62, -0.1, 0.3, 0.3, 0.04, 0.45, 0.2, 1.2, -1.3, 1.08, 0.5], [0.18, 1, 0.65, HP + 0.55, -0.1, 0.28, 0.26, 0.02, 0.44, 0.05, 1.15, -1.1, 1.03, 0.4], [0.27, 0, 0.65, HP + 0.55, -0.1, 0.28, 0.25, 0.02, 0.42, 0, 1.13, -1.0, 1.01, 0.36], rest(0.46)],
      // 크게 한 바퀴 휘두르기
      [REST, [0.04, 2, 0.3, HP + 0.5, 0, 0.3, -0.9, 0.06, 0, 0.05, 1.05, -0.3, 0.94, 0], [0.14, 0, 0.1, HP + 0.12, 0, 0.35, 3.9, -0.1, 0.15, 0.22, 1.22, -0.35, 1, 0.3], [0.23, 2, 0.02, HP + 0.05, 0, 0.35, TAU + 0.35, -0.16, 0.32, 0, 1.25, -0.4, 0.9, 0.4], [0.32, 1, 0.04, HP + 0.08, 0, 0.35, TAU + 0.1, -0.13, 0.3, 0, 1.2, -0.7, 0.96, 0.35], [0.42, 0, 0.04, HP + 0.1, 0, 0.35, TAU + 0.05, -0.12, 0.28, 0, 1.18, -0.8, 0.98, 0.3], rest(0.64, TAU)]];
    // 스킬: 깃발을 높이 들어 흔들다가 0.8초에 창 자루로 땅을 쿵
    const CAST = [REST, [0.14, 1, -0.35, -0.5, 0.05, 0.2, 0.2, -0.1, 0, 0, 1, 0, 0.86, -0.1], [0.34, 2, 1.35, 0.12, -0.1, 0.25, 0, 0.08, 0, 0.16, 1.22, 0.1, 1.1, 0.3], [0.52, 1, 1.42, -0.2, -0.1, 0.25, 0.1, 0.05, 0.05, 0.05, 1.24, 0.1, 1.05, 0.35], [0.68, 1, 1.45, 0.16, -0.1, 0.25, -0.05, 0.1, 0, 0.14, 1.24, 0.1, 1.09, 0.4], [0.8, 3, 0.15, -0.1, 0, 0.3, 0, -0.1, 0.2, 0, 1.12, 0.15, 0.82, -0.02], [0.92, 1, 0.12, -0.06, 0, 0.3, 0, -0.04, 0.16, 0, 1.12, 0.05, 1.02, 0], [1.25, 0, 0.12, -0.08, 0, 0.3, 0, -0.04, 0.14, 0, 1.1, 0.05, 1, 0], rest(1.5)];
    g.userData.muzzle = [0, [3.9, 1.2, 0], [4.4, 1.25, 0], [4.9, 1.3, 0]][lv];
    return (t, s) => { const c = s.cast ?? 9, h = s.shoot ?? 9, on = c < 1.5, n = (s.n | 0) % 3, a = common(r, head, HY, t, { ...s, cast: 9 }), p = on ? pose(c, CAST) : pose(h, ATK[n]), mv = s.move || 0, [, , A, Pq, X, W, Yw, L, dx, dy, Gx, Fz, Q, Sl] = p; const fr = on ? kf(c, [0, 1, 0.14, 0.6, 1.25, 0.6, 1.5, 1]) : kf(h, [0, 1, 0.05, 0, n === 2 ? 0.42 : 0.27, 0, n === 2 ? 0.64 : 0.46, 1]); face(g, head, bo, null, 0.6 - 0.3 * fr, 0.2);
      r.rotation.y = Yw - Math.cos(g.rotation.y) * 0.4 * fr; r.rotation.z += L; r.position.x = dx; r.position.y += dy; r.scale.y *= Q; r.scale.x = r.scale.z = 1 + (1 - Q) * 0.6; head.rotation.z -= L * 0.5; if (Math.abs(Yw) < 1) head.rotation.y -= Yw * 0.6;
      al.rotation.set(X, 0.22 * (Math.cos(g.rotation.y) - 1) + W, 0.02 * sin(a * 2.6) + A); const z = Pq - A - L + 0.015 * sin(a * 2.6); po.rotation.z = z; po.scale.set(1 + (Gx - 1) * 0.6, Gx, 1 + (Gx - 1) * 0.6); po.position.set(H[0] - sin(z) * Sl, H[1] + Math.cos(z) * Sl, H[2]);
      const sp = !on && n === 2 ? kf(h, [0, 0, 0.05, 1, 0.14, 0.9, 0.2, 0.1, 0.45, 0]) : 0, wv = on ? kf(c, [0, 0, 0.3, 1, 0.7, 1, 1.2, 0]) : 0;
      fg.rotation.y = 0.2 * sin(a * 3.1) - sp * 1.15 + wv * 0.35 * sin(c * 24); fg.rotation.z = 0.05 * sin(a * 2.3) + Fz; fg.scale.x = 1 + 0.05 * sin(a * 4.3) + (Gx - 1) * 0.5 + wv * 0.12; fg.scale.z = 1 + 0.4 * sin(a * 5.2) + wv * 0.8;
      ar.rotation.z = 0.04 * sin(a * 2.6) + (on ? wv * 0.6 : -A * 0.2); ar.rotation.x = -sp * 0.6; bk.rotation.z = 0.07 + 0.012 * sin(a * 2.6) - mv * 0.05 * sin(a * 9 + 0.6); if (cp) { cp.rotation.z = 0.04 * sin(a * 2) + L * 0.8 - mv * 0.15 - sp * 0.4; cp.rotation.x = 0.05 * sin(a * 1.6); }
      fs.forEach((f, i) => { f.rotation.y = PI + 0.25 * sin(a * 3 + i * 1.4) + sp * 0.6; f.rotation.z = 0.06 * sin(a * 2.4 + i); }); }; };
  M.munbuA = munbu(1); M.munbu2 = munbu(2); M.munbu3 = munbu(3);

  // ================= 의병. 여럿이 한꺼번에 나오므로 조각을 적게 쓴다. 얼굴과 키는 보병과 같다
  const BAM = 0xa9c94e, BAM2 = 0x7f9a35, UW = 0xfff6e6, USK = 0xffd9b0;
  const uarm = (a, b, c) => [m(G.tube([a, b, c], 0.15, 0.17, 4, 6), UW), m(G.ball(0.2, 1, 1, 1, 7), USK, c)];
  // 죽창과 쇠스랑. 손잡이 가운데가 원점, 끝이 +y
  const bamboo = lv => [m(G.cyl(0.085, 0.1, 2.5, 6), BAM, [0, 0.35, 0]), [-0.55, 0.25, 1.05].map(y => m(pipe(0.115, 0.07, 6), BAM2, [0, y, 0], [0, 0, 0], 1, F)), m(G.cone(0.1, 0.55, 6), lv > 2 ? PALE : 0xf0f4c0, [0, 1.85, 0]), lv > 1 ? m(G.cyl(0.13, 0.13, 0.16, 7), lv > 2 ? GOLD : BLUE, [0, 1.5, 0]) : null];
  const fork = lv => [m(G.cyl(0.075, 0.085, 2.3, 6), WOOD, [0, 0.25, 0]), m(G.cyl(0.12, 0.12, 0.18, 7), lv > 2 ? GOLD : IRON, [0, 1.36, 0]), m(G.box(0.12, 0.13, 0.78, 0.03), lv > 2 ? GOLD : IRON, [0, 1.48, 0]), [-0.33, 0, 0.33].map(z => m(G.cone(0.085, 0.62, 5), 0xdfe8f4, [0, 1.82, z]))];
  const uib = lv => () => { const g = new THREE.Group(), rig = new THREE.Group(), N = 'h6.uib' + lv, UC = [[0, 0.52], [0.56, 0.52], [0.6, 0.58], [0.46, 0.9], [0.46, 1.08], [0.32, 1.32], [0, 1.36]], UP = UC.slice(1, 6); g.add(rig);
    const body = part(N + '.body', () => grp(both(k => [m(G.ball(0.21, 1.45, 0.62, 1.05, 8), ROPE2, [0.09, 0.11, 0.3 * k]), m(G.ball(0.29, 1, 0.95, 0.95, 8), UW, [0.0, 0.42, 0.27 * k]), m(pipe(0.215, 0.09, 8), BLUE, [0.02, 0.24, 0.28 * k], [0, 0, 0], 1, F)]), m(G.lathe(UC, 12), UW), m(G.cyl(0.485, 0.5, 0.13, 12), lv > 2 ? GOLD : BLUE, [0, 0.88, 0]), m(G.tube([[0.2, 1.36, 0.24], [0.44, 1.16, 0.04], [0.46, 0.98, -0.12]], 0.05, 0.05, 4, 4), 0x7aa0e8, [0, 0, 0], [0, 0, 0], 1, F),
      lv > 1 ? [m(wrap(UP, () => 0.42, () => TAU - 0.42, 1.28, 0.62, 0.045, 14, 4, 0.06), lv > 2 ? BLUE : 0x4f86e8), lv > 2 ? m(wrap(UP, () => 0.42, () => TAU - 0.42, 0.7, 0.61, 0.08, 12, 1, 0.06), GOLD, [0, 0, 0], [0, 0, 0], 1, F) : null] : null), 0.065);
    const hd = part(N + '.head', () => at(grp(m(G.ball(0.5, 1, 0.92, 1.02, 12), USK), m(G.ball(0.535, 1, 0.94, 1, 10), HAIR, [-0.12, 0.08, 0]), m(G.ball(0.17, 1, 0.95, 1, 7), HAIR, [-0.14, 0.64, 0]), m(G.lathe([[0.5, -0.08], [0.56, -0.08], [0.56, 0.09], [0.5, 0.1]], 14), BLUE, [-0.02, 0.25, 0], [0, 0, 0.12]), both(k => [m(G.ball(0.1, 0.8, 1, 0.7, 6), USK, [0.04, -0.06, 0.5 * k]), m(G.ball(0.09, 0.5, 1.45, 1, 7), INK, [0.475, -0.04, 0.19 * k], [0, 0, 0], 1, F), m(bx(0.05, 0.055, 0.19), INK, [0.485, 0.13, 0.2 * k], [-0.32 * k, 0, 0], 1, F)]), m(bx(0.04, 0.06, 0.16), 0x9c3a34, [0.465, -0.22, 0], [0, 0, 0], 1, F),
      both(k => m(G.ext([[0, 0.07], [-0.42, 0.16], [-0.34, 0.02], [-0.44, -0.1], [0, -0.06]], 0.05), BLUE, [-0.5, 0.2 - (k > 0 ? 0.06 : 0), 0.04 * k], [0, 0.45 * k, 0.35 * k], 1, { w: 0.05 })), lv > 2 ? m(G.cyl(0.12, 0.12, 0.07, 8), GOLD, [0.55, 0.32, 0], [0, 0, PI / 2 + 0.12], 1, { w: 0.045 }) : null), 0.02, 0.42, 0), 0.065);
    // 든 것은 seed로 고른다: 죽창 또는 쇠스랑. 세워 든 모양과 내지른 모양을 미리 굽는다
    const geo = (w, k) => part(N + '.w' + w + k, () => { const W = grp((w ? fork : bamboo)(lv)); return k ? grp(at(W, 0.15, 0, 0, 0, 0, -1.5), uarm([-0.62, 0.08, -0.06], [-0.3, -0.12, -0.18], [0.12, 0, 0]), uarm([-0.62, 0.08, 0.6], [-0.6, -0.16, 0.42], [-0.34, 0, 0.03])) : grp(W, uarm([-0.5, 0.14, -0.72], [-0.2, -0.2, -0.6], [0, -0.28, -0.04]), uarm([-0.5, 0.14, 0.02], [-0.24, -0.02, 0.16], [0, 0.06, 0])); }, 0.06).geometry;
    const GE = [0, 1].map(w => [geo(w, 0), geo(w, 1)]), sp = new THREE.Mesh(GE[0][0], TK.mats.base); sp.castShadow = true; rig.add(body, hd, sp);
    const fl = lv > 2 ? part(N + '.flag', () => grp(rod([0, 0, 0], [0, 1.95, 0], 0.045, 0.045, WOOD2, 5), m(G.cone(0.09, 0.24, 5), GOLD, [0, 2.05, 0]), at(banner(0.8, 0.6, GOLD), 0, 1.88, 0, 0, PI, 0)), 0.055) : null; if (fl) { at(fl, -0.46, 0.9, 0.1); rig.add(fl); }
    g.userData.muzzle = [2.0, 1.1, -0.2];
    g.userData.anim = (t, s) => { const h = s.shoot ?? 9, sd = (s.seed || 0) * 1.7, b = t * 2.6 + sd, mv = s.move || 0, w = t * 9 + sd, n = (s.n | 0) % 3, bn = s.born ?? 9, wp = GE[Math.abs(Math.floor((s.seed || 0) * 1.31)) % 2], st = h < 0.4 ? sin(Math.min(1, h / 0.1) * PI / 2) * (1 - kf(h, [0, 0, 0.16, 0, 0.4, 1])) : 0, su = s.stun ? 1 : 0;
      sp.geometry = wp[st > 0.1 ? 1 : 0]; const q0 = -Math.cos(g.rotation.y), yw = q0 * (st > 0.1 ? 0.1 : 0.4); hd.rotation.set(0, 0.3 * q0, sin(b) * 0.03 - st * 0.1); hd.position.set(0, 1.34 + sin(b - 0.6) * 0.015, 0);
      rig.rotation.set(sin(w) * 0.1 * mv, yw, -0.2 * st); rig.position.set(0.36 * st, Math.abs(sin(w)) * 0.17 * mv + (h < 0.16 ? sin(h / 0.16 * PI) * 0.14 : 0), 0); rig.scale.set(1, (1 + sin(b) * 0.016) * kf(bn, [0, 0.7, 0.12, 1.12, 0.24, 1]), 1);
      if (st > 0.1) { sp.position.set(0.05 + st * 0.75, 1.06 + 0.08 * st, -0.32); sp.rotation.z = [0, 0.32, -0.12][n] * st + 0.16 * st; } else { sp.position.set(0.52, 1.0 + sin(b) * 0.02, 0.38); sp.rotation.z = -0.16 - 0.05 * sin(b) - mv * 0.12; }
      if (fl) { fl.rotation.set(0, sin(t * 3 + sd) * 0.22, 0.2 + 0.03 * sin(b) + 0.14 * st); }
      if (su) { const q = t * 7 + sd; rig.rotation.x += sin(q) * 0.13; rig.rotation.z += Math.cos(q) * 0.08; hd.rotation.x += Math.cos(q) * 0.22; hd.rotation.z += sin(q) * 0.16; } };
    g.userData.anim(0, {}); return g; };

  // ---------- 등록
  const oldH = M3_HEROES.build, oldU = M3_UNITS.build, FN = { stele: stele(1), stele2: stele(2), stele3: stele(3), uibyeong: uib(1), uibyeong2: uib(2), uibyeong3: uib(3) };
  Object.assign(M3_HEROES.size, { deokA: 2.9, deok2: 3.2, deok3: 3.6, munbuA: 2.9, munbu2: 3.3, munbu3: 3.8 }); Object.assign(M3_UNITS.size, { stele: 2.4, stele2: 2.6, stele3: 2.9, uibyeong: 2.4, uibyeong2: 2.7, uibyeong3: 2.9 });
  M3_HEROES.build = id => { if (!M[id]) return oldH(id); const g = new THREE.Group(); g.userData.anim = M[id](g); g.userData.anim(0, { move: 0, shoot: 9, stun: 0, seed: 0, cast: 9, n: 0 }); return g; };
  M3_UNITS.build = id => FN[id] ? FN[id]() : oldU(id);
})();
