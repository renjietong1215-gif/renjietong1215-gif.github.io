// Guest interactions live here. Wardrobe and backdrop controls live only in the local editor.
window.wireDaily=api=>{
  'use strict';
  const {girl,stage,canvas,touch,t,$,react,recommend,showLook,quiet,resume,restore,canAuto,time}=api;
  const m=girl.moments;
  const intro=$('interlude'),chooser=$('daily'),panel=$('pastimes'),aside=$('aside-line');
  const pick=$('discover'),label=pick.querySelector('span');
  const options={
    cat:['cat','陪猫猫玩','Pet the cat'],
    brew:['pour','手冲咖啡','Pour-over'],
    sip:['cup','尝一口','Coffee break'],
    read:['book','读书','Read a book'],
    offer:['letter','递篇论文','Get a paper'],
    game:['console','偷偷玩游戏','Play a game'],
    butterfly:['butterfly','逗蝴蝶','Butterfly'],
    sky:['sky','窗边拾光','Window lights'],
    rest:['back-home','回到窗边','By the window']
  };
  const rotation=['cat','read','brew','butterfly','sip','offer','game'];
  const owner=location.hostname==='127.0.0.1'&&location.pathname.startsWith('/preview/')&&window!==window.parent;
  let mode='',take=-1,autoAt=13,idx=0,tip=0,hover='',at=0,lastTip=-30,lastPaper=-1,bookmark=0,lastHello=0;
  let hoverAck=false,temporarilyPlaying=false,returning=false;
  // A shared link can open a public activity once. Appearance is never read
  // from the URL, and the normal visibility and reduced-motion rules apply.
  const shared=new URLSearchParams(location.search).get('moment');
  if(rotation.includes(shared)&&(!location.hash||location.hash==='#home')){
    idx=rotation.indexOf(shared);
    autoAt=.5;
  }
  for(const [key,[icon]] of Object.entries(options)){
    if(key!=='rest'&&key!=='sky'&&!m.list.includes(key))continue;
    const button=document.createElement('button');
    button.type='button';button.dataset.daily=key;
    button.innerHTML='<svg aria-hidden="true"><use href="#m-'+icon+'"/></svg><span></span>';
    button.onclick=e=>{hide(e.detail===0);run(key)};
    panel.append(button);
  }
  function hide(focus=false){
    const wasOpen=!panel.hidden;
    panel.hidden=true;chooser.setAttribute('aria-expanded','false');if(focus&&wasOpen)chooser.focus({preventScroll:true});
  }
  function clear(){
    clearTimeout(tip);aside.hidden=true;
  }
  function skyLabel(){
    const kind=api.skyType?.()||'petals';
    const labels={
      rain:['画雨痕','Rain tracing'],stars:['连成星座','Draw stars'],
      dust:['追光点','Trace light'],lamps:['点亮流萤','Fireflies'],
      sunset:['收集晚霞','Catch sunlight'],mist:['雾中拾光','Trace the mist']
    };
    const button=panel.querySelector('[data-daily="sky"]');
    options.sky=['sky',...(labels[kind]||['花瓣起舞','Petal dance'])];
    button.querySelector('span').textContent=t(...options.sky.slice(1));
    button.hidden=api.allowSky?!api.allowSky():false;
  }
  function translate(){
    skyLabel();
    const [icon,cn,en]=options[mode]||['daily','她的日常','Moments'];
    chooser.querySelector('span').textContent=t(cn,en);
    chooser.querySelector('use').setAttribute('href','#m-'+icon);
    chooser.setAttribute('aria-label',t('选择她的日常动作','Choose an activity')+(mode?t('，正在',' · ')+t(cn,en):''));
    panel.setAttribute('aria-label',t('日常动作','Activities'));
    for(const button of panel.children){
      const key=button.dataset.daily;
      button.setAttribute('aria-pressed',String((mode||'rest')===key));
      button.querySelector('span').textContent=t(...options[key].slice(1));
    }
    label.textContent=take<0?t('推荐一篇','Pick a paper'):t('接过论文','Take paper');
    pick.toggleAttribute('data-take',take>=0);
    const activePaper=['read','game','cat','brew'].includes(mode);
    pick.querySelector('use').setAttribute('href',take>=0?'#m-letter':activePaper?'#m-pick':'#spark');
    pick.title=take<0?t('推荐一篇论文','Pick a paper'):t('接过论文','Take paper');
    touch.setAttribute('aria-label',t('与她互动。左右键转动，回车打招呼。可在她的日常中选择动作。','Use the left and right arrows to turn, Enter to greet, or Moments to choose an activity.'));
    touch.removeAttribute('title');
    clear();
  }
  function update(enabled){
    intro.hidden=!enabled;
    if(!enabled){hide();m.stop(true);clear()}
    translate();
  }
  function say(cn,en,ms=3000){
    if(!panel.hidden||!$('greeting').hidden||!$('outfit-card').hidden)return;
    clear();
    aside.hidden=false;aside.textContent=t(cn,en);tip=setTimeout(clear,ms);
  }
  function active(id){
    mode=id;take=-1;
    if(id)stage.dataset.active=id;else delete stage.dataset.active;
    if(owner)parent.postMessage({type:'action-playing',id},location.origin);
    translate();
  }
  function affection(zone,wave){
    // Let the hearts rise beside the plush to keep the bead eyes visible.
    const side=zone.endsWith('-r')||zone==='cat'?1:-1;
    girl.state.side=side;
    const key=(wave?'paw-':'ear-')+(side>0?'r':'l');
    const mark=m.targets.find(o=>o.name===key);
    const dx=(canvas.getBoundingClientRect().left-stage.getBoundingClientRect().left)/stage.clientWidth;
    const u=mark?mark.u+dx+side*mark.rx*1.9:.5+dx+side*.16;
    const v=mark?mark.v+(wave?.024:.06):.68;
    react(wave?'happy':'smile',u,v,'heart');
  }
  // A little memory for this visit only. If she has just tried to hide
  // the console or poured this cup, use that context the next time.
  const visits={};
  let lastPaw='',pawTime=-10,lastPour=-100,started=0,checks=0,excuses=0;
  function notify(type,d){
    if(type==='start'){
      active(d.id);started=time();
      visits[d.id]=(visits[d.id]||0)+1;
      if(d.id==='offer')lastPaper=d.index;
      if(d.id==='game')excuses=0;
      if(d.id==='brew')checks=0;
    }
    if(type==='end'){
      if(d.id==='brew'&&time()-started>=7.1)lastPour=time();
      active('');autoAt=time()+(returning?49:16+Math.random()*10);returning=false;
      queueMicrotask(()=>{if(!m.current&&temporarilyPlaying){temporarilyPlaying=false;restore()}});
    }
    if(type==='offer'){
      take=d.index;translate();
      if(visits.offer%3===2)say('这一篇呢？\n看看这张图。','How about this one? Take a look at the figure.',4000);
      else if(visits.offer%3===0)say('如果用得上，\n引文也备好了。','Citing this one? The BibTeX is ready.',4000);
      else say('这篇给你，\n要看看吗？','I set this one aside for you.',4000);
    }
    if(type==='flight'){
      if(d.visits===1)say('它也喜欢这条发带。','It likes this ribbon too.');
      if(d.visits===3)say('慢一点呀，\n小家伙。','Easy, little one.');
    }
    if(type==='page')bookmark=d.index;
    if(type==='take'){accept(d.index)}
    if(type==='pet')affection(d.zone,false);
    if(type==='paw'){
      affection(d.zone,true);
      if(time()-pawTime<4&&lastPaw!==d.zone)say('这边也要握手。','This paw too!');
      else if(time()-pawTime<4)say('再握一下？','One more shake?');
      else if(visits.cat%2===0)say('它认得你了。','It remembers you.');
      else say('小爪子也想\n和你打招呼。','A tiny paw says hello.');
      lastPaw=d.zone;pawTime=time();
    }
    if(type==='caught'){
      const seen=visits.game;
      setTimeout(()=>{
        if(mode!=='game'||seen!==visits.game||excuses)return;
        if(seen%2===0)say('你什么时候\n又回来的呀？','Oh, you’re back already?');
        else say('咦？什么时候\n过来的呀？','Oh! How long have you been here?');
      },460);
    }
    if(type==='excuse'){
      if(excuses++===0)say('我在复习……\n量子力学。','I was just… revising quantum mechanics.');
      else say('好啦，就玩了\n一小会儿。','All right, just one little game.');
    }
    if(type==='sip'){
      if(d.zone==='steam')say('还有点烫，\n慢慢喝。','Still steaming. Give it a moment.');
      else if(m.time<3.63)say('闻到了吗？\n有点像茉莉。','Can you smell the jasmine?');
      else if(time()-lastPour<54)say('这次好像\n没那么苦了。','Less bitter this time, I think.');
      else if(m.time>6.91)say('再尝一小口。','Just one more sip.');
      else say('这一口有点花香。','A little floral on the finish.');
    }
    if(type==='brew'){
      if(d.zone==='pot')say('慢慢绕圈，\n水流再细点。','Small circles. Keep the stream steady.');
      if(d.zone==='filter'){
        if(checks++>0)say('嘘，你看，\n还有小气泡。','Look, a few more bubbles.');
        else if(visits.brew===1)say('第一次手冲，\n闷蒸够了吗？','My first pour-over. Is it ready?');
        else say('这次我慢一点。','A little slower this time.');
      }
      if(d.zone==='server')say('再等一会儿，\n马上就好。','Just a few more drops.');
    }
  }
  function accept(i){
    take=-1;translate();m.stop();window.focusPaper(i);
  }
  m.configure(notify);
  function run(id,user=true){
    if(intro.hidden||!Object.hasOwn(options,id))return;
    hide();clear();quiet();
    if(id==='sky'){
      autoAt=time()+25;
      if(!api.allowSky?.())return;
      api.playSky();
      return;
    }
    if(id==='rest'){
      returning=!!m.current;
      m.stop(temporarilyPlaying||api.isPaused());
      restore(false);autoAt=time()+49;return;
    }
    if(user&&resume())temporarilyPlaying=true;
    const count=profile.papers.length;
    if(!count&&id==='offer')return;
    const index=id==='read'?bookmark:id==='offer'?(lastPaper+1)%count:0;
    m.play(id,index,user);
    autoAt=time()+30;
  }
  chooser.onclick=e=>{
    if(!panel.hidden){hide();return}
    quiet();clear();panel.hidden=false;chooser.setAttribute('aria-expanded','true');
    const box=panel.getBoundingClientRect();
    if(box.bottom>innerHeight||box.top<document.querySelector('header').getBoundingClientRect().bottom)
      panel.scrollIntoView({block:'nearest',behavior:'instant'});
    if(e.detail===0)focusAction(panel.querySelector('[aria-pressed=true]')||panel.querySelector('button'));
  };
  function focusAction(button){
    if(!button)return;
    button.focus({preventScroll:true});
    const top=button.offsetTop, bottom=top+button.offsetHeight;
    if(top<panel.scrollTop)panel.scrollTop=top;
    if(bottom>panel.scrollTop+panel.clientHeight)panel.scrollTop=bottom-panel.clientHeight;
  }
  panel.onkeydown=e=>{
    const keys=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Home','End'];
    if(!keys.includes(e.key))return;
    const buttons=Array.from(panel.children).filter(b=>!b.hidden),n=buttons.length,k=buttons.indexOf(document.activeElement);
    const vertical=e.key==='ArrowUp'||e.key==='ArrowDown';
    const step=vertical?getComputedStyle(panel).gridTemplateColumns.split(' ').length:1;
    const next=e.key==='Home'?0:e.key==='End'?n-1:(k+(keys.indexOf(e.key)<2?-step:step)+n)%n;
    e.preventDefault();focusAction(buttons[next]);
  };
  document.addEventListener('pointerdown',e=>{
    if(!intro.contains(e.target))hide();
    if(!touch.contains(e.target))clear();
  });
  document.addEventListener('focusin',e=>{if(!intro.contains(e.target))hide()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){hide(true);clear()}});
  pick.onclick=()=>{clear();if(take>=0)accept(take);else recommend()};
  function hit(u,v){
    const offset=(canvas.getBoundingClientRect().left-stage.getBoundingClientRect().left)/stage.clientWidth;
    return m.pick(u-offset,v);
  }
  function move(u,v){
    const zone=u<0||v<0||u>1||v>1?'':hit(u,v);
    if(zone!==hover){
      hover=zone;hoverAck=false;at=time();
      m.hover(zone);
      girl.state.zone=zone;
      if(zone)touch.dataset.hover=zone;else delete touch.dataset.hover;
    }
  }
  const hints={
    'butterfly':['点一下它，\n看它飞去哪边。','Tap it to watch it fly.'],
    'pin':['点发夹，看看今天的穿搭。','Tap the clip for today’s look.'],
    'gem':['点一下吊坠，挑篇论文吧。','Tap the pendant for a paper.'],
    'paw-l':['碰一下小爪子。','Tap a paw.'],'paw-r':['碰一下小爪子。','Tap a paw.'],
    'page-l':['《量子输运》\n上一页','Quantum Transport · Back'],
    'page-r':['《量子输运》\n下一页','Quantum Transport · Next'],
    'filter':['看看咖啡粉鼓起来了吗？','Is the coffee blooming?']
  };
  function tick(){
    if(intro.hidden)return;
    const now=time();
    if(!hoverAck&&hover&&now-at>1.08){
      hoverAck=true;
      if(hints[hover]&&now-lastTip>18&&panel.hidden){
        say(...hints[hover],2500);lastTip=now;
      }
    }
    if(!mode&&girl.outfit&&now>autoAt&&panel.hidden&&canAuto()){
      const id=rotation[idx++%rotation.length];run(id,false);
    }
  }
  function tap(u,v){
    const z=hit(u,v);
    clear();hoverAck=true;lastTip=time();autoAt=time()+21;
    if(m.tap(z))return;
    if(z==='pin'){showLook();return}
    if(z==='gem'||z==='coat'){recommend();return}
    if(z==='clasp'){
      react('nod',u,v,'star');
      if(!intro.hidden)run('offer');else recommend();
      return;
    }
    quiet();
    const side=z.endsWith('-l')?-1:1;girl.state.side=side;
    if(z.startsWith('eye-')){
      react('wink',u,v,'star');
    }else if(z.startsWith('cheek-')){
      react('blush',u,v,'heart');
    }else if(z.startsWith('ribbon-')||z.startsWith('hair-')){
      react('ribbon',u,v,'petal');
    }else if(z==='crown'){
      react('happy',u,v,'heart');
    }else if(z==='face'){
      react('nod',u,v,'star');
      const words=[['窗边的位置给你留着呢。','I saved you the window seat.'],['今天想读哪一篇？','What shall we read today?'],['要一起喝杯咖啡吗？','Coffee together?']];
      if(mode==='read')say('等我读完\n这一小段。','Just one more paragraph.');
      else if(mode==='cat')say('要不要摸摸\n它的耳朵？','Want to pet its ears?');
      else if(mode==='brew')say('你也来一杯吗？','Would you like a cup too?');
      else say(...words[lastHello++%words.length]);
    }else{
      if(api.allowSky?.()&&!api.isPaused())api.playSky(u,v);
      else react('breeze',u,v,'petal');
    }
  }
  touch.addEventListener('pointerleave',()=>move(-1,-1));
  window.addEventListener('blur',()=>move(-1,-1));
  return {tick,move,tap,run,update,translate,hide,clear,skyLabel,say,resetPause(){temporarilyPlaying=false}};
};
