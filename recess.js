// The hinge is the shared origin of the two halves. The screen and controls
// have the same inward-facing local normal, and meet when the lid is shut.
window.gameScene=(S,parent,hands)=>{
  'use strict';
  const {T,joint,mat,flat,gold,mesh,roundBox,ball,pipe,set,rotate,tex,mix,smooth,windowed,local}=S;
  const {PI,sin,cos,min,max,floor}=Math;
  const rose=mat(0xf1a4a6,.39,.12),seam=mat(0x864958,.53,.17),silk=mat(0xeec6bf,.42,.1);
  const dark=mat(0x35233c,.5,.16),bronze=mat(0xbe8657,.42,.32),tea=mat(0xa9626d,.49,.07);
  const device=joint(parent,'Petal pocket'),base=joint(device,'Key deck'),lid=joint(device,'Hinged display');
  const hinge=1.336;
  base.rotation.x=hinge;
  // Both shells are offset outwards from the mating plane. Even when shut,
  // there is space between the recessed glass and the key caps.
  roundBox(base,'Battery housing',0,93,18,352,174,23,25,rose);
  roundBox(base,'Bottom inset',0,93,29,325,153,6,19,silk);
  roundBox(base,'Inside deck',0,93,7,344,167,5,20,silk);
  roundBox(lid,'Display housing',0,-93,16,352,174,22,25,rose);
  roundBox(lid,'Bezel edge',0,-93,6,343,165,6,20,silk);
  roundBox(lid,'Inset glass',0,-93,3,242,147,4,12,dark);
  // Pearl enamel with a crescent of blossom. No second view of the game.
  const enamel=tex(780,372,(c,w,h)=>{
    function rounded(x,y,a,b,r){
      c.beginPath();c.roundRect(x,y,a,b,r);c.closePath();
    }
    const g=c.createLinearGradient(85,0,504,h);
    g.addColorStop(0,'#fff1e5');g.addColorStop(.32,'#fce0d7');g.addColorStop(.83,'#f1b7b9');g.addColorStop(1,'#e7a7b4');
    rounded(2,2,w-4,h-4,46);c.fillStyle=g;c.fill();
    c.strokeStyle='#fff1dc';c.lineWidth=4;c.stroke();
    c.save();c.clip();
    const wash=c.createRadialGradient(611,13,0,611,13,272);
    wash.addColorStop(0,'#fffff976');wash.addColorStop(1,'#ffeedf00');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    for(let j=0;j<5;j++){
      c.beginPath();c.ellipse(150,183,521+j*17,138+j*4,-.34,0,PI*2);
      c.lineWidth=j?1.5:3;c.strokeStyle=j?'#fff6e18c':'#d6907877';c.stroke();
    }
    function blossom(x,y,r,color){
      c.save();c.translate(x,y);c.rotate(.36);
      for(let i=0;i<5;i++){
        c.beginPath();c.moveTo(0,0);
        c.bezierCurveTo(-r*.57,-r*.48,-r*.42,-r, -r*.095,-r);
        c.lineTo(0,-.86*r);c.lineTo(r*.095,-r);
        c.bezierCurveTo(r*.42,-r,r*.57,-r*.48,0,0);
        c.fillStyle=color;c.fill();c.strokeStyle='#e2a27e';c.lineWidth=r*.029;c.stroke();c.rotate(PI*2/5);
      }
      c.beginPath();c.arc(0,0,r*.136,0,PI*2);c.fillStyle='#b77b48';c.fill();c.restore();
    }
    blossom(365,179,67,'#fff6e4');blossom(446,211,31,'#fcdcd5');blossom(420,128,21,'#fffae2');
    for(const [x,y,r] of [[467,152,14],[272,219,10],[321,85,11],[530,206,6],[583,108,9],[521,129,4],[267,163,6]]){
      c.fillStyle='#d69568';c.save();c.translate(x,y);c.beginPath();
      for(let i=0;i<4;i++){c.lineTo(0,r);c.quadraticCurveTo(0,0,-r*.7,0);c.rotate(PI/2)}
      c.fill();c.restore();
    }
    c.restore();
  });
  roundBox(lid,'Narrow piping',0,-93,26,335,159,4,21,bronze);
  const back=S.receiver(flat(0xffffff,{map:enamel,alphaTest:.4,side:T.FrontSide}));
  mesh(lid,'Enamel inlay',new T.PlaneGeometry(331,155),back,0,-93,28.25);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      roundBox(lid,'Sound slot',side*(119+i*9),-153,28.59,4.35,12.5,1.2,2.1,tea);
      ball(lid,'Inner speaker',side*146,-83-10*i,2,2.7,2.7,1.2,tea);
    }
    ball(lid,'Lid cushion',side*154,-139,1.1,5.6,5.6,1.9,silk);
    for(const y of [-29,-153])ball(lid,'Recessed screw',side*150,y,28.54,2.62,2.62,.82,bronze);
  }
  const game=tex(168,104,()=>{});game.generateMipmaps=false;
  game.magFilter=game.minFilter=T.NearestFilter;
  const c=game.image.getContext('2d');c.imageSmoothingEnabled=false;
  const display=flat(0xffffff,{map:game,side:T.FrontSide});
  rotate(mesh(lid,'Inside screen',new T.PlaneGeometry(220,136),display,0,-93,.78),0,PI,0);
  const keys=[];
  function pin(x,y,span,r,m){
    pipe(device,'Hinge',[[x-span/2,y,0],[x+span/2,y,0]],r,m,3,22);
  }
  pin(0,0,314,9,seam);pin(0,0,163,11,silk);
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    pin(123*s,0,74,11.2,rose);pin(94*s,0,7,11.88,gold);pin(146*s,0,8,11.88,gold);
    const key=joint(base,'Thumb pad '+i,s*125,68,1.5);
    keys.push(key);
    if(i===0){
      for(let j=0;j<4;j++)ball(key,'Action key',20*cos(j*PI/2),20*sin(j*PI/2),0,9.5,9.5,4.1,j%2?tea:bronze);
    }else{
      roundBox(key,'Direction H',0,0,0,59,18,7,4,tea);
      roundBox(key,'Direction V',0,0,-.8,18,59,7,4,tea);
    }
    roundBox(base,'Menu',s*22,127,2,29,9,6,4,tea);
    roundBox(base,'Shoulder bumper',s*132,13,16,60,17,15,7,bronze);
  }
  const tether=joint(device,'Lanyard',171,-2,8);
  pipe(tether,'Charm cord',[[0,0,1],[14,21,2],[21,58,2],[25,74,2]],1.56,bronze,28,6);
  const talisman=joint(tether,'Blossom charm',25,83,2);
  for(let j=0;j<5;j++){
    const a=PI*2*j/5;
    const o=ball(talisman,'Petal',sin(a)*8,-cos(a)*8,0,6.8,11.2,3.8,j%2?silk:rose);
    o.rotation.z=-a;
  }
  ball(talisman,'Charm center',0,0,3,4.5,4.5,3,gold);
  // A cloth notebook slides onto the closed console. All its leaves stay shut.
  const cover=joint(base,'Study journal');
  const leather=S.receiver(mat(0x526471,.74,.03)),band=mat(0x445368,.72);
  roundBox(cover,'Back binding',0,0,15,444,327,5,12,leather);
  roundBox(cover,'Cream edges',0,1,0,434,315,25,11,mat(0xf9e5c9,.8));
  roundBox(cover,'Front binding',0,0,-15,444,327,5,12,leather);
  roundBox(cover,'Book cloth',0,156,-.1,444,18,33,6,leather);
  roundBox(cover,'Elastic',-153,0,-17.8,17,323,3,2,band);
  roundBox(cover,'Strap',-153,-161,-1,17,4,38,2,band);
  roundBox(cover,'Bookmark',131,-183,2,19,58,1,1,tea);
  for(let i=0;i<3;i++){
    const r=mesh(cover,'Gold tooling',new T.TorusGeometry(45,1.04,5,48),gold,0,0,-18.2);
    r.scale.y=.39;r.rotation.z=i*PI/3;
  }
  ball(cover,'Star',0,0,-18,4,4,1.1,gold);

  // Pauses to wait for petals, short runs and occasional corrections.
  // The game, her eyes, and the controls share one playing field.
  const route=[
    [0,.15],[1.27,.32,.8],[1.82,-.08,.42],[2.22,-.73,.36],[2.56,-.49,.23],
    [3.32,.45,.57],[3.88,.71,.29],[4.53,.27,.31],[4.84,.36,.21],[5.56,-.52,.61],
    [5.94,-.73,.25],[6.76,.61,.64],[7.41,-.32,.35],[8.03,-.53,.28],[8.51,-.31,.23],
    [9.3,.5,.59],[9.76,.18,.26],[10.68,-.59,.72],[11.36,-.31,.29]
  ];
  const presses=[
    [1.58,1.9,2.21,3.96,4.34,4.82,5.03,5.38,5.66,7.12,7.28,7.83,9.61,10.03,10.48],
    [1.28,2.39,2.74,2.98,3.26,3.63,4.56,6.08,6.35,6.67,8.27,8.68,9.01,9.27,11.1]
  ];
  function screen(t,caught){
    const g=c.createLinearGradient(0,0,0,104);
    g.addColorStop(0,'#252853');g.addColorStop(.67,'#985f95');g.addColorStop(1,'#ed969d');
    c.fillStyle=g;c.fillRect(0,0,168,104);
    const dot=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
    function star(x,y,r){
      dot(x-r,y,r*2+1,1,'#ffebbb');dot(x,y-r,1,r*2+1,'#ffebbb');
      if(r>=3)dot(x-1,y-1,3,3,'#fff7d8');
    }
    for(let j=0;j<32;j++)star((j*139+37)%166,(j*j*41+9)%78,sin(t*2+j)>0?1:0);
    for(let x=0;x<168;x++)dot(x,86-10*sin(x*.07)+5*cos(x*.046),1,35,'#625078');
    for(let x=0;x<168;x++)dot(x,93-5*cos(x*.086),1,20,'#403b66');
    for(let j=0;j<8;j++){
      const y=(t*19+j*38.28)%100-3;
      const x=12+((j*51+18)%140)+7*sin(t*2+j);
      dot(x-3,y-2,6,5,'#df72a4');dot(x-2,y-4,2,5,'#f9bddc');dot(x+1,y-4,2,5,'#ffdae8');
      dot(x-1,y+3,2,2,'#ffadc5');
    }
    const x=83+74*S.track(t,route),y=80+3*sin(t*3.7);
    dot(x-11,y+3,23,11,'#f4ba65');dot(x-14,y+2,29,4,'#fff2bd');dot(x-6,y+7,13,2,'#aa6066');
    star(x,y-6,5);
    for(let i=0;i<3;i++){
      const x=10+13*i;
      dot(x,7,3,6,'#ffc4cc');dot(x+4,7,3,6,'#ffc4cc');dot(x+1,9,5,5,'#ffc4cc');dot(x+3,14,1,1,'#ffc4cc');
    }
    if(caught){dot(0,0,168,104,'#342847d0');dot(78,38,8,21,'#fff2bd');dot(79,65,6,6,'#fff2bd')}
    game.needsUpdate=true;
  }
  function enter(a){a.state.frame=-1}
  const putAway=11.39;
  function detect(a){
    if(a.state.noticed||a.end!==null||a.t>=putAway)return false;
    const start=max(1.39,a.t);
    a.state.caught=start;a.state.noticed=true;a.length=start+6.38;
    a.emit('caught',{});return true;
  }
  function pose(a){
    const {t,state:m,active:z,over}=a;
    if(z==='game'&&over>.49&&t>1.38)detect(a);
    // Finishing a game alone is quiet. Only a visitor can catch her out.
    const e=m.elapsed=t-(m.caught??putAway);
    m.fold=smooth(.39,1.02,e);
    m.release=smooth(.09,.44,e);
    m.drop=smooth(.34,1.36,e);
    m.settle=m.noticed?smooth(1.35,2.37,e):0;
    m.hide=m.noticed?smooth(1.17,2.61,e):0;
    const startled=m.noticed?windowed(e,.018,.138,.33,.76):0;
    const peek=m.noticed?windowed(e,.022,.2,.36,.7):0;
    const head=m.noticed?windowed(e,.106,.35,.51,.92):0;
    const blush=m.noticed?windowed(e,.45,1.34,3.28,5.21):0;
    const reach=m.noticed?windowed(e,.77,1.44,1.63,2.47):0;
    const play=1-smooth(.03,.24,e),at=min(t,m.caught??putAway);
    const aim=.52*S.track(at+.108,route);
    const leanIn=windowed(t,2.4,3.9,5.1,6.42)*play;
    // After hiding the device she steals a look, waits, then looks away.
    // Never do this when she puts it away unobserved.
    const check=m.noticed?windowed(e,2.55,2.748,3.48,3.691):0;
    const peekUp=m.noticed?windowed(e,2.722,3.19,3.433,4.116):0;
    const avert=m.noticed?windowed(e,3.58,3.82,4.4,5.33):0;
    const amused=m.noticed?windowed(e,3.23,4.029,4.63,5.65):0;
    const listen=windowed(t,4.09,4.47,4.73,5.31)*play;
    const look=peek+.91*check;
    const caughtBlink=m.noticed?max(S.blink(e,.735,.88),S.blink(e,3.613,1.07)):0;
    return {look:(.37+.33*aim*play+.47*reach)*(1-head)-.29*peekUp-.38*avert,
      gazeX:(.22+aim*play+.68*reach)*(1-look)-.59*avert,
      down:.98-.9*head-.69*peekUp,gazeY:.974-.97*look-.089*play*cos(at*2.7)-.22*avert,
      focus:.97-.94*look-.21*avert,
      smile:.06*play+.047*blush+.401*amused+.21*listen,
      brow:.89*startled-.13*play-.1*reach+.23*check-.21*avert+.16*listen,narrow:.57*leanIn,
      lean:.088+.028*leanIn-.057*head+.033*m.drop-.031*peekUp,neck:.197-.175*head+.019*leanIn+.034*m.settle-.148*peekUp,
      tilt:-.085-.021*reach+.016*leanIn-.045*peekUp+.057*avert,torso:.056+.023*reach-.026*peekUp,shift:13+9*reach,spine:-.02-.014*reach,
      surprise:.62*startled,blush:.74*blush,blink:max(caughtBlink,play*max(S.blink(t,2.33,.87),S.blink(t,6.006),S.blink(t,9.5,.9))),
      purse:.31*blush*(1-amused)+.22*leanIn,asym:-.55*amused+.11*reach+.24*listen};
  }
  function place(a,mark){
    const {state:m,t}=a;
    const {fold,drop,settle,release,hide:g,elapsed:e}=m;
    const at=min(t,(m.caught??putAway)+.12),f=floor(at*15),motion=1-release;
    if(m.frame!==f){screen(at,m.noticed);m.frame=f}
    const station=drop*(m.noticed?1:.54);
    const pitch=.014+.018*cos(1.64*t)*motion+.40*station+.27*settle;
    const yaw=.071+.022*sin(.81*t)-.078*station;
    const roll=.095+.028*cos(t*1.47)*motion-.082*drop;
    const arc=sin(PI*fold);
    set(device,712+6*sin(t*.74)*motion-35*station,962+4*cos(t*1.42)*motion+119*station+41*settle,839-73*station);
    rotate(device,pitch,yaw,roll);
    const angle=.555+.018*sin(at*1.3);
    lid.rotation.x=mix(angle,hinge-PI,fold);
    // The tiny playing field only exists on the recessed, inner face.
    display.visible=fold<.8;
    const beat=(i)=>{
      let amount=0;
      for(const start of presses[i]){
        const dt=at-start;
        if(dt>0&&dt<.232)amount=max(amount,windowed(dt,0,.069,.121,.232));
      }
      return amount*motion;
    };
    for(let i=0;i<2;i++)keys[i].position.z=1.55+2.48*beat(i);
    tether.rotation.x=-pitch;tether.rotation.z=-roll+.111*sin(t*3.1)*motion+.28*arc+.1*drop;
    talisman.rotation.z=.097*sin(t*3.46)+.31*arc;
    // The journal starts in front of the table, below the crop. Bring it
    // over the lid, then lower the last few millimetres onto the case.
    const lift=smooth(0,.44,g),push=smooth(.17,1,g);
    set(cover,56*(1-push)-5*push,47-257*(1-push),-46-54*sin(PI*g)+237*(1-lift));
    rotate(cover,.077*(1-g),0,-.082+.26*(1-g));
    cover.visible=g>.001;
    const blend=(a,b,v)=>a.map((p,i)=>mix(p,b[i],v));
    const pad=(i)=>{
      const s=i?1:-1,b=beat(i);
      const grip=local(base,s*((i?173.15:179.55)+.5*b+(i?0:18*settle)),94.79+1.1*b,54.8+.36*b+(i?0:fold*(2.24+1.81*station)));
      const gripAngle=new T.Quaternion().setFromEuler(new T.Euler(-.346-.08*settle,(.154-.073*station)*s,-((i?.878:.985)+.105*station)*s,'ZYX'));
      const combined=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'ZYX'))
        .multiply(base.quaternion).multiply(gripAngle);
      const rad=new T.Euler().setFromQuaternion(combined,'ZYX');
      const rot=[rad.x,rad.y,rad.z];
      return {grip,rot,b};
    };
    for(let i=0;i<2;i++){
      const {grip,rot,b}=pad(i),hand=i?hands.right:hands.left;
      if(!i||!release){
        hand.place({pose:'pad',to:i?'resting':'edgeGrip',curl:i?0:smooth(.18,.69,e),
          at:grip,scale:.948,press:b,rot,
          pole:i?[1062,1286,228]:[344-28*settle,1286-17*settle,158+12*settle],
          freedom:1-a.w*(1-.54*station)});
        continue;
      }
      const reach=release;
      const lay=m.noticed?smooth(.964,1.477,e):0;
      // As the right edge tips down the pads roll over the case. After
      // release the hand collects the notebook from just below the desk.
      const tip=local(lid,119+13*fold,-109+8*fold,40);
      const slide=local(cover,92,9,-26);
      const arc=sin(PI*reach),sweep=sin(PI*lay);
      const point=blend(tip,slide,lay);
      point[0]+=87*sweep;
      point[1]-=57*sweep;point[2]+=38*sweep;
      const press=blend([.215,.233,-.57],[-1.123,.836,.29],fold);
      // Keep the palm almost parallel to the actual notebook, including
      // during the last few degrees of tilt before it comes to rest.
      const surfaceFrame=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'ZYX'))
        .multiply(base.quaternion).multiply(cover.quaternion)
        .multiply(new T.Quaternion().setFromEuler(new T.Euler(PI+.109,.156,-.445,'ZYX')));
      const surfaceRoll=new T.Euler().setFromQuaternion(surfaceFrame,'ZYX');
      const rest=blend(press,[surfaceRoll.x,surfaceRoll.y,surfaceRoll.z],lay);
      const wrist=blend(rot,rest,reach);
      hand.place({pose:'pad',to:'resting',curl:reach,at:grip,scale:.948,press:b,rot:wrist,
        pole:[1062+74*arc+282*lay,1286-38*fold-74*lay,228+44*fold+35*lay],freedom:1-a.w*((1-reach)*(1-.54*station)+.475*reach),
        pinch:{at:point,weight:reach,offset:[87*arc,14*arc,68*arc]},
        plane:{obj:lay<.5?lid:cover,dir:lay<.5?1:-1,z:lay<.5?30.5:18.04,
          // Release the lid before crossing its rim. Acquire the journal
          // progressively so the wrist never snaps to a distant plane.
          weight:smooth(.31,.87,reach)*(1-windowed(lay,.029,.121,.50,.993))}});
    }
    if(!m.noticed&&e<0)mark('game',device,0,-45,27,238,148);
    if(g>.62)mark('decoy',cover,0,25,-18,246,108);
  }
  function tap(a,z){
    if(!a.state.noticed&&['game','face','cheek-l','cheek-r','eye-l','eye-r'].includes(z)){
      return detect(a);
    }
    if(z==='decoy'){a.emit('excuse',{});return true}
    return false;
  }
  return {enter,pose,place,tap};
};
