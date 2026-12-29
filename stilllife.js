// The breeze that moves the pleats also reaches her ribbons and the loose
// petals. Each rib keeps its length while the fabric folds about the joint.
(()=>{
  'use strict';
  const {PI,sin,cos,abs,max,min,sqrt,exp,pow}=Math;
  const {register,offset,mix3,lift,face,elapsed,pulse,position,halo,leaf,note,blossom,fringe}=SakuraMoves;
  function handpainted(c,w,H){
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#293960');g.addColorStop(.42,'#536d99');g.addColorStop(.84,'#9bb6c3');g.addColorStop(1,'#efdabc');
    c.fillStyle=g;c.fillRect(0,0,w,H);
    const gild='#ffdda1';
    const disc=c.createLinearGradient(0,48,0,229);disc.addColorStop(0,'#fff6c8');disc.addColorStop(1,'#f6c589');
    c.fillStyle=disc;c.beginPath();c.ellipse(w*.692,H*.425,61,73,0,0,PI*2);c.fill();
    for(let i=0;i<5;i++){
      c.beginPath();c.moveTo(0,H);
      for(let j=0;j<=w;j+=2){
        const Y=H-104+13*i+sin(3.12*i+j*.017)*35+cos(i*.94+j*.047)*10+8*sin(j*.072-i*4.71);
        c.lineTo(j,Y);
      }
      c.lineTo(w,H);c.fillStyle=['#ced1d5aa','#9db6ce99','#516c95aa','#445686bd','#2c3960ce'][i];c.fill();
      c.strokeStyle='#ffdfae84';c.lineWidth=1.6;c.stroke();
    }
    for(const [x,y,s] of [[557,156,1],[661,106,.73],[797,135,.57]]){
      c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.16);c.fillStyle='#192847';c.beginPath();
      c.moveTo(-42,-22);c.quadraticCurveTo(-4,-11,0,1);c.quadraticCurveTo(24,-8,41,-7);
      c.quadraticCurveTo(21,-6,0,8);c.quadraticCurveTo(-14,-8,-42,-22);c.fill();c.restore();
    }
    for(let i=0;i<5;i++){
      c.beginPath();c.moveTo(-20,11+i*6);c.quadraticCurveTo(97,19+i*9,198,63+i*19);c.lineTo(363+i*48,96+i*49);
      c.strokeStyle=i===1?'#5d394c':'#eab667b8';c.lineWidth=i===1?6:1.7;c.stroke();
    }
    for(const [x,y,r] of [[11,64,71],[91,164,62],[119,70,33],[193,79,49],[268,145,60],[218,224,42],[341,152,33],[322,233,25],[408,174,27],[421,102,14],[987,192,68],[910,225,39],[915,139,29],[854,204,18]])
      blossom(c,x,y,r,'#e2577d','#ffe6db',x*.03);
    for(let i=0;i<75;i++){
      c.fillStyle=i%2?'#ffedbb':'#fcd08fb5';c.beginPath();c.arc((i*471.17)%w,19+cos(i*1.22)*19+(i%27)*8,.7+i%4,0,PI*2);c.fill();
    }
    for(let u of [2,6,16,H-13,H-6]){c.fillStyle=gild;c.fillRect(0,u,w,u===6?7:2)}
  }

  register('fan',14.7,[.16,1.53,.62,1.09,1.77],(S,parent,h)=>{
    const {T,table,set,local,rotate,mat,flat,mesh,ball,tex,joint,surface,smooth,mix,blink,windowed:win,gold,pearl}=S;
    const pivot=joint(parent,'Folding fan');
    const jade=mat(0x182643,.37,.21);
    const folds=20,cols=folds*2,rows=5;
    const cloth=surface(pivot,'Pleated silk',cols,rows,(u,v,i,j)=>{
      const f=i%2===0?.56:1.04;
      return [0,-260,0,u,v,f,f,f];
    },flat(0xffffff,{vertexColors:true,map:tex(1024,314,handpainted),side:T.DoubleSide}));
    cloth.frustumCulled=false;
    const pos=cloth.geometry.attributes.position,ink=cloth.geometry.attributes.color;
    pos.setUsage(T.DynamicDrawUsage);
    const sticks=[];
    for(let i=0;i<=folds;i++){
      const outside=i===0||i===folds;
      const arm=joint(pivot,'Lacquered bamboo rib');
      sticks.push(arm);
      if(outside){
        S.roundBox(arm,'Guard',0,-153,1,15,372,13,6,jade);
        S.roundBox(arm,'Inlay',0,-153,9,3.3,348,2.1,1.6,gold);
        for(let k=0;k<4;k++)ball(arm,'Nacre dot',0,-316+k*11,10,3.1,4,2,k%2?gold:pearl);
      }else{
        mesh(arm,'Bamboo',new T.CylinderGeometry(4,6,198,7),i%2?gold:S.walnut,0,-83,0);
      }
    }
    ball(pivot,'Pin',0,0,18,19,19,7,gold);ball(pivot,'Blue goldstone',0,0,24,12,12,5,jade);
    const ornament=joint(parent,'Silk cord');
    S.pipe(ornament,'Braid',[[0,0,0],[-10,39,0],[-5,78,0]],1.91,gold,19,6);
    const tag=fringe(S,ornament,84,0x324578);
    set(tag,-5,78,0);
    function pose(a){
      const {t,state:b}=a,q=elapsed(a,'breeze');
      const echo=win(q,0,.38,1.96,3.16);
      b.open=win(t,1.12,2.25,11.7,12.86);
      const slow=win(t,2.7,3.37,6.68,7.82);
      const quick=win(t,8.07,8.68,10.41,11.35);
      const lift=win(t,2.4,4.21,7.14,8.06)+win(t,8.67,9.74,10.82,11.89);
      b.lift=lift;
      b.swing=.88*slow*sin((t-3.18)*4.18)+quick*sin((t-8.31)*5.56)+.32*echo*sin(q*6.7);
      const old=b.pushed||0;
      b.pushed=old+((b.drive||0)-old)*(1-exp(-12*a.dt));
      b.swing=S.clamp(b.swing+b.pushed,-1.15,1.15);
      b.air=min(1.14,abs(b.pushed-old)/max(.05,a.dt))+.28*abs(b.pushed)+slow*(.38+.32*cos((t-3.26)*4.18))+quick*(.5+.37*cos((t-8.43)*5.56))+.52*echo;
      const enjoy=win(t,4.06,4.65,5.69,6.25),peek=win(t,6.1,7.2,10.48,12.42);
      return {look:-.43+.97*peek,down:.68-.45*lift-.56*peek,gazeX:-.56+1.4*peek,gazeY:.79-.38*lift-.82*peek,focus:.63-.51*lift,
        tilt:.047-.111*lift+.022*b.swing,lean:.046-.03*lift,torso:-.044+.086*peek,shift:-10+20*peek,
        neck:.054-.096*lift,blink:max(blink(t,.74),blink(t,2.26),enjoy,blink(t,8.27),blink(t,11.72),blink(q,.96,1.46)),
        smile:.22+.24*enjoy+.13*echo,blush:.19*lift,brow:.19*peek,
        inhale:.72*enjoy-.43*peek,leftLock:.093*b.air,rightLock:.068*b.air,asym:.19*peek};
    }

    function place(a,mark){
      const {t,w,state:b}=a,q=elapsed(a,'breeze');
      const x=483-48*b.lift+23*sin(1.94*t)+26*b.swing;
      const r=970-121*b.lift+25*b.swing+12*sin(t*1.35);
      set(pivot,...lift([x,r,563+37*b.lift-51*b.swing],w,-1,1624));
      const yaw=-.12-.19*b.lift+.15*b.swing;
      rotate(pivot,-.17-.46*b.swing,yaw, .11+.17*b.lift+.055*sin(1.61*t)+.115*b.swing-.38*(1-b.open));
      const half=.057+1.077*b.open;
      for(let i=0;i<=folds;i++)sticks[i].rotation.z=(1-2*i/folds)*half;
      for(let i=0;i<=cols;i++){
        const theta=(2*i/cols-1)*half,part=sin(theta),y=cos(theta);
        for(let j=0;j<=rows;j++){
          const radius=334-j/rows*166,ind=j*(cols+1)+i;
          pos.setXYZ(ind,radius*part,radius*y,(i%2===0?6:19)*radius/334+2);
          const f=.81+.11*sin(i*PI*.5)-.087*yaw*part+.22*(i%2?1:-1);
          ink.setXYZ(ind,f,f,f);
        }
      }
      pos.needsUpdate=true;ink.needsUpdate=true;
      // Rotate around the pivot between the thumb and the curled fingers.
      const p=local(pivot,0,-14,4);
      h.left.place({pose:'fanHold',at:p,anchor:[1,-24,-46],scale:1,
        frame:[[.66-.06*b.swing,-.64-.11*b.swing,.49+.19*b.swing],[-.43,.08+.27*b.swing,.87]],
        pole:[154-25*b.swing,1285,168+41*b.swing],freedom:.84+.16*(1-w)});
      set(ornament,...local(pivot,38,1,12));ornament.rotation.z=.19+.17*b.swing+.09*sin(4.21*t);
      tag.rotation.z=.14*sin(t*4.2)+.18*b.swing;
      for(const side of [-1,0,1]){
        const theta=side*half*.67;
        mark('fan',pivot,sin(theta)*237,-cos(theta)*237,0,140,119);
      }
      mark('fan',pivot,0,-13,3,103,112);
      const origin=position(S,local(pivot,0,-217,0));
      S.response.waft={p:origin,force:min(1.36,b.air)*w,dir:1};
      S.response.fan={p:origin,wind:b.air*w,flash:q};
    }
    function tap(a,z){
      if(z!=='fan')return false;
      if(a.t>11.53&&!a.lowering){a.emit('again',{});return true}
      if(pulse(a,'breeze',2.35,4.88))note(a,'fan');
      return true;
    }
    function grab(a,z){
      if(z!=='fan')return null;
      return (x,y,end)=>{a.state.drive=end?0:-.89*Math.tanh(x/121)};
    }
    return {pose,place,tap,grab};
  },[481,839,676,521]);
  // Individual petals turn outwards at different heights. The stem deforms
  // from its fixed base in the vase. Both the flower and hand use its curve.
  function camellia(S,p,small=false){
    const {T,surface,joint,ball,flat}=S;
    const bloom=joint(p,'Camellia');
    const petal=flat(0xffffff,{vertexColors:true,side:T.DoubleSide});
    const n=small?10:23;
    const wine=new T.Color(0x8e264f),rose=new T.Color(0xec4e78),silk=new T.Color(0xfff4e4);
    for(let k=0;k<n;k++){
      const f=pow(k/(n-1),.83),a=k*2.404+.09*sin(k*2);
      const rad=19+57*f+4.2*sin(7.2*k),wide=17+21*f,twist=.21+.58*(1-f);
      const cup=32*(1-f)+9*sin(3*k);
      surface(bloom,'Fluted petal',18,18,(u,v)=>{
        const s=u*2-1,shape=pow(max(0,sin(PI*v)),.53);
        const x=s*shape*wide;
        const r=rad*v*(1-.09*s*s)+6*cos(PI*v)+4*cos(4*v+2*k);
        const t=a+v*twist;
        const z=3+v*(42-32*f)+cup*shape+7.8*shape*s*s-10*v**7*(1+sin(3*s+a)*.43)+s*7.2*shape;
        const col=wine.clone().lerp(rose,.37+.56*v).lerp(silk,.028+.87*pow(v,2.93)+.11*abs(s)+.051*cos(7*s+a));
        return [x*cos(t)-r*sin(t),-r*cos(t)-x*sin(t),z,u,v,col.r,col.g,col.b];
      },petal);
    }
    for(let i=0;i<13;i++){
      const a=2.413*i,r=4+7*sqrt(i/13);
      ball(bloom,'Pollen',r*cos(a),r*sin(a),39+2*sin(a),2.2,2,2.8,i%3?S.gold:S.pearl);
    }
    return bloom;
  }
  register('flower',15.25,[.12,1.91,.72,1.32,1.68],(S,parent,h)=>{
    const {T,set,local,table,mat,flat,gold,ball,rotate,lathe,joint,tex,mesh,surface,pipe,smooth,mix,blink,windowed:win}=S;
    const vase=joint(parent,'Windowsill');
    const china=mat(0xd4e6ed,.24,.11);
    lathe(vase,'Celadon vase',[[.1,264],[73,264],[76,255],[65,247],[89,221],[108,183],[109,144],[89,115],[47,84],[37,60],[37,35],[47,8],[47,0],[39,-3],[37,7],[27,68],[27,91],[0,91]],china);
    for(const [y,r,w]of [[2,46,3.2],[14,44,1.3],[48,37,2],[64,38,1.4],[253,74,2.5]])S.ring(vase,'Gold enamel',0,y,0,r,w,gold);
    const paint=tex(1040,223,(c,w,H)=>{
      c.strokeStyle='#51749b';c.lineWidth=5;
      for(let i=0;i<8;i++){
        c.save();c.translate(43+139*i,117);c.rotate(.26*sin(2.18*i));
        c.beginPath();c.moveTo(-123,48);c.quadraticCurveTo(-75,-49,42,3);c.stroke();
        for(let j=0;j<4;j++){
          c.fillStyle='#315586';c.beginPath();c.ellipse(-57+29*j,j%2?-17:-54,21,8,j%2?.71:-1.53,0,2*PI);c.fill();
        }
        blossom(c,7,20,56,'#284c73','#83afd0',i*.6);
        blossom(c,49,-31,33,'#324667','#4973a3',i*.47);
        c.restore();
      }
    });
    surface(vase,'Under-glaze blossoms',63,19,(u,v)=>{
      const t=u*PI*2,q=PI*(v-.5)*.79,r=109*cos(q)+3;
      return [r*sin(t),166+72*sin(q),r*cos(t)];
    },flat(0xffffff,{map:paint,side:T.DoubleSide,transparent:true,depthWrite:false}));
    const leaves=mat(0x406951,.7);
    const stem=surface(parent,'Bent stem',8,36,()=>[0,0,0],leaves);
    stem.frustumCulled=false;
    const tip=joint(parent,'Sprig');
    const flower=camellia(S,tip);flower.scale.setScalar(1.34);
    const bud=camellia(S,tip,true);
    set(bud,83,52,-16);bud.scale.setScalar(.52);rotate(bud,.44,.61,.43);
    const sideBud=camellia(S,vase,true);
    set(sideBud,13,-242,-63);sideBud.scale.setScalar(.69);rotate(sideBud,-.43,-.12,2.36);
    pipe(vase,'Side branch',[[0,4,0],[28,-122,-39],[13,-242,-63]],4.1,leaves);
    pipe(tip,'New growth',[[9,57,-3],[35,81,-16],[83,52,-21]],3.4,leaves);
    for(const [x,y,z,angle,size]of [[-1,14,-23,1.98,91],[29,38,-19,-.68,118],[38,80,-22,-2.34,101],[9,33,-22,2.86,91],[22,-127,-45,-.98,155],[20,-139,-45,.52,108]]){
      const g=leaf(S,y<0?vase:tip,0x1c4136,0xa7b97d,size,size*.24,17);
      set(g,x,y,z);rotate(g,.39*cos(x),.63*sin(y),angle);
    }
    const flurry=Array.from({length:8},()=>leaf(S,parent,0xd53b67,0xffdfe7,46,16,10,true));

    function pose(a){
      const {t,state:b}=a,q=elapsed(a,'touch'),more=win(q,0,.42,1.1,2.14);
      b.hold=win(t,1.51,2.62,9.83,11.84);
      b.pull=win(t,2.45,4.88,8.13,10.31);
      b.breath=win(t,4.4,5.37,6.09,7.6);
      b.wind=exp(-max(0,t-10.15)*.96)*sin(6.32*max(0,t-10.15))+.67*exp(-q*1.32)*sin(q*7.46);
      const smile=win(t,6.34,7.21,10.3,12.44);
      const where=1-b.pull;
      return {look:.22+.61*where,down:.31+.34*b.pull,gazeX:.23+.74*where,gazeY:.39+.39*b.pull,focus:.31+.48*b.pull,
        tilt:-.075+.11*b.pull,neck:.052+.081*b.pull,lean:.061+.089*b.pull,shift:21+19*b.pull,torso:.076,spine:-.037,sink:24*b.pull,
        smile:.125+.37*smile+.19*more,blush:.25*smile,inhale:1.58*b.breath-.56*smile,
        blink:max(blink(t,1.5),blink(t,3.18),win(t,4.79,5.36,6.94,7.8),blink(t,10.41),blink(q,.61,1.52),blink(t,12.92)),
        part:.11*b.breath,brow:.16*more+.074*smile,asym:.14*smile,
        leftLock:-.013*b.breath,rightLock:.019*b.wind};
    }
    function place(a,mark){
      const {w,t,state:b}=a,q=elapsed(a,'touch');
      const off=677*(1-w);
      set(vase,1138+off,992+345*(1-w),227);
      const root=local(vase,0,12,0),aim=face(S,701,438,148);
      const centre=mix3([945+off,509+295*(1-w),534],aim,b.pull);
      centre[0]+=31*b.wind+5*cos(1.74*t);centre[1]+=10*b.breath-9*b.wind+4*sin(1.43*t);
      set(tip,...centre);rotate(tip,.21+.17*b.pull,-.41-.18*b.pull,.09+.19*b.wind+.09*sin(2.43*t)-.53*b.pull);
      const pin=u=>{
        const bend=sin(PI*u);
        return offset(mix3(root,centre,u),bend*(43+54*b.pull+6*b.wind),-36*bend,-18*bend);
      };
      const pos=stem.geometry.attributes.position;
      for(let j=0,k=0;j<=36;j++){
        const [x,y,z]=pin(j/36),r=6-j/24;
        for(let i=0;i<=8;i++)pos.setXYZ(k++,x+cos(i*PI/4)*r,-y,z+sin(i*PI/4)*r);
      }
      pos.needsUpdate=true;stem.geometry.computeVertexNormals();
      const grip=pin(.765);
      const away=smooth(10.39,12.38,t);
      const hand=mix3([948+21*sin(t),828+464*away,588],grip,b.hold);
      // As the stem inclines she rolls it from the inside of her index
      // finger towards the pad of her thumb. The far end stays in the vase.
      const pinch=[13.27+5.89*b.pull,-54.22,-43.78-12.25*b.pull];
      if(away<.991)h.right.place({at:lift(hand,w,1,1408),pose:'float',to:'stem',curl:b.hold,anchor:pinch,
        scale:1,frame:[[-.57-.11*b.pull,-.75+.1*b.pull,.18],[.62-.18*b.pull,.07,.92]],
        pole:[1180,1296,265],freedom:1-.16*b.hold,bend:.037*b.hold});
      else h.right.hide();
      const fallen=t>9.85&&q>3.66?t-9.85:q;
      if(fallen<.18||!b.start)b.start=[...centre];
      for(const [i,p]of flurry.entries()){
        const u=(fallen-.096*i)/3.37;
        p.visible=u>0&&u<1&&w>.22;
        if(!p.visible)continue;
        const f=sin(u*3.83+i*2.1);
        set(p,...offset(b.start,-u*(90+i*73)+55*f,603*u*u+28*sin(i*4.2)-77*sin(PI*u),127+22*f));
        rotate(p,4*u+i,.61*sin(7*u+i),i*3.21+u*6.06);p.scale.setScalar((.66+i*.048)*win(u,0,.1,.84,1));
      }
      mark('bud',tip,0,0,32,129,117);
      mark('bud',vase,9,-220,8,97,112);mark('vase',vase,0,54,0,114,164);
      S.response.flower={p:position(S,centre),breath:b.breath*w,drop:fallen,flash:q};
      S.response.waft={p:position(S,centre),force:.17*b.pull+.33*abs(b.wind),dir:-1};
    }
    function tap(a,z){
      if(z!=='vase'&&z!=='bud')return false;
      if(pulse(a,'touch',2.55,4.32)){a.state.start=null;note(a,'flower')}
      return true;
    }
    return {pose,place,tap};
  });
})();
