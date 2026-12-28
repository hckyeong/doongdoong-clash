// 구루시마(kuru)와 시마즈(shima)의 1·2·3단계. 문어 투구와 고양이 귀 투구, 문어 다리가 감은 배와 고양이 배.
(() => {
  const {G,m,grp,at,part}=TK;
  const ink=0x17172c, black=0x303048, steel=0x646782, silver=0xd9e2fa, gold=0xffb51e, light=0xffeb69;
  const red=0xed3238, wine=0x931f35, navy=0x2b3f86, skin=0xffbf82, white=0xfff6df, pink=0xf58a94;
  const wood=0x87432c, oak=0xd68040, rope=0xf0b552, squid=0x2b2350, flat={flat:true}, sides=[-1,1], half=Math.PI/2;
  const octo=0xf2623a, octoLow=0xb23f22, octoTop=0xff9a6b, sucker=0xffcdb4, calico=0xe8913a, cream=0xfff3e0, yarnC=0xe44036, yarnLow=0xa82230, yarnTop=0xff7d6c;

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
  function tube(c,p,a,b=a,o={},n=8,k=6) {
    return m(G.tube(p,a,b,n,k),c,undefined,undefined,1,o);
  }
  const dot=(c,x,y,z,r)=>m(new THREE.SphereGeometry(r,5,3),c,[x,y,z],undefined,1,flat);
  const put=(g,...kids)=>{ g.add(...kids.flat(9).filter(Boolean)); return g; };

  // ---------- 표식과 소품
  // 문어 다리. dir 쪽 면에 빨판이 줄지어 붙는다.
  function leg(p,a,b,dir,n=5,seg=13) {
    const c=new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),g=grp(tube(octo,p,a,b,{},seg,6));
    for(let i=0;i<n;i++) { const t=.3+i*.64/(n-1||1),q=c.getPointAt(t),r=a+(b-a)*t;
      put(g,dot(sucker,q.x+dir[0]*r*.72,q.y+dir[1]*r*.72,q.z+dir[2]*r*.72,r*.62)); }
    return g;
  }
  // 소용돌이 표식. 가운데가 원점, 앞은 +z
  function whirl(c,r,w=.06) {
    const p=[]; for(let i=0;i<=12;i++) { const a=i*.95,q=r*(.08+.92*i/12); p.push([q*Math.cos(a),q*Math.sin(a),0]); }
    return tube(c,p,w*.7,w,flat,20,3);
  }
  // 고양이 발바닥 표식
  function paw(c,r) {
    const pad=(x,y,a,b,n)=>m(new THREE.SphereGeometry(1,n,4),c,[x*r,y*r,0],undefined,[a*r,b*r,.045],flat);
    return grp(pad(0,-.28,.58,.46,8),
      [[-.72,.12],[-.27,.52],[.27,.52],[.72,.12]].map(([x,y])=>pad(x,y,.24,.29,6)));
  }
  // 털실 공. 여러 방향으로 감긴 줄이 겉에 도드라진다.
  function yarn(r) {
    const b=grp(ball(yarnC,0,0,0,r,r,r,{},0,12));
    [[0,.3,.0],[.5,-.7,.2],[-.6,-1.2,.5]].forEach(([x,y,z],i)=>{
      for(const k of [-.36,0,.36]) put(b,at(grp(m(G.torus(r*Math.sqrt(1-k*k),r*.055,12,3),i%2?yarnTop:yarnLow,[0,0,k*r*1.02],undefined,1,flat)),0,0,0,x,y,z)); });
    return b;
  }
  // 고양이 머리. 앞은 +z. c는 [바탕, 얼룩 하나, 얼룩 둘]
  function catHead(c,r,o={}) {
    const b=grp(ball(c[0],0,0,0,r,r*.84,r*.8,{},0,o.big?14:8));
    for(const s of sides) {
      const e=s<0?c[1]:c[2];
      put(b,ball(e,s*r*.52,r*.4,r*.06,r*.52,r*.46,r*.66,flat,0,o.big?12:6),
        m(G.cone(r*.42,r*.82,4),e,[s*r*.6,r*.95,0],[0,Math.PI/4,-s*.22],[1,1,.62]),
        m(G.cone(r*.25,r*.52,4),pink,[s*r*.59,r*.9,r*.17],[0,Math.PI/4,-s*.22],[1,1,.4],flat));
      // 웃는 눈 또는 동그란 눈
      if(o.wide) put(b,ball(ink,s*r*.36,r*.1,r*.75,r*.12,r*.19,r*.08,flat),dot(white,s*r*.36-r*.03,r*.18,r*.82,r*.045));
      else put(b,tube(ink,[[s*r*.2,r*.02,r*.8],[s*r*.38,r*.17,r*.77],[s*r*.56,r*.02,r*.69]],r*.065,r*.065,flat,3,3));
      put(b,tube(ink,[[0,-r*.2,r*.82],[s*r*.13,-r*.31,r*.8],[s*r*.27,-r*.21,r*.78]],r*.05,r*.05,flat,3,3));
      if(o.big) for(const y of [-.12,-.32]) put(b,tube(ink,[[s*r*.62,y*r,r*.6],[s*r*1.3,(y*1.5+.1)*r,r*.42]],r*.045,r*.02,flat,2,4));
    }
    return put(b,ball(pink,0,-r*.1,r*.82,r*.11,r*.08,r*.06,flat,0,6));
  }
  // 앉은 고양이 한 마리. 바닥이 y=0
  function cat(c,o) {
    return grp(ball(c[0],0,.3,-.06,.33,.36,.38,{},0,7),ball(c[1],-.13,.42,-.2,.25,.25,.27,flat,0,6),at(catHead(c,.4,o),0,.76,.1),
      sides.map(s=>ball(c[0],s*.17,.1,.27,.13,.12,.17,{w:.04},0,5)),
      tube(c[2],[[.12,.16,-.35],[.42,.18,-.6],[.6,.5,-.62],[.48,.82,-.56]],.11,.08,{w:.045},5,4));
  }
  const coats=[[cream,black,calico],[calico,0xc06a24,calico],[0x8f97ab,steel,0x8f97ab],[cream,cream,black],[black,black,black]];

  // ---------- 배
  // 뱃머리가 높은 선체. 지금 있는 일본 장수 배와 같은 옆모습이다.
  function hull(c,deck,trim,low) {
    const shape=[[-2.47,1.11],[-2.08,-.3],[1.58,-.3],[2.49,1.31],[1.85,1.01],[-2.24,.91]];
    const b=grp(m(G.ext(shape,1.88,.045),c),box(deck,-.14,.96,0,4.31,.15,1.94));
    for(const s of sides) { put(b,box(trim,-.14,.9,s*.97,4.55,.16,.14),
      box(trim,2.025,.57,s*.97,.21,1.86,.14,{},-.53),box(low,-.19,.23,s*1.004,3.88,.09,.054,flat));
      for(let i=-3;i<=3;i++) put(b,box(ink,i*.55-.12,.599,s*1.004,.31,.215,.045,flat)); }
    return b;
  }
  // 기와지붕 누각 한 층. 바닥이 y=0
  function story(roof,trim) {
    const b=grp(box(wine,0,.45,0,1.36,.92,1.24),m(G.cyl(.35,1.4,.5,4),roof,[0,1.17,0],[0,.785,0]),
      box(trim,0,.93,0,2.05,.11,2),box(gold,0,1.46,0,.4,.17,.4));
    for(const s of sides) {
      put(b,box(gold,0,.35,s*.76,1.78,.1,.12),box(ink,0,.6,s*.63,.92,.42,.05,flat));
      for(const x of [-.66,0,.66]) put(b,box(red,x,.47,s*.67,.14,.9,.14));
    }
    return b;
  }
  // 구루시마는 남색에 흰 소용돌이, 시마즈는 주황에 크림색 발바닥
  function banner(id,lv) {
    const c=id==='kuru'?navy:calico,b=grp(cyl(wood,0,1,0,.055,.055,2.09,{},7),ball(gold,0,2.08,0,.13),
      box(c,-.61,1.32,0,1.18,1.38,.07),box(gold,-.61,2.02,0,1.4,.085,.11,flat));
    if(lv>2) put(b,box(gold,-.61,.67,0,1.2,.1,.09,flat),box(gold,-1.17,1.32,0,.08,1.38,.09,flat));
    for(const s of sides) put(b,at(grp(id==='kuru'?whirl(white,.44,.07):paw(cream,.46)),-.6,1.33,s*.055));
    return b;
  }
  // 뱃전을 감고 올라와 끝이 돌돌 말린 문어 다리
  function wrap(x,s,k=1) {
    return leg([[x,-.32,.98],[x-.1,.2,1.26],[x-.02,.75,1.28],[x+.14,1.2,1.18],[x+.46,1.48*k,1.12],[x+.78,1.28*k,1.14],[x+.68,1.03*k,1.17],[x+.48,1.12*k,1.18]].map(([a,b,c])=>[a,b,c*s]),.25,.09,[0,.1,s],s>0?6:3,s>0?13:8);
  }
  function kuruShip(lv) {
    const b=hull(wood,oak,gold,lv>2?gold:squid);
    put(b,at(story(navy,lv>1?gold:steel),-1.27,1.03,0),lv>2&&at(story(navy,gold),-1.27,2.4,0,0,0,0,.78));
    for(const x of [[-2,-.42],[-2.15,-.95,.3],[-2.2,-1.12,-.04,1.02]][lv-1]) put(b,wrap(x,1,lv>2?1.06:1));
    put(b,wrap(.2,-1));
    // 고물 뒤에서 솟은 큰 다리
    const k=[.72,.95,1.2][lv-1];
    put(b,leg([[-2.05,.1,.1],[-2.05-.75*k,.45,.15],[-2.05-1.0*k,1.4*k,.2],[-2.05-.85*k,2.25*k,.25],[-2.05-.35*k,2.6*k,.3],[-2.05-.02*k,2.25*k,.32],[-2.05-.3*k,1.98*k,.34],[-2.05-.5*k,2.18*k,.35]],.34*k,.12,[0,0,1],7,17));
    // 먹물 통
    if(lv>1) put(b,at(grp(cyl(wood,0,.3,0,.42,.36,.62),cyl(gold,0,.14,0,.41,.4,.09,flat),cyl(gold,0,.5,0,.44,.43,.09,flat),
      ball(squid,0,.62,0,.38,.2,.38),dot(0x7a6bd0,-.12,.76,.12,.07),lv>2&&[ball(squid,.18,.8,-.06,.17),ball(squid,-.36,.42,.3,.12,.28,.1,flat)]),1.95,1.02,.25,0,0,0,lv>2?1.25:1));
    if(lv>2) for(const s of sides) put(b,box(gold,-.22,-.16,s*.99,3.74,.16,.12),
      m(G.torus(.29,.075,12,5),gold,[-1.13,.72,s*1.27],[half,0,0]),m(G.torus(.29,.075,12,5),gold,[1.01,.72,s*1.27],[half,0,0]));
    return b;
  }
  function shimaShip(lv) {
    const b=hull(wood,oak,lv>2?gold:cream,lv>2?gold:calico),k=[.74,.84,.95][lv-1];
    put(b,at(story(calico,lv>1?gold:cream),-1.27,1.03,0),lv>2&&at(story(calico,gold),-1.27,2.4,0,0,0,0,.78));
    // 뱃머리의 커다란 고양이 얼굴과 방울 목걸이
    put(b,at(grp(catHead(coats[0],k,{big:true,wide:true}),m(G.torus(k*.62,k*.13,14,5),red,[0,-k*.62,-k*.05],[half,0,0]),
      ball(gold,0,-k*.8,k*.62,k*.24),box(ink,0,-k*.86,k*.86,k*.24,k*.06,k*.05,flat),
      lv>2&&[ball(gold,0,k*.62,k*.6,k*.2,k*.24,k*.12),ball(light,0,k*.64,k*.72,k*.1,k*.13,k*.05,flat)]),2.42,1.02+.16*lv,.1,-.12,half-.42,0));
    // 고물에 선 줄무늬 꼬리
    const p=[[-2.1,.7,0],[-2.75,1,.05],[-2.95,1.75,.1],[-2.7,2.35,.12],[-2.85,2.85,.14]];
    put(b,tube(calico,p,.24,.2,{},13,7),ball(cream,-2.86,2.9,.14,.23));
    for(const q of [[-2.72,.97,.05,.9],[-2.95,1.55,.09,.1],[-2.78,2.15,.12,-.45]]) put(b,m(G.cyl(.245,.245,.17,8),0x9a5a20,[q[0],q[1],q[2]],[0,0,q[3]],1,flat));
    // 옆구리의 발바닥 방패
    for(const s of sides) {
      for(const x of [[-1.2,.5],[-1.7,-.5,.7],[-1.8,-.85,.1,1.05]][lv-1]) put(b,box(lv>1?gold:calico,x,.55,s*1.06,.68,.66,.1),
        lv>1&&box(calico,x,.55,s*1.12,.53,.51,.06,flat),at(grp(paw(cream,.27)),x,.56,s*1.15));
      if(lv>2) put(b,box(gold,-.22,-.16,s*.99,3.74,.16,.12));
    }
    // 갑판에 굴러다니는 털실 공
    if(lv>1) put(b,at(yarn(lv>2?.62:.46),-.2,lv>2?1.58:1.42,.92),tube(yarnC,[[-.2,1.05,1.3],[.2,1.08,1.25],[.6,.98,1.16],[.75,.6,1.2],[.68,.2,1.2]],.055,.05,{w:.035},9,5));
    return b;
  }
  // 지붕에 앉은 고양이들
  function crew(lv) {
    const L=[[[-1.62,2.2,.55,0,1],[-.92,2.24,.42,1,.92]],[[-1.72,2.2,.62,1,1],[-1.05,2.2,.68,3,.95],[-.72,2.24,-.2,4,.95]],
      [[-1.5,3.38,.42,1,1],[-.95,3.38,.3,2,.95],[-2.0,2.06,.86,3,.95],[-.5,2.08,.88,4,.92]]][lv-1];
    return grp(L.map(([x,y,z,c,s],i)=>at(cat(coats[c],{wide:c===4||c===1}),x,y,z,0,i%2?.35:.75,0,s)));
  }

  // ---------- 장수. 정면 +z
  function face(id,lv) {
    const kuru=id==='kuru',c=kuru?navy:black,h=grp(ball(skin,0,0,.09,.69,.59,.64,{},0,14),ball(ink,0,.04,-.18,.75,.6,.56));
    for(const s of sides) {
      put(h,ball(ink,s*.27,kuru?.09:.05,.7,.07,.15,.056,flat),dot(white,s*.27-.012,kuru?.15:.11,.75,.025),
        ball(0xff9370,s*.46,-.1,.58,.106,.047,.045,flat));
      if(!kuru) put(h,box(c,s*.653,-.014,-.19,.23,.59,.63,{},s*.21),box(gold,s*.71,-.24,-.19,.25,.1,.67,flat,s*.21));
    }
    if(kuru) {
      // 이를 다 드러낸 씨익 웃음
      const grin=(a,b)=>[[-a,.5*b],[0,.34*b],[a,.5*b],[a*.82,-.25*b],[a*.4,-.72*b],[-a*.4,-.72*b],[-a*.82,-.25*b]];
      put(h,m(G.ext(grin(.32,.27),.1),ink,[0,-.21,.67],undefined,1,flat),m(G.ext(grin(.265,.2),.1),0xffffff,[0,-.21,.69],undefined,1,flat));
      for(const x of [-.13,0,.13]) put(h,box(ink,x,-.22,.745,.022,.17,.01,flat));
      put(h,box(ink,0,-.215,.745,.44,.02,.01,flat));
      return h;
    }
    put(h,m(G.dome(.79,.86,14),c,[0,.26,-.02]),cyl(gold,0,.33,0,.83,.87,.15));
    for(const s of sides) put(h,m(G.lathe([[.72,.0],[.5,.42],[.3,.62]],12),0x41415c,[0,.55,-.02],[0,0,0],[1,1,1],flat));
    // 고양이 귀
    for(const s of sides) {
      const k=[1,1.12,1.28][lv-1],p=[[-.46,-.12],[-.3,.62],[-.06,1.06],[.08,1.06],[.36,.58],[.48,-.12]].map(([x,y])=>[x*k*s,y*k]);
      const q=[[-.27,.02],[-.17,.5],[-.0,.8],[.2,.48],[.29,.02]].map(([x,y])=>[x*k*s,y*k]);
      put(h,at(grp(m(G.ext(p,.3,.05),black),m(G.ext(q,.06),pink,[0,0,.2],undefined,1,flat),
        lv>1&&m(G.ext(p.map(([x,y])=>[x*1.13,y*1.09-.02]),.12,.04),gold,[0,0,-.02])),s*.53,.76,.02,-.06,s*.18-.12,-s*.27),
        lv>2&&m(G.torus(.17,.06,10,5),gold,[s*1.13,1.22,.12],[0,.4,0]));
    }
    const r=[.18,.22,.28][lv-1];
    put(h,ball(gold,0,.56,.76,r*1.15,r,.12),ball(light,0,.57,.86,r*.6,r*.5,.05,flat));
    // 뭉게뭉게한 흰 눈썹과 고양이 수염처럼 뻗은 콧수염
    for(const s of sides) put(h,ball(0xffffff,s*.32,.4,.84,.32,.15,.15,{w:.05},-s*.22),ball(0xffffff,s*.62,.43,.68,.17,.13,.14,{w:.05}),
      tube(0xffffff,[[s*.04,-.3,.8],[s*.38,-.42,.84],[s*.78,-.36,.74],[s*1.1,-.14,.64],[s*(1.18+.06*lv),.1,.6]],.19,.035,{w:.055},10,7));
    return put(h,ball(skin,0,-.15,.76,.1,.08,.09,{w:.035}));
  }
  // 머리에 앉은 커다란 문어. 원점은 장수 머리 가운데
  function octopus(lv) {
    const b=grp(ball(octo,0,.98,-.2,1.04,.9,1.06,{},0,14),ball(octo,0,.42,-.02,.93,.24,.88,{},0,12),
      ball(octoTop,-.42,1.6,.18,.3,.13,.2,flat,.45),ball(octoTop,-.72,1.3,.28,.14,.12,.12,flat,.6),ball(octoLow,0,.31,.0,.9,.1,.84,flat,0,14));
    // 앞으로 내려온 입술 같은 가장자리
    put(b,tube(octo,[[-.78,.2,.36],[-.5,.38,.76],[0,.44,.94],[.5,.38,.76],[.78,.2,.36]],.16,.16,{},10,7));
    for(const s of sides) put(b,ball(gold,s*.52,.86,.72,.33,.33,.2,{},0,12),ball(light,s*.54,.87,.84,.25,.25,.12,flat,0,10),
      ball(ink,s*.55,.86,.93,.155,.18,.07,flat,0,8),dot(0xffffff,s*.55-.06,.94,.99,.055));
    if(lv>1) put(b,ball(gold,0,1.12,.84,.2,.2,.12),ball(light,0,1.13,.95,.11,.11,.05,flat));
    if(lv>2) {
      // 문어 머리의 금관
      put(b,m(G.cyl(.62,.7,.2,12),gold,[0,1.76,-.24]));
      for(let i=0;i<6;i++) { const a=i*Math.PI/3+.3,x=Math.sin(a)*.62,z=Math.cos(a)*.62-.24; put(b,m(G.cone(.17,.42,5),gold,[x,2.0,z],undefined,1,{w:.05}),dot(red,Math.sin(a)*.68,1.76,Math.cos(a)*.68-.24,.08)); }
    }
    return b;
  }
  // 투구 양옆으로 흘러내려 말린 다리 묶음. s=1쪽으로 만들고 반대쪽은 뒤집는다.
  function legs(lv) {
    const b=grp(leg([[.6,.32,.42],[.92,.12,.44],[1.0,-.26,.4],[1.14,-.52,.42],[1.36,-.46,.45],[1.34,-.26,.46]],.19,.07,[.3,0,.95],4,10),
      leg([[.6,.36,-.15],[1.18,.24,-.18],[1.46,-.2,-.16],[1.74,-.46,-.14],[2.08,-.26,-.12],[2.0,.06,-.1],[1.74,.0,-.1],[1.78,-.18,-.1]],.27,.1,[0,.1,1],6,16),
      leg([[.45,.32,-.6],[.95,.08,-.9],[1.14,-.5,-1],[1.34,-.98,-1],[1.72,-1.06,-.98],[1.84,-.74,-.96],[1.6,-.62,-.95],[1.54,-.8,-.95]],.27,.1,[0,.1,1],6,16));
    if(lv>2) put(b,m(G.torus(.27,.08,10,5),gold,[1.3,.04,-.17],[half-.3,.7,0]),m(G.torus(.27,.08,10,5),gold,[1.12,-.42,-.99],[half,0,0]));
    return b;
  }
  function armor(id,lv) {
    const kuru=id==='kuru',c=kuru?navy:black,b=grp(cyl(c,0,.97,0,.56,.46,.8),cyl(c,0,.57,0,.47,.73,.49),cyl(gold,0,.37,0,.7,.74,.1,flat),
      cyl(kuru?rope:cream,0,.82,0,.575,.575,.19),ball(c,-.68,1,.11,.27,.39,.29));
    for(const s of sides) {
      const pad=grp(box(c,0,0,0,.56,.36,.9),box(gold,.02,-.13,0,.6,.09,.94,flat),lv>1&&box(gold,.04,.17,0,.62,.13,.96));
      if(s<0) pad.scale.x=-1;
      put(b,at(grp(pad),s*.65,1.29,0,0,0,-s*.34),ball(black,s*.35,.19,.087,.3,.18,.39),box(gold,s*.24,1.1,.483,.46,.083,.082,flat,s*.47),
        ball(kuru?rope:cream,s*.18,.8,.63,.18,.11,.1,{w:.04},s*.5),box(kuru?rope:cream,s*.11,.55,.68,.13,.36,.07,{w:.04},s*.22));
      if(lv>2) put(b,box(gold,s*.54,.57,0,.34,.44,.84,{},s*.32));
    }
    put(b,ball(kuru?rope:cream,0,.8,.68,.1));
    if(kuru) {
      // 왼팔로 안은 먹물 항아리
      const k=[1,1.08,1.18][lv-1],j=grp(m(G.lathe([[0,0],[.3,0],[.52,.26],[.54,.5],[.36,.78],[.44,.9],[.44,.97],[0,.97]],14),0xe4e2ee),
        ball(squid,0,.95,0,.38,.12,.38),cyl(lv>1?gold:steel,0,.8,0,.4,.38,.09,flat),dot(0x7a6bd0,-.14,1.05,.1,.06));
      // 흘러내린 먹물 자국
      for(const [a,l] of [[-1.9,.2],[-1.35,.34],[-.8,.17],[-.2,.28],[.4,.16]]) put(j,ball(squid,.45*Math.sin(a),.66-l*.35,.45*Math.cos(a),.13,l,.13,flat,0,5));
      put(b,at(j,-1.0,.36,.5,.08,0,.1,k),ball(skin,-1.0,.4,1.02,.25),ball(c,-1.0,.94,.02,.25,.24,.34));
    } else {
      put(b,ball(skin,-.84,.72,.22,.25));
      const r=[.46,.53,.58][lv-1];
      put(b,at(yarn(r),-.68,.5,.86),tube(yarnC,[[-.5,.86,.62],[-.64,1.04,.86],[-.74,.94,1.1]],.06,.06,{w:.035},6,5),
        tube(yarnC,[[-.95,.2,1.1],[-1.1,-.02,1.2],[-1,-.12,1.45],[-.8,-.1,1.5]],.06,.05,{w:.035},7,5));
    }
    return b;
  }
  // 커다란 노. 손이 원점이고 넓은 면이 ±z
  function oar(lv) {
    const p=[[-.13,.95],[-.42,1.3],[-.52,1.7],[-.5,2.5],[-.3,2.72],[.3,2.72],[.5,2.5],[.52,1.7],[.42,1.3],[.13,.95]];
    const b=grp(cyl(wood,0,.12,0,.115,.115,1.9,{},8),m(G.ext(p,.13,.04),oak),cyl(gold,0,.86,0,.18,.18,.2,{},9),cyl(gold,0,-.82,0,.16,.16,.16,{},8));
    for(const s of sides) {
      if(lv<3) for(const x of [-.24,.04,.27]) put(b,box(0xa9592c,x,1.95+x*.3,s*.107,.045,1,.02,flat));
      if(lv>1) put(b,box(gold,0,2.52,s*.1,1.02,.16,.06,flat),box(gold,0,1.5,s*.1,.98,.13,.06,flat));
      if(lv>2) put(b,at(grp(whirl(cream,.34,.06)),0,2.02,s*.13));
    }
    return b;
  }
  // 고양이 낚싯대. 손이 원점, 끝이 +x로 휜다.
  const tip=[1.14,2.34,0];
  function rod(lv) {
    const b=grp(tube(wood,[[0,-.75,0],[.02,.5,0],[.12,1.35,0],[.36,2.1,0],[.74,2.42,0],tip],.13,.07,{},13,7),ball(gold,...tip,.13),ball(gold,0,-.76,0,.17));
    for(const [x,y,r] of [[.01,.3,0],[.08,1.12,-.1],[.34,2.06,-.5]]) put(b,m(G.cyl(.18,.18,.17,8),gold,[x,y,0],[0,0,r]));
    return b;
  }
  // 줄 끝의 큰 깃털. 매단 자리가 원점
  function feather(lv) {
    const one=(c,e)=>grp(m(G.ext([[0,0],[-.2,-.2],[-.36,-.62],[-.3,-1.02],[-.08,-1.42],[.05,-1.24],[.12,-1.32],[.32,-.86],[.33,-.45],[.17,-.13]],.1,.035),c),
      sides.map(s=>[m(G.ext([[.02,-.03],[.17,-.14],[.32,-.46],[.3,-.8],[.03,-.7]],.03),e,[0,0,s*.1],undefined,1,flat),
        tube(0xb79a86,[[0,-.05,s*.11],[-.02,-.6,s*.11],[-.07,-1.2,s*.11]],.03,.015,flat,3,4)]));
    const b=grp(cyl(ink,0,-.2,0,.03,.03,.42,flat,5),ball(gold,0,-.42,0,.14));
    if(lv>1) put(b,at(one(calico,red),.12,-.45,-.13,0,0,.34,.85));
    if(lv>2) put(b,at(one(yarnC,gold),-.1,-.45,-.14,0,0,-.42,.85));
    return put(b,at(one(0xffffff,calico),0,-.45,0,0,0,-.06,1));
  }

  // ---------- 조립
  function build(id,lv) {
    const kuru=id==='kuru',key='foe8.'+id+lv+'.',c=kuru?navy:black,big=[1,1.14,1.3][lv-1];
    const head=at(grp(part(key+'face',()=>face(id,lv),.075)),0,1.82,0,-.28,-.36);
    const cap=kuru?part(key+'octo',()=>octopus(lv),.08):null;
    const curls=kuru?sides.map(s=>{ const e=grp(part(key+'legs',()=>legs(lv),.065)); e.scale.x=s; return e; }):[];
    if(kuru) { cap.position.y=.17; head.add(cap,...curls); }
    const body=grp(part(key+'body',()=>armor(id,lv),.07));
    const pet=kuru?null:at(part(key+'pet',()=>cat(coats[0],{}),.055),-1.02,1.36,-.52,0,-.8,.08,[1.08,1.16,1.26][lv-1]);
    if(pet) body.add(pet);
    // 노와 낚싯대는 넓은 면이 늘 카메라 쪽을 본다.
    const grip=at(grp(part(key+'tool',()=>kuru?oar(lv):rod(lv),.065)),.28,0,.61,0,-1.12,kuru?-.24:-.05,kuru?big:[.98,1.06,1.14][lv-1]);
    const lure=kuru?null:at(part(key+'lure',()=>feather(lv),.055),...tip);
    if(lure) grip.add(lure);
    const arm=at(grp(part(key+'hand',()=>grp(ball(c,.09,-.115,.22,.26,.365,.414),ball(skin,.28,0,.61,.27)),.065),grip),.63,1.05,.25);
    const upper=grp(body,head,arm),rig=at(grp(upper),kuru?.875:.78,1.06,0,0,half,0,[1.04,1.08,1.12][lv-1]);
    const model=grp(rig,part(key+'ship',()=>kuru?kuruShip(lv):shimaShip(lv),.07)),root=grp(at(model,0,0,0,0,0,0,[.96,.98,1.02][lv-1]));
    const cats=kuru?null:part(key+'crew',()=>crew(lv),.05); if(cats) model.add(cats);
    // 단계가 오르면 깃발이 하나, 둘로 늘고 커진다.
    const spots=[[[-1.5,2.3,-.5,1]],[[-1.5,2.3,-.62,1.08],[-2.05,1.7,-.95,.9]],[[-1.6,3.5,-.6,1.12],[-2.1,2.3,-.98,1]]][lv-1];
    const flags=spots.map(([x,y,z,s])=>{ const f=at(part(key+'flag',()=>banner(id,lv),.055),x,y,z,0,-.32,0,s); model.add(f); return f; });
    // 박자는 다른 바다 장수와 같다. 문어 다리, 깃털, 고양이는 그 위에 덧붙인 출렁임이다.
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),v=s.move||0,a=s.tele||0,stun=s.stun||0,step=Math.sin(u)*v,
        hit=s.shoot<.4?Math.sin(s.shoot*7.854):0,wobble=stun*Math.sin(t*17);
      rig.position.y=1.06+.035*Math.sin(u*.5);
      upper.rotation.x=-.23*a+.21*hit;
      upper.rotation.z=.09*wobble+.033*step;
      upper.scale.setScalar(1+.091*a);
      head.rotation.z=.047*step+.185*wobble;
      head.rotation.x=-.28+.044*Math.sin(u*.64)-.09*a;
      arm.rotation.x=-.36*a+.85*hit+.09*step;
      arm.rotation.z=.18*a-.14*hit;
      arm.position.y=1.05+.45*a;
      // 힘을 모으면 문어가 볼을 부풀리고 다리를 치켜든다. 어질하면 축 처진다.
      if(cap) { const p=.02*Math.sin(u*.5)+.17*a-.1*hit; cap.scale.set(1+p,1+p*.7-.1*stun,1+p); }
      curls.forEach((e,i)=>{ e.rotation.z=(i?1:-1)*(.05*Math.sin(u*.5+i)+.05*step+.32*a+.16*hit-.16*stun); });
      if(lure) lure.rotation.z=.2*Math.sin(u*.45)+.15*step-.75*hit+.35*a+.25*wobble;
      if(pet) { pet.position.y=1.36+.03*Math.sin(u*.5)+.12*a+.1*hit; pet.rotation.z=.08+.05*step+.14*wobble; }
      if(cats) cats.position.y=.03*Math.abs(Math.sin(u*.5))+.1*a+.12*hit;
      flags.forEach((f,i)=>{ f.rotation.y=-.32+.15*Math.sin(u*.76+i); });
    };
    // 던지는 물건이 나가는 자리: 팔을 뻗은 순간의 노 끝, 깃털
    root.userData.anim(0,{shoot:.1}); root.updateMatrixWorld(true);
    root.userData.muzzle=(kuru?grip.localToWorld(new THREE.Vector3(0,2.1,0)):lure.localToWorld(new THREE.Vector3(0,-.9,0))).toArray().map(n=>+n.toFixed(2));
    root.userData.anim(0,{});
    return root;
  }

  const old=M3_BOSSES.build,ids={};
  for(const id of ['kuru','shima']) [1,2,3].forEach(lv=>{ const k=id+(lv>1?lv:''); ids[k]=[id,lv]; M3_BOSSES.size[k]=[5,5.3,6][lv-1]; });
  M3_BOSSES.build=id=>ids[id]?build(...ids[id]):old(id);
})();
