// Transient world effects use bounded pools independent of the simulation's RNG.
function makeEffects(world){
 const T=THREE,root=new T.Group(),axis=new T.Vector3(0,0,1),tmp=new T.Object3D(),dir=new T.Vector3(),n=new T.Vector3();
 world.add(root);let seed=81;
 function rnd(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 function instances(geometry,material,max){
  const mesh=new T.InstancedMesh(geometry,material,max);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.count=0;root.add(mesh);
  return mesh
 }
 const spark=instances(new T.BoxGeometry(),new T.MeshBasicMaterial({toneMapped:false}),110);
 const streak=instances(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffcb73,blending:T.AdditiveBlending,transparent:true,opacity:.74,depthWrite:false}),24);
 const marks=instances(new T.CircleGeometry(1,9),new T.MeshBasicMaterial({color:0x322821,transparent:true,opacity:.78,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),84);
 const newItem=()=>({p:new T.Vector3(),v:new T.Vector3(),t:0,c:new T.Color()});
 const debris=Array.from({length:110},newItem),traces=Array.from({length:24},newItem);
 let next=0,trace=0,mark=0,dustSlot=0;
 // Nearby third-person casings reuse the same instanced pass as chips.
 // Their motion never consumes simulation RNG or adds audio voices.
 const groundTint=[0xbeb7a2,0xcc956c,0x7baaca,0xbaa486,0xe1eff7,0xe4cda6,0xb89c74,0xedcc97];
 function expel(origin,yaw,type){
  const a=debris[next++%debris.length],sn=Math.sin(yaw),cs=Math.cos(yaw);
  const e=1.06+rnd()*.89;
  a.p.copy(origin);a.v.set(e*cs-.4*sn,.93+rnd()*.57,e*sn+.4*cs);
  a.t=a.max=1.24+rnd()*.28;a.shell=true;a.spin=rnd()*6.28;a.bumps=0;
  a.w=type===3?.021:.013;a.h=type===1?.028:type===3?.065:.047;
  a.c.setHex(type===3?0xb83718:0xf6ba58)
 }
 function scuff(x,y,z,vx,vz,energy){
  const region=world.userData.climate;
  if(region===2||!energy)return;
  const a=puffs[dustSlot++%puffs.length];
  a.p.set(x,y+.055,z);a.v.set(-vx*.072,.24*energy,-vz*.072);
  a.t=a.max=.23+energy*.18;a.spin=rnd()*6.28;a.strength=.27*energy;
  a.o.material.color.setHex(groundTint[region]||0xbeb7a2)
 }
 function shot(from,to,body,player){
  dir.subVectors(to,from);const length=dir.length();
  if(length<.01)return;dir.multiplyScalar(1/length);
  if(!player&&length>.45){
   const b=traces[trace++%traces.length];b.t=b.max=.066+Math.min(.027,length*.0007);
   b.p.copy(from);b.v.copy(dir);b.l=length
  }
  if(Math.abs(to.x)>39||Math.abs(to.z)>39||to.y>25||to.y<-.1)return;
  n.set(0,0,0);
  if(!body){
   if(to.y<.055)n.y=1;
   else for(const b of world.userData.arenaBlocks||[]){
    const dx=to.x-b.x,dz=to.z-b.z,X=Math.abs(dx)-b.w*.5,Z=Math.abs(dz)-b.d*.5,Y=to.y-b.h;
    if(X>.06||Y>.06||Z>.06||Math.max(X,Y,Z)<-.08)continue;
    if(Y>X&&Y>Z)n.y=1;else if(X>Z)n.x=Math.sign(dx);else n.z=Math.sign(dz);
    break
   }
   if(!n.lengthSq())return;
   const s=.035+rnd()*.018;
   // A compact plume expands away from the contact plane before it settles.
   const a=puffs[dustSlot++%puffs.length];a.p.copy(to).addScaledVector(n,.066);
   a.v.copy(n).multiplyScalar(.66+rnd()*.65);a.v.y+=.42;
   a.strength=.59;a.t=a.max=.26+rnd()*.31;a.spin=rnd()*6.28;
   a.o.material.color.setHex(groundTint[world.userData.climate]||0xbeb7a2);
   tmp.position.copy(to).addScaledVector(n,.017);tmp.quaternion.setFromUnitVectors(axis,n);
   tmp.scale.set(s,s*.93,1);tmp.updateMatrix();marks.setMatrixAt(mark++%84,tmp.matrix);
   marks.count=Math.min(mark,84);marks.instanceMatrix.needsUpdate=true
  }else n.copy(dir).negate();
  for(let i=0;i<(body?5:8);i++){
   const a=debris[next++%debris.length],glow=!body&&i<(n.y>.9?0:world.userData.climate===6?0:world.userData.climate===4||world.userData.climate===7?4:2);
   a.shell=false;a.t=a.max=.1+rnd()*(glow?.16:.38);a.p.copy(to).addScaledVector(n,.042);
   a.v.set(rnd()*3-1.5,rnd()*3-.52,rnd()*3-1.5).addScaledVector(n,.6+rnd()*1.8);
   if(glow)a.v.multiplyScalar(1.75);
   a.w=glow?.016:.025+rnd()*.036;a.h=glow?.095:rnd()*.035+.029;
   a.c.setHex(glow?(i%2?0xffaf45:0xfff2b6):body?0x5b453b:world.userData.climate===4?0xd8e3e9:0xb69a79)
  }
 }
 function batch(items,pool,dt,light){
  let count=0;
  for(const a of items){
   if(a.t<=0)continue;
   a.t=Math.max(0,a.t-dt);let f=a.t/a.max;
   if(light){
    const head=a.l*(1-f*.95),tail=Math.max(0,head-Math.min(6,a.l*.35));
    tmp.position.copy(a.p).addScaledVector(a.v,(head+tail)*.5);
    tmp.scale.set(.012,.012,head-tail);tmp.quaternion.setFromUnitVectors(axis,a.v)
   }else if(a.shell){
    a.p.addScaledVector(a.v,dt);a.v.y-=9.81*dt;
    if(a.p.y<.009){
      a.p.y=.009;
      if(++a.bumps>2)a.v.set(0,0,0);
      else{a.v.y*=-.31;a.v.x*=.64;a.v.z*=.64}
    }
    const phase=a.spin+27*a.t;
    tmp.position.copy(a.p);
    tmp.rotation.set(a.bumps>1?0:phase,a.bumps>1?a.spin:phase*.66,0);
    const decay=Math.min(1,f*4);
    tmp.scale.set(a.w*decay,a.w*decay,a.h*decay);pool.setColorAt(count,a.c)
   }else{
    a.p.addScaledVector(a.v,dt);a.v.y-=11*dt;if(a.p.y<.008){a.t=0;continue}
    tmp.position.copy(a.p);dir.copy(a.v).normalize();tmp.quaternion.setFromUnitVectors(axis,dir);
    tmp.scale.set(a.w*f,a.w*f,a.h*f);pool.setColorAt(count,a.c)
   }
   tmp.updateMatrix();pool.setMatrixAt(count++,tmp.matrix)
  }
  pool.count=count;
  if(count){pool.instanceMatrix.needsUpdate=true;if(pool.instanceColor)pool.instanceColor.needsUpdate=true}
 }
 const tin=new T.Group();root.add(tin);
 function part(r,h,y,c){
  let o=new T.Mesh(new T.CylinderGeometry(r,r,h,10),new T.MeshLambertMaterial({color:c}));
  o.position.y=y;tin.add(o)
 }
 part(.066,.195,0,0x314036);part(.067,.057,.013,0xffc94c);part(.04,.04,.116,0x212e30);
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const ctx=cv.getContext('2d');
 for(let i=0;i<92;i++){
  let a=rnd()*6.283,r=34*Math.sqrt(rnd()),x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,size=29+rnd()*13-r*.3;
  let g=ctx.createRadialGradient(x,y,1,x,y,size);
  g.addColorStop(0,'rgba(255,255,255,.47)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=g;ctx.fillRect(x-size,y-size,2*size,2*size)
 }
 // The shader projects particle centres in view space so each quad follows the camera independently.
 const data=ctx.getImageData(0,0,128,128);
 for(let step=32;step>=2;step/=2){
  const dim=128/step+1,field=Array.from({length:dim*dim},rnd);
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const k=Math.floor(i/step)+Math.floor(j/step)*dim,f=i%step/step,g=j%step/step,
    v=(field[k]*(1-f)+field[k+1]*f)*(1-g)+(field[k+dim]*(1-f)+field[k+dim+1]*f)*g;
   let n=(j*128+i)*4;
   data.data[n]=data.data[n+1]=data.data[n+2]=data.data[n]*(.91+(v-.5)*.36);
   data.data[n+3]*=1+(v-.5)*.29
  }
 }
 ctx.putImageData(data,0,0);
 const texture=new T.CanvasTexture(cv);
 const puffs=Array.from({length:9},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,opacity:0}));
  o.visible=false;root.add(o);return {...newItem(),o}
 });
 const cloud=instances(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
  uniforms:{puff:{value:texture},alpha:{value:0}},transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 st; varying float lightness;
   void main(){
    st=uv;
    vec4 centre=modelViewMatrix*instanceMatrix[3];
    lightness=.50+.17*instanceMatrix[3].y;
    centre.xy+=(instanceMatrix*vec4(position,0.)).xy;
    gl_Position=projectionMatrix*centre;
   }`,
  fragmentShader:`
   varying vec2 st;varying float lightness;
   uniform sampler2D puff;uniform float alpha;
   void main(){
    vec4 tex=texture2D(puff,st);
    gl_FragColor=vec4(vec3(.51,.54,.56)*(.38+lightness*tex.r),tex.a*alpha);
    #include <colorspace_fragment>
   }`
 }),16);
 cloud.count=16;
 function fog(q){
  tin.visible=!!q;cloud.visible=!!q&&q.r>.025;
  if(!q)return;
  tin.position.set(q.x,Math.max(q.y,.081),q.z);tin.rotation.set(q.start?1.57:q.t*12,.4,0);
  if(!cloud.visible)return;
  const t=q.t-q.start,r=q.r;cloud.position.set(q.x,Math.max(.1,q.y),q.z);
  for(let i=0;i<cloud.count;i++){
   const a=i*2.4+t*.14,k=i<5?.17:.56;
   tmp.position.set(Math.sin(a)*k*r,(.18+.46*((i*7)%16)/16+.052*Math.sin(i+t))*r,Math.cos(a)*k*r);
   tmp.scale.setScalar(r*((i<5?1.55:1.21)+.06*Math.sin(t*2+i)));
   tmp.rotation.set(0,0,i*1.23+t*(i%2?.23:-.17));
   tmp.updateMatrix();cloud.setMatrixAt(i,tmp.matrix)
  }
  cloud.material.uniforms.alpha.value=Math.min(1,r*.71)*.76;
  cloud.instanceMatrix.needsUpdate=true
 }
 const pulse=new T.Mesh(new T.RingGeometry(.987,1,80),new T.MeshBasicMaterial({color:0x7affe4,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 pulse.rotation.x=-Math.PI/2;root.add(pulse);let time=0;
 function scan(pos){pulse.position.copy(pos);pulse.position.y-=.24;time=.93;pulse.visible=true}
 function update(dt){
  for(const a of puffs){
   if(a.t<=0)continue;
   a.t=Math.max(0,a.t-dt);const f=a.t/a.max,o=a.o;
   o.visible=a.t>0;if(!o.visible)continue;
   a.p.addScaledVector(a.v,dt);a.v.multiplyScalar(Math.exp(-dt*5));a.p.y+=.16*dt;
   o.position.copy(a.p);o.scale.setScalar(.075+.91*(1-f*f));o.material.rotation=a.spin+f*.86;o.material.opacity=a.strength*f*f
  }
  batch(debris,spark,dt,false);batch(traces,streak,dt,true);
  if(time>0){time=Math.max(0,time-dt);pulse.scale.setScalar(.5+(1-time/.93)*17);pulse.material.opacity=time*.55;pulse.visible=time>0}
 }
 function reset(){
  for(const a of debris)a.t=0;for(const a of traces)a.t=0;
  for(const a of puffs){a.o.visible=false;a.t=0}dustSlot=0;
  time=next=mark=trace=spark.count=streak.count=marks.count=0;pulse.visible=false;fog(null)
 }
 function dispose(){
  root.removeFromParent();texture.dispose();root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh)o.geometry.dispose();o.material?.dispose()})
 }
 reset();return {reset,update,scan,shot,expel,scuff,fog,dispose}
}
