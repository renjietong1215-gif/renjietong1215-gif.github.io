// A soft, jointed moon-charm kitten. Curved panels share the same pile at each seam.
window.plushScene=(S,parent,hands)=>{
  'use strict';
  const {T,joint,local,clamp,smooth,windowed,mix,flat,surface,set,rotate,mesh,ball,gold}=S;
  const {PI,sin,cos,sqrt,min,max,abs,exp}=Math;
  const toy=joint(parent,'Lune'),body=joint(toy,'Moon kitten',-610,-460,0);
  const neck=joint(body,'Soft neck',610,460,66),face=joint(neck,'Head',-610,-460,-66);
  const img=new Image();
  const tex=new T.Texture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const ready=new Promise(resolve=>{img.onload=()=>{tex.needsUpdate=true;resolve()};img.onerror=resolve});
  img.src=window.sakuraKitten;
  // The rose reflected by her hair also colours the tips of the ivory pile.
  // Keep the glass beads dark and only brighten their tiny reflected window.
  const gleam={value:0},flush={value:0};
  const pile=flat(0xffffff,{map:tex,alphaTest:.072,side:T.DoubleSide});
  pile.alphaToCoverage=!!S.renderer.getContext().getContextAttributes()?.antialias;
  pile.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{gleam,flush});
    shader.fragmentShader='uniform float gleam; uniform float flush;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 at=vec2(vMapUv.x,1.-vMapUv.y)*1254.;
      vec3 pileColor=diffuseColor.rgb;
      float value=dot(pileColor,vec3(.27,.63,.10));
      float pearl=smoothstep(.31,.88,value);
      vec3 ivory=mix(vec3(1.09,.963,1.),vec3(1.075,1.026,.98),pearl);
      pileColor*=ivory;
      vec2 q=at.x<627.?at-vec2(531.,326.):at-vec2(724.,310.);
      float glint=exp(-dot(q+vec2(1.5,4.5),q+vec2(1.5,4.5))*.068);
      pileColor+=vec3(1.,.912,.771)*glint*(.49+.64*gleam);
      vec2 blush=(q-vec2(at.x<627.?-34.:34.,37.))/vec2(58.,25.);
      float rose=exp(-dot(blush,blush));
      pileColor=mix(pileColor,pileColor*vec3(1.17,.52,.68)+vec3(.09,.008,.012),rose*(.31+.31*flush));
      vec2 charm=(at-vec2(736.,530.))/vec2(12.,19.);
      pileColor+=vec3(1.,.66,.25)*.58*gleam*exp(-dot(charm,charm));
      diffuseColor.rgb=pileColor;
    `);
  };
  S.receiver(pile);
  const lens=(x,y,rx,ry)=>exp(-x*x/(rx*rx)-y*y/(ry*ry));
  const sections=(rows,y)=>{
    let n=0;while(n<rows.length-2&&y>rows[n+1][0])n++;
    const a=rows[n],b=rows[n+1],f=clamp((y-a[0])/(b[0]-a[0]));
    return a.map((v,j)=>mix(v,b[j],f));
  };
  function panel(part,name,rows,m,n,modify){
    return surface(part,name,m,n,(u,v)=>{
      const y=mix(rows[0][0],rows.at(-1)[0],v);
      const [,left,right,edge,crown]=sections(rows,y),s=sin(PI*(u-.5));
      const x=mix(left,right,.5+.5*s),z=mix(edge,crown,sqrt(max(0,1-s*s)));
      const [rise,U,V]=modify?.(x,y,s,z)||[z,x,y];
      return [x,y,rise,U/1254,V/1254];
    },pile);
  }
  const cheeks=[
    [0,288,920,2,16],[65,280,930,0,74],[148,268,927,3,148],[221,254,948,12,184],
    [326,250,950,22,209],[407,284,927,20,186],[450,323,857,32,151],[477,420,784,35,124],[496,538,678,37,89]
  ];
  function plushSurface(x,y){
    const [,l,r,e,c]=sections(cheeks,y),d=clamp((2*x-l-r)/(r-l),-1,1);
    const z=mix(e,c,sqrt(1-d*d));
    const pad=26*lens(abs(x-632)-42,y-385,66,56),nose=32*lens(x-632,y-344,31,21);
    const ears=41*lens(abs(x-608)-215,y-113,68,87);
    return z+pad+nose+ears;
  }
  const fluff=panel(face,'Forehead, muzzle and ears',cheeks,71,60,(x,y)=>[plushSurface(x,y),x,y]);
  // A softly rounded return inside each ear keeps its pile thick
  // when the kitten is tilted towards her cheek.
  for(const side of [-1,1]){
    const cx=side<0?378:832;
    surface(face,side<0?'Plush left fold':'Plush right fold',24,18,(u,v)=>{
      const a=PI*u,b=PI*v,r=sin(b);
      const x=cx+47*cos(a)*r,y=108+58*cos(b),z=42-92*sin(a)*r;
      return [x,y,z,x/1254,y/1254];
    },pile);
  }
  const vertex=fluff.geometry.attributes.position,rest=vertex.array.slice();
  // Every pad has its own contact patch in the kitten's moving head frame.
  // Use the deepest compression at a vertex. Summing overlapping fingers
  // would pinch the pile into a ridge when the two tips meet.
  function pressFur(tips,weight){
    for(const [j,tip] of tips.entries()){
      const [x,y,z]=local(S.table,...tip,face);
      if(x<220||x>1000||y<0||y>520)continue;
      const compression=plushSurface(x,y)-z;
      const jaw=smooth(357,436,y);
      const depth=weight*clamp(compression+(j?5.9:2.7)+11*jaw,0,38);
      if(depth<.02)continue;
      for(let i=0;i<vertex.count;i++){
        const idx=i*3,u=rest[idx]-x,v=-rest[idx+1]-y;
        if(abs(u)>117||abs(v)>100)continue;
        const d=depth*lens(u,v,j?41:45,j?35:39+16*jaw);
        if(d<=rest[idx+2]-vertex.array[idx+2])continue;
        vertex.setZ(i,rest[idx+2]-d);
        vertex.setY(i,rest[idx+1]-d*.22);
      }
    }
  }
  panel(body,'Soft middle',[[414,474,731,-8,61],[511,407,803,-22,123],[689,343,853,-44,149],
    [900,341,861,-34,132],[1015,371,824,-37,58],[1070,510,706,-41,-22]],36,35,(x,y,s,z)=>{
      const lo=449+79*clamp((740-y)/277),hi=767-35*clamp((734-y)/234);
      const u=x<lo?lo+(lo-x)*.42:x>hi?hi-(x-hi)*.47:x;
      return [z,u,y];
    });
  panel(body,'Satin ribbon',[[449,659,808,129,144],[479,631,836,132,151],[562,645,847,124,150],[637,655,727,130,141]],23,18);
  const charm=joint(body,'Moon charm',735,487,161);
  panel(joint(charm,'Gold',-735,-487,-161),'Crescent',[[489,724,743,155,164],[518,718,752,156,169],[546,720,762,157,166]],15,12);
  const arms=[];
  for(let i=0;i<2;i++){
    const x=i?746:472;
    const jointArm=joint(body,'Paw '+i,x,502,72);arms.push(jointArm);
    const part=joint(jointArm,'Velour',-x,-502,-72);
    const rows=i?
      [[453,682,764,15,72],[531,698,803,55,145],[670,728,870,68,158],[856,763,939,68,171],[933,794,952,86,166],[998,834,928,80,105]]:
      [[444,437,539,24,69],[539,361,529,60,148],[688,289,486,71,153],[842,218,432,78,164],[927,204,396,79,158],[1001,282,347,86,116]];
    panel(part,'Fuzzy arm',rows,26,34);
    panel(body,'Dangling foot',i?
      [[875,724,782,63,155],[936,661,855,100,195],[1028,638,985,93,213],[1140,647,1016,106,227],[1218,695,976,77,192],[1254,749,921,77,100]]:
      [[874,398,474,62,145],[941,335,544,103,190],[1028,200,570,91,224],[1139,176,537,90,226],[1223,230,500,110,197],[1254,293,453,110,133]],34,30);
  }
  const tail=joint(body,'Tail tip',846,856,-91);
  panel(joint(tail,'Tipped tail',-846,-856,91),'Plume',[[507,876,1011,-169,-65],[564,834,1063,-154,-21],[668,837,1125,-163,-13],[747,913,1125,-155,-40],[858,817,1092,-162,-41],[984,817,1018,-134,-80]],24,31);
  const chin=[628,446,176],ears=[[371,195,151],[841,162,139]];
  // Critically damped travel between the belly, chin and ears. The velocity
  // survives repeated visitor taps, so changing direction never snaps a wrist.
  const follow=(a,key,dest,speed)=>{
    const m=a.state,velocity=key+'Velocity';
    const offset=(m[key]??dest)-dest,k=exp(-a.dt*speed);
    const v=m[velocity]||0,d=v+speed*offset;
    m[velocity]=k*(v-d*speed*a.dt);
    return m[key]=clamp(dest+k*(offset+a.dt*d));
  };
  // A stroke has three parts: the pads find the pile, draw it towards
  // the palm, then lift on a slower path. The time and reach differ on
  // the chin, along the seam of an ear and over the cheek.
  const underChin=[[1.67,.57,.68],[2.22,.45,.93],[2.87,.77,.56]];
  const earSeam=[[4.68,.68,.82],[5.36,.52,1],[5.96,.78,.63]];
  const otherEar=[[10.99,.46,.83],[11.43,.68,.97],[12.29,.57,.52]];
  const again=[[.19,.59,.74],[.78,.48,.98],[1.34,.72,.63],[2.43,.57,.42]];
  const shortRub=[[.18,.77,.64],[1,.44,.82],[1.48,.58,.97]];
  const linger=[[.177,.54,.91],[.91,.87,.57],[2.17,.67,.86]];
  function strokeAt(t,phrase){
    let d=0;
    for(const [start,length,size] of phrase){
      const u=(t-start)/length;
      if(u>0&&u<1){
        const easeIn=smooth(0,.28,u),pull=smooth(.21,.59,u),leave=smooth(.55,1,u);
        d+=size*(-.351*easeIn+.844*pull-.493*leave);
      }
    }
    return d;
  }
  function waveAt(t){
    return windowed(t,0,.33,1.07,1.72)*(.68+.14*windowed(t,.27,.43,.49,.61)
      -.13*windowed(t,.54,.68,.74,.82)+.11*windowed(t,.71,.95,.99,1.22));
  }
  function pose(a){
    const {t:clock,active:z,state:m}=a;
    // Slightly different pacing on a return visit, but recognisable
    // landmarks in the same order. Direct touch uses unscaled seconds.
    const t=clock+a.inflection*(.306*windowed(clock,1.4,3.38,4.82,6.68)
      -.247*windowed(clock,6.79,8.38,9.29,10.74)+.23*windowed(clock,10.87,12.13,12.82,13.66));
    const mouse=a.over<2.77&&(z==='ear-l'||z==='ear-r'||z==='chin');
    const pinned=clock<(m.until||0);
    const target=pinned?m.lock:mouse?z:'';
    if(m.target!==target){
      m.target=target;
      if(target)m.begin=clock;
    }
    const asked=clock-(m.begin??-30);
    const response=clock-(m.lastTap??-30);
    const interactive=follow(a,'interested',target?1:0,12);
    const leftWave=waveAt(clock-(m.pawL??-30)),rightWave=waveAt(clock-(m.pawR??-30));
    m.paws=[leftWave,rightWave];
    const wave=max(leftWave,rightWave);
    m.waveAmt=wave;
    m.clearance=follow(a,'pawRoom',clamp(wave*1.4),18);
    // Look towards a new sound or touch before moving a wrist.
    const leftCue=windowed(t,3.47,3.78,6.22,6.85);
    const rightCue=windowed(t,9.88,10.15,12.62,13.02);
    m.seeL=follow(a,'lookLeft',target?+(target==='ear-l'):leftCue,23);
    m.seeR=follow(a,'lookRight',target?+(target==='ear-r'):rightCue,23);
    if(!target||asked>.066)m.reaching=target;
    const left=m.reaching?+(m.reaching==='ear-l'):windowed(t,3.83,4.54,6.35,7.07);
    const right=m.reaching?+(m.reaching==='ear-r'):windowed(t,10.18,10.74,12.74,13.41);
    m.upL=follow(a,'earLeft',left,8.82);
    m.upR=follow(a,'earRight',right,8.82);
    m.swap=follow(a,'swapHand',right,5.31);
    const lifting=windowed(t,6.61,8.06,8.96,10.38);
    const quiet=1-follow(a,'pauseCuddle',clamp(interactive+.56*wave),5.64);
    m.nestle=lifting*quiet;
    m.gather=windowed(t,6.51,7.76,9.24,10.56)*quiet;
    m.relax=windowed(t,7.93,8.49,9.08,9.79)*quiet;
    const weight=m.nestle,exhale=m.relax;
    // Preserve the unfinished stroke when the visitor chooses another ear.
    const base=u=>strokeAt(u,underChin)+strokeAt(u,earSeam)+strokeAt(u,otherEar);
    const phrase=m.touches%3===2?shortRub:m.touches%3===0?linger:again;
    const wanted=dt=>mix(base(t-dt),strokeAt(asked-dt,phrase),interactive);
    m.stroke=.49+follow(a,'draw',.5+wanted(0),38)-.5;
    m.follower=.49+follow(a,'following',.5+wanted(.071),36)-.5;
    m.pressure=follow(a,'fluff',m.stroke,21);
    m.arc=clamp(1.76*(m.pressure-m.stroke),-.51,.51);
    m.squeeze=clamp(windowed(t,1.17,1.6,6.88,7.55)+windowed(t,9.27,10.04,13.7,14.45)+interactive*.74);
    m.sweep=windowed(t,5.79,6.54,6.83,7.24)*(1-interactive);
    m.arrival=windowed(t,1.18,1.56,1.63,2.02);
    m.shy=windowed(t,2.83,3.66,4.35,5.12);
    const watch=windowed(t,6.66,7.43,9.12,9.81)*quiet;
    const watching=windowed(t,6.24,6.42,6.55,6.78)*.64*(1-interactive);
    const press=windowed(t,7.14,8.11,8.97,9.91)*quiet;
    const happy=windowed(t,7.5,8.13,8.92,9.42)*quiet;
    const thanks=follow(a,'thanks',windowed(response,.14,.46,.72,1.39),15);
    const nod=follow(a,'appreciate',windowed(response,.17,.4,.46,.89),17);
    const pawLook=rightWave-leftWave;
    const {upL,upR,seeL,seeR}=m;
    const curious=windowed(t,3.34,3.85,4.48,5.17);
    const soften=windowed(t,4.82,5.98,6.12,7.62);
    return {
      look:.29-.58*upL+.4*upR+.19*watch+.32*pawLook,
      gazeX:.215-.63*seeL+.56*seeR+.33*watch+.51*pawLook-.04*exhale,
      down:.94-.25*weight-.073*wave,focus:.849-.115*weight-.096*wave-.114*watching,
      gazeY:.948-.177*(seeL+seeR)-.178*watch-.084*wave-.24*watching,
      lean:.067+.021*curious+.014*watch+.013*press+.012*thanks,
      neck:.166+.027*upL-.015*upR-.038*press+.022*exhale+.027*nod,
      tilt:-.106+.02*a.inflection*soften+.066*upL-.044*upR-.166*press-.024*exhale+.015*wave-.018*thanks,
      torso:.024-.052*upL+.038*upR+.017*weight,spine:-.017+.024*upL-.011*upR+.008*press,
      shift:9-18*upL+10*upR-58*weight+4*exhale,
      smile:.137+.18*soften+.38*press+.22*exhale+.19*wave+.16*thanks,
      close:happy,squint:.87*happy,
      part:.553*windowed(t,7.92,8.27,8.48,9.09)*quiet+.21*thanks,
      blink:max(S.blink(t,3.63,.97),S.blink(t,10.14),S.blink(t,13.39,.96)),
      narrow:.34*curious+.41*soften,brow:.23*wave+.29*curious+.14*thanks-.13*exhale,
      asym:.18*upL-.22*upR+.48*press+.24*thanks,waving:wave,blush:.22*exhale
    };
  }
  function place(a,mark){
    const {t,state:m}=a;
    const {upL,upR,swap,stroke,squeeze,waveAmt:wave,nestle:n,relax,arrival,sweep}=m;
    const swing=.41*sin(t*.81)+.24*cos(1.37*t)+.38*m.shy;
    gleam.value=.1+.46*windowed(t,3.69,3.96,4.02,4.29)+wave*.51;
    flush.value=clamp(.12+.26*squeeze*(upL+upR)+.47*wave+.31*n);
    const height=827-208*n+10*relax+3.2*sin(t*1.5)-3*m.pressure*squeeze-9*arrival+10*m.shy;
    set(toy,750+132*n-9*relax+7*swing-13*upL+5*upR,height,501-134*n+6*arrival);
    toy.scale.setScalar(.486);
    rotate(toy,-.147+.013*sin(t*1.65)-.165*n,-.139+.036*swing+.054*n,
      .107+.066*n+.014*swing-.042*upL+.024*upR+.026*arrival);
    neck.rotation.set(-.044-.027*m.pressure*squeeze-.021*relax,.05*swing,
      -.025+.073*upL-.059*upR-.012*cos(t*1.41)+squeeze*.025*(m.pressure-.5)-.018*relax);
    // Support the folded ear against the moving cheek. Resolve only a
    // small correction in depth; never pull the viewer or her head to it.
    if(n>.92&&a.w>.94){
      const [x,y,z]=local(face,370,64,-15,S.head);
      const fit=clamp(S.skull(x,y)+3.5-z,-15,15);
      toy.position.z+=fit*smooth(.92,.999,n)*smooth(.94,1,a.w);
    }
    charm.rotation.z=.09*swing+.02*sin(t*3.7)+.084*(n-m.gather);
    tail.rotation.z=-.02*sin(t*2.13)-.046*wave+.052*(n-m.gather);
    for(const [i,arm] of arms.entries()){
      const sign=i?1:-1;
      arm.rotation.z=sign*(.018+.013*sin(2.56*t+i)+.018*m.pressure*squeeze+m.paws[i]);
      arm.rotation.x=.165*m.paws[i];
    }

    vertex.array.set(rest);
    // A hand-over-hand transfer. The supporting wrist comes forward only
    // after the other hand has moved from the cheek back down to the tummy.
    for(let i=0;i<2;i++){
      const side=i===0?-1:1, lift=i?upR:upL;
      const pet=(i?smooth(.239,.947,swap):(1-smooth(.053,.761,swap))*(1-.655*m.gather));
      const arc=sin(PI*lift);
      const off=(stroke-.5)*squeeze,trail=(m.follower-.5)*squeeze*pet;
      const region=[mix(chin[0]+side*32,ears[i][0],lift)+side*(85*arc+17*off-8*m.arc)-side*12*sweep,
        mix(chin[1],ears[i][1],lift)-35*arc+33*off+36*sweep,0];
      region[2]=plushSurface(region[0],region[1])-11*stroke*pet*squeeze+40*arc;
      const goal=local(face,...region);
      const cup=local(body,608+side*92,707,155);
      const k=goal.map((v,j)=>mix(cup[j],v,pet));
      k[0]+=side*(6*off*pet+14*sin(PI*pet));
      // Ease the supporting hand forwards as a paw comes up.
      k[2]+=4.85-3.9*off*pet+32*sin(PI*pet)+14*m.clearance*(1-pet);
      const h=i?hands.right:hands.left;
      const tips=h.place({pose:'hold',to:'scratch',curl:pet,at:k,touch:true,
        scale:.975,pole:[670+side*(444-67*pet),1297,212+68*lift],freedom:1-.26*a.w,
        frame:[[-side*(.7-.09*lift),-.48-.17*lift+.059*off,.48-.15*pet],[side*(.52+.12*pet),.09*off,.84]],
        // The index finger leads. A softer curl travels from the middle
        // finger towards the relaxed ulnar pair a fraction of a beat later.
        bend:-.072*off*pet+.014,stroke:[.301*off*pet,.222*trail,.069*trail,.035*trail]});
      if(pet>.55)pressFur(tips,smooth(.55,.98,pet));
    }
    vertex.needsUpdate=true;
    mark('ear-l',face,...ears[0],70,69);mark('ear-r',face,...ears[1],70,69);
    mark('chin',face,...chin,118,62);
    for(let i=0;i<2;i++){
      const pt=local(arms[i],i?138:-148,365,59);
      mark(i?'paw-r':'paw-l',S.table,...pt,60,119);
    }
    mark('cat',body,606,620,115,194,307);
  }
  function tap(a,z){
    const m=a.state;
    if(z.startsWith('ear-')||z==='chin'){
      if(!a.lowering&&a.w>.98)a.length=max(a.length,a.t+3.65);
      m.lock=z;m.until=a.t+2.86;
      if(a.t-(m.lastTap??-30)>.52){
        m.lastTap=a.t;m.touches=1+(m.touches||0);
        if(m.target===z)m.begin=a.t;
      }
      a.emit('pet',{zone:z});return true;
    }
    if(z.startsWith('paw-')||z==='cat'){
      if(!a.lowering&&a.w>.98)a.length=max(a.length,a.t+2.7);
      const key=z==='paw-r'?'pawR':'pawL';
      if(a.t-(m[key]??-30)>1.72)m[key]=a.t;
      a.emit('paw',{zone:z});return true;
    }
    return false;
  }
  return {pose,place,tap,ready};
};
