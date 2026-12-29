// 엔딩 불러오기. 그림과 소리가 많아서 게임을 처음 열 때는 읽지 않고, 노량 해전에 들어갈 때 미리 받아 둔다. 재생은 end.js가 한다
const EPILOGUE = (() => {
  const v = (document.currentScript?.src.match(/\?.*$/) || [''])[0], FILES = ['sfx_end', 'end']; let got = null;
  const read = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `clash/${n}.js${v}`; s.async = false; s.onload = ok; s.onerror = () => no(new Error(n)); document.head.append(s); });
  const look = () => new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'clash/end.css' + v; l.onload = l.onerror = ok; document.head.append(l); });
  const load = () => got ||= Promise.all([look(), ...FILES.map(read)]).catch(e => { got = null; throw e; });
  // 파일을 못 받으면 막히지 않고 바로 지도로 보낸다
  const open = o => load().then(() => ENDING.play(o)).catch(e => { console.warn('엔딩을 열지 못함', e); o.done?.(); });
  return { load, open };
})();
