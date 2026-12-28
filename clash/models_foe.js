// 맞붙기 일본군의 화기와 불단지 배. 총과 던지는 팔의 회전축은 어깨에 둔다.
(() => {
  const {G,m,grp,at,part,INK}=TK, old=M3_FOES.build;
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
  // 옻칠한 진가사와 금빛 원을 얹고 투척병은 머리띠를 두른다.
  function head(thrower=false) {
    const h=grp(oval(skin,.08,0,0,.46,.43,.49,thin,10),
      oval(INK,-.125,.04,0,.46,.42,.51,flat));
    for(const k of side) h.add(oval(INK,.512,.055,.155*k,.055,.104,.055,flat,6));
    if(thrower) {
      h.add(m(G.cyl(.54,.55,.16,12),red,[0,.22,0]),
        oval(INK,-.21,.34,0,.35,.21,.4),oval(red,-.54,.2,0,.145));
    } else {
      const hat=grp(m(G.cyl(.26,.79,.28,16),black,[0,.14,0]),
        m(G.cyl(.28,.31,.058,12),gold,[0,.292,0],undefined,1,flat),
        m(G.cyl(.17,.18,.06,10),black,[0,.302,0],undefined,1,flat),
        m(G.cyl(.775,.79,.043,16),0xb5342c,[0,.007,0],undefined,1,flat),
        m(G.torus(.127,.037,12,5),gold,[.355,.156,.39],[-1.1,.32,0],1,flat));
      h.add(at(hat,-.05,.27,0,0,0,.21));
    }
    return h;
  }
  // 나무 총대와 화승 장치를 붙이고 두 손을 총과 함께 굽는다.
  function rifle() {
    return grp(m(G.ext([[-.22,-.28],[.46,-.19],[1.76,-.15],[1.76,0],[.28,.025],[-.22,-.045]],.195),oak),
      barrel(black,1.23,.117,2.14),barrel(0x46475a,2.25,.154,.2),
      barrel(0x080b1b,2.355,.099,.016,flat),
      [.83,1.68].map(x=>barrel(gold,x,.166,.095,flat)),
      cord(red,[[0,-.06,-.76],[.48,-.38,-.58],[1.12,-.23,-.04]],.19,.134),
      cord(red,[[-.08,-.12,0],[.17,-.36,.2],[.53,-.19,.15]],.2,.15),
      [0,.11,.22].map(d=>m(G.torus(.177,.032,9,4),0xffedb3,[.145+d,-.345+d*.42,.2],[0,half,.39],1,flat)),
      oval(skin,.55,-.18,.14,.18),oval(skin,1.14,-.202,-.02,.184),
      cord(gold,[[.53,-.05,.14],[.42,.168,.15],[.61,.145,.16]],.04,.035,flat),
      oval(0xff3217,.63,.152,.16,.097,.106,.09,flat),oval(0xffe24c,.65,.18,.225,.052,.058,.045,flat));
  }
  // 청동 포신 양끝에 보강 띠를 두르고 입구 안쪽을 어둡게 판다.
  function cannon() {
    return grp(barrel(0x458b78,.57,.339,1.89),barrel(0x245447,-.39,.37,.18),
      barrel(gold,-.24,.38,.11),barrel(gold,.84,.38,.122),
      m(G.lathe([[.34,1.25],[.443,1.36],[.443,1.61],[.308,1.61],[.308,1.4]],16),gold,undefined,[0,0,-half]),
      barrel(0x0c1125,1.566,.311,.04,flat),
      cord(red,[[0,-.23,-.28],[.28,-.56,-.15],[.62,-.38,.09]],.24,.16),
      oval(skin,.606,-.314,.16,.205),oval(skin,.04,-.37,-.25,.19));
  }
  // 갑주와 탄약을 몸에 묶어 허리의 반동을 함께 받게 한다.
  function torso(big) {
    const b=grp(m(G.cyl(.46,.36,.51,10),black,[0,.28,0]),
      m(G.cyl(.36,.49,.24,10),red,[0,-.086,0]),
      m(G.cyl(.399,.406,.1,10),0xfff5e6,[0,.054,0],undefined,1,thin),
      at(head(),0,big?.921:.84),oval(red,-.1,.397,-.36,.226));
    if(big) {
      b.add(oval(wood,-.48,.23,0,.3,.35,.44),
        cord(red,[[-.45,.06,.21],[-.27,.35,.416],[.17,.53,.33]],.105),
        oval(INK,-.54,.531,.17,.18),oval(INK,-.59,.491,-.16,.19));
    } else {
      b.add(m(G.cyl(.123,.141,.36,8),wood,[-.23,.035,.4],[0,0,-.35]),
        m(G.cyl(.14,.137,.084,8),gold,[-.177,.186,.4],[0,0,-.35],1,flat));
    }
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
  function soldier(big,kneel) {
    const tag=big?'ozutsu':'jochong', body=part(tag+'.armor',()=>torso(big),.052);
    const gun=at(part(tag+'.weapon',big?cannon:rifle,.041),.04,big?.574:.505,big?.665:.431);
    body.add(gun);
    const legs=side.map(k=>at(part('jochong.shin',shin,.04),0,0,k*.235));
    const frame=grp(body,legs), root=grp(frame);
    if(big) frame.scale.set(1.22,1.16,1.19);
    root.userData.muzzle=big?[2.01,1.43,.79]:[2.39,kneel?.85:1.12,.43];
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
  // 뱃머리와 고물을 들어 올려 기존 소형선의 판재 모양을 잇는다.
  function plank(c,y,h,l,w,base) {
    const g=G.cyl(1,base,h,12), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i), z=p.getZ(i);
      p.setXYZ(i,x*l,p.getY(i)+.185*x**4,Math.sign(z)*Math.abs(z)**.58*w);
    }
    g.computeVertexNormals();
    return m(g,c,[0,y,0]);
  }
  // 흙단지의 목에 끈을 두르고 심지 끝에 불씨를 붙인다.
  function pot() {
    return grp(m(G.lathe([[0,-.21],[.15,-.185],[.24,-.035],[.217,.103],[.103,.178],[.1,.21],[0,.21]],9),0xb85129),
      m(G.cyl(.132,.13,.071,8),gold,[0,.184,0],undefined,1,flat),
      cord(INK,[[0,.21,0],[.015,.301,0],[.105,.338,0]],.03,.03,flat),
      m(G.cone(.094,.212,7),0xff5713,[.121,.401,0],[0,0,-.39],1,flat),
      oval(gold,.118,.366,.051,.052,.068,.05,flat,6));
  }
  // 죽속은 삿대처럼 길게 세운 대나무를 두 줄로 묶는다.
  function shield() {
    const b=grp();
    for(let i=-3;i<=3;i++) {
      const h=.61+.044*Math.cos(i*3);
      b.add(m(G.cyl(.088,.089,h,7),i%2?0xb7be46:0xf2ce65,[i*.169,h/2,0],undefined,1,thin));
    }
    for(const y of [.134,.454]) b.add(m(G.cyl(.036,.036,1.23,6),wood,[0,y,.079],[0,0,half],1,flat));
    return b;
  }
  // 선체에는 고정된 선원과 화물만 함께 굽는다.
  function deck(guns,places) {
    const b=grp(plank(wood,.072,.626,1.343,.68,.72),plank(oak,.393,.13,1.49,.74,.96),
      plank(0x643329,.157,.071,1.28,.654,.98));
    for(const k of side) b.add(m(G.cyl(.111,.14,.51,6),oak,[k*1.318,.551,0],[0,0,-k*.43]));
    for(const [x,z] of places) {
      b.add(m(G.cyl(.192,.226,.38,9),red,[x,.653,z]),
        at(head(!guns),x,1.015,z,0,0,0,.47));
      if(guns) b.add(m(G.cyl(.218,.2,.21,9),black,[x,.666,z]));
    }
    if(guns) {
      b.add(at(shield(),.992,.467,0,0,-half,0,.82),at(shield(),.145,.454,.597,0,0,0,.77),
        m(G.cyl(.032,.05,1.45,7),oak,[-1.05,1.215,-.12]),
        oval(gold,-1.05,1.96,-.12,.076),
        m(G.ext([[0,0],[-.37,.024],[-.75,-.047],[-.68,-.48],[-.34,-.412],[0,-.47]],.055),red,[-1.05,1.89,-.12]));
    } else {
      for(const x of [-.85,-.42,.01,.44]) b.add(at(pot(),x,.663,.396,0,0,0,.846));
      for(const x of [-.64,-.21]) b.add(at(pot(),x,.973,.37,0,0,0,.832));
      b.add(m(G.cyl(.287,.153,.307,9),black,[.964,.658,.05]),
        m(G.cyl(.298,.298,.066,9),gold,[.964,.801,.05]));
    }
    return b;
  }
  // 던지는 두 팔을 한 축에 묶고 손 사이에 단지를 끼운다.
  function arms() {
    const b=grp();
    for(const k of side) b.add(cord(skin,[[0,0,k*.178],[.247,.027,k*.315],[.747,.041,k*.205]],.087,.072),
      oval(skin,.763,.046,k*.202,.101));
    return b;
  }
  // 화로 안쪽과 바깥 불꽃을 따로 채색한다.
  function fire() {
    return grp(cord(0xff4816,[[0,0,0],[-.06,.274,0],[.086,.625,0]],.239,.004),
      cord(gold,[[0,.024,.124],[.04,.189,.147],[-.039,.417,.115]],.14,.003,flat),
      m(G.cone(.12,.39,7),0xff7a1f,[.161,.192,0],[0,0,-.36],1,flat));
  }
  // 사수는 순차 사격하고 투척병은 손을 내민 뒤 빈손으로 돌아온다.
  function ship(guns) {
    const places=guns?[[-.69,.314],[0,0],[.657,-.347]]:[[-.645,-.186],[.245,-.17]];
    const boat=part(guns?'teppo.deck':'horoku.deck',()=>deck(guns,places),.043), root=grp(boat);
    const weapons=[], jars=[];
    for(const [x,z] of places) {
      const w=guns?at(part('jochong.weapon',rifle,.041),x,.935,z+.203,0,0,0,.465)
        :at(part('horoku.arms',arms,.034),x,.812,z);
      if(!guns) {
        const jar=at(part('horoku.jar',pot,.034),.806,.04,0);
        w.add(jar);
        jars.push(jar);
      }
      weapons.push(w);
      boat.add(w);
    }
    const flame=!guns&&at(part('horoku.fire',fire,.025),.964,.827,.05);
    if(flame) boat.add(flame);
    root.userData.muzzle=guns?[1.75,1.07,-.144]:[.93,1.2,-.17];
    // 각 사수의 시차와 손에서 단지가 사라지는 시각을 공격 시간으로 계산한다.
    root.userData.anim=(t,{seed=0,shoot=9,stun=0})=>{
      const p=t*3.8+seed;
      boat.position.y=.042*Math.sin(p);
      boat.rotation.set(.055*Math.sin(p)+stun*.14*Math.sin(p*4),0,.036*Math.cos(p));
      for(let i=0;i<weapons.length;i++) {
        const w=weapons[i];
        if(guns) {
          const kick=recoil(shoot-i*.09,.399);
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
        flame.scale.y=.93+.18*Math.sin(23*t+seed);
        flame.rotation.z=.21*Math.cos(16*t+seed);
      }
    };
    root.userData.anim(0,{});
    return root;
  }

  const make={jochong:()=>soldier(false,false),jochongK:()=>soldier(false,true),
    ozutsu:()=>soldier(true,false),teppo:()=>ship(true),horoku:()=>ship(false)};
  Object.assign(M3_FOES.size,{jochong:3.1,jochongK:3.1,ozutsu:3.1,teppo:3,horoku:3});
  // 기존 병종은 원래 생성기로 넘긴다.
  M3_FOES.build=id=>Object.prototype.hasOwnProperty.call(make,id)?make[id]():old(id);
})();

