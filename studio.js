// The character, her hands and the things she touches all use the same local coordinates.
// Positive X points to the right, height in the drawing grows down, Z faces the visitor.
window.makeStudio=({T,scene,group,root,head,frame,canvas,camera,skull,coatZ,dressArm,renderer,readOutfit})=>{
  const {PI,sin,cos,sqrt,abs,exp,pow,min,max}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v));
  const smooth=(a,b,t)=>{const v=clamp((t-a)/(b-a));return v*v*(3-2*v)};
  const windowed=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
  const mix=(a,b,f)=>a+(b-a)*f;
  const blink=(t,at,span=1)=>windowed((t-at)/span,-.104,-.014,.021,.171);
  // [arrival, position, travel time] along a line of print or a playing
  // field. The gaps between arrivals are still fixations, not drift.
  function track(t,keys){
    let v=keys[0][1];
    for(let i=1;i<keys.length;i++){
      const [stop,value,travel=.125]=keys[i];
      if(t<stop)return mix(v,value,smooth(stop-travel,stop,t));
      v=value;
    }
    return v;
  }
  const P=(x=0,y=0,z=0)=>new T.Vector3(x,-y,z);
  const coord=v=>[v.x,-v.y,v.z];
  const set=(item,x,y,z)=>{item.position.set(x,-y,z);return item};
  const joint=(parent,name,x=0,y=0,z=0)=>group(parent,name,x,-y,z);
  const rig=joint(scene,'Still life');
  rig.scale.setScalar(.002);
  const table=joint(rig,'Desk coordinates',-650,-645);
  const local=(item,x=0,y=0,z=0,tgt=table)=>coord(tgt.worldToLocal(item.localToWorld(P(x,y,z))));
  const rotate=(obj,x,y,z)=>{obj.rotation.set(x,y,z,'ZYX');return obj};
  const mat=(color,roughness=.62,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
  const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts});
  const key=new T.DirectionalLight(0xfff3e3,1.95);key.position.set(-5,7,5);
  const bounce=new T.DirectionalLight(0xffd4cc,.64);bounce.position.set(6,2,4);
  const sun=new T.DirectionalLight(0xffdfb3,1.7);sun.position.set(-4,6,-4);
  scene.add(new T.HemisphereLight(0xfffaf5,0xffd9d6,1.54),key,bounce,sun);
  const gold=mat(0xeeb875,.27,.56),ivory=mat(0xfff6e9,.32,.045),walnut=mat(0x673832,.48);
  const porcelain=mat(0xfce6e1,.28,.03), pearl=mat(0xfff9f3,.17,.12);
  function tex(w,h,paint){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    paint(el.getContext('2d'),w,h);
    const tx=new T.CanvasTexture(el);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx;
  }
  function mesh(p,name,geo,material,x=0,y=0,z=0){
    const o=new T.Mesh(geo,material);o.name=name;p.add(o);return set(o,x,y,z);
  }
  const unitBall=new T.SphereGeometry(1,28,16);
  function ball(p,name,x,y,z,w,h,d,material){
    const o=mesh(p,name,unitBall,material,x,y,z);o.scale.set(w,h,d);return o;
  }
  function roundBox(p,name,x,y,z,w,h,d,r,material){
    r=min(r,w*.49,h*.49);
    const bevel=min(2.3,r*.42,d*.22),b=w*.5-bevel,l=h*.5-bevel;
    const shape=new T.Shape();
    shape.moveTo(-b+r,l);shape.lineTo(b-r,l);shape.quadraticCurveTo(b,l,b,l-r);
    shape.lineTo(b,-l+r);shape.quadraticCurveTo(b,-l,b-r,-l);
    shape.lineTo(-b+r,-l);shape.quadraticCurveTo(-b,-l,-b,-l+r);
    shape.lineTo(-b,l-r);shape.quadraticCurveTo(-b,l,-b+r,l);
    const geo=new T.ExtrudeGeometry(shape,{depth:d-2*bevel,curveSegments:8,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3});
    geo.translate(0,0,-d*.5+bevel);return mesh(p,name,geo,material,x,y,z);
  }
  const ring=(p,name,x,y,z,r,w,material)=>rotate(mesh(p,name,new T.TorusGeometry(r,w,9,64),material,x,y,z),PI/2,0,0);
  const lathe=(p,name,curve,material,n=72)=>mesh(p,name,new T.LatheGeometry(curve.map(([x,y])=>new T.Vector2(x,-y)),n),material);
  const pipe=(p,name,path,r,material,n=42,k=10)=>mesh(p,name,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(pt=>P(...pt))),n,r,k,false),material);
  function join(obj,a,b){
    const A=P(...a),B=P(...b),delta=A.clone().sub(B);
    obj.position.copy(A.add(B).multiplyScalar(.5));obj.scale.y=delta.length();
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    return obj;
  }
  function surface(p,name,m,n,fn,mat,opt={}){
    const v=[],uv=[],index=[],cols=[];
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const [x,y,z,a=i/m,b=j/n,r,g,h]=fn(i/m,j/n,i,j);
      v.push(x,-y,z);uv.push(a,1-b);if(r!=null)cols.push(r,g,h);
      if(i<m&&j<n){
        const a=j*(m+1)+i,b=a+m+1;
        if(opt.flip)index.push(a,a+1,b,b,a+1,b+1);else index.push(a,b,a+1,b,b+1,a+1);
      }
    }
    const geo=new T.BufferGeometry();geo.setIndex(index);
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(cols.length)geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    geo.computeVertexNormals();
    return mesh(p,name,geo,mat);
  }
  // Place screen-space targets on joints rather than on the rectangular DOM overlay.
  const point=(obj,x=0,y=0,z=0)=>{
    camera.updateMatrixWorld();
    const p=obj.localToWorld(P(x,y,z)).project(camera);
    return [(p.x*.5+.5),(.5-p.y*.5)];
  };
  // Smooth occlusion directly under the fingers, sampled on the receiving
  // surface. The depth test limits the shadow to objects close to a fingertip.
  const joints={value:Array.from({length:10},()=>P(-1000,-1000,-1000))};
  function contact(side,palm,tips){
    const i=side===-1?0:5;
    joints.value[i].set(...palm);
    for(let j=0;j<4;j++)joints.value[i+1+j].set(...tips[j]);
  }
  // Occlusion stretches from the point of the elbow to the wrist.
  // Project onto the desk in world space, so shadows stay in contact
  // as the visitor moves the camera. The pen casts a narrower trace.
  const bearings={value:Array.from({length:6},()=>new T.Vector4(-3000,-3000,-3000,1))};
  function bearing(pair,a,b,r,h){
    bearings.value[pair*2].set(a.x,-a.y,a.z,r);
    bearings.value[pair*2+1].set(b.x,-b.y,b.z,h);
  }
  const cast=`
        for(int k=0;k<3;k++) {
          vec4 a=bearings[k*2], b=bearings[k*2+1];
          vec2 axis=b.xz-a.xz;
          vec2 d=bench.xz-a.xz;
          float t=clamp(dot(d,axis)/max(dot(axis,axis),1.),0.,1.);
          float width=mix(a.w,b.w,t);
          float away=max(bench.y-mix(a.y,b.y,t)-width,0.);
          float alpha=1.-smoothstep(2.,k==2?88.:145.,away);
          vec2 diff=d-axis*t-vec2(1.,-1.)*(1.+.086*away);
          float radius=width+.18*away;
          float dd=dot(diff,diff)/(radius*radius);
          softShadow=max(softShadow,(k==2?.37:.31)*alpha*exp(-dd*.83));
        }`;
  function receiver(material,horizontal=false){
    const prev=material.onBeforeCompile.bind(material);
    const shaderName=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>shaderName+(horizontal?'paper receiver':'upright receiver');
    material.onBeforeCompile=s=>{
      prev(s);
      s.uniforms.pressure=joints;
      if(horizontal)s.uniforms.bearings=bearings;
      s.vertexShader='varying vec3 bench;\n'+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        vec3 p=(modelMatrix*vec4(transformed,1.)).xyz*500.;
        bench=vec3(650.+p.x,645.-p.y,p.z);`);
      s.fragmentShader=(horizontal?'uniform vec4 bearings[6];':'')+'varying vec3 bench;uniform vec3 pressure[10];\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float softShadow=0.;
        for(int j=0;j<10;j++){
          vec3 d=bench-pressure[j];
          ${horizontal?'d=vec3(d.x,d.z,-d.y);':''}
          bool palm=(j==0||j==5);
          float w=palm?60.:14.;
          float spread=clamp(-d.z*.13,-2.,12.);
          vec2 dir=vec2(3.5,6.)+.09*vec2(1.,1.)*max(0.,-d.z);
          vec2 uv=(d.xy-dir)/(w+spread);
          float falloff=(1.-smoothstep(14.,palm?184.:107.,-d.z))*(1.-smoothstep(1.,26.,d.z));
          softShadow=max(softShadow,(palm?.37:.42)*falloff*exp(-dot(uv,uv)*.68));
        }
        ${horizontal?cast:''}
        outgoingLight*=1.-vec3(.59,.91,1.)*softShadow;
        #include <opaque_fragment>
      `);
    };
    return material;
  }
  const kit={T,scene,group,root,head,frame,canvas,camera,skull,coatZ,dressArm,renderer,readOutfit,
    clamp,smooth,windowed,mix,blink,track,receiver,contact,bearing,P,coord,set,joint,table,local,rotate,mat,flat,gold,ivory,walnut,porcelain,pearl,tex,
    mesh,ball,roundBox,ring,lathe,pipe,join,surface,point};
  return kit;
};
