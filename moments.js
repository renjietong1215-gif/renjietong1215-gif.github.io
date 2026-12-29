// Quiet, timed vignettes. Each one owns its props, contacts and gaze cues.
// Time advances with the portrait clock, so tab switches and pause cannot skip a beat.
window.makeMoments=options=>{
  'use strict';
  const S=makeStudio(options);
  const views=S.views=window.makeRoomViews(S,options.dye);
  const {T,table,joint,clamp,smooth,windowed,mix,point,head,frame,skull,coatZ,canvas,readOutfit}=S;
  const lengths={cat:15.4,brew:16.7,sip:10.9,read:20.5,offer:12.4,game:13.6,butterfly:16.32};
  const builders={cat:window.plushScene,brew:window.brewScene,sip:window.sipScene,read:window.paperScene,offer:window.paperScene,game:window.gameScene,butterfly:window.butterflyScene};
  const additions=window.SakuraMoves?.entries||{};
  for(const [id,entry] of Object.entries(additions)){
    lengths[id]=entry.duration;
    builders[id]=entry.build;
  }
  const list=Object.keys(builders).filter(id=>!!builders[id]);
  S.landscape={scene:'window',type:'petals',wind:0,effects:true};
  S.response={};
  // A small reminder from the last window the visitor touched. Kept only
  // during this visit, independent of outfit changes and of the paper list.
  S.keepsake='';
  function surroundings(scene,show=true,wind=0){
    const sky=S.landscape;
    // A slow scene decode or an owner changing the preview must not leave
    // the old gesture drawing stars on a new rainy window.
    if(cur?.id==='sky'&&cur.end==null){
      if(!show)stop();
      else if(sky.scene!==scene&&!cur.lowering)play('sky',0,cur.user);
    }
    sky.scene=scene;
    sky.type=window.SakuraSeasons?.scenes[scene]?.[2]||'petals';
    sky.effects=show;
    sky.wind=clamp(wind/35);
  }
  const studios={},targets=[];
  // A book is already close to the desk. The pot needs a steadier lift,
  // while the little console can be picked up almost in one gesture.
  // [hands start, settled, eyes, head, time to put away]
  const timing={cat:[.17,1.44,.48,.93,1.63],brew:[.11,1.46,.52,.99,1.69],
    sip:[.24,1.46,.63,1.16,1.66],read:[.16,1.37,.56,1.08,1.59],
    offer:[.22,1.45,.61,1.12,1.73],game:[.13,1.24,.4,.88,1.53],butterfly:[0,.83,.61,1.13,.85]};
  const wash=S.tex(128,128,(c,w,h)=>{
    const g=c.createRadialGradient(64,64,10,64,64,64);
    g.addColorStop(0,'#54173357');g.addColorStop(.54,'#6f16363c');g.addColorStop(1,'#68153100');c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  const shade=S.mesh(table,'Soft contact',new T.PlaneGeometry(1,1),S.flat(0xffffff,{map:wash,transparent:true,depthWrite:false}));
  shade.visible=false;
  const shadows={cat:[746,921,623,717],brew:[633,918,870,539],read:[566,962,645,387],offer:[655,889,669,670],game:[729,919,538,358],butterfly:[0,0,0,0],sip:[698,779,412,336]};
  for(const [id,entry] of Object.entries(additions)){
    timing[id]=entry.timing;
    shadows[id]=entry.shadow||[0,0,0,0];
  }
  let now=0,previous=0,lastTick=0,cur=null,follow=null,hands=null,visibleZone='',hoverStart=0;
  let listener=()=>{};
  let width=0,height=0;
  function reproject(){
    const {camera:c}=S,nextWidth=c.right-c.left,nextHeight=c.top-c.bottom;
    if(width&&height)for(const mark of targets){
      mark.u=.5+(mark.u-.5)*width/nextWidth;mark.v*=height/nextHeight;
      mark.rx*=width/nextWidth;mark.ry*=height/nextHeight;
    }
    width=nextWidth;height=nextHeight;
  }
  function configure(notify){listener=notify}
  function open(id,index=0,user=true){
    hands??=makeHands(S);
    if(!studios[id]){
      const parent=joint(table,id);
      studios[id]={parent,view:builders[id](S,parent,hands,id)};
    }
    const {parent,view}=studios[id];
    parent.visible=true;
    cur={id,index,user,parent,view,t:0,dt:0,w:0,start:now,length:lengths[id],end:null,
      active:'',over:0,state:{},emit:(type,extra)=>listener(type,{id,...extra})};
    cur.inflection=Math.sin(now*1.927);
    cur.view.enter?.(cur);
    // Keep a pending desk or window out of the frontal scene until
    // its alternate shoulder rig can place both hands and props.
    if(cur.state.facing)parent.visible=false;
    listener('start',{id,index,user});
  }
  function finish(){
    if(!cur)return;
    const {id,index}=cur;
    cur.view.leave?.(cur);
    cur.parent.visible=false;hands.hide();views.reset();cur=null;shade.visible=false;
    listener('end',{id,index});
    if(follow){const q=follow;follow=null;open(...q)}
  }
  function stop(fast=false){
    follow=null;
    if(!cur)return;
    if(fast)finish();
    else if(cur.end==null)cur.end=now;
  }
  function play(id,index=0,user=true){
    if(!list.includes(id))return false;
    if(cur){stop();follow=[id,index,user]}
    else open(id,index,user);
    return true;
  }
  function plan(t,s){
    previous=now;now=t;
    S.response={};
    if(!cur)return views.plan(null,s,{});
    if(cur.state.facing&&cur.end===null){
      if(views.failed){finish();return views.plan(null,s,{})}
      if(views.pending){cur.start=now;cur.t=0;return views.plan(null,s,{})}
    }
    if(now<previous)cur.start+=now-previous;
    cur.t=now-cur.start;
    if(cur.t>=cur.length||(cur.end!==null&&now-cur.end>=.46)){
      finish();if(!cur)return views.plan(null,s,{});
    }
    const a=cur;
    a.dt=clamp(now-previous,0,.075);
    // The eyes find the object before it comes up. Ease into the pose,
    // and let the gaze linger until after the wrists have lowered.
    const release=a.end===null?1:1-smooth(a.end,a.end+.46,now);
    const [start,settle,fix,tilt,lower]=timing[a.id];
    const lowerAt=a.length-lower;
    // Extending the duration after lowering starts would restore a full grip
    // in one frame. Late taps can still acknowledge the visitor.
    a.lowering=a.end!==null||a.t>=lowerAt;
    const held=windowed(a.t,start,settle,lowerAt,a.length-.27)*release;
    const gaze=windowed(a.t,0,fix,a.length-.82,a.length)*release;
    const body=windowed(a.t,.09,tilt,a.length-1.12,a.length)*release;
    a.w=held;
    a.active=visibleZone;a.over=now-hoverStart;
    const side=a.id==='read'?-1:a.id==='offer'?-1:1;
    const drop=additions[a.id]?0:a.id==='read'||a.id==='game'?517:a.id==='brew'||a.id==='butterfly'?0:795;
    a.parent.position.y=-drop*(1-held);
    a.parent.position.x=drop?side*(1-held)*(71+43*held):0;
    a.parent.position.z=drop?-126*(1-held):0;
    const act=a.view.pose(a,s);
    for(const p in act)act[p]*=/^(look|down|gazeX|gazeY|focus|narrow)$/.test(p)?gaze:body;
    act.weight=gaze;
    act.observing=additions[a.id]?gaze:0;
    return views.plan(a,s,act);
  }
  // Reproject the actual contacts in the current pose. The same list handles hover,
  // mouse, tablet and touch. Tiny details get a little additional hit area.
  function mark(name,obj,x,y,z,rx,ry=rx){
    const [u,v]=point(obj,x,y,z);
    targets.push({name,u,v,rx:rx*.002*S.camera.zoom/(S.camera.right-S.camera.left),ry:ry*.002*S.camera.zoom/(S.camera.top-S.camera.bottom)});
  }
  function place(t,act){
    targets.length=0;reproject();views.pose();
    if(cur&&(!cur.state.facing||(!views.pending&&!views.failed))){
      cur.view.place(cur,mark);
      if(views.alt)views.alt.hands=[hands.left.mount,hands.right.mount].filter(o=>o.visible);
      const [sx,sy,sw,sh]=shadows[cur.id];
      shade.scale.set(sw,sh,1);shade.visible=sw>0&&cur.w>.02;
      shade.material.opacity=cur.w*(cur.id==='sip'?.76:.87);
      S.set(shade,sx+cur.parent.position.x,sy-cur.parent.position.y,342);
      if(cur.w<.43||cur.state.facing&&views.chosen<0)targets.length=0;
    }
    if(views.mark(mark)){lastTick=t;return}
    const look=window.SakuraWardrobe?.library?.[readOutfit()];
    const pin=look?.pin||[810,207],gem=look?.gem||[742,754];
    mark('pin',head,...pin,skull(...pin),89,74);
    mark('eye-l',head,580,360,skull(580,360),66,37);
    mark('eye-r',head,746,324,skull(746,324),64,37);
    mark('ribbon-l',head,432,474,82,112,96);mark('ribbon-r',head,904,428,78,110,96);
    mark('cheek-l',head,581,425,210,83,57);mark('cheek-r',head,761,390,209,76,51);
    mark('face',head,675,381,236,191,157);mark('crown',head,603,167,176,272,168);
    mark('gem',frame,gem[0],gem[1],coatZ(gem[0],gem[1]),76,84);
    if(look?.clasp){const [x,y]=look.clasp;mark('clasp',frame,x,y,coatZ(x,y),85,78)}
    mark('hair-l',head,226,833,-60,194,407);mark('hair-r',head,1091,811,-60,153,401);
    mark('coat',frame,710,916,180,355,391);
    lastTick=t;
  }
  function pick(u,v){
    return targets.find(o=>Math.pow((u-o.u)/o.rx,2)+Math.pow((v-o.v)/o.ry,2)<=1)?.name||'air';
  }
  function hover(zone){
    if(zone!==visibleZone){visibleZone=zone;hoverStart=now}
  }
  // Pick once on pointer down. A single drag stays attached to this prop
  // even if it moves under the hand, and cannot carry into a new scene.
  function grab(zone){
    const a=cur;
    if(!a||a.w<.62||a.lowering||!a.view.grab)return null;
    const gesture=a.view.grab(a,zone);
    if(!gesture)return null;
    return (dx,dy,end)=>{
      if(cur!==a||a.lowering||a.end!=null)return;
      const height=(S.camera.top-S.camera.bottom)*500;
      a.length=Math.max(a.length,a.t+3.97);
      gesture(dx*height,dy*height,end);
    };
  }
  function tap(zone){
    if(!cur||cur.end!==null)return false;
    return !!cur.view.tap?.(cur,zone);
  }
  return {views,play,stop,plan,place,reproject,pick,hover,tap,grab,configure,list,targets,surroundings,
    get response(){return S.response},get keepsake(){return S.keepsake},
    get current(){return cur?.id||''},get paper(){return cur?.id==='offer'?cur.index:-1},
    get spread(){return cur?.id==='read'?cur.index:-1},
    get time(){return cur?.t??0},get view(){return cur?.view},
    get fingers(){return hands?[hands.left.guide(),hands.right.guide()]:[]}};
};
