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
  let x=0,y=0,turn=0,press=null,prev,quietAt=0,releaseAt=0;
  let girl=null,weather=null,loaded=false;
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
  function setPaused(){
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
    touch.title=t('点点脸颊、头发或吊坠，也可以左右拖动','Tap her cheek, hair or pendant, or drag to turn');
    touch.setAttribute('aria-label',touch.title);
    setPaused();greeting.hidden=true;suggest.hidden=true;
    clearTimeout(promptTimer);tracked=-1;
    renderSections(lang);updateScroll();
  }
  $('language').onclick=()=>{
    const section=$(currentSection());
    const old=section.getBoundingClientRect().top;
    lang=t('en','zh');preference('localStorage','rt-language',lang);translate();
    if(section.id!=='home')scrollBy({top:$(section.id).getBoundingClientRect().top-old,behavior:'instant'});
  };
  function bubble(el,msg,buttons=[]){
    el.replaceChildren();el.hidden=false;
    if(el===suggest){
      const img=document.createElement('img');img.src=girl?.avatar()||window.sakuraTexture;img.alt='';el.append(img);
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
      return location.hash==='#publications'&&$('publications').getBoundingClientRect().top>=-35?'publications':'about';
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
    canvas.style.backgroundImage='url('+window.sakuraTexture+')';
    touch.title=t('轻触打招呼','Tap to say hello');touch.setAttribute('aria-label',touch.title);
  };
  const bg=$('scenery');
  function apply(next){
    look={...next};
    bg.style.backgroundImage='url("assets/'+look.scene+'.webp")';
    girl?.colorHair(look.hair);setPaused();dirty=true;start();
  }
  // Only respond to the same-origin local owner preview, never to arbitrary embeds.
  if(location.hostname==='127.0.0.1'&&location.pathname.startsWith('/preview/')){
    window.addEventListener('message',e=>{
      if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='try-style')return;
      const v=e.data.style;
      if(v&&/^#[0-9a-f]{6}$/i.test(v.hair)&&['window','room','sakura','stars'].includes(v.scene))apply(v);
    });
  }
  function start(){
    if(!loaded||running||!inView||document.hidden)return;
    running=true;last=0;requestAnimationFrame(frame);
  }
  function frame(now){
    if(!inView||document.hidden){running=false;return}
    if(last&&now-last<1000/36){requestAnimationFrame(frame);return}
    const dt=last?Math.min(.08,(now-last)*.001):.016;last=now;
    if(!paused)clock+=dt;
    if(!press&&now>releaseAt)turn*=Math.exp(-dt*2.35);
    if(now>quietAt){x=0;y=0}
    if(girl){
      let st=girl.state,k=1-Math.exp(-dt*8);
      if(!paused&&look.motion){
        st.x+=(x-st.x)*k;st.y+=(y-st.y)*k;st.age+=dt;
      }
      if(!look.motion){st.x=0;st.y=0;st.age=10}
      st.turn+=((look.motion?turn:0)-st.turn)*(paused?1:k);
      if(dirty||(!paused&&look.motion)){
        girl.pose(look.motion?clock:0);girl.render();
      }
    }
    if(!paused)weather.draw(clock,look.scene,look.petals);
    dirty=false;
    if(paused||(!look.motion&&!look.petals)){running=false;return}
    requestAnimationFrame(frame);
  }
  $('animation').onclick=()=>{paused=!paused;setPaused();dirty=true;start()};
  reduce.addEventListener('change',e=>{paused=e.matches;setPaused();dirty=true;start()});
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)start()}).observe(stage);
  document.addEventListener('visibilitychange',()=>{updateScroll();start()});
  function react(kind,u,v,fx){
    if(!paused&&look.motion&&girl){girl.state.react=kind;girl.state.age=0}
    if(!paused&&look.petals)weather.burst(u,v,fx);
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
    const center=innerWidth>800?.56:.5;
    const r=(u-center)*stage.clientWidth/stage.clientHeight;
    if(Math.abs(r)>.51){react('nod',u,v,look.scene==='stars'?'star':'petal');return}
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
    x=clamp((u-(innerWidth>800?.56:.5))*2);y=clamp((v-.335)*1.75);
    quietAt=performance.now()+2700;
    if(!paused&&look.petals&&prev&&u>=0&&u<=1&&v>=0&&v<=1)weather.wind(u,v,clamp(u-prev[0],-.06,.06),clamp(v-prev[1],-.06,.06));
    prev=[u,v];
    if(press&&press.id===e.pointerId&&look.motion){
      const dx=e.clientX-press.x;if(Math.abs(dx)>5)press.dragged=true;
      turn=clamp(press.turn+dx/stage.clientHeight*1.9,-.56,.56);dirty=true;start();
    }
  },{passive:true});
  touch.onpointerdown=e=>{
    if(e.button!==0||!loaded)return;
    press={id:e.pointerId,x:e.clientX,turn};touch.setPointerCapture(e.pointerId);
  };
  touch.onpointerup=e=>{
    if(press&&e.pointerId===press.id){
      if(!press.dragged)tap(...where(e));press=null;releaseAt=performance.now()+600;
    }
  };
  touch.onpointercancel=()=>{press=null;releaseAt=0};
  touch.onclick=e=>{if(e.detail===0)tap()};
  touch.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();turn=e.key==='ArrowLeft'?-.55:.55;releaseAt=performance.now()+900;dirty=true;start();
    }
  };
  weather=createWeather($('back'),$('front'));
  try{girl=window.portrait=makePortrait(canvas,look.hair)}catch(err){console.warn('Static portrait mode',err);drawFallback()}
  canvas.addEventListener('webglcontextlost',drawFallback);
  canvas.addEventListener('webglcontextrestored',()=>{canvas.style.backgroundImage='';dirty=true;start()});
  loaded=true;apply(look);
  if(ids.includes(location.hash.slice(1)))requestAnimationFrame(()=>$(location.hash.slice(1)).scrollIntoView({behavior:'instant'}));
})();
