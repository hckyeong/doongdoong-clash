// 노량 밤바다의 포성과 큰북에서 문 두드림까지, 한 겹씩 구운 뒤 한 시계로 들려준다.
const ENDSOUND = (() => {
  const R=24000, END=62, LOOP=20, beat=.7;
  const {note,wood,drum,wind,burst,ring}=SOUND.kit;

  // 손가락이 닿는 짧은 소리 뒤에 속이 빈 문짝과 문틀이 따로 울린다.
  function knock(t,a,f){
    return {손마디:[wood(t,f*2.37,a*.36),burst(t,.038,1910,460,a*.36)],
      문짝:[note('목',t,.19,f,a),note('목',t+.003,.13,f*1.48,a*.49)],
      문틀:[note('목',t+.009,.23,f*.56,a*.42),wood(t+.031,f,.12*a)]};
  }
  const tap=knock(0,1,304);
  SOUND.add('end_knock','문 두드림',.26,.32,tap,'엔딩','화면');

  // 같은 이름의 겹에는 악보만 모아 두고 파형은 일꾼이 만든다.
  function score(){
    const layers={};
    // 한 겹에 시간표를 덧붙인다.
    function add(name,...notes){ (layers[name]||=[]).push(...notes); }
    // 낮은 너울에 조금 늦게 부서지는 물거품을 얹는다.
    function wave(t,d,a){
      add('너울',wind(t,d,116,324,a),wind(t+.18*d,d*.82,457,158,a*.62));
      add('물거품',wind(t+.23*d,d*.59,970,2600,a*.42),wind(t+.4*d,d*.6,1830,605,a*.31));
    }
    // 둘째 북은 조금 낮게 치고, 뒤의 배들은 박을 조금씩 달리 받아 친다.
    function buk(t,a,f,answer=false){
      const d=Math.min(1.32,t<7?6.88-t:1.32);
      add('가죽',drum(t,f,d*.79,a),drum(t+.003,f*2.15,.29,a*.24));
      add('울통',note('통',t+.004,d,f*.68,a*.85),note('통',t+.018,d*.8,f*1.31,a*.22));
      add('북채',wood(t,417,a*.32),burst(t,.095,1860,330,a*.55));
      if(answer) add('먼 북',drum(t+.071,99,1.03,a*.33),drum(t+.186,78,1.28,a*.25),
        note('통',t+.099,1.3,58,a*.27));
    }
    // 큰 돛이 스치며 뒤쪽의 바람만 서서히 남는다.
    function sail(t,a){
      add('돛',wind(t,1.07,240,1380,a),wind(t+.4,1.8,900,96,a*.71));
      for(const dt of [.12,.29,.37,.61,.74,.97])
        add('천',wind(t+dt,.19,770,265,a*.39),wind(t+dt,.09,2380,1070,a*.23));
    }
    // 포성은 북의 울통보다 낮게 떨어뜨리고 먼 배일수록 날카로운 첫 소리를 줄인다.
    function cannon(t,f,a,near){
      add('총통',note('포',t,near?.46:.36,f,a),burst(t,.32,f*9,96,a*.86));
      add('불길',burst(t,near?.125:.17,near?2260:890,270,a*(near?.66:.33)));
      add('바다 울림',burst(t+.052,.59,f*4,64,a*.55),wind(t+.11,.55,147,72,a*.29));
    }
    // 불화살이 잇따라 스치며 바람의 높이가 꺾이고 불꽃 소리가 뒤에 남는다.
    function arrows(t,a){
      for(const dt of [0,.13,.24]){
        const f=3100-dt*2600;
        add('화살 바람',wind(t+dt,.26,750,f,a),wind(t+dt+.12,.34,f,420,a*.83));
        add('화살 불꽃',burst(t+dt+.14,.28,1960,730,a*.55));
      }
    }
    // 물기둥이 솟는 순간의 물살과 뒤이어 떨어지는 물보라를 나눈다.
    function splash(t,a){
      add('물기둥',burst(t,.27,587,163,a),wind(t,.33,360,1810,a*.86));
      add('물보라',wind(t+.106,.58,2580,635,a*.59),wind(t+.36,.42,1410,386,a*.34));
    }
    wave(0,4.4,.035); wave(2.14,4.75,.03); wave(4.69,4.9,.033);
    wave(7.84,4.15,.017); wave(10.17,4.4,.008); wave(12.9,2.7,.0016);
    wave(15.04,3.65,.025); wave(16.98,3.11,.036);
    add('밤바람',wind(0,8,510,146,.015),wind(6.7,7.75,420,132,.018),wind(15.1,5,130,465,.016));
    for(const t of [.16,2.47,4.94,16.62,18.92]){
      add('뱃전',note('삐걱',t,.49,165,.014,252),note('삐걱',t+.41,.25,263,.008,171));
      add('노',wood(t+.26,248,.025),wind(t+.25,.63,430,1970,.022),wind(t+.5,.54,1380,233,.018));
    }
    buk(1,.127,91); buk(1+beat,.114,83); buk(3.6,.143,91); buk(3.6+beat,.128,83); buk(6.1,.145,86);
    cannon(.5,41,.112,true); cannon(.8,47,.056,false); cannon(2.3,43,.069,false);
    cannon(3,39,.118,true); cannon(4.9,46,.064,false); cannon(5.4,42,.113,true);
    arrows(1.3,.027); arrows(3.3,.032);
    splash(1.2,.059); splash(3.7,.053);
    add('먼 불길',wind(0,4.15,376,1420,.01),wind(2.38,4.48,930,257,.012));
    for(const t of [.27,.38,.95,1.91,2.67,2.74,3.18,4.26,4.39,5.03,5.92,6.49])
      add('불씨',burst(t,.065,2390,740,.009));
    add('웅성거림',wind(.08,3.19,268,461,.009),wind(1.83,3.21,421,216,.008),wind(4.16,2.68,303,538,.008));
    sail(6.7,.052);
    // 돛이 지난 뒤에는 먼 포성의 낮은 울림만 남긴다.
    for(const [t,f,a] of [[10.4,46,.013],[12.6,41,.008]])
      add('먼 포성',note('포',t,.73,f,a),burst(t,.86,161,69,a*.81),wind(t,.94,125,61,a*.66));
    for(const t of [15.4,17.6]){ buk(t,.178,93,true); buk(t+beat,.166,85,true); }
    cannon(15.9,44,.068,false); cannon(16.8,40,.113,true); cannon(17.3,46,.071,false);
    cannon(18.6,39,.103,true); cannon(19.2,43,.078,false);
    arrows(16.4,.031); arrows(18,.029);
    add('뱃머리',wind(15.4,3.12,265,982,.025),wind(17.3,2.56,626,199,.032));
    for(const t of [15.67,16.97,17.91,18.96])
      add('흰 물살',wind(t,.88,2040,511,.021));

    // 두루마리의 종이 주름과 구르는 나무 봉은 끝에서 함께 멈춘다.
    add('종이',wind(20.2,1.57,1160,2720,.026),wind(20.46,1.32,2260,590,.019));
    for(let i=0;i<17;i++){
      const t=20.2+i*.071+i*i*.00117;
      add('주름',burst(t,.095,2140+i%3*350,780,.011+i%4*.003));
      add('나무 봉',wood(t,243+i%3*13,i%4?.017:.035));
    }
    add('나무 봉',wood(21.68,185,.054));
    for(let i=0;i<8;i++){ const t=21.8+.33*i; add('나무 이름표',wood(t,530,.056),wood(t+.012,294,.044),wood(t+.056,402,.017)); }

    // 마당에서는 흙을 스치고 마루에서는 맨발로 디딘 뒤 발끝이 닿는다.
    function step(t,a,bare){
      add('발바닥',note('목',t,.115,bare?167:133,a),wood(t+.036,bare?310:245,a*.44));
      add('발끝',burst(t,.076,bare?940:1720,416,a*.64),wind(t+.017,.098,540,1320,a*.39));
    }
    add('잔바람',wind(27,5,174,726,.011),wind(29,5.8,660,188,.012));
    for(const t of [27.18,29.94,32.53])
      add('참새',note('새',t,.16,1920,.014,2780),note('새',t+.22,.14,2570,.011,1720));
    [0,.24,.45,.69,.91,1.16,1.36,1.59,1.81,2.05,2.28].forEach((dt,i)=>step(27.6+dt,(.032+.003*i)*(i%2?.75:1),false));
    add('돌',wood(31.5,382,.099),ring(31.502,1230,.105,.04),burst(31.5,.17,1280,163,.081),wood(31.55,176,.059));
    wave(34,4.2,.025); wave(36.28,4.71,.03); wave(38.75,3.21,.023);
    sail(35.31,.021);
    for(const t of [34.54,38.91,55.64,59.17])
      add('갈매기',note('새',t,.63,876,.019,523),note('새',t+.77,.37,808,.014,615));

    // 두드림의 간격은 첫 북과 같고 달려오는 발소리만 점차 가까워진다.
    for(const parts of [knock(42.8,.105,304),knock(42.8+beat,.119,293)])
      for(const [name,notes] of Object.entries(parts)) add(name,...notes);
    [0,.137,.258,.378,.485].forEach((dt,i)=>step(43.7+dt,.028+i*.014,true));
    add('빗장',wood(44.6,375,.068),wood(44.659,248,.054),wood(45.13,206,.049));
    add('문지도리',note('삐걱',44.64,.48,206,.027,357),wind(44.6,.6,710,131,.023));
    add('심지',wind(49,5.96,647,372,.0023));
    for(const t of [49.26,49.37,50.07,50.86,52.27,53.19,54.48]) add('불티',burst(t,.042,2150,737,.006));
    add('놋숟가락',ring(51.4,1354,.62,.043),ring(51.402,1361,.49,.019),ring(51.466,2081,.19,.009));
    add('밥상',wood(51.4,368,.049),wood(51.455,234,.017));
    wave(55,4.6,.024); wave(57.8,4.08,.02);
    add('먼 방울',ring(56.8,1320,.5,.012),ring(56.98,1480,.53,.011),ring(57.34,1760,.7,.01));

    // 지도의 다섯 음을 낮은 가야금부터 세고 대금과 해금이 서로 답한다.
    function phrase(kind,volume,notes){
      for(const [t,n,d=1.25,a=1] of notes){
        const hz=146.8325*2**(Math.floor(n/5)+[0,2,4,7,9][n%5]/12);
        add(kind,note(kind,t,d,hz,volume*a));
      }
    }
    for(let i=0;i<8;i++) phrase('금',.062,[[21.8+.33*i,i+2,1.08,.8+.03*i]]);
    phrase('대',.03,[[24.53,7,1.15],[25.68,6,.48],[26.16,5,.82]]);
    phrase('금',.067,[[27,0],[27.7,3],[28.4,5],[29.45,7],[30.15,4],[30.85,1],[31.86,3],[32.56,6],[33.26,5]]);
    phrase('대',.04,[[27.32,5,.99],[28.37,6,.34],[28.72,7,1.34],[30.15,9,.64],[30.85,8,.56],
      [31.94,6,.61],[32.56,5,1.31]]);
    phrase('금',.077,[[34,0],[34.7,3],[35.4,7],[36.1,4],[36.8,6],[37.5,9],[38.2,3],[38.9,6],
      [39.25,8],[39.6,5],[40.3,7],[41,5,.86,.68]]);
    phrase('해',.035,[[34.14,3,1.25,.5],[35.4,5,.67,.68],[36.1,4,1.38,.83],[37.5,6,.69],
      [38.2,8,1.38],[39.6,7,.68],[40.3,6,.7],[41,5,.84,.61]]);
    phrase('대',.044,[[34.7,7,1.31],[36.1,9,1.14],[37.5,10,.69],[38.2,11,.67],[38.9,10,.32],
      [39.25,8,.35],[39.6,10,2.22]]);
    phrase('금',.047,[[45.26,3],[45.26+beat,5],[47.01,7],[47.71,6],[48.41,5],[49.46,0,1.46,.68],
      [50.16,3,1.34,.59],[50.86,5,1.05,.52],[54.28,3,1.34,.53]]);
    phrase('금',.089,[[55,0],[55.7,3],[56.4,7],[57.1,4],[57.8,6],[58.5,9],[59.2,3],[59.9,8],
      [60.6,6,.38],[61,0,2.46],[61.035,5,2.39,.68]]);
    phrase('대',.053,[[55,7,.64],[55.7,8,.68],[56.4,10,1.35],[57.8,9,.66],[58.5,10,.69],
      [59.2,11,1.02],[60.25,8,.71],[61,10,2.53]]);
    phrase('해',.038,[[55.08,3,1.3],[56.4,5,.68],[57.1,4,1.37],[58.5,6,.68],[59.2,8,.67],
      [59.9,6,1.06],[61,5,2.63]]);
    // 긴 끝음의 여운 위로 가야금이 들어오고 스무 초마다 같은 끝음으로 돌아온다.
    phrase('금',.051,[[63.5,3],[64.2,5],[65.25,7],[65.95,3],[66.65,0],[67.7,4],[68.4,6],[69.1,9],
      [70.15,3],[70.85,8],[71.55,6],[72.6,0],[73.3,3],[74,5],[75.05,4],[75.75,7],[76.45,9],
      [77.5,1],[78.2,6],[78.9,3],[79.6,8],[80.3,6,.67]]);
    phrase('대',.025,[[65.25,7,1.32],[66.65,5,.91],[67.7,6,.66],[68.4,9,1.32],[70.15,8,.68],
      [70.85,6,1.21],[72.6,5,1.32],[74,7,.64],[75.05,9,1.32],[76.45,10,.91],[77.5,9,.65],
      [78.2,6,.69],[78.9,8,1.31],[80.3,6,.62]]);
    return layers;
  }

  // 바깥 상태 없이 같은 악보를 굽는다. 일꾼이 없는 곳에서는 짧은 묶음마다 화면에 차례를 넘긴다.
  function* bake(layers,rate,end,loop){
    const size=rate*(end+loop), mix=new Float32Array(size), chord=new Float32Array(3*rate);
    const {sin,exp,min,PI}=Math, rad=2*PI/rate;
    // 뜯는 순간의 손끝과 빠르게 사라지는 높은 배음을 따로 낸다.
    function string(p,t,air){
      const body=sin(p)+.48*sin(2.002*p)+.21*sin(3.008*p);
      const pick=.52*sin(3.99*p)+.27*sin(5.04*p)+.18*sin(7.08*p);
      return exp(-3.8*t)*(body+exp(-13*t)*pick)+exp(-97*t)*(.42*air+.41*sin(1650*t));
    }
    // 대금은 숨을, 해금은 활의 마찰과 더 깊은 떨림을 살린다.
    function pipe(k,p,t,air,vib){
      const edge=.84+.35*exp(-13*t)+.16*vib;
      const first=sin(p), second=sin(2*p+.22), third=sin(3*p-.48);
      if(k==='대') return first*(1+.065*vib)+edge*(.26*second+.16*third+.053*sin(5*p))+air*(.16+.3*exp(-24*t));
      const high=edge*(sin(4*p)+.73*sin(5*p+.37)+.46*sin(6*p));
      return (.84*first+.49*second+.33*third+.2*high)*(1+.09*vib)+air*.11;
    }
    // 한 겹의 한 소리를 독립된 파형으로 만든다. 잡음의 씨는 소리마다 고정한다.
    function* sample({kind:k,d,f,end:to}){
      const len=Math.round(d*rate), data=new Float32Array(len);
      const pipeNote=k==='대'||k==='해', noise=k==='풍'||k==='탄', call=k==='새'||k==='삐걱';
      const attack=pipeNote?.076:call?.021:k==='통'?.012:.0018;
      const release=pipeNote?min(.38,d*.32):.018;
      let seed=7919+Math.round(f*91+d*1000),p=0,air=0,low=0,mid=0;
      // 한 묶음 안에서는 계산을 멈추지 않아 긴 파도도 같은 속도로 처리한다.
      function fill(first,last){
        for(let i=first;i<last;i++){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const rnd=seed/2147483648-1, t=i/rate, u=i/len, left=(len-i-1)/rate;
          let env=min(1,t/attack,left/release), v;
          if(noise){
            const q=2*sin(PI*(f+(to-f)*u)/rate);
            low+=q*mid;
            mid+=q*(rnd-low-.79*mid);
            env*=k==='탄'?exp(-5*u):sin(PI*u)**1.4;
            v=mid/Math.sqrt(q);
          }else{
            air+=.66*(rnd-air);
            low+=.23*(air-low);
            if(pipeNote||k==='금'){
              const vib=sin(2*PI*(k==='해'?5.75:4.9)*t)*min(1,t*5);
              const bend=pipeNote?-.058*exp(-54*t)-.035*exp(-33*left):.042*exp(-42*t)+.023*exp(-110*(t-.19)**2);
              p+=rad*f*(1+bend+vib*(k==='해'?.016:.009));
              if(pipeNote) env*=1-.49*u*u;
              v=pipeNote?pipe(k,p,t,air-low,vib):string(p,t,air);
            }else if(call){
              const creak=k==='삐걱';
              p+=rad*(f+(to-f)*u)*(1+.14*sin(PI*u)+.026*sin(47*t)+low*(creak?.24:.052));
              env*=sin(PI*u);
              v=creak?(.6+.4*sin(139*t+1.3*sin(31*t)))*(sin(p)+.61*sin(2*p)+.37*sin(4*p)+air)
                :sin(p)+.23*sin(2*p)+.11*sin(3*p)+.13*air;
            }else{
              const drop=k==='포'?2.6:k==='북'?.61:k==='통'?.19:k==='목'?.08:0;
              p+=rad*f*(1+drop*exp(-49*t));
              env*=exp(-4.9*u);
              if(k==='포') v=sin(p)+exp(-19*t)*(.48*sin(2.35*p)+.32*sin(3.7*p));
              else if(k==='북') v=sin(p)+.49*sin(1.58*p)+.26*sin(2.16*p)+.14*sin(3.13*p)+.33*air*exp(-67*t);
              else if(k==='통') v=sin(p)+.38*sin(1.98*p)+.21*sin(3.1*p);
              else if(k==='목') v=sin(p)+(1-u)*(.58*sin(2.68*p)+.32*sin(4.22*p)+.33*air);
              else v=sin(p)+.51*sin(1.495*p)+.26*sin(2.394*p)+.18*sin(3.87*p);
            }
          }
          data[i]=v*env;
        }
      }
      for(let i=0;i<len;i+=1024){
        fill(i,min(len,i+1024));
        yield;
      }
      return data;
    }
    // 게임의 전투 소리보다 작게 맞추고 각 파형에 짧은 반사를 더한다.
    function blend(out,start,data,amp,first,last){
      for(let i=first;i<last;i++){
        const j=start+i, v=data[i]*amp*.82;
        out[j]+=v;
        out[j+923]+=.135*v;
        out[j+1549]-=.09*v;
        out[j+2767]+=.065*v;
      }
    }
    // 가야금의 같은 길이 같은 줄은 한 번만 굽고 세기와 시각을 따로 준다.
    const strings=new Map(), finalAt=rate*(end-1);
    for(const notes of Object.values(layers)){
      for(const e of notes){
        const key=e.kind==='금'?e.f+'/'+e.d:null;
        const data=strings.get(key)||(yield* sample(e));
        if(key) strings.set(key,data);
        const last=e.at>=end-1&&e.at<end, start=Math.round(e.at*rate)-(last?finalAt:0);
        for(let i=0;i<data.length;i+=4096){
          blend(last?chord:mix,start,data,e.amp,i,min(i+4096,data.length));
          yield;
        }
      }
    }
    // 끝음만 되풀이 끝에 여리게 붙여 파도가 돌아오지 않고 농현이 끊기지 않게 한다.
    for(let i=0;i<chord.length;i++){
      if(i%4096===0) yield;
      mix[finalAt+i]+=chord[i];
      if(i<rate) mix[size-rate+i]+=chord[i]*(1-.55*(1-i/rate)**2);
    }
    return mix;
  }

  let pending, buffer, voice, ac, running=false, cursor=0;
  // 같은 약속을 돌려주고 완성된 한 채널만 일꾼에게서 넘겨받는다.
  function ready(){
    if(pending) return pending;
    pending=new Promise((resolve,reject)=>{
      const args=[score(),R,END,LOOP];
      let worker, url;
      // 재생 요청이 먼저 왔다면 마지막 화면 시각에서 시작한다.
      function finish(data){
        buffer=new AudioBuffer({numberOfChannels:1,length:data.length,sampleRate:R});
        buffer.copyToChannel(data,0);
        resolve(true);
        if(running) sync(cursor);
      }
      // 새 일꾼을 만들 수 없을 때도 한 번에 세 밀리초까지만 계산한다.
      function local(){
        const work=bake(...args);
        // 다음 묶음은 브라우저가 화면을 갱신한 뒤 계산한다.
        function slice(){
          try{
            const until=performance.now()+3;
            do{
              const part=work.next();
              if(part.done){ finish(part.value); return; }
            }while(performance.now()<until);
            setTimeout(slice,12);
          }catch(e){ reject(e); }
        }
        setTimeout(slice,0);
      }
      // 일꾼과 임시 주소를 함께 놓는다.
      function close(){ worker?.terminate(); if(url) URL.revokeObjectURL(url); }
      try{
        const code=`// 악보를 끝까지 구워 복사 없이 넘긴다.
          onmessage=({data})=>{
            const work=(${bake})(...data);
            let part;
            do{ part=work.next(); }while(!part.done);
            postMessage(part.value,[part.value.buffer]);
          };`;
        url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
        worker=new Worker(url);
        worker.onmessage=({data})=>{ close(); finish(data); };
        worker.onerror=()=>{ close(); local(); };
        worker.postMessage(args);
      }catch(e){ close(); local(); }
    });
    return pending;
  }

  // 게임이 이미 허락받은 장치를 소리 없는 문 두드림의 노드에서 한 번만 얻는다.
  function device(){
    const node=SOUND.play('end_knock',{v:0,only:Object.keys(tap)});
    if(!node) return;
    SOUND.stop(node);
    return node.src.context;
  }
  // 재생 중인 소리만 줄인다. 소리를 끈 채로 시계가 멈추면 즉시 끊는다.
  function fadeOut(fade){
    if(!voice) return;
    const {src,g}=voice, now=ac.currentTime;
    voice=null;
    if(fade>0){
      g.gain.setTargetAtTime(0,now,fade/6);
      src.stop(now+fade);
    }else{
      src.disconnect();
      src.stop();
    }
  }
  // 화면이 끝에 머물면 끝 가락은 소리 시계만 따라 계속 흐른다.
  function sync(t){
    if(!running) return;
    cursor=Math.max(0,t);
    if(!SOUND.on){ fadeOut(0); return; }
    if(!buffer) return;
    if(!ac) ac=device();
    if(!ac) return;
    if(voice){
      const heard=ac.currentTime-voice.zero;
      if((cursor===END&&heard>=END)||Math.abs(heard-cursor)<=.12) return;
      fadeOut(.024);
    }
    const src=ac.createBufferSource(), g=ac.createGain(), now=ac.currentTime;
    src.buffer=buffer;
    src.loop=true;
    src.loopStart=END;
    src.loopEnd=END+LOOP;
    src.connect(g).connect(ac.destination);
    g.gain.value=0;
    g.gain.setTargetAtTime(1,now,.001);
    src.start(now,cursor<END?cursor:END+(cursor-END)%LOOP);
    voice={src,g,zero:now-cursor};
  }
  // 중간부터 들어도 앞에서 예약한 소리가 남지 않게 한다.
  function play(t=0){
    fadeOut(.024);
    running=true;
    ready();
    sync(t);
  }
  // 준비 도중 건너뛰어도 뒤늦게 재생하지 않는다.
  function stop(fade=.6){
    running=false;
    fadeOut(SOUND.on?fade:0);
  }
  return {ready,play,sync,stop};
})();
