// 우키타와 다치바나의 1·2·3단계. 얼굴·비율·관절과 공격 박자는 다른 육지 장수(models_bosses.js, models_foe7.js)와 같다.
(() => {
  const {G,m,grp,at,part}=TK;
  const ink=0x17172c, black=0x2a2a40, gold=0xffb51e, light=0xffe15c, amber=0xe88a16, red=0xe0344e, wine=0x9e1c38, pink=0xff7f86,
    navy=0x39406f, deep=0x262a4c, slate=0x59619a, skin=0xffbf82, white=0xfff8ee, cream=0xffe9c2, wood=0x87432c, bark=0x5f2c22,
    orange=0xf5941e, rust=0xb9600f, peach=0xffc064, green=0x3fa63a, leafy=0x7fd04e, straw=0xe0b064, cane=0xa86f30, bolt=0xffd21f, spark=0xfff3a0,
    blue=0x2f6fd8, plum=0x8a3a86, flat={flat:true}, thin={w:.04}, sides=[-1,1], half=Math.PI/2, turn=-1.12;
  // 타원체를 세 반지름으로 배치한다.
  function ball(c,x,y,z,a,b=a,d=a,o={},rz=0,n=9) {
    return m(G.ball(1,a,b,d,n),c,[x,y,z],[0,0,rz],1,o);
  }
  // 금 못과 털 뭉치처럼 작은 알. 면을 아낀다.
  function bead(c,x,y,z,a,b=a,d=a,o=flat,n=5,k=3) {
    return m(new THREE.SphereGeometry(1,n,k).scale(a,b,d),c,[x,y,z],undefined,1,o);
  }
  // 판과 띠를 배치한다.
  function box(c,x,y,z,a,b,d,o={},rz=0) {
    return m(new THREE.BoxGeometry(a,b,d),c,[x,y,z],[0,0,rz],1,o);
  }
  // 세로 원통 또는 원뿔대를 만든다.
  function cyl(c,y,a,b,h,z=0,o={},n=14) {
    return m(G.cyl(a,b,h,n),c,[0,y,z],undefined,1,o);
  }
  // 줄과 꼭지의 양끝 굵기를 정한다.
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
  // 앞에서 묶은 굵은 허리띠.
  function sash(c) {
    return grp(cyl(c,.8,.575,.575,.17,0,thin),ball(c,0,.8,.61,.125,.11,.09,thin),
      sides.map(s=>[ball(c,s*.19,.86,.59,.16,.1,.08,thin,s*.4),box(c,s*.1,.57,.64,.12,.36,.07,thin,s*.22)]));
  }
  // 표식을 단 등 깃발. 천은 뒤쪽으로 늘어지고 양면에 같은 표식이 있다.
  function banner(c,h,mark) {
    return grp(at(grp(cyl(wood,h/2,.06,.06,h,0,{},7),ball(gold,0,h+.06,0,.14,.14,.14,thin,0,7),
      box(c,-.56,h-.72,0,1.06,1.24,.07,{w:.055}),box(gold,-.56,h-.08,0,1.14,.11,.13,flat),box(gold,-.56,h-1.31,0,1.08,.1,.1,flat),
      sides.map(s=>m0(mark(),-.56,h-.72,s*.05))),0,0,0,0,turn));
  }
  // 모형을 눌러 납작한 표식으로 쓴다.
  function m0(g,x,y,z) { at(g,x,y,z); g.scale.set(1,1,.12); return g; }

  // ---------- 우키타
  // 줄무늬 왕팽이. 심은 위로, 뾰족한 끝은 아래로.
  function koma(o={}) {
    const L=[[0,-.62],[.13,-.42],[.27,-.2],[.37,0],[.42,.16],[.4,.3],[0,.36]], C=[gold,plum,light,blue,light,red];
    const p=[m(G.lathe(L,12),light,undefined,undefined,1,o),cyl(wood,.46,.06,.06,.28,0,o.flat?flat:thin,7)];
    // 겉면을 따라 색 띠를 한 겹씩 입힌다.
    for(let i=0;i<6;i++) { const [a,y]=L[i],[b,z]=L[i+1]; p.push(m(G.lathe([[a+.012,y],[b+(i<5?.012:0),z+(i<5?0:.012)]],12),C[i],undefined,undefined,1,flat)); }
    return grp(p);
  }
  // 흰 깃털 한 장. 끝이 뒤로 휜다.
  function plume(l,w) {
    return grp(m(G.ext([[-.06,0],[-w*.9,l*.35],[-w*1.35,l*.7],[-w*1.5,l],[-w*.4,l*.93],[w*.42,l*.68],[w*.6,l*.35],[.06,0]],.13),white,undefined,undefined,1,{w:.05}),
      m(G.ext([[-.03,.08],[-w*.75,l*.38],[-w*1.1,l*.7],[-w*1.36,l*.95],[-w*.55,l*.68],[-w*.12,l*.35]],.15),0xcfd6ee,undefined,undefined,1,flat));
  }
  function ukiFace(lv) {
    const p=[ball(skin,0,-.05,.1,.75,.6,.66,{},0,12),ball(black,0,.05,-.2,.8,.68,.62),
      m(G.dome(.79,.72,14),black,[0,.3,-.02]),cyl(gold,.46,.78,.82,.14,0,thin)];
    for(const s of sides) p.push(ball(ink,s*.29,-.02,.725,.07,.145,.056,flat),ball(white,s*.29-.012,.04,.77,.024,.032,.017,flat),
      ball(pink,s*.46,-.24,.6,.165,.125,.07,flat),ball(black,s*.67,-.14,-.08,.22,.46,.46),
      box(black,s*.9,.3,.02,.16,.44,.6,{w:.05},-s*.35),box(gold,s*.94,.13,.02,.19,.12,.64,flat,-s*.35),box(gold,s*.9,.3,.32,.19,.46,.1,flat,-s*.35),
      tube(gold,[[s*.12,.58,.72],[s*.3,.8,.74],[s*.33,.98,.66]],.08,.07,thin,4),ball(gold,s*.34,1.04,.62,.19,.19,.19,thin,0,8));
    // 가지런히 자른 앞머리.
    for(let i=-2;i<=2;i++) p.push(m(new THREE.BoxGeometry(.31,.3,.13),black,[.7*Math.sin(i*.4),.28,.08+.67*Math.cos(i*.4)],[0,i*.4,0],1,flat));
    // 앞의 금관. 단계마다 봉우리가 높아진다.
    p.push(m(G.ext([[-.46,0],[-.5,.24],[-.26,.2],[0,.36+lv*.09],[.26,.2],[.5,.24],[.46,0]],.12),gold,[0,.5,.77],[-.14,0,0],1,thin),
      ball(lv>1?red:light,0,.65,.84,.1,.1,.05,flat));
    const n=[5,6,8][lv-1], l=[1.22,1.42,1.62][lv-1];
    for(let i=0;i<n;i++) { const k=i/(n-1); p.push(at(grp(at(plume(l*(1-.22*Math.abs(k-.45)),.25),0,0,0,0,0,.02+k*1.42)),(i%2?.13:-.1),.72,.18,0,turn)); }
    if(lv>1) p.push(ball(gold,0,.84,.16,.24,.18,.26,thin));
    if(lv>2) for(const s of sides) p.push(ball(gold,s*.97,.02,.24,.1,.1,.1,thin,0,7),tube(red,[[s*.97,-.06,.24],[s*1.02,-.4,.26]],.06,.1,thin,3));
    return grp(p);
  }
  // 등에 멘 큰 북. 축을 y로 만들고 나중에 눕힌다. 위쪽(+y)이 뒤로 보이는 북면.
  function drum(lv) {
    const r=[1.16,1.3,1.42][lv-1], h=[.62,.68,.74][lv-1], rim=lv>1?gold:bark, n=11;
    const p=[m(G.lathe([[0,-h],[r*.84,-h],[r*.97,-h*.45],[r,0],[r*.97,h*.45],[r*.84,h],[0,h]],16),wood),
      m(G.lathe([[r*.985,-.19],[r*1.02,0],[r*.985,.19]],18),cream,undefined,undefined,1,flat),
      m(G.cyl(r*.86,r*.9,.2,18),rim,[0,h-.02,0],undefined,1,thin),m(G.cyl(r*.9,r*.86,.2,18),rim,[0,.02-h,0],undefined,1,thin),
      m(G.cyl(r*.74,r*.74,.07,18),white,[0,h+.09,0],undefined,1,thin),m(G.torus(r*.5,.045,18,4),lv>1?gold:cream,[0,h+.125,0],[half,0,0],1,flat),
      m(G.torus(r*.97,.1,16,5),red,[0,-h*.52,0],[half,0,0],1,thin)];
    for(let i=0;i<n;i++) { const a=i/n*Math.PI*2, q=a+Math.PI/n, x=Math.sin(a), z=Math.cos(a);
      p.push(bead(lv>1?light:gold,x*r*.9,h*.98,z*r*.9,.12),bead(gold,Math.sin(q)*r*1.01,0,Math.cos(q)*r*1.01,.12)); }
    // 빨간 줄을 이쪽저쪽으로 엮는다. 2단계부터.
    if(lv>1) for(let i=0;i<10;i++) { const f=(k,y,d)=>[Math.sin(k)*d,y,Math.cos(k)*d], a=i*Math.PI/5, b=a+Math.PI/5;
      p.push(tube(red,[f(a,-h*.5,r*1.01),f((a+b)/2,(i%2?.0:.04),r*1.07),f(b,h*.7,r*.97)],.05,.05,flat,3)); }
    return grp(p);
  }
  function ukiBody(lv) {
    const p=[cyl(wine,.97,.56,.48,.8),cyl(red,.57,.48,.76,.5),cyl(gold,.37,.73,.76,.1,0,flat),sash(white),
      box(gold,0,1.12,.54,.2,.12,.08,flat),box(gold,0,1.02,.56,.08,.24,.08,flat)];
    for(const s of sides) p.push(box(red,s*.31,1.08,.44,.22,.66,.16,thin,s*.16),box(gold,s*.19,1.08,.48,.06,.66,.15,flat,s*.16));
    // 흰 털 깃.
    const n=lv>2?12:10, k=[.19,.215,.25][lv-1];
    for(let i=0;i<n;i++) { const a=(i+.5)/n*Math.PI*2; p.push(bead(i%2?white:0xe3e2ee,.68*Math.sin(a),1.42-.09*Math.cos(a),.56*Math.cos(a)+.02,k*1.1,k*.92,k*1.1,thin,6,4)); }
    // 허리에 찬 왕팽이. 카메라 쪽 앞자락에 매단다.
    const z=[.88,1,1.14][lv-1], y=[.62,.7,.78][lv-1];
    p.push(at(koma({w:.055}),-.76,y,.52,.12,0,-.2,z),tube(white,[[-.3,.82,.55],[-.52,.86,.6],[-.7,y+.42*z,.54]],.055,.05,thin,4));
    return grp(p);
  }
  // 소매와 주먹, 굵은 북채. s는 1이 먼 팔, -1이 카메라 쪽 팔.
  function stick(lv,s) {
    const l=[1,1.12,1.26][lv-1], k=[.33,.37,.42][lv-1];
    return grp(ball(red,s*.09,-.115,.2,.3,.37,.4),m(G.torus(.25,.065,10,5),gold,[s*.19,-.05,.45],undefined,1,flat),ball(skin,s*.26,0,.6,.26),
      at(grp(cyl(wood,l*.36,.1,.1,l*1.25,0,{},8),cyl(gold,-l*.25,.13,.13,.13,0,flat,8),lv>1&&cyl(gold,l*.72,.14,.14,.14,0,flat,8),
        ball(white,0,l+k*.55,0,k,k,k),lv>2&&m(G.torus(k*.98,.05,14,4),gold,[0,l+k*.55,0],[half,0,0],1,flat)),s*.26,0,.6,s>0?.42:-1,0,s>0?-.12:.2));
  }
  function uki(lv) {
    const key='foe10.uki'+lv+'.', z=[.93,.96,.98][lv-1], r=[1.16,1.3,1.42][lv-1];
    const head=at(part(key+'face',()=>ukiFace(lv),.08),0,1.82,0,-.28);
    const body=part(key+'body',()=>ukiBody(lv),.08);
    const arm=at(part(key+'far',()=>stick(lv,1),.07),.63,1.05,.25), arm2=at(part(key+'near',()=>stick(lv,-1),.07),-.63,.98,-.02);
    const cape=at(part(key+'coat',()=>coat(red,wine,gold,[{wrap:2.05,r:.62,flare:.34,wave:.05,h:1.02,lift:.05,back:.1,edge:.12},
      {wrap:2.05,r:.63,flare:.44,wave:.08,h:1.1,lift:.1,back:.2,edge:.12},{wrap:2.05,r:.64,flare:.58,wave:.13,h:1.24,lift:.24,back:.5,edge:.12}][lv-1]),.06),0,1.38,0);
    const pack=at(part(key+'drum',()=>grp(at(grp(at(drum(lv),0,0,0,-half)),0,0,0,0,.72)),.08),-.1,r+.24,-.86-r*.34);
    const flags=lv>1?[at(part(key+'flag',()=>banner(red,lv>2?4.05:3.65,()=>koma(flat)),.055),.5,.3,lv>2?-1.75:-1.1,-.1)]:[];
    if(lv>2) flags.push(at(part(key+'flag',null,.055),.62,.5,-.62,-.04));
    const legs=sides.map(s=>at(part(key+'boot',()=>grp(ball(0xb98a5a,0,-.17,0,.25,.3,.25),ball(black,0,-.414,.087,.31,.155,.4),
      lv>1&&cyl(gold,-.29,.265,.265,.08,0,flat,10)),.065),s*.39,.6));
    return walk({head,body,arm,arm2,cape,pack,flags,legs,scale:z,lv,muzzle:[1.5*z,2*z,-.9*z],stab:.16,swing:1.15,raise:.86});
  }

  // ---------- 다치바나
  // 가운데가 접힌 잎 한 장.
  function leaf(l,w,o=thin) {
    return grp(m(G.ext([[-.04,0],[-w*.8,l*.3],[-w,l*.55],[-w*.6,l*.84],[0,l],[w*.6,l*.84],[w,l*.55],[w*.8,l*.3],[.04,0]],.1),green,undefined,undefined,1,o),
      m(G.ext([[0,.05],[0,l*.95],[w*.5,l*.82],[w*.86,l*.55],[w*.66,l*.31]],.125),leafy,undefined,undefined,1,flat));
  }
  // 꼭지와 잎이 달린 귤 한 알. 자른 면은 쓰지 않는다.
  function mikan(r,n=9,o={}) {
    return grp(ball(orange,0,0,0,r,r*.88,r,o,0,n),ball(peach,-r*.5,r*.44,r*.5,r*.24,r*.16,r*.2,flat,0,6),
      cyl(green,r*.95,.05,.07,r*.3,0,flat,6),at(grp(at(leaf(r*1.05,r*.34,o.flat?flat:thin),0,0,0,0,0,1.05),at(leaf(r*.8,r*.28,o.flat?flat:thin),0,0,0,0,0,-.95)),0,r*.98,0,0,o.flat?0:turn));
  }
  function tachiFace(lv) {
    const k=[1,1.05,1.1][lv-1], a=1.02*k, b=.9*k, d=.98*k, y=.3+.45*k, top=y+b;
    const p=[ball(skin,0,-.05,.09,.69,.56,.64,{},0,12),ball(black,0,-.02,-.18,.77,.62,.6),
      ball(orange,0,y,-.14,a,b,d,{},0,16),m(G.cyl(a*.93,a*.95,.15,16),gold,[0,.3,-.14],undefined,[1,1,.97],thin),
      box(ink,0,-.33,.69,.2,.045,.06,flat)];
    // 겉면의 점: f는 좌우로 돈 각, e는 올려 본 각.
    const on=(f,e,q=1)=>[a*q*Math.cos(e)*Math.sin(f),y+b*q*Math.sin(e),-.14+d*q*Math.cos(e)*Math.cos(f)];
    for(const s of sides) p.push(ball(ink,s*.29,-.07,.7,.07,.135,.056,flat),ball(white,s*.29-.012,-.02,.745,.023,.03,.017,flat),
      box(ink,s*.3,.13,.715,.38,.125,.08,flat,s*.36),
      box(rust,s*.72,-.02,-.2,.24,.54,.72,{},s*.18),box(gold,s*.76,-.25,-.2,.27,.12,.76,flat,s*.18),box(gold,s*.7,0,.15,.26,.52,.09,flat,s*.18));
    for(const [f,e] of [[-1.9,.25],[-1.2,.05],[-2.3,.6],[-.35,.2],[-1.6,.75],[.5,.5],[-2.7,.15]]) p.push(bead(rust,...on(f,e,.985),.055));
    p.push(ball(peach,...on(-.95,.62,.93),.22,.16,.2,flat,0,8),ball(0xffe0a4,...on(-.62,.36,.96),.09,.08,.08,flat,0,6));
    // 굵은 꼭지와 커다란 잎 두 장. 3단계는 금빛 꽃받침이 받친다.
    p.push(tube(green,[[0,top-.06,-.12],[0,top+.16,-.1],[0,top+.36+.04*lv,-.02]],.13,.11,{w:.05},4),
      at(grp(at(leaf(1.02+.14*lv,.31+.035*lv),0,0,0,0,0,1.12),at(leaf(.72+.12*lv,.25+.03*lv),0,0,0,0,0,-.86),lv>2&&at(leaf(.8,.24),0,0,.1,0,0,.25)),0,top+.14,-.1,0,turn));
    if(lv>1) p.push(cyl(gold,top-.02,.24,.34,.12,-.13,thin,10),ball(gold,0,.42,d-.08,.21,.21,.1,thin),at(m0(mikan(.13,7,flat),0,0,0),0,.4,d+.03));
    if(lv>1) for(const s of sides) p.push(m(G.ext([[-.02,0],[.2,.2],[.42,.72+.12*lv],[.05,.42],[-.16,.1]],.12),light,[s*.2,.42,d-.14],[-.1,0,0],[s,1,1],thin));
    return grp(p);
  }
  // 등의 귤 바구니. 단계마다 귤이 더 수북하다.
  function basket(lv) {
    const r=[.74,.84,.94][lv-1], h=[1.02,1.12,1.2][lv-1], q=[.4,.43,.46][lv-1];
    const p=[m(G.lathe([[0,0],[r*.7,0],[r*.88,h*.45],[r,h],[r*.86,h],[r*.8,h*.86],[0,h*.86]],14),straw),
      m(G.torus(r*.97,.09,16,6),lv>1?gold:cane,[0,h,0],[half,0,0],1,thin)];
    for(const y of [.24,.5,.76]) p.push(m(G.torus(r*(.72+.25*y),.035,14,4),cane,[0,h*y,0],[half,0,0],1,flat));
    for(let i=0;i<10;i++) { const a=i/10*Math.PI*2, f=(k,y)=>[Math.sin(a)*r*k,h*y,Math.cos(a)*r*k]; p.push(tube(cane,[f(.72,.03),f(.9,.45),f(1.01,.95)],.032,.032,flat,2)); }
    const spots=[[-.36,.02,.3],[.3,.06,.36],[-.12,.1,-.4],[-.12,.62,.04],[.4,.2,-.25]].slice(0,lv>1?5:4);
    if(lv>2) spots.push([-.5,.36,-.22],[-.2,1.1,-.02]);
    spots.forEach(([x,y,z],i)=>p.push(at(mikan(q,8),x*r*1.05,h+y+.02,z*r*1.05,0,0,(i%2?-.12:.14))));
    return grp(p);
  }
  // 번개 모양으로 꺾인 칼. 넓은 면이 카메라를 보게 돌려 둔다.
  function blade(lv) {
    const k=[.82,.97,1.1][lv-1], w=[1.6,1.72,1.84][lv-1], S=l=>l.map(([x,y])=>[x*w*k,y*k]);
    return grp(at(grp(cyl(wood,-.05,.1,.1,.72,0,{},8),cyl(gold,-.42,.14,.12,.13,0,thin,8),
      box(gold,0,.29*k,0,.62*k,.17,.3,{w:.05}),
      m(G.ext(S([[-.15,.36],[-.42,1],[-.07,.94],[-.3,1.62],[.07,1.55],[.18,2.2],[.74,2.85],[.72,1.98],[.38,1.18],[.11,1.27],[.25,.6],[0,.67],[.15,.36]]),.17),bolt),
      m(G.ext(S([[-.02,.4],[-.3,.93],[-.13,.88],[-.02,.6]]),.19),spark,undefined,undefined,1,flat),
      m(G.ext(S([[-.02,.98],[-.2,1.53],[.02,1.47],[.06,1.2]]),.19),spark,undefined,undefined,1,flat),
      m(G.ext(S([[.16,1.6],[.27,2.15],[.68,2.68],[.42,2]]),.19),spark,undefined,undefined,1,flat),
      lv>1&&sides.map(s=>ball(gold,s*.36*k,.29*k,0,.13,.13,.17,thin,0,7)),
      lv>2&&[ball(orange,0,.29*k,-.02,.17,.17,.2,thin,0,8),tube(orange,[[0,-.44,0],[-.16,-.62,0],[-.2,-.88,0]],.05,.1,thin,3)]),0,0,0,0,-1.2,0));
  }
  function tachiBody(lv) {
    const p=[cyl(navy,.97,.56,.48,.8),cyl(navy,.57,.48,.76,.5),cyl(gold,.37,.73,.76,.1,0,flat),sash(orange),
      ball(navy,-.7,1,.13,.3,.4,.32),m(G.torus(.23,.06,10,5),orange,[-.79,.86,.32],[.3,0,0],1,flat),ball(skin,-.79,.82,.47,.26)];
    for(const y of [1.05,1.25]) p.push(box(slate,0,y,.5,.7,.045,.1,flat));
    for(let i=-3;i<=3;i++) p.push(m(new THREE.BoxGeometry(.045,.4,.05),deep,[.65*Math.sin(i*.42),.6,.65*Math.cos(i*.42)],[-.25,i*.42,0],1,flat));
    for(const s of sides) {
      p.push(box(gold,s*.27,1.2,.5,.08,.46,.1,flat,s*.2),ball(gold,s*.24,.98,.55,.08,.08,.06,flat,0,6));
      for(const y of lv>2?[1.06,1.36]:[1.25]) { const x=s*(1.22-y*.38), w=lv>1?.64:.58;
        p.push(box(navy,x,y,0,w,.34,.96,{w:.055},-s*.34),box(gold,x+s*.05,y-.13,0,w+.03,.1,1,flat,-s*.34),box(slate,x,y+.05,0,w+.02,.04,.98,flat,-s*.34)); }
      if(lv>1) p.push(at(mikan(.14+.03*lv,7,thin),s*.86,lv>2?1.62:1.5,.2));
      p.push(tube(cane,[[s*.36,1.45,.38],[s*.47,1.2,.44],[s*.52,.86,.32]],.06,.06,flat,4));
    }
    return grp(p);
  }
  function tachi(lv) {
    const key='foe10.tachi'+lv+'.', z=[.9,.94,.96][lv-1], k=[.82,.97,1.1][lv-1], w=[1.6,1.72,1.84][lv-1];
    const head=at(part(key+'face',()=>tachiFace(lv),.085),0,1.82,0,-.28);
    const body=part(key+'body',()=>tachiBody(lv),.08);
    const arm=at(part(key+'hand',()=>grp(ball(navy,.09,-.115,.22,.28,.365,.414),m(G.torus(.23,.055,10,5),orange,[.2,-.05,.47],undefined,1,flat),
      ball(skin,.28,0,.61,.26),at(blade(lv),.28,0,.61,.12)),.07),.63,1.05,.25);
    const cape=lv>1&&at(part(key+'coat',()=>coat(orange,rust,gold,lv>2?{wrap:1.75,r:.62,flare:.66,wave:.16,h:1.3,lift:.3,back:1.05,edge:.11}:
      {wrap:1.7,r:.6,flare:.44,wave:.08,h:1.08,lift:.12,back:.55,edge:.1}),.06),0,1.38,0);
    const pack=at(part(key+'basket',()=>basket(lv),.075),-.14,[.62,.66,.72][lv-1],[-1.22,-1.34,-1.44][lv-1],-.1);
    const flags=lv>1?[at(part(key+'flag',()=>banner(deep,lv>2?4.05:3.7,()=>at(mikan(.36,10,flat))),.055),.55,.25,lv>2?-.95:-1.15,-.12)]:[];
    if(lv>2) flags.push(at(part(key+'flag',null,.055),.62,-.05,-2.1,-.12));
    const legs=sides.map(s=>at(part(key+'boot',()=>grp(ball(deep,0,-.18,0,.25,.31,.25),ball(black,0,-.414,.087,.31,.155,.4),
      cyl(lv>1?gold:slate,-.29,.265,.265,.08,0,flat,10)),.065),s*.39,.6));
    return walk({head,body,arm,cape,pack,flags,legs,scale:z,lv,muzzle:[(1.2+.7*w*k)*z,(1+2.75*k)*z,-1.1*z],stab:.2,swing:.95,raise:.62});
  }

  // 관절을 묶고 다른 장수와 같은 절대 자세를 계산한다. 등짐과 깃발, 겉옷은 따로 흔들린다.
  function walk({head,body,arm,arm2,cape,pack,flags,legs,scale,lv,muzzle,stab,swing,raise}) {
    const upper=grp(body,head,arm,arm2,cape,pack,flags), rig=grp(upper,legs), root=grp(at(grp(at(rig,0,0,0,0,half)),0,0,0,0,0,0,scale));
    const z0=arm.position.z, y1=pack.position.y, r1=pack.rotation.x, lean=flags.map(f=>f.rotation.x), beat=x=>x>0&&x<.4?Math.sin(x*7.854):0;
    head.rotation.y=-.24;
    root.userData.muzzle=muzzle;
    root.userData.anim=(t,s)=>{
      const u=t*8+(s.seed||0),v=s.move||0,a=s.tele||0,step=Math.sin(u)*v,
        hit=beat(s.shoot), hit2=beat(s.shoot-.12), wobble=(s.stun||0)*Math.sin(t*17), c=s.cast<1.2?Math.sin(s.cast/1.2*Math.PI):0;
      rig.position.y=.096*Math.abs(step);
      upper.rotation.x=-.2*a+.19*hit;
      upper.rotation.z=.09*wobble+.033*step;
      upper.scale.setScalar(1+.091*a);
      head.rotation.z=.047*step+.185*wobble;
      head.rotation.x=-.28+.044*Math.sin(u*.64)-.09*a;
      arm.rotation.x=-.29*a+swing*hit+.09*step;
      arm.rotation.z=(arm2?-.1:.18)*a-.11*hit;
      arm.position.y=1.05+raise*a;
      arm.position.z=z0+stab*hit;
      // 우키타는 두 북채를 번갈아 내려친다.
      if(arm2) {
        arm2.rotation.x=.55*a+swing*1.5*hit2-.09*step;
        arm2.rotation.z=.1*a;
        arm2.position.y=.98+raise*a;
        arm2.position.z=-.02+.26*a+(stab+.2)*hit2;
      }
      pack.position.y=y1+.045*Math.abs(Math.sin(u+.5))*v;
      pack.rotation.x=r1+.04*step+.05*hit;
      pack.rotation.z=.05*step+.1*wobble;
      pack.scale.setScalar(1+(arm2?.06:.03)*(hit+hit2)+.05*c);
      flags.forEach((f,i)=>{ f.rotation.x=lean[i]+.05*Math.sin(u*.6+i)-.08*v+.12*hit; f.rotation.y=.12*Math.sin(u*.45+i*1.3); });
      if(cape) { cape.rotation.x=.03*lv*(1+Math.sin(u*.7))*(arm2?.5:1)+.08*v+.12*a+.16*hit+.2*c; cape.rotation.z=.02*lv*Math.sin(u*.45); }
      legs[0].rotation.x=step*.62; legs[1].rotation.x=-step*.62;
    };
    root.userData.anim(0,{});
    return root;
  }

  const old=M3_BOSSES.build, make={uki:()=>uki(1),uki2:()=>uki(2),uki3:()=>uki(3),tachi:()=>tachi(1),tachi2:()=>tachi(2),tachi3:()=>tachi(3)};
  Object.assign(M3_BOSSES.size,{uki:3.5,uki2:4.1,uki3:4.3,tachi:3.5,tachi2:4.1,tachi3:4.3});
  M3_BOSSES.build=id=>make[id]?make[id]():old(id);
})();
