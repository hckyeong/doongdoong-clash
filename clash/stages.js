// 바다와 육지를 오가며 싸운 차례. 전투 이야기는 battles.js, 지형은 maps8.js에 있다.
const ROAD = ['sea1', 'land1', 'sea2', 'land2', 'land3', 'land4', 'sea3', 'sea4'];
const STAGES = (() => {
  const SEA = ['yi', 'eo', 'na', 'jeongun', 'gwonjun', 'jeonggeol'], LAND = ['gwak', 'gwon', 'samyeong', 'simin', 'deok', 'munbu', 'heojun'];
  const SHIPS = ['boat', 'panok', 'gunboat', 'pojak', 'bombboat', 'hwajeon'], SUPPLY = ['boat', 'panok', 'gunboat', 'pojak', 'bombboat', 'joun'], TROOPS = ['foot', 'archer', 'cannon', 'bomb', 'rider', 'hwacha'];
  const JSEA = ['waki', 'todo', 'kuki', 'kuru', 'shima', 'kame'], JLAND = ['kuroda', 'kato', 'koni', 'uki', 'tachi'];
  // rise는 쉬움부터 어려움까지 일본 병사가 강해지는 속도, ease는 일본 장수와 진영의 힘이다. 병사 한 부대끼리의 힘은 어느 전투, 어느 난이도에서나 등급과 단계로만 정해진다. few는 장수가 한두 명일 때 더 곱할 값, genLv는 일본 장수가 나오는 단계다(싸움 중에는 자라지 않는다).
  // hand는 자동사냥이 누를 수 있게 된 카드를 몇 초 늦게 누르는지다. 장수를 알맞게 키웠을 때 보통과 어려움에서 자동사냥이 70%쯤 이기게 맞췄다.
  // rule은 이기는 방법이다. 전투 이야기에 늘 보여 주고, big이 있는 전투는 싸움을 시작할 때 크게 한 번 더 띄운다.
  const common = { rule: ['적 진영 부수기', '적 진영을 0%로 만들면 이겨요. 35%에서 멈추면 일본 장수부터 물리쳐요.'], keep: 'keep', base: 740, castle: 520, plan: 'unit unit fort unit unit fort unit unit unit unit unit'.split(' '),
    bossAt: [0.7, 0.52, 0.35], bossT: [41, 60, 81] };
  // 전투를 이끄는 장수를 기본 선택의 맨 앞에 놓는다.
  function stage(sea, count, lead, star, o) {
    const heroes = [lead, ...(sea ? SEA : LAND).filter(h => h !== lead)];
    return { ...common, camp: sea ? 'fort' : 'camp', cards: (sea ? SHIPS : TROOPS).slice(0, count), heroes, lead, star, gens: sea ? JSEA : JLAND, ...o };
  }
  // waves는 [시각, 적, 수], loop는 [첫 시각, 간격들, 되풀이할 부대들]이다.
  return {
    sea1: stage(true, 4, 'yi', 'todo', {
      name: '옥포 해전', goal: '포구의 적 진영을 무너뜨려요!', tip: '작은 배에는 궁수 배를, 싸움배에는 판옥선을 보내요.',
      few: { 1: [1, 1.38, 1.35], 2: [1, 0.87, 1.05] },
      gens: ['waki', 'todo', 'kuki'], genLv: [1, 1, 2], rise: [0.7, 2.9, 3.7], ease: [1.5, 3.1, 4.4], hand: [1, 2.8, 1.5],
      waves: [[2, 'kobaya', 2], [10, 'seki', 1], [16, 'kobaya', 2], [23, 'atake', 1], [31, 'seki', 2], [38, 'kobaya', 2], [44, 'atake', 1]],
      loop: [51, [8, 12], [[['kobaya', 2], ['seki', 1]], [['atake', 1], ['kobaya', 1]], [['seki', 2]], [['atake', 1], ['seki', 1]]]]
    }),
    land1: stage(false, 3, 'gwak', 'kuroda', {
      name: '정암진 전투', trick: 'reeds', goal: '의병과 함께 적 진영을 무너뜨려요!', tip: '적이 늪에 빠지면 의병이 나와요. 뒤에서 활을 쏴요!',
      few: { 1: [1, 1.85, 1.8], 2: [1, 1.45, 1.5] },
      gens: ['kuroda', 'kato', 'tachi', 'uki'], genLv: [1, 1, 2], rise: [0.7, 3.5, 4.5], ease: [1.5, 3.8, 5.4], hand: [1, 2.8, 2.1],
      waves: [[2, 'spear', 2], [10, 'runner', 2], [15, 'spear', 2], [21, 'armor', 1], [27, 'runner', 3], [34, 'spear', 2], [40, 'armor', 1], [44, 'runner', 2]],
      loop: [50, [6, 12], [[['spear', 2], ['runner', 1]], [['armor', 1], ['runner', 2]], [['spear', 2], ['armor', 1]], [['runner', 3]]]]
    }),
    sea2: stage(true, 6, 'yi', 'waki', {
      name: '한산도 대첩', cards: SUPPLY, trick: 'wings', goal: '적을 감싸고 진영까지 밀고 가요!', tip: '적을 가운데까지 꾀어내면 양쪽에서 판옥선이 나와요.',
      few: { 1: [1, 1.1, 1.15], 2: [1, 0.85, 1.15] },
      genLv: [1, 1, 2], rise: [0.7, 2.6, 2.8], ease: [1.5, 2.8, 3.3], hand: [1, 1.2, 1.9], bossT: [38, 58, 78],
      waves: [[1, 'kobaya', 3], [8, 'seki', 1], [14, 'grapple', 1], [19, 'kobaya', 2], [24, 'teppo', 1], [30, 'atake', 1], [35, 'seki', 2], [41, 'seki', 1], [45, 'teppo', 1]],
      loop: [50, [6, 13], [[['kobaya', 2], ['grapple', 1]], [['atake', 1], ['seki', 1]], [['teppo', 1], ['kobaya', 2]], [['teppo', 1], ['seki', 1]]]]
    }),
    land2: stage(false, 4, 'simin', 'kato', {
      name: '진주성 대첩', trick: 'dawn', hold: 140, big: 1, rule: ['140초 버티기', '우리 성이 버티면 이겨요. 그 전에 적 진영을 부숴도 이겨요.'], goal: '해가 뜰 때까지 진주성을 지켜요!', tip: '군량을 모아 성을 키워요. 성에서 대포도 쏠 수 있어요.',
      few: { 1: [1, 0.85, 1.2], 2: [1, 0.85, 1] },
      genLv: [1, 2, 2], rise: [0.5, 3.1, 4.3], ease: [1.4, 3.4, 5.2], hand: [1, 2.6, 2.5], bossT: [34, 55, 77],
      waves: [[2, 'spear', 2], [8, 'runner', 2], [14, 'jochong', 1], [19, 'spear', 2], [24, 'armor', 1], [30, 'kikko', 1], [34, 'runner', 2], [40, 'jochong', 2], [46, 'spear', 2]],
      loop: [50, [7, 10], [[['kikko', 1], ['runner', 2]], [['spear', 2], ['jochong', 1]], [['armor', 1], ['runner', 2]], [['jochong', 1], ['kikko', 1]]]]
    }),
    land3: stage(false, 5, 'samyeong', 'koni', {
      name: '평양성 탈환', trick: 'siege', goal: '승병과 함께 평양성을 되찾아요!', tip: '적의 성은 벌써 2단계예요. 승병이 오면 함께 나아가요.',
      few: { 1: [1, 1.5, 0.8], 2: [1, 1.4, 1] },
      genLv: [1, 2, 2], rise: [0.4, 1.7, 2.3], ease: [1.3, 1.9, 2.8], hand: [1, 2, 1.6], base: 900, plan: 'unit unit unit fort unit unit unit unit unit'.split(' '),
      waves: [[2, 'spear', 2], [8, 'runner', 2], [14, 'ozutsu', 1], [19, 'jochong', 1], [24, 'armor', 1], [29, 'spear', 2], [35, 'runner', 2], [39, 'ozutsu', 1], [45, 'kikko', 1]],
      loop: [50, [8, 12], [[['spear', 2], ['ozutsu', 1]], [['runner', 2], ['jochong', 1]], [['armor', 1], ['jochong', 1]], [['runner', 2], ['kikko', 1]]]]
    }),
    land4: stage(false, 6, 'gwon', 'uki', {
      name: '행주대첩', trick: 'nine', big: 1, rule: ['아홉 번 막기', '적이 13초마다 몰려와요. 아홉 번째까지 온 적을 다 물리치면 이겨요. 적 진영은 부서지지 않아요.'], goal: '아홉 번의 공격을 모두 막아요!', tip: '나무 울타리 뒤에서 화차로 몰려오는 적을 막아요.',
      few: { 1: [1, 3, 2.6], 2: [1, 1.3, 1.2] },
      genLv: [1, 2, 3], rise: [0.5, 3.1, 3.6], ease: [1.4, 3.4, 4.3], hand: [1, 2.8, 1.3], bossT: [32, 57, 87],
      waves: [[2, 'spear', 3], [2, 'runner', 1], [15, 'runner', 2], [15, 'kiba', 1], [28, 'armor', 1], [28, 'spear', 2],
        [41, 'jochong', 2], [41, 'runner', 2], [54, 'ozutsu', 1], [54, 'spear', 3], [67, 'kikko', 1], [67, 'kiba', 2],
        [80, 'armor', 1], [80, 'runner', 3], [93, 'ozutsu', 2], [93, 'spear', 2], [106, 'kiba', 2], [106, 'runner', 3], [106, 'jochong', 1]],
      loop: [Infinity, [13], [[['runner', 3]]]]
    }),
    sea3: stage(true, 6, 'yi', 'kuru', {
      name: '명량대첩', cards: SUPPLY, trick: 'tide', goal: '물살이 바뀌면 적 진영으로 나아가요!', tip: '처음엔 물살이 우리 쪽으로 흘러요. 판옥선으로 버텨요!',
      few: { 1: [1, 2.6, 1.5], 2: [1, 1.7, 1.2] },
      genLv: [1, 2, 3], rise: [0.7, 2, 2.7], ease: [1.5, 2.2, 3.3], hand: [1, 3, 2.7], bossT: [36, 56, 80],
      waves: [[2, 'kobaya', 3], [8, 'seki', 1], [13, 'grapple', 1], [18, 'kobaya', 2], [22, 'horoku', 1], [27, 'atake', 1], [32, 'teppo', 1], [37, 'seki', 2], [43, 'kobaya', 3]],
      loop: [49, [7, 12], [[['grapple', 1], ['kobaya', 2]], [['teppo', 1], ['seki', 1]], [['kobaya', 3], ['horoku', 1]], [['seki', 1], ['atake', 1]]]]
    }),
    sea4: stage(true, 6, 'yi', 'shima', {
      name: '노량해전', trick: 'sparks', goal: '마지막 바닷길에서 적을 물리쳐요!', tip: '적의 배가 모였을 때 불화살을 쏘면 옆 배에도 불이 옮아요!',
      few: { 1: [1, 2.1, 1.75], 2: [1, 0.82, 1.1] },
      genLv: [2, 2, 3], rise: [0.5, 2.5, 2.3], ease: [1.4, 2.7, 2.8], hand: [1, 2.3, 2.3], base: 840, bossT: [36, 55, 74],
      waves: [[2, 'kobaya', 2], [8, 'seki', 1], [14, 'bamboat', 1], [17, 'kobaya', 2], [22, 'grapple', 1], [27, 'teppo', 1], [32, 'horoku', 1], [37, 'atake', 1], [41, 'bamboat', 1], [44, 'seki', 1]],
      loop: [49, [6, 11], [[['bamboat', 1], ['teppo', 1]], [['kobaya', 2], ['horoku', 1]], [['seki', 1], ['grapple', 1]], [['atake', 1], ['bamboat', 1]], [['grapple', 1], ['kobaya', 2]], [['seki', 1], ['teppo', 1]]]]
    })
  };
})();

