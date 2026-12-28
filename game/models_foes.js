// 일본군 병사와 배. 모든 부품의 앞은 오른쪽이다.
const M3_FOES = (() => {
  const {G,m,grp,at,part,INK} = TK;
  const red=0xe44036, dark=0x972638, gold=0xffc42e, skin=0xffcc92, white=0xfff5e6;
  const wood=0x995335, oak=0xe89547, steel=0xe8eeff, flat={flat:true}, thin={w:.04};
  const size={spear:3.2,runner:3,gunner:2.96,armor:2.7,kobaya:2.4,seki:3,atake:4.2};
  // 낮은 분할 수로 볼과 주먹을 둥글게 만든다.
  function oval(c,x,y,z,a,b=a,d=a,o,seg=8) {
    return m(G.ball(1,a,b,d,seg),c,[x,y,z],undefined,1,o);
  }
  // 판재와 작은 장식에 쓰는 각진 상자다.
  function box(c,x,y,z,a,b,d,r=0,o) {
    return m(new THREE.BoxGeometry(a,b,d),c,[x,y,z],[0,0,r],1,o);
  }
  // 가로로 놓은 봉과 총열을 만든다.
  function rod(c,x,y,z,r,l,o=thin) {
    return m(G.cyl(r,r,l,10),c,[x,y,z],[0,0,-Math.PI/2],1,o);
  }
  // 눈과 볼을 드러내고 병종별 모자를 씌운다.
  function face(id) {
    const run=id==='runner', heavy=id==='armor', gun=id==='gunner';
    const h=grp(oval(skin,.08,0,0,.46,.43,.49,undefined,12),
      oval(run?0x522e31:INK,-.12,.035,0,.461,run?.51:.413,.515,thin,10));
    for(const k of [-1,1]) {
      h.add(oval(INK,.517,run?.024:.08,.153*k,.056,.099,.056,flat));
      if(!run) h.add(box(red,-.135,-.04,k*.476,.54,.42,.13,0,thin));
      if(heavy) h.add(m(G.tube([[.16,.27,k*.38],[.15,.39,k*.79],[.14,.67,k*.83],[.16,.94,k*.55]],.19,.012,9,7),gold));
    }
    if(run) h.add(oval(0x522e31,0,.3,0,.514,.247,.52,flat,12),m(G.cyl(.56,.565,.18,14),white,[0,.287,0],undefined,1,thin),
      oval(0x522e31,-.32,.47,0,.35,.2,.24,thin),oval(white,-.55,.2,0,.14, .14,.17,thin));
    else {
      const hat=grp(m(G.cyl(heavy?.55:gun?.49:.035,heavy?.61:gun?.71:.83,heavy?.1:gun?.23:.35,16),
        heavy?gold:red,[0,heavy?.05:gun?.115:.175,0]));
      if(gun||heavy) hat.add(m(G.dome(.51,.62,12),heavy?INK:red,[0,.16,0]));
      if(heavy) hat.add(oval(gold,.43,.29,0,.12,.15,.16,thin));
      h.add(at(hat,-.045,.23,0,0,0,.24));
    }
    return h;
  }
  // 갑옷 치마와 허리 매듭, 양옆의 소매를 조립한다.
  function suit(id) {
    const heavy=id==='armor', run=id==='runner';
    const b=grp(m(G.cyl(.4,.34,.48,10),red,[0,.848,0]),
      m(G.cyl(.335,.49,.245,10),red,[0,.497,0]),
      m(G.cyl(.382,.385,.095,12),white,[0,.655,0],undefined,1,thin),
      oval(white,.38,.65,0,.075,.067,.105,flat));
    if(run) b.add(oval(INK,-.075,.336,0,.338,.25,.338,thin));
    for(const k of [-1,1]) {
      b.add(oval(dark,0,.93,k*.398,.215,.21,.195,thin),
        box(white,.397,.57,k*.077,.06,.16,.07,.22,flat));

      if(!run) b.add(oval(INK,0,.31,k*.236,.16,.24,.16,flat),
        oval(red,.06,.141,k*.26,.227,.146,.19,thin));
      if(heavy) b.add(oval(gold,.208,1.042,k*.588,.061,.061,.061,flat),m(G.cyl(.185,.315,.265,9),red,[0,1.012,k*.48]),
        m(G.cyl(.206,.227,.06,9),gold,[0,1.124,k*.48],undefined,1,flat),
        oval(skin,.26,.77,k*.48,.19, .18,.17,thin));
    }
    return b;
  }
  // 창과 총은 손잡이를 원점으로 삼아 손과 함께 움직인다.
  function gear(id) {
    if(id==='spear') return grp(rod(wood,.49,0,0,.062,2.78),rod(gold,1.86,0,0,.099,.15),
      rod(gold,-.87,0,0,.078,.12),
      m(G.ext([[1.93,-.05],[2.08,-.165],[2.47,0],[2.08,.165],[1.93,.05]],.11),steel,undefined,undefined,1,thin),
      oval(skin,0,0,.04,.18),oval(skin,.51,0,-.08,.17));
    if(id==='gunner') return grp(box(wood,.64,-.065,0,1.83,.151,.14,.01,thin),
      rod(0x49455b,.88,.035,0,.072,1.72),rod(INK,1.724,.035,0,.103,.115),
      rod(0x080e22,1.785,.035,0,.061,.014,flat),
      rod(gold,.42,0,0,.125,.082,flat),rod(gold,1.25,0,0,.123,.09,flat),
      oval(skin,0,-.082,.05,.18),oval(skin,.72,-.127,-.045,.185));
    if(id==='runner') return grp(...[-1,1].map(k=>m(G.ext([[0,0],[-.53,k*.13],[-1.14,k*.09],[-1.8,k*.32],[-1.74,k*.51],[-1.1,k*.31],[-.51,k*.34],[0,.16*k]],.07),white,[0,0,k*.104],undefined,1,thin)));
    return grp(rod(INK,0,0,0,.08,.55),rod(gold,.24,0,0,.211,.092),
      m(G.ext([[.27,-.115],[1.37,-.07],[1.59,.15],[1.28,.115],[.27,.11]],.105),steel));
  }
  // 보행과 공격 반동을 매번 같은 기준 자세에서 계산한다.
  function soldier(id) {
    const heavy=id==='armor', run=id==='runner', gun=id==='gunner';
    const body=part('foe.'+id+'.body',()=>{
      const b=suit(id);
      if(id==='spear') b.add(oval(red,.167,.979,.465,.205,.198,.186,thin));
      if(gun) b.add(m(G.tube([[0,.94,-.4],[.52,.78,-.25],[.99,.846,.35]],.153,.126,6,7),red));
      if(run) b.add(oval(skin,.415,.94,-.41,.2),oval(skin,-.31,.94,.46,.177),
        rod(gold,-.51,.94,.46,.16,.075),box(steel,-.884,.755,.46,.78,.116,.083,.45,thin));
      return b;
    });
    const head=at(part('foe.'+id+'.head',()=>face(id)),0,1.425);
    const tool=part('foe.'+id+'.gear',()=>gear(id),.05);
    if(run) head.add(at(tool,-.54,.19));
    else body.add(at(tool,heavy?.27:gun?.28:.397,heavy?.79:.91,heavy?.53:gun?.37:.47,0,heavy||gun?0:.31,heavy?.62:gun?.1:.94));
    body.add(head);
    const root=grp(body);
    if(heavy) body.scale.set(1.15,1.09,1.18);
    if(gun) root.userData.muzzle=[2.05,1.12,.37];
    // 큰 투구는 정지 때 고꾸라지고 머리띠는 달리는 속도에 따라 들린다.
    root.userData.anim=(t,s)=>{
      const p=t*(run?15:9)+s.seed, walk=s.move*Math.sin(p), stun=s.stun*Math.sin(t*18);
      const hit=s.shoot<.4?Math.sin(Math.sqrt(s.shoot/.4)*Math.PI):0;
      const kick=gun?hit:0;
      body.position.set((run?-.36:0)-kick*.235,Math.abs(walk)*.12+(run?-.04:0),0);
      body.rotation.z=(run?-.53:0)+kick*.39+.032*walk;
      body.rotation.x=walk*.08+stun*.17;
      head.rotation.z=(run?.68:heavy?-.19*(1-s.move):.08)+.035*Math.sin(p*.55)+stun*.18;
      if(run) tool.rotation.z=-.095-.1*s.move+.115*Math.sin(p);
      else tool.rotation.z=heavy?.62-.96*hit:gun?.1+kick*.145:.939+.061*walk-.48*hit;
    };
    root.userData.anim(0,{move:0,stun:0,seed:0,shoot:9});
    return root;
  }
  // 양 끝이 좁아지고 위로 들린 선체를 판자 단위로 쌓는다.
  function plank(l,w,y,h,c,base) {
    const g=new THREE.CylinderGeometry(1,base,h,12);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i), z=p.getZ(i);
      p.setXYZ(i,x*l/2,p.getY(i)+.064*l*x**4,Math.sign(z)*Math.abs(z)**.58*w/2);
    }
    g.computeVertexNormals();
    return m(g,c,[0,y,0],undefined,1,thin);
  }
  // 누각은 붉은 기둥과 검은 기와, 금빛 용마루로 구분한다.
  function hull(id) {
    const big=id==='atake', mid=id==='seki', l=size[id], w=big?1.86:mid?1.32:.98;
    const h=big?1.02:mid?.64:.378;
    const b=grp(plank(l*.89,w*.91,(h-.28)/2,h+.28,wood,.72),
      plank(l,w,h,.126,oak,.96),plank(l*.82,w*.9,h*.38,.068,0x643329,.98));
    for(const k of [-1,1]) {
      b.add(box(oak,k*l*.438,h+.035,0,.17,.575,.337,-k*.43,thin));
      if(mid||big) {
        const z=k*w*.418;
        b.add(box(wood,0,h+.173,z,l*.66,.344,.134),box(oak,0,h+.36,z,l*.7,.091,.18,0,thin));
        for(let j=-2;j<=2;j++) b.add(box(INK,j*l*.124,h+.18,z+k*.071,.187,.142,.026,0,flat));
        b.add(box(wood,k*l*.315,h+.18,0,.14,.34,w*.86,0,thin));
      }
    }
    if(mid) for(const x of [-.55,0,.55]) b.add(box(oak,x,h+.095,0,.147,.08,1.03,0,thin));
    if(big) {
      b.add(box(wood,-.33,1.49,0,2.21,.58,1.37),box(oak,-.33,1.78,0,2.32,.115,1.51,0,thin),
        box(INK,-.33,2.019,0,1.96,.43,1.17),
        m(G.cyl(.49,1,.46,4),0x404567,[-.33,2.448,0],[0,Math.PI/4,0],[1.89,1,1.35]),
        box(0x303551,-.33,2.225,0,2.75,.113,1.99,0,thin),box(gold,-.33,2.704,0,1.48,.11,.21,0,thin));
      for(const k of [-1,1]) {
        b.add(box(gold,-.33+k*1.273,2.255,0,.126,.167,2.03,0,thin));
        for(let i=-2;i<=2;i++) b.add(m(new THREE.BoxGeometry(.054,.056,.713),0x616581,[i*.361-.33,2.462,k*.715],[k*.73,0,0],1,flat));
      }
      for(const k of [-1,1]) for(let i=-1;i<=1;i++)
        b.add(box(red,-.33+i,2,k*.62,.155,.51,.155,0,thin));
    }
    const mast=big?3.34:mid?2.145:1.55;
    for(const x of big?[-1.58,-.27,1.38]:[-l*.301]) {
      const y=mast-(big&&x!==-.27?.77:0);
      b.add(m(G.cyl(.035,.05,y-h,7),oak,[x,(y+h)/2,0],undefined,1,thin),oval(gold,x,y,0,.078,.074,.078,thin));
    }
    if(big) for(const x of [-1.58,1.38]) b.add(at(flag(),x,2.51));
    // 작은 배는 깃발을 선체에 합쳐 두 노잡이의 회전축을 남긴다.
    if(!big&&!mid) b.add(at(flag(),-.7224,1.49));
    return b;
  }
  // 펼친 깃발 끝에 물결을 넣고 돛대 쪽을 고정한다.
  function flag() {
    return grp(m(G.ext([[0,0],[-.24,.031],[-.48,-.04],[-.7,-.017],[-.69,-.45],[-.45,-.48],[-.23,-.412],[0,-.43]],.063),red));
  }
  // 노잡이 한 명과 양쪽 노를 묶어 몸을 젖히면서 젓게 한다.
  function crew() {
    const b=grp(oval(red,0,.155,0,.21,.22,.234),oval(skin,.047,.442,0,.21,.205,.222),
      m(G.cone(.338,.21,12),red,[0,.697,0],[0,0,.21]));
    for(const k of [-1,1]) {
      b.add(oval(INK,.241,.464,k*.076,.027,.055,.03,flat,6),
        oval(skin,.164,.224,k*.236,.087,.087,.087,thin,6),
        m(G.tube([[.164,.224,k*.236],[-.229,-.372,k*.91]],.04,.05,2,6),oak,undefined,undefined,1,thin),
        m(new THREE.BoxGeometry(.187,.46,.072),oak,[-.233,-.387,k*.91],[-k*.81,0,-.56],1,thin));
    }
    return b;
  }
  // 작은 배는 두 사람이 다른 박자로 젓고 중간 배는 크게 뒤뚱거린다.
  function ship(id) {
    const small=id==='kobaya', mid=id==='seki', big=id==='atake';
    const boat=part('foe.'+id+'.hull',()=>hull(id),.085);
    const root=grp(boat);
    const a=!small&&at(part('foe.flag',flag,.05),mid?-.903:-.27,mid?2.085:3.28,0,0,0,0,1.5);
    if(!small) boat.add(a);
    let left,right;
    if(small) {
      left=at(part('foe.crew',crew,.043),-.338,.411);
      right=at(part('foe.crew',crew,.043),.361,.411);
      boat.add(left,right);
    }

    // 물결과 기절 흔들림을 선체 중심에서 계산한다.
    root.userData.anim=(t,s)=>{
      const p=t*3.8+s.seed, wave=Math.sin(p), row=t*11+s.seed;
      boat.rotation.x=wave*(mid?.155:.05)+s.stun*.16*Math.sin(p*4);
      boat.rotation.z=.037*Math.cos(p);
      boat.position.y=.047*wave;
      if(a) a.rotation.y=.26*Math.sin(2*p);
      if(small) {
        left.rotation.z=s.move*.37*Math.sin(row);
        right.rotation.z=s.move*.37*Math.sin(row+.75);
      }
    };
    return root;
  }
  // 요청한 병종이나 배의 새 인스턴스를 반환한다.
  function build(id) {
    return ['kobaya','seki','atake'].includes(id)?ship(id):soldier(id);
  }
  return {build,size};
})();
