// 일본 수군 강화 모형. 고정 장식은 선체와 함께 굽고 무기마다 회전축을 둔다.
(() => {
  const {G,m,grp,at,part,INK}=TK, {smoothstep}=THREE.MathUtils;
  const red=0xe44036, wine=0x951f35, gold=0xffc42e, silver=0xcbd9ef, black=0x252538;
  const wood=0x88442a, oak=0xe89547, skin=0xffcc92, flat={flat:true}, sides=[-1,1], half=Math.PI/2;

  // 작은 판과 보강 띠를 배치한다.
  function box(c,x,y,z,w,h,d,o={},angle=0) {
    return m(G.ext([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],d),c,[x,y,z],[0,0,angle],1,o);
  }
  // 얼굴과 손, 털뭉치에 쓸 타원체를 만든다.
  function ball(c,x,y,z,a,b=a,d=a,o={},n=7) {
    return m(G.ball(1,a,b,d,n),c,[x,y,z],undefined,1,o);
  }
  // 손과 뿔, 불꽃의 굵기를 끝으로 갈수록 줄인다.
  function curve(c,p,a,b=a,o={}) {
    return m(G.tube(p,a,b,5,6),c,undefined,undefined,1,o);
  }
  // 지붕 양끝을 치켜올리고 기와 위에 용마루를 얹는다.
  function roof(trim) {
    const g=grp(m(G.cyl(.35,1.38,.47,4),black,[0,.24,0],[0,.785,0]),
      box(trim,0,0,0,2,.105,2),box(trim,0,.5,0,.78,.12,.23));
    for(const k of sides) {
      g.add(curve(trim,[[-1,.18,k*.98],[0,.065,k*.98],[1,.18,k*.98]],.065));
      for(const x of [-.6,-.3,0,.3,.6])
        g.add(at(grp(box(0x61627b,x,.25,0,.045,.05,1,flat)),0,0,k*.6,k*.55));
    }
    return g;
  }
  // 1단계처럼 양끝을 올린 선체에 옻칠과 금속 테를 두른다.
  function hull(top) {
    const b=grp(), trim=top?gold:silver;
    for(const [c,y,h,l,w,base] of [[wood,.065,.62,1.48,.78,.72],[black,.29,.18,1.57,.84,.93],
      [trim,.39,.07,1.6,.86,.98],[oak,.46,.08,1.59,.85,.98]]) {
      const g=G.cyl(1,base,h,12),p=g.attributes.position;
      for(let i=0;i<p.count;i++) {
        const x=p.getX(i),z=p.getZ(i);
        p.setXYZ(i,x*l,p.getY(i)+.185*x**4,Math.sign(z)*Math.abs(z)**.58*w);
      }
      g.computeVertexNormals();
      b.add(m(g,c,[0,y,0]));
    }
    for(const k of sides) {
      b.add(box(red,k*1.43,.61,0,.16,.57,.23,{},-k*.46),
        box(trim,k*1.54,.84,0,.2,.12,.27,flat,-k*.46));
      for(const x of [-.6,0,.6]) b.add(box(red,x,.215,k*.802,.41,.26,.06),
        box(trim,x,.23,k*.843,.135,.135,.03,flat,.785));
    }
    return b;
  }
  // 사수는 검은 투구를 쓰고 투척병은 붉은 머리띠를 두른다.
  function crew(guns,top) {
    const h=grp(m(G.cyl(.2,.24,.42,8),red,[0,-.35,0]),
      ball(skin,.04,0,0,.23,.215,.245),ball(INK,-.065,.02,0,.23,.21,.255,flat));
    for(const k of sides) h.add(ball(INK,.256,.025,.078*k,.027,.054,.028,flat,6));
    if(!guns) h.add(m(G.cyl(.278,.28,.09,10),red,[0,.11,0]),ball(INK,-.1,.17,0,.18,.11,.2),
      box(red,-.33,.07,0,.29,.096,.09,{},.35));
    else {
      h.add(m(G.cyl(.134,.36,.24,10),black,[-.025,.23,0],[0,0,.19]),
        m(G.cyl(.36,.365,.045,10),top?gold:silver,[-.003,.115,0],[0,0,.19],1,flat),
        box(black,-.19,.012,0,.16,.26,.48));
      if(top) for(const k of sides) h.add(curve(gold,[[.07,.23,k*.17],[.16,.35,k*.31],[.22,.59,k*.35]],.077,.004));
    }
    return h;
  }
  // 길게 뻗은 총열 끝에 금속 띠와 짙은 구멍을 둔다.
  function gun(top) {
    const l=top?1.58:1.43,r=top?.108:.086,trim=top?gold:silver;
    const b=grp(box(oak,.43,-.078,0,1.14,.143,.14,{},.045),
      m(G.cyl(r,r,l,9),black,[l/2,0,0],[0,0,-half]),
      curve(red,[[0,-.055,-.17],[.23,-.2,.045],[.49,-.1,.02]],.116,.08),
      ball(skin,.51,-.107,.045,.096),box(red,.28,.07,.065,.11,.105,.07,flat));
    for(const x of [.39,.97,l-.083]) b.add(m(G.cyl(r+.027,r+.027,.126,9),trim,[x,0,0],[0,0,-half],1,flat));
    b.add(m(G.cyl(r*.72,r*.72,.018,9),0x0c1024,[l+.004,0,0],[0,0,-half],1,flat));
    return b;
  }
  // 대나무 다발과 뒤쪽 깃대를 세우고 최고 단계에 차양을 단다.
  function shields(b,top) {
    const trim=top?gold:silver;
    for(const k of sides) {
      for(let i=-4;i<=4;i++) b.add(m(G.cyl(.092,.094,.68+.05*(i%2),6),
        i%2?0xb3b73b:0xffd16b,[i*.185,.77,k*.79]));
      for(const y of [.57,.98]) b.add(box(wood,0,y,k*.88,1.72,.065,.05,flat));
      if(top) b.add(box(red,-1.01,1.05,.55*k,.1,1.15,.1));
    }
    const y=top?2.56:2.16,x=top?-.84:-1.11;
    b.add(box(black,x,(y+.5)/2,-.4,.069,y-.5,.07),ball(trim,x,y,-.4,.089),
      m(G.ext([[0,0],[-.53,.04],[-1.23,-.04],[-1,-.44],[-1.22,-.84],[-.55,-.75],[0,-.8]],.06),
        red,[x,y-.09,-.4],undefined,top?1:.74),
      box(trim,x-(top?.49:.36),y-(top?.47:.38),-.4,top?.37:.26,top?.37:.26,.082,flat,.785));
    if(top) b.add(at(roof(gold),-.84,1.65,0,0,0,0,.75));
  }
  // 단지 몸통과 목을 감싸고 심지 위에 불씨를 올린다.
  function pot(top,short=false) {
    const b=grp(m(G.lathe([[0,-.21],[.15,-.185],[.24,-.035],[.217,.103],[.103,.178],[.1,.21],[0,.21]],9),0xc24b26),
      m(G.cyl(.135,.135,.075,8),top?gold:silver,[0,.184,0],undefined,1,flat),
      curve(INK,[[0,.21,0],[.015,short?.24:.3,0],[.105,short?.255:.338,0]],.03,.03,flat),
      m(G.cone(.094,short?.14:.212,7),0xff5713,[.121,short?.29:.401,0],[0,0,-.39],1,flat),
      ball(gold,.118,short?.28:.366,.051,.052,.068,.05,flat));
    if(top) b.add(m(G.cyl(.244,.246,.074,9),gold,[0,-.014,0],undefined,1,flat));
    return b;
  }
  // 투석기 축에 긴 지레와 단지를 받치는 바구니를 단다.
  function launcher(top) {
    const g=grp();
    if(top) g.add(box(oak,.19,0,0,1.66,.18,.22),box(black,-.55,0,0,.47,.46,.51),
      box(gold,-.55,0,0,.13,.5,.54,flat),m(G.cyl(.48,.28,.23,10),wood,[.9,.07,0],[0,0,-half]),
      m(G.cyl(.49,.49,.093,10),gold,[1.01,.07,0],[0,0,-half]));
    else for(const k of sides) g.add(curve(skin,[[0,0,k*.18],[.37,0,k*.49],[.88,.04,k*.42]],.135,.102),
      ball(skin,.88,.04,k*.42,.14));
    return g;
  }
  // 단계마다 예비 단지와 화로, 투석기 받침을 갑판에 고정한다.
  function cargo(b,top) {
    for(const x of [-.99,-.36,.27]) b.add(at(pot(top),x,.8,.49,0,0,0,1.29));
    if(top) {
      for(const x of [-.68,-.05]) b.add(at(pot(true),x,1.29,.49,0,0,0,1.28));
      for(const k of sides) {
        for(const d of sides) b.add(box(oak,.14+d*.32,.77,-.21+k*.41,.135,.95,.14,{},d*.84));
        b.add(m(G.cyl(.19,.19,.22,9),gold,[.14,.94,-.21+k*.43],[half,0,0]));
      }
      b.add(box(black,.14,.94,-.21,.18,.18,1.04));
    }
    b.add(m(G.cyl(.37,.2,.41,9),black,[1.055,.716,.26]),
      m(G.cyl(.396,.396,.096,9),top?gold:silver,[1.055,.91,.26]));
  }
  // 화로에 겹쳐 오르는 세 갈래 불꽃을 만든다.
  function fire() {
    return grp(curve(0xff4816,[[0,0,0],[-.08,.38,0],[.12,.85,0]],.32,.004),
      curve(gold,[[0,.024,.16],[.06,.25,.18],[-.04,.58,.16]],.19,.003,flat),
      m(G.cone(.16,.52,7),0xff7a1f,[.2,.26,0],[0,0,-.36],1,flat));
  }
  // 사수의 줄과 투척 위치에 맞춰 움직이는 무기를 조립한다.
  function ship(guns,top) {
    const key='foe3.'+(guns?'gun':'pot')+(top?3:2);
    const places=guns?(top?[[-.92,.46,1.08],[-.63,-.27,1.31],[-.19,.36,1.03],[.16,-.35,1.29],[.63,.12,1.04]]:
      [[-.76,.38,1.03],[-.09,0,1.12],[.61,-.39,1.05]]):top?[[.14,-.21,.94]]:[[-.73,-.25,.85],[.32,-.25,.85]];
    const boat=part(key+'.deck',()=>{
      const b=hull(top);
      if(guns) shields(b,top);
      else cargo(b,top);
      if(!guns&&top) b.add(at(crew(false,true),-1,1.08,-.36));
      else for(const [x,z,y] of places) {
        b.add(at(crew(guns,top),x,y+(guns?.11:.21),z));
        if(y>1.16) b.add(box(wood,x,.69,z,.39,.4,.38));
      }
      return b;
    },.031);
    const root=grp(boat),weapons=[],jars=[];
    for(const [x,z,y] of places) {
      const w=at(part(key+'.weapon',()=>guns?gun(top):launcher(top),.031),x,y,z+(guns?.195:0));
      if(!guns) {
        const jar=at(part(key+'.jar',()=>pot(top,top),.023),top?1.17:.9,.04,0,0,0,0,top?1.82:2);
        w.add(jar);
        jars.push(jar);
      }
      weapons.push(w);
      boat.add(w);
    }
    const flame=!guns&&at(part('foe3.flame',fire,.027),1.055,.94,.26);
    if(flame) boat.add(flame);
    root.userData.muzzle=guns?(top?[2.2,1.23,.315]:[2.03,1.23,-.195]):top?[1.14,1.55,-.21]:[1.09,1.32,-.25];
    // 원래 사격 박자를 유지하고 투석기도 투척병과 같은 순간에 단지를 놓는다.
    root.userData.anim=(t,{seed=0,shoot=9,stun=0})=>{
      const p=t*3.8+seed;
      boat.position.y=.042*Math.sin(p);
      boat.rotation.set(.055*Math.sin(p)+stun*.14*Math.sin(p*4),0,.036*Math.cos(p));
      for(let i=0;i<weapons.length;i++) {
        const w=weapons[i];
        if(guns) {
          const a=shoot-i*.09,kick=smoothstep(a,0,.064)*(1-smoothstep(a,.064,.399));
          w.position.x=places[i][0]-.127*kick;
          w.rotation.z=.123+.56*kick;
        } else {
          const swing=smoothstep(shoot,0,.12)-smoothstep(shoot,.222,.599);
          w.rotation.z=1.82-1.31*swing;
          jars[i].visible=shoot<.12||shoot>=.6;
          jars[i].rotation.z=-w.rotation.z+.24*swing;
        }
      }
      if(flame) {
        flame.scale.y=(top?1.48:.86)*(.93+.18*Math.sin(23*t+seed));
        flame.rotation.z=.21*Math.cos(16*t+seed);
      }
    };
    root.userData.anim(0,{});
    return root;
  }

  // 붉은 한 색 종이에 안쪽만 짙은 띠를 두른 부채. 색이 번갈아 퍼지는 무늬(욱일 무늬처럼 보인다)는 쓰지 않는다.
  function fan(top) {
    const r=top?1.94:1.42,g=grp(),trim=top?gold:silver;
    // 부채의 안쪽과 바깥쪽 호에 놓인 점을 구한다.
    const point=(a,k)=>[Math.sin(a)*r*k,Math.cos(a)*r*k];
    for(let i=-6;i<=6;i++) {
      const a=i*.18,b=a+.18;
      if(i<6) for(const [k0,k1,c] of [[.31,.52,wine],[.52,1,red]])
        g.add(m(G.ext([point(a,k0),point(a,k1),point(b,k1),point(b,k0)],.096),c,undefined,undefined,1,flat));
      const l=.45;
      g.add(box(trim,...point(a,l/2),0,top?.048:.042,r*l,.12,flat,-a));
    }
    for(const k of [.32,1]) g.add(m(G.torus(k*r,top?.063:.046,18,5,2.16),trim,[0,0,0],[0,0,half-1.08]));
    return at(g,0,0,0,0,-1.78,-.74);
  }
  // 누각마다 기와와 붉은 기둥, 창살과 난간을 더한다.
  function pavilion(top) {
    const b=grp(),trim=top?gold:silver;
    for(let i=0;i<(top?2:1);i++) {
      const story=grp(box(wine,0,.43,0,1.44,.91,1.28),at(roof(trim),0,.93,0));
      for(const k of sides) {
        story.add(box(black,0,.53,k*.67,1.31,.52,.08),box(trim,0,.29,k*.83,1.85,.11,.13));
        for(let n=-2;n<=2;n++) story.add(box(n%2?trim:red,n*.325,.5,k*.735,.106,.83,.1));
      }
      b.add(at(story,-1.23,1+i*1.31,0,0,0,0,i?.8:1));
    }
    return b;
  }
  // 1단계 얼굴과 갑옷 비율을 유지하면서 투구와 어깨에 장식을 붙인다.
  function waki(top) {
    const key='foe3.waki'+(top?3:2),trim=top?gold:silver;
    const head=at(part(key+'.face',()=>{
      const h=grp(ball(0xffbf82,0,0,.09,.69,.59,.64,{},14),ball(black,0,.04,-.18,.77,.62,.58),
        m(G.dome(.73,.73,14),red,[0,.28,0]),m(G.cyl(.74,.81,.14),red,[0,.32,0]),
        m(G.cyl(.08,.87,.57),red,[0,.65,0]),m(G.cyl(.81,.84,.08),trim,[0,.37,0],undefined,1,flat),
        ball(gold,0,.45,.727,.16,.16,.086),ball(trim,0,.96,0,.12));
      for(const k of sides) h.add(ball(INK,k*.325,.06,.68,.065,.146,.056,flat),
        ball(0xfff6df,k*.325-.012,.12,.725,.023,.03,.017,flat),
        ball(0xff9370,k*.45,-.1,.595,.106,.047,.045,flat),
        box(red,k*.653,-.014,-.19,.23,.59,.63,{},k*.21),
        box(trim,k*.705,-.22,-.19,.25,.097,.67,flat,k*.21));
      return h;
    },.075),0,1.82,0,-.28);
    const body=part(key+'.armor',()=>{
      const b=grp(m(G.cyl(.56,.46,.8),red,[0,.97,0]),m(G.cyl(.47,.71,.49),red,[0,.57,0]),
        m(G.cyl(.68,.71,.097),trim,[0,.38,0]),m(G.cyl(.56,.56,.17),INK,[0,.82,0]),
        box(gold,0,.82,.56,.26,.19,.09,flat),ball(red,-.68,1,.11,.27,.39,.29),
        ball(skin,-.75,.84,.43,.235));
      for(const k of sides) {
        b.add(box(red,k*.64,1.29,0,.56,.38,.91,{},-k*.34),
          box(trim,k*.68,1.19,0,.59,.11,.95,flat,-k*.34),
          box(trim,k*.24,1.1,.483,.46,.093,.082,flat,k*.47),ball(black,k*.35,.19,.087,.3,.18,.39));
        if(top) b.add(box(gold,k*.69,1.44,0,.66,.16,.98,{},-k*.34),
          box(gold,k*.54,.59,0,.36,.48,.87,{},k*.32));
      }
      const fur=grp(m(G.cyl(.09,.09,3.6),wood,[0,.78,0]),m(G.cyl(.42,.42,.2),gold,[0,1.31,0]),
        ball(0xac653c,0,2.14,0,.54,.88,.56));
      for(let i=0;i<12;i++) fur.add(ball(i>7?0xffcd8a:i%2?0xc0763c:0x9c542c,
        .32*Math.cos(i*2.4),1.62+i*.114,.32*Math.sin(i*2.4),.34,.34,.34,{w:.032}));
      b.add(at(fur,-.75,.84,.43,-.46,0,.23,top?1.23:1.06));
      return b;
    },.073);
    const arm=at(part(key+'.hand',()=>grp(ball(red,.09,-.115,.22,.26,.365,.414),
      ball(skin,.28,0,.61,.249),at(grp(fan(top)),.28,0,.61)),.056),.63,1.05,.25);
    const boat=part(key+'.ship',()=>{
      const shape=[[-2.47,1.11],[-2.08,-.3],[1.58,-.3],[2.49,1.31],[1.85,1.01],[-2.24,.91]];
      const b=grp(m(G.ext(shape,1.88,.045),wood),box(oak,-.14,.96,0,4.31,.15,1.94),pavilion(top));
      for(const k of sides) {
        b.add(box(trim,-.14,.9,k*.97,4.55,.16,.14),box(trim,2.025,.57,k*.97,.21,1.86,.14,{},-.53),
          box(black,-.19,.23,k*1.004,3.88,.1,.054,flat));
        for(let i=-3;i<=3;i++) b.add(box(black,i*.55-.12,.599,k*1.004,.34,.25,.06,flat));
        if(top) for(const x of [-1.77,0,1.49]) b.add(box(red,x,.61,k*1.1,.56,.65,.12),
          box(gold,x,.61,k*1.18,.28,.28,.07,flat,.785));
      }
      return b;
    },.068);
    const flag=at(part(key+'.flag',()=>{
      const f=grp(m(G.cyl(.053,.053,2.09),wood,[0,1,0]),ball(gold,0,2.08,0,.13),
        box(red,-.73,1.32,0,1.46,1.38,.07),box(gold,-.73,2.02,0,1.65,.09,.11,flat),
        box(trim,-.73,.65,0,1.48,.095,.094,flat));
      for(const k of sides) for(const x of [-.94,-.52])
        f.add(m(G.torus(.34,.07,16,5),gold,[x,1.34,k*.069],undefined,1,flat));
      return f;
    },.055),-1.25,top?3.29:2.39,-.32,0,-.32,0,top?1.28:1.08);
    const upper=grp(body,head,arm),rig=at(grp(upper),.875,1.06,0,0,half,0,1.04);
    const root=grp(at(grp(rig,boat,flag),0,0,0,0,0,0,.96));
    root.userData.muzzle=top?[3,3.48,-.62]:[2.63,3.16,-.7];
    // 지휘 동작과 깃발의 박자는 1단계 와키자카를 따른다.
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),step=Math.sin(u)*(s.move||0),a=s.tele||0,
        hit=s.shoot<.4?Math.sin(s.shoot*7.854):0,wobble=(s.stun||0)*Math.sin(t*17);
      rig.position.y=1.06+.035*Math.sin(u*.5);
      upper.rotation.x=-.23*a+.19*hit;
      upper.rotation.z=.09*wobble+.033*step;
      upper.scale.setScalar(1+.091*a);
      head.rotation.z=.047*step+.185*wobble;
      head.rotation.x=-.28+.044*Math.sin(u*.64)-.09*a;
      arm.rotation.x=-.29*a+.63*hit+.09*step;
      arm.rotation.z=.18*a-.11*hit;
      arm.position.y=1.05+.59*a;
      flag.rotation.y=-.32+.15*Math.sin(u*.76);
    };
    root.userData.anim(0,{});
    return root;
  }

  const oldFoe=M3_FOES.build,oldBoss=M3_BOSSES.build;
  Object.assign(M3_FOES.size,{teppo2:3.3,teppo3:3.5,horoku2:3.2,horoku3:3.4});
  Object.assign(M3_BOSSES.size,{waki2:5.3,waki3:6});
  // 강화된 두 병종만 골라 만들고 나머지는 기존 생성기에 맡긴다.
  M3_FOES.build=id=>{
    if(id==='teppo2'||id==='teppo3') return ship(true,id==='teppo3');
    if(id==='horoku2'||id==='horoku3') return ship(false,id==='horoku3');
    return oldFoe(id);
  };
  // 와키자카의 강화 단계에 맞는 누각 배를 선택한다.
  M3_BOSSES.build=id=>id==='waki2'||id==='waki3'?waki(id==='waki3'):oldBoss(id);
})();
