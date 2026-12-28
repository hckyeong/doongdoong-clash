// 맞붙기 장수 둘(권율, 사명대사)의 강화 1·2·3단계와 목책 세 단계. 앞은 +x, 오른손 쪽은 +z. 원점은 발밑 가운데.
// 크게 휘두르는 기본 공격 세 가지(s.n = 0, 1, 2)와 스킬 자세(s.cast)가 들어 있다. 목책만은 적 쪽이 -x다.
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
  const studs = (P, rows, off = 0.01) => rows.flatMap(([y, n, gap = 0.5, ph = 0]) => Array.from({ length: n }, (_, i) => { const a = gap + (2 * PI - 2 * gap) * (i + ph) / (n - 1 + ph * 2), r = prof(P, y) + off; return stud([Math.cos(a) * r, y, Math.sin(a) * r]); }));

  // ---------- 사람 조각
  const feet = (pants = CREAM, z = 0.38) => [-1, 1].flatMap(s => [m(G.cyl(0.25, 0.25, 0.3, 9), pants, [0.03, 0.38, z * s]), m(G.dome(0.27, 0.82, 10), BOOT, [0.14, 0.06, z * s], [0, -0.22 * s, 0], [1.5, 1, 1.08]), m(G.cyl(0.275, 0.275, 0.05, 10), CREAM, [0.14, 0.035, z * s], [0, -0.22 * s, 0], [1.5, 1, 1.08], { w: 0.05 })]);
  const COAT = [[0, 0.42], [0.76, 0.42], [0.78, 0.47], [0.65, 0.8], [0.55, 0.98], [0.58, 1.18], [0.4, 1.42], [0, 1.45]], CP = COAT.slice(1, 7);
  const eyes = (R, y = 0.03, dz = 0.2, wink = 0, s = 1) => [-1, 1].map(k => { const x = Math.sqrt(R * R - y * y - dz * dz); return k === wink ? m(G.tube([[x - 0.02, y - 0.04, k * (dz - 0.11)], [x + 0.03, y + 0.06, k * dz], [x - 0.05, y - 0.04, k * (dz + 0.11)]], 0.035, 0.035, 6, 5), INK, [0, 0, 0], [0, 0, 0], 1, F) : m(G.ball(0.082 * s, 0.5, 1.5, 1, 10), INK, [x, y, k * dz], [0, -k * 0.35, 0], 1, F); });
  const brows = (R, y, dz, c = INK, r = 0.035, slope = 0.06) => [-1, 1].map(k => { const f = (z, h) => [Math.sqrt(R * R - h * h - z * z) + 0.015, h, k * z]; return m(G.tube([f(dz - 0.1, y - slope), f(dz, y), f(dz + 0.12, y + slope * 0.7)], r, r, 5, 5), c, [0, 0, 0], [0, 0, 0], 1, F); });
  const skull = (R, ears = 1) => [glow(G.ball(R, 1, 0.95, 1, 16), SKIN), ears ? [-1, 1].map(k => m(G.ball(0.13, 0.8, 1, 0.6, 8), SKIN, [0, -0.06, k * R], [0, 0, 0], 1)) : null];
  // 소매와 손. pts는 어깨(0,0,0)에서 손목까지
  const arm = (pts, c, trim = CREAM, o = {}) => { const e = pts[pts.length - 1], d = pts[pts.length - 2], l = dist(d, e), k = q => e.map((v, i) => v + (v - d[i]) / l * q), r = o.r ?? 0.27; return [m(G.tube(pts, o.r0 ?? 0.23, r, 7, 10), c), trim != null ? rod(k(-0.03), k(0.1), r + 0.045, r + 0.035, trim, 12) : null, glow(G.ball(o.hand ?? 0.215, 1, 1, 1, 10), SKIN, k(0.22), [0, 0, 0], 1)]; };
  const hand = (pts, q = 0.22) => { const e = pts[pts.length - 1], d = pts[pts.length - 2], l = dist(d, e); return e.map((v, i) => v + (v - d[i]) / l * q); };
  const sash = (c, y = 0.94, R = 0.57) => [m(G.cyl(R + 0.03, R + 0.05, 0.17, 18), c, [0, y, 0]), m(G.ball(0.13, 0.8, 0.9, 1.1, 8), c, [R + 0.06, y, 0]), ...[-1, 1].map(k => m(G.ext([[-0.07, 0], [0.07, 0], [0.11, -0.38], [-0.06, -0.41]], 0.05), c, [R + 0.12, y - 0.04, k * 0.07], [0, PI / 2, 0.24], 1, { w: 0.05 })), ...[-1, 1].map(k => m(G.ball(0.14, 0.45, 0.65, 1.2, 8), c, [R + 0.09, y + 0.05, k * 0.17], [k * 0.4, 0, 0], 1, { w: 0.05 }))];

  // 두정갑 몸통(이순신, 권율)
  const armorBody = lv => [feet(), m(G.lathe(COAT, 18), NAVY), lv === 3 ? null : ring(0.765, 0.07, CREAM, 0.46),
    m(wrap(CP, v => -0.05 - 0.2 * v, v => 0.05 + 0.2 * v, 0.9, 0.48, 0.0, 3, 3, 0.05), NAVY2, [0, 0, 0], [0, 0, 0], 1, F),
    ...[-1, 1].map(k => m(G.tube([[0.61, 0.88, k * 0.03], [0.71, 0.62, k * 0.12], [0.78, 0.46, k * 0.2]], 0.05, 0.06, 6, 6), CREAM, [0, 0, 0], [0, 0, 0], 1, F)),
    ...[-1, 1].map(k => m(G.tube([[0.36, 1.42, k * 0.3], [0.55, 1.2, k * 0.13], [0.6, 1.02, 0]], 0.06, 0.05, 6, 6), CREAM, [0, 0, 0], [0, 0, 0], 1, F)),
    studs(CP, lv === 3 ? [[0.76, 7, 0.55]] : [[0.6, 8, 0.48], [0.78, 7, 0.55], [1.14, 8, 0.55]])];
  // 투구. 뒤로 살짝 젖힌다
  const helm = lv => { const gu = (u, v) => { const a = 1.2 + (2 * PI - 2.4) * u, r = 0.62 + 0.17 * Math.pow(Math.max(0, v), 1.3); return [Math.cos(a) * r, 0.12 - 0.56 * v - 0.06 * Math.cos(a) * v, Math.sin(a) * r]; }, edge = [], N = 10; edge.push(gu(0, 0.1), gu(0, 0.55)); for (let i = 0; i <= N; i++) edge.push(gu(i / N, 1)); edge.push(gu(1, 0.55), gu(1, 0.1));
    const D = [[0.66, 0], [0.655, 0.16], [0.6, 0.33], [0.47, 0.5], [0.27, 0.63], [0.12, 0.68]];
    return at(grp(m(sheet(gu, 12, 2, 0.08), NAVY), m(G.tube(edge, 0.062, 0.062, 18, 5), CREAM), m(G.lathe([[0, 0], ...D, [0, 0.69]], 16), lv === 3 ? GOLD : NAVY, [0, 0.12, 0], [0, 0, 0], lv === 3 ? [1.05, 1, 1.05] : 1), ring(0.665, 0.085, lv === 3 ? 0xfff0b0 : CREAM, 0.13, {}, 18, 5),
      [[0.17, 10, 0], [0.42, 7, 0.5]].flatMap(([y, n, ph]) => Array.from({ length: n }, (_, i) => { const a = (i + ph) / n * 2 * PI, r = prof(D, y); return stud([Math.cos(a) * r * (lv === 3 ? 1.05 : 1), y + 0.13, Math.sin(a) * r * (lv === 3 ? 1.05 : 1)], 0.066, lv === 3 ? NAVY2 : GOLD); })),
      [[0.4, 7, 0.12], [0.74, 8, 0.04]].flatMap(([v, n, e]) => Array.from({ length: n }, (_, i) => stud(gu(e + (1 - 2 * e) * i / (n - 1), v).map((q, j) => j === 1 ? q : q * 1.05), 0.066))),
      m(G.lathe([[0, 0], [0.24, 0], [0.24, 0.07], [0.13, 0.1], [0.19, 0.16], [0.19, 0.2], [0.1, 0.23], [0, 0.23]], 12), GOLD, [0, 0.74, 0]), m(G.ball(0.13, 1, 1.05, 1, 10), GOLD, [0, 1.05, 0])), -0.05, 0.1, 0, 0, 0, 0.24); };
  // 투구 술: 꼭대기에서 뒤로 넘어가 굵게 떨어진다
  const plume = c => () => grp(m(G.tube([[0.02, 0, 0], [-0.22, 0.12, 0], [-0.52, 0, 0], [-0.74, -0.3, 0], [-0.8, -0.55, 0]], 0.06, 0.25, 12, 8), c), m(G.tube([[-0.7, -0.3, 0], [-0.86, -0.6, 0.08], [-1.08, -0.78, 0.12]], 0.2, 0.03, 7, 7), c), m(G.tube([[-0.74, -0.4, 0], [-0.8, -0.7, -0.05], [-0.88, -1.0, -0.03]], 0.2, 0.03, 7, 7), c), m(G.tube([[-0.68, -0.35, 0], [-0.62, -0.6, 0.1], [-0.6, -0.86, 0.06]], 0.18, 0.03, 7, 7), c));

  // ---------- 움직임 도구. 표는 [시각, 값, 시각, 값, ...]
  const kf = (c, K) => { if (!(c >= 0) || c >= K[K.length - 2]) return K[K.length - 1]; for (let i = 2; i < K.length; i += 2) if (c < K[i]) { let k = (c - K[i - 2]) / (K[i] - K[i - 2]); k = Math.max(0, k); k = k * k * (3 - 2 * k); return K[i - 1] + (K[i + 1] - K[i - 1]) * k; } return 0; };
  const HOP = [0, 0, 0.12, -0.05, 0.28, 0.16, 0.42, 0, 1.2, 0], sin = Math.sin;
  // 모두 같은 숨쉬기, 어질어질, 걷기. root는 안쪽 묶음
  // 게임이 준 좌우 방향(rotation.y)을 보고 얼굴과 몸을 늘 보는 사람 쪽으로 조금 돌린다
  const face = (g, head, body, pl, k = 0.6, b = 0.35) => { const q = -Math.cos(g.rotation.y); head.rotation.y = q * k; if (pl) pl.rotation.y = -q * 0.75; if (body) body.rotation.y = q * b; };
  const common = (root, head, hy, t, s) => { const a = t + (s.seed || 0) * 1.7, mv = s.move || 0, st = s.stun || 0; root.scale.y = 1 + 0.018 * sin(a * 2.6); root.position.y = mv * Math.abs(sin(a * 9)) * 0.16 + kf(s.cast ?? 9, HOP); root.rotation.x = st * sin(a * 7) * 0.12 + mv * sin(a * 9) * 0.05; root.rotation.z = st * sin(a * 5) * 0.08; head.position.y = hy + 0.022 * sin(a * 2.6 - 0.7); head.rotation.z = 0.025 * sin(a * 2.6 - 0.4) + st * sin(a * 9) * 0.12; head.rotation.x = st * sin(a * 6) * 0.25; return a; };

  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), TAU = PI * 2, FIRE = 0xff7a1f, YEL = 0xffd84a, DGOLD = 0xe0951a, IRON = 0x9aa3b8, DARK = 0x5a3220;
  const GR = 0xa3a7bd, GR2 = 0x7f84a0, KA = 0xe03a3e, STRAW = 0xf6c868, ST2 = 0xc98f37, ICE = 0x4fc4ff, ICE2 = 0xa8ecff, BEAD = 0x9a5228;
  // 자세 표. 한 줄 = [시각, 가는 방법(0 고르게, 1 부드럽게, 2 확 가서 멈춤, 3 점점 빠르게), 팔 각도 A, 자루가 선 각도 P(0 곧게, 빼면 앞으로 눕는다), 팔 벌림 X, 팔 안쪽 W, 몸 돌기 Y, 기울기 L, 내딛기 dx, 뛰기 dy, 늘어남 G, 천 뒤집기 F, 눌림 Q]
  const REST = [0, 0, 0, -0.2, 0, 0, 0, 0, 0, 0, 1, 0, 1];
  const pose = (h, K) => { const Z = K[K.length - 1]; if (!(h >= 0) || h >= Z[0]) return Z; let i = 1; while (h >= K[i][0]) i++; const a = K[i - 1], b = K[i], e = b[1]; let k = (h - a[0]) / (b[0] - a[0]); k = e === 1 ? k * k * (3 - 2 * k) : e === 2 ? 1 - (1 - k) * (1 - k) : e === 3 ? k * k : k; return a.map((v, j) => v + (b[j] - v) * k); };
  const rest = (t, turn = 0, spin = 0) => { const q = [...REST]; q[0] = t; q[1] = 1; q[3] -= turn; q[6] = spin; return q; };
  // 자루 끝이 땅에서 y0만큼 위에 닿도록 자루 각도를 구한다. T는 손에서 자루 끝까지의 길이
  const reach = (A, L, T, G1, y0 = 0.1, dy = 0) => { const x = Math.cos(A), y = 1.2 + sin(A); return -Math.acos(cl((y0 - dy - (x * sin(L) + y * Math.cos(L))) / (T * G1), -0.99, 0.99)); };
  // 자세를 몸, 왼팔, 자루에 입힌다
  const wear = (g, r, al, po, p, a) => { const [, , A, P, X, W, Yw, L, dx, dy, Gx, , Q] = p; r.rotation.z += L; r.rotation.y = Yw; r.position.x = dx; r.position.y += dy; r.scale.y *= Q; r.scale.x = r.scale.z = 1 + (1 - Q) * 0.6;
    al.rotation.set(X, 0.22 * (Math.cos(g.rotation.y) - 1) + W, 0.02 * sin(a * 2.6) + A); po.rotation.z = P - A - L + 0.015 * sin(a * 2.6); po.scale.set(1 + (Gx - 1) * 0.6, Gx, 1 + (Gx - 1) * 0.6); };
  // 두 모형이 함께 쓰는 고르기: 지금 표와 조금 전 자세의 차이(천과 붓털이 뒤늦게 따라오는 정도)
  const pick = (s, ATK, CAST) => { const c = s.cast ?? 9, h = s.shoot ?? 9, on = c < 1.3, K = on ? CAST : ATK[(s.n | 0) % 3], x = on ? c : h, p = pose(x, K), q = pose(Math.max(0, x - 0.025), K); return { p, lag: cl((q[3] - p[3]) * 0.45, -0.75, 0.75), on, c, h, n: (s.n | 0) % 3 }; };

  const M = {}, faceted = geo => { const q = geo.index ? geo.toNonIndexed() : geo; q.computeVertexNormals(); return q; };
  const lit2 = g => { g = g.clone(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const x = n.getX(i) * 0.15 - 0.2, y = n.getY(i) * 0.15 + 0.73, z = n.getZ(i) * 0.15 - 0.65, l = Math.hypot(x, y, z); n.setXYZ(i, x / l, y / l, z / l); } return g; };   // 붓털용: 세워도 눕혀도 밝다
  const crystal = (rd, h, seg = 5) => faceted(new THREE.LatheGeometry([[0, 0], [rd, h * 0.3], [rd * 0.8, h * 0.68], [0, h]].map(q => new THREE.Vector2(...q)), seg));

  // ================= 권율
  // 어깨 갑옷. k = -1 왼쪽, 1 오른쪽
  const pauldron = (k, c, trim, z, s = 1) => at(grp(m(G.cyl(0.36, 0.44, 0.22, 10), c, [0, -0.12, 0]), ring(0.43, 0.055, trim, -0.22, {}, 12, 4), m(G.dome(0.36, 0.85, 9), c), ring(0.37, 0.05, trim, 0, F, 12, 4), ...Array.from({ length: 7 }, (_, i) => { const q = i / 7 * TAU; return [stud([Math.cos(q) * 0.42, -0.11, Math.sin(q) * 0.42], 0.07, trim === GOLD ? 0xfff0b0 : GOLD), stud([Math.cos(q + 0.4) * 0.29, 0.18, Math.sin(q + 0.4) * 0.29], 0.07, trim === GOLD ? 0xfff0b0 : GOLD)]; })), 0, 0.06, k * z, k * 0.42, 0, 0, s);
  const gBeard = k => { const w = 1 + (k - 1) * 0.5, l = k; return [m(G.ball(0.44, 0.92, 0.78, 1.15 * w, k > 1.3 ? 10 : 12), WHITE, [0.24, -0.38, 0]), m(G.tube([[0.42, -0.38, 0], [0.6 + (k - 1) * 0.2, -0.38 - 0.27 * l, 0], [0.64 + (k - 1) * 0.1, -0.38 - 0.64 * l, 0]], 0.36 * w, 0.06, 7, 8), WHITE), ...[-1, 1].map(s => m(G.tube([[0.3, -0.45, s * 0.26 * w], [0.46 + (k - 1) * 0.2, -0.45 - 0.2 * l, s * 0.34 * w], [0.48 + (k - 1) * 0.1, -0.45 - 0.45 * l, s * (0.28 * w + (k - 1) * 0.12)]], 0.22 * w, 0.04, 6, 6), WHITE)), k > 1.3 ? [-1, 1].map(s => m(G.tube([[0.12, -0.36, s * 0.42], [0.3, -0.72, s * 0.62], [0.42, -0.98, s * 0.6], [0.5, -1.0, s * 0.46]], 0.24, 0.05, 6, 5), WHITE)) : null]; };
  const gMus = (k = 1) => [-1, 1].flatMap(s => glow(G.tube([[0.63, -0.13, s * 0.02], [0.66, -0.17, s * 0.2], [0.54, -0.27 - (k - 1) * 0.1, s * 0.42 * k], [0.46, -0.2 + (k - 1) * 0.1, s * 0.54 * k]], 0.11 * k, 0.035, 7, 6), WHITE, [0, 0, 0], [0, 0, 0], 1, { w: 0.045 }));
  // 금빛 투구의 이마 단추(3단계). helm과 같은 자리에 얹는다
  const goldHelm = () => at(grp(
    m(G.cyl(0.15, 0.17, 0.09, 9), 0xfff0b0, [0.7, 0.34, 0], [0, 0, -PI / 2 + 0.35]), m(G.cyl(0.075, 0.075, 0.04, 7), RED, [0.76, 0.36, 0], [0, 0, -PI / 2 + 0.35], 1, F)), -0.05, 0.1, 0, 0, 0, 0.24);
  // 신기전 화살 한 대. k 1 보통, 2 굵은 것, 3 불붙은 굵은 것
  const arrow = (x, z, y0, y1, k) => k === 1 ? [m(pipe(0.055, y1 - y0, 5), 0xc98a4a, [x, (y0 + y1) / 2, z], [0, 0, 0], 1, F), m(pipe(0.088, 0.14, 6), RED, [x, y1 - 0.1, z], [0, 0, 0], 1, F), m(G.cone(0.1, 0.27, 5), STEEL, [x, y1 + 0.12, z], [0, 0, 0], 1, { w: 0.045 })]
    : [m(pipe(0.06, y1 - y0, 5), 0xc98a4a, [x, (y0 + y1) / 2, z], [0, 0, 0], 1, F), m(pipe(k === 3 ? 0.15 : 0.13, 0.26, 6), RED, [x, y1 - 0.12, z], [0, 0, 0], 1, F), k === 2 ? m(G.cone(0.15, 0.4, 5), STEEL, [x, y1 + 0.2, z], [0, 0, 0], 1, { w: 0.05 })
      : [m(G.lathe([[0, 0], [0.19, 0.14], [0.13, 0.34], [0, 0.62]], 5), FIRE, [x, y1, z], [0, x * 7 + z * 5, 0.16 * sin(x * 9 + z * 7)], 1, { w: 0.05 }), m(new THREE.SphereGeometry(0.16, 5, 3), YEL, [x, y1 + 0.1, z], [0, 0.6, 0], [1.2, 0.9, 1.2], F)]];
  // 바퀴 한 쌍. 굴대 가운데가 원점이라 그대로 굴러간다
  const axle = (R, w, z, rim, spoke, iron) => [-1, 1].map(k => at(grp(m(G.torus(R, w, 14, 5), rim), iron ? m(G.torus(R + w * 0.62, w * 0.55, 14, 4), iron, [0, 0, 0], [0, 0, 0], 1) : null, m(G.cyl(R - 0.06, R - 0.06, 0.04, 10), DARK, [0, 0, 0], [PI / 2, 0, 0], 1, F), ...[0, 1, 2].map(i => m(slab(R * 1.75, 0.11, 0.1), spoke, [0, 0, 0], [0, 0, i * PI / 3 + 0.3], 1, F)), m(G.cyl(R * 0.3, R * 0.3, 0.26, 8), iron || IRON, [0, 0, 0], [PI / 2, 0, 0], 1, F)), 0, 0, k * z));
  // 깃발 천. w 가로, h 세로, 테두리 색이 있으면 두른다. dir -1이면 뒤로 날린다
  const cloth = (w, h, trim, dir = 1) => { const S0 = (u, v) => [dir * u * w, -h * v * (1 - 0.1 * u) + 0.13 * sin(u * 6.5) * (0.6 + w * 0.3) - 0.1 * u * w, (0.1 + 0.04 * w) * sin(u * 6 + 0.6)], E = []; if (trim) { for (let i = 0; i <= 6; i++) E.push(S0(i / 6, 0)); for (let i = 1; i <= 3; i++) E.push(S0(1, i / 3)); for (let i = 5; i >= 0; i--) E.push(S0(i / 6, 1)); }
    return grp(m(sheet(S0, 12, 4, 0.07), BLUE), trim ? m(G.tube(E, 0.075, 0.075, 22, 4), trim) : null, trim === GOLD ? [0.12, 0.38, 0.64, 0.9].map(v => { const q = S0(1, v); return m(G.cone(0.1, 0.34, 5), GOLD, [q[0] + dir * 0.17, q[1] - 0.03, q[2]], [0, 0, -dir * 1.75], 1, { w: 0.05 }); }) : null); };

  const GW = {
    1: { cart: -1.45, axR: 0.44, ax: [-0.42, 0.42], top: 2.09, muzzle: [-0.9, 2.1, -0.1], tilt: [-0.08, 0.92, 0, -0.38] },
    2: { cart: -1.68, axR: 0.56, ax: [-0.52, 0.56], top: 2.55, muzzle: [-1.1, 2.9, -0.1], tilt: [-0.05, 1.0, 0, -0.34] },
    3: { cart: -1.95, axR: 0.72, ax: [-0.1], top: 2.95, muzzle: [-1.3, 3.4, -0.1], tilt: [-0.05, 1.12, 0, -0.32] }
  };
  const gwon = lv => g => { const r = new THREE.Group(), HY = 1.8, Z = GW[lv], K = 'h3.gwon' + lv + '.', trim = lv === 3 ? GOLD : CREAM;
    const bo = part(K + 'body', () => grp(armorBody(lv), sash(BLUE), at(grp(arm([[0, 0, 0], [0.1, -0.3, 0.2], [0.3, -0.42, 0.16]], NAVY, trim), stud([0.12, -0.08, 0.22]), stud([-0.05, -0.12, 0.25])), 0, 1.2, 0.46),
      lv > 1 ? at(grp(pauldron(1, lv === 3 ? GOLD : NAVY, lv === 3 ? 0xfff0b0 : GOLD, 0.02, lv === 3 ? 1.12 : 1)), 0, 1.24, 0.5) : null,
      lv === 3 ? [m(G.lathe([[0.585, 0.98], [0.62, 1.02], [0.64, 1.18], [0.47, 1.41], [0.3, 1.47]], 18), GOLD), [1.1, 1.26].map(y => ring(y < 1.2 ? 0.635 : 0.585, 0.022, DGOLD, y, F, 18, 4)), studs([[0.62, 1.02], [0.64, 1.18], [0.47, 1.41]], [[1.18, 9, 0.4]], 0.01).map(q => (q.userData.c = NAVY2, q)), m(G.lathe([[0.8, 0.4], [0.86, 0.44], [0.8, 0.6], [0.735, 0.64]], 18), GOLD), ring(0.85, 0.06, 0xfff0b0, 0.43, {}, 16, 4), ...Array.from({ length: 11 }, (_, i) => { const a = 0.3 + (TAU - 0.6) * i / 10; return stud([Math.cos(a) * 0.835, 0.53, Math.sin(a) * 0.835], 0.07, NAVY2); }), m(G.cyl(0.17, 0.17, 0.08, 10), GOLD, [0.72, 0.95, 0], [0, 0, PI / 2]), m(G.cyl(0.08, 0.08, 0.1, 8), RED, [0.74, 0.95, 0], [0, 0, PI / 2], 1, F)] : null), 0.075); r.add(bo);
    const head = part(K + 'head', () => grp(skull(0.58, 0), eyes(0.585, 0.02, 0.2), brows(0.6, 0.18, 0.21, WHITE, lv === 3 ? 0.075 : 0.06, 0.0), helm(lv), lv === 3 ? goldHelm() : null, lv < 3 ? gBeard(lv === 2 ? 1.18 : 1) : null, gMus(lv === 3 ? 1.25 : 1), m(G.ball(0.085, 1, 1, 1, 8), 0xffb98a, [0.61, -0.06, 0], [0, 0, 0], 1, F)), 0.075);
    at(head, 0.02, HY, 0); r.add(head);
    const bd = lv === 3 ? part(K + 'beard', () => grp(gBeard(1.55)), 0.075) : null; if (bd) { at(bd, 0, 0, 0); head.add(bd); }
    const pl = part('h3.gwon.plume', plume(RED), 0.075); at(pl, -0.29, 1.1, 0, 0, 0, 0, [0, 0.9, 1.05, 1.25][lv]); head.add(pl);
    const P = [[0, 0, 0], [0.32, -0.12, -0.12], [0.78, 0.0, -0.1]], H = hand(P);
    const al = part(K + 'armL', () => grp(arm(P, NAVY, trim), stud([0.1, 0.12, -0.2]), stud([0.28, 0.1, -0.34]), lv > 1 ? at(pauldron(-1, lv === 3 ? GOLD : NAVY, lv === 3 ? 0xfff0b0 : GOLD, 0.02, lv === 3 ? 1.12 : 1), 0, 0.06, -0.06, -0.42) : null), 0.075); at(al, 0, 1.2, -0.46); r.add(al);
    const U = Z.top - 0.37, po = part(K + 'pole', () => grp(rod([0, -1.2, 0], [0, U + 0.03, 0], [0, 0.075, 0.085, 0.1][lv], [0, 0.075, 0.085, 0.1][lv], lv === 3 ? 0x9c4a2a : WOOD), m(G.cyl(0.13, 0.13, 0.16, 9), GOLD, [0, -1.15, 0]), (lv === 1 ? [0.62] : lv === 2 ? [0.3, 0.72] : [-0.5, 0.35, 0.8]).map(y => m(G.cyl(0.06 + 0.05 * (lv > 1 ? 1.5 : 1), 0.06 + 0.05 * (lv > 1 ? 1.5 : 1), 0.12, 9), GOLD, [0, y, 0])), m(G.lathe([[0, 0], [0.13, 0], [0.13, 0.08], [0.07, 0.12], [0.14, 0.24], [0.1, 0.34], [0, lv === 3 ? 0.62 : 0.37]], 10), GOLD, [0, U, 0], [0, 0, 0], [0, 1, 1.2, 1.45][lv])), 0.07); at(po, ...H); al.add(po);
    const fg = part(K + 'flag', () => lv === 1 ? cloth(1.25, 0.92) : lv === 2 ? cloth(1.8, 1.3, CREAM) : cloth(2.15, 1.6, GOLD), 0.08); at(fg, 0.05, U - 0.04, 0); po.add(fg);

    // ----- 신기전 수레. ct는 바닥 가운데가 원점, 화살은 단마다 따로 굽는다
    const ct = part(K + 'cart', () => { const A = grp();
      if (lv === 1) { A.add(m(G.box(0.95, 0.75, 1.1, 0.06), WOOD, [0, 0.3, 0]), ...[0.08, 0.52].map(y => m(slab(1.0, 0.09, 1.15), WOOD2, [0, y, 0], [0, 0, 0], 1, F)), m(slab(0.8, 0.05, 0.95), DARK, [0, 0.67, 0], [0, 0, 0], 1, F)); return grp(m(G.box(1.55, 0.2, 0.95, 0.05), WOOD, [0, 0.66, 0]), m(slab(1.62, 0.08, 1.0), WOOD2, [0, 0.75, 0], [0, 0, 0], 1, F), at(A, ...Z.tilt.slice(0, 3), 0, 0, Z.tilt[3])); }
      const N = lv, w = lv === 2 ? 0.66 : 0.62, d = lv === 2 ? 1.3 : 1.45, up = lv === 2 ? 0.62 : 0.56, bar = lv === 2 ? IRON : GOLD;
      for (let k = 0; k < N; k++) { const x = (N - 1) * w / 2 - k * w, h = 0.62 + k * up; A.add(m(G.box(w, h, d, 0.05), k % 2 ? 0xc27a40 : WOOD, [x, h / 2 - 0.05, 0]), m(slab(w + 0.06, 0.13, d + 0.08), bar, [x, h - 0.16, 0], [0, 0, 0], 1, { w: 0.045 }), m(slab(w - 0.12, 0.05, d - 0.14), 0x3a2230, [x, h - 0.03, 0], [0, 0, 0], 1, F),
        ...[-1, 1].flatMap(s => [-0.2, 0.2].map(q => stud([x + q, h - 0.16, s * (d / 2 + 0.05)], 0.07, lv === 2 ? STEEL : 0xfff0b0)))); }
      const L = lv === 2 ? 1.95 : 2.2; return grp(m(G.box(L, 0.24, d - 0.16, 0.05), WOOD, [0, 0.78 + (lv - 2) * 0.1, 0]), m(slab(L + 0.07, 0.1, d - 0.1), lv === 2 ? WOOD2 : DGOLD, [0, 0.9 + (lv - 2) * 0.1, 0], [0, 0, 0], 1, F), lv === 3 ? [m(G.box(0.3, 0.72, 0.9, 0.05), WOOD2, [-0.85, 0.42, 0]), [-1, 1].map(s => m(G.box(0.95, 0.13, 0.13, 0.04), WOOD2, [1.35, 0.8, s * 0.42], [0, 0, 0.12]))] : null, at(A, ...Z.tilt.slice(0, 3), 0, 0, Z.tilt[3])); }, 0.075); ct.position.set(Z.cart, 0, -0.1); g.add(ct); g.add(r);
    const rk = new THREE.Group(); at(rk, ...Z.tilt.slice(0, 3), 0, 0, Z.tilt[3]); ct.add(rk);
    const ar = Array.from({ length: lv === 1 ? 2 : lv }, (_, k) => part(K + 'arrow' + k, () => { const o = [];
      if (lv === 1) for (let i = 2 - k * 2; i < 4 - k * 2; i++) for (let j = 0; j < 5; j++) o.push(arrow(-0.3 + i * 0.2, -0.4 + j * 0.2 + (i % 2 ? 0.05 : -0.05), 0.6, 0.98 + ((i * 2 + j * 3) % 3) * 0.05, 1));
      else { const w = lv === 2 ? 0.66 : 0.62, up = lv === 2 ? 0.62 : 0.56, x = (lv - 1) * w / 2 - k * w, h = 0.62 + k * up; for (let i = 0; i < 2; i++) for (let j = 0; j < 5 - (i ? 1 : 0); j++) o.push(arrow(x - 0.14 + i * 0.28, (j - (i ? 1.5 : 2)) * (lv === 2 ? 0.265 : 0.29), h - 0.1, h + 0.3 + ((i + j * 2) % 3) * 0.05, lv)); }
      return grp(o); }, 0.05)); rk.add(...ar);
    const wh = Z.ax.map(x => { const q = part(K + 'axle', () => grp(axle(Z.axR - 0.1, 0.1, lv === 1 ? 0.58 : lv === 2 ? 0.74 : 0.86, WOOD2, WOOD, lv === 1 ? 0 : lv === 2 ? IRON : GOLD)), 0.07); at(q, x, Z.axR, 0); ct.add(q); return q; });
    // 3단계: 수레 뒤에 꽂은 또 하나의 큰 깃발
    let f2 = null; if (lv === 3) { const p2 = part(K + 'pole2', () => grp(rod([0, 0, 0], [0, 3.1, 0], 0.1, 0.1, 0x9c4a2a), m(G.lathe([[0, 0], [0.13, 0], [0.13, 0.08], [0.07, 0.12], [0.14, 0.24], [0.1, 0.34], [0, 0.62]], 10), GOLD, [0, 3.05, 0], [0, 0, 0], 1.3), m(G.cyl(0.14, 0.14, 0.12, 9), GOLD, [0, 1.35, 0])), 0.07); at(p2, -1.0, 0.95, 0.5, 0, 0, 0.14); ct.add(p2); f2 = part(K + 'flag2', () => cloth(1.75, 1.45, GOLD, -1), 0.08); at(f2, -0.05, 3.0, 0); p2.add(f2); }

    // ----- 움직임
    const T = Z.top, b = lv === 1 ? 0.35 : 0.5, D = (A, L, G1, y0, dy) => reach(A, L, T, G1, y0, dy), G1 = 1.22, down = D(-0.05, -0.26, G1, b);
    const ATK = [
      [REST, [0.035, 2, 1.55, 0.95, -0.2, 0.3, 0.3, 0.2, -0.2, 0.05, 1.1, 0, 1.06], [0.11, 1, -0.1, down - 0.1, 0.1, 0.35, -0.3, -0.3, 0.38, 0, G1, PI, 0.9], [0.17, 1, -0.02, down, 0.1, 0.35, -0.25, -0.26, 0.36, 0, G1, PI * 0.95, 0.94], [0.26, 0, -0.05, down + 0.05, 0.1, 0.35, -0.25, -0.25, 0.35, 0, G1, PI * 0.8, 0.96], rest(0.46)],
      [REST, [0.035, 2, -0.35, D(-0.35, -0.24, 1.1, b), 0.2, 0.3, -0.45, -0.24, 0.15, -0.04, 1.1, PI, 0.92], [0.11, 1, 1.45, 0.55, -0.25, 0.2, 0.35, 0.16, 0.2, 0.16, G1, 0, 1.08], [0.17, 1, 1.35, 0.35, -0.2, 0.2, 0.3, 0.12, 0.18, 0.06, G1, -0.2, 1.04], [0.26, 0, 1.35, 0.38, -0.2, 0.2, 0.28, 0.12, 0.17, 0, G1, 0.15, 1.02], rest(0.46)],
      [REST, [0.03, 2, 1.35, 0.6, -0.15, 0.3, 0.25, 0.12, -0.1, 0.06, 1.12, 0, 1.06], [0.13, 0, 1.5, -PI * 1.55, -0.1, 0.3, 0, 0.05, 0.15, 0.42, 1.2, PI, 1.08], [0.2, 0, -0.1, down - TAU - 0.12, 0.1, 0.35, -0.3, -0.32, 0.5, 0, 1.28, PI, 0.84], [0.27, 1, -0.02, down - TAU, 0.1, 0.35, -0.25, -0.27, 0.48, 0, 1.25, PI * 0.95, 0.95], [0.4, 0, -0.05, down - TAU + 0.05, 0.1, 0.35, -0.25, -0.26, 0.46, 0, 1.22, PI * 0.8, 0.97], rest(0.6, TAU)]];
    const CAST = [REST, [0.13, 1, 0.6, 0.3, -0.1, 0.2, 0.2, 0.08, -0.1, -0.05, 1.05, 0, 0.9], [0.25, 2, 1.5, 0.06, -0.12, 0.25, 0.1, 0.05, 0, 0.1, 1.3, 0, 1.12], [0.32, 0, 1.55, 0.3, -0.12, 0.25, 0.2, 0.1, -0.05, 0.12, 1.3, 0.2, 1.1], [0.4, 3, -0.1, down - 0.12, 0.1, 0.35, -0.3, -0.32, 0.45, 0, 1.3, PI, 0.84], [0.5, 1, -0.02, down, 0.1, 0.35, -0.25, -0.27, 0.43, 0, 1.25, PI * 0.95, 0.96], [1.0, 0, -0.05, down + 0.05, 0.1, 0.35, -0.25, -0.26, 0.42, 0, 1.22, PI * 0.8, 0.97], rest(1.28)];
    // 수레: 뒤로 밀리기, 앞이 들리기, 뛰기
    const CX = [[0, 0, 0.06, -0.4, 0.14, -0.46, 0.3, -0.12, 0.45, 0], [0, 0, 0.06, -0.4, 0.14, -0.46, 0.3, -0.12, 0.45, 0], [0, 0, 0.06, -0.35, 0.2, -0.62, 0.38, -0.3, 0.6, 0]], CR = [[0, 0, 0.05, 0.2, 0.14, 0.04, 0.22, -0.07, 0.32, 0.03, 0.45, 0], [0, 0, 0.05, 0.12, 0.12, 0.24, 0.22, -0.05, 0.32, 0.03, 0.45, 0], [0, 0, 0.06, 0.2, 0.13, 0.3, 0.22, -0.14, 0.3, 0.1, 0.4, -0.05, 0.6, 0]], CY = [[0, 0, 0.06, 0.1, 0.13, 0, 0.45, 0], [0, 0, 0.09, 0.12, 0.17, 0, 0.45, 0], [0, 0, 0.12, 0.55, 0.21, 0, 0.29, 0.16, 0.36, 0, 0.6, 0]];
    const KC = [0, 0, 0.38, 0, 0.44, 1, 0.52, -0.6, 0.6, 0.8, 0.68, -0.5, 0.76, 0.5, 0.86, -0.3, 1.0, 0], KCY = [0, 0, 0.38, 0, 0.46, 0.3, 0.54, 0, 1.0, 0];
    g.userData.muzzle = Z.muzzle;
    return (t, s) => { const a = common(r, head, HY, t, s), { p, lag, on, c, h, n } = pick(s, ATK, CAST), mv = s.move || 0; face(g, head, bo, pl); wear(g, r, al, po, p, a);
      head.rotation.z += -p[7] * 0.4 + (n === 1 && !on ? kf(h, [0, 0, 0.1, 0.18, 0.26, 0.15, 0.45, 0]) : 0); pl.rotation.z = 0.1 * sin(a * 2.2) - p[7] * 1.2; pl.rotation.x = 0.08 * sin(a * 1.7); if (bd) { bd.rotation.z = 0.04 * sin(a * 2.2) - p[7] * 0.7 + lag * 0.15; bd.rotation.x = 0.04 * sin(a * 1.7); }
      fg.rotation.y = 0.2 * sin(a * 3.1) + p[11]; fg.rotation.z = 0.05 * sin(a * 2.3) + lag * 0.5 * Math.cos(p[11]); fg.scale.x = 1 + 0.05 * sin(a * 4.3) + (p[10] - 1) * 0.6;
      const q = on ? kf(c, KC) : 0, dx = on ? -Math.abs(q) * 0.14 : kf(h, CX[n]), wk = Math.abs(sin(a * 9 + 0.8)) * mv; ct.position.x = Z.cart + dx; ct.position.y = (on ? kf(c, KCY) : kf(h, CY[n])) + wk * 0.06; ct.rotation.z = q * 0.09 + (on ? 0 : kf(h, CR[n])) + mv * 0.03 * sin(a * 9); ct.scale.y = 1 + q * 0.03; wh.forEach(w => { w.rotation.z = -dx / Z.axR - mv * t * 5; });
      // 쏜 자리는 0.3초 비었다가 아래에서 쑥 올라와 다시 찬다
      ar.forEach((o, i) => { const hit = !on && h < 0.5 && (n === 2 || (lv === 3 ? i === n || i === 2 : i === n)); o.visible = !(hit && h > 0.05 && h < 0.35); o.position.y = !hit ? 0 : h <= 0.05 ? h * 14 : kf(h - 0.35, [0, -0.6, 0.08, 0.12, 0.14, 0]); if (lv === 3) o.scale.y = 1 + 0.025 * sin(a * 13 + i * 2); });
      if (f2) { f2.rotation.y = 0.16 * sin(a * 2.7 + 1) - dx * 0.5; f2.rotation.z = 0.05 * sin(a * 2.1 + 1) - ct.rotation.z; f2.scale.x = 1 + 0.05 * sin(a * 3.9); } }; };
  M.gwonA = gwon(1); M.gwon2 = gwon(2); M.gwon3 = gwon(3);

  // ================= 사명대사
  const SM = { 1: { T: 2.4, col: 0.85, k: [1, 1], muzzle: [4.2, 0.3, 0] }, 2: { T: 3.22, col: 1.0, k: [1.6, 1.42], muzzle: [5.1, 0.3, 0] }, 3: { T: 3.6, col: 1.15, k: [1.72, 1.36], muzzle: [5.4, 0.3, 0] } };
  const samyeong = lv => g => { const r = new THREE.Group(), HY = 1.76, Z = SM[lv], K = 'h3.sam' + lv + '.', br0 = [0, 0.125, 0.24, 0.15][lv], bn = [0, 11, 7, 11][lv];
    const bo = part(K + 'body', () => grp(feet(), m(G.lathe(COAT, 20), GR), ring(0.77, 0.05, GR2, 0.46, F), m(wrap(CP, v => -2.7 + 0.2 * v, v => -0.35 + 1.05 * v, 1.36, 0.46, 0.05, 14, 6, 0.08), KA), m(G.tube([[0.2, 1.42, -0.42], [0.5, 1.22, -0.2], [0.64, 0.98, 0.1], [0.62, 0.8, 0.36], [0.3, 0.72, 0.66], [-0.2, 0.85, 0.62]], 0.1, 0.1, 14, 7), lv === 3 ? GOLD : KA), m(G.torus(0.09 * (1 + lv * 0.2), 0.035 * (1 + lv * 0.2), 10, 5), lv === 3 ? 0xfff0b0 : GOLD, [0.5, 1.26, -0.24], [0, PI / 2 + 0.4, 0], 1, F), ...[-1, 1].map(k => m(G.tube([[0.3, 1.45, k * 0.3], [0.52, 1.22, k * 0.12], [0.58, 1.05, 0]], 0.06, 0.05, 5, 5), CREAM, [0, 0, 0], [0, 0, 0], 1, F)),
      lv === 3 ? m(G.tube(Array.from({ length: 9 }, (_, i) => { const a = -2.5 + 3.2 * i / 8, q = 0.86; return [Math.cos(a) * q, 0.47, Math.sin(a) * q]; }), 0.065, 0.065, 16, 5), GOLD) : null,
      ...Array.from({ length: bn }, (_, i) => { const w = [0, 1.75, 1.7, 1.75][lv], a = -w + 2 * w * i / (bn - 1), d = Math.cos(a * 0.9), o = lv > 1 ? 0.1 : 0; return m(G.ball(br0, 1, 1, 1, lv > 1 ? 10 : 8), lv === 2 && i === 3 ? GOLD : BEAD, [0.1 + (0.55 + o) * Math.max(0, d) ** 0.7, 1.42 - (0.62 + o * 0.5) * Math.max(0, d), Math.sin(a) * (0.6 + o)], [0, 0, 0], 1, { w: lv > 1 ? 0.06 : 0.045 }); })), 0.075); r.add(bo);
    // 삿갓: 2단계는 테에 고드름, 3단계는 얼음 결정
    const hat = () => { const rim = (a, q = 0.95) => [Math.cos(a) * q, -0.05, Math.sin(a) * q], o = [m(G.lathe([[0, 0.02], [0.55, 0.0], [0.94, -0.1], [0.98, -0.06], [0.94, 0.01], [0.62, 0.26], [0.3, 0.5], [0.08, 0.63], [0, 0.64]], 24), STRAW), ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, f = (q, y) => [Math.cos(a) * q, y, Math.sin(a) * q]; return m(G.tube([f(0.12, 0.62), f(0.62, 0.265), f(0.96, -0.01)], 0.022, 0.026, 4, 4), ST2, [0, 0, 0], [0, 0, 0], 1, F); }), ring(0.95, lv === 1 ? 0.04 : 0.06, lv === 1 ? ST2 : lv === 2 ? ICE2 : GOLD, -0.04, lv === 1 ? F : {}, 24, 5), ring(0.63, 0.022, ST2, 0.26, F, 20, 4)];
      if (lv < 3) o.push(m(G.ball(0.09, 1, 0.8, 1, 8), ST2, [0, 0.66, 0]));
      if (lv === 2) for (let i = 0; i < 15; i++) { const a = (i + 0.5) / 15 * TAU, front = Math.cos(a) > 0.55, l = front ? 0.2 : 0.38 + 0.24 * ((i * 7) % 3) / 2, q = rim(a); o.push(m(G.cone(front ? 0.07 : 0.105, l, 5), i % 3 ? ICE2 : ICE, [q[0], q[1] - l / 2 - 0.02, q[2]], [PI, 0, 0], 1, { w: 0.05 })); }
      if (lv === 3) { for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * TAU, front = Math.cos(a) > 0.6, l = front ? 0.3 : 0.5 + 0.22 * ((i * 5) % 3) / 2, q = rim(a, 0.93); o.push(along(crystal(front ? 0.09 : 0.15, l), i % 2 ? ICE2 : ICE, q, [q[0] + Math.cos(a) * l * (front ? 0.7 : 0.75), q[1] - l * (front ? 0.1 : 0.66), q[2] + Math.sin(a) * l * (front ? 0.7 : 0.75)], { w: 0.05 })); }
        [[0, 0, 0.95, 0.2], [0.3, 0.6, 0.62, 0.14], [0.42, 2.4, 0.7, 0.15], [0.4, 4.0, 0.66, 0.15], [0.36, 5.3, 0.55, 0.13]].forEach(([q, a, l, w], i) => { const b0 = [Math.cos(a) * q * 0.5, 0.42 - q * 0.2, Math.sin(a) * q * 0.5], n = Math.hypot(q * 1.2, 1); o.push(along(crystal(w, l), i % 2 ? ICE : ICE2, b0, [b0[0] + Math.cos(a) * q * 1.2 / n * l, b0[1] + l / n, b0[2] + Math.sin(a) * q * 1.2 / n * l], { w: 0.055 })); }); }
      return at(grp(o), -0.1, 0.28, 0, 0, 0, 0.38, lv === 3 ? 1.06 : 1); };
    // along은 두 점의 가운데에 놓으므로, 바닥이 원점인 결정은 바닥으로 되돌린다
    const head = part(K + 'head', () => { const h = hat(); h.children.forEach(q => { if (q.geometry.type === 'BufferGeometry' && q.quaternion.w !== 1 && q.userData.w === (0.05) || q.userData.w === 0.055) q.geometry.computeBoundingBox(), q.geometry.boundingBox.min.y > -1e-4 && q.translateY(-q.geometry.boundingBox.max.y / 2); }); return grp(skull(0.57), eyes(0.575, 0.0, 0.2), brows(0.59, 0.15, 0.21, WHITE, lv > 1 ? 0.065 : 0.055, 0.01), ...[-1, 1].map(k => m(G.ball(0.17, 0.9, 1.5, 0.5, 9), WHITE, [0.1, -0.12, k * 0.52])), h); }, 0.075); at(head, 0.02, HY, 0); r.add(head);
    const bd = part('h3.sam.beard', () => grp(glow(G.ball(0.38, 0.8, 0.62, 1.15, 14), WHITE, [-0.06, -0.12, 0]), glow(G.tube([[0.04, -0.1, 0], [0.3, -0.45, 0], [0.42, -0.82, 0]], 0.36, 0.23, 8, 9), WHITE), ...[-0.13, 0.13].map(z => m(G.tube([[0.4, -0.2, z], [0.61, -0.45, z * 1.1], [0.66, -0.72, z * 0.8]], 0.022, 0.03, 6, 4), 0xb9cbe6, [0, 0, 0], [0, 0, 0], 1, F)), m(G.tube([[0.4, -0.66, 0], [0.48, -0.95, 0], [0.45, -1.45, 0]], 0.29, 0.02, 6, 6), ICE), ...[-1, 1].flatMap(k => [...glow(G.tube([[0.02, -0.15, k * 0.22], [0.26, -0.45, k * 0.28], [0.34, -0.72, k * 0.23]], 0.2, 0.07, 6, 7), WHITE), m(G.tube([[0.33, -0.64, k * 0.23], [0.36, -0.85, k * 0.23], [0.34, -1.1, k * 0.2]], 0.13, 0.015, 5, 5), ICE), ...glow(G.tube([[0.27, 0.1, k * 0.02], [0.3, 0.05, k * 0.18], [0.24, -0.12, k * 0.36], [0.2, -0.38, k * 0.42]], 0.095, 0.03, 7, 7), WHITE, [0, 0, 0], [0, 0, 0], 1, { w: 0.045 })]), m(G.tube([[0.68, -0.8, 0.06], [0.66, -1.0, 0.05], [0.53, -1.25, 0.03]], 0.055, 0.015, 5, 4), 0xe4faff, [0, 0, 0], [0, 0, 0], 1, F)), 0.07); at(bd, 0.34, -0.22, 0, 0, 0, 0, [0, 1, 1.05, 1.15][lv]); head.add(bd);
    const P = [[0, 0, 0], [0.32, -0.2, -0.12], [0.76, -0.12, -0.1]], H = hand(P);
    const al = part(K + 'armL', () => grp(arm(P, KA, lv === 3 ? GOLD : GR, { r: 0.29 })), 0.075); at(al, 0, 1.2, -0.46); r.add(al);
    // 큰 붓: 자루와 붓털을 따로 굽는다(붓털이 뒤늦게 따라온다)
    const pr = [0, 0.09, 0.11, 0.125][lv], cs = [0, 1, 1.5, 1.6][lv], ty = Z.col + 0.32 * cs;
    const br = part(K + 'brush', () => grp(rod([0, -1.1, 0], [0, Z.col + 0.1, 0], pr, pr, lv === 3 ? GOLD : WOOD), m(G.cyl(pr + 0.03, pr + 0.03, 0.14, 9), lv === 3 ? 0xfff0b0 : GOLD, [0, -1.05, 0]), (lv === 1 ? [] : lv === 2 ? [-0.55, 0.45, 0.72] : [-0.6, 0.3, 0.62, 0.92]).map(y => m(G.cyl(pr + 0.055, pr + 0.055, lv === 3 ? 0.13 : 0.12, 10), lv === 3 ? RED : GOLD, [0, y, 0])), m(G.lathe([[0, 0], [0.13, 0], [0.18, 0.1], [0.13, 0.16], [0.2, 0.26], [0.2, 0.34], [0, 0.34]], 12), GOLD, [0, Z.col, 0], [0, 0, 0], cs)), 0.08); at(br, ...H); al.add(br);
    const tf = part(K + 'tuft', () => { const [w, h] = Z.k, hair = G.lathe([[0, 0], [0.2, 0], [0.36, 0.22], [0.38, 0.42], [0.28, 0.66], [0, 0.7]], 14); return grp(at(grp(m(hair, WHITE), m(lit2(hair), WHITE, [0, 0, 0], [0, 0, 0], 1.012, F), m(lv === 3 ? G.lathe([[0.29, 0], [0.31, 0.03], [0.26, 0.17], [0, 0.22]], 14) : G.lathe([[0.29, 0], [0.31, 0.03], [0.22, 0.24], [0.1, 0.44], [0, 0.6]], 14), BLACK, [0, 0.63, 0]), ...[0, 1, 2, 3, 4, 5].map(i => m(G.cone(0.09, 0.22, 4), BLACK, [Math.cos(i * PI / 3) * 0.28, 0.59, Math.sin(i * PI / 3) * 0.28], [PI, 0, 0], 1, F)))),
      lv === 3 ? [[0, 0, 0.98, 0.3, 0.72], [0.42, 0.2, 0.8, 0.2, 0.66], [0.45, 1.5, 0.66, 0.18, 0.66], [0.42, 2.9, 0.84, 0.21, 0.66], [0.45, 4.4, 0.7, 0.19, 0.66]].map(([q, a, l, c, y], i) => { const u = new THREE.Vector3(Math.cos(a) * q, 1, Math.sin(a) * q).normalize(), e = m(crystal(c / w * 1.15, l / h), i % 2 ? ICE : ICE2, [Math.cos(a) * q * 0.42, y, Math.sin(a) * q * 0.42], [0, 0, 0], 1, { w: 0.055 }); e.quaternion.setFromUnitVectors(Y, u); return e; }) : null); }, 0.08 / Math.sqrt(Z.k[0])); at(tf, 0, ty, 0); tf.scale.set(Z.k[0], Z.k[1], Z.k[0]); br.add(tf);
    const ar = part(K + 'armR', () => grp(arm([[0, 0, 0], [0.02, -0.28, 0.2], [0.22, -0.42, 0.2]], GR, lv === 3 ? GOLD : GR2, { r: 0.29 })), 0.075); at(ar, 0, 1.2, 0.46); r.add(ar);
    // 붉은 가사 자락. 3단계는 두 토막으로 길게 펄럭인다
    const CW = [0, 1, 1.4, 1.75][lv], S1 = (u, v) => { const q = u * 2 - 1, w = (0.3 + 0.32 * v) * (1 + (CW - 1) * 0.5); return [(-0.62 * Math.pow(Math.max(v, 0), 1.2) + 0.06 * Math.cos(q * 7) * v) * CW, -0.85 * v * (lv === 3 ? 0.95 : CW * 0.88 + 0.12) + 0.1 * Math.cos(q * 5) * v * v, q * w]; };
    const cp = part(K + 'cape', () => grp(m(sheet(S1, 10, 5, 0.08), KA), lv === 3 ? [0, 1].map(u => m(G.tube([0, 0.33, 0.66, 1].map(v => S1(u, v)), 0.06, 0.06, 8, 5), GOLD)) : null), 0.075); at(cp, -0.5, 1.2, -0.12); r.add(cp);
    let tl = null, rg = null, rb = null;
    if (lv === 3) { const S2 = (u, v) => { const q = u * 2 - 1, w = 0.85 + 0.2 * v; return [-1.5 * v + 0.08 * Math.cos(q * 7), -0.34 * v + 0.2 * sin(v * 6) + 0.08 * Math.cos(q * 5), q * w * (1 - 0.12 * v)]; }, E = [[0, 0.02], [0, 0.35], [0, 0.7], [0, 1], [0.33, 1], [0.66, 1], [1, 1], [1, 0.7], [1, 0.35], [1, 0.02]].map(q => S2(...q)); tl = part(K + 'tail', () => grp(m(sheet(S2, 8, 9, 0.08), KA), m(G.tube(E, 0.065, 0.065, 26, 5), GOLD)), 0.075); at(tl, -0.62 * CW + 0.1, -0.76, 0); cp.add(tl);
      rg = new THREE.Group(); at(rg, 0.05, 1.02, 0, -0.2, 0, 0.1); rb = part(K + 'ring', () => grp(m(G.torus(1.66, 0.05, 30, 5), 0x6a3418, [0, 0, 0], [PI / 2, 0, 0], 1, F), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, z = i % 4 === 0; return [m(G.ball(z ? 0.27 : 0.23, 1, 1, 1, 10), z ? GOLD : BEAD, [Math.cos(a) * 1.66, 0, Math.sin(a) * 1.66], [0, 0, 0], 1, { w: 0.06 }), z ? null : m(new THREE.SphereGeometry(0.07, 5, 3), 0xd08a4e, [Math.cos(a) * 1.74, 0.18, Math.sin(a) * 1.74], [0, 0, 0], 1, F)]; })), 0.06); rg.add(rb); r.add(rg); }
    g.add(r);

    // ----- 움직임. 붓끝이 땅에 닿도록 각도를 길이에서 구한다
    const T = Z.T, D = (A, L, G1, y0 = 0.12, dy = 0) => reach(A, L, T, G1, y0, dy), g1 = lv === 3 ? 1.08 : 1.18, dn = D(-0.2, -0.24, g1), lo = D(-0.3, -0.2, 1.08), sp = D(-0.12, -0.08, g1, 0.16);
    const ATK = [
      [REST, [0.035, 2, 1.65, 1.05, -0.2, 0.3, 0.35, 0.22, -0.2, 0.08, 1.06, 0, 1.08], [0.11, 1, -0.24, dn - 0.06, 0.12, 0.35, -0.35, -0.27, 0.45, 0, g1, 0, 0.88], [0.17, 1, -0.18, dn + 0.03, 0.12, 0.35, -0.3, -0.24, 0.43, 0, g1, 0, 0.96], [0.26, 0, -0.2, dn, 0.12, 0.35, -0.3, -0.24, 0.42, 0, g1, 0, 0.97], rest(0.46)],
      [REST, [0.035, 2, -0.3, lo, 0.15, 0.3, -0.4, -0.2, 0.2, -0.04, 1.08, 0, 0.9], [0.11, 1, 1.6, 0.75, -0.25, 0.2, 0.4, 0.2, 0.3, 0.22, g1, 0, 1.1], [0.17, 1, 1.45, 0.5, -0.2, 0.2, 0.32, 0.14, 0.28, 0.08, g1, 0, 1.05], [0.26, 0, 1.45, 0.52, -0.2, 0.2, 0.3, 0.14, 0.26, 0, g1, 0, 1.02], rest(0.46)],
      [REST, [0.035, 2, 0.1, sp + 0.25, 0, 0.3, -0.8, 0.04, 0, 0.05, 1.05, 0, 0.94], [0.12, 0, -0.12, sp, 0.05, 0.35, 3.9, -0.08, 0.1, 0.1, g1, 0, 0.95], [0.22, 2, -0.12, sp, 0.05, 0.35, TAU + 0.25, -0.08, 0.2, 0, g1, 0, 0.93], [0.3, 1, -0.12, sp, 0.05, 0.35, TAU, -0.08, 0.2, 0, g1, 0, 0.96], [0.4, 0, -0.12, sp, 0.05, 0.35, TAU, -0.08, 0.2, 0, g1, 0, 0.97], rest(0.6, 0, TAU)]];
    const CAST = [REST, [0.13, 1, 0.5, 0.35, -0.1, 0.2, 0.25, 0.08, -0.1, -0.05, 1, 0, 0.88], [0.25, 2, 1.5, 0.04, -0.12, 0.25, 0.1, 0.04, 0, 0.12, 1.14, 0, 1.12], [0.32, 0, 1.62, 0.4, -0.12, 0.25, 0.25, 0.12, -0.05, 0.14, 1.14, 0, 1.1], [0.4, 3, -0.24, dn - 0.05, 0.12, 0.35, -0.35, -0.27, 0.48, 0, g1, 0, 0.84], [0.5, 1, -0.18, dn + 0.03, 0.12, 0.35, -0.3, -0.24, 0.45, 0, g1, 0, 0.96], [1.0, 0, -0.2, dn, 0.12, 0.35, -0.3, -0.24, 0.44, 0, g1, 0, 0.97], rest(1.28)];
    const RS = [0, 0, 0.25, 1.2, 0.45, 5.2, 1.0, 6.0, 1.28, TAU], RG = [0, 1, 0.25, 0.9, 0.42, 1.22, 1.0, 1.15, 1.28, 1];
    g.userData.muzzle = Z.muzzle;
    return (t, s) => { const a = common(r, head, HY, t, s), { p, lag, on, c, h, n } = pick(s, ATK, CAST), mv = s.move || 0; face(g, head, bo); wear(g, r, al, br, p, a); const spin = !on && n === 2 ? kf(h, [0, 0, 0.06, 1, 0.24, 0.9, 0.42, 0]) : 0;
      head.rotation.z += -p[7] * 0.4; tf.rotation.z = 0.04 * sin(a * 2.2) + lag * 0.7; tf.rotation.x = -spin * 0.5; bd.rotation.z = 0.05 * sin(a * 2.2) - p[7] * 0.7 + lag * 0.3 + spin * 0.4; bd.rotation.x = 0.05 * sin(a * 1.7); ar.rotation.z = 0.04 * sin(a * 2.6) - p[2] * 0.35; ar.rotation.x = -spin * 0.7;
      cp.rotation.z = 0.08 * sin(a * 2) - p[7] * 0.9 - spin * 0.6 - mv * 0.15; if (tl) { tl.rotation.z = 0.13 * sin(a * 2.6 - 0.9) - p[7] * 0.6 - 0.14 - spin * 0.4 - mv * 0.12; tl.rotation.y = 0.12 * sin(a * 2.1); tl.scale.x = 1 + 0.06 * sin(a * 3.3) + spin * 0.2; }
      if (rb) { rb.rotation.y = -a * 0.7 - (on ? kf(c, RS) : 0); rg.position.y = 1.02 + 0.05 * sin(a * 1.9); rg.scale.setScalar(on ? kf(c, RG) : 1 + spin * 0.12); } }; };
  M.samyeongA = samyeong(1); M.samyeong2 = samyeong(2); M.samyeong3 = samyeong(3);

  // ================= 목책. 앞뒤(z)로 길고 적 쪽(-x)으로 비스듬한 말뚝이 나온다. 돌리지 않고 그대로 놓는다
  const fence = lv => () => { const g = new THREE.Group(), rig = new THREE.Group(), K = 'h3.fence' + lv, W3 = [0xb06a35, 0xc07a40, 0x9c5a2e], CUT = 0xf0c078, ROPE = 0xf3dc9c, n = [0, 5, 4, 4][lv], R = [0, 0.165, 0.225, 0.18][lv], tip = [0, CUT, STEEL, GOLD][lv];
    const body = part(K, () => { const o = [];
      for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * [0, 0.395, 0.5, 0.44][lv] - (lv === 3 ? 0.22 : 0), h = 1.12 + [0.06, -0.06, 0.1, -0.02, 0.05][i] + (lv - 1) * 0.06, x = 0.12 + (i % 2) * 0.05; o.push(m(G.cyl(R, R * 1.05, h, 7), W3[i % 3], [x, h / 2, z]), m(G.cone(R * 1.05, 0.36 + (lv - 1) * 0.04, 7), lv === 1 ? CUT : tip, [x, h + 0.17, z])); if (lv < 3) [0.42, 0.88].forEach(y => o.push(m(G.cyl(R + 0.045, R + 0.045, lv === 2 ? 0.13 : 0.12, 7), lv === 2 ? IRON : ROPE, [x, y, z], [0, 0, i % 2 ? 0.12 : -0.12], 1, { w: 0.04 }))); }
      [0.42, 0.88].forEach(y => o.push(m(G.cyl(0.08, 0.08, lv === 3 ? 1.3 : 1.9, 6), WOOD2, [-0.08, y, lv === 3 ? -0.25 : 0], [PI / 2, 0, 0])));   // 가로대
      [-1, 1].forEach(k => { const z = lv === 3 ? k * 0.38 + 0.02 : k * 0.42, a = [0.28, 0.08, z], b = [-0.42 - lv * 0.03, 0.92 + lv * 0.04, z], c = b.map((v, i) => v + (v - a[i]) * 0.36); o.push(rod(a, b, 0.13 + lv * 0.02, 0.12 + lv * 0.02, W3[1], 7), along(G.cone(0.135 + lv * 0.02, dist(b, c), 7), tip, b, c), along(G.cyl(0.17 + lv * 0.02, 0.17 + lv * 0.02, 0.12, 7), [0, ROPE, IRON, GOLD][lv], a.map((v, i) => v + (b[i] - v) * 0.62), b.map((v, i) => v + (b[i] - a[i]) * -0.2), { w: 0.04 })); });
      if (lv === 3) [-1, 0, 1].forEach(k => o.push(at(grp(m(G.ext([[-0.42, 0.08], [0.42, 0.08], [0.42, 1.02], [0, 1.26], [-0.42, 1.02]], 0.13, 0.02), GOLD), m(G.ext([[-0.31, 0.19], [0.31, 0.19], [0.31, 0.96], [0, 1.12], [-0.31, 0.96]], 0.21), BLUE, [0, 0, 0], [0, 0, 0], 1, F), m(G.cyl(0.15, 0.17, 0.3, 8), GOLD, [0, 0.62, 0], [PI / 2, 0, 0], 1, { w: 0.04 })), -0.16 + (k > 0 ? 0.12 : 0), 0.02, k * 0.7 - 0.02, 0, -0.62, 0, k > 0 ? 1.08 : 1.02)));
      if (lv === 3) o.push(m(G.cyl(0.055, 0.065, 2.3, 6), WOOD2, [0.24, 1.15, -0.8]), m(G.cone(0.12, 0.26, 6), GOLD, [0.24, 2.4, -0.8]));
      return grp(o); }, 0.065); rig.add(body); let fl = null; if (lv === 3) { fl = part(K + 'f', () => grp(m(sheet((u, v) => [u * 0.95, -0.62 * v * (1 - 0.15 * u) + 0.07 * sin(u * 6), 0.07 * sin(u * 6)], 6, 2, 0.06), BLUE), m(slab(0.09, 0.62, 0.1), GOLD, [0.96, -0.3, 0], [0, 0, 0.05], 1, { w: 0.04 })), 0.06); at(fl, 0.28, 2.24, -0.8); rig.add(fl); } g.add(rig);
    g.userData.anim = (t, s) => { const b = s.born ?? 9, h = s.hit || 0, k = kf(b, [0, 0.03, 0.12, 1.22, 0.18, 0.92, 0.25, 1]); rig.scale.set(kf(b, [0, 0.8, 0.12, 0.9, 0.18, 1.08, 0.25, 1]), k, 1); rig.rotation.z = h * 0.11 * sin(t * 48); rig.position.x = h * 0.05 * sin(t * 61 + 1); if (fl) { fl.rotation.y = 0.22 * sin(t * 3.4); fl.rotation.z = 0.05 * sin(t * 2.7) + h * 0.2 * sin(t * 40); } };
    g.userData.anim(0, {}); return g; };

  // ---------- 등록
  const oldH = M3_HEROES.build, oldU = M3_UNITS.build, FN = { fence: fence(1), fence2: fence(2), fence3: fence(3) };
  Object.assign(M3_HEROES.size, { gwonA: 2.8, gwon2: 3.3, gwon3: 3.8, samyeongA: 2.8, samyeong2: 3.2, samyeong3: 3.7 }); Object.assign(M3_UNITS.size, { fence: 1.7, fence2: 1.7, fence3: 2.1 });
  M3_HEROES.build = id => { if (!M[id]) return oldH(id); const g = new THREE.Group(); g.userData.anim = M[id](g); g.userData.anim(0, { move: 0, shoot: 9, stun: 0, seed: 0, cast: 9, n: 0 }); return g; };
  M3_UNITS.build = id => FN[id] ? FN[id]() : oldU(id);
})();
