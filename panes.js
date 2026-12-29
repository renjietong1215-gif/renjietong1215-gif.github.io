// Gestures anchored to the window. All paths use the same coordinate system
// as the fingertip solver. The pane is behind the standing portrait.
(()=>{
  'use strict';
  const {PI,sin,cos,min,max,sqrt,exp,abs}=Math;
  const {register,mix3,offset,position,lift,pulse,elapsed,halo,leaf,note}=SakuraMoves;

  // A drawn path owns its own pane and material. No image of the guest and
  // no persistent drawing canvas are kept after the animation.
  function glass(S,parent,h,mode){
    const {T,table,P,windowed:win,blink,smooth,clamp,mix,tex,flat,mesh,joint,set,local}=S,star=mode==='stars',mist=mode==='mist';
    const group=joint(parent,'Rain and light on the window');
    const sky=[
      [[-113,47],[-68,72],[-37,11],[8,22],[33,-58],[92,-71],[118,-4]],
      [[-105,-61],[-78,9],[-33,-29],[5,25],[61,54],[94,7],[35,-48],[-33,-29]]
    ];
    const trace=[
      [[-2,97],[-67,41],[-102,-11],[-94,-64],[-42,-75],[0,-39],[40,-83],[88,-76],[107,-29],[93,10],[48,58],[-2,97]],
      [[-94,-18],[-91,-80],[-42,-49],[-4,-52],[41,-45],[85,-87],[88,-18],[106,10],[91,58],[30,79],[-33,79],[-90,58],[-106,16],[-94,-18]]
    ];
    const paths=star?sky:trace;
    const count=256,hub=[966,398,-258],scale=1.35;
    const paths3=paths.map((list,i)=>{
      const curve=new T.CatmullRomCurve3(list.map(pt=>P(...pt,0)),false,'catmullrom',.48);
      const pts=[];
      for(let j=0;j<=count;j++){
        let v=j/count*(list.length-1),k=Math.min(list.length-2,Math.floor(v)),l=v-k;
        if(star)pts.push(mix3(list[k],list[k+1],l));
        else{const pt=curve.getPoint(j/count);pts.push([pt.x,-pt.y])}
      }
      return pts;
    });
    const plate=new T.PlaneGeometry(368*scale,370*scale);
    const art=tex(512,512,()=>{}),c=art.image.getContext('2d');
    art.generateMipmaps=false;art.minFilter=T.LinearFilter;art.anisotropy=1;
    const ink=flat(0xffffff,{map:art,transparent:true,depthWrite:false});
    const pane=mesh(group,'Condensation and starlight',plate,ink,...hub);
    const fog=tex(512,512,(q,w)=>{
      q.translate(256,256);
      const g=q.createRadialGradient(0,0,32,0,0,242);
      g.addColorStop(0,mist?'#cad8f5df':'#c5daefc7');g.addColorStop(.64,'#c4ddff83');g.addColorStop(1,'#bfdcff00');
      q.fillStyle=g;q.fillRect(-256,-256,512,512);
      for(let i=0;i<228;i++){
        const r=201*sqrt(i/228),x=r*cos(i*2.4),y=r*sin(i*2.4),s=.84+(i%13)*.16;
        q.lineWidth=.6;q.fillStyle='#5881ba44';q.strokeStyle='#ffffffcb';q.beginPath();q.ellipse(x,y,s,1.41*s,.03,.09,PI*2);q.fill();q.stroke();
        q.fillStyle='#fff9';q.fillRect(x-.2,y+s*.44,1,1);
      }
    });
    const knots=new Array(8).fill(0).map((_,i)=>{
      const g=joint(group,'Star in glass '+i);
      const light=halo(S,g,0x81ccff,72);
      S.ball(g,'Stellar centre',0,0,1,5.7,5.7,3.1,flat(0xfffdf4));
      for(let k=0;k<2;k++)S.ball(g,'Diffraction',0,0,2,k?15:1.55,k?1.45:20,.65,flat(0xfff9e4));
      return {g,light};
    });
    const track=halo(S,group,star?0xffdf9c:0xe1f8ff,79);
    function enter(a){
      a.state.facing='window';S.views.loadAtlas();
      a.state.n=mist?1:0;a.state.start=0;a.state.drawn=-1;a.state.spark=-9;
    }
    function pose(a){
      const {state:b,t}=a,d=t-b.start,side=b.n;
      const path=paths3[side],n=paths[side].length-1;
      const progress=smooth(2.61,star?8.46:8.06,d);
      // Slow down and rest on each star as the fingertip finds its next mark.
      const step=min(n-1,Math.floor(progress*n)),fraction=progress*n-step;
      b.u=star?(step+smooth(.075,.92,fraction))/n:progress;
      const i=min(count-1,Math.floor(b.u*count));
      b.xy=mix3(path[i],path[i+1],b.u*count-i);
      const release=smooth(star?8.57:8.16,10.61,d);
      b.release=release;
      const lower=smooth(9,10.73,d),wish=win(d,8.23,8.93,10.2,11.86);
      const x=b.xy[0]/121,y=b.xy[1]/97;
      const hunt=star?wish:0;
      const glint=win(t-b.spark,0,.33,.65,1.06);
      const scan=star?win(d,8.96,9.74,10.51,11.49):0;
      return {look:.73+.22*x-.95*scan,down:-.09+.32*y-.29*hunt,
        gazeX:.8+.16*x-1.41*scan,gazeY:.038+.41*y-.79*hunt,focus:.17+.21*max(0,y),
        tilt:-.065+.031*y+.026*lower,neck:.024*y-.044*wish,lean:.066-.042*release,
        spine:-.032,torso:.059,shift:18-15*wish,
        blink:max(blink(d,.76),blink(d,5.36),blink(d,8.26),blink(d,12.29)),
        smile:.14+.31*wish+.22*glint,brow:.17+.18*hunt+.37*glint,part:.19*hunt+.19*glint,asym:.28*wish};
    }
    function paint(b,d){
      const index=Math.floor(b.u*count),key=b.n*1000+index;
      if(b.drawn===key)return;
      b.drawn=key;
      const points=paths3[b.n],alpha=star?1:.58;
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,512,512);
      if(!star){c.globalAlpha=alpha;c.drawImage(fog.image,0,0);c.globalAlpha=1}
      c.setTransform(512/368,0,0,512/370,256,256);
      c.lineCap='round';c.lineJoin='round';
      function trail(dy,width,color){
        c.beginPath();
        for(let j=0;j<=index;j++){
          const [x,y]=points[j];
          if(!j)c.moveTo(x,y+dy);else c.lineTo(x,y+dy);
        }
        c.lineWidth=width;c.strokeStyle=color;c.stroke();
      }
      if(!star){
        c.globalCompositeOperation='destination-out';trail(0,14,'#fff');c.globalCompositeOperation='source-over';
        trail(0,17,'#46659347');trail(0,10,'#f6fdff97');trail(1,4.3,'#faffffef');
        if(b.n===1&&index>count*.92){
          c.fillStyle='#fffdf2';
          for(const sign of [-1,1]){
            c.beginPath();c.ellipse(sign*37,6,6,9,0,0,PI*2);c.fill();
            for(let i=0;i<3;i++){c.strokeStyle='#fffdee';c.lineWidth=4;c.beginPath();c.moveTo(sign*75,16+i*10);c.lineTo(sign*125,i*15+10);c.stroke()}
            c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(sign*8,34,sign*17,22);c.stroke();
          }
        }
      }else{trail(0,11,'#75ceff43');trail(0,5,'#b2dbff91');trail(0,2.5,'#ffffed')}
      art.needsUpdate=true;
    }
    function place(a,mark){
      const {state:b,t,w}=a,d=t-b.start,hold=1-b.release;
      const [x,y]=b.xy,tip=offset(hub,scale*x,scale*y,5);
      const f=win(d,.63,2.24,11.24,13.91)*smooth(0,.71,w);
      group.visible=f>.001;ink.opacity=f;
      paint(b,d);
      const list=paths[b.n];
      for(const [i,{g,light}] of knots.entries()){
        g.visible=star&&i<list.length;
        if(!g.visible)continue;
        const [u,v]=list[i];set(g,...offset(hub,scale*u,scale*v,3));
        const q=smooth(i/(list.length-1)-.016,i/(list.length-1)+.002,b.u);
        const flash=win(t-b.spark-.068*i,.03,.24,.38,.98);
        g.scale.setScalar(max(.0001,f*(.32+.67*q+.12*sin(t*3+i)+.83*flash)));
        light.material.opacity=.53+.44*q;
      }
      set(track,...offset(tip,0,0,11));track.material.opacity=f*hold;
      // Looking over her right shoulder, the anatomical right hand
      // now appears on the right of the picture. Curl as the pad contacts
      // the glass, release in depth, then let the whole arm drop.
      const up=smooth(1.36,2.58,d)*hold*smooth(.68,.99,w);
      const sweep=sin(PI*up);
      const start=S.views.shoulder(-1);
      const idle=offset(start,144,906,-326);
      const reach=mix3(idle,tip,up);
      reach[0]+=131*sweep;reach[2]+=18*sweep;
      if(w>.12){
        // The far arm turns with the ribcage and comes to rest below
        // the sill. Both of her shoulders remain clothed in profile.
        const chest=S.views.chest;
        h.right.place({pose:'easeOut',at:local(chest,318,957,198),scale:1,
          basis:chest,frame:[[.074,.945,.317],[.985,-.09,.164]],shoulderAt:S.views.shoulder(1),
          pole:local(chest,393,533,-15),freedom:.88});
        h.left.place({pose:'easeOut',to:'point',at:reach,scale:1,touch:true,shoulderAt:start,
          pole:[start[0]+58+301*up,1268-162*up,start[2]+86-279*up],
          twist:-.57*up-.22*(1-up)+.062*sin(d*1.32),curl:smooth(.24,.93,up)});
      }else{h.left.hide();h.right.hide()}
      if(f>.2)mark('pane',table,...hub,211,199);
      S.response.pane={p:position(S,tip),center:position(S,hub),f,progress:b.u,
        d,star,runoff:star?0:b.release,flash:t-b.spark};
    }
    function tap(a,z){
      if(z!=='pane')return false;
      const b=a.state;
      if(a.lowering)return true;
      if(a.w>.75)S.keepsake=star?'star':b.n?'kitten':'heart';
      if(a.t-b.start>8.18&&!star&&b.n===0){
        // Lower the arm before moving to the new origin of the cat outline.
        a.emit('sketch',{index:1});return true;
      }
      if(pulse(a,'spark',1.16,3.2))note(a,star?'star':'rain');
      return true;
    }
    return {pose,place,tap,enter,group};
  }

  // Soft objects land at the centre of the upturned hand. Release positions
  // remain in world coordinates as she draws her hand back to her chest.
  function palm(S,parent,h){
    const {T,windowed:win,smooth,local,table,joint,set,blink,clamp,mix}=S;
    const group=joint(parent,'Found at the window');
    const objects=[];
    for(let i=0;i<8;i++){
      const g=joint(group,'Drifting petal '+i);
      const petal=leaf(S,g,0xcd2965,0xffd1e8,55,19,11,true);
      const maple=joint(g,'Maple leaf');
      for(let k=-2;k<=2;k++){
        const l=leaf(S,maple,0xb41a17,0xfa7b28,52-6*abs(k),9,7,false);
        l.rotation.z=k*.626;
      }
      S.pipe(maple,'Stalk',[[0,10,0],[0,3,0],[0,-9,0]],1.34,S.gold,8,5);
      const glow=joint(g,'Firefly');
      const bulb=S.ball(glow,'Light',0,0,0,7,9,6,S.flat(0xfff6bc));
      const bright=halo(S,glow,0xffc941,96);
      const wings=[];
      for(const sign of [-1,1]){
        const wing=S.ball(glow,'Aureole',sign*8,-10,0,6,13,2,S.flat(0xffebaa,{transparent:true,opacity:.74}));
        wing.rotation.z=-sign*.54;wings.push(wing);
      }
      objects.push({g,petal,maple,glow,bulb,bright,wings});
    }
    function enter(a){a.state.start=0;a.state.last=-20;a.state.saved=false}
    function pose(a){
      const {t,state:b}=a,d=t-b.start,q=t-b.last;
      b.fire=['lamps','sunset'].includes(S.landscape.type);
      b.maple=S.landscape.type==='dust';
      // A guest can save the petal before she blows it away. Keep the
      // object on the hand and lower both with one continuous motion.
      const keep=b.saved?smooth(0,.72,t-b.saved):0;
      b.keep=keep;
      b.bring=win(d,4.34,6.31,7.87,9.62);b.depart=smooth(7.03,10.78,d);
      b.dip=win(d,3.58,3.88,4.07,4.53);
      const blow=win(d,6.5,6.99,7.38,8.14)*(1-keep),inspire=win(d,5.66,6.37,6.51,7.22)*(1-keep);
      const arrive=smooth(.34,3.6,d),follow=smooth(7.4,9.37,d)*(1-keep),trail=win(d,8.83,10.62,11.37,12.22)*(1-keep);
      const clap=win(q,.07,.41,.67,1.55);
      const settle=keep*smooth(7.7,10.9,d);
      const x=.81-.64*b.bring-.13*arrive+.15*follow-1.09*trail-.48*settle;
      const y=-.46+1.21*arrive-.52*b.bring-1.22*follow+.21*keep+.06*settle;
      return {look:x,down:y*.81+.14*keep,gazeX:x+.12-.16*trail-.14*keep,gazeY:y,
        neck:.095*arrive-.089*follow+.017*b.dip-.062*trail+.062*settle,focus:clamp(y*.94),
        lean:.056+.091*b.bring-.038*trail,tilt:-.064+.032*b.bring,torso:.054-.032*b.bring,spine:-.03,shift:23,
        purse:.96*blow,part:.25*inspire+.42*blow,inhale:inspire*1.3-blow,blink:max(blink(t,.81),blink(d,3.76),blink(d,7.29,1.54),blink(d,11.65)),
        brow:.14+.18*arrive+.24*follow,asym:-.25*clap,smile:.22*arrive*(1-blow)+.28*follow+.33*clap+.22*keep,blush:.18*clap,
        rightLock:.022*blow,leftLock:-.018*blow};
    }
    function place(a,mark){
      const {w,t,state:b}=a,d=t-b.start,q=t-b.last;
      const cup=b.bring,settle=b.dip*(1-cup),pocket=b.keep*smooth(7.75,11.2,d);
      // The elbow opens as the palm passes under her lips. A small arc
      // out in front keeps the forearm away from the bodice. Unfold the
      // index and middle finger first, then release over the fingertips.
      const arc=sin(PI*cup),release=win(d,6.1,6.97,7.51,8.73)*(1-b.keep);
      const to=offset([1117,786,710],-410*cup-239*pocket+28*arc,
        17*b.dip-138*cup+10*sin(t*1.24)+38*b.depart+162*pocket+30*b.keep,
        120*cup+46*arc-45*pocket);
      h.right.place({pose:'easeOut',to:'support',curl:w*(.973-.413*pocket+.027*release-.053*settle),
        at:lift(to,w,1),scale:1,
        gripArc:[.24+w*(-.286+.345*cup+.153*pocket+.081*arc),
          .696+w*(.638+.044*cup-.142*pocket),-.089+w*(-.135+.364*cup+.175*pocket),
          -.24-w*(.15+.19*cup+.049*release-.085*pocket)],
        stroke:[.024*settle-.151*release,.033*settle-.171*release,
          .037*settle-.089*release,.053*settle+.013*release]});
      const landing=h.right.pad(-15,2,-38);
      if(b.fire){
        landing[1]-=22+4.7*sin(3.55*t)+11*cup;
        landing[2]+=18;
      }
      const arrived=smooth(.27,3.73,d),lifted=b.saved?0:smooth(7.02,10.87,d),awake=smooth(0,.3,w);
      if(lifted<=.001||!b.origin)b.origin=landing;
      for(const [i,part] of objects.entries()){
        const {g,petal,maple,glow,bright,wings}=part;
        petal.visible=!b.fire&&!b.maple;maple.visible=b.maple;glow.visible=b.fire;
        if(petal.visible&&b.lavender!==(S.landscape.scene==='dawn'))petal.children[0].material.color.set(S.landscape.scene==='dawn'?0xcba6ff:0xffffff);
        const beat=b.fire?sin(t*4.23+2*i):0;
        bright.material.opacity=.73+.24*beat;
        wings[0].rotation.y=wings[1].rotation.y=.88*sin(36*t+i);
        let p,weight;
        if(!i){
          const drift=1-arrived,flutter=sin(d*4.2)*drift;
          const start=[1086+68*cos(3.76*d),40+17*flutter,339+91*flutter];
          p=mix3(start,landing,arrived);
          if(lifted>0)p=offset(b.origin,405*sin(lifted*PI)-132*lifted,-675*lifted+32*sin(12*lifted),133*lifted);
          weight=awake*smooth(0,.85,d)*(1-smooth(.84,1,lifted));
          g.rotation.set(.23+.39*flutter,.48*flutter+lifted*5.1,-.68+.11*arrived-2.5*flutter+lifted*8.6);
        }else{
          const extra=elapsed(a,'last'),v=(d-6.94-i*.079)/3.11,free=(extra-.05*i)/2.41;
          const phase=b.fire?.79+.19*cos(2.6*t+i):1;
          let u=b.saved?-1:free<1.1?free:v;
          if(b.fire&&u<0&&d<7){
            p=offset(landing,sin(i*4.15+t*.73)*(90+i*12),-100+i*6+48*cos(i*.54+t*1.48),i*8);
            weight=.64*phase*win(d,1.44+i*.21,3.73+i*.14,5.77,6.86);
          }else{
            u=clamp(u);
            p=offset(b.origin,(.22+sin(2.94*i)*.63)*sin(u*PI)*370+u*(117*i-401),-u*(399+37*i)+24*sin(i+u*5.76),74+9*i);
            weight=win(u,0,.18,.66,1)*(.38+.045*i);
          }
          g.rotation.set(.23+sin(t+i),.17*t+i+.1*t,-.84+2.54*i+2.14*t);
        }
        set(g,...p);
        g.visible=weight*w>.012;
        if(g.visible)g.scale.setScalar((b.fire?.98:b.maple?1.3:1.18)*weight);
      }
      b.lavender=S.landscape.scene==='dawn';
      mark('palm',table,...landing,127,98);
      if(objects[0].g.visible)mark('petal',objects[0].g,0,-12,2,81,81);
      S.response.drift={p:position(S,landing),light:b.fire,progress:arrived*(1-lifted),flash:q};
      if(lifted>0&&lifted<.53)S.response.waft={p:position(S,landing),force:.86*(1-smooth(.23,.53,lifted)),dir:1};
    }
    function tap(a,z){
      if(!['palm','petal'].includes(z))return false;
      if(pulse(a,'last',2.6,3.8)){
        const b=a.state;
        if(b.fire)S.keepsake='light';
        else if(!b.saved&&a.t<7.02){
          b.saved=a.t;
          S.keepsake=b.maple?'maple':S.landscape.scene==='dawn'?'violet':'petal';
        }
        note(a,b.fire?'firefly':b.saved?b.maple?'leaf':'pressed':'petal');
      }
      return true;
    }
    return {enter,pose,place,tap,group};
  }
  register('sky',14.35,[.4,1.62,.58,.99,1.78],(S,p,h)=>{
    const cache={};
    function enter(a){
      const type=S.landscape.type;
      const tag=['rain','mist','stars'].includes(type)?type:'palm';
      const run=cache[tag]??=(tag==='palm'?palm(S,p,h):glass(S,p,h,tag));
      for(const part of Object.values(cache))part.group.visible=part===run;
      a.state.run=run;run.enter(a);
      if((tag==='stars'||tag==='rain')&&a.index===1)a.state.n=1;
    }
    return {get ready(){return S.views.ready},enter,pose:a=>a.state.run.pose(a),place:(a,mark)=>a.state.run.place(a,mark),tap:(a,z)=>a.state.run.tap(a,z)};
  });
})();
