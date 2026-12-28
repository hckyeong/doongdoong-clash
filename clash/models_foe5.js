// 일본 화기병과 구로다의 2·3단계. 관절과 공격 박자는 기본 모형과 같다.
(() => {
  const {G,m,grp,at,part,INK}=TK;
  const red=0xe44036, gold=0xffc42e, skin=0xffcc92, oak=0xe89547, wood=0x995335;
  const black=0x242538, flat={flat:true}, thin={w:.032}, side=[-1,1], half=Math.PI/2;
  const {smoothstep}=THREE.MathUtils;

  // 얼굴과 손에 쓰는 타원체를 만든다.
  function oval(c,x,y,z,a,b=a,d=a,o=thin,n=8) {
    return m(G.ball(1,a,b,d,n),c,[x,y,z],undefined,1,o);
  }
  // 앞을 향한 총열과 장식 띠를 만든다.
  function barrel(c,x,r,l,o=thin) {
    return m(G.cyl(r,r,l,12),c,[x,0,0],[0,0,-half],1,o);
  }
  // 짧은 곡선으로 팔과 심지를 잇는다.
  function cord(c,pts,r,end=r,o=thin) {
    return m(G.tube(pts,r,end,5,6),c,undefined,undefined,1,o);
  }
  const silver=0xd4e5fa, light=0xffec80, wine=0x982131, white=0xfff7df;

  // 끝이 갈라진 붉은 깃발에 두 줄의 금빛 꺾쇠를 붙인다.
  function standard() {
    const g=grp(m(G.cyl(.036,.046,1.82,8),wood,[0,.91,0]),oval(gold,0,1.85,0,.084),
      m(G.ext([[0,1.77],[-.74,1.69],[-.57,1.15],[-.74,.62],[0,.73]],.064),red),
      m(G.ext([[0,1.79],[-.76,1.71],[-.73,1.62],[0,1.7]],.084),gold,undefined,undefined,1,flat));
    for(const y of [1.02,1.32]) g.add(m(G.ext([[-.52,.17],[-.13,0],[-.52,-.17],[-.52,-.05],[-.36,0],[-.52,.05]],.09),
      y>1.2?light:gold,[0,y,0],undefined,1,flat));
    return g;
  }
  // 넓은 챙과 목가리개 위에 병종별 투구 장식을 얹는다.
  function head(big,elite,trim) {
    const h=grp(oval(skin,.08,0,0,.46,.43,.49,thin,10),
      oval(INK,-.125,.04,0,.46,.42,.51,flat));
    for(const k of side) h.add(oval(INK,.512,.055,.155*k,.055,.104,.055,flat,6));
    const hat=grp(m(G.dome(.61,.69,12),black,[0,.09,0]),
      m(G.cyl(.54,.92,.175,16),black,[0,.089,0]),
      m(G.cyl(.9,.92,.057,16),trim,[0,.016,0],undefined,1,flat),
      m(G.cyl(.17,.21,.09,10),trim,[0,.496,0]),
      oval(red,0,.565,0,.14,.105,.14),
      oval(trim,.602,.215,0,.081,.16,.16));
    for(const k of side) {
      h.add(m(G.ext([[-.51,.28],[.06,.26],[-.03,-.22],[-.54,-.14]],.12),black,[0,0,k*.48]),
        m(G.ext([[-.53,0],[0,-.07],[0,.01],[-.53,.08]],.135),red,[0,-.09,k*.48],undefined,1,flat));
      if(elite) hat.add(big?
        cord(gold,[[.08,.17,.46*k],[.02,.4,.78*k],[-.18,.86,.91*k]],.19,.009):
        m(G.ext([[0,0],[.18,.06],[.55,.64],[.26,.54]],.105),gold,[.6,.18,0],[0,-k*1.21,0]));
    }
    h.add(at(hat,-.05,.27,0,0,0,.18));
    return h;
  }
  // 원통 끝을 벌려 안쪽에 어두운 약실을 남긴다.
  function lip(c,x,r) {
    return grp(m(G.lathe([[r*.64,x-r],[r,x-r*.45],[r,x],[r*.7,x],[r*.7,x-r*.4]],14),c,undefined,[0,0,-half]),
      barrel(0x090c1e,x-.035,r*.71,.02,flat));
  }
  // 화승과 두 손을 총대에 고정하고 강철 총열에 보강 띠를 감는다.
  function rifle(elite,tip,trim) {
    const r=elite?.213:.166;
    return grp(m(G.ext([[-.22,-.28],[.46,-.24],[2.02,-.19],[2.02,0],[.28,.025],[-.22,-.045]],.24),oak),
      barrel(black,tip/2,r,tip-.23),lip(trim,tip,elite?.375:.232),
      [.84,1.52,2.04,tip-.4].map(x=>barrel(trim,x,r+.046,.108,flat)),
      elite&&barrel(wine,2.32,.229,.32,flat),
      cord(red,[[0,-.06,-.76],[.48,-.38,-.58],[1.12,-.23,-.04]],.19,.134),
      cord(red,[[-.08,-.12,0],[.17,-.36,.2],[.53,-.19,.15]],.2,.15),
      [0,.11,.22].map(d=>m(G.torus(.177,.032,9,4),0xffedb3,[.145+d,-.345+d*.42,.2],[0,half,.39],1,flat)),
      oval(skin,.55,-.18,.14,.18),oval(skin,1.14,-.202,-.02,.184),
      cord(gold,[[.53,-.05,.14],[.42,.168,.15],[.61,.145,.16]],.04,.035,flat),
      oval(0xff3217,.63,.152,.16,.097,.106,.09,flat),oval(0xffe24c,.65,.18,.225,.052,.058,.045,flat));
  }
  // 금빛 포구 위에 콧등과 눈썹을 올리고 양옆에 엄니와 갈기를 단다.
  function beast(tip) {
    const g=grp(lip(gold,tip,.65),oval(gold,tip-.29,.55,0,.44,.21,.47),
      oval(wine,tip+.02,.675,0,.169,.111,.312),oval(gold,tip-.32,-.556,0,.36,.154,.43));
    for(const k of side) {
      g.add(oval(white,tip-.53,.49,k*.409,.193,.196,.139),
        oval(INK,tip-.453,.48,k*.51,.082,.111,.06,flat),
        cord(red,[[tip-.34,.595,k*.422],[tip-.57,.69,k*.428],[tip-.92,.79,k*.34]],.093,.027),
        m(G.cone(.115,.39,7),white,[tip+.008,.225,k*.407],[0,0,Math.PI+.17],1,thin));
      for(const y of [-.24,.08,.4]) g.add(m(G.cone(.182,.6,6),y===.08?red:gold,
        [tip-.737,y,k*.508],[0,k*.32,half-y*.7]));
    }
    return g;
  }
  // 두꺼워진 대통을 양손으로 받치고 쇠테를 둘러 준다.
  function cannon(elite,tip,trim) {
    return grp(barrel(elite?black:0x33665e,(tip-.77)/2,.475,tip+.31),
      barrel(black,-.49,.514,.2),[-.32,.14,.59,1.04,1.48].map(x=>barrel(trim,x,.529,.115)),
      elite?beast(tip):lip(trim,tip,.62),
      cord(red,[[0,-.23,-.37],[.28,-.63,-.15],[.62,-.51,.09]],.24,.16),
      oval(skin,.606,-.457,.16,.205),oval(skin,.04,-.45,-.25,.19));
  }
  // 겹갑옷 뒤에 화약통이나 부대 깃발을 멘다.
  function torso(big,elite,trim) {
    const b=grp(m(G.cyl(.52,.42,.51,10),black,[0,.28,0]),
      m(G.cyl(.42,.553,.25,10),black,[0,-.086,0]),
      m(G.cyl(.525,.56,.081,10),trim,[0,-.17,0],undefined,1,flat),
      m(G.cyl(.459,.46,.13,10),red,[0,.054,0],undefined,1,thin),
      at(head(big,elite,trim),0,big?1.094:.84));
    for(const k of side) {
      b.add(oval(red,-.115,.356,k*.369,.252),
        m(G.cyl(.226,.327,.25,8),black,[-.181,.38,k*.439]),
        m(G.cyl(.316,.342,.076,8),trim,[-.181,.27,k*.439],undefined,1,flat));
    }
    if(big) {
      b.add(m(G.cyl(.324,.324,.88,10),wood,[-.621,.26,0],[half,0,0]),
        oval(red,-.654,.553,0,.194,.168,.177));
      for(const k of side) b.add(m(G.cyl(.353,.353,.099,10),trim,[-.621,.26,k*.346],[half,0,0]));
    } else if(elite) b.add(at(standard(),-.51,.06,-.135,0,0,.117,.98));
    return b;
  }
  // 발끝과 정강이를 무릎 아래 한 부품으로 만든다.
  function shin() {
    return grp(oval(INK,0,-.096,0,.155,.215,.168),
      oval(red,.054,-.235,0,.229,.135,.185));
  }
  // 공격 직후 빠르게 들리고 천천히 가라앉는 반동을 계산한다.
  function recoil(a,duration) {
    return smoothstep(a,0,.064)*(1-smoothstep(a,.064,duration));
  }
  // 무릎과 허리 높이를 따로 조절해 앉은 자세에서도 두 발을 땅에 붙인다.
  function soldier(big,kneel,lv) {
    const elite=lv===3, trim=elite?gold:silver, tag='foe5.'+(big?'ozutsu':'jochong')+lv;
    const tip=big?(elite?2.17:2.06):(elite?2.85:2.67);
    const body=part(tag+'.armor',()=>torso(big,elite,trim),.052);
    const gun=at(part(tag+'.weapon',()=>big?cannon(elite,tip,trim):rifle(elite,tip,trim),.041),
      .04,big?.5:.505,big?.665:.431);
    body.add(gun);
    const legs=side.map(k=>at(part('foe5.shin',shin,.04),0,0,k*.235));
    const frame=grp(body,legs), root=grp(frame);
    if(big) frame.scale.set(1.22,1.16,1.19);
    const x=.04+tip*Math.cos(.026), rise=tip*Math.sin(.026);
    root.userData.muzzle=big?[x*1.22,(1.115+rise)*1.16,.665*1.19]:[x,(kneel?.85:1.12)+rise,.431];
    // 걸을 때는 보폭을 줄이고 대통병은 허리 전체를 뒤로 젖힌다.
    root.userData.anim=(t,{move=0,seed=0,stun=0,shoot=9})=>{
      const p=t*(kneel?16:10)+seed, step=Math.sin(p)*move, kick=recoil(shoot,big?.66:.44);
      const sit=kneel&&move===0, lean=kneel&&!sit?.28:0;
      body.position.set(-kick*.12,(sit?.345:kneel?.505:.615)+Math.abs(step)*.065,0);
      body.rotation.set(.054*step+stun*.16*Math.sin(18*t),0,(big?.94:.135)*kick-lean+.022*Math.sin(p*.5));
      gun.rotation.z=.026+lean+(big?.098:.375)*kick;
      gun.position.x=.04-kick*.17;
      for(let i=0;i<2;i++) {
        const k=side[i], leg=legs[i];
        leg.position.x=k*(sit?-.305:.12+step*(kneel?.115:.18));
        leg.position.y=sit&&i?.164:.37+Math.max(0,k*Math.cos(p)*move)*.135;
        leg.rotation.z=sit&&i?-half:.11*k*step;
      }
    };
    root.userData.anim(0,{});
    return root;
  }
  const ink=0x17172c, lacquer=0x303048, flesh=0xffbf82;
  // 타원체를 세 반지름으로 배치한다.
  function ball(c,x,y,z,a,b=a,d=a,o={},rz=0,n=9){
    return m(G.ball(1,a,b,d,n),c,[x,y,z],[0,0,rz],1,o);
  }
  // 판과 띠를 배치한다.
  function box(c,x,y,z,a,b,d,o={},rz=0){
    return m(new THREE.BoxGeometry(a,b,d),c,[x,y,z],[0,0,rz],1,o);
  }
  // 세로 원통 또는 원뿔대를 만든다.
  function cyl(c,y,a,b,h,z=0,o={}){
    return m(G.cyl(a,b,h,14),c,[0,y,z],undefined,1,o);
  }
  // 휘어진 뿔과 끈의 양끝 굵기를 정한다.
  function tube(c,p,a,b=a,o={},n=9){
    return m(G.tube(p,a,b,n,7),c,undefined,undefined,1,o);
  }
  // 물소 뿔은 옆으로 벌어진 뒤 끝이 안으로 감기도록 휜다.
  function portrait(elite) {
    const c=lacquer, span=elite?1.69:1.47, top=elite?2.48:2.02;
    const p=[ball(flesh,0,0,.09,.69,.59,.64,{},0,14),
      ball(black,0,.04,-.18,.77,.62,.58),
      m(G.dome(.73,.73,14),c,[0,.28,0]),
      cyl(c,.32,.74,.81,.14,0,{w:.04})];
    for(const s of side){
      p.push(ball(ink,s*.325,.06,.68,.065,.146,.056,flat),
        ball(white,s*.325-.012,.12,.725,.023,.03,.017,flat),
        ball(0xff9370,s*.45,-.10,.595,.106,.047,.045,flat),
        box(c,s*.653,-.014,-.19,.23,.59,.63,{},s*.21));
      p.push(tube(gold,[[s*.49,.47,.17],[s*span*.81,.5,.23],[s*span,top*.54,.18],
        [s*span*.88,top*.79,.12],[s*span*.61,top*.94,.22],[s*span*.58,top,.24]],elite?.53:.45,.015,{},19),
        ball(light,s*.65,.47,.602,.115,.18,.074,flat),
        box(gold,s*.696,-.247,-.19,.256,.08,.68,flat,s*.21));
    }
    return grp(p,cyl(gold,.259,.812,.833,.061,0,flat),
      ball(gold,0,.51,.688,.199,.199,.117),ball(light,0,.55,.787,.105,.097,.045,flat));
  }
  // 긴 창날에 가운데 능선과 붉은 술을 붙인다.
  function spear(elite) {
    const h=elite?1.78:1.48, l=elite?1.01:.81;
    const g=grp(cyl(wood,(h-.87)/2,.082,.09,h+.87),cyl(gold,-.829,.122,.111,.16),
      cyl(gold,h,.159,.156,.222),cyl(red,h-.2,.117,.124,.18),
      m(G.ext([[0,-.08],[-.26,.195],[0,l],[.26,.195]],.123),silver,[0,h+.108,0]),
      m(G.ext([[0,0],[.207,.195],[0,l]],.143),white,[0,h+.108,0],undefined,1,flat));
    for(const k of side) {
      g.add(tube(red,[[0,h-.13,0],[k*.212,h-.26,-.09],[k*.245,h-.572,-.19]],.103,.042));
      if(elite) g.add(tube(gold,[[0,h,0],[k*.306,h+.125,0],[k*.396,h+.464,0]],.092,.014));
    }
    return g;
  }
  // 금테를 두른 어깨 갑주와 뒤로 펼쳐지는 망토를 조립한다.
  function armor(elite) {
    const c=lacquer, trim=gold, p=[cyl(c,.97,.56,.46,.8),cyl(c,.57,.47,.71,.49),
      cyl(gold,.38,.68,.71,.082,0,flat),cyl(red,.82,.56,.56,.17),
      box(gold,0,.82,.56,.26,.19,.09,flat),
      ball(c,-.68,1,.11,.27,.39,.29),ball(flesh,-.75,.84,.43,.235)];
    for(const s of side) {
      for(const y of [1.12,1.38]) {
        const x=s*(1.23-y*.4);
        p.push(box(c,x,y,0,.56,.32,.89,{w:.055},-s*.34),
          box(trim,x+s*.04,y-.1,0,.595,.099,.92,flat,-s*.34),
          ball(gold,x+s*.256,y,.24,.072,.072,.072,flat));
      }
      p.push(box(gold,s*.24,1.1,.483,.46,.105,.082,flat,s*.47),
        box(c,s*.62,.87,-.32,.44,1.05,.55,{},s*.36));
      if(elite) p.push(box(gold,s*.549,.526,.204,.144,.345,.44,flat,s*.36),
        box(gold,s*.823,.908,-.29,.089,.71,.606,flat,s*.36));
    }
    if(elite) {
      const shape=[[-.56,1.39],[.56,1.39],[1.18,.14],[.37,.26],[0,.14],[-.46,.28],[-1.18,.14]];
      for(const k of side) p.push(m(G.ext([[-.49,1.32],[-.87,.88],[-1.39,.21],[-.61,.29],[-.23,.91]],.14),red,[k*.68,0,0],[0,-half,0]));
      p.push(m(G.ext(shape,.131),red,[0,0,-1.24],[.57,0,0]),
        m(G.ext(shape,.11),gold,[0,-.053,-1.274],[.57,0,0],[1.03,1,1],flat),
        at(standard(),.73,1.24,-.46,0,-half,0,1.21));
    }
    return grp(p);
  }
  // 기본 구로다의 고개 숙이기와 팔 회전을 같은 축에서 재생한다.
  function kuroda(lv) {
    const elite=lv===3, key='foe5.kuroda'+lv+'.';
    const head=at(part(key+'face',()=>portrait(elite),.085),0,1.82,0,-.28);
    const body=part(key+'body',()=>armor(elite),.085);
    const arm=at(part(key+'hand',()=>grp(ball(lacquer,.09,-.115,.22,.26,.365,.414),
      ball(flesh,.28,0,.61,.249),at(spear(elite),.28,0,.61,0,-1.28)),.072),.63,1.05,.25);
    const legs=side.map(s=>at(part('foe5.kuroda.boot',()=>grp(ball(lacquer,0,-.196,0,.238,.31,.236),
      ball(lacquer,0,-.414,.087,.295,.145,.38),cyl(gold,-.29,.264,.264,.082,0,flat)),.065),s*.39,.6));
    const upper=grp(body,head,arm),rig=grp(upper,legs);
    const root=grp(at(grp(at(rig,0,0,0,0,half)),0,0,0,0,0,0,.93));
    root.userData.muzzle=[.86*.93,(1.05+(elite?2.898:2.398))*.93,-.91*.93];
    // 매 순간의 걷기와 기절, 힘 모으기, 공격 반동을 절대 자세로 계산한다.
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),v=s.move||0,a=s.tele||0,step=Math.sin(u)*v,
        hit=s.shoot<.4?Math.sin(s.shoot*7.854):0, wobble=(s.stun||0)*Math.sin(t*17);
      rig.position.y=.096*Math.abs(step);
      upper.rotation.x=-.23*a+.19*hit;
      upper.rotation.z=.09*wobble+.033*step;
      upper.scale.setScalar(1+.091*a);
      head.rotation.z=.32*step+.185*wobble;
      head.rotation.x=-.28+.044*Math.sin(u*.64)-.09*a;
      arm.rotation.x=-.29*a+.63*hit+.09*step;
      arm.rotation.z=.18*a-.11*hit;
      arm.position.y=1.05+.59*a;
      legs[0].rotation.x=step*.62; legs[1].rotation.x=-step*.62;
    };
    root.userData.anim(0,{});
    return root;
  }

  // 등록한 단계만 새로 만들고 나머지는 기존 생성기에 맡긴다.
  function register(lib,name,size,make) {
    const old=lib.build;
    lib.size[name+2]=lib.size[name+3]=size;
    // 이름 끝의 단계에 맞는 장비를 선택한다.
    lib.build=id=>id===name+2?make(2):id===name+3?make(3):old(id);
  }
  register(M3_FOES,'jochong',3.7,lv=>soldier(false,false,lv));
  register(M3_FOES,'jochongK',3.7,lv=>soldier(false,true,lv));
  register(M3_FOES,'ozutsu',3.7,lv=>soldier(true,false,lv));
  register(M3_BOSSES,'kuroda',4.1,kuroda);
})();
