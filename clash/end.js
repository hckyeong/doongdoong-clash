// 엔딩 컷신 《둥, 둥. 똑, 똑.》: 그림 열두 장을 시간표대로 이어 보여 주고 자막, 건너뛰기, 마지막 기록 화면을 맡는다. 소리는 sfx_end.js, 불러오기는 epilogue.js
// draw(t)는 시각 t만 보고 그린다. 그래서 건너뛰거나 다시 봐도 늘 같은 모습이다
const ENDING = (() => {
  const W = 'concept/web/', END = 62, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (t, a, b) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); }, rest = (ms = 0) => new Promise(r => setTimeout(r, ms)), wave = (t, s, p = 0) => Math.sin(t * s + p);
  // 자막: 시작, 끝, 글, 자리. side: 북을 가리지 않게 오른쪽 아래, top: 하늘 쪽, ink: 두루마리 위라 먹빛 글자
  const CAP = [
    [.8, 5.6, '1598년 겨울, 노량 앞바다에서\n조선과 명나라가 함께 싸웠어요.', 'side'], [6.2, 8.9, '이순신 장군님이 총에 맞았어요.', 'side'], [9.1, 13.9, '"싸움이 급하니,\n내가 죽었다는 말을 하지 말라."', 'side'], [15.5, 19.7, '장군님은 세상을 떠났어요.\n하지만 북소리는 계속 울렸어요.', 'side'],
    [21.6, 26.6, '일본군이 물러가고\n일곱 해의 전쟁이 끝났어요.', 'ink'], [27.7, 33.5, '집과 논밭이 많이 망가졌어요.\n사람들은 다시 힘을 모았어요.'], [34.3, 36, '그로부터 일곱 해 뒤', 'top'], [36.2, 41.5, '1605년, 일본에 끌려간 사람들이\n사명대사와 함께 돌아왔어요.'],
    [45.2, 48.8, '오래 기다리던 사람이\n집으로 돌아왔어요.'], [49.8, 54.6, '아이는 밥상에\n숟가락을 하나 더 놓았어요.'], [55.9, 61.4, '함께 지켜 낸 이 평화를\n오래오래 기억해 주세요.']];
  // 북채가 닿는 시각과 문을 두드리는 시각. 소리와 꼭 같아야 한다
  const DRUM = [1, 1.7, 3.6, 4.3, 6.1, 15.4, 16.1, 17.6, 18.3], KNOCK = [42.8, 43.5], since = (l, t) => { let q = -9; for (const h of l) if (h <= t) q = h; return t - q; };
  // 장면: 이름, 보이는 동안, 겹쳐 둔 그림, 반짝이는 물결의 자리(그림 안 %)
  // shot: 총통 [시각, x, y, 너비, 높이]. 바탕 그림 위에 fx 그림의 그 자리만 잘라 쏘는 순간에 띄운다. arrow: 불화살 [시각, 나는 시간, 처음 x, y, 끝 x, y, 솟는 높이], fire: 불난 배의 일렁임 [x, y, 지름]
  const SCENE = [
    { id: 'wide', a: 0, b: 3.4, pics: ['end_battle'], fx: 'end_fx1', lit: [[58, 63], [66, 70], [74, 66], [89, 62], [70, 78]], shot: [[.5, 24, 75.5, 13, 13], [.62, 32.5, 72.5, 10, 11], [.8, 55, 48.5, 7, 9], [2.3, 70, 47.5, 6, 8], [3, 39, 70.5, 8, 10], [3.1, 49, 66.5, 16, 17]], arrow: [[1.3, .8, 22, 47, 84, 45, 20], [1.42, .8, 35, 50, 90, 46, 22], [1.55, .75, 45, 50, 82, 47, 16], [1.9, .8, 24, 46, 88, 44, 24]], fire: [[86, 45, 22]] },
    { id: 'deck', a: 3.4, b: 15, pics: ['end_deck', 'end_deck0'], fx: 'end_fx2', lit: [[62, 75], [71, 78], [89, 66], [90, 74], [47, 68]], shot: [[4.9, 62.5, 63, 7, 10], [5.02, 67.5, 63, 7, 10], [5.4, 75, 61, 13, 17], [10.4, 67.5, 63, 7, 10], [12.6, 75, 61, 13, 17]], arrow: [[3.45, .7, 60, 44, 92, 50, 14], [3.6, .7, 62, 42, 96, 52, 16], [6, .7, 61, 43, 94, 51, 16]], fire: [[89, 52, 20]], more: '<b class="ed-lamp" style="left:6%;top:21%"></b><b class="ed-hush"></b>' },
    { id: 'dawn', a: 15, b: 20, pics: ['end_dawn'], fx: 'end_fx3', lit: [[66, 70], [74, 72], [82, 68], [90, 73], [70, 80]], shot: [[15.9, 34, 63, 12, 13], [16.05, 45.5, 64.5, 11, 13], [16.8, 64, 63, 7, 7], [17.3, 55.5, 65, 11, 13], [18.6, 70, 63, 5, 6], [19.2, 34, 63, 12, 13]], arrow: [[16.4, .8, 50, 36, 88, 58, 18], [16.55, .8, 46, 34, 94, 59, 20], [18, .8, 52, 36, 87, 58, 18], [18.15, .75, 48, 34, 93, 60, 20]], fire: [[90, 58, 13]], more: '<b class="ed-ring" style="left:17.3%;top:36.5%"></b>' },
    { id: 'map', a: 20, b: 27, pics: [] },
    { id: 'village', a: 27, b: 34, pics: ['end_village', 'end_village2'] },
    { id: 'return', a: 34, b: 42, pics: ['end_return', 'end_return2'], lit: [[38, 57], [46, 55], [56, 57], [66, 55], [71, 59], [33, 53]], gull: [[8, 16, 5.5], [30, 9, 4.2], [-14, 22, 4.8]] },
    { id: 'door', a: 42, b: 49, pics: ['end_door0', 'end_door'], more: '<b class="ed-sun"></b>' },
    { id: 'spoon', a: 49, b: 55, pics: ['end_spoon0', 'end_spoon'], more: `<b class="ed-lamp big" style="left:94%;top:7%"></b>${[[37.7, 55], [49.2, 52], [60, 56]].map(([x, y]) => `<span class="ed-steam" style="left:${x}%;top:${y}%"><i></i><i></i><i></i></span>`).join('')}<i class="ed-spark" style="left:37.5%;top:70.5%"></i>` },
    { id: 'peace', a: 55, b: 1e9, pics: ['end_peace'], lit: [[8, 40], [16, 48], [24, 38], [11, 58], [30, 46], [21, 64], [42, 90], [38, 95], [33, 55]], gull: [[2, 10, 3.2], [24, 15, 2.4]] }];
  const STAR4 = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 0C18 12 20 14 32 16 20 18 18 20 16 32 14 20 12 18 0 16 12 14 14 12 16 0Z" fill="#fff"/></svg>';
  const GULL = '<svg viewBox="-24 -16 48 26" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-20 2Q-11-12 0 2 11-12 20 2" stroke="#1a2140" stroke-width="8"/><path d="M-20 2Q-11-12 0 2 11-12 20 2" stroke="#fff" stroke-width="4"/></svg>';
  const SAIL = '<svg class="ed-sail" viewBox="0 0 190 130" preserveAspectRatio="none" aria-hidden="true"><path d="M14 0Q2 65 20 130H178Q160 65 176 0Z" fill="#e6cf9c" stroke="#141b38" stroke-width="1.6"/><path d="M40 0Q30 65 46 130M72 0Q63 65 78 130M104 0Q95 65 110 130M136 0Q127 65 142 130" stroke="#b99a62" fill="none"/><g stroke="#141b38" stroke-width="3.6"><path d="M8 26H172M8 56H170M9 86H171M12 114H174"/></g><path d="M8 26H172M8 56H170M9 86H171M12 114H174" stroke="#a9713c" stroke-width="2.2"/></svg>'.replace(' id="ed-bam"', '');
  // 닫힌 창호지 문: 노을빛 종이에 보따리 멘 사람의 그림자가 비친다. 문짝 둘이 양쪽으로 열린다
  const leaf = x => { const bars = (w, c) => `<path d="${[1, 2, 3, 4, 5].map(i => `M${x + 44 + i * 118.6} 40V700`).join('')}${[1, 2, 3, 4].map(i => `M${x + 40} ${40 + i * 132}H${x + 760}`).join('')}" stroke="${c}" stroke-width="${w}"/>`; return `${bars(24, '#1d1210')}${bars(13, '#8f4e26')}<path d="M${x + 22} 0V900M${x + 778} 0V900M${x} 22H${x + 800}" stroke="#1d1210" stroke-width="58"/><path d="M${x + 22} 0V900M${x + 778} 0V900M${x} 22H${x + 800}" stroke="#7b4120" stroke-width="42"/><path d="M${x + 44} 700h712v210h-712z" fill="#6d381b" stroke="#1d1210" stroke-width="9"/><path d="M${x + 96} 748h608v140h-608z" fill="#83461f" stroke="#1d1210" stroke-width="7"/>`; };
  const paper = x => `<path d="M${x} 0h800v900h-800z" fill="url(#ed-glow)"/>`;
  const GATE = `<svg class="ed-gate" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="ed-glow" gradientUnits="userSpaceOnUse" cx="800" cy="380" r="980"><stop stop-color="#ffdf9c"/><stop offset=".45" stop-color="#f9ab53"/><stop offset="1" stop-color="#a94d1e"/></radialGradient></defs>
      <g class="gl">${paper(0)}</g><g class="gr">${paper(800)}</g>
      <g class="gs" fill="#7a3414" stroke="#7a3414" stroke-linejoin="round" stroke-linecap="round"><path d="M560 640C470 660 430 760 420 900H900C905 770 880 670 800 640Z"/><ellipse cx="452" cy="640" rx="176" ry="150"/><path d="M400 520l-46-66 78 26 34-60 34 66 74-22-44 72z" stroke-width="16"/><ellipse cx="690" cy="400" rx="188" ry="176"/><path d="M850 430q44 14 34 44t-46 20z"/><circle cx="676" cy="196" r="52"/><path d="M640 222h74l10 40h-92z"/><path d="M516 372l-86 74 30 16 84-56z" stroke-width="10"/><g class="ga"><path d="M640 730L940 560" stroke-width="92"/><circle cx="960" cy="540" r="58"/></g></g>
      <g class="gl">${leaf(0)}</g><g class="gr">${leaf(800)}</g></svg>
    <svg class="ed-back" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#120b0a" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"><path d="M-190 420C-190 210-120 130 0 130S190 210 190 420Z" fill="#a9771a"/><ellipse cy="0" rx="196" ry="184" fill="#2c1e1d"/><path d="M0-182C-14-90-14 60 0 150" fill="none" stroke-width="7"/><ellipse cy="196" rx="50" ry="46" fill="#2c1e1d"/><ellipse cy="262" rx="44" ry="42" fill="#2c1e1d"/><ellipse cy="322" rx="36" ry="38" fill="#2c1e1d"/><path d="M0 356l-74 88 52-8 22 40 22-40 52 8z" fill="#a62a1f"/></g></svg>`;
  // 두루마리 지도: 누가 어디서 싸웠는지 적은 이름표를 양옆에 세우고 싸움터까지 선으로 잇는다. 의주의 허준은 싸우지 않고 피란 간 임금 곁을 지켰다
  // [켜지는 차례(가야금 여덟 음에 맞춘 역사 순서), 쪽(-1 왼쪽, 1 오른쪽), 줄, 곳, 해, 바다 싸움인가, 전투 이름이나 위도와 경도, 장수]
  const MARK = [
    [0, 1, 5, '옥포', 1592, 1, 'sea1', 'yi eo na jeongun'], [1, -1, 3, '정암진', 1592, 0, 'land1', 'gwak'], [1, -1, 0, '의주', '임금 곁', 0, [40.2, 124.53], 'heojun'], [2, 1, 6, '한산도', 1592, 1, 'sea2', 'yi gwonjun na jeongun'],
    [3, 1, 3, '부산포', 1592, 1, [35.1, 129.04], 'jeongun gwonjun'], [3, 1, 0, '길주', 1592, 0, [40.96, 129.33], 'munbu'], [4, -1, 4, '진주성', 1592, 0, 'land2', 'simin'], [5, -1, 1, '평양성', 1593, 0, 'land3', 'samyeong'],
    [5, -1, 2, '행주', 1593, 0, 'land4', 'gwon jeonggeol'], [6, 1, 4, '거제', 1594, 0, [35.01, 128.68], 'deok'], [7, -1, 6, '명량', 1597, 1, 'sea3', 'yi na'], [7, -1, 5, '노량', 1598, 1, 'sea4', 'yi na']];
  // 전투 지도의 그림을 그대로 빌려 온다. 두 지도가 함께 있어도 무늬가 엉키지 않게 이름을 바꾸고, 섬 이름은 선 위에 다시 쓴다
  const chart = (x, w) => MARCH.chart().replace(/mr-(waves|green|shore)/g, 'ed-$1').replace(/<text .*?<\/text>/g, '').replace(/<g class="mr-pin".*?<\/g>/s, '').replace(/<circle transform[^>]*>/g, '').replace('class="mr-map" viewBox="0 0 232 232"', `viewBox="${x} 30 ${w} 172"`).replace('<rect width="232" height="232"', '<rect x="-200" y="-50" width="700" height="330"');
  // 화면 크기에 맞춰 지도, 선, 이름표의 자리를 잡는다. 선은 이름표에서 싸움터로 그어진다
  function scroll(box, w, h) {
    const X = w / 100, Y = h / 100, mh = 64.5 * Y, mw = Math.min(40 * X, 90 * Y), mx = (w - mw) / 2, my = 9.6 * Y, k = mh / 172, vx = 119 - mw / k / 2, side = mw / 2 + 1.5 * X, row = mh / 7, q = Math.min(row * .96, (42 * X - side) / 4.9), tall = Math.min(row * .92, q * 1.2), line = Math.max(1.6, .62 * Y), ink = '#1a2140';
    const spot = p => { const [x, y] = MARCH.point(p); return [mx + (x - vx) * k, my + (y - 30) * k]; };
    // low: 울릉도와 독도를 가리지 않게 바깥으로 돌아 내려가는 선
    const ways = MARK.map(([, s, n, , , sea, p]) => { const [a, b] = spot(BATTLES[p]?.at || p), x = w / 2 + s * side, y = my + row * (n + .5), d = a - x, low = s > 0 && n > 2; return { a, b, sea, d: `M${x} ${y}C${x + d * (low ? .16 : .5)} ${y} ${a - d * (low ? .86 : .32)} ${b} ${a} ${b}` }; });
    const path = (o, c, z) => `<path pathLength="1" d="${o.d}" stroke="${c}" stroke-width="${z}"/>`, isle = (p, n, dx, dy) => { const [x, y] = spot(p); return `<circle cx="${x}" cy="${y}" r="${1.05 * Y}" fill="#9fdf80" stroke="${ink}" stroke-width="${.6 * Y}"/><text x="${x + dx * Y}" y="${y + dy * Y}" font-size="${3.2 * Y}" stroke-width="${Y}">${n}</text>`; };
    box.innerHTML = `<div class="ed-chart" style="left:${mx}px;top:${my}px;width:${mw}px;height:${mh}px">${chart(vx, mw / k)}</div>
      <svg class="ed-ways" width="${w}" height="${h}">${ways.map(o => path(o, '#fffbe9', line * 2.3)).join('')}${ways.map(o => path(o, o.sea ? '#1f6fe0' : '#e0452c', line)).join('')}${isle([37.5, 130.87], '울릉도', -1.5, -2.4)}${isle([37.242, 131.866], '독도', -.4, 4.8)}
      ${ways.map(({ a, b }, i) => `<g class="ed-pin"><circle class="r" cx="${a}" cy="${b}" stroke-width="${.8 * Y}"/><circle cx="${a}" cy="${b}" r="${1.15 * Y}" fill="${BATTLES[MARK[i][6]] ? '#ffcf34' : '#fff'}" stroke="${ink}" stroke-width="${.5 * Y}"/></g>`).join('')}</svg>
      ${MARK.map(([, s, n, name, year, sea, , who]) => `<div class="ed-card${sea ? ' sea' : ''}" style="${s < 0 ? 'right' : 'left'}:${w / 2 + side}px;top:${my + row * (n + .5) - tall / 2}px;height:${tall}px;font-size:${q}px"><p>${name}<small>${year}</small></p>${who.split(' ').map(g => `<span><img src="${W}face_${g}.webp" alt="">${CLASH.C.heroes[g].name}</span>`).join('')}</div>`).join('')}`;
    const all = s => [...box.querySelectorAll(s)], paths = all('.ed-ways>path'), pins = all('.ed-pin'), cards = all('.ed-card'); return MARK.map(([beat], i) => ({ at: 21.8 + beat * .33, way: [paths[i], paths[i + MARK.length]], pin: pins[i], card: cards[i], r: Y }));
  }
  const ROLLS = '<div class="ed-paper"><div></div></div><i class="ed-rod"></i><i class="ed-rod"></i>';
  const layer = d => `<div class="ed-l ed-${d.id}">${d.id === 'map' ? ROLLS : `<canvas class="ed-cv"></canvas><div class="ed-im">${d.pics.map(p => `<img src="${W}${p}.webp" alt="" draggable="false">`).join('')}${(d.lit || []).map(([x, y]) => `<i class="ed-lit" style="left:${x}%;top:${y}%">${STAR4}</i>`).join('')}${(d.gull || []).map(g => `<i class="ed-gull" style="width:${g[2]}%">${GULL}</i>`).join('')}${(d.fire || []).map(([x, y, w]) => `<b class="ed-lamp fire" style="left:${x}%;top:${y}%;width:${w}%"></b>`).join('')}${(d.arrow || []).map(() => '<i class="ed-arrow"></i>').join('')}${(d.shot || []).map(([, x, y, w, h]) => `<i class="ed-boom" style="left:${x - w / 2}%;top:${y - h / 2}%;width:${w}%;height:${h}%"><img src="${W}${d.fx}.webp" alt="" style="width:${1e4 / w}%;height:${1e4 / h}%;left:${-(x - w / 2) * 100 / w}%;top:${-(y - h / 2) * 100 / h}%"></i>`).join('')}${d.more || ''}</div>`}${d.id === 'door' ? GATE : ''}</div>`;

  // ---------- 그리기: box 안의 장면을 시각 t의 모습으로
  function stage(view) {
    view.innerHTML = SCENE.map(layer).join('') + SAIL + '<i class="ed-flash"></i>'; view.querySelectorAll('.ed-spark').forEach(e => { e.innerHTML = STAR4; });
    const $ = s => view.querySelector(s), $$ = s => [...view.querySelectorAll(s)], L = Object.fromEntries(SCENE.map(d => { const e = $('.ed-' + d.id); return [d.id, { d, e, im: e.querySelector('.ed-im'), cv: e.querySelector('.ed-cv'), pics: [...e.querySelectorAll('.ed-im>img')], lit: [...e.querySelectorAll('.ed-lit')], gull: [...e.querySelectorAll('.ed-gull')], arrow: [...e.querySelectorAll('.ed-arrow')], shot: [...e.querySelectorAll('.ed-boom')] }]; }));
    const op = (e, v) => { if (!e) return; if (e.tagName === 'IMG') { e.v = v; return; } e.style.opacity = v; e.style.visibility = v > .003 ? 'visible' : 'hidden'; };
    let w = 0, h = 0, bw = 0, bh = 0, marks = []; const fit = () => { w = view.clientWidth || 960; h = view.clientHeight || 540; marks = scroll(roll.firstChild, w, h); bw = Math.max(w, h * 16 / 9); bh = bw * 9 / 16; for (const k in L) if (L[k].im) { L[k].im.style.width = bw + 'px'; L[k].im.style.height = bh + 'px'; } };
    // 그림의 (u, v) 자리를 화면 가운데에 두고 z배로 키운다. 넓은 화면에서는 위아래가 이미 잘리므로 그만큼 덜 키워서, 보이는 높이가 어디서나 비슷하다
    // 바탕 그림은 원본에서 화면 크기로 한 번에 그린다. 층을 만들어 두고 늘이거나 줄이면 선에 계단이 생긴다. 위에 얹는 불꽃, 물결은 같은 자리로 옮긴다
    const look = (k, u, v, z, turn = 0) => {
      const { im, cv, pics } = L[k], q = Math.max(1.02, z * Math.min(1, 16 / 9 * h / w)), W1 = bw * q, H1 = bh * q, a = turn * Math.PI / 180, m = Math.abs(Math.sin(a)) * W1, x = cl(w / 2 - u * W1, w - W1 + m, -m), y = cl(h / 2 - v * H1, h - H1 + m, -m), R = Math.min(2, devicePixelRatio || 1), cw = Math.round(w * R), ch = Math.round(h * R), c = q * R * Math.cos(a), n = q * R * Math.sin(a);
      im.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${q.toFixed(5)}) rotate(${turn.toFixed(4)}deg)`;
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.setTransform(c, n, -n, c, x * R, y * R);
      pics.forEach((p, i) => { const o = p.v ?? (i ? 0 : 1); if (o > .003 && p.naturalWidth) { g.globalAlpha = o; g.drawImage(p.b || p, 0, 0, bw, bh); } });
    };
    // 곧 나올 장면의 그림은 미리 풀어 두고, 지나간 장면의 것은 놓아준다
    const warm = t => { for (const k in L) { const { d, cv, pics, on } = L[k], near = t > d.a - 3 && t < d.b + 1; pics.forEach(p => { if (near && !p.b && !p.w && p.complete && p.naturalWidth && self.createImageBitmap) { p.w = 1; createImageBitmap(p).then(b => { if (p.w) p.b = b; else b.close(); }, () => { }); } else if (!near && p.w) { p.w = 0; p.b?.close(); p.b = null; } }); if (cv && !on && cv.width > 1) cv.width = cv.height = 1; } };
    const sail = $('.ed-sail'), flash = $('.ed-flash'), ring = $('.ed-ring'), hush = $('.ed-hush'), rods = $$('.ed-rod'), roll = $('.ed-paper'), gl = $$('.gl'), gr = $$('.gr'), gate = $('.ed-gate'), back = $('.ed-back'), girl = back.firstElementChild, steam = $$('.ed-steam i'), spark = $('.ed-spark'), lamp = $$('.ed-lamp');
    function draw(t) {
      for (const k in L) { const { d, e } = L[k], v = Math.min(d.a ? sm(t, d.a - .3, d.a + .3) : 1, d.b < 1e8 ? 1 - sm(t, d.b + .3, d.b + .32) : 1); op(e, v); L[k].on = v > .003; } warm(t);   // 뒤 장면이 앞 장면 위로 떠오른다
      const now = k => L[k].on, flick = .8 + .12 * wave(t, 7.3) + .08 * wave(t, 17.1, 1); lamp.forEach(e => { e.style.opacity = flick; });
      for (const k in L) if (now(k)) { L[k].lit.forEach((e, i) => { const s = Math.max(0, wave(t, 1.7 + i % 3 * .4, i * 2.1)) ** 3; e.style.opacity = s * .9; e.style.transform = `translate(-50%,-50%) scale(${(.4 + s * .6).toFixed(3)})`; }); L[k].gull.forEach((e, i) => { const [x, y, s] = L[k].d.gull[i], p = t - (L[k].d.a), X = (x + p * (2.6 + i * .5) + 10) % 120 - 10; e.style.transform = `translate3d(${X / s * 100}%,${(y + wave(p, .9, i * 2) * .8) * 9 / 16 / s * 100 * 1.846}%,0) scaleY(${(.75 + .35 * wave(t, 6 + i, i)).toFixed(3)})`; }); }
      // 노량의 밤 전투: 총통이 불을 뿜고 불화살이 난다. 돛이 눈앞을 다 가린 사이에 장군이 사라지고, 고요해졌다가, 동틀 무렵 북과 함께 다시 밀고 나아간다
      for (const k of ['wide', 'deck', 'dawn']) if (now(k)) {
        const { d, shot, arrow } = L[k]; let kick = Math.exp(-since(DRUM, t) * 8) * .5;
        d.shot.forEach(([a, , , w], i) => { const q = t - a, e = shot[i], on = q > 0 && q < 1.1; op(e, on ? sm(q, 0, .05) * (1 - sm(q, .5, 1.1)) : 0); if (!on) return; const g = 1 - Math.exp(-q * 7); e.style.transform = `translate3d(${(g * 9).toFixed(1)}%,${(-sm(q, .2, 1.1) * 14).toFixed(1)}%,0) scale(${(.55 + g * .55).toFixed(3)})`; kick += Math.exp(-q * 9) * w / 11; });
        d.arrow.forEach(([a, l, x0, y0, x1, y1, h], i) => { const q = (t - a) / l, e = arrow[i], on = q > 0 && q < 1; op(e, on ? Math.min(1, q * 8, (1 - q) * 8) : 0); if (!on) return; const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - h * 4 * q * (1 - q), dx = (x1 - x0) * 16, dy = (y1 - y0 - h * 4 * (1 - 2 * q)) * 9; e.style.transform = `translate3d(${(x / 100 * bw).toFixed(1)}px,${(y / 100 * bh).toFixed(1)}px,0) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`; });
        const shake = kick * .0032, x = shake * wave(t, 71), y = shake * wave(t, 83, 1);
        if (k === 'wide') look(k, .55 - .05 * sm(t, 0, 3.4) + x, .5 + y, 1.12 - .09 * sm(t, 0, 3.4), .3 * wave(t, 1.1));
        else if (k === 'deck') { const calm = 1 - sm(t, 7.7, 9.5); op(L.deck.pics[0], t < 7.75 ? 1 : 0); op(L.deck.pics[1], t >= 7.75 ? 1 : 0); hush.style.opacity = .42 * sm(t, 7.6, 10); look(k, .42 - .04 * sm(t, 3.4, 15) + x, .5 + y, 1.08 + .1 * sm(t, 3.4, 14.5), (.1 + .22 * calm) * wave(t, 1)); }
        else { look(k, .3 + .25 * sm(t, 15.6, 20) + x, .46 + .04 * sm(t, 15.6, 20) + y, 1.34 - .28 * sm(t, 15.4, 19.5), .3 * wave(t, 1.1)); const q = since(DRUM, t), v = cl(q / .5); ring.style.opacity = q < .5 ? 1 - v : 0; ring.style.transform = `translate(-50%,-50%) scale(${.3 + v * 1.1})`; }
      }
      const b = (t - 6.7) / 2.2; sail.style.display = b > 0 && b < 1 ? 'block' : 'none'; if (b > 0 && b < 1) sail.style.transform = `translate3d(${56 - b * 165}%,0,0) skewX(${wave(t, 3) * 1.5}deg)`;
      // 두루마리: 가운데서 양쪽으로 펼쳐지고 열두 곳의 장수들이 역사 순서대로 나타난다
      if (now('map')) {
        const o = sm(t, 20.2, 21.8), wd = Math.max(.5, o * 88); roll.style.clipPath = `inset(0 ${50 - wd / 88 * 50}%)`; rods[0].style.left = 50 - wd / 2 - 1.7 + 'cqw'; rods[1].style.left = 50 + wd / 2 - 1.7 + 'cqw';
        for (const { at, way, pin, card, r } of marks) {   // 이름표가 내려앉고, 선이 그어지고, 싸움터에 불이 켜진다
          const u = t - at, c = cl((u + .22) / .5), y = c < .44 ? -1 + (c / .44) ** 2 : -Math.abs(Math.sin((c - .44) / .56 * Math.PI)) * .12, o = sm(u, 0, .42), f = u - .36, g = pin.firstChild;
          card.style.opacity = cl(c * 5); card.style.transform = `translate3d(0,${(y * 60).toFixed(1)}%,0)`; for (const e of way) { e.style.visibility = o > 0 ? 'visible' : 'hidden'; e.style.strokeDashoffset = 1 - o; }
          pin.style.opacity = cl(f * 9); g.setAttribute('r', r * (1.2 + cl(f * 1.6) * 4)); g.style.opacity = 1 - cl(f * 1.6);
        }
      }
      // 마을: 돌이 손에서 손으로 넘어간다
      if (now('village')) { op(L.village.pics[1], sm(t, 31.1, 31.5)); look('village', .40 + .06 * sm(t, 27, 33.8), .37, 1.34 - .09 * sm(t, 27, 34) + .012 * Math.exp(-cl(t - 31.5, 0, 9) * 6) * (t > 31.5 ? 1 : 0)); }
      // 돌아오는 배: 마중 나온 사람들에서 물러나면 배에 탄 사람들이 보인다
      if (now('return')) { const s = sm(t, 35.4, 38.4); op(L.return.pics[1], sm(t, 38.6, 39)); look('return', .54 - .04 * s, .36 + .14 * s, 1.85 - .78 * s - .03 * sm(t, 38, 42), .22 * wave(t, 1.3)); }
      // 문: 똑, 똑. 아이가 달려오고 문이 열린다. 놀란 얼굴이 웃음으로 바뀐다
      if (now('door')) {
        const n = since(KNOCK, t), hit = n < .5 ? Math.exp(-n * 16) * Math.cos(n * 60) : 0, reach = Math.max(...KNOCK.map(k => 1 - Math.abs(cl((t - k) / (t < k ? .2 : .26), -1, 1)))), o = sm(t, 44.6, 45.15), x = o * 860; gate.style.display = o < 1 ? 'block' : 'none';
        if (o < 1) { gl.forEach(e => e.setAttribute('transform', `translate(${-x + hit * 4} 0)`)); gr.forEach(e => e.setAttribute('transform', `translate(${x + hit * 5} 0)`)); const s = $('.gs'); s.style.opacity = .82 * sm(t, 42, 42.4) * (1 - sm(t, 44.6, 44.85)); s.setAttribute('transform', `translate(${wave(t, 1.6) * 3 - 290} 0)`); $('.ga').setAttribute('transform', `translate(${-60 + 60 * reach} ${30 - 30 * reach})`); }
        const r = cl((t - 43.7) / .65), e = 1 - (1 - r) ** 2; back.style.display = t > 43.6 && t < 45.1 ? 'block' : 'none'; girl.setAttribute('transform', `translate(${1980 - 840 * e} ${610 - Math.abs(Math.sin(r * Math.PI * 3)) * 34 * (1 - r)})`); back.style.opacity = 1 - sm(t, 44.5, 44.75);
        op(L.door.pics[1], sm(t, 46.3, 46.7)); look('door', .5, .5, 1.04 + .07 * sm(t, 45, 49));
      }
      flash.style.opacity = .9 * sm(t, 44.55, 44.85) * (1 - sm(t, 45, 45.8));
      // 밥상: 숟가락을 내려놓은 뒤에는 김과 등잔불만 움직인다
      if (now('spoon')) { op(L.spoon.pics[1], sm(t, 51.1, 51.4)); look('spoon', .48 - .02 * sm(t, 49, 54), .5 + .03 * sm(t, 49, 51.5), 1.06 + .08 * sm(t, 49, 54.5)); steam.forEach((e, i) => { const p = (t * .32 + i * .37) % 1; e.style.opacity = .5 * Math.sin(p * Math.PI); e.style.transform = `translate3d(${wave(t + i, 1.4) * 22}%,${-p * 230}%,0) scale(${.6 + p * .8},${.9 + p * .5})`; }); const s = cl((t - 51.4) / .7), k = Math.sin(s * Math.PI); spark.style.opacity = k; spark.style.transform = `translate(-50%,-50%) rotate(${s * 50}deg) scale(${k})`; }
      // 우리가 지킨 것: 두 사람 곁에서 물러나 마을과 바다가 모두 보인다. 기록 화면 뒤에서도 계속 천천히 움직인다
      if (now('peace')) { const s = sm(t, 55.2, 61.6), f = sm(t, 62, 66); look('peace', .46 + .04 * s, .62 - .14 * s, 1.6 - .57 * s + .02 * f * (1 + wave(t, .16, -1.4)), 0); }
    }
    fit(); return { fit, draw };
  }

  // ---------- 마지막 화면: 이긴 전투와 별, 함께 싸운 장수, 유물 여덟 점
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.7 7.2.8-5.4 4.9 1.5 7.2L12 18l-6.3 3.6 1.5-7.2L1.8 9.5 9 8.7z" fill="#ffc42e" stroke="#1a2140" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  const record = team => `<div class="ed-in"><img class="ed-title" src="${W}title.svg" alt="둥둥 쾅! 임진왜란"><h2 class="kt-out">함께 지켜 낸 일곱 해</h2>
      <p class="ed-sum"><span>이긴 전투 <b>${GROWTH.wins} / ${ROAD.length}</b></span><span aria-label="모은 별 ${GROWTH.record}개">${STAR}<b>${GROWTH.record} / ${GROWTH.all}</b></span></p>
      <div class="ed-row"><figure><div class="ed-team">${team.map(h => `<img src="${W}face_${h}.webp" alt="${CLASH.C.heroes[h].name}" title="${CLASH.C.heroes[h].name}">`).join('')}</div><figcaption>함께 싸운 장수</figcaption></figure><figure><div class="ed-relic">${ROAD.map(id => { const r = RELICS[id], n = GROWTH.metal(id); return `<img class="mt${n}${n || GROWTH.wins === ROAD.length ? '' : ' no'}" src="${W}${r.img}.webp" alt="${r.name}" title="${r.name}">`; }).join('')}</div><figcaption>모은 유물</figcaption></figure></div>
      <div class="ed-go"><button type="button" class="btn" data-e="again">다시 보기</button><button type="button" class="btn on" data-e="map">지도로</button></div></div>`;

  // ---------- 틀기. team: 함께 싸운 장수, done: 지도로 갈 때 할 일
  function play({ team = [], done }) {
    const root = document.querySelector('#cl'), sound = typeof ENDSOUND === 'undefined' ? null : ENDSOUND, box = document.createElement('div'); let t = 0, raf = 0, last = 0, ready = false, over = false, cap = null; const beat = SIXTY();
    box.className = 'ed'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '엔딩');
    box.innerHTML = '<div class="ed-view" aria-hidden="true"></div><i class="ed-shade"></i><p class="ed-cap" aria-live="polite"></p><button type="button" class="btn ed-skip" data-e="skip">건너뛰기</button><div class="ed-end" hidden></div><div class="ed-wait"><p class="kt-out">마지막 이야기를 펼치고 있어요</p></div>';
    const $ = s => box.querySelector(s), end = $('.ed-end'), text = $('.ed-cap'), shade = $('.ed-shade'), skip = $('.ed-skip'); root.inert = true; root.parentElement.append(box); const S = stage($('.ed-view'));
    const show = () => {
      S.draw(t); const q = CAP.find(q => t >= q[0] && t < q[1]); if (q !== cap) { if (q) { text.textContent = q[2]; text.className = 'ed-cap ' + (q[3] || ''); } cap = q; } text.style.opacity = q ? Math.min(sm(t, q[0], q[0] + .4), 1 - sm(t, q[1] - .35, q[1])) : 0; shade.style.opacity = 1 - sm(t, 19.8, 20.3) + sm(t, 26.8, 27.3);
      if (t >= END && !over) { over = true; end.innerHTML = record(team); end.hidden = false; skip.hidden = true; $('[data-e="map"]').focus({ preventScroll: true }); }
    };
    const loop = n => { raf = requestAnimationFrame(loop); if (!beat(n)) return; t += last ? Math.min(.1, (n - last) / 1000) : 0; last = n; show(); sound?.sync(t); }, jump = v => { t = v; last = 0; sound?.stop(.3); sound?.play(v); };
    // 다른 탭에 다녀오면 멈춘 자리부터 이어진다
    const gone = () => { cancelAnimationFrame(raf); raf = 0; if (document.hidden) sound?.stop(.1); else if (ready) { last = 0; sound?.play(t); raf = requestAnimationFrame(loop); } };
    const close = () => { cancelAnimationFrame(raf); ready = false; sound?.stop(.4); document.removeEventListener('keydown', keys, true); document.removeEventListener('visibilitychange', gone); removeEventListener('resize', S.fit); box.remove(); root.inert = false; done?.(); };
    const act = { skip: () => ready && t < END && jump(END), again: () => { end.hidden = true; over = false; skip.hidden = false; skip.focus({ preventScroll: true }); jump(0); }, map: close };
    box.onclick = e => { const b = e.target.closest('[data-e]'); if (b) { SOUND.play('pick'); act[b.dataset.e](); } };
    // 게임의 단축키가 뒤에서 눌리지 않게 막는다. Esc는 건너뛰기, 탭은 이 창 안에서만 돈다
    const keys = e => { if (e.code === 'KeyF') return; e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); act.skip(); } else if (e.key === 'Tab') { const l = [...box.querySelectorAll('button')].filter(b => b.offsetParent), i = l.indexOf(document.activeElement); e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length]?.focus(); } };
    document.addEventListener('keydown', keys, true); document.addEventListener('visibilitychange', gone); addEventListener('resize', S.fit); skip.focus({ preventScroll: true });
    // 그림을 모두 풀어 둔 뒤에 시작한다. 그래야 장면이 바뀔 때 끊기지 않는다. 그림 하나가 늦어도 6초 뒤에는 시작한다
    (async () => { for (const f of ['title.svg', ...ROAD.map(id => RELICS[id].img + '.webp')]) new Image().src = W + f; S.draw(0); await Promise.race([Promise.all([rest(600), sound?.ready?.(), ...[...box.querySelectorAll('.ed-view img')].map(i => i.decode().catch(() => { }))]), rest(6000)]); if (!box.isConnected) return; ready = true; $('.ed-wait').classList.add('off'); setTimeout(() => $('.ed-wait')?.remove(), 700); if (!document.hidden) gone(); })();
    return { box, jump, close, show, get t() { return t; }, set t(v) { t = v; }, stop: () => { cancelAnimationFrame(raf); raf = 0; } };
  }
  return { play, stage, SCENE, CAP, END };
})();
