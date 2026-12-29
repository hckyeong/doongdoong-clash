// 속도 재기: 주소 끝에 #perf를 붙여 열면 나온다. 가장 무거운 싸움을 실제로 돌려 보고, 무엇이 느린지 나눠 재서 숫자를 화면에 적는다. 저장은 건드리지 않는다.
(() => {
  const css = 'position:fixed;z-index:999;inset:0;margin:auto;width:min(94vw,760px);height:max-content;max-height:96vh;overflow:auto;background:#1a2140;color:#fff;border:3px solid #ffc42e;border-radius:14px;padding:12px 16px;font:15px/1.45 "IBM Plex Sans KR",sans-serif;-webkit-user-select:none;user-select:none';
  const box = document.createElement('div'); box.style.cssText = css; document.body.append(box);
  const wait = ms => new Promise(r => setTimeout(r, ms)), now = () => performance.now(), at = (a, q) => a.length ? a.sort((x, y) => x - y)[Math.min(a.length - 1, a.length * q | 0)] : 0, f1 = v => v.toFixed(1);
  const page = (h, b, go) => { box.style.display = ''; box.innerHTML = `<b style="font:22px Jua">${h}</b><div>${b}</div>`; if (go) { const k = document.createElement('button'); k.textContent = go[0]; k.style.cssText = 'margin-top:8px;padding:10px 22px;border:0;border-radius:10px;background:#ffc42e;color:#1a2140;font:20px Jua'; k.onclick = go[1]; box.append(k); } };
  const TEAM = { sea1: ['yi', 'na', 'eo'], land4: ['samyeong', 'munbu', 'simin'] };

  // 병사 열다섯 부대씩에 장수까지 모두 세우고, 잘 쓰러지지 않게 한다
  async function crowd(id) {
    const G = window.__clash, team = TEAM[id]; GROWTH.team = () => team; G.start(id, false, true); await wait(300); while (G.left) { await wait(200); if (G.left) G.warmAll(); }
    const g = G.g, S = g.S, foes = [...new Set([...S.waves.map(w => w[1]), ...S.loop[2].flat().map(w => w[0])])], put = (side, u, x, z, k) => { const e = g.add(side, u, x, z); if (e) e.hp = e.max = e.max * k; };
    g.own.hero = Object.fromEntries(team.map(h => [h, [3, 3, 3]])); team.forEach((h, i) => put(-1, h, 5, i * 2 - 2, 40)); g.gens.forEach(q => put(1, q.id, 0, undefined, 40));
    for (let i = 0; i < 15; i++) { put(-1, S.cards[i % S.cards.length], 3 + i % 5, -3 + i * 0.5, 60); put(1, foes[i % foes.length], -3 - i % 5, -3 + i * 0.5, 60); } G.auto = true; return G;
  }
  // 화면을 그대로 돌리며 장면 사이의 시간과, 한 장을 준비하는 데 든 시간을 적는다
  async function live(sec) {
    const V = window.__clash.V, gap = [], cost = [], own = V.draw; let last = 0, on = true; V.draw = function (...a) { const t = now(); own.apply(this, a); cost.push(now() - t); };
    const tick = t => { if (last) gap.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick); await wait(sec * 1000); on = false; delete V.draw;
    return { fps: gap.length / gap.reduce((a, b) => a + b, 0) * 1000, slow: gap.filter(v => v > 34).length, long: Math.max(0, ...gap), mid: at(cost, 0.5), p99: at(cost, 0.99) };
  }
  // 그래픽 장치가 정말로 다 그릴 때까지 기다리며 층마다 잰다. 한 점을 읽으면 앞의 그리기가 모두 끝난다
  function layers() {
    const { V, g } = window.__clash, r = STAGE3D.renderer(), gl = r.getContext(), C = V.lens || STAGE3D.cam, sm = r.shadowMap, p = new Uint8Array(4), fin = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p), run = (f, n = 24) => { f(); const t = now(); for (let i = 0; i < n; i++) f(); return (now() - t) / n; }, o = {}, c = V.c, put = () => c.drawImage(r.domElement, 0, 0), done = () => c.getImageData(0, 0, 1, 1), color = r.state.buffers.color;
    V.draw(g); sm.autoUpdate = false; V.split = null; const d3 = shadow => () => { sm.needsUpdate = shadow; r.render(V.scene, C); fin(); };
    o['3D만'] = run(d3(false)); o['3D + 그림자'] = run(d3(true)); V.act.visible = false; o['3D에서 병사 뺌'] = run(d3(false)); V.act.visible = true; sm.needsUpdate = false; c.setTransform(1, 0, 0, 1, 0, 0);
    V.seam.visible = false; o['3D를 화면으로 옮기기까지'] = run(() => { r.render(V.scene, C); put(); done(); });
    V.seam.visible = true; V.split = () => { put(); c.drawImage(V.ucv, 0, 0, V.cv.width, V.cv.height); color.setMask(true); color.setClear(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }; o['바닥 이펙트까지(새 방식)'] = run(() => { r.render(V.scene, C); put(); done(); }); V.split = null;
    o['한 장 모두'] = run(() => { V.draw(g); V.c.getImageData(0, 0, 1, 1); }); sm.autoUpdate = true; return o;
  }
  async function go() {
    const out = [], G = () => window.__clash, row = (a, ...b) => `<div style="display:flex;gap:8px;font-size:14px;line-height:1.7"><span style="flex:1">${a}</span>${b.map(v => `<b style="width:48px;text-align:right">${v}</b>`).join('')}</div>`, half = h => `<div style="flex:1 1 300px;min-width:0">${h}</div>`; let size = '', gpu = '';
    for (const id of ['sea1', 'land4']) {
      page('재는 중이에요', '그대로 두세요. 화면이 저절로 움직여요.'); G().hold(2); await crowd(id); box.style.display = 'none'; G().hold(0); await wait(2500); const a = await live(12); G().hold(2); await wait(200); const V = G().V; size = V.cv.width + '×' + V.cv.height; const b = layers(); out.push([id === 'sea1' ? '바다' : '육지', a, b]);
    }
    { const gl = STAGE3D.renderer().getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); gpu = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; }
    page('다 쟀어요. 이 화면을 찍어 보내 주세요', `<div style="display:flex;flex-wrap:wrap;gap:4px 28px;margin:4px 0">${half(row('<span style="color:#ffc42e">실제로 돌린 12초</span>', ...out.map(o => o[0])) + row('초당 장면', ...out.map(o => f1(o[1].fps))) + row('34ms 넘게 멈칫한 횟수', ...out.map(o => o[1].slow)) + row('가장 긴 멈칫(ms)', ...out.map(o => f1(o[1].long))) + row('한 장 준비, 중간(ms)', ...out.map(o => f1(o[1].mid))) + row('한 장 준비, 느린 1%(ms)', ...out.map(o => f1(o[1].p99))))}${half(row('<span style="color:#ffc42e">층마다 끝까지 그린 시간(ms)</span>', ...out.map(o => o[0])) + Object.keys(out[0][2]).map(k => row(k, ...out.map(o => f1(o[2][k])))).join(''))}</div><small>${size} · 화면 ${innerWidth}×${innerHeight} · ${devicePixelRatio}배 · ${gpu.slice(0, 60)}<br>${(navigator.userAgent.match(/(iPhone OS [\d_]+|Android [\d.]+|Windows NT [\d.]+).*?(Version\/[\d.]+|Chrome\/[\d.]+)/) || []).slice(1).join(' · ')}</small>`, ['다시 재기', go]);
    window.__perf = out;
  }
  const ready = async () => { while (!window.__clash?.V?.world) await wait(200); await document.fonts.ready; page('속도 재기', '30초쯤 걸려요. 폰은 옆으로 눕혀 주세요. 끝나면 숫자가 나와요.', ['재기 시작', go]); }; page('속도 재기', '게임을 준비하고 있어요.'); ready();
})();
