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
    const handle=joint(parent,'Wrapped fan handle');
    const pivot=joint(handle,'Folding fan');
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
        S.roundBox(arm,'Guard',0,-161,1,15,355,13,6,jade);
        S.roundBox(arm,'Inlay',0,-161,9,3.3,335,2.1,1.6,gold);
        for(let k=0;k<4;k++)ball(arm,'Nacre dot',0,-316+k*11,10,3.1,4,2,k%2?gold:pearl);
      }else{
        mesh(arm,'Bamboo',new T.CylinderGeometry(4,6,198,7),i%2?gold:S.walnut,0,-83,0);
      }
    }
    ball(pivot,'Pin',0,0,18,19,19,7,gold);ball(pivot,'Blue goldstone',0,0,24,12,12,5,jade);
    // A turned, fabric-bound stem protects the fingers from the moving
    // sticks. The end ring is fixed to the ferrule, below the little finger.
    const wrap=mat(0x344376,.69,.04);
    S.lathe(handle,'Silk winding',[[0,6],[15,6],[18,17],[18,29],[17.2,46],
      [17,80],[16,104],[14.7,121],[12.8,141],[11,149],[0,149]],wrap,40);
    S.lathe(handle,'Top ferrule',[[19.1,16],[18.6,23],[17.8,26],[0,26]],gold,32);
    S.lathe(handle,'End ferrule',[[12.8,141],[13.6,145],[12,149],[12.6,153],[9,155],[0,156]],gold,32);
    const eyelet=S.ring(handle,'Silk eyelet',0,164,0,10.6,2.2,gold);
    eyelet.rotation.x=0;
    const link=S.ring(handle,'Jump ring',0,178,0,6.6,1.55,gold);
    rotate(link,0,PI/2,0);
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
      b.swing=S.clamp(b.swing+b.pushed,-1.15,1.15)*(.32+.68*b.open);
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
      const lower=1-smooth(.424,1,w);
      const x=483-48*b.lift+23*sin(1.94*t)+26*b.swing;
      const r=970-121*b.lift+25*b.swing+12*sin(t*1.35);
      set(handle,...lift([x,r-107,563+37*b.lift-51*b.swing],w,-1,1480));
      const yaw=-.12+(-.19*b.lift+.15*b.swing)*(1-lower);
      rotate(handle,.046+(.093*(1-b.lift)-.241*b.swing)*(1-lower)+.38*lower,yaw,
        .032+.126*b.lift+.035*sin(1.61*t)+.083*b.swing-.50*lower);
      pivot.rotation.z=.074*b.swing-.248*(1-b.open);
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
      h.left.place({pose:'fanHold',basis:handle,at:local(handle,-3.995,92.509,41.367),scale:1,
        frame:[[.79362,-.38492,.47117],[-.51072,-.00059,.85975]],
        stroke:[-.08784,.14516,.05816,-.12965],thumbRoll:[.00164,.00106,.02551],
        pole:[215-79*lower,1250,183]});
      // The cord starts at the lower rim of the link. Resolve gravity
      // in desk coordinates, with the silk lagging behind the pull.
      const eye=local(handle,0,184.6,0);
      set(ornament,...eye);
      b.drift??=[0,0];b.velocity??=[0,0];
      const prev=b.last||eye;
      for(const j of [0,1]){
        const axis=j?0:2;
        const target=S.clamp((prev[axis]-eye[axis])/max(.012,a.dt)/635,-.72,.72);
        for(let dt=a.dt;dt>0;dt-=.012){
          const step=min(dt,.012);
          b.velocity[j]+=step*(63*(target-b.drift[j])-7.1*b.velocity[j]);
          b.drift[j]+=b.velocity[j]*step;
        }
      }
      b.last=eye;
      rotate(ornament,-b.drift[0],0,.091+b.drift[1]);
      rotate(tag,-.057*b.velocity[0],0,.064*b.velocity[1]-.06);
      for(const side of [-1,0,1]){
        const theta=side*half*.67;
        mark('fan',pivot,sin(theta)*237,-cos(theta)*237,0,140,119);
      }
      mark('fan',handle,0,34,3,103,138);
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
  // Both the fine veins on a leaf and the individual stamens are rigid
  // within their parent. Give each cluster one draw call and one set of
  // normals without welding the edges between disjoint surfaces.
  function filigree(S,parent,name,lit){
    const {T,P}=S,position=[],normal=[],tint=[],index=[];
    function add(geo,color){
      const base=position.length/3,c=new T.Color(color);
      position.push(...geo.attributes.position.array);
      normal.push(...geo.attributes.normal.array);
      for(let i=0;i<geo.attributes.position.count;i++)tint.push(c.r,c.g,c.b);
      for(const id of geo.index.array)index.push(id+base);
      geo.dispose();
    }
    function thread(path,r,n,m,color){
      const curve=new T.CatmullRomCurve3(path.map(point=>P(...point)));
      add(new T.TubeGeometry(curve,n,r,m,false),color);
    }
    function finish(){
      const g=new T.BufferGeometry();
      for(const [attr,data] of [['position',position],['normal',normal],['color',tint]]){
        g.setAttribute(attr,new T.Float32BufferAttribute(data,3));
      }
      g.setIndex(index);
      S.mesh(parent,name,g,lit?S.mat(0xffffff,.52,0,{vertexColors:true}):S.flat(0xffffff,{vertexColors:true}));
    }
    return {add,thread,finish};
  }
  // Matched pairs of curls keep a soft rolled lip around each petal.
  // The concentric whorls share one vertex buffer, with a separate normal field
  // per petal. Keep the highlights in camera space as she bows the stem.
  function corolla(S){
    const material=S.flat(0xffffff,{side:S.T.DoubleSide,vertexColors:true});
    material.onBeforeCompile=s=>{
      const vary='varying vec3 petalN;\nvarying vec2 petalUV;\n';
      s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\npetalN=normalMatrix*normal;petalUV=uv;');
      s.fragmentShader=vary+s.fragmentShader.replace('#include <opaque_fragment>',[
        'vec3 N=normalize(petalN);if(N.z<0.)N=-N;',
        'vec2 st=petalUV; float open=st.y;',
        'float m=dot(N,vec3(-.51,.58,.63));',
        'float side=pow(1.-abs(N.z),2.);',
        'float rim=smoothstep(.922,1.,open);',
        'float strand=st.x*37.+sin(8.*st.x+open)+2.*cos(open*3.+st.x*11.);',
        'float vein=sin(strand*2.)*.5+.5;',
        'float flake=.5+.5*cos(strand*5.8+open*2.6);',
        'float grain=fract(sin(dot(floor(st*vec2(286.,197.)),vec2(78.373,13.116)))*4859.3);',
        'outgoingLight*=.78+.25*m+.088*side+.044*vein+.025*flake+.033*grain;',
        'outgoingLight+=vec3(1.,.77,.64)*(.152*pow(max(0.,m),6.)+.39*rim+.108*side)*smoothstep(.34,.9,open);',
        'outgoingLight+=vec3(.25,.087,.05)*.22*pow(vein,6.)*open;',
        '#include <opaque_fragment>'
      ].join('\n'));
    };
    return material;
  }
  function camellia(S,p,material,bud=false){
    const {T,joint,mesh,ball,mat}=S;
    const bloom=joint(p,'Camellia'),verts=[],uv=[],colors=[],ids=[];
    const base=new T.Color(0x962e48),heart=new T.Color(0xe55978),
      rose=new T.Color(0xff99ad),peach=new T.Color(0xffdfd5);
    const whorls=bud?[[6,48,40],[5,31,51],[4,17,55]]:[[8,77,4],[7,63,22],[6,47,34],[5,33,41],[4,21,43]];
    const m=bud?14:22,n=bud?13:20;
    for(const [k,[count,radius,rise]] of whorls.entries()){
      for(let j=0;j<count;j++){
        const step=PI*2/count,phase=1.61+k*3.77+j*step,seed=8.13*j+5.46*k;
        const R=radius*(1+.043*cos(seed)),Z=rise+sin(seed*1.37)*(bud?2:4.2);
        const half=step*(.81+.037*cos(3.71*seed));
        for(let l=0;l<=n;l++)for(let i=0;i<=m;i++){
          const u=2*i/m-1,v=l/n;
          const wave=sin(u*5.1+seed)+.42*sin(u*9.1+1.4*seed)+.29*cos(u*17.4+seed);
          const w=sin(v*1.74),edge=v*(1-.165*u**2-.31*u**6+.027*wave-.019*exp(-((u+.12)**2)*52));
          const flare=edge**4;
          const t=phase+half*(u*(.47+.81*w-.28*v*v)+.16*v)+.38*v;
          const arc=bud?.77+.093*k:.14+.053*k;
          const r=4+(R-4)*(edge+arc*sin(PI*edge)*.76)-4.1*flare*flare;
          const z=-29+(Z+29)*edge+sin(PI*edge)*(.168*radius+3.1)+
            (7.5*u+u*u*1.65)*w+(3*wave-5*u*u)*flare-(bud?3:8)*edge**8;
          const col=base.clone().lerp(heart,.06+.87*v).lerp(rose,min(1,(.23+v**2)*(.91-.057*k)+.052*wave))
            .lerp(peach,min(1,.045+(.54+.094*cos(seed))*v**4+.122*w*abs(u)+.114*(i===0||i===m?1:0)));
          col.multiplyScalar(1-.16*u*u+.042*sin(23*u+seed)*w+.081*u);
          const a=verts.length/3,b=a+m+1;
          verts.push(r*cos(t),r*sin(t),z);uv.push(i/m,v);colors.push(col.r,col.g,col.b);
          if(i<m&&l<n)ids.push(a,b,a+1,b,b+1,a+1);
        }
      }
    }
    const g=new T.BufferGeometry();
    for(const [id,data,n] of [['position',verts,3],['uv',uv,2],['color',colors,3]])g.setAttribute(id,new T.Float32BufferAttribute(data,n));
    g.setIndex(ids);g.computeVertexNormals();
    mesh(bloom,'Silk corolla',g,material);
    ball(bloom,'Calyx',0,0,-29,15,15,9,mat(0x697643,.69));
    if(!bud){
      const pollen=filigree(S,bloom,'Filaments and pollen',true);
      ball(bloom,'Receptacle',0,0,16,7.2,7.2,8.1,mat(0xb64745,.82));
      for(let i=0;i<24;i++){
        const a=i*2.4+.68,r=1.9+11.4*sqrt(i/24),x=r*cos(a),y=r*sin(a);
        const z=43.5+3.9*sin(3.47*a)+2.2*cos(i*1.6)-.36*r;
        pollen.thread([[x*.35,y*.35,17],[x*.69,y*.69,30],[x,y,z]],.61,5,5,0xffc476);
        const anther=new T.SphereGeometry(1,12,8);
        anther.scale(1.55,2.32,2.6).rotateZ(-a).rotateY(.28*sin(a)).translate(x,-y,z);
        pollen.add(anther,[0xffdf89,0xffac40,0xffce57,0xffeaac,0xffbb64][i%5]);
      }
      pollen.finish();
    }
    return bloom;
  }
  function teaLeaf(S,parent,x,y,z,angle,size,turn,tilt){
    const {T,flat,surface,set,rotate}=S;
    const olive=new T.Color(0x355545),sage=new T.Color(0xa5b88c);
    const point=(s,t)=>{
      const span=pow(max(0,sin(PI*t)),.83),w=span*(.251+.032*sin(4.37*t));
      return [s*w*size,-size*t,size*(.11*sin(3.81*t)+span*(.092*s*s+.073*s*(1-2*t))+.012*abs(s)*sin(27*t))];
    };
    const blade=surface(parent,'Camellia leaf',12,39,(u,t,i,j)=>{
      const s=(u*2-1)*(1+.024*(j%2));
      const col=olive.clone().lerp(sage,.061+.54*t+.11*s+.28*s**4+.061*cos(29*t+5*abs(s)));
      return [...point(s,t),u,t,col.r,col.g,col.b];
    },flat(0xffffff,{vertexColors:true,side:T.DoubleSide}));
    set(blade,x,y,z);rotate(blade,tilt,turn,angle);
    const veins=filigree(S,blade,'Leaf veins',false);
    veins.thread(Array.from({length:9},(_,i)=>point(0,.015+.118*i)),.91,16,5,0xb0be8e);
    for(const d of [-1,1])for(let j=0;j<4;j++){
      const t=.123+.177*j+.018*d;
      veins.thread([point(0,t),point(.53*d,t+.05),point(.91*d,t+.157)],.49,7,4,0x98a878);
    }
    veins.finish();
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
    const leaves=mat(0x536b45,.77);
    const segments=48,sides=12;
    const stem=surface(parent,'Bent stem',sides,segments,()=>[0,0,0],leaves);
    stem.frustumCulled=false;
    const tip=joint(parent,'Sprig'),pink=corolla(S);
    const flower=camellia(S,tip,pink);flower.scale.setScalar(1.29);
    const bud=camellia(S,tip,pink,true);
    set(bud,75,-49,-51);bud.scale.setScalar(.60);rotate(bud,-.69,.87,.25);
    const sideBud=camellia(S,vase,pink,true);
    set(sideBud,-135,-168,-12);sideBud.scale.setScalar(.83);rotate(sideBud,-1.05,-.33,1.2);
    pipe(vase,'Side branch',[[0,4,0],[-51,-91,-24],local(sideBud,0,0,-25,vase)],3.65,leaves);
    pipe(tip,'New growth',[[0,0,-33],[42,16,-54],local(bud,0,0,-27,tip)],3.17,leaves);
    teaLeaf(S,tip,0,0,-36,1.14,122,-.11,-.13);
    teaLeaf(S,tip,19,7,-48,-1.77,116,.05,.11);
    teaLeaf(S,tip,26,9,-58,-.38,131,-.42,-.52);
    teaLeaf(S,vase,-52,-92,-24,-.17,84,-.05,.47);
    teaLeaf(S,vase,-74,-117,-26,1.67,111,-.42,-.32);
    const flurry=Array.from({length:8},()=>leaf(S,parent,0xd53b67,0xffdfe7,46,16,10,true));

    function pose(a){
      const {t,state:b}=a,q=elapsed(a,'touch'),more=win(q,0,.42,1.1,2.14);
      b.hold=win(t,1.8,2.46,10.29,10.92);
      b.pull=win(t,2.52,4.88,8.13,10.27);
      b.breath=win(t,4.4,5.37,6.09,7.6);
      b.wind=(1-b.hold)*(exp(-max(0,t-10.56)*1.37)*sin(6.32*max(0,t-10.56))+.67*exp(-q*1.32)*sin(q*7.46));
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
      set(vase,949+off,991+345*(1-w),749);
      const root=local(vase,0,12,0),aim=face(S,748,468,164);
      const centre=mix3([1014+off,485+295*(1-w),477],aim,b.pull);
      centre[0]+=32*b.wind+3*cos(1.74*t);centre[1]+=8*b.breath-8*b.wind+3*sin(1.43*t);
      set(tip,...centre);rotate(tip,-.34-.22*b.pull,-.47-.47*b.pull,.073+.15*b.wind+.06*sin(2.43*t)-.34*b.pull);
      const crown=local(tip,0,0,-36);
      const pin=u=>{
        const bend=sin(PI*u);
        return offset(mix3(root,crown,u),bend*(29+24*b.pull+5*b.wind),-31*bend,-14*bend);
      };
      // Disks stay normal to the curve. A constant section through the
      // pinch avoids sliding inside the thumb as she tilts the blossom.
      const pos=stem.geometry.attributes.position;
      const tangent=S.P(),east=S.P(),north=S.P(),back=S.P(0,0,1);
      for(let j=0,k=0;j<=segments;j++){
        const u=j/segments,[x,y,z]=pin(u),r=4.9+1.2*(1-smooth(0,.39,u))-.72*smooth(.82,1,u);
        tangent.subVectors(S.P(...pin(u+.001)),S.P(...pin(u-.001))).normalize();
        east.crossVectors(tangent,back).normalize();
        north.crossVectors(east,tangent).normalize();
        for(let i=0;i<=sides;i++){
          const a=2*PI*i/sides,c=r*cos(a),s=r*sin(a);
          pos.setXYZ(k++,x+c*east.x+s*north.x,-y+c*east.y+s*north.y,z+c*east.z+s*north.z);
        }
      }
      pos.needsUpdate=true;stem.geometry.computeVertexNormals();
      const grip=pin(.601);
      const reach=win(t,.63,2.23,10.38,12.31),open=1-reach;
      const arc=sin(PI*reach),sweep=smooth(.17,.93,open),loose=1-b.hold;
      const hand=offset(mix3(grip,[1100,1520,453],open),55*arc-off*reach,0,
        41*arc+loose*(23-21*b.hold)-44*sweep);
      const turn=smooth(.01,.52,open);
      // The two pads meet on opposite sides. Roll the stem by a fraction
      // of one fingertip as it inclines, then open before the hand recedes.
      const pinch=[19.71+1.6*b.pull,-42.77-1.45*b.pull,-54.98-1.43*b.pull];
      if(t>.61&&t<12.33)h.right.place({at:hand,pose:'float',to:'stem',curl:b.hold,anchor:pinch,
        scale:1,frame:[[-.67+.54*turn,-.72+.6*sweep,-.32+1.14*turn],[2.46-1.8*turn,-2.46+1.73*turn,.85]],
        pole:[1196+62*turn,1296,265-116*turn],freedom:1-.09*b.hold,bend:.037*b.hold});
      else h.right.hide();
      const fallen=t>10.64&&q>3.66?t-10.64:q;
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
