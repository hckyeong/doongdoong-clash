// 시험용(주소 끝 #30): 일반 병사를 3D로 그리지 않고, 미리 찍어 둔 작은 그림(스프라이트)을 넘겨 가며 움직인다. 장수, 대장, 성은 3D 그대로다
// 차례: 자세를 한 칸씩 찍어 큰 그림 한 장에 모은다(bake) → 병사마다 지금 맞는 칸을 고른다(pick) → 병사 모두를 한 번에 그린다(fill)
const SPRITE = (() => {
  const P = CLASHVIEW.View.prototype, V3 = THREE.Vector3, { min, max, abs, ceil, round, floor, PI } = Math, cam = STAGE3D.cam;
  const OWN = /^(boat|panok|gunboat|pojak|foot|archer|cannon|bombboat|joun|bomb|rider|hwacha|hwajeon)[23]?$/, FOE = /^(kobaya|seki|atake|spear|runner|armor|grapple|teppo|jochongK?|kikko|ozutsu|kiba|horoku|bamboat)[23]?$/;
  const LIBS = [M3_UNITS, M3_FOES, M3_HEROES, M3_BOSSES], REST = { move: 0, shoot: 9, stun: 0, seed: 1, lv: 1, hold: 0, cast: 9, tele: 0, down: 0 };
  const SIDE = 4096, MAX = 256, STEP = 16, YAW = [PI + 0.34, -0.3, 0], QUICK = 24, SLOW = 12, SPLIT = 0.5, END = 1.4;   // 공격은 처음 0.5초를 촘촘하게(1초에 24칸), 나머지는 성기게 찍는다
  const walk = (o, f) => { if (!o.visible) return; if (o.isMesh) f(o); for (const c of o.children) walk(c, f); };

  // ---------- 화면에 그리는 판. 병사 한 명이 네모 하나이고, 모두를 그리기 한 번으로 보낸다
  const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(MAX * STEP), STEP, 1); buf.setUsage(THREE.DynamicDrawUsage);
  const geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  [['at', 4], ['box', 4], ['cell', 4], ['how', 4]].forEach(([k, n], i) => geo.setAttribute(k, new THREE.InterleavedBufferAttribute(buf, n, i * 4))); geo.instanceCount = 1;
  const sheet = new THREE.DataTexture(null, SIDE, SIDE, THREE.RGBAFormat); sheet.minFilter = sheet.magFilter = THREE.LinearFilter; sheet.generateMipmaps = false;
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: sheet } }, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    // 발밑 자리에서 화면과 나란하게 세운다. 깊이만 조금 앞으로 당겨 땅에 파묻히지 않게 하고, 나무나 장수 뒤로 가면 그대로 가려지게 한다
    vertexShader: `attribute vec4 at, box, cell, how; varying vec2 u; varying float m;
      void main() { vec2 q = mix(box.xy, box.zw, position.xy) * how.xy; float s = sin(how.z), c = cos(how.z); vec4 e = viewMatrix * vec4(at.xyz, 1.); e.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c);
        gl_Position = projectionMatrix * e; vec4 d = projectionMatrix * vec4(e.xy, e.z + .45 + (q.y > 0. ? .43 * q.y : -q.y), 1.); gl_Position.z = d.z / d.w * gl_Position.w; u = mix(cell.xy, cell.zw, position.xy); m = how.w; }`,
    // 맞으면 하얗게, 얼면 푸르게, 방패를 두르면 테두리가 금색으로. 3D 재질의 색과 같은 값이다
    fragmentShader: `uniform sampler2D map; varying vec2 u; varying float m;
      void main() { vec4 c = texture2D(map, u); if (c.a < .01) discard;
        if (m > 2.5) { vec3 g = c.rgb / c.a; c.rgb = mix(vec3(1., .8, .22), g + vec3(.11, .07, 0.), smoothstep(.16, .3, max(g.r, g.g))) * c.a; }
        else if (m > 1.5) c.rgb = c.rgb * vec3(.624, .894, 1.) + vec3(.11, .373, .525) * c.a;
        else if (m > .5) c.rgb += .36 * c.a;
        gl_FragColor = vec4(min(c.rgb, vec3(c.a)), c.a); }`
  });
  const board = new THREE.Mesh(geo, mat); board.frustumCulled = false; board.renderOrder = 2.5; const HOW = { base: 0, flash: 1, ice: 2, gold: 3 };

  // ---------- 찍는 곳: 게임과 같은 방향에서 보는 카메라와 그 전투의 햇빛
  const set = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100), skin = TK.mats.base.clone(), none = new THREE.MeshBasicMaterial(); let sun = null;
  cam.updateMatrixWorld(); eye.quaternion.copy(cam.quaternion); eye.position.set(0, 0, 40).applyQuaternion(cam.quaternion); eye.updateMatrixWorld();
  const RX = new V3(1, 0, 0).applyQuaternion(cam.quaternion), UY = new V3(0, 1, 0).applyQuaternion(cam.quaternion);

  // 모양마다 가장 바깥에 있는 점 몇십 개만 골라 둔다. 그림 칸의 크기와 자세의 차이를 이 점들로 잰다
  const DIR = [...Array(60)].map((_, i) => { const y = 1 - (i + 0.5) / 30, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), rims = new Map();
  const rim = g => { let l = rims.get(g); if (l) return l; const p = g.attributes.position.array, s = new Set(); for (const [x, y, z] of DIR) { let b = -1e9, k = 0; for (let i = 0; i < p.length; i += 3) { const d = p[i] * x + p[i + 1] * y + p[i + 2] * z; if (d > b) { b = d; k = i; } } s.add(k); } l = [...s].map(k => new V3(p[k], p[k + 1], p[k + 2])); rims.set(g, l); return l; };
  const gap = (a, b) => { if (!a || !b || a.length !== b.length) return 9; let d = 0; for (let i = 0; i < a.length; i++) { const e = abs(a[i] - b[i]); if (e > d) d = e; } return d; };

  // ---------- 병사 한 종류. 찍을 모형, 찍어 둔 칸, 그림자를 드리울 모양을 갖고 있다
  const v = new V3(), M = new THREE.Matrix4(), RY = new THREE.Matrix4(), kinds = {};
  class Kind {
    constructor(id) {
      this.id = id; this.own = OWN.test(id); const m = this.m = LIBS.find(l => l.size[id]).build(id), o = this.o = TK.stand(m); this.nodes = []; this.sets = {}; this.cells = []; this.known = false;
      m.traverse(q => { if (q !== m) this.nodes.push(q); if (q.isMesh && q.material === TK.mats.base) q.material = skin; }); this.start = this.nodes.map(q => [q.position.clone(), q.rotation.clone(), q.scale.clone(), q.visible]);
      // 그림자는 서 있는 자세 하나로 만들어 종류마다 한 번에 드리운다. 화면에는 그리지 않는다
      this.move(0.35, {}); m.rotation.y = 0; m.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(m.matrixWorld).invert(), L = []; walk(m, q => { rim(q.geometry); if (q.castShadow) L.push([q.geometry, new THREE.Matrix4().multiplyMatrices(inv, q.matrixWorld)]); });
      const n = L.reduce((a, [g]) => a + g.userData.cast[1], 0), p = new Float32Array(n * 3); let i = 0; for (const [g, w] of L) for (let j = 0; j < g.userData.cast[1]; j++, i += 3) v.fromBufferAttribute(g.attributes.position, j).applyMatrix4(w).toArray(p, i);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); TK.span(g, [0, 0], [0, n]); const s = this.shade = new THREE.InstancedMesh(g, none, 64); s.castShadow = true; s.frustumCulled = false; s.visible = false; s.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    }
    move(t, st) { this.nodes.forEach((q, i) => { const [p, r, s, w] = this.start[i]; q.position.copy(p); q.rotation.copy(r); q.scale.copy(s); q.visible = w; }); this.m.userData.anim?.(t, { ...REST, side: this.own ? -1 : 1, ...st }); }
    // 지금 자세를 화면에 비춘 점들
    trace() { const l = []; this.o.updateMatrixWorld(true); walk(this.m, q => { for (const p of rim(q.geometry)) { v.copy(p).applyMatrix4(q.matrixWorld); l.push(v.dot(RX), v.dot(UY)); } }); return l; }
    // 한 동작을 몇 칸으로 찍을지 정한다. 되풀이하는 동작은 한 바퀴가 몇 초인지 자세를 재서 찾는다
    plan(key, st, yaw) {
      const s = this.sets[key] = { k: this, st, yaw, cells: [], L: 1 };
      if (st.shot) { s.n = QUICK * SPLIT + ceil((END - SPLIT) * SLOW); return s; }
      const D = 1 / 40, l = [], e = []; this.m.rotation.y = YAW[yaw]; for (let i = 0; i < 132; i++) { this.move(1 + i * D, st); l.push(this.trace()); }
      for (let i = 12; i < 104; i++) { let a = 0; for (let j = 0; j < 28; j += 3) a += gap(l[j], l[j + i]); e.push(a / 10); } const lo = min(...e), av = e.reduce((a, b) => a + b) / e.length; if (av < 0.006) { s.n = 1; return s; }
      let i = 0; const ok = lo + (st.move ? 0.4 : 0.15) * (av - lo); while (e[i] > ok) i++; while (i + 1 < e.length && e[i + 1] < e[i]) i++; s.L = (i + 12) * D; s.n = max(2, round(s.L * (st.move ? 20 : 9))); return s;
    }
    // i번째 칸의 자세를 잡는다. 한 바퀴의 끝이 처음과 이어지도록 두 자세를 섞는다
    pose(s, i) {
      const { st, L, n } = s; this.m.rotation.y = YAW[s.yaw]; if (st.shot) { const h = i < QUICK * SPLIT ? i / QUICK : SPLIT + (i - QUICK * SPLIT) / SLOW; return this.move(1 + h, { ...st, shoot: h }); } if (n < 2) return this.move(1, st);
      const k = i / n; this.move(1 + k * L, st); const B = this.nodes.map(q => [q.position.clone(), q.quaternion.clone(), q.scale.clone()]); this.move(1 + L + k * L, st); this.nodes.forEach((q, j) => { q.position.lerp(B[j][0], k); q.quaternion.slerp(B[j][1], k); q.scale.lerp(B[j][2], k); });
    }
  }
  const kind = id => kinds[id] ||= new Kind(id);

  // ---------- 찍기. 여러 칸을 화면 한구석에 나란히 그린 다음 큰 그림으로 한꺼번에 옮긴다
  let rows = [], top = 0, px = 0, ask = [], battle = null, fresh = true, thin = 1, tag = 0;
  const wipe = () => { rows = []; top = 0; ask = []; tag++; for (const k of Object.values(kinds)) { k.sets = {}; k.cells = []; k.known = false; } };
  const room = (w, h) => { let r = rows.find(r => r.h >= h && r.h <= h * 1.3 && r.x + w <= SIDE); if (!r) { if (top + h > SIDE) return null; rows.push(r = { y: top, h, x: 0 }); top += h; } const p = [r.x, r.y]; r.x += w; return p; };
  function bake(r, jobs, until) {
    const gl = r.getContext(), W = r.domElement.width, H = r.domElement.height; let x = 0, y = 0, tall = 0, put = [], full = false;
    const flush = () => { if (!put.length) return; r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(gl.TEXTURE_2D, r.properties.get(sheet).__webglTexture); for (const [a, b, c, d, w, h] of put) gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, c, d, a, b, w, h); r.state.unbindTexture(); put = []; x = y = tall = 0; };
    if (!r.properties.get(sheet).__webglTexture) { sheet.needsUpdate = true; r.initTexture(sheet); }
    r.setClearColor(0, 0); r.setScissorTest(true);
    while (jobs.length && (jobs[0][2] || performance.now() < until)) {
      const [s, i] = jobs.shift(), k = s.k; if (s.cells[i]) continue; k.pose(s, i); const l = k.trace(), same = k.cells.find(c => c.yaw === s.yaw && gap(c.l, l) < 0.4 / px); if (same) { s.cells[i] = same; continue; }   // 거의 같은 자세는 찍어 둔 칸을 함께 쓴다
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let j = 0; j < l.length; j += 2) { x0 = min(x0, l[j]); x1 = max(x1, l[j]); y0 = min(y0, l[j + 1]); y1 = max(y1, l[j + 1]); } const e = 2.5 / px; x0 -= e; y0 -= e;
      const w = min(W, ceil((x1 + e - x0) * px)), h = min(H, ceil((y1 + e - y0) * px)), to = room(w, h); if (!to) { full = true; break; }
      if (x + w > W) { x = 0; y += tall; tall = 0; } if (y + h > H) flush();
      if (k.o.parent !== set) { for (const c of [...set.children]) if (c !== sun) set.remove(c); set.add(k.o); } eye.left = x0; eye.right = x0 + w / px; eye.bottom = y0; eye.top = y0 + h / px; eye.updateProjectionMatrix(); r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); r.render(set, eye);
      put.push([x, y, to[0], to[1], w, h]); x += w; tall = max(tall, h); k.cells.push(s.cells[i] = { yaw: s.yaw, l, box: [x0 + 1 / px, y0 + 1 / px, x0 + (w - 1) / px, y0 + (h - 1) / px], uv: [(to[0] + 1) / SIDE, (to[1] + 1) / SIDE, (to[0] + w - 1) / SIDE, (to[1] + h - 1) / SIDE] });   // 옆 칸이 비치지 않게 가장자리 한 점은 빼고 쓴다
    }
    flush(); r.setScissorTest(false); r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H); return !full;
  }

  // ---------- 고르기: 지금 하는 일(기절, 공격, 막기, 걷기, 서 있기)에 맞는 묶음과 그 안의 몇 번째 칸인지
  const planned = (k, yaw, st) => { const key = [yaw, st.move, st.hold, st.stun, st.n, st.shot].join(); return k.sets[key] || k.plan(key, st, yaw); };
  function pick(a) {
    const S = a.s, k = kind(a.id), y = a.m.rotation.y, yaw = YAW.reduce((b, q, i) => abs(q - y) < abs(YAW[b] - y) ? i : b, 0), go = S.move > 0 ? 1 : 0, shot = !S.stun && S.shoot < (go ? SPLIT : END) ? 1 : 0;
    const s = a.set = planned(k, yaw, { move: S.stun ? 0 : go, hold: S.hold || 0, stun: S.stun || 0, n: shot && k.own ? S.n || 0 : 0, shot }), dt = a.old === undefined ? 0 : min(0.1, max(0, a.now - a.old)); a.old = a.now; a.ph ??= (S.seed * 0.37) % 1;
    if (shot) a.i = min(s.n - 1, S.shoot < SPLIT ? floor(S.shoot * QUICK) : QUICK * SPLIT + floor((S.shoot - SPLIT) * SLOW)); else { a.ph = (a.ph + dt * (go ? S.move : 1) / s.L) % 1; a.i = floor(a.ph * s.n) % s.n; }
  }
  // 아직 찍지 못한 칸이면 가장 가까운 칸을 대신 쓴다
  const cellOf = ({ set: s, i }) => { for (let d = 0; d < s.n; d++) { const c = s.cells[(i + d) % s.n] || s.cells[(i - d + s.n) % s.n]; if (c) return c; } const l = s.k.cells; return l.find(c => c.yaw === s.yaw) || l[0]; };
  function fill(V) {
    const r = STAGE3D.renderer(); if (!r || !V.world) return; if (board.parent !== V.scene) V.scene.add(board);
    // 전투가 바뀌거나 화면이 커지면 처음부터 다시 찍는다
    const F = V.frame, scale = 960 / 31.6 * V.cv.width / (F ? F.w : 960) * (V.sea ? 0.97 : 1.25); if (battle !== V.id || scale > px / thin * 1.25) { battle = V.id; thin = 1; px = scale; fresh = true; wipe(); sun && set.remove(sun); sun = TK.lights(V.world.light); sun.userData.sun.castShadow = false; set.add(sun); }
    const L = []; for (const a of V.live) if (a.sprite) { if (a.o.visible) { pick(a); L.push(a); } else a.old = a.now; }
    for (let go = 0; go < 2; go++) {
      const must = new Set(), jobs = []; for (const a of L) if (!a.set.cells[a.i]) { const first = !a.set.k.cells.length && !must.has(a.set.k); if (first) must.add(a.set.k); jobs.push([a.set, a.i, first]); } jobs.sort((a, b) => b[2] - a[2]);
      // 처음 나온 종류는 자주 쓰는 동작을 조금씩 미리 찍어 둔다
      if (thin === 1) for (const a of L) { const k = a.set.k; if (k.known) continue; k.known = true; const hold = /^foot/.test(k.id) ? 1 : 0, base = { move: 0, hold, stun: 0, n: 0, shot: 0 }, l = [{ ...base, move: 1, hold: 0 }, base, { ...base, shot: 1 }].map(st => planned(k, k.own ? 0 : 1, st)); for (const s of l) for (let i = 0; i < s.n; i++) ask.push([s, i, false]); }
      const till = performance.now() + (fresh ? 300 : 5); let ok = !jobs.length || bake(r, jobs, till); if (ok && ask.length && performance.now() < till) ok = bake(r, ask, till); fresh = false; if (ok) break;
      thin *= 0.8; px *= 0.8; wipe(); L.forEach(a => { a.set = null; pick(a); });   // 큰 그림이 가득 차면 조금 작게 줄여 필요한 칸만 다시 찍는다
    }
    L.sort((a, b) => a.o.position.z - b.o.position.z); const d = buf.array; let n = 0; for (const k of Object.values(kinds)) k.shade.count = 0;
    for (const a of L) {
      const { o } = a, c = cellOf(a); if (!c || n >= MAX) continue; const p = o.position, i = n++ * STEP; d[i] = p.x; d[i + 1] = p.y; d[i + 2] = p.z; d.set(c.box, i + 4); d.set(c.uv, i + 8); d[i + 12] = o.scale.x; d[i + 13] = o.scale.y; d[i + 14] = o.rotation.z; d[i + 15] = HOW[o.userData.mat] || 0;
      const s = a.set.k.shade; if (s.count < 64) { o.updateMatrix(); s.setMatrixAt(s.count++, M.multiplyMatrices(o.matrix, RY.makeRotationY(a.m.rotation.y))); }
    }
    if (!n) d.fill(0, 0, STEP); geo.instanceCount = max(1, n); buf.updateRange.count = max(1, n) * STEP; buf.needsUpdate = true;
    for (const { shade: s } of Object.values(kinds)) { if (s.visible = s.count > 0) { if (s.parent !== V.scene) V.scene.add(s); s.instanceMatrix.updateRange.count = s.count * 16; s.instanceMatrix.needsUpdate = true; } }
  }

  // ---------- 끼워 넣기: 일반 병사를 달라고 하면 모형 대신 자리와 상태만 적는 빈 것을 준다
  const { actor, sync } = P;
  P.actor = function (id) {
    if (!OWN.test(id) && !FOE.test(id)) return actor.call(this, id); const l = this.pool[id] ||= []; let a = l.pop();
    if (!a) { kind(id); const m = new THREE.Object3D(); a = { id, o: TK.stand(m), m, s: { ...REST }, sprite: true, now: 0 }; m.userData.anim = T => { a.now = T; }; } Object.assign(a.s, REST); a.old = a.ph = undefined; a.o.scale.setScalar(1); a.o.visible = true; this.live.add(a); return a;
  };
  P.sync = function (g) { sync.call(this, g); fill(this); };
  STAGE3D.renderer()?.domElement.addEventListener('webglcontextrestored', () => { battle = null; });
  return { kinds, get stat() { return { 종류: Object.values(kinds).filter(k => k.cells.length).length, 칸: Object.values(kinds).reduce((a, k) => a + k.cells.length, 0), 찬만큼: (rows.reduce((a, r) => a + r.x * r.h, 0) / SIDE / SIDE).toFixed(3), 남은일: ask.length, px: +px.toFixed(1), 다시: tag }; } };
})();
