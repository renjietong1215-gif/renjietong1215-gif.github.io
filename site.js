(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const list=q=>[...document.querySelectorAll(q)];
  const clamp=(x,l=-1,r=1)=>Math.min(r,Math.max(l,x));
  function preference(storage,key,value){
    try{ if(value==null)return window[storage].getItem(key);window[storage].setItem(key,value) }catch{}
  }
  let lang=preference('localStorage','rt-language')==='en'?'en':'zh';
  const t=(zh,en)=>lang==='zh'?zh:en;
  let look=window.APPEARANCE;
  const stage=$('stage'),canvas=$('model'),touch=$('touch'),greeting=$('greeting'),suggest=$('suggest');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduce.matches, inView=true, dirty=true, running=false, clock=0,last=0;
  let x=0,y=0,turn=0,elevation=0,press=null,prev,quietAt=0,releaseAt=0;
  let girl=null,weather=null,loaded=false,wardrobe=null,staticMode=false,daily=null,mostlyInView=true;
  const ids=['home','research','publications','about'];
  const names={ai:['FLARE','FLARE'],geometry:['非线性霍尔效应','nonlinear Hall effect'],transport:['线性磁阻','linear magnetoresistance']};
  let promptTimer,tracked=-1,shown=!!preference('sessionStorage','rt-suggested'),hideTimer,recommended=-1;
  list('.name').forEach(n=>n.textContent=profile.name);
  $('chinese').textContent=profile.zhName;$('year').textContent=new Date().getFullYear();
  $('profile-git').href=profile.github;$('profile-scholar').href=profile.scholar;
  if(profile.email){$('email').href='mailto:'+profile.email;$('email').textContent='Email';$('email').hidden=false}
  function closeNav(){
    $('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false');
  }
  $('menu').onclick=()=>{
    const open=$('nav').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open));
  };
  $('nav').onclick=closeNav;
  document.addEventListener('click',e=>{if(!e.target.closest('header'))closeNav()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeNav();greeting.hidden=true;suggest.hidden=true}});
  const vantage=$('view-angle');
  const views=[
    [0,0,'随动作','Follow'],
    [-.144,.008,'左侧','From the left'],
    [.144,.008,'右侧','From the right'],
    [.018,.128,'斜上方','From above']
  ];
  let angle=0,fadeName;
  function viewName(){
    const [, ,zh,en]=views[angle],next=views[(angle+1)%views.length],label=t(zh,en);
    $('view-name').textContent=label;
    vantage.toggleAttribute('data-custom',!!angle);
    vantage.title=t('切换视角 · '+label+' → '+next[2],'Change view · '+label+' → '+next[3]);
    vantage.setAttribute('aria-label',vantage.title);
    vantage.hidden=!look.motion||!girl||staticMode;
  }
  function cycleView(to){
    angle=to;viewName();
    clearTimeout(fadeName);vantage.setAttribute('data-label','');
    fadeName=setTimeout(()=>vantage.removeAttribute('data-label'),1280);
    dirty=true;start();
  }
  vantage.onclick=()=>cycleView((angle+1)%views.length);
  vantage.onkeydown=e=>{if(e.key==='Home'||e.key==='Escape'){e.preventDefault();cycleView(0)}};
  function setPaused(){
    viewName();
    $('animation').setAttribute('aria-label',paused?t('播放动画','Play animation'):t('暂停动画','Pause animation'));
    $('animation').title=$('animation').getAttribute('aria-label');
    $('animation').querySelector('use').setAttribute('href',paused?'#play':'#pause');
    $('animation').hidden=!look.motion&&!look.petals;
  }
  function translate(){
    document.documentElement.lang=t('zh-CN','en');
    list('[data-zh]').forEach(el=>el.textContent=el.dataset[lang]);
    $('language').setAttribute('aria-label',t('Switch to English','切换为中文'));
    $('menu').setAttribute('aria-label',t('导航','Menu'));
    touch.title=t('点发夹看穿搭，点吊坠读论文。拖动画面或用方向键换视角','Tap the hairpin for today’s look or the pendant for a paper. Drag or use the arrow keys to change view.');
    touch.setAttribute('aria-label',touch.title);
    setPaused();greeting.hidden=true;suggest.hidden=true;hideLook();
    clearTimeout(promptTimer);tracked=-1;
    renderSections(lang);updateScroll();labelLook();daily?.translate();
  }
  $('language').onclick=()=>{
    const section=$(currentSection());
    const old=section.getBoundingClientRect().top;
    lang=t('en','zh');preference('localStorage','rt-language',lang);translate();
    if(section.id!=='home')scrollBy({top:$(section.id).getBoundingClientRect().top-old,behavior:'instant'});
  };
  function bubble(el,msg,buttons=[]){
    if(el===greeting)hideLook();
    el.replaceChildren();el.hidden=false;
    if(el===suggest){
      const src=staticMode?wardrobe?.current?.image.src:girl?.avatar();
      if(src){const img=document.createElement('img');img.src=src;img.alt='';el.append(img)}
    }
    const text=document.createElement('p');text.textContent=msg;el.append(text);
    const close=document.createElement('button');close.className='dismiss';
    close.textContent='×';close.setAttribute('aria-label',t('关闭','Close'));close.onclick=()=>el.hidden=true;el.append(close);
    const actions=document.createElement('div');actions.className='actions';
    buttons.forEach(([label,fn])=>{
      const b=document.createElement('button');b.textContent=label;
      b.onclick=()=>{el.hidden=true;fn()};actions.append(b);
    });
    if(buttons.length)el.append(actions);
    if(el===greeting){
      clearTimeout(hideTimer);
      if(!buttons.length)hideTimer=setTimeout(()=>el.hidden=true,4500);
    }
  }
  const paperName=i=>names[profile.papers[i].topic]?.[lang==='zh'?0:1]||profile.papers[i].title;
  function offer(i){
    if(shown||document.hidden||document.querySelector('dialog[open]')||tracked!==i)return;
    shown=true;preference('sessionStorage','rt-suggested','yes');
    const topic=paperName(i);
    bubble(suggest,t('这篇关于'+topic+'的论文对你有帮助吗？要不要引用一下？',
      'Is our work on '+topic+' relevant to your research? Would you like the citation?'),[
      [t('查看 BibTeX','View BibTeX'),()=>showCitation(i)],
      [t('暂时不用','No thanks'),()=>{}]
    ]);
  }
  function currentSection(bar=document.querySelector('header').offsetHeight){
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-3){
      const target=$(location.hash.slice(1));
      return target?.closest('#publications')&&target.getBoundingClientRect().top>=-35?'publications':'about';
    }
    const threshold=bar+Math.max(90,innerHeight*.14);
    return ids.filter(id=>$(id)?.getBoundingClientRect().top<=threshold).pop()||'home';
  }
  function updateScroll(){
    const bar=document.querySelector('header').offsetHeight;
    const active=currentSection(bar);
    list('nav a').forEach(a=>{
      if(a.hash==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    });
    const papers=list('[data-paper]').filter(el=>!el.hidden);
    const candidate=papers.map(a=>({i:Number(a.dataset.paper),b:a.getBoundingClientRect()}))
      .filter(({b})=>Math.min(b.bottom,innerHeight)-Math.max(b.top,bar)>Math.min(b.height*.77,innerHeight*.39))
      .sort((a,b)=>Math.abs(a.b.top+a.b.height/2-innerHeight*.48)-Math.abs(b.b.top+b.b.height/2-innerHeight*.48))[0];
    const i=candidate?.i??-1;
    if(i!==tracked||document.hidden){
      clearTimeout(promptTimer);tracked=document.hidden?-1:i;
      if(!suggest.hidden)suggest.hidden=true;
      if(tracked>=0&&!shown&&window.top===window)promptTimer=setTimeout(()=>offer(i),9000);
    }
  }
  let scrollQueued=false;
  function onScroll(){
    if(scrollQueued)return;scrollQueued=true;
    requestAnimationFrame(()=>{scrollQueued=false;updateScroll()});
  }
  window.addEventListener('hashchange',onScroll);window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-filter],[data-related]'))onScroll();
    if(e.target.closest('[data-cite]')){suggest.hidden=true;shown=true;preference('sessionStorage','rt-suggested','yes')}
  });
  translate();
  const drawFallback=()=>{
    staticMode=true;viewName();daily?.update(false);
    if(wardrobe?.current)canvas.style.backgroundImage='url('+wardrobe.current.image.src+')';
  };
  const bg=$('scenery');
  let view=bg.dataset.scene||'window',pendingView='',change=0;
  // The first landscape is painted by CSS before the model is ready.
  // Wait for that same cached image so a shared window activity doesn't
  // finish on a blank backdrop over a slow connection.
  let windowReady=false;
  const firstScene=new Image();
  firstScene.src='assets/'+view+'.webp';
  firstScene.decode().then(()=>{windowReady=true},()=>{windowReady=true});
  function setView(plan){
    const {scene,phase}=plan;
    stage.dataset.phase=phase;
    stage.dataset.sky=plan.weather;
    stage.dataset.light=SakuraSeasons.scenes[scene][2];
    if(view===scene||pendingView===scene){
      if(view===scene&&pendingView){change++;pendingView=''}
      return;
    }
    const key=++change;
    pendingView=scene;
    const next=new Image();
    next.src='assets/'+scene+'.webp';
    next.decode().then(()=>{
      if(key!==change)return;
      pendingView='';view=scene;windowReady=true;
      bg.replaceChildren();
      if(!paused&&look.motion&&!reduce.matches&&bg.style.backgroundImage&&bg.animate){
        const old=document.createElement('span');
        old.style.backgroundImage=bg.style.backgroundImage;
        bg.append(old);
        const fade=old.animate([{opacity:1},{opacity:0}],{duration:850,easing:'ease-in-out',fill:'forwards'});
        fade.onfinish=()=>old.remove();
      }
      bg.style.backgroundImage='url("'+next.src+'")';
      bg.dataset.scene=stage.dataset.scene=view;
      girl?.moments?.surroundings(view,look.petals,wardrobe.current?.wind);
      daily?.skyLabel();
      dirty=true;start();
    }).catch(()=>{if(key===change)pendingView=''});
  }
  function labelLook(){
    const selection=wardrobe?.current;
    if(!selection)return;
    const {current,look:style,state}=selection;
    const btn=$('today'), icon=btn.querySelector('use'), label=btn.querySelector('span');
    btn.hidden=false;$('meteo-credit').hidden=!current;
    const title=t(...style.name)+' · '+t(...SakuraSeasons.scenes[selection.scene]);
    if(current){
      const [cn,en,type]=SakuraWardrobe.condition(current),degree=Math.round(current.temperature_2m)+'°';
      icon.setAttribute('href','#'+type);
      label.textContent=t('深圳 ','Shenzhen ')+degree;
      btn.title=t('深圳 · '+cn+' '+degree+'C','Shenzhen · '+en+' '+degree+'C')+' · '+title;
    }else{
      icon.setAttribute('href','#gem');label.textContent=t('今日穿搭','Today’s look');
      btn.title=title;
    }
    btn.setAttribute('aria-label',btn.title+' · '+t('查看穿搭','About this look'));
    stage.dataset.outfit=selection.id;stage.dataset.weather=state;
  }
  const card=$('outfit-card');
  function hideLook(){
    $('outfit-card').hidden=true;$('today').setAttribute('aria-expanded','false');
  }
  function showLook(){
    const selection=wardrobe?.current;
    if(!selection)return;
    const {current,look:style,state}=selection;
    react('happy',.66,.2,'star');
    greeting.hidden=true;
    const rainy=current&&SakuraWardrobe.condition(current)[2]==='rain';
    const talk=state==='live'&&selection.mode==='auto'&&style.weatherLine&&(selection.id==='garnet'||rainy)?style.weatherLine:style.line;
    bubble(card,t(...talk));
    card.querySelector('.dismiss').onclick=hideLook;
    $('today').setAttribute('aria-expanded','true');
    clearTimeout(hideTimer);
    const title=document.createElement('strong');
    title.textContent=t(...style.name);card.prepend(title);
    const viewName=document.createElement('div');viewName.className='window-name';
    viewName.textContent=t(...SakuraSeasons.scenes[selection.scene]);
    title.after(viewName);
    if(current){
      const temp=Math.round(current.temperature_2m),feels=Math.round(current.apparent_temperature);
      const [cn,en]=SakuraWardrobe.condition(current);
      const stamp=SakuraWardrobe.stamp(current.time*1000);
      const summary=document.createElement('div');summary.className='sky';
      summary.textContent=t('深圳 · '+cn+' '+temp+'°C · 体感 '+feels+'°C','Shenzhen · '+en+' '+temp+'°C · Feels like '+feels+'°C');
      card.append(summary);
      const credit=document.createElement('a');
      credit.target='_blank';credit.rel='noopener noreferrer';credit.href='https://open-meteo.com/';
      credit.textContent=(state==='cache'?t('上次更新 ','Last update '):'')+stamp+' · Open-Meteo ↗';
      card.append(credit);
    }
  }
  $('today').onclick=()=>{
    if(!card.hidden)hideLook();
    else showLook();
  };
  document.addEventListener('pointerdown',e=>{
    if(!card.hidden&&!e.target.closest('#outfit-card,#today'))hideLook();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideLook()});
  wardrobe=SakuraWardrobe.create(selection=>{
    setView(selection);
    if(girl){
      girl.wear(selection.id,selection.image,selection.look);
      girl.breeze(selection.current?.wind_speed_10m);
      girl.moments?.surroundings(view,look.petals,selection.wind);
    }
    if(staticMode)drawFallback();else canvas.style.backgroundImage='';
    if(!selection.refined)hideLook();
    labelLook();dirty=true;start();
  });
  function apply(next,simulation=''){
    look={...next};
    const ready=wardrobe.select(look.outfit,look.scene,simulation);
    if(girl)girl.ready=ready;
    girl?.moments?.surroundings(view,look.petals,wardrobe.current?.wind);
    girl?.colorHair(look.hair);daily?.update(look.motion&&!staticMode);setPaused();dirty=true;start();
  }
  // Only respond to the same-origin local owner preview, never to arbitrary embeds.
  if(location.hostname==='127.0.0.1'&&location.pathname.startsWith('/preview/')){
    window.addEventListener('message',e=>{
      if(e.source!==parent||e.origin!==location.origin)return;
      if(e.data?.type==='try-action'){
        if(typeof e.data.id==='string')daily?.run(e.data.id);
        return;
      }
      if(e.data?.type!=='try-style')return;
      const v=e.data.style;
      if(v&&/^#[0-9a-f]{6}$/i.test(v.hair)&&(v.scene==='auto'||SakuraSeasons.valid(v.scene))&&
        (v.outfit==='auto'||SakuraWardrobe.valid(v.outfit)))apply(v,e.data.demo);
    });
  }
  function start(){
    if(!loaded||running||!inView||document.hidden)return;
    running=true;last=0;requestAnimationFrame(frame);
  }
  // A glance has a short acquisition delay and a minimum fixation time.
  // Direct dragging remains independent of attention.
  let markX=0,markY=0,nextFix=0,watching=false,arrived=-20,visit=0;
  function notice(st,dt,active){
    if(active!==watching){
      watching=active;
      nextFix=clock+(active?.062:.138);
      if(active&&clock-arrived>2.6){arrived=clock;visit++}
    }
    if(clock>=nextFix){
      const delta=Math.hypot(markX-x,markY-y);
      if(!watching||delta>.055){
        markX=x;markY=y;
        nextFix=clock+(press?.054:delta>.45?.097:.162);
      }
    }
    const follow=rate=>1-Math.exp(-dt*rate);
    st.interest=((active?1:0)-(st.interest||0))*follow(active?10:3.8)+(st.interest||0);
    st.age+=dt;
    if(st.responses?.length&&st.age>3.5)st.responses.length=0;
    st.ack=((st.age<1.45?1:0)-(st.ack||0))*follow(st.age<1.45?7.7:2.7)+(st.ack||0);
    const eyes=follow(watching?22:9.7),neck=follow(watching?5.1:3.3);
    st.gazeX+=(markX-st.gazeX)*eyes;st.gazeY+=(markY-st.gazeY)*eyes;
    st.x+=(st.gazeX-st.x)*neck;st.y+=(st.gazeY-st.y)*neck;
    st.arrival=clock-arrived;
    st.visit=visit;
  }
  function frame(now){
    if(!inView||document.hidden){running=false;return}
    if(last&&now-last<15){requestAnimationFrame(frame);return}
    const dt=last?Math.min(.12,(now-last)*.001):.016;last=now;
    if(!paused)clock+=dt;
    if(!press&&now>releaseAt){turn*=Math.exp(-dt*5.4);elevation*=Math.exp(-dt*5.4)}
    if(!press&&now>quietAt){x=0;y=0}
    if(girl){
      const st=girl.state;
      st.still=paused;
      if(!paused&&look.motion){
        daily?.tick();
        notice(st,dt,!!press||now<quietAt);
      }
      if(!look.motion){
        st.x=st.y=st.gazeX=st.gazeY=st.turn=st.trailing=st.ack=st.interest=st.elevation=st.orbit=st.vantage=0;
        st.age=st.arrival=10;st.responses=[];st.react='';
        watching=false;markX=markY=0;arrived=-20;
      }
      const follow=1-Math.exp(-dt*(press?12:7.5));
      st.turn+=((look.motion?turn:0)-st.turn)*(paused?1:follow);
      const pan=paused?1:1-Math.exp(-dt*6.9);
      st.elevation+=((look.motion?elevation:0)-st.elevation)*(paused?1:follow);
      st.orbit+=((look.motion?views[angle][0]:0)-st.orbit)*pan;
      st.vantage+=((look.motion?views[angle][1]:0)-st.vantage)*pan;
      st.trailing+=(st.turn-st.trailing)*(paused?1:1-Math.exp(-dt*5.7));
      if(dirty||(!paused&&look.motion)){
        girl.pose(look.motion?clock:0);girl.render();
      }
    }
    if(!paused||dirty)weather.draw(clock,view,look.petals&&!paused,wardrobe?.current,girl?.moments?.response);
    dirty=false;
    if(paused||(!look.motion&&!look.petals)){running=false;return}
    requestAnimationFrame(frame);
  }
  $('animation').onclick=()=>{daily?.resetPause();paused=!paused;setPaused();dirty=true;start()};
  reduce.addEventListener('change',e=>{daily?.resetPause();paused=e.matches;setPaused();dirty=true;start()});
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;mostlyInView=entry.intersectionRatio>=.54;if(inView)start()},{threshold:[0,.54]}).observe(stage);
  document.addEventListener('visibilitychange',()=>{updateScroll();start()});
  let lastBurst=-5,reactionNumber=0;
  function react(kind,u,v,fx){
    if(!paused&&look.motion&&girl){
      const st=girl.state,list=st.responses??=[];
      st.react=kind;st.age=0;
      while(list.length&&clock-list[0].at>3.5)list.shift();
      const side=st.side||1;
      if(!list.some(e=>e.kind===kind&&e.side===side&&clock-e.at<.51)){
        if(list.length>7)list.shift();
        list.push({kind,side,at:clock,variant:(++reactionNumber*.618)%1});
      }
    }
    if(fx!=='quiet'&&!paused&&look.petals&&clock-lastBurst>.36){
      weather.burst(u,v,fx);lastBurst=clock;
    }
    dirty=true;start();
  }
  function recommend(){
    if(!profile.papers.length)return;
    recommended=recommended<0?Math.floor(Math.random()*profile.papers.length):(recommended+1+Math.floor(Math.random()*Math.max(1,profile.papers.length-1)))%profile.papers.length;
    const i=recommended,topic=profile.topics.find(q=>q.id===profile.papers[i].topic);
    const line=topic?topic.intro[lang].split(/[？?]/)[0].split(/[。.]/).at(-1).trim()+t('？','?'):profile.papers[i].title;
    react('nod',.57,.66,'star');
    bubble(greeting,line,[[t('读这篇','Read paper'),()=>focusPaper(i)],['BibTeX',()=>showCitation(i)],[t('换一篇','Another'),recommend]]);
  }
  $('discover').onclick=recommend;
  let taps=0;
  function tap(u=.56,v=.36){
    if(daily&&!staticMode)return daily.tap(u,v);
    const center=innerWidth>800?.56:.5;
    const r=(u-center)*stage.clientWidth/stage.clientHeight;
    if(Math.abs(r)>.51){react('nod',u,v,SakuraSeasons.scenes[view][2]==='stars'?'star':'petal');return}
    if(wardrobe.current&&r>.044&&r<.235&&v>.10&&v<.267){showLook();return}
    if(v>.56&&Math.abs(r)<.24){recommend();return}
    if(v<.225||Math.abs(r)>.184){
      react('happy',u,v,'heart');bubble(greeting,t('今天的风，把发带也吹起来啦。','Even my ribbons caught the breeze.'));
    }else{
      react(++taps%2?'wink':'happy',u,v,taps%2?'star':'heart');
      const lines=[t('要一起看看最近的研究吗？','Shall we explore some recent research?'),t('欢迎来访。窗边的位置给你留着呢。','Welcome! I saved you the window seat.'),t('点一下我的吊坠，挑篇论文读吧。','Tap my pendant for a paper to read.')];
      bubble(greeting,lines[taps%3]);
    }
  }
  function where(e){const box=stage.getBoundingClientRect();return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height]}
  document.addEventListener('pointermove',e=>{
    if(!inView||!loaded)return;
    const [u,v]=where(e);
    if(!press&&daily&&!staticMode){
      if(e.target===touch&&e.pointerType!=='touch')daily.move(u,v);else daily.move(-1,-1);
    }
    x=Math.tanh((u-(innerWidth>800?.56:.5))*2.1);y=Math.tanh((v-.335)*1.75);
    if(press||e.target===touch)quietAt=performance.now()+1650;
    else{x=0;y=0;quietAt=0}
    if(!paused&&look.petals&&prev&&u>=0&&u<=1&&v>=0&&v<=1)weather.wind(u,v,clamp(u-prev[0],-.06,.06),clamp(v-prev[1],-.06,.06));
    prev=[u,v];
    if(press&&press.id===e.pointerId){
      const dx=e.clientX-press.x,dy=e.clientY-press.y;
      if(Math.hypot(dx,dy)>6)press.dragged=true;
      if(!look.motion||!press.dragged)return;
      if(press.grip){
        if(!paused)press.grip(dx/stage.clientHeight,dy/stage.clientHeight,false);
        return;
      }
      if(press.tracing)return;
      // Resist at the edges. Reversing a long drag immediately moves the pose back.
      press.travel=clamp(press.travel+(e.clientX-press.last)/stage.clientHeight*1.42,-1.01,1.01);
      press.last=e.clientX;
      press.climb=clamp(press.climb+(press.lastY-e.clientY)/stage.clientHeight*2.84,-1.72,1.72);
      press.lastY=e.clientY;elevation=Math.tanh(press.climb);
      turn=.56*Math.tanh(press.travel/.56);
      x*=.58;y*=.55;dirty=true;start();
    }
  },{passive:true});
  touch.onpointerdown=e=>{
    if(e.button!==0||!loaded||press||!e.isPrimary)return;
    // A compatibility mousedown after a tap would move focus from the paper
    // back to this button. Vertical scrolling still uses CSS touch-action.
    if(e.pointerType==='touch'||e.pointerType==='pen')e.preventDefault();
    const held=girl?.state.turn||0;
    const [u,v]=where(e);
    const tracing=!paused&&weather?.tracing(clock)&&(u<.33||u>.75||v<.14);
    const grip=!paused&&look.motion&&!staticMode?daily?.grab(u,v):null;
    press={grip,tracing,id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,lastY:e.clientY,climb:Math.atanh(clamp(girl?.state.elevation||0,-.95,.95)),travel:.56*Math.atanh(clamp(held/.56,-.944,.944))};
    turn=held;elevation=girl?.state.elevation||0;daily?.move(-1,-1);touch.setPointerCapture(e.pointerId);
  };
  function relax(){
    if(press?.dragged&&press.grip)press.grip(0,0,true);
    press=null;releaseAt=0;quietAt=0;x=0;y=0;
    if(paused||!look.motion)turn=elevation=0;
    dirty=true;start();
  }
  touch.onpointerup=e=>{
    if(press&&e.pointerId===press.id){
      const click=!press.dragged&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<7;
      relax();
      if(click)tap(...where(e));
    }
  };
  touch.onpointercancel=touch.onlostpointercapture=e=>{if(press?.id===e.pointerId)relax()};
  window.addEventListener('blur',relax);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)relax()});
  touch.onclick=e=>{if(e.detail===0){
    const list=girl?.moments?.targets||[];
    const target=list.find(o=>o.name==='take'||o.name==='game'||o.name==='cat')||
      list.find(o=>['greet','doze','bow','palm','pane','souvenir','bell','curtain','fan','bud','note','sun','loop'].includes(o.name)||o.name.startsWith('soap'))||
      list.find(o=>o.name==='face');
    if(target){
      const offset=(canvas.getBoundingClientRect().left-stage.getBoundingClientRect().left)/stage.clientWidth;
      tap(target.u+offset,target.v);
    }else tap();
  }};
  touch.onkeydown=e=>{
    if(look.motion&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn=e.key==='ArrowLeft'?-.49:.49;
      else elevation=e.key==='ArrowDown'?-.85:.85;
      releaseAt=performance.now()+720;dirty=true;start();
      if(paused)setTimeout(()=>{if(!press&&performance.now()>=releaseAt)relax()},750);
    }
  };
  weather=createWeather($('back'),$('front'));
  try{girl=window.portrait=makePortrait(canvas,look.hair)}catch(err){console.warn('Static portrait mode',err);drawFallback()}
  if(girl?.moments){
    daily=wireDaily({girl,stage,canvas,touch,t,$,react,recommend,showLook,time:()=>clock,
      skyType:()=>SakuraSeasons.scenes[view][2],allowSky:()=>look.petals,
      wind:()=>wardrobe?.current?.wind,temperature:()=>wardrobe?.current?.current?.temperature_2m,
      enableTrace:()=>weather.beginTrace(clock,view),
      playSky:(u,v)=>{
        if(paused||!look.petals)return;
        weather.play(u,v,clock,view);girl.state.side=u<.52?-1:1;
        react('breeze',u,v,'quiet');
      },
      quiet:()=>{greeting.hidden=true;hideLook()},
      isPaused:()=>paused,
      resume:()=>{const wasPaused=paused;paused=false;setPaused();dirty=true;start();return wasPaused},
      restore:(stop=true)=>{if(stop)paused=true;setPaused();dirty=true;start()},
      canAuto:()=>window.top===window&&windowReady&&!pendingView&&mostlyInView&&look.motion&&look.daily!==false&&!reduce.matches&&!press&&
        greeting.hidden&&card.hidden&&suggest.hidden&&!document.querySelector('dialog[open]')&&currentSection()==='home'
    });
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();drawFallback()});
  canvas.addEventListener('webglcontextrestored',()=>{staticMode=false;viewName();canvas.style.backgroundImage='';daily?.update(look.motion);dirty=true;start()});
  loaded=true;apply(look);
  if(ids.includes(location.hash.slice(1)))requestAnimationFrame(()=>$(location.hash.slice(1)).scrollIntoView({behavior:'instant'}));
})();
