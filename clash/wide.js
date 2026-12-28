// 폰 가로 화면: 폰에서는 게임이 화면을 가득 채운다. 세로로 들면 게임을 90도 돌려 보여 준다. 모양은 clash.css의 html.wide-* 줄에 있다.
// ui.js보다 먼저 붙인다. 그래야 화면이 바뀔 때 크기를 먼저 잡고, 그 크기에 맞춰 ui.js가 캔버스를 다시 만든다.
(() => {
  const html = document.documentElement, root = document.querySelector('#cl'), clw = root.closest('.clw'), tabs = root.querySelector('.cl-tabs'), tool = clw.querySelector('.tool'), camp = root.querySelector('#camp');
  const coarse = matchMedia('(pointer: coarse)'), tall = matchMedia('(orientation: portrait)'), game = () => window.__clash;
  let phone = false, play = true, menu = false, tried = false, told = false, held = 0, noteTimer = 0;
  const el = (cls, inner, parent, tag = 'button') => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; e.className = cls; e.innerHTML = inner; parent.append(e); return e; };
  const bars = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="#1a2140" stroke-width="3.4" stroke-linecap="round"/></svg>';
  const open = el('wd-open', bars, root); open.setAttribute('aria-label', '메뉴 열기');
  const back = el('wd-back btn on', '싸우러 가기', root);
  const box = el('wd-menu', '<div class="wd-panel" role="dialog" aria-label="메뉴"><h3>잠깐 멈췄어요</h3><div class="wd-slot"></div><div class="wd-row"><button type="button" class="btn wd-leave">나가기</button><button type="button" class="btn on wd-close">계속하기</button></div></div>', root, 'div'), slot = box.querySelector('.wd-slot');
  const enter = el('wd-enter btn on', '게임 하기', root), float = el('wd-float btn on', '게임 하기', document.body);
  const note = el('wd-note', '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="5" width="20" height="38" rx="4" fill="#fff" stroke="#1a2140" stroke-width="3.5"/><path d="M21 37h6" stroke="#1a2140" stroke-width="3" stroke-linecap="round"/></svg><b>폰을 옆으로 돌려요</b>', document.body, 'div'); note.setAttribute('role', 'status');

  // 탭과 단추는 원래 것을 메뉴 안으로 옮겨 쓴다. 폰이 아니면 제자리로 돌려놓는다
  function fold(on) { if (on === slot.contains(tabs)) return; if (on) slot.append(tabs, tool); else { root.prepend(tabs); clw.append(tool); } }
  function pause() { const v = !phone ? 0 : !play ? 2 : menu ? 1 : 0; if (v !== held && game()) { held = v; game().hold(v); } }
  function apply() {
    phone = coarse.matches && Math.min(screen.width, screen.height) <= 500; const full = phone && play, turn = full && tall.matches;
    fold(phone); html.classList.toggle('wide', phone); html.classList.toggle('wide-play', full); html.classList.toggle('wide-out', phone && !play); html.classList.toggle('wide-turn', turn); box.hidden = !(full && menu); pause();
    if (turn && !told && (game()?.V || STAGE3D.dead)) { told = true; note.classList.add('on'); noteTimer = setTimeout(() => note.classList.remove('on'), 2800); } else if (!turn) { clearTimeout(noteTimer); note.classList.remove('on'); }
    // 멈춘 동안에는 캔버스가 다시 그려지지 않으므로 크기가 바뀐 뒤 한 번 그려 준다
    if (held) requestAnimationFrame(() => { if (held && game()?.V && camp.hidden) game().draw(); });
  }
  const refit = () => { apply(); dispatchEvent(new Event('resize')); };
  addEventListener('resize', apply); coarse.addEventListener('change', refit); tall.addEventListener('change', refit);

  // 전체 화면과 가로 고정은 되는 기기에서만. iPhone이나 iframe 안에서 막히면 조용히 지나가고 CSS 회전으로 버틴다
  async function grow() {
    if (!phone || !play || tried) return; tried = true;
    try { if (document.fullscreenEnabled && !document.fullscreenElement) await html.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) { }
  }
  async function shrink() { try { screen.orientation.unlock(); } catch (e) { } try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (e) { } }
  clw.addEventListener('click', e => { if (!e.target.closest('.wd-leave')) grow(); }, true);

  const show = v => { menu = v; if (v) game()?.closeTree(); apply(); };
  function go(v) { play = v; menu = false; tried = false; if (!v) { if (!camp.hidden) game().start(game().g.id, true); shrink(); } refit(); if (!v) document.querySelector('#play').scrollIntoView({ behavior: 'instant' }); }
  open.onclick = () => show(true); box.querySelector('.wd-close').onclick = () => show(false); box.querySelector('.wd-leave').onclick = () => go(false);
  back.onclick = () => game().start(game().g.id, false); enter.onclick = () => go(true); float.onclick = () => { go(true); grow(); };
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.wd-slot button:not(.cl-snd)')) show(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu) show(false); });
  new IntersectionObserver(([e]) => html.classList.toggle('wide-far', !e.isIntersecting)).observe(root);

  // 게임 중에는 화면이 밀리거나 커지지 않게 한다. 넘친 창 안에서만 밀린다
  document.addEventListener('touchmove', e => { if (phone && play && e.cancelable && !e.target.closest?.('.cp,.cl-panel,.wd-panel')) e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', e => { if (phone && play) e.preventDefault(); });
  // 안내는 무대가 다 지어진 뒤에 띄운다. 짓는 동안 시간이 다 가면 못 보기 때문이다
  apply(); const ready = setInterval(() => { if (game() && (game().V || STAGE3D.dead)) { clearInterval(ready); apply(); } }, 50);
})();
