// Art-directed 3D portrait for a limited viewing arc. Local coordinates double as atlas coordinates.
// Half-sections are authored [height, left, right, side depth, front depth, rear depth].
window.makePortrait=function(canvas,initialHair){
  const T=THREE, {PI,sin,cos,sqrt,exp,pow,abs,min,max}=Math;
  const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n)),sq=n=>n*n;
  const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-3,.05,90);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true});
  camera.position.z=10;
  function group(parent,name,x=0,y=0,z=0){
    const obj=new T.Group();obj.position.set(x,y,z);obj.name=name;parent.add(obj);return obj;
  }
  const root=group(scene,'Sakura'), waist=group(root,'Waist',0,-475,-49);
  const pelvis=group(waist,'Spine',0,475,49);
  const axis=group(pelvis,'Torso axis'),frame=group(axis,'Chest',-650,645,0);
  const joint=group(frame,'Neck',679,-468,84),head=group(joint,'Head',-679,468,-84);
  const state={x:0,y:0,gazeX:0,gazeY:0,turn:0,trailing:0,elevation:0,orbit:0,vantage:0,react:'',age:10};
  const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const atlas=makeCanvas(1254,1254),paint=atlas.getContext('2d');
  const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  let outfit=null,wind=0,atlasSize=0;
  const gusset={value:new T.Vector4()};
  const dye={value:new T.Color(initialHair)},cheeks={value:0},breathLip={value:new T.Vector3()};

  const paintMat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,alphaTest:.22});
  const lidMat=paintMat.clone();
  lidMat.transparent=true;lidMat.alphaTest=.007;lidMat.depthWrite=false;
  lidMat.onBeforeCompile=s=>{
    s.vertexShader='attribute float edgeBlend; varying float opacityV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n opacityV=edgeBlend;');
    s.fragmentShader='varying float opacityV;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=opacityV;');
  };
  const hairMat=paintMat.clone();hairMat.side=T.FrontSide;
  // Resolve isolated hairs and the edge of the lace at pixel coverage.
  hairMat.alphaToCoverage=!!renderer.getContext().getContextAttributes()?.antialias;
  // Lightness-preserving pigment tint. The artist's original, sunlit pink is the neutral swatch.
  hairMat.onBeforeCompile=shader=>{
    shader.uniforms.lips=breathLip;
    shader.uniforms.roseBlush=cheeks;shader.uniforms.armSpace=gusset;shader.uniforms.dye=dye;shader.uniforms.hairPaint={value:paintMask};
    shader.fragmentShader='uniform vec3 lips; uniform sampler2D hairPaint; uniform vec4 armSpace; uniform vec3 dye; uniform float roseBlush;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 rgb=diffuseColor.rgb;
      float l=dot(rgb,vec3(.30,.55,.15));
      vec3 pigment=mix(dye*l*1.86, mix(dye,vec3(1.),smoothstep(.53,1.,l)),smoothstep(.33,.55,l));
      vec3 base=vec3(0.9131,0.25818,0.38643);
      float amount=smoothstep(.018,.31,distance(dye,base));
      vec2 pt=vec2(vMapUv.x,1.-vMapUv.y)*1254.;
      // The gap behind a loose curl has a soft matte. Keep the actual
      // filament above the nape, not the stray coverage in that gap.
      bool temple=pt.y>442.&&pt.y<602.&&((pt.x>484.&&pt.x<613.)||(pt.x>754.&&pt.x<848.));
      if(temple){
        if(diffuseColor.a<.79)discard;
      }
      vec3 channels=texture2D(hairPaint,vMapUv).rgb;
      // Blue is the portion below each short sleeve. The articulated
      // upper arm takes over as it rises from behind the hem.
      if(pt.y>980. && channels.b-channels.r>.5){
        float amount=pt.x<650.?armSpace.x:armSpace.y;
        if(pt.y>1255.-amount*281.)discard;
      }
      // Green marks the fine red-gold wisps that cross the lace and embroidery.
      // Use hue and chroma here so that gaps between hairs keep the fabric colour.
      vec3 srgb=pow(max(rgb,vec3(0.)),vec3(.45455));
      float red=srgb.r-srgb.g;
      float warm=smoothstep(.073,.218,red)*smoothstep(.27,.51,srgb.r);
      float rose=1.-smoothstep(.21,.39,(srgb.g-srgb.b)/max(red,.001));
      float maskVal=max(channels.r,channels.g*warm*rose);
      // Preserve hair in the negative spaces of the metal slide and
      // ribbon loops. Gold runs distinctly warmer than a rose strand.
      bool byPin=pt.x>733. && pt.x<867. && pt.y>162. && pt.y<279.;
      bool byBow=pt.y>370. && pt.y<633. && (pt.x<500. || pt.x>842.);
      if(byPin||byBow){
        float strands=warm*(1.-smoothstep(.024,.108,srgb.g-srgb.b))
                       *smoothstep(.42,.65,srgb.r);
        maskVal=max(maskVal,strands);
      }
      if (byPin) {
        maskVal*=1.-smoothstep(.09,.22,rgb.g-rgb.b);
      }
      if ((pt.y>367. && pt.y<600.) && (pt.x<521. || pt.x>812.)) {
        maskVal*=1.-smoothstep(.008,.10,rgb.b-rgb.r);
      }
      if (pt.y>600. && pt.y<1080.) {
        if(pt.x>332. && pt.x<1035.)maskVal*=1.-.7*smoothstep(.095,.188,rgb.g-rgb.b);
      }
      diffuseColor.rgb=mix(rgb,pigment,maskVal*amount);
      // The opening follows the lip edge in facial UVs, including the
      // asymmetric smile. Keep the original highlights on the lower lip.
      if(lips.x>.007&&pt.x>650.&&pt.x<742.&&pt.y>431.&&pt.y<480.){
        float x=pt.x-695.;
        float y=pt.y-(455.2-.197*x-.00552*x*x);
        float width=mix(mix(20.,34.,lips.y)*(.66+.34*sqrt(lips.x)),13.5,lips.z);
        if(lips.z>.001){
          float fade=smoothstep(9.,24.,abs(x))*(1.-smoothstep(38.,46.,abs(x)))*(1.-smoothstep(3.,8.,abs(y)));
          vec3 relaxed=mix(texture2D(map,vMapUv+vec2(0.,.007)).rgb,texture2D(map,vMapUv-vec2(0.,.008)).rgb,.45);
          diffuseColor.rgb=mix(diffuseColor.rgb,relaxed,lips.z*fade);
        }
        float arc=max(0.,1.-x*x/(width*width));
        float gap=lips.x*pow(arc,.81)*(14.+9.*lips.z);
        float q=y+.31*gap;
        float inner=q/max(gap,.1);
        float aa=max(.81,.57*fwidth(y));
        float lipMask=smoothstep(-aa,aa,q)*(1.-smoothstep(gap-aa,gap+aa,q));
        vec3 shade=mix(vec3(.18,.026,.032),vec3(.49,.094,.092),smoothstep(.11,.86,inner));
        shade=mix(shade,vec3(.859,.217,.208),.62*smoothstep(.46,.94,inner-.18*(1.-arc)));
        float light=(1.-smoothstep(.17,.36,inner))*smoothstep(.12,.77,arc);
        shade=mix(shade,vec3(1.,.8,.7),light*sqrt(lips.y)*smoothstep(2.,6.,gap));
        diffuseColor.rgb=mix(diffuseColor.rgb,shade,lipMask*smoothstep(.04,1.9,gap));
      }
      if(roseBlush>.002&&pt.y>325.&&pt.y<488.&&pt.x>495.&&pt.x<837.){
        vec2 a=(pt-vec2(580.,412.))/vec2(47.,27.);
        vec2 b=(pt-vec2(773.,374.))/vec2(46.,26.);
        float blush=(exp(-dot(a,a))+exp(-dot(b,b)))*roseBlush;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.139,.184),blush*.43);
      }
    `);
  };
  function colorHair(value){dye.value.set(value)}
  function basic(color){return new T.MeshBasicMaterial({side:T.DoubleSide,color})}
  const tailoring=window.SakuraTailoring, patterns=tailoring.patterns;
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
  const originalMask=mask.getImageData(0,0,1254,1254);
  const paintMask=new T.CanvasTexture(mask.canvas);
  function tailorMask(id,rows){
    mask.putImageData(originalMask,0,0);
    if(id!=='knit'){
      const pattern=patterns[id];
      id=pattern.mask||id;
      mask.fillStyle='#fff';mask.fillRect(0,589,1254,665);
      mask.fillStyle='#000';mask.beginPath();
      rows.forEach(([y,l])=>mask.lineTo(l-3,y));
      rows.slice().reverse().forEach(([y,,r])=>mask.lineTo(r+3,y));
      mask.closePath();mask.fill();
      // The front curls sit over different sleeves and necklines.
      mask.fillStyle='#fff';
      const locks = {
        garnet:'M400 573Q501 529 598 595C694 713 585 743 549 825Q518 908 631 909Q575 940 530 899Q539 986 651 994Q518 989 511 876Q479 867 480 918Q422 838 505 780Q601 689 474 596Z M814 553Q865 648 966 635L998 668Q971 689 921 665Q869 650 865 635Q965 690 957 774Q951 821 902 862Q971 761 898 703Q826 661 814 553Z',
        iris:'M392 563Q496 527 591 590Q666 638 620 723Q609 757 550 812Q527 905 607 915Q573 943 524 890Q529 959 623 978Q549 965 504 868Q455 910 475 928Q423 841 502 766Q594 676 475 609L400 615Z M838 585Q904 655 992 642L973 676Q906 666 891 649Q992 741 956 808Q940 841 899 866Q976 760 890 698Q832 650 838 585Z',
        jade:'M375 574Q515 521 601 594Q679 678 615 750Q526 835 563 880Q585 914 630 916Q581 941 530 899Q537 962 636 996Q528 963 517 897Q477 879 484 940Q423 844 514 779Q585 710 484 613L375 619Z M822 572Q900 669 1010 668L991 687Q938 690 871 642Q969 722 956 783Q941 841 902 863Q977 735 885 695Q826 647 822 572Z',
        nocturne:'M362 558Q463 525 589 586Q676 707 547 799Q514 870 577 909Q632 958 567 1026Q523 1061 534 1094Q503 1052 562 994Q596 947 551 913Q429 846 555 739Q595 704 562 634Q468 677 415 648L354 663Z M797 569Q870 635 993 617L1039 778Q967 681 871 670Q804 652 797 569Z',
        rose:'M370 535Q529 509 609 608C683 701 611 754 571 804C534 854 576 932 634 912Q583 940 534 892C528 935 592 986 635 993C550 981 510 926 516 868Q470 896 486 940Q437 852 477 794Q581 701 504 624Q417 649 340 611Z M814 568Q909 646 1024 646L1003 690Q949 705 887 659Q968 727 957 788Q941 852 898 866Q976 766 881 696Q818 633 814 568Z'
      };
      mask.fill(new Path2D(locks[id]));
      const ends={
        jade:'M1076 816Q1140 918 1062 1006L1112 970V1092L1048 1117L1004 1139L1039 1086L1069 1071L1090 1047L1061 1002Q1130 907 1076 816Z M464 1069Q486 1078 537 1190L518 1254H438Z',
        garnet:'M837 582C860 654 941 647 999 663Q973 638 955 625L915 594Z',
        iris:'M508 629Q612 717 504 766C512 719 547 687 508 629Z',
        nocturne:'M331 619C393 604 495 606 534 592L457 595L355 572Z M552 825C427 874 663 918 567 1021C592 986 594 946 552 898Q512 877 502 831Z'
      };
      if(ends[id])mask.fill(new Path2D(ends[id]));
      mask.save();
      mask.globalCompositeOperation='lighten';mask.fillStyle='#00ff00';
      const strands={
        iris:'M390 592L593 593L644 689L671 782L561 844L677 1016L553 1000L417 950L408 747Z M855 609L1030 630L1053 850L923 956L859 921L913 817L879 718Z',
        jade:'M399 609L586 600L634 696L593 817L638 821L678 1020L427 971L405 742Z M857 624L1045 652L1041 904L901 969L869 915L908 806L895 740Z',
        garnet:'M414 574L596 583L648 704L627 800L725 888L697 1029L470 930L421 755Z M821 569L1062 639L1088 777L981 916L893 957L861 905L899 809L862 693Z',
        nocturne:'M391 754L540 799L656 839L661 1103L525 1093L492 960L360 843Z M301 465L303 572L290 667L421 633L486 521L435 458Z M884 463L1003 490L990 650L923 687Z',
        rose:'M506 592Q628 628 598 714L557 741L536 651Z'
      };
      mask.fill(new Path2D(strands[id]));
      mask.restore();
      mask.strokeStyle='#fff';mask.lineCap='round';mask.lineWidth=1.8;
      const fine={
        jade:'M528 916Q564 1008 663 996M917 690Q1024 725 981 821M922 845Q872 911 924 931',
        garnet:'M465 687Q533 780 544 650M521 845Q520 934 596 942M528 920Q560 1025 670 1000M896 666C1120 726 970 884 965 831M933 693Q1060 785 957 883',
        nocturne:'M405 656C551 684 487 723 598 676M523 775C381 682 402 837 480 832M517 774Q432 854 505 905M558 911C665 999 491 1037 536 1090 M874 652Q881 734 963 718',
        rose:'M465 699Q536 765 558 662M526 875Q531 957 605 975M537 927Q567 1020 668 1003M500 834Q437 889 501 928M893 669Q1122 720 958 842M907 843Q865 922 933 929'
      };
      if(fine[id])mask.stroke(new Path2D(fine[id]));
      const ribbons = {
        garnet:'M320 463Q354 409 436 436Q463 443 485 463L526 487L493 532L441 468L369 610L308 587L349 519L327 509Z M809 430L874 395Q929 343 989 394L978 455L945 454L1014 539L957 579L892 453L841 499L803 467Z',
        iris:'M315 478Q373 409 447 438L504 472L502 509L448 467L393 617L315 580L361 511L330 513Z M812 435L889 389Q953 345 988 402L975 450L943 453L1021 538L939 560L878 438L832 487L799 462Z',
        jade:'M316 481Q370 405 450 444L503 457L528 550L457 475L383 626L311 582L375 511L323 513Z M812 434Q923 325 983 396L982 461L951 449L1018 540L947 594L876 436L846 485L807 476Z',
        nocturne:'M312 466Q332 395 444 440L486 460L533 528L478 549L434 484L402 585L309 667L307 548L348 521Z M804 442Q943 308 970 414L960 477L995 518L949 653L905 583L877 469L821 493Z',
        rose:'M310 463Q362 398 444 432L507 467L536 530L485 552L435 476L384 617L307 574L357 507L311 507Z M812 430Q922 343 988 392L978 455L946 453L1015 534L946 590L876 439L836 500L802 477Z'
      };
      mask.fillStyle='#000';mask.fill(new Path2D(ribbons[id]));
      const slides={
        garnet:'M748 205L782 196Q819 140 856 199Q853 237 817 235L812 258L795 255L792 239L766 251L782 226Z',
        iris:'M747 224L770 205L800 163L824 188L845 221L828 238L830 267L815 269L812 234L769 255Z',
        jade:'M738 227Q752 180 805 202L790 173Q848 168 856 264L830 238L826 251L794 236L760 224L748 240Z',
        nocturne:'M780 186L811 162L797 196L806 212L871 204L884 220L859 211L830 224L837 268L815 269L818 237L788 226Z',
        rose:'M757 238L784 224L799 193L839 176Q872 202 850 231L805 252L775 267Z'
      };
      mask.fill(new Path2D(pattern.slide||slides[id]));
      if(pattern.skin){
        mask.fillStyle='#0000ff';mask.fill(new Path2D(pattern.skin));
      }
    }
    paintMask.needsUpdate=true;
  }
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
    [-2,541,681,1,5,0],[30,474,748,-4,102,-51],[86,413,804,-10,168,-147],
    [155,355,874,-18,207,-210],[245,318,909,-8,230,-228],[305,305,933,1,237,-224],
    [379,294,925,18,237,-201],[414,310,897,16,237,-171],[429,373,865,37,231,-139],
    // The oblique mandibular border is its own series of loops. A single
    // ellipse at this height cuts through the ear lobe and lower cheek.
    [448,448,839,61,224,-95],[464,486,805,78,218,-60],[473,523,789,92,213,-38],
    [480,548,782,108,211,-14],[486,579,776,123,208,16],[494,593,768,139,205,42],
    [502,606,760,151,201,75],[510,622,751,160,198,98],[517,640,744,165,195,116],
    [523,661,738,170,191,135],[529,683,730,174,188,153],[532,696,725,175,185,164],
    [534,704,719,175,181,171],[534.45,709,715,175,178,172]];
  function skull(x,y){
    const [,l,r,edge,front]=sections(scalp,y),a=clamp((2*x-l-r)/(r-l),-1,1);
    let z=edge+(front-edge)*pow(1-a*a,.54);
    // Keep the zygoma and jaw convex even where the painted ears end.
    // Varying the depth with the hair outline makes the far cheek fold.
    if(y>353){
      const d=y-414,side=x-677-.30*d;
      const surface=232-.265*d-.00148*d*d-.00385*side*side;
      const blend=ease((y-353)/67)*ease((x-492)/71)*ease((865-x)/48);
      z+=(surface-z)*blend;
    }
    let dx=x-667-.246*(y-365),dy=y-367+.238*(x-667);
    const nose=28*exp(-sq((dx-2)/17)-sq((dy-27)/23))+9*exp(-sq(dx/14)-sq(dy/44));
    const cheek=10*exp(-sq((abs(dx)-95)/38)-sq((dy-31)/29));
    const sockets=-11*exp(-sq((abs(dx)-78)/46)-sq((dy+22)/26));
    const lips=7*exp(-sq(dx/44)-sq((dy-89)/21));
    const bangs=13*exp(-sq((abs(dx)-136)/38)-sq((dy+94)/90));
    return z+nose+cheek+sockets+lips+bangs;
  }
  function rootBlend(x,y,center){
    const left=x<640,kx=left?441:879,ky=left?449:415;
    const edge=clamp(left?(568-x)/76:(x-762)/79);
    const range=pow(pow(abs(x-kx)/164,5)+pow(abs(y-ky-40)/144,5),.2);
    const g=(center?clamp((y-ky+178)/151)*clamp((1.52-abs(x-kx)/176)/.29):
      clamp((1.44-range)/.59))*edge;
    return [ease(g),51+39*exp(-sq((x-kx)/78)-sq((y-ky)/72))+.13*(y-ky)];
  }
  function shell(parent,name,rows,detail,frontZ,reverseUV,mat=hairMat,transform=null){
    const strip=(u,v,back)=>{
      const y=name==='Cranium' ? (v<.6?428*v/.6:428+106.45*(1-pow((1-v)/.4,1.43))) :
        rows[0][0]+(rows.at(-1)[0]-rows[0][0])*v;
      const [,l,r,e,f,b]=sections(rows,y),a=sin((u-.5)*PI),x=l+(r-l)*(.5+.5*a);
      let z=e+sqrt(max(0,1-a*a))*((back?b:f)-e);
      let coords;
      if(back)coords=abs(a)>.62||y<100||name.startsWith('Ringlets')||name.startsWith('Curl')?(transform?transform(x,y,a):[x,y]):reverseUV(x,y,a);
      else {if(frontZ)z=frontZ(x,y,z,a); coords=transform?transform(x,y,a):[x,y]}
      // The underside of a curl turns inwards under its visible edge.
      let taper=back && name==='Cranium' ? .15*(r-l)*a*sqrt(max(0,1-a*a)) : 0;
      // Share the comb and ribbon attachment surface across ponytail and forelock roots.
      if(name==='Cranium'||name.startsWith('Ringlets')||name.startsWith('Curl')){
        const [mix,knot]=rootBlend(x,y,name==='Cranium');
        z+=(knot-(back?16:0)-z)*mix;taper*=1-mix;
      }
      // The back wall stays inside the painted crown even from above.
      // The thin top curls and the bow gaps must keep their silhouette.
      if(back&&name==='Cranium'){
        const r=clamp((227-y)/158),recess=r*r*(3-2*r)*sqrt(max(0,1-a*a));
        z+=recess*(e-z)*.82;
        // Sweep the reverse wall under the jaw instead of through it.
        const under=ease((y-425)/73);
        const t=under*sqrt(max(0,1-a*a));
        z+=(skull(x,y)-z)*under*(1-sqrt(max(0,1-a*a)));
        taper*=1-under;
        if(t>0)return [x-taper-4*t*a,y-30*t,z-28*t,x,y];
        return [x-taper,y+45*recess,z,...coords];
      }
      return [x-taper,y,z,...coords];
    };
    surface(parent,name,detail,detail,(u,v)=>strip(u,v,false),mat);
    surface(parent,name+' back',Math.round(detail*.47),Math.round(detail*.49),(u,v)=>strip(1-u,v,true),mat);
  }
  shell(head,'Cranium',scalp,120,skull,(x,y,a)=>[573+a*89,54+y*.145,1]);
  // The collarbone, neck, sleeves and knit follow a continuous series of elliptical sections.
  const baseTorso=[[397,628,784,-34,57,-102],[453,615,790,-34,62,-121],
    [493,611,780,-35,68,-119],[541,611,770,-39,71,-121],[577,608,765,-46,71,-122],
    [588,441,779,-47,80,-138],[604,391,799,-43,89,-171],[641,354,932,-53,116,-199],
    [687,338,1003,-49,132,-205],[745,312,1032,-42,145,-212],[851,287,1051,-39,181,-224],
    [926,296,1046,-33,193,-239],[983,303,1041,-39,188,-218],[1049,318,1036,-36,164,-202],
    [1121,277,1031,-24,141,-183],[1199,296,1035,-22,134,-160],[1254,305,1042,-25,126,-151]];
  let torso=baseTorso;
  const cuts={
    garnet:[[576,598,765],[589,444,827],[614,374,923],[662,333,993],[742,297,1051],[808,299,1058],[866,298,1043],[1009,301,1037],[1100,282,1038],[1254,292,1039]],
    iris:[[584,601,766],[612,516,804],[625,368,860],[671,332,975],[758,318,1038],[843,288,1047],[922,287,1043],[1040,301,1035],[1113,284,1025],[1254,301,1022]],
    jade:[[585,601,764],[610,548,800],[624,400,842],[671,333,968],[743,304,1042],[826,272,1075],[877,245,1115],[918,248,1110],[959,250,1093],[990,279,1062],[1023,252,1088],[1044,272,1071],[1061,313,1032],[1086,336,997],[1132,340,985],[1254,315,980]],
    nocturne:[[588,601,765],[621,555,805],[655,405,877],[700,371,969],[745,340,1004],[782,322,1035],[835,312,1046],[906,269,1085],[984,224,1124],[1048,248,1098],[1094,263,1073],[1145,356,1000],[1194,400,988],[1254,418,976]],
    rose:[[581,602,765],[608,563,807],[627,388,885],[679,325,980],[748,310,1030],[849,277,1058],[928,284,1079],[961,291,1082],[1016,336,1025],[1052,350,1007],[1254,395,959]]
  };
  function torsoZ(x,y,z,a){
    const chest=(exp(-sq((x-644)/116))+exp(-sq((x-886)/109)))*exp(-sq((y-959)/152))*63;
    const shoulder=exp(-sq((x-443)/124)-sq((y-779)/182))*69;
    const neck=exp(-sq((x-691)/105)-sq((y-620)/83))*27;
    let cloth=tailoring.bulk(outfit,x,y);
    if(outfit==='garnet')cloth=20+39*exp(-sq((y-1112+abs(x-796)*.95)/133));
    if(outfit==='iris')cloth=25*exp(-sq((abs(x-793)-103-.38*max(0,821-y))/34));
    if(outfit==='nocturne')cloth=16*exp(-sq((y-870+.31*abs(x-762))/28));
    if(outfit==='jade'||outfit==='rose'||outfit==='nocturne'){
      const h=outfit==='nocturne'?964:862;
      cloth+=62*exp(-sq((abs(x-695)-306)/116)-sq((y-h)/185));
    }
    return z+(chest+shoulder+neck+cloth)*(1-a*a);
  }
  const clothes=group(frame,'Couture'), jewels=group(frame,'Jewellery');
  // Two influences for each neck ring. The upper attachment stays under
  // the skull, while the clavicles and the garment collar stay on the ribs.
  // Use both walls of the bodice itself so there is only one neck outline.
  const cervical=[];
  function neckUV(x,y){
    if(y>=558)return [x,y];
    const [,l,r]=sections(baseTorso,y);
    const mix=ease((558-y)/37);
    const v=542+(y-487)*.063;
    const a=(x-l)/(r-l);
    return [x+(617+152*a-x)*mix,y+(v-y)*mix];
  }
  function bindNeck(){
    cervical.length=0;
    for(const mesh of [...clothes.children,...backLocks]){
      const pos=mesh.geometry.attributes.position,rest=mesh.bindRest??(mesh.bindRest=pos.array.slice());
      const weights=[],start=backLocks.includes(mesh)?492:446;
      for(let i=0;i<pos.count;i++){
        const y=-rest[i*3+1];
        if(y>=581)break;
        weights.push(ease((581-y)/(581-start)));
      }
      cervical.push({pos,rest,weights});
    }
  }
  const neckDelta=new T.Matrix4();
  function skinNeck(){
    joint.updateMatrix();head.updateMatrix();
    const d=neckDelta.multiplyMatrices(joint.matrix,head.matrix).elements;
    for(const {pos,rest,weights} of cervical){
      for(let i=0;i<weights.length;i++){
        const k=i*3,w=weights[i],x=rest[k],y=rest[k+1],z=rest[k+2];
        pos.setXYZ(i,x+w*(d[0]*x+d[4]*y+d[8]*z+d[12]-x),
          y+w*(d[1]*x+d[5]*y+d[9]*z+d[13]-y),
          z+w*(d[2]*x+d[6]*y+d[10]*z+d[14]-z));
      }
      pos.needsUpdate=true;
    }
  }
  function coatZ(x,y){
    const [,l,r,e,f]=sections(torso,y),a=clamp((2*x-l-r)/(r-l),-1,1);
    return torsoZ(x,y,e+sqrt(max(0,1-a*a))*(f-e),a);
  }
  // Soft inner locks behind each ear. These use the same dye, highlights
  // and shadow bands as the underside of its own ponytail. Their roots
  // follow the head, with the tips resting behind the shoulders.
  const underHair=hairMat.clone();
  underHair.customProgramCacheKey=()=> 'nape-shade';
  underHair.onBeforeCompile=s=>{
    hairMat.onBeforeCompile(s);
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.rgb*=vec3(.76,.65,.69);
    `);
  };
  const sideHair=hairMat.clone();
  sideHair.transparent=true;
  sideHair.depthWrite=false;
  sideHair.alphaToCoverage=false;
  sideHair.alphaTest=.02;
  sideHair.customProgramCacheKey=()=> 'wisps-at-temple';
  sideHair.vertexColors=true;
  sideHair.onBeforeCompile=s=>{
    hairMat.onBeforeCompile(s);
    s.fragmentShader=s.fragmentShader.replace('if(diffuseColor.a<.79)discard;',
      'diffuseColor.a=smoothstep(.025,.82,diffuseColor.a);');
  };
  const backLocks=[];
  for(const side of [-1,1]){
    const left=side<0;
    const guides=left?
      [[404,410,566,-6,437,561,11],[450,414,625,-18,438,572,16],[495,440,658,-27,438,583,20],
       [519,455,659,-34,437,591,20],[555,474,654,-44,427,599,21],[594,499,652,-57,423,604,21],
       [636,516,659,-70,420,606,18],[680,544,635,-93,409,606,12]]:
      [[356,795,886,-21,897,470,18],[388,782,918,-23,898,484,28],[448,740,920,-28,895,495,32],
       [491,728,902,-39,889,524,31],[553,717,884,-51,873,562,35],[606,717,886,-68,862,593,38],
       [656,747,901,-83,889,609,29],[696,775,903,-97,914,634,24]];
    const lock=surface(frame,'Under ear '+side,22,32,(u,v)=>{
      const y=guides[0][0]+v*(guides.at(-1)[0]-guides[0][0]);
      const [,l,r,d,c,h,w]=sections(guides,y),a=2*u-1;
      return [l+(r-l)*u,y,d-29*a*a+6*sin(a*8+v*4),c+w*a+6*sin(5*v+2*a),h+(left?3:12)*a];
    },underHair);
    backLocks.push(lock);
    // A fine veil overlaps the root line below the ear. Use the unbroken
    // temple UVs here, leaving the negative spaces between the wisps.
    const veil=left?[[408,435,536],[471,443,568],[486,453,585],[507,466,598],[535,473,601],[598,493,591]]:
      [[349,821,886],[418,813,889],[445,805,884],[475,787,863],[529,778,854],[587,779,841]];
    const opacity=[];
    const temple=surface(frame,'Side curl '+side,30,32,(u,v)=>{
      const y=veil[0][0]+v*(veil.at(-1)[0]-veil[0][0]);
      const [,l,r]=sections(veil,y);
      const x=l+(r-l)*u;
      const [mix,knot]=rootBlend(x,y,true);
      const d=skull(x,y)*(1-mix)+knot*mix;
      const fade=ease((y-(left?481:454))/(left?116:130));
      const inner=left?1-u:u;
      opacity.push(1,1,1,ease((1-v)/.22)*ease((1-inner)/.12)*ease(inner/(.05+.38*fade+.24*v)));
      return [x,y,d-(d+30)*fade+1.2];
    },sideHair);
    temple.geometry.setAttribute('color',new T.Float32BufferAttribute(opacity,4));
    backLocks.push(temple);
  }
  // Fine strands cross the space above the collar. Carry the edge
  // loops of the left neckline up to the ear, fading the other edge
  // into the body of the ponytail. The hem varies by costume.
  function fringe(body){
    const pos=body.geometry.attributes.position,alpha=[];
    const rows=Math.round(Math.sqrt(pos.count));
    const begin=12,stop=32;
    const feather=surface(clothes,'Nape wisps',32,stop-begin,(u,v)=>{
      const i=(begin+Math.round(v*(stop-begin)))*rows;
      const y=-pos.getY(i),edge=pos.getZ(i);
      const x=485+124*u;
      const d=1-u;
      const fade=ease(v/.27)*ease((606-y)/26);
      alpha.push(1,1,1,fade*ease(u/.5)*ease((609-x)/8));
      const z=edge+79*sin(d*PI)+16*d;
      return [x,y,z+(edge+7-z)*ease((y-501)/58)+104*ease((y-576)/23)];
    },sideHair);
    feather.geometry.setAttribute('color',new T.Float32BufferAttribute(alpha,4));
  }
  // The hidden section of each tail continues behind the sleeve. When
  // the elbow lifts, these strands appear in the space the arm occupied.
  const lining=group(frame,'Inner tails');
  for(const side of [-1,1]){
    const right=side>0;
    for(let i=0;i<3;i++){
      surface(lining,'Undercurl '+side+' / '+i,21,33,(u,v)=>{
        const a=side*(2*u-1),phase=i*1.81+side*.6;
        const y=718+v*568;
        const cx=right?944:376;
        const reach=1-.14*ease((v-.74)/.29);
        const x=cx+side*((i-1)*(right?60:91)+(right?62:91)*a+
          (39-4*i)*sin(v*8.1+phase))*reach;
        const z=-184+31*(1-a*a)+21*sin(v*8.6+phase)+25*i;
        const wave=.5+.5*sin(8*v+phase);
        const along=1003+194*v+8*a+18*sin(4*v+phase);
        return [x,y,z,250+37*a+15*wave+9*sin(14*v+phase),along];
      },underHair);
    }
  }
  const tails=[],falls=[];
  const left=[[409,373,493,-103,-40,-169],[437,308,519,-98,-18,-170],[499,295,612,-109,-21,-212],
    [544,170,612,-98,-10,-231],[579,136,612,-99,-9,-249],[626,111,602,-96,-30,-237],[688,77,491,-96,-33,-228],
    [802,15,472,-88,-55,-258],[892,0,442,-122,-46,-273],[1081,0,497,-128,-60,-257],[1210,24,540,-133,-38,-245],[1254,124,560,-133,-43,-241]];
  const right=[[356,861,972,-97,-74,-130],[391,850,997,-107,-51,-171],[449,814,994,-116,-26,-195],[475,781,1015,-101,-29,-214],
    [532,757,1102,-104,-14,-228],[618,758,1136,-112,-24,-263],[744,884,1192,-117,-37,-285],
    [831,899,1251,-138,-56,-303],[975,887,1254,-114,-49,-290],[1107,874,1254,-119,-65,-283],[1254,850,1180,-120,-33,-276]];
  for(const [s,x,y,outline] of [[-1,447,448,left],[1,871,407,right]]){
    const pivot=group(head,'Tail hinge '+s,x,-y,83),fall=group(pivot,'Tresses '+s,-x,y,-83);
    tails.push(pivot);falls.push({fall,s,outline,groom:group(fall,'Main locks '+s)});
  }
  // Bind the back of each ponytail to both the knot and the support it
  // rests on. Only a small strip next to the collar follows the shoulder.
  const anchors=[];
  function pinLocks(mesh,sign,front=false){
    const pos=mesh.geometry.getAttribute('position'),raw=mesh.sourcePositions??(mesh.sourcePositions=pos.array.slice());
    pos.array.set(raw);
    const bindings=[],loop=[],tips=[];
    // Falloff from the free loop to the stitched centre. The back of
    // the ribbon and the hair beneath it share the same displacement.
    const kx=sign<0?441:879,ky=sign<0?477:412;
    for(let i=0;i<pos.count;i++){
      const x=raw[3*i],y=-raw[3*i+1],z=raw[3*i+2];
      const out=sign*(x-kx);
      if(out>4&&out<158&&abs(y-ky)<104){
        const f=ease((out-4)/44)*ease((158-out)/72)*ease((104-abs(y-ky))/79);
        if(f>.001)loop.push([i,f]);
      }
      if(y<463)continue;
      if(front){
        const along=sign<0?653:514,mid=sign<0?542:904;
        const f=ease((108-abs(y-along))/92)*ease((101-abs(x-mid))/79);
        if(f>.001)tips.push([i,f]);
      }
      const [,l,r]=sections(torso,y);
      const ix=sign===-1?1:2;
      let dist=0;
      if(sign*(x-(sign<0?l:r))>0){
        let best=Infinity;
        for(let k=1;k<torso.length;k++){
          const q=torso[k-1],p=torso[k],ax=q[ix],ay=q[0],dx=p[ix]-ax,dy=p[0]-ay;
          const f=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));
          best=min(best,sq(x-ax-dx*f)+sq(y-ay-dy*f));
        }
        dist=sqrt(best);
      }
      const cap=clamp((y-457)/111);
      // The section resting on silk shares the shoulder weights. Only
      // the free edge can swing independently of the underlying trim.
      const lower=front?ease((y-557)/99):0;
      const influence=ease((131-dist)/117)*ease(cap)*(1-.15*lower);
      if(influence<.0001)continue;
      const placed=coatZ(x,y)+(front?19*lower-6.5:-9);
      bindings.push([i,influence,placed]);
    }
    anchors.push({mesh,pos,raw,bindings,loop,tips,sign});
  }
  const align=new T.Matrix4();
  function settleLocks(pull=0,brush=0){
    frame.updateWorldMatrix(true,false);
    skinNeck();
    for(const {mesh,pos,raw,bindings,loop,tips,sign} of anchors){
      pos.array.set(raw);
      mesh.updateWorldMatrix(true,false);
      const m=align.copy(mesh.matrixWorld).invert().multiply(frame.matrixWorld).elements;
      for(const [i,w,z] of bindings){
        const j=3*i,x=raw[j],y=raw[j+1],d=raw[j+2];
        pos.setXYZ(i,x+w*(m[0]*x+m[4]*y+m[8]*z+m[12]-x),
          y+w*(m[1]*x+m[5]*y+m[9]*z+m[13]-y),
          d+w*(m[2]*x+m[6]*y+m[10]*z+m[14]-d));
      }
      if(sign*brush>0){
        for(const [i,w] of tips){
          const t=brush*sign*w;
          pos.setXYZ(i,pos.getX(i)+sign*3.4*t,pos.getY(i)-3.1*t,pos.getZ(i)+(sign>0?5.4:6.2)*t);
        }
      }
      if(sign*pull>0){
        for(const [i,w] of loop){
          const t=pull*sign*w;
          pos.setXYZ(i,pos.getX(i)+sign*12*t,pos.getY(i)+5.6*t,pos.getZ(i)+57*t);
        }
      }
      pos.needsUpdate=true;
    }
  }
  function fitHair(){
    anchors.length=0;
    for(const {groom,s,outline} of falls){
      clearMeshes(groom);
      shell(groom,'Ringlets '+s,outline,84,(x,y,z,a)=>z+sin(.025*y+a*5)*17*(1-a*a),
        (x,y,a)=>[s===1?1087+a*29:212+a*80,704+((y-370)*.47),1],hairMat);
      // Bind both sides. Otherwise the inside of the lock lifts out of
      // the silhouette when she bows her head and the lens rises.
      pinLocks(groom.children[0],s);
      pinLocks(groom.children[1],s);
      const locks=strands[s<0?0:1].children[0].children;
      pinLocks(locks[0],s,true);pinLocks(locks[1],s,true);
    }
  }
  const foregroundHair=hairMat.clone();
  foregroundHair.customProgramCacheKey=()=> 'tapered-front-locks';
  foregroundHair.onBeforeCompile=shader=>{
    hairMat.onBeforeCompile(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      // Keep background fabric off the moving section of the curl.
      if(pt.y>585.&&maskVal<.47)discard;
    `);
  };
  // Sculpted locks that pass in front of the shoulders.
  const cascades=[
   [[430,425,461,11,37,-26],[457,392,500,18,82,-31],[502,357,514,28,112,-29],[542,305,540,47,125,-26],
    [572,302,585,91,149,-19],[588,420,615,128,158,24],[625,491,639,159,202,109],[667,534,656,179,220,137],
    [717,531,658,191,228,125],[774,484,655,207,234,141],[816,456,588,213,245,159],[859,451,563,227,258,147],
    [905,474,594,241,271,175],[943,510,629,248,275,190],[983,536,648,248,269,186],[1011,648,680,243,249,216]],
   [[406,853,898,10,49,-44],[469,805,962,1,63,-40],[546,786,981,27,91,-52],[600,784,936,56,114,-12],
    [656,818,956,89,144,36],[709,837,1007,132,176,53],[754,879,1018,138,179,104],[798,899,1024,151,209,124],
    [832,886,1006,184,246,155],[864,868,958,203,253,177],[897,875,933,214,256,193],[937,883,919,229,262,205]]
  ];
  const strands=[];
  cascades.forEach((rows,j)=>{
    const [y,l,r]=rows[0],x=(l+r)/2,arm=group(head,'Wave '+j,x,-y,83),locks=group(arm,'Curl '+j,-x,y,-83);
    strands.push(arm);
    shell(locks,'Curl front '+j,rows,57,null,(x,y,a)=>[j?856+27*a:461+30*a,487+max(0,y-450)*.12,1],foregroundHair);
  });
  // Sculpt the smile in the skull's local frame. Only the cheeks, lips and brows
  // move. The lower jaw, hairline, eye sockets and the neck keep their own shape.
  const face=head.getObjectByName('Cranium');
  function expression(mesh,name,offset){
    const geo=mesh.geometry, p=geo.attributes.position, points=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=-p.getY(i),z=p.getZ(i);
      const [dx,dy,dz]=offset(x,y,z,i);
      points.set([x+dx,-y-dy,z+dz],i*3);
    }
    const attr=new T.BufferAttribute(points,3);attr.name=name;
    (geo.morphAttributes.position??=[]).push(attr);
    mesh.updateMorphTargets();
  }
  expression(face,'Smile',(x,y)=>{
    const u=.978*(x-694)-.208*(y-450),v=.208*(x-694)+.978*(y-450);
    const corners=exp(-sq((abs(u)-37)/22)-sq(v/15));
    const upperLip=exp(-sq(u/40)-sq(v/12));
    const cheek=exp(-sq((abs(u)-80)/31)-sq((v+43)/21));
    const dx=Math.sign(u)*(2.6*corners+1.4*cheek),dy=-4.5*corners-3.3*cheek+.7*upperLip;
    return [.978*dx+.208*dy,.978*dy-.208*dx,3*corners+6.7*cheek+.9*upperLip];
  });
  expression(face,'Brow lift',(x,y)=>{
    const u=.978*(x-656)-.208*(y-285),v=.208*(x-656)+.978*(y-285);
    const brow=exp(-sq((abs(u)-73)/42)-sq(v/21));
    return [0,-4.2*brow,1.85*brow];
  });

  expression(face,'Surprise',(x,y)=>{
    const u=.978*(x-694)-.208*(y-450),v=.208*(x-694)+.978*(y-450);
    const lip=exp(-sq(u/41)-sq(v/14)),a=exp(-sq((abs(u)-34)/25)-sq(v/19));
    const eye=exp(-sq((abs(u)-83)/46)-sq((v+123)/19));
    const dx=-u*.23*lip,dy=6.75*a-4.1*eye;
    return [.978*dx+.208*dy,.978*dy-.208*dx,2*lip+1.5*eye];
  });
  expression(face,'Thoughtful',(x,y)=>{
    const u=.978*(x-694)-.208*(y-450),v=.208*(x-694)+.978*(y-450);
    const lip=exp(-sq(u/32)-sq((v-5)/17));
    const soft=sq(min(1,abs(u)/40))*exp(-sq(max(0,abs(u)-40)/24)-sq(v/21));
    const dx=-.142*u*lip,dy=8.62*soft-.95*lip;
    return [.978*dx+.208*dy,.978*dy-.208*dx,1.2*lip];
  });

  const attentive=(x,y)=>{
    const first=x<662,dx=x-(first?580:746),dy=y-(first?360:324);
    const theta=first?-.217:-.14,a=dx*cos(theta)+dy*sin(theta),b=dy*cos(theta)-dx*sin(theta);
    const tilt=9.13*exp(-sq((b+15)/17)-pow(a/45,4));
    return [-sin(theta)*tilt,cos(theta)*tilt,tilt*.12];
  };
  expression(face,'Reading gaze',attentive);

  // Unilateral lift at the corner of the mouth and the matching cheek.
  // A second independent target relaxes the lip line during close work.
  expression(face,'Half smile',(x,y)=>{
    const u=.978*(x-694)-.208*(y-450),v=.208*(x-694)+.978*(y-450);
    const edge=exp(-sq((abs(u)-36)/23)-sq(v/16));
    const cheek=exp(-sq((abs(u)-78)/35)-sq((v+41)/24));
    const dx=2.6*edge+.76*cheek,dy=-Math.tanh(u/22)*(3.8*edge+3.1*cheek);
    return [.978*dx+.208*dy,.978*dy-.208*dx,Math.tanh(u/27)*(edge+2.1*cheek)];
  });
  expression(face,'Purse lips',(x,y)=>{
    const u=.978*(x-694)-.208*(y-450),v=.208*(x-694)+.978*(y-450);
    const lip=exp(-sq(u/55)-sq(v/19)),edge=exp(-sq((abs(u)-36)/23)-sq(v/16));
    const dx=-.34*u*lip,dy=-.263*v*lip+1.77*edge;
    return [.978*dx+.208*dy,.978*dy-.208*dx,6*lip];
  });

  expression(face,'Release jaw',(x,y)=>{
    const u=.978*(x-694)-.208*(y-450),v=.208*(x-694)+.978*(y-450);
    const jaw=exp(-sq(u/78)-sq((v-54)/44)),lip=exp(-sq(u/33)-sq((v-10)/14));
    const value=4.3*jaw+2.1*lip;
    return [.207*value,.978*value,1.1*lip-1.6*jaw];
  });

  // Both lids wrap around a corneal cap. The lid margins meet at a lower
  // position during an ordinary blink than they do during a smiling squint.
  const lids=[],pupils=[];
  function eyes(cx,cy,angle,side){
    const X=(x,y)=>cx+x*cos(angle)-y*sin(angle),Y=(x,y)=>cy+x*sin(angle)+y*cos(angle);
    const origin=skull(cx,cy),axis=group(head,'Eye socket '+side,cx,-cy,origin);
    const local=(x,y,rise)=>[X(x,y)-cx,Y(x,y)-cy,skull(X(x,y),Y(x,y))-origin+rise];
    const eyeball=group(axis,'Corneal pivot '+side,0,0,-83);
    // The cornea is a spherical cap, sampled inside a fixed limbus. Only the
    // iris rotates; skin, lashes and the margins of the sclera remain stationary.
    const offset={value:new T.Vector2(0,0)};
    const irisMat=paintMat.clone();irisMat.transparent=true;irisMat.alphaTest=.01;irisMat.depthWrite=false;
    irisMat.onBeforeCompile=s=>{
      s.uniforms.shift=offset;
      s.uniforms.loc={value:new T.Vector3(cx,cy,side)};
      s.uniforms.ang={value:new T.Vector2(cos(angle),sin(angle))};
      s.fragmentShader='uniform vec2 shift; uniform vec3 loc; uniform vec2 ang;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 q=vec2(vMapUv.x,1.-vMapUv.y)*1254.-loc.xy;
        mat2 toLocal=mat2(ang.x,-ang.y,ang.y,ang.x);
        vec2 d=toLocal*q;
        float center=loc.z*5.1;
        vec2 h=d-vec2(center,0.);
        vec2 ij=h-shift;
        vec2 src=vec2(ij.x+center,clamp(ij.y,-13.2,11.8));
        vec2 uv=(loc.xy+mat2(ang.x,ang.y,-ang.y,ang.x)*src)/1254.;
        vec3 ink=texture2D(map,vec2(uv.x,1.-uv.y)).rgb;
        float alpha=1.-smoothstep(.91,1.03,length(ij/vec2(22.5,26.4)));
        vec3 rim=vec3(.069,.026,.026);
        ink=mix(ink,rim,.7*(1.-smoothstep(-20.,-10.,ij.y)));
        vec3 white=mix(vec3(.365,.224,.221),vec3(1.,.921,.866),smoothstep(-15.,6.,d.y));
        float nearFocus=smoothstep(6.,11.,shift.y);
        white=mix(white,vec3(.125,.062,.061),nearFocus*.79*(1.-smoothstep(-9.,.3,d.y)));
        vec3 eye=mix(white,ink,alpha);
        vec2 boundary=h/vec2(34.,17.);
        float feather=1.-smoothstep(.76,1.035,dot(boundary,boundary));
        float lower=12.95+.61*loc.z-.055*d.x*loc.z;
        float upper=-15.2+.0097*d.x*d.x;
        feather*=smoothstep(upper,upper+3.1,d.y)*(1.-smoothstep(lower-2.2,lower,d.y));
        feather*=1.-smoothstep(24.,32.,abs(h.x));
        eye=mix(eye,vec3(.126,.045,.047),.19*(1.-smoothstep(upper,upper+9.,d.y)));
        float shade=smoothstep(4.2,11.8,shift.y);
        eye=mix(eye,vec3(1.,.377,.084),(.152-.022*shade)*smoothstep(5.,12.,d.y)*alpha);
        eye*=1.-.08*shade*alpha;
        diffuseColor.rgb=eye;diffuseColor.a=feather*smoothstep(.1,2.3,length(shift));
      `);
    };
    const iris=surface(axis,'Iris '+side,44,22,(u,v)=>{
      const x=(u-.5)*72+side*5.1, top=-15.64+10*sq((u-.5)*2),y=top+(28.12-13*sq((u-.5)*2))*v;
      const p=local(x,y,2.1+2.1*(1-sq((u-.5)*2)));
      return [...p,X(x,y),Y(x,y)];
    },irisMat);
    iris.renderOrder=-3;
    expression(iris,'Reading gaze',(x,y)=>attentive(x+cx,y+cy));
    pupils.push({eyeball,offset,iris});
    const cover=group(axis,'Lid muscles '+side);
    const ink=basic('#532625'),rim=basic('#b5685d'),fan=basic('#552a25'),softInk=basic('#af5f4e');
    const skin=lidMat.clone();skin.onBeforeCompile=lidMat.onBeforeCompile;
    const lashPaint=[ink,rim,fan,softInk];
    for(const paint of lashPaint){paint.transparent=true;paint.depthWrite=false}
    const parts=[];
    function curve(x,shape){
      const d=clamp((x+side*6)/58,-1,1),f=max(0,1-d*d),slope=-4.3*d*side;
      const up=1-24*pow(f,.78)+slope,down=5+13*f+slope;
      const shut=shape===1?5.1+7.3*f+slope:6.32-12.7*f+slope;
      return {f,slope,up,down,shut};
    }
    function lidPart(name,m,n,shape,mat,sideFade){
      const mesh=surface(cover,name+' '+side,m,n,(u,v)=>shape(u,v,0),mat);
      const geo=mesh.geometry;
      for(const target of [1,2]){
        expression(mesh,target===1?'Blink':'Happy eyes',(x,y,z,i)=>{
          const [a,b,c]=shape((i%(m+1))/m,Math.floor(i/(m+1))/n,target);
          return [a-x,b-y,c-z];
        });
      }
      if(mat===lidMat)mesh.material=skin;
      else mesh.renderOrder=mat===softInk?1:2;
      const fade=geo.getAttribute('edgeBlend');
      if(fade)for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
        const w=clamp(min(i,m-i)*.19)*clamp((sideFade==='upper'?j*.313:(n-j)*.182));
        fade.setX(j*(m+1)+i,w);
      }
      parts.push(mesh);
    }
    for(const upper of [true,false]){
      lidPart(upper?'Upper eyelid':'Lower eyelid',54,12,(u,v,shape)=>{
        const x=(u-.5)*128-side*5,{f,slope,up,down,shut}=curve(x,shape);
        const margin=shape?shut+(upper?1.4:-1.4):(upper?up:down);
        const fixed=upper?-14-32*pow(f,.62)+slope:18+17*pow(f,.6)+slope;
        const y=upper?fixed+(margin-fixed)*v:margin+(fixed-margin)*v;
        const z=(upper?7.6:6.2)+2.4*f*sin(PI*v);
        const tx=x*.62+side*6,ty=upper?26+7*sin(v*PI):28+v*5;
        return [...local(x,y,z),X(tx,ty),Y(tx,ty)];
      },lidMat,upper?'upper':'lower');
    }
    const water=basic('#995240');
    water.transparent=true;water.depthWrite=false;
    lidPart('Lower waterline',40,2,(u,v,shape)=>{
      const x=(u-.5)*79-side*4,{down,shut}=curve(x,shape);
      const y=(shape?shut:down)-.12+(v-.47)*1.54*pow(max(0,sin(PI*u)),.74);
      return [...local(x,y,8.1),0,0];
    },water);
    lidPart('Lash shadow',54,4,(u,v,shape)=>{
      const x=(u-.5)*109-side*6,{up,shut}=curve(x,shape);
      const width=(shape?8.30:8.33)*pow(max(0,sin(PI*u)),.66)*(1-.43*(2*u-1)*side);
      return [...local(x,(shape?shut:up+4)+(v-.52)*width,11.08),0,0];
    },softInk);
    lidPart('Silk lash line',56,4,(u,v,shape)=>{
      const x=(u-.5)*108-side*6,{up,shut}=curve(x,shape);
      const width=(shape?5.08:7.1)*pow(max(0,sin(PI*u)),.59)*(1-.43*(2*u-1)*side);
      return [...local(x,(shape?shut:up+4)+(v-.5)*width,11.5),0,0];
    },ink);
    lidPart('Lid crease',36,3,(u,v,shape)=>{
      const x=(u-.5)*81-side*7,{up,shut}=curve(x,shape);
      const y=shape?shut-5.2-5.8*sin(PI*u):up-4;
      return [...local(x,y+(v-.5)*sin(PI*u)*(shape?1.15:0),11),0,0];
    },rim);
    for(let i=0;i<6;i++){
      lidPart('Outer lashes '+i,13,2,(u,v,shape)=>{
        const base=-side*(20+i*5.53),x=base-side*u*(5.2+1.47*i),{up,shut}=curve(base,shape);
        const y=(shape?shut:up+4)-u*(shape===1?-.33:1.89)-u*u*([3.92,5.76,4.26,6.96,6.2,8.3][i])+(v-.5)*(1-u)*(2.1+.24*i);
        return [...local(x,y,11.9),0,0];
      },fan);
    }
    lids.push({cover,parts,water,skin,lashPaint});
  }
  eyes(580,360,-.217,1);eyes(746,324,-.14,-1);
  function glint(anchor,name,color){
    const light=group(anchor,name);
    const beam=basic(color);
    for(let i=0;i<2;i++){
      const star=surface(light,'Reflection',16,2,(u,v)=>[(u-.5)*40,(v-.5)*4*sq(1-abs(2*u-1)),1],beam);
      star.rotation.z=i*PI/2+.18;
    }
    return light;
  }
  const jewel=glint(head,'Hairpin highlight',0xfff8dd);
  const pendant=group(frame,'Pendant joint');
  const pendantSolid=group(pendant,'Gemstone');
  const sparkle=glint(pendant,'Pendant highlight',0xfff8ed);
  const claspLight=glint(frame,'Brooch highlight',0xffefd2);
  function clearMeshes(parent){
    parent.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
    parent.clear();
  }
  let dressedZ=coatZ;
  // The gem has a raised, faceted crown. It pivots from the bail, separately from the neckline.
  function cabochon(parent,name,gem,movable){
    const [cx,cy,w,h]=gem,anchor=movable?[cx,cy-h,dressedZ(cx,cy-h)]:[0,0,0];
    if(movable)pendant.position.set(anchor[0],-anchor[1],anchor[2]);
    surface(parent,name,18,6,(u,v)=>{
      const a=2*PI*u, dx=cos(a)*v,dy=sin(a)*v;
      const x=cx+w*dx*(1+(movable?.21:0)*dy),y=cy+h*dy;
      const rise=2+min(12,w*.56)*sqrt(max(0,1-v*v));
      return [x-anchor[0],y-anchor[1],dressedZ(x,y)+rise-anchor[2],x,y];
    },paintMat);
    const sx=cx-.33*w,sy=cy-.38*h;
    (movable?sparkle:claspLight).position.set(sx-anchor[0],-sy+anchor[1],dressedZ(sx,sy)+17-anchor[2]);
  }
  const ornaments=group(head,'Hair ornaments');
  let fixedGem=false;
  const atelier=window.makeAtelier?.({T,frame,head,falls,strands,group,paintMat,hairMat,dye,coatZ:(x,y)=>dressedZ(x,y),surface,clearMeshes});
  // The bodice and back curls share a narrow seam at the shoulder. Bind
  // that seam, the sleeve and the exposed part of the upper arm to the
  // same elbow. The centre panel and both sides of the neck stay fixed.
  // [hem centre, half width, opening height, distance along the
  // upper arm, side seam, start of the sleeve head]. Long silk
  // sleeves hang beyond the elbow. A gathered sleeve ends near mid-arm.
  const sleeveCuts={
    pearl:[[401,126,1199,.848,544,613],[970,83,1189,.843,923,656]],
    moon:[[382,139,1018,.716,543,599],[992,111,1054,.732,899,637]],
    celeste:[[383,133,962,.665,536,610],[978,125,976,.656,859,639]],
    rose:[[413,74,1019,.631,503,617],[963,63,1010,.615,906,666]],
    jade:[[401,95,1036,.608,512,619],[976,73,1056,.649,909,677]],
    nocturne:[[408,89,998,.58,527,691],[963,81,1011,.552,888,736]],
    solstice:[[415,94,1083,.686,527,624],[966,87,1084,.694,891,663]]
  };
  // The resting illustration includes a second, lower cuff below
  // each loose sleeve. As the separate bell rises, unfold the satin
  // above it over the side panel. Keep embroidery and the lapel pinned.
  const panelFit={
    pearl:[[245,305,500,563,864,1127],[890,961,1038,1085,849,1122]],
    moon:[[300,353,480,540,1024,1195],[923,976,1023,1074,978,1206]],
    celeste:[[282,350,481,544,931,1137],[896,943,1026,1088,995,1211]]
  };
  const panels=[[],[]],unfurl=[0,0];
  function foldPanel(side,amount){
    if(unfurl[side]===amount)return;
    for(const [uv,parts]of panels[side]){
      for(const [i,v,dv]of parts)uv.setY(i,v+dv*amount);
      uv.needsUpdate=true;
    }
    unfurl[side]=amount;
  }
  function fitPanels(){
    for(const side of [0,1]){
      panels[side].length=0;
      const cut=panelFit[outfit]?.[side];
      if(!cut)continue;
      const [a,b,c,d,y0,hem]=cut;
      for(const mesh of [...clothes.children,...anchors.map(v=>v.mesh)]){
        const uv=mesh.geometry.attributes.uv,parts=[];
        for(let i=0;i<uv.count;i++){
          const x=uv.getX(i)*1254,v=uv.getY(i),y=(1-v)*1254;
          if(x<=a||x>=d||y<=y0)continue;
          const w=ease((x-a)/(b-a))*ease((d-x)/(d-c));
          const t=(y-y0)/(1254-y0);
          parts.push([i,v,w*t*t*(1.5-.5*t)*(1254-hem)/1254]);
        }
        if(parts.length)panels[side].push([uv,parts]);
      }
    }
  }
  const armLinks=[[],[]];
  function fitUpperArms(){
    armLinks[0].length=armLinks[1].length=0;
    for(const obj of [...clothes.children,...anchors.map(a=>a.mesh)]){
      const pos=obj.geometry.attributes.position;
      const raw=obj.sourcePositions||pos.array.slice();
      for(let i=0;i<pos.count;i++){
        const k=i*3,x=raw[k],y=-raw[k+1],z=raw[k+2];
        if(y<597||x>609&&x<785)continue;
        const right=+(x>690),[a,b,c,h]=patterns[outfit].sleeves[right];
        const cut=sleeveCuts[outfit]?.[right];
        if(cut){
          const [cx,width,hem,ratio,inside,top]=cut;
          if(y<top)continue;
          const side=right?1:-1;
          const q=clamp((y-top)/(hem-top));
          const mid=a+(cx-a)*q;
          const seam=side*(x-inside);
          const inset=patterns[outfit].drape?0:30*ease(q);
          const shape=ease((seam+38+inset)/83)*(1-ease((side*(x-mid)-width-9)/88));
          if(shape>0)armLinks[right].push({obj,pos,i,x,y,z,w:shape,q,mid,inter:(x-mid)/width,frontZ:coatZ(x,y)});
          continue;
        }
        if(y<741)continue;
        const q=clamp((y-741)/513);
        const mid=q<.58?a+(b-a)*q/.58:b+(c-b)*(q-.58)/.42;
        const inter=abs(x-mid);
        const inside=right?x<mid:x>mid;
        const blend=1-ease((inter-h*(inside?.68:.84))/(h*(inside?.62:1.08)));
        const w=q*(.71+.29*ease(q/.67))*blend;
        if(w>.0001)armLinks[right].push({obj,pos,i,x,y,z,w,mid,q,inter});
      }
    }
  }
  function dressArm(side,elbow,strength,wrist=elbow){
    const right=+(side>0),list=armLinks[right];
    if(!list.length)return;
    const [,,c,h]=patterns[outfit].sleeves[right];
    const loose=patterns[outfit].drape;
    if(loose)foldPanel(right,ease((strength-.02)/.83));
    const cut=sleeveCuts[outfit]?.[right];
    const f=strength*.265;
    const dx=clamp(elbow.x-c,-156,156)*f;
    const dy=clamp(-elbow.y-1245,-196,33)*f;
    const dz=clamp(elbow.z-136,0,399)*f;
    gusset.value.setComponent(right,patterns[outfit].skin?ease((strength-.26)/.74):0);
    let shoulderX,drop,travel,depth,sweep,hem;
    const ux=wrist.x-elbow.x,uy=elbow.y-wrist.y,uz=wrist.z-elbow.z;
    const denom=max(1,ux*ux+uy*uy);
    if(cut){
      const [cx,width,y,r]=cut;
      shoulderX=right?935:409;
      travel=clamp((elbow.x-shoulderX)*r,-195,186);
      drop=clamp((-elbow.y-737)*r,28,443);
      depth=clamp((elbow.z-94)*r,0,416);
      sweep=clamp(travel/max(245,Math.hypot(travel,drop)),-.82,.82);
      hem=y;
    }
    let old=null;
    for(const {obj,pos,i,x,y,z,w,q,mid,inter,frontZ} of list){
      if(old!==obj){
        old=obj;
        obj.updateWorldMatrix(true,false);
        align.copy(obj.matrixWorld).invert().multiply(frame.matrixWorld);
        pos.needsUpdate=true;
      }
      // Apply deltas in the chest frame also to the locks crossing the
      // garment, preserving the registration of the two original surfaces.
      const e=align.elements;
      let a,v,r;
      if(cut){
        // Sweep the fitted silk along the upper arm. The seam nearest
        // the body settles towards the ribs, while the free hem swings
        // outwards and drops a little under its own weight.
        const t=q*q*(2-q),weight=w*strength,arm=clamp((y-688)/(hem-688));
        const swing=sweep*ease((q-.15)/.8);
        const hang=loose?35+39*max(0,-side*inter):0;
        const center=shoulderX+travel;
        const fold=loose?1-ease((y-hem+126)/(1254-hem+126)):1-ease((y-hem+18)/(1254-hem+18));
        const extension=loose?.58:.94;
        const anchor=loose?1:right?ease((x-886)/77):ease((544-x)/84);
        a=weight*(t*(center-mid)*extension+(x-mid)*(sqrt(1-swing*swing)-1))*(loose?1:.088+.912*fold)*anchor;
        v=-weight*fold*(t*(737+drop-hem+hang)-swing*(x-mid))*anchor;
        const lip=1-ease((y-hem+(loose?31:-12))/(loose?132:53));
        const front=94+depth*arm*(loose?.22:.97)+(84+18*q)*sqrt(max(0,1-inter*inter));
        r=weight*ease((q-.018)/.48)*(front-frontZ)*lip;
        // Rest the fabric against the inside of the returning forearm,
        // also when the elbow points outwards and the wrist lies behind it.
        const bx=x+a-elbow.x,by=y-v+elbow.y;
        const along=clamp((bx*ux+by*uy)/denom);
        const d2=sq(bx-along*ux)+sq(by-along*uy);
        if(d2<141*141){
          const behind=elbow.z+uz*along-57;
          r-=max(0,z+r-behind)*ease((141-sqrt(d2))/83)*strength;
        }
      }else{
        const shrink=(x-mid)*.18*q*f;
        const roll=.57+.43*q;
        a=w*(dx*roll-shrink);v=-w*dy;r=w*(dz*q+f*(25-27*(inter/h)**2));
      }
      if(obj.parent===clothes){
        pos.setXYZ(i,x+a,-y+v,z+r);
      }else{
        const raw=obj.sourcePositions;
        const follow=raw?1:0;
        const ox=follow?pos.getX(i):x,oy=follow?pos.getY(i):-y,oz=follow?pos.getZ(i):z;
        pos.setXYZ(i,ox+e[0]*a+e[4]*v+e[8]*r,oy+e[1]*a+e[5]*v+e[9]*r,oz+e[2]*a+e[6]*v+e[10]*r);
      }
    }
  }

  function wear(id,image,details){
    if(outfit===id&&image.naturalWidth<=atlasSize)return;
    atlasSize=image.naturalWidth;
    paint.clearRect(0,0,1254,1254);paint.drawImage(image,0,0,1254,1254);texture.needsUpdate=true;
    // Upgrading the same look must not reset a blink, grip or costume.
    if(outfit===id)return;
    foldPanel(0,0);foldPanel(1,0);
    outfit=id;gusset.value.set(0,0,0,0);
    lining.visible=!!patterns[id].skin;
    clearMeshes(clothes);clearMeshes(jewels);clearMeshes(pendantSolid);
    clearMeshes(ornaments);
    const cut=cuts[id]||patterns[id].cut;
    fixedGem=!!details.fixedGem;
    torso=!cut ? baseTorso : [...baseTorso.slice(0,4),...cut.map(([y,l,r])=>[y,l,r,...sections(baseTorso,y).slice(3)])];
    tailorMask(id,torso);
    fitHair();
    shell(clothes,'Tailored bodice '+id,torso,116,torsoZ,(x,y,a)=>y<589?[684+a*43,558,0]:[455+a*115,783+(y-589)*.64,0],atelier?.fabric??hairMat,neckUV);
    fringe(clothes.children[0]);
    bindNeck();settleLocks();
    dressedZ=tailoring.fit({id,clothes,ornaments,sections,torso,surface,fabric:atelier?.fabric??hairMat,coatZ,paintMat,skull,details});
    atelier?.tailor(id);fitUpperArms();fitPanels();
    const [px,py]=details.pin;
    jewel.position.set(px,-py,skull(px,py)+8);
    cabochon(pendantSolid,'Drop',details.gem,true);
    claspLight.visible=!!details.clasp;
    if(details.clasp)cabochon(jewels,'Brooch',details.clasp,false);
    if(moments?.views)moments.views.render();else renderer.render(scene,camera);
  }
  function breeze(speed){wind=clamp((speed||0)/35)}
  function blinkAt(time,center,length=1){
    const d=(time-center)/length;
    return d<0?ease(1+(d+.014)/.088):1-ease((d-.021)/.147);
  }
  function beat(time,start,rise,hold,release){
    return ease((time-start)/rise)*(1-ease((time-start-rise-hold)/release));
  }
  // Pick a cue once per interval of portrait time, never once per frame.
  // Pausing, resuming or changing the refresh rate preserves the performance.
  const cue=i=>{const v=sin(42.137*i+9.16)*3178.623;return v-Math.floor(v)};
  function drift(t){
    const i=Math.floor(t),u=ease(t-i);
    return 2*(cue(i)*(1-u)+cue(i+1)*u)-1;
  }
  function rest(t){
    // Sometimes watch something pass by the window, sometimes glance down
    // at the desk. Eyes arrive first and return before the chin lifts.
    const i=Math.floor(t/8.6),u=t-i*8.6;
    const at=i===0?3.83:1.13+2.44*cue(i+14);
    const low=i===1||(i>1&&cue(i+24)>.67);
    const sign=i===0?-1:i===1?1:cue(i+5)<.48?-1:1;
    const stay=1.03+cue(i+41)*1.81;
    const interest=i<2?1:cue(i+17)>.28?.68+.32*cue(i+27):.12;
    const glance=beat(u,at,.139,stay,.177)*interest;
    const study=beat(u,at+.49,.178,stay*.38,.38);
    const tilt=beat(u,at+.125,.67,stay-.46,.88)*interest;
    const settle=beat(u,at+.41,1.04,stay-.68,1.36)*interest;
    const returnLook=beat(u,at+stay+.35,.58,.36,1.09);
    return {
      headX:sign*tilt*(low?.42:.93),headY:tilt*(low?.72:-.23),
      eyesX:sign*glance*((low?.49:.96)-.18*study),eyesY:glance*(low?.89:-.26+.17*study),
      desk:low?tilt:0,weight:sign*settle,tilt:sign*tilt,smile:returnLook*interest,
      brow:(glance*.31-.16*study)*interest,blink:max(blinkAt(u,at+stay+.13,1.07),i===0?blinkAt(u,1.79,.94):blinkAt(u,at-.12,1.05))};
  }
  // A small number of overlapping reactions lets her finish a smile after
  // the visitor has already moved on. Record which side was touched.
  function replies(t,s,engage){
    const r={happy:0,blush:0,wink:0,nod:0,joy:0,bow:0,shy:0,tilt:0,grin:0,
      ripple:0,air:0,glance:0,peek:0,raise:0,asym:0,blink:0,close:[0,0],tug:[0,0]};
    function respond(kind,d,side,variant=0){
      if(d<0||d>3.43)return;
      const i=side>0?1:0,mod=1-.34*engage;
      const pulse=(delay,rise,hold,tail)=>beat(d,delay,rise,hold,tail);
      const start=.083+.064*variant;
      const attend=pulse(start,.15,.39,.48),soft=pulse(start+.125,.34,.42,1.11);
      if(kind==='breeze'){
        r.air+=.03*sin(d*4.9)*pulse(.03,.32,.29,1.42);
        return;
      }
      r.raise=max(r.raise,.42*attend);
      if(kind==='ribbon'){
        r.tug[i]+=.048*sin((d-.03)*8.2)*pulse(.03,.16,.1,1.31);
        r.ripple=max(r.ripple,soft);
        r.glance+=side*pulse(.086,.16,.51,.26);
        r.tilt-=side*.037*soft;
      }else if(kind==='nod'){
        const bow=pulse(start+.055,.224,.038,.43)-.14*pulse(start+.56,.22,.025,.45);
        r.bow+=bow*mod;r.nod=max(r.nod,soft);
        r.blink=max(r.blink,blinkAt(d,start+.19,1.08));
      }else if(kind==='wink'){
        r.wink=max(r.wink,soft);
        r.close[i]=max(r.close[i],pulse(start+.04,.133,.166+.1*variant,.215));
        r.tilt+=side*.038*soft;r.asym+=side*.64*soft;
      }else if(kind==='blush'){
        r.blush=max(r.blush,pulse(start+.25,.56,.47,1.37));
        r.shy=max(r.shy,pulse(start+.034,.28,.31,.47));
        r.peek+=side*pulse(start+.6,.128,.42,.29);
        r.tilt-=side*.063*pulse(start+.06,.34,.38,1.02);
        r.asym-=side*.32*soft;
      }else if(kind==='happy'){
        r.happy=max(r.happy,soft);
        r.grin=max(r.grin,pulse(start+.04,.19,.25,.28));
        r.tilt-=.028*soft;
      }else if(kind==='smile'){
        r.joy=max(r.joy,soft);
        r.asym+=side*.44*soft;r.tilt+=side*.022*soft;
      }
    }
    if(s.responses?.length){
      for(const e of s.responses)respond(e.kind,t-e.at,e.side,e.variant);
    }else if(s.react)respond(s.react,max(0,s.age??10),s.side||1);
    return r;
  }
  const moments=window.makeMoments?.({T,scene,group,root,head,frame,canvas,camera,skull,coatZ,dressArm,renderer,dye,readOutfit:()=>outfit});
  let lastPose=-1,heldTilt=0,heldYaw=0,heldPitch=0;
  function pose(t,s=state){
    const act=moments?.plan(t,s)||{},engage=act.weight||0;
    const age=max(0,s.age??10),idle=rest(t),r=replies(t,s,engage);
    const turn=clamp(s.turn||0,-.56,.56)*(1-.7*engage);
    const focus=clamp(act.focus??(act.down||0)),unattended=1-engage;
    const free=unattended*(1-clamp(s.interest||0))*(1-(s.ack??ease((3-age)/1.35)));
    const welcome=unattended*clamp(s.interest||0)*beat(s.arrival??10,.14,.338+.201*cue(s.visit||0),.21,1.18);
    const desk=idle.desk*free,shift=idle.weight*free;
    const hover=s.zone||'',trailing=clamp(s.trailing??turn,-.56,.56);
    const {happy,wink,nod,blush,ripple,joy}=r;
    const x=clamp((s.x||0)*unattended+(act.look||0)+idle.headX*free,-1,1);
    const y=clamp((s.y||0)*unattended+(act.down||0)+idle.headY*free,-1,1);
    const gazeX=clamp(((s.gazeX??s.x??0)+.62*r.glance-.35*r.peek)*unattended+
      (act.gazeX??act.look??0)+idle.eyesX*free,-1,1);
    const gazeY=clamp(((s.gazeY??s.y??0)+.37*abs(r.peek))*unattended+
      (act.gazeY??act.down??0)+idle.eyesY*free,-1,1);
    const caught=act.surprise||0,downcast=clamp(.86*focus+.109*(act.narrow||0)+.63*desk);
    // Hold the shoulders still between weight changes. The slower part of
    // each breath is the release; the head doesn't rise on the same beat.
    const phase=1.465*t+.46*sin(.59*t)+.23*sin(.28*t);
    const breath=(act.inhale||0)+.79*sin(phase)+.128*sin(2*phase)+.11*sin(.872*t);
    const sway=drift(t*.346+1.28);
    const smile=clamp(.066+.035*drift(t*.689)+.24*idle.smile*free+
      .23*welcome+(.84*happy+.72*wink+.48*nod+.63*blush+.43*ripple+.6*joy)*(1-.36*engage)+(act.smile||0));
    cheeks.value=clamp(.105+.23*wink+.85*blush+.34*happy+.19*joy+.86*(act.blush||0)+.36*caught+.091*smile);
    const facePose=face.morphTargetInfluences;
    facePose[0]=smile;
    facePose[1]=.03+.056*breath+idle.brow*free+.28*welcome+r.raise+.32*wink+.19*happy+(act.brow||0);
    facePose[2]=caught;facePose[4]=downcast;
    facePose[3]=clamp(.81*(act.purse||0)*(act.observing||0)+downcast*clamp(1.39-1.94*smile)+.09*(act.close||0)+.14*desk);
    facePose[5]=clamp(r.asym+(act.asym||0)+.37*free*idle.tilt+.09*drift(t*.73+2.11),-1,1);
    facePose[6]=clamp((act.purse||0)+.29*downcast*(1-smile)+.31*abs(r.peek));
    // Little intake of breath, a quiet laugh, then a different release
    // as the cheeks settle. No repeating talk cycle.
    const halfLaugh=max(.74*r.grin,.62*wink,.54*blush,.29*r.nod)*(1-.48*engage);
    const part=clamp(max(.98*caught,halfLaugh,act.part||0));
    breathLip.value.set(part,clamp(.31+1.27*smile-.78*caught),clamp((act.purse||0)*(act.observing||0)));
    facePose[7]=part;
    root.scale.setScalar(.002);
    const yaw=clamp(.156*turn+.004*sway+(act.torso||0)+.036*shift,-.094,.094);
    const headYaw=clamp(yaw+(.055+.052*focus)*x+.043*turn+.007*drift(t*.52)+.027*idle.tilt*free,-.153,.153);
    root.rotation.y=yaw;
    const lean=clamp((act.lean||0)+.019*desk,-.045,.255);
    waist.rotation.set(lean,0,clamp((act.spine||0)-.012*shift,-.065,.065));
    axis.position.set(2.36*sway+8*shift+11*turn+(act.shift||0),3.58*breath-.91*happy-(act.sink||0),0);
    axis.rotation.z=.0032*sway-.004*x-.007*turn;
    joint.rotation.order='YXZ';
    joint.rotation.set(.005*sin(phase-.45)+.029*y+.048*clamp(r.bow,-.2,1)+.022*r.shy+(act.neck||0)+.079*desk,
      headYaw-yaw,.012*sway-.012*x-.013*welcome-.031*idle.tilt*free+clamp(r.tilt,-.074,.074)*(1-.57*engage)+(act.tilt||0));
    // The bows and pendant coast very slightly when her neck comes to rest.
    const dt=t-lastPose;
    const lag=lastPose<0||dt<0||dt>.32?1:1-exp(-dt*7.75);
    lastPose=t;
    heldTilt+=(joint.rotation.z-heldTilt)*lag;
    heldYaw+=(headYaw-heldYaw)*lag;
    heldPitch+=(joint.rotation.x-heldPitch)*lag;
    const trail=clamp(heldTilt-joint.rotation.z,-.082,.082);
    const drag=clamp(heldYaw-headYaw,-.072,.072);
    const dip=clamp(heldPitch-joint.rotation.x,-.063,.063);
    for(let i=0;i<2;i++){
      const side=i*2-1;
      const blink=clamp(max(r.blink,(act.blink||0),idle.blink*unattended));
      const cheerful=clamp(max(r.grin*(1-.98*(act.waving||0)),r.close[i],act.squint||0,r.shy),0,1);
      const drop=clamp(.342*focus+.224*desk+.068*(act.narrow||0)+.106*(gazeY-.88*focus)*focus);
      const closed=max(act.close||0,blink,(i?act.rightEye:act.leftEye)||0);
      const normal=(drop+(1-drop)*closed)*(1-cheerful),shut=normal+cheerful;
      const {cover,parts,water,skin,lashPaint}=lids[i];
      const lower=(.34*drop+(1-.34*drop)*closed)*(1-cheerful);
      const fade=ease(max(closed,cheerful)/.32);
      skin.opacity=fade;water.opacity=.63*clamp(drop*3.6)*(1-shut)*fade;
      for(let j=0;j<lashPaint.length;j++)lashPaint[j].opacity=fade*[.95,.59,.85,.39][j];
      cover.visible=fade>.001;cover.scale.setScalar(cover.visible?1:.00001);
      for(const m of parts){
        m.morphTargetInfluences[0]=m.name.startsWith('Lower')?lower:normal;
        m.morphTargetInfluences[1]=cheerful;
      }
      const flick=.0041*drift(2.83*t+7.31)+.0023*drift(1.13*t);
      const {eyeball,offset,iris}=pupils[i],observing=act.observing||0;
      iris.morphTargetInfluences[0]=downcast;
      const converge=clamp(focus+.62*desk);
      eyeball.rotation.set((.066+.073*converge+.031*observing)*gazeY+.0027*drift(t*2.34),
        (.094+.026*converge+.068*observing)*gazeX-.016*side*converge+flick,0,'YXZ');
      offset.value.set(sin(eyeball.rotation.y)*83,sin(eyeball.rotation.x)*83);
      const touching=(hover==='ribbon-'+(i?'r':'l')||hover==='hair-'+(i?'r':'l'));
      const flutter=clamp(r.tug[i]+r.air,-.062,.062)+(touching?.008*sin(t*4.3)*clamp(s.interest||0):0);
      const gust=(i?act.rightLock:act.leftLock)||0;
      const air=gust+wind*(.006*sin(2.78*t+i*.42)+.004*sin(4.13*t+i));
      tails[i].rotation.set(.006*sin(t*1.79+i)-.45*lean+.42*dip,.009*sway+.005*x+.28*drag,
        .006*sin(1.91*t+.8*i)+.005*x+.009*side*happy-.004*side*breath+air+.021*(trailing-turn)+flutter-.55*joint.rotation.z+.44*trail+.16*drag);
      strands[i].rotation.z=.0025*sin(1.81*t+i)+.002*x+.3*air+.009*(trailing-turn)+flutter*.32-.65*joint.rotation.z+.19*trail;
      strands[i].rotation.x=-.35*joint.rotation.x+.16*dip;
    }
    const shine=t*1.31+.27*sin(t*.41);
    jewel.scale.setScalar(.18+pow(max(0,cos(shine)),10)*.72+wink*.7+(hover==='pin'?.74:0));
    pendant.rotation.z=fixedGem?0:.009*sin(t*1.82)+.022*x-.045*turn+.035*r.bow+.21*drag+.24*trail;
    sparkle.scale.setScalar(.06+.83*pow(max(0,cos(shine-1.62)),12)+nod*.63+(hover==='gem'?.89:0));
    claspLight.scale.setScalar(.08+.67*pow(max(0,cos(shine-2.36)),13)+happy*.65+(hover==='clasp'?.96:0));
    settleLocks(act.ribbonPull,act.brush);
    atelier?.pose(t,s,wind,yaw,joint.rotation.z);
    moments?.place(t,act);
  }
  function compose(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    // The same portrait scale is used along the camera's orbit.
    const height=max(1224,1230*h/w);
    camera.top=(645+35)*.002;camera.bottom=camera.top-height*.002;
    camera.right=height*.001*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();moments?.reproject();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(min(devicePixelRatio||1,2));renderer.setSize(w,h,false);
    compose();
    if(moments?.views)moments.views.render();else renderer.render(scene,camera);
  }
  pose(0);resize();new ResizeObserver(resize).observe(canvas);
  function avatar(){
    const shot=makeCanvas(180,180),ctx=shot.getContext('2d');
    const span=canvas.height*0.585;
    ctx.drawImage(canvas,canvas.width/2-span/2,0,span,span,0,0,180,180);
    return shot.toDataURL('image/webp',.93);
  }
  return {root,pose,state,moments,colorHair,renderer,dye,avatar,wear,breeze,get outfit(){return outfit},render(){if(moments?.views)moments.views.render();else renderer.render(scene,camera)}};
};
