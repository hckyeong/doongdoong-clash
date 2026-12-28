// 싸움터 여덟 곳의 모습. world3d.js 다음, view.js 앞에 붙인다. view.js가 STAGES의 id마다 만든 지도 위에 이 값을 덮어쓴다.
// look: world3d.js가 읽는 색, 빛, 풍경(없으면 바다 1의 원래 모습), dirt: 육지 가운데의 밟힌 땅 [짙은, 가운데, 밝은 색], deco: 뒤쪽 섬, sky.draw(c, W, H): 뒤쪽 하늘 그림
// 카메라가 내려다보므로 하늘 그림은 맨 아래쪽(육지는 y 300쯤부터, 바다는 y 390쯤부터)만 화면에 보인다
const MAPS8 = (() => {
  const INK = '#1a2140', { sin, PI } = Math;
  const puff = (c, x, y, s, col) => { c.beginPath(); c.moveTo(x - 90 * s, y + 24 * s); c.bezierCurveTo(x - 120 * s, y - 18 * s, x - 60 * s, y - 34 * s, x - 46 * s, y - 20 * s); c.bezierCurveTo(x - 30 * s, y - 66 * s, x + 34 * s, y - 60 * s, x + 38 * s, y - 22 * s); c.bezierCurveTo(x + 70 * s, y - 40 * s, x + 118 * s, y - 14 * s, x + 90 * s, y + 24 * s); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); };
  // cols: 위에서 아래로 물드는 색, orb: 해나 달 [x, y, 반지름, 색, 둘레 빛], clouds: [x, y, 크기, 색], hills: [색, 높이, 굴곡, 모양, 눈 색]
  const paint = o => ({ a: o.cols[0], b: o.cols[o.cols.length - 1], hills: [], draw(c, W, H) {
    const g = c.createLinearGradient(0, H * 0.45, 0, H * 0.95); o.cols.forEach((k, i) => g.addColorStop(i / (o.cols.length - 1), k)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (o.stars) for (let i = 0; i < 150; i++) { const x = (i * 619.3) % W, y = H * 0.5 + (i * 97.7) % (H * 0.42), r = i % 7 ? 2.4 : 4.5; c.fillStyle = i % 3 ? '#fff' : '#ffe9a0'; c.beginPath(); for (let j = 0; j < 8; j++) { const a = j * PI / 4, q = j % 2 ? r * 0.45 : r * 1.5; c.lineTo(x + q * Math.cos(a), y + q * sin(a)); } c.fill(); }
    if (o.orb) { const [x, y, r, a, b] = o.orb; for (const [k, al] of [[2.1, 0.22], [1.5, 0.35]]) { c.globalAlpha = al; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.fillStyle = b; c.fill(); } c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = a; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
    for (const q of o.clouds || []) puff(c, ...q);
    for (const [col, h, amp, sd, cap] of o.hills || []) { const y = x => H - h * H - amp * (0.6 * sin(x / 190 + sd) + 0.4 * sin(x / 83 + sd * 2)), path = d => { c.beginPath(); c.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 8) c.lineTo(x, y(x) + d(x)); c.lineTo(W + 10, H + 10); c.closePath(); }; if (cap) { path(() => 0); c.fillStyle = cap; c.fill(); path(x => 16 + 8 * sin(x / 17)); c.fillStyle = col; c.fill(); } path(() => 0); if (!cap) { c.fillStyle = col; c.fill(); } c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }
  } });
  const W = [0xffdf7a, 0xfff6c4];

  return {
    // 1. 옥포: 맑은 아침 포구(바다 1의 원래 모습)
    sea1: {},
    // 2. 정암진: 남강 나루, 갈대와 늪, 솥바위
    land1: { sky: paint({ cols: ['#58c4f2', '#d9f6ff'], clouds: [[700, 350, 0.6, '#fff'], [1360, 345, 0.7, '#fff']], hills: [['#9ad0c4', 0.27, 40, 2.3], ['#6dbb7c', 0.17, 26, 6.1]] }), dirt: [0xcfa866, 0xe3c083, 0xf0d29a],
      look: { kind: 'ferry', bg: '#7cc742', tufts: 200, flower: true, river: [-13.8, -8.3, -19.5], bank: [0xc9a868, 0x8f9a48], pal: [0x3f9fae, 0x55b2ba, 0x7fcfcb, 0xe6fbf4, 0x3f9fae, 0x55b2ba, 0x7fcfcb, 0xffffff, ...W], bog: [-3.5, 2.5, -4.2, 10.4], mud: [0x6f6238, 0x8f7d48, 0x5f9488, 0x93c4ae], trees: [[0x4fae34, 0x92dc48], [0x3f9e3c, 0x7bcf46]], bush: [0x4fa832, 0x8fdc4a] } },
    // 3. 한산도: 한낮, 짙푸른 넓은 바다, 둥근 섬들
    sea2: { sky: paint({ cols: ['#3fa6ee', '#bfe9ff'], clouds: [[620, 420, 0.5, '#fff'], [1010, 408, 0.6, '#fff'], [1420, 420, 0.55, '#fff']], hills: [['#7fb6dc', 0.115, 14, 3.1]] }), deco: [[-13.2, -9.6, 1.7, 0.95]],
      look: { kind: 'isles', bg: '#0c57b4', light: { amb: 0.44, dir: 0.62, sun: 0xffffff, sky: 0xffffff, ground: 0xa9c8f0 }, pal: [0x1259ad, 0x1a68bf, 0x3486d4, 0xd3ecff, 0x12b2d8, 0x35cbe6, 0x7fe6f4, 0xffffff, ...W], sun: null, turf: [0x7ccb42, 0x3f9438, 0xa6e65c], dome: [[0x3f9a46, 0x74c456], [0x55ae4c, 0x92d862]],
        domes: [[-8.6, -9.4, 1.75], [-4.9, -11.6, 1.15, 1], [0.4, -9.6, 1.5, 1], [4.6, -11.2, 2.1], [8.4, -8.8, 1.05, 1], [-17.2, -12.6, 2.2], [-11.4, -14.2, 1.6, 1], [-1.6, -15.2, 1.9], [9.0, -14.6, 1.6, 1], [-23.4, -9.4, 2.0, 1], [-20.8, 9.8, 1.7]], stacks: [[2.6, 13.0, 0.5]] } },
    // 4. 진주성: 해 질 녘, 남강에 뜬 등불과 촉석루
    land2: { sky: paint({ cols: ['#7a5bb0', '#f0788a', '#ffb45e', '#ffdc8a'], orb: [1235, 408, 40, '#ffe27a', '#ffd060'], clouds: [[1010, 345, 0.7, '#ffb0a0'], [520, 352, 0.6, '#ffc09a']], hills: [['#a56a9a', 0.24, 34, 4.4], ['#80558c', 0.16, 22, 8.2]] }), dirt: [0xa98e74, 0xbfa386, 0xcfb598],
      look: { kind: 'dusk', bg: '#b98a44', lit: true, light: { amb: 0.48, dir: 0.58, sun: 0xffdcae, sky: 0xffd2b4, ground: 0xb07ab0 }, tufts: 130, river: [-13.2, -8.0], bank: [0xb98a50, 0x8c7434], pal: [0x5a5a9c, 0x7468a8, 0xc07a9c, 0xffd6b0, 0x5a5a9c, 0x7468a8, 0xc07a9c, 0xffe8cc, 0xffc84a, 0xfff0a8], trees: [[0xc85a2c, 0xf08a3c, 0x5a3526], [0xe8a52c, 0xffd65a, 0x6b3f2a]], bush: [0xb0a032, 0xe0cc50],
        stone: [0xb9aab6, 0xa99aae, 0xc9b8bc, 0x9f92a8], floats: [[-14.6, -10.4, 0.95], [-11.8, -9.4, 0.8], [-8.9, -10.7, 1], [-5.9, -9.5, 0.85], [-3.0, -10.9, 0.95], [-0.2, -9.6, 0.8], [2.9, -10.6, 1], [5.9, -9.5, 0.85], [-18.6, -9.8, 0.9]],
        g: { base: 0xc9a044, dark: 0xb58f3c, lite: 0xdcb254, rim: 0xa4a038, rimS: 0x6c702a, tuft: [0x94882e, 0xc4b84a], road: [0x7a431e, 0xcc8c48, 0xffd48e, 0xffe3ac, 0xe8ae66] } } },
    // 5. 평양성: 눈 덮인 겨울 낮
    land3: { sky: paint({ cols: ['#8fbfe6', '#e6f3ff'], clouds: [[640, 345, 0.7, '#fff'], [1300, 350, 0.65, '#fff']], hills: [['#a9c0da', 0.29, 44, 2.3, '#ffffff'], ['#8aa9c8', 0.2, 28, 6.1, '#f4f9ff']] }), dirt: [0xb4c6de, 0xc6d5e8, 0xd6e2f0],
      look: { kind: 'snow', snow: true, bg: '#dfeaf6', light: { amb: 0.5, dir: 0.52, sun: 0xfffaf0, sky: 0xf2f7ff, ground: 0xb8cbe8 }, tufts: 36, trees: [], bush: [0x6f9a8a, 0xf7fbff], g: { base: 0xe2ebf6, dark: 0xd2dfee, lite: 0xf2f7fd, rim: 0xeaf1fa, rimS: 0xa9bcd6, tuft: [0x9a9468, 0xc2b98a], road: [0x8fa3c0, 0xb4c6de, 0xc6d5e8, 0xd6e2f0, 0xb4c6de] } } },
    // 6. 행주산성: 이른 봄 아침, 연두 언덕과 넓은 한강
    land4: { sky: paint({ cols: ['#7fd0f0', '#fff0d2'], clouds: [[560, 372, 0.6, '#fff'], [1180, 362, 0.7, '#fff']], hills: [['#a8d2c8', 0.17, 24, 1.3], ['#8cc490', 0.105, 14, 5.4]] }), dirt: [0xcdb074, 0xdfc68c, 0xecd8a4],
      look: { kind: 'spring', bg: '#a8d860', light: { amb: 0.46, dir: 0.58, sun: 0xfff2d0, sky: 0xffffff, ground: 0xd2e8b0 }, tufts: 210, flower: true, river: [-26, -9.4], bank: [0xe0cc92, 0x9cb84c], pal: [0x4aa6d2, 0x62b8dc, 0x90d6ea, 0xf0fcff, 0x4aa6d2, 0x62b8dc, 0x90d6ea, 0xffffff, ...W], trees: [[0x8ccc46, 0xc6f07a], [0x7cc04a, 0xb4e66a]], bush: [0x86c840, 0xc4ee74],
        g: { base: 0xaedc58, dark: 0x9ccf4c, lite: 0xc2ea70, rim: 0x9acc48, rimS: 0x62983a, tuft: [0x78b03a, 0xcdf07c], road: [0x8a5426, 0xd59a4c, 0xf3c274, 0xffd894, 0xe0a85c] } } },
    // 7. 명량: 바위 절벽 사이의 좁고 거센 바다, 흐린 하늘
    sea3: { sky: paint({ cols: ['#8f9db0', '#c9d3dc'], clouds: [[420, 415, 0.8, '#aeb9c8'], [760, 400, 0.9, '#bcc6d2'], [1090, 412, 0.8, '#a6b2c2'], [1450, 402, 0.9, '#b8c2cf']], hills: [['#7f8fa2', 0.12, 20, 3.1], ['#6a7c8e', 0.07, 12, 8.7]] }), deco: [],
      look: { kind: 'strait', bg: '#4a7488', light: { amb: 0.52, dir: 0.5, sun: 0xf0f4fa, sky: 0xe8eef6, ground: 0x9fb4c6 }, pal: [0x44728a, 0x4f7f96, 0x6c9bae, 0xd8e8ee, 0x44728a, 0x5b8ba0, 0x6c9bae, 0xf4fafc, ...W], sun: null, turf: [0x7fa856, 0x55803f, 0x9cc068], whirl: [[-4.4, -7.7, 2.3], [3.6, -8.4, 2.0], [-10.4, 11.6, 2.0], [5.6, 12.0, 2.1], [-20.5, -4.5, 2.0], [-0.4, -11.6, 1.4]],
        cliffs: [[-9.8, -11.2, 1.25, 1.1, 0], [-13.8, -10.6, 1.3, 1.25, 1], [-18.2, -11.0, 1.5, 1.2, 2], [-23.4, -10.2, 1.6, 1.3, 0], [-6.6, -12.8, 1.1, 0.9, 2], [5.0, -13.0, 1.15, 0.95, 1], [8.2, -11.6, 1.25, 1.15, 0], [-19.0, 11.6, 1.1, 0.8, 1], [13.6, -9.2, 1.05, 1.0, 2, 1], [16.6, -11.6, 1.3, 1.15, 1, 1], [21.4, -13.2, 1.4, 1.1, 0, 1]], stacks: [[1.4, -13.4, 0.6]] } },
    // 8. 노량: 겨울밤, 달과 별, 멀리 배의 불빛
    sea4: { sky: paint({ cols: ['#111c4e', '#2c4590'], stars: true, orb: [775, 428, 27, '#fff4bd', '#ffe9a0'], hills: [['#22356e', 0.075, 12, 3.1], ['#1a2a5c', 0.035, 8, 8.7]] }), deco: [[-13.4, -9.8, 1.8, 1.0], [7.6, -10.4, 1.6, 0.95]],
      look: { kind: 'night', night: true, bg: '#1d3a7c', light: { amb: 0.6, dir: 0.5, sun: 0xf0f2ff, sky: 0xdfe5ff, ground: 0x7c8cd0 }, pal: [0x24468c, 0x2c529a, 0x4470b8, 0xb4d2f6, 0x1fadc0, 0x3a7cc0, 0x55d0d6, 0xe6f8ff, 0xffd566, 0xfff4bd], sun: null, moon: [-7.6, -12.2, 1.5, 1], turf: [0x5a9a84, 0x357262, 0x86bca4],
        boats: [[-3.6, -13.6, 0.2, 1.0, 1], [-17.4, -13.4, 0.1, 1.05, 1], [1.2, -12.6, 3.0, 1.0, 1], [4.4, -14.6, 0.15, 0.85, 1], [-11.6, -14.8, 3.0, 0.85, 1], [-21.6, -9.0, 0.3, 1.1, 1]], lamps: [[8.3, -10.0, 0.42, 0.75], [11.7, -7.4, 0.55, 0.85]] } }
  };
})();
