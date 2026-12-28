// 가메이(kame, 바다)와 고니시(koni, 육지)의 1·2·3단계. 얼굴·비율·관절은 옆 장수들(game/models_bosses.js, models_foe6·7.js)과 같다.
(() => {
  const {G,m,grp,at,part}=TK;
  const ink=0x17172c, black=0x303048, gold=0xffb51e, light=0xffe15c, amber=0xe88a16, red=0xed3238, skin=0xffbf82, white=0xfff6df,
    wood=0x87432c, dark=0x5a2c22, oak=0xd68040, cream=0xffe3b8, rope=0xe8b860, glass=0x7fdcff;
  const violet=0x7440b4, lilac=0x9a63dc, plum=0x4f2468, purple=0x8444ac, mauve=0xb27ad6;      // 등딱지, 가지색 갑옷
  const olive=0x6b704c, moss=0x474c3a, turtle=0xa3ba68, linen=0xf3eef4, sackc=0xe2c394;
  const flat={flat:true}, thin={w:.04}, sides=[-1,1], half=Math.PI/2, SEE=-1.02;               // SEE: 넓은 면이 카메라를 보게 돌리는 각

  // 타원체, 판, 세로 원통, 휘어진 관
  const ball=(c,x,y,z,a,b=a,d=a,o={},rz=0,n=9)=>m(G.ball(1,a,b,d,n),c,[x,y,z],[0,0,rz],1,o);
  const box=(c,x,y,z,a,b,d,o={},rz=0)=>m(new THREE.BoxGeometry(a,b,d),c,[x,y,z],[0,0,rz],1,o);
  const cyl=(c,x,y,z,a,b,h,o={},n=12)=>m(G.cyl(a,b,h,n),c,[x,y,z],undefined,1,o);
  const tube=(c,p,a,b=a,o={},n=7)=>m(G.tube(p,a,b,n,5),c,undefined,undefined,1,o);
  const put=(g,...kids)=>{ g.add(...kids.flat(9).filter(Boolean)); return g; };
  const hexa=(r,k=0)=>Array.from({length:6},(_,i)=>[r*Math.sin(i*Math.PI/3+k),r*Math.cos(i*Math.PI/3+k)]);

  // ---------- 육각 등딱지
  // 반구 겉면에 육각 조각을 얹는다. 꼭대기가 +y, 바닥이 y=0. r은 세 반지름, d는 조각 사이의 각, fit은 조각 크기
  function scales(c,r,d,fit,k,n) {
    const P=[],N=[],on=(u,v)=>{ const l=Math.min(Math.hypot(u,v),1.5),f=Math.atan2(v,u); return [Math.sin(l)*Math.cos(f),Math.cos(l),Math.sin(l)*Math.sin(f)]; };
    for(let q=-n;q<=n;q++) for(let s=-n;s<=n;s++) {
      if(Math.abs(q+s)>n) continue;
      const u=d*(q+s/2),v=d*s*.866,o=on(u,v),nn=new THREE.Vector3(...o.map((e,i)=>e/r[i])).normalize();
      const pt=a=>new THREE.Vector3(...a.map((e,i)=>e*r[i]*k)),mid=pt(o);
      const rim=[0,1,2,3,4,5].map(i=>{ const a=(i+.5)*Math.PI/3; return pt(on(u+d/1.732*fit*Math.cos(a),v+d/1.732*fit*Math.sin(a))); });
      for(let i=0;i<6;i++) {
        let a=rim[i],b=rim[(i+1)%6];
        if(a.clone().sub(mid).cross(b.clone().sub(mid)).dot(nn)<0) [a,b]=[b,a];
        for(const e of [mid,a,b]) { P.push(e.x,e.y,e.z); N.push(nn.x,nn.y,nn.z); }
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    return m(g,c,undefined,undefined,1,flat);
  }
  // 금빛 바탕이 조각 사이로 비쳐 테가 된다.
  function shell(a,b,c,top,n=2,d=.6) {
    const r=[a,b,c],g=grp(m(G.dome(1,1,20),gold,undefined,undefined,r),scales(violet,r,d,.84,1.035,n),scales(lilac,r,d,.52,1.055,n),
      m(G.torus(1,.05,24,6),top?light:gold,[0,.02,0],[half,0,0],[a,c,1.9]));
    if(top) for(let i=0;i<12;i++) { const f=(i+.5)*Math.PI/6; put(g,ball(gold,a*1.04*Math.cos(f),.03,c*1.04*Math.sin(f),.12,.12,.12,thin,0,6)); }
    return g;
  }

  // ---------- 깃발. 가메이는 육각형 셋, 고니시는 네모 구멍 엽전
  function banner(id,top) {
    const kame=id==='kame',b=grp(cyl(wood,0,1,0,.055,.055,2.09,{},7),ball(gold,0,2.08,0,.13),
      box(kame?violet:purple,-.61,1.32,0,1.18,1.38,.07),box(gold,-.61,2.02,0,1.4,.085,.11,flat));
    if(top) put(b,box(gold,-.61,.67,0,1.2,.1,.09,flat),box(gold,-1.17,1.32,0,.08,1.38,.09,flat));
    for(const s of sides) {
      if(kame) for(const [x,y] of [[0,.27],[-.25,-.16],[.25,-.16]]) put(b,m(G.ext(hexa(.27),.03),light,[-.61+x,1.32+y,s*.045],undefined,1,flat));
      else put(b,m(G.cyl(.43,.43,.03,16),light,[-.61,1.33,s*.045],[half,0,0],1,flat),m(G.torus(.38,.045,16,4),amber,[-.61,1.33,s*.065],undefined,1,flat),
        box(plum,-.61,1.33,s*.055,.27,.27,.05,flat));
    }
    return b;
  }
  // 앞에서 나비로 묶은 굵은 허리 밧줄
  function sash(c,y,r) {
    return grp(cyl(c,0,y,0,r,r,.17,thin),ball(c,0,y,r+.03,.13,.12,.1,thin),
      sides.map(s=>[ball(c,s*.2,y+.05,r+.01,.16,.1,.08,thin,s*.45),box(c,s*.1,y-.22,r+.05,.11,.32,.07,thin,s*.24)]));
  }

  // ---------- 가메이
  // 졸린 눈의 얼굴에 거북 머리를 얹은 투구를 씌운다.
  function kameFace(lv) {
    const top=lv===3,h=grp(ball(skin,0,0,.09,.69,.59,.64,{},0,14),ball(moss,0,.04,-.18,.78,.62,.58),m(G.dome(.76,.6,14),olive,[0,.28,0]),
      cyl(gold,0,.33,0,.81,.88,.12,thin),lv>1&&cyl(light,0,.26,0,.89,.9,.05,flat));
    for(const s of sides) {
      // 위가 잘린 반달눈과 무거운 눈꺼풀
      put(h,ball(ink,s*.29,.02,.68,.1,.085,.05,flat),box(ink,s*.29,.075,.7,.29,.055,.08,flat),box(skin,s*.29,.145,.69,.27,.09,.09,flat),
        ball(0xff9370,s*.45,-.15,.58,.11,.05,.045,flat),
        box(olive,s*.72,-.06,-.12,.24,.62,.8,{},s*.34),box(gold,s*.83,-.33,-.12,.28,.11,.86,flat,s*.34));
    }
    // 거북 머리: 이마 위로 툭 튀어나온 둥근 얼굴, 감은 눈, 시무룩한 입
    const k=[1.1,1.22,1.36][lv-1],t=grp(ball(turtle,0,0,0,.62,.43,.6,{},0,14));
    for(const s of sides) put(t,tube(ink,[[s*.17,.13,.56],[s*.29,.22,.48],[s*.43,.13,.42]],.042,.042,flat,5),ball(0xc7d98c,s*.24,.33,.18,.15,.05,.13,flat));
    put(t,tube(ink,[[-.2,-.1,.57],[0,-.02,.61],[.2,-.1,.57]],.036,.036,flat,5));
    if(lv>1) put(t,m(G.torus(.56,.1,16,6),gold,[0,-.2,-.05],[half,0,0]));
    if(top) put(t,m(G.ext(hexa(.24),.12),light,[0,.52,-.05],[-.35,0,0],1,thin),m(G.ext(hexa(.14),.14),violet,[0,.525,-.045],[-.35,0,0],1,flat));
    return put(h,at(t,0,[.84,.95,1.04][lv-1],[.3,.24,.2][lv-1],-.05,-.22,0,k));
  }
  // 통통한 올리브빛 갑옷
  function kameBody(lv) {
    const b=grp(cyl(olive,0,1.02,0,.6,.62,.78),cyl(olive,0,.58,0,.6,.86,.5),cyl(gold,0,.36,0,.85,.88,.1,flat),sash(white,.8,.65),
      ball(black,-.72,1.02,.13,.3,.38,.31),ball(skin,-.82,.86,.5,.26));
    for(const y of [1.02,1.2]) put(b,cyl(moss,0,y,0,.628,.632,.04,flat));
    for(const s of sides) {
      put(b,box(olive,s*.72,1.32,0,.58,.34,.9,{w:.055},-s*.36),box(gold,s*.78,1.21,0,.61,.1,.94,flat,-s*.36));
      if(lv>1) put(b,box(gold,s*.7,1.47,0,.5,.1,.8,thin,-s*.36));
      if(lv>2) put(b,ball(light,s*.86,1.4,.36,.1,.1,.1,thin,0,6),tube(gold,[[s*.5,1.36,.42],[s*.3,1.12,.64],[s*.12,.92,.68]],.07,.07,thin));
    }
    return b;
  }
  // 나무 물총. 손이 원점이고 +z로 쏜다. 하늘빛 물통과 금빛 물부리
  function squirt(lv) {
    const top=lv===3,z=(q,c,a,b,h,y,o={},n=10)=>m(G.cyl(a,b,h,n),c,[0,y,q],[half,0,0],1,o);
    return at(grp(box(wood,0,.02,.02,.22,.52,.26),box(wood,0,.29,.36,.32,.2,1.35),z(.38,glass,.24,.24,.95,.5),z(.38,white,.05,.05,.8,.71,flat,5),
      z(-.13,gold,.28,.28,.12,.5),z(.88,gold,.29,.29,.15,.5),z(1.12,wood,.15,.23,.42,.5),z(1.36,gold,.22,.18,.18,.5),z(1.455,ink,.12,.12,.02,.5,flat),
      z(-.4,oak,.07,.07,.5,.5,thin,6),box(oak,0,.5,-.64,.5,.14,.14,thin),
      lv>1&&z(.38,light,.265,.265,.09,.5,flat),top&&[box(gold,0,.17,.36,.36,.08,1.38,flat),z(1.5,light,.3,.2,.12,.5),z(1.565,ink,.17,.17,.02,.5,flat)]),0,0,0,-.3,0,0,[1.05,1.25,1.5][lv-1]);
  }
  // 금부채. 한 색 바탕에 접힌 금만 긋는다(퍼지는 줄무늬로 보이지 않게).
  function fan(lv) {
    const r=[1,1.16,1.4][lv-1],a=1.02,n=8,g=grp(),q=(t,k)=>[r*k*Math.sin(t),r*k*Math.cos(t)];
    const arc=[...Array(n+1)].map((_,i)=>-a+i*2*a/n);
    put(g,m(G.ext([...arc.map(u=>q(u,1)),...arc.slice().reverse().map(u=>q(u,.36))],.08),gold,undefined,undefined,1,{w:.05}),
      m(G.ext([...arc.map(u=>q(u,.99)),...arc.slice().reverse().map(u=>q(u,.84))],.1),light,undefined,undefined,1,flat));
    for(const u of arc) put(g,box(amber,...q(u,.44),0,.03,r*.84,.105,flat,-u));
    return put(g,ball(gold,0,0,0,.11,.11,.11,thin));
  }
  // 넓적한 배. 지붕 전체가 등딱지 하나이고, 가운데 구멍으로 가메이가 솟는다.
  const ROOF=[[1.9,.82,1.5],[2.05,.9,1.62],[2.25,1,1.78]], ROOFY=1.3;
  function kameShip(lv) {
    const top=lv===3,shape=[[-2.4,1.11],[-2,-.3],[1.62,-.3],[2.55,1.36],[1.9,1.01],[-2.2,.91]],r=ROOF[lv-1];
    const b=grp(m(G.ext(shape,2.1,.045),wood),box(oak,-.14,.96,0,4.2,.15,2.12),box(dark,-.15,1.16,0,3.1,.4,2),
      at(shell(...r,top),-.12,ROOFY,0),m(G.torus(.86,.13,18,6),top?light:gold,[.1,ROOFY+r[1]*.93,0],[half,0,0]));
    for(const s of sides) {
      put(b,box(gold,-.14,.9,s*1.08,4.5,.15,.13,thin),box(gold,2.06,.59,s*1.08,.21,1.9,.14,{w:.045},-.53),box(top?gold:dark,-.19,-.08,s*1.1,3.7,top?.15:.09,.06,flat));
      for(let i=-2;i<=2;i++) put(b,box(red,i*.68-.15,1.17,s*1.02,.13,.36,.1,thin));
      // 옆구리의 육각 방패
      const n=lv+2; for(let i=0;i<n;i++) { const x=-1.55+i*3/(n-1),k=[.27,.33,.36][lv-1];
        put(b,m(G.ext(hexa(k),.1),gold,[x,.44,s*1.11],undefined,1,{w:.045}),m(G.ext(hexa(k*.68),.13),lilac,[x,.44,s*1.12],undefined,1,flat)); }
      if(top) put(b,tube(gold,[[2.35,1.15,s*.95],[2.75,1.7,s*.95],[2.6,2.05,s*.95],[2.36,1.92,s*.95]],.14,.05));
    }
    return b;
  }
  // 거북 발처럼 넓적한 노. 뱃전이 원점이고 +z로 뻗는다.
  const paddle=lv=>grp(m(G.cyl(.06,.06,.6,6),wood,[0,0,.2],[half,0,0]),
    m(G.ext([[-.13,0],[-.3,.5],[-.24,.82],[0,.95],[.24,.82],[.3,.5],[.13,0]],.11),lv>1?gold:oak,[0,0,.4],[half,0,0]));

  function kame(lv) {
    const top=lv===3,key='foe9.kame'+lv+'.',pick=(...a)=>a[lv-1],y0=ROOFY+ROOF[lv-1][1]-.52,k0=pick(1,1.06,1.12);
    const head=at(part(key+'face',()=>kameFace(lv),.08),0,1.84,0,-.24,-.34),body=part(key+'body',()=>kameBody(lv),.08);
    const back=at(part(key+'back',()=>shell(...pick([1.12,.86,1.3],[1.26,.94,1.46],[1.45,1.04,1.68]),top),.08),-.3,pick(1.42,1.52,1.66),pick(-.8,-.88,-.98));
    const fanp=at(part(key+'fan',()=>fan(lv),.06),-.86,.9,.6,0,SEE,.55);
    const arm=at(part(key+'hand',()=>grp(ball(black,.09,-.115,.22,.28,.365,.414),ball(skin,.28,0,.61,.26),at(grp(squirt(lv)),.28,.04,.61)),.07),.66,1.05,.25);
    // 볼록한 쪽이 등 뒤이면서 카메라에도 보이는 방향. 숨을 때는 지붕 위에 납작하게 얹힌다.
    const up=new THREE.Vector3(0,1,0),worn=new THREE.Quaternion().setFromUnitVectors(up,new THREE.Vector3(-.64,.36,-.68).normalize()),laid=new THREE.Quaternion(),at0=back.position.clone();
    const upper=grp(body,back,head,arm,fanp),rig=at(grp(upper),.1,y0,0,0,half,0,k0);
    const model=grp(rig,part(key+'ship',()=>kameShip(lv),.08)),root=grp(at(model,0,0,0,0,0,0,pick(.94,.98,1.02)));
    const oars=[]; for(const s of sides) for(const x of [-1.2,1]) { const o=at(part(key+'oar',()=>paddle(lv),.06),x,.72,s*1.1,0,s>0?0:Math.PI); oars.push(o); model.add(o); }
    const flags=pick([[-2,1.5,-.75,1]],[[-2.05,1.75,-.95,1.08],[-2.15,1.35,.7,.82]],[[-2.1,2.1,-1.05,1.2],[-2.3,1.5,.85,.95],[1.55,1.7,-1.25,.85]])
      .map(([x,y,z,s])=>{ const f=at(part(key+'flag',()=>banner('kame',top),.055),x,y,z,0,-.32,0,s); model.add(f); return f; });
    // whirl이면 등딱지 속으로 쏙 숨어 팽이처럼 껍데기만 남는다.
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),v=s.move||0,a=s.tele||0,w=s.whirl||0,step=Math.sin(u)*v,
        hit=s.shoot<.4?Math.sin(s.shoot*7.854):0,wobble=(s.stun||0)*Math.sin(t*17);
      rig.position.y=y0+.035*Math.sin(u*.5)-.3*a;
      upper.rotation.x=-.12*a+.14*hit;
      upper.rotation.z=.09*wobble+.033*step;
      upper.scale.setScalar(1+.07*a);
      head.position.y=1.84-.3*a; head.position.z=-.18*a;
      head.rotation.x=-.24+.05*Math.sin(u*.4)+.16*a;
      head.rotation.z=.047*step+.185*wobble;
      back.scale.setScalar(1+.08*a+.05*hit);
      for(const p of [body,head,arm,fanp]) p.visible=!w;
      back.quaternion.copy(w?laid:worn); w?back.position.set(0,.42,0):back.position.copy(at0);
      arm.rotation.x=-.3*a+.24*hit+.09*step;
      arm.position.y=1.05+.35*a+.16*hit; arm.position.z=.25+.5*hit;
      fanp.rotation.z=.55+.12*Math.sin(u*.5)+.5*hit-.3*a;
      oars.forEach((o,i)=>{ o.rotation.x=.62-.75*w+.2*Math.sin(u*.5+(i%2))*v; o.rotation.z=.3*Math.cos(u*.5+(i%2))*v; });
      flags.forEach((f,i)=>{ f.rotation.y=-.32+.15*Math.sin(u*.76+i); });
    };
    return aim(root,arm,[.28,.95,2.2].map((n,i)=>i?n*pick(.9,1.05,1.25):n));
  }
  // 던지는 물건이 나가는 자리: 팔을 뻗은 순간의 소품 끝
  function aim(root,arm,p) {
    root.userData.anim(0,{shoot:.1}); root.updateMatrixWorld(true);
    root.userData.muzzle=arm.localToWorld(new THREE.Vector3(...p)).toArray().map(n=>+n.toFixed(2));
    root.userData.anim(0,{});
    return root;
  }

  // ---------- 고니시
  // 네모 구멍 엽전. 축이 +y
  const coin=(r,o=thin)=>grp(cyl(gold,0,0,0,r,r,r*.3,o,12),cyl(light,0,0,0,r*.76,r*.76,r*.34,flat,12),box(dark,0,0,0,r*.55,r*.4,r*.55,flat));
  // 하얀 두건, 한쪽 눈 찡긋, 얇은 콧수염
  function koniFace(lv) {
    const top=lv===3,h=grp(ball(skin,0,0,.09,.67,.61,.64,{},0,14),ball(ink,0,.02,-.16,.74,.56,.56),
      ball(linen,0,.44,-.06,.8,.5,.76,{},0,14),m(G.torus(.68,.15,20,7),white,[0,.32,.02],[half+.1,0,0],[1.04,1,1.15]),
      ball(ink,-.325,.02,.69,.072,.155,.056,flat),ball(white,-.337,.085,.735,.025,.033,.017,flat),
      // 찡긋: 가운데가 불룩한 웃는 눈
      tube(ink,[[.17,-.02,.72],[.3,.075,.7],[.46,-.03,.62]],.042,.042,flat,5));
    // 주름 두 줄과 뒤에서 묶은 큰 매듭
    for(const x of [-.3,.2]) put(h,tube(0xcfc6d6,[[x*.6,.93,-.1],[x*1.4,.8,.36],[x*2,.52,.6]],.03,.02,flat,5));
    const k=[1,1.15,1.35][lv-1],leaf=[[0,-.09],[.34,-.3],[.82,-.22],[1.05,.06],[.6,.24],[0,.09]].map(p=>p.map(n=>n*k));
    put(h,ball(white,-.5,.55,-.62,.2),[1.95,3.0].map(a=>at(grp(m(G.ext(leaf,.12),linen)),-.54,.57,-.64,0,SEE,a)));
    for(const s of sides) put(h,ball(0xff9370,s*.46,-.13,.58,.11,.05,.045,flat),ball(ink,s*.62,-.08,.22,.14,.3,.2,flat),
      tube(ink,[[s*.03,-.2,.73],[s*.24,-.25,.72],[s*.44,-.21,.63],[s*.62,-.06,.62]],.075,.014,flat,6));
    if(lv>1) put(h,at(coin(top?.29:.22),0,.42,.84,half-.12));
    if(top) put(h,m(G.torus(.72,.06,20,5),gold,[0,.2,.02],[half+.1,0,0],[1.04,1,1.2],flat));
    return h;
  }
  // 목을 묶은 약봉지
  const pouch=(c,x,y,z,r)=>grp(ball(c,x,y,z,r,r*1.05,r*.85,{w:.05},0,8),cyl(gold,x,y+r*.98,z,r*.42,r*.42,r*.26,flat,7),cyl(c,x,y+r*1.3,z,r*.68,r*.36,r*.42,thin,7));
  function koniBody(lv) {
    const top=lv===3,trim=lv>1?gold:mauve,b=grp(cyl(purple,0,1,0,.52,.44,.84),cyl(purple,0,.57,0,.45,.72,.52),cyl(trim,0,.36,0,.7,.74,.09,flat),
      cyl(gold,0,.83,0,.52,.52,.14,thin),ball(purple,-.68,1.08,.11,.28,.36,.33),ball(plum,-.7,.98,.3,.24,.2,.2,flat),ball(skin,-.62,1.06,.56,.25),
      // 어깨에 멘 끈
      tube(rope,[[-.5,1.0,.52],[-.42,1.36,.4],[-.44,1.5,0],[-.5,1.42,-.5]],.1,.1,{w:.045}));
    for(const y of [1.05,1.22]) put(b,box(mauve,0,y,.46,.56,.05,.12,flat));
    for(const s of sides) {
      put(b,box(purple,s*.66,1.3,0,.52,.34,.88,{w:.055},-s*.36),box(trim,s*.71,1.2,0,.55,.09,.92,flat,-s*.36));
      if(lv>1) put(b,box(mauve,s*.72,1.07,0,.46,.28,.8,{w:.05},-s*.2));
      if(top) put(b,box(gold,s*.64,1.46,0,.5,.1,.92,thin,-s*.36),ball(light,s*.88,1.38,.36,.1,.1,.1,thin,0,6),box(gold,s*.24,.58,.6,.28,.3,.09,flat,s*.05));
    }
    // 허리에 주렁주렁. 카메라 쪽(-x)에 몰아 단다.
    const r=[.23,.26,.29][lv-1];
    put(b,pouch(cream,-.7,.5,.12,r*1.05),pouch(0x63a35a,-.5,.55,.5,r*.95),pouch(red,-.12,.46,.7,r),
      lv>1&&pouch(glass,-.68,.52,-.36,r*.9),top&&pouch(light,.32,.52,.68,r*.9));
    return b;
  }
  // 금 엽전이 넘치는 큰 돈자루. 바닥이 원점
  function moneybag(lv) {
    const top=lv===3,b=grp(m(G.lathe([[0,0],[.66,.04],[.96,.36],[1.02,.74],[.8,1.18],[.44,1.46],[.44,1.56],[.74,1.86],[.7,1.94],[0,1.8]],16),sackc),
      m(G.torus(.47,.1,14,6),rope,[0,1.5,0],[half,0,0],1,thin),ball(gold,0,1.86,0,.6,.26,.6,thin,0,10));
    // 입구에 쌓인 엽전. 앞의 큰 것은 네모 구멍이 카메라를 본다.
    for(let i=0;i<5;i++) { const a=i*1.257+.3; put(b,at(coin(.25),.4*Math.cos(a),2.02,.4*Math.sin(a),.45*Math.sin(a),0,-.45*Math.cos(a))); }
    put(b,at(coin(.32),-.1,2.22,.1,.75,0,.35),at(grp(at(coin(top?.52:.44),0,0,0,half)),-.95,.8,.58,0,SEE));
    // 매듭에서 늘어진 술
    for(const s of sides) put(b,tube(rope,[[-.4,1.5,.3],[-.62+s*.12,1.28,.5+s*.12],[-.72+s*.16,1.06,.58+s*.16]],.07,.09,thin,5));
    if(lv>1) put(b,m(G.torus(1.03,.07,20,5),gold,[0,.68,0],[half,0,0],1,flat));
    if(top) for(let i=0;i<4;i++) { const a=2+i*.55; put(b,at(grp(at(coin(.24),0,0,0,half)),1*Math.cos(a+1.4),.28,1*Math.sin(a+1.4),0,half-a-1.4)); }
    return b;
  }
  // 방패만 한 왕주판. 가운데가 원점, 넓은 면이 +z
  const FRAME=[[1.25,1.95,5],[1.45,2.25,5],[1.72,2.65,6]];
  function abacus(lv) {
    const [w,h,n]=FRAME[lv-1],c=lv===3?gold:wood,b=grp(box(dark,0,0,-.08,w*.9,h*.92,.05,flat));
    for(const s of sides) put(b,box(wood,s*w/2,0,0,.18,h+.18,.28),box(wood,0,s*h/2,0,w+.18,.18,.28),box(oak,s*w/2,0,.145,.07,h,.02,flat),
      lv>1&&sides.map(q=>box(c===gold?light:gold,s*w/2,q*h/2,0,.3,.3,.34,{w:.05})));
    if(lv===3) put(b,at(coin(.34),0,h/2+.2,.02,half));
    for(let i=0;i<n;i++) put(b,box(oak,0,((i+.5)/n-.5)*(h-.2),0,w,.06,.06,flat));
    return b;
  }
  // 살찐 금빛 주판알. 줄마다 좌우로 조금씩 밀려 있다.
  function beads(lv) {
    const [w,h,n]=FRAME[lv-1],b=grp(),r=(h-.2)/n*.4,l=(w-.3)*.29;
    for(let i=0;i<n;i++) for(const j of [-1,0,1]) { const x=j*l+(i%2?.05:-.05),y=((i+.5)/n-.5)*(h-.2);
      put(b,m(G.cyl(r*.62,r*.62,l*.92,8),amber,[x,y,.02],[0,0,half],1,{w:.045}),m(G.cyl(r,r,l*.52,8),gold,[x,y,.02],[0,0,half],1,{w:.045}),
        box(light,x,y+r*.55,r*.78,l*.42,r*.3,.04,flat)); }
    return b;
  }
  function koni(lv) {
    const top=lv===3,key='foe9.koni'+lv+'.',pick=(...a)=>a[lv-1],z=pick(.96,1,1.02);
    const head=at(part(key+'face',()=>koniFace(lv),.08),0,1.86,0,-.24,-.64),body=part(key+'body',()=>koniBody(lv),.08);
    const bag=at(part(key+'bag',()=>moneybag(lv),.075),-.5,pick(.3,.26,.2),pick(-1,-1.06,-1.16),-.24,0,.14,pick(.86,1,1.16));
    const board=at(grp(part(key+'abacus',()=>abacus(lv),.07)),pick(.15,.21,.29),pick(.24,.36,.52),pick(1.07,1.15,1.25),0,SEE,-.16),row=part(key+'beads',()=>beads(lv),.045); board.add(row);
    const arm=at(grp(part(key+'hand',()=>grp(ball(purple,.09,-.115,.22,.28,.365,.414),ball(skin,.28,0,.61,.26)),.07),board),.6,1.08,.25);
    const upper=grp(body,bag,head,arm),legs=sides.map(s=>at(part(key+'boot',()=>grp(ball(plum,0,-.196,0,.25,.31,.25),ball(black,0,-.414,.087,.31,.15,.4),
      top&&cyl(gold,0,-.29,0,.27,.27,.08,flat,10)),.065),s*.39,.6));
    const flags=pick([],[[.5,1.45,-.5,.95]],[[.62,1.6,-.45,1.1],[-.35,1.75,-.62,.92]]).map(([x,y,q,s])=>{ const f=at(part(key+'flag',()=>banner('koni',top),.055),x,y,q,0,-half-.32,0,s); upper.add(f); return f; });
    const rig=grp(upper,legs),root=grp(at(grp(at(rig,0,0,0,0,half)),0,0,0,0,0,0,z));
    const by=bag.position.y,bs=bag.scale.x;
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),v=s.move||0,a=s.tele||0,step=Math.sin(u)*v,
        hit=s.shoot<.4?Math.sin(s.shoot*7.854):0,wobble=(s.stun||0)*Math.sin(t*17);
      rig.position.y=.096*Math.abs(step);
      upper.rotation.x=-.2*a+.2*hit;
      upper.rotation.y=.3*a-.4*hit;
      upper.rotation.z=.09*wobble+.033*step;
      upper.scale.setScalar(1+.08*a);
      head.rotation.z=.047*step+.185*wobble;
      head.rotation.x=-.24+.044*Math.sin(u*.64)-.09*a;
      // 주판을 치켜들었다가 앞으로 크게 후려친다. 알은 차르륵 밀린다.
      arm.rotation.x=-.3*a+.5*hit+.07*step;
      arm.rotation.z=.18*a-.11*hit;
      arm.position.y=1.08+.45*a+.42*hit; arm.position.z=.25+.35*hit;
      row.position.x=.05*Math.sin(u*2)*v+.09*hit+.06*wobble;
      // 무거운 돈자루가 한 박자 늦게 출렁인다.
      bag.scale.set(bs*(1+.03*Math.sin(u*2-.6)*v),bs*(1-.04*Math.sin(u*2-.6)*v+.05*hit),bs); bag.position.y=by+.05*Math.abs(Math.sin(u-.5))*v;
      flags.forEach((f,i)=>{ f.rotation.y=-half-.32+.15*Math.sin(u*.76+i); });
      legs[0].rotation.x=step*.6; legs[1].rotation.x=-step*.6;
    };
    return aim(root,arm,[.35,.5,1.55]);
  }

  const old=M3_BOSSES.build,make={}; for(const lv of [1,2,3]) { const n=lv>1?lv:''; make['kame'+n]=()=>kame(lv); make['koni'+n]=()=>koni(lv); }
  Object.assign(M3_BOSSES.size,{kame:5,kame2:5.3,kame3:6,koni:3.4,koni2:4.1,koni3:4.1});
  M3_BOSSES.build=id=>make[id]?make[id]():old(id);
})();
