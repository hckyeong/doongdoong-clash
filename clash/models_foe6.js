// 도도(todo)와 구키(kuki)의 2·3단계. 1단계(game/models_bosses.js)와 같은 사람, 같은 배에 장비를 더한다.
(() => {
  const {G,m,grp,at,part}=TK;
  const ink=0x17172c, black=0x303048, steel=0x646782, iron=0x8d95b4, silver=0xd9e2fa, gold=0xffb51e, light=0xffeb69;
  const red=0xed3238, wine=0x931f35, navy=0x233672, skin=0xffbf82, white=0xfff6df, cream=0xffe3b8, pink=0xef889a;
  const wood=0x87432c, oak=0xd68040, clay=0xb9552f, rope=0xe69639, flat={flat:true}, sides=[-1,1], half=Math.PI/2;

  // 판, 타원체, 원통, 휘어진 관
  function box(c,x,y,z,w,h,d,o={},rz=0) {
    return m(new THREE.BoxGeometry(w,h,d),c,[x,y,z],[0,0,rz],1,o);
  }
  function ball(c,x,y,z,a,b=a,d=a,o={},rz=0,n=8) {
    return m(G.ball(1,a,b,d,n),c,[x,y,z],[0,0,rz],1,o);
  }
  function cyl(c,x,y,z,a,b,h,o={},n=12) {
    return m(G.cyl(a,b,h,n),c,[x,y,z],undefined,1,o);
  }
  function tube(c,p,a,b=a,o={},n=8) {
    return m(G.tube(p,a,b,n,6),c,undefined,undefined,1,o);
  }
  // 못은 면이 적은 공으로 박는다.
  const nail=(c,x,y,z,r=.08)=>m(new THREE.SphereGeometry(r,6,3),c,[x,y,z],undefined,1,flat);
  // 빈 자리와 묶음을 걸러 붙인다.
  const put=(g,...kids)=>{ g.add(...kids.flat(9).filter(Boolean)); return g; };

  // ---------- 배
  // 뱃머리가 높은 선체. 1단계와 같은 옆모습이다.
  function hull(c,deck,trim,low) {
    const shape=[[-2.47,1.11],[-2.08,-.3],[1.58,-.3],[2.49,1.31],[1.85,1.01],[-2.24,.91]];
    const b=grp(m(G.ext(shape,1.88,.045),c),box(deck,-.14,.96,0,4.31,.15,1.94));
    for(const s of sides) put(b,box(trim,-.14,.9,s*.97,4.55,.16,.14),
      box(trim,2.025,.57,s*.97,.21,1.86,.14,{},-.53),box(low,-.19,.23,s*1.004,3.88,.09,.054,flat));
    return b;
  }
  // 기와지붕 누각 한 층. 바닥이 y=0
  function story(trim) {
    const b=grp(box(wine,0,.45,0,1.36,.92,1.24),m(G.cyl(.35,1.4,.5,4),black,[0,1.17,0],[0,.785,0]),
      box(trim,0,.93,0,2.05,.11,2),box(gold,0,1.46,0,.4,.17,.4));
    for(const s of sides) {
      put(b,box(gold,0,.35,s*.76,1.78,.1,.12),box(ink,0,.6,s*.63,.92,.42,.05,flat));
      for(const x of [-.66,0,.66]) put(b,box(red,x,.47,s*.67,.14,.9,.14));
      for(const x of sides) put(b,box(trim,x*.99,1.02,s*.96,.17,.2,.17,flat));
    }
    return b;
  }
  // 도도는 하얀 찰떡 세 개, 구키는 붉은 민무늬 깃발
  function banner(id,top) {
    const c=id==='todo'?navy:red,b=grp(cyl(wood,0,1,0,.055,.055,2.09,{},7),ball(gold,0,2.08,0,.13),
      box(c,-.61,1.32,0,1.18,1.38,.07),box(gold,-.61,2.02,0,1.4,.085,.11,flat));
    if(top) put(b,box(gold,-.61,.67,0,1.2,.1,.09,flat),box(gold,-1.17,1.32,0,.08,1.38,.09,flat));
    if(id==='todo') for(const s of sides) for(let i=-1;i<=1;i++)
      put(b,ball(white,-.6,1.33+i*.41,s*.047,.17,.17,.043,flat));
    return b;
  }
  // 둥글납작한 찰떡을 층층이 쌓는다. rows는 아래층부터 한 층의 개수와 반지름
  function pile(rows,r) {
    const b=grp(); let y=r*.6;
    rows.forEach(([n,w],k)=>{
      for(let i=0;i<n;i++) {
        const a=i/n*Math.PI*2+k*.55+.4;
        put(b,ball((i+k)%4===3?pink:(i+k)%3===1?cream:white,n>1?w*Math.cos(a):0,y,n>1?w*Math.sin(a):0,r,r*.68,r,{w:.045},0,8));
      }
      y+=r*.98;
    });
    return b;
  }
  // 김 오르는 떡시루. 구멍 뚫린 질그릇에 떡이 봉긋하다.
  function steamer() {
    return grp(m(G.lathe([[0,0],[.42,0],[.6,.62],[.66,.66],[.66,.78],[0,.78]],12),clay),
      cyl(gold,0,.36,0,.555,.52,.09,flat),at(pile([[4,.3],[1,0]],.29),0,.66,0),
      [-1,0,1].map(i=>ball(ink,.6*Math.sin(i*.6+.35),.17,.49*Math.cos(i*.6+.35),.06,.06,.05,flat,0,5)));
  }
  function todoShip(top) {
    const b=hull(wood,oak,gold,top?gold:0x532330);
    put(b,at(story(top?gold:steel),-1.27,1.03,0));
    if(top) put(b,at(story(gold),-1.27,2.4,0,0,0,0,.8));
    for(const s of sides) {
      for(let i=-3;i<=3;i++) put(b,box(ink,i*.55-.12,.599,s*1.004,.31,.215,.045,flat));
      // 옆구리의 남색 방패에 찰떡 무늬
      for(const x of top?[-1.78,-.68,.42,1.36]:[-1.35,1.05]) put(b,box(top?gold:navy,x,.58,s*1.06,.66,.62,.1),
        top&&box(navy,x,.58,s*1.12,.5,.46,.06,flat),ball(white,x,.58,s*(top?1.15:1.12),.17,.17,.05,flat));
      if(top) put(b,box(gold,-.22,-.16,s*.99,3.74,.16,.12),tube(gold,[[2.3,1.1,s*.9],[2.62,1.62,s*.9],[2.5,1.95,s*.9],[2.3,1.86,s*.9]],.13,.05));
    }
    return b;
  }
  // 쇠판 한 장과 네 귀의 못
  function sheet(c,n,x,y,z,w,h,s) {
    const b=grp(box(c,x,y,s*z,w,h,.1,{w:.045}));
    for(const i of sides) for(const j of sides) put(b,nail(n,x+i*(w/2-.11),y+j*(h/2-.11),s*(z+.06)));
    return b;
  }
  // 굴뚝처럼 솟은 쇠 망루. 바닥이 y=0
  function tower() {
    const b=grp(cyl(steel,0,.42,0,.86,.98,.84),cyl(black,0,1.45,0,.68,.82,1.3),cyl(steel,0,2.32,0,.95,.7,.5),
      cyl(iron,0,.87,0,.92,.92,.15),cyl(gold,0,2.07,0,.76,.76,.11,flat),cyl(iron,0,2.6,0,1.02,1.02,.14),
      cyl(ink,0,2.7,0,.8,.8,.1,flat));
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4+.2,x=Math.sin(a),z=Math.cos(a);
      put(b,at(grp(box(steel,0,2.83,1,.4,.36,.2,{w:.05}),nail(gold,0,2.36,.92),nail(gold,0,.45,.94,.085),nail(gold,0,.87,.93,.065)),0,0,0,0,a));
      if(i%2) put(b,at(grp(box(gold,0,1.5,.76,.2,.56,.08,{w:.05}),box(light,0,1.5,.8,.09,.42,.05,flat)),0,0,0,0,a));
    }
    return b;
  }
  // 고리에 매달린 큰 갈고리. 고리가 원점
  function hook() {
    return grp(m(G.torus(.15,.06,10,5),gold),cyl(steel,0,-.27,0,.13,.17,.26,{},8),
      tube(silver,[[0,-.35,0],[.05,-.8,0],[.38,-1.15,0],[.82,-1,0],[.96,-.58,0],[.8,-.32,0]],.2,.02,{},12));
  }
  function kukiShip(top) {
    const b=hull(black,top?steel:oak,top?iron:steel,steel);
    for(const s of sides) {
      if(top) {
        // 온 배를 두 줄 쇠판으로 덮고 금빛 못을 박는다.
        for(let i=0;i<4;i++) put(b,sheet(i%2?steel:iron,gold,-1.72+i*.94,.58,1.01,.9,.5,s),
          sheet(i%2?iron:steel,gold,-1.5+i*.88,.03,1.01,.84,.5,s));
        for(let i=0;i<5;i++) put(b,m(G.cone(.13,.42,6),silver,[-1.9+i*.78,.95,s*1.16],[s*1.25,0,0],1,{w:.045}));
        // 뱃머리 기중기와 밧줄
        put(b,tube(steel,[[1.5,1,s*.86],[1.95,1.75,s*.9],[2.72,2.2,s*.95]],.15,.1),nail(gold,2.72,2.2,s*.95,.15),
          tube(rope,[[2.72,2.24,s*.95],[1.4,1.5,s*1.02],[.2,1.32,s*1],[-.6,1.75,s*.75]],.07,.07,{w:.045},12));
      } else {
        for(let i=0;i<4;i++) put(b,sheet(steel,gold,-1.62+i*.9,.56,1.0,.8,.56,s));
        for(let i=0;i<4;i++) put(b,m(G.cone(.11,.34,6),silver,[-1.62+i*.9,1.13,s*.97],undefined,1,{w:.045}));
      }
    }
    if(top) put(b,at(tower(),-1.3,1.02,0),box(iron,2.3,1.1,0,.2,.3,1.94,{},-.53),
      [-.6,0,.6].map(z=>nail(gold,2.42,1.16,z,.09)));
    else put(b,at(story(steel),-1.27,1.03,0),cyl(rope,1.98,1.17,0,.3,.34,.24,{},10),
      tube(silver,[[1.98,1.2,0],[2.35,1.95,0],[3,2.2,0],[3.48,1.8,0],[3.38,1.3,0],[3.12,1.22,0]],.22,.02,{},14),
      cyl(gold,2.0,1.33,0,.26,.26,.1,flat));
    return b;
  }
  // 쇠배 변신 때 붙는 덧판 한 쌍. 판 위에 겹치므로 더 바깥에 둔다.
  function plate(top) {
    const b=grp();
    for(const s of sides) {
      put(b,box(top?gold:iron,0,.48,s*1.2,1.18,1.02,.12,{w:.05}));
      if(top) put(b,box(iron,0,.48,s*1.26,1,.84,.06,flat));
      for(const x of sides) for(const y of sides) put(b,nail(top?light:gold,x*.42,.48+y*.33,s*1.29,.09));
    }
    return b;
  }

  // ---------- 장수. 정면 +z
  function face(id,top) {
    const todo=id==='todo',c=todo?navy:black,h=grp(ball(skin,0,0,.09,.69,.59,.64,{},0,14),ball(black,0,.04,-.18,.77,.62,.58),
      m(G.dome(.73,.73,14),c,[0,.28,0]),cyl(todo?c:top?gold:steel,0,.32,0,.74,.81,.15));
    for(const s of sides) {
      put(h,ball(ink,s*.325,.06,.68,.065,.146,.056,flat),ball(white,s*.325-.012,.12,.725,.023,.03,.017,flat),
        ball(0xff9370,s*.45,-.1,.595,.106,.047,.045,flat),box(c,s*.653,-.014,-.19,.23,.59,.63,{},s*.21),
        box(todo?gold:steel,s*.71,-.24,-.19,.25,.1,.67,flat,s*.21));
      if(!todo) put(h,ball(ink,s*.21,-.24,.68,.32,.12,.113,flat,s*.36),
        ball(ink,s*.32,-.4,.46,.33,.36,.25,flat),top&&ball(ink,s*.24,-.78,.52,.2,.26,.17,flat,-s*.3));
    }
    if(todo) put(h,cyl(gold,0,.38,0,.8,.83,.08,flat),ball(gold,0,.47,.727,top?.22:.18,top?.22:.18,.09),
      tube(gold,[[0,.55,.72],[0,.92,.45],[0,1.04,0],[0,.9,-.45]],top?.09:.055,.05,top?{}:flat));
    else {
      put(h,ball(ink,0,-.47,.57,.46,top?.52:.43,.28),ball(top?gold:steel,0,1.02,0,.2,.13,.2));
      for(let i=-3;i<=3;i++) { const a=i*.45,x=Math.sin(a),z=Math.cos(a);
        put(h,at(grp(m(G.cone(top?.11:.085,top?.38:.27,6),silver,[0,0,top?.17:.12],[half,0,0],1,{w:.045})),x*.78,.33,z*.78,0,a),
          nail(top?gold:silver,x*.63,.66,z*.63,.065)); }
      put(h,m(G.cone(top?.15:.11,top?.5:.32,7),silver,[0,top?1.32:1.24,0]));
    }
    return h;
  }
  // 길고 큰 토끼 귀 한 짝. 귀뿌리가 원점이고 +x로 뻗는다.
  function ear(top) {
    const k=top?1.36:1.18,p=[[-.08,.06],[.55,.47],[1.36,.58],[1.88,.42],[1.98,.3],[1.61,.05],[.99,-.11],[.33,-.13]].map(([x,y])=>[x*k,y*k]);
    const inner=p.map(([x,y])=>[(x-.98*k)*.62+1.02*k,(y-.22*k)*.52+.22*k]);
    const b=grp(m(G.ext(p,.12,top?.095:.07),gold),m(G.ext(p,.34),black,undefined,undefined,1,flat),
      m(G.ext(inner,.05),pink,[0,0,.18],undefined,1,flat));
    if(top) put(b,m(G.torus(.29,.085,14,6),gold,[1.86*k,.02*k,.06],[0,.35,0]),
      m(G.cyl(.36,.36,.16,9),gold,[.22,.13,0],[0,0,-1.1]));
    return b;
  }
  function armor(id,top) {
    const todo=id==='todo',c=todo?navy:black,trim=todo?gold:steel;
    const b=grp(cyl(c,0,.97,0,.56,.46,.8),cyl(c,0,.57,0,.47,.71,.49),cyl(trim,0,.38,0,.68,.71,.09,flat),
      cyl(todo?white:ink,0,.82,0,.565,.565,.17),box(gold,0,.82,.56,.28,.2,.1,flat),
      ball(c,-.68,1,.11,.27,.39,.29),ball(skin,-.75,.84,.43,.235));
    for(const s of sides) {
      const pad=grp(box(todo?c:steel,0,0,0,.56,.36,.9),box(todo?gold:top?gold:silver,.02,-.13,0,.6,.09,.94,flat));
      if(!todo) for(const z of [-.27,.27]) put(pad,ball(top?gold:silver,.13,.2,z,.085,.06,.085,flat,0,5));
      if(top) put(pad,box(todo?gold:iron,.04,.17,0,.62,.15,.96));
      if(s<0) pad.scale.x=-1;
      put(b,at(grp(pad),s*.65,1.29,0,0,0,-s*.34),ball(black,s*.35,.19,.087,.3,.18,.39));
      if(top) put(b,box(trim===gold?gold:iron,s*.54,.57,0,.34,.44,.84,{},s*.32));
      if(todo) put(b,box(gold,s*.24,1.1,.483,.46,.083,.082,flat,s*.47),ball(red,s*.17,.74,.62,.17,.1,.09,{w:.04},s*.5));
    }
    if(todo) { put(b,ball(red,0,.76,.66,.09)); for(const s of sides) put(b,box(red,s*.1,.55,.66,.1,.32,.06,{w:.035},s*.25)); }
    // 구키는 밧줄을 어깨에 엇걸어 맨다.
    else put(b,tube(rope,[[-.62,1.42,.2],[-.3,1.22,.55],[.12,.98,.62],[.52,.7,.5]],.085,.085,{w:.04}),
      tube(rope,[[.55,.72,.45],[.05,.62,.74],[-.45,.72,.66],[-.72,.9,.55]],.085,.085,{w:.04}),
      top&&tube(rope,[[.62,1.42,.2],[.3,1.22,.55],[-.12,.98,.63],[-.52,.7,.5]],.085,.085,{w:.04}));
    return b;
  }
  // 나무 떡메. 손이 원점
  function mallet() {
    return grp(cyl(wood,0,.62,0,.085,.085,2.3,{},8),m(G.cyl(.43,.43,1.35,12),oak,[0,1.72,0],[half,0,0]),
      sides.map(s=>[m(G.cyl(.47,.47,.17,12),gold,[0,1.72,s*.5],[half,0,0]),m(G.cyl(.3,.3,.02,10),cream,[0,1.72,s*.685],[half,0,0],1,flat)]),
      cyl(gold,0,-.5,0,.12,.12,.14,{},8));
  }
  function weapon(id,top) {
    if(id==='todo') return top?ball(white,.2,.62,.06,.98,.68,.8,{},0,16):ball(white,.1,.47,0,.8,.56,.64,{},0,15);
    const b=grp(cyl(wood,0,.38,0,.11,.11,1.39,{},8),cyl(top?gold:steel,0,.81,0,.21,.21,.24,{},9),
      tube(silver,[[0,.87,0],[.2,1.24,0],[.21,1.66,0],[-.33,1.83,0],[-.82,1.57,0],[-.74,1.23,0]],.27,.024,{},15),
      tube(rope,[[0,-.24,0],[-.09,-.6,0],[-.83,-.51,0],[-1.35,-.12,0]],.09));
    for(const y of top?[-.02,.2,.42]:[.1,.32]) put(b,m(G.torus(.2,.08,10,5),rope,[0,y,0],[half,.15,0],1,{w:.04}));
    return at(b,0,0,0,0,-1.78,0,top?1.42:1.2);
  }

  // ---------- 조립
  function build(id,top) {
    const todo=id==='todo',lv=top?3:2,key='foe6.'+id+lv+'.',c=todo?navy:black;
    const head=at(grp(part(key+'face',()=>face(id,top),.075)),0,1.82,0,-.28);
    const ears=todo?sides.map(s=>{ const e=at(grp(part(key+'ear',()=>ear(top),.07)),s*.46,.5,.02); e.scale.x=s; head.add(e); return e; }):[];
    const body=grp(part(key+'body',()=>armor(id,top),.075));
    if(todo&&top) body.add(at(part(key+'mallet',mallet,.065),-.75,.84,.43,.45,0,1,.9));
    const arm=at(grp(part(key+'hand',()=>grp(ball(c,.09,-.115,.22,.26,.365,.414),ball(skin,.28,0,.61,.249),
      at(grp(weapon(id,top)),.28,0,.61)),.065)),.63,1.05,.25);
    const upper=grp(body,head,arm),rig=at(grp(upper),.875,1.06,0,0,half,0,top?1.12:1.08);
    const model=grp(rig,part(key+'ship',()=>todo?todoShip(top):kukiShip(top),.07)),root=grp(at(model,0,0,0,0,0,0,top?1.02:.98));
    // 깃발. 도도는 누각 양쪽에 둘, 구키는 뒤쪽에 하나
    const spots=todo?top?[[-1.75,3.3,-.72,1.08],[-1.75,2.35,.98,.95]]:[[-1.5,2.2,-.62,1],[-1.75,2,.8,.88]]:top?[[-2.05,2.6,-.75,1.15]]:[[-1.41,2.36,-.32,1.12]];
    const flags=spots.map(([x,y,z,s])=>{ const f=at(part(key+'flag',()=>banner(id,top),.055),x,y,z,0,-.32,0,s); model.add(f); return f; });
    const hooks=!todo&&top?sides.map(s=>{ const h=at(part(key+'hook',hook,.06),2.76,2.06,s*.95); model.add(h); return h; }):[];
    let food;
    if(todo) { food=part(key+'food',()=>top?grp(cyl(gold,0,.1,0,.5,.62,.2),cyl(red,0,.26,0,.86,.6,.2),cyl(gold,0,.38,0,.88,.88,.09),
      at(pile([[6,.56],[4,.33],[1,0]],.36),0,.4,0)):steamer(),.06); model.add(food); at(food,top?2.2:-.12,top?1.02:.93,top?.1:1.02); }
    if(!todo) {
      root.userData.plates=[-1,0,1].map(i=>at(part(key+'plate',()=>plate(top),.06),i*1.222-.15));
      model.add(...root.userData.plates);
    }
    // 지휘 동작의 박자는 1단계와 같다. 귀, 갈고리, 떡은 그 위에 덧붙인 출렁임이다.
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),v=s.move||0,a=s.tele||0,step=Math.sin(u)*v,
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
      // 힘을 모으면 귀가 쫑긋 서고 어질하면 축 처진다.
      ears.forEach((e,i)=>{ e.rotation.z=(i?1:-1)*(.2+.05*Math.sin(u*.5+i)+.06*step+.55*a-.2*hit-.5*(s.stun||0)); });
      hooks.forEach((h,i)=>{ h.rotation.z=.1*Math.sin(u*.45+i*1.3)+.12*step+.35*hit-.2*a+.2*wobble; });
      flags.forEach((f,i)=>{ f.rotation.y=-.32+.15*Math.sin(u*.76+i); });
      if(food) food.scale.y=1+.03*Math.sin(u*.5)+.12*hit;
    };
    // 던지는 물건이 나가는 자리: 팔을 뻗은 순간의 무기 끝
    root.userData.anim(0,{shoot:.1}); root.updateMatrixWorld(true);
    root.userData.muzzle=arm.localToWorld(new THREE.Vector3(...(todo?[.4,.5,1.3]:[.3,1.9,1]))).toArray().map(n=>+n.toFixed(2));
    root.userData.anim(0,{});
    return root;
  }

  const old=M3_BOSSES.build,ids={todo2:['todo',false],todo3:['todo',true],kuki2:['kuki',false],kuki3:['kuki',true]};
  Object.assign(M3_BOSSES.size,{todo2:5.3,todo3:6,kuki2:5.3,kuki3:6});
  M3_BOSSES.build=id=>ids[id]?build(...ids[id]):old(id);
})();
