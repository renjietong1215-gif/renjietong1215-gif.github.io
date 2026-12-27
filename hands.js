// A hand is built in the dorsal frame. Digits turn at the MCP, PIP and DIP joints.
// The index and middle fingers can flex independently while the wrist follows a prop.
window.makeHands=S=>{
  'use strict';
  const {T,P,coord,set,joint,table,local,rotate,mat,flat,gold,pearl,mesh,ball,pipe,ring,join,surface,readOutfit,clamp,mix,smooth}=S;
  const {PI,sin,cos,abs,max,min,pow,sqrt}=Math;
  const fingers=['Index','Middle','Ring','Little'];
  // A warm ink edge and a blush wash follow the geometry, including the hand's
  // unlit side. This keeps the fingers in the same palette as the painted cheeks.
  const skin=new T.ShaderMaterial({
    vertexColors:true,
    vertexShader:`
      #include <common>
      #include <morphtarget_pars_vertex>
      attribute float region;
      varying vec3 tint;
      varying vec2 mapUV;
      varying vec3 anatomy;
      varying vec3 N;
      void main(){
        #include <beginnormal_vertex>
        #include <morphnormal_vertex>
        #include <begin_vertex>
        #include <morphtarget_vertex>
        tint=color;
        mapUV=vec2(uv.x,1.-uv.y);
        anatomy=vec3(position.x,-position.y,region);
        N=normalize(normalMatrix*objectNormal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
      }`,
    fragmentShader:`
      varying vec3 N;
      varying vec3 tint;
      varying vec2 mapUV;
      varying vec3 anatomy;
      float fall(float a){return exp(-a*a);}
      float fleck(vec2 p,vec2 center,vec2 size){
        vec2 e=(p-center)/size;
        return exp(-dot(e,e));
      }
      void main(){
        vec3 n=normalize(N);
        float light=dot(n,normalize(vec3(-.67,.67,.55)));
        float rim=pow(max(0.,dot(n,normalize(vec3(-.73,.67,-.02)))),2.);
        float contour=(1.-smoothstep(.03,.37,n.z));
        vec3 shade=mix(vec3(.536,.164,.147),vec3(.921,.416,.347),smoothstep(-.85,.09,light));
        shade=mix(shade,vec3(1.,.715,.607),smoothstep(.06,.825,light));
        shade*=tint;
        float bounce=pow(max(0.,dot(n,normalize(vec3(.715,-.17,.38)))),4.);
        shade+=vec3(.136,.076,.061)*bounce;
        shade+=vec3(.104,.074,.054)*pow(max(0.,dot(n,normalize(vec3(-.48,.48,.73)))),10.);
        vec2 p=anatomy.xy;
        float t=mapUV.y,front=smoothstep(.06,.59,n.z);
        if(anatomy.z>.5 && anatomy.z<1.5){
          float line=p.y+.63*(p.x+70.);
          float arch=p.x+48.-.0028*p.y*p.y;
          float blush=fall((arch-3.)/26.)*fall(p.y/68.)*(1.-smoothstep(-26.,-8.,p.x));
          float tendon=sin(.27*line+.007*p.x);
          float band=fall((arch+27.)/47.)*fall(line/43.)*smoothstep(0.,.25,t);
          float lightWash=.033*band*tendon;
          float knuckles=fall((arch-7.)/9.)*pow(.5+.5*cos((p.y+11.)*.229),3.);
          lightWash+=knuckles*.094;
          lightWash+=.094*fleck(p,vec2(-86.,15.),vec2(20.,15.));
          shade+=front*(lightWash*vec3(1.,.82,.65)-blush*vec3(.012,.074,.053));
          shade+=front*.05*fall((p.x+110.)/24.)*fall((p.y-56.)/22.);
          // Faint folds on the little-finger side and a glancing edge on the wrist.
          float v=p.y-.1*(p.x+63.);
          float creases=fall((p.x+53.+.14*v)/2.2)*fall((v-42.)/10.);
          creases+=fall((p.x+43.+.12*v)/1.65)*fall((v-14.)/8.);
          shade*=1.-front*creases*vec3(.09,.21,.22);
        }else if(anatomy.z>1.5){
          float c=cos(6.283185*mapUV.x);
          float fold=fall((t-.392+.025*c)/.013)+.65*fall((t-.637+.02*c)/.013);
          float joint=fall((t-.38)/.066)+.7*fall((t-.635)/.052);
          shade*=1.-vec3(.025,.095,.092)*joint;
          shade*=1.-fold*vec3(.106,.23,.228)*smoothstep(.11,.76,abs(c));
          shade+=front*.105*vec3(1.,.9,.84)*fall((c+.31)/.26)*fall((t-.31)/.053);
          shade+=front*.073*vec3(1.,.75,.67)*fall((c+.48)/.28)*fall((t-.54)/.1);
          shade=mix(shade,shade*vec3(.89,.63,.68),.67*smoothstep(.6,.96,t));
        }else{
          float d=cos(6.283185*mapUV.x);
          float longLight=.10*fall((d+.28+.14*t)/.29)*fall((t-.48)/.42);
          shade+=longLight*vec3(1.,.88,.81)*smoothstep(0.,.12,t);
          shade*=1.-.124*smoothstep(.43,.99,t);
        }
        shade=mix(shade,vec3(.395,.094,.086),contour*.66);
        shade=mix(shade,vec3(1.,.973,.815),.91*rim);
        gl_FragColor=vec4(shade,1.);
        #include <colorspace_fragment>
      }`
  });
  function region(g,id){
    g.setAttribute('region',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id),1));
  }
  const nail=mat(0xffc5bf,.31,.01);
  nail.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normalize(normal);
      float light=smoothstep(-.12,.79,n.z);
      outgoingLight=mix(outgoingLight,outgoingLight+vec3(.29,.117,.114),light*.57);
      outgoingLight+=vec3(.21,.23,.19)*pow(max(0.,dot(n,normalize(vec3(-.36,.39,.89)))),9.);
      #include <opaque_fragment>
    `);
  };
  const milk=flat(0xfff8ea);
  const wardrobe={
    garnet:[0x811834,0xffebd5,'coat'],knit:[0xfff0dc,0xffeed9,'wool'],iris:[0x273855,0xf6ece0,'tweed'],
    rose:[0xee9caa,0xffe5d6,'lace'],jade:[0xa6cebb,0xfff2d8,'lace'],nocturne:[0x342943,0xded9ff,'lace']
  };
  // Parallel-transport cross sections of a curved digit, preserving the width
  // of the oval at the nail bed, even when its final phalanx bends inwards.
  function loft(parent,name,nodes,n,material=skin,k=16){
    const center=new T.CatmullRomCurve3(nodes.map(a=>P(...a)),false,'catmullrom',.5);
    const profile=new T.CatmullRomCurve3(nodes.map(a=>new T.Vector3(a[3],a[4]||a[3],a[5]??0)),false,'catmullrom',.5);
    const rows=[],z=new T.Vector3(0,0,1);
    for(let j=0;j<=n;j++){
      const t=j/n,o=center.getPoint(t),direction=center.getTangent(t);
      const v=direction.clone().cross(z).normalize();
      z.copy(v).cross(direction).normalize();
      const r=profile.getPoint(t);
      rows.push({o,v,z:z.clone(),rx:max(.06,r.x),rz:max(.06,r.y),warm:clamp(r.z)});
    }
    if(name!=='Thumb')return {rows};
    const obj=surface(parent,name,k,n,(u,t,i,j)=>{
      const {o,v,z,rx,rz,warm}=rows[j],a=u*2*PI;
      const pos=o.clone().addScaledVector(v,cos(a)*rx).addScaledVector(z,sin(a)*rz);
      const darker=1-.026*max(0,cos(a))-.046*max(0,-sin(a));
      return [...coord(pos),u,t,darker,darker*(1-.27*warm),darker*(1-.285*warm)];
    },material);
    region(obj.geometry,2);
    return {obj,rows};
  }
  const wrists=[-132,94,-53];
  // With a controller the forearm is pronated and its load seats in the
  // heel of the hand. The wrist stays behind and below the knuckles.
  const playerWrist=[-119,110,33];
  const owned={};
  // One indexed skin wraps the wrist, metacarpals, four webs and the digits.
  // Each web shares its last dorsal vertex with the palmar side. Branching here
  // preserves the valleys between the knuckles when the fingers curl.
  const sides=64;
  function joinDigits(hand,specs){
    const positions=[],index=[],uv=[],colors=[],regions=[],ranges=[];
    const node=(p,a,v,part,warm=0)=>{
      positions.push(p.x,p.y,p.z);uv.push(a,1-v);regions.push(part);
      colors.push(1,1-.232*warm,1-.249*warm);
      return regions.length-1;
    };
    function bridge(a,b){
      for(let i=0;i<a.length;i++){
        const l=(i+1)%a.length;
        index.push(a[i],b[i],a[l],b[i],b[l],a[l]);
      }
    }
    function onFinger(f,t,i){
      const {o,v,z,rx,rz}=specs[f].rows[t];
      const a=i*PI/8;
      return o.clone().add(specs[f].pivot.position).addScaledVector(v,cos(a)*rx).addScaledVector(z,sin(a)*rz);
    }
    const rootRow=6;
    function split(i){
      const b=i>32;
      const j=b?64-i:i,f=Math.max(0,3-Math.floor(j/8));
      const angle=j-(3-f)*8;
      const p=onFinger(f,rootRow,b?16-angle:angle);
      if(j>0&&j<32&&angle===0){
        p.lerp(onFinger(f+1,rootRow,8),.5);
        p.x-=2.2;
      }
      return p;
    }
    const pad=hand.name==='Gesture pad';
    const wrist=P(...(pad?playerWrist:wrists));
    const tangent=P(20,-30,pad?-15:14).normalize();
    const wide=tangent.clone().cross(P(0,0,1)).normalize();
    const up=wide.clone().cross(tangent).normalize();
    const n=20;
    // Keep equal spacing over each knuckle at the distal end, rolling into
    // an ellipse near the wrist and a soft rising arch across the tendons.
    const paths=Array.from({length:sides},(_,i)=>{
      const a=i*PI/32,c=cos(a),s=sin(a),f=(abs(i-32)-16)/16;
      const first=wrist.clone().addScaledVector(wide,43*c).addScaledVector(up,32*s);
      const end=split(i);
      const metacarpal=P(-34-19*f*f-5*f,1+52*f,-5-6*f*f);
      const root=metacarpal.clone();
      const height=(s<0?-1:1)*sqrt(max(0,1-f*f));
      root.z+=height*(s<0?23:18);
      const edge=end.clone().lerp(root,.64);
      const flesh=pow(abs(s),.7)*(s<0?-1:1);
      edge.z+=1.6*flesh;
      return new T.CatmullRomCurve3([
        first,
        first.clone().addScaledVector(tangent,18),
        P((pad?-103:-108)+31*c-6*s,(pad?77:59)+31*c+7*s,(pad?19:-36)+33*s),
        P(-89+20*c-4*s,(pad?46:33)+45*c+5*s,(pad?8:-20)+34*s),
        P(-71+9*c-7*f*f-s,(pad?21:12)+53*(.62*c+.38*f),(pad?-2:-12)+30*(.57*s+.43*height)),
        root,edge.lerp(end,.19),end
      ],false,'catmullrom',.38);
    });
    let ring;
    for(let j=0;j<=n;j++){
      const t=j/n,top=[];
      for(let i=0;i<sides;i++){
        if(j===n&&i>32&&i%8===0){top.push(top[64-i]);continue}
        top.push(node(paths[i].getPoint(t),i/64,t===1?.2:t,1,.14*smooth(.44,.97,t)));
      }
      if(ring)bridge(ring,top);
      ring=top;
    }
    for(let f=0;f<4;f++){
      const start=regions.length;
      const base=(3-f)*8;
      let ringA=Array.from({length:16},(_,i)=>ring[(i<=8?base+i:64-base-16+i)%64]);
      for(let k=rootRow+1;k<=30;k++){
        const t=k/30;
        const ringB=Array.from({length:16},(_,i)=>{
          const p=onFinger(f,k,i);
          return node(p,i/16,t,2,mix(.14,specs[f].rows[k].warm,smooth(.2,.36,t)));
        });
        bridge(ringA,ringB);ringA=ringB;
      }
      for(let k=1;k<15;k++)index.push(ringA[0],ringA[k+1],ringA[k]);
      ranges.push([start,regions.length]);
    }
    const g=new T.BufferGeometry();
    for(const [key,data,count] of [['position',positions,3],['uv',uv,2],['color',colors,3],['region',regions,1]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,count));
    g.setIndex(index);g.computeVertexNormals();
    const surface=mesh(hand,'Palm and fingers',g,skin);
    surface.frustumCulled=false;
    return {g,ranges};
  }
  function sculpt(shape){
    const hand=new T.Group();hand.name='Gesture '+shape;
    const pad=shape==='pad',binding=shape==='binding',holding=shape==='margin',turn=shape==='turn';
    const touch=shape==='scratch',book=shape==='page'||shape==='resting'||binding||holding,game=shape==='keys',support=shape==='cradle';
    const fist=shape==='handle';
    const bend=touch?0:book?.16:game?.52:fist?1:support?.22:.46;
    const specs=[];
    function finger(name,path,size,nailSize){
      const pivot=joint(hand,name+' joint',...path[0].slice(0,3));
      const pts=path.map(([x,y,z,r,b,w])=>[x-path[0][0],y-path[0][1],z-path[0][2],r*size,(b??r)*size,w]);
      const {rows}=loft(pivot,name,pts,30);
      const tip=pts.at(-1);
      const {o:bed,v:across,z:up,rz}=rows[23];
      const tangent=rows[28].o.clone().sub(rows[17].o).normalize();
      const nailCenter=bed.clone().addScaledVector(up,rz-1.15).addScaledVector(tangent,1);
      const n=ball(pivot,name+' nail',...coord(nailCenter),12.2*nailSize,7.55*nailSize,2.28,nail);
      const basis=new T.Matrix4().makeBasis(tangent,across.clone().negate(),up);
      n.quaternion.setFromRotationMatrix(basis);
      ball(n,'Pearl highlight',.18,-.27,.86,.39,.115,.075,milk);
      return {pivot,tip:tip.slice(0,3),rows};
    }
    for(let j=0;j<4;j++){
      const x=[-34,-22,-27,-43][j], y=[-39,-12,15,39][j], z=[-4,0,-2,-9][j];
      const length=[122,124,111,95][j],size=[.91,.98,.91,.79][j],spread=[-.122,-.076,-.03,.074][j];
      const r=pad?[.18,.24,.35,.46][j]:turn?[.11,.54,.84,.95][j]:binding?[.16,.1,.21,.43][j]:holding?[.18,.17,.24,.36][j]:touch&&j>=2?1:touch?.06:bend;
      const L=length*(touch&&j>=2?.46:mix(1,.59,r));
      const d=touch&&j<2?(j===0?-.3:-.24):fist?-.11:book?-.24:support?-.01:-.2;
      const sy=d+spread*(binding?1.06:.77)+(turn&&j>0?.18:0);
      const curve=pad?[4,4,4,9][j]:turn?[12,44,65,71][j]:binding?[3,1,3,11][j]:holding?[5,5,5,6][j]:touch&&j<2?31:book?1:game?68:fist?65-5*j:84*r;
      const roll=touch&&j>=2?8:touch&&j<2?12:book?8:fist?6:10-j;
      const route=[
        [x-22,y+8,z-3,15,14,.16],[x,y,z,16,14,.43],
        [x+L*.21,y+L*sy*.21-roll*.44,z+5,14.2,13,.16],
        [x+L*.43,y+L*sy*.43-roll,z+7,13.7,12.5,.45],
        [x+L*.64,y+L*sy*.64-roll*.92,z+5-curve*.23,12.65,11,.13],
        [x+L*.79,y+L*sy*.79-roll*.62,z+4-curve*.52,11.65,10.8,.43],
        [x+L*.92,y+L*sy*.92-roll*.31,z-curve*.8,10.8,9.95,.38],
        [x+L*.986,y+L*sy*.986,z-curve,7.2,6.8,.49],
        [x+L,y+L*sy+1,z-curve-3,.55,.64,.6]
      ];
      specs.push(finger(fingers[j],route,size,size));
    }
    const top=book?-61:game?-83:support?-74:fist?-76:-73;
    // Opposition changes with the grip. The distal pad sits on the inside
    // of the page block, leaving four fingers on the cloth outside.
    let thumb=[
      [-101,44,-34,14,15,.16],[-92,5,-42,27,26],[-78,-26,-45,23,21,.1],
      [-61,-45,-45,19,18,.22],[-42,top+22,-46,17,16,.34],
      [-22,top+9,-48,16,15,.16],[-8,top+3,-46,14.2,13,.28],
      [1,top,-45,10,10,.45],[5,top+1,-44,1,1,.47]
    ];
    if(holding||binding){
      thumb=[
        [-101,44,-34,14,15,.16],[-92,5,-42,26,24],[-88,-21,-59,22,21,.1],
        [-72,-37,-70,19,18,.22],[-49,-44,-75,17,16,.34],
        [-25,-50,-77,16,15,.16],[-6,-54,-77,14.2,13,.28],
        [6,-57,-77,10,10,.45],[12,-58,-76,1,1,.47]
      ];
      if(binding)for(let i=2;i<thumb.length;i++){
        const f=smooth(1,7,i);
        thumb[i][0]-=f*21;thumb[i][1]-=f*24;thumb[i][2]-=f*15;
      }
    }
    if(turn)thumb=[
      [-101,44,-34,14,15,.16],[-90,4,-40,26,24],[-72,-18,-48,22,20,.11],
      [-44,-36,-46,19,18,.22],[-18,-45,-42,17,16,.34],[2,-55,-36,15,14,.16],
      [18,-61,-30,14,13,.28],[26,-63,-29,10,10,.45],[32,-65,-28,1,1,.47]
    ];
    if(pad)thumb=[
      [-90,54,0,15,14,.16],[-79,22,-28,25,24],[-65,-6,-65,23,22,.1],
      [-54,-22,-84,19,19,.22],[-24,-28,-89,18,17,.34],
      [1,-30,-91,17,16,.16],[21,-29,-89,15,14,.28],
      [32,-27,-86,10,10,.45],[37,-26,-83,1,1,.47]
    ];
    if(shape==='resting')thumb=[
      [-101,44,-34,14,15,.16],[-100,12,-29,25,24],[-98,-16,-27,21,20,.1],
      [-90,-41,-24,19,18,.22],[-76,-55,-21,17,16,.34],
      [-65,-66,-17,16,15,.16],[-53,-76,-14,14.2,13,.28],
      [-46,-82,-14,10,10,.45],[-42,-87,-14,1,1,.47]
    ];
    finger('Thumb',thumb,1,1.17);
    return {hand,specs,...joinDigits(hand,specs)};
  }
  function makeArm(side){
    const mount=joint(table,side<0?'Right arm':'Left arm');
    const palm=joint(mount,'Carpus');
    const mirror=joint(palm,'Palm chirality');mirror.scale.x=-side;
    const forearm=joint(mount,'Forearm axis');
    const cross=new T.Matrix4();
    const limbMesh=surface(mount,'Continuous forearm',sides,21,(u,v)=>[u,v,0,u,v,1,1,1],skin);
    region(limbMesh.geometry,0);
    const forePos=limbMesh.geometry.attributes.position;
    const ox=P(),oy=P(),oz=P(),vec=P(),curve=new T.CubicBezierCurve3();
    limbMesh.frustumCulled=false;
    let playing=0;
    function alignArm(wrist,far,scale,inside=false){
      const B=P(...wrist),D=P(...far);
      cross.copy(table.matrixWorld).invert().multiply(mirror.matrixWorld);
      const along=P(-20,30,mix(-14,15,playing)).transformDirection(cross);
      const length=B.distanceTo(D);
      const tangent=Math.min(length*.32,98);
      curve.v0.copy(B);curve.v1.copy(B).addScaledVector(along,tangent);
      curve.v3.copy(D);curve.v2.lerpVectors(D,B,.37).addScaledVector(along,tangent*.6);curve.v2.z+=inside?0:48;
      oz.set(0,0,1).transformDirection(cross);
      const axis=oz.clone();
      for(let j=0;j<=21;j++){
        const t=pow(j/21,1.46),base=curve.getPoint(t),dir=curve.getTangent(t);
        ox.copy(dir).cross(axis).normalize();oy.copy(ox).cross(dir).normalize();axis.copy(oy);
        const r=scale*(inside?43+2*t:43+18*smooth(0,.74,t)+11*sin(t*1.96));
        const d=scale*(inside?32+7*t:32+24*smooth(0,.64,t)+9*sin(t*2.01));
        for(let i=0;i<=sides;i++){
          const a=i*2*PI/sides;
          vec.copy(base).addScaledVector(ox,r*cos(a)).addScaledVector(oy,d*sin(a));
          forePos.setXYZ(j*(sides+1)+i,vec.x,vec.y,vec.z);
        }
      }
      forePos.needsUpdate=true;limbMesh.geometry.computeVertexNormals();
      // Match the lighting at the wrist in both mirrored coordinate frames.
      const wristNormals=styles[which].geometry.attributes.normal;
      const normal=limbMesh.geometry.attributes.normal;
      for(let i=0;i<=sides;i++){
        const j=side<0?(sides*1.5-i)%sides:i%sides;
        vec.fromBufferAttribute(wristNormals,j).transformDirection(cross);
        normal.setXYZ(i,vec.x,vec.y,vec.z);
      }
      normal.needsUpdate=true;
      return curve;
    }
    const sleeveMat=mat(0x811834,.97);
    const cuffMat=mat(0xffebd5,.86);
    cuffMat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 n=normalize(normal);
        float fleece=fract(sin(dot(floor(gl_FragCoord.xy*1.22),vec2(12.9898,78.233)))*8798.151);
        outgoingLight*=.936+.125*fleece;
        outgoingLight+=vec3(.09,.07,.032)*pow(1.-abs(n.z),2.);
        #include <opaque_fragment>
      `);
    };
    const shirtTex=S.tex(256,512,(c,w,h)=>{
      const img=c.createImageData(w,h);let rnd=13;
      for(let i=0;i<w*h;i++){
        rnd=(rnd*16807)%2147483647;
        const x=i%w,y=Math.floor(i/w);
        const val=235+10*cos(x*1.45+.43*sin(y*.67))+7*sin(y*1.9)+16*(rnd/2147483647-.5);
        img.data.set([val,val,val,255],4*i);
      }
      c.putImageData(img,0,0);
    });
    sleeveMat.map=shirtTex;
    const wool={value:0};
    sleeveMat.customProgramCacheKey=()=> 'cable-and-cashmere';
    sleeveMat.onBeforeCompile=s=>{
      s.uniforms.fibre=wool;
      s.fragmentShader='uniform float fibre;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 n=normalize(normal);
        vec2 p=vMapUv;
        if(fibre>.5){
          float rope=p.x*56.55;
          float loop=p.y*37.7;
          float stitches=cos(rope*2.+1.8*sin(loop))*cos(loop*.5);
          float seam=sin(rope+.66*sin(loop+1.57));
          if(fibre<1.5){
            outgoingLight*=1.+.091*stitches+.054*seam;
            outgoingLight+=vec3(.096,.075,.057)*pow(max(0.,seam),3.);
          }else{
            float woven=cos(p.x*249.+sin(p.y*179.))*cos(p.y*219.);
            outgoingLight*=1.+.176*woven;
            outgoingLight+=vec3(.016,.015,.014)*pow(max(0.,woven),2.);
          }
        }
        float q=pow(1.-clamp(n.z,0.,1.),3.);
        float rim=smoothstep(.35,.97,dot(n,normalize(vec3(-1.,.25,.1))));
        outgoingLight=outgoingLight*(1.+.45*rim)+.28*rim*q*vec3(1.,.46,.25);
        #include <opaque_fragment>
      `);
    };
    const armShape=joint(forearm,'Sleeve');
    const expF=(x,a,d)=>Math.exp(-((x-a)**2)/(d*d));
    const sleeve=surface(armShape,'Sleeve folds',84,34,(s,t)=>{
      const a=2*PI*s;
      const r=53+40*t+(3+5*t)*sin(9*a+.94*cos(8*t+a))+sin(3*a-4*t)*5
        +8.9*expF(t,.24,.14)*cos(t*36+2.9*sin(a*3)) +3*sin(16*t+sin(4*a))+10*expF(t,.27,.16);
      return [r*sin(a),(t-.5)*430,r*cos(a)];
    },sleeveMat);
    const cuff=joint(mount,'Cuff');
    const silk=joint(cuff,'Turned cuff');
    surface(silk,'Ribbing',120,24,(s,t)=>{
      const a=2*PI*s,r=61+8*sin(PI*t)+1.4*cos(38*a)+t*4.5;
      return [r*sin(a),85*t-9,r*cos(a)];
    },cuffMat);
    ring(silk,'Braid',0,-9,0,60,4.4,cuffMat);ring(silk,'Braid',0,76,0,66,4.6,cuffMat);
    mesh(silk,'Lining',new T.CylinderGeometry(59,64,82,48),mat(0xe2bb98,.97),0,34);
    ring(silk,'Inner fold',0,-8,0,49.6,10.3,cuffMat);
    ring(silk,'Gilt welt',0,54,0,71,2.15,gold);
    ring(silk,'Gilt welt fine',0,59,0,70.5,1.3,gold);
    const bracelet=joint(cuff,'Pearls');
    ring(bracelet,'Thread',0,0,0,46.6,1.6,gold);
    for(let i=0;i<19;i++){
      const a=i/19*PI*2;
      ball(bracelet,'Seed pearl',sin(a)*46.5,0,cos(a)*46.5,6.65,6.65,6.65,i%6?pearl:gold);
    }
    // Blend the actual finger meshes and nail frames through a hand-off.
    const styles={};let which=null,style=null;
    const localPoint=P(),bentPoint=P();
    function transition(pose,to,f){
      if(!to)return;
      const base=styles[pose];
      if(!base.mix){
        const dest=owned[to]??=sculpt(to);
        // Own a private copy for each animated hand. Neither the opposite hand
        // nor the next performance should inherit the previous frame's bends.
        const palmMesh=base.hand.getObjectByName('Palm and fingers');
        base.geometry=palmMesh.geometry=palmMesh.geometry.clone();
        const nails=base.specs.map((spec,i)=>{
          const n=spec.pivot.children[0];
          return {n,end:dest.specs[i].pivot.children[0],old:n.position.clone(),q:n.quaternion.clone(),
            start:spec.tip.slice(),finish:dest.specs[i].tip.slice()};
        });
        const thumb=base.hand.getObjectByName('Thumb'),other=dest.hand.getObjectByName('Thumb');
        thumb.geometry=thumb.geometry.clone();
        for(const key of ['position','normal']){
          thumb.geometry.morphAttributes[key]=[other.geometry.attributes[key]];
        }
        thumb.updateMorphTargets();
        const nail=base.hand.getObjectByName('Thumb nail');
        base.mix={nails,dest:dest.g.attributes.position.array,thumb,nail,end:dest.hand.getObjectByName('Thumb nail'),
          initial:nail.position.clone(),orient:nail.quaternion.clone()};
      }
      const angle=base.specs[0].pivot.rotation.y;
      if(base.mix.previous===f&&base.mix.angle===angle)return;
      base.mix.previous=f;base.mix.angle=angle;
      const pos=base.geometry.attributes.position;
      const {nails,dest,thumb,nail,end:thumbEnd,initial,orient}=base.mix;
      thumb.morphTargetInfluences[0]=f;
      nail.position.lerpVectors(initial,thumbEnd.position,f);
      nail.quaternion.slerpQuaternions(orient,thumbEnd.quaternion,f);
      for(let i=0;i<dest.length;i++)pos.array[i]=mix(base.source[i],dest[i],f);
      for(const [j,p] of nails.entries()){
        p.n.position.lerpVectors(p.old,p.end.position,f);
        p.n.quaternion.slerpQuaternions(p.q,p.end.quaternion,f);
        base.specs[j].tip=p.start.map((v,k)=>mix(v,p.finish[k],f));
        if(j>=2)continue;
        const pivot=base.specs[j].pivot,[start,end]=base.ranges[j];
        for(let i=start;i<end;i++){
          const weight=smooth(0,6,1+Math.floor((i-start)/16));
          localPoint.fromBufferAttribute(pos,i);
          bentPoint.copy(localPoint).sub(pivot.position).applyQuaternion(pivot.quaternion).add(pivot.position);
          localPoint.lerp(bentPoint,weight);
          pos.setXYZ(i,localPoint.x,localPoint.y,localPoint.z);
        }
      }
      pos.needsUpdate=true;
      base.geometry.computeVertexNormals();
    }
    function select(pose){
      if(pose===which)return;
      if(!styles[pose]){
        if(!owned[pose])owned[pose]=sculpt(pose);
        const src=owned[pose], hand=src.hand.clone();
        const specs=src.specs.map(({pivot,tip})=>({pivot:hand.getObjectByName(pivot.name),tip}));
        const obj=hand.getObjectByName('Palm and fingers');
        styles[pose]={hand,specs,geometry:obj.geometry,source:src.g.attributes.position.array,ranges:src.ranges};mirror.add(hand);
      }
      if(which)styles[which].hand.visible=false;
      styles[pose].hand.visible=true;
      which=pose;
    }
    function place({pose='hold',at,rot=[0,0,0],scale=.94,bend=0,elbow=null,touch=false,to=null,curl=0,basis=null,press=0,pinch=null}){
      mount.visible=true;select(pose);
      const current=readOutfit()||'knit';
      const [base,accent,type]=wardrobe[current]||wardrobe.knit,long=type!=='lace';
      if(style!==current){
        style=current;sleeveMat.color.set(base);cuffMat.color.set(accent);
        wool.value=type==='wool'?1:type==='tweed'?2:0;
        sleeveMat.emissive.set(type==='wool'?0xc99b82:type==='tweed'?0x473047:0x5e1822);
        sleeveMat.emissiveIntensity=type==='wool'?.42:.17;
        armShape.visible=long;silk.visible=long;bracelet.visible=!long&&side===1;
        limbMesh.visible=true;
      }
      const {specs}=styles[pose];
      for(const [j,entry] of specs.entries()){
        entry.pivot.rotation.set(j<2?bend*.14:0,j<2?bend*(j?.93:1.23):0,j<2?-(j===0?.41:.51)*bend:0,'ZYX');
      }
      transition(pose,to,curl);
      if(pose==='pad')styles[pose].hand.getObjectByName('Thumb joint').rotation.y=-press*.054;
      palm.scale.setScalar(scale);
      rotate(palm,...rot);
      if(basis){
        const relative=mount.getWorldQuaternion(new T.Quaternion()).invert().multiply(basis.getWorldQuaternion(new T.Quaternion()));
        palm.quaternion.premultiply(relative);
      }
      set(palm,...at);
      if(touch||pinch){
        const finger=specs[0];
        const tip=P(...local(finger.pivot,...finger.tip));
        const delta=P(...(pinch?.at||at)).sub(tip);
        if(pinch)delta.multiplyScalar(pinch.weight).add(P(...pinch.offset));
        palm.position.add(delta);
      }
      const tips=specs.map(({pivot,tip})=>local(pivot,...tip));
      S.contact(side,local(mirror,-50,5,0),tips);
      playing=pose==='pad'?1-curl:0;
      const wrist=local(mirror,...wrists.map((v,i)=>mix(v,playerWrist[i],playing)));
      const far=elbow||[side<0?300:1040,1370,210];
      const start=P(...wrist),end=P(...far);
      const len=max(31,start.distanceTo(end));
      const dir=end.clone().sub(start).normalize();
      const extra=start.clone();
      const atCuff=start.clone().addScaledVector(dir,long?16:31);
      forearm.position.copy(extra.add(end).multiplyScalar(.5));
      forearm.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),dir);
      if(long){
        alignArm(wrist,coord(start.clone().addScaledVector(dir,92)),scale,true);
      }else{
        const path=alignArm(wrist,far,scale);
        atCuff.copy(path.getPoint(.093));dir.copy(path.getTangent(.093));
      }
      const extension=long?44:0;
      armShape.scale.y=max(1,len-extension)/430;armShape.position.y=-extension*.5;
      cuff.position.copy(atCuff);cuff.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),dir);
      cuff.scale.setScalar(long?scale*.52+.48:scale*.997);
    }
    return {place,hide:()=>mount.visible=false,where:()=>local(palm),guide:()=>styles[which]?.specs.map(o=>local(o.pivot,...o.tip)),mount};
  }
  const hands=[makeArm(-1),makeArm(1)];
  const hide=()=>hands.forEach(h=>h.hide());
  hide();return {left:hands[0],right:hands[1],hide};
};
