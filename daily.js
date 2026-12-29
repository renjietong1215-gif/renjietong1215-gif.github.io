// Guest interactions live here. Wardrobe and backdrop controls live only in the local editor.
window.wireDaily=api=>{
  'use strict';
  const {girl,stage,canvas,touch,t,$,react,recommend,showLook,quiet,resume,restore,canAuto,time}=api;
  const m=girl.moments;
  const intro=$('interlude'),chooser=$('daily'),panel=$('pastimes'),aside=$('aside-line');
  const pick=$('discover'),label=pick.querySelector('span');
  const shelves=[
    ['窗景','Window',['sky','curtain','chime','fan','flower','bubbles']],
    ['书桌','Desk',['write','orrery','read','offer','brew','sip']],
    ['闲时','Leisure',['wave','ribbon','nap','cat','butterfly','game']]
  ];
  const options={
    sky:['sky','接花瓣','Catch petals'],
    curtain:['drape','拉开纱帘','Draw curtains'],
    chime:['bell','拨风铃','Wind chime'],
    fan:['fan','摇折扇','Folding fan'],
    flower:['bloom','闻山茶','Camellia'],
    bubbles:['bubbles','吹泡泡','Blow bubbles'],
    write:['pen','写手记','Take notes'],
    orrery:['orbit','转星仪','Orrery'],
    read:['book','读书','Read a book'],
    offer:['letter','递篇论文','Get a paper'],
    brew:['pour','手冲咖啡','Pour-over'],
    sip:['cup','尝一口','Coffee break'],
    wave:['hello','挥手问好','Say hello'],
    ribbon:['bow','整理发带','Fix ribbons'],
    nap:['sleep','托腮打盹','Take a nap'],
    cat:['cat','陪猫猫玩','Pet the cat'],
    butterfly:['butterfly','逗蝴蝶','Butterfly'],
    game:['console','偷偷玩游戏','Play a game'],
    rest:['back-home','回到窗边','By the window']
  };
  const owner=location.hostname==='127.0.0.1'&&location.pathname.startsWith('/preview/')&&window!==window.parent;
  let mode='',take=-1,autoAt=6.9+Math.random()*3,tip=0,hover='',at=0,lastTip=-30,lastPaper=-1,bookmark=0,lastHello=0;
  let hoverAck=false,temporarilyPlaying=false,returning=false,shelf=0,previous='';
  const byAction=id=>shelves.findIndex(row=>row[2].includes(id));
  const rotation=shelves.flatMap(row=>row[2]).filter(id=>m.list.includes(id));
  const available=id=>id!=='sky'||api.allowSky?.()!==false;
  const tabs=document.createElement('div');
  tabs.id='shelves';tabs.setAttribute('role','group');panel.append(tabs);
  const actions=()=>panel.querySelectorAll('[data-daily]');
  function chooseShelf(i){
    shelf=i;
    for(const [k,tab]of Array.from(tabs.children).entries()){
      tab.textContent=t(...shelves[k].slice(0,2));
      tab.setAttribute('aria-pressed',String(k===i));
    }
    for(const button of actions()){
      const key=button.dataset.daily;
      button.hidden=key!=='rest'&&(byAction(key)!==shelf||!available(key));
    }
    panel.scrollTop=0;
  }
  for(let i=0;i<shelves.length;i++){
    const tab=document.createElement('button');tab.type='button';tab.dataset.shelf=i;
    tab.onclick=()=>chooseShelf(i);tabs.append(tab);
  }
  // Shared links can choose an action, never wardrobe or weather. Draw
  // without replacement. Start near the window, mixing in quieter moments
  // especially when the study is lit at night.
  let shared=(!location.hash||location.hash==='#home')?new URLSearchParams(location.search).get('moment'):'';
  if(rotation.includes(shared))autoAt=.48;else shared='';
  let bag=[];
  function next(){
    if(shared){
      const pick=shared;shared='';
      if(available(pick))return pick;
    }
    if(!bag.some(available))bag=rotation.filter(available);
    // Reuse a window souvenir on the next free desk scene. Keep the
    // no-repeats rule and let a manual selection take priority.
    if(previous==='sky'&&collected&&bag.includes('read')){
      bag.splice(bag.indexOf('read'),1);return 'read';
    }
    const type=api.skyType(),breeze=api.wind?.()||0;
    const rain=['rain','mist'].includes(type),night=['stars','lamps'].includes(type);
    const priority=type==='stars'?['orrery','sky','curtain']:type==='lamps'?['sky','nap','write']:
      rain?['sky','chime','curtain']:type==='dust'?['sky','curtain','write']:['sky','chime','flower','bubbles','fan'];
    const choices=bag.filter(id=>available(id)&&id!==previous);
    if(!choices.length){bag=[];return next()}
    const weights=choices.map(id=>{
      let weight=byAction(id)===0?2:1;
      if(priority.includes(id))weight*=1.96;
      if(id==='sky')weight*=1.66;
      if(id==='chime'&&breeze>12)weight*=1.46;
      if(id==='fan'&&(api.temperature?.()??0)>=28)weight*=2.16;
      if(id==='nap'&&night)weight*=2;
      if(!previous&&byAction(id)>0&&!priority.includes(id))weight*=.14;
      return weight;
    });
    let r=Math.random()*weights.reduce((x,y)=>x+y,0);
    const id=choices[weights.findIndex(w=>(r-=w)<0)]||choices[0];
    bag.splice(bag.indexOf(id),1);return id;
  }
  for(const [key,[icon]] of Object.entries(options)){
    if(key!=='rest'&&!m.list.includes(key))continue;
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
      rain:['画雨痕','Rain tracing'],stars:['连星座','Join stars'],
      dust:['接枫叶','Maple leaf'],lamps:['接流萤','Fireflies'],
      sunset:['接流萤','Fireflies'],mist:['雾里画猫','Mist kitten']
    };
    const button=panel.querySelector('[data-daily="sky"]');
    options.sky=['sky',...(labels[kind]||['接花瓣','Catch petals'])];
    if(!button)return;
    button.querySelector('span').textContent=t(...options.sky.slice(1));
    button.hidden=shelf!==0||!available('sky');
    if(mode==='sky')chooser.querySelector('span').textContent=t(...options.sky.slice(1));
  }
  function translate(){
    skyLabel();
    const [icon,cn,en]=options[mode]||['daily','她的日常','Moments'];
    chooser.querySelector('span').textContent=t(cn,en);
    chooser.querySelector('use').setAttribute('href','#m-'+icon);
    chooser.setAttribute('aria-label',t('选择她的日常动作','Choose an activity')+(mode?t('，正在',' · ')+t(cn,en):''));
    panel.setAttribute('aria-label',t('日常动作','Activities'));
    tabs.setAttribute('aria-label',t('动作分类','Activity groups'));
    chooseShelf(shelf);
    for(const button of actions()){
      const key=button.dataset.daily;
      button.setAttribute('aria-pressed',String((mode||'rest')===key));
      button.querySelector('span').textContent=t(...options[key].slice(1));
    }
    label.textContent=take<0?t('推荐一篇','Pick a paper'):t('接过论文','Take paper');
    pick.toggleAttribute('data-take',take>=0);
    const activePaper=['read','game','cat','brew'].includes(mode);
    pick.querySelector('use').setAttribute('href',take>=0?'#m-letter':activePaper?'#m-pick':'#spark');
    pick.title=take<0?t('推荐一篇论文','Pick a paper'):t('接过论文','Take paper');
    touch.setAttribute('aria-label',t('用方向键左右转动或上下调整视角，按回车与她互动。在“她的日常”里选择动作。','Use the arrow keys to look around, Enter to interact, or Moments to choose an activity.'));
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
  let collected=false;
  let lastPaw='',pawTime=-10,lastPour=-100,started=0,checks=0,excuses=0;
  const responses={
    wave:['你好呀。','Hi there.'],
    ribbon:['这下两边一样高了。','There, even on both sides.'],
    nap:['嗯？我刚刚…\n睡着了吗？','Did I just… nod off?'],
    bell:['风又来了。','Another little breeze.'],
    curtain:['从这里看，\n风景正好。','Such a lovely view from here.'],
    star:['快看，是流星。','Look, a shooting star!'],
    rain:['小水珠滑下去了。','There goes another drop.'],
    leaf:['这一片留作书签吧。','I’ll keep this one as a bookmark.'],
    pressed:['夹在书里，\n春天就留住了。','I’ll keep a little spring in my book.'],
    firefly:['别动，它停下来了。','Stay still. It landed.'],
    petal:['分你一片。','One for you.'],
    flower:['这朵刚开，\n闻闻看。','A fresh bloom. Smell that?'],
    fan:['有凉快一点吗？','A little cooler?'],
    pop:['啪。','Pop!'],
    bubbles:['再吹一串吧。','A few more, then.'],
    write:['这里，圈一下。','Let’s circle this bit.'],
    orbit:['仔细看，\n月亮也在转。','See the little moon go round?']
  };
  function notify(type,d){
    if(type==='scenery'){
      if(d.id==='sky'&&m.keepsake)collected=true;
      const text=d.kind==='memory'?({
        maple:['是刚才的枫叶。','The maple leaf we caught.'],
        heart:['雨停了也不会消失。','Even after the rain.'],
        kitten:['连胡须也记住了。','Even the whiskers.'],
        light:['它还在发光呢。','It’s still glowing.'],
        star:['把那颗星留在这页。','A star to mark this page.'],
        violet:['有一点紫藤的香气。','A hint of wisteria.'],
        petal:['还记得那阵风吗？','Remember that little breeze?']
      }[d.item]):responses[d.kind];
      if(text)say(...text,d.kind==='pop'?1100:2540);
    }
    if(type==='sketch'){
      collected=true;m.play('sky',d.index,true);
    }
    if(type==='other-side')m.play('ribbon',d.side>0?1:0,true);
    if(type==='again')m.play(d.id,0,true);
    if(type==='start'){
      previous=d.id;
      bag=bag.filter(x=>x!==d.id);
      if(panel.hidden&&byAction(d.id)>=0)chooseShelf(byAction(d.id));
      active(d.id);started=time();
      if(d.id==='sky'){
        if(['rain','stars'].includes(api.skyType()))visits['sky-'+api.skyType()]=d.index+1;
        api.enableTrace();
        if(d.user){
          const kind=api.skyType();
          const line=kind==='rain'?(d.index?['猜猜我画的是谁？','Guess who this is.']:['在窗边划一划，\n一起画吧。','Trace the raindrops with me.']):
            kind==='stars'?['你也连几颗星吧。','Join a few stars with me.']:
            kind==='mist'?['雾蒙蒙的，\n画只小猫吧。','A kitten on a misty window.']:
            ['落到手上时，\n轻轻点一下。','Tap gently when it lands.'];
          say(...line,2680);
        }
      }
      visits[d.id]=(visits[d.id]||0)+1;
      if(d.id==='read'&&collected){
        say('还记得窗边吗？\n碰一下书签吧。','Remember the window? Tap the bookmark.',3680);
        collected=false;
      }
      if(d.id==='offer')lastPaper=d.index;
      if(d.id==='game')excuses=0;
      if(d.id==='brew')checks=0;
    }
    if(type==='end'){
      if(d.id==='brew'&&time()-started>=7.1)lastPour=time();
      active('');autoAt=time()+(returning?49:10+Math.random()*11);returning=false;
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
  function run(id,user=true,variant=null){
    if(intro.hidden||!Object.hasOwn(options,id))return;
    if(!available(id))return;
    if(user)shared='';
    hide();clear();quiet();
    if(id==='rest'){
      returning=!!m.current;
      m.stop(temporarilyPlaying||api.isPaused());
      restore(false);autoAt=time()+49;return;
    }
    if(user&&resume())temporarilyPlaying=true;
    const count=profile.papers.length;
    if(!count&&id==='offer')return;
    const index=id==='read'?bookmark:id==='offer'?(lastPaper+1)%count:0;
    const n=variant??(id==='ribbon'?(visits.ribbon||0)%2:id==='sky'&&['rain','stars'].includes(api.skyType())?(visits['sky-'+api.skyType()]||0)%2:index);
    m.play(id,n,user);
    autoAt=time()+30;
  }
  chooser.onclick=e=>{
    if(!panel.hidden){hide();return}
    quiet();clear();
    if(mode&&byAction(mode)>=0)chooseShelf(byAction(mode));
    panel.hidden=false;chooser.setAttribute('aria-expanded','true');
    const box=panel.getBoundingClientRect();
    if(box.bottom>innerHeight||box.top<document.querySelector('header').getBoundingClientRect().bottom)
      panel.scrollIntoView({block:'nearest',behavior:'instant'});
    if(e.detail===0)focusAction(tabs.children[shelf]);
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
    const here=document.activeElement,buttons=Array.from(actions()).filter(b=>!b.hidden);
    const k=buttons.indexOf(here),columns=getComputedStyle(panel).gridTemplateColumns.split(' ').length;
    const n=buttons.length,vertical=e.key==='ArrowUp'||e.key==='ArrowDown';
    const sign=keys.indexOf(e.key)<2?-1:1;
    e.preventDefault();
    if(e.key==='Home')return focusAction(tabs.children[shelf]);
    if(e.key==='End')return focusAction(buttons[n-1]);
    if(k<0){
      if(vertical)return focusAction(buttons[sign===1?0:n-1]);
      chooseShelf((Number(here.dataset.shelf)+sign+shelves.length)%shelves.length);
      return focusAction(tabs.children[shelf]);
    }
    const next=k+sign*(vertical?columns:1);
    if(next<0||k===n-1&&sign>0)return focusAction(tabs.children[shelf]);
    focusAction(buttons[Math.min(next,n-1)]);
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
  function grab(u,v){return m.grab(hit(u,v))}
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
    'bell':['左右拖动纸签，\n试试风向。','Drag the paper strip to catch the wind.'],
    'paperTag':['拨一下，\n让风铃再摇一摇。','Flick the strip to swing the chime.'],
    'curtain':['左右拖动流苏，\n看看窗外。','Drag the tassel to open the curtain.'],
    'pane':['碰一下画好的图案。','Tap the finished drawing.'],
    'palm':['轻轻碰一下掌心。','Touch her palm.'],
    'bud':['碰一下花枝。','Brush the blossom.'],
    'fan':['左右摇摇扇子，\n试试风。','Drag the fan to stir the air.'],
    'loop':['点一下，再吹一串。','Tap for more bubbles.'],
    'bow':['另一边也可以理一理。','Try the other ribbon.'],
    'sun':['点一下太阳，\n看看窗外。','Tap the sun, then look outside.'],
    'planet':['左右拖动，\n转一转星仪。','Drag across to spin the orrery.'],
    'note':['点一下，\n圈出这个位置。','Tap to mark this spot.'],
    'doze':['嘘…她睡着了。','Shh… she fell asleep.'],
    'greet':['碰一下手心。','Tap her hand.'],
    'butterfly':['点一下它，\n看它飞去哪边。','Tap it to watch it fly.'],
    'pin':['点发夹，看看今天的穿搭。','Tap the clip for today’s look.'],
    'gem':['点一下吊坠，挑篇论文吧。','Tap the pendant for a paper.'],
    'paw-l':['碰一下小爪子。','Tap a paw.'],'paw-r':['碰一下小爪子。','Tap a paw.'],
    'souvenir':['书页里藏着刚才的窗景。','A memory from the window.'],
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
      run(next(),false);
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
      if(!mode&&!intro.hidden&&!api.isPaused())run('ribbon',true,side>0?1:0);
      else react('ribbon',u,v,'petal');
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
      if(api.allowSky?.()&&!api.isPaused()){
        if(!mode&&!intro.hidden&&v<.79)run('sky');
        api.playSky(u,v);
      }
      else react('breeze',u,v,'petal');
    }
  }
  touch.addEventListener('pointerleave',()=>move(-1,-1));
  window.addEventListener('blur',()=>move(-1,-1));
  return {tick,move,tap,grab,run,update,translate,hide,clear,skyLabel,say,resetPause(){temporarilyPlaying=false}};
};
