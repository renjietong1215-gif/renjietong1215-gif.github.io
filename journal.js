// Print the site's actual titles, author order, links and topic illustrations on paper.
// The paper lives in the scene; the complete accessible entry remains in Publications.
(()=>{
  'use strict';
  const {PI,sin,cos,abs,min,max,pow,exp}=Math;
  const library=new Map();
  function pageTexture(S,index,style){
    const {T,tex}=S;
    const p=profile.papers[index],q=profile.topics.find(o=>o.id===p.topic);
    const key=p.key+'-'+style;
    if(library.has(key))return library.get(key);
    const colors={transport:'#af4b54',geometry:'#3e658a',ai:'#486280'};
    const tint=colors[p.topic]||'#664055',ink='#303449',line='#c09b70';
    const w=760,h=1040;
    const page=tex(w,h,c=>{
      const g=c.createLinearGradient(0,0,w,h);
      g.addColorStop(0,'#fff8ed');g.addColorStop(.44,'#fffdf6');g.addColorStop(.86,'#f9eee2');g.addColorStop(1,'#fffbf3');
      c.fillStyle=g;c.fillRect(0,0,w,h);
      if(style==='left'||style==='right'){
        const shadow=style==='left'?c.createLinearGradient(w,0,w-90,0):c.createLinearGradient(0,0,90,0);
        shadow.addColorStop(0,'#82594445');shadow.addColorStop(1,'#93665000');
        c.fillStyle=shadow;c.fillRect(0,0,w,h);
      }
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
      if(style==='right'){
        print('Research notes',182,'italic 65px Georgia',tint);
        print(q?.title.en||'Physics',242,'bold 33px Georgia',ink);
        lineAt(279,2);
        const intro=q?.intro.en||'';
        const y=lines(intro,357,37,50,644,'SIZE Georgia',ink);
        print('✦',951,'50px Georgia',line,'center');
      }else{
        const font=style==='sheet'?54:48;
        const y=lines(p.title,169,font,font+6,656,'bold SIZE Georgia',ink,5);
        const names=p.authors.map((author,i)=>author+(i<(p.equal||0)?'*':'')).join(', ');
        let bottom=lines(names,y+11,26,36,644,'italic SIZE Georgia','#6b5251',3);
        const venue=p.journal?p.journal+'   '+p.volume+', '+p.pages:p.accepted||'arXiv';
        print(venue,bottom+16,'bold 26px Georgia',tint);
        if(style==='left'){
          lineAt(bottom+57,2);
          const y2=bottom+109;
          print(q?.title.en||'Physics',y2,'italic 34px Georgia',tint);
          lines(q?.intro.en||'',y2+60,30,39,644,'SIZE Georgia',ink,5);
        }
      }
      lineAt(961,2);
      print(p.doi?'doi.org/'+p.doi:'arXiv '+p.arxiv,1008,'24px Georgia','#60484a');
      print(String(index+1).padStart(2,'0'),1009,'italic 32px Georgia',tint,'right',w-52);
    });
    const image=new Image(),c=page.image.getContext('2d');
    const art=(source)=>{
      const top=style==='right'?616:652;
      if(source)c.drawImage(source,54,top,652,286);
      else {
        c.save();c.translate(385,top+136);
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
      if(style==='left'||!q?.image){resolve();return}
      if(location.protocol==='file:'){art();resolve();return}
      image.onload=()=>{art(image);resolve()};image.onerror=()=>{art();resolve()};image.src=q.image;
    });
    const result={map:page,ready};
    library.set(key,result);return result;
  }
  window.makeLeaf=(S,parent,name,w,h,side,style,back=false)=>{
    const {T,flat,surface}=S;
    const ink=S.receiver(flat(0xffffff,{side:T.DoubleSide}));
    const base=(u,v)=>{
      const y=(v-.5)*h;
      if(!side)return [(u-.5)*w,y+9*sin(PI*u),11*cos(2.14*PI*u)-4*sin(PI*v+u*PI)+4*v,u,v];
      const d=side>0?u:1-u;
      const rise=26*sin(PI*d)-28*d;
      return [side*d*w,y-rise*.54-26*d+12*sin(PI*v)*d,rise+19*sin(v*PI)*d+4*v,u,v];
    };
    const paper=surface(parent,name,43,20,base,ink);
    const print=i=>{
      const {map,ready}=pageTexture(S,i,style);ink.map=map;ink.needsUpdate=true;return ready;
    };
    return {paper,print,base,w,h};
  };
  window.paperScene=(S,parent,hands,id)=>{
    const {T,joint,table,local,mesh,flat,ring,pipe,ball,mat,set,rotate,clamp,smooth,windowed,mix,surface}=S;
    const read=id==='read';
    const book=joint(parent,read?'Reading copy':'Offered paper');
    const w=read?248:365,h=read?344:499;
    const leaves=read?[-1,1]:[0],sheets=[];
    const linen=flat(0x693244),stock=flat(0xe1cdbc),edge=flat(0xfcf3e6),stripe=flat(0xc79059);
    const texture=[];
    for(const side of leaves){
      const leaf=makeLeaf(S,book,'Print',w,h,side,!read?'sheet':side<0?'left':'right');
      sheets.push(leaf);
      for(let i=1;i<=(read?5:2);i++){
        surface(book,'Paper edge '+i,28,9,(u,v)=>{
          const [x,y,z]=leaf.base(u,v);
          return [x+(side||1)*i*1.92,y+(v-.27)*i*2.34,z-i*2.32];
        },read&&i===5?linen:i%2?stock:edge);
      }
    }
    const flip=joint(book,'Turning folio');
    const leaf=makeLeaf(S,flip,'Front right',w,h,1,'right');
    const verso=makeLeaf(S,flip,'Back left',w,h,-1,'left');
    leaf.paper.material.side=T.FrontSide;verso.paper.material.side=T.FrontSide;
    verso.paper.rotation.y=PI;
    flip.visible=false;
    // The bookmark is stitched behind the title page.
    const tab=surface(book,'Silk bookmark',6,16,(u,v)=>{
      const x=(read?-197:147)+u*23;
      return [x,-h*.5-42+83*v-13*abs(u-.5)*2*(1-v),read?-19:4];
    },linen);
    const clip=pipe(book,'Gold page clip',[[0,0,0],[0,-28,0],[9,-34,0],[16,-28,1],[16,7,1],[10,13,1],[6,9,1],[6,-15,1]],1.65,S.gold);
    set(clip,read?-191:149,-h*.5+6,read?15:14);
    let ready;
    function print(index){
      ready=Promise.all(sheets.map(sheet=>sheet.print(index)));return ready;
    }
    function enter(a){
      print(a.index);flip.visible=false;a.state.nextAt=5.65;
    }
    function beginTurn(a,step=1){
      const m=a.state;
      if(!read||m.flip!=null||profile.papers.length<2)return;
      m.flip=a.t;m.nextAt=a.t+5.85;m.reverse=step<0;
      a.length=max(a.length,a.t+3.47);
      m.to=(a.index+profile.papers.length+step)%profile.papers.length;m.revealed=false;
      leaf.print(m.reverse?m.to:a.index);verso.print(m.reverse?a.index:m.to);
      sheets[m.reverse?0:1].print(m.to);
      flip.visible=true;
    }
    function pose(a){
      const {t,state:m}=a;
      if(read){
        if(t>=m.nextAt&&a.length-t>2.5)beginTurn(a);
        const change=m.flip==null?0:smooth(m.flip,m.flip+1.16,t);
        if(change>.58&&!m.revealed){
          m.revealed=true;a.index=m.to;a.emit('page',{index:a.index});
        }
        if(change>=1){m.flip=null;print(a.index);flip.visible=false}
        m.angle=change;
        const scan=t*1.04;
        const track=scan%1-.5;
        const lift=windowed(t,7.62,8.1,8.76,9.38);
        const page=sin(change*PI);
        return {down:1-lift,look:-.24+.26*sin(t*.92)+.35*page,
          gazeX:(1-lift)*(.91*track-.26+.31*sin(.9*t)),gazeY:(.74+.21*(scan%4)/4)*(1-lift),
          lean:.072+.017*cos(1.6*t)-.041*lift,neck:.045-.061*lift,tilt:-.07-.032*sin(t*1.1),
          brow:.23+.35*page,smile:.15+.4*lift,close:.17*windowed(t,3.37,3.72,4.61,4.9)};
      }
      const give=smooth(1.16,3.66,t)*(1-smooth(10.31,11.74,t));
      const invitation=windowed(t,3.42,4.05,4.29,5.11);
      m.give=give;
      if(!m.shown&&give>.86){a.emit('offer',{index:a.index});m.shown=true}
      return {look:-.21*(1-give),down:.78*(1-give),lean:.032+.094*give,neck:.022*invitation,
        smile:.47+.4*give,brow:.27+.2*invitation,squint:.89*invitation,tilt:-.063*give,spine:.02};
    }
    function place(a,mark){
      const {t,state:m,w:weight}=a;
      const e=585*(1-weight);
      if(read){
        const flex=sin(PI*m.angle);
        set(book,669+9*sin(t*.884),855+9*cos(1.3*t)-12*flex,571+16*sin(t*.9));
        rotate(book,-.255,-.112+.057*sin(.84*t),.04+.046*sin(.82*t));
        flip.rotation.y=-PI*(m.reverse?1-m.angle:m.angle);flip.position.z=1+flex*8;
        const curvature=flex*48;
        if(flip.visible){
          for(const page of [leaf,verso]){
            const p=page.paper.geometry.attributes.position;
            for(let i=0;i<p.count;i++){
              const u=(i%44)/43,v=Math.floor(i/44)/20;
              const [x,y,z]=page.base(u,v),d=abs(x/w),s=page===leaf?1:-1;
              p.setXYZ(i,x*(1-.12*flex),-y+curvature*.36*v*d,z+s*curvature*sin(PI*d));
            }
            p.needsUpdate=true;
          }
        }
        const fl=m.reverse?flex:0,fr=m.reverse?0:flex;
        hands.left.place({at:local(book,-239+42*fl,94-83*fl,40+242*fl),scale:.81,pose:'page',rot:[.026,-.1,.09+.15*fl],elbow:[306,1308+e,126]});
        hands.right.place({at:local(book,247-42*fr,99-83*fr,43+242*fr),scale:.81,pose:'page',rot:[.06,.13,-.11-.15*fr],elbow:[1048,1305+e,198]});
        mark('page-l',book,-122,0,23,149,218);mark('page-r',book,122,0,24,149,218);
      }else{
        const g=m.give,y=885-51*g+6*cos(t*1.8);
        set(book,666-52*g+7*sin(t*1.3),y,490+315*g);book.scale.setScalar(.72+.32*g);
        rotate(book,-.22+.18*g,.24-.16*g,-.14+.214*g+.017*sin(t*1.49));
        hands.left.place({at:local(book,-177,144,33),scale:.81+.091*g,pose:'page',rot:[0,-.16,.13],elbow:[282,1304+e,210]});
        hands.right.place({at:local(book,180,137,31),scale:.83+.082*g,pose:'page',rot:[0,.13,-.058],elbow:[985,1323+e,179]});
        mark('take',book,0,0,13,244,311);
      }
    }
    function tap(a,z){
      if(read&&z.startsWith('page-')){beginTurn(a,z==='page-l'?-1:1);return true}
      if(!read&&z==='take'){a.emit('take',{index:a.index});return true}
      return false;
    }
    return {pose,place,enter,tap,get ready(){return ready}};
  };
})();
