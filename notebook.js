// A writing slope and a brass orrery. The contact surface, nib and ink share
// a single transform with a diagonal leather notebook.
(()=>{
  'use strict';
  const {PI,cos,sin,min,max,abs,sqrt,exp}=Math;
  const {register,lift,mix3,offset,position,pulse,elapsed,halo,note}=SakuraMoves;
  function desk(S,parent,name){
    const {joint,surface,tex,flat}=S;
    const slope=joint(parent,name);
    const grain=tex(1152,245,(c,w,H)=>{
      const g=c.createLinearGradient(0,0,0,H);
      g.addColorStop(0,'#613938');g.addColorStop(.05,'#956951');g.addColorStop(.7,'#a17453');g.addColorStop(1,'#77503c');
      c.fillStyle=g;c.fillRect(0,0,w,H);
      for(let i=0;i<126;i++){
        c.beginPath();c.moveTo(0,2*i);c.bezierCurveTo(236,2*i+7*cos(i/5),560,i*2+6+13*sin(i/4),w,2*i);
        c.strokeStyle=i%2?'#321d1824':'#f1bd8d1c';c.lineWidth=.6+.41*(i%4);c.stroke();
      }
      for(const j of [4,6,19,H-13]){c.fillStyle='#f5c38699';c.fillRect(0,j,w,1.6)}
      const glow=c.createRadialGradient(576,121,50,576,121,498);
      glow.addColorStop(0,'#351c1db7');glow.addColorStop(.62,'#31161795');glow.addColorStop(1,'#37171b00');
      c.fillStyle=glow;c.fillRect(0,0,w,H);
    });
    const side=name==='Open notes';
    const veneer=flat(0xffffff,{map:grain,side:S.T.DoubleSide});
    surface(slope,'Rosewood writing desk',4,4,(u,v)=>[side?u*1970-584:(u-.5)*3000,0,(v-.5)*(side?3036:554)],side?S.receiver(veneer,true):veneer);
    if(side){
      // The rosewood veneer is the contact surface. Sink the frame
      // beneath it so orbiting the camera never shows coplanar faces.
      S.roundBox(slope,'Desk apron',401,46.2,0,1950,90,3036,9,S.walnut);
      const blue=tex(868,1040,(q,W,H)=>{
        const glow=q.createRadialGradient(712,182,61,501,586,749);
        glow.addColorStop(0,'#515772');glow.addColorStop(.55,'#303852');glow.addColorStop(1,'#21263d');
        q.fillStyle=glow;q.fillRect(0,0,W,H);
        let r=8;
        for(let i=0;i<26611;i++){
          const x=(r=r*16807%2147483647)%W,y=(r=r*16807%2147483647)%H;
          q.fillStyle=i%2?'#fff1c720':'#24182428';q.fillRect(x,y,1.36,1.8);
        }
        q.strokeStyle='#e0b77b';q.lineWidth=1.77;q.strokeRect(20,20,W-40,H-40);
        q.strokeStyle='#c7a58899';q.lineWidth=1;q.strokeRect(27,27,W-54,H-54);
        for(const sx of [-1,1])for(const sy of [-1,1]){
          q.save();q.translate(sx===1?22:W-22,sy===1?22:H-22);q.scale(sx,sy);
          q.strokeStyle='#f0ce9c';q.lineWidth=2;
          q.beginPath();q.arc(7,7,72,0,1.571);q.stroke();
          q.beginPath();q.moveTo(0,38);q.bezierCurveTo(14,85,73,-10,32,29);q.bezierCurveTo(-10,73,85,14,38,0);q.stroke();
          q.fillStyle='#ffe3b2';q.beginPath();q.arc(22,22,4,0,6.29);q.fill();q.restore();
        }
        q.save();q.translate(W/2+11,H/2+13);q.rotate(1.106);
        q.shadowColor='#0b091a';q.shadowOffsetY=17;q.shadowBlur=37;q.fillStyle='#181628';
        q.fillRect(-379,-239,758,478);q.restore();
      });
      S.roundBox(slope,'Desk mat binding',-9,-4,0,867,8,1041,4,S.mat(0x3a3859,.81));
      const mat=flat(0xffffff,{map:blue,side:S.T.DoubleSide});
      surface(slope,'Tooled leather',2,2,(u,v)=>[(u-.5)*866-9,-9.21,(v-.5)*1039],S.receiver(mat,true));
    }else S.roundBox(slope,'Edge of desk',0,46,259,2998,94,33,6,S.walnut);
    return slope;
  }
  register('write',17.8,[.1,1.88,.52,1.25,2.07],(S,parent,h)=>{
    const {T,table,set,local,rotate,mat,flat,mesh,lathe,ball,pipe,ring,joint,surface,tex,smooth,blink,windowed:win,clamp,gold,pearl}=S;
    const top=desk(S,parent,'Open notes');
    const book=joint(top,'Personal notebook',-7,-36,0);book.rotation.y=-1.106;
    const leather=mat(0x304164,.58,.09),paper=flat(0xffefd7),edge=mat(0xc49461,.68,.19);
    S.roundBox(book,'Leather cover',0,19,0,755,9,474,5,leather);
    S.roundBox(book,'Gilt edges',0,9,0,737,19,459,7,edge);
    S.roundBox(book,'Laid paper',0,8,0,734,16,458,5,paper);
    for(let j=0;j<4;j++)S.roundBox(book,'Leaves',0,3+j*3,228,733,1.5,2,.63,flat(j%2?0xf9e5c9:0xce9c69));
    pipe(book,'Silk bookmark',[[1,-3,-218],[5,-6,-77],[0,-7,99],[-3,-9,224],[-9,-1,256]],5.2,mat(0xa7334d,.66),39,7);
    const goldInk='#ad7954',blueInk='#354569';
    function page(c,w,H){
      c.fillStyle='#fff8ea';c.fillRect(0,0,w,H);
      for(let i=0;i<2;i++){
        const x=i*w/2;
        for(let y=109;y<H-36;y+=41){c.fillStyle='#a4bbd058';c.fillRect(x+36,y,w/2-72,2)}
        c.fillStyle=goldInk;c.font='500 17px Georgia, serif';
        c.fillText(i?'OBSERVATIONS     /     02':'FIELD NOTES     /     01',x+48,64);
        c.fillRect(x+46,81,w/2-92,1.5);
        c.strokeStyle='#c698775c';c.strokeRect(x+15,15,w/2-30,H-30);
      }
      c.save();c.translate(299,335);
      c.strokeStyle='#526284';c.lineWidth=2;c.beginPath();
      c.moveTo(-201,-150);c.lineTo(-201,138);c.lineTo(193,138);c.stroke();
      for(let j=-2;j<=2;j++){
        c.beginPath();c.strokeStyle=j===0?'#b96b57':'#37577aa4';c.lineWidth=j===0?4.6:2.3;
        for(let i=0;i<397;i++){
          const x=i-198,y=117-abs(x*.75+j*8)*(.78+j*.087)-j*17-3.8*cos(x*.17);
          if(!i)c.moveTo(x,y);else c.lineTo(x,y);
        }c.stroke();
      }
      c.fillStyle=blueInk;c.font='italic 25px Georgia, serif';c.fillText('B',182,171);c.fillText('Δρ',-197,-161);
      c.restore();
      c.fillStyle=blueInk;c.font='italic 26px Georgia, serif';
      c.fillText('ρ(B) = ρ(0) + Δρ(B)',114,165);
      c.fillText('σ = ρ⁻¹',111,576);c.fillText('Δρ / ρ₀',349,576);
      c.fillStyle='#4c526dbd';c.font='italic 20px Georgia, serif';
      c.fillText('Magnetotransport',96,647);
      c.font='italic 32px Georgia, serif';c.fillText('Δρ  =  ρ(B) − ρ(0)',687,178);
      c.font='italic 24px Georgia, serif';c.fillText('Linear magnetoresistance',678,242);
      const g=c.createLinearGradient(491,0,663,0);
      g.addColorStop(0,'#b36d3700');g.addColorStop(.29,'#8a644816');g.addColorStop(.47,'#60381f5a');g.addColorStop(.51,'#66403282');g.addColorStop(.59,'#87583324');g.addColorStop(1,'#fdccae00');
      c.fillStyle=g;c.fillRect(0,0,w,H);
      const shade=c.createLinearGradient(0,0,0,H);
      shade.addColorStop(0,'#dfb6914d');shade.addColorStop(.21,'#ffeec155');shade.addColorStop(.81,'#ebe6f415');shade.addColorStop(1,'#bfa19849');
      c.fillStyle=shade;c.fillRect(0,0,w,H);
    }
    const base=tex(1152,736,page),ink=tex(1152,736,(c)=>c.drawImage(base.image,0,0));
    ink.generateMipmaps=true;ink.minFilter=T.LinearMipmapLinearFilter;
    const draw=ink.image.getContext('2d');
    const paperHeight=x=>-2-9*sin(abs(x)*PI/365);
    surface(book,'Pages facing the reader',60,4,(u,v)=>{
      const x=730*u-365;
      return [x,paperHeight(x),(2*v-1)*226,u,v];
    },S.receiver(flat(0xffffff,{map:ink,side:T.DoubleSide}),true));
    const pen=joint(parent,'Fountain pen');
    lathe(pen,'Barrel',[[3,-26],[9,-36],[8.9,-74],[10,-98],[11,-236],[9,-267],[0,-270]],leather,28);
    lathe(pen,'Nib',[[.5,0],[7,-10],[8,-16],[5,-27],[4,-32]],gold,13);
    for(const y of [-38,-42,-89,-95,-229,-234,-259])ring(pen,'Gold band',0,y,0,y> -50?9.3:10.86,1.4,gold);
    pipe(pen,'Clip',[[0,-265,7],[0,-251,15],[0,-185,14],[0,-175,11]],2.5,gold,20,6);
    ball(pen,'Tip',0,-268,0,8,6,8,pearl);
    // A right-handed writer. The nib, lettering and thumb all use page coordinates.
    const signature=[
      [2.67,3.22,[[685,299],[675,336],[657,374],[699,370],[685,299]]],
      [3.47,4.09,[[715,369],[720,340],[733,321],[747,327],[742,347],[730,351],[719,349],[713,381]]],
      [4.36,4.99,[[812,328],[801,340],[790,350],[780,345],[780,334],[789,326],[801,335],[815,348],[829,349]]],
      [5.31,5.64,[[857,305],[851,375]]],
      [5.89,6.32,[[872,366],[879,343],[888,315]]],
      [6.49,7.18,[[882,316],[908,318],[908,333],[885,342],[907,342],[915,352],[902,365],[872,365]]],
      [7.39,7.76,[[936,308],[930,375]]],
      [9.65,10.45,[[719,444],[717,484],[716,554],[894,554],[987,555]]],
      [10.95,12.8,[[752,471],[763,478],[797,507],[834,538],[849,540],[900,502],[948,468],[971,453]]],
      [13.18,13.72,[[957,581],[962,565],[967,569],[964,573],[959,574],[968,574],[967,580],[957,581]]]
    ].map(([t,end,pts])=>({t,end,path:new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0)),false,'catmullrom',.21)}));
    function xy(stroke,u){
      const p=stroke.path.getPointAt(clamp(u));return [p.x,p.y];
    }
    function inkLine(stroke,progress){
      if(progress<=0)return;
      draw.strokeStyle='#233e66';draw.lineWidth=4.22;draw.lineCap='round';draw.lineJoin='round';
      draw.beginPath();draw.moveTo(...xy(stroke,0));
      for(let i=1;i<72*progress;i++)draw.lineTo(...xy(stroke,i/72));
      draw.lineTo(...xy(stroke,progress));draw.stroke();
    }
    function follow(b,t){
      b.progress=signature.map(s=>smooth(s.t,s.end,t));
      for(const [i,path]of signature.entries()){
        if(t<path.t){
          const last=signature[i-1],start=xy(path,0);
          const lift=smooth(last?.end??1.72,path.t,t);
          b.aim=mix3(last?xy(last,1):[631,386],start,lift);
          b.raise=(i===0?74*(1-lift):0)+(i===7?54:12)*sin(PI*lift);
          return;
        }
        if(t<=path.end){b.aim=xy(path,b.progress[i]);b.raise=0;return}
      }
      const pause=smooth(13.72,14.85,t);
      b.aim=mix3(xy(signature.at(-1),1),[1007,490],pause);b.raise=56*pause;
    }
    function enter(a){
      a.state.clues=[];a.state.stamp='';
    }
    function pose(a){
      const {state:b,t}=a,q=elapsed(a,'dot');
      follow(b,t);
      b.think=win(t,7.74,8.41,8.88,9.62)+win(t,13.98,14.88,15.73,16.88);
      b.line=smooth(8.37,9.86,t);
      const tracking=(b.aim[0]-750)/480;
      return {gazeX:-.18-.45*tracking,look:-.225-.18*tracking,down:.99,gazeY:1.05,focus:.614,
        neck:.115-.067*b.think,tilt:-.05+.021*b.line,spine:-.018,torso:-.036,narrow:.13,
        blink:max(blink(t,.72),blink(t,3.42),blink(t,7.82),blink(t,9.38),blink(t,13.77),blink(q,.22)),
        smile:.11+.21*b.think,inhale:.71*b.think,lean:.122-.032*b.think,sink:3-6*b.think};
    }
    function place(a,mark){
      const {w,state:b,t}=a;
      const slide=smooth(.13,.83,w);
      // The book stays between her elbows. Only the camera tilts to give
      // a clearer view of the nib. The pages face her throughout.
      const origin=[731,1231+469*(1-slide),809];
      const rest={origin,angle:.016,yaw:-1.570796,clearance:1,book,ledge:top,free:false};
      set(top,...origin);rotate(top,rest.angle,rest.yaw,0);
      const [u,v]=b.aim;
      const x=u*730/1152-365,z=v*452/736-226;
      const nib=local(book,x,paperHeight(x)-.7-b.raise,z);
      // The nib and the ulnar side of the little finger describe a
      // short chord on the bowed paper. Roll onto the knuckle before a
      // short lift. During the line return the entire hand lifts clear.
      const slope=Math.atan2(paperHeight(x)-paperHeight(x+60),60);
      const short=min(b.raise,12)/12;
      const sway=.017*cos(t*4.2)+.073*b.line;
      const onLeaf=(u,v,d)=>{
        const across=u*cos(sway)+d*sin(sway);
        return [across*cos(slope)+v*sin(slope),v*cos(slope)-across*sin(slope),d*cos(sway)-u*sin(sway)];
      };
      // The long axis of the fountain pen passes through the thumb-index
      // web. Its lower end rests between the first two fingertips.
      const a0=[66.89,-15.706,-98.987],a1=[16.126,-35.438,-64.085];
      if(slide>.05){
        h.left.place({pose:'penGrip',at:nib,anchor:a0,scale:.95,basis:book,
          frame:[onLeaf(-.00748-.0062*short,.40607-.0832*short+.008*short*short,-.91381-.02976*short),
            onLeaf(.93926+.02289*short,-.31072+.046*short+.0122*short*short,-.14576+.04329*short)],
          pole:[190,1205,262],rest:{...rest,orient:1}});
        const axis=S.P(...h.left.pad(...a1)).sub(S.P(...nib)).normalize();
        pen.quaternion.setFromUnitVectors(S.P(0,-1,0),axis);
        set(pen,...nib);
        S.bearing(2,S.P(...nib),S.P(...local(pen,0,-268,0)),2.6,11);
        const hold=local(book,-235+12*b.line,-40,-96+10*b.think);
        h.right.place({pose:'blotter',at:hold,basis:top,scale:.95,
          frame:[[.94958,.0706,.30548-.033*b.think],[.0619,-.99736,.038]],
          onPaper:true,pole:[1110,1210,179],rest:{...rest,orient:-1}});
      }else{h.left.hide();h.right.hide();const away=S.P(-3000,-3000,-3000);for(let i=0;i<3;i++)S.bearing(i,away,away,1,1)}
      pen.visible=slide>.05;
      const key=b.progress.map(f=>Math.round(f*820)).join('.')+'-'+b.clues.length;
      if(key!==b.stamp){
        draw.drawImage(base.image,0,0);
        signature.forEach((s,i)=>inkLine(s,b.progress[i]));
        for(const [x,y]of b.clues){
          draw.strokeStyle='#b34551';draw.lineWidth=3;draw.beginPath();
          draw.ellipse(x,y,19,14,-.23,0,2*PI);draw.stroke();
          draw.beginPath();draw.moveTo(x+13,y-9);draw.lineTo(x+31,y-27);draw.stroke();
        }
        ink.needsUpdate=true;b.stamp=key;
      }
      if(pen.visible)mark('nib',pen,0,-97,0,94,114);
      mark('note',book,0,-21,1,358,218);
      S.response.writing={p:position(S,nib),flash:elapsed(a,'dot')};
    }
    function tap(a,z){
      if(z!=='note'&&z!=='nib')return false;
      if(pulse(a,'dot',1.23,3.17)){
        const b=a.state;b.clues.push([...b.aim]);
        if(b.clues.length>8){b.clues.shift();b.stamp=''}
        note(a,'write');
      }
      return true;
    }
    return {pose,place,enter,tap};
  });
  register('orrery',17.2,[.18,1.71,.57,1.07,1.85],(S,parent,h)=>{
    const {T,set,local,rotate,mat,flat,mesh,ball,ring,pipe,lathe,joint,tex,table,smooth,blink,windowed:win,clamp,gold,pearl}=S;
    const bench=desk(S,parent,'The window ledge');
    const base=joint(parent,'A small brass orrery');
    const brass=mat(0xb7844b,.34,.38),lapis=mat(0x21304f,.28,.22);
    lathe(base,'Lapis and bronze base',[[0,0],[195,0],[213,-8],[216,-18],[198,-31],[194,-52],[174,-61],[151,-67],[146,-80],[0,-80]],lapis);
    for(const [y,r,d]of [[-18,216,5],[-31,197,3],[-41,195,1.8],[-55,185,4],[-68,149,3],[-78,148,4]])
      ring(base,'Moulded trim',0,y,0,r,d,gold);
    const sunAxis=joint(base,'Solar axis',0,-69,0);
    lathe(sunAxis,'Axis',[[0,3],[89,-1],[87,-12],[53,-19],[44,-41],[22,-61],[14,-88],[14,-245],[1,-249]],brass);
    for(let k=0;k<6;k++)ring(sunAxis,'Engraved latitude',0,-42-23*k,0,k<2?39-k*16:17,4,gold);
    const tumbler=joint(base,'Calendar');
    for(let i=0;i<44;i++){
      const t=i*PI/22;
      const tick=ball(tumbler,'Day index',178*cos(t),-59,178*sin(t),i%4===0?9:5,2.1,2.2,i%4?brass:pearl);
      tick.rotation.y=-t;
    }
    for(let i=0;i<2;i++){
      const gear=joint(tumbler,'Gear',0,-121+i*24,0);
      ring(gear,'Balance',0,0,0,74+i*16,6,gold);
      for(let j=0;j<24;j++){
        const phi=PI*j/12,r=81+i*16;
        mesh(gear,'Tooth',new T.BoxGeometry(11,9,10),brass,r*cos(phi),0,r*sin(phi)).rotation.y=-phi;
      }
      for(let j=0;j<3;j++){
        const phi=PI*j/3,r=79+i*17;
        mesh(gear,'Brace',new T.BoxGeometry(2*r,6,5),brass).rotation.y=phi;
      }
    }
    const cage=joint(base,'Ecliptic',0,-330,0);
    const ecliptic=ring(cage,'Graduated brass hoop',0,0,0,234,3.65,gold);rotate(ecliptic,.42,.52,-.32);
    const parallel=ring(cage,'Parallel',0,0,0,224,1.53,brass);parallel.rotation.copy(ecliptic.rotation);
    const hoop=joint(cage,'Meridian');hoop.rotation.copy(ecliptic.rotation);
    for(let i=0;i<56;i++){
      const a=i*PI/28;const l=i%7===0?14:i%2?5:8;
      const tick=mesh(hoop,'Engraving',new T.BoxGeometry(l,2.3,2.3),i%7?gold:brass,228*cos(a),-228*sin(a),0);
      tick.rotation.z=a;
    }
    const orb=mat(0xf7ac52,.31,.21,{emissive:0xffa52b,emissiveIntensity:1.14});
    ball(cage,'Illuminated sun',0,0,0,72,72,72,orb);
    const core=halo(S,cage,0xffc06a,338);set(core,0,0,73);
    for(let i=-1;i<=1;i++)ring(cage,'Solar parallel',0,21*i,0,i?69:72,1.03,gold).rotation.z=.32;
    const glass=flat(0xfff5ca);
    const spark=ball(cage,'Sunlight',-23,-28,60,15,10,6,glass);spark.rotation.z=.44;
    const planets=[];
    for(const [i,[radius,depth,size,colors,speed,offset]]of [
      [118,-226,18,['#a94a31','#e5874b','#f7c272'],1.61,2.79],
      [171,-194,28,['#214c84','#72c9d3','#ebf6dc'],.85,.67],
      [220,-163,23,['#902734','#eb665d','#ffbe8b'],.64,4.11],
      [292,-135,41,['#8b685c','#f4d1a3','#fff5d8'],.36,5.59]
    ].entries()){
      const track=joint(base,'Revolving arm');
      const path=joint(track,'Pivoted planet stand',radius,depth,0);
      pipe(track,'Radial beam',[[0,depth,0],[.65*radius,depth,0],[radius,depth,0]],4.4,brass,4,9);
      const height=183-16*i;
      pipe(path,'Post',[[0,0,0],[0,-height*.52,0],[0,-height,0]],3,gold,4,9);
      ring(base,'Orbit',0,depth,0,radius,1.97,brass);
      ball(path,'Balance weight',0,0,0,8,9,8,gold);
      const fabric=tex(240,120,(c,w,H)=>{
        const g=c.createLinearGradient(0,0,0,H);
        g.addColorStop(0,colors[2]);g.addColorStop(.43,colors[1]);g.addColorStop(.75,colors[0]);g.addColorStop(1,colors[1]);
        c.fillStyle=g;c.fillRect(0,0,w,H);
        for(let j=0;j<31;j++){
          c.strokeStyle=colors[j%3]+'71';c.lineWidth=1+j%6;
          c.beginPath();c.moveTo(0,4*j);c.bezierCurveTo(54,4*j+6,106,4*j-6,w,4*j);c.stroke();
        }
      });
      const planet=ball(path,'Enamelled planet',0,-height,0,size,size,size,mat(0xffffff,.45,.17,{map:fabric}));
      planet.rotation.z=.22;
      if(i===3)for(let j=0;j<4;j++){
        const band=ring(path,'Rings of Saturn',0,-height,0,51+j*6,2.26,j%2?gold:pearl);
        rotate(band,1.21,.53,.47);
      }
      if(i===1){
        const moonArm=joint(path,'Little moon',0,-height,0);
        ball(moonArm,'Moon',57,-13,0,9,9,9,pearl);path.userData.moon=moonArm;
      }
      planets.push({track,path,height,planet,size,speed,offset});
    }
    // Carry the drive out below the orbit, then bring it up on a
    // separate standard. The lever and fingers clear the outermost ring
    // even with the planet at the near end of the arm.
    const bearing=joint(base,'Inclined bearing',454,-270,86);
    bearing.rotation.x=-.659;
    const crank=joint(bearing,'Winding handle');
    const goldLine=mat(0xffda94,.25,.56);
    pipe(base,'Neck of the crank',[[165,-24,12],[275,-26,12],[385,-39,12],[441,-76,12],
      [454,-136,12],[454,-192,12],[454,-226,29],[454,-267,82]],10.4,brass,74,12);
    const standard=joint(base,'Winding post',454,0,12);
    lathe(standard,'Foot',[[0,0],[56,0],[59,-4],[56,-11],[37,-15],[28,-23],[21,-36],[16,-58],[14,-95],[13,-173],[22,-182],[15,-195],[11,-221],[2,-221]],brass);
    for(const [y,r,b] of [[-9,55,2.1],[-20,31,1.8],[-47,19,1.6],[-182,21,2.1],[-195,16,1.4]])ring(standard,'Turned gold',0,y,0,r,b,goldLine);
    const shaft=joint(crank,'Axle',0,0,-11);shaft.rotation.x=PI/2;
    lathe(shaft,'Engraved drum',[[.1,34],[24,34],[31,26],[32,9],[36,5],[37,-1],[36,-6],[32,-9],[.1,-10]],brass);
    for(const r of [29,36])ring(shaft,'Bezel',0,-7,0,r,1.9,goldLine);
    ball(crank,'Crank wheel',0,0,-1,28,28,9,lapis);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      ball(crank,'Clockwork stud',24*cos(a),24*sin(a),4,1.9,1.9,1.15,j%3?goldLine:pearl);
    }
    pipe(crank,'Lever',[[0,0,6],[29,0,7],[50,0,13],[55,0,30],[55,0,69]],4.72,goldLine,28,10);
    ball(crank,'Centre pivot',0,0,9,9,9,5,brass);
    ball(crank,'Axle screw',0,0,12,6,6,3,goldLine);
    ball(crank,'Socket',55,0,57,7.2,7.2,6.7,brass);
    const enamel=mat(0x447188,.28,.22,{emissive:0x123251,emissiveIntensity:.36});
    const knob=ball(crank,'Sapphire handle',55,0,82,22,22,22,enamel);

    function enter(a){Object.assign(a.state,{extra:0,turn:0,rate:0})}
    function pose(a){
      const {t,state:b}=a,q=elapsed(a,'spin');
      const first=smooth(1.99,5.53,t),second=smooth(7.38,10.39,t);
      const windup=win(t,1.91,3.44,4.95,6.07)+win(t,7.23,8.21,9.56,10.8);
      b.crank=PI*(first*3.37+second*2.27)+.49;
      b.extra+=a.dt*exp(-q*.75)*3.58;
      if(b.target!=null){
        b.rate=S.clamp((b.target-b.turn)*12,-3.15,3.15);
      }else b.rate*=exp(-a.dt*1.72);
      b.turn+=a.dt*b.rate;
      b.theta=.74*b.crank+.25*max(0,t-3)+b.extra+b.turn;
      const stars=win(t,9.61,11.83,14.05,15.96),follow=win(t,5.04,5.83,6.62,7.76);
      const react=win(q,0,.47,1.37,2.29);
      b.light=min(1,smooth(2.4,5,t)*(.57+.16*windup)+.26*react+.097*abs(b.rate));
      const x=.54-.83*follow-1.11*stars-.16*react;
      return {look:x,down:.86-.34*follow-1.46*stars,gazeX:x+.12*cos(b.theta),gazeY:.97-.32*follow-1.78*stars,focus:.84-.82*stars-.24*follow,
        tilt:-.058+.104*follow+.113*stars+.029*windup,neck:.137-.208*stars-.071*follow,lean:.134-.106*stars,
        torso:.058-.12*stars-.069*follow,spine:-.027+.041*stars,sink:19-17*stars,shift:16-29*stars,
        blink:max(blink(t,.64),blink(t,3.84),blink(t,6.98),blink(t,10.21),blink(t,13.71),blink(q,.26)),
        part:.23*react+.15*stars,inhale:.69*stars,smile:.13+.22*stars+.26*react,brow:.19+.27*react+.19*stars};
    }
    function place(a,mark){
      const {w,t,state:b}=a,q=elapsed(a,'spin');
      const rest={origin:[639,1154+698*(1-w),706],angle:.125};
      set(bench,...rest.origin);rotate(bench,rest.angle,0,0);
      set(base,...local(bench,-217,0,-33));rotate(base,.158,-.05,0);
      rotate(crank,0,0,b.crank);
      rotate(tumbler,0,b.theta,0);
      orb.emissiveIntensity=.64+1.12*b.light+.19*cos(t*3.23);
      core.material.opacity=.24+.53*b.light;
      const tip=local(knob);
      // Three-point hold on the enamel ball. The axis is a loose
      // bearing, so the hand follows its centre without pronating on
      // every revolution. The forearm takes most of the circular travel.
      const ca=cos(b.crank),sa=sin(b.crank);
      h.right.place({at:tip,pose:'dial',anchor:[-3.76,-29.21,-55.73],scale:1,
        frame:[[-.73-.04*sa,-.112+.13*sa,.691+.046*ca],[.66,-.237+.09*ca,.831]],
        pole:[1268+17*ca,1032-26*sa,426],freedom:1,rest:{...rest,free:true,ledge:bench}});
      mark('crank',table,...tip,106,104);
      for(const {track,path,height,planet,size,speed,offset}of planets){
        track.rotation.y=offset+speed*b.theta;
        planet.rotation.y=.83*b.theta;
        if(path.userData.moon)path.userData.moon.rotation.y=2.51*b.theta;
        mark('planet',path,0,-height,0,max(64,size*1.87));
      }
      mark('sun',cage,0,0,0,164,161);mark('dial',base,0,-78,0,246,91);
      S.response.orbit={p:position(S,local(cage)),level:w*b.light,flash:q,theta:b.theta};
    }
    function tap(a,z){
      if(!['planet','sun','dial','crank'].includes(z))return false;
      if(pulse(a,'spin',1.3,4.24))note(a,'orbit');
      return true;
    }
    function grab(a,z){
      if(!['planet','sun','dial','crank'].includes(z))return null;
      const b=a.state,at=b.turn;
      return (x,y,end)=>{b.target=end?null:at+S.clamp(x/169,-PI,PI)};
    }
    return {pose,place,tap,enter,grab};
  },[582,845,711,611]);
})();
