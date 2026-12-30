// 장수 강화 창: 모은 별로 기본 공격, 스킬, 필살기를 키운다. 싸움 밖에서만 연다. 규칙과 저장은 growth.js, 가지 이름과 설명은 camp.js의 TREE
const TRAIN = (() => {
  const C = CLASH.C, H = CLASH.HERO, G = GROWTH.HERO, W = 'concept/web/', KIND = ['기본 공격', '스킬', '필살기'], INK = '#1a2140', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const STAR = '<svg class="tn-star" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffc42e" stroke="#1a2140" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 20l6-1 3-7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const LOCK = '<svg class="tn-lock" viewBox="0 0 40 42" aria-hidden="true"><path d="M10 20V13C10-2 30-2 30 13V20" stroke="#1a2140" fill="none" stroke-width="9"/><path d="M10 20V13C10-2 30-2 30 13V20" stroke="#deeeff" fill="none" stroke-width="3"/><rect x="4" y="16" width="32" height="23" rx="6" fill="#ffc42e" stroke="#1a2140" stroke-width="3.5"/><path d="M18 29a4 4 0 1 1 4 0l1 5h-6Z" fill="#1a2140"/></svg>';
  const NEXT = '<svg class="tn-next" viewBox="0 0 38 42" aria-hidden="true"><path d="M4 14H18V5Q18 1 21 4L36 20Q37 21 35 23L21 38Q18 41 18 37V28H4Q2 28 2 26V16Q2 14 4 14Z" fill="#ffc42e" stroke="#162041" stroke-width="3.5" stroke-linejoin="round"/><path d="M6 18H22V10L30 19" fill="none" stroke="#fffbe7" stroke-width="2"/></svg>';
  const UP = '<svg class="tn-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 10h-5v9H8v-9H3z" fill="#5fe06c" stroke="#1a2140" stroke-width="2.6" stroke-linejoin="round"/></svg>', TICK = '<svg class="tn-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11" fill="none" stroke="#1a2140" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13l5 5 9-11" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const body = (h, lv) => REWARD.body?.(h, lv) || `${W}face_${h}.webp`, NUM = ['', '한', '두', '세', '네', '다섯'];

  // ---------- 기술 그림: 게임 속 모형에 작은 그림을 겹친다. 칸은 100×84
  const pics = {}, fig = (m, x, y, w, more = '') => { if (!(m in pics)) try { pics[m] = STAGE3D.dead ? '' : STAGE3D.snap(m, true)?.toDataURL() || ''; } catch { pics[m] = ''; } return pics[m] ? `<image href="${pics[m]}" x="${x}" y="${y}" width="${w}" height="${84 - y}" preserveAspectRatio="xMidYMax meet"${more}/>` : ''; };
  const at = (x, y, r, k, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`, P = (d, f, w = 3.5, c = INK) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, O = (x, y, r, f, w = 3.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
  const SLASH = P('M6 58Q50 88 96 26Q66 100 6 58Z', '#fff', 2.5, '#2b7fd0'), CROSS = P('M-6-18H6V-6H18V6H6V18H-6V6H-18V-6H-6Z', '#5fe06c'), arrow = f => P('M-30 0H18', 'none', 8) + P('M-30 0H18', 'none', 3.5, '#d99a4e') + P('M16-9L34 0L16 9Z', f) + P('M-36-9L-24 0L-36 9L-28 9L-18 0L-28-9Z', '#ff6a55', 2.5), FIRE = P('M-48 0Q-40-11-26-7Q-32 0-26 7Q-40 11-48 0Z', '#ffc42e', 2.5) + arrow('#e8eefc');
  const wave = (y, f) => P(`M-6 ${y}Q8 ${y - 34} 30 ${y - 26}Q46 ${y - 16} 34 ${y - 6}Q50 ${y - 2} 56 ${y - 18}Q72 ${y - 40} 90 ${y - 26}Q104 ${y - 14} 92 ${y - 4}L108 ${y + 2}V100H-6Z`, f), SWIRL = c => `<g transform="translate(50 46) scale(1 .62)">${P('M0 0C8-10 20 4 8 14C-10 26-28 6-18-12C-4-36 34-26 34 4C34 36-10 46-32 26', 'none', 15)}${P('M0 0C8-10 20 4 8 14C-10 26-28 6-18-12C-4-36 34-26 34 4C34 36-10 46-32 26', 'none', 8, c)}</g>`;
  const MACE = P('M0 6V40', 'none', 11) + P('M0 6V40', 'none', 5, '#b5652e') + P('M-14-20L0-28L14-20L20-4L12 12H-12L-20-4Z', '#aebad0') + P('M-7-14L0-18', 'none', 4, '#fff'), DASH = P('M4 24H34M0 42H26M6 60H36', 'none', 5, '#fff'), BOOM = P('M50 10L58 28L78 18L72 38L94 44L74 54L84 74L62 66L50 82L40 66L18 74L26 54L6 44L28 38L22 18L42 28Z', '#ffc42e');
  const SHIELD = P('M50 8Q66 18 82 16Q84 58 50 78Q16 58 18 16Q34 18 50 8Z', '#3f8cff') + P('M50 18Q62 25 73 24Q73 52 50 67Q27 52 27 24Q38 25 50 18Z', '#ffc42e', 2.5) + O(40, 38, 5, '#fff', 3) + O(60, 38, 5, '#fff', 3) + P('M38 52Q50 60 62 52', 'none', 4), HAMMER = P('M0-6V34', 'none', 11) + P('M0-6V34', 'none', 5, '#b5652e') + P('M-20-22H20V-4H-20Z', '#c9d3e6');
  const ICE = P('M50 6L64 26L58 76H42L36 26Z', '#d8f6ff') + P('M24 30L34 44L32 76H16L12 46Z', '#9fe4ff') + P('M76 30L88 46L84 76H68L66 44Z', '#9fe4ff') + P('M50 14L45 34', 'none', 3, '#fff'), BEADS = [[22, 60, 14], [50, 48, 17], [80, 32, 14]].map(([x, y, r]) => O(x, y, r, '#b5652e') + `<circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.26}" fill="#ffd9a8"/>`).join('');
  const POT = P('M20 34H80Q82 76 50 76Q18 76 20 34Z', '#566084') + P('M14 28H86V38H14Z', '#8a94b4') + P('M30 20Q24 14 30 6M50 20Q44 12 50 4M70 20Q64 14 70 6', 'none', 5, '#fff'), AIM = O(50, 42, 32, '#fff') + O(50, 42, 21, '#ff6a55') + O(50, 42, 10, '#fff'), BOOK = P('M8 22Q30 10 50 22Q70 10 92 22V70Q70 58 50 70Q30 58 8 70Z', '#fff6e2') + P('M50 22V70M18 32Q30 26 40 32M18 44Q30 38 40 44M60 32Q72 26 82 32M60 44Q72 38 82 44', 'none', 3, '#a55e33') + at(78, 20, 0, .6, CROSS);
  const NEEDLE = P('M-34 0H20', 'none', 7) + P('M-34 0H20', 'none', 3, '#fff') + P('M-34-6H-16V6H-34Z', '#ffc42e', 2.5) , SACK = [-14, 0, 14].map(r => at(50, 46, r - 70, 1.1, arrow('#e8eefc'))).join('') + P('M36 44H64V58H36Z', '#ff6a55'), many = (s, l) => l.map(q => at(...q, s)).join('');
  const three = (m, more) => fig(m, -4, 12, 48, more) + fig(m, 56, 12, 48, more) + fig(m, 18, 14, 64, more);
  const ART = {
    yi: [SLASH, () => three('panok'), () => fig('geobuk', 2, 4, 96)], eo: [SLASH, () => wave(50, '#7ddcf8') + wave(70, '#2a8fe8'), () => SWIRL('#7ddcf8')], na: [at(78, 24, 0, .9, CROSS), () => fig('panok', 0, 8, 84) + at(78, 30, 28, .95, HAMMER), () => fig('panok', -4, 6, 52) + fig('geobuk', 30, 16, 72)],
    gwak: [SLASH, h => DASH + fig('gwakA', 22, 6, 74), () => three('gwakA')], gwon: [at(66, 24, -24, .75, FIRE), () => fig('fence', 2, 10, 96), () => many(FIRE, [[34, 28, 50, .66], [70, 26, 50, .66], [52, 60, 50, .66], [88, 58, 50, .66]])], samyeong: [SLASH, () => BEADS, () => ICE],
    jeongun: [SLASH, () => DASH + at(14, 2, 0, .9, SHIELD), () => fig('cannon', 2, 6, 80) + at(86, 26, 0, .32, `<g transform="translate(-50 -44)">${BOOM}</g>`)], gwonjun: [at(66, 24, -24, .75, arrow('#e8eefc')), () => AIM + at(40, 50, -32, .85, arrow('#e8eefc')), () => many(arrow('#e8eefc'), [[50, 20, 0, 1], [50, 43, 0, 1], [50, 66, 0, 1]])], jeonggeol: [at(66, 24, -24, .75, arrow('#e8eefc')), () => SACK, () => fig('panok', -6, 6, 62) + fig('panok', 36, 14, 68)],
    simin: [SLASH, () => POT, () => fig('@keep2', 6, 2, 88)], deok: [at(76, 60, 0, .42, `<g transform="translate(-50 -44)">${BOOM}</g>`), () => BOOM + at(50, 40, 24, .95, MACE), () => SWIRL('#ffc42e') + at(30, 36, -30, .72, MACE) + at(70, 36, 30, .72, MACE)], munbu: [SLASH, () => fig('stele', 10, 2, 80), () => three('uibyeong')],
    heojun: [at(78, 24, 0, .9, CROSS), () => many(NEEDLE, [[44, 22, 24, 1], [54, 44, 24, 1], [44, 64, 24, 1]]), () => BOOK]
  };
  const art = (h, i, lv) => { const a = ART[h]?.[i]; return `<div class="tn-art a${i}" aria-hidden="true"><svg viewBox="0 0 100 84" preserveAspectRatio="xMidYMid slice">${i ? '' : `<image href="${body(h, lv)}" y="3" width="100" height="94" preserveAspectRatio="xMidYMin slice"/>`}${typeof a === 'function' ? a(h) : a || ''}</svg></div>`; };

  const GLINT = [[4, 44, 1], [30, 70, .7], [52, 52, 1.1], [62, 10, 1.1], [92, 60, 1], [90, 12, 1.3], [70, 74, 1.2]].map(([x, y, k]) => `<i style="left:${x}%;top:${y}%;--k:${k}"></i>`).join('');

  // 강화 창을 열고 만난 장수만 문장과 함께 보여 준다.
  function open(box, h, done) {
    const all = ['sea1', 'land1'].map(s => GROWTH.roster(s)), mine = all.flat().filter(r => r.open).map(r => r.h); if (!h || !mine.includes(h)) h = mine.find(x => G.ready(x)) || mine[0]; let timer = 0, note = 0, seen = 0, next = 0;   // seen: 영상이 나오는 칸, next: 모습이 바뀐 뒤 영상을 틀 칸
    box.innerHTML = `<div class="tn" role="dialog" aria-label="장수 강화"><div class="tn-in kt-panel">
      <div class="tn-top"><span class="kt-stars tn-free">${STAR}남은 별 <b></b></span><h3 class="kt-ribbon">장수 강화</h3><button type="button" class="btn on tn-x">닫기</button></div>
      <div class="tn-l"><div class="tn-look"><p class="tn-say"></p><div class="tn-stage"></div>
        <div class="tn-show"><p class="tn-cap" aria-live="polite"></p><div class="dm-screen"></div><div class="tn-lv" role="group" aria-label="볼 단계 고르기">${[1, 2, 3].map(k => `<button type="button" class="btn" data-lv="${k}">${k}단계</button>`).join('')}<button type="button" class="btn blue tn-still" aria-label="모습 보기">모습<span>보기</span></button></div></div></div><div class="tn-back"><p>싸움에서 이기면 별을 모아요. <br>강화에 쓴 별은 돌려받아요.</p><button type="button" class="btn tn-undo"></button></div></div>
      <div class="tn-r">${[0, 1, 2].map(i => `<div class="tn-row"><div class="tn-pic"></div><div class="tn-txt"></div><button type="button" class="btn tn-buy" data-i="${i}"></button></div>`).join('')}</div>
      <div class="tn-who" role="group" aria-label="장수 바꾸기">${all.map((l, k) => `<div class="${k ? 'land' : 'sea'}" role="group" aria-label="${k ? '육지' : '바다'} 장수" style="flex:${l.length}">${l.map(r => { const n = C.heroes[r.h].name; return r.open ? `<button type="button" data-g="${r.h}" title="${n}"><img src="${W}face_${r.h}.webp" alt="${n}">${TIER.mark(r.h)}${UP}</button>` : `<button type="button" class="shut" data-g="${r.h}" aria-disabled="true" aria-label="${n}, 아직 뽑지 않은 장수" title="${n}"><img src="${W}face_${r.h}.webp" alt=""></button>`; }).join('')}</div>`).join('')}</div>
      <p class="tn-msg" role="status"></p></div></div>`; box.hidden = false;
    const root = box.querySelector('.tn'), $ = q => root.querySelector(q), $$ = q => [...root.querySelectorAll(q)], put = (e, s) => { if (e._s !== s) { e._s = s; e.innerHTML = s; } };
    const tell = s => { const m = $('.tn-msg'); m.textContent = s; m.classList.add('on'); clearTimeout(note); note = setTimeout(() => m.classList.remove('on'), 2200); }, again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
    const stand = (lv, cls, img) => `<div class="tn-stand f${lv} ${cls}"><i></i>${img || `<img src="${body(h, lv)}" alt="${C.heroes[h].name} ${lv}단계 모습">`}</div>`;

    // 왼쪽: 지금 모습과 다음 모습. 다 크면 하나만 크게
    function stage() {
      still(); const L = G.lv(h), f = H.form(L), left = (f < 2 ? 2 : 5) - H.ups(L), n = TIER.name(h) + ' ' + C.heroes[h].name, end = f > 2; $('.tn-look').classList.toggle('one', end); $('.tn-look').classList.remove('evo');
      put($('.tn-say'), end ? `<span>${n}, <b>다 큰 모습</b>이에요!</span>` : `<span>${n},</span> <span>${NUM[left]} 번 더 키우면 <b>${f + 1}단계 모습</b>!</span>`);
      put($('.tn-stage'), end ? stand(3, 'now') + `<em class="nx">3단계 모습</em><div class="tn-glint" aria-hidden="true">${GLINT}</div>` : stand(f, 'now') + NEXT + stand(f + 1, 'next') + `<em>지금 ${f}단계</em><em class="nx">다음 ${f + 1}단계</em><div class="tn-glint" aria-hidden="true">${GLINT}</div>`);
    }
    // 모습이 바뀌는 순간: 지금 모습이 통통 튀다가 새 모습으로 바뀐다
    function evolve(from, to) {
      still(); $('.tn-look').classList.add('one', 'evo'); put($('.tn-say'), `<span><b>${to}단계 모습</b>이 됐어요!</span>`); put($('.tn-stage'), stand(to, 'now', `<img class="old" src="${body(h, from)}" alt=""><img class="new" src="${body(h, to)}" alt="${C.heroes[h].name} ${to}단계 모습">`) + `<div class="tn-glint" aria-hidden="true">${GLINT}</div>`); timer = setTimeout(after, 2100);
    }
    // 영상과 소리를 멈추고 모습 그림으로 돌아간다
    function still() { clearTimeout(timer); DEMO.stop(); seen = 0; $('.tn-look').classList.remove('film'); $('.dm-screen').textContent = ''; mark(); }
    const mark = () => $$('.tn-row').forEach((row, i) => { const on = !!i && i === seen; row.classList.toggle('see', on); row.querySelector('.tn-film')?.setAttribute('aria-pressed', on); });
    // 왼쪽 칸에서 i번째 기술의 영상을 튼다. 단계를 안 정하면 지금 단계부터 보여 준다
    function film(i, k) {
      const s = i && DEMO.films(h).find(a => a.slot === i); if (!s?.first) return stage();
      const clip = s.clips.find(c => c.level === k) || s.first; let now; clearTimeout(timer); seen = i; mark(); $('.tn-look').classList.remove('one', 'evo'); $('.tn-look').classList.add('film');
      put($('.tn-cap'), `<b>${s.name} ${clip.level}단계</b><span${clip.hint ? ' class="up"' : ''}>${clip.hint || clip.text}</span>`);
      for (const b of $$('[data-lv]')) { const l = +b.dataset.lv, on = l === clip.level; b.hidden = !s.clips.some(c => c.level === l); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = () => film(i, l); if (on) now = b; }
      DEMO.roll($('.dm-screen'), s, clip, now);
    }
    const after = () => { stage(); if (next) film(next); };
    // 글과 단추만 다시 쓴다. 그림은 그대로 두어 깜빡이지 않는다
    function fresh() {
      const L = G.lv(h), T = CAMP.TREE[h], free = G.free, used = H.spent(L); $('.tn-free b').textContent = free;
      $$('.tn-row').forEach((row, i) => {
        const lv = L[i], c = G.cost(h, i), ok = G.can(h, i), lack = c - free, b = row.querySelector('.tn-buy'), name = T[i][0], what = lv ? '키우기' : '해방'; row.classList.toggle('shut', !lv);
        put(row.querySelector('.tn-txt'), `<div class="tn-t"><small>${KIND[i]}</small><h4>${name}</h4><span class="tn-dots" role="img" aria-label="${lv ? `${lv}단계` : '잠김'}">${lv ? '' : LOCK}${[1, 2, 3].map(k => `<i${k <= lv ? ' class="on"' : ''}></i>`).join('')}</span></div>${lv ? `<p><u>지금</u>${T[i][lv]}</p>` : ''}${lv < 3 ? `<p class="nx"><u>${lv ? `${lv + 1}단계` : '해방'}</u>${T[i][lv + 1]}</p>` : ''}`);
        b.className = `btn tn-buy${!c ? ' full' : ok ? lv ? ' green' : ' on' : ' lack'}`; ok ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-label', !c ? `${name}, 다 키웠어요` : ok ? `${name} ${what}, 별 ${c}개` : `${name} ${what}, 별 ${lack}개 모자라요`);
        put(b, !c ? `${TICK}<span>다 키웠어요</span>` : ok ? `<span class="pr">${STAR}${c}</span><span>${what}</span>` : `<span class="pr">${STAR}${c} ${what}</span><b>별 ${lack}개 모자라요</b>`);
      });
      const u = $('.tn-undo'); put(u, `별 돌려받기${used ? `<span class="pr">${STAR}${used}</span>` : ''}`); used ? u.removeAttribute('aria-disabled') : u.setAttribute('aria-disabled', 'true'); u.setAttribute('aria-label', used ? `별 돌려받기, 이 장수에게 쓴 별 ${used}개를 모두 돌려받아요` : '별 돌려받기, 아직 쓴 별이 없어요');
      for (const b of $$('[data-g]')) { const g = b.dataset.g; b.classList.toggle('can', !b.classList.contains('shut') && G.ready(g)); b.setAttribute('aria-pressed', g === h); }
    }
    // 장수를 바꾸면 스킬 그림과 영상 단추도 함께 바꾼다.
    function pick(x) {
      h = x; const f = H.form(G.lv(h)), l = DEMO.films(h);
      $$('.tn-pic').forEach((e, i) => put(e, art(h, i, f) + (l.some(s => s.slot === i && s.first) ? `<button type="button" class="dm-link tn-film" data-film="${i}" aria-label="${CAMP.TREE[h][i][0]} 스킬 보기"><span aria-hidden="true">▶<u>스킬</u>보기</span></button>` : ''))); stage(); fresh();
    }
    // 메뉴로 다른 화면에 가서 창이 가려지거나 지워져도 영상과 소리를 멈춘다
    const away = new ResizeObserver(() => { if (seen && !$('.tn-look').offsetWidth) stage(); }); away.observe($('.tn-look'));
    const close = () => { away.disconnect(); still(); clearTimeout(note); SOUND.play('close'); root.remove(); box.hidden = true; done?.(); };

    $('.tn-x').onclick = close; root.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    $('.tn-r').addEventListener('click', e => { const b = e.target.closest('.tn-film'); if (b) film(+b.dataset.film); });
    $('.tn-still').onclick = () => { const b = $(`[data-film="${seen}"]`); stage(); b?.focus({ preventScroll: true }); };
    for (const b of $$('[data-g]')) b.onclick = () => { if (b.classList.contains('shut')) { SOUND.play('no'); tell(`아직 뽑지 않은 장수예요. 싸우기 전에 별 ${GROWTH.PULL}개로 뽑아요.`); return; } if (b.dataset.g !== h) { SOUND.play('pick'); pick(b.dataset.g); } };
    $$('.tn-buy').forEach((b, i) => b.onclick = () => {
      const was = H.form(G.lv(h)), l = G.lv(h)[i], c = G.cost(h, i); if (!G.up(h, i)) { SOUND.play('no'); if (c) tell(`별이 ${c - G.free}개 모자라요. 싸움에서 이기면 별을 모아요.`); return; }
      const now = H.form(G.lv(h)), row = b.closest('.tn-row'), more = now > was; more ? SOUND.play('evolve', { lv: now }) : l ? SOUND.play('learn', { lv: l + 1 }) : SOUND.play('unit_up', { lv: 3 });
      fresh(); again(row, 'pop'); again($('.tn-free'), 'pop'); tell(`${CAMP.TREE[h][i][0]}, ${l ? `${l + 1}단계가 됐어요!` : '이제 쓸 수 있어요!'}`);
      // 모습이 바뀔 때는 그 연출을 다 보여 준 다음에 영상으로 넘어간다
      if (more) { next = i; if (calm.matches) { stage(); timer = setTimeout(after, 2100); } else evolve(was, now); put($('.tn-pic'), art(h, 0, now)); } else if ($('.tn-look').classList.contains('evo')) next = i || next; else film(i);
    });
    $('.tn-undo').onclick = () => { if (!H.spent(G.lv(h))) { SOUND.play('no'); tell('이 장수에게는 아직 쓴 별이 없어요.'); return; } const n = G.undo(h); SOUND.play('pick'); pick(h); again($('.tn-free'), 'pop'); tell(`별 ${n}개를 돌려받았어요.`); };
    pick(h); ($$('.tn-buy').find(b => !b.hasAttribute('aria-disabled')) || $('.tn-x')).focus({ preventScroll: true });
  }
  return { open };
})();
