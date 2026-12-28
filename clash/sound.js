// 한 겹마다 독립된 파형을 만들고 전투에서는 합쳐 둔 한 채널만 재생한다.
const SOUND = (() => {
  const R = 24000, tau = Math.PI * 2, bank = new Map(), list = [];
  const frequent = new Set('archer firearrow foot spear sword teppo hit ting poof shield yi_hit gwak_hit eo_hit na_hit gwon_hit samyeong_hit grain fort_arrow fort_gun'.split(' '));
  let group, bus;
  // 한 악기의 시작 시각, 길이, 기준음, 세기, 끝음을 묶는다.
  function note(kind, at, d, f, amp = 1, end = f) { return {kind, at, d, f, amp, end}; }
  // 일정 간격의 연타에 강약을 준다.
  function roll(kind, at, step, d, freqs, amp = 1) {
    return freqs.map((f,i) => note(kind, at+i*step, d, f, amp*(i%2 ? .82 : 1)));
  }
  // 한 소리의 악보와 실험실 표시 정보를 함께 등록한다.
  function add(id, name, duration, level, parts) {
    const layers = Object.keys(parts);
    list.push({id,name,group,layers});
    bank.set(id,{id,bus,duration,level,layers,parts:Object.values(parts).map(p=>[p].flat()), cache:[], turn:0, last:-10});
  }
  // 자주 쓰는 북과 나무, 쇳소리, 바람, 폭발의 기본 음색을 정한다.
  function drum(t,f=94,d=.4,a=1) { return note('북',t,d,f,a); }
  function wood(t,f=580,a=1) { return note('목',t,.092,f,a); }
  function ring(t,f,d=.5,a=.6) { return note('쇠',t,d,f,a); }
  function wind(t,d,f,end,a=1) { return note('풍',t,d,f,a,end); }
  function burst(t,d,f,end,a=1) { return note('탄',t,d,f,a,end); }
  function bass(t,d=.52,f=58,a=1) { return note('쿵',t,d,f,a); }
  function string(t,f,d=.3,a=1) { return note('현',t,d,f,a); }
  function flame(t,d,a=1) { return note('불',t,d,460,a,1560); }

  group='화면'; bus='화면';
  add('pick','카드 고르기',.19,.29,{딸깍:wood(0,810),가락:string(.016,670,.16),반짝:ring(.03,1320,.12,.24)});
  add('place','병사 내보내기',.38,.4,{큰북:drum(0,122,.32),발걸음:[wood(.08,270),wood(.19,320)],흙먼지:burst(.075,.27,1300,330)});
  add('no','잠깐만',.28,.32,{나무:[wood(0,380),wood(.105,290)],울림:drum(.1,144,.18),바람:wind(0,.2,920,240)});
  add('learn','기술 배우기',.98,.43,{두루마리:wind(0,.28,460,2260),가야금:roll('현',.09,.09,.49,[370,554,740,988]),징:ring(.36,278,.62),북:drum(.36)});
  add('evolve','새 모습',1.5,.67,{모으기:wind(0,.61,170,2400),가락:roll('현',.04,.098,.26,[277,370,494,554,740],.43),큰북:drum(.55,88,.68,1.5),빛줄기:[ring(.55,369,.94),ring(.59,745,.82)],불꽃:burst(.55,.74,2700,280,1.5)});
  add('star','별 하나',.64,.38,{딸랑:ring(0,987,.57),별빛:ring(.08,1480,.55,.36),현:string(.015,494,.38)});
  add('win','승리',2.5,.6,{태평소:roll('태',0,.26,.33,[370,494,554,740,554,830]).concat(note('태',1.56,.83,740)),징:[ring(0,182,1),ring(1.56,185,.94)],장구:roll('북',0,.26,.31,[128,215,170,110,226,180,94]),꽹과리:ring(1.56,760,.7)});
  add('lose','다시 도전',1.5,.42,{대금:roll('대',0,.31,.48,[494,415,370,415]),현:roll('현',0,.31,.56,[247,207,185,207]),북:drum(.93,120,.52,.55)});
  for(const [id,name,f,g] of [['open','펼치기',350,710],['close','접기',710,350]])
    add(id,name,.32,.3,{종이:wind(0,.24,f,g*3),나무:wood(.13,g),현:string(.03,f,.27)});

  group='조선 병기'; bus='무기';
  add('archer','활',.28,.23,{활시위:string(0,276,.24),깃털:wind(.02,.245,2780,860),화살대:wood(0,880,.52)});
  add('firearrow','불화살',.37,.26,{활시위:string(0,226),불길:flame(.02,.35),깃털:wind(0,.28,3200,960)});
  add('foot','창 찌르기',.22,.22,{창대:wood(.047,460),바람:wind(0,.14,580,2380),창끝:ring(.06,1140,.15,.38)});
  add('shield','방패',.38,.32,{나무:wood(0,355),쇠테:ring(.008,632,.36),울림:drum(0,142,.25)});
  add('cannon','화포',.62,.52,{점화:burst(0,.085,2700,750),포성:bass(.006,.48,72),연기:burst(.01,.61,820,95,1.3),포신:ring(.01,246,.26,.34)});
  add('bomb','비격진천뢰 던지기',.51,.37,{탄성:string(0,154,.36),북:drum(0,159,.24),날기:wind(.035,.47,410,2180)});
  add('boom','비격진천뢰 폭발',1.05,.7,{불꽃:burst(0,.18,2800,230),폭발:bass(0,.85,55,1.3),연기:burst(.01,1,680,88,1.6),파편:roll('쇠',.06,.049,.24,[480,730,380,920],.24)});
  add('panok','판옥선 함포',.84,.52,{함포:bass(0,.56,65),뱃전:wood(.018,233),포연:burst(0,.47,1450,150),물보라:wind(.08,.75,450,1900)});
  add('drum','큰북 둥둥',.94,.59,{북채:[wood(0,460,.47),wood(.215,428,.5)],북가죽:[drum(0),drum(.215,86,.69,1.15)],울통:[bass(0,.35,69,.48),bass(.215,.72,62,.66)]});
  add('gun','성의 대포',2.1,.91,{점화:burst(0,.19,3150,410,1.3),대포:bass(0,1.12,54,1.7),천둥:burst(.004,1.22,980,72,2),산울림:[bass(.32,1,65,.62),burst(.58,1.5,490,88,.86),bass(.87,1.21,59,.39)],쇠통:ring(.01,174,.78,.47)});

  group='이순신'; bus='장수';
  add('yi_hit','물결 베기',.52,.42,{칼바람:wind(0,.27,520,2780),칼날:ring(.09,694,.43),물결:burst(.08,.43,1550,220),무게:drum(.09,108,.32)});
  const shots = Array.from({length:8},(_,i)=>.75+i*.16);
  add('yi1','학익진 포격',2.6,.71,{신호:note('대',0,.73,370,.8,554),일제사격:shots.map((t,i)=>bass(t,.53,58+i%3*7)),화약:shots.map(t=>burst(t,.33,1950,150,1.4)),물기둥:shots.map(t=>wind(t+.08,.63,240,1480)),징:ring(.75,186,1.83)});
  add('yi','거북선 돌격',2.8,.76,{물살:wind(0,2.78,210,1920,1.4),용뿔나팔:[note('뿔',.55,1.85,104,1,172),note('뿔',.55,1.62,156,.55,258)],돌격:[bass(.55,.95),bass(1.41,1.23)],철갑:roll('쇠',.55,.26,.64,[186,227,174,208,142],.52),화르륵:[flame(.55,2.24,1.16),burst(.55,.65,1720,380,.78),wind(.55,2.18,320,1180,.78)]});
  group='곽재우';
  add('gwak_hit','백마의 옷자락',.48,.36,{
    말발굽:[wood(.02,306),wood(.099,392,.78)],발디딤:drum(.02,112,.26,.65),
    옷자락:[wind(0,.26,330,1980),wind(.15,.32,1630,280)],펄럭임:burst(.17,.26,1170,430,.61)});
  add('gwak1','붉은 돌진',1.5,.6,{
    말발굽:[.25,.32,.46,.56,.85,.92,1.06,1.16].map((t,i)=>wood(t,i%2?285:380)),
    달리기:[wind(.25,.45,320,2200),wind(.85,.4,2200,320)],
    옷자락:[.19,.38,.8,1.04].map(t=>wind(t,.32,1450,340,.84)),
    큰북:[drum(0),drum(.25),drum(.85),drum(1.21,112,.29)]});
  add('gwak','붉은 옷 분신',5.2,.76,{옷자락:[wind(0,.68,230,2100),wind(.6,.8,2410,360),wind(3.88,.76,320,2300)],갈라짐:[ring(.6,415,1.6),ring(.61,628,1.3)],불씨:flame(.6,4.55,.72),맥박:roll('북',.6,.5,.46,[88,126,105,144,125,166,155,197],.61),폭발:[bass(4.6,.6,58,1.6),burst(4.6,.6,1960,120,1.6)]});

  group='어영담';
  add('eo_hit','큰 노 철썩',.52,.36,{
    노젓기:wind(0,.17,340,1340),노끝:wood(.105,257,.68),물장구:burst(.1,.41,2100,210,1.35),
    물방울:roll('목',.14,.045,.12,[680,950,550,830],.32),물밑:drum(.105,116,.3)});
  add('eo1','밀물',1.9,.57,{
    너울:wind(0,.69,90,380),파도벽:wind(.45,.8,260,1650,1.6),
    물기둥:[.45,.67,.92].map(t=>burst(t,.57,670,125,.9)),
    물거품:wind(.85,1.05,2150,340),파도밑:[bass(.45,.63,68),bass(1.19,.68,56,.81)]});
  const spins=[.5,1.2,1.8,2.3,2.72,3.08,3.38];
  add('eo','물길 소용돌이',3.9,.61,{
    물결:wind(0,.64,720,155),빨려들기:wind(.5,3.4,110,435,1.24),
    회오리:spins.map((t,i)=>wind(t,.81-i*.072,1700+i*95,210)),
    물보라:spins.map(t=>burst(t+.14,.37,1250,320,.67)),
    깊은물:spins.map((t,i)=>bass(t,.48,84-i*5,.7))});

  group='나대용';
  add('na_hit','나무망치',.49,.39,{
    휘두르기:wind(0,.14,1140,260),망치:wood(.09,247,1.3),
    나무판:drum(.09,126,.36),나뭇조각:burst(.095,.22,1380,280,.74)});
  const repairs=[.5,.63,.84,1,1.16];
  add('na1','뚝딱 수리',1.8,.52,{
    준비:wind(0,.51,295,1080,.62),망치:repairs.map((t,i)=>wood(t,i%2?465:280)),
    판자:repairs.map(t=>drum(t,158,.19,.72)),쇠못:repairs.map(t=>ring(t,875,.15,.28)),
    완성:[ring(1.28,740,.51),ring(1.36,1108,.44,.43)]});
  const joints=[.6,.83,1.08,1.32,1.55];
  add('na','거북선 변신',2.4,.61,{
    망치:roll('목',0,.16,.15,[275,382,298]),나무틀:joints.map(t=>wood(t,245,1.14)),
    철갑:joints.map((t,i)=>ring(t+.055,376+i*52,.32)),
    맞물림:joints.map(t=>burst(t,.18,1420,330,.88)),뿔나팔:note('뿔',1.67,.73,141,.79,212)});

  group='권율';
  add('gwon_hit','신기전 발사',.68,.34,{
    시위:string(0,242,.19,.62),화살:[0,.042,.08].map(t=>wind(t,.27,680,2400,.7)),
    폭죽:[.3,.37,.426].map(t=>burst(t,.23,2020,270)),불통:roll('북',.3,.07,.23,[155,179,128],.8)});
  add('gwon1','목책 세우기',1.5,.55,{
    나무끌기:wind(0,.49,210,840),말뚝:roll('목',.5,.31,.14,[331,284,241],1.2),
    땅울림:roll('쿵',.5,.31,.38,[82,74,66]),흙먼지:[.5,.81,1.12].map(t=>burst(t,.34,910,160))});
  const volleys=[1.3,1.75,2.2];
  add('gwon','신기전 소나기',3,.62,{
    심지:flame(0,1.3,.42),신호:note('대',.48,.75,370,.44,554),
    화살비:volleys.map(t=>wind(t,.45,2570,490,1.16)),
    연쇄폭발:volleys.flatMap(t=>[0,.08,.19,.27].map(dt=>burst(t+dt,.29,1870,180,.88))),
    포성:volleys.map(t=>bass(t,.76,76))});

  group='사명대사';
  add('samyeong_hit','얼음 붓질',.54,.34,{
    붓끝:wind(0,.34,470,2070),먹물:burst(.076,.23,730,270,.58),
    얼음금:roll('목',.22,.037,.08,[930,742,1250,824],.71),결정:ring(.235,1140,.3,.46)});
  const beads=[.4,.56,.71,.85,.98,1.1,1.21,1.31,1.4,1.48];
  add('samyeong1','염주 굴리기',2.2,.49,{
    손짓:wind(0,.47,270,1220,.67),나무구슬:beads.map((t,i)=>wood(t,478+i%3*87,1-i*.042)),
    굴림:beads.map(t=>burst(t,.14,825,310,.44)),줄떨림:string(.42,195,1.06,.58),
    여운:ring(1.49,554,.71,.52)});
  add('samyeong','얼음 글씨',4.9,.61,{
    붓놀림:[wind(0,.49,480,1460),wind(.31,.39,1840,310)],
    얼어붙기:[burst(.7,.49,2450,310,1.35),drum(.7,115,.47),...roll('목',.7,.046,.11,[710,886,580,940])],
    서리:[ring(.7,554,2.6,.49),ring(.78,832,2.29,.32),wind(1.01,3.22,490,1770,.48)],
    깨짐:[bass(4.2,.68,72),burst(4.2,.7,2700,290,1.6)],
    얼음조각:roll('쇠',4.2,.046,.36,[755,1240,845,1087,681,1405,904,699],.44)});

  group='기술과 맞대결';
  add('cast','기술 시작',.8,.56,{칼바람:wind(0,.4,330,2650),현:roll('현',.03,.061,.36,[330,495,660]),징:ring(.22,320,.58),큰북:drum(.22)});
  add('ult','필살기',1.6,.77,{멈춤:wind(0,.49,2400,80),시곗바늘:[wood(0),wood(.29,380)],한방:bass(.78,.81,59,1.6),징:ring(.78,196,.82),충격파:burst(.78,.8,1740,130,1.6)});
  add('clash','맞대결',1.8,.74,{접근:wind(0,.38,280,2300),쌍검:[ring(.35,488,1),ring(.35,735,.82)],충돌:[bass(.35),drum(1.1,102,.6)],날아가기:wind(1.1,.69,2600,185,1.6),불꽃:burst(.35,.38,2890,430)});
  add('combo','연속기',.42,.39,{장구:drum(0,205,.21),현:string(.02,554),빛:ring(.045,1108,.37)});
  group='일본군'; bus='무기';
  add('teppo','조총 세 발',.52,.29,{방아쇠:roll('목',0,.09,.055,[690,625,710]),화약:[0,.09,.18].map(t=>burst(t,.13,2950,370,1.5)),총통:roll('북',0,.09,.14,[168,151,182]),메아리:[.165,.255,.345].map(t=>burst(t,.17,1230,245,.49))});
  add('ozutsu','큰 통 대포',.78,.51,{목재:wood(0,225),통울림:drum(0,68,.64),화약:burst(0,.52,2140,140,1.5),연기:wind(.06,.72,580,115)});
  add('horoku','불단지 던지기',.55,.35,{단지:ring(0,425,.27),나무:wood(.02,326),회전:wind(0,.5,1480,320),심지:flame(.09,.45)});
  add('blast','불단지 폭발',.96,.59,{파열:burst(0,.34,2400,215),낮은북:drum(0,71,.8),파편:roll('목',.03,.048,.12,[480,350,644,270]),불길:flame(0,.95)});
  add('fire','번지는 불',.82,.34,{불길:flame(0,.81),불티:roll('목',.04,.117,.046,[1140,788,980,672,1350],.43),열기:wind(0,.76,160,760)});
  add('spear','긴 창',.235,.22,{나무:wood(.055,315),바람:wind(0,.17,1870,420),낮은북:drum(.06,155,.17)});
  add('sword','칼',.31,.26,{칼자루:wood(0,418),쇳소리:ring(.047,820,.26),칼바람:wind(0,.23,2440,310)});
  group='일본 대장'; bus='대장';
  add('bossin','대장 등장',1.62,.65,{낮은북:roll('북',0,.38,.83,[72,91,63]),북채:roll('목',0,.38,.16,[320,285,250]),땅울림:bass(.76,.86,47),기척:wind(0,1.4,120,720)});
  add('alarm','기술 예고',1.4,.46,{나무:roll('목',0,.27,.13,[488,512,556,628,704]),북:roll('북',0,.27,.31,[94,110,124,138,152]),나팔:note('뿔',.44,.96,157,.48,235)});
  add('warn','발밑 조심',1.5,.45,{발밑:wind(0,1.49,74,470),울림:roll('북',0,.35,.4,[85,88,96,118]),딱딱:roll('목',.17,.35,.15,[334,334,417,417])});
  add('dash','뱃길 돌격',1.35,.55,{뱃전:roll('목',0,.14,.13,[216,290,236]),물살:wind(0,1.3,240,1870),충돌:bass(.62,.7),물보라:burst(.62,.72,1470,220)});
  add('horn','물소 뿔 돌진',1.5,.57,{나팔:note('뿔',0,1.1,114,1,182),발굽:roll('목',.13,.127,.104,[270,380,315,405,263,410,290]),낮은북:drum(.9,69,.6),모래:burst(.9,.59,1450,160)});
  add('rain','불화살 비',3,.64,{시위:roll('현',0,.12,.42,[154,218,177,245]),하늘:wind(.2,1.43,380,2640),낙하:[1.6,1.95,2.3].map(t=>burst(t,.46,2580,180)),불길:[1.6,1.95,2.3].map(t=>flame(t,.7)),충격:roll('북',1.6,.35,.58,[94,82,71])});
  add('quake','땅 가르기',2.42,.7,{진동:wind(0,1.38,85,338),낮은북:roll('북',0,.42,.52,[74,83,95]),균열:roll('목',1.3,.075,.13,[230,410,275,322,453,283,227]),흙먼지:burst(1.3,1.12,1430,90,1.6),땅울림:[bass(1.3),bass(1.75,.67)]});
  add('cut','기술 막기',.89,.6,{끊기:burst(0,.17,2600,420),칼날:ring(0,732,.69),북:drum(0),별빛:roll('현',.07,.083,.49,[554,740,1108])});
  add('bossdown','대장 물리치기',1.85,.65,{낮은북:drum(0,66,.69),연기:burst(.02,.83,1220,110),대금:roll('대',.27,.19,.34,[370,494,554,740,830]),징:ring(1.03,246,.82)});
  group='타격'; bus='타격';
  add('hit','툭',.16,.19,{딱:wood(0,465),툭:drum(0,172,.15),먼지:burst(0,.115,1670,320)});
  add('poof','연기로 사라지기',.38,.24,{연기:burst(0,.37,1100,165),퐁:drum(0,234,.22),솜털:wind(.03,.31,470,1740)});
  add('ting','갑옷에 튕기기',.26,.21,{갑옷:ring(0,1190,.25),튕김:string(0,713,.15),마찰:burst(0,.09,2580,865)});
  add('base','적 진영 타격',.62,.41,{나무문:wood(0,242),울림:drum(0,87,.54),파편:roll('목',.07,.07,.14,[338,410,264]),먼지:burst(0,.61,1150,160)});
  add('leak','우리 성 타격',.77,.46,{성벽:bass(0,.61),기와:roll('목',0,.056,.16,[584,410,361]),경고:note('뿔',.07,.68,223,.56,142)});
  group='가위바위보'; bus='장수';
  add('rps_in','장수 맞대결',1,.62,{
    돌진:[wind(0,.24,230,2400),wind(.04,.2,1850,310)],큰북:drum(.2,87,.72,1.3),
    쌍검:[ring(.2,494,.8),ring(.21,741,.68)],충돌:burst(.2,.55,2130,160,1.2)});
  add('rps_beat','두근두근',1.2,.28,{
    장구:roll('북',.15,.3,.22,[188,226,172,244],.74),나무:[wood(.3,624),wood(.9,740),wood(1.05,554,.52)],
    심장:[drum(0,88,.36),drum(.15,105,.2,.54),drum(.6,91,.36),drum(.75,109,.2,.54)]});
  add('rps_show','가위 바위 보',1,.59,{
    세박:roll('목',0,.12,.08,[410,554,740],.55),손짓:wind(.23,.24,480,2650),
    손뼉:burst(.35,.21,2580,460,1.3),큰북:drum(.35,105,.65,1.5),징:ring(.35,327,.63)});
  add('rps_win','이겼다',1.3,.52,{
    태평소:[note('태',0,.16,494),note('태',.16,.16,554),note('태',.32,.65,740)],
    꽹과리:[ring(.32,830,.98),ring(.33,836,.68,.35)],장구:roll('북',0,.16,.43,[188,217,106])});
  add('rps_lose','졌다',1.1,.39,{
    미끄럼:[note('대',0,.29,620,.78,470),note('대',.3,.46,470,.87,175)],
    나무:[wood(0,720),wood(.3,510),wood(.76,262)],엉덩방아:drum(.76,134,.34)});
  add('rps_draw','비겼다',.7,.37,{
    또잉:[note('대',0,.13,260,.8,810),note('대',.13,.31,810,.61,410)],
    탄성:string(0,277,.4),방울:ring(.14,823,.56,.38)});

  group='성'; bus='무기';
  const arrows=[0,.054,.12,.168,.237], rockets=[0,.08,.19,.26,.39,.48];
  add('fort_arrow','성벽 화살 다섯 발',.55,.25,{
    활시위:roll('현',0,.059,.21,[246,294,277,330,247],.65),
    깃털:arrows.map(t=>wind(t,.31,2760,670,.56)),화살대:arrows.map(t=>wood(t,865,.42))});
  add('fort_cannon','성 화포',1.4,.51,{
    포성:bass(0,.48,71),점화:burst(0,.23,2480,180),포탄:wind(.03,.52,440,1740,.65),
    폭발:bass(.55,.85,54,1.35),포연:burst(.55,.82,1580,92,1.45)});
  add('fort_rocket','신기전 연발',1.9,.47,{
    발사:rockets.map(t=>burst(t,.14,1630,360,.7)),불꼬리:rockets.map(t=>wind(t,.38,540,2630,.65)),
    연쇄폭발:rockets.map(t=>burst(.8+t,.43,2380,160)),땅울림:rockets.map(t=>bass(.8+t,.62,74,.7))});
  add('fort_gun','성벽 조총 세 발',.7,.27,{
    방아쇠:roll('목',0,.145,.064,[655,708,590]),총통:roll('북',0,.145,.2,[139,156,128]),
    화약:[0,.145,.29].map(t=>burst(t,.21,2860,270,1.3)),메아리:burst(.38,.32,1020,160,.58)});
  add('fort_mortar','박격포',2.1,.56,{
    예고:note('뿔',0,1,127,.36,223),낙하:wind(.38,.72,2350,280,.73),
    폭발:bass(1.1,1,51,1.55),폭풍:burst(1.1,.98,1860,84,1.6),파편:roll('목',1.17,.067,.16,[421,625,313,512],.68)});
  add('fort_fire','성벽 불화살',2.6,.41,{
    시위:roll('현',0,.11,.32,[213,256,226]),비행:wind(.08,1.22,420,2230,.64),
    낙하:[1.3,1.5,1.67].map(t=>burst(t,.38,2710,240)),불길:flame(1.3,1.3),
    불티:roll('목',1.46,.138,.055,[780,1170,895,620,1040,735],.35)});
  bus='화면';
  add('fort_up','우리 성 강화',1.8,.51,{
    망치:[wood(0,275,.6),wood(.25,386,.72),wood(.6,494,1.3)],북:drum(.6,91,.8,1.45),
    징:[ring(.6,185,1.2),ring(.61,188,1,.42)],빛:roll('현',.68,.1,.64,[370,554,740,988],.48)});
  add('foe_fort_up','적 진영 강화',1.8,.43,{
    낮은북:roll('북',0,.31,.66,[88,76,64]),뿔나팔:note('뿔',.5,1.3,148,.64,98),
    땅울림:bass(.62,1.1,52),쇠문:burst(.62,.53,945,116)});

  group='강화와 군량';
  add('unit_up','병사 강화',.9,.39,{
    장구:drum(0,172,.33),가야금:roll('현',0,.1,.38,[330,415,494,660]),
    반짝:[ring(.4,988,.5),ring(.44,1480,.41,.36)]});
  add('foe_up','일본군 강화',.9,.34,{
    낮은북:[drum(0,99,.36),drum(.32,72,.58)],뿔나팔:note('뿔',.19,.71,164,.56,110),갑옷:ring(.32,274,.52)});
  add('grain','쌀자루',.4,.17,{
    자루:drum(0,232,.16,.72),쌀알:roll('목',.04,.027,.048,[980,1420,1150,810,1280,1060,1580,910,1230],.31),
    사각임:wind(.014,.32,2550,810,.32),여운:string(.09,740,.31,.32)});
  add('advice','추천 바뀜',.3,.19,{나무:wood(0,830,.57),현:string(.018,659,.24),빛:ring(.065,988,.235,.27)});

  group='배경'; bus='배경';
  add('sea','바다',8,.47,{파도:[wind(0,5,170,510),wind(3,5,330,140)],물거품:[wind(.6,3.5,550,1670),wind(4.1,3.85,1700,580)],갈매기:[note('대',2,.58,950,.1,625),note('대',2.77,.43,870,.084,586)]});
  add('land','들판',8,.46,{바람:[wind(0,6,110,365),wind(3,5,380,130)],댓잎:[wind(.4,4,730,2380,.59),wind(3.6,4.4,1870,620,.52)],대숲:roll('목',3,.23,.29,[357,425,296],.17)});
  add('buk','큰북',.69,.61,{채:wood(0,415,.4),가죽:drum(0,91,.62),통:bass(0,.67,66,.38)});
  add('jang','장구',.32,.5,{채:wood(0,816,.72),가죽:drum(0,212,.29),마찰:burst(0,.105,2160,770)});
  add('kkwaeng','꽹과리',.48,.39,{채:wood(0,960,.4),놋쇠:ring(0,836,.47),떨림:ring(0,842,.35,.39)});
  add('jing','징',2,.49,{채:burst(0,.18,710,135),놋쇠:ring(0,173,2),떨림:ring(.02,176,1.91,.42)});

  const modes = {북:[1,1.59,2.14,2.92,4.17],목:[1,2.68,4.22],쇠:[1,1.493,2.37,3.81,5.29],쿵:[1,1.98,3.1],태:[1,2,3,4,5,6],대:[1,2,3],뿔:[1,2,3,4,5,6,7]};
  // 2차 공진 필터의 중심을 움직이고 불에는 짧은 불티를 섞는다.
  function noise(out,start,len,e,rand) {
    let lo=0,mid=0,spark=0;
    for(let i=0;i<len;i++){
      const u=i/len, k=2*Math.sin(Math.PI*(e.f+(e.end-e.f)*u)/R);
      lo+=k*mid;
      mid+=k*(rand()-lo-.79*mid);
      const env=e.kind==='탄'?Math.min(1,i/32)*Math.exp(-5*u):Math.sin(Math.PI*u)**1.4;
      if(e.kind==='불') spark=rand()>.988?1:spark*.977;
      out[start+i]+=e.amp*env*(mid*(1.4/Math.sqrt(k)) + spark*rand()*.67);
    }
  }
  // 카플러스–스트롱 지연선의 양옆 표본을 평균 내며 현을 감쇠시킨다.
  function pluck(out,start,len,e,rand) {
    const line=Float32Array.from({length:Math.round(R/e.f-.5)},rand);
    for(let i=0;i<len;i++){
      const j=i%line.length;
      out[start+i]+=line[j]*e.amp*2*Math.exp(-3*i/len)*Math.min(1,i/21);
      line[j]=.497*(line[j]+line[(j+1)%line.length]);
    }
  }
  // 악기별 배음과 감쇠, 북의 음높이 하강과 관악기의 떨림을 계산한다.
  function render(out,e,rand) {
    const start=Math.round(e.at*R),len=Math.min(out.length-start,Math.round(e.d*R));
    if(e.kind==='현') return pluck(out,start,len,e,rand);
    if(!modes[e.kind]) return noise(out,start,len,e,rand);
    const pipe='태대뿔'.includes(e.kind), drop={북:.56,쿵:1.64,목:.08,쇠:-.026}[e.kind]||0;
    const partials=modes[e.kind].filter(m=>m*Math.max(e.f,e.end)<4050);
    const phase=new Float64Array(partials.length);
    for(let i=0;i<len;i++){
      const u=i/len,t=i/R;
      const f=pipe?e.f+(e.end-e.f)*u+e.f*(.013*Math.sin(32*t)-.061*Math.exp(-45*t)):e.f*(1+drop*Math.exp(-t*53));
      const env=pipe?Math.min(1,t*28)*Math.min(1,(1-u)*4):Math.min(1,i/44)*Math.exp(-4.9*u);
      let sum=0,weight=1;
      for(let j=0;j<partials.length;j++){
        phase[j]+=tau*f*partials[j]/R;
        sum+=weight*Math.sin(phase[j]);
        weight*=pipe?(e.kind==='대'?.25:.71):.61*(1-u);
      }
      out[start+i]+=e.amp*env*(sum+(pipe?rand()*.055:0));
    }
  }

  // 세 변주의 음색은 고정해 실험실에서 같은 소리를 비교할 수 있게 한다.
  function bake(s,index=0) {
    if(s.cache[index]) return s.cache[index];
    let seed=733+index*131+s.id.charCodeAt(0);
    // 재생 순서와 무관한 잡음 표본을 만든다.
    function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/2147483648-1; }
    const layers=s.parts.map((events,j)=>{
      const out=new Float32Array(Math.round(R*s.duration));
      for(const e of events) render(out,{...e,f:e.f*[1,.954,1.049][index%3],amp:e.amp*(1+rand()*.08)},rand);
      // 세 번째 망치질은 나무판에서 튕겨 한 번 더 짧게 친다.
      if(s.id==='na_hit'&&index>=3){
        const rebound=[wind(.16,.1,380,1280,.57),wood(.257,584,1.4),drum(.257,205,.21,.75),burst(.257,.17,1950,580,.73)];
        render(out,rebound[j],rand);
      }
      const fade=Math.min(480,out.length>>3);
      for(let i=0;i<fade;i++) out[out.length-1-i]*=i/fade;
      return out;
    });
    return s.cache[index]={layers,mixes:[]};
  }
  // 강화 단계에 따라 저역 공명과 짧은 다중 반사를 더하고 공통 이득으로 겹을 맞춘다.
  function mix(s,index,lv,only) {
    const b=bake(s,index);
    if(b.mixes[lv]&&!only) return b.mixes[lv];
    if(only&&!b.mixes[lv]) mix(s,index,lv);
    const len=b.layers[0].length, buf=ac.createBuffer(1,len,R), out=buf.getChannelData(0);
    b.layers.forEach((layer,j)=>{
      if(only&&!only.includes(s.layers[j])) return;
      for(let i=0;i<len;i++) out[i]+=layer[i];
    });
    let low=0,peak=0,energy=0;
    for(let i=0;i<len;i++){
      low+=.044*(out[i]-low);
      const echo=(out[i-887]||0)*.15+(out[i-1399]||0)*.11-(out[i-2027]||0)*.09;
      out[i]=Math.tanh((out[i]+low*.37*(lv-1)+echo*(lv-.62))*.66)*Math.min(1,(len-i-1)/321);
    }
    // 다섯 표본을 가중 평균해 잡음과 포화에서 생긴 높은 배음을 누른다.
    for(let i=0;i<len;i++){
      const v=out[i]=(out[i]+4*(out[i+1]||0)+6*(out[i+2]||0)+4*(out[i+3]||0)+(out[i+4]||0))/16;
      peak=Math.max(peak,Math.abs(v));
      energy+=v*v;
    }
    const scale=Math.min(only?b.mixes[lv].scale:Infinity,s.level/peak,s.level*.265/Math.sqrt(energy/len));
    for(let i=0;i<len;i++) out[i]*=scale;
    if(!only) b.mixes[lv]={buf,scale};
    return {buf,scale};
  }
  let ac,on=false,master,ambient,scene=null,moodLevel=0,timer,beat=0,next=0,until=0,warming=false,preview;
  const buses={}, active=new Set(), jobs=[];
  const gains={무기:.64,타격:.55,장수:.52,대장:.77,화면:.73,배경:.22};
  // 맨 끝에서 부드럽게 포화시켜 여러 포성이 한꺼번에 나도 출력을 제한한다.
  function boot(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio) return false;
    ac=new Audio();
    master=ac.createGain();
    const limiter=ac.createWaveShaper(), pre=ac.createGain();
    pre.gain.value=.33;
    limiter.curve=Float32Array.from({length:4097},(_,i)=>.94*Math.tanh((i/2048-1)*3));
    master.connect(pre).connect(limiter).connect(ac.destination);
    for(const [key,value] of Object.entries(gains)){
      const g=buses[key]=ac.createGain();
      g.gain.value=value;
      g.connect(master);
    }
    for(const s of bank.values()) for(let j=0;j<(s.id==='na_hit'?6:frequent.has(s.id)?3:1);j++) jobs.push([s,j]);
    jobs.sort((a,b)=>a[0].duration-b[0].duration);
    return true;
  }
  // 빈 시간마다 효과음 한 개씩 준비한다.
  function warm(){
    warming=on&&jobs.length>0;
    if(!warming) return;
    const [s,j]=jobs.shift();
    mix(s,j,1);
    if(window.requestIdleCallback) window.requestIdleCallback(warm,{timeout:180});
    else setTimeout(warm,42);
  }
  // 겹친 강조 구간 중 가장 늦게 끝나는 시각까지 나머지 소리를 낮춘다.
  function duck(sec){
    if(!on) return;
    const t=ac.currentTime;
    until=Math.max(until,t+sec);
    for(const key of ['무기','타격','배경','화면']){
      const p=buses[key].gain;
      p.cancelScheduledValues(t);
      p.setTargetAtTime(gains[key]*.34,t,.021);
      p.setTargetAtTime(gains[key],until,.12);
    }
  }
  // 재생 중단 시 짧게 줄여 클릭을 막는다.
  function stop(v){
    if(!v||!active.delete(v)) return;
    v.g.gain.setTargetAtTime(0,ac.currentTime,.006);
    v.src.stop(ac.currentTime+.035);
  }
  // 장수 네 자리가 차면 오래된 기본 공격을 먼저 비우고 기술은 보호한다.
  function play(id,{x=0,v=1,lv=1,n=0,only}={},when=0,looping=false){
    if(!on) return;
    const s=bank.get(id)||bank.get(({boss:'bossin',plate:'shield',mix:'learn'})[id]);
    if(!s) return;
    const lab=Array.isArray(only), quick=frequent.has(s.id), focus=['장수','대장'].includes(s.bus)&&!quick;
    const now=ac.currentTime;
    if(lab) stop(preview);
    if(!lab&&!looping&&now-s.last<(quick?.075:Math.min(.38,s.duration*.16))) return;
    if(lab&&!only.length) return;
    const rank=lab||looping?4:focus||id==='gun'?3:quick?0:1;
    const hero=!lab&&s.bus==='장수';
    const heroes=hero?[...active].filter(a=>a.hero):[];
    const pool=heroes.length>=4?heroes:active.size>=24?active:null;
    if(pool){
      let old;
      for(const a of pool) if(a.rank<=rank&&(!old||a.rank<old.rank)) old=a;
      if(!old) return;
      stop(old);
    }
    if(!lab) s.last=now;
    const src=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner();
    const variant=(quick&&!lab?s.turn++%3:0)+(id==='na_hit'&&n===2?3:0);
    src.buffer=mix(s,variant,Math.min(3,Math.max(1,Math.round(lv))),lab?only:null).buf;
    src.loop=looping;
    const count=Math.min(2,Math.max(0,n)), jitter=quick&&!lab;
    src.playbackRate.value=2**(count*(id==='combo'?.12:.055))*(jitter?.98+Math.random()*.04:1);
    p.pan.value=Math.max(-1,Math.min(1,x));
    g.gain.value=Math.min(1.5,Math.max(0,v))*(jitter?.92+Math.random()*.14:1)*(id.endsWith('_hit')?1+.18*count:1);
    src.connect(g).connect(p).connect(lab?master:buses[s.bus]);
    const voice={src,g,rank,hero,rhythm:!!when};
    active.add(voice);
    src.onended=()=>active.delete(voice);
    if(lab) preview=voice;
    if(focus&&!lab) duck(Math.min(1.25,s.duration*.7));
    src.start(Math.max(when,ac.currentTime));
    return voice;
  }
  // 바다와 들판 중 하나만 계속 재생한다.
  function loop(id){
    scene=['land','sea'].includes(id)?id:null;
    if(ambient&&ambient.id===scene) return;
    stop(ambient);
    ambient=on&&scene?play(scene,{},0,true):null;
    if(ambient) ambient.id=scene;
  }
  // 열두 칸 장단을 오디오 시계에 미리 예약한다.
  function tick(){
    if(!on||!moodLevel) return;
    if(next<ac.currentTime) next=ac.currentTime+.015;
    while(next<ac.currentTime+.11){
      if([0,5,8].includes(beat)) play('buk',{v:beat? .59:.92},next);
      if(moodLevel>=2&&[2,3,6,9,11].includes(beat)) play('jang',{v:beat%3?.48:.8},next);
      if(moodLevel===3&&beat===0) play('jing',{},next);
      if(moodLevel===3&&[3,10].includes(beat)) play('kkwaeng',{v:.7},next);
      next+=.176;
      beat=(beat+1)%12;
    }
  }
  // 장단이 바뀌어도 이어지는 박을 보존한다.
  function mood(level){
    moodLevel=Math.min(3,Math.max(0,Math.round(level)));
    if(!moodLevel||!on){
      clearInterval(timer);
      timer=null;
      for(const a of active) if(a.rhythm) stop(a);
      return;
    }
    if(!timer){ tick(); timer=setInterval(tick,48); }
  }
  // 사용자가 켰을 때만 오디오 장치를 만들고 이전 배경 설정을 복원한다.
  function set(value){
    if(!value){
      on=false;
      for(const a of active) stop(a);
      ambient=null;
      mood(moodLevel);
      for(const s of bank.values()) s.last=-10;
      if(ac){
        until=0;
        for(const [key,g] of Object.entries(buses)){
          g.gain.cancelScheduledValues(0);
          g.gain.value=gains[key];
        }
        ac.suspend().catch(()=>{});
      }
      return false;
    }
    if(!ac&&!boot()) return false;
    ac.resume().catch(()=>{});
    if(!on){
      on=true;
      loop(scene);
      mood(moodLevel);
      if(!warming) setTimeout(warm,30);
    }
    return true;
  }
  // 실험실에 원본 대신 구간별 최대 진폭만 전달한다.
  function waves(id){
    return bake(bank.get(id)).layers.map(layer=>{
      const peaks=new Float32Array(84);
      for(let i=0;i<layer.length;i++){
        const j=Math.floor(i*84/layer.length);
        peaks[j]=Math.max(peaks[j],Math.abs(layer[i]));
      }
      return peaks;
    });
  }
  return {get on(){return on;},set,play,loop,mood,duck,list,waves};
})();
