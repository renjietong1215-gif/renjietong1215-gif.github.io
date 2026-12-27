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
  function pose(a){
    const {t,active:z,state:m}=a;
    const mouse=z==='ear-l'||z==='ear-r'||z==='chin';
    const natural=windowed(t,3.98,4.77,7.14,7.97)+windowed(t,9.87,10.64,12.35,13.16);
    const pinned=t<(m.until||0);
    const target=pinned?m.lock:mouse?z:null;
    const nestle=windowed(t,6.7,8.19,9.07,10.3);
    const wave=windowed(t-(m.wave??-50),0,.32,1.16,1.77);
    m.waveAmt=wave;
    m.clearance=follow(a,'pawRoom',wave,16);
    const left=target?+(target==='ear-l'):t<9?natural:0;
    const right=target?+(target==='ear-r'):t>=9?natural:0;
    m.upL=follow(a,'earLeft',left,9.2);
    m.upR=follow(a,'earRight',right,9.2);
    m.swap=follow(a,'swapHand',right,5.31);
    // Scratch in two or three small strokes, then rest a fingertip on the pile.
    const strokes=max(windowed(t,1.76,2.02,3.51,3.81),windowed(t,5.04,5.31,6.51,6.91),
      windowed(t,8.33,8.65,9.44,9.81),windowed(t,11.11,11.43,12.51,12.91));
    const busy=follow(a,'prompt',mouse||pinned?1:0,7);
    const phase=11.08*t+.62*sin(t*2.35),range=max(strokes,busy)*.464;
    m.stroke=.49+range*sin(phase);
    m.follower=.49+range*sin(phase-.81);
    m.squeeze=clamp(windowed(t,1.17,1.6,6.8,7.45)+windowed(t,7.47,8.05,13.7,14.45)+wave*.38);
    m.nestle=nestle;
    return {look:.33-.37*m.upL+.28*m.upR-.18*wave,down:.91-.32*wave,
      focus:.87-.29*wave,gazeY:.978-.1*(m.upL+m.upR)-.21*wave,gazeX:.25-.56*m.upL+.49*m.upR,
      lean:.064+.033*nestle,neck:.154+.04*nestle-.024*wave,tilt:-.09-.041*nestle+.028*m.upR,
      torso:.041,spine:-.028-.016*nestle,shift:12+6*nestle,
      smile:.24+.19*nestle+.24*wave,close:.63*windowed(t,7.67,8.12,8.38,8.94),brow:.19*wave};
  }
  function place(a,mark){
    const {t,state:m}=a;
    const {upL,upR,swap,stroke,squeeze,waveAmt:wave}=m;
    const swing=.63*sin(t*.81)+.37*cos(1.37*t);
    gleam.value=.08+.46*Math.pow(max(0,cos(t*2.56)),8)+wave*.51;
    flush.value=clamp(.12+.39*squeeze*(upL+upR)+.72*wave);
    const height=828-28*m.nestle+4*sin(t*1.5)-3*stroke*squeeze;
    set(toy,749-18*m.nestle+7*swing,height,501-16*m.nestle);
    toy.scale.setScalar(.486);
    rotate(toy,-.147+.018*sin(t*1.65),-.139+.043*swing,.114+.045*m.nestle+.022*swing);
    neck.rotation.set(-.042-.028*stroke*squeeze,.057*swing,-.023+.069*upL-.075*upR-.019*cos(t*1.41)+squeeze*.025*(stroke-.5));
    charm.rotation.z=.116*swing+.028*sin(t*3.7);
    tail.rotation.z=-.05*sin(t*3)-.044*wave;
    for(const [i,arm] of arms.entries()){
      const sign=i===0?-1:1;
      const chosen=m.paw==null?i===0:m.paw===i;
      arm.rotation.z=sign*(.018+.021*sin(2.9*t+i)+.018*stroke*squeeze+(chosen?wave*(.65+.19*sin(13.5*t)):0));
      arm.rotation.x=chosen?.113*wave:0;
    }
    vertex.array.set(rest);
    // A hand-over-hand transfer. The supporting wrist comes forward only
    // after the other hand has moved from the cheek back down to the tummy.
    for(let i=0;i<2;i++){
      const side=i===0?-1:1, lift=i?upR:upL;
      const pet=(i?smooth(.239,.947,swap):1-smooth(.053,.761,swap));
      const arc=sin(PI*lift);
      const region=[mix(chin[0]+side*32,ears[i][0],lift)+side*85*arc,mix(chin[1],ears[i][1],lift)-35*arc,mix(chin[2],ears[i][2],lift)+54*arc];
      const touchStrength=stroke*pet*squeeze;
      region[0]+=side*21*(stroke-.5)*squeeze;
      region[1]+=35*(stroke-.5)*squeeze;
      region[2]=plushSurface(region[0],region[1])-11*touchStrength+40*arc;
      const goal=local(face,...region);
      const cup=local(body,608+side*92,707,155);
      const off=(stroke-.5)*squeeze,trail=(m.follower-.5)*squeeze*pet;
      const k=goal.map((v,j)=>mix(cup[j],v,pet));
      k[0]+=side*(6*off*pet+14*sin(PI*pet));
      // Ease the supporting hand forwards as a paw comes up.
      k[2]+=4.85-3.9*off*pet+32*sin(PI*pet)+14*m.clearance*(1-pet);
      const h=i?hands.right:hands.left;
      const tips=h.place({pose:'hold',to:'scratch',curl:pet,at:k,touch:true,
        scale:.907,
        rot:[mix(-.163,-.226-.068*i*lift+.071*(1-lift),pet),
          side*mix(.099,.227,pet),-side*mix(.208,.3+.145*lift+.022*off,pet)],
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
      m.lock=z;m.until=a.t+2.8;a.emit('pet',{zone:z});return true;
    }
    if(z.startsWith('paw-')||z==='cat'){
      if(!a.lowering&&a.w>.98)a.length=max(a.length,a.t+2.7);
      m.wave=a.t;m.paw=z==='paw-r'?1:0;a.emit('paw',{zone:z});return true;
    }
    return false;
  }
  return {pose,place,tap,ready};
};
