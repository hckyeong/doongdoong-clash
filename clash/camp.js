// 도감: 게임 속 모습과 진짜 자료 사진을 나란히 보여 주고, 진짜로는 어떤 사람과 물건이었는지 알려 준다. 장수의 사진과 글은 clash/people.js, 병사와 배와 성은 clash/things.js, 유물은 game/relics.js에 있다. UNIT과 TREE의 글은 병사와 장수 강화 안내에도 쓴다.
const CAMP = (() => {
  const { snap } = STAGE3D, C = CLASH.C, W = 'concept/web/', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UNIT = { boat: ['불화살을 더 자주 쏴요', '맞은 배에 불이 붙어요'], panok: ['더 튼튼해지고 포를 세게 쏴요', '가장 튼튼하고 포도 가장 세요'], gunboat: ['포탄이 배 한 척을 더 꿰뚫어요', '모두 다섯 척을 꿰뚫어요'], bombboat: ['비격진천뢰가 더 넓게 터져요', '한 번에 세 개를 던져요'], foot: ['방패가 커져서 더 오래 버텨요', '가장 단단한 방패를 들어요'], archer: ['불화살을 더 자주 쏴요', '맞은 적에게 불이 붙어요'], cannon: ['포탄이 한 명을 더 꿰뚫어요', '모두 다섯 명을 꿰뚫어요'], bomb: ['비격진천뢰가 더 넓게 터져요', '한 번에 세 개를 던져요'], rider: ['더 튼튼해지고 창이 세져요', '가장 세게 찌르며 달려요'], hwacha: ['한 번에 열한 곳에 쏟아져요', '한 번에 열네 곳에 쏟아져요'], pojak: ['그물로 더 오래 묶어요', '그물로 가장 오래 묶어요'], joun: ['한 번에 두 척에 밥을 던져요', '한 번에 세 척에 밥을 던져요'], hwajeon: ['옆 배 한 척도 함께 태워요', '옆 배 두 척까지 함께 태워요'] };
  const TREE = {
    yi: [['물결 베기', '긴 칼로 앞을 넓게 베어요', '더 멀리 베어요', '세 번째 베기가 가장 커져요'], ['학익진', '판옥선이 날개처럼 늘어서 여덟 발을 쏴요', '여덟 발을 한 번 더 쏴요', '큰 학이 날아올라 모두 쓸어요'], ['거북선 돌격', '불을 뿜는 거북선이 적진까지 밀고 가요', '거북선 한 척이 더 달려요', '불로 된 용이 끝까지 태워요']],
    eo: [['큰 노 철썩', '노를 휘둘러 적을 밀어내요', '더 멀리 밀어내요', '큰 물결이 덮쳐요'], ['밀물', '파도가 앞의 배를 모두 밀어요', '파도가 한 번 더 와요', '커다란 고래가 싹 밀어내요'], ['물길 소용돌이', '적의 배를 한곳으로 끌어모아요', '물기둥이 솟아 적을 띄워요', '용오름이 빨아올렸다 쾅 떨어뜨려요']],
    na: [['뚝딱 고치기', '뒤에 서서 가장 다친 배를 한 척씩 고쳐요', '한 번에 더 많이 고쳐요', '한 번에 가장 많이 고쳐요'], ['뚝딱 수리', '나와 있는 배를 모두 고치고 방패를 씌워요', '한 번 더 고쳐요', '큰 도장이 쾅, 앞의 적을 밀어내요'], ['거북선 변신', '판옥선이 모두 거북선이 돼요', '변한 배마다 불을 뿜어요', '금빛 거북선이 나와 함께 싸워요']],
    gwak: [['백마의 옷자락', '말을 달리며 붉은 옷자락으로 휩쓸어요', '더 넓게 휩쓸어요', '흰 말이 앞으로 튀어나가요'], ['붉은 돌진', '적 사이를 뚫고 갔다가 돌아와요', '달린 길이 활활 타요', '불새가 날아와 덮쳐요'], ['붉은 옷 분신', '분신 셋이 적을 꾀어낸 뒤 펑 터져요', '넷이 되고 꽃잎 칼날이 돌아요', '큰 모란이 피며 한 번 더 터져요']],
    gwon: [['신기전 발사', '깃발을 내리면 신기전 세 발이 날아가요', '네 발이 날아가요', '다섯 발이 날아가요'], ['목책 세우기', '앞에 나무 울타리를 세워요', '말뚝이 솟아 적을 밀쳐요', '도깨비 성벽이 일어서 멈춰 세워요'], ['신기전 소나기', '하늘에서 신기전이 쏟아져요', '파란 불 신기전이 또 쏟아져요', '아주 큰 신기전이 쾅 떨어져요']],
    samyeong: [['얼음 붓질', '붓으로 적을 느리게 해요', '더 넓게 그어요', '얼음 꽃이 크게 피어요'], ['염주 굴리기', '큰 염주 세 알이 굴러가요', '네 알이 구르고 연꽃이 터져요', '큰 종이 세 번 울려요'], ['얼음 글씨', '적을 모두 얼려요', '얼음이 깨지며 또 아파요', '얼음 용이 날아와 다시 얼려요']],
    jeongun: [['방패 밀치기', '도깨비 방패로 적을 툭툭 밀어요', '방패가 더 넓게 닿아요', '세 번째 밀치기가 쾅 터져요'], ['앞장서라', '방패를 들고 내달려 적의 배를 밀어내요', '한 번 더 들이받아요', '커다란 도깨비가 앞장서 달려요'], ['총통 일제히', '총통 여섯 발을 잇달아 쏴요', '뒷줄이 여섯 발을 더 쏴요', '연기로 된 용이 훑고 가요']],
    gwonjun: [['각궁 쏘기', '멀리 있는 적을 하나씩 맞혀요', '세 번째 화살이 더 많이 꿰뚫어요', '세 번째 화살이 가장 많이 꿰뚫어요'], ['한 발 명중', '가장 센 적 하나를 겨눠 맞혀요', '화살이 셋으로 갈라져요', '매가 적을 낚아채 던져요'], ['편전 꿰뚫기', '작은 화살 셋이 세 줄을 꿰뚫어요', '넷이 되고 은빛 물살이 지나가요', '별똥별이 쏟아져요']],
    jeonggeol: [['화살 다발 던지기', '화살 다발을 던지면 우수수 쏟아져요', '더 많이 던져요', '가장 많이 던져요'], ['화살 배달', '우리 배가 모두 빨리 쏴요', '불화살도 떨어져요', '구름 배가 화살비를 뿌려요'], ['판옥선 부르기', '판옥선 두 척이 도우러 와요', '세 척이 물보라로 밀쳐요', '아주 큰 판옥선이 여덟 발을 쏴요']],
    simin: [['뜨거운 물 끼얹기', '바가지로 물을 끼얹어 적을 느리게 해요', '더 멀리 끼얹어요', '세 번째가 가장 크게 퍼져요'], ['끓는 물 붓기', '가마솥을 엎어 앞의 적을 멈칫하게 해요', '뜨거운 김에 또 데어요', '김으로 된 용이 덮쳐요'], ['진주성 지키기', '성을 고치고 잠깐 다치지 않게 해요', '유등이 떨어져 터져요', '큰 연꽃이 피어 적을 밀어내요']],
    deok: [['철퇴 내려치기', '쇠뭉치로 둘레의 적을 쿵 내려쳐요', '더 넓게 울려요', '세 번째가 가장 크게 울려요'], ['철퇴 쿵', '뛰어올라 내려쳐 적을 어질어질하게 해요', '돌기둥이 솟아 또 때려요', '호랑이 앞발이 쾅 내려쳐요'], ['쌍철퇴 회오리', '팽이처럼 돌며 앞으로 나아가요', '번개가 세 번 튀어요', '바람 호랑이가 물어 던져요']],
    munbu: [['깃발 창 찌르기', '긴 창으로 멀리 찔러요', '더 멀리 찔러요', '세 번째에 크게 휘둘러요'], ['비석 쿵', '북관대첩비가 떨어져 길을 막아요', '금빛 글자가 우수수 떨어져요', '돌거북이 발을 쿵 굴러요'], ['의병 모여라', '의병 다섯 명이 달려와요', '여섯 명이 횃불을 던져요', '산마루에서 화살비가 내려요']],
    heojun: [['탕약 던지기', '뒤에 서서 가장 다친 병사를 한 명씩 고쳐요', '한 번에 더 많이 고쳐요', '한 번에 가장 많이 고쳐요'], ['침 놓기', '앞에 선 적 셋을 따끔하게 해 멈춰 세워요', '산삼 덩굴이 둘레를 묶어요', '별자리 침이 모두에게 내려요'], ['동의보감 펼치기', '모두 고치고 쓰러진 병사 셋을 일으켜요', '꽃잎이 한 번 더 고쳐요', '학과 사슴이 모두 낫게 해요']]
  };
  // 가위바위보에서 이겼을 때만 나오는 맞대결 스킬: 하는 일, 어디에서 온 이야기인가
  const DUEL = {
    yi: ['판옥선 열두 척이 나타나 한꺼번에 포를 쏴요', '1597년 이순신이 “아직 열두 척의 배가 있습니다”라고 임금께 올린 글에서 왔어요'],
    eo: ['큰 물살이 싸움터를 덮쳐 적을 모두 밀어내요', '남해의 물길을 잘 알아 함대를 이끌던 일에서 왔어요'],
    jeongun: ['통나무만 한 화살 한 발로 일본 장수를 맞혀요', '천자총통으로 쏘던 아주 큰 화살, 대장군전에서 왔어요'],
    gwonjun: ['소리 나는 화살로 신호하면 우리 배가 모두 함께 쏴요', '날아가며 소리를 내던 조선의 신호 화살, 우는살(효시)에서 왔어요'],
    jeonggeol: ['쇠깃을 단 화살이 세 번 쏟아져요', '행주산성에 화살을 실어 나른 일과, 총통으로 쏘던 쇠깃 화살에서 왔어요'],
    gwak: ['산마다 횃불이 타올라 적이 놀라 달아나요', '다섯 갈래 횃불을 산 위에서 들어 군사가 많아 보이게 했다는 이야기에서 왔어요'],
    gwon: ['바위가 다섯 줄로 우르르 굴러가요', '행주산성에서 화살이 떨어지자 돌을 던지며 싸운 일에서 왔어요'],
    samyeong: ['호통 한 번에 적이 모두 얼어붙어요', '적의 장수 가토를 여러 번 만나 당당히 따진 일에서 왔어요. “그대의 머리가 조선의 보배”라고 했다는 이야기가 전해져요'],
    simin: ['짚으로 만든 군사 여덟이 나타나 활을 쏴요', '진주성에서 허수아비를 세워 적을 속인 꾀에서 왔어요'],
    deok: ['일본 장수를 번쩍 들어 메쳐요', '힘이 아주 세서 씨름과 힘겨루기 이야기가 많이 전해져요'],
    munbu: ['눈 속에 숨은 의병이 말을 타고 덮쳐요', '눈 내리는 추운 함경도에서 싸워 이긴 북관대첩에서 왔어요']
  };
  const FOE = { kobaya: '빠르게 몰려와 뱃머리로 들이받아요', seki: '가까이 와서 포를 쏴요', atake: '가장 크고 튼튼한 배예요', teppo: '겨눈 뒤 줄지어 선 배를 꿰뚫어요', horoku: '불단지를 던져 넓게 태워요', spear: '긴 창을 들고 떼 지어 와요', runner: '가장 빨라요', jochong: '셋이 함께 쏴 여럿을 꿰뚫어요', ozutsu: '큰 포탄이 넓게 터져요', armor: '갑옷이 두꺼워 화살이 튕겨요', kiba: '말을 달려 뒤쪽 병사까지 찔러요', kikko: '단단한 지붕을 쓰고 성벽까지 밀고 와요', grapple: '갈고리를 걸어 배를 못 움직이게 해요', bamboat: '뒤에 숨은 배까지 대나무로 막아 줘요' };
  const FORT = { keep: ['우리 성', '성벽 궁수가 가까운 적을 쏴요', '성 화포가 넓게 쾅 터져요', '신기전 일곱 발이 한꺼번에 날아가요'], fort: ['일본 바다 진영', '조총 망루가 가까운 배를 쏴요', '큰 통 대포가 넓게 터져요', '불화살이 네 곳에 떨어져요'], camp: ['일본 육지 진영', '조총 망루가 가까운 병사를 쏴요', '큰 통 대포가 넓게 터져요', '불화살이 네 곳에 떨어져요'] };
  const root = document.querySelector('#camp'), el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; if (cls) e.className = cls; if (html) e.innerHTML = html; parent && parent.append(e); return e; };
  const has = m => [M3_UNITS, M3_HEROES, M3_FOES, M3_BOSSES].some(l => l.size[m]), our = id => !!(C.heroes[id] || C.units[id]) || id === 'keep', name = (id, lv) => { const m = C.heroes[id] ? lv > 1 ? id + lv : id + 'A' : FORT[id] ? id + lv : lv > 1 ? id + lv : id; return has(m) ? m : has(id) ? id : 'foot'; }, shot = (id, lv, ...a) => FORT[id] ? snap('@' + name(id, lv), false, ...a) : snap(name(id, lv), our(id), ...a), big = (id, lv) => shot(id, lv, {}, '큰', 960);
  const JSK = { waki: [['뱃길 돌격', '배들이 한꺼번에 돌진해요', '판옥선 둘'], ['불화살 비', '배가 많이 모인 세 곳에 불이 떨어져요']], todo: [['찰떡 세례', '떡이 붙은 배는 못 움직여요', '궁수 배 셋'], ['토끼 뜀', '폴짝 뛰어 우리 배 한가운데에 내려앉아요']], kuki: [['쇠배 변신', '쇠판 세 장을 둘러요', '화포 배 둘'], ['갈고리 낚시', '뒤쪽 배 세 척을 앞으로 끌어가요']], kuru: [['문어 먹물', '먹물을 뒤집어쓴 배는 느리게 쏴요', '진천뢰 배 둘'], ['소용돌이', '배를 가운데로 빨아들였다가 튕겨 내요']], shima: [['털실 공 굴리기', '털실에 감긴 배는 못 움직여요', '궁수 배 셋'], ['고양이 일곱 마리', '고양이들이 배 일곱 척을 덮쳐요']], kame: [['등딱지 뱅글뱅글', '등딱지에 숨어 빙글빙글 부딪혀요', '판옥선 둘'], ['물기둥 퐁퐁', '물기둥 네 개가 배를 밀어내요']], kuroda: [['물소 뿔 돌진', '뿔로 밀고 들어와요', '보병 둘'], ['땅 가르기', '갈라진 땅 위의 병사가 다쳐요']], kato: [['호랑이 부르기', '호랑이가 성문까지 달려요', '궁수 셋'], ['가지창 찌르기', '한 줄로 길게 세 번 찔러요']], hide: [['황금 부채', '병사 다섯을 더 불러요', '화포 둘'], ['황금 나막신', '커다란 나막신이 세 곳을 쿵쿵 밟아요']], koni: [['졸음 가루', '모여 있는 병사가 쿨쿨 자요', '비격진천뢰 둘'], ['왕주판 쓸기', '병사를 튕겨 내고 군량도 조금 가져가요']], uki: [['대장 북 둥둥둥', '일본군이 힘을 얻어 빨리 때려요', '화포 둘'], ['왕팽이', '커다란 팽이가 다섯 곳을 통통 튀어요']], tachi: [['귤 굴리기', '귤을 밟은 병사가 넘어져요', '궁수 셋'], ['번개 여섯 갈래', '가까운 병사부터 여섯 명에게 옮겨 붙어요']] };
  // 일본 장수가 가위바위보에서 이겼을 때 쓰는 스킬: [무슨 일이 일어나나, 어디서 왔나]
  const JDUEL = {
    waki: ['커다란 미역이 솟아 우리 배를 모두 꽁꽁 묶어요', '한산도에서 이순신에게 진 뒤 섬에 숨어 미역을 먹으며 버텼다는 이야기에서 왔어요'],
    todo: ['달토끼가 떡방아를 세 번 쿵쿵쿵 찧어 배가 떡에 들러붙어요', '하얀 떡 세 개를 그린 도도 집안의 깃발에서 왔어요'],
    kuki: ['쇠판을 두른 고래가 뛰어올라 철퍼덕 떨어져요', '쇠를 두른 큰 배를 만들어 이름난 바다 장수였던 일에서 왔어요'],
    kuru: ['대왕 문어의 다리 여섯이 우리 배를 차례로 내려쳐요', '일본에서 물살이 아주 센 바다를 지키던 수군 집안에서 자란 일에서 왔어요'],
    shima: ['고양이 눈 시계가 나타나 우리 배만 느릿느릿 움직여요', '조선에 고양이 일곱 마리를 데려와 눈동자를 보고 시각을 알았다는 이야기가 전해져요'],
    kame: ['높이 쌓은 거북이 탑이 무너지며 우리 배 위로 쏟아져요', '이름의 첫 글자 ‘가메’가 거북이라는 뜻인 데서 왔어요'],
    kuroda: ['물소 떼가 다섯 줄로 우르르 달려요', '물소 뿔을 본뜬 커다란 금빛 뿔 투구에서 왔어요'],
    kato: ['땅에서 돌담이 하나, 둘, 셋 솟아 병사들을 튕겨 내요', '울산 서생포에 쌓은 돌성이 지금도 남아 있는 데서 왔어요'],
    hide: ['온통 금빛인 찻집이 쿵 떨어져 모두 눈이 부셔요', '뜯어서 옮길 수 있게 만든 황금 찻방을 가졌던 일에서 왔어요'],
    koni: ['약장의 서랍이 쏟아져 모두 에취 재채기를 해요', '약재를 팔던 상인 집안에서 태어난 일에서 왔어요'],
    uki: ['작은 화산섬이 솟아 불덩이 여덟 개를 뿜어요', '전쟁이 끝난 뒤 하치조섬이라는 화산섬으로 쫓겨나 쉰 해쯤 산 일에서 왔어요'],
    tachi: ['번개 칼 한 획이 싸움터를 가로질러요', '양아버지가 번개를 베었다고 전해지는 칼 이야기에서 왔어요']
  };
  // 도감과 영상 창에서 이름과 단계별 설명을 함께 쓴다. 기본 공격은 영상 목록에서 뺀다.
  function skills(u) {
    const h = C.heroes[u];
    if (!h) return (JSK[u] || []).map(([name, text, block], i) => ({
      id: C.foes[u].skills[i], kind: i ? '두 번째 스킬' : '첫 번째 스킬', name, text, hint: block ? '막는 방법 · ' + block : ''
    })).concat(JDUEL[u] ? { id: C.foeDuels[u].id, kind: '맞대결', name: C.foeDuels[u].name, text: JDUEL[u][0], hint: u === 'hide' ? '영상으로만 볼 수 있어요' : '가위바위보에서 지면 나와요' } : []);
    const list = h.sk.map(({ id }, i) => ({
      id, kind: i ? '필살기' : '스킬', name: TREE[u][i + 1][0], levels: TREE[u][i + 1].slice(1), slot: i + 1
    }));
    if (h.duel) list.push({ id: h.duel.id, kind: '맞대결', name: h.duel.name, text: DUEL[u][0], hint: '가위바위보에서 이기면 나와요' });
    return list;
  }
  // 여덟 전투에 나오는 것을 바다와 육지로 모은다. 진짜 자료가 있는 것만 보여 준다
  const of = side => { const L = ROAD.filter(i => i.startsWith(side)).map(i => C.stages[i]), all = f => [...new Set(L.flatMap(f))].filter(q => PEOPLE[q] || THINGS[q]); return { cards: all(S => S.cards).sort((a, b) => C.units[a].cost - C.units[b].cost), heroes: L[0].heroes, gens: all(S => S.gens), foes: all(S => [...S.waves.map(w => w[1]), ...S.loop[2].flat().map(w => w[0])]) }; }, S1 = of('sea'), S2 = of('land'), label = id => (C.heroes[id] || C.units[id] || C.foes[id])?.name || FORT[id][0], shorten = id => label(id).replace('비격진천뢰', '진천뢰').replace('일본 ', '');
  // 갈래 안에서 같은 줄에 놓일 두 무리를 차례로 묶는다.
  const TABS = [
    ['조선 장수', [['바다 장수', S1.heroes], ['육지 장수', S2.heroes]]],
    ['일본 장수', [['바다 장수', S1.gens], ['육지 장수', S2.gens], ['전쟁을 일으킨 사람', ['hide']]]],
    ['병사와 성', [['조선 바다', S1.cards], ['조선 육지', S2.cards], ['일본 바다', S1.foes], ['일본 육지', S2.foes], ['성과 진영', ['keep', 'fort', 'camp']]]],
    ['유물 카드', [['1592년', ROAD.slice(0, 4)], ['1593년', ROAD.slice(4, 6)], ['1597~1598년', ROAD.slice(6)]]]
  ];
  const last4 = ['yi', 'waki', 'panok', 'sea1'], tabOf = u => TABS.findIndex(t => t[1].some(g => g[1].includes(u))), $ = q => root.querySelector(q);
  const book = `<svg viewBox="0 0 48 44" aria-hidden="true">
    <g stroke="#171f40" stroke-width="3.4" stroke-linejoin="round">
      <path d="M3 9Q14 5 24 11Q35 5 45 9V39Q31 35 24 41Q17 35 3 39Z" fill="#f4432a"/>
      <path d="M6 4Q17 2 24 8Q31 2 42 4V33Q32 31 24 37Q16 31 6 33Z" fill="#fff4c4"/><path d="M24 8V36" stroke-width="2"/>
      <path d="M11 12 19 14M11 18 19 20M11 24 16 25M29 14 37 12M29 20 37 18M29 26 35 24" stroke="#a55e33" stroke-width="2.3" stroke-linecap="round"/>
    </g></svg>`;
  const lens = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="13" r="9.5" fill="#bef4ff" stroke="#192141" stroke-width="3"/><path d="M21 21 29 29" stroke="#192141" stroke-width="5" stroke-linecap="round"/><path d="M8 13H18M13 8V18" stroke="#192141" stroke-width="2.7" stroke-linecap="round"/></svg>';
  let id = 'yi', lv = 1, tab = -1, tale = true, c, raf = 0, fx = null, now = 0, last = 0, img = null;

  // 갈래와 찾기 목록은 그대로 두고, 종이 안의 자료와 설명만 넘겨 읽는다.
  function build() {
    root.innerHTML = `<div class="cp-bar kt-panel">
      <h2 class="kt-out">${book}도감</h2>
      <div class="cp-tabs" role="group" aria-label="도감 갈래">${TABS.map(([t], i) => `<button type="button" class="btn" data-t="${i}">${t}</button>`).join('')}</div>
      <button type="button" class="btn cp-map" aria-label="전투 지도로 돌아가기">지도</button>
    </div><div class="cp-pick"></div>
    <div class="cp-main kt-in">
      <div class="cp-top"><div class="cp-head"></div><div class="cp-view" role="group" aria-label="읽을 내용">
        <button type="button" class="btn" data-view="story">진짜 이야기</button>
        <button type="button" class="btn" data-view="skill">게임 속 기술</button>
      </div></div>
      <div class="cp-page" tabindex="0" aria-label="도감 내용">
        <div class="cp-show"><div class="cp-stage"><h3 class="kt-out">게임 속 모습</h3>
          <canvas width="720" height="600" aria-hidden="true"></canvas></div>
          <div class="cp-forms" role="group" aria-label="모습 미리 보기"></div></div>
        <figure class="cp-real"></figure><div class="cp-info"></div>
      </div>
    </div><div class="cp-rel kt-in" tabindex="0" hidden></div>`;
    c = $('canvas').getContext('2d');
    root.addEventListener('click', act);
  }
  // 도감 안의 단추만 처리해 출처 링크는 원래 동작을 유지한다.
  function act(e) {
    const b = e.target.closest('button');
    if (!b || b.dataset.demo) return;
    const { t, u, view, form } = b.dataset;
    if (form) return grade(+form);
    if (b.matches('.cp-map')) return window.__clash.toMap();
    SOUND.play('pick');
    if (t != null) turn(+t);
    else if (u) tab === 3 ? relic(u) : pick(u);
    else if (view) {
      tale = view === 'story';
      info();
      $('.cp-page').scrollTop = $('.cp-info').offsetTop;
    } else if (b.matches('.cp-zoom')) {
      const large = $('.cp-page').classList.toggle('big');
      b.setAttribute('aria-label', large ? '사진 작게 보기' : '사진 크게 보기');
      $('.cp-page').scrollTop = 0;
    } else if (b.matches('.cp-train')) train();
  }
  // 실제 강화 창을 열 때만 싸움터 덮개를 보이고 돌아오면 보던 장수와 글 위치를 유지한다.
  function train() {
    const field = document.querySelector('#cl .cl-field'), box = field.querySelector('.cl-team');
    const y = $('.cp-page').scrollTop;
    close();
    field.hidden = false;
    box.hidden = false;
    TRAIN.open(box, id, () => {
      box.hidden = field.hidden = true;
      root.hidden = false;
      info();
      $('.cp-page').scrollTop = y;
      $('.cp-train').focus({ preventScroll: true });
      last = 0;
      raf = requestAnimationFrame(loop);
    });
  }
  // 선택된 버튼에 공통 노란색과 읽기 도구용 상태를 함께 붙인다.
  function select(q, key, value) {
    for (const b of root.querySelectorAll(q)) {
      const on = b.dataset[key] === String(value);
      b.setAttribute('aria-pressed', on);
      b.classList.toggle('on', on);
    }
  }
  // 모형을 그릴 수 없는 기기에서는 장수 얼굴이나 실제 자료 사진을 보여 준다.
  function still(u) { return W + (PEOPLE[u] ? 'face_' : 'real_') + u + '.webp'; }
  // 왼쪽 두 열에 장수 문장과 이름 또는 획득한 유물의 테두리를 표시한다.
  function turn(n, u = last4[n]) {
    tab = n;
    select('[data-t]', 't', n);
    const box = $('.cp-pick');
    box.replaceChildren();
    box.classList.toggle('jp', n === 1);
    box.scrollTop = 0;
    for (const [t, list] of TABS[n][1]) {
      const row = el('div', 'cp-row', `<h3>${t}</h3>`, box);
      for (const q of list) {
        const r = n === 3 && GROWTH.relic(q);
        const src = r ? W + RELICS[q].img + '.webp' : PEOPLE[q] ? still(q) : shot(q, 1)?.toDataURL() || still(q);
        const pic = r && !r.grade ? REWARD.CHEST : `<img src="${src}" alt="">`;
        const name = r ? REWARD.place(q).split(' ')[0] : shorten(q);
        const cls = r ? 'rel mt' + r.grade : PEOPLE[q] ? 'face' : 'unit';
        const tier = C.tier[q] ? `<small>${TIER.mark(q)}${TIER.name(q).replace(' ', '<i>&nbsp;')}</i></small>` : '';
        el('button', 'cp-one ' + cls, `${pic}<span>${name}${tier}</span>${tier ? TIER.stats(q, true) : ''}`, row).dataset.u = q;
      }
    }
    $('.cp-main').hidden = n === 3;
    $('.cp-rel').hidden = n !== 3;
    n === 3 ? relic(u) : pick(u);
  }
  // 선택된 항목이 가려진 경우에만 목록을 민다.
  function mark(u) {
    select('.cp-one', 'u', u);
    const p = $('.cp-pick'), b = $('.cp-one.on');
    if (b.offsetTop < p.scrollTop || b.offsetTop + b.offsetHeight > p.scrollTop + p.clientHeight)
      p.scrollTop = b.offsetTop - p.clientHeight / 2;
  }
  // 유물 카드: 받은 것은 사진과 이야기, 못 받은 것은 상자와 받는 방법
  function relic(k) {
    last4[3] = k; const r = GROWTH.relic(k), d = RELICS[k], box = $('.cp-rel'), at = REWARD.place(k), n = GROWTH.stars3(k); mark(k); box.scrollTop = 0;
    const st = `<p role="img" aria-label="별 ${n}개">${[1, 2, 3].map(i => REWARD.star(i <= n)).join('')}</p>`;
    box.innerHTML = r.grade ? `${REWARD.card(r)}<div><h2>${d.name}</h2>${st}<h3>진짜는 언제 만들었을까요?</h3><p>${d.when}</p><h3>지금은 어디에 있을까요?</h3><p>${d.where}</p>${r.grade < 3 ? `<h3>${REWARD.METAL[r.grade + 1]}테두리로 바꾸려면</h3><p>${at}에서 적의 힘을 ‘${REWARD.HARD[r.grade]}’으로 놓고 이겨요.</p>` : ''}</div>` : `<div class="cp-back">${REWARD.CHEST}</div><div><h2>${d.name}</h2>${st}<p>${at}에서 이기면 받아요. 적의 힘이 셀수록 테두리가 동, 은, 금으로 바뀌어요.</p></div>`;
  }
  // 고른 인물이나 물건의 소개와 사진을 채우고 첫 모습부터 보여 준다.
  function pick(u) {
    id = last4[tab] = u;
    lv = 1;
    fx = null;
    img = big(id, 1);
    mark(u);
    const man = PEOPLE[id], P = man || THINGS[id], jo = our(id), full = man ? P.full : label(id);
    const title = { yi: '난중일기', eo: '임진장초', na: '나대용 생가', jeongun: '정운공 순의비', gwonjun: '여수 선소 유적', jeonggeol: '행주산성', panok: '각선도본' }[id];
    $('.cp-head').innerHTML = `<div class="cp-life"><h2>${full}</h2>${P.hanja ? `<b>${P.hanja}</b>` : ''}<span>${P.life}</span><strong class="${jo ? 'jo' : 'jp'}">${jo ? '조선' : '일본'}${man ? ' 사람' : FORT[id] ? '' : '군'}</strong></div>
      <p>${!man && P.real !== full ? `<b>진짜 이름 ${P.real}</b> · ` : ''}${P.one}</p>`;
    const page = $('.cp-page');
    page.classList.remove('big');
    page.scrollTop = 0;
    $('.cp-real').innerHTML = `<h3>실제 자료${title ? ` <b>${title}</b>` : ''}</h3>
      <button class="cp-zoom" type="button" aria-label="사진 크게 보기"><img src="${W}real_${id}.webp" alt="${P.pic.alt}">${lens}</button>
      <figcaption><p>${P.pic.cap}</p><small>${credit(P.pic)}</small></figcaption>`;
    $('.cp-forms').innerHTML = [1, 2, 3].map(i => `<button class="btn" type="button" data-form="${i}"><img src="${shot(id, i)?.toDataURL() || still(id)}" alt="">${i}단계</button>`).join('');
    select('[data-form]', 'form', lv);
    $('.cp-stage h3').innerHTML = C.tier[id] ? `${TIER.mark(id)} ${TIER.name(id)}` : '게임 속 모습';
    $('.cp-show .tr-stats')?.remove();
    if (C.tier[id]) $('.cp-stage').insertAdjacentHTML('afterend', TIER.stats(id));
    $('.cp-stage').classList.toggle('foe', !jo);
    $('.cp-stage').classList.toggle('land', jo && !S1.cards.includes(id) && !S1.heroes.includes(id));
    if (!img) {
      img = new Image();
      img.src = still(id);
    }
    info();
    paint();
  }
  // 단계 단추로 미리 보는 모습은 저장된 장수 강화를 바꾸지 않는다.
  function grade(n) {
    if (n === lv) return;
    const up = n > lv, next = big(id, n);
    lv = n;
    SOUND.play(up ? 'evolve' : 'pick', { lv });
    if (up && next && !calm) fx = { b: now, lv: n, img: next };
    else { fx = null; img = next || img; }
    select('[data-form]', 'form', lv);
    if (!tale) info();
  }
  const link = (u, t) => u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t, steps = (l, level = lv) => `<ol>${l.map((s, k) => `<li class="${k < level ? 'on' : ''}"><i>${k + 1}</i><span>${s}</span></li>`).join('')}</ol>`;
  // 사진 밑에는 만든 사람, 소장처, 이용 조건을 늘 함께 적는다
  const credit = p => [link(p.page, p.title), !(p.holder || '').includes(p.author) && p.author, p.holder && `${p.holder.replace(/ 소장$/, '')} 소장`, link(p.licenseUrl, p.license), /commons\.wikimedia/.test(p.page) && '위키미디어 공용', /^CC BY/.test(p.license) && (p.crop ? '크기를 줄이고 일부를 잘랐음' : '크기를 줄였음')].filter(Boolean).join(', ');
  // 장수는 사람, 병사와 배와 성은 물건으로 묻는다. 틀은 똑같다
  const ASK = { man: ['어떤 사람이었을까요?', '임진왜란 때 무엇을 했을까요?', '게임에서는 왜 이렇게 생겼을까요?', '지금은 어디에서 볼 수 있을까요?'], thing: ['진짜로는 무엇일까요?', '임진왜란 때는 어떻게 썼을까요?', '게임에서는 왜 이렇게 생겼을까요?', '지금은 어디에서 볼 수 있을까요?'] };
  const GRADE = ['', '하급', '중급', '상급'], grow = (n, l) => l.map(k => Math.round(n * k)).join(' → '), dl = l => `<dl>${l.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;
  // 진짜 이야기와 게임 속 기술은 사진 아래 같은 자리에 번갈아 표시한다.
  function info() {
    const man = PEOPLE[id], P = man || THINGS[id], h = C.heroes[id], u = C.units[id], f = C.foes[id];
    const box = $('.cp-info');
    box.replaceChildren();
    select('[data-view]', 'view', tale ? 'story' : 'skill');
    if (tale) { const T = el('div', 'cp-tale', ASK[man ? 'man' : 'thing'].map((q, i) => `<div><h3>${q}</h3><p>${[P.who, P.war, P.look, P.see][i]}</p></div>`).join(''), box); el('p', 'cp-src', `<b>더 읽어 보기</b> ${P.src.map(([t, a]) => link(a, t)).join(' · ')}`, T); return; }
    const S = el('div', 'cp-skill', '', box), K = C.foe;
    // 기술을 펼친 장수의 칸에만 첫 그림을 붙인다.
    const part = (n, kind, name, more) => el('div', `cp-branch b${n}`, `<div class="cp-kind">${kind}</div>${name ? `<h3>${name}</h3>` : ''}${man && n ? DEMO.button(id, n - 1, 'cp-film') : ''}${more}`, S);
    if (h) {
      const mine = GROWTH.roster(S1.heroes.includes(id) ? 'sea1' : 'land1').some(r => r.h === id && r.open);
      const levels = mine && GROWTH.HERO.lv(id);
      const guide = el('div', 'cp-guide', '<p>싸움이 끝나면 모은 별로 장수의 기술을 키워요. 두 번 키우면 2단계 모습, 다섯 번 키우면 3단계 모습이 돼요.</p>', S);
      if (mine) el('button', 'btn on cp-train', '장수 강화', guide);
      TREE[id].forEach((n, i) => {
        const current = mine ? `<span class="cp-dots" role="img" aria-label="${levels[i] ? '지금 ' + levels[i] + '단계' : '아직 잠겨 있어요'}">${[1, 2, 3].map(k => `<i class="${k <= levels[i] ? 'on' : ''}"></i>`).join('')}</span>` : '';
        part(i, ['기본 공격', '스킬', '필살기'][i] + current, n[0], steps(n.slice(1), mine ? levels[i] : lv));
      });
      const D = DUEL[id];
      part(3, '맞대결 스킬', D ? h.duel.name : '', D ? `<p>${D[0]}. 가위바위보에서 이겼을 때만 나와요.</p><p>${D[1]}.</p>` : '<p>뒤에서 고치는 장수라 맞대결을 하지 않아요.</p>');
      return;
    }
    if (FORT[id]) { part(0, '단계마다 느는 무기', '', steps(FORT[id].slice(1))); part(1, '단계가 오르면', '', '<p>체력과 공격력이 오르고 무기가 하나씩 늘어요.</p>'); return; }
    if (u) { part(0, '하는 일', u.job, steps([u.guard ? '뒤에 다른 병사가 있으면 방패로 막아 덜 다쳐요' : '기본 모습이에요', ...UNIT[id]])); part(1, '단계마다 세지는 힘', '', dl([['등급', GRADE[u.tier]], ['부르는 군량', u.cost], ['강화하는 군량', C.grow.up[u.tier].join(' → ')], ['체력', grow(u.hp, C.grow.unit)], u.dmg ? ['공격', grow(u.dmg, C.grow.unit)] : ['나눠 주는 밥', grow(u.heal, C.grow.hit)]])); return; }
    if (man) JSK[id].forEach((n, i) => part(i + 1, i ? '두 번째 스킬' : '첫 번째 스킬', n[0], `<p>${n[1]}.</p>${n[2] ? `<p>막는 방법: <em>${n[2]}</em></p>` : ''}`)), part(3, '맞대결 스킬', C.foeDuels[id].name, `<p>${JDUEL[id][0]}. ${id === 'hide' ? '히데요시는 싸움에 나오지 않아서 영상으로만 볼 수 있어요' : '가위바위보에서 우리가 졌을 때만 나와요'}.</p><p>${JDUEL[id][1]}.</p>`); else part(1, '싸우는 방법', '', `<p>${FOE[id]}.</p>${f.best ? `<p>잘 통하는 병사: <em>${C.units[f.best].name}</em></p>` : ''}`);
    part(0, '단계마다 세지는 힘', '', dl([...man ? [] : [['등급', GRADE[f.tier]]], ['물리치면', `군량 ${man ? f.food : [0, 1, 2].map(n => f.food + n).join(' → ')}`], ['체력', grow(f.hp, man ? [1, 1.35, 1.7] : K.unit)], ['공격', grow(f.dmg, man ? K.boss : K.unit)]]));
  }
  // 도감을 보는 동안만 모형을 움직인다.
  const beat = SIXTY();
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (!beat(t)) return;
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
    last = t;
    now += dt;
    if (tab !== 3 && !$('.cp-page').classList.contains('big')) paint();
  }
  // 무대 위 모형을 살짝 띄우고 단계가 오르면 변신 효과를 재생한다.
  function paint() {
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 720, 600);
    const q = fx ? now - fx.b : 9; if (fx && q > 0.55 && img !== fx.img) img = fx.img; if (!img?.width) return; const s = Math.min(436 / img.height, 600 / img.width), k = q > 0.55 && q < 0.8 ? 1 + 0.12 * Math.sin((q - 0.55) / 0.25 * Math.PI) : 1, bob = calm ? 0 : Math.sin(now * 2) * 4, iw = img.width * s * k, ih = img.height * s * k; c.imageSmoothingQuality = 'high'; c.drawImage(img, 360 - iw / 2, 528 - ih + bob, iw, ih);
    if (fx) { if (q > FXH.evolve.dur) fx = null; else { c.save(); FXH.evolve.draw(c, q, { x: 360, y: 524, w: 210, h: Math.min(330, ih * 0.8), lv: fx.lv, calm }); c.restore(); } }
  }
  // 열 때 지정한 항목이 없으면 갈래와 마지막으로 보던 항목을 복원한다.
  function open(u) {
    root.hidden = false;
    if (!c) build();
    const n = u ? tabOf(u) : tab;
    turn(n < 0 ? 0 : n, n < 0 ? undefined : u);
    last = 0;
    if (!raf) raf = requestAnimationFrame(loop);
  }
  // 닫힌 도감은 다음 프레임을 그리지 않는다.
  function close() {
    root.hidden = true;
    cancelAnimationFrame(raf);
    raf = 0;
  }
  // 지정한 시간만큼 모형과 효과를 진행한다.
  function step(d) { now += d; paint(); }
  return { UNIT, TREE, skills, big, open, close, step, grade, get id() { return id; } };
})();
