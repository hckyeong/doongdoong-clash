// 일본 장수와 민화 호랑이. 장수는 정면을 +z로 조립한 뒤 이동 방향으로 돌린다.
const M3_BOSSES = (() => {
  const { G, m, grp, at, part } = TK;
  const size = {waki:5,todo:5,kuki:5,kuroda:3.4,kato:3.4,hide:3.1,tiger:3.2};
  const ink=0x17172c, black=0x303048, steel=0x646782, silver=0xd9e2fa, gold=0xffb51e,
    light=0xffeb69, red=0xed3238, wine=0x931f35, blue=0x2455cf, navy=0x233672,
    skin=0xffbf82, white=0xfff6df, wood=0x87432c, flat={flat:true}, sides=[-1,1];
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
  // 채색한 부채살 사이로 손잡이가 비치게 만든다.
  function fan(big){
    const pieces=[], r=big?1.53:1.04, a=big?1.17:1.1;
    for(let i=0;i<12;i++){
      const u=-a+i*a/6,v=u+a/6;
      // 부채 테두리와 안쪽 호의 점을 구한다.
      const point=(t,k)=>[r*k*Math.sin(t),r*k*Math.cos(t)];
      if(big) pieces.push(m(G.ext([point(u,.42),point(u,1),point(v,1),point(v,.42)],.09),
        i%2?light:gold,undefined,undefined,1,flat));
      else for(const [k0,k1,c] of [[.42,.6,wine],[.6,1,red]])
        pieces.push(m(G.ext([point(u,k0),point(u,k1),point(v,k1),point(v,k0)],.09),c,undefined,undefined,1,flat));
      pieces.push(box(gold,...point(u,.23),0,.035,r*.46,.06,flat,-u));
    }
    return grp(pieces,box(gold,...[r*.23*Math.sin(a),r*.23*Math.cos(a)],0,.035,r*.46,.06,flat,-a),
      m(G.torus(r,.035,16,5,2*a),ink,[0,0,0],[0,0,Math.PI/2-a],1,flat),
      m(G.torus(.42*r,.032,16,5,2*a),ink,[0,0,0],[0,0,Math.PI/2-a],1,flat));
  }
  // 얼굴, 투구와 장수마다 다른 장식을 한 덩어리로 굽는다.
  function portrait(id,c){
    const hide=id==='hide', kato=id==='kato', waki=id==='waki', kuki=id==='kuki';
    const p=[ball(skin,0,0,.09,.69,.59,.64,{},0,14),
      ball(black,0,.04,-.18,.77,.62,.58),
      m(G.dome(.73,.73,14),c,[0,.28,0]),
      cyl(kato?blue:kuki?steel:hide?gold:c,.32,.74,.81,.14,0,{w:.04})];
    for(const s of sides){
      p.push(ball(ink,s*.325,.06,.68,.065,.146,.056,flat),
        ball(white,s*.325-.012,.12,.725,.023,.03,.017,flat),
        ball(0xff9370,s*.45,-.10,.595,.106,.047,.045,flat),
        box(c,s*.653,-.014,-.19,.23,.59,.63,{},s*.21));
      if(id==='kuroda') p.push(tube(gold,[[s*.49,.47,.17],[s*1.06,.47,.23],[s*1.28,.84,.18],[s*1.12,1.25,.11],[s*.82,1.52,.22],[s*.8,1.68,.24]],.385,.012,{},16),
        ball(light,s*.60,.46,.53,.11,.16,.055,flat));
      if(id==='todo'){
        const ear=[[.43,.47],[1.01,.94],[1.79,1.03],[2.29,.88],[2.39,.79],[2.04,.54],[1.42,.38],[.8,.36]];
        p.push(m(G.ext(ear,.18,.045),black,[0,0,.02],undefined,[s,1,1]),
          m(G.ext(ear,.03),0xef889a,[s*.42,.22,.26],undefined,[s*.72,.64,1],flat));
      }
      if(kato||kuki) p.push(ball(kato?silver:ink,s*.21,-.24,.68,.29,.113,.113,flat,s*.36));
      if(kuki) p.push(ball(ink,s*.3,-.37,.46,.3,.31,.245,flat));
    }
    if(kato) p.push(m(G.lathe([[0,.29],[.78,.29],[.57,.63],[.29,1.48],[.18,1.69],[.09,1.75],[0,1.77]],14),silver),
      tube(silver,[[0,-.32,.6],[0,-.64,.64],[.08,-1.06,.71]],.235,.01,{w:.04}));
    if(kuki) {
      p.push(ball(ink,0,-.445,.57,.43,.37,.27),ball(steel,0,.82,0,.22,.14,.22));
      for(let i=-3;i<=3;i++) p.push(ball(silver,.77*Math.sin(i*.4),.33,.77*Math.cos(i*.4),.064,.064,.064,flat));
    } else if(!kato) p.push(ball(gold,0,.45,.727,.16,.16,.086,{w:.035}));
    if(waki) p.push(cyl(red,.65,.08,.87,.57));
    if(hide) for(let i=-4;i<=4;i++){
      p.push(m(G.ext([[-.04,.4],[-.17,1.17],[0,i%2?1.54:1.8],[.17,1.17],[.04,.4]],.105,.018),
        i%2?gold:light,[0,.12,-.32],[0,0,i*.365],1,{w:.048}));
    }
    return grp(p);
  }
  //  장수의 주 무기를 손을 중심으로 배치한다.
  function weapon(id){
    if(id==='hide'||id==='waki') return at(fan(id==='hide'),0,0,0,0,0,id==='hide'?-.98:-.74);
    if(id==='todo') return ball(white,0,.39,0,.66,.47,.52,{},0,14);
    if(id==='kuki') return grp(
      cyl(wood,.38,.102,.102,1.39),cyl(steel,.81,.2,.2,.23),
      tube(silver,[[0,.87,0],[.2,1.24,0],[ .21,1.66,0],[-.33,1.83,0],[-.82,1.57,0],[-.74,1.23,0]],.25,.024,{},15),
      tube(0xe69639,[[0,-.24,0],[-.09,-.6,0],[-.83,-.51,0],[-1.35,-.12,0]],.087));
    if(id==='kato') return grp(cyl(wood,.33,.057,.057,2.65),cyl(gold,1.61,.1,.1,.21),
      cyl(silver,1.94,.005,.17,.56),cyl(silver,1.625,.17,.07,.115),
      tube(silver,[[0,1.16,0],[.34,1.39,0],[.52,1.21,0]],.09,.012,{w:.046}));
    return grp(cyl(ink,.05,.075,.075,.66),cyl(gold,.31,.24,.24,.082),
      tube(silver,[[0,.32,0],[.04,.85,0],[.23,1.38,0]],.112,.018));
  }
  // 겹갑옷과 망토, 반대쪽 팔, 담비 창집을 만든다.
  function armor(id,c,trim){
    const hide=id==='hide', p=[cyl(c,.97,.56,.46,.8),cyl(c,.57,.47,.71,.49),
      cyl(trim,.38,.68,.71,.082,0,flat),cyl(id==='todo'?red:ink,.82,.56,.56,.17),
      box(gold,0,.82,.56,.26,.19,.09,flat),
      ball(c,-.68,1,.11,.27,.39,.29),ball(skin,-.75,.84,.43,.235)];
    for(const s of sides){
      p.push(box(c,s*.64,1.29,0,.47,.34,.82,{w:.055},-s*.34),
        box(trim,s*.68,1.19,0,.5,.085,.86,flat,-s*.34),
        box(trim,s*.24,1.1,.483,.46,.083,.082,flat,s*.47));
      if(hide||id==='kato'||id==='kuroda')p.push(box(hide?red:id==='kato'?blue:black,s*.62,.87,-.32,.44,1.05,.55,{},s*.36));
    }
    if(id==='waki'){
      const fur=[cyl(wood,.78,.07,.07,3.46),cyl(gold,1.35,.32,.32,.19),
        ball(0xac653c,0,1.99,0,.44,.79,.46)];
      for(let i=0;i<9;i++)fur.push(ball(i%2?0xd08a4d:0xffbc75,.26*Math.cos(i*2.4),1.62+i*.119,.26*Math.sin(i*2.4),.293,.26,.291,{w:.032}));
      p.push(at(grp(fur),-.75,.84,.43,-.46,0,.23));
    }
    if(size[id]===5)for(const s of sides)p.push(ball(black,s*.35,.19,.087,.3,.18,.39));
    return grp(p);
  }
  // 뱃머리가 높은 선체와 기와지붕 누각을 만든다.
  function hull(id){
    const iron=id==='kuki', trim=iron?steel:gold, p=[];
    const shape=[[-2.47,1.11],[-2.08,-.3],[1.58,-.3],[2.49,1.31],[1.85,1.01],[-2.24,.91]];
    p.push(m(G.ext(shape,1.88,.045),iron?black:wood),box(0xd68040,-.14,.96,0,4.31,.15,1.94));
    for(const s of sides){
      p.push(box(trim,-.14,.9,s*.97,4.55,.14,.13,{w:.04}),
        box(trim,2.025,.57,s*.97,.21,1.86,.14,{w:.045},-.53),
        box(iron?steel:0x532330,-.19,.23,s*1.004,3.88,.08,.054,flat));
      for(let i=-3;i<=3;i++) p.push(box(ink,i*.55-.12,.599,s*1.004,.31,.215,.045,flat));
      for(const x of [-1.85,-.55])p.push(box(red,x,1.5,s*.62,.15,.93,.15));
      p.push(box(gold,-1.2,1.39,s*.73,1.73,.1,.12,{w:.035}));
    }
    p.push(box(wine,-1.2,1.48,0,1.32,.94,1.24),
      m(G.cyl(.33,1.39,.51,4),black,[-1.2,2.13,0],[0,.785,0]),
      box(steel,-1.2,1.89,0,2.04,.1,2),box(gold,-1.2,2.42,0,.37,.16,.37));
    return grp(p);
  }
  // 양면 깃발에 고리 또는 찰떡 무늬를 붙인다.
  function banner(id){
    const p=[cyl(wood,1,.053,.053,2.09),ball(gold,0,2.08,0,.13),
      box(id==='todo'?navy:red,-.59,1.32,0,1.14,1.38,.07),box(gold,-.59,2.02,0,1.36,.073,.11,flat)];
    for(const s of sides){
      if(id==='todo')for(let i=-1;i<=1;i++)p.push(ball(white,-.57,1.32+i*.418,s*.047,.17,.17,.043,flat));
      if(id==='waki')for(const x of [-.76,-.43])p.push(m(G.torus(.284,.049,16,5),gold,[x,1.34,s*.069],undefined,1,flat));
    }
    return grp(p);
  }
  // 양쪽 선체의 같은 위치에 붙는 쇠판을 한 쌍으로 묶는다.
  function plate(){
    const p=[];
    for(const s of sides){
      p.push(box(steel,0,.48,s*1.05,1.16,.94,.135,{w:.05}));
      for(const x of sides)for(const y of sides)p.push(ball(gold,x*.425,.48+y*.327,s*1.129,.078,.078,.061,flat));
    }
    return grp(p);
  }
  // 민화 호랑이의 흰 볼과 둥근 눈, 줄무늬를 조립한다.
  function tiger(){
    const orange=0xff9122, cream=0xffe4aa;
    const head=part('boss.tiger.face',()=>{
      const p=[ball(orange,0,0,0,.74,.68,.65,{},0,14),ball(cream,0,-.31,.42,.59,.42,.3),
        ball(wine,0,-.38,.668,.325,.244,.088),ball(0xff7581,0,-.48,.75,.18,.112,.056,flat),
        ball(0xe34841,0,-.034,.916,.132,.089,.077,{w:.035})];
      for(const s of sides){
        p.push(ball(ink,s*.52,.47,0,.235,.245,.15),ball(cream,s*.52,.48,.118,.135,.14,.06,flat),
          ball(cream,s*.205,-.098,.695,.266,.168,.178,{w:.035}),
          ball(white,s*.289,.18,.59,.224,.245,.143,{w:.042}),
          ball(ink,s*.289+.046,.16,.717,.089,.107,.047,flat),
          ball(white,s*.289+.07,.21,.756,.03,.03,.02,flat),
          ball(cream,s*.287,.425,.49,.214,.073,.091,flat,-s*.27),
          m(G.cone(.068,.16,7),white,[s*.21,-.3,.78],[Math.PI,0,0],1,flat));
        for(let i=0;i<2;i++) p.push(tube(ink,[[s*.69,.21-i*.237,.04],[s*.675,.16-i*.22,.27],[s*.467,.07-i*.21,.53]],.09,.012,flat));
      }
      for(let i=-1;i<=1;i++)p.push(tube(ink,[[i*.22,.59,-.24],[i*.21,.64,.16],[i*.10,.39,.548]],.083,.006,flat));
      return grp(p);
    },.073);
    const body=part('boss.tiger.body',()=>{
      const p=[ball(orange,0,0,0,1.04,.54,.54,{},0,14),ball(cream,0,-.21,0,.85,.38,.51,flat)];
      for(let i=-2;i<=2;i++)for(const s of sides)p.push(tube(ink,[[i*.32,.56-i*i*.031,0],[i*.32,.33,s*(.45-i*i*.024)],[i*.29,-.13,s*(.55-i*i*.024)]],.108,.007,flat));
      return grp(p);
    },.085);
    const tail=part('boss.tiger.tail',()=>grp(tube(orange,[[0,0,0],[-.39,.31,0],[-.44,.83,0],[-.79,.98,0]],.17,.174),
      ball(ink,-.79,.98,0,.193),ball(ink,-.432,.621,0,.185,.091,.185,flat),ball(ink,-.29,.228,0,.184,.09,.18,flat,.69)),.062);
    const legs=[];
    for(const s of sides)for(const x of sides)legs.push(at(part('boss.tiger.paw',()=>grp(ball(orange,0,-.216,0,.216,.354,.213),
      ball(cream,.105,-.56,0,.286,.177,.22)),.065),x*.604,-.06,s*.32));
    const rig=grp(body,at(head,.8,.37,0,-.15,Math.PI/2),at(tail,-.78,.03,0),legs),root=grp(at(grp(at(rig,0,.89)),0,0,0,0,0,0,.9));
    // 앞뒤 다리를 번갈아 뻗고 힘을 모을 때 앞발을 든다.
    root.userData.anim=(t,s)=>{
      const u=t*14+(s.seed||0),v=s.move||0,a=s.tele||0;
      rig.position.y=.89+.18*v*Math.abs(Math.cos(u))+.1*a;
      rig.rotation.z=.27*a+.08*v*Math.cos(u);
      head.rotation.x=-.15-.31*a+.07*Math.sin(u);
      tail.rotation.z=.29*Math.sin(u*.5);
      for(let i=0;i<4;i++)legs[i].rotation.z=(i%2?1:-1)*(.24+.92*v*Math.sin(u+(i<2?0:1.1)));
    };
    return root;
  }
  // 이동 방향과 독립된 관절을 만들고 배에는 깃발과 쇠판을 단다.
  function build(id){
    if(id==='tiger')return tiger();
    const ship=size[id]===5, hide=id==='hide', iron=id==='kuki', key='boss.'+id+'.';
    const c=({waki:red,todo:navy,hide:gold})[id]||black,trim=iron?steel:id==='kato'?blue:gold;
    const head=at(part(key+'face',()=>portrait(id,c),.085),0,1.82,0,-.28);
    const body=part(key+'body',()=>armor(id,c,trim),.085);
    const arm=at(part(key+'hand',()=>grp(ball(c,.09,-.115,.22,.26,.365,.414),
      ball(skin,.28,0,.61,.249),at(grp(weapon(id)),.28,0,.61,0,hide||id==='waki'||iron?-1.78:0)),.072),.63,1.05,hide?.39:.25);
    const legs=ship?[]:sides.map(s=>at(part(key+'boot',()=>grp(ball(black,0,-.196,0,.238,.31,.236),
      ball(hide?gold:black,0,hide?-.31:-.414,.087,.295,.145,.38),
      hide&&box(wood,0,-.481,.055,.415,.206,.48,{w:.05})),.065),s*.39,.6));
    const upper=grp(body,head,arm),rig=grp(upper,legs),model=grp(at(rig,ship?.875:0,ship?1.06:0,0,0,Math.PI/2,0,hide?.79:ship?1.04:1));
    let flag;
    const root=grp(at(model,0,0,0,0,0,0,ship?.96:hide?.98:.93));
    if(ship){
      flag=at(part(key+'flag',()=>banner(id),.055),-1.41,2.36,-.32,0,-.32);
      model.add(part(key+'ship',()=>hull(id),.085),flag);
      if(iron){
        root.userData.plates=[-1,0,1].map(i=>at(part(key+'plate',plate,.06),i*1.222-.15));
        model.add(...root.userData.plates);
      }
    }
    // 매 순간의 걷기와 기절, 힘 모으기, 공격 반동을 절대 자세로 계산한다.
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),v=s.move||0,a=s.tele||0,step=Math.sin(u)*v,
        hit=s.shoot<.4?Math.sin(s.shoot*7.854):0, wobble=(s.stun||0)*Math.sin(t*17);
      rig.position.y=ship?1.06+.035*Math.sin(u*.5):.096*Math.abs(step);
      upper.rotation.x=-.23*a+.19*hit;
      upper.rotation.z=.09*wobble+.033*step;
      upper.scale.setScalar(1+.091*a);
      head.rotation.z=(id==='kuroda'? .32:.047)*step+.185*wobble;
      head.rotation.x=-.28+.044*Math.sin(u*.64)-.09*a;
      arm.rotation.x=-.29*a+.63*hit+.09*step;
      arm.rotation.z=.18*a-.11*hit;
      arm.position.y=1.05+.59*a;
      if(!ship){legs[0].rotation.x=step*.62; legs[1].rotation.x=-step*.62;}
      if(flag)flag.rotation.y=-.32+.15*Math.sin(u*.76);
    };
    return root;
  }
  return {build,size};
})();
