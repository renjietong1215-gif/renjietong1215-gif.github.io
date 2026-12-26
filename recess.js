// A folding pocket game. A tiny outside display mirrors her petal-catching game.
window.gameScene=(S,parent,hands)=>{
  'use strict';
  const {T,joint,mat,flat,gold,pearl,mesh,roundBox,ball,pipe,ring,set,rotate,tex,mix,clamp,smooth,windowed,local}=S;
  const {PI,sin,cos,min,max,pow}=Math;
  const shell=mat(0xf8a7ae,.32,.17),edge=mat(0x8a465e,.53,.22),cream=mat(0xfadacf,.24,.11);
  const dark=mat(0x422842,.5,.16),pale=mat(0xffe1cc,.41,.03);
  const device=joint(parent,'Petal pocket'),base=joint(device,'Base'),lid=joint(device,'Hinged display');
  const hinge=1.116;
  base.rotation.x=hinge;
  roundBox(base,'Lacquer',0,92,0,355,186,32,27,shell);
  roundBox(base,'Bottom edge',0,92,11,342,171,16,23,cream);
  roundBox(base,'Input plane',0,92,-18,333,164,5,20,edge);
  roundBox(lid,'Display surround',0,-91,0,355,181,28,27,shell);
  roundBox(lid,'Gold bezel',0,-92,12,327,162,11,22,gold);
  roundBox(lid,'Outer display',0,-92,18,319,155,9,20,cream);
  roundBox(lid,'Inner display',0,-92,-15,324,154,5,16,dark);
  roundBox(lid,'Window bezel',0,-92,24,219,141,6,12,dark);
  const mirror=tex(168,104,c=>{});mirror.generateMipmaps=false;
  mirror.magFilter=mirror.minFilter=T.NearestFilter;
  const c=mirror.image.getContext('2d');c.imageSmoothingEnabled=false;
  const display=flat(0xffffff,{map:mirror});
  mesh(lid,'Petals',new T.PlaneGeometry(204,127),display,0,-92,28);
  rotate(mesh(lid,'Inside screen',new T.PlaneGeometry(214,135),display,0,-92,-20),0,PI,0);
  const controls=[];
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    pipe(device,'Hinge',[[s*115,1,0],[s*159,1,0]],12,edge,5,22);
    pipe(device,'Pin',[[s*121,1,0],[s*151,1,0]],12.55,gold,5,22);
    for(let j=0;j<4;j++){
      ball(lid,'Speaker',s*134,-77-j*10,23,2.9,2.9,1.9,edge);
    }
    const key=joint(base,'Trigger '+i,s*119,51,27);
    controls.push(key);
    if(i){
      for(let j=0;j<4;j++)ball(key,'Key',21*cos(j*PI/2),21*sin(j*PI/2),0,10,10,6,j%2?edge:gold);
    }else{
      roundBox(key,'Across',0,0,0,58,19,8,4,edge);
      roundBox(key,'Vertical',0,0,1,19,58,8,4,edge);
    }
    roundBox(base,'Shoulder key',s*154,18,18,54,25,12,7,edge);
  }
  pipe(device,'Charm chain',[[168,21,1],[206,40,2],[216,69,1],[227,85,2]],2.8,gold);
  const talisman=joint(device,'Lucky star',226,85,3);
  for(let j=0;j<5;j++){
    const a=PI*2*j/5;
    const o=ball(talisman,'Petal',sin(a)*10,-cos(a)*10,0,6.4,11.8,3.5,j%2?cream:shell);
    o.rotation.z=-a;
  }
  ball(talisman,'Gold center',0,0,3,5,5,4,gold);
  const cover=joint(parent,'Quick, the notes!');
  const page=makeLeaf(S,cover,'Decoy paper',428,563,0,'sheet');
  let ready;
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
    const x=83+48*sin(2*t),y=80+3*sin(t*3.7);
    dot(x-11,y+3,23,11,'#f4ba65');dot(x-14,y+2,29,4,'#fff2bd');dot(x-6,y+7,13,2,'#aa6066');
    star(x,y-6,5);
    for(let i=0;i<3;i++){
      const x=10+13*i;
      dot(x,7,3,6,'#ffc4cc');dot(x+4,7,3,6,'#ffc4cc');dot(x+1,9,5,5,'#ffc4cc');dot(x+3,14,1,1,'#ffc4cc');
    }
    if(caught){dot(0,0,168,104,'#342847d0');dot(78,38,8,21,'#fff2bd');dot(79,65,6,6,'#fff2bd')}
    mirror.needsUpdate=true;
  }
  function enter(a){
    ready=page.print(a.index);
    a.state.frame=-1;a.state.caught=9;
  }
  function detect(a,byVisitor){
    if(a.state.noticed)return;
    a.state.caught=a.t;a.state.noticed=true;a.length=a.t+5.39;
    if(byVisitor)a.emit('caught',{});
  }
  function pose(a){
    const {t,state:m,active:z,over}=a;
    if(!m.noticed&&(t>=9||(z==='game'&&over>.45&&t>1.25)))detect(a,t<9);
    const elapsed=t-m.caught;
    m.fold=smooth(.22,.67,elapsed);
    m.drop=smooth(.51,1.42,elapsed);
    m.grab=windowed(elapsed,.42,.84,1.02,1.55);
    m.cover=smooth(.84,1.66,elapsed);
    const surprised=windowed(elapsed,.02,.167,.42,.89);
    const innocent=windowed(elapsed,1.29,2.1,3.7,4.4);
    const lookAway=windowed(elapsed,.55,1.05,1.61,2.38);
    const guilty=smooth(-.1,.2,elapsed);
    const glance=windowed(t,3.27,3.53,4.03,4.47)*(1-guilty);
    const eye=sin(t*2);
    return {look:(-.15+.21*eye)*(1-guilty)+.69*lookAway-.78*glance,
      down:.95*(1-guilty)*(1-glance)+.13*m.cover, gazeX:.71*eye*(1-guilty)+lookAway-.94*glance,
      smile:.37*(1-guilty)+.88*innocent+.1*m.cover,brow:.86*surprised+.26*lookAway+.19*glance,
      lean:.071*(1-guilty)-.037*surprised+.03*m.cover,neck:.052*(1-guilty)-.057*surprised,
      tilt:-.053-.067*innocent+.043*surprised,spine:-.029*surprised,squint:windowed(elapsed,2.03,2.26,2.62,3.13),
      blush:innocent,surprise:surprised,close:windowed(elapsed,.46,.55,.61,.78)};
  }
  function place(a,mark){
    const {state:m,t,w}=a;
    const {fold,drop,grab,cover:g}=m;
    const elapsed=t-m.caught;
    const f=Math.floor(min(t,m.caught+.16)*15);
    if(m.frame!==f){screen(t,m.noticed);m.frame=f}
    const pop=windowed(elapsed,0,.18,.26,.48);
    set(device,677+12*sin(2.2*t)-31*drop,838+6*cos(3.87*t)+161*drop-28*pop,583-171*drop);
    rotate(device,.078*sin(2.3*t)*(.6-.52*drop),.07*sin(1.74*t),.065*sin(t*1.72)+.12*pop+.07*drop);
    lid.rotation.x=mix(.145,hinge-PI+.045,fold);lid.position.z=-35*fold;
    for(let i=0;i<2;i++)controls[i].position.z=26+(1-fold)*3.8*sin(14*t+1.34*i);
    talisman.rotation.z=.19*sin(t*4.6)+.47*pop;
    set(cover,865-195*g,1560-676*g+9*sin(1.07*t),684);
    rotate(cover,-.07,-.055,-.37+.322*g+.04*sin(t*.95));
    cover.visible=g>.003;
    const e=425*(1-w);
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1,H=i?hands.right:hands.left;
      const hold=local(device,sign*164,33+19*fold+4.6*sin(12.7*t+i)*(1-fold),66-38*fold);
      const lifted=local(cover,sign*200,104,48);
      const ratio=i?max(grab*.83,g):smooth(.39,1,g);
      const p=hold.map((v,j)=>mix(v,lifted[j],ratio));
      p[0]+=sign*29*grab;p[2]+=66*sin(PI*ratio);
      H.place({pose:'keys',to:'page',curl:g,at:p,scale:.82,bend:(1-fold)*.096*sin(13*t+1.6*i),
        rot:[.065,sign*.19,-sign*(.16+.045*sin(t*4.12)*(1-fold))],elbow:[i?1057:317,1318+e,169]});
    }
    if(drop<.7)mark('game',device,0,-38,50,246,174);
    else if(g>.65)mark('decoy',cover,0,0,0,271,331);
  }
  function tap(a,z){
    if(!a.state.noticed&&z!=='air'){detect(a,true);return true}
    if(z==='decoy'){a.emit('excuse',{index:a.index});return true}
    return false;
  }
  return {enter,pose,place,tap,get ready(){return ready}};
};
