// A shared, low-resolution reflection of the actual window is sampled at
// different angles on the film. It never samples a camera or the user.
(()=>{
  'use strict';
  const {PI,sin,cos,sqrt,abs,max,min,exp}=Math;
  const {register,offset,mix3,lift,face,elapsed,pulse,position,halo,note}=SakuraMoves;
  function film(S){
    const {T,tex}=S;
    const map=tex(256,144,(c,w,h)=>{c.fillStyle='#8eb1de';c.fillRect(0,0,w,h)});
    let source='';
    function reflect(scene){
      if(source===scene||!window.SakuraSeasons?.scenes[scene])return;
      source=scene;
      const img=new Image();
      img.src='assets/'+scene+'.webp';
      img.decode().then(()=>{
        if(source!==scene)return;
        map.image.getContext('2d').drawImage(img,0,0,256,144);map.needsUpdate=true;
      }).catch(()=>{if(source===scene)source=''});
    }
    const clock={value:0},light={value:1};
    const surface=new T.ShaderMaterial({
      uniforms:{environment:{value:map},time:clock,sun:light},
      transparent:true,depthWrite:false,
      vertexShader:[
        'varying vec3 n;',
        'varying float seed;',
        'void main(){',
        ' n=normalize(normalMatrix*normal);',
        ' seed=modelMatrix[3].x*1.4+modelMatrix[3].y;',
        ' gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);',
        '}'
      ].join('\n'),
      fragmentShader:[
        'varying vec3 n;',
        'varying float seed;',
        'uniform sampler2D environment;',
        'uniform float time,sun;',
        'void main(){',
        ' vec3 N=normalize(n);vec2 u=N.xy;',
        ' float r=length(u);float z=max(0.,N.z);',
        ' float phase=seed+.72*time;',
        ' vec2 curv=vec2(.29,.12)*sin(u.y*5.-phase)+.15*cos(u.x*6.+.7*time);',
        ' vec3 col=texture2D(environment,clamp(.5+u*vec2(-.49,.5)+curv*.08,0.,1.)).rgb;',
        ' vec3 iridescence=.53+.47*cos(8.1*z+vec3(.1,2.18,4.18)+.79*sin(phase+u.y*4.)+u.y*3.1);',
        ' float gleam=pow(r,3.4);',
        ' col=mix(col,iridescence,.21+.65*gleam);',
        ' float alpha=.063+.41*gleam+.27*pow(r,9.);',
        ' float rainbow=pow(abs(sin(12.*z+u.y*4.+.35*sin(phase))),3.);',
        ' col+=rainbow*iridescence*.41*gleam;',
        ' vec2 p=mat2(.81,-.58,.58,.81)*(u-vec2(-.44,.59));',
        ' float pane=(1.-smoothstep(.178,.2,abs(p.x)))*(1.-smoothstep(.12,.145,abs(p.y)))',
        '   *smoothstep(.009,.029,abs(p.x))*smoothstep(.009,.024,abs(p.y+.039));',
        ' float edge=pow(r,55.);',
        ' float glint=pow(max(0.,dot(normalize(vec3(-.37,.73,.56)),N)),136.);',
        ' float crescent=exp(-pow(25.*abs(r-.867),2.))*smoothstep(.12,.81,-u.y+.14*u.x);',
        ' float top=exp(-pow(31.*abs(r-.943),2.))*smoothstep(.59,.91,u.y-.32*u.x);',
        ' float light=clamp((.82*pane+glint+edge*.77+.85*crescent+.63*top)*sun,0.,1.);',
        ' gl_FragColor=vec4(mix(col,vec3(1.,.996,.966),light),min(1.,alpha+light));',
        ' #include <colorspace_fragment>',
        '}'
      ].join('\n')
    });
    return {surface,clock,light,reflect};
  }
  register('bubbles',16.8,[.18,1.42,.46,1,1.99],(S,parent,h)=>{
    const {T,table,set,local,rotate,mat,flat,mesh,lathe,ball,pipe,ring,tex,joint,smooth,blink,windowed:win,clamp,gold,pearl}=S;
    const {surface,clock,light,reflect}=film(S);
    const wand=joint(parent,'Bubble wand'),vial=joint(parent,'Bottle of soap');
    const honey=mat(0xb57749,.28,.36),jade=mat(0x176581,.26,.16);
    const head=joint(wand,'Loop pivot');
    const hoop=ring(head,'Brass loop',0,0,0,41,3.6,gold);
    rotate(hoop,0,0,0);
    rotate(ring(head,'Liquid on the rim',0,0,0,36.7,1.47,flat(0x86e6ee,{transparent:true,opacity:.94})),0,0,0);
    for(let i=0;i<16;i++){
      const a=2*PI*i/16;
      ball(head,'Wire twist',cos(a)*41,sin(a)*41,0,4.7,4.7,4,i%2?gold:honey);
    }
    // A little ball joint joins the loop to its handle. Tilting the
    // ring towards her lips never changes the fit of the jade grip.
    pipe(wand,'Stick',[[0,54,0],[0,138,0],[0,256,0]],4.9,gold,8,8);
    const yoke=mesh(wand,'Loop hinge',new T.CylinderGeometry(4.7,4.2,1,12),honey);
    ball(wand,'Swivel',0,55,0,6,6,6,gold);
    const V=T.Vector3,front=new V(0,0,1),axis=new V(),mount=new V(),attitude=new T.Quaternion();
    const disk=S.surface(head,'Soap film',48,24,(u,v)=>[u,v,0],surface);
    disk.frustumCulled=false;disk.renderOrder=8;
    function membrane(h,base){
      const sweep=2*Math.atan2(h,base),radius=(h*h+base*base)/(2*h);
      const {position,normal}=disk.geometry.attributes;
      for(let j=0;j<=24;j++){
        const angle=j*sweep/24,r=sin(angle),z=cos(angle);
        for(let k=0;k<=48;k++){
          const a=2*PI*k/48,x=r*cos(a),y=r*sin(a),idx=j*49+k;
          position.setXYZ(idx,radius*x,radius*y,h-radius*(1-z));
          normal.setXYZ(idx,x,y,z);
        }
      }
      position.needsUpdate=normal.needsUpdate=true;
    }
    lathe(wand,'Jade grip',[[1,292],[8,284],[8,275],[8.4,190],[6,167],[3,167]],jade);
    for(let y of [164,173,271,286])ring(wand,'Lacquer trim',0,y,0,8.25,1.18,gold);
    ball(wand,'Pearl finial',0,290,0,7,9,7,pearl);
    for(let i=0;i<3;i++)ball(wand,'Pearl bead',0,58+11*i,0,5+i*.7,6,5,i===1?gold:pearl);
    const rim=mat(0xe5ba7d,.17,.39);
    const milky=mat(0xb2e1ed,.13,.12);
    lathe(vial,'Fluted crystal',[[0,155],[51,155],[57,146],[58,51],[42,28],[33,24],[35,3],[39,0],[40,-7],[31,-10],[27,20],[27,28],[0,37]],milky);
    for(const [y,r]of [[0,37],[16,35],[24,37],[57,58],[139,58],[148,55]])ring(vial,'Filigree',0,y,0,r,2.75,rim);
    lathe(vial,'Inside of vial',[[0,7],[31,7],[32,8]],flat(0x264776,{side:T.DoubleSide}));
    for(let i=0;i<21;i++){
      const a=2*PI*i/21;
      ball(vial,'Cut flute',56*cos(a),98,56*sin(a),4,41,4,i%3?milky:rim);
    }
    // Narrow the fluted crystal while keeping its height and the
    // thickness of the hand independent of the size of the bottle.
    for(const part of vial.children){
      part.position.x*=.833;part.position.z*=.833;
      part.scale.x*=.833;
      // The wire was spun in XY, then laid horizontally. Compressing
      // its depth would leave a wide oval sticking out of the glass.
      if(part.geometry.type==='TorusGeometry')part.scale.y*=.833;
      else part.scale.z*=.833;
    }
    const spheres=[];
    const shape=new T.SphereGeometry(1,34,24);
    for(let i=0;i<14;i++){
      const orb=mesh(parent,'Iridescent bubble',shape,surface);orb.renderOrder=9+i;
      spheres.push(orb);
    }

    function enter(a){
      Object.assign(a.state,{pops:[],seen:-1,stream:-10});
      reflect(S.landscape.scene);
      for(const orb of spheres){orb.visible=false;orb.userData={}}
    }
    function pose(a){
      const {state:b,t}=a,q=t-b.stream,u=t-b.seen;
      const another=win(q,.075,1.,2.13,3.36);
      const inhale=max(win(t,2.25,2.93,3.18,3.62)+win(t,6.98,7.65,7.87,8.23),win(q,.34,.8,.95,1.22));
      const blow=max(win(t,3.02,3.39,4.69,5.54)+win(t,7.73,8.29,9.53,10.56),win(q,.9,1.13,1.96,2.43));
      b.hold=max(another,win(t,1.34,2.9,5.21,6.44)+win(t,6.84,7.87,10.14,11.78));
      b.blow=blow;
      const joy=win(u,.06,.43,.71,1.31);
      const left=win(t,4.31,5.47,6.56,7.68),right=win(t,9.59,10.83,14.11,15.91);
      const watch=(left+right)*(1-.84*another);
      const gaze=(right*.81-left*.87)*(1-.83*another);
      const follow=b.stream>5.43&&b.stream<10.4?another:0;
      const meet=max(follow,win(t,6.61,7.68,10.05,11.76));
      b.side=meet;
      b.sway=sin(t*1.57);
      const chase=win(q,.16,.51,1.31,2.6);
      return {look:-.19+.22*meet+gaze,down:.57-.41*b.hold-.93*watch,
        gazeX:-.34+.46*meet+gaze+.26*chase,gazeY:.81-.63*b.hold-1.48*watch,focus:max(0,.59-.36*b.hold-.56*watch),
        tilt:.02+.049*left-.063*right,torso:-.061+.109*meet+.052*right,lean:.041+.064*b.hold,
        shift:-16+33*meet,neck:.101-.091*b.hold-.17*watch,spine:.027-.049*meet,
        blink:max(blink(t,.96),blink(t,3.39),blink(t,6.84),blink(t,8.67),blink(t,12.36),blink(u,.16),blink(q,.26)),
        inhale:1.57*inhale-.65*blow,purse:blow,part:.65*blow+.27*inhale+.27*joy,
        smile:(.18+.31*watch+.17*joy)*(1-blow),blush:.24*joy+.12*right,brow:.15+.39*joy,asym:.29*chase,
        rightLock:.031*blow,leftLock:-.028*blow};
    }
    function place(a,mark){
      const {w,state:b,t}=a;
      reflect(S.landscape.scene);
      clock.value=t;light.value=['rain','stars','lamps'].includes(S.landscape.type)?.95:1.11;
      const mouth=face(S,694,450,8);
      const near=offset(mouth,-83+166*b.side,22+12*b.side+79*sin(PI*b.side),163);
      const take=smooth(0,.42,1-w),retrieve=smooth(0,.46,1-w);
      const handover=lift(mix3([497+14*sin(t*1.42),667+21*sin(t),592],near,b.hold),w,-1,1331);
      set(wand,handover[0]+15*take,handover[1],handover[2]+134*take);
      // Lower the wrist and pitch the whole wand as she takes it up.
      // The shaft always rests between the same finger pads.
      rotate(wand,.216-.56*b.hold+.25*(1-w),.11-.24*b.side,-.6-.12*b.hold+.056*sin(t*1.56));
      if(take>0){
        const axis=S.P(.323,.062,.037);
        wand.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis.clone().normalize(),axis.length()*take));
      }
      // Follow the breath axis. The torus is an annulus, the moving
      // surface is a spherical cap attached to its inner circumference.
      axis.set(near[0]-mouth[0],mouth[1]-near[1],near[2]-mouth[2]).normalize();
      axis.applyQuaternion(attitude.copy(wand.quaternion).invert());
      head.quaternion.identity().slerp(attitude.setFromUnitVectors(front,axis),b.hold);
      mount.set(0,-41,0).applyQuaternion(head.quaternion);
      S.join(yoke,[mount.x,-mount.y,mount.z],[0,55,0]);
      // The thumb opposes the index along the jade shaft. Let the
      // supporting metalwork pass between the pads, clear of the nails.
      h.left.place({pose:'stemPin',basis:wand,at:local(wand,9.613,265.378,60.09),scale:1,
        frame:[[-.24945,-.91237,.32458],[-.34808,.39725,.84914]],
        stroke:[-.00889,.00286,.05457,.0587],thumbRoll:[-.03791,.03361,-.01899],
        pole:[259+59*take+12*b.hold,1267+19*take,257-35*take],clavicle:.07*take-.17*b.hold});
      const bottle=lift([812+17*cos(1.13*t),729+22*b.hold+12*sin(t*1.52),589],w,1,1427);
      set(vial,bottle[0],bottle[1],bottle[2]+20*retrieve);
      rotate(vial,.12+.178*retrieve,-.14,-.072+.044*cos(1.96*t)+.041*retrieve);
      h.right.place({pose:'vial',basis:vial,at:local(vial,67.207,91.835,51.118),scale:1,
        frame:[[-.37213,-.37851,.8475],[.86989,.17625,.46068]],
        stroke:[-.02891,.012,.0385,-.02556],thumbRoll:[-.00013,.00054,.00031],
        pole:[1190-92*retrieve,1260+17*retrieve,218-21*retrieve],clavicle:.03*retrieve});
      const rim=local(head,0,0,0);
      const velocity=local(head,0,0,1).map((x,j)=>x-rim[j]);
      let bulge=1.6,opening=35.2;
      const flow=[];
      for(const [i,orb] of spheres.entries()){
        const data=orb.userData,n=i%6;
        const start=i>10?b.stream+1.09+(i-11)*.306:(i>=6?8.03:3.29)+.318*n;
        const dt=t-start,span=4.2+(i%4)*.68;
        if(start<0||dt<0||dt>span||data.burst===start||w<.08){orb.visible=false;continue}
        const radius=i%4===0?63:i%4===1?29:i%4===2?44:22;
        const release=.269;
        if(dt<release){
          const t0=dt/release;
          const spread=smooth(0,.92,t0),neck=smooth(.51,1,t0);
          if(1.6+spread*2*radius>=bulge){
            opening=35.2*(1-neck);
            bulge=1.6*(1-spread)+spread*2*radius;
          }
          data.start=start;data.origin=null;orb.visible=false;continue;
        }
        if(!data.origin||data.start!==start){
          data.start=start;data.move=0;
          data.direction=velocity;
          data.origin=rim.map((x,j)=>x+velocity[j]*radius);
        }
        const age=dt-release,u=clamp(age/(span-release));
        const free=smooth(.06,1.36,age),drift=1-exp(-3.15*age);
        const side=data.direction[0]<0?-1:1;
        data.move+=(+(a.active==='soap'+i)-data.move)*(1-exp(-4.63*a.dt));
        const push=(123+13*(i%4))*drift;
        const path=offset(data.origin,
          side*(u*(404+49*cos(i))+.24*u*u*i*73+free*(116+67*cos(i*2.316))+data.move*48)
            +push*data.direction[0]+free*34*sin(i*2.18+age*2.17),
          -u*u*539+free*(112*sin(i*1.46)+34*cos(age*1.6+i))-246*u-21*data.move+push*data.direction[1]*.31,
          push*data.direction[2]+171*u+32*cos(i)*free);
        const rad=radius*(1-smooth(.84,1,u))*smooth(.12,.63,w);
        set(orb,...path);orb.visible=rad>.91;
        const wobble=1+.067*sin(14*age)*exp(-2.16*age)+.013*cos(5*t+i);
        orb.scale.set(rad*wobble,rad/wobble,rad);
        if(orb.visible&&rad>14){
          // The targets are in table units; don't scale their touch slop
          // with the mesh a second time when the bubble grows.
          mark('soap'+i,table,...path,max(59,rad*1.17),max(59,rad*1.17));
          data.p=position(S,path);
          if(rad>47)flow.push(data.p);
        }
      }
      membrane(bulge,opening);
      b.pops=b.pops.filter(x=>t-x.t<1.04);
      S.response.soap={pops:b.pops.map(x=>({p:x.p,age:t-x.t})),flow};
      S.response.waft={p:position(S,rim),force:.57*b.blow*w,dir:b.side>.5?1:-1};
      mark('loop',wand,0,0,3,86,86);mark('loop',wand,0,131,0,59,116);mark('vial',vial,0,78,13,112,131);
    }
    function tap(a,z){
      const b=a.state;
      if(z.startsWith('soap')){
        const orb=spheres[Number(z.slice(4))];
        if(orb?.visible&&orb.userData.p){
          b.pops.push({p:orb.userData.p,t:a.t});orb.userData.burst=orb.userData.start;
          orb.visible=false;
          if(a.t-b.seen>1.1){b.seen=a.t;note(a,'pop')}
        }
      }else if(z==='vial'||z==='loop'){
        // Only one membrane fits on the loop. Queue an extra breath
        // between the scored phrases, leaving time to draw air.
        if(pulse(a,'stream',6.43,6.18)){
          const t=a.t;
          if(t>1.25&&t<4.16)b.stream=4.16;
          if(t>6.01&&t<8.61)b.stream=8.61;
          note(a,'bubbles');
        }
      }else return false;
      return true;
    }
    return {pose,place,tap,enter};
  },[591,966,872,403]);
})();
