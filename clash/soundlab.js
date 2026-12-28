// 소리 실험실이 있는 페이지에서만 조작판을 만든다.
(() => {
  const root=document.getElementById('soundlab');
  if(!root) return;
  let selected,level=1,enabled;
  // 글자를 안전하게 넣고 새 요소를 붙인다.
  function el(parent,tag,text='',cls=''){
    const node=document.createElement(tag);
    node.className=cls;
    node.textContent=text;
    parent.append(node);
    return node;
  }
  // 선택 단추에는 누른 상태를 함께 표시한다.
  function button(parent,text,click,pressed){
    const b=el(parent,'button',text);
    b.type='button';
    if(pressed!==undefined) b.setAttribute('aria-pressed',pressed);
    b.onclick=click;
    return b;
  }
  el(root,'h2','소리 실험실');
  el(root,'p','소리를 고르고 한 겹씩 껐다 켜 보세요.');
  const grid=el(root,'div','','sl-grid'), menu=el(grid,'div'), panel=el(grid,'div','','sl-panel');
  const group=el(menu,'select'), keys=el(menu,'div','','sl-keys');
  group.setAttribute('aria-label','소리 묶음');
  for(const name of new Set(SOUND.list.map(s=>s.group))) el(group,'option',name);
  const title=el(panel,'h3'), levels=el(panel,'div','','sl-level'), rows=el(panel,'div');
  el(levels,'b','강화');
  // 켜 놓은 겹만 한 번 재생한다.
  function listen(){
    if(!SOUND.on&&!SOUND.set(true)){ title.textContent='소리를 켤 수 없어요'; return; }
    SOUND.play(selected.id,{lv:level,only:[...enabled]});
  }
  for(const i of [1,2,3]) button(levels,String(i),()=>{
    level=i;
    for(const b of levels.querySelectorAll('button')) b.setAttribute('aria-pressed',Number(b.textContent)===i);
    listen();
  },i===1);
  const replay=button(panel,'다시 듣기',listen);
  replay.className='sl-play';
  // 소리별 파형과 켜짐 상태를 새로 그린다.
  function choose(s){
    selected=s;
    enabled=new Set(s.layers);
    replay.disabled=false;
    title.textContent=s.name;
    for(const b of keys.children) b.setAttribute('aria-pressed',b.textContent===s.name);
    rows.replaceChildren();
    const waves=SOUND.waves(s.id);
    s.layers.forEach((name,i)=>{
      const row=el(rows,'div','','sl-row');
      el(row,'b',name);
      const c=el(row,'canvas'),data=waves[i],peak=Math.max(...data);
      c.width=data.length*4;
      c.height=72;
      c.setAttribute('aria-hidden','true');
      const ctx=c.getContext('2d');
      ctx.fillStyle=getComputedStyle(root).getPropertyValue('--blue').trim()||'#2468dd';
      data.forEach((v,j)=>{
        const h=Math.max(2,Math.round(34*v/peak));
        ctx.fillRect(j*4,36-h,3,h*2);
      });
      const toggle=button(row,'켜짐',()=>{
        if(enabled.has(name)) enabled.delete(name);
        else enabled.add(name);
        const yes=enabled.has(name);
        toggle.setAttribute('aria-pressed',yes);
        toggle.textContent=yes?'켜짐':'꺼짐';
        row.classList.toggle('sl-muted',!yes);
        replay.disabled=!enabled.size;
        listen();
      },true);
      toggle.setAttribute('aria-label',name+' 소리');
    });
  }
  // 묶음 변경만으로는 소리를 켜지 않는다.
  function show(){
    keys.replaceChildren();
    const sounds=SOUND.list.filter(s=>s.group===group.value);
    for(const s of sounds) button(keys,s.name,()=>{
      if(selected!==s) choose(s);
      listen();
    },false);
    choose(sounds[0]);
  }
  group.onchange=show;
  show();
})();