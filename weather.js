// Two transparent layers. The portrait's animation loop owns the clock.
(() => {
  'use strict';
  const { PI, sin, cos, min, max, exp, abs, sqrt, hypot } = Math;
  const tau = 2*PI, clamp = x => min(1,max(0,x));
  const smooth = x => (x=clamp(x),x*x*(3-2*x));
  const H = 500;

  // Paint the small sprites once. One unit is the radius of the crisp silhouette.
  function sprite(paint,soft=false) {
    const image=document.createElement('canvas');
    image.width=image.height=96;
    const c=image.getContext('2d');
    c.setTransform(24,0,0,24,48,48);
    if(soft)c.filter='blur(3.1px)';
    paint(c);
    return image;
  }
  function gradient(c,from,to,colors) {
    const g=c.createLinearGradient(...from,...to);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function petal(c,reverse=false) {
    c.beginPath();
    c.moveTo(-1,.15);
    c.bezierCurveTo(-.58,-.20,-.28,-.71,.41,-.55);
    c.quadraticCurveTo(.84,-.48,.99,-.22);
    c.quadraticCurveTo(.87,-.22,.71,-.04);
    c.quadraticCurveTo(.94,-.085,1,.025);
    c.bezierCurveTo(.77,.57,.20,.68,-.33,.43);
    c.quadraticCurveTo(-.69,.23,-1,.15);
    c.fillStyle=gradient(c,[-.2,-.52],[.04,.59],reverse?
      ['#fff2f3','#ffcade','#f58bb4','#ffc5dd']:['#fffefa','#ffedf4','#ffbdd9','#f590bc']);
    c.fill();
    c.lineWidth=.037; c.strokeStyle='#e884b485'; c.stroke();
    c.beginPath(); c.moveTo(-.97,.15);
    c.bezierCurveTo(-.57,.12,-.20,.23,.72,-.06);
    c.lineWidth=.053; c.strokeStyle='#ffffffb0'; c.stroke();
    c.beginPath(); c.moveTo(-.55,-.074);
    c.quadraticCurveTo(.07,-.71,.63,-.37);
    c.lineWidth=.061; c.strokeStyle='#fffdf9cf'; c.stroke();
  }
  function heart(c) {
    c.beginPath(); c.moveTo(0,.93);
    c.bezierCurveTo(-.19,.69,-1.02,.2,-.99,-.32);
    c.bezierCurveTo(-.96,-.94,-.30,-1.04,0,-.48);
    c.bezierCurveTo(.30,-1.04,.96,-.94,.99,-.32);
    c.bezierCurveTo(1.02,.2,.19,.69,0,.93);
    c.fillStyle=gradient(c,[-.35,-.91],[.12,.9],['#ffd3dc','#ff89a7','#ee4d87']);
    c.fill(); c.strokeStyle='#fff6ef'; c.lineWidth=.10; c.stroke();
    c.beginPath(); c.ellipse(-.52,-.46,.19,.099,-.64,0,tau);
    c.fillStyle='#fffbee'; c.fill();
  }
  function shine(c,gold,star) {
    const color=gold?'255,188,69':'156,214,255';
    const g=c.createRadialGradient(0,0,0,0,0,1.92);
    g.addColorStop(0,'rgba('+color+',.99)'); g.addColorStop(.26,'rgba('+color+',.58)');
    g.addColorStop(.59,'rgba('+color+',.13)'); g.addColorStop(1,'rgba('+color+',0)');
    c.fillStyle=g; c.fillRect(-2,-2,4,4);
    c.beginPath();
    if(star) {
      c.moveTo(0,-1.12);
      for(let i=0;i<4;i++) {
        c.bezierCurveTo(.115,-.26,.20,-.14,1.12,0);
        c.rotate(PI/2);
      }
      c.lineWidth=.125; c.strokeStyle=gold?'#ffbf4c':'#c4e5ff'; c.stroke();
    } else c.arc(0,0,.38,0,tau);
    c.fillStyle=gold?'#fffdeb':'white'; c.fill();
  }
  let atlas;
  function sprites() {
    return atlas ||= {
      pink:sprite(c=>petal(c)),rose:sprite(c=>petal(c,true)),soft:sprite(c=>petal(c),true),
      heart:sprite(heart),star:sprite(c=>shine(c,true,true)),sun:sprite(c=>shine(c,true,false)),
      blue:sprite(c=>shine(c,false,true)),ice:sprite(c=>shine(c,false,false))
    };
  }

  window.createWeather=function createWeather(backCanvas,frontCanvas) {
    const back=backCanvas.getContext('2d'),front=frontCanvas.getContext('2d'), art=sprites();
    let W=800, unit=1, last, current, enabledLast=false, ambient=[], extra=[], seed=91271;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    const between=(a,b)=>a+(b-a)*random();
    const resize=()=>{
      const w=backCanvas.clientWidth,h=backCanvas.clientHeight;
      if(!w||!h)return;
      const dpr=min(window.devicePixelRatio||1,2);
      const prior=W;
      W=H*w/h;
      unit=min(1.16,max(.68,sqrt(W/800)));
      for(const p of [...ambient,...extra])p.x*=W/prior;
      for(const c of [back,front]) {
        const sx=Math.round(w*dpr),sy=Math.round(h*dpr);
        if(c.canvas.width!==sx)c.canvas.width=sx;
        if(c.canvas.height!==sy)c.canvas.height=sy;
        c.setTransform(sx/W,0,0,sy/H,0,0);
        c.imageSmoothingQuality='high';
      }
    };
    const observer=new ResizeObserver(resize);
    observer.observe(backCanvas);
    observer.observe(frontCanvas);
    resize();
    function stamp(c,icon,x,y,r,alpha,angle=0,tilt=1) {
      if(alpha<.009||r<.15)return;
      c.save(); c.globalAlpha=clamp(alpha); c.translate(x,y); c.rotate(angle);
      c.drawImage(icon,-2*r,-2*r*tilt,4*r,4*r*tilt);
      c.restore();
    }
    function reset(scene) {
      const stars=scene==='stars',dust=scene==='room';
      const n=stars?46:dust?32:scene==='sakura'?26:15;
      ambient=Array.from({length:n},(_,i)=>{
        const near=i%5===0,depth=near?between(.83,1):between(.08,.78);
        return {
          x:(i+random())/n*W,y:random()*H,
          phase:random()*tau, speed:between(.58,1.37),depth,near,
          r:stars?between(1.9,4.2):dust?between(2.3,5.8):(5.4+depth*10)*between(.94,1.36),
          soft:near&&i%10===0, glint:i%5===2||i%9===0, wx:0,wy:0,spin:0
        };
      });
    }
    function stampPetal(c,p,x,y,r,t,alpha) {
      const phase=p.phase+t*p.speed;
      const turn=1.45*phase+.44*sin(phase*.85)+p.spin;
      const tilt=cos(turn);
      const angle=-.55+sin(phase)*.96+.34*sin(phase*1.47)+p.spin*.46;
      stamp(c,p.soft?art.soft:tilt<0?art.rose:art.pink,x,y,r,alpha,angle,.18+.87*abs(tilt));
    }
    function air(p,dt) {
      p.x+=p.wx*dt; p.y+=p.wy*dt;
      const drag=exp(-3.2*dt);
      p.wx*=drag; p.wy*=drag; p.spin*=exp(-1.85*dt);
    }
    function ambientFrame(t,dt,scene) {
      const stars=scene==='stars',dust=scene==='room';
      for(const p of ambient) {
        const phase=t*p.speed+p.phase;
        const z=p.depth,c=p.near ? front : back;
        if(!stars) {
          const speed=dust ? .22 : .59+.67*z;
          p.x+=dt*unit*speed*(-24+24*cos(phase)+9*sin(.83*t+p.phase));
          p.y+=dt*speed*(dust?-19+17*sin(phase):21+11*z+11*cos(1.68*phase));
        }
        air(p,dt);
        if(p.x< -26)p.x=W+24; else if(p.x>W+26)p.x=-24;
        if(p.y< -26)p.y=H+24; else if(p.y>H+26)p.y=-24;
        const x=p.x+(stars?4:8)*sin(.63*phase),y=p.y+4*cos(phase*.91);
        const clear=p.near?smooth((hypot((x/W-.52)*4.9,(y/H-.39)*4.05)-.53)*1.48):1;
        const r=p.r*unit;
        if(stars||dust) {
          const k=.5+.5*sin(phase*1.75), strength=(dust ? .73 : .8)*(.34+.66*k)*clear;
          stamp(c,dust?art.sun:art.ice,x,y,r,strength);
          if(p.glint) stamp(c,dust?art.star:art.blue,x,y,r*(1.42+1.05*k),strength*k**4,phase*.08);
        } else {
          stampPetal(c,p,x,y,r,t,(p.soft ? .7 : .69+z*.29)*clear);
        }
      }
    }
    // A tapered trail fades from its head toward the end, all behind the portrait.
    function meteor(t,period,offset,x0,y0,size) {
      const u=((t+offset)%period)/1.38;
      if(u>=1||u<0)return;
      const x=W*(x0-.72*u),y=H*(y0+.47*u+.08*u*u);
      const len=unit*size*min(142,245*u),a=smooth(u/.24)*smooth((1-u)/.51);
      const angle=Math.atan2(-(0.47+.16*u)*H,.72*W);
      back.save(); back.translate(x,y); back.rotate(angle); back.globalAlpha=a;
      back.fillStyle=gradient(back,[0,0],[len||1,0],['#fff','#c2eaffaa','#a5d3ff00']);
      back.beginPath(); back.moveTo(0,1.35*size); back.lineTo(len,0); back.lineTo(0,-1.35*size);
      back.closePath(); back.fill(); back.restore();
      stamp(back,art.blue,x,y,5.2*unit*size,a,angle+.59);
      stamp(back,art.ice,x,y,9.6*unit*size,.36*a);
    }
    // Rain is behind the figure. Long, light streaks are beyond the glass,
    // while the nearer beads on the pane hesitate, join and move again.
    const drops=Array.from({length:136},(_,i)=>({
      u:random(),v:random(),r:between(.67,2.08),rate:between(.51,1.1),
      phase:random()*tau,kind:i%4
    }));
    function drizzle(t,plan){
      const heavy=plan?.current?.weather_code>=95;
      const breeze=clamp((plan?.wind||8)/35),dark=current==='lantern';
      const n=heavy?drops.length:96;
      back.save();back.lineCap='round';back.strokeStyle=dark?'#d6e7ff':'#f7fdff';
      for(let i=0;i<n;i++){
        const p=drops[i],r=unit*p.r,phase=p.phase+t*p.rate;
        if(!p.kind){
          const s=(t*.052*p.rate+p.v)%1,x=p.u*W+1.8*sin(phase*.64);
          const y=H*(s-.019*sin(8*PI*s)),a=.73*smooth(s*14)*smooth((1-s)*5);
          back.beginPath();back.moveTo(x+.37,y-33*r);
          back.quadraticCurveTo(x-.64,y-11*r,x,y+2*r);
          back.lineWidth=r*.75;back.globalAlpha=a*.29;back.stroke();
          back.globalAlpha=a*.72;back.lineWidth=.77;
          back.beginPath();back.ellipse(x,y,r,1.46*r,-.14,.4,4.1);back.stroke();
          stamp(back,dark?art.sun:art.ice,x+.38*r,y+.9*r,2.25*r,a*.58);
        }else{
          const k=(p.v+t*p.rate*(.41+.19*p.kind))%1;
          const y=(H+60)*k-30;
          const slope=(.087+.20*breeze)+.023*sin(1.1*t);
          const x=(p.u*W-slope*y+W)%W;
          const l=(heavy?18:12)*r;
          back.globalAlpha=(dark?.235:.365)*p.rate;
          back.lineWidth=.28+.4*r;
          back.beginPath();back.moveTo(x+l*slope,y-l);back.lineTo(x,y);back.stroke();
        }
      }
      back.restore();
    }
    function vapour(t){
      back.save();
      for(let i=0;i<3;i++){
        const px=(.42+.35*sin(.117*t+2.1*i))*W,py=(.27+.21*i)*H;
        back.setTransform(back.canvas.width/W,0,0,back.canvas.height/H,0,0);
        back.translate(px,py);back.scale(1,.22);
        const g=back.createRadialGradient(0,0,5,0,0,W*.57);
        g.addColorStop(0,'#eff9ff65');g.addColorStop(1,'#f0ffff00');back.fillStyle=g;
        back.fillRect(-W,-W,2*W,2*W);
      }
      back.restore();
    }
    // The small, temporary drawings live only in this tab. A hand moving
    // over the edges of the window extends a constellation or a rain trail.
    let strokes=[],until=-1,lastMark=-1,kind='petals',shooting=-9,loops=0,cascade=0;
    const drawing={
      stars:[[.78,.31],[.83,.245],[.87,.325],[.924,.254],[.904,.196]],
      rain:[[.286,.299],[.327,.251],[.349,.304],[.31,.36],[.272,.323]],
      lamps:[[.865,.44],[.921,.327],[.877,.248],[.803,.256],[.798,.338]],
      petals:[[.859,.205],[.92,.366],[.818,.484],[.78,.346],[.886,.277]]
    };
    function ink(x,y,t,manual=false){
      if(!Number.isFinite(x+y)||x<0||y<0||x>1||y>1)return;
      const p=strokes.at(-1),distance=p?hypot((x-p.x)*W,(y-p.y)*H):999;
      if(!manual&&(t-lastMark<.047||distance<(kind==='stars'?33:kind==='rain'?8:16)))return;
      if(!manual&&abs(x-.54)<.158&&y<.51)return;
      if(kind==='stars'&&(!p||p.set!==loops||distance>144))cascade=0;
      const connect=!!p&&p.set===loops&&distance<144&&t-p.at<1.27;
      strokes.push({x,y,at:t,seed:random()*tau,connect,set:loops});
      lastMark=t;
      if(kind==='stars'&&++cascade%5===0)shooting=t;
      if(strokes.length>46)strokes.shift();
    }
    function play(x,y,t,scene){
      kind=window.SakuraSeasons.scenes[scene]?.[2]||'petals';
      if(t>until){loops++;cascade=0}
      until=t+7.6;
      if(x==null){
        loops++;cascade=0;
        const path=drawing[kind]||drawing.petals;
        path.forEach(([u,v],i)=>ink(u,v,t+.134*i,true));
      }else ink(x,y,t,true);
      if(kind==='blossom'||kind==='petals')burst(x??.86,y??.32,'petal');
      if(kind==='sunset'||kind==='dust'||kind==='mist')burst(x??.87,y??.29,'star');
      return kind;
    }
    function illumination(t){
      const star=kind==='stars',rain=kind==='rain';
      const life=star?5.8:rain?1.8:3.6;
      while(strokes.length&&t-strokes[0].at>life)strokes.shift();
      const c=front;
      c.save();
      for(let i=0;i<strokes.length;i++){
        const p=strokes[i],dt=t-p.at;
        if(dt<0)continue;
        const u=dt/life,glow=smooth(dt*9)*smooth((1-u)*3.2);
        let x=p.x*W,y=p.y*H;
        if(star||rain){
          const prev=strokes[i-1];
          if(prev&&p.connect){
            const w=smooth(dt*10),sx=prev.x*W,sy=prev.y*H;
            c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+(x-sx)*w,sy+(y-sy)*w);
            c.strokeStyle=star?'#f3f5ff':'#e0f4ff';c.lineWidth=unit*(star?1.13:2.25);
            c.globalAlpha=glow*(star?.84:.66);c.stroke();
          }
          if(star){
            const pulse=.5+.5*cos(p.seed+dt*3.9);
            stamp(c,art.ice,x,y,unit*12,glow*.9);
            stamp(c,art.blue,x,y,unit*(6.2+2.45*pulse),glow,.56*sin(u*PI));
          }else{
            const r=(1-(1-u)**2)*43*unit;
            c.strokeStyle='#efffff';c.lineWidth=1.57*(1-u)+.55;
            c.globalAlpha=.93*glow*(1-u);
            c.beginPath();c.ellipse(x,y+7*u,r,.48*r,-.069,0,tau);c.stroke();
            stamp(c,art.ice,x,y+u*u*59,4.6*unit,glow);
            if(dt<.75)for(let j=0;j<4;j++){
              const a=j*1.57+p.seed;
              stamp(c,art.blue,x+56*dt*cos(a),y-(100+40*sin(a))*dt+171*dt*dt,3.5*unit,glow*(1-dt/.75));
            }
          }
        }else{
          x+=unit*17*(sin(dt*2.1+p.seed)-sin(p.seed));
          y-=unit*(52*u+10*sin(4*dt+p.seed));
          const brightness=glow*(.82+.18*cos(6.6*dt+p.seed));
          if(kind==='petals'||kind==='blossom'){
            stamp(c,sin(p.seed)>0?art.pink:art.rose,x,y,unit*(6+3*sin(p.seed)),brightness,2*u+p.seed,.38+.66*abs(sin(4.2*dt)));
          }else{
            stamp(c,art.sun,x,y,unit*(12+5*cos(p.seed)),brightness*.86);
            stamp(c,art.star,x,y,unit*4.5,brightness,dt*.23+p.seed);
          }
        }
      }
      c.restore();
      if(star&&t-shooting<1.39&&t>=shooting)meteor(t,40,-shooting,.935,.078,1.36);
    }

    function wind(x,y,dx,dy) {
      if(!Number.isFinite(x+y+dx+dy))return;
      const ux=dx*W, uy=dy*H, amount=hypot(ux,uy);
      if(amount<.01)return;
      if(enabledLast&&last<until)ink(x,y,last);
      const apply=(p,k)=>{
        const a=(p.x-(x-.5*dx)*W)/(132*unit), b=(p.y-(y-.5*dy)*H)/(116*unit);
        const w=exp(-.84*(a*a+b*b))*k*min(1,72/amount);
        const vx=p.wx+w*(1.7*ux-.33*b*amount);
        const vy=p.wy+w*(1.43*uy+(.23*a-.25)*amount);
        const speed=max(1,hypot(vx,vy)/(173*unit));
        p.wx=vx/speed; p.wy=vy/speed;
        p.spin=min(1.4,max(-1.4,p.spin+w*(ux*.009-uy*.005)));
      };
      if(enabledLast)for(const p of ambient)apply(p,current==='stars' ? .08 : .71+p.depth*.34);
      for(const p of extra)apply(p,.48);
    }
    function burst(x,y,kind='star') {
      if(!Number.isFinite(x+y))return;
      const petal=kind==='petal',heart=kind==='heart';
      const n=petal?14:heart?6:9;
      for(let i=0;i<n;i++) {
        const a=(i+between(-.22,.22))*tau/n, v=between(68,160)*unit;
        extra.push({
          x:x*W,y:y*H, kind, phase:random()*tau, age:-between(0,.18), speed:between(2.1,4.5),
          vx:cos(a)*v*(heart ? .84 : 1),vy:sin(a)*v*(heart ? .51 : .78)-(heart?97:65)*unit,
          r:unit*between(4.9,heart?11.9:petal?13:10), life:between(.81,1.23)*(petal?1.8:heart?1.39:1),
          wx:0,wy:0,spin:0
        });
      }
      if(extra.length>64)extra.splice(0,extra.length-64);
    }
    function bursts(dt) {
      for(let i=extra.length-1;i>=0;i--) {
        const p=extra[i], u=(p.age+=dt)/p.life;
        if(u>=1){extra.splice(i,1);continue;}
        if(u<0)continue;
        const petal=p.kind==='petal',heart=p.kind==='heart',phase=p.phase+p.age*p.speed;
        const drag=exp(-dt*(petal?1.46:heart ? .95 : 1.79));
        p.vx*=drag; p.vy=p.vy*drag+dt*unit*(petal?138:heart?-31:89);
        p.x+=dt*(p.vx+(petal?27:heart?13:0)*sin(phase)); p.y+=dt*p.vy;
        air(p,dt);
        const k=smooth(u/.12)*smooth((1-u)/.4), r=p.r*(.5+.5*k);
        if(petal)stampPetal(front,p,p.x,p.y,r,p.age,k);
        else if(heart)stamp(front,art.heart,p.x,p.y,r,k,.26*sin(phase)+p.spin*.25);
        else stamp(front,art.star,p.x,p.y,r*(1+.18*sin(phase*3)),k,.81*p.age+p.phase*.18);
      }
    }
    function draw(t,scene,enabled=true,plan=null) {
      const dt=last===undefined?0:min(.065,max(0,t-last));
      last=t;
      for(const c of [back,front]) c.clearRect(0,0,W,H);
      const type=window.SakuraSeasons.scenes[scene]?.[2]||'petals';
      const layer=type==='stars'?'stars':type==='blossom'?'sakura':type==='petals'?'window':'room';
      if(scene!==current){
        current=scene;reset(layer);
        if(type!==kind){strokes=[];until=-1;shooting=-9;extra=[]}
        kind=type;
      }
      enabledLast=enabled;
      if(enabled) {
        if(type==='rain')drizzle(t,plan);
        else{
          if(type==='mist')vapour(t);
          ambientFrame(t,dt,layer);
        }
        if(type==='stars') {
          meteor(t,6.9,.32,.99,.01,1);
          meteor(t,10.9,6.3,.63,-.05,.68);
        }
      }
      if(enabled){
        if(extra.length)bursts(dt);
        if(strokes.length)illumination(t);
      }else{extra=[];strokes=[];until=-1}
    }
    return {draw,wind,burst,play,tracing:t=>enabledLast&&t<until};
  };
})();
