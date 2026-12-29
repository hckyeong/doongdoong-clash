// 일본 수군의 맞대결 필살기. 와키자카는 미역을 감고 도도는 떡메를 세 번 치며 구키는 무쇠 고래를 부른다.
// 규칙에서 넘긴 타격 시각과 자리로 매 장면을 계산한다. 수면과 예고는 배 뒤에, 감긴 줄기와 충격은 배 앞에 그린다.
// 시안의 한 칸은 24.9다. 그림은 칸 너비에 맞춰 바꾸고 바닥의 물결에는 실제 세로 간격을 쓴다.
const FXJD1 = (() => {
  const INK = '#1A2140', SKY = '#8CEAF4', SEA = '#2CC0F2', FOAM = '#E9FBFF', WHITE = '#FFFFFF',
    GOLD = '#FFC42E', AMBER = '#D98A1C', LEMON = '#FFF0A0', WOOD = '#A9652F', WOOD2 = '#6E3F20', WOOD3 = '#DDA05E',
    LEAF = '#1E9E57', LEAF2 = '#0F6B45', LEAF3 = '#7FDB6A';
  // 구간 안의 진행률을 구한다.
  const seg = (t,a,b) => Math.max(0,Math.min(1,(t-a)/(b-a)));
  // 시작은 빠르고 끝은 느린 곡선을 만든다.
  const out = u => 1-(1-u)**3;
  // 외곽선을 둥글게 잇는다.
  function ink(c,w,col=INK,p) {
    c.lineJoin=c.lineCap='round'; c.lineWidth=w; c.strokeStyle=col;
    if(p) c.stroke(p); else c.stroke();
  }
  // 닫힌 곡선을 외곽선 안쪽까지 채운다.
  function paint(c,d,col,w=0) {
    const p=new Path2D(d);
    if(w) ink(c,w*2,INK,p);
    c.fillStyle=col; c.fill(p);
  }
  // 열린 곡선으로 표정과 재질을 그린다.
  function line(c,d,w,col=INK) { ink(c,w,col,new Path2D(d)); }
  // 타원을 원하는 각도로 기울여 그린다.
  function oval(c,x,y,rx,ry,col,w=0,a=0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,a,0,Math.PI*2);
    if(w) ink(c,w*2); c.fillStyle=col; c.fill();
  }
  // 소품의 위치와 크기, 방향을 지정한다.
  function at(c,x,y,sx,sy,a,draw) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(sx,sy); draw(c); c.restore();
  }
  // 반짝이는 네 갈래 별을 그린다.
  function glint(c,x,y,r,col=LEMON) {
    c.save(); c.translate(x,y); c.scale(r/10,r/10);
    paint(c,'M0 -14 Q2 -2 10 0 Q2 2 0 14 Q-2 2 -10 0 Q-2 -2 0 -14Z',col,2); c.restore();
  }
  // 물방울에 흰 반사광을 올린다.
  function drops(c,list) {
    for(const [x,y,r,a=0] of list) {
      oval(c,x,y,r,r*1.35,SKY,2.4,a); oval(c,x-1,y-r*.46,r*.52,r*.48,WHITE);
    }
  }
  // 바다에서 바깥쪽으로 휘어져 솟는 물기둥을 그린다.
  function splash(c) {
    paint(c,'M0 0 Q-5 -42 -49 -78 C-73 -95 -54 -116 -33 -94 Q-2 -62 4 -35 Q9 -75 -14 -125 C-26 -152 2 -159 12 -136 Q31 -99 24 -47 Q30 -66 41 -80 C55 -95 69 -80 56 -62 Q38 -33 45 -3 Q18 12 0 0Z',SEA,3.6);
    paint(c,'M4 -7 Q1 -53 -50 -87 Q-61 -111 -36 -94 Q-6 -68 11 -24 Q21 -76 -13 -130 Q-17 -153 1 -141 Q27 -98 17 -12 Q34 -69 50 -81 Q65 -77 47 -60 Q26 -27 30 -8Z',SKY);
    line(c,'M-48 -96 Q-35 -93 -23 -75 M-8 -137 Q2 -128 7 -105 M47 -74 L41 -66',6,WHITE);
    drops(c,[[-77,-119,7,-.6],[-20,-168,6,-.4]]);
    foam(c);
  }
  // 물결 아래를 둥근 거품으로 마무리한다.
  function foam(c) {
    paint(c,'M-48 6 Q-57 -6 -39 -8 C-40 -29 -16 -29 -11 -15 Q4 -39 22 -20 Q42 -35 49 -11 Q68 -13 63 5 Q24 22 -48 6Z',SKY,3);
    paint(c,'M-45 1 Q-45 -5 -34 -5 Q-34 -27 -11 -12 Q3 -34 20 -15 Q40 -29 44 -6 Q62 -10 57 2 Q41 -4 28 4 Q1 -6 -12 4Z',WHITE);
  }
  const {min,max,sin,cos,PI}=Math;
  // 두 자리를 부드럽게 잇는다.
  const mix=(a,b,k)=>a+(b-a)*k;
  // 출발과 도착에서 속도를 낮춘다.
  const ease=k=>k*k*(3-2*k);
  // 끝에서 살짝 넘쳤다가 되돌아온다.
  const pop=k=>1+(k-1)**2*(2.4*k-1);
  // 시안의 한 칸을 실제 화면의 한 칸으로 환산한다.
  const scale=e=>e.WX/24.9;
  // 주인공 양쪽에 필요한 여백을 남긴다.
  const fit=(x,left,right)=>max(60+left,min(900-right,x));
  // 첫 장과 마지막 장의 투명도를 맞춘다.
  function fade(c,t,dur) {
    const a=seg(t,0,.16)*(1-ease(seg(t,dur-.35,dur)));
    c.globalAlpha*=a;
    return a>0;
  }
  // 수면을 따라 퍼지며 얇아지는 타원형 물결이다.
  function wave(c,p,k,u,col=FOAM) {
    if(u<0 || u>=1) return;
    const r=.28+.95*out(u), w=(1-u)*k;
    c.beginPath(); c.ellipse(p.x,p.y,p.rx*r,p.ry*r,0,0,2*PI);
    ink(c,9*w); ink(c,5*w,col);
  }
  // 물기둥이 치솟은 뒤 휘어져 거품으로 내려앉는다.
  function jet(c,x,y,s,u,lean=0) {
    if(u<=0 || u>=1) return;
    const h=out(seg(u,0,.32))*(1-seg(u,.32,1)**2);
    at(c,x,y,s*(.55+.45*out(u)),Math.abs(s)*h,lean*u,splash);
  }
  // 충격 뒤 물방울이 포물선을 그리며 퍼진다.
  function spray(c,p,k,u,n) {
    if(u<0 || u>=1) return;
    for(let i=0;i<n;i++) {
      const d=i%2?1:-1, r=k*(4+i%4)*(1-u*u);
      const x=p.x+d*k*(21+u*(68+(i*43)%145)), y=p.y+k*(u*u*345-(275+(i*73)%250)*u);
      oval(c,x,y,r,1.34*r,SKY,2*k*(1-u*u),d*(.6-u)*1.5);
    }
  }

  // ─── 와키자카 · 미역 그물
  // 미역의 넓고 갈라진 잎과 휘어지는 가운데 줄기를 그린다.
  function kelp(c,brown=false) {
    const [lo,mid,hi,rib]=brown?['#704323','#A86C25','#E5A43F','#FFCF63']:['#075041',LEAF2,'#37BE61','#B8ED62'];
    const edge='M-16 0 C-5 -34 -73 -42 -75 -89 Q-75 -112 -47 -99 C-91 -135 -76 -184 -55 -166 Q-22 -131 -34 -170 C-41 -207 2 -246 13 -218 Q21 -192 32 -220 C51 -270 132 -262 140 -222 Q147 -191 114 -186 C92 -183 87 -199 103 -209 Q115 -218 93 -215 C63 -211 102 -164 68 -151 Q42 -145 45 -170 C31 -150 60 -116 33 -104 Q15 -96 9 -123 C-7 -98 46 -78 26 -58 Q12 -46 -4 -64 Q19 -27 15 0Z';
    paint(c,edge,lo,4.6);
    c.save(); c.clip(new Path2D(edge)); c.translate(-7,-10); paint(c,edge,mid); c.restore();
    paint(c,'M-65 -142 Q-77 -186 -54 -160 Q-33 -134 -21 -135 Q-46 -115 -65 -142 M-27 -178 Q-27 -207 -1 -222 Q10 -225 8 -210 Q11 -197 -27 -178 M35 -206 Q49 -258 106 -247 Q68 -243 50 -214Z M-64 -85 Q-64 -106 -38 -88 L-16 -67 Q-46 -61 -64 -85',hi);
    paint(c,'M-7 0 C-6 -50 -55 -72 -25 -136 C-6 -177 36 -169 54 -211 Q70 -242 106 -230 C54 -232 77 -202 19 -163 C-46 -117 -1 -63 5 -1Z',rib);
    line(c,'M-20 -132 Q-41 -136 -52 -150 M6 -160 Q17 -147 15 -130 M-22 -85 L-42 -90',3,rib);
    oval(c,111,-196,8,4,hi,0,-.2);
  }
  // 매달린 꽃게의 집게 한 쪽과 마디를 그린다.
  function pincer(c) {
    line(c,'M19 -2 Q39 -1 43 -28',15); line(c,'M19 -2 Q39 -1 43 -28',8,'#FF7329');
    paint(c,'M37 -18 C17 -23 24 -51 37 -52 L41 -38 L53 -58 C73 -43 61 -13 37 -18Z','#D83921',3.6);
    paint(c,'M28 -34 Q29 -46 36 -49 L40 -33 L54 -54 Q69 -30 35 -26Z','#FF7940');
    oval(c,53,-45,4,6,LEMON,0,.4);
  }
  // 놀라 두 눈을 동그랗게 뜬 꽃게를 그린다.
  function crab(c) {
    for(const d of [-1,1]) {
      at(c,0,0,d,1,0,pincer);
      c.save(); c.scale(d,1);
      const legs='M26 5 q23 -3 18 9 M20 10 q23 0 18 13 M14 15 q23 3 18 17';
      line(c,legs,10); line(c,legs,4.8,'#FF792C'); c.restore();
    }
    oval(c,0,0,34,24,'#D83921',4);
    oval(c,-1,-4,32,19,'#FF6636'); oval(c,0,10,22,10,'#FFA447');
    for(const d of [-1,1]) {
      oval(c,d*12,-17,12,15,WHITE,3); oval(c,d*10,-19,5,7,INK);
      oval(c,d*10-1,-22,2,2,WHITE); oval(c,d*21,1,6,3,'#FFBA68');
    }
    oval(c,0,6,5,6,INK); oval(c,0,9,3,2,'#FF8072');
  }
  // 미역에 꼬리가 걸린 금빛 물고기를 그린다.
  function fish(c) {
    paint(c,'M-20 0 Q-45 -24 -47 -9 L-44 1 Q-53 23 -22 9 L-2 17 Q18 33 14 12 L11 -11 Q7 -33 -10 -16Z','#F87822',3);
    oval(c,3,0,31,18,'#F68D18',3); oval(c,4,-3,27,14,GOLD);
    line(c,'M-11 -12 Q-16 -3 -11 9 M-2 -13 Q-8 -3 -4 5',5,'#E97321');
    oval(c,15,-5,10,10,WHITE,2.6); oval(c,17,-4,5,6,INK);
    oval(c,32,4,6,5,'#FF9873',2.5);
  }
  // 배를 두르는 띠에 물결무늬 가장자리와 잎맥을 넣는다.
  function tie(c) {
    paint(c,'M-106 -66 Q-88 -24 -57 -30 Q-37 -32 -27 -14 Q-14 0 14 -10 Q33 -16 45 -11 Q84 -5 107 -44 C108 -21 86 21 52 19 Q40 16 25 25 Q-6 39 -27 21 Q-34 15 -51 15 C-89 15 -111 -29 -106 -66Z','#095045',3.5);
    paint(c,'M-103 -55 Q-85 -24 -56 -29 Q-39 -30 -28 -13 Q-12 1 13 -9 Q31 -15 45 -10 Q81 -5 103 -35 Q74 10 46 6 Q19 7 -4 16 L-59 1 Q-96 -9 -103 -55Z',LEAF);
    line(c,'M-98 -39 Q-88 -16 -60 -14 Q-43 -15 -32 -3 Q-14 13 12 4 Q33 -1 51 1 Q74 5 94 -19',4,LEAF3);
  }
  // 잎이 바닷속에서 펴질 때 꽃게와 물고기도 같은 끝점에 매달려 흔들린다.
  function forest(c,t,e) {
    const g=e.goal, b=e.boss, d=t-e.hit, k=min(scale(e),g.y/324,1.19), sway=e.calm ? .18:1;
    const x=fit((g.x+b.x)/2+69*k,228*k,242*k), y=max(324*k,(g.y+b.y)*.5-32*k);
    const pool={x,y:g.y,rx:6*e.WX,ry:3*e.TZ};
    wave(c,pool,k,t/.84,SKY); wave(c,pool,k,(t-.32)/.78);
    wave(c,pool,k,d/.76); wave(c,pool,k,(d-.3)/1.1,SKY);
    const sink=1-ease(seg(d,1.35,2.1));
    if(sink<=0) return;
    c.save(); c.translate(x,y); c.scale(k,k);
    c.save(); c.beginPath(); c.rect(-320,-390,640,413); c.clip();
    for(const i of [1,2,0]) {
      const u=seg(t,.18+.08*i,e.hit-.14+.06*i), rise=pop(u);
      if(rise<=0) continue;
      const a=sway*(.045*sin(t*4+i*2)+.14*sin(max(0,d)*14)*Math.exp(-5*max(0,d)));
      c.save(); c.translate([-112,7,147][i],[0,-8,17][i]);
      c.translate(0,(1-sink)*330+(1-rise)*288);
      c.rotate(a+(1-u)*-.3); c.scale(.82+.18*rise,.87+.13*rise);
      if(i===0) {
        at(c,0,0,1.18,1.08,-.14,kelp);
        at(c,102,-193,1.02,1.02,-.24+sway*.16*sin(t*6),crab);
      } else if(i===1) {
        c.rotate(.22); c.scale(.93,.9); kelp(c,true);
      } else {
        at(c,0,0,-.91,.89,.16,kelp);
        at(c,-28,-186,.97,.97,1.12+sway*.21*sin(t*7),fish);
      }
      c.restore();
    }
    c.restore();
    const froth=seg(t,.19,.41)*seg(sink,0,.29);
    if(froth>0) for(const root of [-112,7,147]) at(c,root,22,.69*froth,.46*froth,0,foam);
    jet(c,-159,13,.83,(t-.36)/1.24,-.3);
    jet(c,178,24,-.69,(t-.57)/1.13,.2);
    const star=sin(PI*seg(t,.52,1.82));
    if(star>.01) { glint(c,-204,-128,10*star,FOAM); glint(c,70,-227,9*star,FOAM); }
    c.restore();
  }
  // 배마다 밑에서 줄기가 올라와 타격 때 조여지고 기절이 풀릴 때까지 남는다.
  function bind(c,t,e) {
    const k=min(scale(e),1.25), d=t-e.hit, g=e.goal;
    const hold=1-ease(seg(d,2.1,2.2)), bounce=max(0,d);
    for(let i=-1;i<e.men.length;i++) {
      const p=i<0?g:e.men[i], u=seg(d,-.34+.012*(i+1),0);
      const gone=i<0?e.goalAway:p.dead, size=gone?1-ease(seg(d,0,.27)):hold;
      if(u<=0 || size<=0) continue;
      const h=min(1.13*k,p.h/54)*(i<0 ? .62 : .46), twist=(e.calm ? .15:1)*(.04*sin(t*5+i)+.22*sin(bounce*21)*Math.exp(-6*bounce));
      at(c,p.x,p.y+k*13*(1-u)-h*11,h*(.4+.6*ease(u))*size,h*pop(u)*size,
        (i%2 ? .15 : -.18)+twist,tie);
    }
    const jetTime=(d+.12)/.9;
    if(e.men.length<11) jet(c,g.x+31*k,g.y+45*k,.6*k,jetTime,-.3);
    spray(c,g,k,d/.73,8);
    if(d>1.84) wave(c,{x:g.x,y:g.y,rx:e.WX*5,ry:e.TZ*2},k,(d-1.84)/.5,SKY);
  }

  // ─── 도도 · 달토끼 떡방아
  // 달 둘레에는 옅은 빛의 테두리와 별만 둔다.
  function moon(c) {
    oval(c,322,162,147,147,'rgba(255,219,83,.2)');
    oval(c,322,162,135,135,'rgba(255,235,144,.45)');
    oval(c,322,162,123,123,'#FFC951',4);
    oval(c,319,158,118,117,'#FFF293');
    line(c,'M216 138 Q229 69 300 54',7,'#FFFDE5');
    for(const [x,y,r] of [[231,181,13],[265,223,22],[241,205,6],[359,76,14],[385,89,6]]) {
      oval(c,x,y,r,r*.9,'#FFDC69'); oval(c,x-2,y+2,r*.86,r*.76,'#FFE881');
    }
    for(const p of [[171,127,10],[201,77,6],[184,217,15],[461,62,13],[482,103,6],[499,132,11]]) glint(c,...p);
  }
  const LILAC='#C2BFEB', PINK='#FF8DA2';
  // 쫑긋 세운 토끼 귀의 분홍빛 안쪽을 그린다.
  function ear(c) {
    paint(c,'M-15 5 C-20 -23 -33 -102 -3 -108 C25 -115 29 -47 14 6Z',LILAC,4.5);
    paint(c,'M-15 0 C-18 -23 -31 -100 -3 -108 C17 -108 23 -60 11 0Z',WHITE);
    oval(c,-2,-49,11,43,PINK); oval(c,0,-41,8,31,'#FFC0BE');
  }
  // 힘을 잔뜩 준 얼굴과 나부끼는 목수건을 그린다.
  function rabbit(c,bend) {
    oval(c,275,276,27,25,WHITE,4.5);
    oval(c,342,263,63,65,LILAC,5); oval(c,337,253,58,59,WHITE);
    oval(c,295,293,37,27,WHITE,4.5); oval(c,299,298,22,14,PINK);
    paint(c,'M344 211 Q293 166 235 183 L257 199 L229 211 Q267 222 317 215 L303 246 Q335 236 350 216Z','#ED4855',4);
    paint(c,'M247 185 Q294 174 336 209 L298 198Z','#FF9682');
    oval(c,370,215,53,20,'#DE3541',4,.18);
    line(c,'M336 214 Q360 228 405 224',6,'#FF7861');
    at(c,354,136,1.14,1.14,-1.04+bend,ear); at(c,400,122,1.03,.95,-.39+.8*bend,ear);
    paint(c,'M312 151 C322 86 448 83 463 151 C495 218 425 238 364 222 C307 215 291 181 312 151Z',LILAC,5);
    paint(c,'M312 151 C322 86 448 83 463 151 C482 208 429 224 367 211 Q300 199 312 151Z',WHITE);
    line(c,'M358 136 L381 154 M448 145 L431 156',7);
    oval(c,373,162,9,13,INK); oval(c,438,164,8,12,INK);
    oval(c,371,157,3,4,WHITE); oval(c,436,160,3,3,WHITE);
    oval(c,345,176,15,9,PINK); oval(c,453,180,10,7,PINK);
    paint(c,'M392 185 Q406 180 421 188 Q407 221 392 185Z','#FF7680',3);
    line(c,'M386 177 Q389 192 406 179 Q420 193 427 180',4.5);
    paint(c,'M399 171 Q405 168 412 172 Q408 181 405 180Z','#F87983',2.6);
    oval(c,430,254,30,22,WHITE,4,-.12);
  }
  // 떡메 머리에 나뭇결과 금속 띠를 넣는다.
  function hammer(c) {
    paint(c,'M-42 -68 L42 -68 L42 62 Q0 86 -42 62Z',WOOD2,5);
    paint(c,'M-41 -68 H26 V65 Q-8 74 -41 60Z',WOOD);
    paint(c,'M-28 -67 L-7 -67 L-16 52 L-31 56Z',WOOD3);
    line(c,'M-3 -34 L-7 17 M10 -17 L7 29 M-35 0 L-35 21',3,WOOD2);
    for(const y of [-56,36]) {
      c.save(); c.translate(0,y);
      paint(c,'M-45 0 Q0 20 45 0 V15 Q1 35 -45 15Z',AMBER,3);
      paint(c,'M-44 0 Q-14 13 26 5 V19 Q-3 27 -44 14Z',GOLD);
      line(c,'M-33 8 L-18 12',4,LEMON); oval(c,13,16,4,4,LEMON,1.8); c.restore();
    }
    oval(c,0,-68,43,15,'#FFBF66',4);
    oval(c,0,-68,28,8,WOOD3,2); oval(c,1,-68,14,4,WOOD);
  }
  // 찰떡이 부풀어 붙고 사이사이가 가늘게 늘어지도록 그린다.
  function dough(c,d) {
    const p=new Path2D(d);
    ink(c,6.6,INK,p); c.fillStyle=LILAC; c.fill(p);
    c.save(); c.clip(p); c.translate(-1,-6); c.fillStyle='#FFFAF1'; c.fill(p); c.restore();
  }
  // 떡메 밑에서 튀어 오른 떡이 앞뒤 배에 걸린다.
  function sticky(c,u) {
    dough(c,'M492 363 C474 355 462 377 453 359 C446 341 470 355 480 349 Q506 332 527 341 C552 329 543 307 554 307 C570 307 560 337 573 347 Q605 388 667 341 C692 315 701 348 685 354 Q662 352 643 365 Q584 391 631 407 C651 430 696 417 706 401 C723 377 746 407 729 416 Q702 426 701 440 Q695 457 687 438 Q675 427 655 434 C616 454 617 415 580 417 C546 423 567 452 540 450 Q525 449 531 435 C550 407 500 414 490 421 C467 442 452 415 471 406 Q526 399 508 392 Q506 378 492 363Z');
    dough(c,'M634 368 Q719 336 715 301 C708 275 740 277 735 304 C729 333 697 340 695 363 Q694 380 685 368 Q681 354 634 368Z');
    dough(c,'M635 426 Q685 466 738 441 C768 427 772 461 748 457 Q733 453 725 469 Q714 493 708 466 Q702 459 679 457 Q648 455 635 426Z');
    dough(c,'M570 411 Q588 422 612 418 Q653 417 660 400 Q663 391 671 393 Q687 398 672 411 Q655 417 653 434 C651 447 636 442 639 432 Q621 441 600 434 Q587 431 570 411Z');
    line(c,'M491 375 Q524 366 554 372 M514 393 Q535 382 572 389',5,'#E8DAE3');
    if(u>=.65) return;
    c.save(); c.globalAlpha*=1-seg(u,.28,.65);
    c.translate(0,420*u*(u-.46));
    for(const [x,y,r,a] of [[447,397,9,-.9],[477,465,7,.6],[567,468,10,.23],[626,477,6,-.4],[691,275,9,-.2],[750,319,6,.74],[466,327,6,-.5]]) oval(c,x,y,r,r*1.32,WHITE,2.8,a);
    glint(c,476,385,8,GOLD); glint(c,557,316,10,GOLD); glint(c,738,379,10,GOLD); c.restore();
  }
  // 세 타점 사이를 도약하고 내려칠 때마다 귀와 몸이 뒤늦게 따라오게 한다.
  function pound(c,t,e,front) {
    const k=scale(e), last=e.at[2], calm=e.calm ? .24:1;
    if(t>=last+.82) return;
    let x=e.spots[0].x, y=e.spots[0].y, hop=0, lift=.65+.35*ease(seg(t,.1,.54)), squash=0, trail=0;
    for(let i=0;i<3;i++) {
      const d=t-e.at[i], p=e.spots[i];
      if(i) {
        const u=seg(t,e.at[i-1]+.085,e.at[i]-.095);
        x=mix(x,p.x,ease(u)); y=mix(y,p.y,ease(u)); hop+=sin(PI*u);
      }
      lift-=seg(d,-.215,0)**2;
      lift+=out(seg(d,.085,i===2 ? .55 : .266))*(i===2 ? .46 : 1);
      squash+=sin(PI*seg(d,0,.19));
      trail+=seg(d,-.14,0)*(1-ease(seg(d,.055,.21)));
    }
    const exit=ease(seg(t,last+.28,last+.82)), enter=pop(seg(t,0,.58));
    const s=min(k,max(.72,(x-60)/350),(y-16)/354)*min(1,enter)*(1-.25*exit);
    if(s<=0) return;
    // 시안의 떡메 밑면 중심은 (505,355)다. 누른 뒤에도 이 점을 축으로 유지한다.
    const offset=max(0,(60-x)/s+347);
    const dy=min(32*calm*hop,max(0,(y-338*s-13)/s));
    c.save(); c.globalAlpha*=1-exit;
    c.translate(x,y-s*(dy+37*exit)); c.scale(s,s); c.translate(-505,-355);
    if(!front) {
      c.translate(offset,0); moon(c);
      c.save(); c.translate(350,308); c.rotate(-.085*lift+.07*squash*calm);
      c.scale(1+.06*squash,1-.09*squash); c.translate(-371,-303);
      rabbit(c,(lift*.14-squash*.15)*calm); c.restore();
      if(trail>0 && offset<80) {
        c.save(); c.globalAlpha*=trail*(1-offset/80); c.translate(-65,14);
        paint(c,'M489 79 Q627 130 630 250 L575 225 Q575 151 489 79Z',GOLD,3.5);
        paint(c,'M511 95 Q600 138 619 225 L594 211 Q587 148 511 95Z',LEMON);
        paint(c,'M591 105 Q650 147 654 211 Q635 148 591 105Z',LEMON,2.5);
        c.restore();
      }
    } else {
      // 맨 왼쪽에서는 토끼만 안으로 옮기고 자루의 길이와 각도를 바꿔 같은 자리를 친다.
      const reach=153-offset, turn=-.94*lift*(1-seg(offset,0,145));
      const raised=lift*83*seg(offset,0,145), grip=48;
      c.translate(0,355); c.scale(1,1-.08*squash); c.translate(372+offset,-112-raised); c.rotate(turn);
      const angle=Math.atan2(grip,reach), len=Math.hypot(reach,grip);
      c.rotate(angle);
      const shaft='M-62 0 H'+len;
      line(c,shaft,26); line(c,shaft,17,WOOD);
      line(c,'M-60 -4 H'+len,6,WOOD3);
      at(c,len,0,1,1,.31-angle,hammer);
      c.rotate(-.304);
      for(const [px,py] of [[-16,-2],[41,16]]) {
        c.save(); c.translate(px,py);
        oval(c,0,0,22,23,LILAC,4,.33); oval(c,-2,-4,19,19,WHITE);
        line(c,'M-12 -5 l-3 7 M-3 -2 l-3 7',3,'#918FC2'); c.restore();
      }
    }
    c.restore();
  }
  // 다음에 칠 자리를 짚은 뒤 맞는 순간 떡과 물결이 사방으로 퍼진다.
  function cakes(c,t,e,front) {
    const k=min(scale(e),1.1);
    for(let i=0;i<3;i++) {
      const p=e.spots[i], d=t-e.at[i], big=i===2;
      if(!front) {
        const a=seg(d,-.53,-.12)*(1-seg(d,0,.2));
        if(a>0) {
          c.save(); c.globalAlpha*=a;
          oval(c,p.x,p.y,p.rx,p.ry,'rgba(255,208,71,.35)',3*k); ink(c,3*k,LEMON); c.restore();
        }
        wave(c,p,k,d/.6,LEMON); continue;
      }
      if(d<0 || d>=1.16) continue;
      const u=seg(d,0,.21), spread=(big ? .99:.61)*k, settle=1-ease(seg(d,.44,1.16));
      c.save(); c.globalAlpha*=settle;
      c.translate(p.x,p.y); c.scale((.19+.81*pop(u))*min(spread,(900-p.x)/268),(.35+.65*out(u))*(.62+.38*settle)*spread);
      c.translate(-510,-360); sticky(c,d); c.restore();
    }
  }

  // ─── 구키 · 무쇠 고래
  // 굵은 철못의 둥근 머리와 한쪽 모서리에 반사광을 넣는다.
  function bolt(c,x,y,r=7) {
    oval(c,x,y+2,r,r,'#495775',2.6); oval(c,x,y-1,r*.94,r*.9,'#C5D2EA');
    oval(c,x-r*.25,y-r*.44,r*.46,r*.3,WHITE);
  }
  // 쇠판을 겹친 고래의 등, 수염골과 물갈퀴를 그린다.
  function whale(c,flap) {
    const dark='#2E4169',steel='#536FA1',light='#90B1D8',silver='#C4DDF4';
    paint(c,'M397 152 Q413 108 382 80 Q441 72 481 116Z',steel,5);
    paint(c,'M391 85 Q443 81 469 116 L434 120Z',light);
    c.save(); c.translate(322,148); c.rotate(flap*.18); c.translate(-322,-148);
    paint(c,'M314 162 C260 166 213 139 200 91 Q264 71 306 119 Q315 58 389 47 C393 103 359 145 327 158Z',dark,5);
    paint(c,'M201 92 Q260 77 306 125 Q319 61 388 47 Q362 122 304 143 Q244 143 201 92Z',steel);
    line(c,'M216 94 Q249 90 269 104 M329 100 Q341 76 373 61',7,light);
    c.restore();
    const hull='M303 146 Q315 135 328 139 C376 183 426 114 505 94 C619 65 720 83 741 164 C774 285 594 316 455 258 C383 228 325 212 303 146Z';
    paint(c,hull,dark,6);
    c.save(); c.clip(new Path2D(hull));
    paint(c,'M289 88 L603 42 L740 81 L751 178 Q722 228 582 226 Q404 221 289 145Z',steel);
    paint(c,'M297 120 Q411 179 503 57 L704 44 L728 141 Q620 111 525 154 Q387 204 297 147Z',light);
    paint(c,'M520 105 Q594 81 673 106 Q620 99 532 121Z',silver);
    { const d='M355 144 Q343 185 372 227 M415 127 Q395 193 443 250 M483 88 Q446 176 507 270 M564 61 Q522 121 563 185 M656 68 Q635 118 666 166 L744 148';
      line(c,d,9,light); line(c,d,4,INK);
    }
    paint(c,'M434 229 Q512 244 561 206 C619 205 699 239 755 176 L774 291 L537 314Z','#8BB4D8',4);
    paint(c,'M461 233 Q523 239 560 207 C620 208 693 240 756 176 Q702 301 461 233Z','#E2F3FC');
    line(c,'M517 230 Q555 279 645 287 M552 222 Q590 270 684 278 M596 220 Q633 258 715 260 M650 224 Q688 247 738 238 M698 219 L746 223',3,'#516A96');
    c.restore();
    line(c,'M561 206 C621 203 704 239 744 188',6);
    line(c,'M552 211 Q556 201 569 199',5);
    paint(c,'M296 139 Q317 149 337 132 L353 157 Q338 174 310 170Z',AMBER,4);
    paint(c,'M296 139 Q317 149 337 132 L347 147 Q328 160 304 157Z',GOLD);
    for(const p of [[324,154,5],[367,161,5],[384,194,5],[426,147,6],[431,186,6],[493,119],[486,164],[568,104],[563,141],[667,112],[676,145],[719,141]]) bolt(c,...p);
    // 반쯤 내려쓴 눈썹 장갑과 웃는 눈을 그린다.
    oval(c,613,170,29,29,'#273556',4); oval(c,614,169,24,24,WHITE);
    oval(c,620,176,14,16,INK); oval(c,625,170,5,5,WHITE);
    paint(c,'M569 126 Q604 144 645 144 Q640 167 624 163 Q580 157 569 126Z',dark,4);
    line(c,'M581 135 Q608 148 636 148',5,silver);
    oval(c,664,189,12,5,'#FB897B',0,-.08);
    // 앞으로 벌린 가슴지느러미 위를 철띠로 감싼다.
    c.save(); c.translate(516,200); c.rotate(-flap*.21); c.translate(-516,-200);
    paint(c,'M534 199 Q494 163 446 187 Q406 206 372 257 C436 281 524 256 534 199Z',dark,5);
    paint(c,'M530 198 Q474 154 409 221 L375 255 Q445 249 530 198Z',steel);
    paint(c,'M378 253 Q447 154 511 189 Q449 190 378 253Z',light);
    paint(c,'M457 181 Q492 214 488 248 L461 258 Q463 219 431 197Z',AMBER,3.6);
    paint(c,'M457 181 Q477 199 481 222 L456 235 Q449 213 431 197Z',GOLD);
    bolt(c,455,205,6); bolt(c,471,238,5);
    c.restore();
    glint(c,516,112,12,WHITE); glint(c,710,130,8,WHITE); glint(c,405,223,9,WHITE);
  }
  // 고래가 떠오를 때 등에 난 숨구멍에서 물이 두 갈래로 솟는다.
  function spout(c,h) {
    if(h<=0) return;
    c.save(); c.translate(560,93); c.scale(1,h); c.translate(-560,-93);
    paint(c,'M547 96 Q553 60 515 59 C481 68 487 31 518 37 Q556 39 568 74 Q587 22 623 37 C645 49 627 68 608 60 Q586 62 567 96Z',SEA,3.6);
    line(c,'M500 50 Q525 36 550 62 M585 58 Q600 39 619 47',6,FOAM);
    drops(c,[[471,51,5,-.9],[542,27,4],[649,59,6,.55]]);
    c.restore();
  }
  // 몸통이 수면을 가르는 동안 수면 아래 부분을 잘라 잠기는 동작을 만든다.
  function breach(c,t,e) {
    const p=e.spots[0], k=scale(e), d=t-e.hit;
    if(t<=.24 || d>.485) return;
    const u=seg(t,.24,e.hit), rise=out(seg(u,0,.52)), fall=seg(u,.55,1)**2.65;
    const sink=ease(seg(d,.065,.485)), squash=sin(PI*seg(d,0,.22));
    const b=e.boss, body=min(k,(p.y-14)/315,1.18), s=body*(.29+.71*rise);
    const dx=fit(p.x,338*body,212*body), x=mix(fit(b.x-52*k,338*body,212*body),dx,ease(u));
    const crest=max(0,min(127*k,p.y-249*s-11));
    const y=mix(b.y,p.y,rise)+s*(282*(1-rise)+316*sink)-crest*rise*(1-fall);
    const bank=mix(-.48,.085,ease(seg(u,.04,.8)))-.085*fall-.14*sink;
    c.save();
    c.beginPath(); c.rect(0,0,960,mix(b.y,p.y,rise)+6*k); c.clip();
    c.translate(x,y); c.rotate(bank); c.scale(.96*s*(1+.055*squash),.835*s*(1-.25*squash));
    c.translate(-538,-282);
    spout(c,pop(seg(u,.23,.55))*(1-ease(seg(u,.8,1))));
    whale(c,(e.calm ? .22:1)*sin(u*PI*3.5)); c.restore();
  }
  // 이륙 지점의 물기둥과 착수 직전까지 커지는 그림자를 그린다.
  function seaShadow(c,t,e) {
    const p=e.spots[0], b=e.boss, k=min(scale(e),p.y/275), d=t-e.hit;
    const r=(.12+1.5*ease(seg(t,0,e.hit)))*(1-ease(seg(d,0,.64)));
    if(r>0) {
      oval(c,p.x,p.y,r*p.rx,.65*r*p.ry,'rgba(9,22,66,.62)');
      oval(c,p.x,p.y,.84*r*p.rx,.47*r*p.ry,'rgba(9,22,66,.45)');
    }
    wave(c,p,k,t/.95); wave(c,p,k,(t-.47)/.86,SKY);
    jet(c,b.x-110*k,b.y,k*1.12,(t-.21)/1.14,-.24);
    jet(c,b.x-37*k,b.y,-k*.94,(t-.36)/.96,.14);
    wave(c,p,k,d/.85); wave(c,p,k,(d-.24)/1.15,SKY);
    if(d>.08) {
      jet(c,p.x-.67*p.rx,p.y-.2*p.ry,k*1.36,(d-.08)/1.1,-.41);
      jet(c,p.x+.67*p.rx,p.y-.2*p.ry,-k*1.23,(d-.08)/1.04,.42);
    }
  }
  // 충돌과 함께 물보라가 솟고, 고래가 사라진 뒤 거품이 양옆으로 흩어진다.
  function crash(c,t,e) {
    const d=t-e.hit, p=e.spots[0], k=min(scale(e),p.y/275);
    if(d<0) return;
    wave(c,p,k,d/.58);
    spray(c,p,k,d/.94,9);
    for(const side of [-1,1]) {
      const x=p.x+side*p.rx*.68;
      jet(c,x,p.y+.35*p.ry,-side*k*.91,(d+.025)/.82,side*.65);
      if(d>.42) {
        const u=seg(d,.42,1.65), h=sin(PI*u);
        if(h>.001) at(c,x+side*55*k*u,p.y+p.ry*(.3+.54*u),k*h,k*h*.85,0,foam);
      }
    }
    wave(c,p,k,(d-.62)/1.13);
  }

  const wakiD={
    dur:3.2,
    // 미역 숲을 키우고 수면으로 돌려보낸다.
    under(c,t,e) { if(fade(c,t,wakiD.dur)) forest(c,t,e); },
    // 맞은 배의 뱃전에 미역을 감는다.
    over(c,t,e) { if(fade(c,t,wakiD.dur)) bind(c,t,e); }
  };
  const todoD={
    dur:3.1,
    // 타점을 비추고 달토끼가 몸을 기울인다.
    under(c,t,e) {
      if(!fade(c,t,todoD.dur)) return;
      pound(c,t,e,false); cakes(c,t,e,false);
    },
    // 앞발과 떡메가 함께 움직인 뒤 찰떡이 퍼진다.
    over(c,t,e) {
      if(!fade(c,t,todoD.dur)) return;
      pound(c,t,e,true); cakes(c,t,e,true);
    }
  };
  const kukiD={
    dur:3,
    // 배 뒤로 고래가 뛰어오르고 수면에 그림자가 드리운다.
    under(c,t,e) {
      if(!fade(c,t,kukiD.dur)) return;
      seaShadow(c,t,e); breach(c,t,e);
    },
    // 고래가 떨어진 곳에서 물보라와 거품이 솟는다.
    over(c,t,e) {
      if(!fade(c,t,kukiD.dur)) return;
      crash(c,t,e);
    }
  };
  return {wakiD,todoD,kukiD};
})();
