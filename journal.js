// Only the offered article uses titles, bylines and illustrations from the site.
// The paper lives in the scene; the complete accessible entry remains in Publications.
(()=>{
  'use strict';
  const {PI,sin,cos,abs,min,max,pow,exp}=Math;
  const library=new Map();
  function pageTexture(S,index){
    const {tex}=S;
    const p=profile.papers[index],q=profile.topics.find(o=>o.id===p.topic);
    const key=p.key;
    if(library.has(key))return library.get(key);
    const colors={transport:'#af4b54',geometry:'#3e658a',ai:'#486280'};
    const tint=colors[p.topic]||'#664055',ink='#303449',line='#c09b70';
    const w=760,h=1040;
    const page=tex(w,h,c=>{
      const g=c.createLinearGradient(0,0,w,h);
      g.addColorStop(0,'#fff8ed');g.addColorStop(.44,'#fffdf6');g.addColorStop(.86,'#f9eee2');g.addColorStop(1,'#fffbf3');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      const lineAt=(y,l=3)=>{c.fillStyle=line;c.fillRect(52,y,w-104,l)};
      const print=(text,y,font,color=ink,align='left',x=align==='left'?54:w/2)=>{
        c.textAlign=align;c.font=font;c.fillStyle=color;c.fillText(text,x,y,w-102);
      };
      function lines(value,y,sz,height,width,font,color,n=6){
        c.font=font.replace('SIZE',sz+'px');
        c.fillStyle=color;c.textAlign='left';let s='',rows=[];
        for(const word of value.split(' ')){
          if(s&&c.measureText(s+' '+word).width>width){rows.push(s);s=word}
          else s+=s?' '+word:word;
        }
        rows.push(s);
        if(rows.length>n&&sz>19)return lines(value,y,sz-1,height-1,width,font,color,n);
        for(const row of rows){c.fillText(row,54,y,width);y+=height}
        return y;
      }
      print('SUSTech     /     PHYSICS',63,'600 24px Arial',tint);
      print(String(p.year),65,'italic 31px Georgia',tint,'right',w-52);
      lineAt(88);
      const font=54;
      const y=lines(p.title,169,font,font+6,656,'bold SIZE Georgia',ink,5);
      const names=p.authors.map((author,i)=>author+(i<(p.equal||0)?'*':'')).join(', ');
      let bottom=lines(names,y+11,26,36,644,'italic SIZE Georgia','#6b5251',3);
      const venue=p.journal?p.journal+'   '+p.volume+', '+p.pages:p.accepted||'arXiv';
      print(venue,bottom+16,'bold 26px Georgia',tint);
      // The two lower corners and margins are held between the pads.
      c.fillStyle=line;c.fillRect(178,889,404,2);
      c.font='22px Georgia';c.textAlign='center';c.fillStyle='#60484a';
      c.fillText(p.doi?'doi.org/'+p.doi:'arXiv '+p.arxiv,w/2,938,398);
    });
    const image=new Image(),c=page.image.getContext('2d');
    const art=(source)=>{
      const top=649;
      if(source)c.drawImage(source,157,top,446,196);
      else {
        c.save();c.translate(380,top+98);c.scale(.72,.72);
        c.lineWidth=2.9;
        for(let j=-7;j<=7;j++){
          c.beginPath();c.strokeStyle=j>0?'#b6684c':'#56689d';
          for(let i=-286;i<=286;i++)c.lineTo(i,91*Math.sin(i*.014+j*.09)*Math.cos(i*.004)+j*7);
          c.stroke();
        }
        c.restore();
      }
      page.needsUpdate=true;
    };
    const ready=new Promise(resolve=>{
      if(!q?.image){resolve();return}
      if(location.protocol==='file:'){art();resolve();return}
      image.onload=()=>{art(image);resolve()};image.onerror=()=>{art();resolve()};image.src=q.image;
    });
    const result={map:page,ready};
    library.set(key,result);return result;
  }
  // An original cloth-bound physics book. A spread has its own bookmark,
  // unrelated to the publication selected for the personal handoff.
  function bindBook(S,parent){
    const {T,surface,tex,flat,mat,joint,pipe}=S;
    const volume=joint(parent,'Quantum Transport');
    const W=212,H=306,B=15;
    const foil='#f7d8a0';
    function cloth(front){
      return tex(616,888,(c,w,h)=>{
        const g=c.createLinearGradient(0,0,w*.3,h);
        g.addColorStop(0,front?'#485c83':'#526487');g.addColorStop(.55,'#314567');g.addColorStop(1,'#222d4c');
        c.fillStyle=g;c.fillRect(0,0,w,h);
        for(let i=0;i<888;i+=3){
          c.fillStyle=i%5?'#f9e0d009':'#0e134b0f';c.fillRect(0,i,w,1);c.fillRect(i,0,1,h);
        }
        const spine=c.createLinearGradient(0,0,w,0);
        for(const [x,b] of [[0,'#19192d9e'],[.025,'#e6d7dc21'],[.045,'#1c163987'],[.061,'#19193200'],[.85,'#d3e7ff0f'],[1,'#1529601a']])
          spine.addColorStop(front?x:1-x,b);
        c.fillStyle=spine;c.fillRect(0,0,w,h);
        const cx=front?327:288;
        c.fillStyle=foil;c.strokeStyle='#efcf9cda';c.lineWidth=3;
        c.strokeRect(cx-254,46,508,h-92);
        c.save();c.beginPath();c.rect(cx-252,47,504,h-94);c.clip();
        function star(x,y,r){
          c.save();c.translate(x,y);c.fillStyle='#ffe6b4';c.beginPath();
          for(let i=0;i<4;i++){c.lineTo(0,r);c.quadraticCurveTo(0,0,-r*.7,0);c.rotate(PI/2)}
          c.fill();c.restore();
        }
        // A gilt family of orbits extends from the back board to the front.
        c.save();c.translate(cx+(front?95:-38),front?685:712);c.rotate(front?-.51:.48);
        for(let i=0;i<15;i++){
          c.beginPath();c.ellipse(0,0,445-i*7,47+8*i,i*.048,0,2*PI);
          c.strokeStyle=i%4?'#b6d1df69':'#f9d599da';c.lineWidth=i%4?2:4;c.stroke();
        }
        c.restore();
        if(front){
          c.textAlign='center';c.fillStyle='#f7ddaf';
          c.font='75px Georgia,serif';c.fillText('Quantum',cx,240);
          c.fillText('Transport',cx,323);
          c.fillRect(cx-70,381,140,3);star(cx,382,17);star(cx+16,123,17);
          star(451,592,19);star(202,609,12);
        }else{
          star(cx,370,25);
          for(let i=0;i<3;i++){
            c.strokeStyle='#ffdaaac2';c.lineWidth=3;
            c.beginPath();c.ellipse(cx,370,74,26,i*PI/3,0,PI*2);c.stroke();
          }
          star(383,659,15);star(221,584,11);
        }
        c.restore();
      });
    }
    const sky=flat(0x283550,{side:T.DoubleSide}),piping=mat(0xd2a467,.6,.12);
    const ivory=flat(0xfff6e5),ochre=flat(0xcdaf92),rim=flat(0xefdcc2),plum=mat(0xad3952,.59);
    // In book space +Z points out of the binding. The reader is at -Z.
    // Both boards angle back towards her and the paper block lies inside.
    const dz=d=>-66*d+13*sin(PI*d);
    const board=(s,d,v,z=0)=>[s*(B+W*d),(v-.5)*H,dz(d)+z];
    const leaf=(s,d,v,z=0)=>[s*((W+B-7)*d),(v-.5)*(H-13)+1,dz(d)-27-8*sin(PI*d)+z];
    for(const s of [-1,1]){
      const face=S.receiver(flat(0xffffff,{map:cloth(s>0),side:T.FrontSide}));
      surface(volume,s===1?'Front board':'Back board',26,2,(u,v)=>board(s,s>0?u:1-u,v),face);
      surface(volume,'Endpaper',26,3,(u,v)=>board(s,s>0?1-u:u,v,-5.1),sky);
      for(const v of [0,1]){
        surface(volume,'Cloth lip',24,1,(u,t)=>board(s,u,v,-5.2*t),sky);
        pipe(volume,'Rolled hem',Array.from({length:11},(_,i)=>board(s,i/10,v,-.5)),1.4,sky,26,6);
      }
      surface(volume,'Outer hem',1,2,(u,v)=>board(s,1,v,-5.2*u),sky);
      // Striations following the actual cut edges of the paper, including the top.
      const strata=tex(512,128,c=>{
        c.fillStyle='#f4e4c9';c.fillRect(0,0,512,128);
        for(let j=0;j<43;j++){
          c.fillStyle=j%4?'#ba94743d':'#fffbedda';c.fillRect(0,j*3,512,1+j%2);
        }
      });
      const cut=flat(0xffffff,{map:strata,side:T.DoubleSide});
      for(const v of [0,1]){
        surface(volume,'Page block',32,5,(u,q)=>{
          const [x,y,z]=leaf(s,u,v);
          return [x,y,z+q*(21+8*sin(PI*u)),u,q];
        },cut);
      }
      surface(volume,'Fore edge',4,12,(q,v)=>{
        const [x,y,z]=leaf(s,1,v);
        return [x+2*sin(q*PI),y,z+21*q,v,q];
      },cut);
      for(let j=0;j<4;j++){
        surface(volume,'Loose edge',26,6,(u,v)=>{
          const [x,y,z]=leaf(s,u,v);
          return [x-s*j*.86,y-(1-v)*.33*j,z-1.3*j-2.3*sin(PI*u)*j];
        },j%2?ivory:rim).material.side=T.DoubleSide;
      }
    }
    const spine=S.receiver(flat(0x293958,{side:T.DoubleSide}));
    surface(volume,'Spine',22,2,(u,v)=>[-B*cos(PI*u),(v-.5)*H,B*.64*sin(PI*u)],spine);
    for(const y of [-131,-124,126,131]){
      pipe(volume,'Spine tooling',Array.from({length:9},(_,j)=>[-B*cos(PI*j/8),y,10.1*sin(PI*j/8)]),1.46,piping,21,6);
    }
    for(const v of [0,1]){
      surface(volume,'Headband',18,1,(u,q)=>[-B*cos(PI*u),(v-.5)*H,9.6*sin(PI*u)*(1-q)-27*q],ochre).material.side=T.DoubleSide;
    }
    const ribbon=joint(volume,'Silk bookmark',34,H/2-12,-29);
    surface(ribbon,'Grosgrain',5,17,(u,v)=>[(u-.5)*15+7*v,75*v-9*v*(1-abs(u-.5)*2),7*sin(PI*v)],plum).material.side=T.DoubleSide;
    for(const [side,d,len,color] of [[-1,.67,16,0xe7ad96],[1,.77,19,0xbf6771],[1,.58,11,0xc9b080]]){
      const [x,y,z]=leaf(side,d,0);
      S.roundBox(volume,'Page flag',x,y-len/2+3,z+11,22,len+7,1.2,2,flat(color));
    }
    const headings=['Travelling waves','Wave packets','Energy bands','Group velocity','Scattering','Transmission','Landau levels','Magnetic length','Lattice symmetry','Band crossings','Conductance','Edge channels'];
    const equations=['ψ(x) = A exp(ikx)','Δx Δk ≥ 1/2','E(k + G) = E(k)','v = ∇ₖ E / ℏ','R + T = 1','0 ≤ T ≤ 1','Eₙ = ℏωc (n + 1/2)','ℓ² = ℏ / |eB|','a · b = 2π','E± = ±ℏv |k|','G₀ = 2e² / h','G = ν e² / h'];
    // Original diagrams for the reader's side. Never sample the publication
    // list, its metadata or the guest-facing handoff sheet in this scene.
    const pages=[];
    function ink(i){
      if(pages[i])return pages[i];
      return pages[i]=tex(408,546,(c,w,h)=>{
        c.fillStyle='#fff9ec';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#4a546f';
        c.font='12px Georgia';c.fillText('Q U A N T U M    T R A N S P O R T',204,35);c.fillRect(32,47,344,1);
        c.font='bold 28px Georgia';c.fillText(headings[i],204,104);
        c.fillStyle='#89564b';c.font='italic 22px Georgia';c.fillText(equations[i],204,174);
        c.lineWidth=1.65;c.strokeStyle='#997f73';c.beginPath();c.moveTo(66,225);c.lineTo(66,410);c.lineTo(350,410);c.stroke();
        for(let k=0;k<3;k++){
          c.beginPath();c.strokeStyle=['#33476a','#ae595a','#54817c'][k];
          for(let j=0;j<=280;j++){
            const x=(j-140)/40,y=i===6?k*50-55:i===9?(k-1)*21*abs(x):58*cos(x*(i%3+1)+k*.47)*exp(-x*x*(i%2)*.24)-k*9;
            c.lineTo(67+j,322-y);
          }
          c.stroke();
        }
        c.fillStyle='#70717c';c.font='italic 16px Georgia';c.fillText('Fig. '+(i+1),204,455);
        c.font='14px Georgia';c.fillText(String(76+i),204,515);
      });
    }
    const pageMat=i=>flat(0xffffff,{map:ink(i),side:T.FrontSide});
    const spreads=[pageMat(0),pageMat(1)];
    // The reader's left page is on the visitor's right.
    for(const [i,s] of [[0,1],[1,-1]]){
      surface(volume,'Reader page '+i,28,12,(u,v)=>leaf(s,s===1?1-u:u,v,-5.8-7.8*sin(PI*u)),spreads[i]);
    }
    const flip=joint(volume,'Turning leaf'),sides=[pageMat(1),pageMat(2)];
    const M=28,N=10;
    const leaves=sides.map((material,i)=>surface(flip,'Turning side '+i,M,N,(u,v)=>[...leaf(i?1:-1,u,v),i?1-u:u,v],material,{flip:!!i}));
    flip.visible=false;
    function show(page){
      spreads[0].map=ink(2*page);spreads[1].map=ink(2*page+1);flip.visible=false;
    }
    function start(page,to,back){
      sides[0].map=ink(2*(back?to:page)+1);sides[1].map=ink(2*(back?page:to));
      spreads[back?0:1].map=ink(to*2+(back?0:1));flip.visible=true;
    }
    function bend(p){
      if(!flip.visible)return;
      // Sweep through the space between the boards and the reader. The free
      // upper corner turns first, followed by a travelling curl at the gutter.
      for(const [i,sheet] of leaves.entries()){
        const geom=sheet.geometry,attr=geom.attributes.position;
        for(let j=0;j<=N;j++)for(let k=0;k<=M;k++){
          const u=k/M,v=j/N;
          const phase=cl(p+.133*sin(PI*p)*(.45-v)+.08*sin(PI*p)*u);
          const a=phase*PI,b=sin(a),base=leaf(1,u,v);
          const x=-base[0]*cos(a)-b*19*sin(PI*u);
          const y=base[1]-b*(7+18*(1-v))*u;
          const z=-34+(base[2]+27-7.8*sin(PI*u))*(1-b)-b*(base[0]+28*sin(PI*u));
          attr.setXYZ(j*(M+1)+k,x,-y,z);
        }
        attr.needsUpdate=true;geom.computeBoundingSphere();
      }
    }
    const cl=S.clamp;
    return {volume,show,start,bend,ribbon,count:headings.length/2};
  }

  // A clip straddles the top of the cloth cover. The small ornament is
  // built only for a guest who has taken part in a window vignette.
  function pageClip(S,volume){
    const {T,pipe,joint,mesh,ball,gold,flat,pearl}=S;
    const frame=joint(volume,'Bookmark from the window',-88,-153,-12);
    pipe(frame,'Gilt clip',[[-4,38,-14],[-4,3,-14],[-3,-6,-10],[0,-7,1],[2,-4,8],[3,29,9],[11,32,10],[12,9,12]],2.06,gold,43,8);
    const hinge=joint(frame,'Spring',0,-6,0);
    pipe(hinge,'Stem',[[0,1,0],[-4,-17,0],[-5,-33,2]],2.12,gold,16,7);
    ball(hinge,'Seed pearl',0,-5,1,5,5,5,pearl);
    const cache=new Map();
    function make(id){
      const g=joint(hinge,'Keepsake '+id,-6,-37,3);
      const enamel=(shape,tint)=>{
        mesh(g,'Bevel',new T.ExtrudeGeometry(shape,{depth:2.2,bevelThickness:1.4,bevelSize:2,bevelSegments:2,curveSegments:8}),gold);
        mesh(g,'Enamel',new T.ShapeGeometry(shape,12),flat(tint),0,0,3.9);
      };
      const s=new T.Shape();
      if(id==='kitten'){
        s.moveTo(-25,5);s.lineTo(-25,27);s.lineTo(-11,19);s.quadraticCurveTo(0,22,11,19);
        s.lineTo(25,27);s.lineTo(25,5);s.bezierCurveTo(43,-35,-43,-35,-25,5);
        enamel(s,0xffebda);
        const brown=flat(0x583444);
        for(const k of [-1,1]){
          ball(g,'Bead eye',k*11,0,5,2.8,4,1.8,brown);
          ball(g,'Blush',k*17,6,5,5,2.8,1,flat(0xf0908f));
        }
        ball(g,'Pink nose',0,4,5,3,2.2,1.4,brown);
      }else if(id==='heart'){
        s.moveTo(0,13);s.bezierCurveTo(-20,42,-56,9,0,-28);
        s.bezierCurveTo(56,9,20,42,0,13);enamel(s,0xee637b);
        ball(g,'Highlight',-15,-14,5,5,3,1,pearl);
      }else if(id==='star'){
        for(let j=0;j<8;j++){
          const angle=j*PI/4,r=j%2?11:j%4?33:37;
          s[j?'lineTo':'moveTo'](cos(angle)*r,sin(angle)*r);
        }
        s.closePath();enamel(s,0xffe48d);
        ball(g,'Opal',0,0,6,7.8,7.8,5,flat(0xfffdf4));
      }else if(id==='light'){
        for(const k of [-1,1]){
          ball(g,'Wing',k*13,-6,2,10,21,4,flat(0xfff8d5)).rotation.z=k*.64;
        }
        ball(g,'Bead',0,-7,3,7,10,6,gold);
        ball(g,'Amber',0,10,5,12,15,9,flat(0xffca49));
        ball(g,'Highlight',-3,8,13,4,6,3,pearl);
      }else if(id==='maple'){
        const pts=[[0,34],[7,18],[12,21],[10,6],[22,16],[23,9],[35,10],[26,0],[31,-4],[15,-13],[23,-19],[5,-16],[0,-25]];
        s.moveTo(...pts[0]);
        for(const [x,y] of pts.slice(1))s.lineTo(x,y);
        for(let i=pts.length-2;i>0;i--)s.lineTo(-pts[i][0],pts[i][1]);
        s.closePath();enamel(s,0xe65329);
        for(let k=-1;k<=1;k++)pipe(g,'Vein',[[0,19,5],[k*5,8,5],[k*22,k?-5:-26,5]],1,gold,12,5);
      }else{
        const lavender=id==='violet';
        for(let i=0;i<5;i++){
          const petal=SakuraMoves.leaf(S,g,lavender?0x715ada:0xdb2b62,lavender?0xeee1ff:0xffebf5,34,15,5,true);
          petal.rotation.z=i*PI*.4;petal.rotation.x=-.12;
        }
        ball(g,'Pollen',0,0,6,7.6,7.6,6.3,gold);
      }
      return g;
    }
    const light=SakuraMoves.halo(S,hinge,0xffdd84,121);
    S.set(light,-6,-37,4);
    let selected='';
    function place(a,mark,pitch){
      const id=S.keepsake;
      frame.visible=!!id;
      if(!id)return;
      if(id!==selected){
        if(selected)cache.get(selected).visible=false;
        if(!cache.has(id))cache.set(id,make(id));
        cache.get(id).visible=true;selected=id;
      }
      const dt=SakuraMoves.elapsed(a,'brush'),ring=sin(dt*15)*exp(-dt*1.67);
      hinge.rotation.set(-pitch*.91+.03*sin(a.t*1.9),.12,.18+.063*sin(a.t*1.46)+.47*ring+.12*a.state.lift);
      const glow=S.windowed(dt,0,.3,.69,1.86);
      light.material.opacity=(id==='light'?.56+.27*sin(4.21*a.t):.07)+.33*glow;
      const tip=[-6,-37,5];
      mark('souvenir',hinge,...tip,68,63);
      S.response.keepsake={id,p:SakuraMoves.position(S,S.local(hinge,...tip)),flash:dt};
    }
    return place;
  }
  function reading(S,parent,hands){
    let clip;
    const {set,rotate,local,smooth,windowed,mix}=S;
    const {volume,show,start,bend,ribbon,count}=bindBook(S,parent);
    // Read from her left to her right (reversed from the visitor's side).
    // A short regression to the figure interrupts the second column.
    const lines=[
      [0,.33],[.347,.19],[.697,.068],[1.11,-.09],[1.32,.27,.109],[1.78,.048],
      [2.12,-.091],[2.41,-.298],[2.94,-.414],[3.45,-.573],[3.83,-.433],
      [4.71,-.56],[5.26,-.687],[5.48,-.313],[5.91,-.486],[6.56,-.625],
      [6.91,-.369],[7.47,-.51],[8.65,-.68]
    ];
    function enter(a){
      a.index=(a.index+count)%count;
      show(a.index);a.state.nextAt=6.28;a.state.since=1.12;
    }
    function turn(a,back=false){
      const m=a.state;
      if(m.at!=null||a.end!=null||a.t>a.length-1.88)return;
      m.at=a.t;m.to=(a.index+count+(back?-1:1))%count;m.back=back;m.changed=false;
      m.nextAt=a.t+8.1+.57*((m.to+1)%3);
      a.length=max(a.length,a.t+4.26);
    }
    function pose(a){
      const {t,state:m}=a;
      if(t>=m.nextAt&&a.length-t>3.9)turn(a);
      const dt=m.at==null?-1:t-m.at;
      const f=smooth(.41,1.42,dt);
      if(f>0&&!m.flipping){start(a.index,m.to,m.back);m.flipping=true}
      if(f>.62&&!m.changed){
        m.changed=true;a.index=m.to;m.since=t+.37;a.emit('page',{index:a.index});
      }
      if(f>=1&&m.flipping){m.flipping=false;show(a.index)}
      if(dt>2.02){
        m.at=null;
        if(m.queued!=null){const back=m.queued;m.queued=null;turn(a,back)}
      }
      m.flip=f;m.reach=windowed(dt,0,.45,1.202,1.82);
      m.lift=windowed(dt,.12,.82,.99,1.79);
      const phase=max(0,t-m.since)*[1,.919,1.12,.955,1.02,.958][a.index];
      const across=smooth(2.16,2.71,phase),direction=m.back?-1:1;
      const inspect=m.inspect=windowed(phase,2.55,3.83,4.47,5.48)*(1-m.lift);
      const recognize=windowed(phase,4.06,4.65,4.96,5.55)*(1-m.reach);
      const fixation=mix(S.track(phase,lines),-.18+direction*(f-.5)*1.06,m.reach);
      const settle=windowed(t,1,2.91,9.24,11.26),follow=across*(1-m.lift);
      const glance=S.blink(phase,2.23,1.06)*(1-m.reach);
      // Her eyes rest on the clip, follow the light, then find the line again.
      const dtPin=SakuraMoves.elapsed(a,'brush');
      const glancePin=windowed(dtPin,.06,.32,1.89,2.62)*(1-m.reach);
      const liftPin=windowed(dtPin,.42,1.25,1.68,2.37)*(1-m.reach);
      return {down:.99-.54*liftPin,focus:.952+.04*follow-.41*liftPin,gazeY:.87+.113*follow-.086*inspect-.72*liftPin,
        look:-.49-.26*follow+.095*m.lift-.1*glancePin,gazeX:mix(fixation,-.53-.29*liftPin,glancePin),
        lean:.098+.036*inspect+.009*settle+.003*cos(1.31*t),neck:.219+.019*inspect+.019*follow-.021*m.lift-.064*liftPin,
        tilt:-.108+.017*settle+.042*inspect+.016*m.lift,torso:-.075+.011*inspect,spine:.027+.007*settle,shift:-24-11*settle,
        blink:max(glance,S.blink(dt,1.32,.98),S.blink(phase,6.71,.93)*(1-m.reach)),
        brow:-.11-.32*inspect+.09*m.reach+.45*recognize,narrow:.44*inspect,
        smile:.009+.27*recognize+.42*glancePin,asym:.46*recognize-.15*inspect,purse:.22*inspect};
    }
    function place(a,mark){
      const {state:m,w:held,t}=a;
      const fl=m.lift,reach=m.reach,dir=m.back?-1:1;
      const settle=windowed(t,1.03,3.15,9.74,11.43);
      const close=m.inspect;
      const px=.752+.28*(1-held)+.014*cos(t*.94)-.046*fl-.034*close;
      const ry=-.069-.021*settle+.029*fl,rz=-.105+.033*settle+.021*sin(t*.689)-.042*dir*fl;
      set(volume,562-16*settle+3.7*sin(t*.85)+11*dir*fl+5*close,930+10*settle+3*cos(1.56*t)-11*fl-19*close,850+12*settle+4*sin(t*.9)-15*close);
      rotate(volume,px,ry,rz);
      ribbon.rotation.x=-px*.69;ribbon.rotation.z=-.07+.065*sin(t*1.9)+dir*.19*fl;
      if(m.flipping)bend(m.back?1-m.flip:m.flip);
      // Left palm supports the lower board close to the binding. The other
      // hand holds the fore edge lightly and reaches around it for a page.
      const sit=[-231.53,115.74,-45.21],support=[141.22,179.65,-4.05];
      // The index slips behind the lower fore-edge. It follows a point
      // on the leaf until it passes the gutter, then releases the paper.
      const hand=(side,home)=>{
        const leave=side===-dir?reach:0;
        const k=side>0?smooth(.115,1,leave):leave;
        const rest=side<0?[-.3462,-.4513,.7527]:[-.2745,.4662,-.657];
        const guide=side<0?hands.left:hands.right;
        const grip=side===-1?'margin':'binding';
        const anchor=local(volume,...home);
        const p=m.back?1-m.flip:m.flip;
        const v=.884,u=.927;
        const phase=p+sin(PI*p)*(.133*(.45-v)+.08*u);
        const b=sin(PI*phase);
        const follow=1-smooth(.51,.98,m.flip);
        const edge=side*207;
        const x=mix(edge,-220*u*cos(PI*phase)-19*b*sin(PI*u),follow);
        const y=113-9*b*follow+18*(1-follow);
        // Clear the curved part of the leaf by the width of the nail.
        const z=-133-(142*b-5)*follow;
        const contact=local(volume,x,y,z);
        const rot=rest.map((r,j)=>mix(r,[-.195,side*(.079+.25*b),-side*(1.02-.33*b)][j],k));
        const out=sin(k*PI);
        // Release around the cut edge in the book's own coordinates.
        // The supporting thumb slides out from behind the boards first.
        const raised=local(volume,side*(side<0?56:73)*out,
          side<0?40*out:60*out+45*windowed(leave,0,.235,.266,.69),
          (side<0?1+39*(1-k):-21+32*smooth(.23,.59,k))*out);
        // Lead with the index. The other digits stay loose while the
        // thumb travels around the corner, then join the closing grip.
        const shape=k*(1-(side<0?.327:.293)*out);
        const origin=local(volume);
        // Lift the receiving thumb clear before the sheet arrives. Its
        // pad settles only after both corners have passed the gutter.
        const since=m.at==null?-1:t-m.at;
        const space=side===dir?windowed(since,.37,.94,1.45,1.98):0;
        const thumbRoll=space?(side<0?[0,.04*space,.422*space]:[-.18*space,.57*space,-.38*space]):null;
        guide.place({at:anchor,basis:volume,rot,scale:.957,pose:grip,to:'turn',curl:shape,
          pole:[side<0?243+77*k:1033-87*k,1262,162+142*k],freedom:.55*held,thumbRoll,
          pinch:leave?{at:contact,weight:k,offset:raised.map((x,j)=>x-origin[j])}:null});
      };
      hand(-1,sit);hand(1,support);

      if(S.keepsake||clip){
        clip??=pageClip(S,volume);
        clip(a,mark,px);
      }
      mark('page-l',volume,-111,0,-23,128,141);mark('page-r',volume,112,0,-23,130,146);
    }
    function tap(a,z){
      if(z==='souvenir'&&S.keepsake){
        if(SakuraMoves.pulse(a,'brush',2.45,4.6)){
          a.state.nextAt=max(a.state.nextAt,a.t+3.5);
          SakuraMoves.note(a,'memory',{item:S.keepsake});
        }
        return true;
      }
      if(z!=='page-l'&&z!=='page-r')return false;
      if(a.state.at!=null)a.state.queued=z==='page-l';
      else turn(a,z==='page-l');
      return true;
    }
    return {enter,pose,place,tap,count};
  }
  function handoff(S,parent,hands){
    const {T,joint,local,flat,set,rotate,smooth,windowed,surface,pipe}=S;
    const folio=joint(parent,'Offered paper'),w=324,h=443;
    const front=S.receiver(flat(0xffffff,{side:T.FrontSide}));
    function shape(u,v){
      return [(u-.5)*w,(v-.5)*h+4*sin(PI*u),11*cos(2*PI*u)-6*sin(PI*v+u*PI)+6*v];
    }
    surface(folio,'Offered article',32,14,shape,front);
    for(let i=1;i<=3;i++){
      surface(folio,'Backing sheet',32,14,(u,v)=>{
        const [x,y,z]=shape(u,v);
        return [x+1.33*i,y+1.53*i,z-i*2.51];
      },flat(i%2?0xeadbcc:0xfef6ed,{side:T.DoubleSide}));
    }
    const clip=pipe(folio,'Wire clip',[[0,0,0],[0,-24,0],[9,-31,0],[16,-24,1],[16,8,1],[10,14,1],[6,8,1],[6,-13,1]],1.75,S.gold);
    set(clip,119,-h*.5+8,13);
    let ready;
    function enter(a){
      const p=pageTexture(S,a.index);front.map=p.map;front.needsUpdate=true;ready=p.ready;
    }
    function pose(a){
      const {state:m,t}=a;
      const give=m.give=smooth(1.13,3.54,t)*(1-smooth(10.41,11.86,t));
      const check=windowed(t,5.16,5.36,6.22,6.381);
      const glance=windowed(t,1.43,1.62,9.78,10.09)*(1-.87*check);
      const lift=windowed(t,1.54,2.34,9.92,10.81)*(1-.76*windowed(t,5.31,5.84,6.29,6.92));
      const invite=windowed(t,2.47,2.8,2.87,3.37);
      const wait=windowed(t,3.53,4.79,5.53,7.16);
      const adjust=m.adjust=windowed(t,5.67,6.47,6.94,8.55);
      const ask=windowed(t,6.31,6.89,7.25,8.56);
      if(!m.shown&&give>.84){m.shown=true;a.emit('offer',{index:a.index})}
      return {look:-.52*(1-lift),gazeX:-.57*(1-glance)+.24*check,down:.89*(1-lift),focus:.86*(1-glance),
        gazeY:.97*(1-glance)+.095*wait,lean:.055+.035*give+.015*invite-.015*wait,
        neck:.092*(1-lift)+.049*invite+.024*wait-.012*ask,
        smile:.33*lift+.39*windowed(t,2.06,2.99,3.18,4.42)+.33*ask,
        blink:max(S.blink(t,1.427),S.blink(t,5.204,.97),S.blink(t,9.84,1.22)),
        asym:.39*ask-.21*invite,brow:.13*lift+.39*ask-.18*check,tilt:-.062*give+.049*wait+.037*ask,
        spine:.013,shift:-14+3*ask};
    }
    function place(a,mark){
      const {t,state:{give:g,adjust}}=a;
      const rx=.046*(1-g)-.085*g,ry=.118-.026*g,rz=-.072+.16*g+.009*sin(t*1.05)-.052*adjust;
      set(folio,589+43*g+13*adjust,992-173*g+2.5*cos(t*1.43)-11*adjust,567+239*g+12*adjust);
      rotate(folio,rx,ry,rz);
      // Register each hand to the stack, not to the viewer. The thumbs
      // hold the back leaf while the long fingers stay on the margins.
      hands.left.place({pose:'page',basis:folio,at:local(folio,-188.59,157.648,19.321),scale:.962,
        frame:[[.57487,-.21723,.78888],[-.79054,.10129,.60398]],
        stroke:[.05348,.14085,.16267,-.0348],thumbRoll:[-.03686,-.0171,-.04894],
        pole:[235+134*g*a.w,1250,218]});
      hands.right.place({pose:'ledge',basis:folio,at:local(folio,180.054,214.122,28.253),scale:.962,
        frame:[[-.82484,-.03343,.56437],[.52644,.31854,.78828]],
        stroke:[.06927,.05874,.02891,-.06586],thumbRoll:[-.01656,-.03353,-.06175],
        pole:[946+187*g*a.w,1249,187]});
      mark('take',folio,0,0,12,214,262);
    }
    function tap(a,z){
      if(z!=='take')return false;
      a.emit('take',{index:a.index});return true;
    }
    return {pose,place,enter,tap,get ready(){return ready}};
  }
  window.paperScene=(S,parent,hands,id)=>id==='read'?reading(S,parent,hands):handoff(S,parent,hands);
})();
