// Art-directed 3D portrait for a limited viewing arc. Local coordinates double as atlas coordinates.
// Half-sections are authored [height, left, right, side depth, front depth, rear depth].
window.makePortrait=function(canvas,initialHair){
  const T=THREE, {PI,sin,cos,sqrt,exp,pow,abs,min,max}=Math;
  const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n)),sq=n=>n*n;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-3,.05,90);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true});
  camera.position.z=10;
  function group(parent,name,x=0,y=0,z=0){
    const obj=new T.Group();obj.position.set(x,y,z);obj.name=name;parent.add(obj);return obj;
  }
  const root=group(scene,'Sakura'),axis=group(root,'Torso axis'),frame=group(axis,'Chest',-650,645,0);
  const joint=group(frame,'Neck',679,-449,35),head=group(joint,'Head',-679,449,-35);
  const state={x:0,y:0,turn:0,react:'',age:10};
  const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const atlas=makeCanvas(1254,1254),paint=atlas.getContext('2d');
  const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const source=new Image();source.src=window.sakuraTexture;
  const dye={value:new T.Color(initialHair)};
  const paintMat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,alphaTest:.22});
  const lidMat=paintMat.clone();
  lidMat.transparent=true;
  lidMat.onBeforeCompile=s=>{
    s.vertexShader='attribute float edgeBlend; varying float opacityV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n opacityV=edgeBlend;');
    s.fragmentShader='varying float opacityV;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=opacityV;');
  };
  const hairMat=paintMat.clone();
  // Lightness-preserving pigment tint. The artist's original, sunlit pink is the neutral swatch.
  hairMat.onBeforeCompile=shader=>{
    shader.uniforms.dye=dye;shader.uniforms.hairPaint={value:paintMask};
    shader.fragmentShader='uniform sampler2D hairPaint; uniform vec3 dye;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 rgb=diffuseColor.rgb;
      float l=dot(rgb,vec3(.30,.55,.15));
      vec3 pigment=mix(dye*l*1.86, mix(dye,vec3(1.),smoothstep(.53,1.,l)),smoothstep(.33,.55,l));
      vec3 base=vec3(0.9131,0.25818,0.38643);
      float amount=smoothstep(.018,.31,distance(dye,base));
      vec2 pt=vec2(vMapUv.x,1.-vMapUv.y)*1254.;
      float maskVal=texture2D(hairPaint,vMapUv).r;
      if (pt.x>746. && pt.x<842. && pt.y>177. && pt.y<264.) {
        maskVal*=1.-smoothstep(.09,.22,rgb.g-rgb.b);
      }
      if ((pt.y>367. && pt.y<600.) && (pt.x<521. || pt.x>812.)) {
        maskVal*=1.-smoothstep(.008,.10,rgb.b-rgb.r);
      }
      if (pt.y>600. && pt.y<1080.) {
        if(pt.x>332. && pt.x<1035.)maskVal*=1.-.7*smoothstep(.095,.188,rgb.g-rgb.b);
      }
      diffuseColor.rgb=mix(rgb,pigment,maskVal*amount);
    `);
  };
  function colorHair(value){dye.value.set(value)}
  function basic(color){return new T.MeshBasicMaterial({side:T.DoubleSide,color})}
  const mask=makeCanvas(1254,1254).getContext('2d');
  mask.fillStyle='#fff';mask.fillRect(0,0,1254,1254);
  mask.fillStyle='#000';
  for(const path of [
    'M488 389 Q500 359 517 326 Q546 251 551 208 Q554 266 575 297 Q564 237 579 189 Q588 166 604 160 Q620 151 632 169 Q643 186 665 207 L665 181 Q706 237 749 268 Q778 300 806 314 Q817 282 849 327 Q869 363 826 384 L809 429 L777 476 L761 581 C812 619 803 634 915 660 Q1030 682 1047 810 Q1040 955 1034 1029 L1027 1106 L1043 1254 H303 L282 1125 L324 1055 L297 949 L290 858 Q314 591 439 587 C509 579 530 611 588 620 L600 623 L615 504 Q577 486 558 470 L506 460 L457 423 L457 405 Z',
    'M312 489 Q325 417 434 433 L463 442 Q479 484 518 487 L500 512 Q472 509 440 452 Q389 476 375 602 L340 575 L314 585 L359 508Z',
    'M824 399 Q939 338 981 414 L954 454 L933 450 L1018 531 L974 529 L940 571 Q933 479 878 417 L820 481Z'
  ])mask.fill(new Path2D(path));
  mask.fillStyle='white';
  for(const path of [
    'M437 455 Q486 467 510 491 Q502 522 559 562 C647 581 678 696 595 781 Q513 834 563 897 Q582 931 638 913 Q609 943 549 918 Q564 971 604 983 Q522 961 515 879 Q473 892 485 954 Q441 884 470 801 Q557 721 539 651 Q507 601 430 582Z',
    'M842 479 Q776 567 906 664 C964 698 979 799 914 847 Q868 880 910 933 Q863 890 906 840 Q970 756 893 703 Q830 666 813 621 Q779 549 842 479Z',
    'M499 363 Q478 426 566 491 Q490 471 499 363Z M808 320 Q835 392 763 452 Q837 393 808 320Z'
  ])mask.fill(new Path2D(path));
  for(const d of [
    'M476 793 Q428 906 525 846 Q570 815 564 725',
    'M518 844 Q526 926 594 940','M530 912 Q558 975 605 970',
    'M875 433 Q916 471 935 570', 'M821 338 Q825 398 793 468',
    'M569 186 Q559 296 651 360','M633 163 Q659 320 595 342',
    'M641 153 Q698 350 728 356','M673 219 Q680 349 688 354',
    'M551 228 Q513 396 579 447','M494 404 Q454 514 556 581',
    'M548 552 Q680 620 609 708 Q575 780 568 829',
    'M626 641 Q719 758 595 798','M559 709 C353 847 511 951 561 917',
    'M524 870 Q587 1057 674 998','M884 653 C921 686 1081 779 968 850',
    'M942 713 Q1005 792 904 844'
  ]){mask.strokeStyle='#fff';mask.lineWidth=2.55;mask.stroke(new Path2D(d))}
  const paintMask=new T.CanvasTexture(mask.canvas);
  function sections(rows,y){
    let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;
    let a=rows[i],b=rows[i+1],v=clamp((y-a[0])/(b[0]-a[0]));
    return a.map((n,k)=>n+(b[k]-n)*v);
  }
  function surface(p,name,m,n,fn,mat=hairMat){
    const pos=[],uv=[],weights=[],idx=[];
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      let [x,y,z,u=x,v=y]=fn(i/m,j/n);
      pos.push(x,-y,z);uv.push(u/1254,1-v/1254);
      if(mat===lidMat)weights.push(clamp(min(i,m-i)*.3)*clamp(min(j,n-j)*.43));
      if(i<m&&j<n){
        let a=j*(m+1)+i,b=a+m+1;
        idx.push(a,b,a+1,b,b+1,a+1);
      }
    }
    let geo=new T.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(weights.length)geo.setAttribute('edgeBlend',new T.Float32BufferAttribute(weights,1));
    geo.computeVertexNormals();
    let obj=new T.Mesh(geo,mat);obj.name=name;p.add(obj);return obj;
  }
  const scalp=[
    [-2,541,681,1,5,0],[30,474,748,-4,102,-100],[86,413,804,-10,168,-155],
    [155,355,874,-18,207,-210],[245,318,909,-8,230,-228],[305,305,933,1,237,-224],
    [379,294,925,18,237,-201],[414,310,897,16,237,-171],[429,373,854,37,231,-139],
    [448,461,817,61,224,-95],[470,519,801,89,214,-47],[485,579,791,117,208,14],
    [502,604,774,151,201,75],[520,650,744,168,193,122],[532,693,724,175,185,164],[535,706,715,175,178,172]];
  function skull(x,y){
    const [,l,r,edge,front]=sections(scalp,y),a=clamp((2*x-l-r)/(r-l),-1,1);
    let z=edge+(front-edge)*pow(1-a*a,.54);
    let dx=x-667-.246*(y-365),dy=y-367+.238*(x-667);
    const nose=28*exp(-sq((dx-2)/17)-sq((dy-27)/23))+9*exp(-sq(dx/14)-sq(dy/44));
    const cheek=10*exp(-sq((abs(dx)-95)/38)-sq((dy-31)/29));
    const sockets=-11*exp(-sq((abs(dx)-78)/46)-sq((dy+22)/26));
    const lips=7*exp(-sq(dx/44)-sq((dy-89)/21));
    const bangs=13*exp(-sq((abs(dx)-136)/38)-sq((dy+94)/90));
    return z+nose+cheek+sockets+lips+bangs;
  }
  function shell(parent,name,rows,detail,frontZ,reverseUV,mat=hairMat,transform=null){
    const strip=(u,v,back)=>{
      const y=rows[0][0]+(rows.at(-1)[0]-rows[0][0])*v;
      const [,l,r,e,f,b]=sections(rows,y),a=sin((u-.5)*PI),x=l+(r-l)*(.5+.5*a);
      let z=e+sqrt(max(0,1-a*a))*((back?b:f)-e);
      let coords;
      if(back)coords=abs(a)>.62||y<100||name.includes('Ringlets')?(transform?transform(x,y,a):[x,y]):reverseUV(x,y,a);
      else {if(frontZ)z=frontZ(x,y,z,a); coords=transform?transform(x,y,a):[x,y]}
      return [x,y,z,...coords];
    };
    surface(parent,name,detail,detail,(u,v)=>strip(u,v,false),mat);
    surface(parent,name+' back',Math.round(detail*.47),Math.round(detail*.49),(u,v)=>strip(1-u,v,true),mat);
  }
  shell(head,'Cranium',scalp,120,skull,(x,y,a)=>[573+a*89,54+y*.145,1]);
  // The collarbone, neck, sleeves and knit follow a continuous series of elliptical sections.
  const torso=[[408,635,758,-34,57,-102],[508,611,773,-35,65,-117],[577,601,762,-46,71,-122],
    [588,441,779,-47,80,-138],[604,391,799,-43,89,-171],[641,354,932,-53,116,-199],
    [687,338,1003,-49,132,-205],[745,312,1032,-42,145,-212],[851,287,1051,-39,181,-224],
    [926,296,1046,-33,193,-239],[983,303,1041,-39,188,-218],[1049,318,1036,-36,164,-202],
    [1121,277,1031,-24,141,-183],[1199,296,1035,-22,134,-160],[1254,305,1042,-25,126,-151]];
  function torsoZ(x,y,z,a){
    const chest=(exp(-sq((x-644)/116))+exp(-sq((x-886)/109)))*exp(-sq((y-959)/152))*63;
    const shoulder=exp(-sq((x-443)/124)-sq((y-779)/182))*69;
    const neck=exp(-sq((x-691)/105)-sq((y-620)/83))*27;
    return z+(chest+shoulder+neck)*(1-a*a);
  }
  shell(frame,'Knit and neck',torso,108,torsoZ,(x,y,a)=>y<589?[684+a*43,558,0]:[455+a*115,783+(y-589)*.64,0],hairMat,(x,y)=>[x,y<543?545+.1*(y-450):y]);
  const tails=[];
  const left=[[422,412,473,-103,-40,-169],[447,311,497,-98,-18,-170],[499,303,612,-109,-21,-212],
    [544,170,612,-98,-10,-231],[579,136,612,-99,-9,-249],[593,121,480,-96,-30,-237],[688,77,420,-96,-33,-228],
    [802,15,420,-88,-55,-258],[892,0,393,-122,-46,-273],[1081,0,398,-128,-60,-257],[1210,24,417,-133,-38,-245],[1254,124,432,-133,-43,-241]];
  const right=[[370,864,963,-97,-74,-130],[391,850,997,-107,-51,-171],[449,814,994,-116,-26,-195],[475,794,1015,-101,-29,-214],
    [532,767,1102,-104,-14,-228],[618,832,1136,-112,-24,-263],[744,922,1192,-117,-37,-285],
    [831,960,1251,-138,-56,-303],[975,958,1254,-114,-49,-290],[1107,944,1254,-119,-65,-283],[1254,931,1180,-120,-33,-276]];
  for(const [s,x,y,outline] of [[-1,447,448,left],[1,871,407,right]]){
    const pivot=group(frame,'Tail hinge '+s,x,-y,-116),fall=group(pivot,'Tresses '+s,-x,y,116);
    tails.push(pivot);
    shell(fall,'Ringlets '+s,outline,74, (x,y,z,a)=>z+sin(.025*y+a*5)*17*(1-a*a),
      (x,y,a)=>[s===1?1087+a*29:212+a*80,704+((y-370)*.47),1],hairMat,(x,y,a)=>{
        const [,l,r]=sections(torso,y);
        const edge=s<0 ? (y<585?605:l-3) : (y<610?775:r+4);
        const u=y<465?x:(s<0?min(x,2*edge-x-5):max(x,2*edge-x+5));
        return [u,y];
      });
  }
  // Sculpted locks that pass in front of the shoulders.
  const cascades=[
   [[430,425,461,11,37,-26],[457,392,500,18,82,-31],[502,357,514,28,112,-29],[542,305,540,47,125,-26],
    [572,302,585,91,149,-19],[588,420,615,128,158,24],[625,491,639,159,202,109],[667,534,656,179,220,137],
    [717,531,658,191,228,125],[774,484,655,207,234,141],[816,456,588,213,245,159],[859,451,563,227,258,147],
    [905,474,594,241,271,175],[943,510,629,248,275,190],[983,536,648,248,269,186],[1011,648,680,243,249,216]],
   [[406,853,898,10,49,-44],[469,805,962,1,63,-40],[546,786,981,27,91,-52],[600,784,936,56,114,-12],
    [656,818,956,89,144,36],[709,837,1007,132,176,53],[754,897,1016,138,179,104],[804,938,1019,151,209,124],
    [842,913,992,184,246,155],[864,892,949,203,253,177],[927,887,909,229,262,205]]
  ];
  const strands=[];
  cascades.forEach((rows,j)=>{
    const [y,l,r]=rows[0],x=(l+r)/2,arm=group(frame,'Wave '+j,x,-y,20),locks=group(arm,'Curl '+j,-x,y,-20);
    strands.push(arm);
    shell(locks,'Curl front '+j,rows,57,null,(x,y,a)=>[j?856+27*a:461+30*a,487+max(0,y-450)*.12,1]);
  });
  // The eyelids travel over the corneal surface. The highlights and lashes share the head's transform.
  const lids=[],pupils=[];
  function eyes(cx,cy,angle,side){
    const X=(x,y)=>cx+x*cos(angle)-y*sin(angle),Y=(x,y)=>cy+x*sin(angle)+y*cos(angle);
    const origin=skull(cx,cy),axis=group(head,'Eye socket '+side,cx,-cy,origin);
    const local=(x,y,rise)=>[X(x,y)-cx,Y(x,y)-cy,skull(X(x,y),Y(x,y))-origin+rise];
    const iris=surface(axis,'Iris '+side,24,12,(u,v)=>{
      const x=(u-.5)*62, top=-12+8*sq(x/31),y=top+(22-9*sq(x/31))*v;
      return [...local(x,y,2),X(x,y),Y(x,y)];
    },paintMat);
    pupils.push(iris);
    const cover=group(axis,'Upper lid '+side);
    surface(cover,'Lid '+side,40,14,(u,v)=>{
      let x=(u-.5)*114, f=sqrt(max(0,1-sq(x/57))),y=2+(v-.59)*(56*f+6);
      const tx=cx+side*73,ty=cy+24;
      return [...local(x,y,6.8),tx+x*.176,ty+y*.619]
    },lidMat);
    surface(cover,'Lash '+side,46,4,(u,v)=>{
      const x=(u-.5)*104,d=x/52,y=3-8*(1-sq(d))+(v-.5)*(5.1*sin(PI*u)**.58+.16);
      return [...local(x,y,8.3),0,0]
    },basic('#5e3435'));
    for(let i=0;i<3;i++){
      surface(cover,'Eyelash',10,2,(u,v)=>{
        let x=-side*(32+i*5+u*9),y=3-8*(1-sq(x/52))-u*u*(6+i)+(v-.5)*(1-u)*2.8;
        return [...local(x,y,8.4),0,0]
      },basic('#5e3435'));
    }
    lids.push(cover);
  }
  eyes(580,360,-.217,1);eyes(746,324,-.14,-1);
  const jewel=group(head,'Pin star',798,-213,skull(798,213)+3);
  for(let i=0;i<2;i++){
    const star=surface(jewel,'Spark',14,2,(u,v)=>[(u-.5)*42,(v-.5)*4*pow(1-abs(2*u-1),2),1],basic(0xfffadd));
    star.rotation.z=i*1.571+.18;
  }
  function pose(t,s=state){
    const {x,y,turn,react,age}=s;
    const pulse=age>2?0:sin(clamp(age/.26)*PI/2)*pow(1-clamp((age-.31)/1.66),2);
    const happy=react==='happy'?pulse:0,nod=react==='nod'?pulse:0,wink=react==='wink'?pulse:0;
    const sway=sin(t*.91),breath=sin(t*1.65);
    root.scale.setScalar(.002);root.rotation.y=turn*.43+.014*sway;
    axis.position.set(3.3*sway,3.8*breath,0);
    axis.rotation.z=.0055*sway-.008*x;
    joint.rotation.order='YXZ';
    joint.rotation.set(.013*breath+.054*y+.083*nod*sin(6*age),.074*x+.018*sin(t*1.24),.018*sway-.028*x-.048*happy+.059*wink);
    let blink=0;
    for(const when of [1.95,5.1,5.44,9.35,12.89]){
      let dt=t%14.6-when;blink=max(blink,exp(-sq(dt/.108)));
    }
    for(let i=0;i<2;i++){
      const s=i*2-1;
      const shut=max(blink,clamp(happy*1.8),i?clamp(wink*1.92):0);
      lids[i].scale.setScalar(shut>.49?1:.00001);
      pupils[i].position.set(3.89*x+.71*sin(2.4*t),-1.76*y,0);
      tails[i].rotation.set(.023*sin(t*1.79+i),.025*sway+.025*x,.019*sin(1.91*t+.8*i)+.018*x+.024*s*happy-.009*s*breath);
      strands[i].rotation.z=.005*sin(1.81*t+i)+.004*x;
    }
    jewel.scale.setScalar(.25+pow(max(0,cos(2.04*t)),8)*.8+wink*.75);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(min(devicePixelRatio||1,2));renderer.setSize(w,h,false);
    const height=max(1159,1230*h/w);
    camera.top=(645+35)*.002;camera.bottom=camera.top-height*.002;
    camera.right=height*.001*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  const ready=source.decode().then(()=>{
    paint.drawImage(source,0,0);texture.needsUpdate=true;
    renderer.render(scene,camera);
  });
  pose(0);resize();new ResizeObserver(resize).observe(canvas);
  function avatar(){
    const shot=makeCanvas(180,180),ctx=shot.getContext('2d');
    const span=canvas.height*0.585;
    ctx.drawImage(canvas,canvas.width/2-span/2,0,span,span,0,0,180,180);
    return shot.toDataURL('image/webp',.93);
  }
  return {root,pose,state,colorHair,renderer,ready,dye,avatar,render(){renderer.render(scene,camera)}};
};
