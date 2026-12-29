// 일본 육지 장수의 맞대결 필살기 세 가지. 가토의 돌성벽, 고니시의 약서랍, 우키타의 화산섬.
// 성벽과 약가루는 at의 세 박자에, 불덩이는 hit부터 gap 간격으로 각 자리에 닿는다.
// 바닥과 큰 배경은 병사 뒤에, 충돌 조각과 날아가는 물체는 앞에 그린다.
const FXJD3 = (() => {
  const INK = '#1A2140', GOLD = '#FFC42E', LEMON = '#FFF0A0', FIRE = '#FF7A1F', WHITE = '#FFFFFF',
    STEEL = '#CBD5E7', IRON = '#6B7488', SEA = '#2CC0F2', SKY = '#8CEAF4', WOOD = '#A9652F', WOOD2 = '#6E3F20';
  const {sin, PI, min, max} = Math;
  // 값을 지정한 범위로 제한한다.
  const cl = (v, a=0, b=1) => max(a,min(b,v));
  // 주어진 구간의 진행률을 구한다.
  const seg = (t,a,b) => cl((t-a)/(b-a));
  // 두 자리 사이를 잇는다.
  const mix = (a,b,k) => a+(b-a)*k;
  // 끝에 가까워질수록 감속한다.
  const out = k => 1-(1-k)**3;
  // 양 끝에서 부드럽게 가감속한다.
  const smooth = k => k*k*(3-2*k);
  // 충돌 후 짧게 되튀는 힘을 계산한다.
  const recoil = (t,calm) => t<=0||calm ? 0 : sin(t*29)*Math.exp(-t*10);
  // 가로로 긴 화면에서 커진 한 칸의 폭을 따르되, 큰 그림은 앞줄까지의 높이에 맞춘다.
  const scale = e => min(e.WX/24.9,e.yB/390);
  // 한 덩어리의 기준점을 옮기고 기울기와 배율을 적용한다.
  function place(c,x,y,s=1,a=0,sy=s) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(s,sy);
  }
  // 현재 경로의 둥근 윤곽을 칠한다.
  function ink(c,w,col=INK) {
    c.lineJoin=c.lineCap='round'; c.lineWidth=w; c.strokeStyle=col; c.stroke();
  }
  // 외곽선을 남기고 면을 채운다.
  function fill(c,col,w=0) {
    if(w) ink(c,w*2); c.fillStyle=col; c.fill();
  }
  // 꼭짓점을 이어 닫힌 경로를 만든다.
  function poly(c,p) {
    c.moveTo(...p[0]); for(let i=1;i<p.length;i++) c.lineTo(...p[i]); c.closePath();
  }
  // 각진 면을 그린다.
  function shape(c,p,col,w=3) {
    c.beginPath(); poly(c,p); fill(c,col,w);
  }
  // 같은 색 조각을 한 번에 그린다.
  function batch(c,list,col,w=3) {
    c.beginPath(); for(const p of list) poly(c,p); fill(c,col,w);
  }
  // 곡선으로 이어진 부드러운 면을 그린다.
  function blob(c,p,col,w=3) {
    c.beginPath(); const last=p[p.length-1]; c.moveTo((last[0]+p[0][0])/2,(last[1]+p[0][1])/2);
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length]; c.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2);
    }
    c.closePath(); fill(c,col,w);
  }
  // 타원과 반짝이는 점을 그린다.
  function oval(c,x,y,rx,ry,col,w=0,a=0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,a,0,2*PI); fill(c,col,w);
  }
  // 곡선 도안을 칠한다.
  function path(c,d,col,w=0) {
    const p=new Path2D(d);
    if(w){c.lineJoin=c.lineCap='round'; c.strokeStyle=INK; c.lineWidth=2*w; c.stroke(p);}
    c.fillStyle=col; c.fill(p);
  }
  // 같은 색 가루 구름은 병사 수와 무관하게 두 겹으로 모아 칠한다.
  function clouds(c,list,col,shade,K) {
    const lobes=[[-34,6,12],[-21,-3,17],[-3,-10,20],[15,2,18],[31,7,10],[-9,7,16]];
    for(const h of [0,1]){
      c.beginPath();
      for(const [x,y,s] of list)for(const [u,v,r] of lobes){
        const q=s*r*(1-h*.2),a=x+s*(u-h*2),b=y+s*(v-h*3);
        c.moveTo(a+q,b); c.arc(a,b,q,0,2*PI);
      }
      fill(c,h?col:shade,h?0:3*K);
    }
  }
  // 돌조각과 불꽃 양옆에 둥근 먼지를 그린다.
  function puff(c,x,y,s,col,shade,flip=1) {
    place(c,x,y,s*flip,0,s);
    clouds(c,[[0,0,1]],col,shade,1);
    c.restore();
  }
  // 네 갈래의 짧은 반짝임을 그린다.
  function spark(c,x,y,s,col=LEMON,a=.18) {
    place(c,x,y,s,a); shape(c,[[0,-15],[3,-4],[12,0],[3,4],[0,15],[-3,4],[-12,0],[-3,-4]],col,2.6); c.restore();
  }
  // 지면의 충격 고리를 납작하게 펼친다.
  function ring(c,x,y,rx,ry,k,col,K) {
    if(k<=0||k>=1)return;
    const s=.45+.7*out(k);
    c.save(); c.globalAlpha*=1-k*k;
    c.beginPath(); c.ellipse(x,y,rx*s,ry*s,0,0,2*PI);
    ink(c,8*K*(1-k)); ink(c,4*K*(1-k),col);
    c.restore();
  }
  // 성벽에서 튕긴 병사의 팔다리와 놀란 표정을 그린다.
  function bounced(c,x,y,s,a) {
    place(c,x,y,s,a);
    for(const f of [-1,1]){
      place(c,0,0,f,0,1);
      blob(c,[[1,13],[13,14],[23,28],[17,35],[6,28]],'#34509D',3);
      oval(c,19,29,7,9,INK,1,-.5);
      blob(c,[[9,4],[24,1],[35,-12],[40,-2],[22,15],[9,16]],'#377BDD',3);
      oval(c,35,-7,7,7,'#FFD59A',3);
      c.restore();
    }
    blob(c,[[-20,19],[-16,-7],[16,-7],[20,19]],'#2775DF',3);
    shape(c,[[-16,9],[16,9],[17,15],[-17,15]],INK,1);
    oval(c,0,12,4,4,GOLD);
    oval(c,0,-12,23,18,'#FFCF91',3);
    path(c,'M-25 -17 Q-23 -43 0 -43 Q23 -42 25 -17Z','#29335A',3);
    path(c,'M-20 -24 Q-15 -38 0 -39 L-9 -24Z','#697BA3');
    oval(c,0,-44,5,5,STEEL,2.4);
    blob(c,[[-28,-24],[0,-27],[28,-24],[27,-15],[0,-18],[-27,-15]],WHITE,2.5);
    for(const u of [-10,10]) oval(c,u,-11,2.8,4,INK);
    oval(c,0,-5,4,5,INK); oval(c,0,-3,2.7,2,'#FF7771');
    c.restore();
  }
  // 솟는 돌과 흙 조각에 밝은 단면을 더한다.
  function chip(c,x,y,r,a,col,hi) {
    place(c,x,y,r,a);
    shape(c,[[-1,-.35],[-.25,-1],[.85,-.6],[1,.5],[-.35,.85]],col,2.6/r);
    shape(c,[[-1,-.35],[-.25,-1],[.85,-.6],[.12,-.13]],hi,0); c.restore();
  }
  // 돌담의 아랫단을 넓게 벌리고 위로 갈수록 기울기를 완만하게 줄인다.
  function wall(c,x,y,K,rise,i) {
    const s=[.68,.87,1.05][i]*K;
    place(c,x,y,s,0,s*rise);
    c.transform(1,-.08,-.08,1,0,0);
    const rows=[0,54,101,162,210,252], cuts=[[-.32,.45],[.05],[-.45,.39],[-.18],[.28]];
    const faces=[[],[],[]], sides=[], shade=[], light=[];
    // 돌담 높이에 따른 반폭을 구한다.
    const width = h => 56+57*(1-h/252)**2;
    for(let j=0;j<5;j++){
      const a=rows[j],b=rows[j+1],A=width(a),B=width(b);
      const edges=[-1,...cuts[(j+2*i)%5],1];
      sides.push([[-A,-a],[-A-33,-a-19],[-B-33,-b-19],[-B,-b]]);
      for(let n=1;n<edges.length;n++){
        const l=edges[n-1],r=edges[n],u=l*A,v=r*A,p=l*B,q=r*B;
        const d=7+3*((n+i+j)%3),tilt=((n+j)%2?1:-1)*5;
        const f=[[u+6,-a],[u,-a-d],[p,-b+8],[p+d,-b],[q-7,-b],[q,-b+d],[v,-a-7],[v-7,-a]];
        if(n>1){f[1][1]+=tilt; f[2][0]-=tilt;}
        faces[(n+j*2+i)%3].push(f);
        shade.push([f[0],[u+3,-a-9],[v-d,-a-14],f[5],f[6],f[7]]);
        light.push([f[2],f[3],f[4],[q-4,-b+5],[p+d,-b+10],[u+4,-a-d]]);
      }
    }
    path(c,'M-113 0 L-56 -252 L56 -252 L66 -148 L85 -75 L113 0Z',INK);
    batch(c,sides,'#526381',3);
    for(let j=0;j<3;j++)batch(c,faces[j],['#93A6BF','#A9BCD2','#8598B0'][j],3);
    batch(c,shade,'#596D8E',0); batch(c,light,'#DCEAF6',0);
    c.beginPath();
    for(let j=1;j<5;j++){
      const h=rows[j],x=-width(h);
      c.moveTo(x,-h); c.lineTo(x-33,-h-19);
    }
    ink(c,3);
    const seam=cuts[(4+2*i)%5][0]*56;
    batch(c,[[[-56,-252],[-89,-271],[seam-33,-271],[seam,-252]],
      [[seam,-252],[seam-33,-271],[23,-271],[56,-252]]],STEEL,3);
    path(c,'M-63 -101 L-43 -79 L-48 -76 L-32 -60 L-57 -77 L-51 -80Z M28 -210 L13 -194 L21 -192 L9 -181 L28 -194 L21 -196Z',INK);
    c.restore();
  }
  // 파열선이 뒤쪽 줄부터 앞쪽 줄까지 뻗고 충격 때 폭이 넓어진다.
  function fissure(c,w,e,t,age,K) {
    const k=out(seg(t,0,.6))*out(seg(age,-1.22,-.18)),h=out(seg(age,-.09,.05));
    if(!k)return;
    const L=[],R=[],Y=e.yB-e.yA;
    for(let j=0;j<=10;j++){
      const q=j/10*k,x=mix(w.xA,w.xB,q)+sin(j*4)*w.half*.36*k,y=e.yA+Y*q;
      const d=(j===0||j===10?0:w.half*(.08+.45*h)*(j%2?.55:1))*k;
      L.push([x-d,y]); R.push([x+d,y]);
    }
    c.save(); c.globalAlpha*=k;
    shape(c,L.concat(R.reverse()),age<0?GOLD:LEMON,(2+3*h)*K);
    if(h){
      place(c,w.xB,e.yB-22*K,K*h);
      path(c,'M-5 -22 L-41 6 L-30 11 L-82 41 L-13 11 L-24 6 L6 -4 L37 23 L31 9 L65 12 L19 -7Z',GOLD,3);
      c.restore();
    }
    c.restore();
  }
  // 충돌 지점 양옆에 먼지와 돌 파편이 튀었다가 가라앉는다.
  function rubble(c,x,y,K,age,i) {
    const u=cl(age/.7),k=out(cl(age/.09))*(1-u**3);
    if(k<=0)return;
    c.save(); c.globalAlpha*=1-u**3;
    for(const f of [-1,1]){
      puff(c,x+f*K*(26+62*out(u)),y+K*(10-20*u),K*k*(.77+.13*i),'#FFF0BF','#D49551',f);
      for(let n=0;n<3;n++){
        const X=x+f*K*(20+(68+17*n)*u);
        const Y=y+K*(n*13-(133-27*n+22*i)*4*u*(1-u));
        chip(c,X,Y,(11-2*n)*K*k,f*(u*5+n),n===1?WOOD:IRON,n===1?'#FFC373':STEEL);
      }
    }
    c.restore();
  }
  const katoD={
    dur:3,
    // 세 줄에 예고 균열을 그리고 각 타격 시각부터 돌담을 세운다.
    under(c,t,e){
      if(t<=0||t>=3)return;
      const K=scale(e),fade=smooth(seg(t,3,2.65));
      c.save(); c.globalAlpha*=fade;
      for(let i=0;i<3;i++)fissure(c,e.walls[i],e,t,t-e.at[i],K);
      for(let i=0;i<3;i++){
        const w=e.walls[i],age=t-e.at[i];
        if(age<=-.035)continue;
        const fall=smooth(seg(t,2.73+i*.12,2.18+i*.12));
        const rise=(out(cl((age+.035)/.215))+.12*recoil(age-.09,e.calm))*fall;
        if(rise<=0)continue;
        const y=mix(e.yA,e.yB,.63+.065*i);
        const x=cl(w.x-(56-18*i)*K,60,900-95*K);
        wall(c,x,y,K,rise,i);
        ring(c,w.x,y,w.half*2.2,e.TZ*1.7,age/.42,LEMON,K);
      }
      c.restore();
    },
    // 타격을 받은 줄에서만 병사와 돌 부스러기를 튕긴다.
    over(c,t,e){
      const K=scale(e);
      for(let i=0;i<3;i++){
        const w=e.walls[i],age=t-e.at[i],u=age/.68;
        if(u<=0||u>=1.1)continue;
        const y=mix(e.yA,e.yB,.63+.065*i);
        rubble(c,w.x,y,K,age,i);
        if(i===0||u>=1)continue;
        let target;
        for(const m of e.men){
          if(Math.abs(m.x-mix(w.xA,w.xB,seg(m.y,e.yA,e.yB)))<=w.half){target=m;break;}
        }
        if(!target)continue;
        const k=out(cl(u*5))*smooth(seg(u,1,.67)),s=K*(.7+i*.11);
        const x=cl(target.x+65*K*u,60,900),Y=mix(target.y,y,u);
        const h=min(Y-68*s,(253+33*i)*K);
        place(c,x,Y-4*u*(1-u)*h,s*k);
        if(u<.5)batch(c,[[[-22,31],[-35,95],[-14,40]],[[1,36],[-9,75],[9,36]]],LEMON,2.3);
        bounced(c,0,0,1,(i===1?-1:1)*(.24+u*(e.calm ? .52 : 1.3)));
        spark(c,-48,-18,.79,GOLD); spark(c,44,-38,.61,LEMON);
        c.restore();
      }
    }
  };
  // 둥근 모서리가 있는 나무판을 칠한다.
  function board(c,x,y,w,h,col,r=4,lw=3) {
    c.beginPath(); c.roundRect(x,y,w,h,r); fill(c,col,lw);
  }
  // 검거나 갈색인 둥근 환약에 작은 윤기를 더한다.
  function pellet(c,x,y,r,dark) {
    oval(c,x,y,r,r,dark?'#312538':'#914622',2.5);
    oval(c,x-r*.26,y-r*.34,r*.39,r*.25,dark?'#A29AB1':'#FFD395',0,-.5);
  }
  // 약초 잎과 말린 줄기를 다발로 묶는다.
  function herb(c,x,y,s,a) {
    place(c,x,y,s,a);
    path(c,'M-5 3 L-10 28 L-4 30 L0 19 L4 28 L10 26 L6 2Z','#D29239',2.6);
    path(c,'M-1 10 Q-22 3 -24 -20 Q-7 -20 -1 -7 Q-11 -27 4 -34 Q18 -23 8 -6 Q13 -15 26 -14 Q21 5 3 11Z','#769337',3);
    path(c,'M-1 4 L-20 -16 L-4 -8 L4 -30 L4 -3 L22 -12 L5 6Z','#D7D65D');
    board(c,-9,5,18,6,GOLD,2,2);
    c.restore();
  }
  // 누런 한지의 접힌 모서리와 자주색 매듭을 그린다.
  function packet(c,x,y,s,a) {
    place(c,x,y,s,a);
    shape(c,[[-25,-27],[20,-30],[27,22],[20,28],[-25,26]],'#E7B96B',3);
    shape(c,[[-25,-27],[20,-30],[19,14],[-25,26]],'#FFF3CB',0);
    shape(c,[[-26,-27],[21,-30],[24,-19],[-2,-5],[-25,-17]],'#FFFBE9',2);
    path(c,'M-26 0 L24 -4 L24 4 L-25 8Z','#9A4FC0',2);
    path(c,'M1 1 Q-24 -16 -13 -2 L1 2 Q21 -14 15 0 L2 3 L13 14 L5 12 L0 5 L-6 17 L-13 14Z','#CE8AF0',2);
    c.restore();
  }
  // 같은 색 서랍판과 고리를 묶어 칠한다.
  function fronts(c,list) {
    for(const [x,y,w,h,col,lw] of [[-34,-23,68,46,'#9F4525',3],[-33,-22,65,36,'#DB7231',0],[-31,-21,61,5,'#FFBF64',0],[-14,-11,28,14,'#FFD35B',2]]){
      c.beginPath();
      for(const [u,v] of list)c.roundRect(u+x,v+y,w,h,4);
      fill(c,col,lw);
    }
    c.beginPath();
    for(const [u,v] of list){
      c.moveTo(u+10,v+4); c.arc(u,v+4,10,0,2*PI);
    }
    ink(c,9); ink(c,4,GOLD);
    c.beginPath();
    for(const [u,v] of list){c.moveTo(u+5,v-5);c.arc(u,v-5,5,0,2*PI);}
    fill(c,LEMON,1.8);
  }
  // 서랍을 당긴 거리만큼 안쪽 면과 환약이 보인다.
  function drawer(c,x,y,s,a,k) {
    place(c,x,y,s,a);
    if(k>0){
      place(c,-34,-23,k);
      shape(c,[[-55,-31],[10,-31],[68,0],[0,0]],'#FFBF64',3);
      shape(c,[[-42,-26],[7,-26],[49,-3],[2,-3]],'#52273B',2);
      shape(c,[[-55,-31],[0,0],[0,44],[-55,11]],'#984628',3);
      shape(c,[[-54,-30],[0,0],[0,8],[-54,-23]],'#F69340',0);
      pellet(c,-17,-17,9,true); pellet(c,1,-11,11,false);
      c.restore();
    }
    fronts(c,[[0,0]]); c.restore();
  }
  // 약장 몸체의 모서리를 감싸고 움직이지 않는 서랍을 채운다.
  function cabinet(c) {
    shape(c,[[-168,-251],[-126,-232],[-126,0],[-168,-24]],'#753B2B',4);
    shape(c,[[-168,-251],[86,-251],[126,-232],[-126,-232]],'#FFB447',3);
    board(c,-129,-232,258,229,'#683529',5,4);
    board(c,-119,-221,238,205,'#3C2636',2,3);
    for(const y of [-168,-117,-66])board(c,-118,y-3,236,6,WOOD,1,1.5);
    for(const x of [-39,39])board(c,x-3,-219,6,202,'#C0602F',1,1.5);
    const fixed=[];
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      if(i===2&&j!==3)continue;
      fixed.push([(i-1)*77,-194+j*51]);
    }
    fronts(c,fixed);
    for(const y of [-233,-9]){
      shape(c,[[-178,y-19],[-137,y],[-137,y+13],[-178,y-6]],WOOD,3);
      board(c,-138,y,276,14,'#E88335',3,3);
      board(c,-134,y+1,268,4,'#FFD173',2,0);
      for(const x of [-131,111]){
        board(c,x,y===-233?y:y-13,21,27,GOLD,3,2.5);
        oval(c,x+10,y===-233?y+13:y+1,4,4,LEMON,1.8);
      }
    }
  }
  // 재채기에 말려 올라가는 바람의 양 끝을 가늘게 그린다.
  function sneeze(c,x,y,s,a) {
    place(c,x,y,s,a);
    path(c,'M-72 7 C-24 8 44 11 40 -13 C38 -28 21 -26 22 -14 Q23 -6 31 -12 C28 1 11 -4 13 -19 C16 -44 55 -38 53 -12 C50 20 -17 22 -72 7Z',SKY,2.5);
    path(c,'M-55 10 Q29 18 43 -8 Q38 20 -55 10Z',WHITE); c.restore();
  }
  // 약장이 솟은 뒤 서랍을 뽑을 때마다 살짝 뒤로 기울인다.
  function cabinetPose(e,t,K) {
    const x=cl(e.goal.x-149*K,max(60,e.x0+120*K),min(900,e.x1-337*K));
    const y=cl(e.goal.y-29*K,max(304*K,e.yA+43*K),e.yB-35*K);
    const k=out(seg(t,.09,.59))*(1+.1*recoil(t-.35,e.calm))*smooth(seg(t,3.2,2.85));
    let a=-.09;
    for(const hit of e.at)a-=.066*recoil(t-hit+.39,e.calm);
    return {x,y,s:K*k,a};
  }
  // 서랍을 위에서부터 차례로 뽑고 잠깐 띄운 뒤 같은 순서로 밀어 넣는다.
  function drawerPose(t,hit,i) {
    const age=t-hit,go=out(seg(age,-.42,-.09)),back=smooth(seg(t,2.5+i*.14,2.09+i*.14)),k=go*back;
    const x=77+[115,211,139][i]*k,y=-194+51*i+[9,22,40][i]*k-11*sin(k*PI)+6*k*sin(age*7);
    return {x,y,s:1+.12*k,a:k*[-.17,.36,.45][i],k};
  }
  // 포물선을 따라 약재를 던진 뒤 한 번 튕겨 바닥에 흩어지게 한다.
  function scatter(c,t,e,p,K,i) {
    const hit=e.at[i],age=t-hit;
    if(age<=-.32||age>=.46)return;
    const start=drawerPose(hit-.28,hit,i);
    const x0=p.x+K*(start.x-40+start.y*.09),y0=p.y+K*(start.y-35-start.x*.09);
    const u=seg(age,-.32,0),b=cl(age/.46),k=out(seg(u,0,.27))*smooth(seg(b,1,.36));
    for(let j=0;j<5;j++){
      const m=e.men.length?e.men[(i*3+j)%e.men.length]:e.goal;
      const x=mix(x0,m.x,u)+K*((j-2)*19*sin(PI*u)+b*(41+j*8));
      const lift=min((63+18*j)*K,max(0,y0-37*K));
      const y=mix(y0,m.y-18*K,u)-lift*4*u*(1-u)-K*(38+j*9)*4*b*(1-b)+b*K*31;
      const a=(j%2?-1:1)*(u+b)*2.7+i;
      place(c,x,y,K*k);
      if(j===0)packet(c,0,0,.97,a);
      else if(j===3)herb(c,0,0,.96,a);
      else pellet(c,0,0,j===1?13:9,j===2);
      c.restore();
    }
  }
  // 세 번의 타격에 맞춰 각 병사의 발밑에서 가루가 터지고 바람이 감긴다.
  function powder(c,e,t,K,i) {
    const age=t-e.at[i],len=i===2?1.2:.4;
    if(age<0||age>=len)return;
    const u=age/len,k=(.55+.45*out(cl(age/.1)))*smooth(seg(u,1,.43));
    const n=e.men.length,list=[],wind=[];
    c.save(); c.globalAlpha*=1-u**3;
    for(let j=0;j<=n;j++){
      const m=j===n?e.goal:e.men[j];
      if(m.dead)continue;
      const x=m.x+K*(j%2?-1:1)*(6+u*28),y=m.y-K*(6+u*(i===2?67:35));
      list.push([x,y,K*k*(.51+.1*((i+j)%3))]);
      if(j%5===0||j===n)wind.push([x+16*K*u,y-21*K,K*k*.64,-.24+.16*sin(j+i)]);
    }
    clouds(c,list,'#FAEDFF','#CC98EF',K*k*.58);
    for(const q of wind)sneeze(c,...q);
    c.restore();
  }
  const koniD={
    dur:3.2,
    // 약장 뒤에 그림자를 놓고 뽑힌 서랍 뒤로 가루를 흘린다.
    under(c,t,e){
      if(t<=0||t>=3.2)return;
      const K=scale(e),p=cabinetPose(e,t,K);
      const shadow=out(cl(t/.28))*smooth(seg(t,3.2,2.85));
      oval(c,p.x,p.y,163*K*shadow,1.25*e.TZ*shadow,'#251C4377');
      if(!p.s)return;
      place(c,p.x,p.y,p.s,p.a); cabinet(c);
      for(let i=0;i<3;i++){
        const d=drawerPose(t,e.at[i],i),u=seg(t,e.at[i]-.35,e.at[i]+.96);
        if(u>0&&u<1){
          const k=sin(PI*u)**.7;
          clouds(c,[[d.x+16+43*u,d.y+42+56*u,1.39*k],[d.x+62*u,d.y+74+61*u,1.15*k]],'#FAEBFF','#CE97F8',k);
        }
        if(d.k>0){
          place(c,77,-194+i*51,d.k);
          batch(c,[[[-22,9],[94,-16],[97,-7]],[[9,14],[84,5],[94,14]]],LEMON,2); c.restore();
        }
        drawer(c,d.x,d.y,d.s,d.a,d.k);
      }
      c.restore();
    },
    // 서랍마다 환약과 종이 약봉지, 말린 약초를 쏟는다.
    over(c,t,e) {
      const K=scale(e),p=cabinetPose(e,t,K);
      for(let i=0;i<3;i++){
        powder(c,e,t,K,i);
        scatter(c,t,e,p,K,i);
      }
    }
  };
  // 굽은 줄기와 넓게 펼쳐진 잎, 야자 열매를 그린다.
  function palm(c,x,y,s,a) {
    place(c,x,y,s,a);
    path(c,'M-10 0 Q-6 -56 -37 -104 L-25 -105 Q10 -70 12 0Z',WOOD,3.5);
    path(c,'M-9 -1 Q-6 -53 -33 -98 Q-2 -61 0 0Z','#FFA946');
    batch(c,[[[-5,-21],[8,-27],[9,-21]],[[-12,-45],[1,-52],[3,-47]],[[-23,-72],[-12,-79],[-10,-74]]],WOOD2,1);
    for(const [a,f,s] of [[-.77,1,.84],[-.44,-1,.87],[.18,1,1.1],[.34,-1,1],[.91,1,.8]]){
      place(c,-31,-102,s*f,a*f,s);
      path(c,'M0 0 Q31 -48 72 4 L51 -1 L46 -10 L45 0 L29 -1 L24 -9 L23 1Z','#159454',3.2);
      path(c,'M0 0 Q31 -48 72 4 Q35 -19 0 0Z','#91DF36');
      c.restore();
    }
    oval(c,-39,-99,10,9,WOOD,2.5); oval(c,-23,-96,9,10,'#DE7930',2.5);
    oval(c,-26,-100,4,3,LEMON); c.restore();
  }
  // 돌섬의 물가와 화산 사면을 그리고 분화구에서 흘러내린 용암을 얹는다.
  function island(c,t,e,p) {
    place(c,p.x,p.y,p.s,0,p.sy);
    oval(c,0,2,166,35,SEA,4); oval(c,-3,-1,154,30,SKY);
    oval(c,0,-6,147,29,'#FFF9D8',3); oval(c,0,-11,136,22,'#F5BA51');
    for(const f of [-1,1]){
      place(c,142*f,0,f,0,1);
      path(c,'M-8 11 Q15 -3 5 -32 Q20 -25 20 -13 Q37 -31 40 -21 Q36 2 -8 11Z',SEA,2.6);
      path(c,'M-4 8 Q29 -6 37 -19 Q32 -1 -4 8Z',WHITE);
      oval(c,30,-39,5,8,SKY,2.3,.6); c.restore();
    }
    palm(c,-95,-16,1.04,-.1-.24*recoil(t-1,e.calm));
    path(c,'M-121 -25 L-85 -68 L-63 -117 L-45 -141 L42 -141 L71 -88 L85 -73 L96 -52 L132 -23 Q15 24 -121 -25Z','#53415D',4);
    path(c,'M-121 -25 L-85 -68 L-63 -117 L-45 -141 L-4 -122 L-43 -14 L-80 -13Z','#956071');
    path(c,'M-93 -39 L-59 -96 L-77 -46Z M-56 -20 L-25 -82 L-36 -29Z','#D68B6C');
    path(c,'M-13 -7 L17 -87 L8 -38 L28 -52 L34 -20 L52 -62 L72 -34 L66 -70 L112 -18 Q40 -1 -13 -7Z','#332F50');
    path(c,'M-50 -142 Q-25 -157 45 -141 L71 -89 Q76 -67 63 -70 C50 -72 56 -108 39 -108 Q29 -107 31 -90 C36 -66 19 -61 17 -80 C14 -92 22 -117 5 -114 C-13 -111 -12 -57 -33 -52 Q-51 -49 -43 -68 L-27 -108 Q-34 -124 -48 -93 Q-76 -58 -69 -91Z','#FF4925',3.5);
    path(c,'M-50 -142 L44 -141 L62 -93 Q34 -137 21 -108 Q3 -139 -14 -102 L-35 -63 Q-17 -130 -39 -118 L-61 -94Z','#FFB119');
    oval(c,-2,-140,49,13,FIRE,3); oval(c,-2,-142,43,9,LEMON);
    path(c,'M-38 -132 Q-31 -137 -24 -131 L-30 -129Z M-45 -112 Q-57 -92 -58 -96Z M34 -126 Q47 -123 51 -110Z M-31 -80 L-22 -98 L-30 -72Z',LEMON);
    for(const [x,y,r] of [[-118,-17,14],[-98,-12,9],[88,-15,16],[111,-18,11]])chip(c,x,y,r,.35,'#5D587A','#A897AB');
    c.restore();
  }
  // 두 겹의 용암 기둥을 터뜨리고 옆으로 튀는 물방울을 그린다.
  function eruption(c,t,e,p) {
    const k=out(seg(t,.982,1.16))*smooth(seg(t,2.37,1.8));
    if(!k)return;
    const q=e.calm?1:1+.06*sin((t-1)*18);
    place(c,p.x,p.y-140*p.sy,p.s*k,0,p.s*k*q*.91);
    path(c,'M-34 0 Q-33 -39 -82 -62 C-116 -81 -94 -112 -71 -91 Q-39 -53 -43 -85 C-65 -161 -18 -159 -16 -118 Q-12 -64 6 -105 C29 -163 71 -129 42 -98 Q21 -63 62 -79 C110 -99 108 -60 73 -54 Q36 -47 31 0 Q-4 13 -34 0Z','#FF5021',4);
    path(c,'M-30 0 Q-30 -39 -75 -69 Q-20 -40 -31 -98 Q-13 -51 8 -84 L35 -112 Q5 -47 71 -69 Q23 -44 26 0Z','#FFB300');
    path(c,'M-20 1 Q-19 -33 -43 -47 Q-9 -30 -12 -73 Q2 -38 16 -61 L10 -34 L39 -46 Q16 -24 18 1Z','#FFF485');
    path(c,'M-6 1 L-3 -31 L6 -17 L10 -1Z',WHITE);
    path(c,'M-37 -129 Q-34 -143 -26 -134 L-25 -123Z M16 -108 Q25 -132 38 -120 L29 -119Z M-85 -85 Q-80 -92 -69 -76Z M57 -68 Q85 -84 86 -71Z','#FFA42C');
    for(const [x,y,r,a] of [[-104,-118,9,-.53],[-62,-137,6,-.35],[-122,-80,5,-1],[4,-143,7,.4],[75,-119,8,1],[101,-48,5,.7]]){
      oval(c,x,y,r,r*1.5,FIRE,2.7,a); oval(c,x-2,y-2,r*.5,r*.7,LEMON);
    }
    c.restore();
  }
  // 섬이 솟고 분화 직전에 납작해졌다가 튀어 오른다.
  function islandPose(t,e,K) {
    const x=cl(e.goal.x-187*K,max(60,e.x0+110*K),min(900,e.x1-190*K));
    const y=cl(e.goal.y-22*K,max(316*K,e.yA+46*K),e.yB-34*K);
    const rise=out(seg(t,.15,.68)),sink=smooth(seg(t,3.2,2.85));
    const press=sin(PI*seg(t,.72,1))*.12-.18*recoil(t-1,e.calm);
    const s=rise*sink*K;
    return {x,y,s:s*(1+press*.46),sy:s*(1-press+.13*recoil(t-.43,e.calm))};
  }
  // 포물선의 접선에 맞춰 불덩이를 돌리고 꼬리를 가늘게 뺀다.
  function comet(c,p,spot,K,i,u) {
    const x0=p.x,y0=p.y-146*K,dx=spot.x-x0,dy=spot.y-y0;
    const h=min((127+38*(i%3))*K,y0-45*K+dy*.34);
    const radius=i===0?26:16+3*(i%3),r=K*radius*out(cl(u*3));
    const start=max(0,u-.59),L=[],R=[];
    // 궤적에 직각인 방향으로 띠의 폭을 잰다.
    for(let j=0;j<=14;j++){
      const a=mix(start,u,j/14),X=x0+dx*a,Y=y0+dy*a-4*h*a*(1-a);
      const vy=dy-4*h*(1-2*a),d=Math.hypot(dx,vy)||1,w=r*(j/14)**.85;
      L.push([X,Y,vy/d*w,-dx/d*w]);
    }
    for(const [size,col,lw] of [[1,'#F94422',2.9],[.64,'#FFAA13',0],[.27,'#FFF27B',0]]){
      R.length=0;
      for(const [x,y,a,b] of L)R.push([x+a*size,y+b*size]);
      for(let j=L.length-1;j>=0;j--){const [x,y,a,b]=L[j]; R.push([x-a*size,y-b*size]);}
      shape(c,R,col,lw*K*out(cl(u*4)));
    }
    const [x,y]=L[L.length-1],angle=Math.atan2(-dx,dy-4*h*(1-2*u));
    place(c,x,y,r,angle);
    path(c,'M-1 0 L-1.16 -1.45 L-.56 -.91 L-.41 -2.1 L.44 -1.02 L.62 -1.45 Q1.5 .1 .66 .76 Q-.54 1.57 -1 0Z','#FF5F15',3.3/radius);
    path(c,'M-.65 .24 L-.83 -.79 L-.22 -.36 L-.12 -1.27 Q1.4 .3 .12 .86 Q-.53 .88 -.65 .24Z','#FFDC23');
    path(c,'M-.46 .21 L-.1 -.65 Q.78 .04 .25 .57 Q-.35 .86 -.46 .21Z','#FFFFB3');
    c.restore();
  }
  // 착탄 자리에 용암과 흙먼지가 퍼지고 불씨가 떨어진다.
  function impact(c,m,K,age,i) {
    if(age<0||age>=.76)return;
    const u=age/.76,k=(.7+.36*out(cl(age/.07)))*smooth(seg(u,1,.27)),s=K*(i===0?1.12:.88);
    place(c,m.x,m.y,s*k);
    c.globalAlpha*=1-u**3;
    oval(c,0,0,46,12,FIRE,3);
    path(c,'M-32 1 L-50 -36 L-23 -22 L-28 -65 L-6 -29 L15 -49 L14 -21 L43 -31 L32 2Z','#FF8718',3.2);
    path(c,'M-23 1 L-31 -21 L-12 -12 L-19 -39 L-1 -17 L9 -30 L8 -11 L27 -19 L22 2Z','#FFF584');
    puff(c,-34,3,.45,'#FFF2D8','#E4A77D');puff(c,32,2,.49,'#FFF2D8','#E4A77D'); c.restore();
    for(const f of [-1,1]){
      const b=cl(age/.5);
      if(b<1)chip(c,m.x+f*s*(24+44*b),m.y-s*4*b*(1-b)*(64+f*18),s*7*(1-b),f*b*5,FIRE,LEMON);
    }
  }
  const ukiD={
    dur:3.2,
    // 물결에 이어 섬이 솟고 1초에 분화한다. 착탄 직전에 바닥에 고리를 그린다.
    under(c,t,e) {
      if(t<=0||t>=3.2)return;
      const K=scale(e),p=islandPose(t,e,K);
      ring(c,p.x,p.y,181*K,2.1*e.TZ,t/.71,SKY,K);
      if(p.s){island(c,t,e,p); eruption(c,t,e,p);}
      for(let i=0;i<e.spots.length;i++){
        const m=e.spots[i],age=t-(e.hit+i*e.gap);
        ring(c,m.x,m.y,m.rx,m.ry,(age+.27)/.27,GOLD,K);
        ring(c,m.x,m.y,m.rx,m.ry,age/.32,LEMON,K);
      }
    },
    // 첫 불덩이는 분화와 동시에 출발하고 여덟 발 모두 각자의 피해 시각에 맞춰 터진다.
    over(c,t,e) {
      if(t<=1||t>=3.2)return;
      const K=scale(e),p=islandPose(t,e,K);
      for(let i=0;i<e.spots.length;i++){
        const age=t-(e.hit+i*e.gap),u=1+age/(e.hit-1);
        if(u>0&&u<1)comet(c,p,e.spots[i],K,i,u);
        else if(age>=0)impact(c,e.spots[i],K,age,i);
      }
    }
  };
  return {katoD,koniD,ukiD};
})();
