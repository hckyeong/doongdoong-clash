// 가토와 히데요시의 2·3단계. 얼굴·비율·관절과 공격 박자는 1단계(game/models_bosses.js)와 같다.
(() => {
  const {G,m,grp,at,part}=TK;
  const ink=0x17172c, black=0x303048, steel=0x8088a6, silver=0xd9e2fa, gold=0xffb51e, light=0xffe15c, amber=0xe88a16,
    red=0xed3238, wine=0x931f35, blue=0x2455cf, navy=0x233672, skin=0xffbf82, white=0xfff6df, wood=0x87432c,
    orange=0xff9122, cream=0xffe4aa, flat={flat:true}, thin={w:.04}, sides=[-1,1], half=Math.PI/2;
  // 타원체를 세 반지름으로 배치한다.
  function ball(c,x,y,z,a,b=a,d=a,o={},rz=0,n=9) {
    return m(G.ball(1,a,b,d,n),c,[x,y,z],[0,0,rz],1,o);
  }
  // 판과 띠를 배치한다.
  function box(c,x,y,z,a,b,d,o={},rz=0) {
    return m(new THREE.BoxGeometry(a,b,d),c,[x,y,z],[0,0,rz],1,o);
  }
  // 세로 원통 또는 원뿔대를 만든다.
  function cyl(c,y,a,b,h,z=0,o={},n=14) {
    return m(G.cyl(a,b,h,n),c,[0,y,z],undefined,1,o);
  }
  // 수염과 끈, 줄무늬의 양끝 굵기를 정한다.
  function tube(c,p,a,b=a,o={},n=6) {
    return m(G.tube(p,a,b,n,5),c,undefined,undefined,1,o);
  }
  // 등을 감싸며 아래로 퍼지는 천 조각. u는 왼끝 -1에서 오른끝 1, v는 목 0에서 밑단 1.
  function cloth(c,q,u0,u1,v0,v1,d,o,nu,nv) {
    const g=new THREE.BoxGeometry(1,1,1,nu,nv,1), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const f=-(u0+(p.getX(i)+.5)*(u1-u0))*q.wrap, v=v0+(.5-p.getY(i))*(v1-v0);
      const r=q.r+q.flare*v+q.wave*v*Math.sin(f*4.6)+p.getZ(i)*d;
      p.setXYZ(i,r*Math.sin(f),-q.h*v+q.lift*v*v*Math.cos(f*.8),-r*Math.cos(f)-q.back*v*v);
    }
    g.computeVertexNormals();
    return m(g,c,undefined,undefined,1,o);
  }
  // 겉옷 한 벌. 밑단과 앞섶에 금빛 테를 두른다.
  function coat(c,inner,trim,q) {
    const e=q.edge;
    return grp(cloth(c,q,-1,1,0,1,.11,{w:.06},9,4),cloth(inner,{...q,r:q.r-.07},-.97,.97,.1,.97,.05,flat,9,4),
      cloth(trim,q,-1,1,1-e,1.01,.16,flat,9,1),sides.map(s=>cloth(trim,q,s*.9,s*1.02,0,1.01,.16,flat,1,4)));
  }
  // 1단계와 같은 얼굴에 볼가리개를 단다.
  function face(c,trim) {
    const p=[ball(skin,0,0,.09,.69,.59,.64,{},0,14),ball(black,0,.04,-.18,.77,.62,.58)];
    for(const s of sides) p.push(ball(ink,s*.325,.06,.68,.065,.146,.056,flat),
      ball(white,s*.325-.012,.12,.725,.023,.03,.017,flat),
      ball(0xff9370,s*.45,-.1,.595,.106,.047,.045,flat),
      box(c,s*.653,-.014,-.19,.23,.59,.63,{},s*.21),box(trim,s*.7,-.24,-.19,.255,.095,.67,flat,s*.21));
    return grp(p);
  }
  // 앞에서 묶은 하얀 허리띠.
  function sash() {
    return grp(cyl(white,.8,.575,.575,.15,0,thin),ball(white,0,.8,.6,.115,.1,.08,thin),
      sides.map(s=>[ball(white,s*.17,.84,.58,.135,.085,.07,thin,s*.4),box(white,s*.09,.6,.63,.1,.3,.06,thin,s*.22)]));
  }

  // ---------- 가토
  // 길쭉한 은빛 투구. 3단계는 더 길고 금빛 등줄기와 뒷덜미 천이 붙는다.
  function katoFace(top) {
    const t=top?2.3:1.94, p=[face(black,top?gold:blue),
      m(G.lathe([[0,.29],[.79,.29],[.62,.63],[.4,t*.58],[.27,t*.83],[.17,t*.95],[.08,t-.02],[0,t]],14),silver),
      cyl(blue,.32,.76,.83,.2,0,thin),cyl(gold,.44,.715,.755,.075,0,flat),cyl(gold,.225,.84,.85,.065,0,flat),
      ball(gold,0,.36,.79,.15,.15,.09,thin)];
    for(const s of sides) p.push(ball(silver,s*.22,-.24,.68,.33,.125,.12,thin,s*.36));
    // 수염은 가운데 한 가닥에서 세 가닥으로 풍성해진다.
    p.push(tube(silver,[[0,-.3,.58],[0,-.68,.68],[.07,top?-1.24:-1.12,.76]],top?.3:.27,.012,thin));
    if(top) for(const s of sides) p.push(tube(silver,[[s*.2,-.32,.56],[s*.33,-.64,.6],[s*.29,-1,.68]],.19,.012,thin));
    if(top) {
      p.push(cyl(gold,1.05,.495,.53,.1,0,flat),ball(gold,0,t+.02,0,.15,.17,.15,thin));
      for(const s of sides) p.push(tube(gold,[[s*.7,.45,0],[s*.45,t*.55,0],[s*.29,t*.8,0],[s*.1,t,0]],.06,.045,flat));
      p.push(tube(gold,[[0,.45,.7],[0,t*.55,.46],[0,t*.8,.29],[0,t,.1]],.075,.05,flat));
    }
    // 도안처럼 투구 뒤로 늘어진 하얀 천.
    p.push(at(cloth(silver,{wrap:1.15,r:.74,flare:.3,wave:.05,h:top?.86:.6,lift:.1,back:top?.42:.24},-1,1,0,1,.09,thin,6,2),0,.26,-.02));
    return grp(p);
  }
  // 곁가지 창. 2단계는 가지 하나, 3단계는 양쪽으로 둘. 날의 넓은 면이 카메라를 보게 돌려 둔다.
  function katoSpear(top) {
    const h=top?1.72:1.5, l=top?1.2:.86, w=top?.31:.24, b=top?.62:.52;
    const g=grp(cyl(wood,(h-.86)/2,.078,.085,h+.86,0,{},8),cyl(gold,-.82,.12,.11,.16,0,{},8),
      cyl(gold,.42,.105,.105,.1,0,flat,8),cyl(gold,h,.15,.15,.22,0,{},8),cyl(blue,h-.2,.12,.13,.17,0,thin,8),
      m(G.ext([[-.1,0],[-w,.27],[0,l],[w,.27],[.1,0]],.13),silver,[0,h+.1,0]),
      m(G.ext([[0,.04],[0,l*.94],[w*.8,.28]],.15),white,[0,h+.1,0],undefined,1,flat));
    for(const s of top?sides:[1]) g.add(m(G.ext([[0,-.1],[b*.55,-.1],[b,.12],[b*1.16,.56],[b*.78,.27],[b*.45,.13],[0,.12]],.12),silver,[0,h,0],undefined,[s,1,1]),
      m(G.ext([[b*.6,-.02],[b*.96,.16],[b*1.1,.45],[b*.8,.2]],.14),white,[0,h,0],undefined,[s,1,1],flat));
    g.add(...sides.map(s=>tube(blue,[[0,h-.16,0],[s*.17,h-.34,.02],[s*.2,h-.62,0]],.09,.035,thin,5)));
    return at(g,0,0,0,0,-1.02);
  }
  // 어깨에 두른 호랑이 무늬 가죽. 먹빛 줄무늬와 크림색 털 끝.
  function pelt(s) {
    const c=[s*.8,1.31,-.02], r=[.5,.4,.62], g=grp(ball(orange,...c,...r,{},0,10));
    // 타원체 겉면의 점: a는 꼭대기에서 내려온 각, f는 앞뒤로 돈 각.
    const on=(a,f,k=1)=>[c[0]+s*r[0]*k*Math.sin(a)*Math.cos(f),c[1]+r[1]*k*Math.cos(a),c[2]+r[2]*k*Math.sin(a)*Math.sin(f)];
    for(const f of [-1.15,-.4,.35,1.1]) g.add(tube(ink,[on(.35,f),on(.85,f+.1),on(1.42,f-.04)],.085,.012,flat,4));
    for(let i=0;i<6;i++) g.add(ball(i%2?cream:white,...on(1.72,-1.5+i*.58,1.02),.2,.18,.2,thin,0,6));
    return g;
  }
  // 겹갑옷과 어깨 갑옷, 반대쪽 팔.
  function katoBody(top) {
    const trim=top?gold:blue, p=[cyl(black,.97,.56,.46,.8),cyl(black,.57,.47,.73,.5),
      cyl(trim,.37,.7,.73,.09,0,flat),sash(),ball(black,-.7,1,.13,.29,.39,.31),ball(skin,-.79,.82,.47,.25)];
    for(const s of sides) {
      p.push(box(blue,s*.25,1.1,.47,.2,.62,.12,thin,s*.16),box(gold,s*.15,1.1,.49,.06,.62,.13,flat,s*.16),
        box(steel,s*.24,.55,.6,.3,.26,.07,flat,s*.05));
      for(const y of top?[1.03]:[1.08,1.34]) {
        const x=s*(1.24-y*.38);
        p.push(box(black,x,y,0,.6,.31,.94,{w:.055},-s*.34),box(gold,x+s*.04,y-.11,0,.63,.09,.97,flat,-s*.34),
          ball(gold,x+s*.2,y+.05,.49,.06,.06,.05,flat));
      }
      if(top) p.push(pelt(s));
    }
    return grp(p);
  }
  function kato(top) {
    const key='foe7.kato'+(top?3:2)+'.', z=top?.99:.96;
    const head=at(part(key+'face',()=>katoFace(top),.085),0,1.82,0,-.28);
    const body=part(key+'body',()=>katoBody(top),.08);
    const arm=at(part(key+'hand',()=>grp(ball(black,.09,-.115,.22,.28,.365,.414),
      m(G.torus(.23,.05,10,5),gold,[.2,-.05,.47],undefined,1,flat),ball(skin,.28,0,.61,.25),at(grp(katoSpear(top)),.28,0,.61)),.07),.63,1.05,.25);
    const cape=at(part(key+'coat',()=>coat(blue,navy,gold,top?
      {wrap:1.75,r:.6,flare:.52,wave:.15,h:1.26,lift:.3,back:.8,edge:.11}:{wrap:1.7,r:.6,flare:.34,wave:.07,h:1.02,lift:.08,back:.26,edge:.1}),.06),0,1.38,0);
    const legs=sides.map(s=>at(part(key+'boot',()=>grp(ball(black,0,-.196,0,.24,.31,.24),
      ball(black,0,-.414,.087,.3,.145,.39),top&&cyl(gold,-.29,.265,.265,.08,0,flat,10)),.065),s*.39,.6));
    return walk({head,body,arm,cape,legs,scale:z,top,muzzle:[.86*z,(1.05+(top?3.02:2.46))*z,-.91*z],stab:.34,hit:.63});
  }

  // ---------- 히데요시
  // 가운데가 접힌 잎사귀 한 장. 두 색으로 갈라 접힌 느낌을 낸다.
  function leaf(l,w,c,c2) {
    return grp(m(G.ext([[-.045,0],[-w*.72,l*.38],[-w,l*.64],[-w*.62,l*.86],[0,l],[w*.62,l*.86],[w,l*.64],[w*.72,l*.38],[.045,0]],.09),c,undefined,undefined,1,{w:.045}),
      m(G.ext([[0,.05],[0,l*.95],[w*.52,l*.84],[w*.86,l*.63],[w*.6,l*.39]],.115),c2,undefined,undefined,1,flat));
  }
  // 잎사귀를 부챗살로 세운다. 3단계는 뒤에 짙은 금빛 한 겹을 더 둔다.
  function hideFace(top) {
    const p=[face(black,gold),m(G.dome(.75,.75,14),gold,[0,.28,0]),cyl(black,.33,.77,.84,.16,0,thin),
      cyl(light,.23,.85,.86,.06,0,flat),ball(gold,0,.47,.75,.2,.2,.11,thin),ball(light,0,.5,.84,.1,.1,.05,flat)];
    // 잎 수, 벌어진 각, 길이, 색을 정해 한 겹을 만든다. 잎은 저마다 카메라와 해 쪽으로 조금 비튼다.
    const row=(n,step,l,w,z,c,c2)=>{ for(let i=-n;i<=n;i++) { const a=i*step;
      p.push(at(grp(at(leaf(l*(i%2?.86:1)*(1-.12*Math.abs(i)/n),w,c,c2),0,0,0,0,-.62)),.5*Math.sin(-a),.28+.5*Math.cos(a),z,0,0,a)); } };
    if(top) { row(5,.34,1.8,.27,-.52,amber,gold); row(4,.38,1.2,.25,-.22,gold,light); }
    else row(5,.33,1.4,.25,-.34,gold,light);
    return grp(p);
  }
  // 황금 부채. 색이 번갈아 퍼지지 않게 한 색 바탕에 가로 띠만 두른다.
  function hideFan(top) {
    const r=top?1.98:1.68, a=1.17, n=10, p=[], q=(t,k)=>[r*k*Math.sin(t),r*k*Math.cos(t)];
    for(let i=0;i<n;i++) {
      const u=-a+i*2*a/n, v=u+2*a/n;
      for(const [k0,k1,c] of top?[[.38,.5,light],[.5,.82,gold],[.82,1,light]]:[[.4,.86,gold],[.86,1,light]])
        p.push(m(G.ext([q(u,k0),q(u,k1),q(v,k1),q(v,k0)],.09),c,undefined,undefined,1,flat));
    }
    for(let i=0;i<=n;i++) { const u=-a+i*2*a/n; p.push(box(amber,...q(u,.5),0,.035,r,.115,flat,-u)); }
    for(const k of top?[.38,.82,1]:[.4,1]) p.push(m(G.torus(k*r,k===.82?.028:.042,18,5,2*a),k===.82?amber:ink,undefined,[0,0,half-a],1,flat));
    for(const s of sides) p.push(box(ink,...q(s*a,.5),0,.075,r,.13,flat,-s*a));
    p.push(ball(gold,0,0,0,.12,.12,.12,thin));
    return at(grp(p),0,0,0,0,0,top?-.9:-.94);
  }
  // 금빛 갑옷 위에 붉은 소매. 3단계는 어깨 금판이 커지고 목에 털 깃을 두른다.
  function hideBody(top) {
    const p=[cyl(gold,.97,.56,.46,.8),cyl(gold,.57,.47,.74,.5),cyl(amber,.6,.61,.64,.06,0,flat),
      cyl(light,.37,.71,.74,.09,0,flat),sash(),ball(red,-.7,1,.13,.31,.41,.33),
      m(G.torus(.21,.06,10,5),gold,[-.78,.87,.32],[.3,0,0],1,flat),ball(skin,-.79,.82,.47,.25)];
    for(const y of [1.08,1.24]) p.push(box(amber,0,y,.5,.62,.05,.1,flat));
    for(const s of sides) {
      p.push(box(red,s*.29,1.09,.45,.2,.64,.14,thin,s*.16),box(light,s*.18,1.09,.47,.06,.64,.15,flat,s*.16));
      for(const y of top?[1.08,1.33]:[1.27]) {
        const x=s*(1.2-y*.4);
        p.push(box(gold,x,y,0,top?.6:.54,.32,.92,{w:.055},-s*.34),box(top?light:red,x+s*.04,y-.11,0,top?.63:.57,.09,.95,flat,-s*.34));
      }
    }
    if(top) for(let i=0;i<11;i++) { const a=i/11*Math.PI*2; p.push(ball(i%2?white:0xf3dcb4,.66*Math.sin(a),1.47-.07*Math.cos(a),.56*Math.cos(a)+.02,.215,.19,.215,thin,0,6)); }
    return grp(p);
  }
  // 굽 높은 나막신. 발판 아래 굽 두 개가 단계마다 길어진다.
  function clog(top,h) {
    const y=-.52, c=top?gold:wood, p=[ball(black,0,-.196,0,.24,.31,.24),ball(gold,0,-.34,.087,.3,.17,.39),
      cyl(red,-.22,.262,.27,.09,0,flat,10),box(gold,0,y,.06,.56,.13,.86,{w:.05}),box(light,0,y+.07,.06,.5,.03,.8,flat)];
    for(const z of [-.18,.32]) {
      p.push(box(c,0,y-h/2-.02,z,.46,h,.2,{w:.05}),box(top?amber:gold,0,y-h+.05,z,.49,.1,.23,flat));
      if(top) p.push(box(light,0,y-h*.45,z,.485,.08,.225,flat));
    }
    return grp(p);
  }
  function hide(top) {
    const key='foe7.hide'+(top?3:2)+'.', z=top?.83:.8, h=top?.86:.42;
    const head=at(part(key+'face',()=>hideFace(top),.08),0,1.82,0,-.28);
    const body=part(key+'body',()=>hideBody(top),.08);
    const arm=at(part(key+'hand',()=>grp(ball(red,.09,-.115,.22,.28,.365,.414),m(G.torus(.23,.055,10,5),gold,[.2,-.05,.47],undefined,1,flat),
      ball(skin,.28,0,.61,.25),at(grp(hideFan(top)),.28,0,.61,0,-1.5)),.07),.63,1.05,.39);
    const cape=at(part(key+'coat',()=>coat(red,wine,gold,top?
      {wrap:1.75,r:.62,flare:.66,wave:.17,h:1.36,lift:.36,back:1.02,edge:.11}:{wrap:1.65,r:.6,flare:.32,wave:.06,h:1,lift:.05,back:.2,edge:.09}),.06),0,1.36,0);
    const legs=sides.map(s=>at(part(key+'clog',()=>clog(top,h),.06),s*.39,.6));
    return walk({head,body,arm,cape,legs,scale:z,top,lift:h+.02,stride:top?.36:.48,muzzle:[1.9*z,(1.4+h)*z,-.91*z],stab:0,hit:.5});
  }

  // 관절을 묶고 1단계와 같은 절대 자세를 계산한다. 겉옷만 따로 펄럭인다.
  function walk({head,body,arm,cape,legs,scale,top,muzzle,lift=0,stride=.62,stab,hit:swing}) {
    const upper=grp(body,head,arm,cape), rig=grp(upper,legs), root=grp(at(grp(at(rig,0,0,0,0,half)),0,0,0,0,0,0,scale)), z0=arm.position.z;
    root.userData.muzzle=muzzle;
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),v=s.move||0,a=s.tele||0,step=Math.sin(u)*v,
        hit=s.shoot<.4?Math.sin(s.shoot*7.854):0, wobble=(s.stun||0)*Math.sin(t*17), c=s.cast<1.2?Math.sin(s.cast/1.2*Math.PI):0;
      rig.position.y=lift+.096*Math.abs(step);
      upper.rotation.x=-.23*a+.19*hit;
      upper.rotation.z=.09*wobble+.033*step;
      upper.scale.setScalar(1+.091*a);
      head.rotation.z=.047*step+.185*wobble;
      head.rotation.x=-.28+.044*Math.sin(u*.64)-.09*a;
      arm.rotation.x=-.29*a+swing*hit+.09*step;
      arm.rotation.z=.18*a-.11*hit;
      arm.position.y=1.05+.59*a;
      arm.position.z=z0+stab*hit;
      cape.rotation.x=(top?.09:.04)*(1+Math.sin(u*.7))+.13*v+.2*a+.22*hit+.26*c;
      cape.rotation.z=(top?.05:.025)*Math.sin(u*.45);
      legs[0].rotation.x=step*stride; legs[1].rotation.x=-step*stride;
    };
    root.userData.anim(0,{});
    return root;
  }

  const old=M3_BOSSES.build, make={kato2:()=>kato(false),kato3:()=>kato(true),hide2:()=>hide(false),hide3:()=>hide(true)};
  Object.assign(M3_BOSSES.size,{kato2:4.1,kato3:4.1,hide2:3.9,hide3:3.9});
  M3_BOSSES.build=id=>make[id]?make[id]():old(id);
})();
