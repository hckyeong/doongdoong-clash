// 툰 3D 공통 도구. THREE(r128) 다음에 붙인다. 모든 모델과 지형이 이것만 쓴다.
// 핵심: 도형을 조립한 Group을 TK.part로 구우면 색(꼭짓점 색)과 외곽선까지 메시 하나가 된다. 그리기 호출 1번.
const TK = (() => {
  const INK = 0x1a2140, C = v => new THREE.Color(v), EDGE = 0.0035;   // EDGE: 외곽선 껍질이라는 표시. 눈에는 보이지 않는 색 차이
  // 3단 명암. 색은 변환 없이 그대로 쓴다(outputEncoding 기본값). 밝은 면은 적은 색 그대로, 그늘은 72%와 45% 안팎
  const ramp = (() => { const d = new Uint8Array(4 * 4); [70, 70, 160, 255].forEach((v, i) => d.set([v, v, v, 255], i * 4)); const t = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const mk = o => new THREE.MeshToonMaterial(Object.assign({ vertexColors: true, gradientMap: ramp }, o));
  // 외곽선만 다른 색으로 칠한다
  const edge = (mat, rgb) => { mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <encodings_fragment>', `if (abs(vColor.b - ${(0x40 / 255 + EDGE).toFixed(5)}) < .0012 && vColor.r < .11) gl_FragColor.rgb = vec3(${rgb});\n#include <encodings_fragment>`); }; return mat; };
  // 크게 찍는 그림용. 외곽선 껍질을 화면 안쪽으로 d만큼 밀어, 붙어 있는 옆 조각을 뚫고 나온 끊긴 줄을 숨긴다
  const sunk = (mat, d) => { mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\nif (abs(color.b - ${(0x40 / 255 + EDGE).toFixed(5)}) < .0012 && color.r < .11) { vec4 q = projectionMatrix * (mvPosition - vec4(0., 0., ${d.toFixed(3)}, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; }`); }; return mat; };
  // 상태마다 재질을 통째로 바꿔 끼운다. 모델 쪽에서는 base만 쓴다
  const mats = { base: mk({}), still: sunk(mk({}), 0.16), flash: mk({ emissive: C(0x5c5c5c) }), ice: mk({ color: C(0x9fe4ff), emissive: C(0x1c5f86) }), gold: edge(mk({ emissive: C(0x1c1200) }), '1.,.80,.22'), dim: mk({ color: C(0x9a9fb4) }), ghost: mk({ transparent: true, opacity: 0.55, depthWrite: false }) };

  // ---------- 도형. 모두 가운데가 원점. seg는 낮게(멀리서 본다)
  // 둥근 모양을 몇 조각으로 나눌지: 진짜 곡선과의 차이가 FINE보다 작아지는 만큼만 나눈다. 적어 준 seg보다 늘리지는 않는다
  const FINE = 0.012, fit = (r, seg, low = 6) => { r = Math.abs(r); return seg <= low ? seg : r <= FINE ? low : Math.min(seg, Math.max(low, Math.ceil(Math.PI / Math.acos(1 - Math.min(1, FINE / r))))); };
  // 관을 길이로 몇 마디 나눌지: 많이 휘고 길수록 많이. 곧은 관은 두세 마디면 된다
  const bend = (c, seg, r0, r1) => { let turn = 0, a = c.getTangent(0); for (let i = 1; i <= 12; i++) { const b = c.getTangent(i / 12); turn += a.angleTo(b); a = b; } return Math.min(seg, Math.max(Math.min(seg, Math.abs(r0 - r1) > 0.02 ? 3 : 2), Math.ceil(Math.sqrt(c.getLength() * turn / (8 * FINE))))); };
  const G = {
    ball: (r, sx = 1, sy = 1, sz = 1, seg = 16) => { seg = fit(r * Math.max(sx, sy, sz), seg); return new THREE.SphereGeometry(r, seg, Math.max(4, Math.ceil(seg * 0.55))).scale(sx, sy, sz); },
    dome: (r, sy = 1, seg = 16) => { const p = [], n = Math.max(3, Math.ceil(fit(r, seg) / 4)); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r * sy]); } return G.lathe([[0, 0], ...p.map(([x, y]) => [Math.max(x, 0), y])], seg); },   // 바닥이 막힌 반구. 바닥이 y=0
    cyl: (rTop, rBot, h, seg = 14) => new THREE.CylinderGeometry(rTop, rBot, h, fit(Math.max(rTop, rBot), seg)),
    cone: (r, h, seg = 14) => new THREE.ConeGeometry(r, h, fit(r, seg)),
    torus: (R, r, seg = 18, tube = 8, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, fit(r, tube, 5), Math.max(3, Math.min(seg, Math.ceil(fit(R + r, 99, 8) * arc / Math.PI / 2))), arc),                    // XY 평면에 선 고리
    lathe: (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), fit(Math.max(...pts.map(p => Math.abs(p[0]))), seg)),                   // [[반지름, 높이], ...] 아래에서 위로
    cap: (r, h, seg = 12) => { const p = [], b = Math.max(0, h / 2 - r), n = Math.max(2, Math.ceil(fit(r, seg) / 4)); for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; p.push([Math.cos(a) * r, -b + Math.sin(a) * r]); } for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([Math.cos(a) * r, b + Math.sin(a) * r]); } return G.lathe(p.map(([x, y]) => [Math.max(x, 0), y]), seg); }, // 세운 알약
    // 모서리가 둥근 상자
    box: (w, h, d, r = 0.08) => { r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const a = w / 2 - r, b = h / 2 - r, s = new THREE.Shape(); s.moveTo(-a - r + 0.001, -b); s.lineTo(-a - r + 0.001, b); s.quadraticCurveTo(-a - r + 0.001, b + r, -a, b + r - 0.001); s.lineTo(a, b + r - 0.001); s.quadraticCurveTo(a + r, b + r, a + r - 0.001, b); s.lineTo(a + r - 0.001, -b); s.quadraticCurveTo(a + r, -b - r, a, -b - r + 0.001); s.lineTo(-a, -b - r + 0.001); s.quadraticCurveTo(-a - r, -b - r, -a - r + 0.001, -b); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: r < 0.07 ? 1 : r < 0.16 ? 2 : 3 }).translate(0, 0, -d / 2); },
    // 납작한 모양을 두껍게. pts: [[x, y], ...] 또는 THREE.Shape. z 방향 두께 d, 가운데 정렬
    ext: (pts, d = 0.1, bevel = 0) => { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -d / 2); },
    // 휘어진 관. pts: [[x, y, z], ...], r0에서 r1로 가늘어진다. 뿔, 수염, 술, 칼, 밧줄
    tube: (pts, r0, r1 = r0, seg = 14, rad = 8) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); seg = bend(c, seg, r0, r1); rad = fit(Math.max(r0, r1), rad, 5); const fr = c.computeFrenetFrames(seg, false), pos = [], idx = []; for (let i = 0; i <= seg; i++) { const p = c.getPointAt(i / seg), r = r0 + (r1 - r0) * i / seg; for (let j = 0; j < rad; j++) { const a = j / rad * Math.PI * 2, v = p.clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r); pos.push(v.x, v.y, v.z); } } for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad; idx.push(a, b, a + rad, b, b + rad, a + rad); } for (const [e, f] of [[0, 0], [seg, 1]]) { const p = c.getPointAt(f), k = pos.length / 3; pos.push(p.x, p.y, p.z); for (let j = 0; j < rad; j++) { const a = e * rad + j, b = e * rad + (j + 1) % rad; f ? idx.push(a, b, k) : idx.push(b, a, k); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  };
  // 메시 만들기: m(도형, 색, [x, y, z], [rx, ry, rz], 배율 또는 [sx, sy, sz], { flat: 외곽선 없음, w: 이 조각만의 외곽선 두께 })
  const m = (geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1, o = {}) => { const q = new THREE.Mesh(geo); q.position.set(...p); q.rotation.set(...r); Array.isArray(s) ? q.scale.set(...s) : q.scale.setScalar(s); q.userData.c = color; Object.assign(q.userData, o); return q; };
  const grp = (...kids) => { const g = new THREE.Group(); kids.flat(9).filter(Boolean).forEach(k => g.add(k)); return g; };
  const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s); return g; };

  // ---------- 굽기: Group 안의 메시를 모두 합쳐 도형 하나로. 외곽선은 뒤집은 껍질을 같은 도형 안에 넣는다
  // 겉면을 모두 앞쪽에, 껍질을 모두 뒤쪽에 둔다. userData.surf는 겉면 꼭짓점 수이고, 그림자를 만들 때는 거기까지만 그린다
  function bakeGeo(root, w = 0.07) {
    root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), M = new THREE.Matrix4(), NM = new THREE.Matrix3(), ink = C(INK), L = []; let surf = 0, all = 0;
    root.traverse(o => { if (!o.isMesh) return; const g = o.geometry, n = g.index ? g.index.count : g.attributes.position.count, ww = o.userData.w ?? w, line = !o.userData.flat && ww > 0; L.push([o, g, n, line ? ww : 0]); surf += n; all += line ? n * 2 : n; });
    const P = new Float32Array(all * 3), N = new Float32Array(all * 3), K = new Float32Array(all * 3); let a = 0, b = surf * 3;
    for (const [o, g, n, ww] of L) {
      const e = M.multiplyMatrices(inv, o.matrixWorld).elements, m3 = NM.getNormalMatrix(M).elements, flip = M.determinant() < 0, ix = g.index && g.index.array, p = g.attributes.position.array, q = g.attributes.normal.array, c = g.attributes.position.count, col = C(o.userData.c ?? 0xffffff), V = new Float32Array(c * 3), Q = new Float32Array(c * 3);
      for (let i = 0; i < c * 3; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], u = q[i], v = q[i + 1], t = q[i + 2]; V[i] = e[0] * x + e[4] * y + e[8] * z + e[12]; V[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; V[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const X = m3[0] * u + m3[3] * v + m3[6] * t, Y = m3[1] * u + m3[4] * v + m3[7] * t, Z = m3[2] * u + m3[5] * v + m3[8] * t, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1; Q[i] = X / l; Q[i + 1] = Y / l; Q[i + 2] = Z / l; }
      const at3 = (i, k) => { const j = i - i % 3 + k; return (ix ? ix[j] : j) * 3; }, o1 = flip ? [0, 2, 1] : [0, 1, 2], o2 = flip ? [1, 2, 0] : [2, 1, 0];
      for (let i = 0; i < n; i++, a += 3) { const j = at3(i, o1[i % 3]); P[a] = V[j]; P[a + 1] = V[j + 1]; P[a + 2] = V[j + 2]; N[a] = Q[j]; N[a + 1] = Q[j + 1]; N[a + 2] = Q[j + 2]; K[a] = col.r; K[a + 1] = col.g; K[a + 2] = col.b; }
      if (!ww) continue;
      // 같은 자리에 모인 꼭짓점의 방향을 더해, 모서리에서도 벌어지지 않게 부풀린다
      const spot = new Map(), slot = new Int32Array(c), S = [], seen = []; for (let i = 0; i < c; i++) { const j = i * 3, k = ((V[j] * 500 | 0) + 65536) * 17179869184 + ((V[j + 1] * 500 | 0) + 65536) * 131072 + (V[j + 2] * 500 | 0) + 65536; let t = spot.get(k); if (t === undefined) { spot.set(k, t = seen.length); S.push(0, 0, 0); seen.push([]); } slot[i] = t;
        const d = (Math.round(Q[j] * 20) + 20) * 1681 + (Math.round(Q[j + 1] * 20) + 20) * 41 + Math.round(Q[j + 2] * 20) + 20; if (!seen[t].includes(d)) { seen[t].push(d); S[t * 3] += Q[j]; S[t * 3 + 1] += Q[j + 1]; S[t * 3 + 2] += Q[j + 2]; } }
      for (let i = 0; i < n; i++, b += 3) { const j = at3(i, o2[i % 3]), t = slot[j / 3] * 3, l = Math.sqrt(S[t] * S[t] + S[t + 1] * S[t + 1] + S[t + 2] * S[t + 2]) || 1, x = S[t] / l, y = S[t + 1] / l, z = S[t + 2] / l; P[b] = V[j] + x * ww; P[b + 1] = V[j + 1] + y * ww; P[b + 2] = V[j + 2] + z * ww; N[b] = -x; N[b + 1] = -y; N[b + 2] = -z; K[b] = ink.r; K[b + 1] = ink.g; K[b + 2] = ink.b + EDGE; }
    }
    return geoOf(P, N, K, surf);
  }
  // 그릴 범위: main은 화면에, cast는 그림자에 그리는 꼭짓점의 [시작, 개수]
  const span = (g, main, cast) => { g.userData.main = main; g.userData.cast = cast; g.setDrawRange(...cast); return g; };
  const geoOf = (P, N, K, surf) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.computeBoundingSphere(); g.userData.surf = surf; return span(g, [0, P.length / 3], [0, surf]); };
  // 이미 구운 조각을 섞어 새로 만든 도형도 겉면이 앞에 오게 다시 늘어놓는다
  const sorted = (P, N, K) => { const n = P.length / 9, isInk = i => Math.abs(K[i * 9 + 2] - 0x40 / 255 - EDGE) < 5e-4 && K[i * 9] < 0.11, o = [new Float32Array(P.length), new Float32Array(P.length), new Float32Array(P.length)]; let q = 0, surf = 0; for (const ink of [false, true]) { for (let i = 0; i < n; i++) if (isInk(i) === ink) { for (let j = i * 9; j < i * 9 + 9; j++, q++) { o[0][q] = P[j]; o[1][q] = N[j]; o[2][q] = K[j]; } } if (!ink) surf = q / 3; } return geoOf(...o, surf); };
  // 그림자를 만들 때는 이 함수들이 불리지 않아서 cast 범위(겉면)만, 화면에 그릴 때는 main 범위(외곽선까지)를 그린다
  THREE.Mesh.prototype.onBeforeRender = function (r, s, c, g) { if (g.userData.main) g.setDrawRange(...g.userData.main); };
  THREE.Mesh.prototype.onAfterRender = function (r, s, c, g) { if (g.userData.cast) g.setDrawRange(...g.userData.cast); };
  const cache = {};
  // 부품 하나. 같은 key면 도형을 다시 만들지 않고 나눠 쓴다: TK.part('archer.body', () => TK.grp(...), 0.07)
  const part = (key, make, w) => { const g = cache[key] ||= bakeGeo(make(), w), q = new THREE.Mesh(g, mats.base); q.castShadow = true; q.receiveShadow = false; return q; };
  // 땅처럼 그림자를 받는 것. 외곽선 껍질을 따로 떼어 자기 그림자가 생기지 않게 한다
  const land = (root, w = 0) => { const g = new THREE.Group(), a = new THREE.Mesh(bakeGeo(root, 0), mats.base); a.receiveShadow = true; g.add(a); if (w > 0) { const b = new THREE.Mesh(bakeGeo(root, w), mats.base); b.castShadow = true; g.add(b); } return g; };
  const setMat = (g, name) => { if (g.userData.mat === name) return; g.userData.mat = name; g.traverse(o => { if (o.isMesh && !o.userData.keep) o.material = mats[name]; }); };

  // ---------- 화면: 고정된 비스듬한 카메라. 지도 가로 31.6칸이 화면 폭에 꽉 찬다
  const PITCH = 45 * Math.PI / 180, FOV = 22, TILT = 0.38;   // TILT: 캐릭터를 카메라 쪽으로 눕히는 각도(라디안)
  const camera = (aspect = 16 / 9) => { const c = new THREE.PerspectiveCamera(FOV, aspect, 5, 200), W = 31.6, dist = W / 2 / (Math.tan(FOV / 2 * Math.PI / 180) * aspect); c.position.set(-0.4, Math.sin(PITCH) * dist, 0.3 + Math.cos(PITCH) * dist); c.lookAt(-0.4, 0, 0.3); c.updateMatrixWorld(); return c; };
  const lights = (o = {}) => { const g = new THREE.Group(), a = new THREE.HemisphereLight(o.sky ?? 0xffffff, o.ground ?? 0xffffff, o.amb ?? 0.3), d = new THREE.DirectionalLight(o.sun ?? 0xffffff, o.dir ?? 0.74); d.position.set(-9, 20, 11); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -20, right: 20, top: 16, bottom: -16, near: 1, far: 60 }); d.shadow.bias = -0.002; g.add(a, d); g.userData.sun = d; return g; };
  // 캐릭터를 세운다: 바깥은 카메라 쪽으로 눕히기, 안쪽은 좌우 방향. yaw 0이면 오른쪽(+x)을 본다
  const stand = (model, tilt = TILT) => { const o = new THREE.Group(); o.rotation.x = -tilt; o.add(model); o.userData.model = model; return o; };
  return { INK, C, G, m, grp, at, part, land, bakeGeo, sorted, span, setMat, mats, camera, lights, stand, PITCH, TILT, ramp };
})();
