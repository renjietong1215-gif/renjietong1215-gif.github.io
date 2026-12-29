// Articulated side and over-the-shoulder views, in the same coordinates as
// the desk, hands and glass. The lens is orthographic throughout. Turning the
// head, aiming the upper body and orbiting the lens are independent motions.
window.makeRoomViews=(S,dye)=>{
  'use strict';
  const {T,P,scene,canvas,camera,renderer,table,root,set,local,joint,mesh,tex,flat,mat,ball,pipe,surface,
    clamp,mix,smooth,windowed:win,gold,pearl,readOutfit}=S;
  const {sin,cos,abs,sqrt,min,max,PI,exp}=Math;
  const gauss=x=>exp(-x*x);
  const dressing=window.SakuraTailoring.patterns;
  let load,pending=false,failed=false,model,alt=null,shutter=0,focus,chosen=-1;
  const pivot=P(),ray=P();
  const poses={
    // eye-level azimuth, elevation, centre of the arc in desk space
    brew:[.085,.097,282],sip:[-.084,.023,195],cat:[.059,.048,236],game:[-.054,.038,286],
    offer:[.031,-.018,482],read:[.072,.026,332],wave:[-.057,.015,251],curtain:[.078,.031,301],
    flower:[-.075,.054,225],ribbon:[-.034,.016,180],bubbles:[.049,.023,210],
    nap:[-.078,.036,219],chime:[-.075,.022,188],fan:[.077,.053,226],
    orrery:[.056,.102,310],sky:[-.078,.068,266]
  };
  function loadAtlas(){
    if(load&&!failed)return load;
    pending=true;failed=false;
    load=new Promise(resolve=>{
      const img=new Image();
      img.onload=()=>{
        const sheet=new T.Texture(img);
        sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=4;sheet.needsUpdate=true;
        model=build(sheet);pending=false;resolve(true);
      };
      img.onerror=()=>{failed=true;pending=false;resolve(false)};
      img.src='assets/turn.webp';
    });
    return load;
  }
  // The view lanes meet at shared neck and shoulder joints. In the two
  // seated views every wrist target is measured from that rotated skeleton.
  function plan(a,s,act){
    const custom=a?.state?.facing;
    const w=custom&&model?a.w:0;
    const desk=custom==='desk',glass=custom==='window';
    const t=a?.t||0,d=t-(a?.state?.start||0);
    const aim=clamp(s.turn||0,-.56,.56)/.56;
    const rise=clamp(s.elevation||0,-1,1);
    const use=w>0&&model;
    const lens=a?(poses[a.id]||[0,0,190]):[0,0,190];
    let az=lens[0]*(a?.w||0),el=lens[1]*(a?.w||0),axis=lens[2],height=0;
    let yaw=0,body=0,tip=0;
    if(use){
      const point=glass?a.state.xy:[0,0];
      const turning=desk?smooth(.02,.83,w):smooth(.025,.843,w);
      const weight=desk?smooth(.025,.96,w):smooth(.085,.956,w);
      const watch=glass?win(d,8.38,9.62,10.53,12.17):0;
      const angle=(glass?2.315+.00057*point[0]+.185*watch:1.536-.052*(a.state.line||0));
      yaw=angle*turning;
      body=(desk?1.451:2.234)*weight;
      tip=turning*(desk?-.49+.183*(a.state.think||0)-.051*(a.state.line||0):-.021-.00047*point[1]+.093*watch);
      az=desk?.052*w:-.065*w;
      el=desk?.286*w:.018*w;
      axis=desk?14:17;
      height=(desk?76:0)*w;
      alt={t,d,desk,turning,weight,yaw,body,tip,watch,w,act,parent:a.parent,still:s.still};
      // The original frontal armature shares the centre of the spin
      // until the near cheek begins to pass in front of the far eye.
      act.shift=(act.shift||0)-212*weight;
      act.torso=.083*turning;
      act.look=max(act.look||0,.96*turning);
    }else alt=null;
    const strength=desk?.126:glass?.143:.114;
    const side=clamp(-aim*strength+(s.orbit||0),-.183,.183);
    const up=clamp(rise*.127+(s.vantage||0),-.13,.151);
    az=clamp(az+side,desk?-.137:-.172,desk?.192:.172);
    // Allow more pitch at eye level. Leaning over a book already gives
    // us a view of the crown, so leave room to see her eyes and hands.
    const bow=smooth(.205,.393,(act.lean||0)+(act.neck||0));
    const pitch=desk?1-.31*w:glass?1:1-.59*bow;
    el=clamp(el+up*(up>0||desk?pitch:1),-.115,desk?.403:.175-.087*bow);
    pivot.set(0,-height*.002,axis*.002);
    ray.set(sin(az)*cos(el),sin(el),cos(az)*cos(el));
    const zoom=desk?1-.094*w:1-.026*smooth(.094,.173,abs(az))-.016*smooth(.062,.169,abs(el));
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    camera.position.copy(pivot).addScaledVector(ray,10);
    camera.lookAt(pivot);camera.updateMatrixWorld();
    focus={az,el,height};
    return act;
  }

  // Masks are material channels. Red isolates the skull and the two falls
  // from the reference collar. Green carries the hair dye and blue the silk.
  function channels(){
    const result=tex(1536,1024,c=>{
      const paint=(color,path)=>{c.fillStyle=color;c.fill(new Path2D(path))};
      const face=[
        'M169 306Q211 294 271 272Q311 247 322 137Q359 151 371 285L399 206Q402 226 436 266L442 364L396 457L352 448L302 531L197 510L226 432L219 371Q170 366 169 306Z',
        'M217 301Q236 267 274 291L318 298Q355 270 376 195L392 151Q440 185 425 287L484 324L442 445L342 439L296 535L231 492L234 428L245 353Q208 330 217 301Z',
        'M345 321Q348 284 380 276L370 334L440 266L452 380L401 455L358 478L369 353Q356 345 345 321Z M165 432Q213 471 248 436L232 533L150 519Z'
      ];
      const exclude=[
        'M193 461Q235 486 247 552L253 659L243 734L313 919L392 919L395 768L447 717Q457 669 392 624L333 546L339 443L300 420Z M64 648Q109 581 177 630Q121 668 143 756L74 772Z',
        'M226 398Q254 459 275 526L283 596Q278 643 283 675L295 705L333 738L378 850L511 850L511 458L427 439L354 433L288 416Z M79 655Q109 578 197 634Q154 655 150 698L138 760L100 764Z',
        'M184 431Q199 510 125 601Q80 659 132 730L143 900L217 868L217 739L184 675Q178 569 232 510L260 399Z M337 408Q357 476 382 533L407 563Q418 600 390 628L419 650L444 689L446 743L512 751L512 468L404 435L350 424Z'
      ];
      const bows=[
        'M45 387Q61 359 140 376Q201 366 212 411L194 444L145 398L110 524L58 516L120 407L58 448Z M433 374Q498 376 462 428L438 418L475 506L442 527Q444 475 417 415Z',
        'M80 387Q96 350 180 372Q237 370 258 402L234 445L180 398L151 527L101 508L150 407L100 444Z',
        'M47 386Q63 354 119 373Q165 371 184 404L165 445L120 398L72 495L29 482L89 408L60 433Z M207 387Q225 347 290 374Q351 360 364 402L351 443L299 403L302 519L242 512L263 408L228 433Z'
      ];
      c.fillStyle='#000';c.fillRect(0,0,1536,1024);
      for(let k=0;k<3;k++){
        c.save();c.translate(512*k,0);
        c.beginPath();c.rect(0,0,512,1024);c.clip();c.fillStyle='#ff0';c.fillRect(0,0,512,1024);
        paint('#f00',face[k]);paint('#000',exclude[k]);paint('#f0f',bows[k]);c.restore();
      }
    });
    result.colorSpace=T.NoColorSpace;
    return result;
  }

  function build(sheet){
    const stage=joint(table,'Turned portrait');stage.visible=false;
    const chest=joint(stage,'Rotating shoulder line');
    const head=joint(stage,'Occipital pivot');
    const eyes={value:new T.Vector2()},brooch={value:new T.Color(0xffefdb)},tint={value:0};
    const mask=channels();
    const art=flat(0xffffff,{map:sheet,side:T.DoubleSide,alphaTest:.205});
    art.alphaToCoverage=!!renderer.getContext().getContextAttributes()?.antialias;
    art.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{turnMask:{value:mask},hair:dye,bow:brooch,stain:tint,eyes});
      shader.fragmentShader='uniform sampler2D turnMask; uniform vec3 hair,bow; uniform float stain;uniform vec2 eyes;\n'+
        shader.fragmentShader.replace('#include <map_fragment>',[
          '#include <map_fragment>',
          'vec3 k=texture2D(turnMask,vMapUv).rgb;',
          'vec2 px=vec2(vMapUv.x*1536.,(1.-vMapUv.y)*1024.);',
          'vec3 col=diffuseColor.rgb;',
          'float l=dot(col,vec3(.30,.55,.15));',
          'vec3 base=vec3(.9131,.25818,.38643);',
          'vec3 dye=mix(hair*l*1.86,mix(hair,vec3(1.),smoothstep(.53,1.,l)),smoothstep(.33,.55,l));',
          'vec3 silk=bow*(.16+1.27*l)+vec3(1.,.83,.74)*.37*pow(l,5.);',
          'col=mix(col,dye,smoothstep(.018,.31,distance(hair,base))*k.g);',
          'col=mix(col,silk,k.b*stain);',
          // A narrow eyelid over the profile eye, with a soft painted crease.
          'vec2 a=(px-vec2(891.,277.))/vec2(34.,22.);',
          'if(px.x>848.&&px.x<923.&&abs(a.y)<1.42){',
          '  float xx=a.x;float y=a.y+.33*xx;',
          '  float arc=1.-xx*xx;',
          '  float edge=smoothstep(-.11,.04,arc);',
          '  float lash=mix(-.72*arc,.56*arc,eyes.x);',
          '  float region=edge*smoothstep(-1.21,-.83,y)*(1.-smoothstep(.48,.84,y));',
          '  vec3 skin=mix(vec3(.89,.462,.338),vec3(1.,.61,.49),smoothstep(-.63,.72,y));',
          '  float lid=1.-smoothstep(lash-.09,lash+.06,y);',
          '  float line=1.-smoothstep(.046,.184,abs(y-lash));',
          '  col=mix(col,skin,region*max(lid,smoothstep(.77,1.,eyes.x)));',
          '  col=mix(col,vec3(.179,.048,.027),.96*line*edge);',
          '}',
          'diffuseColor.rgb=col;diffuseColor.a*=k.r;'
        ].join('\n'));
    };

    // A cranial section, cheekbone, chin, bridge, eye sockets and a pair
    // of deep, spiralling locks. Three separately UV-unwrapped poses share
    // the same sized skull, nape pivot and chains of hair joints.
    function buildHead(k){
      const group=joint(head,['Three-quarter','Profile','Back of head'][k]);
      const center=[262,262,255][k],ballX=[285,258,262][k];
      const map=surface(group,'Sculpted crown',96,164,(u,v)=>{
        const x=2+508*u,y=1023*v;
        const i=(x-ballX)/227,j=(y-239)/224;
        const dome=215*sqrt(max(.002,1-i*i-j*j));
        const cheek=gauss((x-[326,358,394][k])/99)*gauss((y-336)/93);
        const bridge=k===2?0:gauss((x-(k?441:398))/40)*gauss((y-313)/53);
        const orbit=gauss((x-[318,376,446][k])/49)*gauss((y-278)/32);
        const jaw=100*gauss((x-351)/74)*gauss((y-408)/48);
        const skull=dome+38*cheek+14*bridge-13*orbit+jaw*.46;
        const right=x>(k===0?331:k===1?516:194);
        const length=y-398;
        const centre=k===0?right?415:139:k===1?right?352:191:right?318:106;
        const wave=29*sin(length*.022+1.77*k+(right?PI:0));
        const curl=(x-centre-wave)/(right&&k===0?94:137);
        const deep=k===1?412:k===0&&right?-88:k===2&&right?368:281;
        const lock=deep+54*sqrt(max(.003,1-curl*curl))+26*cos(length*.019+.72*curl)+10*sin(.058*x+.024*length);
        const strand=k===2?1-smooth(326,374,x):k===1?1-smooth(217,304,x):max(1-smooth(198,262,x),smooth(388,447,x));
        const nape=mix(smooth(442,562,y),smooth(343,448,y),strand);
        const z=mix(skull,lock,nape);
        return [x-center,y-425,z, (k*512+x)/1536,y/1024];
      },art);
      const bones=[new T.Bone()],groups=[];
      for(const side of [-1,1]){
        const x=(k===0?side<0?145:421:k===1?side<0?192:350:side<0?116:309)-center;
        const z=k===0&&side>0?-30:k===1?404:332;
        const chain=[];
        for(let q=0;q<3;q++){
          const bone=new T.Bone();
          bone.name=['Silk knot','Hair middle','Hair ends'][q];
          bone.position.set(q?0:x,q?-182:34,q?0:z);
          (q?chain[q-1]:bones[0]).add(bone);bones.push(bone);chain.push(bone);
        }
        groups.push(chain);
      }
      const geo=map.geometry,ids=[],weights=[],p=geo.attributes.position;
      for(let n=0;n<p.count;n++){
        const x=p.getX(n)+center,y=425-p.getY(n),right=x>(k===0?331:k===1?516:194);
        const i=right?4:1;
        const strand=k===2?1-smooth(335,384,x):k===1?1-smooth(234,300,x):max(1-smooth(198,262,x),smooth(391,437,x));
        const a=mix(smooth(463,526,y),smooth(381,455,y),strand),b=smooth(532,663,y),c=smooth(723,873,y);
        ids.push(0,i,i+1,i+2);weights.push(1-a,a-b,b-c,c);
      }
      geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
      geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
      const skin=new T.SkinnedMesh(geo,art);
      skin.name='Head, hair and bows';skin.frustumCulled=false;
      group.remove(map);group.add(skin);skin.add(bones[0]);
      skin.bind(new T.Skeleton(bones));
      // Neck seam is under the chin. Nodes are scaled once at the pivot.
      group.visible=false;
      return {group,groups};
    }
    const faces=[0,1,2].map(buildHead);

    const tops={
      knit:[0xffe6cb,0xd8b8a0,0x9b5a58],lilac:[0xc79eca,0xf6d1df,0xbc84c1],
      garnet:[0x7c102a,0xfff4eb,0x7c163e],maple:[0xbb7950,0xdec094,0x60352f],
      iris:[0x242845,0xdbc6b3,0x292b52],magnolia:[0x124334,0xc4aa70,0x153e34],
      rose:[0xf5a4af,0xffe3cb,0xd65f78],jade:[0xa5cdbb,0xffedd1,0x78b9a4],
      solstice:[0xffc475,0xfff4d9,0xeaa951],nocturne:[0x463354,0xeaded1,0x413050],
      hydrangea:[0xafa9e1,0xe5e8ff,0x899ce5],pearl:[0xfadfcf,0xfff6e2,0xfbe8cd],
      moon:[0xa2a5c2,0xe1dfef,0x293053],celeste:[0x555478,0xf6cd7d,0x3c3c69]
    };
    const skin=mat(0xffc8af,.76,.023,{emissive:0xffac92,emissiveIntensity:.32});
    // The facing panel uses the same embroidery, buttons and knitted
    // bands as the frontal outfit. Each atlas is registered on its
    // centre seam and the fabric at the hollow of the neckline.
    const insets={
      knit:[746,743,.89],iris:[766,792,.86],maple:[746,684,.89],
      rose:[741,788,.81],jade:[733,773,.91],nocturne:[742,875,.87],
      magnolia:[700,667,.94],lilac:[748,782,.89],solstice:[732,757,.91],
      hydrangea:[744,751,.89],pearl:[753,800,.89],moon:[739,793,.87],
      celeste:[754,892,.87],garnet:[734,776,.94]
    };
    const weave={value:0},panel={value:null},fit={value:new T.Vector3()};
    function cloth(facing=false){
      const m=mat(0xf4d4bf,.79,.08,{side:T.DoubleSide});
      m.customProgramCacheKey=()=>facing?'Front inset':'Turned bodice';
      m.onBeforeCompile=s=>{
        s.uniforms.fabric=weave;
        s.vertexShader='varying vec2 stitches;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n stitches=uv;');
        s.fragmentShader='varying vec2 stitches;uniform float fabric;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
          'vec2 p=stitches;',
          'float sh=1.-abs(normal.z);',
          'float r=p.x*171.+1.1*sin(p.y*31.+p.x*19.);',
          'float lines=sin(r*.5);',
          'float fleck=fract(sin(dot(floor(p*vec2(1570.,823.)),vec2(88.341,45.16)))*2345.318);',
          'float wool=cos(r*2.+2.*sin(p.y*101.))*cos(p.y*50.);',
          'float threads=.5+.5*cos(r*1.83)*sin(p.y*887.);',
          'outgoingLight*=.911+.033*lines+.095*fleck+.069*threads;',
          'if(fabric>1.5)outgoingLight*=.93+.13*fleck+.083*wool;',
          'else if(fabric>.5)outgoingLight*=.91+.098*lines+.062*cos(r)+.121*wool;',
          'else outgoingLight+=vec3(.179,.143,.106)*pow(max(0.,dot(normal,vec3(-.32,.65,.64))),12.)+.033*pow(max(0.,lines),8.);',
          'outgoingLight+=pow(sh,3.)*vec3(.19,.126,.093);',
          'outgoingLight*=1.-.2*pow(sh,5.);',
          '#include <opaque_fragment>'
        ].join('\n'));
        if(facing){
          Object.assign(s.uniforms,{frontPanel:panel,registration:fit});
          s.vertexShader='varying vec3 panelPoint;\n'+s.vertexShader.replace('stitches=uv;',
            'stitches=uv;panelPoint=vec3(position.x,-position.y,cos(6.283185*uv.x));');
          s.fragmentShader='varying vec3 panelPoint; uniform vec3 registration; uniform sampler2D frontPanel;\n'+
            s.fragmentShader.replace('#include <opaque_fragment>',[
              'float level=panelPoint.y;',
              'vec2 cut=vec2(registration.x+panelPoint.x*registration.z, registration.y+level*.887);',
              'vec3 pattern=texture2D(frontPanel, vec2(cut.x,1254.-cut.y)/1254.).rgb;',
              'float edge=smoothstep(.24,.78,panelPoint.z)*(1.-smoothstep(1134.,1248.,cut.y));',
              'float foldLight=.76+.22*clamp(normal.z,0.,1.)+.12*lines+.065*fleck;',
              'outgoingLight=mix(outgoingLight,pattern*foldLight,.945*edge);',
              '#include <opaque_fragment>'
            ].join('\n'));
        }
      };
      return m;
    }
    const fabric=cloth(),trim=cloth(),jacket=cloth(true);
    const bust=joint(chest,'Curved back and ribcage');
    const sections=[
      // height below the shoulder pivot, half width, back and front radii, offset
      [-265,77,73,81,1],[-212,82,78,85,0],[-138,78,79,79,0],[-102,84,82,89,1],
      [-67,108,89,106,3],[-39,190,104,117,3],[-19,240,116,129,2],
      [7,271,128,138,1],[55,276,142,156,-5],[107,267,150,177,-7],[153,252,149,202,-9],
      [229,245,148,234,-10],[272,242,145,228,-10],[310,236,137,209,-10],
      [391,209,132,158,-10],[452,205,132,148,-13],[540,213,143,153,-10],[715,270,147,172,-9],[961,346,218,213,-11]
    ];
    function cross(h){
      let i=0;
      while(i<sections.length-2&&sections[i+1][0]<h)i++;
      const a=sections[i],b=sections[i+1],f=clamp((h-a[0])/(b[0]-a[0]));
      return a.map((v,j)=>mix(v,b[j],f));
    }
    function profile(a,h,add){
      const [,width,back,front,dz]=cross(h),f=cos(a);
      const cut=add?5.2*sin(a*14+h*.005+.31*sin(h*.032))*smooth(-38,126,h)
        +2.42*sin(h*.035+sin(a*5.2))*smooth(152,498,h)+1.53*sin(a*22+.014*h):0;
      const z=(f>0?front:back)+add+cut;
      return [(width+add+cut)*sin(a),h,dz+z*f];
    }
    // Continuous rings from just below the ear to the shoulders. The
    // clavicle end rotates with the torso and the top with the head.
    const neck=surface(stage,'Nape',64,32,(u,v)=>[u,v,0],skin);
    neck.frustumCulled=false;
    function nape(){
      const neckBase=P(...local(chest,0,-83,0)),top=P(...local(head,3,-132,-1));
      const p=neck.geometry.attributes.position,here=P(),a=P(),b=P();
      chest.updateWorldMatrix(true,false);
      const space=new T.Matrix4().copy(table.matrixWorld).invert().multiply(chest.matrixWorld);
      for(let j=0;j<=32;j++){
        const v=j/32,h=mix(-240,154,v),weight=1-smooth(-229,-65,h);
        const size=82+9*gauss(v/.21);
        here.lerpVectors(top,neckBase,min(1,v/.425));
        here.x+=22*sin(PI*min(1,v/.425));
        for(let k=0;k<=64;k++){
          const angle=2*PI*k/64;
          const [x,y,z]=profile(angle,h,0);
          a.set(x,-y,z).applyMatrix4(space);
          b.set(sin(angle)*size,0,cos(angle)*size).transformDirection(chest.matrixWorld).multiplyScalar(size).add(here);
          a.lerp(b,weight);
          p.setXYZ(65*j+k,a.x,a.y,a.z);
        }
      }
      p.needsUpdate=true;neck.geometry.computeVertexNormals();
    }
    const seam=(a,high)=>high?-96+17*cos(a):-21+94*max(0,cos(a))**4+13*cos(a*2);
    const collars=[];
    for(const high of [false,true]){
      const layer=joint(bust,high?'Raised collar':'Satin neckline');
      surface(layer,'Curved back panels',120,70,(u,v)=>{
        const a=2*PI*u,h=mix(seam(a,high),930,v);
        return profile(a,h,11);
      },jacket,{flip:true});
      surface(layer,'Scalloped piping',148,8,(u,v)=>{
        const a=2*PI*u,h=seam(a,high)+(high?46:29)*v+(high?0:cos(a*27)*3.5*v);
        return profile(a,h,16+4*sin(PI*v));
      },trim,{flip:true});
      for(const v of [0,high?45:24]){
        const path=Array.from({length:112},(_,i)=>{
          const a=i/111*2*PI;
          return profile(a,seam(a,high)+v,20);
        });
        pipe(layer,'Silk cord',path,v?1.6:2.45,gold,116,7);
      }
      for(let j=0;j<45;j++){
        const a=PI*2*j/45;
        ball(layer,'Seed pearl',...profile(a,seam(a,high)+(high?18:12),21),3.62,3.62,3.62,j%3?pearl:gold);
      }
      if(!high){
        const necklace=Array.from({length:87},(_,i)=>{
          const a=i/86*PI*2;
          return profile(a,-79+24*cos(a)+28*max(0,cos(a))**4,8);
        });
        pipe(layer,'Fine chain',necklace,1.25,gold,92,6);
        ball(layer,'Pendant',...profile(0,-16,12),9,12,8,pearl);
      }
      collars.push(layer);
    }
    // The falling collar ends on either side of the lapels. Keep
    // the centre clear of the brooch and the descending pen arm.
    const cape=joint(bust,'Short cape');
    function shawl(u,v,edge=0){
      const gap=.245+.732*v,a=mix(gap,PI*2-gap,u);
      const opening=smooth(.11,.87,cos(a));
      const h=mix(-68+22*opening,76+cos(4*a)*11-28*max(0,cos(a))**2,v);
      const add=21+(61-34*opening)*smooth(.21,1,v)+6*cos(a*8)*v+edge;
      const p=profile(a,h,add);p[2]-=4*sin(a*4);
      return p;
    }
    const lapels=surface(cape,'Falling collar',118,20,(u,v)=>shawl(u,v),fabric,{flip:true});
    for(const t of [.94,1])pipe(cape,'Scalloped edge',Array.from({length:106},(_,i)=>shawl(i/105,t,3)),t===1?2.75:1.28,trim,147,7);
    for(const u of [0,1])pipe(cape,'Rolled corner',Array.from({length:24},(_,i)=>shawl(u,i/23,2.4)),2.85,trim,25,7);
    let style;
    function change(){
      if(style===readOutfit())return;
      style=readOutfit()||'knit';
      const [main,lining,ribbon]=tops[style]||tops.knit;
      brooch.value.set(ribbon);tint.value=style==='pearl'?0:.97;
      fabric.color.set(main);trim.color.set(lining);
      jacket.color.set(main);
      panel.value=S.frame.getObjectByName('Tailored bodice '+style)?.material.map;
      fit.value.set(...(insets[style]||insets.knit));
      const type=(dressing[style]||dressing.knit).cuffs[2];
      const high=['garnet','magnolia','maple'].includes(style);
      collars[1].visible=high;collars[0].visible=!high;
      cape.visible=style==='maple'||style==='hydrangea'||style==='garnet';
      lapels.material=style==='garnet'?trim:fabric;
      weave.value=type==='wool'?1:type==='tweed'||type==='coat'?2:0;
      jacket.roughness=fabric.roughness=weave.value?.91:.51;
    }

    function show(v){
      root.visible=v<0;stage.visible=v>=0;
      if(alt){
        alt.parent.visible=v>=0;
        if(alt.hands)for(const hand of alt.hands)hand.visible=v>=0;
      }
      for(let i=0;i<3;i++)faces[i].group.visible=i===v;
    }
    function pose(){
      if(!alt){chosen=-1;shutter=0;show(-1);return}
      change();
      const {desk,t,turning,weight,yaw,body,tip,act,watch}=alt;
      const swaying=sin(1.47*t+.56*sin(.44*t));
      const x=mix(661,desk?303:398,weight)-8*sin(PI*weight);
      const y=mix(669,desk?608:661,weight)-3.32*swaying;
      const z=mix(0,desk?-27:0,weight);
      set(chest,x,y,z);
      chest.rotation.set(desk?.13*weight:0,body,desk?-.117*weight:.014*weight,'YXZ');
      const anchor=local(chest,0,-161,2);
      set(head,anchor[0]+(desk?39:17)*weight,anchor[1]+(desk?16:5)*weight,anchor[2]);
      const scale=mix(1.243,desk?1.031:1.191,weight);
      head.scale.setScalar(scale);
      head.rotation.set(.012*sin(t*1.62)-focus.el*.78,0,tip+.011*swaying,'XYZ');
      nape();
      eyes.value.set(clamp(max((act.blink||0),desk?.33+.13*sin(t*.73):0)),watch);
      const turns=[.67,1.566,2.33];
      for(const [i,{group,groups}]of faces.entries()){
        group.rotation.y=clamp((yaw-turns[i])*.613,-.29,.29);
        for(let side=0;side<2;side++){
          const [a,b,c]=groups[side],sign=side?1:-1;
          const lag=sin(PI*turning);
          const wave=sin(1.62*t+side*.56);
          a.rotation.z=-tip*.89+wave*.033+lag*.094*sign;
          a.rotation.x=.018*wave+.042*lag;
          // The near fall slides between the sleeve and wrist as she
          // leans over the desk. Keep the loose ends behind her pen arm.
          b.rotation.x=desk&&i===0&&side===0?.24:0;
          b.rotation.z=-tip*.15+.043*sin(1.54*t+side*.58-1.39);
          c.rotation.z=.055*sin(1.44*t+side*.39-1.82);
        }
      }
      const band=yaw<.717?0:yaw<1.627?1:2;
      const angle=[.319,1.135,1.938][band];
      chosen=yaw<angle?band-1:band;
      // Carry a little horizontal motion through the whole fast arc,
      // with one contour in each exposure. A paused pose stays sharp.
      const transit=smooth(.115,.315,yaw)*(1-smooth(desk?1.14:1.94,desk?1.36:2.153,yaw));
      const key=1-smooth(0,[.22,.31,.31][band],abs(angle-yaw));
      shutter=alt.still?0:transit*(.27+(band?.53:.69)*key);
      show(chosen);
    }
    function mark(fn){
      if(chosen<0)return false;
      fn('crown',head,0,-240,170,249,161);
      fn(chosen===2?'hair-r':'face',head,100,-107,124,167,119);
      fn('ribbon-l',head,-128,-40,192,85,66);
      fn('hair-l',head,-134,210,245,110,180);
      fn('coat',chest,0,210,0,240,260);
      return true;
    }
    const shoulder=side=>local(chest,side*237,50,4);
    return {pose,show,mark,shoulder,trim,chest};
  }
  // Resolve the active 3D pose once, with its real occlusions. A short
  // horizontal shutter softens the fast head turn without putting two
  // expressions, hands or silhouettes in the same frame.
  let exposure;
  function makeShutter(){
    const target=new T.WebGLRenderTarget(1,1,{samples:renderer.capabilities.isWebGL2?2:0});
    const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
    const step={value:new T.Vector2()};
    const material=new T.ShaderMaterial({
      uniforms:{frame:{value:target.texture},delta:step},
      vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:[
        'varying vec2 st; uniform sampler2D frame; uniform vec2 delta;',
        'void main(){',
        '  vec4 c=vec4(0.);',
        '  vec2 stepUV=delta*(.54+.46*smoothstep(.21,.69,st.y));',
        '  for(int i=-8;i<=8;i++){',
        '    float u=float(i);',
        '    c+=texture2D(frame,st+stepUV*u)*(9.-abs(u))/81.;',
        '  }',
        '  gl_FragColor=vec4(c.rgb/max(.0001,c.a),c.a);',
        '  #include <colorspace_fragment>',
        '  gl_FragColor.rgb*=c.a;',
        '}'
      ].join('\n'),blending:T.NoBlending,depthWrite:false,depthTest:false
    });
    mesh(screen,'Shutter',new T.PlaneGeometry(2,2),material);
    return function(){
      const saved=renderer.getRenderTarget(),ratio=min(1,1080/canvas.height);
      target.setSize(Math.ceil(canvas.width*ratio),Math.ceil(canvas.height*ratio));
      step.value.set(.0053*canvas.height/canvas.width,.00034).multiplyScalar(shutter);
      renderer.setRenderTarget(target);renderer.render(scene,camera);
      renderer.setRenderTarget(saved);renderer.render(screen,ortho);
    };
  }
  function render(){
    if(alt&&model)model.show(chosen);
    if(shutter<.021){renderer.render(scene,camera);return}
    exposure??=makeShutter();exposure();
  }
  function reset(){
    alt=null;chosen=-1;shutter=0;
    if(model)model.show(-1);
  }
  return {plan,render,reset,loadAtlas,pose:()=>model?.pose(),mark:fn=>model?.mark(fn),
    get chest(){return model?.chest},get edging(){return model?.trim},shoulder:side=>model.shoulder(side),get pending(){return pending},get failed(){return failed},
    get ready(){return load},get angle(){return focus},get alt(){return alt},get chosen(){return chosen}};
};
