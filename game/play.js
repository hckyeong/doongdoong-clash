// 직접 해 보기. 규칙 계산(core.js)과 3D 화면(stage3d.js)을 이어 카드, 북, 장수 단추를 붙인다.
// 가만히 두면 손님 흉내(Bots)가 스스로 두고, 무엇이든 누르면 그때부터 직접 한다.
const SCREEN = (() => { // 화면이 둘(게임, 스킬 연습장)이라 더 많이 보이는 쪽 하나만 움직인다. 그리는 장치를 나눠 쓰기 때문이다
  const L = []; let now = null;
  const pick = () => { const b = document.hidden ? null : L.filter(s => s.see > 0.12).sort((a, b) => b.see - a.see)[0] || null; if (b === now) return; now && now.off(); now = b; b && b.on(); };
  document.addEventListener('visibilitychange', pick);
  return { add(el, on, off, ready) { const s = { see: 0, on, off }; L.push(s); let first = true;
    new IntersectionObserver(([e]) => { if (e.isIntersecting && first) { first = false; ready(); } }, { rootMargin: '700px 0px' }).observe(el);
    new IntersectionObserver(([e]) => { s.see = e.intersectionRatio; pick(); }, { threshold: [0, 0.12, 0.3, 0.5, 0.7, 0.9] }).observe(el); }, quality: { level: 0, avg: 0, n: 0 } };
})();
// 느린 기기에서는 해상도를 먼저 낮추고, 그래도 느리면 그림자를 끈다
const QUALITY = { steps: [[2, 0], [1.5, 0], [1.15, 0], [1, 1], [0.75, 1]], at: 0, sum: 0, n: 0, hooks: [],
  feed(dt) { if (dt > 0.2) return; this.sum += dt; if (++this.n < 45) return; const a = this.sum / this.n; this.sum = this.n = 0; if (a > 1 / 38 && this.at < this.steps.length - 1) { this.at++; this.hooks.forEach(f => f()); } },
  size(cv) { const w = cv.clientWidth || 960, d = Math.min(this.steps[this.at][0], devicePixelRatio || 1), W = Math.min(1920, Math.max(480, Math.round(w * d))); return [W, Math.round(W * 9 / 16)]; }, get soft() { return !!this.steps[this.at][1]; } };

