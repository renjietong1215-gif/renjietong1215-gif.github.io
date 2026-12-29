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

  register('ribbon',12.88,[.021,1.97,.51,.95,2.25],(S,parent,h)=>{
    const {windowed:win,smooth,blink,local,head,table,mix}=S;
    // Corresponding to the raised lapel, braid, or cape under the curl.
    // Offset only the lower contact. The ribbon lives in the head frame.
    const collar={maple:53,magnolia:-4,lilac:11,hydrangea:18,celeste:20,
      knit:0,rose:5,jade:5,garnet:53,nocturne:-9,iris:6};
    function pose(a){
      const {state:b,t}=a;
      const retry=elapsed(a,'repeat'),side=b.side??-1;
      const time=b.from?retry+1.86:t;
      const blend=b.from?smooth(0,.66,retry):1;
      const k=sin(PI*smooth(1.54,3.32,time)),smoothOut=smooth(3.14,5.96,time);
      const raise=win(time,6.08,7.54,8.22,9.96),tug=win(time,7.24,7.84,8.08,8.95);
      b.tug=k+.79*tug;b.slide=smoothOut-raise;
      b.grasp=win(time,1.69,2.173,8.49,9.65)*(1-smooth(.018,.46,b.slide));
      if(blend<1){
        b.tug=mix(b.from.tug,b.tug,blend);
        b.slide=mix(b.from.slide,b.slide,blend);
        b.grasp=mix(b.from.grasp,b.grasp,blend);
      }
      b.pull=b.grasp*(.52+.48*b.tug);
      const ripple=.028*k+.04*tug+.013*sin(time*6.1)*win(time,2.9,3.12,4.14,5.36);
      const attention=win(time,.32,.81,4.95,6.09)+win(time,6.32,7.15,8.12,8.44);
      const sway=side*(.058*attention-.035*k);
      const bright=win(time,4.07,4.93,5.08,5.72);
      const act={look:side*.36*attention,down:.28+.21*smoothOut,focus:.46*b.slide,
        gazeX:side*(.84*attention+.05),gazeY:.14+.63*b.slide,neck:.021+.115*b.slide,
        tilt:sway-.048*side,spine:.026*side,shift:side*12,lean:.016+.063*b.slide,torso:side*.032,
        blink:max(blink(t,.43),blink(time,4.27,1.46),blink(time,8.53)),smile:.19+.26*bright+.22*smooth(8,9.2,time),
        squint:.125*k,asym:.21*side,blush:.19*bright,leftLock:side<0?-ripple:0,rightLock:side>0?ripple:0};
      if(blend<1)for(const k in act)act[k]=mix(b.from.face[k],act[k],blend);
      b.face=act;
      return {...act,ribbonPull:side*b.pull,brush:side*smooth(.72,1,b.slide)*smooth(.8,1,a.w)};
    }
    function place(a,mark){
      const {state:b,w,t}=a,sign=b.side??-1,right=sign>0;
      // Grip the free silk loop between the index pad and thumb. Open
      // before running the fingers down the curl, then re-grip on return.
      const p=b.pull,v=b.slide,contact=b.grasp;
      const release=1-contact;
      const sweep=smooth(.013,1,v),lift=.67*smooth(.015,.57,v)+.33*sweep;
      const lateral=right?924+31*sweep-25*sin(PI*v):381+128*sweep;
      const along=(right?412+170*v:477+194*v)+1.8*sin(t);
      const seam=right?2:collar[S.readOutfit()]||0;
      const height=(right?86.3:77.4)+57*p+27*release+(right?64:150)*lift+46*sin(PI*v)
        +seam*smooth(.55,.96,v);
      const path=local(head,lateral+sign*12*p,along-5.6*p,height);
      // Move around the shoulder on a slight arc. A straight-in reach
      // compresses the elbow very abruptly just before the fingers arrive.
      const pivot=local(S.frame,right?935:409,737,94);
      const dz=path[2]-pivot[2],up=pivot[1]-path[1];
      const phase=w-.073*w*(1-w)+.026*sin(2*PI*w);
      const angle=mix(-1.065,Math.atan2(up,dz),phase);
      const r=mix(791,Math.hypot(up,dz),w)+95*sin(w*PI);
      const grip=[path[0]+sign*(74*(1-w)+56*sin(w*PI)),pivot[1]-r*sin(angle),pivot[2]+r*cos(angle)];
      const g=right?h.right:h.left;
      const close=w*(contact+.313*v);
      const tips=g.place({pose:'float',to:'ribbonPin',curl:close,at:grip,
        // Shift from the pinch point to the heel of the hand as it
        // opens. This keeps the elbow forward, clear of the upper sleeve.
        anchor:[43-104*v,-46+25*v,-57+23*v],scale:1,
        clavicle:.377*lift*w,
        gripArc:[mix(.39,(right?.397:.52)+v*(right?-.071:-.06),w),
          mix(.46,right?.998:1.15,w)-(right?-.052:.468)*v*w,
          mix(-.13,right?.348:.173,w)-v*w*(right?.302:.127),
          mix(.453,right?.274:.34,w)+v*w*(right?.27:.204)],
        stroke:[.021*b.tug,.03*b.tug,.022+.018*v,.031+.024*v]});
      mark('bow',table,...offset(tips[0],sign*14,13),123,111);
      S.response.twirl={p:position(S,tips[0]),tug:b.tug,slide:b.slide,sign};
    }
    function enter(a){a.state.side=a.index===1?1:-1}
    function tap(a,z){
      if(z!=='bow'&&!z.startsWith('hair-')&&!z.startsWith('ribbon-'))return false;
      if(!a.lowering&&a.t>1.5&&elapsed(a,'repeat')>4.8){
        const side=z==='bow'?a.state.side:z.endsWith('-l')?-1:1;
        if(side!==a.state.side){a.emit('other-side',{side});return true}
        if(a.state.slide<.13&&pulse(a,'repeat',3,11.02)){
          const {slide,grasp,tug,face}=a.state;
          a.state.from={slide,grasp,tug,face};note(a,'ribbon');
        }else a.emit('other-side',{side});
      }
      return true;
    }
    return {pose,place,tap,enter};
  });
})();
