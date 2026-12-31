// 맞붙기 화면. 있던 3D 화면(stage3d.js)의 모형, 재질, 이펙트를 물려받고 배치와 움직임만 바꾼다.
const CLASHVIEW = (() => {
  const { px: raw, star5, snap, VW, VH, INK, GOLD } = STAGE3D, { XL, XR, Z0, ZA, ZB, SK } = CLASH, HAS = id => [M3_UNITS, M3_HEROES, M3_FOES, M3_BOSSES].some(l => l.size[id]), PI = Math.PI, { sin, cos, abs, min, max, floor, atan2 } = Math, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, h01 = i => { const s = sin(i * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
  // 화면비에 맞춘 자리 옮김은 여기 한 곳뿐이다. 규칙의 x를 우리 성(XR)에서 적 쪽으로만 K배 벌린다. 규칙, 유닛 크기, 성 오른쪽은 그대로다
  // px: 규칙 자리를 화면으로(dx: 총구처럼 모형에 붙은 거리라 벌리지 않는 몫). raw: 이미 옮긴 자리를 화면으로
  let K = 1; const X = x => x < XR ? XR - (XR - x) * K : x, px = (x, y, z, dx = 0) => raw(X(x) + dx, y, z);
  const UP = cos(TK.TILT) * cos(TK.PITCH) + sin(TK.TILT) * sin(TK.PITCH), TX = raw(1, 0, 0)[0] - raw(0, 0, 0)[0], TZ = raw(0, 0, 1)[1] - raw(0, 0, 0)[1], TALL = { jochong: 2.2, ozutsu: 2.4, teppo: 2.2, horoku: 2.2, bombboat: 2.5, eo: 2.9, na: 2.6, gwon: 2.8, samyeong: 2.9, fence: 1.5, archer: 2.4, foot: 2.3, cannon: 1.9, bomb: 2.1, panok: 2.9, geobuk: 3, goldgeo: 3.7, boat: 2.7, gunboat: 2.4, spear: 2.1, runner: 1.9, gunner: 2, armor: 2.7, kobaya: 1.7, seki: 2.3, atake: 3.4, waki: 4.4, todo: 4.4, kuki: 4.4, kuru: 4.4, shima: 4.4, kame: 4.4, kuroda: 3.4, kato: 3.4, hide: 3.1, koni: 3.3, uki: 3.3, tachi: 3.4, yi: 2.8, gwak: 3.1, rider: 3, kiba: 3, hwacha: 2.4, kikko: 2, pojak: 2.2, hwajeon: 2.9, joun: 2.6, grapple: 2.6, bamboat: 2.7 };
  // 길을 없앤 벌판과 바다
  // 싸움터마다 다른 모습은 maps8.js(MAPS8)에 있다. sky: 뒤쪽 하늘과 산
  const SKY = { sea: { a: '#6fd0ee', b: '#ffe7b0', sun: [660, 345, 46, '#fff6cf', '#ffd76a'], hills: [['#8fc7c9', 0.17, 26, 3.1], ['#5fae9f', 0.09, 18, 8.7]] }, land: { a: '#58c4f2', b: '#d9f6ff', hills: [['#9ad0c4', 0.33, 52, 2.3], ['#6dbb7c', 0.24, 36, 6.1], ['#4f9e46', 0.13, 26, 9.9]] } }, SEA = id => id.startsWith('sea');
  { const base = { sea: { ...MAPS.sea1, isles: [], deco: [[-5.4, -8.8, 2.5, 1.3], [4.2, -9.6, 2.9, 1.4], [-13.6, -10.6, 2.0, 1.1]] }, land: MAPS.land1 }; for (const id in STAGES) { const k = SEA(id) ? 'sea' : 'land'; MAPS[id] = { ...base[k], X, lanes: [[[12.3, Z0], [12.5, Z0]]], slots: [], hero: [60, 60], sky: SKY[k], ...(typeof MAPS8 === 'undefined' ? null : MAPS8[id]) }; } }
  const blob = (x, z, rx, rz, col, y, sd, q = 1) => { const p = []; for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2, k = 1 + 0.09 * sin(a * 5 + sd) + 0.06 * sin(a * 9 + sd * 2.3) + 0.03 * sin(a * 17 + sd); const e = v => Math.sign(v) * abs(v) ** q; p.push(new THREE.Vector2(x + e(cos(a)) * rx * k, -(z + e(sin(a)) * rz * k))); } return TK.m(new THREE.ShapeGeometry(new THREE.Shape(p)), col, [0, y, 0], [-PI / 2, 0, 0], 1, { flat: true }); };
  const patch = (x, z, rx, ...o) => { const a = X(x - rx), b = X(x + rx); return blob((a + b) / 2, z, (b - a) / 2, ...o); };   // 땅에 그린 얼룩은 양 끝을 옮긴다
  const trampled = ([D, M, L] = [0xdca558, 0xf0c078, 0xffd999]) => TK.land(TK.grp(patch(-0.6, 3.1, 14, 9.8, D, 0.02, 1.3, 0.62), patch(-0.6, 3.1, 13.5, 9.4, M, 0.028, 1.3, 0.62), [[-7.5, -2.6, 3, 0.6, 2], [-2, 4.2, 3.8, 0.65, 5], [3.6, -1.8, 3.4, 0.7, 8], [6.6, 3.9, 2.4, 0.5, 3], [-9.2, 3.6, 1.8, 0.45, 6], [0, 1, 3, 0.5, 4], [-6.6, 7.6, 3.4, 0.7, 1], [2.8, 8.4, 3.8, 0.7, 6], [8.8, 7, 1.9, 0.5, 4]].map(([x, z, a, b, s]) => patch(x, z, a, b, L, 0.034, s)), [[-4.4, 0.9, 1.5, 0.28, 4], [2.6, 2.4, 1.9, 0.3, 7], [8.2, 0.7, 1.1, 0.24, 2], [-6.4, 5, 1.7, 0.26, 9], [-0.6, -3.2, 1.8, 0.28, 3], [-2.4, 9.6, 1.9, 0.3, 5], [6.2, 6.2, 1.6, 0.26, 8]].map(([x, z, a, b, s]) => patch(x, z, a, b, D, 0.036, s))));

  // 뒤쪽 하늘과 산. 그림 한 장
  const sky = id => { const S = MAPS[id].sky, cv = document.createElement('canvas'), W = cv.width = 2048, H = cv.height = 512, c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.a); g.addColorStop(0.85, S.b); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (S.sun) { const [x, y, r, a, b] = S.sun; for (const [k, col] of [[1.7, 'rgba(255,226,140,.35)'], [1.3, 'rgba(255,226,140,.5)'], [1, b], [0.8, a]]) { c.beginPath(); c.arc(x, y, r * k, 0, 7); c.fillStyle = col; c.fill(); } }
    c.lineWidth = 7; c.strokeStyle = INK; for (const [x, y, s] of [[470, 240, 0.62], [880, 200, 0.8], [1230, 265, 0.55], [1560, 215, 0.7]]) { c.beginPath(); c.moveTo(x - 90 * s, y + 24 * s); c.bezierCurveTo(x - 120 * s, y - 18 * s, x - 60 * s, y - 34 * s, x - 46 * s, y - 20 * s); c.bezierCurveTo(x - 30 * s, y - 66 * s, x + 34 * s, y - 60 * s, x + 38 * s, y - 22 * s); c.bezierCurveTo(x + 70 * s, y - 40 * s, x + 118 * s, y - 14 * s, x + 90 * s, y + 24 * s); c.closePath(); c.fillStyle = '#fff'; c.fill(); }
    for (const [col, h, amp, sd] of S.hills) { c.beginPath(); c.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 8) c.lineTo(x, H - h * H - amp * (0.6 * sin(x / 190 + sd) + 0.4 * sin(x / 83 + sd * 2))); c.lineTo(W + 10, H + 10); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }
    S.draw?.(c, W, H); const t = new THREE.CanvasTexture(cv); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.x = 3; t.offset.x = -1; const w = 66, h = w * H / W, q = new THREE.Mesh(new THREE.PlaneGeometry(w * 3, h), new THREE.MeshBasicMaterial({ map: t })); q.position.set(0, h / 2 - 0.9, SEA(id) ? -21 : -17.5); q.userData.keep = true; q.renderOrder = -2; return q; };

  // 단계와 상태에 맞는 모형 이름. 아직 없는 모형이면 1단계로 대신한다
  let NOW = 0; const lvOf = u => u.lvAt > NOW ? u.lv0 : u.lv || 1;   // 강화 이펙트가 덮는 순간에 모습이 바뀐다
  const model = (u, i = 0) => { const lv = lvOf(u); if (u.hero) { const m = lv > 1 ? u.id + lv : u.id + 'A'; return HAS(m) ? m : u.id; } if (u.turtle > 0) { const m = 'geobuk' + (u.tlv > 1 ? u.tlv : ''); return HAS(m) ? m : 'geobuk'; } const f = u.d.fig?.[i]?.[2] || u.id, m = f + (lv > 1 ? lv : ''); if (HAS(m)) return m; if (HAS(f)) return f; return 'foot'; };
  // 성은 정면이 보여야 하므로 그림을 찍을 때만 쓰는 이름(앞에 @)을 따로 둔다
  { const old = M3_UNITS.build; for (const f of ['keep', 'skeep', 'fort', 'camp']) for (const i of [1, 2, 3]) if (M3_UNITS.size[f + i]) M3_UNITS.size['@' + f + i] = M3_UNITS.size[f + i] * 0.82; M3_UNITS.build = id => { if (id[0] !== '@') return old(id); const g = old(id.slice(1)), o = new THREE.Group(); g.rotation.y = 0.55; o.add(g); return o; }; }
  const step = (f, lv) => HAS(f + lv) ? f + lv : HAS(f + (lv - 1)) ? f + (lv - 1) : HAS(f + 1) ? f + 1 : f;   // 성과 진영의 단계 모형
  // 두 나라 장수는 병사보다 조금만 크다. 단계가 올라도 모습만 바뀌고 크기는 거의 그대로다
  const GEN = [0.84, 0.85, 0.86], gen = u => GEN[lvOf(u) - 1];
  const tall = u => (u.turtle > 0 ? TALL.geobuk : TALL[u.id] || 2.3) * (u.hero || u.d.boss ? gen(u) : [1, 1.06, 1.13][(u.lv || 1) - 1] * 0.88) * UP * TX;
  const RANK = k => { const f = FXRANK[k], no = () => { }; f.under ||= no; f.over ||= no; return f; };
  const FXS = () => ({ yi1: FXH.yi1, gwak1: FXH.gwak1, eo1: FXH2.eo1, na1: FXH2.na1, gwon1: FXH2.gwon1, samyeong1: FXH2.samyeong1, ...(typeof FXH3 === 'undefined' ? {} : FXH3), ...(typeof FXH4 === 'undefined' ? {} : FXH4), ...(typeof FXH5 === 'undefined' ? {} : FXH5), ...(typeof FXD1 === 'undefined' ? {} : FXD1), ...(typeof FXD2 === 'undefined' ? {} : FXD2), ...(typeof FXD3 === 'undefined' ? {} : FXD3), ...(typeof FXJD1 === 'undefined' ? {} : FXJD1), ...(typeof FXJD2 === 'undefined' ? {} : FXJD2), ...(typeof FXJD3 === 'undefined' ? {} : FXJD3), ...(typeof FXJD4 === 'undefined' ? {} : FXJD4), rain: FXF.rain, quake: FXF.quake, ...FXJS, ...FXJL, ...(typeof FXJS2 === 'undefined' ? {} : FXJS2), ...(typeof FXJL2 === 'undefined' ? {} : FXJL2), ...FX_JOSEON }), HIT = () => ({ ...FXH.hit, ...FXH2.hit, ...(typeof FXH3 === 'undefined' ? {} : FXH3.hit), ...(typeof FXH4 === 'undefined' ? {} : FXH4.hit) }), far = H => H.type === 'rocket' || H.type === 'snipe';

  // 일본 장수 얼굴(위쪽 막대 아래의 동그라미)
  const FACE = {}, face = id => FACE[id] ||= Object.assign(new Image(), { src: `concept/web/face_${id}.webp` }), LEAP = 3.2;   // LEAP: 토끼 뜀으로 떠오르는 높이
  Object.values(CLASH.C.stages).forEach(S => S.gens.forEach(face));
  // 스킬이 막혔을 때의 장면. 새 장수 여섯 명은 이펙트 파일마다 fail에 들어 있다. SPELL: 걸려 있는 동안 병사 위에 그리는 표시
  const NONE = { dur: 3, under() {}, over() {} }, flop = id => FX_JAPAN[id]?.fail || (typeof FXJS2 !== 'undefined' && FXJS2.fail[id]) || (typeof FXJL2 !== 'undefined' && FXJL2.fail[id]) || NONE, SPELL = () => ({ ...(typeof FXJS2 === 'undefined' ? {} : FXJS2.mark), ...(typeof FXJL2 === 'undefined' ? {} : FXJL2.mark), ...FXU.mark });

  // 큰 공격이 지나간 자리에 남는 흔적(fx_mark.js). at: 남기는 때, put(c, i, g): 자리 [종류, x, z, 반지름] 또는 줄 [종류, x0, z0, x1, z1, 반 폭]
  const some = (l, n, i) => l.filter(e => !e.dead && !e.d.boss).filter((e, j) => j % 3 === i % 3).slice(0, n), SCAR = {
    yi1: { at: c => c.spots.map((s, i) => 0.8 + 0.16 * i), put: (c, i) => i % 2 ? [] : [['ripple', c.spots[i].x, c.spots[i].z, 1.4]] }, yi: { at: () => [1.7], put: c => [['foam', c.x, c.z, XL + 1.5, c.z, 1.3]] },
    eo1: { at: () => [1.25], put: c => [-2.4, 1.6].map(z => ['foam', c.x - 1, c.z + z, c.x - c.d.reach, c.z + z, 0.7]) }, eo: { at: () => [3.2], put: c => [['ripple', c.at.x, c.at.z, 3]] },
    gwak1: { at: () => [0.72], put: c => [['hoof', c.x, c.z, c.x - c.d.reach, c.z, 0.7]] }, gwak: { at: c => [c.d.to], put: c => c.spots.map(s => ['scorch', s.x, s.z, 2.1]) }, gwon: { at: c => [0, 1, 2].map(i => c.d.pre + i * c.d.gap + 0.1), put: (c, i, g) => some(g.en, 2, i).map(e => ['scorch', e.x, e.z, 1.3]) },
    samyeong1: { at: () => [0.85, 1.4], put: (c, i) => c.rows.filter((z, j) => j % 2 === i).map(z => ['frost', c.x - c.d.reach * (0.4 + 0.4 * i), z, 1.4]) },
    jeongun1: { at: () => [0.95], put: c => [['foam', c.x, c.z, c.u.x, c.u.z, 0.8], ['ripple', c.u.x - 1, c.u.z, 1.8]] }, jeongun: { at: c => c.spots.map((s, i) => 0.8 + 0.2 * i), put: (c, i) => i % 2 ? [] : [['ripple', c.spots[i].x, c.spots[i].z, 1.4]] }, gwonjun: { at: c => c.rows.map((z, i) => 0.95 + 0.28 * i), put: (c, i) => [['foam', c.x - 2, c.rows[i], c.x - 9, c.rows[i], 0.35]] },
    simin1: { at: () => [1], put: c => [['ripple', c.x - 3.6, c.z, 2.4]] }, deok1: { at: () => [0.57], put: c => [['crater', c.at.x, c.at.z, 2.6]] }, deok: { at: () => [2.7], put: c => [['hoof', c.x, c.z, c.u.x, c.u.z, 1.1]] }, munbu1: { at: () => [0.82], put: c => [['crack', c.at.x, c.at.z, 2.2]] },
    rain: { at: c => c.spots.map((s, i) => c.d.pre + c.d.gap * i + 0.9), put: (c, i) => [['soot', c.spots[i].x, c.spots[i].z, c.spots[i].r * 0.8]] }, quake: { at: () => [1.45, 1.6, 1.75], put: (c, i) => [['crack', c.x + 2.4 + i * 3.6, c.z, 1.9]] }, hop: { at: c => [c.d.pre], put: c => [['ripple', c.at.x, c.at.z, c.at.r]] },
    hook: { at: () => [2.3], put: c => c.hooks.map(h => ['foam', h.x0, h.z0, h.u.x, h.u.z, 0.6]) }, stab: { at: () => [1.88], put: c => [['gash', c.x + 1, c.z, c.x + c.d.len, c.z, 0.55]] }, clog: { at: c => c.spots.map((s, i) => c.d.pre + 0.4 * i), put: (c, i) => [['crater', c.spots[i].x, c.spots[i].z, c.spots[i].r]] },
    ink: { at: () => [1.95], put: (c, i, g) => g.men.filter(u => u.blind > 0).slice(0, 3).map(u => ['soot', u.x, u.z, 1.2]) }, whirl: { at: () => [3.2], put: c => [['ripple', c.at.x, c.at.z, c.at.r]] }, shell: { at: c => [c.d.back], put: c => [['foam', c.x + 1, c.z, c.x1, c.z, 1]] }, spout: { at: c => c.spots.map((s, i) => c.d.hit + c.d.gap * i), put: (c, i) => [['ripple', c.spots[i].x, c.spots[i].z, c.spots[i].r]] },
    abacus: { at: () => [2.2], put: c => [['hoof', c.x + 1, c.z, c.x1, c.z, 1.1]] }, koma: { at: c => c.spots.map((s, i) => c.d.hit + c.d.gap * i), put: (c, i) => i % 2 ? [] : [['crater', c.spots[i].x, c.spots[i].z, 1.3]] }, bolt: { at: c => c.chain.map((u, i) => c.d.hit + c.d.gap * i), put: (c, i) => i % 2 || !c.chain[i] ? [] : [['scorch', c.chain[i].x, c.chain[i].z, 1]] },
    waki: { at: () => [2.2], put: c => [-2.6, 2, 6.6].map(z => ['foam', c.x + 1, z, c.x + 9, z, 0.6]) }, todo: { at: () => [1.95], put: (c, i, g) => g.men.filter(u => u.why === 'mochi').slice(0, 3).map(u => ['goo', u.x, u.z, 1.2]) }, kuroda: { at: () => [2.1], put: c => [['hoof', c.x, c.z, c.e.x, c.e.z, 1]] }, kato: { at: () => [2.9], put: c => [['hoof', c.x + 1, c.z, XR - 1, c.z, 0.8]] }, hide: { at: () => [2.2, 3], put: (c, i) => [['leaf', c.x + 2.6 - i * 4, c.z + 1.6 - i * 2.6, 1.8]] } };

  // 윗줄 도안은 처음 한 번만 읽고 그림과 글꼴이 준비되면 저장한 판을 갱신한다.
  let hudVersion = 0;
  // 새 그림이나 글꼴이 도착하면 고정 판을 다시 그리게 한다.
  function refreshHud() { hudVersion++; }
  document.fonts?.addEventListener('loadingdone', refreshHud);
  TIER.sheet.addEventListener('load', refreshHud);
  const icons = {
    swords: '<path d="m3 3 7 2 17 18-4 4L5 10Z" fill="#b4c6e8"/><path d="m7 6 12 13" stroke="#fff" stroke-width="2"/><path d="m19 24 5-5m-2 6 5 5 3-3-5-5Z" fill="#ff674b"/><path d="m29 3-7 2L4 23l5 5 18-18Z" fill="#e2f5ff"/><path d="m25 7-14 14" stroke-width="2" stroke="#fff"/><path d="m6 22-5 5 4 4 5-5Z" fill="#ff5844"/><rect x="2" y="20" width="14" height="4" rx="2" fill="#ffc22e" transform="rotate(45 9 22)"/><rect x="16" y="20" width="14" height="4" rx="2" fill="#ffc22e" transform="rotate(-45 23 22)"/>',
    shield: '<path d="M16 1C11 5 7 5 3 5v9q0 10 13 17 13-7 13-17V5q-6 .4-13-4Z" fill="#ffd456"/><path d="M16 6q-4 3-9 3v5q0 7.5 9 12.3 9-4.8 9-12.3V9q-5 0-9-3Z" fill="#1166e1" stroke-width="1.7"/><path d="M16 7v18q-8-4-8-11v-4Z" fill="#69d6ff" stroke="none"/><path d="M10 12v3l1 2" stroke-width="2" stroke="#fff" fill="none"/>',
    star: '<path fill="#ffac10" d="m16 2 4.4 9.1L30 12.5l-7 6.7 1.6 10L16 24.5l-8.6 4.7 1.6-10-7-6.7 9.6-1.4Z"/><path fill="#ffe756" stroke="none" d="m16 5 3.2 7.1 7.6 1.2-6 5 .8 5.4-5.6-3.3-5.6 3.3.8-5.4-6-5 7.6-1.2Z"/><path d="m16 7.2-2.8 6-5.2.7" stroke="#fff" stroke-width="1.9" fill="none"/>',
    flag: '<path fill="#ffb629" d="M5 4h3v26H5z"/><path d="M8 6c6-5 12 5 21 1l-4.4 6L29 19c-8 5-15-5-21 0Z" fill="#3185ff"/><path fill="none" d="M11 8c5-1 9 3 13 2" stroke="#b6f3ff" stroke-width="2"/><circle cx="6.5" cy="4.5" r="3" fill="#ffd546" stroke-width="2"/>',
    time: '<circle cx="16" cy="16" r="14.2" fill="#fff5c3"/><path stroke="#ed4c30" stroke-width="4" d="M16 6a10 10 0 1 1-8.66 15" fill="none"/><path d="M16 8v9l-5 2" fill="none" stroke-width="3"/>',
  };
  for (const key in icons) {
    const im = new Image();
    im.onload = refreshHud;
    im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 32 32" stroke="#1a2140" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">${icons[key]}</svg>`);
    icons[key] = im;
  }
  // 정해진 칸 안에 한 줄로 쓰고 밝은 배경 위에서는 먹테를 두른다.
  function label(c, s, x, y, size, width, color = '#fff', align = 'center', line = 0) {
    c.font = size + 'px Jua,"Malgun Gothic",sans-serif';
    c.textAlign = align; c.textBaseline = 'middle';
    if (line) { c.lineWidth = line; c.strokeStyle = INK; c.strokeText(s, x, y, width); }
    c.fillStyle = color; c.fillText(s, x, y, width);
  }
  // 위가 밝고 아래가 어두운 칠을 만든다.
  function glaze(c, y, h, a, b, mid) {
    const grad = c.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, a); if (mid) grad.addColorStop(0.36, mid); grad.addColorStop(1, b);
    return grad;
  }
  // 둥근 판과 막대를 채운다.
  function box(c, x, y, w, h, r, fill) {
    c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
  }
  // 두꺼운 먹테와 안쪽 반사광, 아래 그림자를 겹쳐 놓는다.
  function panel(c, x, y, w, h, r, top, bottom, shine) {
    box(c, x, y + 2.5, w, h, r, '#17214380');
    box(c, x, y, w, h, r, INK);
    box(c, x + 2.7, y + 2.7, w - 5.4, h - 5.4, r - 2, shine);
    box(c, x + 2.7, y + 4.7, w - 5.4, h - 7.4, r - 2, glaze(c, y, h, top, bottom));
  }
  // 칼과 방패 옆에 진영 체력이나 행주의 아홉 공격을 표시한다. 아홉 번째가 나온 뒤에는 남은 적의 수를 센다.
  function meter(c, w, home, value, wave, level, guard, remain) {
    const nine = wave != null, small = w < 165, d = small ? 38 : 46, x = d + 4, len = w - x - 11;
    panel(c, 10, 6, w - 10, 44, 13, '#405183', '#18234c', '#7284b7');
    c.save(); c.translate(d / 2, 28); c.scale(d / 46, d / 46);
    box(c, -23, -23, 46, 46, 23, INK);
    box(c, -20, -20, 40, 40, 20, home ? '#1252b6' : '#a12a1b');
    box(c, -20, -20, 40, 36, 19, '#fffbef');
    box(c, -20, -18, 40, 34, 18, glaze(c, -18, 32, home ? '#79dcff' : '#ff9781', home ? '#2374f5' : '#de3025'));
    c.drawImage(home ? icons.shield : icons.swords, -16, -16, 32, 32);
    if (!nine) for (let i = 0; i < level; i++) star5(c, (i - (level - 1) / 2) * 10, 16, 5, 0, home ? GOLD : '#ff8a6a', 1.4);
    c.restore();
    const numWidth = min(46, len * 0.43);
    label(c, home ? '우리 성' : nine ? remain != null ? '남은 적' : '적의 공격' : '적 진영', x, 20, small ? 13 : 15, len - numWidth - 2, '#fff', 'left');
    label(c, nine ? remain != null ? remain : wave + ' / 9' : value + '%', x + len, 20, small ? 15 : 17, numWidth, home ? '#b7f4ff' : '#ffdf81', 'right');
    box(c, x, 31, len, 12, 6, '#101630');
    if (nine) {
      const gold = glaze(c, -1, 2, '#ffffb0', '#ffa111');
      for (let i = 1; i <= 9; i++) {
        c.save(); c.translate(x + (i - 1) * len / 9, 37); c.scale(len / 9 - 0.8, i === wave ? 6 : 4.5);
        c.fillStyle = i === wave ? gold : i < wave ? '#fb5944' : '#7580a0';
        c.fill(new Path2D('M0 -1H.72L1 0 .72 1H0L.25 0Z')); c.restore();
      }
      return;
    }
    const span = len - 4, fill = span * value / 100;
    if (fill) {
      box(c, x + 2, 33, fill, 8, 4, home ? glaze(c, 33, 7, '#adffff', '#2876fa', '#42c6ff') : glaze(c, 33, 7, '#ffc692', '#f23232', '#ff7c5d'));
      if (!home) { c.fillStyle = '#4d2339'; for (let i = span / 5; i < fill; i += span / 5) c.fillRect(x + 1 + i, 33, 2, 8); }
    }
    // 규칙에서 성 체력이 60% 이상이면 별 하나를 더 준다.
    if (home) c.drawImage(icons.star, x + 2 + span * 0.6 - 9, 28, 18, 18);
    else if (guard) { c.fillStyle = INK; c.fillRect(x + 1 + span * CLASH.C.boss.guard, 31, 2.5, 12); }
  }
  // 남색 천과 금테는 폭만 늘이고 목표는 글자 크기를 유지한다.
  function mission(c, w, stage, seconds, goal = stage.goal) {
    c.save(); c.scale(w / 226, 1);
    for (const [color, path] of [
      ['#17234b66', 'M5-6h216v54l-108 5L5 48Z'], [INK, 'M1-6h224v51l-112 8L1 45Z'],
      ['#e99219', 'M5-6h216v47l-108 7L5 41Z'], ['#ffe380', 'M5-6h216v45l-108 7L5 39Z'],
      ['#26356b', 'M8-6h210v43l-105 7L8 37Z'], ['#344a8c', 'M10-6h206V7l-24 10H34L10 7Z']
    ]) { c.fillStyle = color; c.fill(new Path2D(path)); }
    c.strokeStyle = '#788ac6'; c.lineWidth = 1.1; c.setLineDash([3, 3]); c.stroke(new Path2D('M13 0v32l100 7 100-7V0')); c.restore();
    const m = w / 2, gold = '#ffdf62';
    if (seconds != null) {
      label(c, stage.name, m - 30, 10, 13, w - 96, gold);
      c.drawImage(icons.time, m + 12, 2, 15, 15);
      label(c, floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'), m + 47, 10, 15, 38, seconds <= 20 ? '#ffaf87' : '#fff');
    } else {
      label(c, stage.name, m, 10, 13, w - 80, gold);
      const a = c.measureText(stage.name).width / 2 + 7;
      box(c, m - a - 22, 10, 22, 2, 1, gold); box(c, m + a, 10, 22, 2, 1, gold);
    }
    label(c, goal, m, 30, 16, w - 28, INK);
    label(c, goal, m, 28, 16, w - 28);
  }
  // 줄무늬 밧줄과 전세 문구를 그린다. 기세가 오른 쪽은 줄 끝이 빛난다.
  function rope(c, w, side, rally) {
    label(c, side < 0 ? '우리가 밀어요' : side > 0 ? '적이 밀어요' : '팽팽해요', w / 2, 18, 16, w - 5, '#fff', 'center', 4);
    box(c, 0, 35, w, 8, 4, INK); box(c, 2, 37, w - 4, 4, 2, '#ffef91');
    c.save(); c.clip(); c.strokeStyle = '#e78c28'; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i < w + 8; i += 7) { c.moveTo(i, 36); c.lineTo(i - 4, 42); }
    c.stroke(); c.restore(); c.fillStyle = INK; c.fillRect(w / 2 - 1.5, 34, 3, 10);
    if (rally) star5(c, rally < 0 ? w - 5 : 5, 39, 7, 0, GOLD, 1.5);
  }
  // 적장 얼굴 왼쪽 위에 문장을 붙이고 체력과 등장 여부를 표시한다.
  function portrait(c, q, d) {
    const im = face(q.id), r = d / 2, on = q.s === 1;
    box(c, 0, 0, d, d, r, INK);
    if (on) {
      c.beginPath(); c.arc(r, r, r - 2.3, -PI / 2, -PI / 2 + 2 * PI * cl(q.e.hp / q.e.max));
      c.lineWidth = 2.4; c.strokeStyle = '#ff5748'; c.stroke();
    }
    c.save(); box(c, 3, 3, d - 6, d - 6, r, '#e44036'); c.clip();
    if (im.naturalWidth) c.drawImage(im, 2, 2, d - 4, d - 4);
    if (!on) { c.fillStyle = '#1a2140ad'; c.fillRect(0, 0, d, d); }
    c.restore();
    if (!q.s) label(c, '?', r + 2, r + 1, 17, d, '#fff', 'center', 3);
    if (q.s === 2) label(c, Math.max(1, Math.ceil(q.cool)), r + 2, r + 1, 15, d, '#83ff95', 'center', 3);   // 쓰러진 장수는 다시 나올 때까지 남은 시간
    TIER.draw(c, q.id, 0, 0, d * .49);
    const lv = on ? q.e.lv : 0;
    if (lv > 1) for (let i = 0; i < lv; i++) star5(c, r + (i - (lv - 1) / 2) * 9, d - 3, 4.5, 0, '#ffaf76', 1.2);
  }
  // 등장 띠는 기술 예고와 별개로 고정하고 좁은 화면에서만 두 줄을 쓴다.
  function banner(c, w, d, name, arrived) {
    panel(c, d / 2 - 6, 5, w - d / 2 + 6, 34, 10, '#fffbef', '#ffd4bc', '#fff');
    const width = w - d - 9, x = d + width / 2 + 2;
    if (arrived && w < 126) {
      label(c, name, x, 15, 13, width, INK);
      label(c, '등장!', x, 29, 13, width, '#a3321f');
    } else label(c, name + (arrived ? ' 등장!' : ''), x, 22, 14, width, INK);
  }
  // 시계와 기술 이름, 막을 조건을 서로 다른 칸에 그린다.
  function warning(c, w, time, name, need, count, ready) {
    const split = w < 143 ? 37 : 45, x = split + 6;
    panel(c, 0, 0, w, 44, 12, '#51324a', '#281f3b', '#935065');
    c.drawImage(icons.time, split / 2 - 9, 4, 21, 21);
    label(c, time, split / 2 + 1, 33, 13, split - 6, '#ffea9b');
    c.fillStyle = '#ffffff40'; c.fillRect(split, 6, 1, 32);
    label(c, name, x, 14, 14, w - x - 6, '#ffb18a', 'left');
    label(c, need, x, 31, 13, w - x - 34, '#fff', 'left');
    label(c, count, w - 8, 31, 16, 24, ready ? '#92ffb1' : '#ffe46f', 'right');
  }
  // 병사 강화 그림을 주어진 칸 가운데에 맞춘다.
  function miniature(c, id, mine, size) {
    const im = snap(id, mine), s = size / max(im.width, im.height);
    c.drawImage(im, 16 - im.width * s / 2, 16 - im.height * s / 2, im.width * s, im.height * s);
  }
  // 노치와 메뉴 자리를 제외하고 원본 도안의 단위로 각 칸의 폭을 정한다.
  function hudLayout(cv, w, h) {
    const style = getComputedStyle(cv), sl = parseFloat(style.getPropertyValue('--sl')) || 0,
      sr = parseFloat(style.getPropertyValue('--sr')) || 0, st = parseFloat(style.getPropertyValue('--st')) || 0;
    const scale = min(parseFloat(style.getPropertyValue('--z')) || max(1, w / 900), (h - st) / 360, (w - sl - sr) / 600);
    const width = (w - sl - sr) / scale, menu = max(66, 62 / scale), room = width - menu - 9;
    const ratio = min(1, room / 747), enemy = 186 * ratio, home = 201 * ratio, goal = 226 * ratio;
    const goalX = min(width * 0.52 - goal / 2, width - menu - home - goal - 7);
    const gap = goalX - enemy - 9, lead = min(106, gap - 14);
    const left = min(322, (w * 0.38 - sl) / scale - 12), title = min(134, max(74, left - 162)), space = left > 295 ? 12 : 5;
    // 장수 카드가 오른쪽에 서는 좁은 폰에서는 우리 강화 알림도 그만큼 안으로 당긴다.
    const side = cv.closest('.cl-side') ? 76 : 0;
    return { height: (h - st) / scale, px: scale * cv.width / w, x: sl / scale, y: st / scale, width, menu, side, enemy, home, goal, goalX,
      lead, leadX: 9 + enemy + (gap - lead) / 2, title, warnX: 9 + title + space, warnW: left - title - space, tiles: {} };
  }

  const FRONT = 528;   // 폰에서 아래 카드보다 위에 두는 싸움터의 높이(540 가운데). 맨 앞줄 병사의 발이 514라 카드 바로 위까지 찬다
  const SPAN = [0.88, 1.36], CAMP = 6.2, KEEP = 4.3;   // 배율의 끝값, 규칙의 양 끝에서 적 진영과 우리 성의 바깥 끝까지
  class View extends STAGE3D.View {
    reset() { if (this.re) { this.p = []; this.q = []; this.scars = []; return; } this.bfs = []; this.scars = []; super.reset(); this.shout = null; NOW = 0; this.note = []; this.mine = []; this.fs = { '-1': { a: -9, b: -9, c: -9, hit: -9, up: -9 }, 1: { a: -9, b: -9, c: -9, hit: -9, up: -9 } }; if (this.men) for (const sq of this.men.values()) sq.raft && this.act.remove(sq.raft); this.men = new Map(); this.q = []; this.event = null; }
    // 전용 하늘 그림과 판, 재질을 정리하고 새 전장을 놓는다.
    stage(id) {
      if (this.id === id) return; for (const h of [this.home, this.keep]) if (h) this.act.remove(h.o); this.home = this.keep = null; if (this.back) { this.scene.remove(this.back, this.dirt); this.back.material.map.dispose(); this.back.material.dispose(); this.back.geometry.dispose(); this.dirt.traverse(o => o.geometry?.dispose()); } super.stage(id); Object.assign(this.lt.userData.sun.shadow.camera, { left: -20 * max(1, K) }); if (this.raft) { this.scene.remove(this.raft); this.raft = null; }
      if (!SEA(id)) for (const o of [...this.world.group.children]) if (o.position.lengthSq() > 0.01 && (o.position.z > 2 || (o.position.z > -6.2 && o.position.y < 1)) && o.position.x < 10.5 && o.position.x > X(-14)) this.world.group.remove(o);   // 싸움터를 가리는 대나무
      this.scene.add(this.back = sky(id)); this.dirt = SEA(id) ? new THREE.Group() : trampled(MAPS[id].dirt); this.scene.add(this.dirt); for (const o of [this.back, this.dirt]) o.traverse(q => q.layers.set(1)); const [l, y, z0, z1] = SEA(id) ? [XR + 2.3, 0.6, -4, 8] : [X(XL) - 6, 0.07, -7, 13]; this.shade.scale.set(XR + 8 - l, 1, z1 - z0); this.shade.position.set((XR + 8 + l) / 2, y, (z0 + z1) / 2);   // 바다에서는 성 오른쪽 언덕 위에 깔고, 물 위에는 물빛에 맞춘 판(pond)을 따로 깐다
      if (SEA(id)) { const a = X(XL) - 7; this.pond.scale.set(l - a, 1, 22); this.pond.position.set((l + a) / 2, 0.09, 3); }
      const w = this.world; this.paths = [makePath([[XL, Z0], [XR, Z0]])]; this.lanes = [this.laneAt(Z0)]; this.hp = px(XR - 0.4, 0, Z0);
      this.build(1, 1); this.build(-1, 1); this.y0 = px(0, w.laneY, ZA)[1]; this.y1 = px(0, w.laneY, ZB)[1];
    }
    // 폰에서는 두 겹으로 나눈다. 위쪽 막대와 글자(top)는 화면 높이에 맞추고, 싸움터(frame)는 카메라를 뒤로 빼서 단추가 없는 자리에 넣는다. 단추 밑은 풍경이 채운다
    // 남는 폭은 적 진영을 왼쪽으로 옮겨(K) 채운다. 자리가 모자라면 K를 조금 줄이고, 그래도 모자랄 때만 카메라를 더 뺀다
    // l: 왼쪽 노치의 폭, r: 오른쪽 단추가 시작하는 곳, b: 아래 카드가 시작하는 곳, t: 위쪽 추천 글이 끝나는 곳(px)
    fit(w, h, { l = 0, r = w, b = h, t = 0 } = {}) {
      this.board = hudLayout(this.cv, w || VW, h || VH);
      const [L0, L1] = [0, 1].map(k => raw(XR - (XR - XL) * k - CAMP, 0, Z0)[0]), R0 = raw(XR + KEEP, 0, Z0)[0], left = k => L0 + (L1 - L0) * k, pick = W => cl(floor((R0 - W - L0) / (L1 - L0) * 50) / 50, ...SPAN);   // left(k): 적 진영의 왼쪽 끝, R0: 우리 성의 오른쪽 끝
      if (!w) { this.frame = this.top = this.lens = null; this.spread(pick(R0)); return { u: 1, x: 0 }; } const a = w / h, H = a > VW / VH ? { x: 0, y: 0, w: VH * a, h: VH } : { x: 0, y: 0, w: VW, h: VW / a }, u = w / H.w; H.x = min(H.w - VW, l / u); this.top = H;
      const k = pick((r - l) / (b / FRONT)), v = min((r - l) / (R0 - left(k)), b / FRONT), x = (l + r) / 2 / v - (R0 + left(k)) / 2, F = this.frame = { x, y: 0, w: w / v, h: h / v, l: l / v - x, r: r / v - x, t: t / v }, c = this.lens = STAGE3D.cam.clone(); c.setViewOffset(VW, VH, -F.x, -F.y, F.w, F.h); this.spread(k); return { u, x: H.x * u };
    }
    // 배율이 바뀔 때만 땅과 진영을 다시 놓는다. 싸움은 그대로 이어지고, 화면 자리로 적어 둔 짧은 이펙트와 흔적만 지운다
    spread(k) { if (k === K && this.k) return; this.k = K = k; this.WX = TX * K; const id = this.id; if (!id) return; this.id = null; this.re = true; this.stage(id); this.re = false; }
    // 글자나 표시가 화면 밖(단추 밑)으로 나가지 않게 붙잡는다
    keepIn(x, m) { const F = this.frame; return cl(x, (F ? F.l : 0) + m, (F ? F.r : VW) - m); }
    // 이펙트 파일은 글자를 0~960 안에 붙잡는다. 그보다 왼쪽에 있는 것은 붓을 옮겨서 그린다
    slid(c, x, draw) { const a = cl(x, 240, 720); c.translate(x - a, 0); draw(a); }
    // 싸움터 좌표로 그리던 붓을 위쪽 막대의 좌표로 잠깐 옮긴다
    upon(c, draw) { const F = this.frame, H = this.top; if (!F) return draw(); c.save(); c.translate(-F.x, -F.y); c.scale(F.w / H.w, F.w / H.w); c.translate(H.x, H.y); draw(); c.restore(); }
    // 화면을 통째로 쓰는 그림(필살기, 가위바위보)은 가운데에 원래 크기로 두고, 양옆 남는 곳은 맨 끝 줄을 늘여 속도선처럼 채운다
    full(c, draw) { this.upon(c, () => this.wide(c, draw)); }
    // 가운데는 본 캔버스에 바로 그린다. 양옆은 너비 8점짜리 작은 캔버스에 맨 끝 줄만 다시 그려(붓에 edge 표시) 늘여 붙인다
    wide(c, draw) {
      const F = this.top; if (!F || F.w <= VW) return draw(c); c.save(); c.translate((F.w - VW) / 2 - F.x, 0); const m = c.getTransform(), s = m.a, w = VW * s, h = c.canvas.height, a = Math.round(m.e), b = Math.round(m.e + w), W = c.canvas.width, o = this.off || (this.off = document.createElement('canvas')), g = o.getContext('2d'); if (o.width !== 8 || o.height !== h) { o.width = 8; o.height = h; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 8, h); for (const d of [-1, 1]) { g.save(); g.beginPath(); g.rect(d < 0 ? 0 : 4, 0, 4, h); g.clip(); g.setTransform(s, 0, 0, s, d < 0 ? 0 : 8 - w, m.f); g.edge = d; draw(g); g.restore(); }
      c.setTransform(1, 0, 0, 1, 0, 0); if (a > 0) c.drawImage(o, 1, 0, 2, h, 0, 0, a, h); if (b < W) c.drawImage(o, 5, 0, 2, h, b, 0, W - b, h); c.beginPath(); c.rect(a, 0, b - a, h); c.clip(); c.setTransform(m); draw(c); c.restore();
    }
    // 양쪽 성. side -1은 우리 성(오른쪽), 1은 적 진영(왼쪽)
    build(side, lv) {
      const sea = this.sea, old = side < 0 ? this.keep : this.home, a = this.actor(step(side < 0 ? sea ? 'skeep' : 'keep' : sea ? 'fort' : 'camp', lv)); this.live.delete(a); if (old) this.act.remove(old.o);
      a.o.position.set(side < 0 ? XR + 1.7 : X(XL) - (sea ? 2.4 : 1.9), 0, Z0 - (side < 0 ? 0 : sea ? 0.4 : 0.8)); a.o.rotation.set(0, 0, 0); a.m.rotation.y = side > 0 && sea ? -0.2 : 0; a.lv = lv; a.s = { shot: { a: 9, b: 9, c: 9 }, hit: 0, dmg: 0, born: 9 }; if (side < 0) this.keep = a; else this.home = a; return a;
    }
    gunAt(side, w) { const h = side < 0 ? this.keep : this.home, m = h.m.userData.muzzles?.[w] || [side * 1.2, 2.8, 0], r = h.m.rotation.y; return raw(h.o.position.x + m[0] * cos(r) + m[2] * sin(r), m[1], h.o.position.z + m[2] * cos(r) - m[0] * sin(r)); }
    laneAt(z) { const y = this.world.laneY; return k => px(XL + (XR - XL) * cl(k), y, z); }
    pose(e) { return [e.x, e.z, -0.3]; }
    at(e, y = 0) { return px(e.x, this.world.laneY + y, e.z); }
    spot(s, y = 0) { return px(s.x, this.world.laneY + y, s.z); }
    lift(u) { return u.hero ? (this.men.get(u.uid)?.[0].m.userData.lift || 0) * gen(u) * UP * TX : 0; }   // 장수가 선 갑판의 높이
    high(u) { return tall(u) + this.lift(u); }
    // 흔적 하나를 남긴다. 많으면 오래된 것부터 지운다
    scar(l) { if (typeof FXM === 'undefined') return; const Y = this.world.laneY; for (const [kind, x, z, a, b, w] of l) { const [X, y] = px(x, Y, z), o = { seed: abs(floor(x * 7.3 + z * 3.1)) % 9, calm: this.calm, side: 1 }; if (w) { const [x1, y1] = px(a, Y, b); Object.assign(o, { x0: X, y0: y, x1, y1, w: w * TZ, side: a < x ? -1 : 1 }); } else Object.assign(o, { x: X, y, rx: a * this.WX, ry: a * TZ }); this.scars.push({ kind, b: NOW, d: FXM.dur[kind], a: o }); } this.scars = this.scars.slice(-14); }
    scarTick(g) {
      const t = NOW = g.t, run = (c, h, q) => { const S = SCAR[h]; if (!S) return; const A = S.at(c); while ((c.scar ||= 0) < A.length && q >= A[c.scar]) this.scar(S.put(c, c.scar++, g)); };
      for (const c of g.casts) if (!(c.foe && c.off && c.t < c.d.pre)) run(c, c.h, c.t); for (const f of this.bfs) if (!f.fail) { f.x ??= f.e.x; f.z ??= f.e.z; run(f, f.id, t - f.b); }
      this.scars = this.scars.filter(s => t - s.b < s.d); this.big = this.loud(g); this.dark = this.dusk(g); this.veil = max(0.26 * this.big, 0.52 * this.dark);
    }
    // 큰 스킬이 터지는 동안: 바닥을 살짝 어둡게 하고 작은 공격 이펙트를 쉬게 해서 밝은 곳을 하나로 모은다
    loud(g) { let m = 0; const k = (t, a, b) => min(cl((t - a + 0.15) / 0.18), cl((b - t) / 0.35)); for (const c of g.casts) if ((c.ult || c.foe) && !c.off && c.d.pre) m = max(m, k(c.t, c.d.pre, min(c.d.dur, c.d.pre + 1.5))); for (const f of this.bfs) if (!f.fail && f.id !== 'kuki') m = max(m, k(g.t - f.b, 1.4, 2.7)); return m; }

    // 3단계 끝내기 동안 싸움터 바닥이 어두워져 영물만 밝게 보인다. 싸움은 멈추지 않는다
    dusk(g) { let m = 0; for (const c of g.casts) if (c.step && c.lv > 2) m = max(m, min(cl((c.t - c.step.end + 0.45) / 0.3), cl((c.dur - c.t) / 0.35))); return m; }
    // 전투 소식과 모형 효과를 진행하고 적장 등장은 고정 띠에 맡긴다.
    tick(g, dt) { if (g.S.trick === 'tide') { const m = MAPS[g.id]; m.flow = (m.flow ?? 1) + (cl(g.drift / 0.32, -1, 1) - (m.flow ?? 1)) * min(1, dt * 1.5); } // 물살 무늬도 물이 흐르는 쪽으로

      this.scarTick(g); const t = g.t, w = this.world, sea = this.sea, run = g.fall > 0 && (t * 5 | 0) !== this.ran && (this.ran = t * 5 | 0, 1), add = (k, d, o) => this.p.push({ k, b: t, d, ...o }), fx = (d, draw, under) => this.q.push({ b: t, d, draw, under }); let n = this.p.length;
      const puff = (x, y, m, col = '#fff', v = 60, r = 1, wait = 0) => { for (let i = 0; i < m; i++) { const s = ++n * 3.7 + t * 13, a = i / m * PI * 2 + h01(s), q = 0.5 + h01(s + 1); add('puff', 0.42 + h01(s + 2) * 0.28, { x, y, vx: cos(a) * v * q, vy: sin(a) * v * 0.6 * q - 14, r: (5 + h01(s + 3) * 7) * r, col, wait }); } }, say = (s, x, y, col = '#fff', z = 28, d = 1.2) => add('say', d, { s, x, y, col, z }), jolt = v => { this.shake = max(this.shake, v); };
      const MUZ = { archer: 1.25, cannon: 1.25, boat: 1.6, gunboat: 1.5, panok: 1.1, seki: 1, atake: 1.5, waki: 1.7 }, calm = this.calm, muz = (u, i = 0) => { const a = this.men.get(u.uid)?.[i]?.m.userData.muzzle || [1.1, 1.2, 0], f = u.d.fig?.[i] || [0, 0]; return px(u.x, w.laneY + a[1], u.z + f[1], f[0] + u.side * a[0]); };
      if (run) for (const u of g.men) if (u.flee) { const [x, y] = this.at(u); puff(x - 14, y - 2, 2, sea ? '#e9fbff' : '#fff', 46, 0.9); }
      for (const e of g.fx) {
        if (e.k === 'send') { const [x, y] = this.at(e.e); add('land', 0.35, { x, y }); }
        else if (e.k === 'hero') { const [x, y] = this.at(e.e); add('ring', 0.5, { x, y, r: 3 }); puff(x, y - 20, 12, '#fff', 120, 1.3); for (let i = 0; i < 8; i++) add('spark', 0.8, { x: x + (h01(i + t) - 0.5) * 120, y: y - 10 - h01(i + 9 + t) * 90, r: 12, wait: i * 0.04 }); jolt(5); }
        else if (e.k === 'mend' && e.e.id === 'joun') { const F = FXU.feed, u = e.e, f = e.f, [x0, y0] = muz(u), a = { x0, y0, h: tall(f), lv: e.lv, calm }, now = () => { if (!f.dead || a.x === undefined) [a.x, a.y] = this.at(f); return a; }; fx(F.dur + e.i * 0.1, (c, q) => { if (q > e.i * 0.1) F.draw(c, q - e.i * 0.1, now()); }); }
        else if (e.k === 'mend') { const [x0, y0] = this.at(e.e), [x, y] = this.at(e.f), a = { x0: x0 - 22, y0: y0 - this.lift(e.e) - tall(e.e) * 0.7, x, y, h: this.high(e.f), lv: e.lv, calm }; const F = e.e.id === 'heojun' && typeof FXH5 !== 'undefined' ? FXH5.mend : typeof FXN !== 'undefined' && FXN.mend; a.n = e.n; if (F) fx(F.dur, (c, q) => F.draw(c, q, a)); }
        else if (e.k === 'swing') { const u = e.e, F = this.big > 0.4 && e.n !== 2 ? null : HIT()[u.id], [x, y0] = this.at(u), y = y0 - this.lift(u), [tx, ty] = px(e.x, w.laneY, e.z), h = tall(u), H = u.hero, WX = this.WX, len = WX * (H.type === 'slam' ? H.r * 1.6 : far(H) ? x > tx ? (x - tx) / WX : 4 : H.reach) * (1 + (e.lv - 1) * 0.2) * (e.n === 2 ? 1.3 : 1), a = { x, y, h, tx, ty: far(H) ? ty : cl(ty, y - 26, y + 26), n: e.n, lv: e.lv, len, sea, calm }; if (F) fx(F.dur, (c, q) => F.draw(c, q, a)); else add('hit', 0.2, { x: tx, y: ty - 20 }); if (e.n === 2) jolt(H.type === 'slam' ? 6 : 3.5); else if (H.type === 'slam') jolt(2.5); }
        else if (e.k === 'shot') { const u = e.e, ty = u.d.type, a = px(u.x, w.laneY + (MUZ[u.id] || 1), u.z, u.side * (u.d.w || 0.5) * 1.2), b = px(e.x, w.laneY + (e.f ? 0.8 : 1.6), e.z), A = atan2(b[1] - a[1], b[0] - a[0]);
          if (ty === 'arrow') add('shot', 0.2, { id: 'archer', sp: e.sp || u.lv > 2, ax: a[0], ay: a[1], x: b[0], y: b[1] }); else if (ty === 'heavy') { add('shot', 0.2, { id: 'cannon', ax: a[0], ay: a[1], x: b[0], y: b[1] }); puff(a[0], a[1], 6 + u.lv * 2, '#fff', 74, 1 + u.lv * 0.12); add('flash', 0.12, { x: a[0], y: a[1], a: A, r: 1.1 + u.lv * 0.3 }); if (u.lv > 1) add('boom', 0.26, { x: b[0], y: b[1], wait: 0.18 }); jolt(2 + u.lv); }
          else if (ty === 'cannon' || u.d.shot) { add('shot', 0.2, { id: 'panok', tur: u.d.boss || u.id === 'atake' || u.lv > 2, ax: a[0], ay: a[1], x: b[0], y: b[1] }); puff(a[0], a[1], 3, '#fff', 44, 0.9); add('flash', 0.1, { x: a[0], y: a[1], a: A, r: 0.8 + (u.lv || 1) * 0.15 }); if (sea) add('drop', 0.42, { x: b[0], y: b[1] + 12, wait: 0.2 }); if (u.turtle > 0) { const [X, Y] = muz(u), L = min(150, abs(b[0] - X) + 30); fx(0.35, (c, q) => { const k = q / 0.35, l = L * (1 - (1 - min(1, k * 2.4)) ** 3), al = 1 - cl((k - 0.55) / 0.45); c.globalAlpha = al; for (const [m, col] of [[1, INK], [0.82, '#FF7A1F'], [0.56, '#FFC42E'], [0.3, '#FFF0A0']]) { c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X - l * 0.5 * m, Y - 30 * m, X - l * (0.55 + 0.45 * m), Y + 4); c.quadraticCurveTo(X - l * 0.5 * m, Y + 34 * m, X, Y); c.fillStyle = col; c.fill(); } c.globalAlpha = 1; }); } }
          else { add('hit', 0.18, { x: (b[0] + a[0]) / 2 + (b[0] - a[0]) * 0.2, y: b[1], wait: 0.1 }); if (ty === 'ram') { puff(b[0], b[1], 4, '#e9fbff', 80); jolt(2); } } }
        else if (e.k === 'volley') { const [x, y] = muz(e.e), b = px(e.x, w.laneY + 0.9, e.z), a = { x, y, tx: b[0], ty: b[1], calm }; fx(FXF.volley.dur, (c, q) => FXF.volley.draw(c, q, a)); jolt(2.5); }
        // 새 유닛 여덟 가지(fx_unit.js). 따라다니는 것은 그릴 때마다 자리를 다시 잰다
        else if (e.k === 'charge') { const u = e.e, F = FXU.charge, [x0, y0] = this.spot(e), a = { x0, y0, x: x0, y: y0, h: tall(u), dir: u.side, lv: u.lv, jp: u.side > 0, calm }, now = () => { if (!u.dead) [a.x, a.y] = this.at(u); return a; }; fx(F.dur, (c, q) => F.under(c, q, now()), true); fx(F.dur, (c, q) => F.draw(c, q, now())); }
        else if (e.k === 'lance') { if (this.big > 0.4) continue; const u = e.e, F = FXU.lance, [x, y] = px(e.x, w.laneY + 0.9, e.z), a = { x, y, dir: u.side, lv: u.lv, jp: u.side > 0 }; fx(F.dur + 0.1, (c, q) => { if (e.big) F.draw(c, q, a); else if (q > 0.1) F.draw(c, q - 0.1, a); }); if (e.big) jolt(2); }
        else if (e.k === 'stopped') { const f = e.f, F = FXU.clack, [x, y] = this.at(f, 0.9), a = { x, y, dir: f.side }; fx(F.dur, (c, q) => F.draw(c, q, a)); puff(x, y, 6, '#fff', 80); if (e.e.side > 0) say('막았다!', this.keepIn(x, 60), y - tall(f) * 0.8, GOLD, 24, 0.9); jolt(3); }
        else if (e.k === 'fan') { const F = FXU.fan, [x, y] = muz(e.e), a = { x, y, lv: e.e.lv, calm, spots: e.spots.map(s => { const p = this.spot(s, 0.3); return { x: p[0], y: p[1] }; }) }; fx(F.dur, (c, q) => F.draw(c, q, a)); jolt(2.5); }
        else if (e.k === 'net') { const F = FXU.net, [x0, y0] = muz(e.e), [x, y] = this.spot(e), a = { x0, y0, x, y, rx: e.r * this.WX, ry: e.r * TZ, lv: e.e.lv }; if (F.under) fx(F.dur, (c, q) => F.under(c, q, a), true); fx(F.dur, (c, q) => F.draw(c, q, a)); }
        else if (e.k === 'flame') { const F = FXU.flame, [x0, y0] = muz(e.e), f = e.f, a = { x0, y0, lv: e.e.lv, calm }, now = () => { if (!f || !f.dead || a.x === undefined) [a.x, a.y] = f ? this.at(f, 0.5) : px(e.x, w.laneY + 1.4, e.z); return a; }; fx(F.dur, (c, q) => F.draw(c, q, now())); }
        else if (e.k === 'hook') { const F = FXU.hook, u = e.e, f = e.f, a = { h: tall(f) }, now = q => { if (!u.dead || a.x0 === undefined) [a.x0, a.y0] = muz(u); if (!f.dead || a.x === undefined) [a.x, a.y] = this.at(f); if (a.free === undefined && (f.dead || u.dead || (q > 0.65 && !(f.stun > 0 && f.hook === u.uid)))) a.free = max(q, 0.26); return a; }; fx(F.dur, (c, q) => F.draw(c, q, now(q))); }
        else if (e.k === 'shell' || e.k === 'pot') { const [x0, y0] = muz(e.e), [x, y] = this.spot(e), F = FXF[e.k], a = { x0, y0, x, y: y - 6, calm }, z = { x, y, rx: e.r * this.WX, ry: e.r * TZ, calm }; fx(e.t, (c, q) => F.draw(c, q / e.t, a)); fx(e.t, (c, q) => FXF.zone.draw(c, q / e.t, z), true); puff(x0, y0, 4, e.k === 'shell' ? '#6b7088' : '#fff', 56, 1); }
        else if (e.k === 'blast') { const [x, y] = this.spot(e), a = { x, y, rx: e.r * this.WX, ry: e.r * TZ, kind: e.kind, sea, calm }; if (this.scars.length < 8) this.scar([[sea ? 'soot' : 'scorch', e.x, e.z, e.r * 0.8]]); fx(FXF.blast.dur, (c, q) => FXF.blast.draw(c, q, a)); jolt(6); }
        else if (e.k === 'lob') { const a = this.at(e.e, 1.8), b = px(e.x, w.laneY + 0.3, e.z); puff(a[0], a[1], 5); add('lob', 0.42, { ax: a[0], ay: a[1], x: b[0], y: b[1] }); }
        else if (e.k === 'boom') { const [x, y] = this.spot(e); add('ring', 0.42, { x, y, r: e.r }); add('boom', 0.34, { x, y: y - 14 }); puff(x, y - 10, 12, '#fff', 128, 1.25); puff(x, y - 10, 6, '#ffb52e', 90); say('쾅!', x, y - 54, GOLD, 34); jolt(7); }
        else if (e.k === 'poof' || e.k === 'bossdown') { const [X, Y] = this.at(e.e), big = e.k === 'bossdown'; puff(X, Y - 18, big ? 18 : 6, '#fff', big ? 120 : 62, big ? 1.5 : 1); if (e.e.side > 0) add(sea ? 'plank' : 'hat', 0.75, { x: X, y: Y - 34, vx: (h01(e.e.uid) - 0.7) * 170, s: big ? 1.8 : 1 }); else if (e.e.id === 'stele') puff(X, Y - 20, 8, '#c9d0de', 90, 1.4); else if (e.e.id === 'fence') for (let i = 0; i < 3; i++) add('plank', 0.75, { x: X, y: Y - 24, vx: (h01(e.e.uid + i) - 0.5) * 170, s: 1 }); if (e.e.hero) say(`${e.e.hero.name}, 잠깐 쉬어요`, this.keepIn(X, 150), Y - 96, '#fff', 26, 1.8); if (big) { this.scar([[sea ? 'ripple' : 'crater', e.e.x, e.e.z, 2]]); this.bf = null; jolt(7); say('물리쳤다!', this.keepIn(X, 150), max(Y - 120, 150), GOLD, 40); for (let i = 0; i < 9; i++) add('spark', 0.9, { x: X + (h01(i) - 0.5) * 130, y: Y - 20 - h01(i + 5) * 90, r: 13, wait: i * 0.05 }); } }
        else if (e.k === 'ting') { const own = e.e.d.guard; if (t - (e.e.tg ?? -9) < (own ? 1 : 0.3)) continue; e.e.tg = t; const [X, Y] = this.at(e.e, 0.9); if (e.e.d.cover || e.e.id === 'kikko') { const a = { x: X + 16, y: Y - 8, dir: 1 }; fx(FXU.clack.dur, (c, q) => FXU.clack.draw(c, q, a)); } else add('ting', 0.25, { x: X + (own ? -12 : 12), y: Y - 14 }); }
        else if (e.k === 'base') { const left = e.side < 0; this.fs[left ? 1 : -1].hit = t; if (t - (this['b' + left] ?? -9) < 0.28) continue; this['b' + left] = t; const [X, Y] = px(left ? XL : XR, 1 + h01(t * 9) * 1.6, Z0 + (h01(t * 5) - 0.5) * 6, left ? -0.8 : 1.6); add('hit', 0.2, { x: X, y: Y }); puff(X, Y, 3, left ? '#ffd9b0' : '#e8edf5', 60); jolt(2); }
        else if (e.k === 'gun') { const a = this.gunAt(-1, 'b'), L = 9 + e.lv * 2; add('flash', 0.2, { x: a[0], y: a[1], a: PI, r: 2.2 + e.lv * 0.4 }); puff(a[0], a[1], 14, '#fff', 130, 1.5); say('쾅!', a[0] - 110, a[1] - 20, GOLD, 58 + e.lv * 6, 1); for (let i = 0; i < L; i++) { const b = px(XR - 3 - i * 21 / L, 0, [Z0, -2.4, 7][i % 3]), d = 0.12 + i * 0.05; add('ring', 0.4, { x: b[0], y: b[1], r: 2 + e.lv * 0.4, wait: d }); add('boom', 0.3, { x: b[0], y: b[1] - 16, wait: d }); puff(b[0], b[1] - 8, 4, i % 2 ? '#ffb52e' : '#fff', 110, 1.2, d); } jolt(12); }
        else if (e.k === 'fort') { const F = FXC[e.id], [x0, y0] = this.gunAt(e.side, e.w), a = { x0, y0, lv: e.lv, sea, calm, spots: e.spots.map(s => { const p = this.spot(s, e.w === 'a' ? 0.8 : 0); return { x: p[0], y: p[1], rx: s.r * this.WX, ry: s.r * TZ }; }) }; this.fs[e.side][e.w] = t; if (F.under) fx(F.dur, (c, q) => F.under(c, q, a), true); fx(F.dur, (c, q) => F.draw(c, q, a)); if (e.w !== 'a') jolt(2.5); }
        else if (e.k === 'evolve') { const u = e.e, h = tall(u), w = max(46, h * 0.62); fx(FXC.evolve.dur, (c, q) => { const [x, y] = this.at(u); FXC.evolve.draw(c, q, { x, y, w, h, lv: e.lv, jp: u.side > 0, calm }); }); }
        else if (e.k === 'fortup') { const h = e.side < 0 ? this.keep : this.home, [x, y] = raw(h.o.position.x, 0, h.o.position.z + 1.6); this.fs[e.side].up = t; fx(FXC.rise.dur, (c, q) => this.slid(c, this.keepIn(x, 90), x => FXC.rise.draw(c, q, { x, y, w: 200, h: 220, lv: e.lv, jp: e.side > 0, calm }))); say(e.side < 0 ? `우리 성 ${e.lv}단계!` : `적 진영 ${e.lv}단계!`, this.keepIn(x, 160), 150, e.side < 0 ? GOLD : '#ff9a8a', 34, 2); jolt(5); }
        else if (e.k === 'foeup') this.note = [...this.note, { id: e.id, lv: e.lv, b: t }].slice(-2);
        else if (e.k === 'grain') { const [x, y] = this.at(e.e, 0.6); fx(FXC.grain.dur, (c, q) => this.slid(c, this.keepIn(x, 40), x => FXC.grain.draw(c, q, { x, y, n: e.n, big: !!e.e.d.boss, calm }))); }
        else if (e.k === 'lost') { const [x, y] = this.at(e.u); puff(x, y - 20, 12, '#fff', 130, 1.3); add('hit', 0.3, { x, y: y - 40 }); this.shout = { s: '가위바위보에서 졌다!', b: t, col: '#ff9a8a' }; jolt(7); }
        else if (e.k === 'burst') for (const s of e.l) { const b = this.spot(s); add('ring', 0.4, { x: b[0], y: b[1], r: 2.8 }); puff(b[0], b[1] - 12, 9, '#ff6a7c', 110, 1.2); jolt(6); }
        else if (e.k === 'echo') { if (e.h !== 'na1' && e.h !== 'heojun') jolt(6); }
        else if (e.k === 'finish') jolt(e.h === 'heojun' ? 0 : ['deok1', 'munbu1', 'deok', 'gwon'].includes(e.h) ? 13 : 10);
        else if (e.k === 'breath') { const F = RANK('breath'), u = e.e, gold = u.id === 'goldgeo', a = { gold, lv: u.tlv || 3, calm }, now = () => { if (!u.dead || a.x === undefined) [a.x, a.y] = muz(u); a.h = tall(u); a.len = (gold ? u.d.range : 5) * this.WX; a.half = (gold ? u.d.half : 1.8) * TZ; return a; }; if (F.dur) fx(F.dur, (c, q) => F.over(c, q, now())); jolt(gold ? 4 : 2); }
        else if (e.k === 'hitspot') { const b = this.spot(e); add('ring', 0.3, { x: b[0], y: b[1], r: e.r }); jolt(3); }
        else if (e.k === 'shatter') { const [X, Y] = this.at(e.e, 0.8); this.scar([[sea ? 'ice' : 'frost', e.e.x, e.e.z, 1.1]]); puff(X, Y, 5, '#bdefff', 90, 0.9); add('hit', 0.2, { x: X, y: Y }); }
        else if (e.k === 'bossin') { const [x, y] = this.at(e.e); add('ring', 0.6, { x, y, r: 9 }); puff(x, y - 20, 16, '#fff', 170, 1.5); jolt(10); }
        else if (e.k === 'retreat') { for (let i = 0; i < 4; i++) { const b = px(XR - CLASH.C.fall.van, 0, Z0); add('ring', 0.6, { x: b[0], y: b[1], r: 3 + i * 1.6, wait: i * 0.13 }); } this.shout = { s: '성 앞으로 후퇴!', b: t, col: '#ffe39a', d: 1.3 }; }
        else if (e.k === 'advance') { if (!g.over) this.shout = { s: '다시 나아가자!', b: t, col: GOLD, d: 1.2 }; }
        else if (e.k === 'rout') this.shout = { s: g.S.trick === 'nine' ? '장수를 모두 물리쳤다!' : '총공격! 진영을 부숴라!', col: GOLD, b: t }; else if (e.k === 'stand') { const us = e.side < 0; for (let i = 0; i < 7; i++) { const b = px(us ? XR - 0.6 - i * 1.5 : XL + 0.6 + i * 1.5, 0, [Z0, -2.6, 7.4][i % 3]), d = i * 0.055; add('ring', 0.42, { x: b[0], y: b[1], r: 2.4 + i * 0.22, wait: d }); puff(b[0], b[1] - 8, 6, i % 2 ? us ? '#ffe39a' : '#ffc2b6' : '#fff', 130, 1.4, d); } this.shout = { s: us ? '성문을 열고 되받아쳐라!' : '적이 되받아쳐요!', b: t, col: us ? GOLD : '#ff9a8a' }; jolt(11); }
        else if (e.k === 'alarm' && CFG.bossSkill[e.skill]) this.bfs.push({ id: e.e.id, e: e.e, b: t, K0: (e.e.x - XL) / (XR - XL) });
        else if (e.k === 'plate') { const u = e.e, n = u.plates; fx(FX_JAPAN.kuki.dropDur, (c, q) => { const im = snap(u.id), [x, y] = this.at(u), BX = TX * gen(u); FX_JAPAN.kuki.drop(c, x + im.dx * BX, y + im.dy * BX, im.tall * BX, q, max(0, n)); }); jolt(2); }
        else if (e.k === 'land') jolt(9); else if (e.k === 'news') this.shout = { s: e.s, b: t, col: e.good ? GOLD : '#ff9a8a' }; else if (e.k === 'spot') { const [x, y] = this.spot(e); add('ring', 0.5, { x, y, r: e.r || 2 }); puff(x, y - 8, 6, sea ? '#e9fbff' : '#fff', 90, 1.1); }
        else if (e.k === 'cut') { const was = this.bfs.find(f => f.e === e.e && !f.fail); this.bfs = [...this.bfs.filter(f => f.e !== e.e), { id: e.e.id, e: e.e, b: t, fail: true, cutT: was ? t - was.b : 1.4 }]; jolt(6); if (!e.clash) this.shout = { s: e.e.d.say, b: t }; }
        else if (e.k === 'cast') { const u = e.e, [x, y] = this.at(u); u.cast = t; u.big = !!e.c.ult; const big = e.c.ult, n = e.c.lv || 1; if (!e.c.duel) { say(`${SK[e.c.h].name}!`, this.keepIn(x, big ? 120 : 90), max((this.frame ? this.frame.t : 156) + 40, y - this.high(u) - (big ? 52 : 46)), ['#fff', '#ffe98a', GOLD][n - 1], [24, 31, 40][n - 1] + (big ? 5 : 0), big ? 1.5 : 1.3); this.p.at(-1).top = 1; } }
        else if (e.k === 'combo') { const [x, y] = this.at(e.e), X = this.keepIn(x, 130), a = { y: max((this.frame ? this.frame.t : 156) + 34, y - this.high(e.e) - 92), n: e.n }; fx(FXH.combo.dur, (c, q) => this.slid(c, X, x => FXH.combo.draw(c, q, { ...a, x }))); }
        // 끝까지 지켜서 이겼을 때: 적 진영은 그대로 두고, 남은 적이 달아나고 우리 성에 축포가 터진다
        else if (e.k === 'kept') { for (const u of e.fled) { const [x, y] = this.at(u); puff(x, y - 20, 10, '#fff', 140, 1.4); } for (let i = 0; i < 10; i++) { const [X, Y] = px(XR + 1 + (h01(i) - 0.5) * 7, 3 + h01(i + 3) * 3.4, Z0 + (h01(i + 7) - 0.5) * 8); add('ring', 0.5, { x: X, y: Y, r: 2.2, wait: i * 0.16 }); puff(X, Y, 10, ['#ffc42e', '#ff6a7c', '#8ceaf4', '#fff'][i % 4], 150, 1.5, i * 0.16); } this.shout = { s: '성을 지켜 냈다!', col: GOLD, b: t }; }
        else if (e.k === 'end') { const left = e.side > 0; for (let i = 0; i < 9; i++) { const [X, Y] = px(left ? XL : XR, h01(i + 3) * 3.4, Z0 + (h01(i + 7) - 0.5) * 5, (left ? -1.6 : 1.8) + (h01(i) - 0.5) * 4); add('boom', 0.45, { x: X, y: Y, wait: i * 0.13 }); puff(X, Y, 9, i % 2 ? '#fff' : '#ffb52e', 130, 1.5, i * 0.13); } this.fall = { left, b: t }; jolt(14); }
      }
      g.fx.length = 0; this.bfs = this.bfs.filter(f => !f.e.dead && t - f.b <= (f.fail ? CLASH.C.boss.fail : FX_JAPAN[f.id].dur));
      this.p = this.p.filter(e => t - e.b - (e.wait || 0) < e.d); this.q = this.q.filter(e => t - e.b < e.d); this.shake *= Math.exp(-dt * 9);
    }

    // ---------- 상태를 3D 모형에 옮긴다
    sync(g) {
      const T = this.T, t = NOW = g.t, w = this.world, seen = this.seen ||= new Set(), owns = this.bfs.filter(f => (f.fail ? flop(f.id) : FX_JAPAN[f.id]).ownsBoss).map(f => f.e), out = g.casts.find(c => c.h === 'gwak1' && c.t < FXH.gwak1.dur); seen.clear();
      for (const u of [...g.men, ...g.en]) {
        seen.add(u.uid); let sq = this.men.get(u.uid); const own = model(u), key = this.sea && u.hero && HAS(own + '_sea') ? own + '_sea' : own; if (sq && sq.key !== key) { sq.forEach(a => this.free(a)); sq.raft && this.act.remove(sq.raft); this.men.delete(u.uid); sq = null; }
        if (!sq) { sq = (u.d.fig || [[0, 0]]).map((f, i) => this.actor(u.hero ? key : model(u, i))); sq.key = key; sq.forEach(a => a.m.userData.plates?.forEach(p => { p.visible = false; })); this.men.set(u.uid, sq); if (u.hero && this.sea && key === own) { const r = TK.part('raft', null, 0.07); r.userData.keep = false; sq.raft = r; this.act.add(r); r.renderOrder = 2; } }
        const jo = u.side < 0, ice = u.ice > 0, k = u.kb > 0 ? 1 - u.kb / u.kbt : 0, hop = u.kb > 0 ? sin(k * PI) : 0, lit = u.flash > 0.07, still = u.stop || u.wait > 0 || u.busy > 0, gone = out && out.u === u, age = t - u.born, yaw = u.flee ? -0.3 : PI + 0.34, pop = age < 0.22 && jo ? 0.4 + 0.6 * sin(age / 0.22 * PI * 0.62) / 0.93 : 1;
        u.yaw = u.yaw === undefined ? yaw : u.yaw + (yaw - u.yaw) * (this.ease || 0.28);   // 후퇴할 때는 우리 성 쪽으로 돌아선다
        sq.forEach((a, i) => {
          const [ox, oz] = (u.d.fig || [[0, 0]])[i], up = sq.raft ? 0.42 + 0.04 * sin(T * 1.8) : 0; a.o.position.set(X(u.x) + ox, w.laneY + up + hop * (u.d.boss ? 0.5 : 1.05) + (u.air > 0 ? u.air * LEAP : 0), u.z + oz); a.m.rotation.y = u.d.still ? 0 : jo ? u.yaw + (u.spin > 0 ? t * 15 : 0) : -0.3 + (u.whirl > 0 ? t * (u.id === 'kame' ? 16 : 9) : 0); a.o.rotation.z = hop * (jo ? -0.3 : 0.3); a.o.visible = !owns.includes(u) && !gone;
          const z = (u.hero || u.d.boss ? gen(u) : (this.sea ? 0.84 : 0.92) * (u.id === 'foot' ? 0.93 : 1) * [1, 1.06, 1.13][lvOf(u) - 1]) * pop, hit = cl(u.flash / 0.15); a.o.scale.set(z * (1 + hit * 0.12), z * (1 - hit * 0.14), z * (1 + hit * 0.12)); const S = a.s;
          S.seed = u.uid * 1.37 + i * 1.7; S.lv = 1; S.n = u.n3 || 0; S.move = still ? 0 : u.dash > 0 || u.flee ? 1.6 : u.slow > 0 ? 0.6 : 1; S.shoot = t - u.shot - i * 0.09; if (S.shoot < 0 || S.shoot > 1.4) S.shoot = 9; S.hold = u.id === 'foot' && u.stop ? 1 : 0; S.stun = u.stun > 0 || u.fail > 0 ? 1 : 0; S.tele = u.pre > 0 ? cl((CFG.boss.pre - u.pre) / 0.5) : 0; S.cast = u.cast !== undefined && t - u.cast < 2 ? t - u.cast : 9; S.ult = !!u.big; S.whirl = u.spin > 0 || (u.whirl > 0 && u.id === 'kame') ? 1 : 0; S.side = jo ? -1 : 1; S.born = age; S.hit = hit; S.aim = u.aim > 0 ? 1 : 0;
          if (ice) a.tz ??= T; else a.tz = null; TK.setMat(a.o, lit ? 'flash' : ice ? 'ice' : u.shield > 0 && (T * 3 + i) % 1 < 0.2 ? 'gold' : 'base'); a.m.userData.anim?.(a.tz ?? T, S);
        });
        if (sq.raft) { sq.raft.visible = !gone; sq.raft.position.set(X(u.x), 0.04 * sin(T * 1.8), u.z); }
      }
      for (const [k, sq] of this.men) if (!seen.has(k)) { sq.forEach(a => { a.o.rotation.z = 0; a.tz = null; this.free(a); }); sq.raft && this.act.remove(sq.raft); this.men.delete(k); }
      for (const side of [1, -1]) {
        const F = this.fs[side], lv = side < 0 ? g.own.fort : g.own.foeFort, up = t - F.up; let h = side < 0 ? this.keep : this.home; if (h.lv !== lv && !(up >= 0 && up < 0.6)) h = this.build(side, lv); const dmg = 1 - (side < 0 ? g.castle / g.castleMax : g.base / g.baseMax), f = this.fall && this.fall.left === side > 0 ? cl((t - this.fall.b) / 1.6) : 0, S = h.s;
        for (const w of ['a', 'b', 'c']) S.shot[w] = min(9, t - F[w]); S.hit = cl(1 - (t - F.hit) / 0.25); S.dmg = dmg; S.born = min(9, up - 0.6 < 0 ? 9 : up - 0.6); h.m.userData.anim?.(T, S); h.o.rotation.z = -side * f * 0.35; h.o.position.y = -f * f * (this.sea ? 4 : 3.2);
        if (dmg > 0.35 && !f && (T * 2.2 | 0) !== F.sm) { F.sm = T * 2.2 | 0; const [x, y] = raw(h.o.position.x + sin(T * 3) * 1.2, 3.6, 0); this.p.push({ k: 'puff', b: t, d: 1.3, x, y, vx: 14, vy: -46, r: 9 + dmg * 8, col: dmg > 0.7 ? '#4a5068' : '#a9b0c4' }); }
      }
      let n = 0; for (const b of g.bombs) { const a = this.balls[n] ||= this.actor('ball'); a.o.visible = b.fuse < b.d.fuse - 0.4; const hot = b.fuse < 0.4 ? 1 + 0.18 * abs(sin(b.fuse * 24)) : 1; a.o.position.set(X(b.x), w.laneY, b.z); a.o.scale.setScalar(1.35 * hot); a.m.userData.anim?.(T, a.s); TK.setMat(a.o, b.fuse < 0.4 && sin(b.fuse * 48) > 0 ? 'flash' : 'base'); n++; } for (let i = n; i < this.balls.length; i++) this.balls[i].o.visible = false;
    }
    env(g) {
      const E = { W: VW, H: VH, TX, TZ, sea: this.sea, lanes: this.lanes, lane: this.lanes[0], len: XR - XL, caster: this.hp, castle: this.lanes[0](0.985), target: null, foes: [], units: [], boss: null, bossK: null, img: this.img, rnd: h01, calm: this.calm, y0: this.y0, y1: this.y1 };
      const put = (l, u) => { const [x, y] = this.at(u); l.push({ x, y: y + 2, h: this.high(u), big: !!u.d.boss, e: u, id: u.id, s: { u: u.lv > 1 ? Object.create(u, { lv: { value: 1 } }) : u } }); }; for (const e of g.en) put(E.foes, e); for (const u of g.men) if (!u.d.still) put(E.units, u); return E;
    }
    get img() { return this._img ||= (() => { const o = {}; for (const [k, a] of Object.entries({ geobuk: ['geobuk', true], geobuk2: ['geobuk2', true], geobuk3: ['geobuk3', true], panok: ['panok', true], gwak: ['gwak', true], gwak2: ['gwak2', true], gwak3: ['gwak3', true], rider: ['rider', true], tiger: ['tiger', false, { move: 1 }], spear: ['spear'], armor: ['armor'], big: ['atake'], kuroda: ['kuroda'], kato: ['kato'], hide: ['hide'] })) Object.defineProperty(o, k, { get: () => HAS(a[0]) ? snap(...a) : undefined }); return o; })(); }
    // 단계에 맞는 거북선과 곽재우 그림을 넘긴다
    pics(lv) { const I = this.img, o = Object.create(I); if (lv > 1) { Object.defineProperty(o, 'geobuk', { get: () => I['geobuk' + lv] || I.geobuk }); } return o; }
    owns() { return false; }   // 대장이 여럿이라 sync에서 따로 가린다
    bossEnv(g, E, f) {
      const e = f.e, t = g.t - f.b, len = XR - XL, horn = f.id === 'kuroda' && !f.fail, live = f.fail || f.id === 'kuki' || (horn && t > 2.1), K = live ? cl((e.x - XL) / len - (horn ? 6 / len : 0)) : f.K0, X0 = live || horn ? XL + K * len : e.x, im = snap(f.id), [X, Y] = px(X0, this.world.laneY, e.z);
      const BX = TX * gen(e), b = { x: X + im.dx * BX, y: Y + im.dy * BX - (e.air > 0 ? e.air * LEAP * UP * TX : 0), h: im.tall * BX, img: im }; const pick = f.id === 'todo' && t > 1.38 && e.picks ? { units: E.units.filter(v => e.picks.includes(v.e)) } : null; return { ...E, ...pick, boss: b, bossK: K, lane: this.laneAt(e.z), len, caster: [b.x, b.y], cutT: f.cutT };
    }
    // 스킬 그림 미리 그려 두기: 보이지 않는 작은 싸움에서 우리 장수의 스킬을 한 번씩 써 보며 큰 그림들을 만들어 둔다. 싸움 중에 처음 쓸 때 멈칫하지 않는다
    rehearse(id, own, team) {
      const C = CLASH.C, out = [], cv = document.createElement('canvas'); cv.width = 96; cv.height = 54; const c = cv.getContext('2d');
      for (const h of team) C.heroes[h].sk.forEach((s, i) => {
        const lv = (own.hero?.[h] || CLASH.HERO.start)[i + 1], S = C.step[s.id], key = s.id + lv; if (!lv || (this.known ||= {})[key]) return; let f = null, k = null;
        const T = [s.pre * 0.5, s.pre + 0.15, s.pre + 0.6]; if (lv > 1) T.push(S.echo - 0.2, S.echo + 0.08, S.echo + 0.3); if (lv > 2) T.push(S.end - 0.35, S.end - 0.12, S.end + 0.05, S.end + 0.25, S.end + 0.55, S.end + 0.8);
        T.sort((a, b) => a - b).forEach((t, n) => out.push(() => { const b = this.bfs; try {
          if (!f) { f = new CLASH.Fight(id, 1, JSON.parse(JSON.stringify({ ...own, team }))); f.q = []; f.next = 1e9; const w = f.S.waves.map(w => w[1]), put = (side, u, x, z) => { const e = f.add(side, u, x, z); e.hp = e.max = 1e6; e.home = z; e.d = { ...e.d, speed: 0, every: 1e9 }; if (e.sk) e.sk = [1e9, 1e9]; return e; };
            [[1.5, 2.5], [-0.5, -1], [0, 6], [-3, 1], [-4, 5]].forEach(([x, z], j) => put(1, w[j % w.length], x, z)); if (this.sea) put(-1, 'panok', 3, 0); put(-1, f.S.cards[0], 3, 5); const u = put(-1, h, 6, 2.5); f.gap = 0; f.lastCast = -9; k = f.cast(u, i); }
          while (k.t < t && f.casts.length) f.step(1 / 30); f.fx.length = 0; this.bfs = []; c.setTransform(0.1, 0, 0, 0.1, 0, 0); for (const [F, q, e] of this.fxList(f, this.env(f))) for (const w of ['under', 'over']) { c.save(); F[w]?.(c, q, e); c.restore(); } if (n === T.length - 1) this.known[key] = 1;
        } catch (e) { this.known[key] = 1; console.error("rehearse", key, e.message); } finally { this.bfs = b; } }));
      }); return out;
    }
    // 일본 장수의 맞대결 스킬에 넘겨줄 자리. 바닥의 동그라미는 rx, ry로 납작하게, 줄은 화면의 y로 바꾼다
    foeDuel(c, u, e) {
      const L = this.world.laneY, d = c.d, W = this.WX, p = (x, z) => px(x, L, z), P = (v, x, z) => { const q = p(x, z); return { x: q[0], y: q[1], h: tall(v) }; }, b = this.at(u), lose = u => u.dead || c.t > d.beat, g = c.goal;
      e.boss = { x: b[0], y: b[1], h: tall(u) }; e.goal = P(g, c.at.x, c.at.z); e.goalAway = lose(g); e.men = c.men.map(m => ({ ...P(m.u, m.x, m.z), dead: !!m.u.dead })); e.x0 = p(-11, Z0)[0]; e.x1 = p(11, Z0)[0]; e.yA = p(0, -3)[1]; e.yB = p(0, 8)[1]; e.WX = W; e.TZ = TZ; e.at = d.at; e.hit = d.hit; e.gap = d.gap; e.run = d.run; e.beat = d.beat; e.from = p(c.x0, Z0)[0]; e.to = p(c.x1, Z0)[0];
      if (c.spots) e.spots = c.spots.map(s => { const q = this.spot(s); return { x: q[0], y: q[1], rx: s.r * W, ry: s.r * TZ }; }); if (c.rows) e.rows = c.rows.map(z => p(c.x, z)[1]); if (c.walls) e.walls = c.walls.map(x => ({ x: p(x, Z0)[0], xA: p(x, -3)[0], xB: p(x, 8)[0], half: d.half * W }));
    }
    fxList(g, E) {
      const l = [], F = FXS(); for (const c of g.casts) {
        const f = F[c.h], end = max(f?.dur || 0, c.dur || 0); if (!f || c.t > end || (c.foe && c.off && c.t < c.d.pre)) continue; const u = c.u || c.e, [x, y] = px(c.x, this.world.laneY, c.z), h = tall(u), e = { ...E, lv: c.lv || 1, step: c.step, size: c.step ? CLASH.C.step.size[c.lv - 1] : 1, wide: c.wide || 1, lane: this.laneAt(c.z), caster: [x, y], from: [x, y], hero: { x, y: c.u ? y - this.lift(u) : y, h, img: c.u ? snap(model(u), true) : null, k: c.u ? gen(u) : 1 } };
        if (c.foe && c.duel) this.foeDuel(c, u, e); else if (c.foe) { const im = snap(u.id), [X, Y] = this.at(u), BX = TX * gen(u); e.boss = { x: X + im.dx * BX, y: Y + im.dy * BX, h: im.tall * BX, img: im }; if (c.spots) e.spots = c.spots.map(s => { const p = this.spot(s); return { x: p[0], y: p[1], rx: s.r * this.WX, ry: s.r * TZ }; }); if (c.h === 'quake') { e.from = [x, y]; e.to = px(c.x + c.d.len, this.world.laneY, c.z); }
          if (u.air > 0) e.boss.y -= u.air * LEAP * UP * TX; if (c.h === 'hop') { const p = this.spot(c.at); e.at = { x: p[0], y: p[1], rx: c.at.r * this.WX, ry: c.at.r * TZ }; }
          if (c.h === 'hook') e.hooks = c.hooks.map(h => { const a = px(h.x0, this.world.laneY, h.z0), b = this.at(h.u); return { x0: a[0], y0: a[1], x: b[0], y: b[1], h: tall(h.u) }; }); if (c.h === 'stab') { e.from = px(c.x + 0.6, this.world.laneY, c.z); e.to = px(c.x + c.d.len, this.world.laneY, c.z); e.half = c.d.half * TZ; }
          // 새 장수 여섯 명: 줄은 from, to, half(rows), 동그라미는 at, 옮겨 붙는 번개는 chain
          const LY = this.world.laneY; if (c.x1 !== undefined) { e.from = px(c.x + 0.6, LY, c.z); e.to = px(c.x1, LY, c.z); if (c.d.half) e.half = c.d.half * TZ; } if (c.h === 'orange') e.rows = c.rows.map(z => px(c.x, LY, z)[1]); if (c.h === 'whirl' || c.h === 'sleep') { const p = this.spot(c.at); e.at = { x: p[0], y: p[1], rx: c.at.r * this.WX, ry: c.at.r * TZ }; }
          if (c.h === 'shell') { e.rx = c.d.r * this.WX; e.ry = c.d.r * TZ; } const b = e.boss; if (c.h === 'bolt') { e.chain = c.chain.map(v => { const p = this.at(v); return { x: p[0], y: p[1], h: tall(v) }; }); e.from = [b.x + b.h * 0.3, b.y - b.h * 0.9]; } if (c.h === 'sleep' || c.h === 'koma') e.from = [b.x + b.h * 0.25, b.y - b.h * 0.5]; if (c.h === 'drum') e.from = [b.x - b.h * 0.1, b.y - b.h * 0.5]; }
        else { if (c.spots) { e.spots = c.spots.map(s => this.spot(s)); e.decoys = e.spots; } if (c.spots2) e.spots2 = c.spots2.map(s => this.spot(s)); if (c.end) e.endAt = this.spot(c.end); if (c.bolts) e.bolts = c.bolts.map(b => { const p = this.spot(b); return { t: b.t, x: p[0], y: p[1] }; }); if (c.z2 !== undefined) e.from2 = px(c.x, this.world.laneY, c.z2); if (c.step) { e.x0 = px(XL, 0, Z0)[0]; e.x1 = px(XR, 0, Z0)[0]; e.WX = this.WX; e.TZ = TZ; } if (c.at) e.target = this.spot(c.at); if (c.rows) e.rows = c.rows.map(z => px(c.x, this.world.laneY, z)[1]); if (c.d.reach) e.reach = c.d.reach * (c.h === 'gwak1' ? 1 + (c.lv - 1) * 0.1 : 1) * this.WX - (c.h === 'eo1' || c.h === 'samyeong1' ? 34 : 0); if (c.h === 'na1') e.units = E.units.slice().sort((a, b) => a.e.hp / a.e.max - b.e.hp / b.e.max).slice(0, 5); if (c.h === 'yi' || c.h === 'na') e.img = this.pics(c.lv); if (c.h === 'gwon1' && c.spots) e.spots = c.spots.map(s => this.spot(s));
          if (c.goal && c.duel) { const G = c.goal, p = this.at(G); e.goal = { x: p[0], y: p[1], h: tall(G) }; e.x0 = px(XL, 0, Z0)[0]; e.x1 = px(XR, 0, Z0)[0]; } if (c.h === 'jeongun1' || c.h === 'deok' || c.h === 'deokD') { const p = this.at(u); e.hero.x = p[0]; e.hero.y = p[1] - this.lift(u); } if (c.d.half) e.half = c.d.half * TZ; if (c.d.r) { const k = c.wide || 1 + (c.lv - 1) * 0.12; e.rx = c.d.r * k * this.WX; e.ry = c.d.r * k * TZ; } if (c.h === 'simin') e.castle = px(XR + 1.7, 0, Z0); if (c.h === 'munbu1') { const m = 'stele' + (c.lv > 1 ? c.lv : ''); e.stele = HAS(m) ? snap(m, true) : null; } if (c.h === 'gwonjun') e.reach = min(c.d.reach, c.x - XL) * this.WX; if (c.h === 'eo') e.TX = this.WX; if (c.h === 'jeonggeol1') e.units = E.units.filter(v => v.e !== u).slice(0, 7); }
        if (c.t <= f.dur) l.push([f, c.t, e]); if (!c.foe && e.lv > 1 && FXRANK[c.h]) l.push([RANK(c.h), c.t, e]);   // 2단계와 3단계는 새 그림을 덧그린다
      }
      for (const f of this.bfs) { const J = f.fail ? flop(f.id) : FX_JAPAN[f.id], t = g.t - f.b; l.push(f.fail ? [J, t * J.dur / CLASH.C.boss.fail, this.bossEnv(g, E, f)] : [J, t, this.bossEnv(g, E, f)]); }
      const fires = g.fires.filter(q => !q.quiet), low = this.q.filter(q => q.under), aim = g.en.filter(u => u.aim > 0 && u.at), hot = g.rally[-1] > 0 ? E.units : g.rally[1] > 0 ? E.foes : []; if (fires.length || low.length || aim.length || hot.length || this.scars.length || this.veil > 0) l.unshift([{ under: c => { if (this.veil > 0) { c.fillStyle = `rgba(26,33,64,${this.veil})`; c.fillRect(-VW, -VH, VW * 4, VH * 4); } for (const s of this.scars) { c.save(); FXM.draw(s.kind, c, g.t - s.b, s.a); c.restore(); } this.heat(c, g, hot); for (const q of low) { c.save(); q.draw(c, g.t - q.b); c.restore(); } for (const q of fires) { const [x, y] = this.spot(q); c.save(); FXF.burn.draw(c, q.max - q.left, { x, y, rx: q.r * this.WX, ry: q.r * TZ, left: q.left, sea: this.sea, calm: this.calm }); c.restore(); } }, over: c => { for (const u of aim) { const sq = this.men.get(u.uid), m = sq?.[0].m.userData.muzzle || [1.1, 1.2, 0], a = px(u.x, this.world.laneY + m[1], u.z + (u.d.fig?.[0][1] || 0), (u.d.fig?.[0][0] || 0) + m[0]), b = px(u.at[0], this.world.laneY + 0.8, u.at[1]); c.save(); FXF.aim.draw(c, 1 - u.aim / u.d.aim, { x: a[0], y: a[1], tx: b[0], ty: b[1], calm: this.calm }); c.restore(); } } }, 0, E]); return l;
    }
    told(q) { this.mine = [...this.mine, { ...q, b: q.t ?? NOW }].slice(-2); }
    // 되받아치는 쪽의 기세: 발밑이 빛나고 뒤로 바람 줄이 남는다
    heat(c, g, l) {
      const T = this.calm ? 0 : this.T; for (const v of l) { const s = v.e.side, k = min(1, g.rally[s]), w = max(24, v.h * 0.34); c.globalAlpha = k * 0.6; c.fillStyle = s < 0 ? '#ffd23e' : '#ff6a4a'; c.beginPath(); c.ellipse(v.x, v.y, w, w * 0.42, 0, 0, 7); c.fill(); c.globalAlpha = k * 0.9; c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (T * 2.4 + i / 3 + v.e.uid * 0.37) % 1, x = v.x - s * (w * 0.7 + q * 34), y = v.y - v.h * (0.16 + i * 0.2); c.beginPath(); c.moveTo(x, y); c.lineTo(x - s * 16 * (1 - q), y); c.stroke(); } } c.globalAlpha = 1;
    }
    // 병사에 붙는 효과와 체력 위에 화면 고정 정보를 얹는다.
    above(g, E, L, o) {
      const { c, T } = this, t = g.t; super.above(g, E, L, o); for (const q of this.q) if (!q.under) { c.save(); q.draw(c, t - q.b); c.restore(); }
      for (const [l, col] of [[E.foes, '#ff8a6a'], [E.units, GOLD]]) for (const v of l) { const n = lvOf(v.e); if (n > 1 && (v.e.hero || v.e.d.boss || t - (v.e.lvAt ?? -9) < 2.5)) for (let i = 0; i < n; i++) star5(c, v.x + (i - (n - 1) / 2) * 13, v.y + 12, 6, 0, col, 2); }
      if (typeof FXH3 !== 'undefined') for (const v of E.units) if (v.e.quick > 0) { c.save(); FXH3.quick(c, this.calm ? 0 : t, { x: v.x, y: v.y, h: v.h, k: min(1, v.e.quick / 0.5), calm: this.calm }); c.restore(); }
      { const K = SPELL(), B2 = CLASH.C.boss2, on = (w, v, k) => { if (!K[w]) return; c.save(); K[w](c, this.calm ? 0 : t, { x: v.x, y: v.y, h: v.h, k: cl(k), calm: this.calm }); c.restore(); }; for (const v of E.units) { if (v.e.blind > 0) on('ink', v, v.e.blind / B2.ink.time); if (v.e.stun > 0 && (v.e.why === 'yarn' || v.e.why === 'sleep')) on(v.e.why, v, v.e.stun / B2[v.e.why].stun); else if (v.e.stun > 0 && v.e.why === 'hook') on('hook', v, v.e.stun / CLASH.C.foes.grapple.hold); } for (const v of E.foes) { if (v.e.fury > 0) on('fury', v, v.e.fury / B2.drum.time); if (v.e.net > 0) on('net', v, v.e.net / v.e.net0); if (v.e.burn?.t0) on('burn', v, v.e.burn.t / v.e.burn.t0); } }
      for (const v of E.units) if (v.e.hero) { const w = 58, x = v.x - w / 2, y = v.y - v.h - 16; c.fillStyle = INK; c.fillRect(x - 3, y - 3, w + 6, 13); c.fillStyle = '#fff'; c.fillRect(x, y, w, 7); c.fillStyle = '#3f8cff'; c.fillRect(x, y, w * cl(v.e.hp / v.e.max), 7); v.e.sk.forEach((s, i) => { if (!v.e.hl[i + 1]) return; const k = cl(1 - s / v.e.hero.sk[i].cool), X = v.x - 9 + i * 18; c.beginPath(); c.arc(X, y - 11, 7, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.moveTo(X, y - 11); c.arc(X, y - 11, 5, -PI / 2, -PI / 2 + k * PI * 2); c.closePath(); c.fillStyle = k >= 1 ? GOLD : i ? '#ff8a5c' : '#8ceaf4'; c.fill(); }); }
      if (!this.event) { this.heads(g); this.hud(g); }
      for (const e of this.p) if (e.top) this.part(c, e, t - e.b, E, o?.hud || 1);   // 스킬 이름은 이펙트, 체력 막대, 위쪽 안내판에 가리지 않게 맨 위에
      if (this.event?.hold) { const s = this.still ||= document.createElement('canvas'), { width: W, height: H } = this.cv; if (s.width !== W || s.height !== H) { s.width = W; s.height = H; } s.getContext('2d').drawImage(this.cv, 0, 0); this.stillOf = g; }
      this.play();
    }
    play() { const { c, T } = this, v = this.event; if (v) { const q = T - v.b; if (q > v.d) this.event = null; else if (q >= 0) this.full(c, k => v.F.draw(k, q, v.a)); } }
    // 가위바위보와 필살기 연출 동안에는 싸움이 멈춰 있다. 싸움터는 첫 장면에 한 번만 담아 두고, 그 위에 연출만 그린다(폰 발열)
    draw(g, o) {
      const { c, cv, still: s } = this, F = this.frame || { x: 0, y: 0, w: STAGE3D.VW }, S = cv.width / F.w; if (!this.event?.hold) this.stillOf = null;
      if (this.stillOf !== g || s.width !== cv.width || s.height !== cv.height) return super.draw(g, o);
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(s, 0, 0); c.setTransform(S, 0, 0, S, F.x * S, F.y * S); this.play();
    }
    // 각 자리에는 마지막 그림 한 장만 두고 표시 값이나 해상도가 달라질 때 다시 그린다.
    tile(slot, key, x, y, w, h, paint) {
      const { px, tiles } = this.board, tile = tiles[slot] ||= { cv: document.createElement('canvas') };
      if (tile.key !== key || tile.version !== hudVersion || tile.w !== w || tile.h !== h) {
        const cv = tile.cv;
        if (tile.w !== w || tile.h !== h) { cv.width = Math.ceil(w * px); cv.height = Math.ceil(h * px); }
        const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height);
        c.save(); c.scale(px, px); c.lineJoin = c.lineCap = 'round'; paint(c); c.restore();
        Object.assign(tile, { key, version: hudVersion, w, h });
      }
      this.c.drawImage(tile.cv, Math.round(x * px), Math.round(y * px));
    }
    // 화면 고정 판은 카메라 흔들림과 무관하게 실제 화소에 맞춰 붙인다.
    hud(g) {
      const { c } = this, { px, x, y, width, menu, enemy, home, goal, goalX, lead, leadX } = this.board;
      c.save(); c.setTransform(1, 0, 0, 1, Math.round(px * x), Math.round(px * y));
      const wave = g.S.trick === 'nine' ? g.tk.wave : null, guard = wave == null && g.guard, remain = g.remain;
      const base = Math.round(cl(g.base / g.baseMax) * 100), castle = Math.round(cl(g.castle / g.castleMax) * 100);
      this.tile('enemy', [base, wave, g.own.foeFort, guard, remain].join(), 9, 0, enemy, 54,
        p => meter(p, enemy, false, base, wave, g.own.foeFort, guard, remain));
      this.tile('home', castle + '/' + g.own.fort, width - menu - home, 0, home, 54,
        p => meter(p, home, true, castle, null, g.own.fort));
      const time = g.S.hold && wave == null ? max(0, Math.ceil(g.S.hold - g.t)) : null;
      // 행주에서는 다음 공격까지 남은 시간을 목표 자리에 적는다. 아홉 번째가 나온 뒤에는 남은 적을 물리치라고 한다.
      const tell = wave == null ? undefined : remain != null ? '남은 적을 모두 물리쳐요!' : (wave === 8 ? '마지막 공격까지 ' : wave + 1 + '번째 공격까지 ') + max(1, Math.ceil(g.q[0][0] - g.t)) + '초';
      this.tile('mission', g.id + time + tell, goalX, 0, goal, 54, p => mission(p, goal, g.S, time, tell));
      const side = abs(g.front) < 0.08 ? 0 : Math.sign(g.front), rally = g.rally[-1] > 0 ? -1 : g.rally[1] > 0 ? 1 : 0;
      this.tile('lead', side * 3 + rally, leadX, 0, lead, 50, p => rope(p, lead, side, rally));
      const mark = leadX + lead * (0.5 + 0.44 * g.front);
      this.tile('flag', 1, mark - 18, 26, 23, 23, p => { p.translate(23, 0); p.scale(-1, 1); p.drawImage(icons.flag, 0, 0, 22, 22); });
      const guarded = guard && g.base <= g.baseMax * CLASH.C.boss.guard + 1;
      this.commanders(g, guarded);
      this.updates(g, false); this.updates(g, true);
      // 전투별 소식은 추천 문구 아래, 양쪽 알림 사이에 띄운다.
      const sh = this.shout;
      if (sh && g.t >= sh.b) {
        const k = (g.t - sh.b) / (sh.d || 2.2);
        if (k > 1) this.shout = null;
        else {
          const left = guarded ? 236 : this.note.length ? 164 : 112, right = sh.tip ? 140 : this.board.side + (this.mine.length ? 164 : 10);
          const w = min(width - left - right, max(220, sh.s.length * 26 + 10));
          const middle = cl(width / 2, left + w / 2, width - right - w / 2);
          c.globalAlpha = this.calm ? 1 : min(1, (1 - k) * 4);
          this.tile('news', sh.s + sh.col, middle - w / 2, sh.tip ? 62 : max(106, this.board.height * 0.24), w, 36,
            p => label(p, sh.s, w / 2, 18, min(26, max(15, w / sh.s.length)), w - 9, sh.col || GOLD, 'center', 5));
        }
      }
      c.restore();
    }
    // 가장 임박한 기술을 크게 보여 주고 나머지 장수는 작은 얼굴로 남긴다.
    commanders(g, guarded) {
      const { title, warnX, warnW } = this.board;
      let first = null, soonest = Infinity;
      for (const q of g.gens) if (q.s === 1) {
        const wait = q.e.pre > 0 ? -Infinity : q.e.sk + max(0, q.e.fail);
        if (wait < soonest) { soonest = wait; first = q; }
      }
      const b = first?.e, d = title < 100 ? 32 : 41;
      if (b) {
        const arrived = g.t - b.born < 2.8;
        this.tile('banner', b.id + arrived, 9, 58, title, 44, c => banner(c, title, d, b.d.name, arrived));
        const skill = CFG.bossSkill[b.skill] || CLASH.C.boss2[b.skill], block = CFG.bossSkill[b.skill] || skill.stop;
        const [id, n] = b.d.need, total = block ? n : 1;
        const have = block ? min(n, g.have(b)) : Number(g.t - g.lastDuel > CLASH.C.boss.duel && g.men.some(m =>
          m.hero && !m.dead && m.d.heal === undefined && m.sk[1] <= 0 && g.free(m) && abs(m.x - b.x) < 15));
        const need = block ? '적 곁의 ' + (id === 'bomb' ? '진천뢰' : CLASH.C.units[id].name) : '맞설 장수';
        const time = b.pre > 0 ? '지금!' : Math.ceil(max(0, soonest, g.foeGap)) + '초 뒤';
        this.tile('warning', [b.skill, time, need, have, total].join(), warnX, 58, warnW, 47,
          c => warning(c, warnW, time, skill.name, need, have + '/' + total, have >= total));
      }
      let x = 9;
      const y = b ? 107 : 58;
      for (const q of g.gens) {
        const big = q === first, size = big ? d : 28, hp = q.s === 1 ? Math.round(q.e.hp / q.e.max * 100) : 0;
        this.tile('face' + q.id, [q.s, q.s === 2 ? Math.ceil(q.cool) : hp, q.e?.lv, face(q.id).naturalWidth].join(), big ? 9 : x, big ? 80 - d / 2 : y, size, size + 3,
          c => portrait(c, q, size));
        if (!big) x += 31;
      }
      // 강화된 일본 병사를 단계가 높은 차례로 넷까지 보여 준다.
      for (const [unit, level] of Object.entries(g.own.foeLv).filter(q => q[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 4)) {
        this.tile('army' + unit, unit + level, x, y - 2, 36, 34, c => {
          box(c, 1, 1, 30, 30, 15, INK); box(c, 3, 3, 26, 26, 13, '#ffe1db');
          miniature(c, HAS(unit + level) ? unit + level : unit, false, 22);
          label(c, level, 28, 25, 14, 12, GOLD, 'center', 3);
        });
        x += 34;
      }
      if (b && guarded) this.tile('guard', 1, x, y, 124, 28, c => label(c, '장수부터 물리쳐요', 62, 14, 15, 118, GOLD, 'center', 4));
    }
    // 적 강화는 왼쪽 얼굴 아래, 우리 강화는 오른쪽 자동사냥 단추 아래에 두 칸씩 둔다.
    updates(g, mine) {
      const list = mine ? this.mine : this.note, duration = mine ? 2.4 : 2.8, w = 148;
      while (list.length && g.t - list[0].b >= duration) list.shift();
      for (let i = 0; i < list.length; i++) {
        const q = list[i], age = g.t - q.b;
        if (age < 0) continue;
        const id = mine ? q.id : HAS(q.id + q.lv) ? q.id + q.lv : q.id;
        const name = mine ? q.s : CLASH.C.foes[q.id].name + ' ' + q.lv + '단계!';
        this.c.globalAlpha = this.calm ? 1 : min(1, age / 0.15, (duration - age) / 0.3);
        this.tile((mine ? 'mine' : 'note') + i, id + name, mine ? this.board.width - this.board.side - w - 9 : 9, (mine ? 107 : 142) + i * 36, w, 35, c => {
          panel(c, 0, 0, w, 32, 12, '#fffef6', mine ? '#badaff' : '#ffd4bc', '#fff');
          miniature(c, id, mine, 24); label(c, name, 34, 16, 14, w - 42, INK, 'left');
        });
      }
      this.c.globalAlpha = 1;
    }
    // 장수 머리에는 체력과 다가오는 기술의 시간 고리만 남긴다.
    heads(g) {
      const { c } = this;
      for (const b of g.bosses) if (!b.dead && !this.bfs.some(f => f.e === b) && !(b.pre > 0)) {
        const [x, y] = this.at(b), y1 = max(y - tall(b) - 14, 74);
        c.fillStyle = INK; c.fillRect(x - 41, y1, 82, 12);
        c.fillStyle = '#fff'; c.fillRect(x - 38, y1 + 3, 76, 6);
        c.fillStyle = '#ff5a4d'; c.fillRect(x - 38, y1 + 3, 76 * cl(b.hp / b.max), 6);
        if (b.sk >= 6.5) continue;
        c.beginPath(); c.arc(x - 47, y1 + 6, 11, 0, 2 * PI); c.fillStyle = INK; c.fill();
        c.beginPath(); c.arc(x - 47, y1 + 6, 6.5, -PI / 2, -PI / 2 + 2 * PI * cl(1 - b.sk / b.sk0));
        c.lineWidth = 4.5; c.strokeStyle = b.sk < 2 ? '#ff6348' : GOLD; c.stroke();
      }
    }
  }
  return { View, snap, model };
})();
