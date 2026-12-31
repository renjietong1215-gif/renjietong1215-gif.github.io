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
      // Lead with the elbow and let the smaller joints settle later.
      // Between greetings the fingers stay long, lightly gathered and
      // in profile. Closing the little finger into the palm here made
      // its tip disappear behind the other two fingers.
      const ready=smooth(.12,.81,w);
      const arc=.064*sin(t*1.64)+b.beat;
      const center=[271+11*sin(t*2)-121*b.beat+34*b.settle,
        484+91*b.settle+8*cos(t*2.01)+6*b.nod,519+18*sin(2.8*t)+11*b.settle];
      const sway=b.beat+.029*sin(3*t);
      const tilt=-.078-.78*arc+.092*b.settle-.39*(1-ready);
      const at=lift(center,w,-1,1446),low=smooth(646,1225,at[1]);
      // Make room for the elbow beneath the falling hand on both sweeps.
      at[0]-=70*low;at[2]+=38*low;
      const k=h.left.place({pose:'ease',to:'spread',at,scale:1,
        frame:[[tilt-.63*low,-.91*w+.077*(1-w),.253+.56*(1-w)-.24*low],
          [-.152-.33*b.beat+.08*b.settle-.24*(1-ready),.056,-1]],
        freedom:.97,pole:[302+23*b.settle-44*low,1252,202+71*low],
        curl:ready*(.55+.364*b.wave-.47*b.settle+.033*sin(2.71*t)),
        stroke:[.022*sin(5*t),sway*.128,sway*.196,sway*.264]});
      mark('greet',table,...offset(k[1],0,88),119,145);
      S.response.waft={p:position(S,k[0]),force:.24*b.wave,dir:-1};
    }
    function tap(a,z){
      if(z!=='greet')return false;
      if(pulse(a,'again',1.76,3.95))note(a,'wave');return true;
    }
    return {pose,place,tap};
  });

  // The top of the window seat yields to the outside of the elbow.
  // The piping and corners stay fixed, including when she nods off.
  function bolster(S,parent,h){
    const {T,surface,joint,tex,mat,smooth,clamp}=S;
    const chair=joint(parent,'Window seat');
    const weave=tex(1024,1024,(c,w,h)=>{
      c.fillStyle='#485283';c.fillRect(0,0,w,h);
      for(let j=0;j<2;j++){
        const y=701+j*64;
        c.fillStyle='#262e5b';c.fillRect(0,y+3,w,8);
        const line=c.createLinearGradient(0,y-3,0,y+6);
        for(const [t,v] of [[0,'#a07051'],[.28,'#ffedc0'],[.5,'#dcb076'],[1,'#865345']])line.addColorStop(t,v);
        c.fillStyle=line;c.fillRect(0,y-3,w,9);
      }
      c.fillStyle='#eaca91';c.strokeStyle='#b39c84';c.lineWidth=1.8;
      for(let i=0;i<18;i++){
        const x=32+56*i,y=735;
        c.beginPath();c.moveTo(x-25,y);c.lineTo(x,y+19);c.lineTo(x+25,y);c.lineTo(x,y-19);c.closePath();c.stroke();
        c.beginPath();c.moveTo(x-10,y);c.quadraticCurveTo(x,y,x,y-13);
        c.quadraticCurveTo(x,y,x+10,y);c.quadraticCurveTo(x,y,x,y+13);
        c.quadraticCurveTo(x,y,x-10,y);c.fill();
      }
      for(let i=0;i<w;i+=3){c.fillStyle='#fff0eb0d';c.fillRect(i,0,1,h)}
      for(let j=0;j<h;j+=3){c.fillStyle='#19143821';c.fillRect(0,j,w,1)}
    });
    const cloth=mat(0xffffff,.69,.07,{map:weave,side:T.DoubleSide,vertexColors:true});
    const cx=977,cz=542,width=389,depth=211,thick=113;
    const top=[],square=x=>x*x;
    const outer=surface(chair,'Embroidered silk',96,84,(u,v,i,j)=>{
      const t=2*u-1,s=Math.sqrt(max(0,1-t**6)),angle=(v-.5)*2*PI;
      const widthZ=sin(angle),rise=s*cos(angle)*Math.sqrt(1+widthZ*widthZ);
      const x=cx+width*t,z=cz+depth*s*widthZ,y=thick*(1-rise);
      const pleat=.89+.11*cos(44*u+.5*widthZ)*exp(-2.8*s);
      if(rise>.01)top.push([i+j*97,x,y,z,smooth(0,.36,rise),pleat]);
      return [x,y,z,u,v,pleat,pleat,pleat];
    },cloth);
    outer.frustumCulled=false;
    const geo=outer.geometry,pos=geo.attributes.position,shade=geo.attributes.color;
    const fore=h.right.mount.getObjectByName('Continuous forearm');
    const matrix=new T.Matrix4(),v=S.P();
    function prepare(w){
      const look=S.readOutfit();
      const long=SakuraSleeves.cuts[look].long;
      const seam=long?{knit:46,lilac:47,hydrangea:62,maple:40,iris:37,garnet:28,magnolia:14}[look]:0;
      // Fit the bolster to the resting elbow. The exposed elbow sits
      // higher than any of the coats. Leave some loft for the cushion
      // to compress when her head slips farther onto her palm.
      const loft=long?27:69;
      chair.position.y=-1098+loft-seam-377*(1-smooth(.764,.986,w));
      chair.visible=w>.765;
      return !long&&chair.visible?{free:true,ledge:chair,give:SakuraSleeves.cuts[look].bell?27:0}:null;
    }
    function settle(){
      if(!chair.visible)return;
      const cut=SakuraSleeves.cuts[S.readOutfit()],sleeve=S.frame.getObjectByName('Set-in sleeve 1');
      // A loose cuff can reach the cushion before the elbow does. Let
      // both surfaces indent the padding, especially on the facing.
      const loads=cut.long?[sleeve.children[0]]:cut.bell?
        [fore,...sleeve.children.filter(o=>o.isMesh&&o.visible)]:[fore];
      chair.updateWorldMatrix(true,false);
      let x0=cx,z0=cz,maxDepth=0;
      const load=(x,z)=>exp(-square((x-x0)/143)-square((z-z0)/175));
      // Find the contact patch first. The first displaced vertex may
      // instead be a pleat near the edge of the cushion.
      for(let pass=0;pass<2;pass++)for(const obj of loads){
        const p=obj.geometry.attributes.position;
        obj.updateWorldMatrix(true,false);
        matrix.copy(chair.matrixWorld).invert().multiply(obj.matrixWorld);
        for(let i=0;i<p.count;i++){
          v.fromBufferAttribute(p,i).applyMatrix4(matrix);
          if(v.y>2||v.z<cz-depth)continue;
          const f=1-((v.x-cx)/width)**6,b=(v.z-cz)/depth;
          if(f<=b*b)continue;
          const rise=Math.sqrt(f-b**4/f);
          const reach=1.81-v.y-thick*(1-rise);
          if(pass===0){
            if(reach>maxDepth){maxDepth=reach;x0=v.x;z0=v.z}
          }else if(reach>0)maxDepth=max(maxDepth,reach/max(.015,load(v.x,v.z)*smooth(0,.36,rise)));
        }
      }
      const sink=min(94,maxDepth);
      for(const [i,x,y,z,w,tone] of top){
        const amount=w*load(x,z),occlude=amount*amount*smooth(0,11,sink);
        pos.setY(i,-y-sink*amount);
        shade.setXYZ(i,tone-.57*occlude,tone-.64*occlude,tone-.55*occlude);
      }
      pos.needsUpdate=shade.needsUpdate=true;
      geo.computeVertexNormals();
    }
    return {prepare,settle};
  }

  register('nap',16.6,[.25,2.02,.81,1.4,2.16],(S,parent,h)=>{
    const {windowed:win,smooth,blink,table}=S;
    const seat=bolster(S,parent,h);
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
        focus:.34*tired,narrow:tired,neck:.037+.093*tired+.041*slip-.056*reveal+.009*breathe,
        lean:.068+.069*rest+.018*slip+.006*breathe,spine:-.051*rest,shift:46*rest,
        sink:19*rest+7*slip+2*breathe*close,tilt:-.154*rest-.023*slip+.03*reveal,
        inhale:close*breathe*.82,blink:max(blink(t,1.38,1.48),blink(t,13.7),blink(dt,1.17),blink(dt,1.7)),
        asym:.33*reveal,brow:.42*reveal-.17*tired,close,part:.32*reveal+.12*tired,
        smile:.096*rest+.32*smooth(11.91,13.98,t)+.4*waking*smooth(1.18,2.1,dt),blush:.43*waking*smooth(.41,1.13,dt)};
    }
    function place(a,mark){
      const {state:b,w,t}=a;
      // Settle the heel of the palm beside the jaw before letting her
      // eyes close. A startle raises the chin before she lowers her hand.
      const aside=1-b.rest,settle=smooth(.65,.967,w);
      const at=S.local(S.head,789.7+29*aside,459.5+46*aside,184.1+83*aside);
      // Carry the fingers around the outside of the elbow on a single
      // arc. Interpolating the two opposite directions through zero
      // made the elbow change sides while the wrist was below the crop.
      const f=smooth(.033,.99,w),g=1-f;
      const along=[-.251,.38,.883].map((x,i)=>x*g**3+[-.54,-.29,.96][i]*3*g*g*f
        +[-.545,-1.03,.18][i]*3*g*f*f+[.11659,-.77126,-.62576][i]*f**3);
      const fingers=h.right.place({pose:'easeOut',to:'restCheek',curl:settle,scale:1,basis:S.head,rest:seat.prepare(w),
        at:offset(lift(at,w,1,1542),0,0,144*sin(PI*w)),pole:[1070-91*w*w+(SakuraSleeves.cuts[S.readOutfit()].long?0:111)*w*w,1232-112*w,120+386*w*w],
        frame:[along,mix3([.94,-.11,.14],[.95336,-.0897,.28819],f)],clavicle:.08*w,
        freedom:(.21+.79*smooth(.135,.547,w))*(1-smooth(.8,1,w)*(1-.64*aside)),
        stroke:[-.04177,.06125,.04388,-.15274].map(x=>x*settle),
        thumbRoll:[.07602,-.06623,-.11266].map(x=>x*settle)});
      seat.settle();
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
    const collar={maple:53,magnolia:-4,lilac:11,hydrangea:18,celeste:26,
      knit:0,rose:33,jade:34,garnet:53,nocturne:0,iris:6,solstice:30,pearl:25,moon:28};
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
      // Catch the free edge, clear of the fixed rose. Let the thumb stay
      // on the inside of the loop while the fingers brush the right tail.
      const fold=(right?1:.57)*(1-smooth(.13,.64,v));
      const lateral=(right?924+31*sweep-25*sin(PI*v):381+128*sweep)+sign*24*fold;
      const along=(right?412+170*v:477+194*v)+1.8*sin(t);
      const seam=right?2:collar[S.readOutfit()]||0;
      const comb=right?smooth(.35,.89,v)*w:0;
      const height=(right?86.3:78.64)+57*p+27*release+(right?64:150)*lift+46*sin(PI*v)
        +seam*smooth(.55,.96,v);
      const path=local(head,lateral+sign*12*p,along-5.6*p+8*fold,height-7.8*p*fold-2.54*comb);
      // Move around the shoulder on a slight arc. A straight-in reach
      // compresses the elbow very abruptly just before the fingers arrive.
      const pivot=local(S.frame,right?935:409,737,94);
      const dz=path[2]-pivot[2],up=pivot[1]-path[1];
      const phase=w-.073*w*(1-w)+.026*sin(2*PI*w);
      const angle=mix(-1.065,Math.atan2(up,dz),phase);
      const r=mix(791,Math.hypot(up,dz),w)+95*sin(w*PI);
      const grip=[path[0]+sign*(74*(1-w)+56*sin(w*PI)),pivot[1]-r*sin(angle),pivot[2]+r*cos(angle)];
      // The deep midnight flounce lies close to the returning thumb.
      // Clear the rolled border on the way round the curl. Both the
      // shoulder and the facing keep their cut, even on repeated tugs.
      if(S.readOutfit()==='celeste'){
        grip[2]+=w*(right?31*smooth(.42,.907,v):39*win(v,.001,.147,.319,.566));
      }
      const g=right?h.right:h.left;
      const close=w*(contact+.313*v);
      // Retract the clavicle as her left hand approaches the bow.
      // Keep the round trip on one elbow arc, including a second tug.
      const rise=right?w*(1-lift):0;
      // Turn the elbow out a little as the double bell clears the
      // embroidered neckline. Keep the pinch point on the ribbon.
      const clearBell=right&&S.readOutfit()==='jade'?lift:0;
      const tips=g.place({pose:'float',to:'ribbonPin',curl:close,at:grip,
        // Shift from the pinch point to the heel of the hand as it
        // opens. This keeps the elbow forward, clear of the upper sleeve.
        anchor:[43-104*v,-46+25*v,-57+23*v],scale:1,
        clavicle:(.377*lift-.032*clearBell)*w+.293*rise,thumbRoll:[0,-.029*rise*contact-.094*fold*w-.089*comb,0],
        // Abduct at the shoulder while the grip is held. Let the elbow
        // fall back in as the fingers leave the loop and follow the lock.
        gripArc:[mix(.39,(right?.397:.52)+.146*clearBell+(1-lift)*(right?.35:S.readOutfit()==='hydrangea'?.172:.318)+v*(right?.307:-.06),w),
          mix(.46,right?.998:1.15,w)-(right?-.052:.468)*v*w-.04*rise-.173*fold*w+.217*comb,
          mix(-.13,right?.348:.173,w)-v*w*(right?.302:.127)-.121*rise+.037*fold*w,
          mix(.453,right?.274:.34,w)+v*w*(right?.27:.204)+.167*rise-.029*fold*w-.052*comb],
        bend:-.072*comb,stroke:[.021*b.tug,.03*b.tug-.014*comb,.022+.018*v-.126*comb,.031+.024*v-.168*comb]});
      mark('bow',table,...offset(tips[0],sign*14,13),123,111);
      const glint=local(head,right?887:432,right?377:445,101);
      const shimmer=win(t,3.55,3.86,3.99,4.75)+.74*win(t,9.01,9.43,9.57,10.04);
      S.response.twirl={p:position(S,glint),tug:shimmer*smooth(.17,.55,v)*w,slide:b.slide,sign};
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
