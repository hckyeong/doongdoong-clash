// 조선 장수의 지휘선. 장수 모형(yiA …)을 그대로 갑판에 세워 배와 한 모형으로 만든다: yiA_sea, yi2_sea … na3_sea. models_hero3.js 다음에 붙인다.
// 앞은 +x, 물 높이는 boat·panok과 같다(배 바닥 -0.42). 바닥이 평평하고 뱃머리가 넓고 네모지다. 장수가 가려지지 않게 뱃전을 낮게 둔다.
(() => {
  const { G, m, grp, at, part } = TK, { sin, cos, abs, min, max, exp, atan2, PI } = Math, S2 = [-1, 1], N3 = [0, 0, 0], flat = { flat: true }, thin = { w: .04 };
  const c = { blue: 0x2468dd, navy: 0x1a49ad, sky: 0x4f93f2, teal: 0x1f9c9a, white: 0xfff6e6, wood: 0xa8623a, woodD: 0x84492c, woodL: 0xdda05a, line: 0xb4713a, gold: 0xffc42e, goldD: 0xe0901c, steel: 0xe3eaf5, iron: 0x4b526c, ironL: 0x6d7592, bronze: 0x4f8470, red: 0xe44036, redD: 0xb3262e, eye: 0x1a2140, hole: 0x141a33, fireY: 0xffe14a, paper: 0xffedbf, slate: 0x525a78 };
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), k01 = (x, a, b) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const geoOf = P => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };

  // ---------- 도형 도우미. loft·sheet·깃발은 models_sea.js와 같은 방식이다. open이면 양 끝을 막지 않는다
  const loft = (rings, open) => { const P = [], tri = (...a) => a.forEach(p => P.push(...p)), n = rings[0].length, mid = r => r.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + p[2] / n], [0, 0, 0]);
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, a = rings[i], b = rings[i + 1]; tri(a[j], b[j], a[e]); tri(a[e], b[j], b[e]); }
    if (!open) { const a = rings[0], b = rings[rings.length - 1], ca = mid(a), cb = mid(b); for (let j = 0; j < n; j++) { const e = (j + 1) % n; tri(ca, a[j], a[e]); tri(cb, b[e], b[j]); } } return geoOf(P); };
  const sheet = (f, u0, u1, v0, v1, d, nu = 5, nv = 1) => { const R = [], back = f(u1, v0)[0] > f(u0, v0)[0]; for (let j = 0; j <= nv; j++) { const L = []; for (let i = 0; i <= nu; i++) L.push(f(u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / nv)); if (back) L.reverse(); R.push([...L.map(([x, y, z]) => [x, y, z + d]), ...L.slice().reverse().map(([x, y, z]) => [x, y, z - d])]); } return loft(R); };
  const flag = (key, W, H, rim, deco, tail = .25) => part(key, () => { const f = (u, v) => [-u * W * (1 - tail * u * u * (1 - abs(2 * v - 1))), (v - .5) * H - sin(u * 4) * .06, sin(u * 5.2) * .12 * min(1, u * 2)]; return grp(m(sheet(f, 0, 1, 0, 1, .03, 6, 2), c.blue), [[0, .12], [.88, 1]].map(([a, b]) => m(sheet(f, 0, 1, a, b, .045, 6), rim, N3, N3, 1, flat)), deco(f)); }, .07);
  const disc = (f, u, v, r, col, d = .24) => m(G.cyl(r, r, d, 14), col, f(u, v), [PI / 2, 0, 0], 1, flat);
  const mast = (x, y0, y1, z = 0, r = .07) => [m(G.cyl(r * .8, r, y1 - y0, 7), c.wood, [x, (y0 + y1) / 2, z]), m(G.ball(r * 1.7, 1, 1, 1, 8), c.gold, [x, y1 + .04, z])];
  const rod = (a, b, r0, r1, col, seg = 7, o) => m(G.tube([a, a.map((v, i) => (v + b[i]) / 2), b], r0, r1, 1, seg), col, N3, N3, 1, o);
  const oar = (x, s, y, z) => at(grp(m(bx(.95, .08, .08), c.woodL, [.42, 0, 0]), m(bx(.42, .07, .24), c.woodL, [1.02, 0, 0])), x, y, z * s, 0, -s * (PI / 2 + .32), -.72);

  // ---------- 배 몸통. o: 뒤끝 x0, 앞끝 x1, 반폭 W, 뱃머리 반폭 bw, 뒤 반폭 sw, 갑판 높이 dk, 뱃전 높이 wl, 색 side·trim·rail
  const line = o => [[o.x1, o.bw, .2], [o.x1 - .32, (o.bw + o.W * 1.4) / 2.4, .1], [o.x1 - .95, o.W, 0], [o.x0 + .7, o.W, 0], [o.x0 + .25, o.W * .95, .06], [o.x0, o.sw, .15]];
  const ring = (o, y, kx = 1, kz = 1, up = 0, d = 0) => { const q = (o.x0 + o.x1) / 2, h = line(o).map(([x, z, u]) => [q + (x - q) * kx - Math.sign(x - q) * d, y + u * up, z * kz - d]); return [...h, ...h.slice().reverse().map(([x, y1, z]) => [x, y1, -z])]; };
  // 뱃전 위의 자리: x에서의 반폭과 그 자리의 방향
  const edge = (o, x) => { const L = line(o); let i = 0; while (i < L.length - 2 && x < L[i + 1][0]) i++; const [a, b] = [L[i], L[i + 1]], k = (a[1] - b[1]) / (a[0] - b[0]); return [b[1] + (x - b[0]) * k, k]; };
  const onSide = (o, x, y, s, out, ...kids) => { const [z, k] = edge(o, x); return at(grp(kids), x, y, (z + out) * s, 0, -atan2(k * s, 1), 0); };
  const hull = o => { const B = (y0, a0, b0, y1, a1, b1, col, w) => m(loft([ring(o, y0, a0, b0), ring(o, y1, a1, b1)]), col, N3, N3, 1, w), D = o.dk, T = D + o.wl;
    const wall = (y0, y1, d0, d1, up0, col, w) => m(loft([ring(o, y0, 1, 1, up0, d0), ring(o, y1, 1, 1, 1, d0), ring(o, y1, 1, 1, 1, d1), ring(o, y0, 1, 1, up0, d1), ring(o, y0, 1, 1, up0, d0)], true), col, N3, N3, 1, w);
    return [B(-.42, .76, .66, -.04, .9, .86, c.woodD), B(-.04, .9, .86, .2, .96, .94, c.wood), B(.2, 1.02, 1.04, .3, 1.025, 1.05, o.trim), B(.3, .97, .95, D, 1, 1, o.side), wall(D - .02, T, 0, .1, 0, o.side), wall(T, T + .1, -.05, .15, 1, o.rail),
      B(D - .03, .95, .9, D + .02, .95, .9, c.woodL, flat), [-1.25, -.75, -.25, .25, .75, 1.2].map(x => { const z = edge(o, x)[0] - .1; return m(bx(.045, .02, z * 2), c.line, [x, D + .025, 0], N3, 1, flat); }),
      // 네모진 뱃머리 판의 널 이음
      [-.6, -.2, .2, .6].map(z => m(bx(.05, D + o.wl - .3, .05), o.trim, [o.x1 + .01, (D + o.wl + .4) / 2, z * o.bw], N3, 1, flat))]; };

  // ---------- 싣는 것
  const barrel = (o, x, s, r, L, col, trim) => { const y = o.dk + o.wl - .22; return onSide(o, x, y, s, -.12, at(grp(m(G.cyl(r * .92, r * 1.12, L, 7), col, [0, 0, L / 2], [PI / 2, 0, 0]), m(G.cyl(r * 1.35, r * 1.25, r * 1.1, 8), trim, [0, 0, L], [PI / 2, 0, 0]), m(G.cyl(r * .85, r * .85, .04, 8), c.hole, [0, 0, L + r * .56], [PI / 2, 0, 0], 1, flat)), 0, 0, 0, 0, s < 0 ? PI : 0, 0)); };
  const guns = (o, xs, r, L, col, trim) => S2.map(s => xs.map(x => barrel(o, x, s, r, L, col, trim)));
  // 뱃머리에서 앞을 겨누는 총통
  const bowGun = (o, z, k, col, trim) => at(grp(m(G.cyl(.13, .17, .95, 9), col, [.1, 0, 0], [0, 0, -PI / 2]), [-.22, .16].map(x => m(G.cyl(.18, .18, .09, 9), trim, [x, 0, 0], [0, 0, -PI / 2], 1, flat)), m(G.cyl(.2, .18, .16, 10), trim, [.58, 0, 0], [0, 0, -PI / 2]), m(G.cyl(.12, .12, .03, 8), c.hole, [.665, 0, 0], [0, 0, -PI / 2], 1, flat), m(bx(.6, .2, .34), c.woodD, [-.05, -.2, 0])), o.x1 - .28, o.dk + o.wl + .3, z, 0, 0, .1, k);
  const shields = (o, xs, w, h, rim, boss, cols) => { const pl = (k, H) => { const a = w / 2 * k; return [[-a, 0], [a, 0], [a, H * .78], [a * .55, H], [-a * .55, H], [-a, H * .78]]; }; return S2.map(s => xs.map((x, i) => onSide(o, x, o.dk + o.wl + .1 - h, s, .1, m(G.ext(pl(1, h), .09), rim), m(G.ext(pl(.74, h * .78), .12), cols[i % cols.length], [0, h * .1, 0], N3, 1, flat), m(G.cyl(w * .17, w * .17, .17, 8), boss, [0, h * .48, 0], [PI / 2, 0, 0], 1, flat)))); };
  // 북: 붉은 통, 태극 무늬 가죽
  const drum = (r = .36) => { const h = r * 1.25, half = (a, col, s) => m(new THREE.CylinderGeometry(r * .56, r * .56, .03, 8, 1, false, a, PI), col, [0, 0, (h / 2 + .03) * s], [PI / 2, 0, 0], 1, flat); return grp(m(G.cyl(r, r, h, 14), c.red, N3, [PI / 2, 0, 0]), S2.map(s => [m(G.cyl(r * .93, r * .93, .05, 14), c.white, [0, 0, h / 2 * s], [PI / 2, 0, 0], 1, flat), half(PI / 2, c.red, s), half(-PI / 2, c.blue, s), S2.map(q => m(G.cyl(r * .28, r * .28, .035, 8), q > 0 ? c.red : c.blue, [0, r * .28 * q, (h / 2 + .035) * s], [PI / 2, 0, 0], 1, flat)), m(G.torus(r * .98, .045, 14, 4), c.gold, [0, 0, h * .36 * s], N3, 1, flat)]), S2.map(q => m(bx(.1, r * 2.1, .14), c.woodD, [(r + .07) * q, -r * .55, 0])), m(bx(r * 2.4, .1, h), c.woodD, [0, -r * 1.35, 0])); };
  const lantern = (k = 1) => at(grp(m(G.cyl(.14, .14, .08, 8), c.gold, [0, .2, 0]), m(G.ball(.21, 1, 1.05, 1, 9), c.fireY), m(G.torus(.205, .03, 10, 4), c.goldD, N3, [PI / 2, 0, 0], 1, flat), m(G.cyl(.12, .12, .06, 8), c.gold, [0, -.2, 0], N3, 1, flat), m(G.cone(.08, .26, 6), c.blue, [0, -.36, 0], [PI, 0, 0], 1, flat)), 0, 0, 0, 0, 0, 0, k);
  // 굽은 등대. 등불은 앞쪽 끝에 매달린다
  const lampPost = (x, y, z, h, k) => [m(G.tube([[x, y, z], [x + .02, y + h * .7, z], [x + .16, y + h, z], [x + .42, y + h - .04, z]], .07, .05, 8, 6), c.woodD), at(lantern(k), x + .42, y + h - .34 * k, z)];
  // 돌돌 만 지도. open이면 끝이 풀려 물길이 보인다
  const roll = (L, r, open) => [m(G.cyl(r, r, L, 10), c.paper, N3, [PI / 2, 0, 0]), S2.map(s => m(G.cyl(r * .5, r * .5, .16, 7), c.gold, [0, 0, (L / 2 + .05) * s], [PI / 2, 0, 0], 1, thin)), open ? [m(bx(.62, .04, L * .92), c.paper, [.36, -r + .05, 0]), m(G.tube([[.12, 0, -L * .3], [.32, 0, -.02], [.42, 0, .1], [.62, 0, L * .32]], .07, .06, 6, 4), 0x2cc0f2, [0, -r + .06, 0], N3, [1, .6, 1], flat), [[.2, .2], [.5, -.18]].map(([x, z]) => m(G.cone(.08, .14, 5), 0x5cb85a, [x, -r + .12, z], N3, 1, flat))] : m(G.cyl(r + .02, r + .02, .12, 10), c.blue, N3, [PI / 2, 0, 0], 1, flat)];
  // 물고기 비늘: 아래가 둥근 조각을 두 줄로 엇갈려 겹친다
  const scales = (o, xs, cols, rim) => { const P = [[-.2, .14], [.2, .14], [.19, -.06], [.1, -.19], [-.1, -.19], [-.19, -.06]]; return S2.map(s => [[.46, 0, .05], [.72, .18, .09]].map(([y, dx, z], j) => xs.map((x, i) => x + dx < o.x1 - .25 && onSide(o, x + dx, y + (o.dk + o.wl - .84) * .8, s, z, m(G.ext(P, .06), cols[(i + j) % cols.length], N3, N3, 1, flat), rim && j && m(bx(.2, .05, .08), c.gold, [0, .1, 0], N3, 1, flat))))); };
  // 널빤지 더미, 톱, 나무망치, 도르래
  const planks = (n, L) => Array.from({ length: n }, (_, i) => { const row = i / 2 | 0; return m(bx(L - row * .08, .11, .24), [c.woodL, 0xeec07a, 0xc98a4e][i % 3], [(i % 3 - 1) * .06, .07 + row * .13, (i % 2 - .5) * .27], [0, (i % 2 - .5) * .07, 0], 1, thin); });
  const saw = () => [m(G.ext([[0, .13], [.95, .05], ...Array.from({ length: 13 }, (_, i) => [.95 - i * .073, i % 2 ? -.14 : -.05]), [0, -.12]], .04), c.steel, N3, N3, 1, thin), m(G.torus(.14, .05, 9, 5), c.red, [-.14, 0, 0], N3, [1.1, 1, 1], thin)];
  const mallet = () => [m(G.cyl(.05, .06, .8, 7), c.woodL, [0, .4, 0], N3, 1, thin), m(G.cyl(.18, .18, .46, 10), c.wood, [0, .84, 0], [0, 0, PI / 2]), S2.map(s => m(G.cyl(.19, .19, .07, 10), c.iron, [.16 * s, .84, 0], [0, 0, PI / 2], 1, flat))];
  const crane = (x, y, z, h, trim) => [rod([x, y, z], [x, y + h, z], .09, .075, c.wood), rod([x - .3, y + h - .2, z], [x + .78, y + h + .22, z], .075, .06, c.woodL), rod([x, y + h * .5, z], [x + .42, y + h + .06, z], .05, .05, c.woodD, 5), m(G.torus(.15, .055, 12, 5), trim, [x + .74, y + h + .02, z], N3, 1, thin), m(G.cyl(.06, .06, .16, 7), c.iron, [x + .74, y + h + .02, z], [PI / 2, 0, 0], 1, flat), rod([x + .88, y + h, z], [x + .88, y + h - .5, z], .025, .025, c.paper, 4, flat), rod([x + .6, y + h, z], [x + .04, y + .3, z], .025, .025, c.paper, 4, flat), m(G.torus(.1, .035, 8, 4, PI * 1.4), c.iron, [x + .88, y + h - .58, z], [0, 0, -PI * .9], 1, thin)];
  // 거북선 용머리 견본
  const turtleHead = () => [m(G.tube([[-.22, -.55, 0], [-.18, -.2, 0], [0, .1, 0]], .24, .24, 5, 8), c.goldD), m(G.ball(.36, 1.05, .92, 1, 10), c.gold, [.02, .16, 0]), m(G.ball(.27, 1.4, .6, 1, 9), c.gold, [.42, .2, 0]), m(G.ball(.24, 1.4, .36, .9, 8), c.goldD, [.36, -.03, .0]), m(G.ball(.14, 1, .8, 1.5, 7), c.gold, [.7, .3, 0]), S2.map(s => [m(G.ball(.12, 1, 1, .8, 8), 0xffffff, [.2, .4, .22 * s], N3, 1, thin), m(G.ball(.065, 1, 1.2, .8, 6), c.eye, [.27, .42, .28 * s], N3, 1, flat), m(G.tube([[-.1, .42, .18 * s], [-.36, .68, .26 * s], [-.5, .98, .28 * s]], .09, .03, 4, 5), c.white, N3, N3, 1, thin), [[.3, .1], [.05, .02]].map(([y, x]) => m(G.cone(.11, .4, 5), c.red, [-.3 + x, y, .26 * s], [0, -.4 * s, PI / 2 + .2], 1, thin))])];
  const hex = (r, col, rim) => [m(G.cyl(r, r, .08, 6), rim, N3, [PI / 2, 0, 0], 1, thin), m(G.cyl(r * .74, r * .74, .11, 6), col, N3, [PI / 2, 0, 0], 1, flat), m(G.cone(r * .28, .2, 6), c.steel, [0, 0, .13], [PI / 2, 0, 0], 1, flat)];

  // ---------- 이순신: 작은 판옥 지휘선
  const L3 = (a, b, d) => [0, a, b, d];
  const yi = l => { const T = l > 2 ? c.gold : l > 1 ? c.steel : c.woodL, o = { x0: -[0, 1.78, 1.98, 2.2][l], x1: [0, 1.62, 1.8, 2.0][l], W: [0, .84, .88, .92][l], bw: [0, .6, .63, .67][l], sw: [0, .62, .65, .68][l], dk: [0, .66, .74, .82][l], wl: [0, .13, .15, .17][l], side: c.blue, trim: l > 2 ? c.gold : c.navy, rail: T };
    const X = L3([-1.2, -.4, .4], [-1.38, -.7, -.02, .66], [-1.55, -.8, -.05, .7])[l], X2 = L3([-.8, .0], [-1.04, -.36, .32], [-1.17, -.42, .32, 1.08])[l], top = [0, 3.3, 3.8, 5.0][l], W = [0, 1.0, 1.15, 1.35][l], H = [0, .95, 1.1, 1.35][l], mx = o.x0 + (l > 2 ? .1 : .2);
    return { o, hx: -.16, z: 0, oars: X2, make: () => [hull(o), shields(o, X, .44, .58, l > 2 ? c.gold : c.steel, l > 1 ? c.red : c.gold, l > 1 ? [c.red, c.navy] : [c.navy, c.red]), guns(o, X2, [0, .1, .12, .14][l], [0, .36, .42, .48][l], l > 2 ? c.bronze : c.iron, l > 2 ? c.gold : c.ironL), at(drum([0, .32, .36, .42][l]), o.x0 + .62, o.dk + [0, .46, .52, .6][l], -.42), mast(mx, o.dk, top, .3, .075), l === 2 && bowGun(o, 0, .9, c.iron, c.ironL), l > 2 && S2.map(s => bowGun(o, .34 * s, .95, c.bronze, c.gold)), l > 1 && S2.map(s => m(G.ball(.12, 1, 1, 1, 8), c.gold, [o.x0 + .06, o.dk + o.wl + .32, (o.sw - .05) * s]))],
      flags: [[() => flag('ship.yi.f' + l, W, H, l > 1 ? c.gold : c.white, f => l < 3 ? [disc(f, .42, .5, .24, c.gold), disc(f, .42, .5, .13, c.red, .3)] : [m(G.tube([[.9, .3], [.76, .68], [.6, .34], [.44, .7], [.3, .42], [.2, .6]].map(p => f(...p)), .05, .11, 16, 6), c.gold, N3, N3, 1, flat), m(G.ball(.16, 1.2, .85, .8, 8), c.gold, f(.19, .62), N3, 1, flat), [[.76, .8], [.6, .22], [.44, .84], [.3, .28]].map(p => m(G.ball(.07, 1, 1.5, 1.6, 6), c.gold, f(...p), N3, 1, flat)), disc(f, .07, .4, .09, c.red, .3)]), mx, top - H / 2 - .1, .3]] }; };

  // ---------- 어영담: 날렵한 물길잡이 배. 물고기처럼 비늘과 눈, 꼬리가 있다
  const eo = l => { const o = { x0: -[0, 1.72, 1.92, 2.12][l], x1: [0, 1.74, 1.94, 2.14][l], W: [0, .74, .78, .84][l], bw: [0, .46, .5, .55][l], sw: [0, .44, .47, .5][l], dk: [0, .64, .72, .8][l], wl: [0, .12, .14, .16][l], side: c.blue, trim: l > 2 ? c.gold : c.teal, rail: l > 2 ? c.gold : c.woodL }, T = o.dk + o.wl, n = [0, 8, 9, 10][l], top = [0, 2.9, 3.4, 4.85][l], W = [0, .85, 1.05, 1.3][l], H = [0, .62, .8, 1.05][l], mx = o.x0 + (l > 2 ? .1 : .22);
    return { o, hx: -.14, z: 0, oars: L3([-.55, .45], [-.9, -.1, .7], [-1.15, -.45, .25, .95])[l], sweep: [0, 1, 1.1, 1.22][l], make: () => [hull(o), scales(o, Array.from({ length: n }, (_, i) => o.x0 + .3 + i * .37), l > 1 ? [c.sky, c.blue, c.teal] : [c.blue, c.sky], l > 2),
      S2.map(s => onSide(o, o.x1 - .3, T - .16, s, .1, m(G.ball(.17, 1, 1, .5, 10), 0xffffff), m(G.ball(.09, 1, 1.15, .5, 8), c.eye, [.04, 0, .07 * s], N3, 1, flat))),
      lampPost(o.x1 - .5, o.dk, .36, [0, 1.35, 1.6, 1.85][l], [0, 1, 1.1, 1.25][l]), l > 1 && lampPost(o.x1 - .5, o.dk, -.38, [0, 0, .95, 1.1][l], .85),
      at(grp(roll([0, .78, .86, .96][l], .15, true)), o.x1 - .98, o.dk + .18, -.02), l > 1 && at(grp(roll(.7, .13), at(grp(roll(.7, .13)), -.06, .25, 0)), o.x0 + .62, o.dk + .16, -.24, 0, .25, 0), l < 2 && at(grp(roll(.6, .12)), o.x0 + .6, o.dk + .15, -.2, 0, .3, 0),
      l > 1 && guns(o, l > 2 ? [-.8, -.1, .6] : [-.5, .3], [0, 0, .1, .125][l], .36, l > 2 ? c.bronze : c.iron, l > 2 ? c.gold : c.ironL),
      // 꼬리지느러미
      m(G.ext([[.18, 0], [-.12, .1], [-.5, .62], [-.34, .3], [-.62, .02], [-.2, -.24], [.12, -.2]], .12, .02), l > 2 ? c.gold : c.sky, [o.x0 - .02, T - .06, -.22], [0, .15, 0], [0, .8, .95, 1.15][l]), m(G.ext([[.18, 0], [-.12, .1], [-.5, .62], [-.34, .3], [-.62, .02], [-.2, -.24], [.12, -.2]], .12, .02), l > 2 ? c.gold : c.sky, [o.x0 - .02, T - .06, .22], [0, -.15, 0], [0, .8, .95, 1.15][l]),
      mast(mx, o.dk, top, .22, .06)],
      flags: [[() => flag('ship.eo.f' + l, W, H, l > 2 ? c.gold : c.white, f => { const [x, y] = f(.45, .5), k = H * .95; return m(G.ext([[-.34, 0], [-.18, .14], [.06, .15], [.2, .02], [.4, .16], [.36, 0], [.4, -.16], [.2, -.02], [.06, -.15], [-.18, -.14]].map(([a, b]) => [x + a * k, y - (-b) * k]), .26), c.gold, N3, N3, 1, flat); }), mx, top - H / 2 - .08, .22]] }; };

  // ---------- 나대용: 배 만드는 공방 배
  const na = l => { const o = { x0: -[0, 1.8, 2.0, 2.2][l], x1: [0, 1.62, 1.8, 2.0][l], W: [0, .86, .9, .94][l], bw: [0, .64, .68, .72][l], sw: [0, .66, .7, .74][l], dk: [0, .64, .72, .8][l], wl: [0, .12, .15, .18][l], side: c.blue, trim: l > 2 ? c.gold : c.woodL, rail: l > 2 ? c.gold : c.woodL }, T = o.dk + o.wl, top = [0, 2.9, 3.4, 3.95][l], W = [0, .85, 1.05, 1.3][l], H = [0, .65, .85, 1.1][l], mx = o.x0 + .16, hk = [0, .62, .74, .9][l];
    return { o, hx: -.06, z: 0, oars: L3([-1.0, .0, .9], [-1.15, -.4, .35, 1.0], [-1.35, -.65, .05, .75])[l], make: () => [hull(o),
      // 갈빗대와 덧댄 널
      S2.map(s => L3([-1.35, -.7, -.05, .6], [-1.5, -.78, -.06, .66], [-1.68, -.9, -.1, .7])[l].map((x, i) => [onSide(o, x, (T + .3) / 2, s, .05, m(bx(.12, T - .26, .1), c.wood, N3, N3, 1, thin)), l > 1 ? onSide(o, x + .37, T - .28, s, .06, at(grp(hex([0, 0, .2, .23][l], i % 2 ? c.slate : c.ironL, l > 2 ? c.gold : c.steel)), 0, 0, 0, 0, s < 0 ? PI : 0, 0)) : i % 2 && onSide(o, x + .33, .56, s, .03, m(bx(.52, .2, .07), c.woodL, N3, [0, 0, .08], 1, thin), S2.map(q => m(bx(.05, .05, .1), c.iron, [.19 * q, 0, 0], N3, 1, flat)))])),
      at(grp(planks([0, 5, 7, 9][l], [0, .95, 1.05, 1.15][l])), o.x1 - .72, o.dk + .02, -.28, 0, .06, 0), at(grp(saw()), o.x1 - 1.05, T + [0, .32, .4, .48][l], -.56, -.12, 0, -.12, [0, .85, .95, 1.05][l]), at(grp(mallet()), o.x1 - .3, o.dk + .12, -.38, .1, .5, -.3, [0, .8, .9, 1.0][l]),
      crane(o.x1 - .55, o.dk, .42, [0, 1.35, 1.6, 1.85][l], l > 2 ? c.gold : c.red), at(grp(planks(l > 1 ? 3 : 1, .5)), o.x1 + .33, o.dk + [0, .52, .78, 1.0][l], .42, 0, .3, .05),
      l > 1 && guns(o, l > 2 ? [-1.22, -.42, .38] : [-.72, .72], l > 2 ? .13 : .11, .4, l > 2 ? c.bronze : c.iron, l > 2 ? c.gold : c.ironL),
      at(grp(turtleHead()), o.x0 + .5, o.dk + .2 + .62 * hk, -.26, 0, 0, .08, hk), m(G.box(.62 * hk + .1, .24, .6 * hk + .1, .04), l > 2 ? c.gold : c.woodD, [o.x0 + .42, o.dk + .13, -.26]), mast(mx, o.dk, top, .34, .065)],
      flags: [[() => flag('ship.na.f' + l, W, H, l > 2 ? c.gold : c.white, f => { const [x, y] = f(.45, .5), k = H * .3; return [m(G.cyl(k, k, .24, 6), c.gold, [x, y, 0], [PI / 2, 0, 0], 1, flat), m(G.cyl(k * .66, k * .66, .3, 6), c.slate, [x, y, 0], [PI / 2, 0, 0], 1, flat)]; }), mx, top - H / 2 - .08, .34]] }; };

  // ---------- 장수를 태운다
  const ship = (id, l, spec, old) => { const S = spec(l), { o, hx } = S, K = 'ship.' + id, g = new THREE.Group(), man = old(id), ha = man.userData.anim, mz = man.userData.muzzle || [1.1, 1.2, 0], lift = o.dk + .02;
    const body = part(K + '.hull', () => grp(S.make()), .07), oars = part(K + '.oars', () => grp(S2.map(s => S.oars.map(x => oar(x, s, .36, edge(o, x)[0] - .08)))), .055), F = S.flags.map(([f, x, y, z]) => at(f(), x, y, z));
    // 어영담의 큰 노: 배 뒤에서 젓는다
    const sw = S.sweep ? at(part('ship.sweep', () => grp(rod([.62, .5, 0], [-.95, -.76, 0], .065, .075, c.woodL), m(G.ext([[-.12, .1], [-.62, .17], [-.78, .08], [-.78, -.08], [-.62, -.17], [-.12, -.1]], .08, .01), c.wood, [-.82, -.66, 0], [0, 0, .68]), m(G.cyl(.1, .1, .16, 8), c.gold, [0, .0, 0], [0, 0, -.9], 1, flat)), .06), o.x0 + .08, o.dk + o.wl + .16, -.02, 0, 0, 0, S.sweep) : null;
    const rig = grp(body, oars, F, sw, at(man, hx, lift, S.z)); g.add(rig);
    Object.assign(g.userData, man.userData, { muzzle: [mz[0] + hx, mz[1] + lift, mz[2] + S.z], lift });
    g.userData.anim = (t, s = {}) => { const sd = s.seed || 0, h = s.shoot ?? 9, b = t * 1.7 + sd * 2.3, mv = s.move || 0, st = s.stun ? 1 : 0, w = t * (2.2 + 4.2 * mv) + sd, a = .3 + .8 * mv, k = h < 1 ? k01(h, 0, .09) * exp(-max(0, h - .09) * 5) * cos(max(0, h - .09) * 7) : 0;
      // 장수는 바깥 묶음의 방향을 보고 얼굴을 돌린다. 부를 때만 같은 방향을 알려 준다
      man.rotation.y = g.rotation.y; ha?.(t, s); man.rotation.y = 0;
      rig.position.set(-.14 * k, sin(b) * .05 - .1 * st, 0); rig.rotation.set(sin(b * .8 + 1) * .035 + st * sin(t * 5 + sd) * .05, 0, sin(b * .9) * .025 + .06 * k - .07 * st);
      oars.position.set(cos(w) * .16 * a, sin(w) * .09 * a + .02 - .1 * st, 0); if (sw) { sw.rotation.y = sin(w * .8) * (.1 + .3 * mv); sw.rotation.x = cos(w * .8) * (.08 + .22 * mv); }
      F.forEach((f, i) => { f.rotation.set(0, sin(t * 3 + sd + i) * .2, .35 * st); f.scale.z = .65 + .35 * sin(t * 6 + i); }); };
    g.userData.anim(0, { move: 0, shoot: 9, stun: 0, seed: 0, cast: 9, n: 0 }); return g; };

  const old = M3_HEROES.build, make = {}; for (const [k, f] of [['yi', yi], ['eo', eo], ['na', na]]) ['A', '2', '3'].forEach((q, i) => { make[k + q + '_sea'] = () => ship(k + q, i + 1, f, old); });
  Object.assign(M3_HEROES.size, { yiA_sea: 3.6, yi2_sea: 4.0, yi3_sea: 5.0, eoA_sea: 3.6, eo2_sea: 4.0, eo3_sea: 4.9, naA_sea: 3.6, na2_sea: 4.0, na3_sea: 4.5 });
  M3_HEROES.build = id => make[id] ? make[id]() : old(id);
})();
