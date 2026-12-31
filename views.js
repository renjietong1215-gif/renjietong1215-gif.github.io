// One continuous, forward-facing figure. The lens moves slightly above
// the desk or towards the hand, without changing heads or clothes.
window.makeRoomViews=S=>{
  'use strict';
  const {P,scene,camera,renderer,clamp,smooth}=S;
  const {sin,cos,abs}=Math;
  let focus;
  const pivot=P(),ray=P();
  const poses={
    // eye-level azimuth, elevation, centre of the arc in desk space
    brew:[.085,.097,282],sip:[-.084,.023,195],cat:[.059,.048,236],game:[-.054,.038,286],
    offer:[.031,-.018,482],read:[.072,.026,332],wave:[-.057,.015,251],curtain:[.078,.031,301],
    flower:[-.075,.054,225],ribbon:[-.034,.016,180],bubbles:[.049,.023,210],
    nap:[-.057,.117,290],chime:[-.075,.022,188],fan:[.077,.053,226],
    orrery:[.056,.102,310],sky:[-.023,.031,266],write:[.029,.222,276]
  };
  function plan(a,s,act){
    const w=a?.w||0,desk=a?.id==='write'?smooth(.41,.99,w):0;
    const [x,y,z]=poses[a?.id]||[0,0,190];
    const side=clamp(-.114*clamp(s.turn||0,-.56,.56)/.56+(s.orbit||0),-.183,.183);
    const up=clamp(.127*clamp(s.elevation||0,-1,1)+(s.vantage||0),-.13,.151);
    const az=clamp(x*w+side,-.172,.172);
    const bow=smooth(.205,.393,(act.lean||0)+(act.neck||0));
    const pitch=1-.59*bow*(1-desk)-.41*desk;
    const el=clamp(y*(a?.id==='write'?desk:w)+up*(up>0?pitch:1),-.115,.175-.087*bow+desk*(.153+.087*bow));
    const wing=a?.id==='butterfly'?smooth(0,1,w):0;
    const nap=a?.id==='nap'?smooth(.52,.999,w):0;
    const height=181*desk-113*wing+86*nap;
    pivot.set(0,-height*.002,(190+(z-190)*w)*.002);
    ray.set(sin(az)*cos(el),sin(el),cos(az)*cos(el));
    const zoom=1-.147*desk-.109*wing-.061*nap-.026*smooth(.094,.173,abs(az))-.016*smooth(.062,.169,abs(el));
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    camera.position.copy(pivot).addScaledVector(ray,10);
    camera.lookAt(pivot);camera.updateMatrixWorld();
    focus={az,el,height};
    return act;
  }
  return {plan,render:()=>renderer.render(scene,camera),get angle(){return focus},chosen:-1};
};
