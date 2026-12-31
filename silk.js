// Silk moved by the hand and the air. Strings and hems retain their own
// pivots, so an impulsive tap can ring out after the hand has let go.
(()=>{
  'use strict';
  const {PI,sin,cos,pow,sqrt,abs,max,min,exp}=Math;
  const {register,mix3,offset,position,lift,pulse,elapsed,halo,note}=SakuraMoves;
  function blossom(c,x,y,r,base='#ed97ab',light='#fff5df',spin=0){
    c.save();c.translate(x,y);c.rotate(spin);
    for(let j=0;j<5;j++){
      const g=c.createLinearGradient(0,0,0,-r);
      g.addColorStop(0,base);g.addColorStop(.82,light);g.addColorStop(1,'#fffbe9');
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.29*r,-.28*r,-.61*r,-1.16*r,-.14*r,-r);
      c.lineTo(0,-r*.86);c.lineTo(.13*r,-r);
      c.bezierCurveTo(.56*r,-r,.33*r,-.25*r,0,0);
      c.fillStyle=g;c.fill();c.strokeStyle='#d2975b99';c.lineWidth=max(.7,r*.02);c.stroke();
      c.strokeStyle='#ffe39b';c.beginPath();c.moveTo(0,0);c.lineTo(0,-.39*r);c.stroke();
      c.fillStyle='#f4bf61';c.beginPath();c.arc(0,-.34*r,r*.066,0,2*PI);c.fill();
      c.rotate(PI*.4);
    }
    c.fillStyle='#ffdfa2';c.beginPath();c.arc(0,0,r*.155,0,2*PI);c.fill();
    c.restore();
  }
  SakuraMoves.blossom=blossom;
  function fringe(S,p,len=80,color=0xa4384e){
    const {joint,lathe,ring,gold,mat,pearl,ball,pipe}=S;
    const tag=joint(p,'Knotted silk tassel');
    ball(tag,'Pearl',0,6,0,7,8,7,pearl);
    lathe(tag,'Thread cap',[[12,28],[11,20],[6,13],[0,13]],gold,24);
    ring(tag,'Rim',0,23,0,11,1.8,gold);
    const silk=mat(color,.72,.04);
    for(let j=0;j<18;j++){
      const a=2*PI*j/18;
      pipe(tag,'Floss',[[8*cos(a),24,8*sin(a)],[10*cos(a),31,10*sin(a)],[13*cos(a),len*.7,13*sin(a)],[16*cos(a),len+2*sin(3*a),16*sin(a)]],2.91,j%8===0?gold:silk,9,5);
    }
    return tag;
  }
  SakuraMoves.fringe=fringe;
  // A clear enamel dome, backed by a band of watercolour. The reflection of
  // the high panes follows the surface normals, even as the bell rocks.
  function enamel(S){
    const {T}=S;
    return new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:[
        'varying vec3 n;',
        'void main(){ n=normalize(normalMatrix * normal);',
        '  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }'
      ].join('\n'),
      fragmentShader:[
        'varying vec3 n;',
        'void main(){',
        ' vec3 u=normalize(n);',
        ' vec2 uv=u.xy;',
        ' float r=length(uv);',
        ' float rim=pow(1.0-abs(u.z),1.3);',
        ' vec2 p=abs(mat2(.95,-.31,.31,.95)*(uv-vec2(-.45,.52)));',
        ' float window=(1.-smoothstep(.15,.18,p.x))*(1.-smoothstep(.26,.3,p.y))',
        '    *smoothstep(.009,.019,p.x)*smoothstep(.015,.03,p.y);',
        ' float spot=pow(max(0.,dot(u,normalize(vec3(-.65,.55,.42)))),94.);',
        ' float crescent=exp(-pow(abs(r-.897)*32.,2.))*smoothstep(.06,.8,-uv.y);',
        ' float edge=pow(r,42.);',
        ' float light=clamp(spot+window*.86+crescent+edge,0.,1.);',
        ' vec3 col=mix(vec3(.13,.51,.84),vec3(.99,.68,.69),smoothstep(.74,1.,r));',
        ' col=mix(col,vec3(.84,.98,1.),.13+light*.89);',
        ' gl_FragColor=vec4(col,clamp(.18+rim*.53+light*.89,0.,1.));',
        ' #include <colorspace_fragment>',
        '}'
      ].join('\n')
    });
  }

  register('chime',14.4,[.26,1.89,.69,1.4,1.8],(S,parent,h)=>{
    const {T,local,table,joint,set,rotate,mesh,ball,pipe,lathe,ring,tex,flat,mat,gold,pearl,windowed:win,smooth,blink}=S;
    const anchor=joint(parent,'Breeze in the eaves');
    const glass=joint(anchor,'Hand-painted glass dome'),hinge=joint(anchor,'Hanging clapper',0,4,0);
    const ink=mat(0x9c4462,.68),blue=mat(0x285280,.33,.2);
    pipe(anchor,'Silk cord',[[0,-711,0],[0,-125,0],[0,-8,0]],2.15,ink,6,7);
    ball(glass,'Enamel crown',0,0,0,14,15,14,gold);
    ball(glass,'Knot',0,-17,0,9,10,9,ink);
    ring(glass,'Ferrule',0,10,0,20,3,gold);
    const radius=93;
    const dome=mesh(glass,'Blown glass',new T.SphereGeometry(radius,52,38,0,2*PI,0,2.27),enamel(S),0,96,0);
    dome.renderOrder=5;
    const pattern=tex(1024,332,(c,w,H)=>{
      for(let i=0;i<5;i++){
        const start=-92+i*257;
        c.save();c.translate(start,H-87);c.rotate(-.3);
        c.strokeStyle='#d2a160';c.lineWidth=3;c.beginPath();c.moveTo(0,32);c.bezierCurveTo(53,-11,92,16,185,-49);c.stroke();
        for(let j=0;j<6;j++){
          c.fillStyle=j%2?'#6caeba':'#366786';
          c.beginPath();c.ellipse(17+j*26,17-j*11,23,7,j%2?.36:-1.18,0,2*PI);c.fill();
        }
        blossom(c,56,11,39,'#e05685','#ffdeea',-.27);
        blossom(c,125,-35,32,'#ce5276','#fff7da');
        blossom(c,172,-72,17,'#ffcb70','#fef9e9');c.restore();
      }
      for(let i=0;i<49;i++){
        c.fillStyle=i%2?'#ffffffbb':'#ffe7b6';
        c.beginPath();c.arc((i*231)%w,60+sin(i*21)*35+(i%25)*9,1.1+i%4,0,2*PI);c.fill();
      }
    });
    mesh(glass,'Painted buds',new T.SphereGeometry(radius+.7,52,38,0,2*PI,0,2.27),
      flat(0xffffff,{map:pattern,transparent:true,depthWrite:false}),0,96,0).renderOrder=6;
    ring(glass,'Gold leaf rim',0,156,0,71.7,2.38,gold);
    ring(glass,'Blue lip',0,150,0,76,1.27,blue);
    pipe(hinge,'Knotted cord',[[0,0,0],[0,167,0],[0,243,0]],1.89,ink,9,7);
    ball(hinge,'Clapper',0,152,0,21,31,21,blue);
    ring(hinge,'Gilding',0,158,0,21,2,gold);
    for(let j=0;j<3;j++)ball(hinge,'Bead',0,189+12*j,0,6,7,6,j===1?pearl:gold);
    const tag=joint(hinge,'Poem in the wind',0,239,0);
    const paper=tex(232,616,(c,w,H)=>{
      const g=c.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#fff9dc');g.addColorStop(.46,'#d7edf3');g.addColorStop(1,'#5283ad');
      c.fillStyle=g;c.fillRect(0,0,w,H);
      c.strokeStyle='#e5b972';c.lineWidth=6;c.strokeRect(4,4,w-8,H-8);
      for(let i=0;i<6;i++){
        c.beginPath();c.moveTo(0,H);
        for(let j=0;j<w;j++)c.lineTo(j,H-233+31*i+21*sin(i*2+j*.022)+11*cos(i*7+j*.04));
        c.lineTo(w,H);c.fillStyle=['#a5c7d1','#c4d6db','#7ea9c3','#7297b9','#56769b','#345778'][i];c.fill();
      }
      c.beginPath();c.arc(116,52,11,0,2*PI);c.fillStyle='#41576b';c.fill();c.stroke();
      c.font='500 44px "Songti SC","Noto Serif CJK SC",serif';c.textAlign='center';c.fillStyle='#395273';
      '清风入梦'.split('').forEach((v,i)=>c.fillText(v,116,127+i*58));
      for(const [x,y,r]of [[5,217,34],[199,61,43],[209,340,42],[171,384,24],[65,469,43],[24,427,29],[217,532,52]])blossom(c,x,y,r);
      for(let i=0;i<670;i++){c.fillStyle='#fffee685';c.fillRect((i*17.51)%w,(i*99.7)%H,3.3,1.1)}
    });
    const ribbon=S.surface(tag,'Blue and ivory washi',7,23,(u,v)=>[(u-.5)*87,v*231-19,8*sin(v*PI*1.4)+3*cos(PI*u)],
      flat(0xffffff,{side:T.DoubleSide,map:paper}));
    S.receiver(ribbon.material);
    const glow=halo(S,glass,0xffe3af,210);
    set(glow,-38,48,86);

    function pose(a){
      const {t,state:b}=a,q=elapsed(a,'gust'),air=S.landscape.wind;
      const free=b.guest==null?0:t-b.guest;
      const yieldHand=b.yieldHand=smooth(.01,.34,free);
      const pull=smooth(1.97,3.47,t),v=max(0,t-3.47),j=max(0,q-(b.guest===b.gust?.115:0));
      const swing=pull*exp(-v*.58)*cos(v*5.18);
      const gust=exp(-j*.77)*sin(j*5.04);
      const soft=sin(t*1.74)*(.014+air*.036)+sin(.87*t)*.019;
      // Drive the clapper with a finger, then let it coast freely. Integrate
      // in short substeps to keep the spring stable on a slow phone.
      // Give the finger time to release before a visitor takes over.
      const engage=b.guest==null?1:smooth(.115,.29,free);
      const driven=b.drive!=null;
      let remaining=a.dt;
      b.drag??=0;b.speed??=0;
      while(remaining>0){
        const dt=min(.012,remaining);remaining-=dt;
        b.speed+=dt*((driven?227:31)*((b.drive||0)*engage-b.drag)-(driven?26:1.41)*b.speed);
        b.drag=S.clamp(b.drag+dt*b.speed,-.43,.43);
      }
      b.angle=S.clamp(soft-.297*swing+.242*gust+b.drag,-.438,.325);
      b.paper=.64*b.drag+.11*sin(2.74*t)-.264*swing+sin(v*5.94)*exp(-v*.79)*.132+.36*gust;
      b.ring=max(min(.93,.35*abs(b.speed)),win(t,3.4,3.72,4.16,8.63),win(q,0,.29,.63,3.23));
      b.hit=min(v,j);
      b.touch=win(t,.52,1.87,3.25,4.43)*(1-yieldHand);
      b.lower=smooth(4.09,6.42,t);
      const listen=win(t,3.66,4.32,5.8,6.71);
      const listenAgain=win(q,.16,.45,.94,1.63);
      const follow=win(t,4.56,5.4,10.82,13.69);
      return {look:.51+.25*b.angle+.31*follow,down:.38-.72*follow,
        gazeX:.7+.41*b.angle+.21*follow,gazeY:.47-.95*follow,focus:.24*b.touch,
        tilt:-.044-.051*listen+.035*follow-.044*listenAgain,neck:.046*b.touch-.067*follow,
        lean:.052+.029*pull-.022*listen,spine:-.037,torso:.068,shift:18+8*pull,
        blink:max(blink(t,1.23),listen,blink(t,7.73),blink(t,11.5),.86*listenAgain),
        smile:.16+.33*listen+.32*listenAgain+.14*follow,blush:.19*listen,brow:.19*follow,
        rightLock:-.042*b.ring+.054*b.angle,leftLock:-.043*b.ring+.026*b.angle};
    }
    function place(a,mark){
      const {t,w,state:b}=a;
      set(anchor,1061+921*(1-w),232-91*(1-w),481);
      rotate(glass,0,.21*sin(.9*t),.12*b.angle);
      rotate(hinge,.029*sin(2.3*t),.06*cos(1.75*t),b.angle);
      rotate(tag,.082*cos(3.74*t),.27*sin(2.08*t)+.06,b.paper);
      // Slide the pad towards the low corner. Initiate the follow-through
      // before the clapper reaches the turning point of its swing.
      const edge=181+21*smooth(2.04,3.28,t);
      const contact=local(tag,43.5,edge,8*sin((edge+19)*PI*1.4/231)-3);
      contact[0]-=921*(1-w)*(1-smooth(.78,.97,w));
      const exit=b.guest==null?0:smooth(.22,1.77,t-b.guest);
      const up=win(t,.43,1.89,3.55,6.05)*smooth(.13,.858,w)*(1-exit);
      const release=max(b.yieldHand,smooth(3.19,3.68,t));
      if(t<3.32&&(b.guest==null||t-b.guest<.07)||!b.lastContact)b.lastContact=contact;
      const recover=max(exit,smooth(3.54,4.86,t));
      const target=mix3(b.lastContact,[1124,773,555],recover);
      const hand=mix3([1002,1422,639],target,up);
      hand[0]+=(47+37*release)*sin(PI*up)+(b.guest==null?-39:24)*release*(1-recover);
      hand[1]+=up*(85*release+17*sin(PI*recover));
      hand[2]+=43*sin(PI*up)+up*release*(92-79*recover);
      const brush=win(t,1.41,1.88,3.19,3.39)*smooth(.97,1,w)*(1-smooth(.014,.116,t-(b.guest??t)));
      const lift=smooth(1.78,3.3,t)*(1-recover);
      const drop=1-up;
      if(b.lower<.998&&exit<.998)h.right.place({pose:'ease',to:'dew',at:hand,
        frame:[[-.47-.16*lift+.41*drop,-.77+.39*drop,.553+.26*drop+.11*release],
          [.83-.14*lift,-.16,.67+.13*lift-.28*release]],
        scale:1,curl:.097+.31*b.touch+.05*lift,touch:true,edgePad:{obj:tag,weight:brush},
        pole:[1190+37*lift-145*drop,1233,231+25*lift],freedom:1-.86*brush});
      else h.right.hide();
      glow.material.opacity=b.ring*(.36+.35*cos(t*11));
      const point=local(tag,0,101,8);
      if(w>.63){
        mark('bell',glass,0,92,0,118,114);
        mark('bell',tag,0,19,0,92,107);mark('paperTag',tag,0,138,5,78,114);
      }
      S.response.chime={p:position(S,local(glass,0,145,4)),heat:b.ring*w,since:b.hit,angle:b.angle};
      S.response.waft={p:position(S,point),force:w*(.067+.63*b.ring),dir:-1};
    }
    function tap(a,z){
      if(z!=='bell'&&z!=='paperTag')return false;
      if(pulse(a,'gust',.88,4.17)){
        if(a.t<3.51)a.state.guest??=a.t;
        note(a,'bell');
      }
      return true;
    }
    function grab(a,z){
      if(z!=='bell'&&z!=='paperTag')return null;
      const b=a.state,from=b.drag||0;
      return (x,y,end)=>{
        if(end){b.drive=null;return}
        if(a.t<3.51)b.guest??=a.t;
        b.drive=.384*Math.tanh((from+x/506)/.384);
      };
    }
    return {pose,place,tap,grab};
  });
  register('curtain',15.5,[.13,1.82,.54,1.19,1.72],(S,parent,h)=>{
    const {T,table,mesh,mat,flat,tex,joint,local,set,surface,windowed:win,blink,smooth,mix}=S;
    const bank=joint(parent,'Sheer curtain');
    const fabric=tex(384,1536,(c,w,H)=>{
      c.fillStyle='#fff8f5a1';c.fillRect(0,0,w,H);
      for(let i=0;i<w;i+=3){c.fillStyle=i%4?'#fffbff10':'#fff2c52d';c.fillRect(i,0,1,H)}
      for(let y=0;y<H;y+=4){c.fillStyle='#ffffff0b';c.fillRect(0,y,w,1)}
      for(const i of [6,11,45,58]){
        c.fillStyle=i===11?'#e1af69ec':'#ffefcaf0';c.fillRect(w-i,0,i===45?4:2,H);
      }
      c.fillStyle='#fff6eb70';c.fillRect(w-50,0,50,H);
      for(let i=-1;i<18;i++){
        const y=i*92;
        c.lineWidth=1.7;c.strokeStyle='#d1a16db0';
        c.beginPath();c.moveTo(w-49,y+12);
        c.bezierCurveTo(w-104,y+24,w-74,y+76,w-44,y+104);c.stroke();
        c.beginPath();c.moveTo(w-43,y+29);
        c.bezierCurveTo(w-60,y+72,w-113,y+22,w-108,y+70);c.stroke();
        blossom(c,w-34,y+21,16,'#e5b061','#ffffec',.31);
        blossom(c,w-87,y+71,14,'#edbb84','#ffffea',-.24);
        c.fillStyle='#fffff3';c.beginPath();c.ellipse(w-39,y+57,4,10,.4,0,PI*2);c.fill();
      }
      for(let x=0;x<w-130;x+=68)for(let y=0;y<H;y+=127){
        const Y=y+sin(x*.025)*31;
        c.fillStyle='#ffffffb7';
        for(let j=0;j<4;j++){c.beginPath();c.ellipse(x+9*cos(.5*PI*j),Y+9*sin(.5*PI*j),6.6,2.1,j*PI/2,0,2*PI);c.fill()}
      }
    });
    const weft=flat(0xffffff,{map:fabric,side:T.DoubleSide,transparent:true,vertexColors:true,depthWrite:false});
    const nx=63,ny=52;
    const drape=surface(bank,'Embroidered voile',nx,ny,(u,v)=>[0,0,0,u,v,1,1,1],weft);
    drape.frustumCulled=false;drape.renderOrder=2;
    const attr=drape.geometry.attributes;
    attr.position.setUsage(T.DynamicDrawUsage);attr.color.setUsage(T.DynamicDrawUsage);
    // The right lip gathers into the cord as her palm moves across. The
    // loose lower fabric follows a little later and travels further.
    function fabricPoint(b,u,v){
      const y=-130+1510*v,s=(y-641)/690;
      const knot=exp(-s*s*6.7);
      const open=b.open,air=b.wind;
      const wave=sin(6.1*v-2.68*b.t)*(.11+.79*air);
      const lower=sin(5.53*v-2.12*b.t)*(.23+.46*air);
      const upper=331+68*s*s+39*sin(PI*v)-158*open*(.65+.35*knot)+wave*19;
      // The trailing hem falls to the window side of the elbow. Its
      // slack remains in the folds as she brings her arm back in.
      const hem=smooth(.008,.524,s);
      const x=mix(upper,168+11*s*s-97*open+wave*16+lower*31,hem);
      const width=632-227*knot-90*open-147*hem;
      const p=u*PI*10.6+.56*wave+.65*cos(5*v)+s*s*1.5+.49*sin(17*u+6*v-2.1*b.t)*air;
      const r=cos(p)+.2*sin(2*p)+.13*cos(2.7*p);
      const z=429+(33-22*knot)*r+32*wave+(1-u)*74*s-232*smooth(.001,.68,s);
      const shade=.86+.094*r-.073*sin(p+.6)+.049*sin(v*38-1.2*b.t+p)+.11*open;
      return [x-width*(1-u),y,z,shade];
    }
    const clasp=joint(bank,'Curtain keeper');
    const loop=mat(0xc49559,.53,.4);
    for(let i=-1;i<=1;i++){
      S.pipe(clasp,'Twisted cord',[[-382,-55+6*i,-46],[-290,-8+5*i,-9],[-154,23+6*i,-1],[-63,18+6*i,9],[1,-5+7*i,3]],3.5,i?loop:S.gold,40,7);
    }
    const tassel=fringe(S,clasp,114,0xb47755);
    const setting=S.ring(clasp,'Ornate clasp',1,-4,2,28.45,3.66,S.gold);setting.rotation.x=.04;
    for(let i=0;i<7;i++)S.ball(clasp,'Daisy',1+16.2*sin(i*2*PI/7),-4+16.2*cos(i*2*PI/7),8,8.35,9.09,6.25,S.ivory);
    S.ball(clasp,'Seed pearl',1,-4,12,10,10,8,S.gold);
    // The rosette keeps the braid and tassel together. Its separate
    // silk loop stands proud of the voile by the depth of a hand.
    const handle=joint(clasp,'Keeper bail');
    const braid=[[13,-11,3],[54,-57,4],[101,-69,28],[123,-53,65],
      [128,-23,80],[127,12,81],[111,44,62],[87,57,31],[62,52,11],[39,31,2],[13,7,3]];
    S.pipe(handle,'Bound silk loop',braid,7.15,loop,86,12);
    S.pipe(handle,'Edge of loop',braid.map(([x,y,z])=>[x,y,z+5.7]),1.97,S.gold,86,7);
    S.ball(handle,'Loop bead',111,-65,41,9,9,9,S.pearl);
    function enter(a){a.state.open=0;a.state.v=0}
    function pose(a){
      const {t,state:b}=a,q=elapsed(a,'tie'),play=win(q,0,.59,2.31,3.89);
      const breath=win(t,4.4,5.13,6.31,7.42);
      b.t=t;
      const natural=win(t,2.24,4.68,8.21,10.79);
      const normal=natural+(1-natural)*play-.22*natural*play;
      const fade=1-smooth(.66,2.03,elapsed(a,'released'));
      const target=b.target??mix(normal,b.lastOpen||0,fade);
      // A critically damped pull stops a fast reversal of the pointer
      // from teleporting the fingers from one side of the window to the other.
      const k=b.target==null?15:11.5,diff=b.open-target,rate=b.v+k*diff;
      const decay=exp(-k*a.dt);
      b.open=target+(diff+rate*a.dt)*decay;
      b.v=(b.v-rate*k*a.dt)*decay;
      b.wind=.24*S.landscape.wind+.74*b.open+.32*play;
      b.tug=win(t,1.61,2.12,8.6,10.64);
      b.back=smooth(10,11.73,t);
      b.twitch=sin(4.4*q)*exp(-1.14*q);
      const peek=win(t,3.42,4.91,7.88,9.72);
      const bright=!['stars','lamps','rain'].includes(S.landscape.type);
      return {look:-.55-.42*peek,down:.48-.88*peek,
        gazeX:-.68-.28*peek,gazeY:.61-1.24*peek,focus:.55*(1-peek),
        tilt:.074-.098*peek,neck:.061-.132*peek,shift:-31-17*peek,
        spine:.041,torso:-.087,lean:.092+.028*peek,sink:13*b.tug,
        blink:max(blink(t,.62),blink(t,2.05),bright?breath:blink(t,5.65),blink(t,8.14),blink(q,.42,1.47),blink(t,11.93)),
        inhale:1.11*breath,brow:.11+.22*peek,narrow:.19*b.open,
        smile:.12+.32*peek+.27*play,blush:.09*b.open,
        leftLock:.064*b.wind+.013*b.twitch,rightLock:.05*b.wind};
    }

    function place(a,mark){
      const {w,state:b,t}=a;
      set(bank,-939*(1-w),0,0);
      const night=['stars','lamps'].includes(S.landscape.type)||S.landscape.scene==='lantern';
      for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){
        const [x,y,z,q]=fabricPoint(b,i/nx,j/ny);
        attr.position.setXYZ(k,x,-y,z);
        attr.color.setXYZ(k,q*(night?.68:1),q*(night?.78:.93),q*(night?1:.88));
      }
      attr.position.needsUpdate=true;attr.color.needsUpdate=true;weft.opacity=w*.97;
      const [x,y,z]=fabricPoint(b,1,771/1510);
      set(clasp,x-12,y,z+35);
      set(tassel,-14,19,2);
      tassel.rotation.z=.24*b.wind*sin(t*2.71)+.33*b.twitch+.38*sin(8.53*b.open)*(1-b.open);
      // The thumb passes behind the bail, then the index takes up
      // tension against its inner wall. Unthread in the opposite order.
      const angle=.18+.285*b.open+.017*sin(t*2.7)*b.wind;
      handle.rotation.y=angle;
      set(handle,13-13*cos(angle)-3*sin(angle),0,3+13*sin(angle)-3*cos(angle));
      const p=local(handle,118,0,78);
      const reach=win(t,.38,1.71,9.58,11.64)*smooth(.14,.936,w);
      const free=1-reach;
      const release=1-win(t,1.44,2.17,8.97,9.87)*smooth(.91,1,w);
      const arc=smooth(.08,1,release),extend=smooth(.03,.63,release);
      const thumb=smooth(0,.50,release)*(1-smooth(.02,.24,free));
      const ease=smooth(.03,.45,free);
      const to=local(handle,84.281-12*arc,45.651+13*arc,109.515+58*smooth(.15,1,release));
      // Compensate for the incoming edge while the wrist is still below it.
      to[0]+=939*(1-w);
      const hand=mix3([296,1396,548],to,reach);
      hand[0]+=67*sin(PI*reach);
      hand[2]+=33*sin(PI*reach);
      const stroke=[.06048-.258*extend,.333-.449*extend,-.09-.195*extend,-.162-.166*extend];
      if(t<11.76)h.left.place({pose:'gather',to:'ease',curl:.87*ease,basis:handle,at:hand,scale:1,
        frame:[[.013-.173*ease,-.85839+.45*ease,.51284+.36*ease],[-.95246+.21*ease,.1455,.26768+.42*ease]],
        stroke:stroke.map(v=>v*(1-ease)),
        thumbRoll:[.05199-.176*thumb,-.06723+.195*thumb,-.08417-.016*thumb].map(v=>v*(1-ease)),
        pole:[255-49*b.open-26*free,1242,256+53*reach],freedom:ease});
      else h.left.hide();
      mark('curtain',clasp,50,7,35,142,136);
      mark('voile',bank,x-102,y-281,z,165,277);
      S.response.curtain={p:position(S,p),dark:night,wet:['rain','mist'].includes(S.landscape.type),
        opening:w*b.open,shade:w*(1-b.open),wind:w*b.wind};
      S.response.waft={p:position(S,p),force:w*b.wind,dir:1};
    }
    function tap(a,z){
      if(z!=='curtain'&&z!=='voile')return false;
      if(pulse(a,'tie',3.32,5.27))note(a,'curtain');
      return true;
    }
    function grab(a,z){
      if(z!=='curtain'&&z!=='voile')return null;
      const b=a.state,origin=b.open;
      return (x,y,end)=>{
        if(end){b.released=a.t;b.lastOpen=b.target;b.target=null}
        else b.target=S.clamp(origin-x/206);
      };
    }
    return {enter,pose,place,tap,grab};
  });
})();
