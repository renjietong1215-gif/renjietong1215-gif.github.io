// Two slow rituals at the same porcelain service.
(()=>{
  'use strict';
  const {PI,abs,cos,sin,max,min,sqrt,pow,exp}=Math;
  function service(S){
    const {T,ball,mat,flat,tex,mesh,pipe,ring,joint,rotate,set,lathe,ivory,gold,walnut,porcelain,surface}=S;
    const glaze=mat(0xfff4ec,.19,.095);
    const coffee=mat(0x43201a,.22,.04);
    const crema=mat(0x995436,.46);
    const handle=mat(0x67382d,.46,.06);
    const gilt=mat(0xe8ae66,.18,.53);
    for(const material of [gilt,glaze,handle,coffee])material.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 n=normalize(normal);
        vec3 d=reflect(vec3(0.,0.,-1.),n);
        float light=pow(max(0.,dot(d,normalize(vec3(-.61,.22,.95)))),18.);
        float shine=pow(max(0.,dot(d,normalize(vec3(-.49,.11,.98)))),62.);
        float rim=pow(1.-abs(n.z),3.);
        outgoingLight+=vec3(.97,.77,.54)*(.14*light+.48*shine+.113*rim);
        #include <opaque_fragment>
      `);
    };
    // A narrow fired-on band, branching leaves and five-petal camellias.
    const motif=tex(768,360,(c,w,h)=>{
      c.translate(w*.5,h*.5);c.lineCap='round';
      const bloom=(x,y,r,a)=>{
        c.save();c.translate(x,y);c.rotate(a);
        for(let i=0;i<5;i++){
          c.rotate(2*PI/5);const g=c.createLinearGradient(0,-r,0,0);
          g.addColorStop(0,'#fad7cc');g.addColorStop(.5,'#e58d92');g.addColorStop(1,'#b45254');
          c.fillStyle=g;c.strokeStyle='#c8805c';c.lineWidth=1.7;
          c.beginPath();c.moveTo(0,1);
          c.bezierCurveTo(-r*.61,-r*.4,-r*.37,-r*1.24,0,-r*.88);
          c.bezierCurveTo(r*.37,-r*1.24,r*.61,-r*.4,0,1);c.fill();c.stroke();
        }
        c.fillStyle='#f6d279';c.beginPath();c.arc(0,0,9,0,PI*2);c.fill();
        c.restore();
      };
      c.strokeStyle='#ad7038';c.lineWidth=3;
      for(let k=-1;k<=1;k+=2){
        c.save();c.scale(k,1);
        c.beginPath();c.moveTo(12,-12);c.bezierCurveTo(135,124,170,-85,360,-23);c.stroke();
        for(let j=0;j<6;j++){
          const u=j/5,x=69+u*229,y=28-65*u+14*cos(u*PI*1.8);
          c.save();c.translate(x,y);c.rotate(j%2?-1.08:.85);
          c.fillStyle=j%2?'#669b91':'#c69448';
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(17,-21,40,-2);c.quadraticCurveTo(24,10,0,0);c.fill();
          c.restore();
        }
        bloom(170,-13,34,.2);bloom(321,-33,26,.53);
        for(let j=0;j<4;j++){c.fillStyle='#dcac5b';c.beginPath();c.arc(46+70*j,68+sin(j*2)*12,4.5,0,2*PI);c.fill()}
        c.restore();
      }
      bloom(0,-9,69,.23);
    });
    const decal=flat(0xffffff,{map:motif,transparent:true,depthWrite:false,side:T.DoubleSide});
    function china(obj,y,h,radius,radian=1.21){
      const a=surface(obj,'Camellia transfer',58,27,(u,v)=>{
        const a=(u-.5)*radian*2,r=radius(v)+1.23;
        return [r*sin(a),y+v*h,r*cos(a)];
      },decal);a.renderOrder=1;
    }
    function steam(p,x,y,z,scale=1){
      const obj=joint(p,'Aroma',x,y,z);obj.scale.setScalar(scale);
      const material=new T.ShaderMaterial({
        transparent:true,depthWrite:false,side:T.DoubleSide,
        uniforms:{time:{value:0},strength:{value:.78}},
        vertexShader:`varying vec2 v;
          void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 v;
          uniform float time,strength;
          void main(){
            float y=v.y;float x=v.x-.5;float a=0.;
            for(int i=0;i<3;i++){
              float j=float(i)-1.;
              float v=y*7.-time*(1.02+j*.23)+j*2.;
              float centre=j*.157+.07*sin(v)+.048*sin(v*1.59+j*2.1)*y+.06*y;
              float width=.016+.049*y;
              a+=exp(-pow(abs(x-centre)/width,2.))*(.45+.35*sin(y*9.-1.73*time+j*3.));
            }
            gl_FragColor=vec4(1.,.969,.925,clamp(a*strength,0.,.88)*smoothstep(.0,.097,y)*(1.-smoothstep(.13,.92,y)));
          }`
      });
      mesh(obj,'Rising steam',new T.PlaneGeometry(227,213),material,0,-100,0);
      return (time,val=1)=>{material.uniforms.time.value=time;material.uniforms.strength.value=.83*val};
    }
    S.receiver(glaze);S.receiver(handle);
    return {glaze,coffee,crema,handle,gilt,china,steam};
  }
  window.sipScene=(S,parent,hands)=>{
    const {T,joint,head,skull,mesh,ball,lathe,set,rotate,ring,pipe,join,mat,local,clamp,smooth,windowed,mix}=S;
    const {glaze,coffee,crema,handle,gilt,china,steam}=service(S);
    const cup=joint(parent,'Tea-rose cup');
    lathe(cup,'Porcelain',[[.1,145],[58,145],[61,142],[61,136],[70,130],[80,113],[89,86],[95,53],[97,15],[99,2],[98,0],[94,0],[92,14],[88,55],[83,88],[72,112],[55,129],[.01,129]],glaze);
    ring(cup,'Hand-gilt rim',0,0,0,97.3,3.3,gilt);ring(cup,'Fine line',0,9,0,97.6,1,gilt);
    ring(cup,'Foot line',0,138,0,60.2,2.7,gilt);ring(cup,'Gilding',0,124,0,74.6,1.25,gilt);
    china(cup,14,98,v=>97-17.4*v*v);
    pipe(cup,'Loop',[[92,26,0],[135,18,-3],[159,33,0],[153,72,0],[111,103,0],[79,108,0]],8.4,glaze);
    pipe(cup,'Gold handle edge',[[93,22,6],[131,14,4],[160,32,5],[156,74,7],[115,106,6],[81,110,5]],2.45,gilt);
    const liquid=joint(cup,'Coffee surface',0,17,0);
    ball(liquid,'Light roast',0,0,0,92,4.9,92,coffee);
    ring(liquid,'Foam',0,-1,0,88.1,3.4,crema);
    for(let i=0;i<27;i++){
      const a=i*2.24,r=78+6*sin(i*4.6);
      const q=1.6+1.19*cos(i*1.3);
      ball(liquid,'Foam fleck',r*cos(a),-2.3,r*sin(a),q,1.1,q,crema);
    }
    const aroma=steam(parent,0,0,0);
    // The liquid and steam stay vertical in gravity, independently of the cup.
    const vapour=parent.getObjectByName('Aroma');
    function pose(a){
      const {t,state:m}=a;
      const extra=t-(m.second??-50);
      const lift=max(windowed(t,1.52,3.89,5.54,7.93),windowed(extra,0,1.51,2.79,4.36));
      const sip=max(windowed(t,3.78,4.73,5.48,6.14),windowed(extra,1.53,2.31,2.71,3.16));
      const enjoy=max(windowed(t,5.58,6.67,7.53,8.68),windowed(extra,2.82,3.53,4.03,4.9));
      m.lift=lift;m.sip=sip;m.enjoy=enjoy;
      const another=windowed(extra,0,.72,2.96,3.38);
      const windowLook=max(windowed(t,6.24,7.36,8.93,10.03)*(1-another),windowed(extra,3.26,4.07,4.87,5.46))*(1-sip);
      const eyes=max(windowed(t,6.09,6.48,8.96,9.24)*(1-another),windowed(extra,3.21,3.62,4.72,5.18));
      const warm=windowed(t,2.32,2.86,3.04,3.7);
      const swallow=max(windowed(t,5.47,5.83,5.97,6.48),windowed(extra,2.68,2.86,3.16,3.41));
      const release=max(windowed(t,6.19,6.91,7.34,8.46),windowed(extra,3.14,3.7,4.08,4.83));
      const aftertaste=windowed(t,7.47,7.98,8.56,9.32)*(1-another);
      return {down:.89*(1-windowLook),look:.29-.22*lift-.94*windowLook,
        focus:(.86-.23*lift)*(1-eyes),gazeY:.92-.95*eyes-.18*aftertaste,gazeX:.38-.28*lift-1.23*eyes+.23*aftertaste,
        torso:.027-.064*windowLook,shift:11-15*windowLook,
        lean:.041+.045*lift-.016*release+.012*warm,neck:.123*(1-lift)*(1-windowLook)+.021*lift-.046*sip+.022*swallow-.021*release,
        tilt:-.074+.036*enjoy-.022*aftertaste,spine:.01*release,
        close:max(windowed(t,3.66,3.99,5.89,6.51),windowed(extra,1.43,1.89,2.99,3.61)),
        blink:max(S.blink(t,1.94,.94),S.blink(t,9.07,1.06)*(1-another)),
        smile:.071*(1-lift)+.25*release+.28*aftertaste+.34*windowed(extra,3.74,4.12,4.68,5.35),
        purse:.68*lift+.31*warm+.14*swallow,asym:.27*release-.24*warm,brow:.13*enjoy-.26*warm};
    }
    function place(a,mark){
      const {t,state:{lift,sip,enjoy}}=a;
      const lip=local(head,694,450,skull(694,450)+4,parent);
      const theta=.066*(1-lift)-.027*lift-.214*sip;
      const x=mix(739+6*sin(1.21*t),lip[0]+1.5,lift);
      const y=mix(814+5*sin(t*1.57)-19*enjoy,lip[1]+97*sin(theta)+3,lift);
      const z=mix(598,lip[2]+99*cos(theta),lift);
      // Carry the service by its loop. A second hand supports the foot.
      // Turn the cup and both grips together while lifting it off the table.
      const fromTable=smooth(0,.424,1-a.w);
      set(cup,x-92*fromTable,y,z+67*fromTable);
      rotate(cup,theta,-.085*(1-lift),.025*cos(t*1.17)*(1-lift));
      if(fromTable>0){
        const axis=S.P(.198,-.277,-.085);
        cup.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis.clone().normalize(),axis.length()*fromTable));
      }
      liquid.quaternion.copy(cup.quaternion).invert();
      liquid.position.y=-27-4.3*sip;
      set(vapour,x-92*fromTable,y-2,z+22+67*fromTable);aroma(t,.92-.83*lift);
      hands.left.place({pose:'cradle',to:'footLow',curl:smooth(.014,.259,1-a.w),basis:cup,at:local(cup,-46.539,177.37,80.894),scale:.951,
        frame:[[.89023,-.4328,.14202],[-.01574,.28237,.95918]],
        stroke:[-.02139,-.10799,.07437,-.05527],thumbRoll:[-.03438,.10809,.06333],
        pole:[222-24*lift-31*fromTable,1250,226+35*fromTable],clavicle:-.165*fromTable});
      hands.right.place({pose:'cup',to:'loopLow',curl:smooth(.027,.322,1-a.w),basis:cup,at:local(cup,185.021,44.551,46.575),scale:.951,
        frame:[[-.83922,-.25443,.48061],[.52862,-.17433,.83076]],
        stroke:[-.08722,-.01068,.1,-.06032],thumbRoll:[.01854,-.02018,.09967],
        // Let the near shoulder settle back as the cup reaches the lips.
        pole:[1110+147*lift-51*fromTable,1243,230-45*lift+27*sip-49*fromTable],
        clavicle:.18*fromTable+.229*lift*(1-fromTable)});
      mark('cup',cup,0,53,80,167,110);mark('steam',cup,0,-75,0,94,83);
    }
    function tap(a,z){
      if(z!=='cup'&&z!=='steam')return false;
      if(!a.lowering&&a.t>6.9&&a.t-(a.state.second??-50)>4.71){a.state.second=a.t;a.length=max(a.length,a.t+6)}
      a.emit('sip',{zone:z});return true;
    }
    return {pose,place,tap};
  };
  window.brewScene=(S,parent,hands)=>{
    const {T,head,joint,mesh,ball,lathe,set,rotate,ring,pipe,join,mat,flat,local,clamp,smooth,windowed,mix,tex,surface}=S;
    const {glaze,coffee,crema,handle,gilt,china,steam}=service(S);
    const kettle=joint(parent,'Gooseneck kettle');
    lathe(kettle,'Ivory enamel',[[.01,101],[94,101],[106,99],[113,93],[114,79],[110,51],[101,5],[84,-58],[77,-81],[76,-91],[64,-94],[.1,-94]],glaze);
    ring(kettle,'Base',0,97,0,106,5,gilt);ring(kettle,'Base thread',0,85,0,114,1.95,gilt);
    ring(kettle,'Lid lip',0,-90,0,76.3,4,gilt);
    lathe(kettle,'Dome',[[.1,-93],[73,-93],[73,-97],[59,-104],[27,-109],[.1,-110]],glaze);
    ball(kettle,'Finial',0,-125,0,23,15,23,handle);ring(kettle,'Finial trim',0,-115,0,12,4,gilt);
    china(kettle,-53,119,v=>85+35*v-8*v*v);
    const spout=[[96,56,30],[144,63,35],[178,44,36],[200,1,35],[219,-56,33],[245,-83,30],[264,-87,24],[278,-84,20]];
    pipe(kettle,'Gooseneck',spout,12,gilt,66,17);
    const tip=joint(kettle,'Spout tip',278,-84,20);
    const lip=ring(tip,'Lip',0,0,0,11.4,2.8,gilt);lip.rotation.z=1.24;
    ball(tip,'Opening',.6,.26,0,5,9,8,coffee);
    pipe(kettle,'Handle trim',[[-67,-56,0],[-148,-71,0],[-172,-60,0],[-183,-29,0],[-177,52,0],[-137,77,0],[-98,64,0]],8,gilt);
    pipe(kettle,'Walnut handle',[[-145,-69,0],[-170,-63,0],[-180,-29,0],[-178,53,0],[-149,76,0]],17,handle);
    for(const [x,y,z,angle] of [[-145,-69,0,-.15],[-149,76,0,-.58]]){
      const cap=ball(kettle,'Walnut end',x,y,z,9,17,17,handle);
      cap.rotation.z=angle;
      const band=ring(kettle,'Handle ferrule',x,y,z,16.5,2.1,gilt);
      band.rotation.set(0,PI/2,angle,'ZYX');
    }
    const setDown=joint(parent,'Porcelain dripper and carafe',690,824,602);
    const pour=joint(setDown,'Fluted cone');pour.rotation.x=.249;
    const glass=mat(0xffece0,.18,.03,{transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false});
    glass.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 n=normalize(normal);
        float rim=pow(1.-abs(n.z),2.1);
        float flare=pow(max(0.,dot(n,normalize(vec3(-.72,.24,.65)))),22.);
        float glint=pow(max(0.,dot(n,normalize(vec3(.85,.07,.486)))),53.);
        diffuseColor.a+=.63*rim+.44*flare+.37*glint;
        outgoingLight+=1.17*rim+.85*flare+.41*glint;
        #include <opaque_fragment>
      `);
    };
    lathe(setDown,'Glass server',[[.1,306],[106,306],[119,297],[122,285],[112,255],[92,219],[76,177],[75,158],[91,151],[91,141],[81,135]],glass);
    const sill=ring(setDown,'Glass base',0,301,0,113,4,glaze);sill.rotation.x=PI/2+.083;
    const drink=joint(setDown,'Fresh coffee',0,298,0);
    lathe(drink,'Filtered coffee',[[.1,1],[99,1],[110,-2],[114,-13],[103,-51],[83,-91],[.1,-92]],coffee);
    const meniscus=ring(drink,'Meniscus',0,-92,0,82,3,crema);meniscus.rotation.x=PI/2+.18;
    const top=ball(drink,'Reflection on coffee',0,-92,0,82,4,83,crema);top.rotation.x=.18;
    ring(setDown,'Waist',0,162,0,78,9,handle);ring(setDown,'Waist trim',0,170,0,79,2.7,gilt);
    pipe(setDown,'Glass loop',[[77,166,1],[154,162,2],[175,172,0],[177,206,0],[160,243,0],[113,262,0]],9,glaze);
    pipe(setDown,'Inlay',[[78,163,8],[154,160,8],[178,172,8],[178,208,8],[161,246,8],[110,264,8]],2,gilt);
    lathe(pour,'Dripper',[[.1,157],[86,157],[99,151],[96,142],[48,141],[45,125],[130,0],[125,-5],[.1,126]],glaze);
    surface(pour,'Porcelain pleating',154,18,(s,t)=>{
      const a=2*PI*s,r=130-86*t+2.4*sin(26*a)*sin(t*PI)+1.65;
      return [r*sin(a),t*125,r*cos(a)];
    },glaze);
    ring(pour,'Porcelain lip',0,0,0,131,4.2,gilt);
    ring(pour,'Base edge',0,148,0,99,2.4,gilt);
    const paper=mat(0xfff0d7,.94,0,{side:T.DoubleSide});
    surface(pour,'Paper filter',156,8,(s,t)=>{
      const a=2*PI*s,r=132-31*t+(1-t)*1.6*sin(48*a);
      return [r*sin(a),-17+47*t+3.6*sin(3*a)*(1-t),r*cos(a)];
    },paper);
    const vapour=steam(parent,675,817,637,.94);
    const V=T.Vector3;
    function cues(t,check){
      const inspection=t-(check??-50);
      const peek=max(windowed(t,4.16,5.78,7.31,8.99),windowed(inspection,.12,1.47,2.57,3.93));
      const first=windowed(t,1.47,2.22,3.52,4.07);
      const slow=windowed(t,8.67,9.56,13.68,14.68);
      const resume=windowed(inspection,3.83,4.57,6.95,7.8);
      const pour=max(first,slow,resume)*(1-smooth(.02,.43,peek));
      const circle=2.71*t+.22*sin(t*2.03)+.44*sin(.93*t)-.18*first;
      return {inspection,peek,first,slow,pour,circle};
    }
    function course(t,{peek,pour,first,circle},held){
      const q=pour*held,phi=-.038-q*(.342+.019*cos(circle))+.063*peek;
      const radius=mix(30,14,first);
      // Aim slightly upstream. The water leaves the gooseneck with
      // forward momentum and travels for a fraction of the circle.
      const endX=669+q*radius*sin(circle),endY=686+6*sin(1.65*t);
      const x=mix(366-19*peek,endX-278*cos(phi)+84*sin(phi),q);
      const y=mix(762-13*sin(t*1.44)+23*peek,endY+278*sin(phi)+84*cos(phi),q);
      return {q,phi,x,y,depth:602+q*radius*cos(circle)};
    }
    const clock={value:0},wetness={value:0},pool={value:new V()},eddies={value:Array.from({length:6},()=>new V())};
    const flecks=tex(512,512,(c,w,H)=>{
      let seed=10384;
      const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
      c.fillStyle='#915641';c.fillRect(0,0,w,H);
      for(let j=0;j<13800;j++){
        const x=w*rnd(),y=H*rnd(),r=.7+rnd()*3.6;
        c.fillStyle=['#381814ba','#fcd399ba','#a34722ab','#411a1ab4','#ffc27eae'][j%5];
        c.beginPath();c.ellipse(x,y,r,r*.63,5*rnd(),0,2*PI);c.fill();
      }
    });
    const grounds=new T.ShaderMaterial({
      uniforms:{clock,wetness,pool,eddies,flecks:{value:flecks}},side:T.DoubleSide,
      vertexShader:`
        varying vec2 bed;
        void main(){
          bed=position.xz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 bed;
        uniform sampler2D flecks;
        uniform float clock,wetness;
        uniform vec3 pool,eddies[6];
        void main(){
          float grain=texture2D(flecks,.5+bed/239.).r;
          float r=length(bed);
          vec2 p=bed-pool.xy;
          float salt=sin(.17*bed.x+sin(.083*bed.y+clock*.8))*3.4+cos(.23*bed.y+.13*bed.x)*2.6;
          float border=77.*wetness+.72*salt+11.*grain;
          float bloom=1.-smoothstep(border-32.,border+9.,r);
          vec3 grounds=mix(vec3(.073,.024,.017),vec3(.126,.043,.024),grain);
          float foam=0.;
          for(int j=0;j<6;j++){
            vec3 e=eddies[j];
            float len=length(bed-e.xy);
            foam=max(foam,e.z*(1.-smoothstep(4.,45.,len+salt*.6)));
          }
          vec3 caramel=mix(vec3(.24,.064,.023),vec3(.73,.324,.111),foam*.65+grain*.57);
          vec3 liquid=mix(grounds*(1.-.42*wetness),caramel,max(foam*.81,bloom*.88));
          float rim=length(p);
          liquid*=1.-.59*(1.-smoothstep(1.,11.,rim))*pool.z;
          for(int j=0;j<2;j++){
            float age=fract(clock*3.07+.5*float(j));
            float line=abs(length(p*vec2(1.,.95))-age*40.+1.24*sin(bed.y*.19));
            liquid+=vec3(.39,.247,.133)*(1.-smoothstep(.5,2.8,line))*(1.-age)*pool.z;
          }
          float glint=.61*pow(max(0.,sin(bed.x*.88+sin(.74*bed.y+clock)*.94)),8.)*foam*grain;
          liquid+=glint*vec3(1.,.74,.42);
          liquid*=1.-.68*smoothstep(103.,120.,r);
          gl_FragColor=vec4(liquid,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const bed=surface(pour,'Coffee bed',96,16,(s,t)=>{
      const a=2*PI*s;
      return [119*t*cos(a),-4+8*t*t,119*t*sin(a)];
    },grounds);
    const cream=mat(0xf8c18b,.43),honey=mat(0xb76533,.42);
    const foamGroup=joint(pour,'Bloom');
    const foam=Array.from({length:45},(_,i)=>ball(foamGroup,'Pinhead of crema',0,0,0,1,1,1,i%5?honey:cream));
    const jet=new T.ShaderMaterial({
      uniforms:{clock},side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 thread;
        void main(){
          thread=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float clock;
        varying vec2 thread;
        void main(){
          float t=thread.y*17.+clock*15.;
          float x=thread.x*6.2831853+.14*sin(t)+.11*sin(t*.48);
          float edge=pow(abs(cos(x)),5.);
          float light=pow(max(0.,sin(x-.42)),8.)*(.76+.25*sin(t));
          vec3 color=mix(vec3(.41,.55,.64),vec3(1.,.847,.629),edge);
          color+=vec3(.76,.85,.947)*light;
          gl_FragColor=vec4(color,.41+.29*edge+.36*light);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const ringCount=38,cols=12;
    const stream=surface(parent,'Stream',cols,ringCount,(u,v)=>[u,v,0],jet);
    stream.frustumCulled=false;stream.renderOrder=4;
    const beads=Array.from({length:7},()=>ball(parent,'Rill',0,0,0,1,1,1,
      mat(0xfff4db,.17,.08,{transparent:true,opacity:.82})));
    const dip=new V(),landing=new V(),spin=new T.Euler(),inv=new T.Matrix4();
    const arc=Array.from({length:ringCount+1},()=>new V());
    const radii=new Float32Array(ringCount+1);
    function drop(t,check,held,dt,p){
      const u=t-dt;
      const {q,x,y,depth,phi}=course(u,cues(u,check),held);
      const flow=smooth(.597,.923,q);
      p.set(279,83.5,20).applyEuler(spin.set(.086,-.05*q,phi,'ZYX'));
      p.x+=x+dt*(94+79*flow);
      p.y-=y+dt*(108+54*flow)+4340*dt*dt;
      p.z+=depth-dt*22;
      return flow;
    }
    function falls(t,check,w){
      const supply=smooth(.84,1,w),wet=smooth(2.053,3.91,t);
      clock.value=t;wetness.value=wet;
      stream.visible=false;
      // Work in the tilted dripper's frame for the landing point.
      // Solve for intersection with the actual ground surface, then
      // render particles emitted at progressively earlier instants.
      pour.updateWorldMatrix(true,false);
      inv.copy(pour.matrixWorld).invert().multiply(parent.matrixWorld);
      function intercept(s,dst){
        let low=0,high=.265;
        for(let j=0;j<11;j++){
          const mid=(low+high)*.5;
          drop(s,check,supply,mid,dip);
          landing.copy(dip).applyMatrix4(inv);
          const height=4-8*(landing.x**2+landing.z**2)/14161;
          if(landing.y>height)low=mid;
          else high=mid;
        }
        const force=drop(s,check,supply,high,dip);
        landing.copy(dip).applyMatrix4(inv);
        const r=sqrt(landing.x**2+landing.z**2);
        dst.set(landing.x,landing.z,force*(1-smooth(97,112,r)));
        return high;
      }
      const hit=pool.value;
      const time=intercept(t,hit);
      const pos=stream.geometry.attributes.position;
      const high=supply>.02&&t>1.56;
      for(let j=0;j<=ringCount&&high;j++){
        const age=(time+.001)*j/ringCount;
        const f=drop(t,check,supply,age,arc[j]);
        const width=7.14*sqrt(f)*pow(1+age*39,-.327);
        radii[j]=width*(.97+.068*sin((t-age)*43)+.035*sin(t*9-j*.38));
        if(f>.002)stream.visible=true;
      }
      if(stream.visible){
        for(let j=0;j<=ringCount;j++){
          const p=arc[j],v=arc[min(j+1,ringCount)],u=arc[max(j-1,0)];
          const ax=Math.atan2(v.x-u.x,u.y-v.y);
          for(let k=0;k<=cols;k++){
            const a=k*2*PI/cols,r=radii[j];
            pos.setXYZ(j*(cols+1)+k,p.x+r*cos(ax)*cos(a),p.y+r*sin(ax)*cos(a),p.z+r*sin(a));
          }
        }
        pos.needsUpdate=true;
      }
      const surfaceHit=dip.clone();
      for(const [i,e] of eddies.value.entries()){
        if(i)intercept(t-.117*i,e);
        else e.copy(hit);
        e.z*=1.-.115*i;
      }
      foamGroup.visible=wet>.006||hit.z>.01;
      if(foamGroup.visible)for(const [i,o] of foam.entries()){
        const e=eddies.value[i%6];
        const a=2.4*i+.12*sin(1.62*t+i),r=(18+58*sqrt(i/45))*(1-.71*e.z);
        const x=r*cos(a)+e.x*e.z,z=r*sin(a)+e.y*e.z;
        const size=(.7+.32*cos(i*5.56)+.135*sin(4.5*t+i*.51))*(2.5*wet+1.9*e.z);
        const h=4-8*(x*x+z*z)/14161;
        set(o,x,-h,z);o.scale.set(size,size*.51,size*.9);
      }
      for(const [i,o]of beads.entries()){
        const step=(t*5.4+i*.714)%1;
        o.visible=hit.z>.39&&step<.5;
        if(!o.visible)continue;
        const r=step*31,f=i*2.4+t*.55;
        set(o,surfaceHit.x+r*cos(f),-surfaceHit.y-9.6*sin(2*PI*step),surfaceHit.z+r*sin(f));
        o.scale.setScalar((1.67+.63*cos(i))*hit.z*(1.-step));
      }
      return wet;
    }
    const oak=tex(1024,128,(c,w,h)=>{
      c.fillStyle='#bd815f';c.fillRect(0,0,w,h);
      for(let i=0;i<190;i++){
        c.strokeStyle=i%3?'#fff1c725':'#81443128';c.lineWidth=.4+(i%4)*.32;
        c.beginPath();c.moveTo(0,i);c.bezierCurveTo(160,i-17,420+20*sin(i),i+13,w,i-3);c.stroke();
      }
      let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fff1cae6');g.addColorStop(1,'#fff1ca1a');
      c.fillStyle=g;c.fillRect(0,0,w,h);
    });
    const counter=mesh(parent,'Oak counter',new T.PlaneGeometry(2210,148),flat(0xffffff,{map:oak,transparent:true}),650,1209,760);
    const shadowMap=tex(256,128,(c,w,h)=>{
      c.scale(1,.5);const g=c.createRadialGradient(128,128,8,128,128,124);
      g.addColorStop(0,'#62311acf');g.addColorStop(.6,'#62311a84');g.addColorStop(1,'#62402700');c.fillStyle=g;c.fillRect(0,0,w,w);
    });
    const shadow=mesh(parent,'Contact shadow',new T.PlaneGeometry(354,57),flat(0xffffff,{map:shadowMap,transparent:true,depthWrite:false}),710,1136,767);
    function pose(a){
      const {state:m,t}=a;
      const {inspection,peek,first,slow,pour,circle}=cues(t,m.check);
      m.peek=peek;m.pour=pour;m.first=first;m.circle=circle;
      const inspect=max(windowed(t,5.85,6.16,6.67,7.19),windowed(inspection,1.47,1.89,2.31,2.73));
      // Check the tip, then the bloom. Hesitate over the bubbles and
      // straighten very slightly before starting the longer pour.
      const tip=max(windowed(t,1.02,1.28,1.73,1.94),windowed(t,8.35,8.58,9.24,9.61),
        windowed(t,13.19,13.46,13.87,14.13))*(1-peek);
      const closer=max(windowed(t,4.9,5.71,6.09,6.35),windowed(inspection,.86,1.22,1.73,1.92));
      const relief=max(windowed(t,6.86,7.66,8.11,9.36),windowed(inspection,2.29,3,3.33,4.1));
      const finished=smooth(13.88,14.86,t)*(1-peek);
      return {down:.99,focus:.948-.125*tip,gazeY:.973-.21*tip-.08*closer,look:-.12-.17*pour+.21*peek-.24*tip,
        gazeX:.041-.09*pour+.071*sin(circle-.22)*pour+.085*peek-.43*tip+.193*closer-.165*inspect,
        torso:-.034+.048*peek,shift:-16+29*peek+7*closer,
        lean:.035+.204*peek+.022*pour+.013*closer-.008*inspect,spine:.023-.034*peek,
        neck:.168-.063*peek+.017*pour+.021*inspect-.018*tip,tilt:-.059-.046*peek-.033*closer+.029*relief,
        blink:max(S.blink(t,3.98,.96),S.blink(t,8.28,1.12),S.blink(t,12.06),S.blink(t,14.58,.96)),
        brow:.16*peek-.15*pour+.38*closer-.28*inspect+.29*relief,narrow:.77*inspect,
        purse:.27*inspect,asym:-.37*closer+.36*relief,smile:.32*relief+.069*slow+.31*finished};
    }
    function place(a,mark){
      const {t,w,state:m}=a;
      const {q,phi,x,y,depth}=course(t,m,smooth(.84,1,w));
      const off=1-w;
      const carry=smooth(0,.68,off),tray=smooth(0,.49,off);
      // The glass rests on the wood throughout the approach and retreat.
      const slide=90*off;
      counter.material.opacity=smooth(0,.26,w);
      shadow.material.opacity=counter.material.opacity;
      set(setDown,690+slide,824+415*off,602+65*tray);
      set(counter,650,1205+415*off,760+65*tray);
      set(shadow,710+slide,1132+415*off,767+65*tray);
      set(kettle,x-29*off+22*carry,y+575*off,depth+26*carry);
      rotate(kettle,.086+.281*carry,-.05*q-.091*carry,phi+.142*carry);
      const wet=falls(t,m.check,w);
      drink.scale.y=.32+wet*.226+.54*smooth(9.1,14.7,t);
      drink.scale.x=drink.scale.z=1.018-.038*drink.scale.y;
      vapour(t,wet*(.78+.19*q)*smooth(.92,1,w));
      // With weight on the handle, pouring comes from the forearm. The
      // free elbow follows the lightly supported glass, close to her side.
      hands.left.place({pose:'kettle',basis:kettle,at:local(kettle,-190.98,20.811,46.034),scale:.955,
        frame:[[.72247,-.38909,.57153],[-.51111,.25613,.82047]],
        stroke:[-.0209,-.04802,.04669,-.06748],thumbRoll:[.00407,.00382,.01934],
        pole:[181-29*q+53*carry,1246+6*carry,238-49*q+8*carry],clavicle:.033*carry});
      hands.right.place({pose:'carafe',basis:setDown,at:local(setDown,214.71,219.335,22.209),scale:.955,
        frame:[[-.50978,.02968,.85979],[.85906,-.03614,.51059]],
        stroke:[.01077,.1479,-.09723,-.01964],thumbRoll:[-.02893,.03591,.02414],
        pole:[1057-8*tray,1291,194],clavicle:.021*tray});
      mark('pot',kettle,0,0,30,166,127);
      mark('filter',pour,0,32,0,156,101);
      mark('server',setDown,0,226,0,147,97);
    }
    function tap(a,z){
      if(!['pot','filter','server'].includes(z))return false;
      if(!a.lowering&&z==='filter'&&a.t-(a.state.check??-50)>4.09&&!(a.t>4&&a.t<7.3)){
        a.state.check=a.t;a.length=max(a.length,a.t+9.18);
      }
      a.emit('brew',{zone:z});return true;
    }
    return {pose,place,tap};
  };
})();
