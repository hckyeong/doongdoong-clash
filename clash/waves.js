// 흰 물결: 물의 색은 배경 사진에 한 번만 찍어 두고, 하얗게 움직이는 것만 그 위에 가볍게 그린다.
// 물마루, 명량의 물살과 소용돌이, 달빛과 햇살 조각, 섬 둘레의 물거품. 전역 WAVES 하나. 붓은 960×540 화면 좌표를 쓴다
const WAVES = (() => {
  const { min, max, sin, cos, floor, ceil, sqrt, log, hypot, PI } = Math, TAU = PI * 2, cl = v => min(1, max(0, v));
  const css = (h, a = 1) => `rgba(${h >> 16},${h >> 8 & 255},${h & 255},${a})`, H = (x, y, s = 0) => { const v = sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - floor(v); };
  const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // 물마루 도장: 가운데가 뾰족하고 양옆으로 처지는 흰 머리와 밝은 배. 솟을수록 두꺼워지는 여섯 단
  const STEPS = 6, CW = 320, CH = 72, R = CW / 2 - 4, CY = 22;
  const crests = (pal, ry) => { const cv = paper(CW, CH * STEPS), g = cv.getContext('2d'), y = u => 0.24 * (1 - (1 - u) * (1 - u)), side = f => { for (let i = -12; i <= 12; i++) { const u = Math.abs(i) / 12; f(i / 12, u, i === -12); } };
    for (let s = 0; s < STEPS; s++) { const k0 = (s + 1) / STEPS; g.setTransform(R, 0, 0, R * ry, CW / 2, s * CH + CY); const lens = (a, b, col) => { const P = []; side((x, u) => P.push([x, y(u) + a((1 - u) * k0)])); const Q = []; side((x, u) => Q.push([x, y(u) + b((1 - u) * k0)])); g.beginPath(); P.concat(Q.reverse()).forEach(([p, q], i) => i ? g.lineTo(p, q) : g.moveTo(p, q)); g.closePath(); g.fillStyle = col; g.fill(); };
      lens(() => 0, k => 0.34 * k, css(pal[2], 0.85)); lens(k => -0.115 * sqrt(k), k => 0.115 * sqrt(k), css(pal[3])); } return cv; };
  // 소용돌이 도장: 안으로 말려드는 흰 팔 셋. 돌리면서 납작하게 눌러 붙인다
  const SW = 150, swirl = pal => { const cv = paper(SW * 2, SW * 2), g = cv.getContext('2d'); g.translate(SW, SW); g.fillStyle = css(pal[7], 0.92); for (let j = 0; j < 3; j++) { const P = [], Q = []; for (let i = 0; i <= 40; i++) { const l = 0.14 + 0.85 * i / 40, a = (0.5 + j + log(l + 0.06) * 1.15) / 3 * TAU, w = 0.13 * (1.05 - l * 0.75) * min(1, (1 - i / 40) * 5) / 3 * TAU, r = l * SW; P.push([cos(a - w) * r, sin(a - w) * r]); Q.push([cos(a + w) * r, sin(a + w) * r]); } g.beginPath(); P.concat(Q.reverse()).forEach(([p, q], i) => i ? g.lineTo(p, q) : g.moveTo(p, q)); g.closePath(); g.fill(); } return cv; };

  // w: 물 정보(world3d), px: 지도 좌표를 화면 좌표로, view: 보이는 창 [왼쪽, 위, 오른쪽, 아래], wet(X, Y): 그 자리에 물이 보이는가
  // 카메라가 옆으로 돌지 않아서 원근은 z에만 달렸다. 좌표 1의 화면 너비 U(z)와 높이 V(z)를 두 점만 재서 식으로 구한다
  function make(w, { px, view: [vx0, vy0, vx1, vy1], wet }) {
    const [X0, Y0] = px(0, 0, 0), u0 = px(1, 0, 0)[0] - X0, u1 = px(1, 0, 1)[0] - px(0, 0, 1)[0], q = 1 - u0 / u1, b = px(0, 0, 1)[1] * (1 - q) - Y0, cx = (480 - X0) / u0;
    const U = z => u0 / (1 - q * z), V = z => (b + q * Y0) / (1 - q * z) ** 2, sx = (x, z) => 480 + (x - cx) * U(z), sy = z => (Y0 + b * z) / (1 - q * z), back = Y => (Y - Y0) / (b + q * Y), on = (x, z) => wet(sx(x, z), sy(z));
    const z0 = max(-24, back(vy0)), z1 = back(vy1), x0 = cx + (vx0 - 480) / U(z0), x1 = cx + (vx1 - 480) / U(z0), pal = w.pal, layers = [], RY = V(0) / U(0), stamp = crests(pal, RY);
    const free = (x, z) => on(x, z) && !(w.whirl || []).some(([a, b, r]) => hypot(x - a, (z - b) * 1.3) < r * 1.05);   // 소용돌이 안은 비워 둔다

    { // 물마루: 칸마다 하나씩, 솟았다 가라앉고 나면 칸 안의 다른 자리에서 다시 솟는다
      const L = []; for (const [cw, ch, dens, sd, dr] of [[3.9, 2.3, 0.62, 1, 0.12], [2.7, 1.7, 0.34, 5, 0.07]]) for (let j = floor(z0 / ch) - 1; j <= z1 / ch; j++) for (let i = floor(x0 / cw) - 1; i <= x1 / cw; i++) { const h = H(i, j, sd); if (h <= dens) { const v = H(i * 1.7, j * 1.7, sd + 9); L.push({ i, j, sd, dr, cw, ch, f: 0.5 + v * 0.4, b: h / dens * 6.37, w: cw * (0.24 + 0.14 * v), n: NaN }); } }
      layers.push((c, t) => { for (const q of L) { const p = t * q.f / TAU + q.b, n = floor(p), f = p - n; if (f >= 0.5) continue; const w = q.w; if (q.n !== n) { q.n = n; const m = ((n % 97) + 97) % 97; q.x = (q.i + 0.5 + (q.j & 1 ? 0.5 : 0)) * q.cw + (H(q.i + m * 0.37, q.j, 7) - 0.5) * 0.6; q.z = (q.j + 0.5 + (H(q.i, q.j + m * 0.61, 8) - 0.5) * 0.7) * q.ch; q.ok = [[0, -0.15], [0, 0.4], [-0.5, 0.2], [0.5, 0.2], [-1, 0.24], [1.1, 0.24]].every(([a, b]) => free(q.x + a * w, q.z + b * w)); }
        if (!q.ok) continue; const li = min(1, sin(f * TAU) * 2), s = ceil(li * li * (3 - 2 * li) * STEPS) - 1; if (s < 0) continue; const k = w * U(q.z) / R, v = w * V(q.z) / R / RY; c.drawImage(stamp, 0, s * CH, CW, CH, sx(q.x - q.dr * f * TAU / q.f, q.z) - CW / 2 * k, sy(q.z) - CY * v, CW * k, CH * v); } }); }

    if (w.whirl) { // 센 물살: 휘어진 흰 줄이 오른쪽으로 흐르고, 소용돌이가 돈다
      const rows = []; for (let r = floor(z0 / 0.92) - 1; r <= z1 / 0.92 + 1; r++) { const h = H(r, 21); if (h > 0.45) rows.push([(r + 0.5) * 0.92, h, 6.5 + h * 4, 1.5 + h * 1.3]); }
      const N = 8, X = new Float32Array(N + 1), Y = X.slice(), D = X.slice(), O = []; layers.push((c, t) => { c.fillStyle = css(pal[3], 0.85); for (const [z, h, per, v] of rows) { const len = per * 0.62, go = t * v - h * 7 * per; c.beginPath(); for (let m = floor((x0 - len - go) / per); m * per + go < x1; m++) { const a = m * per + go; let any = false; for (let i = 0; i <= N; i++) { const x = a + len * i / N, y = z - 0.5 * sin(x * 0.3 + t * 0.35) - 0.14 * sin(x * 1.1 - t * 0.9), k = sin(i / N * PI) - 0.2, ok = O[i] = k > 0 && free(x, y); X[i] = sx(x, y); Y[i] = sy(y); D[i] = ok ? max(0.5, 0.05 * k * V(y)) : 0; any ||= ok; }
        if (!any) continue; for (let i = 0; i <= N; i++) if (!O[i - 1] || !O[i + 1]) D[i] = 0; for (let i = 0; i < N; i++) if (O[i] && O[i + 1]) { c.moveTo(X[i], Y[i] - D[i]); c.lineTo(X[i + 1], Y[i + 1] - D[i + 1]); c.lineTo(X[i + 1], Y[i + 1] + D[i + 1]); c.lineTo(X[i], Y[i] + D[i]); } } c.fill(); } });
      const arm = swirl(pal), W = w.whirl.filter(([x, z]) => on(x, z)); layers.push((c, t) => { for (const [x, z, r] of W) { c.save(); c.translate(sx(x, z), sy(z)); c.scale(r * U(z) / SW, r / 1.3 * V(z) / SW); c.rotate(-t * 0.15 * TAU); c.drawImage(arm, -SW, -SW); c.restore(); } });
    }
    if (w.moon && w.moon[3]) { // 달빛: 위에서 아래로 흔들리는 금빛 조각들
      const [mx, , mw] = w.moon, L = []; for (let r = floor(z0 / 0.34); r <= z1 / 0.34; r++) { const h = H(r, 3), x = mx + (H(r, 8) - 0.5) * 2.4, z = (r + 0.5) * 0.34; if (h < 0.88 && on(x, z)) L.push([x, z, h, mw * (0.22 + 0.9 * h * h) * (1 - 0.35 * cl((z + 8) / 16)), H(r, 11)]); }
      layers.push((c, t) => { for (const [col, a, b] of [[pal[8], 0.42, 1], [pal[9], 0.3, 0.5]]) { c.fillStyle = css(col); c.beginPath(); for (const [x, z, h, w0, q] of L) { const w = w0 * (0.72 + 0.28 * sin(t * (1.1 + h) + h * 30)), y = z - 0.1 * sin(x * 2.1 + t * 0.8), cut = q > 0.45 ? [[-0.5, 0.42], [0.42, 0.5]] : [[0, 1]]; for (const [d, s] of cut) { const X = sx(x + d * w, y), Y = sy(y + d * 0.12), p = w * s * b * U(y), v = a * 0.34 * V(y) * (0.6 + 0.4 * s); c.moveTo(X - p, Y); c.lineTo(X, Y - v); c.lineTo(X + p, Y); c.lineTo(X, Y + v); c.closePath(); } } c.fill(); } });
    }
    if (w.sun && w.sun[3]) { // 햇살: 해 쪽으로 갈수록 촘촘하게 반짝인다
      const [ax, az, ar] = w.sun, L = []; for (let j = floor(z0 * 2.6); j <= z1 * 2.6; j++) for (let i = floor(x0 * 0.8); i <= x1 * 0.8; i++) { const x = (i + 0.5) / 0.8, z = (j + 0.5) / 2.6, g = 1 - hypot(x - ax, (z - az) * 1.25) / ar, h = H(i, j, 3); if (h < min(0.5, g * 0.75) && on(x - 0.5, z) && on(x + 0.5, z)) L.push([sx(x, z), sy(z), h, 0.6 * U(z), 0.16 * V(z)]); }
      layers.push((c, t) => { c.fillStyle = css(pal[9]); c.beginPath(); for (const [x, y, h, p, v0] of L) { const k = sin(t * 2 + h * 50); if (k <= 0.05) continue; const v = v0 * k, e = (h - 0.25) * 6; c.moveTo(x - p, y - e); c.quadraticCurveTo(x, y - v, x + p, y + e); c.quadraticCurveTo(x, y + v, x - p, y - e); } c.fill(); });
    }
    { // 섬과 바위 둘레: 앞쪽으로 번져 나가는 물거품 고리. 물이 보이는 토막만 그린다
      const L = []; w.rings.forEach(([x, z, rx, rz], n) => { const M = 14, S = []; for (let i = 0; i < M; i++) { const a = (i + 0.5) / M * PI, d = 0.6; if (H(i, n, 5) < 0.62 && on(x + cos(a) * (rx + d), z + sin(a) * (rz + d)) && on(x + cos(a) * (rx + 0.35), z + sin(a) * (rz + 0.35))) S.push([i / M * PI + 0.03, (i + 1) / M * PI - 0.03]); } if (S.length) L.push([x, z, rx, rz, H(n, 13), S]); });
      layers.push((c, t) => { c.strokeStyle = css(pal[7]); c.lineCap = 'round'; for (const [x, z, rx, rz, h, S] of L) { const p = t * 0.22 + h, ph = p - floor(p), d = 0.28 + 0.46 * ph; c.lineWidth = max(0.4, 0.1 * (1 - ph) * V(z)); c.beginPath(); for (const [a, b] of S) for (let i = 0; i <= 3; i++) { const e = a + (b - a) * i / 3, y = z + sin(e) * (rz + d); c[i ? 'lineTo' : 'moveTo'](sx(x + cos(e) * (rx + d), y), sy(y)); } c.stroke(); } });
    }
    const flow = w.flow ?? 1; return (c, t) => { c.save(); for (const f of layers) f(c, t * flow); c.restore(); };
  }
  return { make };
})();