// 장치의 진행 상태는 싸움마다 새로 만드는 g.tk에만 둔다.
const TRICKS = (() => {
  // 짧은 소식을 화면 위에 띄운다.
  function news(g, s, good = true) { g.fx.push({ k: 'news', s, good }); }
  // 지원군이 나오는 곳이나 불이 옮은 곳을 짚는다.
  function spot(g, x, z, r = 1.5) { g.fx.push({ k: 'spot', x, z, r }); }
  return {
    reeds: {
      // 나루 한가운데에서 적만 느려진다.
      init(g) { g.mud = { side: 1, x0: -3.5, x1: 2.5, k: 0.53 }; g.tk.next = 0; },
      // 늪에 발을 들인 적을 양쪽 갈대밭에서 덮친다.
      step(g) {
        if (g.t < g.tk.next) return;
        const e = g.en.find(u => u.x > g.mud.x0 && u.x < g.mud.x1);
        if (!e) return;
        g.tk.next = g.t + 32; news(g, '갈대밭에 숨은 의병이 나왔어요!');
        for (const z of [Math.max(-4.5, e.z - 2.5), Math.min(9.5, e.z + 2.5)]) { spot(g, e.x, z); g.add(-1, 'uibyeong', e.x + 0.5, z).aid = 1; }
      }
    },
    wings: {
      // 적이 바다 가운데를 넘을 때 양 날개가 한 번씩 포위를 좁힌다.
      step(g) {
        if (g.t < (g.tk.next || 0) || g.army > g.K.crowd - 2) return;   // 판옥선 두 척이 들어올 자리가 있을 때만
        const e = g.en.find(u => u.x >= 0);
        if (!e) return;
        g.tk.next = g.t + 42; news(g, '학익진! 양쪽에서 감싸요!');
        for (const z of [-3.5, 8.5]) { spot(g, e.x - 1, z, 2); Object.assign(g.add(-1, 'panok', e.x - 1, z), { home: 2.5, aid: 1, safe: 1.5 }); }
        for (const f of g.en) if (Math.abs(f.x - e.x) < 5) f.slow = Math.max(f.slow, f.d.boss ? 1.5 : 3);   // 둘러싸인 적은 잠깐 느려진다
      }
    },
    dawn: {
      // 날이 밝기 직전에 마지막 방어를 알린다.
      step(g) {
        if (g.tk.warned || g.t < g.S.hold - 20) return;
        g.tk.warned = true; news(g, '날이 밝아 와요! 20초만 더 지켜요!');
      }
    },
    siege: {
      // 이미 점령된 성의 포와 체력을 2단계로 맞춘다.
      init(g) { g.own.foeFort = 2; g.base = g.baseMax = g.S.base * g.K.foe.fort[1]; g.tk.next = 25; },
      // 모란봉 쪽 승병은 의병 모습으로 합류한다.
      step(g) {
        if (g.t < g.tk.next) return;
        g.tk.next += 46; news(g, '모란봉 쪽에서 승병이 왔어요!');
        for (const z of [-4, -2, 0]) { spot(g, 3, z); g.add(-1, 'uibyeong', 3, z).aid = 1; }
      }
    },
    nine: {
      // 목책으로 첫 공격을 늦춘다. 이 판은 적 진영을 부수는 대신 부대를 모두 막아야 한다.
      init(g) {
        g.hold[1] = Infinity; g.tk.wave = 0;
        for (const z of [-3.5, -0.5, 2.5, 5.5, 8.5]) g.add(-1, 'fence', 4, z).life = 22;
      },
      // 같은 시각의 부대를 한 번으로 센다. 첫 공격 때는 시작 도움말을 가리지 않는다.
      step(g) {
        const t = g.q[0]?.[0];
        if (g.t >= t && g.tk.last !== t) {
          g.tk.last = t; g.tk.wave++;
          if (g.tk.wave > 1) news(g, g.tk.wave === 9 ? '마지막 공격이에요!' : g.tk.wave + '번째 공격이 와요!', false);
        }
        if (!g.q.length && !g.wait.length && !g.en.length && g.rout) g.S.hold = g.t;
      }
    },
    tide: {
      // 처음에는 물살이 우리 성 쪽으로 배를 떠민다.
      init(g) { g.drift = 0.32; },
      // 잠시 물이 잦아들었다가 방향이 바뀐다.
      step(g) {
        if (g.t >= 82) { g.drift = -0.05; return; }
        if (g.drift > 0 && g.t >= 49) { g.drift = 0; news(g, '물이 잔잔해져요. 반격을 준비해요!'); }
        if (g.drift === 0 && g.t >= 56) { g.drift = -0.32; news(g, '물살이 바뀌었어요! 앞으로!'); }
      }
    },
    sparks: {
      // 불화살 한 발의 불씨는 가까이 붙은 다른 배 한 척에만 옮는다.
      step(g) {
        for (const e of g.en) {
          const b = e.burn;
          if (b?.type !== 'flame' || b.spread) continue;
          const f = g.en.find(u => !u.burn && Math.hypot(u.x - e.x, u.z - e.z) <= 3.6);
          if (!f) continue;
          b.spread = true; f.burn = { t: 2, t0: 2, dps: b.dps, type: 'flame', spread: true }; spot(g, f.x, f.z);
          if (!g.tk.lit) { g.tk.lit = true; news(g, '옆 배에도 불이 옮았어요!'); }
        }
      }
    }
  };
})();
if (typeof module !== 'undefined') module.exports = { STAGES, ROAD, TRICKS };
