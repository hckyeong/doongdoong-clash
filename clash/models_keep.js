// 우리 성 세 단계(keep1, keep2, keep3). 화면 오른쪽 끝에 서서 왼쪽(-x)의 적을 막는다. 원점은 바닥 가운데, 성벽은 앞뒤(z)로 뻗는다.
// 성문과 누각은 앞(+z)과 왼쪽(-x) 사이를 40도 비스듬히 본다. 1단계 궁수 → 2단계 화포와 망루 → 3단계 신기전 화차와 큰북.
// 육지 성(keep)은 배경 성벽과 이어지고, 바다 성(skeep)은 성문 양옆만 짧게 서 있다
for (const SEA of [false, true]) (() => {
  const NAME = SEA ? 'skeep' : 'keep';
  const { G, m, grp, at, part } = TK, { PI, sin, cos, min, max, abs, sqrt } = Math, F = { flat: true };
  const BLUE = 0x2468dd, NAVY = 0x1a49ad, RED = 0xe04a34, DRED = 0xc23a2c, GOLD = 0xffc42e, DGOLD = 0xe0901c, LGOLD = 0xfff0b0, GREEN = 0x2f9c7a, CREAM = 0xfff6e6, SKIN = 0xffd9b0, HAT = 0x343a58, INKY = 0x1c2440, WOOD = 0xb06a34, WOOD2 = 0x84492c, WOODL = 0xdda05a, IRON = 0x4b526c, STEEL = 0xe3eaf5, BRONZE = 0x4f8470, BRASS = 0xcf9f3f, POLE = 0x7a3326;
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => max(a, min(b, v)), k01 = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, O = [0, 0, 0];
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const plate = (w, h, d) => new THREE.BoxGeometry(w, h, d), pipe = (r, h, seg) => new THREE.CylinderGeometry(r, r, h, seg, 1, true), geo = (k, f, w) => part(k, f, w).geometry;
  const tris = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(2), 3)); g.computeVertexNormals(); return g; };

  // ---------- 지금 성문(world3d.js)에서 옮겨 온 도우미
  // 기와지붕: 처마 반폭 W, D / 용마루 반폭 R / 높이 h / 모서리 들림 lift / 색 [기와, 기왓골, 마루]
  const roof = (W, D, R, h, lift = 0.4, c = [0x363c50, 0x5b647e, 0xf4f6fb], royal = false) => { const nS = 8, nT = 4, P = [], Q = [], sf = (k, s, t) => { const w = mix(W, R, t), d = mix(D, 0.02, t), y = h * (0.55 * t + 0.45 * t * t) + lift * Math.pow(abs(s), 3.2) * (1 - t) * (1 - t); return k === 0 ? [w * s, y, d] : k === 1 ? [w, y, -d * s] : k === 2 ? [-w * s, y, -d] : [-w, y, d * s]; };
    for (let k = 0; k < 4; k++) for (let i = 0; i < nS; i++) { const s0 = i / nS * 2 - 1, s1 = (i + 1) / nS * 2 - 1; for (let j = 0; j < nT; j++) { const a = sf(k, s0, j / nT), b = sf(k, s1, j / nT), e = sf(k, s1, (j + 1) / nT), f = sf(k, s0, (j + 1) / nT); P.push(a, b, e, a, e, f); } const a = sf(k, s0, 0), b = sf(k, s1, 0), dn = v => [v[0], v[1] - 0.16, v[2]]; P.push(a, dn(b), b, a, dn(a), dn(b)); Q.push([0, -0.1, 0], dn(b), dn(a)); }
    const o = [m(tris(P), c[0]), m(tris(Q), POLE, O, O, 1, F)];
    const rib = (k, u, L, l1) => { const te = min(0.97, (L - abs(u)) / (L - l1)), pts = []; for (let i = 0; i <= 4; i++) { const t = i / 4 * te, p = sf(k, clamp(u / mix(L, l1, t), -1, 1), t); p[1] += 0.05; pts.push(p); } return m(G.tube(pts, 0.085, 0.06, 4, 5), c[1], O, O, 1, F); };
    // 뒤쪽 두 면은 카메라에 보이지 않아 기왓골을 붙이지 않는다
    const nx = Math.round(W / 0.23), nz = Math.round(D / 0.23); for (let i = 1; i < nx; i++) { const u = (i / nx * 2 - 1) * W; o.push(rib(0, u, W, R)); } for (let i = 1; i < nz; i++) { const u = (i / nz * 2 - 1) * D; o.push(rib(1, u, D, 0.02)); }
    for (const k of [0, 2]) for (const s of [-1, 1]) { const p = [0, 0.3, 0.65, 1].map(t => { const v = sf(k, s, t); v[1] += 0.1; return v; }), a = p[0]; p.unshift([a[0] * 1.06, a[1] + 0.14, a[2] * 1.07]); o.push(m(G.tube(p, 0.13, 0.12, 7, 6), c[2], O, O, 1, { w: 0.05 }));
      if (royal) for (const t of [0.12, 0.27, 0.42]) { const v = sf(k, s, t); o.push(m(G.ball(0.12, 1, 1.35, 1, 6), GOLD, [v[0], v[1] + 0.34, v[2]], O, 1, { w: 0.045 })); } }   // 처마 끝의 작은 금빛 장식
    o.push(m(G.tube([[-R - 0.22, h + 0.36, 0], [-R * 0.7, h + 0.14, 0], [0, h + 0.08, 0], [R * 0.7, h + 0.14, 0], [R + 0.22, h + 0.36, 0]], 0.17, 0.17, 10, 6), c[2], O, O, 1, { w: 0.05 }));
    // 용마루 끝: 보통은 흰 막음돌, 3단계 꼭대기는 크게 말려 올라간 금장식과 가운데 구슬
    for (const s of [-1, 1]) o.push(royal ? m(G.tube([[s * (R - 0.1), h + 0.2, 0], [s * (R + 0.42), h + 0.36, 0], [s * (R + 0.5), h + 0.78, 0], [s * (R + 0.12), h + 0.86, 0]], 0.26, 0.09, 8, 7), GOLD, O, O, 1, { w: 0.055 }) : m(G.box(0.26, 0.42, 0.34, 0.08), c[2], [s * (R + 0.22), h + 0.44, 0], [0, 0, -s * 0.25], 1, { w: 0.05 }));
    if (royal) o.push(m(G.lathe([[0, 0], [0.2, 0], [0.13, 0.1], [0.24, 0.26], [0.2, 0.42], [0.07, 0.52], [0, 0.72]], 10), GOLD, [0, h + 0.16, 0], O, 1, { w: 0.05 }));
    return grp(o); };
  // 벽돌 판: 폭 w, 높이 h 벽면(z=0, +z를 본다)에 돌을 붙인다. hole(y)는 그 높이에서 비워 둘 반폭
  const STONE = [0, [0xc3c8d4, 0xb4bac9, 0xd0d4dd, 0xaab0c0], [0xcfd5e2, 0xbcc4d5, 0xdde2ec, 0xb0b9cd], [0xe6e9f0, 0xd2d8e5, 0xf3f4f8, 0xc4ccdd]], BASE = [0, 0x747a90, 0x6b7594, 0x7a86ab];
  const bricks = (w, h, rh, sd, pal, hole = () => 0, bw = 0.72) => { const r = rng(sd), o = [], n = max(1, Math.round(h / rh)), H = h / n, g = 0.05; for (let i = 0; i < n; i++) { const y = (i + 0.5) * H, ho = hole(y + H * 0.35), sp = ho > 0 ? [[-w / 2, -ho], [ho, w / 2]] : [[-w / 2, w / 2]]; for (const [a, b] of sp) { const L = b - a; if (L < 0.12) continue; const k = max(1, Math.round(L / bw)), off = i % 2 ? 0.5 : 0; let x = a; for (let j = 0; j < k + (off ? 1 : 0); j++) { const e = min(b, a + (j + 1 - off) * L / k); if (e - x > 0.08) o.push(m(plate(e - x - g, H - g, 0.07), pal[r() * pal.length | 0], [(x + e) / 2, y, 0.02], O, 1, F)); x = e; } } } return grp(o); };
  // 활 쏘는 구멍: 밝은 돌테 안의 어두운 틈. z=0 벽면에 붙인다
  const slit = (x, y, lv, s = 1) => at(grp(m(plate(0.4, 0.66, 0.1), lv > 2 ? GOLD : 0xeef0f5, [0, 0, 0.05], O, 1, F), m(plate(0.2, 0.48, 0.05), INKY, [0, 0, 0.1], O, 1, F)), x, y, 0, 0, 0, 0, s);
  const merlon = (lv, x, y, z, w = 0.5, ry = 0) => { const h = [0, 0.4, 0.46, 0.46][lv], a = m(lv > 2 ? plate(w, h, 0.28) : G.box(w, h, 0.28, 0.07), STONE[lv][2], [x, y + h / 2, z], [0, ry, 0], 1, { w: 0.05 }); return SEA && lv < 3 ? a : lv < 3 ? [a, m(plate(w + 0.09, 0.1, 0.42), 0x363c50, [x, y + h + 0.03, z], [0, ry, 0], 1, { w: 0.04 }), m(plate(w + 0.05, 0.07, 0.12), 0xf4f6fb, [x, y + h + 0.1, z], [0, ry, 0], 1, F)] : [a, m(plate(w + 0.05, 0.1, 0.34), GOLD, [x, y + h, z], [0, ry, 0], 1, F)]; };
  // 앞뒤로 뻗은 성벽. x0 가운데, z0~z1, 바깥은 -x. 앞쪽 끝(+z)에도 돌을 붙인다. skip에 든 번호의 여장은 비운다(포 자리)
  const wall = (lv, x0, z0, z1, h, d, sd, o = {}) => { const L = z1 - z0, pal = STONE[lv], n = o.n || max(2, Math.round(L / 0.78)), zc = (z0 + z1) / 2, sk = o.skip || [];
    return grp(m(G.box(d, h + 0.5, L, 0.06), BASE[lv], [x0, h / 2 - 0.25, zc]), at(bricks(L, h, 0.42, sd, pal), x0 - d / 2, 0, zc, 0, -PI / 2), at(bricks(d, h, 0.42, sd + 1, pal), x0, 0, z1), at(bricks(L, h, 0.42, sd + 2, pal), x0 + d / 2, 0, zc, 0, PI / 2),
      m(plate(d + 0.1, 0.14, L + 0.06), 0xd6dae3, [x0, h + 0.02, zc], O, 1, { w: 0.045 }), lv > 2 && m(plate(d + 0.16, 0.12, L + 0.12), GOLD, [x0, h - 0.16, zc], O, 1, F),
      !SEA && Array.from({ length: max(1, Math.round(L / 0.85)) }, (_, i, k = max(1, Math.round(L / 0.85))) => m(G.box(0.5, 0.42 + 0.1 * (i * 7 % 3) / 2, L / k - 0.03, 0.12), [0x9aa1b4, 0xa9afbf, 0x8d94a9][(i + sd) % 3], [x0 - d / 2 + 0.1, 0.05, z0 + (i + 0.5) / k * L], O, 1, { w: 0.05 })),   // 받침돌
      Array.from({ length: n }, (_, i) => sk.includes(i) ? null : merlon(lv, x0 - d / 2 + 0.12, h + 0.08, z0 + (i + 0.5) / n * L, L / n * (lv < 3 && !SEA ? 0.78 : 0.64), PI / 2)), o.end ? [-1, 1].map(s => merlon(lv, x0 + s * d * 0.27, h + 0.08, z1 - 0.12, d * 0.36)) : null); };

  // ---------- 성문과 누각. 아치 가운데가 z=+GD/2, +z를 본다
  const GW = 2.9, GD = 2.2, GH = [0, 1.7, 2.55, 2.7], GX = -0.15, GZ = -0.6, GR = -40 * PI / 180, AW = [0, 0.75, 0.88, 0.9], SP = [0, 0.6, 1.0, 1.08];
  const archS = (r, sp, y0) => { const s = new THREE.Shape(); s.moveTo(-r, y0); s.lineTo(r, y0); s.lineTo(r, sp); s.absarc(0, sp, r, 0, PI, false); s.closePath(); return s; };
  const gate = lv => { const h = GH[lv], aw = AW[lv], sp = SP[lv], pal = STONE[lv], s = new THREE.Shape(), z1 = GD / 2, o = [], R = aw + 0.3, hole = y => y < sp ? R - 0.06 : y < sp + R ? sqrt(R * R - (y - sp) * (y - sp)) - 0.06 : 0;
    s.moveTo(-GW / 2, -0.5); s.lineTo(-aw, -0.5); s.lineTo(-aw, sp); s.absarc(0, sp, aw, PI, 0, true); s.lineTo(aw, -0.5); s.lineTo(GW / 2, -0.5); s.lineTo(GW / 2, h); s.lineTo(-GW / 2, h); s.closePath();
    o.push(m(G.ext(s, GD), BASE[lv]), at(bricks(GW, h, 0.42, 3 + lv, pal, hole), 0, 0, z1), at(bricks(GD, h, 0.42, 5 + lv, pal), GW / 2, 0, 0, 0, PI / 2), at(bricks(GD, h, 0.42, 7 + lv, pal), -GW / 2, 0, 0, 0, -PI / 2));
    // 아치 돌. 3단계는 금빛 돌이 섞인다
    const vs = i => lv > 2 && i % 2 === 0 ? GOLD : i % 2 ? 0xe9ecf2 : 0xd3d7e0; for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * PI; o.push(m(plate(0.31, 0.36, 0.22), vs(i), [cos(a) * (aw + 0.15), sp + sin(a) * (aw + 0.15), z1 + 0.05], [0, 0, a], 1, { w: 0.04 })); } const nq = lv > 1 ? 3 : 2; for (const q of [-1, 1]) for (let i = 0; i < nq; i++) o.push(m(plate(0.31, sp / nq, 0.22), vs(i + 1), [q * (aw + 0.15), (i + 0.5) * sp / nq, z1 + 0.05], O, 1, { w: 0.04 }));
    // 문짝: 나무 → 쇠테와 쇠못 → 붉은 칠에 금테와 금못
    const zd = z1 - 0.3, top = y => y < sp ? aw : sqrt(max(0, aw * aw - (y - sp) * (y - sp))), dc = [0, WOOD, 0x8f5530, DRED][lv], bc = [0, 0x6b3a22, IRON, GOLD][lv], sc = [0, IRON, STEEL, LGOLD][lv];
    o.push(m(G.ext(archS(aw + 0.02, sp, -0.45), 0.12), dc, [0, 0, zd], O, 1, F), m(plate(0.07, sp + aw, 0.04), INKY, [0, (sp + aw) / 2, zd + 0.08], O, 1, F)); for (const q of [-1, 1]) for (const x of [0.34, 0.64]) if (x < aw) o.push(m(plate(0.035, sp + sqrt(aw * aw - x * x), 0.03), lv > 2 ? 0x8a2420 : 0x6b3a22, [q * x, (sp + sqrt(aw * aw - x * x)) / 2, zd + 0.07], O, 1, F));
    for (const y of lv > 1 ? [0.28, 0.82, 1.36] : [0.36, 1.0]) { const w = top(y + 0.08) - 0.03; o.push(m(plate(w * 2, lv > 1 ? 0.2 : 0.12, 0.06), bc, [0, y, zd + 0.09], O, 1, F)); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) if (lv > 1 || i !== 1) o.push(m(new THREE.SphereGeometry(lv > 1 ? 0.075 : 0.055, 6, 4), sc, [q * (0.17 + i * (w - 0.27) / 2), y, zd + 0.14], O, 1, F)); }
    for (const q of [-1, 1]) o.push(m(G.torus(0.13, 0.04, 10, 5), lv > 1 ? GOLD : BRASS, [q * 0.17, lv > 1 ? 1.08 : 0.66, zd + 0.15], O, 1, F));
    // 윗단과 여장
    o.push(m(G.box(GW + 0.2, 0.2, GD + 0.2, 0.05), 0xd6dae3, [0, h + 0.04, 0])); if (lv > 1) o.push(m(plate(GW + 0.14, 0.13, GD + 0.14), lv > 2 ? GOLD : BLUE, [0, h - 0.12, 0], O, 1, F)); const n = [0, 4, 5, 5][lv]; for (let i = 0; i < n; i++) o.push(merlon(lv, ((i + 0.5) / n - 0.5) * GW, h + 0.12, z1, GW / n * 0.62)); for (const q of [-1, 1]) for (const z of [-0.75, -0.05, 0.6]) o.push(merlon(lv, q * (GW / 2), h + 0.12, z, 0.42, PI / 2));
    o.push(at(tower(lv), 0, h + 0.13, -0.25, 0, 0, 0, [0, 0.78, 0.8, 0.76][lv])); return grp(o); };
  // 누각 한 층: 폭 w, 깊이 d, 기둥 높이 h. 붉은 기둥, 창, 단청 띠
  const storey = (lv, w, d, h, y, nx) => { const o = [m(G.box(w, h, d, 0.05), lv > 2 ? 0xffd98a : 0xe6c79a, [0, y + h / 2, 0]), m(plate(w + 0.2, 0.24, d + 0.2), DRED, [0, y + 0.12, 0], O, 1, F)], sx = (w - 0.1) / nx, W2 = w / 2 + 0.12, D2 = d / 2 + 0.13, pane = (x, z, ry, ww) => at(grp(m(plate(ww, h * 0.56, 0.05), lv > 2 ? 0xfff0b0 : 0x4a9e84, O, O, 1, F), [-0.25, 0.25].map(q => m(plate(0.055, h * 0.56, 0.04), POLE, [q * ww, 0, 0.03], O, 1, F)), m(plate(ww, 0.055, 0.04), POLE, [0, 0, 0.03], O, 1, F)), x, y + h * 0.6, z, 0, ry);
    for (let i = 0; i < nx; i++) { const x = ((i + 0.5) / nx - 0.5) * w; o.push(pane(x, d / 2 + 0.02, 0, sx * 0.7)); } o.push(pane(w / 2 + 0.02, 0, PI / 2, d * 0.55));
    const col = (x, z) => o.push(m(G.cyl(0.13, 0.14, h + 0.1, 8), RED, [x, y + h / 2, z], O, 1, { w: 0.045 }), lv > 2 && m(G.cyl(0.16, 0.16, 0.13, 8), GOLD, [x, y + h * 0.9, z], O, 1, F)); for (let i = 0; i <= nx; i++) for (const q of [-1, 1]) col((i / nx * 2 - 1) * W2, q * D2); for (const q of [-1, 1]) col(q * W2, 0);
    const Y = y + h + 0.13, bw = W2 * 2 + 0.36, bd = D2 * 2 + 0.36, cs = lv > 2 ? [RED, 0xffffff, BLUE, GOLD] : [RED, BLUE], n = Math.round(bw / (lv > 2 ? 0.34 : 0.48)), nd = Math.round(bd / (lv > 2 ? 0.34 : 0.48)); o.push(m(G.box(bw, 0.28, bd, 0.04), GREEN, [0, Y, 0]), m(plate(bw + 0.05, 0.09, bd + 0.05), GOLD, [0, Y - (lv > 2 ? 0.1 : 0), 0], O, 1, F));
    for (let i = 0; i < n; i++) o.push(m(plate(0.2, 0.19, 0.06), cs[i % cs.length], [((i + 0.5) / n - 0.5) * bw, Y + (lv > 2 ? 0.04 : 0), bd / 2 + 0.01], O, 1, F)); for (let i = 0; i < nd; i++) o.push(m(plate(0.06, 0.19, 0.2), cs[i % cs.length], [bw / 2 + 0.01, Y + (lv > 2 ? 0.04 : 0), ((i + 0.5) / nd - 0.5) * bd], O, 1, F)); return o; };
  // 검은 기와. 용마루는 1단계에 흰색, 강화하면 빨간색(3단계는 끝에 금장식)
  const TILE = [0, [0x363c50, 0x5b647e, 0xf4f6fb], [0x363c50, 0x5b647e, 0xe03a2e], [0x2b3044, 0x515a75, 0xe03a2e]];
  const tower = lv => lv < 3 ? grp(storey(lv, 2.7, 1.7, 0.95, 0, 3), at(roof(2.35, 1.85, 1.3, 1.25, 0.42, TILE[lv]), 0, 1.36, 0))
    : grp(storey(3, 2.8, 1.75, 0.85, 0, 3), at(roof(2.45, 1.95, 1.75, 0.85, 0.42, TILE[3]), 0, 1.24, 0), storey(3, 2.15, 1.2, 0.76, 1.76, 3), at(roof(2.05, 1.6, 1.1, 1.05, 0.46, TILE[3], true), 0, 2.9, 0));
  const inGate = (x, y, z) => [GX + x * cos(GR) + z * sin(GR), y, GZ - x * sin(GR) + z * cos(GR)];

  // ---------- 화포(+x를 본다). 포신만 따로 구워 뒤로 물러나게 한다
  const barrel = gold => { const k = gold ? GOLD : BRASS, S = [0, 0, -PI / 2], rg = (r, w, x, c = k) => m(G.cyl(r, r, w, 12), c, [x, 0, 0], S); return grp(m(G.lathe([[0, -0.78], [0.26, -0.74], [0.35, -0.6], [0.34, 0], [0.3, 0.6], [0.3, 0.98]], 12), BRONZE, O, S), m(G.ball(0.13, 1, 1, 1, 8), k, [-0.86, 0, 0]), rg(0.4, 0.13, -0.54), rg(0.385, 0.11, -0.02), rg(0.35, 0.11, 0.54), gold && rg(0.38, 0.09, -0.28),
    m(G.lathe([[0.3, 0.9], [0.42, 0.94], [0.5, 1.06], [0.5, 1.24], [0.45, 1.3], [0.33, 1.3], [0.28, 1.14]], 14), k, O, S), m(G.cyl(0.32, 0.32, 0.02, 14), 0x141a33, [1.24, 0, 0], S, 1, F), [-0.16, 0.3].map(x => m(G.torus(0.13, 0.05, 7, 4), k, [x, 0.41, 0]))); };
  const carriage = gold => grp(m(plate(1.5, 0.2, 0.62), WOOD, [0.02, 0.44, 0]), [-1, 1].map(s => [m(plate(0.86, 0.3, 0.15), WOOD, [-0.02, 0.64, 0.34 * s]), m(plate(0.3, 0.26, 0.17), WOODL, [0.14, 0.8, 0.35 * s]), [-0.5, 0.56].map(x => [m(G.cyl(0.32, 0.32, 0.17, 12), WOOD2, [x, 0.32, 0.48 * s], [PI / 2, 0, 0]), m(G.cyl(0.21, 0.21, 0.18, 10), WOOD, [x, 0.32, 0.49 * s], [PI / 2, 0, 0], 1, F), m(G.cyl(0.09, 0.09, 0.25, 8), gold ? GOLD : IRON, [x, 0.32, 0.49 * s], [PI / 2, 0, 0], 1, F)])]), m(plate(0.16, 0.22, 0.76), gold ? GOLD : WOODL, [0.78, 0.46, 0]));

  // ---------- 궁수: 작은 머리와 활. +x를 본다. drawn이면 화살을 메긴 모습
  const archer = drawn => grp(m(G.lathe([[0, 0], [0.34, 0], [0.31, 0.2], [0.2, 0.5], [0, 0.54]], 10), BLUE), m(G.cyl(0.3, 0.32, 0.09, 10), NAVY, [0, 0.16, 0], O, 1, F), m(G.ball(0.28, 1, 0.94, 1, 10), SKIN, [0, 0.7, 0]), [-1, 1].map(s => m(G.ball(0.055, 0.5, 1.5, 1, 6), 0x1a2140, [0.265, 0.68, 0.11 * s], O, 1, F)),
    m(G.cyl(0.43, 0.45, 0.06, 12), HAT, [-0.02, 0.86, 0], [0, 0, 0.12]), m(G.dome(0.29, 0.95, 10), HAT, [-0.03, 0.88, 0], [0, 0, 0.12]), m(G.cyl(0.3, 0.3, 0.07, 10), CREAM, [-0.03, 0.92, 0], [0, 0, 0.12], 1, F), m(G.ball(0.12, 1, 1.1, 1, 7), 0xe44036, [-0.07, 1.2, 0], O, 1, { w: 0.045 }),
    m(G.cap(0.085, 0.5, 6), BLUE, [0.3, 0.42, 0.12], [0, 0.25, -PI / 2 + 0.12]), m(G.ball(0.1, 1, 1, 1, 7), SKIN, [0.55, 0.46, 0.06], O, 1, { w: 0.04 }),
    m(G.tube([[0.38, 1.02, 0.04], [0.5, 0.86, 0.05], [0.62, 0.62, 0.06], [0.58, 0.46, 0.06], [0.62, 0.3, 0.06], [0.5, 0.06, 0.05], [0.38, -0.1, 0.04]], 0.05, 0.05, 12, 5), 0xb4702c, O, O, 1, { w: 0.045 }), drawn ? [m(G.tube([[0.38, 1.0, 0.04], [0.16, 0.46, 0.05], [0.38, -0.08, 0.04]], 0.018, 0.018, 6, 4), 0xffffff, O, O, 1, F), m(pipe(0.03, 0.75, 5), WOODL, [0.5, 0.47, 0.06], [0, 0, -PI / 2], 1, F), m(G.cone(0.075, 0.2, 6), STEEL, [0.94, 0.47, 0.06], [0, 0, -PI / 2], 1, { w: 0.035 })] : m(G.tube([[0.38, 1.0, 0.04], [0.37, 0.46, 0.05], [0.38, -0.08, 0.04]], 0.018, 0.018, 4, 4), 0xffffff, O, O, 1, F));

  // ---------- 신기전 화차(+x를 본다). 벌집 구멍마다 화살. BOX는 기울어진 발사통의 자리
  const BOX = [-0.05, 1.16, 0, 0.58], HOLES = Array.from({ length: 5 }, (_, j) => Array.from({ length: j % 2 ? 6 : 7 }, (_, i) => [(j - 2) * 0.19, (i - (j % 2 ? 2.5 : 3)) * 0.215])).flat();
  const hwacha = () => grp([-1, 1].map(s => at(grp(m(G.torus(0.46, 0.09, 16, 5), WOOD2), m(G.torus(0.53, 0.04, 16, 4), GOLD), m(G.cyl(0.42, 0.42, 0.04, 12), 0x5a2f22, O, [PI / 2, 0, 0], 1, F), [0, 1, 2].map(i => m(plate(0.86, 0.1, 0.1), WOODL, O, [0, 0, i * PI / 3 + 0.3], 1, F)), m(G.cyl(0.14, 0.14, 0.26, 8), GOLD, O, [PI / 2, 0, 0], 1, F)), -0.05, 0.54, 0.92 * s)), m(G.box(1.75, 0.2, 1.3, 0.05), WOOD, [0, 0.66, 0]), m(plate(1.8, 0.08, 1.34), GOLD, [0, 0.72, 0], O, 1, F), m(G.box(0.24, 0.6, 1.1, 0.05), WOOD2, [-0.72, 0.32, 0]), m(G.box(0.22, 0.6, 1.1, 0.05), WOOD2, [0.55, 0.9, 0]),
    at(grp(m(G.box(1.2, 1.12, 1.62, 0.06), 0xc27a40), [-0.36, 0.44].map(x => m(plate(0.17, 1.2, 1.7), x > 0 ? GOLD : BLUE, [x, 0, 0], O, 1, { w: 0.045 })), [-1, 1].map(s => [m(G.cyl(0.24, 0.24, 0.06, 12), GOLD, [0.04, 0, 0.82 * s], [PI / 2, 0, 0], 1, F), m(G.cyl(0.15, 0.15, 0.08, 10), BLUE, [0.04, 0, 0.82 * s], [PI / 2, 0, 0], 1, F)]), m(plate(0.05, 0.96, 1.46), 0xf0c078, [0.6, 0, 0], O, 1, F), HOLES.map(([y, z]) => m(new THREE.CircleGeometry(0.092, 6), 0x3a2230, [0.63, y, z], [0, PI / 2, 0], 1, F))), ...BOX.slice(0, 3), 0, 0, BOX[3]));
  const rockets = () => grp(HOLES.map(([y, z], i) => { const x = 0.62 + (i * 7 % 3) * 0.05; return [m(pipe(0.035, 0.4, 5), WOODL, [x + 0.12, y, z], [0, 0, -PI / 2], 1, F), m(pipe(0.07, 0.2, 6), 0xe44036, [x + 0.24, y, z], [0, 0, -PI / 2], 1, F), m(G.cone(0.085, 0.26, 5), STEEL, [x + 0.46, y, z], [0, 0, -PI / 2], 1, { w: 0.035 })]; }));

  // ---------- 큰북(+z를 본다)
  const drum = () => grp(m(G.lathe([[0, -0.26], [0.6, -0.26], [0.7, -0.1], [0.7, 0.1], [0.6, 0.26], [0, 0.26]], 20), 0xe44036, O, [PI / 2, 0, 0]), m(G.torus(0.6, 0.07, 22, 5), GOLD, [0, 0, 0.26], O, 1, { w: 0.045 }), m(new THREE.CircleGeometry(0.57, 22), CREAM, [0, 0, 0.275], O, 1, F), m(new THREE.RingGeometry(0.24, 0.33, 18), GOLD, [0, 0, 0.285], O, 1, F), m(new THREE.CircleGeometry(0.24, 18), BLUE, [0, 0, 0.285], O, 1, F), Array.from({ length: 12 }, (_, i) => m(new THREE.SphereGeometry(0.05, 5, 3), LGOLD, [cos(i * PI / 6) * 0.6, sin(i * PI / 6) * 0.6, 0.33], O, 1, F)));
  const drumStand = () => grp([-1, 1].map(s => m(G.box(0.15, 1.75, 0.18, 0.04), DRED, [0.8 * s, 0.05, 0])), m(G.box(2.0, 0.17, 0.24, 0.05), DRED, [0, 0.92, 0]), [-1, 1].map(s => m(G.ball(0.12, 1, 1, 1, 8), GOLD, [1.02 * s, 0.98, 0])), m(G.box(1.95, 0.18, 0.62, 0.05), WOOD2, [0, -0.86, 0]), [-1, 1].map(s => m(G.box(0.2, 0.5, 0.4, 0.05), WOOD2, [0.6 * s, -1.1, -0.1])));

  // ---------- 깃발: 깃대까지 한 덩어리. 물결을 여러 장 구워 두고 갈아 끼운다(그리기 1번)
  const NF = 12;
  const sheet = (fn, nu, nv, th) => { const V = [], A = new THREE.Vector3(), B = new THREE.Vector3(), e = 0.01, pos = [], idx = [], id = (i, j, k) => k * (nu + 1) * (nv + 1) + j * (nu + 1) + i;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = fn(u, v), a = fn(u + e, v), b = fn(u - e, v), c = fn(u, v + e), d = fn(u, v - e); A.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); B.set(c[0] - d[0], c[1] - d[1], c[2] - d[2]); A.cross(B).normalize(); V.push([p, [A.x, A.y, A.z]]); }
    for (const s of [0.5, -0.5]) for (const [p, n] of V) pos.push(p[0] + n[0] * th * s, p[1] + n[1] * th * s, p[2] + n[2] * th * s);
    const n = V.length, side = (a, b) => idx.push(a, a + n, b, b, a + n, b + n); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id(i, j, 0), b = id(i + 1, j, 0), c = id(i + 1, j + 1, 0), d = id(i, j + 1, 0); idx.push(a, b, c, a, c, d, a + n, c + n, b + n, a + n, d + n, c + n); }
    for (let i = 0; i < nu; i++) { side(id(i, 0, 0), id(i + 1, 0, 0)); side(id(i + 1, nv, 0), id(i, nv, 0)); } for (let j = 0; j < nv; j++) { side(id(0, j + 1, 0), id(0, j, 0)); side(id(nu, j, 0), id(nu, j + 1, 0)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  // H 깃대 높이, w×h 천, lv 단계, f 몇 번째 물결
  const flag = (H, w, h, lv, f) => { const ph = f / NF * PI * 2, S = (u, v) => [0.05 + u * w * (0.97 + 0.03 * cos(ph)), H - 0.12 - h * v * (1 - 0.1 * u) + 0.055 * w * sin(u * 5.5 - ph) * u - 0.05 * w * u, 0.1 * w * sin(u * 6 - ph + v * 0.5) * (0.25 + 0.75 * u)], r = 0.05 + lv * 0.018, uw = h / w * 0.27, o = [], dot = (q, c, dz) => m(tris(Array.from({ length: 14 }, (_, i) => { const P = a => { const p = S(0.48 + cos(a) * uw * q, 0.5 + sin(a) * 0.27 * q); p[2] += dz; return p; }, C0 = S(0.48, 0.5); C0[2] += dz; const a = i / 14 * PI * 2, b = (i + 1) / 14 * PI * 2; return dz > 0 ? [C0, P(b), P(a)] : [C0, P(a), P(b)]; })), c, O, O, 1, F);
    o.push(m(G.cyl(r, r * 1.2, H + 0.1, 7), lv > 2 ? 0x9c3a2a : POLE, [0, H / 2 - 0.05, 0]), m(G.lathe([[0, 0], [r * 1.9, 0.02], [r * 1.3, 0.09], [r * 2.2, 0.2], [r * 1.4, 0.32], [0, lv > 2 ? 0.46 : 0.36]], 8), GOLD, [0, H, 0]), m(sheet(S, 10, 3, 0.06), BLUE));
    for (const q of [1, -1]) o.push(dot(1, GOLD, 0.06 * q), lv > 1 && dot(0.66, lv > 2 ? NAVY : BLUE, 0.075 * q), lv > 2 && dot(0.36, GOLD, 0.09 * q));
    if (lv > 1) { const E = []; for (let i = 0; i <= 6; i++) E.push(S(i / 6, 0)); for (let i = 1; i <= 3; i++) E.push(S(1, i / 3)); for (let i = 5; i >= 0; i--) E.push(S(i / 6, 1)); o.push(m(G.tube(E, 0.035 + lv * 0.014, 0.035 + lv * 0.014, 26, 4), lv > 2 ? GOLD : CREAM, O, O, 1, F)); }
    if (lv > 2) for (const v of [0.1, 0.37, 0.64, 0.91]) { const p = S(1, v); o.push(m(G.cone(0.13, 0.42, 5), 0xe44036, [p[0] + 0.2, p[1], p[2]], [0, 0, -PI / 2], 1, { w: 0.045 })); } return grp(o); };

  // ---------- 단계마다 다른 배치. guns: [x, y, z, 배율, 포구멍인가], men: [x, y, z], flags: [x, 바닥 y, z, 깃대 높이, 천 너비, 천 높이]
  const WX = 0.65, BX = -1.2, WD = 1.25;
  const PLAN = {
    1: { top: 4.5, wh: SEA ? 1.4 : 1.5, guns: [], men: [[WX - 0.1, SEA ? 1.48 : 1.58, 2.2], [BX - 0.1, SEA ? 1.48 : 1.58, -2.4]], flags: [[BX + 0.2, SEA ? 1.4 : 1.5, -3.25, 2.8, 1.15, 0.8], [1.0, 0, -1.7, 4.15, 1.15, 0.8]] },
    2: { top: 5.5, wh: 1.95, guns: [[WX + 0.05, 2.0, 2.95, 0.9], [WX + 0.05, 2.0, 1.55, 0.9]], men: [[BX - 0.2, 3.0, -2.66], inGate(-1.0, 2.4, 0.84)], flags: [[BX + 0.75, 1.95, -3.4, 3.4, 1.65, 1.15], [1.0, 0, -1.7, 5.1, 1.4, 1.0]] },
    3: { top: 6.5, wh: 2.1, guns: [[WX - 0.42, 0.72, 2.62, 0.86, 1], [WX, 2.15, 1.42, 0.86], [BX + 0.05, 2.15, -2.05, 0.86], [BX + 0.05, 2.15, -3.0, 0.86]], men: [inGate(-1.0, 2.53, 0.84), inGate(0.9, 2.53, 0.84)], flags: [[BX + 0.02, 2.1, -3.4, 4.2, 2.4, 1.65], [1.05, 0, -1.8, 6.0, 1.6, 1.15]] }
  };
  const YAW = PI + 0.2, HW = [WX - 0.05, 2.98, 2.62, PI + 0.5, 0.92], DR = SEA ? [WX, 1.42, 3.42] : [WX, 2.92, 3.95];
  const body = lv => { const Z = PLAN[lv], h = Z.wh, o = [at(gate(lv), GX, 0, GZ, 0, GR)];
    if (lv === 1) o.push(wall(1, WX, 0.5, 3.4, h, WD, 11, SEA ? { end: 1, n: 4 } : { n: 3 }), wall(1, BX, -3.5, -1.2, h, WD, 21, { n: SEA ? 3 : 2 }), [1.3, 2.7].map(z => at(slit(0, 0.8, 1), WX - WD / 2, 0, z, 0, -PI / 2)), SEA && at(slit(0, 0.8, 1), WX, 0, 3.42), at(slit(0, 0.8, 1), BX - WD / 2, 0, -2.4, 0, -PI / 2));
    if (lv === 2) { const y = 2.9, z = -2.72; o.push(wall(2, WX, 0.5, 3.45, h, WD, 12, { n: 4, skip: [1, 3] }), wall(2, BX, -2.1, -1.2, h, WD, 22, { n: 1 }), wall(2, BX, -3.4, -2.04, y, 1.34, 32, { n: 2, end: 1 }));
      // 옆 망루: 높은 돌기단 위에 기둥 넷과 작은 기와지붕
      o.push([-1, 1].map(a => [-1, 1].map(b => m(G.cyl(0.08, 0.09, 1.25, 7), RED, [BX + a * 0.52, y + 0.68, z + b * 0.5], O, 1, { w: 0.045 }))), m(G.box(1.3, 0.16, 1.26, 0.04), GREEN, [BX, y + 1.32, z]), m(plate(1.34, 0.06, 1.3), GOLD, [BX, y + 1.32, z], O, 1, F), at(roof(1.5, 1.5, 0.45, 1.05, 0.34, TILE[2]), BX, y + 1.44, z, 0, 0, 0, 0.62));
      o.push(at(slit(0, 2.35, 2), BX, 0, -2.02), at(slit(0, 1.9, 2), BX - 0.67, 0, z, 0, -PI / 2), SEA && [-0.28, 0.28].map(q => at(slit(q, 1.0, 2), WX, 0, 3.47)), [1.0, 2.0, 2.95].map(q => at(slit(0, 0.95, 2), WX - WD / 2, 0, q, 0, -PI / 2))); }
    if (lv === 3) { const y = 2.86; o.push(!SEA && wall(1, WX, 3.2, 4.6, 1.5, WD, 43, { n: 2, skip: [0, 1] }), wall(3, WX, 0.5, 2.0, h, WD, 13, { n: 3, skip: [1] }), wall(3, BX, -3.5, -1.2, h, WD, 23, { n: 5, skip: [1, 3] }), wall(3, WX, 1.92, 3.3, y - 0.14, 1.5, 33, { n: 2, skip: [0, 1] }));
      // 화차를 올린 포대: 넓은 나무 바닥과 금테
      o.push(m(G.box(1.95, 0.2, 1.8, 0.05), WOOD, [WX, y + 0.02, 2.6]), m(plate(2.0, 0.09, 1.85), GOLD, [WX, y + 0.02, 2.6], O, 1, F), at(drumStand(), ...DR), [0.95].map(q => at(slit(0, 1.0, 3), WX - WD / 2, 0, q + 0.2, 0, -PI / 2)), [-2.9, -1.9].map(q => at(slit(0, 1.0, 3), BX - WD / 2, 0, q, 0, -PI / 2)));
      // 포구멍: 금테 두른 어두운 창
      o.push(at(grp(m(plate(1.0, 0.98, 0.12), GOLD, [0, 0, 0.04]), m(plate(0.8, 0.78, 0.06), INKY, [0, 0, 0.09], O, 1, F)), WX - 0.75, 1.5, 2.62, 0, -PI / 2)); }
    for (const [x, gy, z, s, port] of Z.guns) if (!port) o.push(at(carriage(lv > 2), x, gy + 0.08, z, 0, YAW, 0, s)); return grp(o); };

  const keep = lv => { const Z = PLAN[lv], K = NAME + lv + '.', g = new THREE.Group(), rig = grp(part(K + 'body', () => body(lv), 0.065)), guns = [], v = new THREE.Vector3(); g.add(rig);
    for (const [x, y, z, s] of Z.guns) { const h = grp(part(K + 'gun', () => barrel(lv > 2), 0.07)), q = at(grp(at(h, 0.16, 0.94, 0, 0, 0, 0.1)), x, y + 0.08, z, 0, YAW, 0, s); rig.add(q); guns.push(h.children[0]); }
    const A = [0, 1].map(d => geo('keep.archer' + d, () => archer(d), 0.05)), men = Z.men.map(([x, y, z], i) => { const a = part('keep.archer1', null), q = at(grp(a), x, y, z, 0, PI + (lv > 1 && !(lv === 2 && !i) ? 0.55 : 0.3), 0, lv < 2 ? 1.02 : 0.95); rig.add(q); return a; });
    const flags = Z.flags.map(([x, y, z, H, w, h], i) => { const fr = Array.from({ length: NF }, (_, f) => geo(K + 'flag' + i + '.' + f, () => flag(H, w, h, lv, f), 0.055)), q = part(K + 'flag' + i + '.0', null); at(q, x, y, z); q.userData.fr = fr; rig.add(q); return q; });
    let hw = null, rk = null, dr = null; if (lv > 2) { hw = grp(part('keep.hwacha', hwacha, 0.06)); at(hw, ...HW.slice(0, 3), 0, HW[3], 0, HW[4]); const tilt = grp(); at(tilt, ...BOX.slice(0, 3), 0, 0, BOX[3]); rk = part('keep.rockets', rockets, 0.035); tilt.add(rk); hw.add(tilt); dr = part('keep.drum', drum, 0.055); at(dr, ...DR); rig.add(hw, dr); }
    // 쏘는 자리는 실제로 놓인 조각에서 잰다. 아직 없는 무기는 놓일 자리로 채운다
    g.updateMatrixWorld(true); const pt = (o, x, y, z) => o.localToWorld(v.set(x, y, z)).toArray().map(n => +n.toFixed(2)), M = { a: men.map(o => pt(o, 0.95, 0.47, 0.06)), b: guns.length ? guns.map(o => pt(o, 1.35, 0, 0)) : [[-0.4, 2.3, 1.5]], c: rk ? [pt(rk, 1.1, 0, 0)] : [[-0.2, [0, 2.6, 4.6][lv], 2.9]] };
    g.userData.muzzles = { a: M.a[0], b: M.b[0], c: M.c[0] }; g.userData.muzzleAll = M; g.userData.muzzle = M.a[0];   // muzzleAll: 같은 무기가 여럿일 때 저마다의 자리

    g.userData.anim = (t, s = {}) => { const sh = s.shot || {}, a = sh.a ?? 9, b = sh.b ?? 9, c = sh.c ?? 9, hit = clamp(s.hit || 0, 0, 1), dmg = s.dmg || 0, born = s.born ?? 9, kick = (h, d = 0) => h < d ? 0 : k01(h, d, d + 0.05) * (1 - k01(h, d + 0.1, d + 0.4)), kb = kick(b), kc = kick(c);
      // 세워질 때: 땅속에서 솟아 살짝 늘어났다가 눌린다
      const p = clamp(born / 0.35, 0, 1), up = 1 - (1 - p) * (1 - p), sq = born < 0.35 ? 0.1 * sin(p * PI) : born < 0.55 ? -0.05 * sin((born - 0.35) / 0.2 * PI) : 0;
      rig.position.set(0.05 * sin(t * 83) * hit + 0.03 * kb, -(Z.top + 0.6) * (1 - up), 0); rig.rotation.z = 0.012 * sin(t * 61) * hit; rig.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5); rig.visible = born > 0.001;
      flags.forEach((q, i) => { q.geometry = q.userData.fr[((t * (1.05 + i * 0.12) + i * 0.4) * NF % NF + NF) % NF | 0]; const d = i ? 0 : 0.34 * k01(dmg, 0.5, 0.56) + 0.5 * k01(dmg, 0.8, 0.86); q.rotation.set(d * 0.25, 0, d + 0.02 * sin(t * 1.7 + i * 2)); });
      men.forEach((q, i) => { const k = kick(a, i * 0.05); q.geometry = A[a < 0.5 + i * 0.05 ? 0 : 1]; q.rotation.z = 0.32 * k; q.position.set(-0.12 * k, 0.02 * (1 + sin(t * 2.4 + i * 2)) + 0.08 * k, 0); });
      guns.forEach((q, i) => { const k = kick(b, i * 0.04), z = b < 0.16 ? sin(b / 0.16 * PI) * 0.12 : 0; q.position.x = -0.42 * k; q.rotation.z = 0.1 * k; q.scale.set(1 - z, 1 + z, 1 + z); });
      if (hw) { hw.position.set(HW[0] + 0.2 * kc, HW[1] + 0.05 * kc, HW[2]); hw.rotation.z = 0.12 * kc; rk.visible = !(c > 0.03 && c < 0.55); rk.position.x = c < 0.8 ? -0.45 * (1 - k01(c, 0.55, 0.8)) * (c > 0.03 ? 1 : 0) : 0; const d = max(kc, kb), e = 1 + 0.02 * sin(t * 5) + 0.1 * d; dr.scale.set(e, e, 1 + 0.15 * d); } };
    g.userData.anim(0, {}); return g; };

  const old = M3_UNITS.build, make = { [NAME + 1]: () => keep(1), [NAME + 2]: () => keep(2), [NAME + 3]: () => keep(3) };
  Object.assign(M3_UNITS.size, { [NAME + 1]: 7, [NAME + 2]: 7.6, [NAME + 3]: 8.4 });
  M3_UNITS.build = id => make[id] ? make[id]() : old(id);
})();
