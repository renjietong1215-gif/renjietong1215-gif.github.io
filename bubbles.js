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
    const hoop=ring(wand,'Brass loop',0,0,0,41,3.6,gold);
    rotate(hoop,0,0,0);
    rotate(ring(wand,'Liquid on the rim',0,0,0,36.7,1.47,flat(0x86e6ee,{transparent:true,opacity:.94})),0,0,0);
    for(let i=0;i<16;i++){
      const a=2*PI*i/16;
      ball(wand,'Wire twist',cos(a)*41,sin(a)*41,0,4.7,4.7,4,i%2?gold:honey);
    }
    pipe(wand,'Stick',[[0,42,0],[0,138,0],[0,256,0]],4.9,gold,8,8);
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
      part.scale.x*=.833;part.scale.z*=.833;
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
      const inhale=win(t,2.25,2.93,3.18,3.62)+win(t,6.98,7.65,7.87,8.23);
      const blow=win(t,3.02,3.39,4.69,5.54)+win(t,7.73,8.29,9.53,10.56);
      b.hold=win(t,1.34,2.9,5.14,6.44)+win(t,6.84,7.87,10.14,11.78);
      b.blow=blow;
      const joy=win(u,.06,.43,.71,1.31);
      const left=win(t,4.31,5.47,6.56,7.68),right=win(t,9.59,10.83,14.11,15.91);
      const watch=left+right;
      const gaze=right*.81-left*.87;
      const meet=win(t,6.61,7.68,10.05,11.76);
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
      const near=face(S,664+41*b.side,455,128);
      set(wand,...lift(mix3([497+14*sin(t*1.42),667+21*sin(t),592],near,b.hold),w,-1,1331));
      // Lower the wrist and pitch the whole wand as she takes it up.
      // The shaft always rests between the same finger pads.
      rotate(wand,.216-.676*b.hold+.25*(1-w),.11-.24*b.side,-.6-.12*b.hold+.056*sin(t*1.56));
      // Both hands use the same metacarpal width and wrist circumference.
      // One precision pinch along the stick, one cylindrical grip on glass.
      h.left.place({pose:'stemPin',at:local(wand,6.05,263.54,59.76),basis:wand,scale:1,
        frame:[[-.177,-.921,.347],[-.376,.389,.841]],
        pole:[221,1267,257],freedom:1-smooth(.65,1,w)});
      const bottle=lift([812+17*cos(1.13*t),729+22*b.hold+12*sin(t*1.52),589],w,1,1427);
      set(vial,...bottle);rotate(vial,.12,-.14,-.072+.044*cos(1.96*t));
      h.right.place({at:local(vial,67.33,83.3,52.18),pose:'vial',scale:1,
        basis:vial,frame:[[-.39745,-.35364,.84674],[.88592,.0926,.45452]],
        pole:[1190,1260,218],freedom:1-w});
      const rim=local(wand,0,0,8);
      const flow=[];
      for(const [i,orb] of spheres.entries()){
        const data=orb.userData,n=i%6;
        const start=i>10?b.stream+.12+(i-11)*.22:(i>=6?8.03:3.29)+.294*n;
        const dt=t-start,span=4.2+(i%4)*.68;
        if(start<0||dt<0||dt>span||data.burst===start||w<.08){orb.visible=false;continue}
        const left=i<6||i===13?1:-1;
        const u=clamp(dt/span),free=smooth(.3,1.38,dt);
        const grow=smooth(0,.49,dt);
        if(data.start!==start||dt<.47){data.start=start;data.origin=rim;data.move=0}
        data.move+=(+(a.active==='soap'+i)-data.move)*(1-exp(-4.63*a.dt));
        let path=offset(data.origin,
          -left*(u*(427+49*cos(i))+.26*u*u*i*78+free*(117+81*cos(i*2.316))+data.move*48)+free*48*sin(i*2.18+dt*2.17),
          -u*u*564+free*(144*sin(i*1.46)+37*cos(dt*1.6+i))-156*u-21*data.move,83*grow+211*u+37*cos(i));
        const rad=(i%4===0?75:i%4===1?36:i%4===2?53:22)*grow*(1-smooth(.84,1,u))*smooth(.12,.63,w);
        set(orb,...path);orb.visible=rad>.91;
        const wobble=1+.074*sin(13*dt)*exp(-1.46*dt)+.012*cos(5*t+i);
        orb.scale.set(rad*wobble,rad/wobble,rad);
        if(orb.visible&&rad>14){
          // The targets are in table units; don't scale their touch slop
          // with the mesh a second time when the bubble grows.
          mark('soap'+i,table,...path,max(59,rad*1.17),max(59,rad*1.17));
          data.p=position(S,path);
          if(rad>47)flow.push(data.p);
        }
      }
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
        if(pulse(a,'stream',3.63,5.51))note(a,'bubbles');
      }else return false;
      return true;
    }
    return {pose,place,tap,enter};
  },[591,966,872,403]);
})();
