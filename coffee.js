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
      const windowLook=max(windowed(t,6.09,7.21,8.93,10.03),windowed(extra,3.15,3.88,4.77,5.46))*(1-sip);
      return {down:.89*(1-windowLook),look:.29-.22*lift-.94*windowLook,
        focus:(.86-.23*lift)*(1-windowLook),gazeY:.92-.89*windowLook,gazeX:.38-.28*lift-1.23*windowLook,
        torso:.027-.064*windowLook,shift:11-15*windowLook,
        lean:.041+.045*lift,neck:.123*(1-lift)*(1-windowLook)+.021*lift-.046*sip,tilt:-.074+.018*enjoy,
        close:max(windowed(t,3.56,4.12,5.86,6.67),windowed(extra,1.43,1.93,2.99,3.61)),
        smile:.085*(1-lift)+.22*enjoy,brow:.11*enjoy};
    }
    function place(a,mark){
      const {t,state:{lift,sip,enjoy},w}=a;
      const lip=local(head,694,450,skull(694,450)+4,parent);
      const theta=.066*(1-lift)-.027*lift-.214*sip;
      const x=mix(739+6*sin(1.21*t),lip[0]+1.5,lift);
      const y=mix(814+5*sin(t*1.57)-19*enjoy,lip[1]+97*sin(theta)+3,lift);
      const z=mix(598,lip[2]+99*cos(theta),lift);
      set(cup,x,y,z);rotate(cup,theta,-.085*(1-lift),.025*cos(t*1.17)*(1-lift));
      liquid.rotation.x=-theta;liquid.position.y=-max(13+5*sip,93*abs(sin(theta))+2);
      set(vapour,x,y-2,z+22);aroma(t,.92-.83*lift);
      const down=440*(1-w);
      hands.left.place({pose:'cradle',at:local(cup,-63,112,93),rot:[.028,-.15,-.23],scale:.82,elbow:[337,1273+down,131]});
      hands.right.place({pose:'handle',at:local(cup,155,80,38),rot:[.013,.127,-.29],scale:.79,elbow:[1015,1260+down,160]});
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
    const grounds=mat(0x613223,.91),lights=mat(0xc4844f,.54);
    const bed=ball(pour,'Coffee bed',0,3,0,119,6,118,grounds);
    const bloom=joint(pour,'Bloom',0,-4,0);
    ball(bloom,'Bubbles',0,0,0,76,5,74,crema);
    for(let i=0;i<33;i++){
      const a=i*2.4,r=12+68*sqrt(i/33),s=2.35+1.76*cos(i*2.33);
      ball(bloom,'Bubble',r*cos(a),-5,r*sin(a),s,1.44,s,i%2===0?grounds:lights);
    }
    const ripple=ring(pour,'Gold ripple',0,-11,0,21,1.9,lights);
    const vapour=steam(parent,675,817,637,.94);
    const water=mat(0xb6deeb,.14,.09,{transparent:true,opacity:.79,depthWrite:false});
    const thread=flat(0xfffbef,{transparent:true,opacity:.8,depthWrite:false});
    const stream=mesh(parent,'Stream',new T.CylinderGeometry(4.84,3.6,1,11),water);
    const reflection=mesh(parent,'Flow glint',new T.CylinderGeometry(1.67,1.12,1,8),thread);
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
      const inspection=t-(m.check??-50);
      const peek=max(windowed(t,4.16,5.78,7.31,8.99),windowed(inspection,.12,1.47,2.57,3.93));
      const first=windowed(t,1.47,2.22,3.52,4.07);
      const slow=windowed(t,8.67,9.56,13.68,14.68);
      const resume=windowed(inspection,3.83,4.57,6.95,7.8);
      const pour=max(first,slow,resume)*(1-smooth(.02,.43,peek));
      const circle=2.83*t+.23*sin(t*2.8);
      m.peek=peek;m.pour=pour;m.first=first;m.circle=circle;
      const inspect=windowed(t,5.85,6.16,6.67,7.19);
      // Hold her gaze on the stream. She leans closer while the bed blooms.
      return {down:.99,focus:.966,gazeY:.986,look:-.12-.17*pour+.21*peek,
        gazeX:.041-.09*pour+.133*sin(circle)*pour+.085*peek,torso:-.034+.048*peek,shift:-16+29*peek,
        lean:.035+.209*peek+.022*pour,spine:.023-.034*peek,
        neck:.168-.063*peek+.017*pour,tilt:-.059-.046*peek,
        brow:.21*peek-.12*pour,narrow:.81*inspect,smile:.086*smooth(7.67,9.22,t)+.103*smooth(13.9,14.7,t)};
    }
    function place(a,mark){
      const {t,w,state:m}=a;
      const {peek,pour:flow,first,circle}=m;
      // The counter stays fixed. She slides the server in from her left
      // and lifts the kettle separately, behind the edge of the counter.
      const q=flow*smooth(.84,1,w);
      const off=1-w;
      const slide=1170*off**1.32;
      counter.material.opacity=smooth(0,.26,w);
      shadow.material.opacity=counter.material.opacity;
      setDown.position.x=690+slide;shadow.position.x=710+slide;
      const phi=-.038-q*(.342+.019*cos(circle))+.063*peek;
      const radius=mix(28,13,first);
      const endX=684+q*radius*sin(circle),endY=667+5*sin(1.65*t);
      const x=mix(366-19*peek,endX-278*cos(phi)+84*sin(phi),q);
      const y=mix(762-13*sin(t*1.44)+23*peek,endY+278*sin(phi)+84*cos(phi),q);
      const depth=622+q*radius*cos(circle);
      set(kettle,x-171*off,y+553*off,depth);rotate(kettle,.086,-.05*q,phi);
      const from=local(tip,3,1,0,parent);
      const strength=smooth(.57,.89,q);
      const contact=[from[0]+5,816,from[2]+2];
      const edge=contact.map((v,i)=>mix(from[i],v,smooth(.53,.87,q)));
      join(stream,edge,from);join(reflection,[edge[0]-1.72,edge[1],edge[2]+4],[from[0]-2,from[1],from[2]+4.4]);
      stream.visible=reflection.visible=strength>.04;
      stream.scale.x=stream.scale.z=.29+.71*strength;
      water.opacity=.72+.067*sin(t*37);
      const wet=smooth(2.02,4,t);
      const foam=wet*(.77+.13*sin(2*t)+.24*q);
      bloom.scale.setScalar(.005+foam);
      drink.scale.y=.32+wet*.226+.54*smooth(9.1,14.7,t);
      drink.scale.x=drink.scale.z=1.018-.038*drink.scale.y;
      ripple.position.x=from[0]-685;ripple.scale.setScalar(.01+strength*(.41+1.23*((t*2.81)%1)));
      vapour(t,wet*(.78+.19*q)*smooth(.92,1,w));
      const e=400*(1-w);
      hands.left.place({at:local(kettle,-170,21,49),rot:[.058,-.083,phi+.27],scale:.89,pose:'handle',elbow:[358,1281+e,263]});
      hands.right.place({at:local(setDown,173,219,42),rot:[-.012,.036,-.18],scale:.85,pose:'handle',elbow:[1040,1292+e,202]});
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
