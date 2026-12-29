// A writing slope and a brass orrery. The contact surface, nib and ink share
// a single transform. Positive Z on the desk is away from the reader.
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
    surface(slope,'Rosewood writing desk',4,4,(u,v)=>[(u-.5)*3000,0,(v-.5)*554],flat(0xffffff,{map:grain,side:S.T.DoubleSide}));
    S.roundBox(slope,'Edge of desk',0,46,259,2998,94,33,6,S.walnut);
    return slope;
  }
  register('write',17.8,[.1,1.88,.52,1.25,2.07],(S,parent,h)=>{
    const {T,table,set,local,rotate,mat,flat,mesh,lathe,ball,pipe,ring,joint,surface,tex,smooth,blink,windowed:win,clamp,gold,pearl}=S;
    const top=desk(S,parent,'Open notes');
    const book=joint(top,'Personal notebook',-19,-26,0);book.rotation.y=.137;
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
      c.font='italic 32px Georgia, serif';c.fillText('H = H₀ + V',731,178);
      c.font='italic 24px Georgia, serif';c.fillText('ε(k)  ·  Fermi surface',729,244);
      const g=c.createLinearGradient(491,0,663,0);
      g.addColorStop(0,'#b36d3700');g.addColorStop(.29,'#8a644816');g.addColorStop(.47,'#60381f5a');g.addColorStop(.51,'#66403282');g.addColorStop(.59,'#87583324');g.addColorStop(1,'#fdccae00');
      c.fillStyle=g;c.fillRect(0,0,w,H);
    }
    const base=tex(1152,736,page),ink=tex(1152,736,(c)=>c.drawImage(base.image,0,0));
    ink.generateMipmaps=false;ink.minFilter=T.LinearFilter;
    const draw=ink.image.getContext('2d');
    const paperHeight=x=>-2-9*sin(abs(x)*PI/365);
    surface(book,'Pages facing the reader',60,4,(u,v)=>{
      const x=365-730*u;
      return [x,paperHeight(x),(1-2*v)*226,u,v];
    },S.receiver(flat(0xffffff,{map:ink,side:T.DoubleSide})));
    const pen=joint(parent,'Fountain pen');
    lathe(pen,'Barrel',[[.6,0],[6,-17],[12,-42],[11,-68],[14,-106],[13,-255],[10,-284],[0,-291]],leather,28);
    lathe(pen,'Nib',[[.5,0],[7,-10],[8,-16],[5,-27],[4,-32]],gold,13);
    for(const y of [-37,-46,-111,-118,-246,-258,-280])ring(pen,'Gold band',0,y,0,y> -50?11:13,2,gold);
    pipe(pen,'Clip',[[0,-278,9],[0,-264,20],[0,-178,17],[0,-172,14]],2.94,gold,20,6);
    ball(pen,'Tip',0,-287,0,8,6,8,pearl);
    function line(u){
      // Two continuous paths separated by an actual pen lift.
      const t=2*PI*u;
      const radius=1+.13*cos(4*t)+.04*sin(6*t);
      return [839+105*cos(t)*radius,428+64*sin(t)*radius];
    }
    const next=u=>[733+233*u,552+9*cos(22*u)+7*cos(144*u)-.41*u];
    function chalk(fn,f,stroke){
      if(!f)return;
      draw.strokeStyle=stroke;draw.lineWidth=3.15;draw.lineCap='round';draw.lineJoin='round';
      draw.beginPath();draw.moveTo(...fn(0));
      for(let i=1;i<=f*171;i++)draw.lineTo(...fn(i/171));
      draw.lineTo(...fn(f));draw.stroke();
    }

    function enter(a){a.state.clues=[];a.state.stamp=''}
    function pose(a){
      const {state:b,t}=a,q=elapsed(a,'dot');
      b.first=smooth(2.68,6.74,t);b.second=smooth(9.96,13.72,t);
      b.slide=smooth(7.89,9.91,t);
      b.aim=mix3(line(b.first),next(b.second),b.slide);
      const muse=win(t,6.71,7.47,8.52,9.74);
      const admire=win(t,13.78,14.73,15.33,16.24);
      b.raise=1-smooth(1.54,2.68,t)+muse+.62*smooth(13.72,14.77,t);
      const thought=win(q,0,.36,.8,1.49);
      const u=(b.aim[0]-835)/138;
      return {look:-.33-.16*u+.71*muse+.38*admire,down:.95-.92*muse,
        gazeX:-.32-.24*u+1.01*muse+.37*admire,gazeY:.95-.98*muse,
        focus:.95-.81*muse-.19*admire,tilt:.017+.032*u+.067*muse-.04*admire,
        neck:.153-.179*muse-.06*admire,spine:.029-.047*muse,
        torso:-.048+.087*muse,lean:.162-.107*muse-.05*admire,
        shift:-24+44*muse,sink:-9+3*cos(t*2.09)+6*muse,
        blink:max(blink(t,.63),blink(t,2.91),blink(t,6.83),blink(t,9.38),blink(t,13.72),blink(q,.29)),
        smile:.06+.19*muse+.28*admire+.21*thought,brow:.22*muse+.21*thought,inhale:.78*muse,purse:.28*muse};
    }
    function place(a,mark){
      const {w,state:b,t}=a;
      const rest={origin:[717,1172+563*(1-w),852],angle:.076,clearance:6,book};
      set(top,...rest.origin);rotate(top,rest.angle,0,0);
      book.position.y=55;book.rotation.x=.184;
      const [u,v]=b.aim;
      const x=365-u*730/1152,z=226-v*452/736;
      const nib=local(book,x,paperHeight(x)-.8,z);
      const writing=1-clamp(b.raise);
      const aim=offset(nib,81*b.raise,-225*b.raise,-71*b.raise);
      set(pen,...aim);
      rotate(pen, .22+.026*cos(6.3*t)+.25*b.slide,-.07,.44-.26*b.raise+.091*sin(4.23*t)*writing);
      h.left.place({pose:'pencil',at:local(pen,5,-129,51),rest,scale:.91,
        rot:[-.45+.12*b.raise,.37+.00077*(u-840)+.24*b.slide+.022*sin(t*7),-.505+.94*b.raise+.048*cos(4.23*t)],bend:.056*writing*sin(6*t)});
      const hold=local(book,107,-30.8-.46*cos(t*1.43),-59);
      h.right.place({pose:'ease',to:'bowl',at:hold,scale:.931,curl:.112,
        rot:[-1.15,-.32,.404-.022*sin(.74*t)],touch:true,rest});
      const key=[Math.floor(b.first*180),Math.floor(b.second*180),b.clues.length].join('/');
      if(key!==b.stamp){
        draw.drawImage(base.image,0,0);
        chalk(line,b.first,blueInk);chalk(next,b.second,blueInk);
        for(const [x,y]of b.clues){
          draw.strokeStyle='#b34551';draw.lineWidth=3;draw.beginPath();
          draw.ellipse(x,y,19,14,-.23,0,2*PI);draw.stroke();
          draw.beginPath();draw.moveTo(x+13,y-9);draw.lineTo(x+31,y-27);draw.stroke();
        }
        ink.needsUpdate=true;b.stamp=key;
      }
      mark('nib',pen,0,-152,0,74,124);
      mark('note',book,0,-21,1,421,139);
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
  },[637,1008,899,452]);
  register('orrery',17.2,[.18,1.71,.57,1.07,1.85],(S,parent,h)=>{
    const {T,set,local,rotate,mat,flat,mesh,ball,ring,pipe,lathe,joint,tex,table,smooth,blink,windowed:win,clamp,gold,pearl}=S;
    const bench=desk(S,parent,'The window ledge');
    const base=joint(parent,'A small brass orrery');
    const brass=mat(0xb7844b,.34,.38),lapis=mat(0x21304f,.28,.22),inlay=mat(0x61779b,.32,.16);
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
    const crank=joint(base,'Winding handle',272,-255,141);
    pipe(base,'Neck of the crank',[[173,-46,0],[267,-108,0],[279,-238,4],[272,-255,141]],10.76,brass);
    ball(crank,'Crank wheel',0,0,-4,29,29,13,lapis);
    pipe(crank,'Lever',[[0,0,2],[27,0,1],[55,0,7],[55,0,62]],6,gold,12,8);
    const knob=ball(crank,'Sapphire handle',55,0,73,19,19,27,inlay);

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
      set(base,...local(bench,-68,0,-33));rotate(base,.158,-.05,0);
      rotate(crank,0,0,b.crank);
      rotate(tumbler,0,b.theta,0);
      orb.emissiveIntensity=.64+1.12*b.light+.19*cos(t*3.23);
      core.material.opacity=.24+.53*b.light;
      const tip=local(knob);
      h.right.place({at:offset(tip,21,5,38),pose:'stem',scale:.93,
        rot:[.24+.22*cos(b.crank),-.37+.068*sin(b.crank),.035+.108*sin(b.crank)],rest});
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
