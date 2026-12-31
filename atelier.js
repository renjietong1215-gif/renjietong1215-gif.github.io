// Curled guard hairs, fine cloth relief and metal findings. The spline guides
// below are recorded in the same 800 × 625 fitting view for the original garments.
window.makeAtelier=env=>{
  'use strict';
  const {T,frame,head,falls,strands,group,paintMat,hairMat,dye,coatZ,surface,clearMeshes}=env;
  const {cos,sin,exp,sqrt,pow,abs,min,max,PI}=Math;
  const clamp=(k,a=0,b=1)=>min(b,max(a,k));
  const k=1159/625,X=x=>650+k*(x-400),Y=y=>k*y-35;
  const thread=({r=1,g=1,b=1})=>[r,g,b];
  const bundles=[],pins=group(frame,'Embossed findings');
  const hue=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.FrontSide});
  hue.onBeforeCompile=s=>{
    s.uniforms.dye=dye;
    s.fragmentShader='uniform vec3 dye;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 rgb=diffuseColor.rgb;
      float l=dot(rgb,vec3(.30,.55,.15));
      vec3 pigment=mix(dye*l*1.86, mix(dye,vec3(1.),smoothstep(.53,1.,l)),smoothstep(.33,.55,l));
      float amount=smoothstep(.018,.31,distance(dye,vec3(.9131,.25818,.38643)));
      diffuseColor.rgb=mix(rgb,pigment,amount);
    `);
  };
  // A tapered, non-circular section keeps each glint travelling along the fibre.
  const colours=[0xd58076,0xfcb4ae,0xffd3c0,0xfff0d7].map(v=>new T.Color(v));
  function wisps(anchor,side,drape,lines){
    const geo=new T.BufferGeometry(),pos=[],col=[],index=[];
    const pivot=group(anchor,'Silk roots '+bundles.length,X(lines[0][0][0]),-Y(lines[0][0][1]),lines[0][0][2]);
    const count=6;
    for(const [l,path] of lines.entries())for(let j=0;j<(drape===0?2:3);j++){
      const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(X(x),-Y(y),z)));
      const steps=50;
      const start=pos.length/3;
      const twist=1.8+l*.44+j*1.91;
      for(let i=0;i<=steps;i++){
        const t=i/steps,center=curve.getPoint(t),tan=curve.getTangent(t),right=new T.Vector3(-tan.y,tan.x,0).normalize();
        const front=tan.clone().cross(right).normalize();
        const taper=pow(max(0,sin(PI*t)),.68)*(1.05-.4*t);
        const w=(j===0?1.95:j===1?1.02:.75)*(drape===0?.71:1.14)*taper;
        center.sub(pivot.position);
        center.addScaledVector(right,j*2.85*(sin(t*7.41+twist)+1.2)*taper);
        center.addScaledVector(front,3.4*j*cos(t*8+twist));
        const glint=.37+.48*pow(max(0,cos(t*14.31+twist)),4)+.085*cos(t*3.4+6.1*twist);
        for(let q=0;q<count;q++){
          const a=2*PI*q/count;
          const p=center.clone().addScaledVector(right,w*cos(a)).addScaledVector(front,.64*w*sin(a));
          const bright=clamp(.21+.35*glint+.24*cos(a+.15)+.19*cos(6.9*t+twist)+(j===1?.13:-.06));
          const c=colours[0].clone().lerp(colours[1],min(1,bright*3.3)).lerp(colours[2],clamp(2.5*(bright-.31))).lerp(colours[3],clamp(2.9*(bright-.61)));
          const alpha=clamp(taper*3.5)*(j===0?.62:.41);
          pos.push(p.x,p.y,p.z);col.push(...thread(c),alpha);
          if(i<steps){
            const v=start+i*count+q,u=start+i*count+(q+1)%count;
            index.push(v,u,v+count,u,u+count,v+count);
          }
        }
      }
    }
    geo.setIndex(index);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(col,4));geo.computeVertexNormals();
    const locks=new T.Mesh(geo,hue);locks.name='Gossamer '+bundles.length;pivot.add(locks);bundles.push({pivot,side,drape});
  }
  wisps(falls[0].fall,-1,1,[
    [[263,286,44],[206,324,17],[147,360,30],[127,409,22],[141,445,33],[183,463,38],[204,444,48],[197,419,29]],
    [[202,354,29],[182,390,16],[107,449,16],[86,493,14],[111,514,18],[163,533,32],[177,572,15],[151,614,1]],
    [[156,478,27],[137,516,42],[65,563,49],[73,609,45],[122,635,17],[145,610,19]],
    [[264,312,61],[204,378,27],[159,417,31],[143,465,40],[175,507,44],[181,544,63],[157,560,27]]
  ]);
  wisps(falls[1].fall,1,1,[
    [[536,280,69],[593,320,35],[651,379,28],[650,421,32],[613,433,22],[589,404,29]],
    [[551,324,22],[611,360,21],[610,395,28],[681,459,34],[707,512,28],[676,539,31],[645,514,18]],
    [[601,408,31],[640,457,55],[616,510,35],[651,567,33],[684,597,29],[658,621,30]],
    [[645,469,41],[646,504,39],[713,552,58],[718,600,30],[697,625,25]]
  ]);
  wisps(strands[0].children[0],-1,.6,[
    [[286,288,82],[317,326,181],[369,353,212],[364,396,251],[324,433,253],[332,489,276],[371,513,288],[402,496,236]],
    [[331,314,179],[382,364,225],[383,403,251],[349,441,260],[350,482,283],[369,497,251]],
    [[315,439,259],[306,482,276],[340,526,290],[387,561,295],[408,554,267]]
  ]);
  wisps(strands[1].children[0],1,.6,[
    [[505,276,72],[488,325,155],[513,362,196],[565,388,205],[595,429,234],[568,474,264],[548,495,265],[555,510,209]],
    [[489,281,107],[496,323,133],[558,365,179],[573,412,203],[543,464,225],[551,483,235]]
  ]);
  wisps(head,-1,0,[
    [[366,49,106],[319,74,162],[261,157,152],[225,226,100],[240,250,100],[271,224,111]],
    [[338,100,185],[304,170,205],[281,231,170],[323,266,186],[350,250,208]],
    [[381,97,219],[358,130,243],[363,169,252],[378,200,253],[402,212,218]]
  ]);
  wisps(head,1,0,[
    [[397,54,155],[433,64,188],[502,128,158],[536,197,119],[534,225,88],[506,249,94]],
    [[438,127,172],[467,168,184],[493,204,184],[486,225,181],[468,240,176]]
  ]);
  const clothIds=['knit','garnet','iris','rose','jade','nocturne'];
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  const region=new T.CanvasTexture(canvas);
  const mode={value:0},direction={value:0};
  const fabric=hairMat.clone();
  fabric.customProgramCacheKey=()=> 'fitted-weave-3';
  fabric.onBeforeCompile=s=>{
    hairMat.onBeforeCompile(s);
    s.uniforms.cloth={value:region};s.uniforms.couture=mode;s.uniforms.viewShift=direction;
    s.fragmentShader='uniform sampler2D cloth; uniform float couture; uniform float viewShift;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float weaveMask=texture2D(cloth,vMapUv).r*(1.-.96*maskVal);
      if(weaveMask>.01){
        vec2 q=(pt-vec2(650.,-35.))*.539258+vec2(400.,0.);
        float angle=.085*sin(q.y*.048+q.x*.03);
        vec2 f=q+vec2(3.2*sin(q.y*.053+q.x*.017),2.7*cos(q.x*.097))*vec2(.65,.49);
        float u=f.x+f.y*angle;
        float v=f.y-u*.12;
        float dx=length(fwidth(q));
        float aa=1.-smoothstep(1.1,3.4,dx);
        float thread=sin(f.x*2.2+.6*sin(f.y*.79))*sin(f.y*2.31+.6*cos(f.x*1.11));
        float nap=fract(sin(dot(floor(f*1.54),vec2(16.274,21.335)))*2437.738)-.5;
        float soft=.5+.5*cos(.024*f.x+.7*cos(.011*f.y)+viewShift*3.7);
        float h=pow(soft,4.);
        float sh=0.;vec3 sparkle=vec3(0.);
        if(couture<.5){
          float braid=sin(u*1.55+.79*cos(v*1.73));
          sh=.039*braid+.051*thread+.022*sin(u*.37+v*.013);
          sparkle=vec3(.025,.019,.013)*h;
        }else if(couture<1.5){
          sh=.067*nap+.028*cos(f.x*1.03+f.y*1.18);
          sparkle=vec3(.023,.009,.007)*h;
        }else if(couture<2.5){
          float weave=sin(u*1.69+.55*cos(v*.66))*sin(v*1.22+.36*cos(u*.83));
          sh=.115*weave+.086*nap;
          sparkle=vec3(.028,.021,.018)*smoothstep(.29,.44,nap)*(.43+h)*aa;
        }else if(couture<3.5){
          float jacquard=cos(f.y*.28+sin(f.x*.26)*2.38)*sin(f.x*.29+sin(f.y*.27));
          sh=.031*jacquard+.04*thread+.018*nap;
          sparkle=vec3(.04,.027,.017)*h*(.69+.31*jacquard);
        }else if(couture<4.5){
          sh=.018*sin(u*1.78)+.021*thread;
          sparkle=vec3(.034,.042,.027)*h;
        }else if(couture>7.5){
          float gloss=pow(max(0.,cos(.061*f.x+.7*sin(.02*f.y)+viewShift*4.1)),8.);
          sh=.018*thread+.013*nap;
          sparkle=vec3(.027,.024,.029)*gloss+vec3(.012,.009,.008)*h;
        }else if(couture>6.5){
          sh=.037*nap+.012*thread;
          sparkle=vec3(.005,.012,.010)*h;
        }else if(couture>5.5){
          float pleat=pow(.5+.5*cos(f.x*.19+.88*sin(f.y*.071)+viewShift*2.),4.);
          sh=.022*thread+.013*nap;
          sparkle=vec3(.017,.016,.023)*h+vec3(.011,.011,.015)*pleat;
        }else{
          sh=.073*nap+.015*thread;
          sparkle=vec3(.009,.006,.012)*h*max(.23,srgb.r*1.42);
        }
        diffuseColor.rgb+=(diffuseColor.rgb*sh*aa+sparkle)*weaveMask;
      }
    `);
  };
  const hems={
    knit:'M205 641L197 400L267 327L342 326Q397 460 455 457L498 453L464 330L612 378L627 667Z',
    garnet:'M194 672L196 338L338 326L374 349Q449 497 500 399L465 325L602 342L635 682Z',
    iris:'M185 670L205 330L334 338L372 361Q426 434 462 474Q490 427 511 384L484 343L604 364L616 686Z',
    rose:'M189 500L211 345L333 345L391 406L466 505Q499 418 466 337L622 375L654 563L594 575L529 688H336L296 560L224 571Z',
    jade:'M188 578L166 461L279 340L331 373L342 457Q442 475 550 454L530 375L598 370L666 493L613 600L581 585L530 682H336L307 587L234 585Z',
    nocturne:'M156 581L230 415Q268 414 356 456Q464 504 610 432L672 579L598 602L521 571L501 677L343 671L311 560L254 553L228 601Z'
  };
  const findings={
    knit:[[497,579,8.7],[486,519,4.2],[479,488,3.7]],
    garnet:[[471,602,6.2],[502,602,6.2],[459,567,3.3],[472,589,3.5],[502,590,3.5]],
    iris:[[409,494,10.3],[405,566,10.3],[524,489,9.5],[532,569,9.4],[331,554,9],[583,556,8]],
    jade:[[479,515,6.9],[480,560,6.7],[473,608,6.8],[433,484,6.2],[515,482,6.3]],
    rose:[[471,567,8.2],[463,610,8.5],[524,453,11.6]],
    nocturne:[[452,423,3.8],[481,392,3.3],[425,400,3.7]]
  };
  function tailor(id){
    const {hem}=window.SakuraTailoring.patterns[id];
    const outline=window.SakuraSleeves.cuts[id].body;
    mode.value=({pearl:8,moon:6,magnolia:7,celeste:6,hydrangea:6,solstice:3,maple:1,lilac:0})[id]??clothIds.indexOf(id);
    ctx.save();ctx.fillStyle='black';ctx.fillRect(0,0,1024,1024);
    ctx.scale(1024/1254,1024/1254);
    if(!hem){ctx.translate(X(0),Y(0));ctx.scale(k,k)}
    ctx.fillStyle='white';
    ctx.fill(new Path2D(hem||hems[id]));ctx.restore();region.needsUpdate=true;
    clearMeshes(pins);
    for(const [px,py,rad] of findings[id]||[]){
      const r=rad*k;
      // The ends of a braid may have been on the original sleeve.
      // Only emboss a stone when its entire setting has backing cloth.
      const covered=y=>{
        let j=0;
        while(j<outline.length-2&&y>outline[j+1][0])j++;
        const a=outline[j],b=outline[j+1],t=clamp((y-a[0])/(b[0]-a[0]));
        return X(px)-r>a[1]+t*(b[1]-a[1])&&X(px)+r<a[2]+t*(b[2]-a[2]);
      };
      if(!covered(Y(py)-r)||!covered(Y(py)+r))continue;
      surface(pins,'Raised detail '+id,21,7,(u,v)=>{
        const a=u*PI*2,x=X(px)+r*cos(a)*v,y=Y(py)+r*sin(a)*v;
        const z=coatZ(x,y)+1.3+r*.48*sqrt(max(0,1-v*v));
        return [x,y,z];
      },paintMat);
    }
  }
  function pose(t,s,air,directionY,tilt){
    direction.value=directionY;
    for(const [i,{pivot,side,drape}] of bundles.entries()){
      const r=t*1.61+side*.79+i*.38;
      const hit=s.side===side&&s.react==='ribbon'?exp(-s.age*2.2)*sin(9.4*s.age):0;
      pivot.rotation.z=.0032*cos(r)+drape*((.008+.012*air)*sin(r+1.48)+.061*hit-.23*tilt);
      pivot.rotation.y=drape*.007*sin(1.62*r);
      pivot.rotation.x=.0021*sin(r)+drape*.006*sin(1.63*r);
    }
  }
  return {fabric,tailor,pose};
};
