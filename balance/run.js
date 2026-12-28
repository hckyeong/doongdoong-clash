// 둥둥 쾅! 조선 수비대 - 밸런스 시험
// 쓰는 법: node balance/run.js [판수] [스테이지]      예) node balance/run.js        node balance/run.js 500 land2
// 판수를 안 쓰면 100판, 스테이지를 안 쓰면 여섯 개를 모두 돌린다(100판이면 1분쯤).
// game/core.js의 CFG 숫자를 하나 바꾼 뒤 다시 돌려, 맨 아래 목표에서 벗어난 곳이 있는지 본다.
const { CFG, Bots, run } = require('../game/core.js'), { MAPS } = require('../game/maps.js');
const N = Math.max(1, +(process.argv[2] || 100)), IDS = process.argv[3] ? [process.argv[3]] : CFG.order, H = Bots.human;
for (const id of IDS) if (!CFG.stages[id]) { console.log(`스테이지 이름은 ${CFG.order.join(', ')} 가운데 하나다.`); process.exit(1); }

const wide = s => [...String(s)].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e7f ? 2 : 1), 0), pad = (s, w) => String(s) + ' '.repeat(Math.max(0, w - wide(s)));
const label = id => (id.startsWith('sea') ? '바다 ' : '육지 ') + MAPS[id].no;
// 한 스테이지를 n판 돌려 이긴 비율, 별 평균, 걸린 시간을 낸다
const test = (id, bot, n = N, opt = {}) => { let win = 0, stars = 0, t = 0; for (let i = 1; i <= n; i++) { const g = run(CFG, MAPS, id, bot, i, opt); win += g.over === 'win'; stars += g.stars; t += g.t; } return { win: win / n * 100, stars: stars / n, t: t / n }; };
const out = {}, row = (key, name, bot, ids = IDS, n = N, opt) => { out[key] = {}; process.stdout.write(pad(name, 30)); for (const id of IDS) { if (!ids.includes(id)) { process.stdout.write(pad('', 15)); continue; } const r = out[key][id] = test(id, bot, n, opt); process.stdout.write(pad(`${r.win.toFixed(1)}% 별${r.stars.toFixed(2)}`, 15)); } console.log(); };

console.log(`스테이지마다 ${N}판. 이긴 비율과 별 평균(진 판은 0개).\n`); console.log(pad('', 30) + IDS.map(id => pad(label(id), 15)).join(''));
row('kid', '아무 데나 놓는 아이', Bots.kid); row('again', '그 아이가 한 번 진 뒤 다시', Bots.kid, IDS, N, { again: 1 }); row('normal', '보통 사람', Bots.normal);
row('cut', '대장 스킬을 늘 끊음', H({ cut: 1 })); row('nocut', '대장 스킬을 못 끊음', H({ cut: 0 })); row('noskill', '장수 스킬을 안 씀', H({ skill: false }));
for (const u in CFG.units) { const ids = IDS.filter(id => CFG.stages[id].cards.includes(u)); if (ids.length) row('only_' + u, `${CFG.units[u].name}만 쌓기`, H({ cards: [u] }), ids); }
row('idle', '아무것도 안 함', Bots.idle, IDS, 3);

const bad = []; for (const id of IDS) {
  const L = label(id); if (out.kid[id].win < 90) bad.push(`${L}: 아이가 한 번에 이기는 비율이 90%보다 낮다`); if (out.normal[id].win < 95) bad.push(`${L}: 보통 사람이 95%보다 적게 이긴다`); if (out.idle[id].win > 0) bad.push(`${L}: 아무것도 안 해도 이긴다`); if (out.cut[id].stars - out.nocut[id].stars < 0.2) bad.push(`${L}: 북으로 끊는 보람이 작다`);
  if (id !== CFG.order[0]) for (const k in out) if (k.startsWith('only_') && out[k][id] && out.normal[id].stars - out[k][id].stars < 0.5) bad.push(`${L}: ${CFG.units[k.slice(5)].name}만 쌓아도 별을 많이 받는다`);
}
console.log('\n목표: 아이 90% 이상, 보통 사람 95% 이상, 아무것도 안 하면 지기, 끊으면 별 0.2개 넘게 이득, 바다 2부터 한 종류만 쌓으면 별 0.5개 넘게 손해.'); console.log(bad.length ? '벗어난 곳\n- ' + bad.join('\n- ') : '모두 목표 안에 든다.');
