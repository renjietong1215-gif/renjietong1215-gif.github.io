// A hand is built in the dorsal frame. Digits turn at the MCP, PIP and DIP joints.
// The index and middle fingers can flex independently while the wrist follows a prop.
window.makeHands=S=>{
  'use strict';
  const {T,P,coord,set,joint,table,local,rotate,mat,flat,gold,pearl,mesh,ball,ring,surface,readOutfit,clamp,mix,smooth}=S;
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
      varying float palmar;
      void main(){
        #include <beginnormal_vertex>
        #include <morphnormal_vertex>
        #include <begin_vertex>
        #include <morphtarget_vertex>
        tint=color;
        mapUV=vec2(uv.x,1.-uv.y);
        anatomy=vec3(position.x,-position.y,region);
        palmar=smoothstep(.08,.84,-objectNormal.z);
        N=normalize(normalMatrix*objectNormal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
      }`,
    fragmentShader:`
      varying vec3 N;
      varying vec3 tint;
      varying vec2 mapUV;
      varying vec3 anatomy;
      varying float palmar;
      float fall(float a){return exp(-a*a);}
      float fleck(vec2 p,vec2 center,vec2 size){
        vec2 e=(p-center)/size;
        return exp(-dot(e,e));
      }
      void main(){
        vec3 n=normalize(N);
        float light=dot(n,normalize(vec3(-.67,.67,.55)));
        float rim=pow(max(0.,dot(n,normalize(vec3(-.73,.67,-.02)))),2.);
        float contour=(1.-smoothstep(.065,.307,n.z));
        vec3 shade=mix(vec3(.497,.189,.162),vec3(.975,.49,.396),smoothstep(-.85,.09,light));
        shade=mix(shade,vec3(1.,.725,.579),smoothstep(.06,.825,light));
        shade*=tint;
        float bounce=pow(max(0.,dot(n,normalize(vec3(.715,-.17,.38)))),4.);
        shade+=vec3(.076,.056,.051)*bounce;
        shade+=vec3(.046,.039,.03)*pow(max(0.,dot(n,normalize(vec3(-.48,.48,.73)))),10.);
        vec2 p=anatomy.xy;
        float t=mapUV.y,front=smoothstep(.06,.59,n.z);
        if(anatomy.z>.5 && anatomy.z<1.5){
          vec3 baseTone=shade;
          float line=p.y+.36*(p.x+70.);
          float arch=p.x+48.-.0028*p.y*p.y;
          float blush=fall((arch-3.)/26.)*fall(p.y/68.)*(1.-smoothstep(-26.,-8.,p.x));
          float tendon=sin(.27*line+.007*p.x);
          float band=fall((arch+27.)/47.)*fall(line/43.)*smoothstep(0.,.25,t);
          float lightWash=.042*band*tendon;
          float knuckles=fall((arch-7.)/9.)*pow(.5+.5*cos((p.y+11.)*.229),3.);
          lightWash+=knuckles*.117;
          lightWash+=.067*fleck(p,vec2(-86.,15.),vec2(20.,15.));
          shade+=front*((1.-palmar)*lightWash*vec3(1.,.82,.65)-blush*vec3(.012,.074,.053));
          // The palm has soft thenar and hypothenar pads.
          float heel=fleck(p,vec2(-98.,-26.),vec2(28.,24.));
          float hollow=fleck(p,vec2(-60.,2.),vec2(31.,23.));
          float crease=fall((p.x+50.+p.y*.18-.006*p.y*p.y)/1.8)*fall((p.y-15.)/25.);
          crease+=fall((p.y+14.-.009*(p.x+83.)*(p.x+83.)-.25*(p.x+83.))/2.2)*fall((p.x+86.)/28.);
          // The folds across the palm and the long arc around the thumb
          // stay soft but legible at the scale of the homepage.
          float curved=p.x+69.-.33*p.y-.004*p.y*p.y;
          crease+=fall(curved/1.92)*fall((p.y+6.)/31.);
          float outer=fleck(p,vec2(-91.,30.),vec2(28.,14.));
          shade*=1.-palmar*(.32*heel+.84*hollow+.76*crease+.45*outer)*vec3(.068,.236,.186);
          shade+=palmar*(heel+outer*.6)*vec3(.083,.033,.018);
          shade+=palmar*.046*fall((curved-3.5)/2.18)*fall((p.y+6.)/31.);
          shade+=front*.05*fall((p.x+110.)/24.)*fall((p.y-56.)/22.);
          // Faint folds on the little-finger side and a glancing edge on the wrist.
          float v=p.y-.1*(p.x+63.);
          float creases=fall((p.x+53.+.14*v)/2.2)*fall((v-42.)/10.);
          creases+=fall((p.x+43.+.12*v)/1.65)*fall((v-14.)/8.);
          shade*=1.-front*creases*vec3(.033,.086,.075);
          shade=mix(baseTone,shade,smoothstep(.0,.18,t));
        }else if(anatomy.z>1.5){
          vec3 atWeb=shade;
          float c=cos(6.283185*mapUV.x);
          float fold=fall((t-.417+.025*c)/.013)+.65*fall((t-.608+.02*c)/.013);
          float joint=fall((t-.38)/.066)+.7*fall((t-.635)/.052);
          shade*=1.-vec3(.045,.152,.138)*joint;
          float border=pow(1.-clamp(n.z,0.,1.),3.);
          shade*=1.-border*vec3(.175,.346,.34);
          shade+=.095*vec3(1.,.81,.67)*fall((t-.42)/.037)*fall((c+.17)/.4);
          float web=(1.-smoothstep(.21,.34,t))*smoothstep(.26,.86,abs(c));
          shade*=1.-web*vec3(.058,.18,.16);
          float bone=fall((t-.50)/.33)*fall((c+.28)/.43);
          shade+=bone*vec3(.055,.043,.032)*front;
          shade*=1.-fold*vec3(.109,.195,.176)*max(smoothstep(.11,.76,abs(c)),palmar*.74);
          shade+=front*.062*vec3(1.,.9,.84)*fall((c+.31)/.26)*fall((t-.31)/.053);
          shade+=front*.057*vec3(1.,.75,.67)*fall((c+.48)/.28)*fall((t-.54)/.1);
          shade=mix(shade,shade*vec3(.92,.68,.73),.52*smoothstep(.6,.96,t));
          shade=mix(atWeb,shade,smoothstep(1.5,2.,anatomy.z)*smoothstep(.22,.297,t));
        }else{
          float d=cos(6.283185*mapUV.x);
          float longLight=.10*fall((d+.28+.14*t)/.29)*fall((t-.48)/.42);
          shade+=longLight*vec3(1.,.88,.81)*smoothstep(0.,.12,t);
          shade*=1.-.147*smoothstep(.37,.93,t);
          shade+=.068*vec3(1.,.93,.79)*smoothstep(.15,.73,t)*pow(rim,2.);
          shade-=vec3(.048,.053,.038)*fall((t-.77)/.15)*fall((d-.81)/.34);
          shade=mix(shade,shade*vec3(.99,.824,.771),.56*smoothstep(.64,.93,t));
        }
        shade=mix(shade,vec3(.31,.059,.053),contour*.83);
        shade=mix(shade,vec3(1.,.973,.815),.696*rim);
        if(anatomy.z<-.5){
          vec3 warmth=mix(vec3(.588,.216,.195),vec3(.899,.475,.388),smoothstep(-.42,.79,light));
          shade=mix(warmth,shade,.19+.43*smoothstep(.39,.89,t));
        }
        gl_FragColor=vec4(shade,1.);
        #include <colorspace_fragment>
      }`
  });
  function region(g,id){
    g.setAttribute('region',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id),1));
  }
  const nail=mat(0xffbcb5,.47,.01);
  nail.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 bed;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n bed=position.xy;');
    s.fragmentShader='varying vec2 bed;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=normalize(normal);
      float light=smoothstep(-.12,.79,n.z);
      outgoingLight=mix(outgoingLight,outgoingLight+vec3(.29,.117,.114),light*.57);
      float edge=smoothstep(.62,.76,bed.x+.18*bed.y*bed.y);
      float moon=1.-smoothstep(-.61,-.46,bed.x+.68*bed.y*bed.y);
      outgoingLight*=vec3(1.,.94,.942);
      outgoingLight=mix(outgoingLight,vec3(1.,.866,.78),edge*.58+moon*.41);
      outgoingLight+=vec3(.097,.085,.074)*pow(max(0.,dot(n,normalize(vec3(-.36,.39,.89)))),12.);
      #include <opaque_fragment>
    `);
  };
  const milk=flat(0xfff8ea);
  const patterns=window.SakuraTailoring.patterns;
  // Parallel-transport cross sections of a curved digit, preserving the width
  // of the oval at the nail bed, even when its final phalanx bends inwards.
  function loft(nodes,n){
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
    return {rows};
  }
  // The index, middle, ring and little finger have different MCP heights,
  // tendon lines, knuckle widths, joint limits and pad sizes. In the local
  // dorsal frame the thumb is above the index, the palm faces towards -Z.
  const owned={};
  const sockets=[[-27,-37,-3],[-19,-11,2],[-25,14,0],[-40,36,-7]];
  const lengths=[98,108,99,78];
  const widths=[.963,1,.938,.821];
  // Each row controls abduction, proximal flexion, PIP, DIP, then a small
  // amount of roll. PIP and DIP are relative to the preceding phalanx.
  const grips={
    gather:[[-0.079,0.078,0.68,0.51,0.18],[-0.023,0.17,0.91,0.58,0.086],[0.024,0.277,1.01,0.686,-0.064],[0.086,0.355,1.03,0.74,-0.11]],
    point:[[-0.097,-0.037,0.172,0.16,0.099],[-0.031,0.415,0.95,0.55,0.023],[0.026,0.565,1.07,0.62,-0.07],[0.065,0.663,1.18,0.72,-0.13]],
    float:[[-0.141,0.012,0.207,0.127,0.054],[-0.058,0.069,0.282,0.156,0.023],[0.007,0.116,0.349,0.16,-0.047],[0.09,0.146,0.397,0.199,-0.084]],
    restCheek:[[-0.116,0.083,0.184,0.13,0.11],[-0.07,0.153,0.18,0.122,0.057],[-0.026,0.218,0.237,0.138,-0.034],[0.003,0.257,0.31,0.215,-0.089]],
    stemPin:[[-0.049,0.255,0.76,0.7,0.016],[-0.013,0.445,1.16,0.73,0.035],[0.005,0.558,1.19,0.869,-0.02],[0.025,0.65,1.17,0.68,-0.096]],
    vial:[[-0.061,0.34,0.676,0.474,0.129],[-0.034,0.384,0.633,0.487,0.041],[0.002,0.333,0.677,0.474,-0.059],[0.077,0.24,0.58,0.459,-0.118]],
    ribbonPin:[[-0.094,0.154,0.73,0.54,0.157],[-0.052,0.229,0.654,0.45,0.05],[-0.015,0.322,0.728,0.42,-0.065],[0.068,0.383,0.748,0.482,-0.081]],
    spread:[[-0.221,-0.002,0.116,0.084,0.043],[-0.067,-0.035,0.125,0.103,0.023],[0.071,0.029,0.174,0.124,-0.041],[0.218,0.11,0.248,0.136,-0.087]],
    support:[[-0.079,0.117,0.286,0.169,0.11],[-0.048,0.15,0.268,0.188,0.071],[0.013,0.202,0.333,0.21,-0.048],[0.134,0.271,0.399,0.234,-0.13]],
    easeOut:[[-0.123,0.162,0.414,0.266,0.157],[-0.054,0.262,0.583,0.294,0.048],[-0.002,0.358,0.664,0.31,-0.051],[0.077,0.435,0.739,0.334,-0.084]],
    fanHold:[[-0.16,0.164,1.12,0.85,0.14],[-0.057,0.36,1.29,0.86,0.053],[0.016,0.5,1.3,0.81,-0.048],[0.08,0.56,1.28,0.78,-0.079]],
    dial:[[-0.084,0.278,0.954,0.662,0.13],[-0.066,0.404,1.062,0.748,0.032],[-0.032,0.474,1.184,0.872,-0.047],[0.009,0.559,1.199,0.931,-0.112]],
    // Lightly splayed palm, an upward-facing cup, a relaxed pointing finger,
    // and a slender stalk grip. The mirrored hands share the same hinges.
    hello:  [[-.197,-.05,.118,.08,.054],[-.057,-.062,.12,.09,.03],[.079,.006,.141,.123,-.025],[.24,.104,.22,.124,-.066]],
    ease:   [[-.127,.013,.263,.116,.12],[-.062,.067,.233,.148,.05],[.014,.108,.276,.152,-.063],[.062,.146,.32,.207,-.08]],
    bowl:   [[-.124,.254,.27,.165,.09],[-.079,.21,.34,.16,.06],[-.012,.241,.34,.248,-.05],[.077,.292,.415,.28,-.07]],
    reach:  [[-.124,-.115,.124,.115,.082],[-.02,.264,.801,.431,.024],[.044,.437,1.048,.52,-.039],[.066,.595,1.12,.58,-.124]],
    trace:  [[-.16,-.158,.182,.131,.12],[-.082,.211,.68,.42,.046],[-.03,.34,.93,.49,-.034],[.03,.43,.99,.52,-.116]],
    stem:   [[-.02,.197,.715,.598,.054],[-.026,.389,.884,.586,.042],[-.004,.451,.946,.616,-.049],[.042,.521,1.039,.621,-.102]],
    penGrip:[[-.107,.2331,.8627,.5901,.0601],[-.0717,.5259,1.1419,.7129,.072],[-.014,.64,1.08,.694,-.002],[-.061,.631,.998,.61,-.043]],
    blotter:[[-.118,.214,.172,.139,.061],[-.036,.224,.176,.155,.037],[.027,.244,.204,.136,.003],[.143,.279,.236,.119,-.081]],
    margin: [[-0.1121,-0.0546,0.2953,0.1402,0.14],[-0.0856,0.0226,0.2556,0.1291,0.055],[-0.0455,0.0581,0.2535,0.1822,-0.03],[-.018,.009,.214,.191,-.14]],
    binding:[[-0.0973,0.0406,0.264,0.1205,0.19],[-0.0742,0.1082,0.2781,0.12,0.07],[-0.0472,0.1056,0.3923,0.2194,-0.04],[-.099,.057,.426,.326,-.21]],
    turn:   [[-.19,-.07,.29,.31,.14],[-.044,.32,.76,.43,.12],[.03,.57,1,.56,-.05],[.08,.65,.97,.62,-.16]],
    page:   [[-0.1061,0.2503,0.3836,0.211,0.11],[-0.0867,0.3967,0.4375,0.1674,0.034],[-0.0612,0.2347,0.5333,0.265,-0.06],[-.016,.036,.395,.273,-.125]],
    ledge:  [[-0.0941,0.2144,0.438,0.2205,0.16],[-0.074,0.3098,0.4051,0.2308,0.04],[-0.0574,0.2267,0.6319,0.363,-0.1],[-0.1959,0.1465,0.6283,0.3702,-0.19]],
    pad:    [[-0.0489,-0.072,0.2852,0.2531,0.18],[-0.0344,0.0847,0.2922,0.1689,0.07],[-0.0079,0.0846,0.4296,0.1915,-0.05],[.024,.058,.371,.24,-.16]],
    resting:[[-.141,-.10,.182,.153,.17],[-.108,-.088,.192,.145,.04],[-.083,-.082,.194,.146,-.045],[-.106,-.078,.239,.184,-.141]],
    cradle: [[-0.0645,-0.0763,0.3204,0.2412,0.16],[-0.0298,0.0089,0.3937,0.2184,0.07],[-0.0693,0.1253,0.5741,0.3296,-0.04],[-.135,.104,.471,.406,-.16]],
    cup:    [[-0.1828,0.2156,1.1173,0.7642,0.14],[-0.0704,0.2578,1.1935,0.7526,0.09],[0.0048,0.2964,1.0575,0.6383,-0.05],[-0.0727,0.3015,0.9008,0.6117,-0.21]],
    kettle: [[-0.062,0.0496,1.0925,0.8128,0.115],[-0.0853,0.2643,1.3316,0.8931,0.04],[-0.0943,0.2935,1.3507,0.9007,-0.062],[-0.1823,0.1622,1.2454,0.8636,-0.168]],
    carafe: [[-0.0855,0.2635,1.0387,0.7821,0.13],[-0.0708,0.2609,1.1377,0.8113,0.07],[-0.0544,0.2361,1.1045,0.7025,-0.08],[-0.1115,0.2147,0.8609,0.6883,-0.18]],
    hold:   [[-.041,.169,.43,.278,.15],[-.042,.226,.512,.278,.063],[-.058,.16,.573,.31,-.038],[-.116,.081,.533,.358,-.113]],
    scratch:[[-.239,.184,.521,.201,.213],[-.29,.162,.528,.243,.116],[-.34,.15,.569,.299,.023],[-.445,.174,.628,.357,-.035]]
  };
  // A relaxed radial deviation instead of the same sharp crook for every prop.
  // Last three values give the long axis of the wrist at its seam.
  const frames={
    gather:[-143,12,-19,0.963,-0.123,0.24],
    point:[-144,8,-12,0.985,-0.061,0.137],
    float:[-145,7,-9,0.987,-0.072,0.13],
    restCheek:[-143,4,-6,0.979,-0.055,0.073],
    stemPin:[-144,19,-13,0.964,-0.18,0.106],
    vial:[-141,43,-22,0.879,-0.355,0.26],
    ribbonPin:[-143,9,-14,0.983,-0.1,0.165],
    spread:[-140,2,-10,0.995,-0.036,0.099],
    support:[-141,6,-12,0.98,-0.032,0.126],
    easeOut:[-139,12,-16,0.975,-0.079,0.182],
    fanHold:[-143,34,-26,0.872,-0.392,0.283],
    dial:[-144,22,-25,0.96,-0.188,0.277],
    hello:[-139,1,-13, .989,-.019,.11],
    ease:[-139,15,-19, .946,-.175,.21],
    bowl:[-143,17,-26, .917,-.207,.34],
    reach:[-143,21,-18, .921,-.26,.216],
    trace:[-143,21,-18, .921,-.26,.216],
    stem:[-144,19,-13, .964,-.18,.106],
    penGrip:[-139,14,-18,.978,-.107,.14],
    blotter:[-141,7,-20,.974,-.093,.195],
    margin: [-143,48,-43,  .63,-.61,.61],
    binding:[-143,29,-34,  .83,-.48,.41],
    turn:   [-141,48,-43,  .68,-.56,.51],
    page:   [-148,43,-42,  .69,-.56,.55],
    ledge:  [-147,37,-47,  .76,-.51,.52],
    pad:    [-144,52,24,   .81,-.58,-.11],
    resting:[-120,-34,-74,  .59,.419,.71],
    cradle: [-139,60,-38,  .60,-.78,.36],
    cup:    [-129,78,-39,  .48,-.86,.33],
    kettle: [-119,87,-49,  .35,-.88,.37],
    carafe: [-139,59,-46,  .64,-.75,.34],
    hold:   [-143,42,-9,   .76,-.53,.225],
    scratch:[-145,45,-44,  .76,-.514,.505]
  };
  // The four supporting fingers stay under the console while the thumb
  // slips off the keys and rolls around the outside of the hinge.
  grips.edgeGrip=grips.pad;
  frames.edgeGrip=frames.pad;
  function describe(shape){
    const f=frames[shape];
    const wrist=P(...f),tangent=P(...f.slice(3)).normalize();
    const wide=tangent.clone().cross(P(0,0,1)).normalize();
    const up=wide.clone().cross(tangent).normalize();
    return {wrist,tangent,wide,up};
  }
  const sides=64,wRadius=36.7,zRadius=28.8;

  function joinDigits(hand,specs,shape){
    const positions=[],index=[],uv=[],colors=[],regions=[],ranges=[];
    const node=(p,a,v,part,warm=0)=>{
      positions.push(p.x,p.y,p.z);uv.push(a,1-v);regions.push(part);
      colors.push(1,1-.184*warm,1-.196*warm);
      return regions.length-1;
    };
    function bridge(a,b,row=0){
      for(let i=0;i<a.length;i++){
        if(row>4&&row<=14&&i>=32&&i<46)continue;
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
    const {wrist,tangent,wide,up}=describe(shape);
    const n=22;
    // Each strip joins a point on the elliptical wrist to a particular
    // tendon over the metacarpal arch. The thumb mound adds volume on the
    // inside, while the ulnar silhouette tapers into the little finger.
    const paths=Array.from({length:sides},(_,i)=>{
      const a=i*PI/32,c=cos(a),s=sin(a),f=(abs(i-32)-16)/16;
      const first=wrist.clone().addScaledVector(wide,wRadius*c).addScaledVector(up,zRadius*s);
      const end=split(i);
      const height=Math.sign(s)*sqrt(max(0,1-f*f));
      const root=P(-28-18*f*f-6.4*f,51*f,-2-9*f*f);
      root.z+=height*(s<0?22:18);
      const edge=end.clone().lerp(root,.54);
      edge.z+=2.1*height;
      // The ulnar edge is a short curve, the radial edge much longer.
      // Scale the controls per strip so that even a flexed wrist cannot
      // reverse the curve at the heel and create a spike in the silhouette.
      const run=first.distanceTo(root);
      const a1=first.clone().addScaledVector(tangent,run*.38);
      const b1=root.clone().add(P(-min(41,run*.344),5*c,-.082*run+9*s));
      const heel=new T.CubicBezierCurve3(first,a1,b1,root);
      const ra=root.clone().add(root.clone().sub(b1).multiplyScalar(.237));
      const reach=new T.CubicBezierCurve3(root,ra,edge,end);
      return {getPoint(t){
        if(t>=.768)return reach.getPoint((t-.768)/.232);
        const u=t/.768,h=sin(u*PI)**2;
        const p=heel.getPoint(u);
        p.y-=h*(3.76*c-2.4*max(0,-c));
        p.z+=h*(s*(s>0?5:8)-9*max(0,-c)*max(0,-s));
        return p;
      }};
    });

    let ring;
    for(let j=0;j<=n;j++){
      const t=j/n,top=[];
      for(let i=0;i<sides;i++){
        if(j===n&&i>32&&i%8===0){top.push(top[64-i]);continue}
        top.push(node(paths[i].getPoint(t),i/64,t===1?.2:t,1,.14*smooth(.44,.97,t)));
      }
      if(ring)bridge(ring,top,j);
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
    // Opposable branch. Use the same edge loop as the thenar eminence
    // instead of intersecting the palm with a separate tube. The section
    // phase is fitted once for each grip; the topology never changes.
    {
      const start=regions.length,desc=specs[4];
      const border=[];
      for(let i=32;i<46;i++)border.push(4*64+i);
      for(let j=4;j<14;j++)border.push(j*64+46);
      for(let i=46;i>32;i--)border.push(14*64+i);
      for(let j=14;j>4;j--)border.push(j*64+32);
      const count=border.length;
      const rim=border.map(i=>P().fromArray(positions,3*i));
      const mean=rim.reduce((v,p)=>v.add(p),P()).divideScalar(count);
      const knuckle=10,bone=desc.rows[knuckle];
      const axis=desc.rows[knuckle+1].o.clone().sub(desc.rows[knuckle-1].o).normalize();
      let vx=0,vy=0;
      const delta=2*PI/count;
      for(const [i,r] of rim.entries()){
        const v=r.clone().sub(mean),x=v.dot(bone.v),y=v.dot(bone.z),a=i*delta;
        vx+=x*cos(a)+y*sin(a);
        vy+=y*cos(a)-x*sin(a);
      }
      const phase=Math.atan2(vy,vx);
      function thumbPoint(k,i){
        const {o,v,z,rx,rz}=desc.rows[k],a=i*delta+phase;
        return o.clone().add(desc.pivot.position).addScaledVector(v,rx*cos(a)).addScaledVector(z,rz*sin(a));
      }
      const curves=rim.map((p,i)=>{
        const edge=thumbPoint(knuckle,i);
        const shoulder=p.clone().lerp(mean,.31);
        shoulder.z-=8;
        const base=edge.clone().addScaledVector(axis,-min(18,.39*p.distanceTo(edge)));
        return new T.CubicBezierCurve3(p,shoulder,base,edge);
      });
      let previous=border;
      for(let k=1;k<=30;k++){
        const {warm}=desc.rows[k];
        const next=curves.map((path,i)=>{
          const p=k<knuckle?path.getPoint(k/knuckle):thumbPoint(k,i);
          // Keep the base of the thumb in the palm's range. The
          // lowest part of the UV field is the fade towards the wrist.
          return node(p,i/count+phase/(2*PI),max(.2,k/30),k>knuckle?2:1,warm*.82);
        });
        bridge(previous,next);previous=next;
      }
      for(let k=1;k<count-1;k++)index.push(previous[0],previous[k+1],previous[k]);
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
    const specs=[];
    function digit(name,path,size,breadth,roll=0){
      const pivot=joint(hand,name+' joint',...path[0].slice(0,3));
      const pts=path.map(([x,y,z,r,d,w])=>[x-path[0][0],y-path[0][1],z-path[0][2],r*size,(d??r)*size,w]);
      const {rows}=loft(pts,30);
      const thumb=name==='Thumb',j=thumb?21:22;
      const {o:bed,v:across,z:up,rz}=rows[j];
      const tangent=rows[j+2].o.clone().sub(rows[j-3].o).normalize();
      const dorsal=up.clone().applyAxisAngle(tangent,roll);
      const nailCenter=bed.clone().addScaledVector(dorsal,rz-1.07).addScaledVector(tangent,-.65);
      const n=ball(pivot,name+' nail',...coord(nailCenter),10.1*breadth,6.19*breadth,2.14,nail);
      const axis=dorsal.clone().cross(tangent).normalize();
      n.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tangent,axis,tangent.clone().cross(axis)));
      ball(n,'Pearl highlight',.22,-.17,.904,.29,.103,.061,milk);
      return {pivot,tip:pts.at(-1).slice(0,3),rows};
    }
    for(let j=0;j<4;j++){
      const [splay,flex,pip,dip,roll]=grips[shape][j];
      const [x,y,z]=sockets[j],k=lengths[j],w=widths[j];
      const fan=shape==='scratch'?[.137,.129,.061,.017]:[.066,.008,-.045,-.124];
      // Segment endpoints are separate; closing the hand rotates the bones
      // around their knuckles and never shortens the finger itself.
      function at(a,b,c){
        const direction=[flex,flex+pip,flex+pip+dip];
        let u=x,v=y,d=z;
        for(const [i,f] of [a,b,c].entries()){
          const span=k*f,angle=direction[i],out=span*cos(angle);
          const drift=splay+fan[j]*i;
          u+=out*cos(drift);
          v+=out*sin(drift)-span*sin(angle)*roll*.37;
          d-=span*sin(angle);
        }
        return [u,v,d];
      }
      const route=[
        [x,y,z,15.85,14.3,.26],
        [...at(.086,0,0),15.4,14,.21],
        [...at(.168,0,0),14.35,13.15,.13],
        [...at(.316,0,0),13.19,12.4,.13],
        [...at(.434,0,0),13.87,12.91,.42],
        [...at(.46,.143,0),12.24,11.66,.1],
        [...at(.46,.277,0),11.75,11.23,.38],
        [...at(.46,.306,.061),11.19,10.69,.28],
        [...at(.46,.306,.134),10.66,9.96,.29],
        [...at(.46,.306,.205),7.02,6.79,.37],
        [...at(.46,.306,.234),.29,.22,.45]
      ];
      // The pads narrow gently past the first joint of an open hand.
      const open=['gather','point','float','restCheek','stemPin','ribbonPin','support','easeOut','fanHold','vial','dial','spread','scratch','hold','hello','ease','bowl','reach','trace','penGrip','blotter','stem'].includes(shape);
      {
        for(let i=2;i<route.length;i++){
          const r=mix(1,open?.826:.93,smooth(1,6,i));
          route[i][3]*=r;route[i][4]*=sqrt(r);
        }
      }
      specs.push(digit(fingers[j],route,w,open?w*.908:w,roll));
    }
    // Opposition. The thumb wraps round the fore-edge or rests on a handle.
    // Its heel is embedded in the thenar pad. All shapes have the same root,
    // including between a grasp and a moving finger during a page turn.
    const routes={
      gather:[[-96,-6,-29],[-87,-29,-54],[-65,-50,-71],[-34,-54,-79],[-11,-47,-76],[6,-41,-72]],
      point:[[-91,-3,-36],[-77,-22,-56],[-56,-35,-71],[-27,-37,-80],[-11,-32,-82],[1,-28,-79]],
      float:[[-93,-4,-32],[-85,-32,-41],[-69,-57,-47],[-46,-68,-44],[-23,-73,-38],[-6,-75,-35]],
      restCheek:[[-97,-5,-31],[-90,-29,-41],[-74,-50,-46],[-49,-57,-50],[-30,-57,-57],[-10,-53,-57]],
      stemPin:[[-94,-2,-34],[-78,-20,-53],[-57,-33,-61],[-25,-47,-68],[2,-49,-68],[19,-48,-64]],
      vial:[[-91,-4,-39],[-88,-23,-62],[-79,-35,-95],[-60,-39,-125],[-40,-37,-141],[-19,-38,-144]],
      ribbonPin:[[-96,-4,-31],[-78,-24,-51],[-57,-38,-64],[-27,-45,-72],[-2,-48,-72],[19,-45,-69]],
      spread:[[-98,-5,-30],[-93,-33,-32],[-83,-61,-30],[-69,-82,-25],[-47,-102,-23],[-29,-110,-21]],
      support:[[-94,-3,-34],[-87,-31,-43],[-71,-53,-52],[-50,-70,-57],[-26,-76,-60],[-12,-77,-59]],
      easeOut:[[-95,-6,-32],[-85,-26,-44],[-72,-44,-57],[-49,-54,-64],[-24,-60,-66],[-6,-59,-64]],
      fanHold:[[-98,-3,-35],[-82,-21,-54],[-62,-39,-64],[-28,-53,-69],[-5,-59,-67],[16,-62,-64]],
      dial:[[-94,-3,-34],[-79,-24,-59],[-57,-42,-75],[-27,-48,-84],[-3,-48,-85],[14,-46,-81]],
      hello:[[-101,-3,-24],[-95,-34,-31],[-89,-58,-25],[-74,-83,-23],[-53,-102,-20],[-39,-109,-18]],
      ease:[[-92,-3,-34],[-85,-28,-43],[-75,-52,-48],[-52,-67,-44],[-26,-76,-36],[-12,-79,-34]],
      bowl:[[-92,-4,-37],[-80,-28,-56],[-66,-50,-67],[-43,-66,-73],[-18,-75,-71],[-4,-77,-68]],
      reach:[[-94,-5,-38],[-79,-25,-59],[-61,-37,-71],[-38,-48,-74],[-17,-51,-65],[-5,-51,-60]],
      trace:[[-94,-5,-38],[-79,-25,-59],[-61,-37,-71],[-38,-48,-74],[-17,-51,-65],[-5,-51,-60]],
      stem:[[-94,-2,-34],[-78,-20,-54],[-57,-34,-66],[-25,-47,-74],[3,-51,-74],[19,-51,-72]],
      penGrip:[[-94,0,-36],[-76.82,-21.034,-57.528],[-53.777,-39.112,-71.616],[-20.675,-49.45,-79.243],[7.081,-50.129,-78.643],[23.222,-53.028,-76.301]],
      blotter:[[-96,-4,-29],[-85,-25,-25],[-70,-47,-22],[-48,-65,-24],[-31,-78,-26],[-15,-81,-28]],
      margin:[[-91,-7,-46],[-80,-27,-73],[-61,-41,-83],[-31,-49,-86],[0,-47,-83],[17,-44,-77]],
      binding:[[-98,-2,-51],[-89,-24,-69],[-77,-41,-76],[-46,-55,-76],[-16,-64,-68],[5,-65,-63]],
      turn:[[-86,-5,-52],[-62,-29,-59],[-42,-42,-60],[-15,-51,-57],[10,-52,-51],[19,-51,-46]],
      page:[[-93,-5,-42],[-78,-27,-61],[-55,-39,-74],[-21,-46,-74],[12,-46,-69],[27,-44,-63]],
      ledge:[[-91,-7,-41],[-81,-30,-55],[-63,-44,-70],[-31,-54,-74],[3,-52,-68],[24,-47,-62]],
      pad:[[-86,16,-21],[-76,4,-51],[-56,2,-77],[-21,-1,-87],[15,-6,-85],[38,-8,-78]],
      edgeGrip:[[-91,-6,-28],[-76,-23,-43],[-54,-34,-50],[-27,-43,-51],[0,-53,-46],[15,-59,-43]],
      resting:[[-92,7,-26],[-81,-21,-42],[-65,-38,-55],[-44,-48,-65],[-26,-51,-78],[-17,-51,-87]],
      cradle:[[-93,-1,-52],[-80,-21,-76],[-60,-35,-90],[-36,-48,-99],[-12,-61,-103],[1,-66,-102]],
      cup:[[-98,7,-46],[-74,-9,-65],[-51,-18,-76],[-25,-16,-79],[-10,-8,-72],[-5,3,-67]],
      kettle:[[-95,4,-51],[-78,-17,-66],[-62,-38,-71],[-39,-52,-72],[-20,-61,-64],[-12,-66,-57]],
      carafe:[[-91,-4,-48],[-74,-25,-63],[-59,-45,-68],[-37,-57,-68],[-11,-68,-61],[7,-74,-54]],
      hold:[[-93,-4,-48],[-84,-29,-61],[-66,-44,-74],[-47,-55,-89],[-29,-61,-106],[-24,-65,-116]],
      scratch:[[-95,5,-41],[-75,-8,-61],[-57,-18,-76],[-39,-23,-86],[-22,-23,-95],[-11,-24,-97]]
    };
    const [a,b,c,d,e,f]=routes[shape];
    const thumb=[
      [-101,31,-24,12,11,.12],[...a,25,22,.08],[...b,19.8,17.9,.11],[...c,17.2,16.1,.22],
      [...d,16,15.6,.24],[...d.map((x,i)=>mix(x,e[i],.58)),15.2,14.1,.14],
      [...e,13.8,12.7,.26],[...e.map((x,i)=>mix(x,f[i],.67)),9.6,8.67,.35],[...f,.36,.33,.37]
    ];
    specs.push(digit('Thumb',thumb,.986,1.27,.35));
    return {hand,specs,...joinDigits(hand,specs,shape)};
  }

  function makeArm(side){
    const mount=joint(table,side<0?'Right arm':'Left arm');
    const palm=joint(mount,'Carpus');
    const mirror=joint(palm,'Palm chirality');mirror.scale.x=-side;
    const cross=new T.Matrix4();
    const shoulder=joint(mount,'Shoulder'),hinge=joint(mount,'Elbow'),carpal=joint(mount,'Wrist');
    const limbRows=59,span=64;
    function sweep(parent,name,rows,material){
      const tube=surface(parent,name,span,rows,(u,v)=>[u,v,0,u,v,1,1,1],material);
      if(material===skin)region(tube.geometry,0);
      tube.frustumCulled=false;
      return tube;
    }
    const limbMesh=sweep(mount,'Continuous forearm',limbRows,skin);

    const ox=P(),oy=P(),axis=P(),vec=P(),curve=new T.CubicBezierCurve3();
    const direction=P(),basePoint=P(),unit=P(0,1,0);
    const radial=Array.from({length:span+1},(_,i)=>[cos(i*2*PI/span),sin(i*2*PI/span)]);
    function seam(g){
      const norm=g.attributes.normal;
      for(let j=0;j<norm.count;j+=span+1){
        vec.fromBufferAttribute(norm,j).add(ox.fromBufferAttribute(norm,j+span)).normalize();
        norm.setXYZ(j,vec.x,vec.y,vec.z);
        norm.setXYZ(j+span,vec.x,vec.y,vec.z);
      }
      norm.needsUpdate=true;
    }
    // A short portion of the upper arm is exposed below the lighter
    // sleeves. The proximal end stays tucked inside the moving sleeve.
    const flex=sweep(mount,'Elbow crease',20,skin);
    region(flex.geometry,-1);
    const georgette=mat(0xedd5bb,.65,.07);
    // The cap is cut around the actual turn of the upper arm. A gathered
    // edge closes onto the bicep with a second, narrower band of piping.
    const capSleeve=sweep(mount,'Sleeve cap',23,georgette);
    const piping=sweep(mount,'Sleeve piping',4,georgette);
    const capFront=P(),capSide=P(),capDir=P();
    const matching=flat(0xffffff,{side:T.DoubleSide,vertexColors:true}),lace=mat(0xffedda,.6,.08);
    function tailorCap(A,E,style,front){
      const suit=patterns[style]||patterns.knit;
      const sleeve=suit.sleeves[+(side>0)];
      const map=S.frame.getObjectByName('Tailored bodice '+style)?.material.map;
      if(matching.map!==map){matching.map=map;matching.needsUpdate=true}
      lace.color.set(suit.cuffs[1]);
      const l=front?(suit.drape?.68:.59):style==='pearl'?.55:style==='moon'?.47:style==='rose'?.62:style==='jade'?.52:.42;
      capDir.copy(E).sub(A).normalize();
      capFront.copy(capDir).cross(P(0,0,1)).normalize();
      capSide.copy(capFront).cross(capDir).normalize();
      for(const [item,rows] of [[capSleeve,23],[piping,4]]){
        const geom=item.geometry,points=geom.attributes.position;
        item.material=item===capSleeve?matching:front?lace:S.views.edging;
        for(let j=0;j<=rows;j++){
          const v=j/rows;
          const edge=item===piping;
          const t=edge?mix(.938,1.005,v):v;
          const f=front?mix(.012,l,t):mix(-.193,l,t);
          const globe=sqrt(1-max(0,1-t/.267)**2);
          const cuff=edge?5.5+sin(PI*v)*2:0;
          basePoint.lerpVectors(A,E,f);
          if(front)basePoint.z-=64*(1-smooth(.14,.92,t));
          for(let i=0;i<=span;i++){
            const [c,s]=radial[i],a=2*PI*i/span;
            const fold=sin(12*a+.55*sin(3*a+t*6)+2*t);
            const pleat=4.5*fold+5*sin(5*a+t*4)+2.6*cos(17*a+t*8.76);
            const r=globe*((front?91:108)-14*t+18*t**4+cuff+pleat*smooth(.04,1,t));
            vec.copy(basePoint).addScaledVector(capFront,r*c).addScaledVector(capSide,r*s);
            vec.addScaledVector(capDir,(4*fold+8*cos(5*a))*smooth(.4,1,t));
            const index=j*(span+1)+i;
            points.setXYZ(index,vec.x,vec.y,vec.z);
            const x=mix(sleeve[0],sleeve[1],t)-(front?.64:.43)*c*sleeve[3];
            const y=front?726+t*231:mix(style==='nocturne'?834:762,(suit.opening?.[+(side>0)]||999)-28,t);
            geom.attributes.uv.setXY(index,x/1254,1-y/1254);
            const luma=.932+.066*sin(13*a+1.55*t)+.021*cos(5*a+6*t)+.026*cos(a)+(front?0:.052*c-.038*s);
            geom.attributes.color.setXYZ(index,luma,luma*.99,luma*.97);
          }
        }
        points.needsUpdate=geom.attributes.color.needsUpdate=geom.attributes.uv.needsUpdate=true;geom.computeVertexNormals();seam(geom);
      }
    }
    function upperArm(A,E,bare,strength,thick=false,seated=false,turned=false){
      const openings=patterns[readOutfit()]?.opening;
      const lift=turned?1:openings?smooth(.03,.46,strength):1-smooth(1140,1230,-E.y);
      flex.visible=bare&&lift>0;
      capSleeve.visible=piping.visible=bare&&!thick;
      if(capSleeve.visible)tailorCap(A,E,readOutfit(),!turned);
      if(!thick)flex.visible=false;
      if(!flex.visible)return;
      const g=flex.geometry,p=g.attributes.position;
      const sleeve=(patterns[readOutfit()]||patterns.knit).sleeves[+(side>0)];
      const draped=patterns[readOutfit()]?.elbow;
      flex.material=thick?sleeveMat:draped&&!turned?georgette:skin;
      if(draped)georgette.color.set(draped);
      const origin=openings?.[+(side>0)]||(seated?(draped?1028:988):900);
      const inset=turned?A.clone().lerp(E,-.182):P(...local(S.frame,sleeve[1],origin-76,thick?-8:30));
      const elbow=E.clone().lerp(A,.021);
      const d=elbow.clone().sub(inset).normalize();
      ox.copy(d).cross(P(0,0,1)).normalize();oy.copy(ox).cross(d).normalize();
      for(let j=0;j<=20;j++){
        const t=min(1,j/15),angle=max(0,(j-15)/5)*PI/2;
        basePoint.lerpVectors(inset,elbow,t);
        basePoint.x-=10*sin(PI*t);
        basePoint.z-=(turned?6:41)*sin(PI*t);
        basePoint.addScaledVector(d,54*sin(angle));
        const cap=turned?sqrt(max(0,1-(1-smooth(0,.17,t))**2)):smooth(0,.335,t);
        const breadth=thick?98-22*t:draped&&!turned?72+14*sin(PI*t)-12*t:67-8*t;
        const r=cos(angle)*(breadth+(turned?(thick?11:24)*(1-smooth(.13,.86,t)):0))*lift*cap;
        for(let i=0;i<=span;i++){
          const [c,s]=radial[i];
          const fold=thick||draped&&seated?1+.073*sin(11*t+c*3)*sin(12*PI*i/span)+.041*cos(t*21+s*5)+.025*sin(6*c+29*s+9*t):1;
          vec.copy(basePoint).addScaledVector(ox,r*c*fold).addScaledVector(oy,r*s*fold);
          p.setXYZ(j*(span+1)+i,vec.x,vec.y,vec.z);
        }
      }
      p.needsUpdate=true;g.computeVertexNormals();seam(g);
    }

    // The book sits on a shallow incline above the desk. At the page edge
    // the knit compresses on contact, without an abrupt step or a gap at the wrist.
    const intoBook=new T.Matrix4(),paperNormal=P(),sample=P();
    let pageContact=false;
    function pressPage(vertex){
      if(!pageContact)return;
      sample.copy(vertex).applyMatrix4(intoBook);
      const edge=max(0,abs(sample.x)-365,abs(sample.z)-226);
      // The desk pad is 26.79 units below the origin of the two pages.
      // Continue over the binding onto that mat, including the puff sleeve.
      const height=mix(-26.79,2+9*sin(min(1,abs(sample.x)/365)*PI),1-smooth(0,59,edge));
      const depth=height+1.1-sample.y;
      if(depth<=-7)return;
      const lift=depth>=7?depth:(depth+7)*(depth+7)/28;
      vertex.addScaledVector(paperNormal,lift);
    }
    // Parallel-transport the forearm axes, starting with the wrist ring
    // shared with the blended hand even during fast changes of grip.
    function alignArm(fit,scale,long,style,curl,rest,pole,shoulderAt,bendAt){
      cross.copy(table.matrixWorld).invert().multiply(mirror.matrixWorld);
      pageContact=!!rest?.book;
      if(pageContact){
        rest.book.updateWorldMatrix(true,false);
        intoBook.copy(rest.book.matrixWorld).invert().multiply(table.matrixWorld);
        paperNormal.set(0,1,0).transformDirection(rest.book.matrixWorld);
      }
      const B=carpal.position,E=hinge.position,A=shoulder.position;
      B.copy(fit.wrist).applyMatrix4(cross);
      const toward=fit.tangent.clone().negate().transformDirection(cross);
      const right=side>0;
      const sx=right?935:409, sy=737;
      A.copy(P(...(shoulderAt||local(S.frame,sx,sy,94))));
      // Solve the elbow on the intersection circle of the upper-arm and
      // forearm spheres. The pole travels with the shoulder and opens a little
      // when carrying the kettle. No world-space elbow position is keyed.
      const reach=B.clone().sub(A),dist=max(.01,reach.length());
      reach.divideScalar(dist);
      const upper=502,lower=455;
      const d=clamp(dist,abs(upper-lower)+.1,upper+lower-.5);
      const along=(d*d+upper*upper-lower*lower)/(2*d);
      const r=sqrt(max(0,upper*upper-along*along));
      const mid=A.clone().addScaledVector(reach,along);
      // Set lateral elbow placement in the torso's frame. Spin about the
      // shoulder-to-wrist line to satisfy this target without changing reach.
      const rig=(patterns[readOutfit()]||patterns.knit).sleeves;
      const lift=1-smooth(616,851,-B.y);
      // Carry the toy with open elbows. Bring the active elbow closer to
      // the torso as the fingers rise, without changing either bone length.
      const opening=style==='hello'?79:style==='ease'?72:style==='bowl'?109:
        style==='trace'||style==='reach'?62:style==='stem'?70:style==='penGrip'?162:style==='kettle'?82:style==='cup'?58+92*lift:style==='cradle'?79:style==='pad'?43:
        style==='hold'?mix(184,43,curl):18;
      const travel=clamp((B.x-A.x)*.17,-48,48);
      const aim=P(...local(S.frame,rig[+right][2]+travel+side*opening,1212,251));
      const horizontal=P(1,0,0);
      const tangentPlane=horizontal.clone().cross(reach).normalize();
      const lateral=reach.clone().cross(tangentPlane).normalize();
      const alongSide=clamp((aim.x-mid.x)/max(.01,lateral.x),-.87*r,.87*r);
      E.copy(mid).addScaledVector(lateral,alongSide).addScaledVector(tangentPlane,sqrt(max(0,r*r-alongSide*alongSide)));
      // A pole selects an elbow on the reach circle in desk space.
      if(pole){
        const aim=P(...pole).sub(mid).projectOnPlane(reach);
        if(aim.lengthSq()>.001)E.copy(mid).addScaledVector(aim.normalize(),r);
      }
      // For a hand on a desk, choose the outward solution on the same
      // elbow circle, above the inclined plane by a full sleeve radius.
      if(rest&&!rest.free){
        const {origin,angle}=rest;
        const yaw=rest.yaw||0;
        const up=new T.Vector3(sin(yaw)*sin(angle),cos(angle),cos(yaw)*sin(angle));
        const tangent=up.clone().addScaledVector(reach,-up.dot(reach));
        const sk=max(.001,tangent.length());tangent.divideScalar(sk);
        const axis=reach.clone().cross(tangent);
        const gap=(long?131:107)+(rest.clearance||0);
        const height=clamp((gap-mid.clone().sub(P(...origin)).dot(up))/sk,-r*.98,r*.98);
        const direction=rest.orient||side*(Math.sign(axis.x)||1);
        const sideDistance=direction*sqrt(max(0,r*r-height*height));
        E.copy(mid).addScaledVector(tangent,height).addScaledVector(axis,sideDistance);
      }
      if(bendAt)E.copy(bendAt);
      const lifted=1-smooth(1136,1342,-B.y);
      const elbowLocal=P(...local(hinge,0,0,0,S.frame));
      S.dressArm(side,elbowLocal,shoulderAt?0:lifted);
      limbMesh.visible=true;
      if(-B.y>1314&&!shoulderAt){
        armShape.visible=false;cuff.visible=false;limbMesh.visible=false;flex.visible=false;
        capSleeve.visible=piping.visible=false;
        return;
      }
      armShape.visible=long;cuff.visible=true;

      upperArm(A,E,!long||!!rest||!!shoulderAt,lifted,!!(rest||shoulderAt)&&long,!!rest,!!shoulderAt);
      const dir=E.clone().sub(B).normalize();
      const len=B.distanceTo(E);
      const tangent=min(len*.183,89);
      curve.v0.copy(B);
      // Carry the forearm silhouette right up to the wrist crease.
      toward.lerp(dir,clamp(.19+.62*(1-dir.dot(toward)),.19,.92)).normalize();
      curve.v1.copy(B).addScaledVector(toward,tangent);
      curve.v3.copy(E);
      curve.v2.lerpVectors(E,B,.4);
      curve.v2.x+=side*9;curve.v2.z+=8;
      const pose=styles[which],position=pose.geometry.attributes.position;
      const nearNormal=pose.geometry.attributes.normal;
      const g=limbMesh.geometry,vertices=g.attributes.position;
      axis.copy(fit.up).transformDirection(cross);
      // One continuous surface from the wrist through the olecranon to
      // the sleeve. Round the two bone axes with a tangent arc. Its outer
      // section stays full, while the inside of the elbow folds in.
      const rim=long?45:26,fold=42;
      const high=A.clone().sub(E).normalize();
      const normalAxis=dir.clone().cross(high).normalize();
      const inPlane=normalAxis.clone().cross(dir).normalize();
      const angle=dir.angleTo(high);
      const tangentHalf=Math.tan(min(3.125,angle)*.5);
      const fillet=min(72,167/max(.001,tangentHalf));
      const entry=fillet*tangentHalf;
      const arc=E.clone().addScaledVector(dir,-entry).addScaledVector(inPlane,fillet);
      const arcDir=dir.clone(),insideDir=P();
      if(!long){
        curve.v3.copy(E).addScaledVector(dir,-entry);
        curve.v2.copy(curve.v3).addScaledVector(dir,-.36*(len-entry));
      }
      for(let j=0;j<=limbRows;j++){
        const f=min(1,j/rim),t=pow(f,1.34),cap=long?max(0,(j-rim)/(limbRows-rim))*PI/2:0;
        const upper=max(0,(j-fold)/(limbRows-fold));
        if(j<=rim){
          curve.getPoint(t,basePoint);curve.getTangent(t,direction);
        }else if(j<=fold){
          const turn=angle*(j-rim)/(fold-rim);
          direction.copy(arcDir).applyAxisAngle(normalAxis,turn);
          insideDir.copy(normalAxis).cross(direction);
          basePoint.copy(arc).addScaledVector(insideDir,-fillet);
        }else{
          direction.copy(high);
          basePoint.copy(E).addScaledVector(high,mix(entry,502,upper));
          if(!shoulderAt)basePoint.z-=42*sin(upper*PI);
        }
        ox.copy(direction).cross(axis).normalize();oy.copy(ox).cross(direction).normalize();axis.copy(oy);
        // Blend into the inside of the cuff beyond the bare wrist. The
        // skin ring and hand remain identical at the visible seam. Leave
        // room for tight velvet as well as deep knit valleys at the elbow.
        const inside=long?1-.24*smooth(37,73,t*len):1;
        const shape=inside*mix(scale,.95,smooth(.01,.59,t));
        const radius=shape*(wRadius+21*smooth(.022,.636,t)+7*sin(t*PI)+2.1*smooth(.44,.8,t));
        const thickness=shape*(zRadius+28*smooth(0,.64,t)+7*sin(t*PI)+3*smooth(.5,.91,t));
        const mass=1+.025*sin(PI*smooth(.277,.949,t))-.035*smooth(.74,1,t);
        const ulna=sin(PI*t)*(.5+t);
        basePoint.x+=side*(4.3*ulna-1.2*sin(2*PI*t));
        const exposed=long?0:smooth(.03,.79,upper);
        const inset=shoulderAt?.81:patterns[readOutfit()]?.opening?.[+right]?.35:.45;
        const close=long?1:1-smooth(inset,1,upper);
        const r=close*mix(mass*radius*cos(cap),74,exposed);
        const h=close*mix(thickness*cos(cap),71,exposed);
        basePoint.addScaledVector(direction,sin(cap)*radius);
        for(let i=0;i<=span;i++){
          const [c,s]=radial[i];
          vec.copy(basePoint).addScaledVector(ox,r*c).addScaledVector(oy,h*s);
          if(!long&&fillet<62&&j>rim-4&&j<fold+5){
            insideDir.copy(normalAxis).cross(direction);
            const depth=vec.sub(basePoint).dot(insideDir);
            const foldIn=smooth(rim-4,rim,j)*(1-smooth(fold,fold+5,j));
            vec.add(basePoint).addScaledVector(insideDir,-max(0,depth-.88*fillet)*foldIn);
          }
          if(!j)vec.fromBufferAttribute(position,side<0?(96-i)%64:i%64).applyMatrix4(cross);
          if(j&&pageContact)pressPage(vec);
          vertices.setXYZ(j*(span+1)+i,vec.x,vec.y,vec.z);
        }
      }
      vertices.needsUpdate=true;g.computeVertexNormals();seam(g);
      const normal=g.attributes.normal;
      for(let i=0;i<=span;i++){
        vec.fromBufferAttribute(nearNormal,side<0?(96-i)%64:i%64).transformDirection(cross);
        normal.setXYZ(i,vec.x,vec.y,vec.z);
        // Blend normals through the first centimetre of the wrist.
        // Leave the contact surface and both bones unchanged.
        const rings=long?8:5;
        for(let j=1;j<rings;j++){
          const at=j*(span+1)+i;
          ox.fromBufferAttribute(normal,at).lerp(vec,1-smooth(0,rings,j)).normalize();
          normal.setXYZ(at,ox.x,ox.y,ox.z);
        }
      }
      normal.needsUpdate=true;

      const cuffPos=long?54:39;
      const length=long?len:max(1,len-entry);
      curve.getPoint(cuffPos/length,cuff.position);
      curve.getTangent((long?cuffPos+29:cuffPos)/length,direction);
      cuff.quaternion.setFromUnitVectors(unit,direction);
      cuff.scale.setScalar(long?.734+.24*scale:scale);
      if(pageContact&&long){
        // Fold the fabric into the crease at the desk, maintaining the
        // centre of the cuff a full ribbing radius above the surface.
        sample.copy(cuff.position).applyMatrix4(intoBook);
        const height=2+9*sin(min(1,abs(sample.x)/365)*PI);
        const gap=height+61-sample.y;
        if(gap>0)cuff.position.addScaledVector(paperNormal,min(10,gap));
      }
      if(long)drape(len);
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
          }else if(fibre>3.5){
            float flute=cos(p.x*43.98+.91*sin(p.y*5.31)+.3*cos(p.y*14.03));
            outgoingLight*=1.+flute*.079;
            outgoingLight+=vec3(.065,.061,.093)*pow(max(0.,flute),4.);
          }else if(fibre>2.5){
            float velvet=pow(1.-min(1.,abs(n.z)),1.55);
            outgoingLight+=vec3(.044,.107,.073)*velvet;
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
    const armShape=joint(mount,'Sleeve');
    const expF=(x,a,d)=>Math.exp(-((x-a)**2)/(d*d));
    const sleeve=sweep(armShape,'Sleeve folds',39,sleeveMat);
    function drape(length){
      const sg=sleeve.geometry,p=sg.attributes.position;
      const turn=max(.1,70/length);
      axis.copy(P(0,0,1));
      for(let j=0;j<=39;j++){
        const t=min(1,j/32),arc=max(0,(j-32)/7)*PI/2;
        const v=mix(turn,1,t);
        curve.getPoint(v,basePoint);curve.getTangent(v,direction);
        ox.copy(direction).cross(axis).normalize();oy.copy(ox).cross(direction).normalize();axis.copy(oy);
        const gathered=expF(t,.31,.155),fold=expF(t,.86,.18);
        basePoint.addScaledVector(direction,79*sin(arc));
        for(let i=0;i<=span;i++){
          const a=PI*2*i/span,[c,s]=radial[i];
          const striation=sin(8*a+cos(t*5+a))*.7+.67*cos(5*a-4*t)+.24*sin(14*a+12*t);
          const seam=cos(t*29+2.44*cos(a*2+t)+.98*sin(13*t+3*a));
          const wrinkle=(.7+5.8*gathered+4.84*fold)*seam+3.8*sin(t*15+2.1*sin(a*2));
          const puff=wool.value===4?11*sin(PI*t)**2:wool.value===3?-6*smooth(.08,.38,t):0;
          const r=cos(arc)*(43+puff+33*smooth(.064,.275,t)+10*t+smooth(.083,.28,t)*(4.1*striation+wrinkle)+6.5*gathered);
          vec.copy(basePoint).addScaledVector(ox,r*c).addScaledVector(oy,r*s*.965);
          if(pageContact)pressPage(vec);
          p.setXYZ(j*(span+1)+i,vec.x,vec.y,vec.z);
        }
      }
      p.needsUpdate=true;sg.computeVertexNormals();seam(sg);
    }
    const cuff=joint(mount,'Cuff');
    const silk=joint(cuff,'Turned cuff');
    surface(silk,'Ribbing',128,25,(s,t)=>{
      const a=2*PI*s,r=50.3+3.9*sin(PI*t)+1.18*cos(37*a)+t*10.4;
      return [r*sin(a),64*t-4,r*cos(a)*.91];
    },cuffMat);
    ring(silk,'Braid',0,-4,0,49.6,3.73,cuffMat).scale.y=.91;
    ring(silk,'Braid',0,59.5,0,60.1,4.1,cuffMat).scale.y=.91;
    ring(silk,'Inner fold',0,-3.3,0,43.2,7.13,cuffMat).scale.y=.91;
    mesh(silk,'Lining',new T.CylinderGeometry(46,54,57,48),mat(0xbd7f6a,.97),0,24).scale.z=.89;
    ring(silk,'Gilt welt',0,46.4,0,61.2,1.91,gold).scale.y=.91;
    ring(silk,'Gilt welt fine',0,51,0,61.2,.89,gold).scale.y=.91;
    const bracelet=joint(cuff,'Pearls');
    ring(bracelet,'Thread',0,0,0,43.3,1.44,gold);
    for(let i=0;i<19;i++){
      const a=i/19*PI*2;
      ball(bracelet,'Seed pearl',sin(a)*43.3,0,cos(a)*43.3,5.4,5.4,5.4,i%6?pearl:gold);
    }

    // Blend the actual finger meshes and nail frames through a hand-off.
    const styles={};let which=null,style=null;
    const localPoint=P(),bentPoint=P(),around=P();
    // Hinge axes run across the knuckles. Adjacent rings follow each
    // hinge gradually to keep a round knuckle through the stroke.
    const knuckle=(a,b)=>{
      const center=P(),q=new T.Quaternion(),axis=P();
      return {q,center,
        position(f,angle){
          center.lerpVectors(a.o,b.o,f);
          axis.lerpVectors(a.v,b.v,f).normalize().negate();
          q.setFromAxisAngle(axis,angle);
        },
        flex(point,weight=1){
          if(weight>0)point.lerp(around.copy(point).sub(center).applyQuaternion(q).add(center),weight);
        }
      };
    };
    function transition(pose,to,f,stroke){
      if(!to)return;
      const base=styles[which];
      if(!base.mix){
        const dest=owned[to]??=sculpt(to);
        // Own a private copy for each animated hand. Neither the opposite hand
        // nor the next performance should inherit the previous frame's bends.
        const palmMesh=base.hand.getObjectByName('Palm and fingers');
        base.geometry=palmMesh.geometry=palmMesh.geometry.clone();
        const nails=base.specs.map((spec,i)=>{
          const n=spec.pivot.children[0];
          const jointAt=k=>knuckle(owned[pose].specs[i].rows[k],dest.specs[i].rows[k]);
          return {n,end:dest.specs[i].pivot.children[0],old:n.position.clone(),q:n.quaternion.clone(),
            start:spec.tip.slice(),finish:dest.specs[i].tip.slice(),
            pip:jointAt(12),dip:jointAt(18)};
        });
        base.mix={nails,dest:dest.g.attributes.position.array};
      }
      const angle=base.specs[0].pivot.rotation.y,opposition=base.specs[4].pivot.rotation.y;
      const last=base.mix.stroke;
      if(base.mix.previous===f&&base.mix.angle===angle&&base.mix.opposition===opposition&&
        (stroke===last||stroke?.every((v,j)=>v===last?.[j])))return;
      base.mix.stroke=stroke;
      base.mix.previous=f;base.mix.angle=angle;base.mix.opposition=opposition;
      const pos=base.geometry.attributes.position;
      const {nails,dest}=base.mix;
      for(let i=0;i<dest.length;i++)pos.array[i]=mix(base.source[i],dest[i],f);
      for(const [j,p] of nails.entries()){
        p.n.position.lerpVectors(p.old,p.end.position,f);
        p.n.quaternion.slerpQuaternions(p.q,p.end.quaternion,f);
        base.specs[j].tip=p.start.map((v,k)=>mix(v,p.finish[k],f));
        const flex=stroke?.[j]||0;
        const pivot=base.specs[j].pivot,[start,end]=base.ranges[j];
        if(!flex&&!pivot.rotation.y)continue;
        if(flex){
          p.pip.position(f,flex);
          p.dip.position(f,flex*.57);
          const tip=P(...base.specs[j].tip);
          for(const joint of [p.dip,p.pip]){
            joint.flex(tip);joint.flex(p.n.position);
            p.n.quaternion.premultiply(joint.q);
          }
          base.specs[j].tip=coord(tip);
        }
        for(let i=start;i<end;i++){
          const row=1+Math.floor((i-start)/(j===4?48:16));
          const weight=j===4?smooth(1,16,row):smooth(0,6,row);
          localPoint.fromBufferAttribute(pos,i).sub(pivot.position);
          if(flex){
            // The first six rings are shared with the palm.
            p.dip.flex(localPoint,smooth(10,14,row));
            p.pip.flex(localPoint,smooth(4,8,row));
          }
          bentPoint.copy(localPoint).applyQuaternion(pivot.quaternion);
          localPoint.lerp(bentPoint,weight).add(pivot.position);
          pos.setXYZ(i,localPoint.x,localPoint.y,localPoint.z);
        }
      }
      pos.needsUpdate=true;
      base.geometry.computeVertexNormals();
    }
    function select(pose,to){
      // A sculpt can blend into more than one grip. Keep its nails, flexion
      // caches and vertex data private to the particular pair.
      const key=to?pose+'>'+to:pose;
      if(key===which)return;
      if(!styles[key]){
        if(!owned[pose])owned[pose]=sculpt(pose);
        const src=owned[pose], hand=src.hand.clone();
        const specs=src.specs.map(({pivot,tip})=>({pivot:hand.getObjectByName(pivot.name),tip}));
        const obj=hand.getObjectByName('Palm and fingers');
        styles[key]={hand,specs,geometry:obj.geometry,source:src.g.attributes.position.array,ranges:src.ranges};mirror.add(hand);
      }
      if(which)styles[which].hand.visible=false;
      styles[key].hand.visible=true;
      which=key;
    }
    // Re-aim a moving hand without moving its chosen contact (the pad,
    // a point inside the grip, or the carpus). First align the palm with
    // the forearm. Twist is measured relative to the plane of the elbow.
    const rotation=new T.Quaternion(),centre=P(-24,0,0),limitAngle=(x,amount)=>{
      const a=abs(x);
      return Math.sign(x)*(a<amount*.705?a:amount*(.705+.295*Math.tanh((a/amount-.705)/.295)));
    };
    function balance(fit,scale,pole,shoulderAt,strength){
      if(strength<=0)return;
      const A=P(...(shoulderAt||local(S.frame,side>0?935:409,737,94)));
      const original=palm.position.clone();
      const target=palm.quaternion.clone();
      const localGrip=pinWorld.clone().sub(original).applyQuaternion(target.clone().invert());
      const offset=fit.wrist.clone().multiplyScalar(scale);offset.x*=-side;
      const ray=centre.clone().sub(fit.wrist).normalize();ray.x*=-side;
      const across=P(0,-1,0).projectOnPlane(ray).normalize();
      const aim=P(...(pole||[side<0?260:1085,1310,260]));
      const up=aim.clone().sub(A);
      for(let iter=0;iter<5;iter++){
        const W=offset.clone().applyQuaternion(palm.quaternion).add(palm.position);
        const line=W.clone().sub(A),distance=clamp(line.length(),50,956);
        line.normalize();
        const k=(distance*distance+502*502-455*455)/(2*distance);
        const E=A.clone().addScaledVector(line,k).addScaledVector(up.clone().projectOnPlane(line).normalize(),sqrt(max(0,502*502-k*k)));
        const F=W.clone().sub(E).normalize();
        // The thumb points back towards the shoulder in neutral rotation.
        const neutral=A.clone().sub(E).projectOnPlane(F).normalize();
        const radial=across.clone().applyQuaternion(target);
        const axis=ray.clone().applyQuaternion(target);
        const flatRot=rotation.setFromUnitVectors(axis,F);
        radial.applyQuaternion(flatRot);
        const roll=Math.atan2(neutral.clone().cross(radial).dot(F),neutral.dot(radial));
        const corrected=target.clone().premultiply(flatRot);
        const deviation=F.clone().dot(axis);
        const angle=Math.atan2(radial.dot(axis),deviation);
        const dorsal=F.clone().cross(radial).normalize();
        const flex=Math.atan2(dorsal.dot(axis),deviation);
        const adjusted=F.clone().addScaledVector(radial,Math.tan(limitAngle(angle,.394)))
          .addScaledVector(dorsal,Math.tan(limitAngle(flex,.525))).normalize();
        corrected.premultiply(rotation.setFromAxisAngle(F,limitAngle(roll,1.446)-roll));
        corrected.premultiply(rotation.setFromUnitVectors(F,adjusted));
        corrected.slerp(target,1-strength);
        palm.quaternion.slerp(corrected,.77);
        palm.position.copy(pinWorld).sub(localGrip.clone().applyQuaternion(palm.quaternion));
      }
    }
    // When a fingertip must travel to a pane behind her, include the
    // length of the hand in the reach circle. A separate roll about that
    // axis remains continuous even as the hand passes horizontal.
    function reachThrough(fit,scale,pole,shoulderAt,twist,at){
      const A=P(...shoulderAt),goal=P(...at),original=palm.quaternion.clone();
      const wrist=fit.wrist.clone().multiplyScalar(scale);wrist.x*=-side;
      const contact=goal.clone().sub(palm.position).applyQuaternion(original.invert());
      const hand=contact.sub(wrist);
      const fore=455+hand.length();
      const line=goal.clone().sub(A),d=clamp(line.length(),abs(502-fore)+.01,502+fore-.01);
      const along=(d*d+502*502-fore*fore)/(2*d);
      const axis=line.normalize();
      const E=A.clone().addScaledVector(axis,along)
        .addScaledVector(P(...pole).sub(A).projectOnPlane(axis).normalize(),sqrt(max(0,502*502-along*along)));
      const f=goal.clone().sub(E).normalize();
      const radial=A.clone().sub(E).projectOnPlane(f).normalize().applyAxisAngle(f,twist);
      const q=new T.Quaternion().setFromUnitVectors(hand.normalize(),f);
      const thumb=P(0,-1,0).applyQuaternion(q).projectOnPlane(f).normalize();
      const roll=Math.atan2(thumb.clone().cross(radial).dot(f),thumb.dot(radial));
      palm.quaternion.copy(q).premultiply(rotation.setFromAxisAngle(f,roll));
      palm.position.copy(E).addScaledVector(f,455).sub(wrist.applyQuaternion(palm.quaternion));
      return E;
    }
    const pinWorld=P();
    function place({pose='hold',at,rot=[0,0,0],scale=.94,bend=0,stroke=null,touch=false,to=null,curl=0,basis=null,press=0,pinch=null,plane=null,rest=null,frame=null,anchor=null,pole=null,shoulderAt=null,freedom=0,twist=null,onPaper=false}){
      mount.visible=true;select(pose,to);
      const current=readOutfit()||'knit';
      const [base,accent,type]=(patterns[current]||patterns.knit).cuffs,long=type!=='lace';
      if(style!==current){
        style=current;sleeveMat.color.set(base);cuffMat.color.set(accent);
        wool.value=type==='wool'?1:type==='tweed'?2:type==='velvet'?3:type==='chiffon'?4:0;
        sleeveMat.emissive.set(type==='wool'?base:type==='tweed'?0x473047:type==='velvet'?0x183830:type==='chiffon'?0xc0b9dc:current==='maple'?0x98583f:0x5e1822);
        sleeveMat.emissiveIntensity=type==='wool'?.29:type==='velvet'?.09:.17;
        silk.scale.set(1,type==='velvet'?.60:type==='chiffon'?.72:1,1);
        armShape.visible=long;silk.visible=long;bracelet.visible=!long&&side===1;
      }
      const {specs}=styles[which];
      for(const [j,entry] of specs.entries()){
        entry.pivot.rotation.set(j<2?bend*.14:0,j<2?bend*(j?.93:1.23):0,j<2?-(j===0?.41:.51)*bend:0,'ZYX');
      }
      if(pose==='pad')specs[4].pivot.rotation.y=-press*.045;
      transition(pose,to,curl,stroke);
      palm.scale.setScalar(scale);
      // Build a rotation from the knuckle direction and dorsal normal.
      // Only the inner hand node mirrors the articulated geometry.
      if(frame){
        const x=P(...frame[0]).multiplyScalar(-side).normalize();
        const z=P(...frame[1]).projectOnPlane(x).normalize();
        const y=z.clone().cross(x).normalize();
        palm.quaternion.setFromRotationMatrix(cross.makeBasis(x,y,z));
      }else rotate(palm,...rot);
      if(basis){
        const relative=mount.getWorldQuaternion(new T.Quaternion()).invert().multiply(basis.getWorldQuaternion(new T.Quaternion()));
        palm.quaternion.premultiply(relative);
      }
      set(palm,...at);
      if(anchor){
        const delta=P(...at).sub(P(...local(mirror,...anchor)));
        palm.position.add(delta);
      }
      if(touch||pinch){
        const finger=specs[0];
        const tip=P(...local(finger.pivot,...finger.tip));
        const delta=P(...(pinch?.at||at)).sub(tip);
        if(pinch)delta.multiplyScalar(pinch.weight).add(P(...pinch.offset));
        palm.position.add(delta);
      }
      const fit=describe(pose);
      if(to&&curl){
        const target=describe(to);
        for(const k of ['tangent','up','wrist'])fit[k].lerp(target[k],curl);
      }
      let bendAt=null;
      if(twist!==null)bendAt=reachThrough(fit,scale,pole,shoulderAt,twist,at);
      else if(freedom>0){
        if(!pole)pole=[side<0?260:1085,1310,260];
        pinWorld.copy(pinch?P(...local(specs[0].pivot,...specs[0].tip)):P(...at));
        balance(fit,scale,pole,shoulderAt,freedom);
      }
      if(plane?.weight>0){
        // Keep the entire contact patch outside the solid. Include the
        // fingertips and knuckles rather than projecting a nail centre.
        const {obj,dir,z,weight}=plane;
        obj.updateWorldMatrix(true,false);
        mirror.updateWorldMatrix(true,false);
        cross.copy(obj.matrixWorld).invert().multiply(mirror.matrixWorld);
        const {geometry,ranges}=styles[which],p=geometry.attributes.position;
        let d=Infinity;
        for(let i=ranges[0][0]-64;i<ranges[4][0];i+=2){
          vec.fromBufferAttribute(p,i).applyMatrix4(cross);
          const excess=max(0,abs(vec.x)-(dir>0?176:222));
          d=min(d,dir*vec.z+excess*.81);
        }
        const advance=P(0,0,dir*(z-d)*weight);
        const normal=local(obj,0,0,advance.z);
        palm.position.add(P(...normal).sub(P(...local(obj))));
      }
      if(onPaper&&rest?.book){
        // Seat the pads on the curved page instead of piercing it with
        // the tips. Project once along the page normal, keeping the
        // spacing of the fingers and the shape of the wrist intact.
        const book=rest.book;
        book.updateWorldMatrix(true,false);
        mirror.updateWorldMatrix(true,false);
        cross.copy(book.matrixWorld).invert().multiply(mirror.matrixWorld);
        const {geometry}=styles[which],p=geometry.attributes.position;
        let gap=Infinity;
        for(let i=0;i<p.count;i+=2){
          vec.fromBufferAttribute(p,i).applyMatrix4(cross);
          const x=abs(vec.x);
          if(x>365||abs(vec.z)>226)continue;
          const height=2+9*sin(x/365*PI);
          gap=min(gap,vec.y-height);
        }
        const move=P(...local(book,0,1,0)).sub(P(...local(book)));
        if(isFinite(gap))palm.position.addScaledVector(move,gap-.45);
      }
      const tips=specs.slice(0,4).map(({pivot,tip})=>local(pivot,...tip));
      S.contact(side,local(mirror,-50,5,0),tips);
      alignArm(fit,scale,long,pose,curl,rest,pole,shoulderAt,bendAt);
      return tips;
    }
    return {place,hide:()=>{mount.visible=false;S.dressArm(side,P(),0)},where:()=>local(palm),pad:(x,y,z)=>local(mirror,x,y,z),guide:()=>styles[which]?.specs.slice(0,4).map(o=>local(o.pivot,...o.tip)),mount};
  }
  const hands=[makeArm(-1),makeArm(1)];
  const hide=()=>hands.forEach(h=>h.hide());
  hide();return {left:hands[0],right:hands[1],hide};
};
