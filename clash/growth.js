// 적의 힘과 모은 별. 강화는 싸움 중에만 하고 판이 끝나면 사라지므로 여기에는 남기지 않는다. 저장이 막힌 곳에서는 그 자리에서만 기억한다.
const GROWTH = (() => {
  const KEY = 'doongdoong-clash-3', base = () => ({ hard: 2, help: 0, best: {} }); let s = base();
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v?.best) s = { ...base(), ...v }; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { } }, all = Object.keys(CLASH.C.stages).length * 9;
  return {
    get own() { return { hard: s.hard, help: s.help }; }, get stars() { return Object.values(s.best).reduce((a, b) => a + b, 0); }, all,
    hard(n) { s.hard = n; s.help = 0; save(); },
    // 지면 적이 조금 약해지고(두 번까지) 이기면 제자리로 돌아온다. 별은 싸움터와 힘마다 가장 좋은 기록만 센다
    reward(g) { const win = g.over === 'win', k = g.id + s.hard, was = s.best[k] || 0, more = win ? Math.max(0, g.stars - was) : 0; if (more) s.best[k] = g.stars; s.help = win ? 0 : Math.min(2, s.help + 1); save(); return { more }; }
  };
})();
