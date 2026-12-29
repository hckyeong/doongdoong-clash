// 열두 칸씩 부르고 답한다. 숫자는 다섯 음의 차례, -는 끌기, .은 쉼이다.
const BGM = (() => {
  // 바깥 변수를 하나도 쓰지 않아서 이 함수의 글자를 그대로 일꾼(Worker)에게 넘길 수 있다.
  function studio(){
  const rate=24000, tau=2*Math.PI;
  const songs={
    map:{
      step:.23, root:293.665, scale:[0,2,4,7,9],
      tune:[
        '2-3 5-- 4-3 2--', '1-2 3-1 0-- ...',
        '0-1 2-3 4-- 3-2', '3-- --- ... 1-0',
        '2-3 5-- 4-3 2--', '3-4 5-6 5-- ...',
        '7-- 6-5 4-3 4--', '3-2 1-- 0-- ...',
        '4-5 6-- 5-4 3--', '2-1 2-3 5-- ...',
        '4-3 2-- 3-1 2--', '1-- 0-- --- ...'
      ],
      strings:[
        '0.. 3.5 ..3 5..', '3.. 6.. 5.3 2.1',
        '0.3 5.. 2.4 5..', '3.. 1.3 6.5 3..',
        '0.. 3.5 ..3 5..', '3.1 3.. 5.7 8..',
        '2.. 5.7 4.. 2.4', '3.. 1.3 0.. 3.5',
        '1.4 6.. 3.5 6..', '0.. 3.5 2.. 3.5',
        '4.. 2.4 3.. 1.3', '3.. 0.. 3.5 6.5'
      ]
    },
    sea:{
      step:.165, root:261.626, scale:[0,2,4,7,9],
      tune:[
        '0-2 3-- .34 5--', '6-5 3-- --- ...',
        '2-3 4-3 2-- 0-1', '3-- --- ... .10',
        '0-2 3-- .34 5--', '6-5 3-5 7-- ...',
        '6-- 4-5 3-- 1-3', '2-1 0-- --- ...',
        '4-5 7-- 6-5 4--', '3-4 5-- --- .32',
        '1-3 4-- 6-4 3--', '5-3 2-- ... .10',
        '0-2 3-- .34 5--', '6-5 3-5 7-- ...',
        '6-5 4-3 2-3 1--', '0-- --- ... .32'
      ],
      strings:[
        '0.3 5.3 0.3 5.7', '3.6 8.6 3.5 6.5',
        '4.7 9.7 4.5 7.5', '3.6 8.6 3.5 6..',
        '0.3 5.3 0.3 5.7', '3.6 8.6 2.5 7.8',
        '1.4 6.4 3.6 8.6', '0.3 5.3 0.. 3.5'
      ],
      answer:['... ... ... ...','... ... 5-6 8--','... ... ... .56','8-- .65 3-- ...',
              '... ... ... ...','... ... ..5 7-5','... .46 ... 3--','5-- ... 3-2 0--']
    },
    land:{
      step:.14, root:293.665, scale:[0,2,5,7,9],
      tune:[
        '3-. 3.1 3-5 6--', '5-3 1-- ... 0.1',
        '2-2 5-- 3.2 1--', '0-- ... 0.1 2--',
        '3-. 3.1 3-5 6--', '5-3 5-- 8-- ...',
        '7-6 5.3 2-3 1--', '0-- --- ... 1.2',
        '5.5 7-- 6-5 3--', '2-3 5-- ... 3.5',
        '6.6 8-- 7-6 5--', '3-2 1-- ... 1.2',
        '3-. 3.1 3-5 6--', '5-3 5-- 8-- ...',
        '7-6 5-3 2.3 1--', '0-- ... 3-. 0--'
      ],
      strings:[
        '3.. 8.6 3.. 8..', '0.. 5.. 3.6 8..',
        '2.. 7.5 3.. 6.3', '0.0 5.. 0.. 7..',
        '3.. 8.6 3.. 8..', '0.. 5.3 3.. 8.6',
        '2.. 7.. 2.5 3..', '0.. 5.3 0.. 5..'
      ],
      answer:['... ... ... .31','... ... 3.5 6--','... .52 ... 3--','5-- 3.2 0-- ...',
              '... ... ... ...','... ... ..3 5.6','7-- ... .52 3--','5-- 3.2 0-- ...']
    }
  };

  // 굿거리의 빈자리와 두 전장의 엇박, 네 장단 끝의 채편 잔가락을 적는다.
  function* score(id){
    const {step,root,scale,tune,strings,answer}=songs[id];
    const map=id==='map', sea=id==='sea';
    for(let bar=0;bar<tune.length;bar++){
      const fill=bar%4===3;
      // 줄과 관의 옥타브를 나누고 긴 음은 끝에서 숨을 거둔다.
      function* phrase(line,kind,layer,octave,volume){
        const notes=line.replaceAll(' ','');
        for(let i=0;i<12;i++){
          if(notes[i]==='.'||notes[i]==='-') continue;
          const n=Number(notes[i]);
          let count=1;
          while(notes[i+count]==='-') count++;
          const hz=root*2**(octave+Math.floor(n/5)+scale[n%5]/12);
          const duration=kind==='금'?.85:kind==='거'?.58:step*count*.96;
          yield [layer,bar*12+i,kind,hz,duration,volume*(i%3?.83:1)];
        }
      }
      yield* phrase(strings[bar%strings.length],id==='land'?'거':'금',0,id==='land'?-2:-1,map?.41:sea?.4:.73);
      if(map) yield* phrase(tune[bar],bar%4<2?'대':'금',0,0,bar%4<2?.51:.67);
      else {
        yield* phrase(tune[bar],sea?'해':'태',1,0,sea?.5:.43);
        yield* phrase(answer[bar%8],'태',2,0,.37);
        if(bar%4===0) yield [2,bar*12,'징',178,2.35,.49];
        for(const i of fill?[3,6,8,9,11]:[3,9])
          yield [2,bar*12+i,'쇠',i%3?861:805,.39,i%3?.11:.2];
      }
      const beats=map?[0,8]:sea?[0,5,8]:[0,3,6,8];
      for(const i of beats)
        yield [0,bar*12+i,'북',map?141:sea?84:102,map?.32:.47,(i===0?1:.65)*(map?.26:.87)];
      const sticks=map?[3,5,9]:sea?[3,6,9,11]:[2,3,5,9,11];
      for(const i of sticks)
        yield [0,bar*12+i,'채',i%3?243:212,.21,(i%3?.52:1)*(map?.19:sea?.26:.41)];
      if(fill) for(const i of [10,10.5,11.5]) yield [0,bar*12+i,'채',252,.11,map?.09:.19];
    }
  }

  // 뜯은 줄은 높은 배음부터 잦아들고 남은 울림에 손으로 누른 농현이 번진다.
  function string(p,t,low,noise){
    const fade=Math.exp(-t*(low?6:4.4)), edge=Math.exp(-13*t);
    const body=Math.sin(p)+.48*Math.sin(2.002*p)+.21*Math.sin(3.008*p);
    const pick=.52*Math.sin(3.99*p)+.27*Math.sin(5.04*p)+.18*Math.sin(7.08*p);
    return fade*(body+edge*pick)+Math.exp(-97*t)*(.55*noise+.41*Math.sin(1650*t));
  }
  // 숨 섞인 대금, 활이 긁히는 해금, 겹서가 울리는 태평소의 배음 세기를 나눈다.
  function pipe(kind,p,t,air,vib){
    const edge=.84+.35*Math.exp(-13*t)+.16*vib;
    const first=Math.sin(p), second=Math.sin(2*p+.22), third=Math.sin(3*p-.48);
    if(kind==='대')
      return first*(1+.065*vib)+edge*(.26*second+.16*third+.053*Math.sin(5*p))+air*(.19+.3*Math.exp(-24*t));
    const high=edge*(Math.sin(4*p)+.73*Math.sin(5*p+.37)+.46*Math.sin(6*p));
    if(kind==='해')
      return (.84*first+.49*second+.33*third+.2*high)*(1+.09*vib)+air*.11;
    return (.64*first+.77*second+.58*third+.32*high+.13*Math.sin(7*p))*(1+.04*vib)+air*.09;
  }
  // 북가죽의 음이 떨어지는 순간과 놋쇠의 느린 맥놀이를 살린다.
  function hit(kind,p,t,u,noise){
    const metal=kind==='징'||kind==='쇠', stick=kind==='채';
    const body=metal
      ? Math.sin(p)+.51*Math.sin(1.495*p)+.39*Math.sin(p+19*t)+.26*Math.sin(2.394*p)+.18*Math.sin(3.87*p)
      : Math.sin(p)+.49*Math.sin(1.58*p)+.26*Math.sin(2.16*p)+.14*Math.sin(3.13*p);
    const tap=stick?noise*1.2+.58*Math.sin(4.13*p):noise*.33;
    return body*Math.exp(-4.6*u)+tap*Math.exp(-t*67);
  }
  // 같은 음을 다시 쓰도록 짧은 표본 묶음마다 계산을 양보한다.
  function* sample(kind,hz,seconds){
    const data=new Float32Array(Math.round(rate*seconds));
    const pluck=kind==='금'||kind==='거', wind='대해태'.includes(kind);
    const attack=wind?(kind==='태'?.016:.033):kind==='징'?.045:.002;
    const release=wind?Math.min(.105,seconds*.31):.024;
    let seed=7919+Math.round(hz), phase=0, air=0, low=0;
    for(let i=0;i<data.length;i++){
      if(i%512===0) yield;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      air+=.66*(noise-air);
      low+=.23*(air-low);
      const t=i/rate, left=(data.length-i-1)/rate;
      const env=Math.min(1,t/attack,left/release);
      let value;
      if(wind||pluck){
        const vib=Math.sin(tau*(kind==='해'?5.75:4.9)*t)*Math.min(1,t*5);
        const bend=pluck?.042*Math.exp(-42*t)+.023*Math.exp(-110*(t-.19)**2)
          : -.076*Math.exp(-54*t)-(seconds>.42?.069*Math.exp(-33*left):0);
        phase+=tau*hz/rate*(1+bend+vib*(kind==='해'?.019:.011));
        value=pluck?string(phase,t,kind==='거',air):pipe(kind,phase,t,air-low,vib);
      }else{
        const drop=kind==='북'?.71:kind==='채'?.32:-.032;
        phase+=tau*hz/rate*(1+drop*Math.exp(-49*t));
        value=hit(kind,phase,t,i/data.length,air);
      }
      data[i]=env*value;
    }
    return data;
  }

  // 끝을 넘는 여운과 방 안의 짧은 반사를 다음 첫 박에 감아 넣는다.
  function* bake(id){
    const song=songs[id], step=Math.round(song.step*rate), size=step*12*song.tune.length;
    const layers=[], cache=new Map();
    for(let j=0;j<(id==='map'?1:3);j++){
      layers.push(new Float32Array(size));
      yield;
    }
    for(const [j,at,kind,hz,seconds,volume] of score(id)){
      const key=kind+hz+'/'+seconds;
      if(!cache.has(key)) cache.set(key,yield* sample(kind,hz,seconds));
      const data=cache.get(key), out=layers[j], start=Math.round(at*step);
      for(let i=0;i<data.length;i++){
        if(i%4096===0) yield;
        out[(start+i)%size]+=data[i]*volume;
      }
    }
    // 거꾸로 더하면 원음을 통째로 복사하지 않고 끝부분만 보관해도 된다.
    for(const out of layers){
      const tail=out.slice(-2767);
      for(let i=size-1;i>=0;i--){
        if(i%4096===0) yield;
        out[i]+=.135*(i>=923?out[i-923]:tail[i+tail.length-923])
          -.09*(i>=1549?out[i-1549]:tail[i+tail.length-1549])+.065*(i>=2767?out[i-2767]:tail[i]);
      }
    }
    // 각 겹의 절댓값을 합쳐 전환 중에도 배경 출력이 포성의 약 1/3을 넘지 않게 한다.
    let peak=0;
    for(let i=0;i<size;i++){
      if(i%4096===0) yield;
      let sum=0;
      for(let j=0;j<layers.length;j++) sum+=Math.abs(layers[j][i]);
      peak=Math.max(peak,sum);
    }
    const gain=.53/peak;
    for(const out of layers) for(let i=0;i<size;i++){
      if(i%8192===0) yield;
      out[i]*=gain;
    }
    return layers;
  }

  return {bake,rate};
  }
  const {bake,rate}=studio();

  // 곡은 일꾼이 화면과 따로 만들어 싸움이 끊기지 않는다. 지금 화면의 곡을 먼저, 나머지는 그다음에 만든다.
  return function createMusic(ac,bus,ready){
    const cache=new Map(), voices=[];
    let current=null, crew=null, busy=null, work=null, pending=false;
    const keep=(id,layers)=>cache.set(id,layers.map(d=>{ const b=ac.createBuffer(1,d.length,rate); b.copyToChannel(d,0); return b; }));
    const wanted=()=>current&&!cache.has(current)?current:['map','sea','land'].find(k=>!cache.has(k));
    function ask(){
      if(busy) return;
      busy=wanted();
      if(busy) crew.postMessage(busy); else crew.terminate();
    }
    try {
      const url=URL.createObjectURL(new Blob([`const {bake}=(${studio})();onmessage=({data:id})=>{const w=bake(id);let p;do p=w.next();while(!p.done);postMessage([id,p.value],p.value.map(d=>d.buffer));}`],{type:'text/javascript'}));
      crew=new Worker(url);
      crew.onmessage=({data:[id,layers]})=>{ keep(id,layers); busy=null; ask(); if(id===current) ready(); };
      crew.onerror=()=>{ crew=false; begin(); };
    } catch(e){ crew=false; }
    // 일꾼을 쓸 수 없는 곳에서는 빈 시간마다 조금씩 만든다.
    function begin(){
      work=current&&!cache.has(current)?bake(current):null;
      if(work) schedule();
    }
    function schedule(){
      if(pending) return;
      pending=true;
      if(window.requestIdleCallback) window.requestIdleCallback(build,{timeout:90});
      else setTimeout(build,16);
    }
    function build(deadline){
      pending=false;
      if(!work) return;
      const budget=deadline&&!deadline.didTimeout?Math.min(6,deadline.timeRemaining()):4;
      const end=performance.now()+budget;
      do{
        const part=work.next();
        if(part.done){
          keep(current,part.value);
          work=null;
          ready();
          return;
        }
      }while(performance.now()<end);
      schedule();
    }
    // 모든 겹을 같은 시각에 출발시키고 강약만 약 0.6초 동안 바꾼다. 곡이 바뀔 때는 앞 곡을 부드럽게 줄인다.
    return function select(id,level){
      const now=ac.currentTime;
      if(current!==id){
        for(const {src,g} of voices){
          g.gain.setTargetAtTime(0,now,.12);
          src.stop(now+.7);
        }
        voices.length=0;
        current=id;
        if(crew) ask(); else begin();
      }
      if(!id||!cache.has(id)) return false;
      if(!voices.length){
        for(const buf of cache.get(id)){
          const src=ac.createBufferSource(), g=ac.createGain();
          src.buffer=buf;
          src.loop=true;
          g.gain.value=0;
          src.connect(g).connect(bus);
          voices.push({src,g});
        }
        const start=ac.currentTime+.015;
        for(const {src} of voices) src.start(start);
      }
      for(let i=0;i<voices.length;i++)
        voices[i].g.gain.setTargetAtTime(i<level?1:0,now,.13);
      return true;
    };
  };
})();
