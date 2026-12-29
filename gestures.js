// One time base for physical gestures, the corresponding patch of the sky and
// guest input. Builders are lazy. Only the active sequence has visible meshes.
window.SakuraMoves=(()=>{
  'use strict';
  const entries=Object.create(null);
  function register(id,duration,timing,build,shadow){
    entries[id]={duration,timing,build,shadow};
  }
  const {PI,sin,cos,abs,max,min,exp}=Math;
  const mix3=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const offset=(a,x=0,y=0,z=0)=>[a[0]+x,a[1]+y,a[2]+z];
  function position(S,point){
    const [u,v]=S.point(S.table,...point);
    const ratio=S.canvas.offsetLeft/(S.canvas.clientWidth||1);
    return [u+ratio,v];
  }
  const face=(S,x,y,d)=>S.local(S.head,x,y,S.skull(x,y)+d);
  // Visit a point picked on a moving prop, lifting the wrist over the sleeve
  // on the way up. Offscreen positions stay inside the two-link reach.
  function lift(to,w,side,origin=1378){
    return [to[0]+side*(82*(1-w)+42*sin(PI*w)),origin+(to[1]-origin)*w,
      482+(to[2]-482)*w+98*sin(PI*w)];
  }
  function pulse(a,name,delay=2,hold=3.7){
    if(a.lowering||a.w<.8||a.t-(a.state[name]??-99)<delay)return false;
    a.state[name]=a.t;a.length=max(a.length,a.t+hold);return true;
  }
  const elapsed=(a,name)=>a.t-(a.state[name]??-99);
  // A local light that can be parented to a fingertip without adding scene
  // lights or changing the materials of other vignettes.
  function halo(S,parent,color,size){
    const t=S.tex(96,96,(c,w,h)=>{
      const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
      g.addColorStop(0,'#ffffff');g.addColorStop(.14,'#ffffffc7');g.addColorStop(.43,'#ffffff45');g.addColorStop(1,'#ffffff00');
      c.fillStyle=g;c.fillRect(0,0,w,h);
    });
    const b=new S.T.Sprite(new S.T.SpriteMaterial({map:t,color,transparent:true,depthWrite:false,blending:S.T.AdditiveBlending}));
    b.scale.set(size,size,1);parent.add(b);return b;
  }
  function leaf(S,p,color,accent,length,width,curl=9,notch=false){
    const {T,flat,surface}=S,home=S.joint(p,'Veined leaf');
    const back=new T.Color(accent),base=new T.Color(color);
    surface(home,'Leaf fold',18,21,(u,v)=>{
      const n=2*u-1,h=Math.pow(sin(PI*v),.61),x=h*width*n;
      const y=length*v-(notch?length*.19*exp(-n*n*32)*v**9:0);
      const z=curl*(.46*sin(PI*v)+.88*n*n*h-v**4*.72);
      const tone=.22+.55*v+.074*sin(u*6.2+v*2.2)+.14*exp(-n*n*89);
      const col=base.clone().lerp(back,tone);
      return [x,-y,z,u,v,col.r,col.g,col.b];
    },flat(0xffffff,{side:T.DoubleSide,vertexColors:true}));
    return home;
  }
  function note(a,type,detail={}){a.emit('scenery',{kind:type,...detail})}
  return {entries,register,mix3,offset,lift,position,face,pulse,elapsed,halo,leaf,note};
})();
(()=>{
  'use strict';
  const {register,mix3,offset,lift,face,pulse,elapsed,position,note}=SakuraMoves;
  const {sin,cos,PI,max,min,exp}=Math;

  register('wave',8.9,[.22,1.45,.33,.97,1.58],(S,parent,h)=>{
    const {smooth,windowed:win,blink,table}=S;
    function pose(a,s){
      const {t,state:b}=a,q=elapsed(a,'again');
      const hello=win(t,1.04,1.51,2.98,3.86),last=win(t,4.78,5.35,5.86,6.72);
      const echo=win(q,.02,.36,1.4,2.08);
      const count=t+sin(t*1.9)*.064;
      b.beat=.17*hello*sin(7.2*count)+.145*last*sin(6.31*t+.35)+.233*echo*sin(q*8);
      b.wave=max(hello,last,echo);
      b.nod=win(t,.37,.84,.95,1.63)+win(q,.17,.52,.73,1.14);
      b.settle=win(t,3.12,4.11,4.85,5.48)*(1-echo);
      const up=win(q,.09,.62,.98,1.54);
      return {look:.32*s.x+.2*b.settle,gazeX:.63*s.gazeX+.28*b.settle,down:.1*b.nod,gazeY:.52*s.gazeY,
        neck:.075*b.nod-.018*echo,tilt:-.059+.034*b.settle+.069*up,torso:.032,spine:-.022,
        lean:.045*b.nod,shift:14,smile:.43+.24*hello+.16*echo,blush:.2*echo,
        leftEye:win(q,.44,.55,.67,.9),squint:.11*b.wave,
        blink:max(blink(t,.79,1.1),blink(t,4.26),blink(t,7.32,1.2)),brow:.27*b.wave,part:.28*hello+.4*up};
    }
    function place(a,mark){
      const {state:b,w,t}=a;
      const arc=.21*sin(t*1.64)+b.beat;
      const center=[306+15*sin(t*2)-106*b.beat+49*b.settle,476+84*b.settle+9*cos(t*2.01)+6*b.nod,567+26*sin(2.8*t)];
      const fingers=b.beat+.045*sin(t*3);
      const tilt=-.14-arc*.64-.46*b.beat;
      const k=h.left.place({pose:'easeOut',to:'spread',at:lift(center,w,-1,1446),scale:1,
        frame:[[tilt,-.92*w+.24*(1-w),.13+.68*(1-w)],[-.25-.19*b.beat-.38*b.settle,.09,-1]],
        freedom:.92,pole:[353,1251,193],curl:w*(.918-.55*b.settle+.053*sin(2.71*t)),
        stroke:[.031*sin(6*t),fingers*.24,fingers*.39,fingers*.52]});
      mark('greet',table,...offset(k[1],0,88),119,145);
      S.response.waft={p:position(S,k[0]),force:.24*b.wave,dir:-1};
    }
    function tap(a,z){
      if(z!=='greet')return false;
      if(pulse(a,'again',1.76,3.95))note(a,'wave');return true;
    }
    return {pose,place,tap};
  });

  register('nap',16.6,[.25,2.02,.81,1.4,2.16],(S,parent,h)=>{
    const {windowed:win,smooth,blink,table}=S;
    function pose(a){
      const {t,state:b}=a,dt=elapsed(a,'wake');
      const waking=b.wake?smooth(0,.43,dt):0,reveal=win(dt,.12,.39,.71,1.2);
      const tired=win(t,1.1,3.4,10.98,12.7)*(1-waking);
      const slip=win(t,6.48,7.72,8.22,9.21)*(1-waking);
      const rest=win(t,1.18,2.64,13.12,14.67)*(1-.67*waking);
      const breathe=sin(1.42*t+.42)+.16*sin(2.96*t);
      const stir=win(t,11,11.33,11.7,12.22);
      const soft=win(t,2.82,3.81,4.7,5.27);
      const close=max(soft,win(t,5.42,6.27,10.96,11.89),win(t,11.94,12.09,12.35,12.67))*(1-waking);
      b.rest=rest;b.sleep=close;b.stir=max(stir,reveal);b.slip=slip;
      return {look:.47-.53*waking,down:.46*tired+.23*rest,gazeX:.77*rest-.52*waking,gazeY:.87*tired-.16*reveal,
        focus:.34*tired,narrow:tired,neck:.06+.12*tired+.062*slip-.061*reveal+.01*breathe,
        lean:.013+.102*rest+.045*slip+.004*breathe,spine:-.055*rest,shift:39*rest,
        sink:16*rest+12*slip+3*breathe*close,tilt:-.143*rest-.025*slip+.038*reveal,
        inhale:close*breathe*.82,blink:max(blink(t,1.38,1.48),blink(t,13.7),blink(dt,1.17),blink(dt,1.7)),
        asym:.33*reveal,brow:.42*reveal-.17*tired,close,part:.32*reveal+.12*tired,
        smile:.096*rest+.32*smooth(11.91,13.98,t)+.4*waking*smooth(1.18,2.1,dt),blush:.43*waking*smooth(.41,1.13,dt)};
    }
    function place(a,mark){
      const {state:b,w,t}=a;
      const tip=face(S,812-8*b.rest,399+65*(1-b.rest)+3*b.slip,20+81*(1-b.rest));
      const side=.21+.065*sin(t*.89)+.13*b.rest;
      const fingers=h.right.place({pose:'easeOut',to:'restCheek',curl:w*(.73+.27*b.rest),
        at:offset(lift(tip,w,1,1542),0,0,179*sin(PI*w)),scale:1,touch:true,pole:[1081,1226,160+164*w*w],freedom:1-.12*w,
        frame:[[-side,.1-1.06*w,.54-.86*w],[.83,.06,.72]],
        stroke:[0,.026+.033*b.rest,.063*b.rest,.078*b.rest]});
      mark('doze',table,...offset(fingers[1],-62,29),215,192);
      S.response.dream={p:position(S,offset(fingers[0],98,-35)),rest:b.sleep,wake:b.stir};
    }
    function tap(a,z){
      if(!['doze','face','eye-l','eye-r','crown','cheek-l','cheek-r','air'].includes(z))return false;
      if(!a.state.wake&&pulse(a,'wake',2,4)){
        a.length=a.t+4.12;note(a,'nap');
      }
      return true;
    }
    return {pose,place,tap};
  });

  register('ribbon',11.7,[.2,1.61,.51,.92,1.7],(S,parent,h)=>{
    const {windowed:win,smooth,blink,local,head,table,mix}=S;
    function pose(a){
      const {state:b,t}=a;
      const retry=elapsed(a,'repeat'),side=b.side??-1;
      const time=retry<60?retry+1.2:t;
      const k=sin(PI*smooth(1.54,3.32,time)),smoothOut=smooth(3.14,5.96,time);
      const raise=win(time,6.1,7.45,8.06,9.18),tug=win(time,7.2,7.82,8.02,8.81);
      b.tug=k+.79*tug;b.slide=smoothOut-.82*raise;b.lift=raise;
      const ripple=.028*k+.04*tug+.013*sin(time*6.1)*win(time,2.9,3.12,4.14,5.36);
      const attention=win(time,.32,.81,4.95,6.09)+win(time,6.32,7.15,8.12,8.44);
      const sway=side*(.058*attention-.035*k);
      const bright=win(time,4.07,4.93,5.08,5.72);
      return {look:side*.36*attention,down:.28+.21*smoothOut,focus:.46*b.slide,
        gazeX:side*(.84*attention+.05),gazeY:.14+.63*b.slide,neck:.021+.115*b.slide,
        tilt:sway-.048*side,spine:.026*side,shift:side*12,lean:.016+.063*b.slide,torso:side*.032,
        blink:max(blink(t,.43),blink(time,4.27,1.46),blink(time,8.53)),smile:.19+.26*bright+.22*smooth(8,9.2,time),
        squint:.125*k,asym:.21*side,blush:.19*bright,leftLock:side<0?-ripple:0,rightLock:side>0?ripple:0};
    }
    function place(a,mark){
      const {state:b,w,t}=a,sign=b.side??-1,right=sign>0;
      const hinge=local(head,right?887:412,right?403:458,175);
      const path=offset(hinge,sign*(b.tug*21-32*b.slide+16*sin(b.slide*PI)),267*b.slide-10*b.tug+4*sin(t),55+156*b.slide);
      const g=right?h.right:h.left;
      const take=win(t,.78,1.89,8.26,9.58);
      const tips=g.place({pose:'float',to:'ribbonPin',curl:take*(1-.71*b.slide),at:offset(lift(path,w,sign,1512),0,0,174*sin(PI*w)),
        anchor:[21+19*b.slide,-42,-53+23*b.slide],scale:1,
        pole:[655+sign*432,1262,171+192*w*w],freedom:1-.06*w,
        frame:[[-sign*(.33+.22*b.slide),-.93*w+.08*(1-w),.59-.93*w+.41*b.slide],[sign*.88,.03,.61]],
        stroke:[.059*b.tug,.04*b.tug,.03,.036]});
      mark('bow',table,...offset(tips[0],sign*14,13),123,111);
      S.response.twirl={p:position(S,tips[0]),tug:b.tug,slide:b.slide,sign};
    }
    function enter(a){a.state.side=a.index===1?1:-1}
    function tap(a,z){
      if(z!=='bow'&&!z.startsWith('hair-')&&!z.startsWith('ribbon-'))return false;
      if(!a.lowering&&a.t>1.5&&elapsed(a,'repeat')>4.8){
        const side=z==='bow'?a.state.side:z.endsWith('-l')?-1:1;
        if(side!==a.state.side){a.emit('other-side',{side});return true}
        if(a.state.slide<.13&&pulse(a,'repeat',3,10.55))note(a,'ribbon');
        else a.emit('other-side',{side});
      }
      return true;
    }
    return {pose,place,tap,enter};
  });
})();
