// 툰 3D 공통 도구. THREE(r128) 다음에 붙인다. 모든 모델과 지형이 이것만 쓴다.
// 핵심: 도형을 조립한 Group을 TK.part로 구우면 색(꼭짓점 색)과 외곽선까지 메시 하나가 된다. 그리기 호출 1번.
const TK = (() => {
  const INK = 0x1a2140, C = v => new THREE.Color(v), EDGE = 0.0035;   // EDGE: 외곽선 껍질이라는 표시. 눈에는 보이지 않는 색 차이
  // 3단 명암. 색은 변환 없이 그대로 쓴다(outputEncoding 기본값). 밝은 면은 적은 색 그대로, 그늘은 72%와 45% 안팎
  const ramp = (() => { const d = new Uint8Array(4 * 4); [70, 70, 160, 255].forEach((v, i) => d.set([v, v, v, 255], i * 4)); const t = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const mk = o => new THREE.MeshToonMaterial(Object.assign({ vertexColors: true, gradientMap: ramp }, o));
  // 외곽선만 다른 색으로 칠한다
  const edge = (mat, rgb) => { mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <encodings_fragment>', `if (abs(vColor.b - ${(0x40 / 255 + EDGE).toFixed(5)}) < .0012 && vColor.r < .11) gl_FragColor.rgb = vec3(${rgb});\n#include <encodings_fragment>`); }; return mat; };
  // 상태마다 재질을 통째로 바꿔 끼운다. 모델 쪽에서는 base만 쓴다
  const mats = { base: mk({}), flash: mk({ emissive: C(0x5c5c5c) }), ice: mk({ color: C(0x9fe4ff), emissive: C(0x1c5f86) }), gold: edge(mk({ emissive: C(0x1c1200) }), '1.,.80,.22'), dim: mk({ color: C(0x9a9fb4) }), ghost: mk({ transparent: true, opacity: 0.55, depthWrite: false }) };

  // ---------- 도형. 모두 가운데가 원점. seg는 낮게(멀리서 본다)
  const G = {
    ball: (r, sx = 1, sy = 1, sz = 1, seg = 16) => new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.7 | 0)).scale(sx, sy, sz),
    dome: (r, sy = 1, seg = 16) => { const p = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r * sy]); } return G.lathe([[0, 0], ...p.map(([x, y]) => [Math.max(x, 0), y])], seg); },   // 바닥이 막힌 반구. 바닥이 y=0
    cyl: (rTop, rBot, h, seg = 14) => new THREE.CylinderGeometry(rTop, rBot, h, seg),
    cone: (r, h, seg = 14) => new THREE.ConeGeometry(r, h, seg),
    torus: (R, r, seg = 18, tube = 8, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, tube, seg, arc),                    // XY 평면에 선 고리
    lathe: (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg),                   // [[반지름, 높이], ...] 아래에서 위로
    cap: (r, h, seg = 12) => { const p = [], b = Math.max(0, h / 2 - r); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI / 2; p.push([Math.cos(a) * r, -b + Math.sin(a) * r]); } for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push([Math.cos(a) * r, b + Math.sin(a) * r]); } return G.lathe(p.map(([x, y]) => [Math.max(x, 0), y]), seg); }, // 세운 알약
    // 모서리가 둥근 상자
    box: (w, h, d, r = 0.08) => { r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const a = w / 2 - r, b = h / 2 - r, s = new THREE.Shape(); s.moveTo(-a - r + 0.001, -b); s.lineTo(-a - r + 0.001, b); s.quadraticCurveTo(-a - r + 0.001, b + r, -a, b + r - 0.001); s.lineTo(a, b + r - 0.001); s.quadraticCurveTo(a + r, b + r, a + r - 0.001, b); s.lineTo(a + r - 0.001, -b); s.quadraticCurveTo(a + r, -b - r, a, -b - r + 0.001); s.lineTo(-a, -b - r + 0.001); s.quadraticCurveTo(-a - r, -b - r, -a - r + 0.001, -b); const k = r * 0.5; return new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * k), bevelEnabled: true, bevelThickness: k, bevelSize: 0, bevelOffset: 0, bevelSegments: 1, curveSegments: 3 }).translate(0, 0, -(d - 2 * k) / 2); },
    // 납작한 모양을 두껍게. pts: [[x, y], ...] 또는 THREE.Shape. z 방향 두께 d, 가운데 정렬
    ext: (pts, d = 0.1, bevel = 0) => { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -d / 2); },
    // 휘어진 관. pts: [[x, y, z], ...], r0에서 r1로 가늘어진다. 뿔, 수염, 술, 칼, 밧줄
    tube: (pts, r0, r1 = r0, seg = 14, rad = 8) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), fr = c.computeFrenetFrames(seg, false), pos = [], idx = []; for (let i = 0; i <= seg; i++) { const p = c.getPointAt(i / seg), r = r0 + (r1 - r0) * i / seg; for (let j = 0; j < rad; j++) { const a = j / rad * Math.PI * 2, v = p.clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r); pos.push(v.x, v.y, v.z); } } for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad; idx.push(a, b, a + rad, b, b + rad, a + rad); } for (const [e, f] of [[0, 0], [seg, 1]]) { const p = c.getPointAt(f), k = pos.length / 3; pos.push(p.x, p.y, p.z); for (let j = 0; j < rad; j++) { const a = e * rad + j, b = e * rad + (j + 1) % rad; f ? idx.push(a, b, k) : idx.push(b, a, k); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  };
  // 메시 만들기: m(도형, 색, [x, y, z], [rx, ry, rz], 배율 또는 [sx, sy, sz], { flat: 외곽선 없음, w: 이 조각만의 외곽선 두께 })
  const m = (geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1, o = {}) => { const q = new THREE.Mesh(geo); q.position.set(...p); q.rotation.set(...r); Array.isArray(s) ? q.scale.set(...s) : q.scale.setScalar(s); q.userData.c = color; Object.assign(q.userData, o); return q; };
  const grp = (...kids) => { const g = new THREE.Group(); kids.flat(9).filter(Boolean).forEach(k => g.add(k)); return g; };
  const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { g.position.set(x, y, z); g.rotation.set(rx, ry, rz); g.scale.setScalar(s); return g; };

  // ---------- 굽기: Group 안의 메시를 모두 합쳐 도형 하나로. 외곽선은 뒤집은 껍질을 같은 도형 안에 넣는다
  function bakeGeo(root, w = 0.07) {
    root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), P = [], N = [], K = [], ink = C(INK), v = new THREE.Vector3(), n = new THREE.Vector3();
    root.traverse(o => { if (!o.isMesh) return; let g = o.geometry; const M = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), NM = new THREE.Matrix3().getNormalMatrix(M), flip = M.determinant() < 0; if (g.index) g = g.toNonIndexed(); const pa = g.attributes.position, na = g.attributes.normal, cnt = pa.count, col = C(o.userData.c ?? 0xffffff), pts = [], nor = [];
      for (let i = 0; i < cnt; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(M); n.fromBufferAttribute(na, i).applyMatrix3(NM).normalize(); pts.push([v.x, v.y, v.z]); nor.push([n.x, n.y, n.z]); }
      const ord = i => { const b = i - i % 3, k = i % 3; return flip ? b + [0, 2, 1][k] : i; };
      for (let i = 0; i < cnt; i++) { const j = ord(i); P.push(...pts[j]); N.push(...nor[j]); K.push(col.r, col.g, col.b); }
      const ww = o.userData.w ?? w; if (o.userData.flat || ww <= 0) return;
      const sm = new Map(), key = p => (p[0] * 500 | 0) + '_' + (p[1] * 500 | 0) + '_' + (p[2] * 500 | 0);
      for (let i = 0; i < cnt; i++) { const k = key(pts[i]), a = sm.get(k) || [0, 0, 0], q = nor[i]; if (!a.seen) a.seen = new Set(); const d = q.map(x => Math.round(x * 20)).join(); if (!a.seen.has(d)) { a.seen.add(d); a[0] += q[0]; a[1] += q[1]; a[2] += q[2]; } sm.set(k, a); }
      for (let i = 0; i < cnt; i++) { const b = i - i % 3, j = ord(b + 2 - i % 3), a = sm.get(key(pts[j])), l = Math.hypot(a[0], a[1], a[2]) || 1; P.push(pts[j][0] + a[0] / l * ww, pts[j][1] + a[1] / l * ww, pts[j][2] + a[2] / l * ww); N.push(-a[0] / l, -a[1] / l, -a[2] / l); K.push(ink.r, ink.g, ink.b + EDGE); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeBoundingSphere(); return g;
  }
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
  return { INK, C, G, m, grp, at, part, land, bakeGeo, setMat, mats, camera, lights, stand, PITCH, TILT, ramp };
})();
