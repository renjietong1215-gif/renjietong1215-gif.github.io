// Gestures anchored to the window. All paths use the same coordinate system
// as the fingertip solver. The pane is between the wrist and the lens.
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
    const count=256,hub=star?[935,342,650]:[961,367,650],scale=star?.847:.919;
    // On the inside of an inclined pane. This same mapping locates
    // the ink, the stars and the pad of the index finger.
    const onGlass=(x,y,dz=0)=>offset(hub,x*scale,y*scale,(.91*x+.48*y)*scale+dz);
    const paths3=paths.map((list,i)=>{
      const curve=new T.CatmullRomCurve3(list.map(pt=>P(...pt,0)),false,'catmullrom',.48);
      const pts=[];
      for(let j=0;j<=count;j++){
        let v=j/count*(list.length-1),k=Math.min(list.length-2,Math.floor(v)),l=v-k;
        if(star)pts.push(mix3(list[k],list[k+1],l));
        else{const pt=curve.getPointAt(j/count);pts.push([pt.x,-pt.y])}
      }
      return pts;
    });
    // Each line has a contact interval. Between them the pad rises
    // away from the glass, travels to the next start and touches down.
    function line(start,stop,weight,points){
      const curve=new T.CatmullRomCurve3(points.map(([x,y])=>P(x,y)),false,'catmullrom',.34);
      const count=points.length*7;
      return {start,stop,weight,pts:Array.from({length:count+1},(_,j)=>{
        const v=curve.getPointAt(j/count);return [v.x,-v.y];
      })};
    }
    const face=[
      {start:2.56,stop:6.61,weight:11,pts:paths3[1]},
      line(6.87,7.06,11,[[-38,-5],[-39,4],[-37,9]]),
      line(7.32,7.51,11,[[39,-6],[38,3],[39,8]]),
      line(7.73,7.97,5.9,[[68,16],[92,11],[126,9]]),
      line(8.12,8.33,5.6,[[127,37],[99,32],[72,30]]),
      line(8.61,8.94,6.7,[[20,22],[11,29],[1,25],[0,18],[-1,24],[-10,30],[-20,24]]),
      line(9.16,9.36,6.3,[[-69,15],[-91,11],[-123,9]]),
      line(9.52,9.76,5.7,[[-125,39],[-87,32],[-69,31]])
    ];
    function features(b,t){
      b.penUp=0;
      for(let i=0;i<face.length;i++){
        const {start,stop,pts}=face[i];
        if(t<start&&i){
          const last=face[i-1],u=smooth(last.stop,start,t);
          b.xy=mix3(last.pts.at(-1),pts[0],u);
          b.penUp=sin(PI*u);b.part=i-1;b.fraction=1;return;
        }
        if(t<=stop||i===face.length-1){
          b.part=i;
          const raw=clamp((t-start)/(stop-start));
          const f=i?smooth(0,1,raw):raw*raw*(3-2*raw);
          const u=(pts.length-1)*f,j=min(pts.length-2,Math.floor(u));
          b.xy=mix3(pts[j],pts[j+1],u-j);
          b.fraction=f;return;
        }
      }
    }
    const plate=new T.PlaneGeometry(368*scale,370*scale);
    const verts=plate.attributes.position;
    for(let i=0;i<verts.count;i++)verts.setZ(i,.91*verts.getX(i)-.48*verts.getY(i));
    plate.computeVertexNormals();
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
    const track=halo(S,group,star?0xffdf9c:0xe1f8ff,star?48:29);
    function enter(a){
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
      b.penUp=0;
      const cat=!star&&side===1;
      if(cat)features(b,d);
      const release=smooth(star?8.57:cat?9.94:8.16,cat?11.92:10.61,d);
      b.release=release;
      const lower=release,wish=cat?win(d,9.79,10.54,11.55,12.69):win(d,8.23,8.93,10.2,11.86);
      const x=b.xy[0]/121,y=b.xy[1]/97;
      const hunt=star?wish:0;
      const glint=win(t-b.spark,0,.33,.65,1.06);
      const scan=star?win(d,8.96,9.74,10.51,11.49):0;
      return {look:.84+.179*x-1.05*scan,down:-.09+.32*y-.29*hunt,
        gazeX:.937+.186*x-1.28*scan,gazeY:-.18+.56*y-.77*hunt,focus:.17+.21*max(0,y),
        tilt:-.065+.031*y+.026*lower,neck:.024*y-.044*wish,lean:.066-.042*release,
        spine:-.022,torso:.057,shift:(star?-166:-133)+16*wish,
        blink:max(blink(d,.76),blink(d,5.36),blink(d,8.26),blink(d,12.29)),
        smile:.14+.31*wish+.22*glint,brow:.17+.18*hunt+.37*glint,part:.19*hunt+.19*glint,asym:.28*wish};
    }
    function paint(b,d){
      const index=Math.floor(b.u*count),key=!star&&b.n?1000+b.part*300+Math.round(256*b.fraction):b.n*1000+index;
      if(b.drawn===key)return;
      b.drawn=key;
      const points=paths3[b.n],alpha=star?1:.69;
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
        function clear(pts,f,width){
          const end=f*(pts.length-1),n=Math.floor(end);
          if(end<=.001)return;
          // Draw both margins of a single variable-width track. Its
          // centre is cleared glass, the lower margin carries light.
          const l=[],r=[];
          for(let k=0;k<=Math.ceil(end);k++){
            const j=min(k,n),u=min(k,end),before=pts[max(0,j-1)],after=pts[min(j+1,pts.length-1)];
            const [x,y]=mix3(pts[j],after,u-j);
            const dx=after[0]-before[0],dy=after[1]-before[1];
            const v=u/(pts.length-1);
            const size=(.77+.23*sin(PI*v)+.063*sin(21*v+.8)+.031*cos(73*v))*width*.5;
            const w=size/max(.1,Math.hypot(dx,dy));
            l.push([x+dy*w,y-dx*w]);r.push([x-dy*w,y+dx*w]);
          }
          function path(pts){c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])}
          c.globalCompositeOperation='destination-out';c.fillStyle='#fff';
          c.beginPath();path(l);for(let j=r.length-1;j>=0;j--)c.lineTo(...r[j]);c.closePath();c.fill();
          c.globalCompositeOperation='source-over';
          c.strokeStyle='#415b874a';c.lineWidth=2.2;c.stroke();
          c.fillStyle=mist?'#36528257':'#466c924e';c.fill();
          c.strokeStyle='#fbffffe0';c.lineWidth=1.8;c.beginPath();path(r);c.stroke();
          c.strokeStyle='#f5ffffa1';c.lineWidth=1;c.beginPath();path(l);c.stroke();
          const bead=r.at(-1);
          c.fillStyle='#f8ffffde';c.beginPath();c.ellipse(bead[0],bead[1],1.73,2.61,0,0,PI*2);c.fill();
        }
        if(b.n===1){
          for(let i=0;i<=b.part;i++)clear(face[i].pts,i===b.part?b.fraction:1,face[i].weight);
        }else clear(points,b.u,12);
      }else{trail(0,11,'#75ceff43');trail(0,5,'#b2dbff91');trail(0,2.5,'#ffffed')}
      art.needsUpdate=true;
    }
    function place(a,mark){
      const {state:b,t,w}=a,d=t-b.start,hold=1-b.release;
      const [x,y]=b.xy,tip=onGlass(x,y,-4.98);
      const f=win(d,.63,2.24,11.96,13.91)*smooth(0,.71,w);
      group.visible=f>.001;ink.opacity=f;
      paint(b,d);
      const list=paths[b.n];
      for(const [i,{g,light}] of knots.entries()){
        g.visible=star&&i<list.length;
        if(!g.visible)continue;
        const [u,v]=list[i];set(g,...onGlass(u,v,3));
        const q=smooth(i/(list.length-1)-.016,i/(list.length-1)+.002,b.u);
        const flash=win(t-b.spark-.068*i,.03,.24,.38,.98);
        g.scale.setScalar(max(.0001,f*(.32+.67*q+.12*sin(t*3+i)+.83*flash)));
        light.material.opacity=.53+.44*q;
      }
      set(track,...offset(tip,0,0,11));track.material.opacity=f*hold*(star?.84:.32)*(1-b.penUp)*smooth(2.32,2.55,d);
      const up=smooth(1.06,2.52,d)*hold*smooth(.58,.98,w);
      const sweep=sin(PI*up);
      const reach=mix3([1013,1653,545],tip,up);
      reach[0]+=74*sweep+5*b.penUp;
      reach[1]+=3*b.penUp;
      reach[2]+=71*sweep-24*b.penUp;
      h.left.hide();
      if(up>.0002){
        h.right.place({pose:'easeOut',to:'dew',at:reach,scale:1,touch:true,
          gripArc:[.284+.106*up,-.51-.71*up,-.12+.095*up+.024*b.penUp,.31-.1*up-.047*b.penUp],
          curl:smooth(.19,.91,up),thumbRoll:[0,-.16*up,0]});
      }else h.right.hide();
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

  // One continuous, pleated lamina. The radial ridges are high at the
  // midribs and roll back at the seven tips. Use the same surface on
  // both sides, so a tumbling leaf never splits at a vein.
  function autumn(S,group){
    const T=S.T,{pow}=Math;
    const outline=[[-2.31,1],[-2.12,13],[-1.88,23],[-1.56,10],[-1.26,38],
      [-.94,15],[-.684,48],[-.34,17],[.023,56],[.31,17],[.639,47],[.964,14],
      [1.279,41],[1.62,10],[1.94,23],[2.17,11],[2.25,.6]];
    const paint=S.flat(0xffffff,{side:T.DoubleSide,vertexColors:true});
    const red=new T.Color(0xbb3241),copper=new T.Color(0xfa6c2c),apricot=new T.Color(0xffbd5b);
    const vein=new T.Color(0xffda89),tip=new T.Color(0x942d4e);
    const mesh=S.surface(group,'Seven lobes',192,18,(u,v,i)=>{
      const k=min(outline.length-2,Math.floor(i/12)),f=i/12-k;
      const [a,r]=outline[k],[b,s]=outline[k+1],high=s>r;
      const t=high?f:1-f;
      const outer=k===0||k===15;
      const ridge=pow(t,.48)*(.68+.32*pow(t,8));
      const flare=outer?t:ridge;
      const tooth=(i%3===0?1.9:i%3===1?-.6:0)*sin(t*PI);
      const radius=(min(s,r)+abs(s-r)*flare+tooth)*v;
      const angle=a+(b-a)*f+.045*sin(1.7*PI*v+a)*v;
      const x=radius*sin(angle),y=radius*cos(angle);
      const z=radius*(.17+.098*sin(angle*4+.24))+(1-ridge)*sin(v*2.05)*3.4
        +pow(v,4)*4.3*ridge*cos(angle*4.5+1);
      const ink=red.clone().lerp(copper,.51+.27*cos(4*angle)+.19*cos(v*3.7-angle));
      ink.lerp(apricot,.62*(1-v)+.19*pow(v,5)).lerp(tip,.46*pow(v,5)*ridge);
      const fork=pow(max(0,cos((v*8.3+t*2)*PI)),22);
      ink.lerp(vein,(.63*pow(t,34)+.16*fork*ridge)*(.97-.29*v));
      ink.multiplyScalar(.85+.11*ridge+.075*(high?1:-1)+.07*cos(3.4*angle));
      return [x,-y,z,u,v,ink.r,ink.g,ink.b];
    },paint);
    S.pipe(group,'Curled petiole',[[0,-3,1.2],[0,4,2],[1.2,12,5.9],[4.1,17,9.8]],.93,S.mat(0xc76536,.53),12,5);
    return mesh;
  }
  // Align the local midrib with a line on the moving hand. The second
  // rotation lifts only the distal end, like a leaf standing on its crease.
  function handFrame(S,arm,origin,angle,tilt){
    const P=S.P,o=P(...arm.pad(...origin)),at=(a,b,c)=>P(...arm.pad(
      origin[0]+a,origin[1]+b,origin[2]+c)).sub(o);
    const up=at(0,0,-1).normalize();
    const y=at(cos(angle),sin(angle),0).normalize();
    const x=y.clone().cross(up).normalize();
    y.applyAxisAngle(x,tilt);up.applyAxisAngle(x,tilt);
    return new S.T.Quaternion().setFromRotationMatrix(new S.T.Matrix4().makeBasis(x,y,up));
  }
  // Soft objects land at the centre of the upturned hand. Release positions
  // remain in world coordinates as she draws her hand back to her chest.
  function palm(S,parent,h){
    const {T,windowed:win,smooth,local,table,joint,set,blink,clamp,mix}=S;
    const group=joint(parent,'Found at the window');
    const objects=[];
    let template;
    for(let i=0;i<8;i++){
      const g=joint(group,'Drifting petal '+i);
      const petal=leaf(S,g,0xd9235a,0xffd0e3,66,23,12,true);
      const maple=joint(g,'Maple leaf');
      if(i)for(const part of template.children)maple.add(part.clone());
      else{autumn(S,maple);template=maple}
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
    function enter(a){a.state.start=0;a.state.last=-20;a.state.saved=false;a.state.origin=null}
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
      const x=.81-.55*b.bring-.13*arrive+.264*follow-.56*trail-.48*settle;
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
      const spread=win(d,5.99,6.85,7.39,8.61)*(1-b.keep);
      const outer=win(d,6.29,7.14,7.67,8.87)*(1-b.keep);
      const to=offset([1166,807,718],-302*cup-185*pocket+54*arc,
        13*b.dip-177*cup+9*sin(t*1.24)+32*b.depart+134*pocket+23*b.keep,
        136*cup+9*arc-42*pocket);
      h.right.place({pose:'easeOut',to:'support',curl:w*(.973-.413*pocket+.027*release-.053*settle),
        at:lift(to,w,1),scale:1,
        clavicle:.165*cup,
        gripArc:[.243+w*(-.215+.265*cup+.162*pocket+.038*arc),
          1.04+w*(.267+.133*cup-.015*pocket-.014*arc),-.082+w*(-.172-.013*cup+.082*pocket),
          -.265-w*(.432-.042*cup+.009*release-.095*pocket)],
        stroke:[-.15*w+.041*settle-.006*cup-.056*spread,-.161*w+.04*settle-.026*cup-.058*release,
          -.177*w+.046*settle+.012*cup-.047*outer,-.174*w+.057*settle+.01*cup-.028*outer]});
      const rest=b.maple?[-35,4,-43.58]:[-32,6,-24];
      const landing=h.right.pad(...rest);
      const lie=handFrame(S,h.right,rest,b.maple?.73:.31,b.maple?.863:.578);
      if(b.fire){
        landing[1]-=22+4.7*sin(3.55*t)+11*cup;
        landing[2]+=18;
      }
      const arrived=smooth(.27,3.73,d),lifted=b.saved?0:smooth(7.02,10.87,d),awake=smooth(0,.3,w);
      if(lifted<=.001||!b.origin){b.origin=landing;b.startPose=lie}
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
          if(lifted>0)p=offset(b.origin,527*(1-(1-lifted)**3)+34*sin(13*lifted),
            -791*lifted-16*sin(12*lifted),151*lifted);
          weight=awake*smooth(0,.85,d)*(1-smooth(.84,1,lifted));
          if(b.fire)g.rotation.set(.16+.29*flutter,.37*flutter,-.38-.51*flutter+.2*sin(t*3));
          else if(!lifted){
            g.rotation.set(.23+.39*flutter,.77*flutter,-.47+.11*arrived-2.5*flutter);
            g.quaternion.slerp(lie,smooth(.69,.99,arrived));
          }else{
            g.quaternion.copy(b.startPose);
            g.rotateZ(-5.9*lifted);g.rotateY(6.7*lifted);g.rotateX(3.51*lifted);
          }
        }else{
          const extra=elapsed(a,'last'),v=(d-6.94-i*.079)/3.11,free=(extra-.05*i)/2.41;
          const phase=b.fire?.79+.19*cos(2.6*t+i):1;
          let u=b.saved?-1:free<1.1?free:v;
          if(b.fire&&u<0&&d<7){
            p=offset(landing,sin(i*4.15+t*.73)*(90+i*12),-100+i*6+48*cos(i*.54+t*1.48),i*8);
            weight=.64*phase*win(d,1.44+i*.21,3.73+i*.14,5.77,6.86);
          }else{
            u=clamp(u);
            // The breath first carries the smaller flecks past her cheek,
            // before the updraft takes them past the window and over her head.
            const glide=1-(1-u)**3;
            p=offset(b.origin,(243+36*i)*glide+44*sin(i*2.97+u*9.8)*glide,
              -u*(423+37*i)+28*sin(i+u*5.76),74+9*i);
            weight=win(u,0,.224,.66,1)*(.33+.04*i);
          }
          g.rotation.set(.23+sin(t+i),.17*t+i+.1*t,-.84+2.54*i+2.14*t);
        }
        set(g,...p);
        g.visible=weight*w>.012;
        if(g.visible)g.scale.setScalar((b.fire?.98:b.maple?1.37:1.06)*weight);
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
    return {enter,pose:a=>a.state.run.pose(a),place:(a,mark)=>a.state.run.place(a,mark),tap:(a,z)=>a.state.run.tap(a,z)};
  });
})();
