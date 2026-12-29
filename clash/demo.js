// 장수 스킬 영상. 도감의 기술 설명과 녹화할 때 적어 둔 소리 시각을 함께 쓴다.
const DEMO = (() => {
  const root = document.querySelector('#cl'), calm = matchMedia('(prefers-reduced-motion: reduce)'), C = CLASH.C;
  let box, back, video, frame, voices = [];
  // 녹화가 끝나 표에 오른 영상만 열 수 있다.
  const has = id => Object.prototype.hasOwnProperty.call(DEMOS, id);
  // 강화한 단계의 영상이 아직 없으면 첫 단계부터 보여 준다.
  function films(h) {
    return CAMP.skills(h).map(s => {
      const lv = s.levels ? GROWTH.HERO.lv(h)[s.slot] : 1;
      const clips = (s.levels || [s.text]).map((text, i) => ({
        id: i ? s.id + '_' + (i + 1) : s.id, level: i + 1, text,
        hint: !s.levels ? s.hint : i + 1 <= lv ? '' : !i ? '별로 열어야 써요' : '강화하면 이렇게 돼요'
      })).filter(c => has(c.id));
      return { ...s, clips, first: clips.find(c => c.level === lv) || clips[0] };
    });
  }
  // 순서는 스킬부터 0, 1, 2다. 무대에서는 처음으로 볼 수 있는 영상을 고른다.
  function find(list, key) {
    return key == null ? list.find(s => s.first) : typeof key === 'number' ? list[key] : list.find(s => s.id === key || s.clips.some(c => c.id === key));
  }
  // 네 화면의 단추는 재생 표시를 공유하고 도감에서만 첫 그림을 읽는다.
  function button(h, key, cls) {
    const s = find(films(h), key);
    if (!s?.first) return '';
    const pic = cls === 'cp-film' ? `<img loading="lazy" src="clash/demo/${s.first.id}.webp" width="384" height="216" alt="">` : '';
    return `<button type="button" class="dm-link ${cls}" data-demo="${s.id}" data-owner="${h}" aria-label="${(C.heroes[h] || C.foes[h]).name} ${s.name} 영상 보기">${pic}<span aria-hidden="true">▶${cls === 'pk-film' ? ' 스킬 보기' : ''}</span></button>`;
  }
  // 원래 화면의 단추를 기억해 두고 닫은 뒤 그 자리로 돌아간다.
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-demo]');
    if (b) open(b.dataset.owner, b.dataset.demo, { back: b });
  });
  // 이 영상에서 시작한 소리만 끊는다.
  function hush() {
    cancelAnimationFrame(frame);
    voices.forEach(SOUND.stop);
    voices = [];
  }
  // 닫거나 다른 영상으로 옮기면 내려받기도 멈춘다.
  function release() {
    hush();
    if (!video) return;
    video.onplaying = video.onerror = video.onpause = null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video = null;
  }
  // 영상 시계를 따라 첫 바퀴만 소리를 낸다. 멈췄다가 이어질 때는 지나간 소리를 반복하지 않는다.
  function play(v, sounds, auto) {
    let i = 0, last = 0, done = false;
    const start = box.querySelector('.dm-start'), again = box.querySelector('.dm-again');
    // 시간이 처음으로 돌아가면 남은 소리도 끊는다.
    function sync() {
      const t = v.currentTime;
      if (t < last) { done = true; hush(); return; }
      last = t;
      while (i < sounds.length && sounds[i][0] <= t) {
        const [, name, args] = sounds[i++], voice = SOUND.on && SOUND.play(name, args);
        if (voice) { voices.push(voice); SOUND.duck(.3); }
      }
      frame = requestAnimationFrame(sync);
    }
    v.onplaying = () => {
      if (document.activeElement === start) again.focus({ preventScroll: true });
      start.hidden = true;
      cancelAnimationFrame(frame);
      if (!done) sync();
    };
    v.onpause = () => { hush(); start.hidden = false; };
    // 사파리에서 자동 재생을 거절하면 같은 자리에서 직접 시작할 수 있다.
    function run() {
      v.play().catch(() => { if (v === video && !v.error) start.hidden = false; });
    }
    start.onclick = run;
    // 다시 보기에서는 이미 읽은 영상을 되감아 소리도 처음부터 낸다.
    again.onclick = () => {
      hush();
      i = last = v.currentTime = 0;
      done = false;
      run();
      if (!v.paused) sync();
    };
    if (auto) run();
  }
  // 기술을 바꾸면 강화 단계도 그 기술의 현재 단계로 맞춘다.
  function show(s, clip = s.first) {
    const levels = box.querySelector('.dm-levels');
    levels.hidden = !s.levels;
    levels.innerHTML = !s.levels ? '' : s.clips.map(c => `<button type="button" class="btn" data-level="${c.level}">${c.level}단계</button>`).join('');
    for (const b of levels.children) b.onclick = () => load(s, s.clips.find(c => c.level === +b.dataset.level));
    load(s, clip);
  }
  // 영상 주소와 설명은 선택한 단계의 것으로 함께 바꾼다.
  function load(s, clip) {
    release();
    for (const b of box.querySelectorAll('[data-film],[data-level]')) {
      const on = b.dataset.film === s.id || +b.dataset.level === clip.level;
      b.setAttribute('aria-pressed', on);
      b.classList.toggle('on', on);
    }
    box.querySelector('.dm-skill').innerHTML = `<h3>${s.name}</h3><p>${clip.text}</p>${clip.hint ? `<strong>${clip.hint}</strong>` : ''}`;
    const screen = box.querySelector('.dm-screen'), url = 'clash/demo/' + clip.id, auto = !calm.matches;
    screen.innerHTML = `<video muted playsinline loop ${auto ? 'autoplay' : ''} preload="none" poster="${url}.webp" aria-label="${s.name}"></video>
      <button type="button" class="btn on dm-start" ${auto ? 'hidden' : ''}>▶ 재생</button>`;
    const v = video = screen.querySelector('video');
    v.muted = true;
    v.onerror = () => {
      release();
      screen.innerHTML = '<p role="alert">영상을 불러오지 못했어요</p>';
      box.querySelector('.dm-again').onclick = () => load(s, clip);
    };
    v.src = url + '.mp4';
    play(v, DEMOS[clip.id].s, auto);
  }
  // 창 안에서만 초점을 옮기고 뒤 화면의 단축키를 막는다.
  function keys(e) {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') {
      const all = box.querySelectorAll('button:not([hidden])'), first = all[0], last = all[all.length - 1];
      if (!box.contains(e.target) || e.target === (e.shiftKey ? first : last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    }
  }
  // 게임 틀 안에 띄워 세로로 든 폰에서도 도감과 함께 돌아간다.
  function open(h, key, opt = {}) {
    const list = films(h), s = find(list, key);
    if (!s?.first) return;
    if (box) close();
    back = opt.back || document.activeElement;
    window.__clash?.hold(1);
    root.inert = true;
    box = document.createElement('div');
    box.className = 'dm';
    box.innerHTML = `<div class="kt-panel dm-panel" role="dialog" aria-modal="true" aria-label="장수 스킬 영상">
      <div class="dm-top"><div class="rw-sash"><i></i><i></i><h2 class="kt-ribbon">스킬 영상</h2></div>
        <div class="dm-tabs" role="group" aria-label="기술 고르기">${list.filter(a => a.first).map(a => `<button type="button" class="btn" data-film="${a.id}">${a.kind}</button>`).join('')}</div>
        <button type="button" class="btn dm-x" aria-label="영상 닫기">×</button></div>
      <div class="dm-screen"></div><div class="kt-in dm-info">
        <div class="dm-face"><img src="concept/web/face_${h}.webp" alt=""><div>${(C.heroes[h] || C.foes[h]).name}<small>${TIER.mark(h)}${TIER.name(h)}</small></div></div>
        <div class="dm-skill" aria-live="polite"></div><div class="dm-levels" role="group" aria-label="강화 단계"></div>
        <button type="button" class="btn blue dm-again">↻ 다시 보기</button>
      </div></div>`;
    root.parentElement.append(box);
    document.addEventListener('keydown', keys, true);
    box.onclick = e => { if (e.target === box) close(); };
    const x = box.querySelector('.dm-x');
    x.onclick = close;
    for (const b of box.querySelectorAll('[data-film]')) b.onclick = () => show(find(list, b.dataset.film));
    show(s, key === s.id ? s.first : s.clips.find(c => c.id === key));
    x.focus({ preventScroll: true });
  }
  // 싸움과 원래 화면의 입력을 되살린다.
  function close() {
    document.removeEventListener('keydown', keys, true);
    release();
    box.remove();
    box = null;
    root.inert = false;
    window.__clash?.hold(0);
    back?.focus({ preventScroll: true });
    back = null;
  }
  return { open, has, button };
})();