const SOUND = (() => {
  let ac = null, out = null, on = false, noiseBuf = null; const last = {};
  const boot = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); out = ac.createGain(); out.gain.value = 0.42; const k = ac.createDynamicsCompressor(); out.connect(k); k.connect(ac.destination); noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } ac.resume(); return true; };
  const tone = (f0, f1, d, v = 0.3, type = 'sine', at = 0) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02); };
  const hiss = (d, f0, f1, v = 0.2, at = 0, q = 0.9) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = noiseBuf; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5, d + 0.05); };
  const run = (a, step, v, type = 'triangle') => a.forEach((f, i) => tone(f, f * 0.995, step * 1.7, v, type, i * step));
  const S = { // [같은 소리가 겹치지 않게 두는 간격(초), 소리]. 북, 장구, 태평소 느낌을 간단한 파형으로 흉내 낸다
    drum: [0.05, () => { tone(170, 58, 0.3, 0.95); hiss(0.07, 1100, 500, 0.35); tone(170, 58, 0.34, 0.95, 'sine', 0.16); hiss(0.07, 1100, 500, 0.35, 0.16); }],
    cut: [0.05, () => { tone(190, 48, 0.42, 1); hiss(0.16, 1600, 300, 0.6); run([1318, 1760], 0.07, 0.16, 'square'); }],
    place: [0.03, () => { tone(300, 620, 0.09, 0.3, 'triangle'); hiss(0.05, 700, 400, 0.25, 0.1); }], up: [0.03, () => run([523, 659, 784, 1046], 0.055, 0.2)], no: [0.1, () => tone(220, 170, 0.14, 0.2, 'square')], pick: [0.02, () => tone(620, 700, 0.05, 0.16, 'triangle')],
    archer: [0.09, () => hiss(0.09, 3200, 1500, 0.1)], panok: [0.1, () => { tone(150, 60, 0.16, 0.34); hiss(0.1, 900, 300, 0.2); }], cannon: [0.12, () => { tone(120, 38, 0.4, 0.8); hiss(0.3, 700, 160, 0.5); }], foot: [0.12, () => hiss(0.05, 2400, 1700, 0.12, 0, 4)], bomb: [0.15, () => tone(260, 520, 0.22, 0.2)], boom: [0.12, () => { tone(100, 30, 0.6, 1); hiss(0.5, 600, 90, 0.8); }],
    poof: [0.06, () => tone(520, 240, 0.09, 0.13, 'triangle')], bossdown: [0.5, () => { hiss(0.5, 500, 120, 0.6); run([392, 523, 659, 784, 1046], 0.09, 0.24); }], leak: [0.2, () => { tone(240, 90, 0.4, 0.4, 'square'); }], fire: [0.2, () => run([784, 1175], 0.09, 0.22)],
    alarm: [0.4, () => { for (let i = 0; i < 5; i++) tone(330 + i * 60, 350 + i * 60, 0.13, 0.16, 'square', i * 0.24); }], boss: [0.3, () => hiss(0.4, 400, 1800, 0.35)], cast: [0.2, () => { hiss(0.45, 300, 2400, 0.4); run([392, 587, 784], 0.08, 0.24, 'sawtooth'); }], ting: [0.12, () => tone(1900, 1700, 0.08, 0.08, 'square')], plate: [0.1, () => { tone(900, 700, 0.25, 0.3, 'square'); }], win: [1, () => run([523, 523, 659, 784, 659, 784, 1046], 0.12, 0.28)], lose: [1, () => run([392, 349, 311, 262], 0.2, 0.26)], mix: [0.6, () => run([523, 784, 1046], 0.07, 0.22)]
  };
  return { get on() { return on; }, set(v) { on = v && boot(); return on; }, play(n) { if (!on || !S[n]) return; const t = ac.currentTime; if (t - (last[n] ?? -9) < S[n][0]) return; last[n] = t; try { S[n][1](); } catch (e) { } } };
})();

