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
 // Tapered fragments with baked facet shading. Their long axis follows
 // velocity and the same mesh doubles as a spinning casing.
 const chip=new T.CylinderGeometry(.28,.52,1,5).rotateX(Math.PI/2);
 const tones=[],normals=chip.attributes.normal;
 for(let i=0;i<normals.count;i++){
  const v=.63+.24*normals.getY(i)-.17*normals.getX(i)+.17*normals.getZ(i);
  tones.push(v,v,v)
 }
 chip.setAttribute('color',new T.Float32BufferAttribute(tones,3));
 const spark=instances(chip,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),110);
 const streak=instances(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xffcb73,blending:T.AdditiveBlending,transparent:true,opacity:.74,depthWrite:false}),24);
 // One mipmapped decal for the entire pool. A fractured outer ring
 // blends with the wall, leaving a much smaller, recessed dark core.
 const cut=document.createElement('canvas');cut.width=cut.height=128;
 const ink=cut.getContext('2d');
 ink.translate(64,64);
 const stain=ink.createRadialGradient(0,0,5,0,0,62);
 stain.addColorStop(0,'#120f0dff');stain.addColorStop(.44,'#241c16a5');stain.addColorStop(1,'#1e191300');
 ink.fillStyle=stain;ink.fillRect(-64,-64,128,128);
 for(let i=0;i<45;i++){
  const a=i*2.4,r=12+rnd()*15,h=4+rnd()**3*26;
  ink.save();ink.rotate(a);ink.translate(0,r);
  ink.fillStyle=Math.cos(a)>0?'#eadabea6':'#6a625795';
  ink.beginPath();ink.moveTo(-5,0);ink.lineTo(rnd()*6,h);ink.lineTo(5,4);ink.fill();
  if(i%5===0){
   ink.strokeStyle='#21180fb0';ink.lineWidth=1.2;
   ink.beginPath();ink.moveTo(0,0);ink.lineTo(-4,12);ink.lineTo(1,16);ink.lineTo(-6,28);ink.stroke()
  }
  ink.restore()
 }
 ink.fillStyle='#110e0c';ink.beginPath();
 for(let i=0;i<21;i++){
  const a=i*.3,r=11+rnd()*7;ink.lineTo(Math.sin(a)*r,Math.cos(a)*r)
 }
 ink.fill();
 const hole=new T.CanvasTexture(cut);hole.colorSpace=T.SRGBColorSpace;
 const marks=instances(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:hole,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),84);
 const tangent=new T.Vector3(),shade=new T.Color();
 const newItem=()=>({p:new T.Vector3(),v:new T.Vector3(),t:0,c:new T.Color()});
 const debris=Array.from({length:110},newItem),traces=Array.from({length:24},newItem);
 let next=0,trace=0,mark=0,dustSlot=0;
 // Nearby third-person casings reuse the same instanced pass as chips.
 // Their motion never consumes simulation RNG or adds audio voices.
 // Stagger the moving bolt and ejection. Sample the current socket at
 // release, so the casing stays with the action while the shooter turns.
 const actions=Array.from({length:12},()=>({ttl:0,mount:null}));
 let bolt=0;
 function discharge(muzzle,yaw,type){
  const slot=actions[bolt++%actions.length];
  slot.ttl=type===3?.25:type===2?.034:type===1?.014:.023;
  slot.mount=muzzle.parent;slot.yaw=yaw;slot.type=type;
  const a=puffs[dustSlot++%puffs.length];
  muzzle.getWorldPosition(a.p);muzzle.getWorldDirection(a.v);
  a.p.addScaledVector(a.v,.053);
  a.v.multiplyScalar(type===3?2.9:2.1);
  a.v.y+=.29;a.v.x+=rnd()*.22-.11;
  a.strength=type===3?.32:type===1?.15:.215;a.spin=rnd()*6.28;
  a.t=a.max=type===3?.36:.23+rnd()*.05;
  a.c.setHex(world.userData.climate===2?0xa2b6cf:0xcac5b8);
  a.bore=true
 }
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
  const a=puffs[dustSlot++%puffs.length];a.bore=false;
  a.p.set(x,y+.055,z);a.v.set(-vx*.072,.24*energy,-vz*.072);
  a.t=a.max=.23+energy*.18;a.spin=rnd()*6.28;a.strength=.27*energy;
  a.c.setHex(groundTint[region]||0xbeb7a2)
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
   const s=.049+rnd()*.02;
   tangent.copy(dir).addScaledVector(n,-dir.dot(n));
   // A compact plume expands away from the contact plane before it settles.
   const a=puffs[dustSlot++%puffs.length];a.bore=false;a.p.copy(to).addScaledVector(n,.066);
   a.v.copy(n).multiplyScalar(.66+rnd()*.65).addScaledVector(tangent,1.2);a.v.y+=.42;
   a.strength=.59;a.t=a.max=.26+rnd()*.31;a.spin=rnd()*6.28;
   a.c.setHex(groundTint[world.userData.climate]||0xbeb7a2);
   tmp.position.copy(to).addScaledVector(n,.006);tmp.quaternion.setFromUnitVectors(axis,n);
   const angle=tangent.lengthSq();
   tangent.applyQuaternion(tmp.quaternion.invert());tmp.quaternion.invert();
   tmp.rotateZ(angle>.16?Math.atan2(tangent.y,tangent.x):rnd()*6.28);
   tmp.scale.set(s*(1+.65*angle),s*.92,1);tmp.updateMatrix();marks.setMatrixAt(mark++%84,tmp.matrix);
   marks.count=Math.min(mark,84);marks.instanceMatrix.needsUpdate=true
  }else {n.copy(dir).negate();tangent.set(0,0,0)}
  for(let i=0;i<(body?5:8);i++){
   const a=debris[next++%debris.length],glow=!body&&i<(n.y>.9?0:world.userData.climate===6?0:world.userData.climate===4||world.userData.climate===7?4:2);
   a.shell=false;a.t=a.max=.1+rnd()*(glow?.16:.38);a.p.copy(to).addScaledVector(n,.042);
   a.v.set(rnd()*3-1.5,rnd()*3-.52,rnd()*3-1.5).addScaledVector(n,.6+rnd()*1.8);
   a.v.addScaledVector(tangent,glow?2.9:.79);
   a.v.addScaledVector(n,Math.max(0,.22-a.v.dot(n)));
   if(glow)a.v.multiplyScalar(1.82);
   a.glow=glow;a.spin=rnd()*6.28;
   a.w=glow?.005:.006+rnd()*.015;a.h=glow?.12:rnd()*.019+.011;
   a.c.setHex(glow?(i%2?0xffad3f:0xffe894):body?0x5b554b:world.userData.climate===4?0xd8e3e9:0xb69a79)
    .multiplyScalar(glow?2.6:.55+rnd()*.93)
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
    tmp.position.copy(a.p);
    if(a.glow){
     dir.copy(a.v).normalize();tmp.quaternion.setFromUnitVectors(axis,dir);
     shade.copy(a.c);shade.g*=f;shade.b*=f*f
    }else{
     tmp.rotation.set(a.spin+a.t*16,a.spin-a.t*29,0);shade.copy(a.c)
    }
    tmp.scale.set(a.w*f,a.w*f,a.h*f);pool.setColorAt(count,shade)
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
 const puffs=Array.from({length:9},newItem);
 // Nine impact / footfall sprites share one draw. Pack opacity in the
 // unused local depth scale of each camera-facing plane.
 const dust=instances(new T.PlaneGeometry(),new T.ShaderMaterial({
  uniforms:{plume:{value:texture}},transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 st; varying vec4 tint;
   void main(){
    st=uv;tint=vec4(instanceColor,instanceMatrix[2].z);
    vec4 centre=modelViewMatrix*instanceMatrix[3];
    centre.xy+=(instanceMatrix*vec4(position,0.)).xy;
    gl_Position=projectionMatrix*centre;
   }`,
  fragmentShader:`
   varying vec2 st; varying vec4 tint;uniform sampler2D plume;
   void main(){
    gl_FragColor=texture2D(plume,st)*tint;
    #include <colorspace_fragment>
   }`
 }),puffs.length);
 dust.setColorAt(0,shade);dust.instanceColor.setUsage(T.DynamicDrawUsage);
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
  for(const q of actions)if(q.mount&&(q.ttl-=dt)<=0){
   const offset=q.type===3?.198:q.type===1?.242:.253;
   expel(q.mount.localToWorld(tangent.set(-.034,.022,offset)),q.yaw,q.type);
   q.mount=null
  }
  let count=0;
  for(const a of puffs){
   if(a.t<=0)continue;
   a.t=Math.max(0,a.t-dt);const f=a.t/a.max;
   if(!a.t)continue;
   a.p.addScaledVector(a.v,dt);a.v.multiplyScalar(Math.exp(-dt*5));a.p.y+=.16*dt;
   const size=a.bore?.052+.31*(1-f*f):.075+.91*(1-f*f);
   tmp.position.copy(a.p);tmp.scale.set(size,size,a.strength*f*f);
   tmp.rotation.set(0,0,a.spin+f*.86);tmp.updateMatrix();
   dust.setMatrixAt(count,tmp.matrix);dust.setColorAt(count++,a.c)
  }
  dust.count=count;
  if(count)dust.instanceColor.needsUpdate=dust.instanceMatrix.needsUpdate=true;
  batch(debris,spark,dt,false);batch(traces,streak,dt,true);
  if(time>0){time=Math.max(0,time-dt);pulse.scale.setScalar(.5+(1-time/.93)*17);pulse.material.opacity=time*.55;pulse.visible=time>0}
 }
 function reset(){
  for(const a of debris)a.t=0;for(const a of traces)a.t=0;
  for(const q of actions)q.mount=null;bolt=0;
  for(const a of puffs)a.t=0;dustSlot=dust.count=0;
  time=next=mark=trace=spark.count=streak.count=marks.count=0;pulse.visible=false;fog(null)
 }
 function dispose(){
  root.removeFromParent();texture.dispose();hole.dispose();root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh)o.geometry.dispose();o.material?.dispose()})
 }
 reset();return {reset,update,scan,shot,expel,discharge,scuff,fog,dispose}
}
