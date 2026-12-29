// 게임이 창을 가득 채운다. 폰(html.wide-play)은 화면 전체를 쓰고 세로로 들면 게임을 90도 돌려 보여 준다. 컴퓨터(html.wide-play.desk)는 첫 화면을 채우고, 아래로 밀면 소개 글이 나온다. 모양은 clash.css에 있다.
// ui.js보다 먼저 붙인다. 그래야 화면이 바뀔 때 크기를 먼저 잡고, 그 크기에 맞춰 ui.js가 캔버스를 다시 만든다.
(() => {
  const html = document.documentElement, root = document.querySelector('#cl'), clw = root.closest('.clw'), camp = root.querySelector('#camp');
  const coarse = matchMedia('(pointer: coarse)'), tall = matchMedia('(orientation: portrait)'), game = () => window.__clash, slide = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  let phone = false, play = true, menu = false, tried = false, told = false, held = 0, noteTimer = 0;
  const el = (cls, inner, parent, tag = 'button') => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; e.className = cls; e.innerHTML = inner; parent.append(e); return e; };
  const pic = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#1a2140" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const open = el('wd-open', pic('<path stroke-width="3.4" d="M4.5 6h15M4.5 12h15M4.5 18h15"/>'), root); open.setAttribute('aria-label', '메뉴 열기');
  // 자동사냥과 소리는 메뉴를 열지 않고도 누른다. 누르면 하는 일은 ui.js에 있다
  el('wd-quick', `<button type="button" class="wd-auto" aria-pressed="false" title="자동사냥: 병사도 강화도 알아서 해요 (A 키)">${pic('<path d="M4 12a8 8 0 0 1 13.6-5.7L20 8.6M20 4v4.6h-4.6M20 12a8 8 0 0 1-13.6 5.7L4 15.4M4 20v-4.6h4.6"/>')}<span>자동</span><kbd>A</kbd></button><button type="button" class="wd-snd">${pic('<path d="M3.5 9v6h4l5 4.5v-15l-5 4.5Z" fill="#ffc42e"/><path class="on" d="M16 9a4.5 4.5 0 0 1 0 6M18.6 6.2a8.5 8.5 0 0 1 0 11.6"/><path class="no" stroke="#e0382e" stroke-width="3" d="m16 9 5.5 6m0-6L16 15"/>')}</button>`, root, 'div');
  // 전체 화면: 싸움 화면의 작은 단추, 첫 화면 구석, 메뉴, F 키. 안 되는 곳(iPhone, iframe 안)에서는 단추를 숨긴다
  const FULL = pic('<path class="in" stroke-width="3" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path class="out" stroke-width="3" d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>'), can = document.fullscreenEnabled, full = () => !!document.fullscreenElement;
  if (can) { const q = root.querySelector('.wd-quick'), b = document.createElement('button'); b.type = 'button'; b.className = 'wd-full'; b.innerHTML = FULL; q.prepend(b); el('wd-full wd-corner', FULL + '<span>전체 화면</span>', root); el('btn wd-full wd-item', '전체 화면', clw.querySelector('.tool')); }
  const swap = () => { (full() ? document.exitFullscreen() : html.requestFullscreen({ navigationUI: 'hide' })).catch(() => { }); };
  root.querySelectorAll('.wd-full').forEach(b => b.onclick = swap);
  const mark = () => { html.classList.toggle('wide-full', full()); root.querySelectorAll('.wd-full').forEach(b => { const s = full() ? '전체 화면 끄기' : '전체 화면'; b.title = s + ' (F 키)'; b.setAttribute('aria-label', s); const t = b.classList.contains('wd-item') ? b : b.querySelector('span'); if (t) t.textContent = s; }); }; mark(); document.addEventListener('fullscreenchange', mark);
  const back = el('wd-back btn on', '싸우러 가기', root);
  const box = el('wd-menu', '<div class="wd-panel kt-panel" role="dialog" aria-label="메뉴"><h3 class="kt-ribbon">잠깐 멈췄어요</h3><div class="kt-in"><div class="wd-slot"></div><div class="wd-row"><button type="button" class="btn wd-leave">나가기</button><button type="button" class="btn wd-about">게임 소개 보기</button><button type="button" class="btn on wd-close">계속하기</button></div></div></div>', root, 'div');
  const enter = el('wd-enter btn on', '게임 하기', root), float = el('wd-float btn on', '게임 하기', document.body);
  const note = el('wd-note', '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="5" width="20" height="38" rx="4" fill="#fff" stroke="#1a2140" stroke-width="3.5"/><path d="M21 37h6" stroke="#1a2140" stroke-width="3" stroke-linecap="round"/></svg><b>폰을 옆으로 돌려요</b>', document.body, 'div'); note.setAttribute('role', 'status');
  // 전투 지도, 도감, 적의 힘, 자동사냥, 소리는 메뉴 안에 둔다
  box.querySelector('.wd-slot').append(root.querySelector('.cl-tabs'), clw.querySelector('.tool'));
  if (!can && /iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone) el('wd-tip', '사파리에서 <b>공유 → 홈 화면에 추가</b>를 누르면 전체 화면으로 열 수 있어요.', box.querySelector('.wd-slot'), 'p');

  function pause() { const v = phone && !play ? 2 : menu ? 1 : 0; if (v !== held && game()) { held = v; game().hold(v); } }
  function apply() {
    phone = coarse.matches && Math.min(screen.width, screen.height) <= 500; const full = !phone || play, turn = phone && play && tall.matches, set = (k, v) => html.classList.toggle(k, v);
    set('wide', true); set('desk', !phone); set('wide-play', full); set('wide-out', !full); set('wide-turn', turn); box.hidden = !(full && menu); pause();
    if (turn && !told && (game()?.V || STAGE3D.dead)) { told = true; note.classList.add('on'); noteTimer = setTimeout(() => note.classList.remove('on'), 2800); } else if (!turn) { clearTimeout(noteTimer); note.classList.remove('on'); }
    // 멈춘 동안에는 캔버스가 다시 그려지지 않으므로 크기가 바뀐 뒤 한 번 그려 준다
    if (held) requestAnimationFrame(() => { if (held && game()?.V && camp.hidden) game().draw(); });
  }
  const refit = () => { apply(); dispatchEvent(new Event('resize')); };
  addEventListener('resize', apply); coarse.addEventListener('change', refit); tall.addEventListener('change', refit);

  // 폰만: 전체 화면과 가로 고정은 되는 기기에서만. iPhone이나 iframe 안에서 막히면 조용히 지나가고 CSS 회전으로 버틴다
  async function grow() {
    if (!phone || !play || tried) return; tried = true;
    try { if (document.fullscreenEnabled && !document.fullscreenElement) await html.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) { }
  }
  async function shrink() { try { screen.orientation.unlock(); } catch (e) { } try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) { } }
  clw.addEventListener('click', e => { if (!e.target.closest('.wd-leave')) grow(); }, true);

  const show = v => { menu = v; apply(); (v ? box.querySelector('.wd-close') : open).focus({ preventScroll: true }); };
  function go(v) { play = v; menu = false; tried = false; if (!v) { if (!camp.hidden) game().start(game().g.id, true); shrink(); } refit(); if (!v) document.querySelector('#play').scrollIntoView({ behavior: 'instant' }); }
  open.onclick = () => show(true); box.querySelector('.wd-close').onclick = () => show(false); box.querySelector('.wd-leave').onclick = () => go(false);
  box.querySelector('.wd-about').onclick = () => { show(false); document.querySelector('#about').scrollIntoView({ behavior: slide() }); };   // 컴퓨터에서는 나가지 않고 아래 소개 글로 내려간다
  back.onclick = () => game().start(game().g.id, false); enter.onclick = () => go(true); float.onclick = () => { if (!phone) return scrollTo({ top: 0, behavior: slide() }); go(true); grow(); };
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.wd-slot button:not(.cl-snd)')) show(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu) show(false); if (e.code === 'KeyF' && can && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) swap(); });
  new IntersectionObserver(([e]) => html.classList.toggle('wide-far', !e.isIntersecting)).observe(root);

  // 폰에서 게임 중에는 화면이 밀리거나 커지지 않게 한다. 넘친 창 안에서만 밀린다
  document.addEventListener('touchmove', e => { if (phone && play && e.cancelable && !e.target.closest?.('.cp,.cl-over,.cl-end,.wd-panel')) e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', e => { if (phone && play) e.preventDefault(); });
  // 안내는 무대가 다 지어진 뒤에 띄운다. 짓는 동안 시간이 다 가면 못 보기 때문이다
  apply(); const ready = setInterval(() => { if (game() && (game().V || STAGE3D.dead)) { clearInterval(ready); apply(); } }, 50);
})();
