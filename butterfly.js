// A small swallowtail. Four cambered wing membranes share two thoracic
// hinges. The tips trail the wing roots on both strokes.
window.butterflyScene=(S,parent)=>{
  'use strict';
  const {T,local,set,joint,smooth,mix,mesh,ball,flat,mat,pipe,surface,blink,clamp}=S;
  const {sin,cos,PI,abs,max,min}=Math;
  const insect=joint(parent,'Porcelain swallowtail');
  const wingPaint=flat(0xffffff,{vertexColors:true,side:T.DoubleSide});
  const bodyPaint=mat(0x4a3456,.54,.23), edge=mat(0xcc985a,.39,.3);
  const shafts=flat(0xffe3b0),ivory=flat(0xfff8db);
  ball(insect,'Thorax',0,-3,0,4.6,9.7,4.35,bodyPaint);
  ball(insect,'Head',0,-12,1,4.3,4.5,4.5,edge);
  ball(insect,'Abdomen',0,10,0,3.35,16.7,3.8,bodyPaint);
  for(let i=0;i<4;i++)ball(insect,'Bands',0,6+4*i,3.3,2.6-i*.22,.65,.9,edge);
  const parts=[];
  for(const sign of [-1,1]){
    pipe(insect,'Antenna',[[sign*2,-13,0],[sign*5,-26,4],[sign*13,-33,6]],.8,bodyPaint,14,5);
    ball(insect,'Club',sign*13,-33,6,1.55,2.65,1.6,shafts);
    for(let k=0;k<3;k++){
      pipe(insect,'Leg',[[2*sign,k*4,0],[sign*8,k*6-8,-3],[sign*11,k*8-9,-10]],.55,bodyPaint,8,4);
    }
    for(const fore of [false,true]){
      const hinge=joint(insect,(fore?'Forewing ':'Hindwing ')+sign,sign*2,fore?-5:1,fore?2:0);
      hinge.scale.x=sign;
      const contour=fore?[[8,-13],[24,-33],[46,-47],[61,-50],[68,-48],[66,-32],[62,-17],[54,-7],[45,2],[31,8],[18,11]]:
        [[44,-9],[51,4],[48,13],[44,21],[39,27],[36,34],[34,47],[29,35],[22,37],[14,34],[6,26],[2,16]];
      const curve=new T.CatmullRomCurve3(contour.map(([x,y])=>new T.Vector3(x,y,0)));
      const colors=(fore?[0x534270,0x907fc5,0xa8e6f9,0xf6edd6,0x413958]:[0x493961,0x7169a9,0x8bccf4,0xf9ddcc,0x473653]).map(c=>new T.Color(c));
      const shape=(d,t)=>{
        const pt=curve.getPoint(t),wave=1-.023*(1-cos(PI*16*t))*d*d;
        return [pt.x*d*wave,pt.y*d*wave,5.8*sin(d*PI)-4.8*d*d+2.2*sin(t*PI*8)*d*d];
      };
      surface(hinge,'Iridescent membrane',24,56,(d,t)=>{
        const a=.09*sin(8*PI*t)+sin(PI*t)*.22;
        const color=colors[0].clone().lerp(colors[1],smooth(0,.4,d))
          .lerp(colors[2],smooth(.27,.76,d+a*.36))
          .lerp(colors[3],smooth(.56,.83,d+a*.28))
          .lerp(colors[4],smooth(.78,.87,d+.022*sin(16*PI*t)));
        return [...shape(d,t),d,t,color.r,color.g,color.b];
      },wingPaint);
      const path=(name,pts,width,m)=>pipe(hinge,name,pts.map(p=>[p[0],p[1],p[2]+.39]),width,m,pts.length*2,5);
      path('Gilded margin',Array.from({length:45},(_,i)=>shape(1,i/44)),.85,shafts);
      for(let i=0;i<=7;i++){
        const end=i/7;
        path('Branch vein',Array.from({length:8},(_,j)=>shape(.15+.83*j/7,mix(.38,end,smooth(0,6,j)))),.43,bodyPaint);
        const [x,y,z]=shape(.912,(i+.25)/8);
        ball(hinge,'Pearl spot',x,y,z+.42,i%2?1.2:1.7,i%2?1.7:2.2,.68,ivory);
      }
      if(!fore){
        const [x,y,z]=shape(.726,.65);
        for(const [r,m] of [[5,edge],[3.72,bodyPaint],[2,shafts]])ball(hinge,'Eyespot',x,y,z+1+(5-r)*.26,r,r,1,m);
      }
      parts.push({fore,sign,hinge});
    }
  }
  function enter(a){
    Object.assign(a.state,{side:-1,from:[92,749,274],p:[92,749,274],start:0,duration:3.38,cross:false,visits:0});
  }
  function relocate(a,side){
    const b=a.state;
    if(a.lowering||a.t-b.start<.6||a.t>13)return;
    const crossed=side!==b.side;
    Object.assign(b,{from:b.p.slice(),side,start:a.t,duration:crossed?2.93:1.81,cross:crossed,visits:b.visits+1});
    a.emit('flight',{side,visits:b.visits});
  }
  function pose(a){
    const b=a.state,dt=a.t-b.start;
    if(!b.visits&&a.t>8.61)relocate(a,1);
    const x=clamp((b.p[0]-671)/312,-1,1),y=clamp((b.p[1]-341)/383,-.9,1);
    return {look:.56*x,down:.16*y,gazeX:.93*x,gazeY:.68*y,
      tilt:-.046*x+.01*sin(a.t),neck:-.015+.037*y,smile:.23+.18*smooth(2.5,3.6,dt),
      asym:.25*x,brow:.08+.24*(1-smooth(.14,.82,dt)),blink:max(blink(dt,2.68),blink(a.t,6.9),blink(a.t,13.28))};
  }
  function place(a,mark){
    const b=a.state,dt=a.t-b.start,side=b.side;
    const perch=side<0?local(S.head,379,441,115):local(S.head,934,392,120);
    const u=smooth(0,b.duration,dt),up=sin(PI*u),leave=smooth(13.34,16.09,a.t);
    const drift=a.active==='butterfly'?smooth(.03,.43,a.over):0;
    const w=clamp(a.w,0,1),fly=max(up,leave,1-w,.35*drift);
    const h=side<0?-1:1;
    const x=mix(b.from[0],perch[0],u)+(b.cross?sin(u*2*PI)*37:h*(187+65*cos(5*u)))*up+h*leave*620;
    const y=mix(b.from[1],perch[1],u)-(b.cross?344:255)*up+sin(4*PI*u)*52*up-248*leave-22*drift;
    const z=mix(b.from[2],perch[2],u)+145*up+164*leave;
    const flutter=dt*24.4+sin(dt*3.4)*2.2;
    const bob=sin(a.t*3.1)*3+fly*(sin(flutter)*4+10*cos(7*dt));
    b.p=[x,y+bob,z];
    set(insect,...b.p);
    insect.scale.setScalar((.82+.12*fly)*(.075+.925*w));
    insect.rotation.set(.15+.17*up,.26*h+.58*sin(a.t*3.1)*up,-.47*h+.11*sin(a.t*1.79)-.76*cos(u*PI)*up);
    for(const {hinge,fore,sign} of parts){
      const spread=.43+.22*sin(a.t*3.51)+.07*cos(a.t*7.12);
      const wing=flutter+(fore?0:-.41);
      hinge.rotation.y=-sign*mix(spread,.53+.75*sin(wing),fly);
      hinge.rotation.z=sign*.09*(fore?1:-1)*cos(wing)*fly;
    }
    if(w>.4&&leave<.5)mark('butterfly',insect,0,0,0,99,96);
  }
  function tap(a,zone){
    if(zone!=='butterfly'&&!zone.startsWith('ribbon-')&&!zone.startsWith('hair-'))return false;
    const dir=zone==='butterfly'?-a.state.side:zone.endsWith('-l')?-1:1;
    relocate(a,dir);return true;
  }
  return {enter,pose,place,tap};
};
