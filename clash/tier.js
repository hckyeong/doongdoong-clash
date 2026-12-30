// 장수 카드의 자개 무늬. 작은 문장은 양쪽 옻칠을 한 장에 담아 전투에서도 쓴다.
const TIER = (() => {
  const C = CLASH.C, motif = `
<linearGradient id="tr-pearl" x2="0.92" y2="0.51"><stop offset="0" stop-color="#72fcea"/><stop offset="0.143" stop-color="#ecffdf"/><stop offset="0.286" stop-color="#8dd5ff"/><stop offset="0.429" stop-color="#c6a6ff"/><stop offset="0.571" stop-color="#ffc5e6"/><stop offset="0.714" stop-color="#fff9c0"/><stop offset="0.857" stop-color="#5ef4d9"/><stop offset="1" stop-color="#a9caff"/></linearGradient>
<linearGradient id="tr-petal" x2="0.15" y2="1"><stop offset="0" stop-color="#ffdeb1"/><stop offset="0.25" stop-color="#f58ed7"/><stop offset="0.5" stop-color="#fce5ff"/><stop offset="0.75" stop-color="#95caff"/><stop offset="1" stop-color="#54fbe0"/></linearGradient>
<linearGradient id="tr-lac" x2="0.6" y2="0.68"><stop offset="0" stop-color="#48557b"/><stop offset="0.2" stop-color="#171831"/><stop offset="0.4" stop-color="#100e25"/><stop offset="0.6" stop-color="#282443"/><stop offset="0.8" stop-color="#100f25"/><stop offset="1" stop-color="#11142a"/></linearGradient>
<g id="tr-lotus" fill="url(#tr-petal)" stroke="#181636" stroke-width="2.4">
<path d="M0 13Q-27 14 -40 -6Q-15 -12 0 13Z"/><path d="M0 11Q-27 1 -25 -23Q-7 -20 0 11Z"/><g transform="scale(-1 1)"><path d="M0 13Q-27 14 -40 -6Q-15 -12 0 13Z"/><path d="M0 11Q-27 1 -25 -23Q-7 -20 0 11Z"/></g>
<path d="M0 10Q-21 -10 0 -34Q21 -10 0 10Z"/><path d="M-36 12Q-20 5 0 15Q-21 23 -36 12M36 12Q20 5 0 15Q21 23 36 12" fill="url(#tr-pearl)"/><circle cy="13" r="5" fill="#fff6ad"/></g>
<g id="tr-star" fill="url(#tr-pearl)" stroke="#171532" stroke-width="2.5"><path d="M0 -29L8 -8 25 0 8 8 0 29 -8 8 -25 0 -8 -8Z"/><path d="M0 -10L5 0 0 10 -5 0Z" fill="white" stroke="none"/><circle cx="-32" r="4"/><circle cx="32" r="4"/></g>
<linearGradient id="tr-red" x2=".6" y2=".68"><stop stop-color="#ef7864"/><stop offset=".25" stop-color="#961e2a"/><stop offset=".5" stop-color="#651322"/><stop offset=".8" stop-color="#b92f38"/><stop offset="1" stop-color="#740e1c"/></linearGradient>`;
  const scene = `
<linearGradient id="tr-sky0" x2="0" y2="1"><stop offset="0" stop-color="#293979"/><stop offset="0.333" stop-color="#348cf3"/><stop offset="0.667" stop-color="#67eee8"/><stop offset="1" stop-color="#fff5dd"/></linearGradient>
<linearGradient id="tr-sky1" x2="0" y2="1"><stop offset="0" stop-color="#5a377b"/><stop offset="0.333" stop-color="#b779da"/><stop offset="0.667" stop-color="#ffb8be"/><stop offset="1" stop-color="#fde9a4"/></linearGradient>
<linearGradient id="tr-sky2" x2="0" y2="1"><stop offset="0" stop-color="#154274"/><stop offset="0.333" stop-color="#0ca6bd"/><stop offset="0.667" stop-color="#6fe3ca"/><stop offset="1" stop-color="#e7f4ff"/></linearGradient>
<path id="tr-glint" d="M0 -14 Q1 -2 10 0Q1 1 0 14Q-1 2 -10 0Q-1 -1 0 -14" fill="#fffde4"/>
<path id="tr-cloud" d="M0 0h108q10 -2 0 -6H92q-3 -16 -19 -13C67 -42 33 -38 30 -19Q13 -23 13 -7H0Q-9 -4 0 0M31 7h51q4 2 0 4H31q-4 -2 0 -4" fill="#fff"/>
<g id="tr-curl" fill="none" stroke="url(#tr-pearl)" stroke-width="3"><path d="M0 0H42Q53 0 53 -9C53 -21 35 -21 36 -11Q36 -6 43 -8M33 -17Q26 -31 14 -20Q10 -15 15 -11H-5M5 6H28"/></g>
<path id="tr-outer0" d="M5 92V44L30 47L23 20L93 30L90 0L129 6Q156 -24 183 6L222 0L219 30L289 20L282 47L307 44V374L314 394L291 393V421H211L196 431H116L101 421H21V393L-2 394L5 374Z"/><path id="tr-ap0" d="M25 109Q25 76 66 76Q156 31 246 76Q287 76 287 109V267L263 294H49L25 267Z"/><clipPath id="tr-scene0"><use href="#tr-ap0" transform="translate(0 0)"/></clipPath>
<path id="tr-outer1" d="M5 72Q5 30 65 30Q87 2 119 15Q156 -22 193 15Q225 2 247 30Q307 30 307 72V379Q307 421 261 421H196Q156 445 116 421H51Q5 421 5 379Z"/><path id="tr-ap1" d="M25 92L61 60H251L287 92V265L258 294H54L25 265Z"/><clipPath id="tr-scene1"><use href="#tr-ap1" transform="translate(0 0)"/></clipPath>
<path id="tr-outer2" d="M5 53Q5 19 39 19H273Q307 19 307 53V391Q307 426 272 426H40Q5 426 5 391Z"/><path id="tr-ap2" d="M25 83Q25 60 48 60H264Q287 60 287 83V273Q287 294 266 294H46Q25 294 25 273Z"/><clipPath id="tr-scene2"><use href="#tr-ap2" transform="translate(0 0)"/></clipPath>
<g id="tr-sea"><path d="M0 177L55 197L90 185L158 230L248 179L317 207V320H0" fill="#4b98ba"/>
<rect y="222" width="312" height="102" fill="#218fc0"/><path fill="#60e6ec" d="M0 224Q88 247 156 223T315 235V323H0"/><path fill="#26a9d1" d="M0 251Q57 215 141 257T312 241V324H0"/><path stroke="#d6fff8" stroke-width="4" fill="none" d="M-2 235Q36 249 60 239T136 245M224 246Q267 233 314 245M10 268H66M237 265H297M58 276H111M237 276H255"/>
</g>
<g id="tr-land"><path d="M0 177L55 197L90 185L158 230L248 179L317 207V320H0" fill="#609b89"/>
<path fill="#547c70" d="M0 204L134 238L290 186V304H0"/><path fill="#8194a2" stroke="#344567" stroke-width="3" d="M0 192H44V205H60V192H91V205H111V192H138V205H156V192H185V205H214V192H238V205H255V192H320V302H0Z"/><path stroke="#516579" stroke-width="3" d="M0 219H312M0 235H312M0 251H312M42 219V235M72 235V251M260 219V235M279 235V251"/><path fill="#85c964" d="M0 253Q110 269 312 251V321H0"/>
</g>
<g id="tr-ribbon" transform="translate(156 303)"><path d="M-78 -13H78L66 0L78 14H-78L-66 0Z" fill="url(#tr-pearl)" stroke="#141c37" stroke-width="4"/><rect x="-52" y="-18" width="104" height="36" rx="11" fill="#211d44" stroke="#141c37" stroke-width="4"/><rect x="-49" y="-15" width="98" height="30" rx="8" stroke="url(#tr-pearl)" fill="none" stroke-width="2"/></g>`;

  // 등급 문장: 자개 누각. 지붕 수가 곧 등급이다(3층이 가장 높다)
  const N1 = v => +v.toFixed(1);
  const roof = (w, h, r, l, t) => `M${-r - 3} ${-h - 3.5}Q${-r} ${-h} ${-r + 3} ${-h}H${r - 3}Q${r} ${-h} ${r + 3} ${-h - 3.5}L${r + 4} ${-h + 1}C${N1(r + (w - r) * .3)} ${N1(-h * .42)} ${N1(w * .74)} ${N1(-l * .25)} ${w} ${-l}L${w - 1} ${N1(t - l)}Q${N1(w * .6)} ${t} 0 ${t}Q${N1(-w * .6)} ${t} ${1 - w} ${N1(t - l)}L${-w} ${-l}C${N1(-w * .74)} ${N1(-l * .25)} ${N1(-r - (w - r) * .3)} ${N1(-h * .42)} ${-r - 4} ${-h + 1}Z`;
  // [처마 y, 반너비, 지붕 높이, 용마루 반너비] 아래층부터. 낮고 넓게 펼친 지붕
  const LOW = [[[14, 56, 11, 38], [-4, 47, 10, 29], [-21, 38, 12, 20]], [[14, 56, 14, 36], [-8, 45, 14, 25]], [[13, 56, 20, 32]]];
  const MINI = [[[25, 43, 13, 29], [5, 38, 12, 24], [-14, 32, 14, 18]], [[20, 43, 17, 27], [-6, 36, 18, 20]], [[13, 43, 25, 23]]];
  // 기왓골: 용마루에서 처마로 벌어지며 내려오는 골. gap은 골 사이, lw는 굵기. ends면 처마 끝에 둥근 막새를 단다
  const tiles = ([y, w, h, r], gap, lw, ends, rim) => { const n = Math.max(1, Math.round((w - 6) / gap)), q = Array.from({ length: 2 * n + 1 }, (_, i) => (i - n) / (n + .45)), lift = v => 6 * Math.max(0, Math.abs(v) - .45) * 1.5;
    return `<path d="${q.map(v => `M${N1(v * r)} ${N1(y - h + lw)}Q${N1(v * (r + (w - r) * .3))} ${N1(y - h * .42)} ${N1(v * w * .95)} ${N1(y + 1 - lift(v))}`).join('')}" fill="none" stroke="#1d1a40" stroke-width="${lw}"/>` + (rim ? `<path d="M${2.5 - w} ${y - 4.2}Q${N1(-w * .6)} ${y + 1.4} 0 ${y + 1.4}Q${N1(w * .6)} ${y + 1.4} ${w - 2.5} ${y - 4.2}" fill="none" stroke="#fffbe6" stroke-width="${rim}"/>` : '') + (ends ? q.map(v => `<circle cx="${N1(v * w * .95)}" cy="${N1(y + 2.6 - lift(v))}" r="${ends}" fill="#fffbe6" stroke="#10122b" stroke-width="1.2"/>`).join('') : ''); };
  const wall = (lv, k, bars) => { const [y, , h, r] = lv[k], up = lv[k + 1]; if (!up) return ''; const H = y - h - up[0]; return `<rect x="${3 - r}" y="${up[0]}" width="${2 * r - 6}" height="${H + 3}" fill="#14122c"/>` + (bars && H > 3 ? [-.7, -.35, 0, .35, .7].map(v => `<rect x="${N1(v * r - 1.5)}" y="${up[0] + 4}" width="3" height="${H - 2}" fill="#d9f6ff" stroke="none"/>`).join('') : ''); };
  const tower = (lv, gap, lw, ends, bars, rim) => (bars ? `<rect x="-41" y="${lv[0][0]}" width="82" height="11" fill="#14122c"/>` + [-34, -17, 0, 17, 34].map(x => `<rect x="${x - 2.2}" y="${lv[0][0] + 5}" width="4.4" height="6" fill="url(#tr-pearl)" stroke="none"/>`).join('') : '') +
    lv.map((f, k) => wall(lv, k, bars) + `<path transform="translate(0 ${f[0]})" d="${roof(f[1], f[2], f[3], 6, 4)}" fill="url(#tr-pearl)"/>` + tiles(f, gap, lw, ends, rim)).join('');
  const towers = [3, 2, 1].map((n, i) => `<g id="tr-f${n}" stroke="#10122b" stroke-width="2.6">${tower(LOW[i], 8.5, 1.7, 2.1, true)}</g><g id="tr-s${n}" stroke="#10122b" stroke-width="4">${tower(LOW[i], 14, 2.3, 0, false, 3.4)}</g><g id="tr-m${n}" stroke="#10122b" stroke-width="3">${tower(MINI[i], 15, 2.2, 0, false, 3.6)}</g>`).join('');
  const ns = 'http://www.w3.org/2000/svg', signs = ['f3', 'f2', 'f1'], small3 = ['s3', 's2', 's1'], mini = ['m3', 'm2', 'm1'];
  // 자개 조각 하나를 놓고 필요하면 뒤집어 양쪽을 맞춘다.
  const use = (k, x, y, z = 1, a = 0) => `<use href="#tr-${k}" transform="translate(${x} ${y}) rotate(${a}) scale(${z})"/>`;
  // 문장은 조선과 일본 각각 세 가지씩 한 번만 그린다.
  const badges = signs.map((k, i) => `<g id="tr-b${i}"><rect x="-48" y="-38" width="96" height="76" rx="32" stroke="#181833" stroke-width="4"/>${use(mini[i], 0, 0, 1)}</g>`).join('');
  document.body.insertAdjacentHTML('beforeend', `<svg xmlns="${ns}" width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${motif}${towers}${badges}${scene}</defs></svg>`);
  const sheet = new Image();
  sheet.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${ns}" width="300" height="160"><defs>${motif}${towers}${badges}</defs>${['lac', 'red'].map((k, j) => `<g fill="url(#tr-${k})">${signs.map((_, i) => use('b' + i, 50 + 100 * i, 40 + 80 * j)).join('')}</g>`).join('')}</svg>`);
  // 캔버스에서는 문장 한 칸만 옮겨 그린다.
  function draw(c, id, x, y, w) {
    if (C.tier[id] && sheet.naturalWidth) c.drawImage(sheet, (C.tier[id] - 1) * 100, C.heroes[id] ? 0 : 80, 100, 80, x, y, w, w * .8);
  }
  // 작은 문장과 읽을 수 있는 티어 이름
  const name = id => C.tierName[C.tier[id]];
  // 명단과 강화 창에 쓰는 작은 문장
  const mark = id => `<svg class="tr-mark" viewBox="-50 -40 100 80" role="img" aria-label="${name(id)}"><use href="#tr-b${C.tier[id] - 1}" fill="url(#tr-${C.heroes[id] ? 'lac' : 'red'})"/></svg>`;
  // 전신 카드 안의 풍경과 좌우 장식
  function large(i, sea) {
    const side = i === 2 ? '<g fill="url(#tr-pearl)"><circle cx="25" cy="42" r="6"/><circle cx="41" cy="42" r="3"/><circle cx="16" cy="160" r="4"/><circle cx="16" cy="176" r="3"/><circle cx="16" cy="192" r="4"/><circle cx="28" cy="398" r="5"/><circle cx="43" cy="398" r="3"/></g>' :
      Array.from({ length: i ? 7 : 13 }, (_, j) => `<path d="M15 ${100 + j * (i ? 27 : 14)}l5 6 -5 6 -5 -6Z" fill="url(#tr-pearl)"/>`).join('') +
      (i ? use('lotus', 37, 379, .52, 37) + use('star', 51, 48, .46) : use('curl', 32, 52, .93) + use('curl', 33, 391, .55) + use('lotus', 37, 314, .55, -30));
    return `<svg class="tr-frame" viewBox="0 0 312 434" aria-hidden="true">
      <use href="#tr-outer${i}" fill="#0a1534" stroke="#101a3a" stroke-width="7" y="8"/><use href="#tr-outer${i}" fill="url(#tr-lac)" stroke="#161b3a" stroke-width="7"/>
      <use href="#tr-outer${i}" transform="translate(10 10) scale(.936 .952)" fill="none" stroke="url(#tr-pearl)" stroke-width="${[4.5, 3, 1.7][i]}"/>
      <use href="#tr-ap${i}" stroke="url(#tr-pearl)" stroke-width="10"/><use href="#tr-ap${i}" stroke="#171a36" stroke-width="6"/>
      <g clip-path="url(#tr-scene${i})"><rect width="312" height="325" fill="url(#tr-sky${i})"/>
      <g fill="#fff9cf"><circle cx="${i === 1 ? 197 : 105}" cy="159" r="83" opacity=".33"/><circle cx="${i === 1 ? 197 : 105}" cy="159" r="73" opacity=".67"/></g>
      <g opacity=".68">${use('cloud', -21, 144, .94) + use('cloud', 220, 184, .9) + use('cloud', 182, 101, .61)}</g><use href="#tr-${sea ? 'sea' : 'land'}"/>
      <ellipse cx="156" cy="278" rx="110" ry="14" fill="#1a2140" opacity=".34"/>${use('glint', 57, 120, .93) + use('glint', 248, 150, .73) + use('glint', 231, 167, .35)}</g>
      ${side}<g transform="translate(312 0) scale(-1 1)">${side}</g>${use(signs[i], 156, [27, 25, 20][i], [1.08, 1.04, .92][i])}<use href="#tr-ribbon"/>
      ${i ? '' : use('glint', 28, 83, 1.24) + use('glint', 1, 105, .61) + use('glint', 286, 348, .94)}</svg>`;
  }
  // 얼굴 카드의 꼭대기와 안쪽 테는 색을 빼도 모양과 굵기가 다르다.
  function frame(id, size, sea) {
    const i = C.tier[id] - 1;
    if (size === 'large') return large(i, sea);
    const small = size === 'fight', w = small ? 68 : 154, x = w / 2;
    const top = small ? ['L2 -3L20 2H54L66 -3', 'Q2 0 20 0H54Q66 0 66 14', 'Q2 2 14 2H54Q66 2 66 14'] :
      ['L2 -4L50 1H104L152 -4', 'Q2 -1 40 -1H114Q152 -1 152 14', 'Q2 2 14 2H140Q152 2 152 14'];
    const rim = 'M2 14' + top[i] + (small ? 'V66Q66 74 58 74H10Q2 74 2 66Z' : 'V104Q152 116 140 116H14Q2 116 2 104Z');
    const hole = small ? 'M5 13Q5 7 11 7H57Q63 7 63 13V58H5Z' : 'M9 20Q9 10 20 10H134Q145 10 145 20V68H9Z';
    return `<svg class="tr-frame" viewBox="0 0 ${w} ${small ? 76 : 118}" preserveAspectRatio="none" role="img" aria-label="${name(id)}">
      ${small ? '' : `<path class="tr-ring" d="${rim}" fill="none" stroke="#ffda2e" stroke-width="12"/><g class="tr-ring" transform="translate(${x} ${[4, 3, 3][i]}) scale(.54)" stroke="#ffda2e" stroke-width="16">${LOW[i].map(([y, w, h, r]) => `<path transform="translate(0 ${y})" d="${roof(w, h, r, 6, 4)}" fill="#ffda2e"/>`).join('')}</g>`}
      <path d="${rim} ${hole}" fill="url(#tr-lac)" fill-rule="evenodd" stroke="#111934" stroke-width="${small ? 2.4 : 3.6}"/>
      <path d="${hole}" fill="none" stroke="url(#tr-pearl)" stroke-width="${[3, 2, 1.3][i]}"/>
      ${use(small3[i], small ? 41 : x, small ? [2, 1, 1][i] : [4, 3, 3][i], small ? .38 : .54)}
      <path fill="url(#tr-pearl)" d="${small ? 'M1 34l2 -2 2 2 -2 2Z M63 34l2 -2 2 2 -2 2Z' : 'M13 86l5 -5 5 5 -5 5Z M131 86l5 -5 5 5 -5 5Z'}"/></svg>`;
  }
  // 수치와 막대를 함께 보여 준다.
  function stats(id, mini = false) {
    if (mini) return `<span class="tr-stats tr-mini">${CLASH.stat(id).map(({ k, name, n, v }) => `<i class="tr-${k}" style="--v:${v}" role="img" aria-label="${name} ${n}"></i>`).join('')}</span>`;
    return `<div class="tr-stats">${CLASH.stat(id).map(({ k, name, n, v }) => `<div>${name}<i class="tr-${k}" style="--v:${v}"></i><b>${n}</b></div>`).join('')}</div>`;
  }
  return { frame, mark, name, stats, draw, sheet };
})();