{
  const sec = document.querySelector('#play'), root = document.querySelector('#pl'), $ = s => sec.querySelector(s), cv = $('.pl-cv'), c = cv.getContext('2d'), W = 'concept/web/', { text, star5, heart, flame, INK, GOLD, VW, VH } = STAGE3D, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ORD = CFG.order, side = id => MAPS[id].ch === 'sea' ? '바다' : '육지', title = id => `${side(id)} ${MAPS[id].no}`, RELIC = typeof RELICS === 'undefined' ? {} : RELICS;
  let V = null, g, id = ORD[0], bot, seed = 3, auto = true, live = false, paused = calm, speed = 1, sel = null, over = null, cut = null, intro = 0, end = 0, hud = 1, uiKey = '', best = {}, again = {}, met = {}, full = 0, raf = 0, last = 0, busy = false, turn = 0, seen = { drum: 0, cast: 0, cut: 0 }, hold = 0;

  // ---------- 단추 만들기
  const el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; if (cls) e.className = cls; if (html) e.innerHTML = html; parent && parent.append(e); return e; };
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.6 7.2.8-5.3 4.9 1.4 7.1L12 17.8 5.7 21.4l1.4-7.1L1.8 9.4 9 8.6z"/></svg>', tabs = {};
  for (const ch of ['sea', 'land']) { const box = el('div', 'pl-group', `<b>${ch === 'sea' ? '바다' : '육지'}</b>`, $('.pl-tabs')); for (const s of ORD.filter(i => MAPS[i].ch === ch)) { const b = tabs[s] = el('button', 'pl-tab', `<span>${MAPS[s].no}</span><i>${STAR.repeat(3)}</i>`, box); b.onclick = () => { again[s] = 0; start(s, auto); }; } }
  const pips = Array.from({ length: CFG.food.cap }, () => el('i', '', '', $('.pl-food')));
  let cards = {}, faces = {}, drag = null, dropped = false; const ghost = el('img', 'pl-ghost', '', root); ghost.alt = ''; ghost.hidden = true; ghost.src = W + 'm3_archer.webp';
  function build() { // 스테이지마다 열리는 카드와 장수가 다르다
    const row = $('.pl-cards'), hs = $('.pl-heroes'); row.textContent = hs.textContent = ''; cards = {}; faces = {};
    CFG.stages[id].cards.forEach((u, i) => { const d = CFG.units[u], b = cards[u] = el('button', 'pl-card', `<img src="${W}m3_${u}.webp" alt="" draggable="false"><b>${d.name}</b><span></span>`, row); b.title = `${i + 1}번 키`; b.onclick = () => { if (dropped) { dropped = false; return; } manual(); sel = sel === u ? null : u; over = null; SOUND.play('pick'); ui(); }; b.onpointerdown = e => { dropped = false; drag = { u, x: e.clientX, y: e.clientY, on: false }; }; });
    for (const h of CFG.stages[id].heroes) { const d = CFG.heroes[h], b = faces[h] = el('button', 'pl-face', `<span class="pl-ring"><img src="${W}face_${h}.webp" alt="" draggable="false"></span><b>${d.name}</b><small>${d.skill}</small>`, hs); b.onclick = () => { manual(); if (!g.ready(h)) { SOUND.play('no'); say(g.casts.some(k => k.h === h) ? '스킬이 나가는 중이에요' : g.fire >= 1 ? '첫 불꽃은 새로 온 장수 것이에요' : '적을 물리치면 불꽃이 차요'); return; } if (g.cast(h)) seen.cast++; ui(); }; }
    root.style.setProperty('--n', CFG.stages[id].cards.length);
  }

  // ---------- 시작과 끝
  function start(s, a = false) { id = s; auto = a; g = new Game(CFG, MAPS, id, seed++, { again: again[id] || 0 }); bot = Bots.normal(); sel = over = cut = null; end = 0; full = 0; hold = 0; seen = { drum: 0, cast: 0, cut: 0 }; uiKey = ''; intro = calm ? 0.01 : 1.9; $('.pl-end').hidden = true; build(); ui(); $('.pl-screen').style.backgroundImage = `url(${W}shot_${id}.webp)`; if (V) prepare(() => { if (paused && !calm) play(true); else draw(); }); }
  function prepare(done) { // 가림막 뒤에서 무대를 짓는다. 일을 잘게 나눠 그동안에도 단추가 눌리게 한다
    const my = ++turn, same = V.id === id; busy = true; if (!same) poster(true); let jobs = [() => { V.stage(id); V.reset(); jobs = V.warm(g, [...g.S.heroes, ...g.S.spawns.map(q => q[0]).filter(n => CFG.foes[n].boss)].map(n => () => STAGE3D.snap(n, false, {}, '큰', 960))); }];
    const next = () => { if (my !== turn) return; const j = jobs.shift(); if (j) { j(); setTimeout(next, 0); return; } V.swapHero(g.S.heroes[g.S.heroes.length - 1]); busy = false; last = 0; poster(false); done(); }; setTimeout(next, same ? 0 : 30);
  }
  const poster = v => root.classList.toggle('pl-wait', v);
  const manual = () => { if (auto) { auto = false; uiKey = ''; } if (paused) play(true); };
  const play = v => { paused = !v; $('.pl-stop').textContent = v ? '멈춤' : '계속'; last = 0; if (v && live && !raf) raf = requestAnimationFrame(loop); if (!v) draw(); };
  function finish() { // 결과
    const win = g.over === 'win', n = ORD.indexOf(id), next = ORD[n + 1]; if (win && !auto) { best[id] = Math.max(best[id] || 0, g.stars); again[id] = 0; uiKey = ''; } if (!win) again[id] = Math.min(CFG.retry.max, (again[id] || 0) + 1);
    if (auto) { start(win ? next || ORD[0] : id, true); return; }
    const r = RELIC[id], sum = ORD.reduce((a, s) => a + (best[s] || 0), 0), box = $('.pl-end'); box.hidden = false;
    box.innerHTML = win ? `<div class="pl-panel"><p class="pl-stars" aria-label="별 ${g.stars}개">${[1, 2, 3].map(i => `<span class="${i <= g.stars ? 'on' : ''}">${STAR}</span>`).join('')}</p><h3>${next ? `${title(id)}, 지켰다!` : '마지막 성까지 지켰다!'}</h3><p>하트 ${g.heart}개가 남았어요. 모은 별 ${sum}개 / 18개</p>${r ? `<div class="pl-relic${g.stars === 3 ? ' gold' : ''}"><img src="${W + r.img}.webp" alt="${r.name} 사진"><div><b>유물 카드, ${r.name}</b><p>${r.kid}</p><small>${r.credit}</small></div></div>` : ''}<div class="pl-go">${next ? `<button type="button" class="btn on" data-go="${next}">다음, ${title(next)} ${MAPS[next].name}</button>` : '<button type="button" class="btn on" data-go="sea1">처음부터 다시</button>'}<button type="button" class="btn" data-go="${id}">다시 하기</button></div></div>`
      : `<div class="pl-panel"><h3>성문이 뚫렸다!</h3><p>괜찮아요. 다시 하면 ${again[id] > 1 ? `카드 ${again[id]}장이` : '첫 카드가'} 공짜이고, 적이 조금 약해져요.</p><div class="pl-go"><button type="button" class="btn on" data-go="${id}">다시 하기</button></div></div>`;
    box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => start(b.dataset.go, false)); box.querySelector('.btn').focus({ preventScroll: true });
  }

  // ---------- 한 화면
  let tip = '', tipT = 0; const say = s => { tip = s; tipT = 2.2; hint(); };
  function hint() { // 지금 무엇을 하면 좋은지 한 줄로
    let s = ''; if (tipT > 0) s = tip; else if (intro > 0 || g.done) s = ''; else if (auto) s = '스스로 싸우는 중이에요. 카드를 누르면 직접 해요.';
    else if (g.alarm) s = '대장이 힘을 모아요. 빨간 북을 쳐서 끊어요!'; else if (sel) s = '빛나는 자리를 누르면 놓여요.'; else if (!g.slots.some(q => q.u)) s = '카드를 눌러 골라 보세요.';
    else if (!seen.cast && g.S.heroes.some(h => g.ready(h))) s = '불꽃이 찼어요. 반짝이는 장수 얼굴을 눌러요!'; else if (!seen.drum && g.t >= g.drumAt && g.en.length > 1) s = '북이 금빛이에요. 둥둥 치면 모두 빨라져요!'; else if (full > 2.5) s = '군량이 가득 찼어요. 같은 카드를 겹쳐 놓으면 더 세져요.';
    const h = $('.pl-hint'); if (h.textContent !== s) { h.textContent = s; h.hidden = !s; } }
  function ui() { // 바뀐 것만 고친다
    const f = Math.floor(g.food + 0.01), gold = g.t >= g.drumAt, alarm = !!g.alarm, rd = g.S.heroes.map(h => g.ready(h) ? 1 : 0).join(''), kk = Math.round(g.fireK / g.S.need * 20), k = [id, f, gold, alarm, sel, auto, rd, g.fire, kk, g.free, g.done, Object.values(best).join()].join('|'); hint(); if (k === uiKey) return; uiKey = k;
    pips.forEach((p, i) => p.classList.toggle('f', i < f)); $('.pl-food').setAttribute('aria-label', `군량 ${f}칸`);
    for (const u in cards) { const w = g.cost(u), b = cards[u]; b.setAttribute('aria-pressed', sel === u); b.classList.toggle('poor', f < w); b.lastChild.textContent = w ? `군량 ${w}` : '공짜'; }
    for (const h in faces) { const b = faces[h], on = g.ready(h); b.classList.toggle('hot', on); b.style.setProperty('--k', g.fire >= CFG.fire.max ? 1 : g.fireK / g.S.need); b.setAttribute('aria-label', `${CFG.heroes[h].name}, ${CFG.heroes[h].skill}${on ? ', 지금 쓸 수 있음' : ''}`); }
    const d = $('.pl-drum'); d.classList.toggle('gold', gold && !alarm); d.classList.toggle('red', alarm); d.firstChild.textContent = alarm ? '끊어!' : gold ? '둥둥!' : '북'; $('.pl-fires').textContent = `불꽃 ${g.fire}개`;
    for (const s of ORD) { tabs[s].setAttribute('aria-pressed', s === id); tabs[s].setAttribute('aria-label', `${title(s)} ${MAPS[s].name}${best[s] ? `, 별 ${best[s]}개` : ''}`); [...tabs[s].lastChild.children].forEach((q, i) => q.classList.toggle('on', i < (best[s] || 0))); } $('.pl-auto').classList.toggle('on', auto);
  }
  function events() { // 규칙 계산이 남긴 일로 소리와 컷인을 낸다. V.tick이 지우기 전에 읽는다
    for (const e of g.fx) { const k = e.k; if (k === 'shot') SOUND.play(e.id); else if (k === 'lob') SOUND.play('bomb'); else if (k === 'place') SOUND.play(e.s.u.lv > 1 ? 'up' : 'place'); else if (k === 'drum') { SOUND.play(e.cut ? 'cut' : 'drum'); seen.drum++; } else SOUND.play(k);
      if (k === 'cast') cut = { t: 0, d: 0.85, id: e.c.h, name: CFG.heroes[e.c.h].name, skill: CFG.heroes[e.c.h].skill }; else if (k === 'alarm' && !met[id + seed]) { met[id + seed] = 1; cut = { t: 0, d: 0.95, id: e.e.id, name: e.e.d.name, skill: CFG.bossSkill[e.e.d.skill].name, jp: true }; } else if (k === 'win' || k === 'lose') { end = 0.001; if (k === 'win') V.heroCast = g.t; } }
  }
  const step = dt => { if (!g.done) { g.step(dt); if (auto && !g.done) bot(g, dt); full = g.food >= CFG.food.cap - 0.01 ? full + dt : 0; } else g.t += dt; events(); V.tick(g, dt); };
  function loop(now) {
    raf = 0; if (!live || paused) return; raf = requestAnimationFrame(loop); const real = last ? (now - last) / 1000 : 0.016, dt = Math.min(0.05, real); last = now; if (busy) return; QUALITY.feed(real); V.T += dt; if (tipT > 0) tipT -= dt;
    if (intro > 0) intro -= dt * (speed > 1 ? 2 : 1); else if (cut) { cut.t += dt * (speed > 1 ? 1.8 : 1); if (cut.t >= cut.d) cut = null; } else for (let i = 0; i < speed && !cut; i++) step(dt);
    if (end > 0) { end += dt; if (end > (auto ? 3 : 1.7) && $('.pl-end').hidden) { end = 0; finish(); } } ui(); draw();
  }

  // ---------- 화면 위 글자
  const face = {}; const pic = n => face[n] ||= Object.assign(new Image(), { src: `${W}face_${n}.webp` });
  function draw() {
    if (!V || busy) return; V.soft = QUALITY.soft; V.draw(g, { sel, over, hud }); const B = g.boss, h = hud, T = V.T;
    for (const e of V.p) { const a = g.t - e.b - (e.wait || 0), k = a / e.d; if (a < 0) continue; if (e.k === 'hurt') { const G = 60 * (1 - k); c.fillStyle = 'rgba(228,64,54,.5)'; c.fillRect(0, 0, G, VH); c.fillRect(VW - G, 0, G, VH); c.fillRect(G, 0, VW - 2 * G, G * 0.6); c.fillRect(G, VH - G * 0.6, VW - 2 * G, G * 0.6); } else if (e.k === 'beat') for (let i = 0; i < 2; i++) { const r = (60 + 620 * k) * (1 - i * 0.16); c.globalAlpha = 0.7 * (1 - k); c.beginPath(); c.arc(VW / 2, VH + 60, r, Math.PI, Math.PI * 2); c.lineWidth = 10 * (1 - k) + 2; c.strokeStyle = i ? '#fff' : GOLD; c.stroke(); c.globalAlpha = 1; } }
    text(c, `${title(id)}`, 16, 12 + 22 * h, 25 * h, '#fff', 6 * h, 'left'); const left = g.q.length + g.en.length; text(c, `남은 적 ${left}`, 16, 12 + 45 * h, 16 * h, '#fff', 5 * h, 'left');
    for (let i = 0; i < 10; i++) heart(c, VW - 14 * h - (9 - i) * 25 * h - 8 * h, 24 * h, h * 0.95, i < g.heart ? '#ff5a4d' : 'rgba(255,255,255,.55)');
    if (B && intro <= 0) { const w = 250 * Math.min(h, 1.35), x = VW / 2 - w / 2, y = 20 * h, im = pic(B.id); c.fillStyle = INK; c.fillRect(x - 5, y - 5, w + 10, 22 * Math.min(h, 1.35) + 10); c.fillStyle = B.iron > 0 ? '#a9b4cc' : B.gold > 0 ? GOLD : '#e44036'; c.fillRect(x, y, w * cl(B.hp / B.max), 22 * Math.min(h, 1.35)); text(c, B.d.name, VW / 2 + 14, y + 18 * Math.min(h, 1.35), 19 * Math.min(h, 1.35), '#fff', 5); if (im.naturalWidth) { const r = 25 * Math.min(h, 1.35); c.save(); c.beginPath(); c.arc(x - 2, y + r * 0.45, r, 0, 7); c.fillStyle = '#ffc3a8'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.clip(); c.drawImage(im, x - 2 - r, y + r * 0.45 - r, r * 2, r * 2); c.restore(); } }
    if (g.mix) text(c, '힘을 합쳐!', 16, 12 + 68 * h, 17 * h, GOLD, 5 * h, 'left');
    if (cut) cutIn(cut); if (intro > 0) opening(); if (end > 0) closing();
  }
  const ease = k => 1 - (1 - k) ** 3;
  function cutIn(q) { // 화면을 가로지르는 사선 띠. 조선은 오른쪽에서, 일본은 왼쪽에서 들어온다
    const k = q.t / q.d, i = ease(cl(k / 0.2)), o = cl((k - 0.82) / 0.18), dir = q.jp ? -1 : 1, X = dir * (1 - i) * VW - dir * o * o * VW, big = STAGE3D.snap(q.id, false, {}, '큰', 960), ship = CFG.foes[q.id] && MAPS[id].ch === 'sea';
    c.fillStyle = `rgba(26,33,64,${0.5 * Math.min(i, 1 - o)})`; c.fillRect(0, 0, VW, VH); c.save(); c.translate(X, 0); const P = (a, b) => { c.beginPath(); c.moveTo(-60, a + 32); c.lineTo(VW + 60, a - 32); c.lineTo(VW + 60, b - 32); c.lineTo(-60, b + 32); c.closePath(); };
    P(150, 398); c.fillStyle = INK; c.fill(); P(160, 388); c.fillStyle = GOLD; c.fill(); P(168, 380); c.fillStyle = q.jp ? '#d2322b' : '#2468dd'; c.fill(); c.save(); P(168, 380); c.clip(); for (let j = 0; j < 9; j++) { const y = 176 + j * 25, x = ((j * 211 + q.t * 1500 * -dir) % 1300 + 1300) % 1300 - 160; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 170, y - 11); c.lineTo(x + 170, y - 4); c.closePath(); c.fillStyle = q.jp ? '#ff7a5c' : '#5aa2ff'; c.fill(); } c.restore();
    const px = q.jp ? 710 : 250; if (big) { c.save(); c.beginPath(); c.moveTo(-60, -80); c.lineTo(VW + 60, -80); c.lineTo(VW + 60, 348); c.lineTo(-60, 412); c.closePath(); c.clip(); const H = ship ? 640 : 400, w = H * big.width / big.height, pop = 1 + 0.05 * Math.sin(cl(k / 0.35) * Math.PI); c.translate(px, 400); c.scale(pop, pop); c.drawImage(big, ship ? -w * 0.67 : -w / 2, ship ? -H * 0.86 + 60 : -H + 36, w, H); c.restore(); }
    const tx = q.jp ? 330 : 630; c.translate(tx, 268); c.rotate(-0.06); const z = Math.min(66, 430 / q.skill.length); text(c, q.name, 0, -34, 31, '#fff', 8); text(c, q.skill, 0, 34, z, GOLD, 11); c.restore();
  }
  function opening() { // 스테이지가 열릴 때
    const t = 1.9 - intro, i = ease(cl(t / 0.25)), o = cl((0.3 - intro) / 0.3), S = CFG.stages[id], h = Math.min(hud, 1.3), nh = S.heroes[S.heroes.length - 1], old = ORD.slice(0, ORD.indexOf(id)).flatMap(s => CFG.stages[s].cards), nc = S.cards.filter(u => !old.includes(u)).map(u => CFG.units[u].name);
    c.save(); c.globalAlpha = 1 - o; c.translate((1 - i) * -VW, 0); c.fillStyle = 'rgba(26,33,64,.82)'; c.beginPath(); c.moveTo(0, 176); c.lineTo(VW, 146); c.lineTo(VW, 376); c.lineTo(0, 406); c.closePath(); c.fill(); text(c, `${title(id)}  ${MAPS[id].name}`, VW / 2, 252, 56 * h, GOLD, 11); text(c, `새 장수 ${CFG.heroes[nh].name}${nc.length ? `, 새 카드 ${nc.join('와 ')}` : ''}`, VW / 2, 314 + 10 * (h - 1), 27 * h, '#fff', 8); c.restore();
  }
  function closing() { // 이기거나 졌을 때 화면 안 글자
    const win = g.over === 'win', k = cl(end / 0.35), p = k < 1 ? ease(k) * 1.12 : 1; if (win) { for (let i = 0; i < 26; i++) { const t = (end * 0.7 + i * 0.137) % 1.3, x = (i * 97.3) % VW + Math.sin(t * 7 + i) * 18, y = -20 + t * 520; c.save(); c.translate(x, y); c.rotate(t * 8 + i); c.fillStyle = ['#ffc42e', '#2468dd', '#ff5a4d', '#fff'][i % 4]; c.fillRect(-7, -4, 14, 8); c.restore(); } for (let i = 0; i < 3; i++) { const s = cl((end - 0.25 - i * 0.22) / 0.22); star5(c, VW / 2 + (i - 1) * 104, 300 - (i === 1 ? 14 : 0), 46, (1 - s) * 2, 'rgba(26,33,64,.6)', 5); if (i < g.stars && s > 0) star5(c, VW / 2 + (i - 1) * 104, 300 - (i === 1 ? 14 : 0), 46 * (1 + 0.3 * Math.sin(s * Math.PI)) * s, (1 - s) * 2, GOLD, 5); } }
    text(c, win ? '지켰다!' : '성문이 뚫렸다!', VW / 2, 210, 74 * p, win ? GOLD : '#fff', 13);
  }

  // ---------- 손으로 하기: 눌러 놓기, 끌어 놓기, 북, 자판
  const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH]; };
  const near = ([x, y], u) => { if (!V) return null; let b = null, bd = 74 * Math.min(1.4, hud); for (const s of g.slots) { if (!g.c.units[u].k.includes(s.k)) continue; const p = V.spots[s.id], d = Math.hypot(p[0] - x, (p[1] - 16 - y) * 1.15); if (d < bd) { bd = d; b = s; } } return b; };
  const put = (u, s) => { if (!u || !s || g.done || intro > 0) return; if (g.can(u, s) ? g.place(u, s) : g.swap(u, s)) { sel = over = null; } else { SOUND.play('no'); say(s.u && s.u.id === u && s.u.lv >= 3 ? '이미 가장 세요!' : '군량이 모자라요. 조금만 기다려요.'); } ui(); };
  cv.onclick = e => { if (paused) return play(true); if (!sel) return; put(sel, near(spot(e), sel)); };
  cv.onpointermove = e => { if (sel && !drag) { over = near(spot(e), sel); cv.style.cursor = over ? 'pointer' : ''; } }; cv.onpointerleave = () => { if (!drag) over = null; };
  addEventListener('pointermove', e => { if (!drag) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9) { drag.on = true; manual(); sel = drag.u; ghost.src = `${W}m3_${drag.u}.webp`; ghost.hidden = false; ui(); } if (drag.on) { ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-78%)`; over = near(spot(e), drag.u); } });
  const drop = ok => { if (drag?.on) { dropped = true; setTimeout(() => dropped = false, 80); if (ok && over) put(drag.u, over); sel = over = null; ghost.hidden = true; ui(); } drag = null; };
  addEventListener('pointerup', () => drop(true)); addEventListener('pointercancel', () => drop(false));
  const beat = () => { manual(); if (intro > 0 || g.done) return; const cutting = !!g.alarm; if (g.drum()) { if (cutting) seen.cut++; } else { SOUND.play('no'); say('북은 6초마다 금빛이 돼요. 조금만 기다려요.'); } ui(); };
  $('.pl-drum').onclick = beat;
  root.addEventListener('keydown', e => { const n = +e.key, cs = Object.keys(cards); if (n >= 1 && n <= cs.length) { cards[cs[n - 1]].click(); over = sel ? g.slots.find(s => g.c.units[sel].k.includes(s.k)) : null; cv.focus({ preventScroll: true }); e.preventDefault(); } else if (e.target === cv) { if (e.key === ' ') { beat(); e.preventDefault(); } else if (sel && /^Arrow/.test(e.key)) { const L = g.slots.filter(s => g.c.units[sel].k.includes(s.k)).sort((a, b) => a.x - b.x), i = L.indexOf(over); over = L[(i + (/Left|Up/.test(e.key) ? -1 : 1) + L.length) % L.length]; e.preventDefault(); } else if (e.key === 'Enter' && sel) { put(sel, over); e.preventDefault(); } } if (e.key === 'Escape' && sel) { sel = over = null; ui(); e.stopPropagation(); } });

  // ---------- 아래 단추
  $('.pl-auto').onclick = () => { auto = true; sel = over = null; if (!$('.pl-end').hidden) start(id, true); uiKey = ''; ui(); if (paused) play(true); };
  $('.pl-self').onclick = () => { again[id] = 0; start(id, false); }; $('.pl-fast').onclick = e => { speed = speed === 1 ? 3 : 1; e.currentTarget.classList.toggle('on', speed === 3); }; $('.pl-stop').onclick = () => play(paused);
  $('.pl-snd').onclick = e => { const v = SOUND.set(!SOUND.on); e.currentTarget.classList.toggle('on', v); e.currentTarget.textContent = v ? '소리 끄기' : '소리 켜기'; if (v) SOUND.play('drum'); };
  const big = v => { root.classList.toggle('big', v); document.documentElement.style.overflow = v ? 'hidden' : ''; $('.pl-big').textContent = v ? '원래 크기로' : '크게 보기'; $('.pl-big').classList.toggle('on', v); fit(); }; $('.pl-big').onclick = () => big(!root.classList.contains('big'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sel && root.classList.contains('big')) big(false); });   // 돌아가는 단추가 게임 상자 밖에 있어 문서 전체에서 받는다

  // ---------- 켜기
  function fit() { hud = cl(600 / (cv.clientWidth || VW), 1, 1.75); const [w, h] = QUALITY.size(cv); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; if (V && !raf) draw(); } }
  QUALITY.hooks.push(fit); addEventListener('resize', fit); start(id, !root.hasAttribute('data-self')); fit();   // data-self가 있으면 처음부터 직접 한다
  SCREEN.add(cv, () => { live = true; last = 0; if (V && !paused && !raf) raf = requestAnimationFrame(loop); }, () => { live = false; cancelAnimationFrame(raf); raf = 0; }, () => {
    if (STAGE3D.dead) { root.classList.add('pl-none'); return; } V = new STAGE3D.View(cv); fit(); document.fonts.load('20px Jua').catch(() => { }).then(() => prepare(() => { draw(); if (live && !paused && !raf) raf = requestAnimationFrame(loop); if (paused) say('화면을 누르면 시작해요.'); })); });
  window.__play = { get g() { return g; }, get V() { return V; }, get id() { return id; }, start, step, draw, ui, set(o) { if ('auto' in o) auto = o.auto; if ('intro' in o) intro = o.intro; if ('sel' in o) sel = o.sel; if ('cut' in o) cut = o.cut; if ('T' in o) V.T = o.T; }, get cut() { return cut; }, finish };
}
