// STRIKEBOUND MOBILE • Eight offline environments, generated in world metres. Every asset belongs to this instance.
function makeArena(world,renderer,index=0) {
 const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0),tau=Math.PI*2,pi=Math.PI,sin=Math.sin,cos=Math.cos;
 const city=index===2,jungle=index===3,ice=index===4,town=index===5,mill=index===6,solar=index===7,rocky=Number(index)===1,root=new T.Group(),owned=new Set(),previousFog=world.fog,previousBackground=world.background;
 root.name=['SARP ADA','KIZIL VADİ','NEON MERKEZ','KAYIP TAPINAK','BUZ LİMANI','SAFRAN','ÇAM SIRTI','GÜNEŞ SANTRALİ'][index];world.add(root);
 let seed=mill?71531:solar?11577:city?367094:jungle?35297:ice?4273:town?87754:rocky?28138:91977;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(l,h)=>l+(h-l)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
 const weather={value:0},dusk={value:0},blocks=[],start={x:0,z:31},goals=[{x:-25,z:-8},{x:23,z:-19}],exit={x:0,z:-34};
 const points=a=>a.map(([x,z])=>({x,z}));
 if(ice||town)goals.splice(0,2,...points(ice?[[-26,-12],[23,13]]:[[-25,12],[24,-18]]));
 if(city||jungle)goals.splice(0,2,...points(city?[[-25,12],[25,-15]]:[[-20,-16],[20,15]]));
 if(mill||solar)goals.splice(0,2,...points(mill?[[-25,14],[24,-18]]:[[-24,-21],[25,16]]));
 const control=points(mill?[[0,4],[-23,-2],[23,4]]:solar?[[0,3],[-24,-6],[24,7]]:city?[[0,2],[-22,-5],[21,8]]:jungle?[[0,6],[-26,-1],[24,-4]]:ice?[[0,0],[-24,7],[24,-7]]:town?[[0,4],[-23,-4],[23,5]]:rocky?[[0,4.6],[-23.5,2.25],[25,0]]:[[0,7.35],[-30.5,2.55],[22.2,-.55]]);
 const spawns=points([[.6,13],[-14,11],[15,9],[-32,2],[32,-9],[-17,-7],[-7,-18],[17,-17],[21,-29],[3,-27],[-29,-22],[-18,-29],[32,22],[town?-22:-25,town?28:24],[11,-2]]);
 function block(x,z,w,d,h){blocks.push({x,z,w,d,h})}
 const skyColor=new T.Color(),fog=new T.FogExp2(0xdbe7e6,.0094);
 world.background=skyColor;world.fog=fog;
 const hemi=new T.HemisphereLight(0xc6dfff,0xffedda,1.44),sun=new T.DirectionalLight(0xffe2b9,3.66);
 sun.castShadow=true;
 const shadow=sun.shadow;
 Object.assign(shadow.camera,{left:-54,right:54,bottom:-54,top:54,near:2,far:157});
 shadow.camera.updateProjectionMatrix();shadow.mapSize.set(2048,2048);shadow.normalBias=.024;shadow.bias=-.00015;
 root.add(sun,sun.target,hemi);
 function keep(v){owned.add(v);return v}
 function mesh(geo,mat){const m=new T.Mesh(keep(geo),keep(mat));root.add(m);return m}
 let gone=false;
 function dispose(){
  if(gone)return;gone=true;
  root.removeFromParent();
  if(world.userData.arenaBlocks===blocks){delete world.userData.arenaBlocks;delete world.userData.climate}
  if(world.fog===fog)world.fog=previousFog;
  if(world.background===skyColor)world.background=previousBackground;
  shadow.dispose();for(const v of owned)v.dispose();owned.clear();root.clear()
 }
 function canvas(n,h=n){let c=document.createElement('canvas');c.width=n;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
 function texture(c){let t=keep(new T.CanvasTexture(c.canvas));t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}
 function grain(c,amount){
  let img=c.getImageData(0,0,c.canvas.width,c.canvas.height),d=img.data;
  for(let i=0;i<d.length;i+=4){let m=amount*(rand()-.5);d[i]+=m;d[i+1]+=m;d[i+2]+=m}
  c.putImageData(img,0,0)
 }
 // Periodic multiscale noise
 function noise(n,layers){
  const a=new Float32Array(n*n);
  for(let m=4;m<=layers;m*=2){
   const field=Array.from({length:m*m},rand),amp=1/Math.pow(m/4,.54);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let u=x*m/n,v=y*m/n,i=u|0,j=v|0,h=j*m,k=((j+1)%m)*m,t=(i+1)%m;u-=i;v-=j;
    a[y*n+x]+=((field[h+i]*(1-u)+field[h+t]*u)*(1-v)+(field[k+i]*(1-u)+field[k+t]*u)*v-.5)*amp
   }
  }
  return a
 }
 const clouds=canvas(256),field=noise(256,128),img=clouds.createImageData(256,256);
 for(let i=0;i<field.length;i++){
  const v=128+field[i]*132;img.data.set([v,v,v,255],i*4)
 }
 clouds.putImageData(img,0,0);const sky=texture(clouds);sky.colorSpace=T.NoColorSpace;
 const lightDir=V(0,0,0);
 function atmosphere(ocean){
  const common=`
   varying vec3 pos;
   uniform float time,dusk;
   uniform sampler2D field;
   uniform vec3 sun;
   `;
  const o=mesh(ocean?new T.PlaneGeometry(650,650):new T.SphereGeometry(360,32,18),new T.ShaderMaterial({
   uniforms:{time:weather,dusk,field:{value:sky},sun:{value:lightDir}},
   side:ocean?T.FrontSide:T.BackSide,depthWrite:ocean,
   vertexShader:'varying vec3 pos;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:common+`void main(){
    vec3 n=normalize(pos-cameraPosition);
    float a=max(dot(n,sun),0.);
    vec3 haze=mix(vec3(.73,.83,.86),vec3(1.,.51,.26),dusk);`+
   (ocean?`
    vec2 st=pos.xz*vec2(.024,.105);
    float f=texture2D(field,st+time*.013).r+texture2D(field,st*1.89-time*.021).r;
    vec3 col=mix(vec3(.006,.14,.25),vec3(.095,.43,.49),f*.48);
    col*=1.-dusk*.48;
    ${ice?'col=mix(col,vec3(.12,.31,.46),.5);':''}
    col+=smoothstep(1.43,1.63,f)*.25;
    col=mix(col,haze,smoothstep(45.,300.,distance(pos,cameraPosition)));`:`
    float h=max(n.y,0.);
    vec3 zen=mix(vec3(.027,.18,.48),vec3(.088,.087,.24),dusk);
     ${ice?'zen=mix(vec3(.08,.24,.46),vec3(.008,.032,.1),dusk);haze=mix(vec3(.76,.83,.91),vec3(.36,.44,.71),dusk);':''}
    ${mill?'zen=mix(vec3(.128,.224,.298),vec3(.051,.084,.163),dusk);haze=mix(vec3(.687,.81,.823),vec3(.855,.573,.39),dusk);':''}
    ${solar?'zen=mix(vec3(.017,.195,.422),vec3(.08,.06,.17),dusk);haze=mix(vec3(.94,.781,.622),vec3(1.,.424,.14),dusk);':''}
    vec3 col=mix(haze,zen,1.-exp(-5.*h));
    vec2 uv=n.xz/(h+.07)*.135+vec2(time*.0016,0.);
    float f=texture2D(field,uv).r+.27*texture2D(field,uv*4.).r+.1*texture2D(field,uv*14.).r;
    col=mix(col,mix(vec3(1.,.986,.959),vec3(.94,.59,.45),dusk)*(.7+.35*f),smoothstep(.65,.89,f)*smoothstep(.01,.23,h));
     ${ice?`float arc=sin(5.*n.x+3.*n.z+time*.23)*.07+.42;
    col+=vec3(.01,.39,.35)*dusk*smoothstep(.38,.83,texture2D(field,vec2(.42*n.x+.6*n.z+time*.007,h*.05)).r)*exp(-abs(arc-h)*8.);`:''}
    col+=pow(a,12.)*vec3(1.,.6,.26)*(.19+.63*dusk)+pow(a,130.)*vec3(1.,.75,.31)+smoothstep(.9994,.9998,a)*vec3(3.);
    ${mill?'col=mix(col,haze*(.61+.54*f),.27+.61*smoothstep(.38,.84,f));':''}
    ${solar?'col=mix(col,haze,.61*exp(-13.*h));':''}
    ${city?'col=mix(vec3(.128,.18,.31),vec3(.011,.028,.08),dusk)*(.54+.26*f)*(1.1-.6*h)+vec3(.078,.012,.056)*f;':''}
    `)+`gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
  }));
  if(ocean){o.rotation.x=-pi/2;o.position.y=-2.2}else o.renderOrder=-20
 }
 atmosphere(false);if(!rocky&&!city&&!mill&&!solar)atmosphere(true);
 function tile(type){
  const stone=type==='stone',floor=type==='paving',wood=type==='wood',sand=type==='dust',rock=type==='shale';
  let c=canvas(512);
  c.fillStyle=stone?'#8c8377':floor?'#817f79':sand?'#ddc3a6':wood?'#3d2d1e':rock?'#e7ded5':'#fafaf9';c.fillRect(0,0,512,512);
  if(stone||floor){
   let w=stone?85.333:128,h=stone?42.667:64,g=stone?2:1;
   for(let j=0;j<512/h;j++)for(let k=-1;k<512/w;k++){
    let f=range(191,227);c.fillStyle='rgb('+f+','+(f-5)+','+(f-14)+')';c.fillRect(w*(k+(j%2)*.5),h*j,w-g,h-g)
   }
  }
  if(wood)for(let i=0;i<16;i++){
   let m=range(192,242);c.fillStyle='rgb('+m+','+(m-9)+','+(m-17)+')';c.fillRect(i*32,0,31,512)
  }
  if(rock){
   for(let i=0;i<512;){
    let t=pick(['#c87445','#da916d','#b94b2c','#9e4930','#d87f54','#ebad83','#c36643']),h=range(8,84);
    c.fillStyle=t;c.fillRect(0,i,512,h+1);i+=h
   }
  }
  for(let i=0;i<1600;i++){
   c.fillStyle=pick(['#f7f6eb18','#35190b12','#4218050c']);c.fillRect(rand()*512,rand()*512,wood?1:rock?range(20,170):range(1,5),wood?range(1,90):range(1,4))
  }
  const a=noise(512,128),o=c.getImageData(0,0,512,512);
  for(let i=0;i<a.length;i++)for(let j=0;j<3;j++)o.data[4*i+j]+=a[i]*(sand?76:48)-10;
  c.putImageData(o,0,0);grain(c,sand?47:29);return texture(c)
 }
 const paint=tile('paint'),wood=tile('wood'),stone=tile('stone'),cliff=rocky?tile('shale'):stone;
 const lamp=keep(new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb258})),wGlass=keep(new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb060}));
 // Static shadow is rendered once on entry or after a light/quality change.
 function shadowQuality(tier){
  const px=tier===0?1024:2048;
  if(shadow.mapSize.x===px)return;
  shadow.map?.dispose();shadow.map=null;
  shadow.mapSize.set(px,px);renderer.shadowMap.needsUpdate=true
 }
 function setDusk(on){
  dusk.value=+!!on;skyColor.setHex(on?0xf4b287:0xddeaff);fog.color.copy(skyColor);fog.density=on?.012:.0094;
  lightDir.set(-.56,on?.26:.88,on?-.84:.36).normalize();sun.position.copy(lightDir).multiplyScalar(84);
  sun.color.setHex(on?0xff9850:0xffe2b9);sun.intensity=on?3.62:3.66;
  hemi.color.setHex(on?0xb1bbf1:0xc6dfff);hemi.intensity=on?1.07:1.44;
  if(mill||solar){
   hemi.color.setHex(mill?(on?0xabc7ef:0xd5e7fa):(on?0xabbffb:0xb8ddff));
   hemi.groundColor.setHex(mill?0xafada0:0xffdab2);hemi.intensity=mill?(on?1.54:2.11):(on?1.25:1.65);
   sun.color.setHex(mill?(on?0xffb170:0xfff1e3):(on?0xff9850:0xfff2da));sun.intensity=mill?(on?2.19:1.97):(on?3.05:3.32);
   skyColor.setHex(mill?(on?0xdbb298:0xc7dbdf):(on?0xeea469:0xf5e2c9));fog.color.copy(skyColor);
   fog.density=mill?(on?.016:.014):(on?.011:.0086);
   lightDir.set(mill?-.74:.69,on?.31:mill?.85:1.1,on?-.87:.58).normalize();sun.position.copy(lightDir).multiplyScalar(84)
  }else if(ice){
   hemi.color.setHex(on?0x91baf2:0xd7e6fb);hemi.intensity=on?1.38:1.8;
   hemi.groundColor.setHex(0xb5cee8);
   sun.color.setHex(on?0xffc893:0xf3f7ff);sun.intensity=on?1.72:2.55;
   skyColor.setHex(on?0x8baddc:0xdceafa);fog.color.copy(skyColor);fog.density=on?.013:.0105;
   lightDir.set(-.8,on?.37:.67,.5).normalize();sun.position.copy(lightDir).multiplyScalar(84)
  }else if(town){
   hemi.groundColor.setHex(0xffce9b);hemi.intensity=on?1.33:1.55;
   lightDir.set(-.48,on?.41:.96,on?-.69:.89).normalize();sun.position.copy(lightDir).multiplyScalar(84)
  }
  else if(city){
   hemi.color.setHex(on?0x8bb6fd:0xadccff);hemi.groundColor.setHex(0x9a799e);hemi.intensity=on?1.57:1.9;
   sun.color.setHex(on?0x89acff:0xb7d2ff);sun.intensity=on?1.72:2.15;
   skyColor.setHex(on?0x1e2d51:0x546993);fog.color.copy(skyColor);fog.density=on?.017:.014;
   lightDir.set(.26,1.27,.31).normalize();sun.position.copy(lightDir).multiplyScalar(84);
  }else if(jungle){
   hemi.color.setHex(on?0xb3d0f9:0xddf4ff);hemi.groundColor.setHex(0x97ae77);hemi.intensity=on?1.4:1.77;
   lightDir.set(.45,on?.51:1.2,-.71).normalize();sun.position.copy(lightDir).multiplyScalar(84);
   skyColor.setHex(on?0xe7bc91:0xc8e7e1);fog.color.copy(skyColor);fog.density=.0135
  }
  lamp.emissiveIntensity=on?1.65:.68;wGlass.emissiveIntensity=on?1.23:0;renderer.shadowMap.needsUpdate=true
 }
 const groups=new Map(),prims=new Map(),transform=new T.Object3D(),normal=new T.Matrix3(),p=V(),v=V(),color=new T.Color();
 const iron=0x394247,black=0x21262b,ochre=0xeaa136,cyan=0x428399,green=0x4b827a,red=0xcb4a25,white=0xfff8e6,brown=0x895938;
 function primitive(id,fn){if(!prims.has(id))prims.set(id,fn());return prims.get(id)}
 function add(g,x,y,z,w,h,d,c,map=null,rx=0,ry=0,rz=0,size=4){
  if(!groups.has(map))groups.set(map,{pos:[],norm:[],colors:[],uv:[],idx:[]});
  const a=groups.get(map),base=a.pos.length/3,attr=g.attributes;
  transform.position.set(x,y,z);transform.scale.set(w,h,d);
  if(rx?.isQuaternion)transform.quaternion.copy(rx);else transform.rotation.set(rx,ry,rz,'YXZ');
  transform.updateMatrix();normal.getNormalMatrix(transform.matrix);color.set(c);
  for(let i=0;i<attr.position.count;i++){
   p.fromBufferAttribute(attr.position,i).applyMatrix4(transform.matrix);
   v.fromBufferAttribute(attr.normal,i).applyMatrix3(normal).normalize();
   a.pos.push(p.x,p.y,p.z);a.norm.push(v.x,v.y,v.z);
   const ao=.67+.33*Math.min(1,Math.max(0,p.y)/1.35);
   a.colors.push(color.r*ao,color.g*ao,color.b*ao);
   if((map?.isTexture&&!map.userData.panel)||map?.userData?.tiled){
    let X=Math.abs(v.x),Y=Math.abs(v.y),Z=Math.abs(v.z);
    a.uv.push((X>Z&&X>Y?p.z:p.x)/size,(Y>X&&Y>Z?p.z:p.y)/size)
   }else a.uv.push(attr.uv?.getX(i)||0,attr.uv?.getY(i)||0)
  }
  if(g.index)for(const i of g.index.array)a.idx.push(base+i);
  else for(let i=0;i<attr.position.count;i++)a.idx.push(base+i)
 }
 function flush(){
  for(let [map,a] of groups){
   const g=new T.BufferGeometry();
   for(let [name,b,n] of [['position',a.pos,3],['normal',a.norm,3],['color',a.colors,3],['uv',a.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(b,n));
   g.setIndex(a.idx);
   const gloss=map===paint||map===stone||map===wood;
   const o=mesh(g,map?.isMaterial?map:city&&map===labels?new T.MeshBasicMaterial({map}):gloss&&renderer.capabilities.isWebGL2?new T.MeshPhongMaterial({map,vertexColors:true,shininess:map===paint?18:6,specular:map===paint?0x192330:0x11100e,bumpMap:map,bumpScale:map===stone?.042:.017}):new T.MeshLambertMaterial({map,vertexColors:true}));
   o.castShadow=o.receiveShadow=!o.material.isMeshBasicMaterial;if(map?.name==='Turbines')o.castShadow=false
   if(map===stencil){o.name='OA';o.castShadow=false;o.userData.walls=walls}
  }
  groups.clear();for(let g of prims.values())g.dispose();prims.clear()
 }
 function box(...args){add(primitive('cube',()=>new T.BoxGeometry()),...args)}
 function solid(x,z,w,d,h,c,map=paint){block(x,z,w,d,h);box(x,h/2,z,w,h,d,c,map)}
 function tube(x,y,z,r,h,c,n=12,map=null,ratio=1){
  add(primitive('t'+n+'_'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),x,y,z,r,h,r,c,map)
 }
 function beam(a,b,r,c,map=null){
  let d=b.clone().sub(a),L=d.length(),m=a.clone().lerp(b,.5);
  add(primitive('cube',()=>new T.BoxGeometry()),m.x,m.y,m.z,r,L,r,c,map,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
 }
 function wire(a,b,s,r){
  let from=a;for(let i=1;i<=6;i++){let t=i/6,to=a.clone().lerp(b,t);to.y-=sin(t*pi)*s;beam(from,to,r,black);from=to}
 }
 function pole(x,z){
  tube(x,3.65,z,.083,7.3,brown,8,wood);box(x,7,z,1.92,.09,.12,iron);
  for(let i of [-1,0,1])tube(x+i*.78,7.18,z,.054,.31,black,6)
 }
 // A shared, cut-out paint mask. Keep wear independent of the level RNG.
 function oaStencil(){
  const c=canvas(384,192);
  function contour(points){
   c.moveTo(...points[0]);for(let j=1;j<points.length;j++)c.lineTo(...points[j]);c.closePath()
  }
  c.fillStyle='#fff';c.beginPath();
  // Chamfered O and a broad A with a cut through the crossbar.
  contour([[14,42],[46,10],[143,10],[175,42],[175,150],[143,182],[46,182],[14,150]]);
  contour([[56,57],[65,48],[124,48],[133,57],[133,135],[124,144],[65,144],[56,135]]);
  contour([[184,182],[245,10],[307,10],[370,182],[323,182],[313,149],[239,149],[228,182]]);
  contour([[251,114],[301,114],[276,40]]);
  c.fill('evenodd');
  c.clearRect(90,6,9,50);c.clearRect(90,139,9,50);c.clearRect(272,111,8,41);
  let wear=1739;
  const noise=()=>((wear=Math.imul(wear,1664525)+1013904223>>>0)/4294967296);
  const image=c.getImageData(0,0,384,192),data=image.data;
  for(let j=0;j<data.length;j+=4){
   if(!data[j+3])continue;
   const ink=211+44*noise();
   data[j]=data[j+1]=data[j+2]=ink;
   if(noise()<.026)data[j+3]=0
  }
  c.putImageData(image,0,0);
  for(let i=0;i<130;i++)c.clearRect(noise()*384,noise()*192,1+noise()*6,1+noise()*1.7);
  const map=texture(c);map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  return keep(new T.MeshLambertMaterial({name:'OA',map,vertexColors:true,alphaTest:.34,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 }
 const stencil=oaStencil(),inkDark=0x333a40,inkLight=0xf4e6c7;
 const walls={total:0,marked:0,signs:0,crates:0},lowWalls=[];
 let crateIndex=0;
 // q=0 faces along Z, q=1 along X. Each side uses its own outward normal.
 // Split a stamp across the courses of uneven masonry, keeping its UVs aligned.
 function wall(x,z,q,s,depth,u,y,width,ink,marked,courses){
  walls.total++;
  if(!marked)return;
  walls.marked++;
  stamp(x,z,q,s,depth,u,y,width,ink,courses)
 }
 function stamp(x,z,q,s,depth,u,y,width,ink,courses){
  const g=primitive('OA',()=>new T.PlaneGeometry()),height=width*.5,base=y-height*.5;
  function strip(depth,bottom,top){
   if(top<=bottom)return;
   const lo=(bottom-base)/height,hi=(top-base)/height,o=(depth+.009)*s;
   g.attributes.uv.array.set([0,hi,1,hi,0,lo,1,lo]);
   add(g,x+(q?o:u),(top+bottom)/2,z+(q?u:o),width,top-bottom,1,ink,stencil,0,q?s*pi/2:s>0?0:pi)
  }
  if(!courses)strip(depth,base,base+height);
  else for(const row of courses)strip(depth+(q?row.dx:row.dz)+s*(q?row.shift:-row.shift),
   Math.max(row.lo,base),Math.min(row.hi,base+height))
 }
 // Opposite walls share one mark between them. Prefer the playable lanes.
 function facesLane(x,z,q,s){
  return s===(q?(x>0?-1:1):(z>24||z<0&&x>0?-1:1))
 }
 // A continuous boundary is one wall, even where piers divide it into bays.
 function perimeter(x,z,q,s,depth,step,y){
  wall(x,z,q,-s,depth,step*(q?-.5:1.5),y,.73,city?inkLight:inkDark,q?s>0:s<0)
 }
 function paintLowWalls(){
  // On a free-standing wall mark both sides or neither. For an odd count
  // only the last divider gets a single stamp, keeping half of all faces.
  lowWalls.forEach(([x,z,w,d],i)=>{
   const q=d>w?1:0,oddLast=lowWalls.length%2&&i===lowWalls.length-1;
   for(const s of [-1,1])wall(x,z,q,s,Math.min(w,d)/2,Math.max(w,d)*.19,town?.56:.67,town?.75:.68,inkDark,
    oddLast?facesLane(x,z,q,s):i%2===(city||rocky?1:0))
  })
 }
 // One sign atlas per arena. Store UV bounds at the moment the quad is batched.
 // Small OA signature, aligned to the sign border. A named sign always
 // reuses the same atlas tile, including when it appears on several fronts.
 const signed=new Set(['SARP ADA','RADAR  07','KIZIL VADİ','BATI MADENİ','CEVHER',
  'KAYIP TAPINAK','NEON MERKEZ','NOX','KAFE 77','BUZ LİMANI','TERSANE','SAFRAN','ÇARŞI','ÇAM SIRTI','BIÇKIHANE','GÜNEŞ SANTRALİ','TRAFO']);
 const signs=new Map(),atlasBoard=canvas(1024,1024),labels=texture(atlasBoard);
 labels.userData.panel=true;
 function sign(x,y,z,w,h,str,bg='#284355',fg='#f8ede0',angle=0){
  const c=canvas(512,128);c.fillStyle=bg;c.fillRect(0,0,512,128);c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(7,7,498,114);
  if(city){c.shadowBlur=15;c.shadowColor=fg}
  const branded=signed.has(str);
  c.fillStyle=fg;c.textAlign='center';c.font='900 79px sans-serif';
  c.fillText(str,branded?211:256,92,branded?359:454);
  if(branded){
   walls.signs++;
   const badge=canvas(66,33);
   badge.drawImage(stencil.map.image,0,0,66,33);
   badge.globalCompositeOperation='source-in';badge.fillStyle=fg;badge.fillRect(0,0,66,33);
   c.shadowBlur=0;c.fillRect(406,39,2,50);c.drawImage(badge.canvas,423,48)
  }
  grain(c,32);
  const key=str+bg+fg;
  if(!signs.has(key)){
   const id=signs.size,X=id%2*512,Y=(id>>1)*128;
   atlasBoard.drawImage(c.canvas,X,Y);signs.set(key,[X,Y])
  }
  const [X,Y]=signs.get(key),g=primitive('label',()=>new T.PlaneGeometry());
  const u=(X+3)/1024,v=1-(Y+3)/1024;
  g.attributes.uv.array.set([u,v,u+506/1024,v,u,v-122/1024,u+506/1024,v-122/1024]);
  add(g,x,y,z,w,h,1,0xffffff,labels,0,angle)
 }
 function blob(x,y,z,w,h,d,c,l=0){
  add(primitive('blob'+l,()=>new T.DodecahedronGeometry(1,l)),x,y,z,w,h,d,c,null,range(-.2,.2),rand()*pi)
 }
 function weatherGround(){
  // Occlusion, rubble, faded lane markings and wheel tracks baked once in plan view.
  const atlas=canvas(1536),scale=1536/80;
  const tileTex=tile(ice?'paint':rocky||mill||solar?'dust':'paving');
  atlas.fillStyle=atlas.createPattern(tileTex.image,'repeat');atlas.save();atlas.scale(.37,.37);atlas.fillRect(0,0,4200,4200);atlas.restore();
  atlas.translate(768,768);atlas.scale(scale,scale);
  if(mill||solar)yardFloor(atlas);
  else if(city)wetRoad(atlas);
  else if(jungle)forestFloor(atlas);
  else if(ice){
   atlas.fillStyle='#b3cddd55';atlas.fillRect(-40,-40,80,80);
   for(let j=0;j<850;j++){
    let x=range(-40,40),z=range(-40,40);
    atlas.fillStyle=pick(['#a7c1d125','#6a788221','#ffffff36']);
    atlas.beginPath();atlas.ellipse(x,z,range(.05,2.8),range(.25,1.35),.42,0,tau);atlas.fill()
   }
   for(let x of [-26,-13,0,11,24]){
    for(let lane of [-1,1]){
     let a=x+lane*.92;
     atlas.fillStyle='#47677f33';atlas.fillRect(a-.22,-40,.44,80);
     for(let i=-40;i<40;i+=.32){
      atlas.fillStyle='#54627444';atlas.fillRect(a-.18,i,.34,.135)
     }
    }
    for(let y=-39;y<40;y+=4){atlas.fillStyle='#df931dae';atlas.fillRect(x+2.2,y,.13,2.3)}
   }
  }else if(town){
   for(const pt of control){
    for(let [r,w,col] of [[4.36,.48,'#65463791'],[3.98,.1,'#cd9742c0'],[2.66,.31,'#e7d4afeb'],[.91,.14,'#7243319e']]){
     atlas.strokeStyle=col;atlas.lineWidth=w;atlas.beginPath();atlas.arc(pt.x,pt.z,r,0,tau);atlas.stroke()
    }
    for(let j=0;j<24;j++){
     atlas.save();atlas.translate(pt.x,pt.z);atlas.rotate(j*pi/12);atlas.fillStyle=j%2?'#8e6b50b0':'#685746a0';atlas.fillRect(3,-.16,.63,.32);atlas.restore()
    }
   }
  }else if(!rocky){
   atlas.fillStyle='#635e57ce';atlas.fillRect(-3.25,-40,6.5,80);
   atlas.fillStyle='#696865ba';atlas.fillRect(-40,2.5,80,7.5);
   for(let s of [-1,1]){
    atlas.fillStyle='#f5b138c0';atlas.fillRect(3.13*s,-40,.079,80);
    atlas.fillRect(-40,6.22+3.59*s,80,.085);
   }
   atlas.fillStyle='#ffffffba';
   for(let i=-39;i<=39;i+=3){
    if(i<2||i>10)atlas.fillRect(-.05,i,.1,1.13);
    if(Math.abs(i)>4)atlas.fillRect(i,6.15,1.25,.11)
   }
  }
  atlas.lineWidth=.26;
  if(!town&&!jungle&&!mill&&!solar)for(let i of [-1,1]){
   atlas.strokeStyle=rocky?'#391e1152':'#2f201526';atlas.beginPath();atlas.moveTo(i*.84,-38);
   atlas.bezierCurveTo(i*.84+10,-12,i*.84-3.57,23,i*.84,39);atlas.stroke()
  }
  for(let i=0;i<23000;i++){
   atlas.fillStyle=pick(['#2e190b21','#e8d6ac27','#31190019']);atlas.fillRect(range(-40,40),range(-40,40),range(.03,.19),range(.018,.12))
  }
  for(let b of blocks){
   for(let i=1;i<=9;i++){
    let r=i*.081;
    atlas.fillStyle='rgba(44,22,6,'+(.145/i+.022)+')';
    atlas.fillRect(b.x-b.w/2-r,b.z-b.d/2-r,b.w+2*r,b.d+2*r)
   }
   atlas.fillStyle='#3419074d';
   for(let j=0;j<60;j++){
    let z=b.z+pick([-1,1])*(b.d*.5+rand()**3),x=b.x+range(-.5,.5)*b.w;
    atlas.fillRect(x,z,rand()*.12,rand()*.06)
   }
  }
  for(let i=0;i<160;i++){
   atlas.strokeStyle=ice?'#6580913e':'#50362146';atlas.lineWidth=range(.013,.052);
   let x=range(-39,39),z=range(-39,39);atlas.beginPath();atlas.moveTo(x,z);
   for(let j=0;j<8;j++){x+=range(-.1,.63);z+=range(-.35,.35);atlas.lineTo(x,z)}atlas.stroke()
  }
  grain(atlas,ice?14:22);
  const groundMap=texture(atlas), detail=tileTex;
  detail.repeat.set(18,18);
  const floorMat=new T.MeshPhongMaterial({map:groundMap,bumpMap:detail,bumpScale:ice?.028:.048,shininess:ice?32:5,specular:ice?0x4a6075:0x211b14});
  if(!renderer.capabilities.isWebGL2)floorMat.bumpMap=null;
  floorMat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_BUMPMAP\n diffuseColor.rgb*=.6+.58*texture2D(bumpMap,vBumpMapUv).rgb;\n#endif')
  };
  if(city)wetSurface(floorMat);
  const floor=mesh(new T.PlaneGeometry(80,80),floorMat);floor.rotation.x=-pi/2;floor.receiveShadow=true;
  box(0,-1.56,0,80,3.06,80,0xafa18e,stone)
 }
 function container(x,z,o,c,w=6.1){
  const d=2.43,h=2.61;
  function part(dx,y,dz,W,H,D,k,map=paint){box(x+(o?dz:dx),y,z+(o?dx:dz),o?D:W,H,o?W:D,k,map)}
  solid(x,z,o?d:w,o?w:d,h,c);
  for(let s of [-1,1]){
   for(let i=-w*.5+.25;i<w*.5-.1;i+=.25)part(i,h/2,s*d*.5,.115,h-.14,.11,c);
   for(let y of [.07,h-.07])part(0,y,s*d*.5,w+.08,.135,.155,c);
   for(let j of [-1,1]){
    part(s*w/2,h/2,j*d*.5,.135,h,.14,c);
    part(s*(w/2+.05),h*.5,j*.52,.074,h-.14,.063,0x77726a,null)
   }
   part(s*(w/2+.04),h/2,0,.054,h,.041,iron,null);
   for(let y of [.6,1.99])part(s*(w/2+.05),y,0,.056,.067,d,c)
  }
  if(!o){
   sign(x,1.51,z+d*.5+.066,2.39,.66,ice?'NORD / 07':rocky?'R–09':'≡ EGE',c===red?'#ae3b17':'#285464');
   part(-w*.37,.78,d*.5+.065,.48,.31,.02,ochre,null)
  }
 }
 function barrier(x,z,w,d){
  lowWalls.push([x,z,w,d]);
  solid(x,z,w,d,1.06,0xb9ae9c,paint);
  box(x,.15,z,w+.12,.3,d+.12,0xb3a897,paint);
  for(let i of [-1,1])box(x+i*(w>d?w*.39:0),1.05,z+i*(w>d?0:d*.39),w>d?.21:w+.01,.036,w>d?d+.01:.21,0xf9b638)
 }
 function crate(x,z,n=1){
  const w=1.285,h=1.19;block(x,z,w,w,n*h);
  if(crateIndex++%4===0){
   stamp(x,z,0,1,(w-.03)/2,0,(n-.5)*h-.14,.37,inkDark);
   walls.crates++
  }
  for(let j=0;j<n;j++){
   let y=j*h+h*.5;box(x,y,z,w-.03,h-.06,w-.03,0xc8a06e,wood);
   for(let s of [-1,1]){
    for(let k of [-1,1]){
     box(x+w*.5*s,y,z+k*.32,.059,h,.065,0x605340);
     box(x+k*.32,y,z+w*.5*s,.065,h,.059,0x605340)
    }
    box(x,y+s*.46,z,w+.08,.12,w+.08,0xb9986b,wood);
    box(x,y+.14,z+w*.5*s,.37,.15,.034,iron)
   }
  }
 }
 function drums(x,z,a=0){
  block(x,z,a?.73:2.12,a?2.12:.73,1.05);
  for(let i of [-1,0,1]){
   let X=x+cos(a)*i*.712,Z=z+sin(a)*i*.712;
   tube(X,.51,Z,.337,1.02,i===1?0xce502d:0x2c6c7e,14,paint);
   for(let y of [.055,.35,.67,1.025])tube(X,y,Z,.35,.029,0x777770,14);
   tube(X+.18,1.045,Z,.048,.024,black,8)
  }
 }
 function tufts(n,x,h,z,w,d){
  for(let j=0;j<n;j++){
   let X=x+range(-w*.5,w*.5),Z=z+range(-d*.5,d*.5);
   for(let i=0;i<4;i++)box(X,.13,Z,.062,range(.16,h+.13),.037,rocky?pick([0x92824c,0xcfaf68,0x876435]):pick([0x547337,0x425530]),null,range(-.7,.7),i,range(-.9,.9))
  }
 }
 function building(x,z,w,d,h,c,stoneHouse=false,door=false,signedFront=false){
  // Leave the street wall clear where the sign already carries OA.
  // Shutters set into the main walls and recessed window frames.
  solid(x,z,w,d,h,c,stoneHouse?paint:wood);
  box(x,.29,z,w+.13,.58,d+.13,0xaca293,stoneHouse?stone:paint);
  box(x,h-.13,z,w+.15,.205,d+.15,stoneHouse?white:brown,paint);
  for(let sign of [-1,1])for(let flip of [0,1]){
   const W=flip?d:w,D=flip?w:d,num=Math.max(2,Math.floor(W/(stoneHouse?3.3:2.86)));
   const entrance=door&&!flip&&sign>0,underSign=rocky&&!flip&&sign>0;
   wall(x,z,flip,sign,ice&&flip?D*.49+.135:D/2,entrance?W*.37:0,entrance?1.65:underSign?3.14:3.38,
    entrance?.77:underSign?.82:1.08,stoneHouse||c===0xf2e7b1?inkDark:inkLight,signedFront&&!flip?sign<0:facesLane(x,z,flip,sign));
   function face(u,y,depth,a,b,t,k,map=null){
    const off=sign*(D/2+depth);box(x+(flip?off:u),y,z+(flip?u:off),flip?t:a,b,flip?a:t,k,map)
   }
   for(let level=0;level<(h>5.7?2:1);level++){
    let y=1.98+level*2.89;
    for(let j=0;j<num;j++){
     if(door&&level===0&&flip===0&&sign===1)continue;
     let u=W*((j+.5)/num-.5),shutter=level||stoneHouse&&j%2==1,w=stoneHouse?1.05:1.89;
     face(u,y,.038,w+.16,1.54,.085,iron);
     face(u,y,.087,w,1.38,.04,0x243544,rand()<.5?wGlass:null);
     face(u,y,.12,.05,1.39,.033,iron);
     face(u,y+.17,.12,w,.048,.035,iron);
     face(u,y-.784,.10,w+.34,.115,.23,stoneHouse?white:iron);
     if(stoneHouse&&shutter)for(let s of [-1,1]){
      let a=u+s*.875;
      face(a,y,.07,.54,1.52,.13,0x186289,wood);
      for(let k=-3;k<=3;k++)face(a,y+k*.181,.146,.43,.047,.04,0x104d6e)
     }
    }
   }
  }
  if(door){
   let W=w*.51,Z=z+d*.5;
   box(x,1.59,Z+.046,W+.32,3.18,.17,iron);
   box(x,1.52,Z+.14,W,3.04,.048,0x62777c,paint);
   for(let i=1;i<17;i++)box(x,i*.178,Z+.17,W,.027,.021,iron)
  }
 }
 function roof(x,z,w,d,h,c){
  for(let s of [-1,1]){
   box(x,h+d*.068,z+s*d*.26,w+.59,.19,d*.554,c,paint,.26*s);
   if(!rocky)for(let i=-w*.5;i<=w*.5;i+=.29)box(x+i,h+.105+d*.068,z+s*d*.26,.14,.086,d*.55,c,paint,.26*s);
   for(let i of [-1,1])beam(V(x+i*w*.5,h-.04,z+s*d*.54),V(x+i*w*.5,h+.273*d,z),.18,white)
  }
  for(let k=0;k<7;k++)box(x,h+.13*k,z,w-.06,.143,d*(1-k/7),rocky?brown:white,paint)
 }
 function house(x,z,w,d,h,door=false,flat=false,signedFront=false){
  building(x,z,w,d,h,white,true,door,signedFront);
  if(!flat)roof(x,z,w,d,h,0xc25833);
  else{
   box(x,h+.08,z,w+.51,.23,d+.49,0xf3e7cc,paint);
   for(let s of [-1,1]){
    box(x+s*w*.5,h+.36,z,.18,.52,d,white,paint);box(x,h+.36,z+s*d*.5,w,.52,.18,white,paint)
   }
   box(x+w*.28,h+.68,z-d*.27,1.57,1.16,1.21,0x798988,paint)
  }
 }
 function tree(x,z,h,bloom=false,inside=true){
  if(inside){
   solid(x,z,1.82,1.82,.57,0xccc1b0,stone);box(x,.58,z,1.73,.036,1.73,0x596035);
   tufts(14,x,.43,z,1.77,1.77)
  }
  tube(x,h*.39,z,.21,h*.78,0x5c4538,7,wood,.55);
  for(let j=0;j<8;j++){
   let a=j*2.41,r=range(.25,1.73),X=x+cos(a)*r,Z=z+sin(a)*r,Y=h*range(.7,.97),f=range(.78,1.27);
   beam(V(x,h*.38,z),V(X,Y,Z),.125,0x614834);
   blob(X,Y,Z,1.05*f,1*f,1.09*f,bloom?pick([0xb62550,0xcf3156,0x7d1741,0x52702c]):pick([0x536933,0x365422,0x40562a,0x263b1e]),0)
  }
 }
 function radio(x,z,h){
  for(let k=0;k<8;k++){
   const bottom=h*k/8,top=h*(k+1)/8,r=.94-k*.09,q=r-.09,c=k%2?0xf2efe1:0xe9563b;
   for(let j of [-1,1])for(let s of [-1,1]){
    let b=V(x+r*j,bottom,z+r*s);
    beam(b,V(x+q*j,top,z+q*s),.083,c);
    beam(b,V(x+q*j,top,z-q*s),.052,c);
    beam(b,V(x-q*j,top,z+q*s),.052,c)
   }
  }
  tube(x,h+.63,z,.044,1.4,iron);tube(x,h+1.42,z,.11,.19,0xff643c,8,lamp)
 }
 function radar(x,z,h){
  tube(x,h+.48,z,1.53,1,iron,18);tube(x,h+1.56,z,.57,2.4,0xb1aca5,12);
  const centre=V(x,h+3.95,z),aim=V(.42,.39,.82).normalize(),U=V().crossVectors(up,aim).normalize(),W=V().crossVectors(aim,U).normalize();
  function P(i,r){return centre.clone().addScaledVector(U,cos(i*tau/28)*r).addScaledVector(W,sin(i*tau/28)*r).addScaledVector(aim,r*r*.074)}
  const pos=[],idx=[];
  for(let i=0;i<=28;i++)for(let k=0;k<=5;k++){
   let a=P(i,k*1.006);pos.push(a.x,a.y,a.z);
   let j=i*6+k;
   if(i&&k)idx.push(j-7,j-6,j,j-7,j,j-1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  const panel=mesh(geo,new T.MeshLambertMaterial({color:0xe1e6e4,side:T.DoubleSide}));panel.receiveShadow=panel.castShadow=true;
  let feed=centre.clone().addScaledVector(aim,4.11);
  for(let i=0;i<28;i++){
   beam(P(i,5.03),P(i+1,5.03),.107,ochre);
   for(let k=1;k<=5;k++)beam(P(i,k-1),P(i,k),.037,iron);
   beam(P(i,3),P(i+1,3),.036,iron);
   if(i%7===0)beam(P(i,4.8),feed,.079,iron)
  }
  blob(feed.x,feed.y,feed.z,.39,.32,.31,ochre);beam(centre,feed,.164,iron)
 }
 function garage(x,z,w,d,h){
  for(let s of [-1,1]){
   solid(x+s*(w*.5-.655),z,1.31,d,h,white,paint);
   for(const side of [-1,1])wall(x+s*(w*.5-.655),z,1,side,.655,s*d*.24,1.52,1.1,inkDark,side===s);
   for(let t of [-1,1]){
    box(x+s*(w*.5-.655),.49,z+t*d*.5,1.34,.98,.11,0xb8ada1,stone);
    box(x+s*(w*.5-.655),2.61,z+t*d*.5,.41,.15,.25,iron)
   }
  }
  box(x,h-.74,z,w,1.48,d,white,paint);
  box(x,h,z,w+.4,.24,d+.37,white,paint);
  for(let i=-1;i<=1;i++)box(x,h-1.51,z+i*d*.31,1.17,.06,.31,0xffecaf,lamp)
 }
 function coast(){
  // Distant islands and rough breakwater below the fort.
  for(let i=0;i<36;i++){
   let a=i*tau/36,r=range(118,180),h=range(8,29);
   blob(cos(a)*r,-8,sin(a)*r,range(22,51),h,22,pick([0x748b83,0x5e7771,0xa7aa90]),0)
  }
  for(let j of [-1,1])for(let s of [0,1]){
   let X=s?j*37.5:0,Z=s?0:j*37.5;
   box(X,.445,Z,s?.72:75,.89,s?75:.72,0xc7c2b3,stone);
   perimeter(X,Z,s,j,.36,6,.46);
   box(X,.921,Z,s?.81:75,.15,s?75:.81,white,paint);
   for(let k=-36;k<=36;k+=6){
    let x=s?j*37.5:k,z=s?k:j*37.5;
    box(x,.61,z,.98,1.22,.98,white,stone);
    blob(x*1.09,-1.7,z*1.09,3.7,2.23,4.13,0xb1afa5);
    if(rand()<.13)tree(x*1.035,z*1.035,range(5,7),false,false)
   }
  }
  // Central radar station
  house(-3.55,-2.32,7.41,7.13,4.79,true,true,true);radar(-3.83,-2.71,4.92);
  sign(-3.55,3.88,1.358,3.35,.76,'RADAR  07','#373e44');
  house(11.35,-6.57,8.89,6.48,6.3,false,true);
  garage(-16.74,-2.22,8.62,8.31,5.34);
  sign(-16.74,4.58,1.98,3.92,.93,'SARP ADA');
  garage(29.42,9.21,8.63,8.53,5.56);
  sign(29.42,4.76,13.53,3.29,.81,'HANGAR  4');
  house(-10.86,20.1,8.47,8.63,6.67);
  house(15.36,16.58,7.31,7.87,5.53,true);
  house(-26.28,15.2,8.36,9.13,4.97,true);
  house(-27.4,-15.39,8.13,7.45,6.42);
  house(26.42,-10.18,8.47,8.82,5.26,true,true);
  house(-12.09,-22.78,8.26,8.24,5.58,true,true);
  house(10.48,-22.45,7.32,8.15,6.34);
  house(29,-28.91,7.68,6.31,4.73,true);
  house(-26.4,-31.5,9.66,6.77,4.81,true,true);
  tree(-6.69,25.52,5.14,true);tree(17.41,25.48,5.43);
  tree(-20.41,13.71,6.11);tree(19.3,9.27,5.68);
  tree(-7.92,1.22,6.52);tree(-32.29,-9.74,5.23,true);
  tree(19.37,-9.71,6.07);tree(-5.07,-24.3,5.63,true);
  tree(32.76,-21.45,6.12);tree(-18,-35,5.51);
  for(let [x,z] of [[-12.24,3.64],[-21.83,22.38],[3.35,-10.68],[22.44,18.27],[18.24,-32.27],[-15.57,33.27],[-35.23,26.14],[-21.29,-10.23]]){
   solid(x,z,1.21,1.21,.62,white,stone);tube(x,1.87,z,.19,2.75,brown,7);
   for(let i=0;i<5;i++)blob(x,1.91+i*1.05,z,.97-i*.14,1.57,.95-i*.13,pick([0x334722,0x293e20,0x435724]))
  }
  solid(16.6,.83,2.35,2.31,1.13,0xa6a297);radio(16.6,.83,15.74);
  solid(-32,33.47,2.35,2.31,1.13,0xa6a297);radio(-32,33.47,13.72);
  // Cargo lanes
  container(7.31,19.86,0,red);container(-20.37,26.91,0,cyan);
  container(-25.16,-1.37,1,cyan);container(-9.76,-10.27,0,green);
  container(4.74,-14.21,0,red);container(18.61,-24.41,1,green);
  container(-18.67,-14.53,1,red);
  container(27.69,26.11,1,cyan);container(32.57,-1.89,1,green);
  container(-10.22,31.38,0,cyan);
  barrier(-6.65,11.03,5.41,.84);barrier(8.53,9.87,5.62,.84);
  barrier(3.85,1.62,.84,4.48);barrier(-19.07,6.25,.84,4.11);
  barrier(-22.13,32.11,4.53,.87);barrier(21.38,29.03,5.24,.88);
  barrier(-30.13,9.08,4.62,.85);barrier(27.01,-4.56,4.34,.84);
  barrier(-4.67,-16.43,.85,4.34);barrier(17.06,-12.76,4.06,.83);
  barrier(-14.03,-31.48,4.37,.85);barrier(5.66,-30.54,.82,4.04);
  barrier(-12,13.72,4.53,.78);barrier(18.08,3.43,.87,4.27);
  crate(-3.84,17.38,2);crate(-2.47,17.33);crate(-5.18,17.34);
  crate(3.54,19.93);crate(9.14,5.15,2);crate(-10.68,1.57);
  crate(-21.47,1.16,2);crate(-27.41,22.05,2);crate(-23.02,21.97);
  crate(-30.72,-24.73,2);crate(26.27,-21.01);crate(-18.72,-21.62,2);
  crate(2.31,-22.94,2);crate(-4.61,-30.43);crate(25.19,20.06,2);
  crate(30.13,19.42);crate(13.32,-14.27);crate(-10.05,-16.06);
  drums(11.98,22.42);drums(-4.78,3.27);drums(4.13,-6.94,pi/2);
  drums(-29.56,-3.63);drums(-32.56,19.31,pi/2);drums(31.2,3.32);
  drums(-19.23,-30.62);drums(10.45,-28.83);drums(14.3,29.75);
  for(let s of [-1,1]){
   for(let i=0;i<5;i++){
    let x=s*34.96,z=i*15.63-31.1;pole(x,z);
    if(i)for(let a of [-1,1])wire(V(x+a*.78,7.31,z),V(x+a*.78,7.31,z-15.63),.71,.017)
   }
  }
 }
 // Layered, chamfered sandstone buttes, narrowing near the rim.
 function mesa(x,z,w,d,h,collision=false){
  if(collision)block(x,z,w,d,h);
  let pos=[],idx=[],cross=[[-.74,-1],[.69,-1],[1,-.68],[1,.72],[.68,1],[-.72,1],[-1,.7],[-1,-.64]];
  let ring=[-.024,.4,.56,.84,1];
  for(let i=0;i<ring.length;i++){
   let y=ring[i],r=1.01-.11*y+(i===2?.056:0);
   for(let j=0;j<8;j++){
    const u=cross[j][0],v=cross[j][1],k=i*8+j,l=i*8+(j+1)%8;
    pos.push(w*u*r*.5,y*h+range(-.023,.023)*h,d*v*r*.5);
    if(i)idx.push(k-8,k,l,l,l-8,k-8)
   }
  }
  for(let j=1;j<7;j++)idx.push(32,j+33,j+32);
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const raw=g.toNonIndexed();raw.computeVertexNormals();add(raw,x,0,z,1,1,1,0xffffff,cliff,0,0,0,7);g.dispose();raw.dispose()
 }
 function cactus(x,z,h,collision=true){
  if(collision)block(x,z,.43,.43,h);
  const c=pick([0x587641,0x637943,0x586331]);
  tube(x,h/2,z,.18,h,c,7);
  for(let s of [-1,1]){
   let y=(s===1?.38:.57)*h;box(x+s*.29,y,z,.67,.19,.217,c);
   tube(x+s*.57,y+.27,z,.123,.71,c,7)
  }
  tufts(12,x,.48,z,1.26,.84)
 }
 function waterTower(x,z,h){
  solid(x,z,3.15,3.15,1.19,0xbaab93);
  for(let i of [-1,1])for(let j of [-1,1]){
   let a=V(x+1.51*i,.4,z+1.51*j),b=V(x+1.32*i,h+.1,z+1.32*j);
   beam(a,b,.22,brown,wood);beam(a,V(x-1.32*i,h,z+1.32*j),.135,iron);beam(a,V(x+1.32*i,h,z-1.32*j),.135,iron)
  }
  tube(x,h,z,2.51,.21,brown,20);tube(x,h+1.83,z,2.21,3.62,0xc18d58,28,wood);
  for(let y of [.26,1.51,2.78,3.54])tube(x,h+y,z,2.26,.092,iron,28);
  tube(x,h+4,z,2.46,.77,iron,28,null,.06)
 }
 function trestle(z,h){
  const spans=[-34,-16,-7.7,7.7,16,32];
  for(let x of spans){
   solid(x,z,2.21,4.02,2.46,0xac9882);box(x,2.47,z,2.48,.24,4.23,brown,wood);
   for(const q of [0,1])for(const s of [-1,1])wall(x,z,q,s,q?1.105:2.01,0,1.25,.82,inkDark,facesLane(x,z,q,s));
   for(let s of [-1,1]){
    box(x,h*.5+.81,z+s*1.35,.31,h-1.65,.32,brown,wood);
    beam(V(x,2.64,z+s*1.33),V(x,h-.61,z-s*1.33),.23,brown,wood);
    for(let j of [-1,1])beam(V(x,3.23,z+s*1.35),V(x+j*4.4,h-.53,z+s*1.35),.28,brown,wood)
   }
  }
  for(let s of [-1,1]){
   box(0,h-.31,z+s*1.33,98,.66,.36,0x794730,wood);
   box(0,h+.21,z+s*.93,98,.16,.16,iron);
   box(0,h+1.32,z+s*1.72,98,.084,.084,iron);
   for(let i=-47;i<=47;i+=2.58)box(i,h+.61,z+s*1.72,.087,1.49,.087,iron)
  }
  for(let i=-47;i<=47;i+=.61)box(i,h+.08,z,.29,.15,4.1,brown,wood);
  for(let i=-2;i<=2;i++){
   let x=i*4.16,c=i%2?red:cyan;
   box(x,h+.78,z,4,.29,2.24,iron);box(x,h+1.48,z,3.81,1.29,2.21,c,paint);
   for(let s of [-1,1]){
    for(let k=-1.75;k<=1.8;k+=.875)box(x+k,h+1.49,z+s*1.115,.078,1.37,.09,iron);
    for(let t of [-1,1])blob(x+t*1.25,h+.535,z+s*.98,.39,.38,.14,black)
   }
   box(x,h+2.16,z,3.97,.106,2.33,iron)
  }
  sign(0,h-.635,z+1.83,5.03,1.27,'KIZIL VADİ')
 }
 function tunnel(x,z,w,d,id){
  const width=(w-4.73)*.5;
  for(let s of [-1,1])mesa(x+s*(w-width)/2,z,width,d,5.03,true);
  mesaCap();
  function mesaCap(){
   box(x,5.14,z,w-.26,1.46,d-.142,0xe6c8a7,cliff);
   for(let s of [-1,1]){
    box(x+s*.78,.063,z,.087,.09,d+8,iron);
    for(let i=-d/2;i<=d/2+.025;i+=d/5){
     box(x+s*2.25,2.16,z+i,.32,4.34,.32,brown,wood);
     box(x+s*2.25,.37,z+i,.37,.74,.37,iron);
     beam(V(x+s*2.27,3.11,z+i),V(x+s*1.28,4.1,z+i),.24,brown,wood)
    }
   }
   for(let i=-d/2;i<=d/2+.025;i+=d/5){
    box(x,4.21,z+i,5.42,.36,.37,brown,wood);
    box(x,3.95,z+i,.68,.13,.27,0xffca72,lamp)
   }
   for(let i=-d*.5-4;i<=d*.5+4;i+=.58)box(x,.038,z+i,2.11,.064,.21,brown,wood);
   sign(x,5.04,z+d/2+.041,3.5,.81,id===6?'BATI MADENİ':'DOĞU MADENİ','#423c35')
  }
 }
 function shed(x,z,w,d,h,c,id){
  const label=['KIZIL VADİ','ATÖLYE  02','CEVHER','OCAK  04','DEPO','DİKKAT'][id];
  building(x,z,w,d,h,c,false,id===3,signed.has(label));
  roof(x,z,w,d,h,0x504b46);
  sign(x,h-.85,z+d*.5+.11,2.87,.69,label)
 }
 function canyon(){
  for(let i=0;i<35;i++){
   let a=i*tau/35,r=range(63,95);
   mesa(cos(a)*r,sin(a)*r,range(17,43),range(14,28),range(11,37))
  }
  for(let s of [-1,1])for(let a of [0,1]){
   let x=a?37.52*s:0,z=a?0:37.52*s;
   for(let i=-36;i<=36;i+=3.6)box(x+(a?0:i),.61,z+(a?i:0),.16,1.22,.16,brown);
   for(let h of [.4,1])box(x,h,z,a?.11:75,.106,a?75:.11,brown);
   for(let i=-36;i<=36;i+=9)mesa(a?44*s:i,a?i:44*s,range(8,12),range(8,12),range(1.9,9.2))
  }
  trestle(4.6,7.06);waterTower(18.74,8.92,8.36);waterTower(-12.26,-5.13,9.61);
  tunnel(-25,-16.78,13.2,7.26,6);tunnel(25.17,12.41,10.85,7.92,7);
  shed(-10.6,22.9,8.4,7.23,5.01,0xed8965,1);
  shed(10.39,18.9,8.55,5.6,4.84,0x68b7b2,0);
  shed(-24.5,12.11,9.4,5.9,4.54,0xf2e7b1,4);
  shed(26.3,-26.75,7.35,6.08,5.17,0x79aea4,3);
  shed(-10.6,-25.62,6.44,7.15,4.8,0xd17657,2);
  shed(7.14,-8.8,8.18,5.52,5.11,0xe4caa7,5);
  mesa(-8.08,11.98,4.24,3.1,3.45,true);mesa(6.31,25.04,4.14,3.82,3.27,true);
  mesa(-28.48,24.45,3.95,6.82,4.32,true);mesa(-20.1,26.4,4.57,5.48,3.1,true);
  mesa(28.05,26.83,5.23,5.7,4.83,true);mesa(16.3,26.05,4.74,3.2,2.39,true);
  mesa(-5.5,-6.16,5.51,4.67,3.65,true);mesa(16.72,-9.1,4.52,6.76,4.91,true);
  mesa(-15.5,-16,3.78,5.91,3.35,true);mesa(3.53,-20.08,5.78,5.04,3.5,true);
  mesa(26.82,-10.86,6.39,4.42,3.72,true);mesa(-29.65,-28.22,5.7,6.49,3.85,true);
  mesa(10.93,-29.45,4.45,5.4,5.38,true);mesa(-19.38,-32.44,4.15,4.07,2.64,true);
  container(-30.92,-3.45,0,green,5.75);container(-12.14,1.14,0,red,5.63);container(-2.19,-13.25,0,cyan,5.83);
  container(20.8,31.52,0,red);container(31.52,-16.96,1,green);
  container(12.9,-20.62,0,ochre);container(-21.42,-25.08,0,red);
  barrier(-12.61,32.27,6.53,.91);barrier(4.52,10.62,4.84,.88);barrier(-18.89,-2.23,.76,5.5);
  barrier(20.29,1.22,.71,4.63);barrier(-29.86,7.34,4.4,.82);
  barrier(-25.34,31.54,6.35,.85);barrier(33.51,16.75,.75,5.1);barrier(-3.87,-28.73,.85,5.31);
  crate(-4.3,18.23,2);crate(-2.85,18.34);drums(-5.07,21.36,pi/2);
  crate(5.03,17.16);crate(4.82,18.51,2);crate(-17.57,20.23,2);crate(20.58,19.85);crate(28.97,21.47,2);
  crate(-24.06,19.24);crate(-30.63,15.91,2);crate(-31.1,-9.39,2);crate(-21.16,-7.31);
  crate(-11.32,-10.48);crate(-14.68,-21.82,2);crate(-5.06,-19.67);
  crate(14.84,-3.35);crate(18.46,-23.22);crate(28.79,-19.45);crate(6.96,-25.07,2);
  drums(-2.29,-3.07,0);drums(2.86,-10,pi/2);drums(25.66,-6.03,0);drums(7.76,14.79,0);
  const posts=[[-5.59,26.73],[-5.59,11.86],[-5.59,-1.7],[-5.59,-14.73],[-5.59,-26.34]];
  for(let i=0;i<posts.length;i++){
   const [x,z]=posts[i];pole(x,z);
   if(i)for(let a of [-1,0,1])wire(V(x+a*.78,7.31,z),V(posts[i-1][0]+a*.78,7.31,posts[i-1][1]),.61+.13*a,.014)
  }
  for(let [x,z,h] of [[-4.8,24.7,2.58],[3.85,24.52,2.32],[13.56,30.16,3.11],[-16.27,14.16,3.11],[-30.74,28.44,2.71],[32,10.53,2.21],[-9.81,-20.79,3.38],[19.11,-12.38,2.99],[20.28,6.84,2.84],[-32.15,-25.57,3.14]])cactus(x,z,h);
  for(let j=0;j<80;j++){
   const X=range(-35,35),Z=pick([-1,1])*37.58;
   let x=j%2?X:Z,z=j%2?Z:X;
   if(j%4===0)cactus(x,z,range(2.1,4),false);
   tufts(4,x,.46,z,range(1,2.4),range(.9,1.6))
  }
 }
  // Small windborne flecks simulate graupel, petals, salt spray or dust in one draw.
 function airborne(){
  const count=mill?196:solar?115:jungle?556:ice?1608:town?126:310,geo=keep(new T.BufferGeometry()),pos=new Float32Array(count*3);
  for(let j=0;j<pos.length;j++)pos[j]=rand();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  const mat=keep(new T.ShaderMaterial({
   uniforms:{time:weather,tint:{value:new T.Color(jungle?0xffe69e:ice?0xe1f5ff:town?0xcf2a65:rocky?0xe5b279:0xffffef)}},depthWrite:false,transparent:true,
   vertexShader:`uniform float time;varying float a;
   void main(){vec3 p=position*vec3(77.,13.,77.);
   p.x=mod(p.x+time*${ice?'1.8':'1.05'},77.)-38.5;
   p.y=mod(p.y+time*${ice?'-1.6':town?'-.77':'-.19'}*(.75+position.x),13.);
   p.z=p.z-38.5+sin(1.7*time+p.x+position.x*10.)*.57;
   vec4 v=modelViewMatrix*vec4(p,1.);float z=max(.5,-v.z);gl_Position=projectionMatrix*v;
   gl_PointSize=clamp((12.+22.*position.z)/z,1.,${jungle?'5.':town?'7.':'4.'});a=smoothstep(.35,2.,z)*(1.-smoothstep(19.,40.,z))*${ice?'.79':jungle?'.58':town?'.72':'.39'};}`,
   fragmentShader:`uniform vec3 tint;varying float a;
   void main(){gl_FragColor=vec4(tint,a*(1.-smoothstep(.18,.5,length(gl_PointCoord-.5))));
   #include <colorspace_fragment>
   }`
  }));
  let flecks=new T.Points(geo,mat);flecks.frustumCulled=false;root.add(flecks)
 }
 // Steel portal crane, catwalks, operator cab, tackle and suspended spreader.
 function crane(x,z,k=1,playable=false){
  const C=0xe18b20,H=12*k,W=8*k;
  for(const s of [-1,1]){
   let X=x+s*W;
   if(playable)block(X,z,1.47,5,1.37);
   box(X,.68,z,1.47,1.36,5,0x344353,paint);
   for(let j of [-1,1]){
    const b=V(X,1,z+j*2.03),t=V(X,H,z+j*1.1);
    beam(b,t,.58*k,C,paint);beam(V(X,1.5,z+j*2),V(X,H-1,z-j*1.25),.21*k,iron);
    beam(V(X,H-4.3,z+j*1.48),V(X-s*3.75,H,z+j*1.1),.39,C);
    box(X,1.21,z+j*1.86,1.55,.18,.86,ochre);
    box(X,H+.31,z+j*1.1,1.26*k,1.32*k,.55,C)
   }
   for(let i=-1;i<=1;i++)box(X,1.33,z+i*.63,1.5,.09,.24,white);
   for(let j=0;j<18;j++)box(X+s*.41,H*(j+3)/21,z,.078,.071,1.11,iron);
   for(let j of [-1,1])box(X+s*.41,H*.56,z+j*.47,.086,H*.9,.087,iron);
   tube(X,H+1.8,z,.15,.32,0xff8444,8,lamp);
   box(x,H,z+s*1.12,26*k,1.34*k,.56*k,C,paint);
   for(let j of [-1,1])box(x,H+j*.63*k,z+s*1.12,26.2*k,.15*k,.84*k,0x39485a);
   box(x,H+1.54*k,z+s*1.2,26*k,.074,.074,ochre);
   for(let j=-12;j<=12;j+=2)box(x+j*k,H+k,z+s*1.2,.066,1.06*k,.073,ochre);
   for(let j of [-1,1])box(X,H-.78,z+j*1.23,.86,.19,.55,white,lamp)
  }
  const X=x-3.76*k;
  box(X,H+.03,z,3.13*k,2.11*k,3.41*k,0x344d5f,paint);
  box(X+2.4*k,H-.83*k,z+1.82*k,2.12*k,1.88*k,1.82*k,ochre,paint);
  box(X+2.4*k,H-.69*k,z+1.84*k,2.17*k,1.26*k,1.83*k,0x2c4c5b);
  for(let i of [-1,1])for(let j of [-1,1])beam(V(X+i*1.35*k,H-.62,z+j),V(X+i*1.18*k,H-4.5,z+j*.75),.06,black);
  box(X,H-4.5,z,4.52*k,.61,1.92*k,ochre,paint);
  for(let i=-2;i<=2;i++)box(X+i*.83*k,H-4.5,z,.41,.63,1.97*k,black,paint,0,0,.34);
  if(playable)sign(x,H,z+1.424,5.2,1.13,'BUZ LİMANI','#194455')
 }
 function harbor(){
  const blue=0x265579,amber=0xef8b2c,steel=0x8eaab7,snow=0xeaf4ff;
  for(let i=0;i<44;i++){
   let a=tau*i/44,r=range(99,177),w=range(15,47),h=range(14,55),x=r*cos(a),z=r*sin(a);
   const base=primitive('peak',()=>new T.ConeGeometry(1,1,8,2,false));
   add(base,x,h*.5-5,z,w,h,.72*w,pick([0x627c96,0x384867,0x91aabd]),paint,0,a,-.03,26);
   add(base,x,h*.79-5,z,w*.49,h*.47,.37*w,snow,paint,0,a,-.01,22);
   blob(x*.63,-2.8,z*.63,6,4.2,7,pick([snow,0xbdd4e1]))
  }
  for(let s of [-1,1])for(let k of [0,1]){
   const x=k?s*37.6:0,z=k?0:s*37.6;
   for(let j of [.42,.91])box(x,j,z,k?.09:75,.11,k?75:.09,iron);
   for(let i=-36;i<=36;i+=4){
    let X=k?x:i,Z=k?i:z;
    box(X,.49,Z,.14,.98,.14,ochre);
    if(i%8===0){tube(X,.88,Z,.125,.29,amber,8,lamp);blob(X,.08,Z,range(.54,1.6),.43,.86,snow)}
   }
  }
  crane(0,0,1,true);crane(-23,-46,1.43);crane(53,20,1.4);
  function silo(x,z,r,h){
   block(x,z,r*1.86,r*1.86,h);
   tube(x,h/2,z,r,h,0xb1c3d2,20,paint);
   for(let j=0;j<6;j++)tube(x,h*(j+.46)/6,z,r+.048,.127,iron,20);
   tube(x,h-.92,z,r+.06,.69,amber,20);tube(x,h+.42,z,r+.17,.91,snow,20,paint,.43);
   for(let i of [-1,1])tube(x+i*.41,h*.5,z+r+.14,.047,h+.6,iron,6);
   for(let j=.37;j<h;j+=.47)box(x,j,z+r+.15,.85,.064,.08,iron)
  }
  silo(30,-4.1,2.4,10);silo(30.5,-13.7,2.2,8);silo(16.2,21,2.3,6.6);silo(-31,-3,2.23,6.4);
  for(let [x,z,w,d,h] of [[-12,20,8,8,6.21],[10,16,7,6,5.42],[-27,17,9,6,5.63],[-11,-9,8,6.27,5.2],[12,-23,7,6,6.56],[-21,-20,7,8,5.42],[29,-27,7,7,5.1]]){
   building(x,z,w,d,h,0x638096,false,true,x===-27);
   box(x,h+.12,z,w+.61,.27,d+.75,snow,paint);
   box(x,h-.39,z,w+.23,.29,d+.21,amber);
   box(x,3.37,z+d*.5+.34,1.42,.14,.23,white,lamp);
   sign(x,h-1.19,z+d*.5+.12,2.6,.65,x===-27?'TERSANE':'NORD   '+Math.round(Math.abs(x)),'#263745');
   for(let s of [-1,1])box(x+s*w*.49,h*.5,z,.27,h,d+.17,blue)
  }
  for(let [x,z,o,c] of [[-9,29,0,amber],[6,27,1,blue],[23,26,0,red],[-19,29,1,green],[30,13,1,blue],[20,4,0,red],[-13,2,1,red],[-23,-1,0,blue],[-29,29,1,blue],[10,-11,0,green],[-7,-25,0,blue],[20,-21,1,amber],[-30,-29,0,red],[30,32,0,green],[-29,-17,0,green]]){
   container(x,z,o,c);
   box(x,2.67,z,o?2.61:6.16,.13,o?6.16:2.61,snow,paint)
  }
  for(let [x,z,w,d] of [[-4,16,4,.8],[4,-7,.8,5],[3,8,4,.86],[-19,12,.86,5],[12,5,5,.84],[-29,5,.83,5],[-3,-16,.85,5],[23,-14,4,.81],[12,-31,6,.84],[-16,-32,4,.84],[-17,-12,4,.8],[19,18,3.6,.8],[24,31,4,.87],[-23,24,.86,4]])barrier(x,z,w,d);
  for(let [x,z,n] of [[-4,24,2],[-2.67,24],[4,19],[4,17.61,2],[-3,6,2],[4,-15,2],[-18,5,2],[26,8,2],[-23,-8,2],[27,-21],[7,-18],[17,-8,2],[5,-26,2],[-9,8],[33,24,2]])crate(x,z,n);
  drums(-4,-6);drums(15,29);drums(-16,-26);drums(-34,12);drums(17,-3);
  for(let b of blocks){
   if(b.h>2.4)for(let j=0;j<3;j++)blob(b.x+range(-.35,.35)*b.w,.016,b.z+b.d*.5,.42+rand()*.41,.16+rand()*.18,.38,snow)
  }
 }
 function village(){
  const wine=0x993131,teal=0x236260,stoneGold=0xe4c48e,clay=0xac4b30;
  const cream=0xfde4bc;
  function cypress(x,z,h,inside=true){
   if(inside){
    solid(x,z,1.46,1.46,.67,stoneGold,stone);box(x,.7,z,1.58,.12,1.58,white,paint);
    box(x,.77,z,1.36,.038,1.36,0x805232)
   }
   tube(x,h*.33,z,.14,h*.65,0x60442c,7,wood);
   for(let j=0;j<6;j++){
    let f=j/6,w=.88-f*f*.69;
    blob(x+range(-.09,.09),h*(.33+f*.7),z,w,h*(.23-f*.07),w*.87,pick([0x203e24,0x2e5022,0x466029,0x3b5428]))
   }
  }
  function canopy(x,z,y,w,c){
   for(let i=0;i<11;i++){
    const X=x+(i-5)*w/11;
    box(X,y,z+.72,w/11+.007,.057,1.56,i%2?cream:c,paint,.29);
    box(X,y-.34,z+1.45,w/11+.007,.26+(i%2)*.033,.04,i%2?cream:c,paint)
   }
   for(let s of [-1,1]){
    let X=x+s*w*.46;
    beam(V(X,y-.66,z),V(X,y-.23,z+1.46),.046,iron)
   }
  }
  function vine(x,z,h){
   for(let i=0;i<14;i++){
    let a=i/13,X=x+a*2.29,Y=h-.66*Math.sin(pi*a)+Math.sin(i*2)*.16;
    blob(X,Y,z,.45,.41,.38,0x35502a);
    for(let j=0;j<2;j++)blob(X+range(-.24,.25),Y+range(-.42,.1),z+.23,.26,.22,.26,pick([0x91204c,0xbf2d60,0xef5085,0x771649]))
   }
  }
  function home(x,z,w,d,h,i){
   const hue=pick([0xa65e42,0xe0ad66,0xf3d7a2,0xeeb290,0xedc289,0xf5e6ce]),trim=pick([teal,0x612c1a,0x385253,0x345042]);
   solid(x,z,w,d,h,hue,i%4===0?stone:paint);
   box(x,.42,z,w+.08,.84,d+.12,cream,stone);
   box(x,h-.18,z,w+.23,.24,d+.25,stoneGold,paint);
   roof(x,z,w,d,h,pick([clay,0xc26334,0x943728]));
   box(x+w*.29,h+d*.125,z-.37,1.11,d*.27,.89,cream,stone);
   box(x+w*.29,h+d*.26,z-.37,1.23,.14,.99,0xa17451);
   for(let s of [-1,1])for(let q of [0,1]){
    const W=q?d:w,D=q?w:d,n=W>8?3:2;
    const shutter=q&&n===2;
    wall(x,z,q,s,D/2,n===3?W/6:shutter?.19:0,1.74,Math.min(.88,W/n-(shutter?1.99:1.71)),
     hue===0xa65e42?inkLight:inkDark,!q&&x===-24&&z===4?s<0:facesLane(x,z,q,s));
    function f(u,y,offset,a,b,t,c,m){
     const o=(D*.5+offset)*s;
     box(x+(q?o:u),y,z+(q?u:o),q?t:a,b,q?a:t,c,m)
    }
    for(let side of [-1,1])f(side*(W/2-.17),h*.49,.055,.39,h*.98,.14,cream,stone);
    for(let level=0;level<2;level++){
     if(level&&h<5.9)break;
     for(let j=0;j<n;j++){
      let u=W*((j+.5)/n-.5),door=!level&&!q&&j===0,y=door?1.25:1.72+level*2.94,b=door?2.53:1.53;
      f(u,y,.046,1.35,b+.22,.132,cream,stone);
      f(u,y,.13,1.12,b,.065,door?trim:0x27302d,door?wood:rand()<.38?wGlass:null);
      f(u,y,.17,.061,b,.067,trim);f(u,y+.28,.17,1.2,.068,.07,trim);
      f(u,y+b*.5+.107,.13,1.57,.17,.27,stoneGold,paint);
      if(!door){
       f(u,y-b*.5-.057,.17,1.55,.16,.35,white,paint);
       if(level||j===0)for(let t of [-1,1])f(u+t*.858,y,.117,.48,b,.088,trim,wood)
      }else f(u+.37,1.13,.205,.06,.24,.12,ochre)
     }
    }
   }
   if(i%3!==2)canopy(x,z+d*.5,3.16,w*.86,[wine,teal,0xad532f][i%3]);
   if(i%3===1)vine(x-w*.42,z+d*.5+.15,h-.76);
   if(i%2===0&&h>5.9){
    const Z=z+d*.5+.53;
    box(x,3.79,Z,w*.78,.17,1,cream,stone);box(x,4.73,Z+.46,w*.78,.061,.066,iron);
    for(let u=-w*.36;u<=w*.37;u+=.38)box(x+u,4.25,Z+.46,.039,.94,.038,iron)
   }
  }
  function arch(x,z,w,h){
   const r=w*.5-.64,Y=h-r,cap=Y+r+.65;
   for(let s of [-1,1]){
    let X=x+s*(w*.5);
    solid(X,z,1.28,2.4,h,cream,stone);
    for(const t of [-1,1])wall(X,z,1,t,.64,0,1.48,.78,inkDark,t===-s);
    box(X,Y,z,1.6,.32,2.6,stoneGold,paint);
    box(X,.42,z,1.48,.84,2.52,stoneGold,stone)
   }
   for(let j=0;j<19;j++){
    const a=(j+.5)*pi/19,X=x+cos(a)*(r+.31),y=Y+sin(a)*(r+.31);
    box(X,y,z,(j===9?.84:.63),(r+.36)*pi/19,2.6,j===9?white:stoneGold,stone,0,0,a);
    let yy=Y+r*Math.sqrt(Math.max(0,1-((j-9)/9.5)**2))+.38;
    box(x+(j-9)*r/9.5,(yy+cap)*.5,z,r/9.5+.015,cap-yy,2.34,cream,stone)
   }
   box(x,cap,z,w+1.6,.4,2.76,cream,paint);box(x,cap+.29,z,w+1.74,.22,2.86,clay,paint);
   box(x,h-.21,z,1.1,.12,.44,ochre,lamp)
  }
  // Square tower, open belfry, four clock faces and bronze cupola.
  function tower(x,z){
   solid(x,z,4.3,4.3,11.85,cream,stone);
   for(const q of [0,1])for(const s of [-1,1])wall(x,z,q,s,2.15,0,1.94,1.06,inkDark,q?facesLane(x,z,q,s):s<0);
   for(let y of [.31,3.78,7.32,11.75,15.11]){
    box(x,y,z,4.83,.37,4.83,stoneGold,paint);box(x,y+.24,z,4.56,.16,4.56,white)
   }
   for(let s of [-1,1])for(let t of [-1,1])box(x+s*1.84,7.47,z+t*1.84,.71,14.94,.71,cream,stone);
   tube(x,13.83,z,.92,1.74,0x86542f,18,paint,.47);tube(x,12.95,z,1.14,.26,ochre,18);
   tube(x,16.62,z,3.58,2.8,0x45756a,8,paint,.19);tube(x,18.25,z,.14,1.1,ochre,8);
   const c=canvas(256);c.fillStyle='#4c372b';c.fillRect(0,0,256,256);
   c.fillStyle='#ffeece';c.beginPath();c.arc(128,128,119,0,tau);c.fill();
   c.fillStyle='#231a17';c.translate(128,128);
   for(let i=0;i<12;i++){c.rotate(pi/6);c.fillRect(-4,-112,8,21)}
   c.rotate(-.89);c.fillRect(-5,-69,10,78);c.rotate(1.96);c.fillRect(-4,-92,8,114);
   const face=texture(c);face.userData.panel=true;
   for(let i=0;i<4;i++){
    let a=i*pi*.5;
    add(primitive('board',()=>new T.PlaneGeometry()),x+sin(a)*2.16,9.46,z+cos(a)*2.16,2.72,2.72,1,white,face,0,a)
   }
   sign(x,4.64,z+2.21,2.89,.75,'SAFRAN','#692e26')
  }
  for(let i=0;i<38;i++){
   const a=i*tau/38,r=range(89,164),X=cos(a),Z=sin(a),H=range(13,44);
   blob(X*r,-7,Z*r,42,H,35,0x74845c);
   const k=range(48,65),h=range(6,21),x=X*k,z=Z*k;
   box(x,h*.5-3,z,9,h,8,pick([cream,0xcc916b,0xecc285]),paint);
   box(x,h-2.9,z,9.42,.58,8.32,clay);
   for(let j=-3;j<=3;j+=2)box(x+j,h-5.2,z,1.1,1.87,8.09,0x493527,rand()<.3?wGlass:null)
  }
  for(const s of [-1,1])for(const q of [0,1]){
   const x=q?s*37.5:0,z=q?0:s*37.5;
   box(x,.58,z,q?.65:75,1.16,q?75:.65,cream,stone);
   perimeter(x,z,q,s,.325,6,.58);
   box(x,1.18,z,q?.77:75,.21,q?75:.77,stoneGold,paint);
   for(let i=-36;i<=36;i+=6){
    box(q?x:i,.78,q?i:z,.88,1.56,.88,cream,stone);
    if(rand()>.58)cypress(q?x*1.038:i,q?i:z*1.038,range(5,11),false)
   }
  }
  tower(-2,-5);arch(23,5,10,7.6);arch(0,18,10.7,7.9);arch(-23,-4,10.7,7);
  let i=0;
  for(let a of [[-10,22,7,8,7.1],[10,23,8,7,6.7],[-22,22,8,7,6.6],[27,24,7,9,7.2],[-31,18,6,7,4.35],[30,13,7,6,6.29],[-11,5,7,7,6.55],[12,3,7,6,7.14],[-24,4,9,6.8,5],[-11,-12,7,7,6.54],[7,-8,6,6,6.1],[24,-7,9,8,7.29],[-26,-14,8,7,5.12],[-22,-24,8,7,6.32],[-8,-25,8,7,6.35],[11,-23,8,8,4.86],[28,-26,7,7,6.82]])home(...a,i++);
  for(let [x,z,h] of [[-4.6,26,6],[4.8,22,6.6],[4.6,9,5.1],[-6,1,5.2],[17,8,6.7],[-17,15,5.8],[18,-12,6.3],[31,-17,4.6],[-28,-9,5.1],[-21,-19,6.32],[-13,-21,4.6],[6,-29,7.7],[28,30,6],[33,0,7],[-30,27,6]])cypress(x,z,h);
  for(let [x,z,w,d] of [[-3.7,12,3,.73],[4.7,1,.8,3],[16,-5,.8,4],[-18,2,.8,3],[-21,16,5,.8],[22,14,4,.8],[18,25,.82,4],[-11,31,5,.8],[10,30,4,.8],[2,-17,5,.8],[-2,-23,.7,4],[18,-23,.8,5],[-16,-14,.8,4],[-31,-23,.73,4],[-32,-2,3,.7],[29,-20,4,.8]]){
   solid(x,z,w,d,1.06,cream,stone);box(x,1.11,z,w+.12,.16,d+.12,stoneGold,paint)
   lowWalls.push([x,z,w,d]);
  }
  for(let a of [[3,15,2],[4.36,15],[-5,20,2],[-19,8],[17,15],[22,21,2],[-31,10,2],[8,-15,2],[-12,-18],[7,-29,2],[17,-28],[-23,-10,2],[30,-2],[-33,30],[22,-13],[2,-2],[-18,30,2]])crate(...a);
  sign(-24,4.18,7.64,3.08,.72,'ÇARŞI','#263f38');
  sign(12,5.44,6.26,3.15,.7,'BAHARAT','#663326');
  for(let [x,z,w] of [[0,22,17],[0,24,17],[0,7,22],[-18,4,17],[18,-8,19],[-17,-12,18],[0,-24,20]]){
   wire(V(x-w*.5,5.72,z),V(x+w*.5,5.72,z),1.16,.028);
   for(let j=1;j<14;j++){
    let a=j/14,X=x+w*(a-.5),y=5.7-1.16*sin(pi*a),c=pick([wine,cream,teal,ochre]);
    if(j%3)tube(X,y-.31,z,.029,.62,c,4,paint,11);
    else {box(X,y-.14,z,.13,.19,.13,black);tube(X,y-.38,z,.11,.32,cream,6,lamp)}
   }
  }
 }

 // A second, low-cost light pass in pavement space survives even in canvas mode.
 const pools=[];
 function wetRoad(a){
  a.fillStyle='#1b2331ec';a.fillRect(-40,-40,80,80);
  for(let i=0;i<370;i++){
   a.fillStyle=pick(['#19243666','#4d57712b','#17223855']);a.beginPath();
   a.ellipse(range(-40,40),range(-40,40),range(.45,4),range(.15,.84),range(-.1,.1),0,tau);a.fill()
  }
  for(let q of [0,1]){
   a.save();a.rotate(q*pi/2);
   for(let side of [-1,1]){
    a.fillStyle='#c7ced398';a.fillRect(5.5*side,-40,.11,80);
    a.fillStyle='#f7be3690';a.fillRect(.108*side,-40,.077,80);
    for(let k=0;k<12;k++){a.fillStyle='#cad3dacc';a.fillRect(k*.87-5.04,9*side-1.4,.47,2.8)}
    for(let k=-36;k<36;k+=3)if(Math.abs(k)>10){
     a.fillStyle='#c2d0dc9e';a.fillRect(side*3.07,k,.12,1.26)
    }
   }
   a.restore()
  }
  a.fillStyle='#28303c';a.fillRect(-5.73,-5.73,11.46,11.46);
  a.globalCompositeOperation='lighter';
  for(const [x,z,c,h] of pools){
   const col='#'+c.toString(16).padStart(6,'0');
   a.save();a.translate(x,z);a.scale(1,h);
   const halo=a.createRadialGradient(0,0,.1,0,0,4.7);
   halo.addColorStop(0,col+'ae');halo.addColorStop(.44,col+'53');halo.addColorStop(1,col+'00');
   a.fillStyle=halo;a.fillRect(-5,-5,10,10);
   for(let j=0;j<62;j++){
    const dz=range(-4.7,4.7);
    a.fillStyle=col+pick(['36','29','41','14']);a.fillRect(range(-.85,.85),dz,range(.11,.54),range(.033,.19))
   }
   a.restore()
  }
  a.globalCompositeOperation='source-over'
 }
 // Reflected camera rays strike virtual banks of signs and the pedestrian bridge.
 // No second draw of the scene, offscreen framebuffer or SSR traversal.
 function wetSurface(m){
  m.shininess=70;m.specular.setHex(0x314867);m.bumpScale=.012;
  m.customProgramCacheKey=()=> 'wetStreet3';
  m.onBeforeCompile=s=>{
   s.uniforms.drops={value:sky};s.uniforms.rainClock=weather;
   s.vertexShader='varying vec3 wetWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wetWorld=(modelMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader=`uniform float rainClock;uniform sampler2D drops;varying vec3 wetWorld;
    vec3 marquee(vec2 p,vec2 ray,float rough,float width){
     float side=ray.x<0.?-1.:1.;
     float span=(side*width-p.x)/(side*max(.012,abs(ray.x)));
     float lx=p.y+ray.y*span;
     float neon=(1.-smoothstep(.43,1.57,abs(span-3.43+rough*.51)))+.35*(1.-smoothstep(.03,.63,abs(span-6.2)));
     float cut=smoothstep(.04,.12,abs(fract((lx+1.3)*.088)-.5));
     return mix(vec3(.012,.49,.86),vec3(.97,.019,.09),step(0.,ray.x))*cut*neon;
    }
   `+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 wetXZ=wetWorld.xz;
     vec2 wetRay=(wetXZ-cameraPosition.xz)/max(.25,cameraPosition.y);
     float ripple=texture2D(drops,wetXZ*vec2(.6,2.)+vec2(.01,rainClock*.21)).r;
     float tide=texture2D(drops,wetXZ*.14).r, rough=(ripple-.5)*1.87;
     float pool=smoothstep(.16,.62,tide+.23*ripple);
     vec3 street=marquee(wetXZ,wetRay,rough,6.75)+marquee(wetXZ.yx,wetRay.yx,rough,6.6)*.57;
     float height=(wetXZ.y-2.)/max(.1,-wetRay.y);
     float stripe=1.-smoothstep(.07,.89,abs(height-5.77+rough*.33));
     street+=vec3(.028,.62,.86)*stripe*step(wetRay.y,0.)*step(abs(wetXZ.x+wetRay.x*height),9.);
     outgoingLight+=pool*(.23+.27*ripple)*street+vec3(.024,.056,.097)*pool;
     #include <opaque_fragment>`);
  }
 }
 function rainfall(){
  const points=[],g=keep(new T.BufferGeometry());
  for(let i=0;i<1680;i++){
   const x=rand(),y=rand(),z=rand();points.push(x,y,z,x,y+1,z)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const mat=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:weather},
   vertexShader:`uniform float time;varying float alpha;
   void main(){
    float h=floor(position.y);
    vec3 p=vec3(mod(74.*position.x+time*.73,74.)-37.,mod(fract(position.y)*16.-time*(8.+3.*position.z),16.),74.*position.z-37.)+h*vec3(-.021,.26,.008);
    vec4 view=modelViewMatrix*vec4(p,1.);
    alpha=(.095+.28*h)*smoothstep(.45,2.,-view.z)*(1.-smoothstep(16.,37.,-view.z));
    gl_Position=projectionMatrix*view;
   }`,fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.58,.76,.98,alpha);}`
  }));
  const rain=new T.LineSegments(g,mat);rain.frustumCulled=false;root.add(rain)
 }
 function downtown(){
  const blue=0x0adcff,pink=0xff1748,amber=0xffb23a,alloy=0x465368,dark=0x192337;
  const glow=keep(new T.MeshBasicMaterial({vertexColors:true}));
  const c=canvas(512);c.fillStyle='#10182a';c.fillRect(0,0,512,512);
  for(let i=0;i<16;i++)for(let j=0;j<8;j++){
   const x=i*32,y=j*64;
   const lit=rand()>.73;
   c.fillStyle=lit?pick(['#caecfc','#f1cf93','#719dba','#89bcc9']):pick(['#15293d','#142335','#21344b','#0f1b2b']);
   c.fillRect(x+1,y+2,30,56);c.fillStyle='#1a2d48a9';c.fillRect(x+1,y+2,30,lit?range(4,39):14);
   c.fillStyle='#62859c66';c.fillRect(x+2,y+3,2,54);
   c.fillStyle='#070e20cc';c.fillRect(x+1,y+42,30,2);
   if(lit){
    c.fillStyle='#e0f6ff98';c.fillRect(x+4,y+24,22,2);
    c.fillStyle='#141f3fc8';for(let k=0;k<4;k++)c.fillRect(x+2+7*k,y+44,5,-rand()*9)
   }
  }
  grain(c,13);
  const glass=keep(new T.MeshBasicMaterial({map:texture(c),vertexColors:true}));glass.userData.tiled=true;
  for(let i=0;i<62;i++){
   let a=i*tau/62,d=range(56,107),x=cos(a)*d,z=sin(a)*d,w=range(8,17),h=range(12,95),t=range(9,17);
   box(x,h*.5-2,z,w,h,t,pick([0x7498bb,0xe7eaff,0xbacfde,0x8e87a4]),glass,0,0,0,22);
   box(x,h-2,z,w+.22,.58,t+.22,0x131926);
   if(i%3===0){
    tube(x,h+1.7,z,.11,7.7,alloy);tube(x,h+5.7,z,.23,.44,pink,6,glow);
    box(x,h-3.1,z,w+.12,.23,t+.11,i%2?pink:blue,glow)
   }
  }
  for(let q of [0,1])for(let side of [-1,1]){
   const x=q?37.58*side:0,z=q?0:37.58*side;
   box(x,.55,z,q?.67:75,1.1,q?75:.67,alloy,paint);
   perimeter(x,z,q,side,.335,7,.57);
   box(x,1.11,z,q?.72:75,.077,q?75:.72,blue,glow);
   for(let j=-35;j<=35;j+=7)box(q?x:j,.71,q?j:z,.81,1.42,.81,dark)
  }
  const names=['NOX','OSLO • 9','ATLAS','NEON','M  03','KAFE 77','BLOK','STÜDYO','PASAJ','TEKNO','MİRA','GECE'];
  function shop(x,z,w,d,h,n){
   const accent=n%2?pink:blue;
   block(x,z,w,d,h);box(x,h*.5+1.32,z,w,h-2.64,d,white,glass,0,0,0,23);
   box(x,1.53,z,w,3.06,d,0x183243,paint);
   for(let H of [.29,2.91,h-.27])box(x,H,z,w+.16,.53,d+.16,dark);
   for(let H of [2.73,4.13,h-.55])box(x,H,z,w+.22,.089,d+.22,accent,glow);
   for(let i of [-1,1])for(let q of [0,1]){
    const W=q?d:w,D=q?w:d;
    function f(u,y,l,a,b,t,col,m){
     const off=(D/2+l)*i;box(x+(q?off:u),y,z+(q?u:off),q?t:a,b,q?a:t,col,m)
    }
    const count=Math.floor(W/1.65);
    // Reserve an opaque street-level panel below the existing shop sign.
    const onSign=signed.has(names[n%names.length]);
    const marked=onSign?(q?i*x>0:i<0):facesLane(x,z,q,i),panel=Math.floor(count/2);
    for(let j=0;j<count;j++){
     const u=(j+.5)*W/count-W*.5;
     if(j===panel){
      const span=W/count;
      wall(x,z,q,i,D/2+.053,u,1.58,.88,0xd6e7ed,marked);
      if(marked){
       f(u,1.54,.025,span-.14,2.27,.056,0x213849,paint);
       f(u,2.58,.087,span-.28,.036,.048,accent,glow);
       continue
      }
     }
     f(u,1.54,.025,W/count-.14,2.27,.056,0x7c90ac,glass);
     f(u,1.54,.077,.059,2.31,.041,alloy);
     f(u,2.58,.087,1.12,.036,.048,j%3?0xcefcff:amber,glow);
     f(u,1.18,.079,W/count,.065,.034,alloy)
    }
    f(0,3.44,.08,W,1.14,.18,dark,paint);
    f(0,4.39,.23,W+.42,.15,.84,alloy);
    if((!q&&i===1)||(q&&i*x<0)){
     const angle=q?pi*.5*i:0;
     sign(x+(q?i*(D/2+.19):0),3.46,z+(q?0:D/2+.19),Math.min(5.4,W-.43),1.12,names[n%names.length],'#10162b',n%2?'#ff5276':'#5eebff',angle);
     pools.push([x+(q?i*(D/2+1.25):0),z+(q?0:D/2+1.25),accent,1.27])
    }
   }
   for(let i of [-1,1])for(let j of [-1,1]){
    const X=x+i*w*.5,Z=z+j*d*.5;
    box(X,h*.5,Z,.31,h,.31,dark);
    box(X,2.12,Z,.34,3.65,.34,alloy);
    if(i===j)box(X,h*.5+1.71,Z,.34,h-4.6,.34,accent,glow)
   }
   for(let i=5.82;i<h-.2;i+=3.16)box(x,i,z,w+.18,.18,d+.18,alloy);
   box(x,h+.65,z,w*.45,1.29,d*.62,alloy,paint);
   // Split-system condensers, ducts, fire escapes on the back side.
   for(let j=0;j<2;j++){
    const sx=x+(j-.5)*w*.58,Z=z+d*.5;
    box(sx,5.56,Z+.32,1.39,.83,.58,0x7c8a9a,paint);
    for(let k=-2;k<=2;k++)box(sx,5.56+k*.13,Z+.63,1.16,.077,.06,dark);
    tube(sx+.51,4.81,Z+.35,.051,1.12,alloy,6)
   }
   for(let k=0;k<h-4;k+=2.95){
    const zBack=z-d*.5-.63;
    box(x,3.35+k,zBack,w*.46,.145,1.26,alloy,paint);
    box(x,4.27+k,zBack-.56,w*.46,.064,.06,iron);
    for(let j=-3;j<=3;j++)box(x+j*.071*w,3.84+k,zBack-.56,.06,1.03,.062,iron)
   }
  }
  let n=0;
  for(let a of [[-11,23,9,9,14],[11,14,8,7,18],[-11,6,8,7,21],[11,28,9,7,11],[-27,30,10,7,15],[26,20,8,8,25],[-29,19,9,6,17],[30,1,8,8,11],[-27,4,8,6,15],[11,-10,8,7,14],[-11,-8,8,8,12],[23,-24,8,6,17],[-24,-16,8,7,19],[9,-23,8,8,23],[-12,-24,10,8,13],[-28,-29,8,8,18]])shop(...a,n++);
  // Steel pedestrian bridge and elevated metro signage.
  for(let [x,z,w,label] of [[0,2,18,'NEON MERKEZ'],[-22,-5,12,'M  •  METRO'],[21,8,8.8,'PASAJ']]){
   const color=x===0?blue:pink;
   for(let side of [-1,1]){
    const X=x+side*w/2;
    solid(X,z,.82,1.94,5.72,alloy);box(X,2.41,z,.87,4.69,2.01,dark);
    box(X,1.22,z,.92,.33,2.06,color,glow);
    beam(V(X,3,z),V(X-side*1.91,5.1,z),.35,alloy);
    box(x,5.6,z+side*1.29,w,1.48,.16,dark);
    for(let h of [4.86,6.32])box(x,h,z+side*1.31,w,.088,.23,color,glow);
    for(let j=0;j<12;j++)box(x+w*((j+.5)/12-.5),5.56,z+side*1.34,.138,1.39,.12,alloy)
   }
   box(x,5,z,w,.32,2.72,dark);
   sign(x,5.62,z+1.44,6.3,1.31,label,'#112242',x?'#ff6888':'#80feff');
   pools.push([x,z+1,color,1.45]);
   // Low-profile lamps underneath the bridge.
   for(const col of [-1,0,1])box(x+col*w*.32,4.79,z,1.36,.09,.49,0xe2f5ff,glow)
  }
  function van(x,z,c){
   block(x,z,2.06,4.55,1.96);
   box(x,.64,z,2.05,.67,4.55,c,paint);
   box(x,1.38,z-.27,1.99,.99,3.78,c,paint);
   box(x,1.88,z-.29,1.92,.174,3.72,c,paint);
   box(x,1.36,z+.97,2.03,.71,1.46,0x284057);
   box(x,.88,z+1.98,2,.3,.64,c,paint);
   box(x,.62,z+2.29,1.87,.46,.077,dark);
   for(let j=0;j<4;j++)box(x,.47+j*.069,z+2.33,.83,.043,.05,0x687682);
   for(let s of [-1,1]){
    box(x+s*.726,.76,z+2.33,.42,.21,.06,0xffeab9,glow);
    box(x+s*.865,.92,z-2.29,.24,.55,.088,pink,glow);
    box(x+s*.94,1.34,z+1.59,.13,.89,.22,c);
    box(x+s*1.12,1.24,z+1.33,.29,.17,.26,dark);
    box(x+s*1.013,.93,z-.42,.036,.15,3.37,amber);
    for(let y of [-1.38,1.38]){
     const g=primitive('wheel',()=>new T.CylinderGeometry(1,1,1,14));
     add(g,x+s*.94,.39,z+y,.39,.24,.39,0x111620,null,0,0,pi*.5);
     add(g,x+s*1.071,.39,z+y,.23,.044,.23,0x718594,null,0,0,pi*.5)
    }
   }
   pools.push([x,z+2.64,0xffdaa3,.94])
  }
  van(-3.58,22,0x415775);van(3.52,12,0xd59714);van(-3.31,-9,0xbebdba);van(3.56,-22,0xb33631);van(-17,-1,0xca9a45);van(19,-4,0x4c6888);van(-32,-13,0x39475e);
  for(let x of [-5.5,5.5])for(let z of [-29,-16,8,19,29]){
   const side=Math.sign(x);
   block(x,z,.48,.48,5.31);tube(x,2.7,z,.12,5.4,dark,8);
   tube(x,.53,z,.24,1.06,alloy,8);tube(x,.89,z,.25,.1,amber,8,glow);
   box(x-side*.92,5.3,z,2.06,.19,.28,alloy);
   box(x-side*1.63,5.16,z,1.18,.12,.35,0xcaf5ff,glow);
   box(x,3.41,z,.67,1.53,.64,dark);
   for(let i=-1;i<2;i++)box(x,3.41+.46*i,z+.321,.37,.37,.03,i!==side?0x343138:i===1?pink:0x31fa93,glow);
   pools.push([x-side*.43,z,side===1?pink:blue,1.36])
  }
  for(let a of [[3.74,23,1,4.44],[-3.1,8,3,.86],[12,6,4,1],[-22,20,1,4],[-20,-24,4,.81],[20,22,.83,4],[12,-16,4,.8],[-9,-16,4,.89],[-31,-4,1,4],[29,10,.87,4],[-4,-28,1,4],[30,-15,1,4],[18,32,4,.8]])barrier(...a);
  for(let a of [[-18,17,2],[17,27,2],[6,0],[4,-8,2],[-17,-15,2],[17,-23,2],[4,32],[-33,11,2],[18,14],[31,-21],[32,29,2],[-12,15,2]])crate(...a)
 }
 function forestFloor(a){
  a.fillStyle='#63482f8a';a.fillRect(-40,-40,80,80);
  for(let i=0;i<320;i++){
   let x=range(-39,39),z=range(-40,40);
   if(Math.abs(x)<3&&rand()<.8)continue;
   let r=range(.32,4.57),g=a.createRadialGradient(x,z,.021,x,z,r);
   g.addColorStop(0,pick(['#58432ab1','#414824e4','#475f22dc','#4b5840a1']));g.addColorStop(1,'#47583600');
   a.fillStyle=g;a.fillRect(x-r,z-r,r*2,r*2)
  }
  for(let j=-12;j<=12;j++)for(let s of [-1,1]){
   a.save();a.translate(s*2.64,j*3);a.rotate(pi/4);
   a.fillStyle='#423d2ae0';a.fillRect(-.43,-.43,.86,.86);
   a.fillStyle='#c49c54';a.fillRect(-.21,-.21,.42,.42);a.restore()
  }
  for(const b of blocks){
   for(let j=0;j<82;j++){
    const x=b.x+range(-1,1)*(.86+b.w*.5),z=b.z+range(-1,1)*(.91+b.d*.5);
    a.fillStyle=pick(['#29562789','#4061276d','#7e86276e','#9d814d53']);
    a.beginPath();a.ellipse(x,z,range(.05,.76),range(.06,.31),rand()*pi,0,tau);a.fill()
   }
  }
  for(let j=0;j<1482;j++){
   a.fillStyle=pick(['#a87029af','#95753cd8','#324a21d1','#cec4557a']);
   a.beginPath();a.ellipse(range(-38,38),range(-38,38),range(.053,.15),.032,pi*rand(),0,tau);a.fill()
  }
  for(let pt of control){
   for(let i=0;i<4;i++){
    a.lineWidth=i===2?.39:.14;a.strokeStyle=i===2?'#372e22b2':'#d9ab4fb2';
    a.beginPath();a.arc(pt.x,pt.z,3+i*.37,0,tau);a.stroke()
   }
   for(let i=0;i<28;i++){
    a.save();a.translate(pt.x,pt.z);a.rotate(i*pi/14);
    a.fillStyle='#e0b361';a.fillRect(-.047,3.63,.097,.21);a.restore()
   }
  }
 }
 function temple(){
  const ivory=0xd3b685,sage=0x8e9168,moss=0x637e3a,jade=0x254a3e,rock=0x93856a,gold=0xe6ad4e;
  const vein=canvas(512);vein.drawImage(stone.image,0,0);
  for(let i=0;i<410;i++){
   const x=rand()*512,y=rand()*512;
   for(let j=0;j<15;j++){
    vein.fillStyle=pick(['#345b28a9','#6b7b2668','#74864772','#1d251b3e']);
    vein.fillRect(x+range(-9,9),y+range(-7,7),range(1,13),range(1,7))
   }
  }
  const old=texture(vein);
  const fronds=keep(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  // Each folded leaf follows its own arched spine. Saw-toothed edges split the leaflets.
  function frond(dense){
   const N=dense?11:5,pos=[],idx=[];
   for(let i=0;i<=N;i++){
    let t=i/N,h=t*(1.85-2.12*t),w=Math.pow(sin(t*pi),.65)*.48*(dense&&i%2?.69:1);
    const k=i*3;
    pos.push(w,h-w*.49,t-.35*w,0,h,t,-w,h-w*.44,t-.27*w);
    if(i>0)idx.push(k-3,k-2,k,k-2,k+1,k,k-2,k-1,k+2,k+2,k+1,k-2)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g
  }
  function palm(x,z,H,inside=true){
   if(inside)block(x,z,.72,.72,H);
   const dx=range(-1.14,1.14),dz=range(-.8,.8);
   let a=V(x,-.11,z);
   for(let j=1;j<=5;j++){
    let f=j/5,u=f*f,b=V(x+dx*u,H*f,z+dz*u);
    beam(a,b,.49-.24*f,0x765135,wood);a=b
   }
   for(let i=0;i<(inside?11:8);i++){
    const angle=i*2.4,r=range(2.77,4.55);
    add(primitive('palm-leaf',()=>frond(true)),a.x,a.y,a.z,range(1.1,1.72),2.4,r,pick([0x3c6822,0x55772e,0x6b853a,0x224e22,0x214623]),fronds,range(-.54,.55),angle,range(-.3,.3))
   }
   for(let i=0;i<3;i++)blob(a.x+cos(i*2.09)*.19,H-.21,a.z+sin(i*2.09)*.19,.2,.26,.2,0x715234)
  }
  function fern(x,z,y,r){
   for(let j=0;j<6;j++)add(primitive('fern-leaf',()=>frond(false)),x,y,z,r*.59,r*.62,r*range(.7,1.22),pick([0x2b5620,0x789133,0x3f731e,0x669031]),fronds,range(-.88,-.21),2.4*j)
  }
  function tendrils(x,y,z,n){
   for(let i=0;i<n;i++){
    const X=x+range(-1.11,1.11),l=range(.61,2.61);
    beam(V(X,y,z),V(X+.092,y-l,z),.037,0x29401d);
    for(let j=0;j<6;j++)box(X+(.024+j*.01)+(j%2?-.075:.075),y-l*j/6,z+.069,.142,.225,.082,pick([moss,0x426017,0x293f18]),null,0,0,j%2?.61:-.64)
   }
  }
  function mask(x,y,z,k){
   function b(X,Y,Z,w,h,d,c){box(x+k*X,y+k*Y,z+k*Z,w*k,h*k,d*k,c,old)}
   b(0,0,0,1.94,2.3,.57,rock);b(0,-1,.26,1.39,.61,.69,ivory);
   b(0,.14,.42,.38,1.21,.82,ivory);b(0,-.36,.44,.57,.28,.71,ivory);
   b(0,-.83,.59,1.11,.12,.28,jade);b(0,-.69,.61,.81,.14,.31,ivory);
   for(let s of [-1,1]){
    b(.61*s,.12,.33,.63,.49,.21,jade);
    b(.59*s,.11,.44,.44,.092,.061,gold);b(.57*s,.52,.56,.77,.37,.55,ivory);
    b(.61*s,-.33,.26,.63,.44,.47,rock);b(1*s,-.06,.03,.27,1.46,.59,ivory);
    b(.93*s,.92,.26,.42,.72,.49,gold)
   }
   b(0,1.23,.12,2.23,.39,.63,ivory);b(0,1.57,.15,1.32,.37,.62,jade);
   box(x,y+k*1.56,z+.55*k,.46*k,.46*k,.17*k,gold,null,0,0,pi*.25)
  }
  function gate(x,z,w,h){
   for(let s of [-1,1]){
    const X=x+w*.5*s;
    solid(X,z,2.48,2.74,h,rock,old);
    for(const t of [-1,1])wall(X,z,1,t,1.24,0,1.69,.92,inkLight,t===-s);
    for(let j of [.24,.72,h-1.43,h-.66])box(X,j,z,2.78,.32,3.04,ivory,stone);
    for(let j of [-1,1]){
     box(X+.86*j,h*.51,z, .24,h-1,2.94,ivory,old);
     box(X,h*.52,z+1.4*j,1.13,h-1.53,.18,jade,old);
     for(let d=1.48;d<h-1.46;d+=1.11)box(X,d,z+1.54*j,.51,.51,.17,gold,paint,0,0,pi*.25)
    }
    fern(X,z,h+1.42,1.2);tendrils(X,h+1.21,z+1.83,4)
   }
   for(let j=0;j<5;j++)box(x,h-.57+j*.45,z,w+3.5-j*.36,.46,3.5-j*.12,[ivory,jade,gold,ivory,moss][j],old);
   for(let t=-3;t<=3;t++)box(x+t*w*.154,h-.65,z,1.12,.61,3.71,rock,stone);
   mask(x,h+.38,z+1.83,1.26);
   for(let t=0;t<4;t++)box(x,h+1.67+t*.48,z,5.79-.94*t,.51,2.79-.39*t,t%2?moss:ivory,old)
  }
  function ruin(x,z,w,d,h){
   block(x,z,w,d,h);
   const n=Math.max(2,Math.ceil(h/.76)),H=h/n,courses=[];
   for(let j=0;j<n;j++){
    const off=range(-.035,.035),dw=range(-.031,.079),dd=range(-.04,.1);
    courses.push({shift:off,dx:dw*.5,dz:dd*.5,lo:H*j+.0045,hi:H*(j+1)-.0045});
    box(x+off,H*(.5+j),z-off,w+dw,H-.009,d+dd,pick([0xb49e7f,0xc4b18d,0xa39b72,0x9f9173]),old)
   }
   box(x,h-.066,z,w+.13,.14,d+.14,moss,old);
   for(let q of [0,1])for(let s of [-1,1]){
    const span=q?d:w;
    if(span<2)continue;
    const maskSide=!q&&s>0&&h>3&&w>=4.5;
    const u=maskSide?-(w*.25+.55):!q&&s>0?-.1*w:0;
    wall(x,z,q,s,(q?w:d)/2,u,Math.min(1.55,h*.54),
     Math.min(h*.63,1.04,maskSide?w*.5-1.39:span*.4),inkDark,facesLane(x,z,q,s),courses)
   }
   if(h>3){
    for(let j=0;j<3;j++)box(x,h+.21+.39*j,z,w*(1-j*.23),.43,d*(1-j*.25),j===2?moss:rock,old);
    if(w>=4.5)mask(x,h*.57,z+d*.5+.16,.97);
    tendrils(x+w*.24,h,z+d*.5+.17,5);
    palm(x-w*.27,z,h+range(2.43,4.52),false)
   }
   if(w>2.2)fern(x-.17*w,z,h+(h>3?1.14:0),range(.43,1.05))
  }
  // Stepped sanctuary visible through the north portal.
  for(let j=0;j<12;j++){
   box(0,.67+j*1.53,-57,36-j*2.35,1.57,29-j*1.81,j%3?rock:sage,old);
   box(0,1.38+j*1.53,-57,36.48-j*2.35,.32,29.48-j*1.81,j%3?ivory:moss,old)
  }
  mask(0,20,-56,2.49);
  for(let i=0;i<44;i++){
   const a=i*tau/44,r=range(65,142),H=range(16,47);
   let x=cos(a)*r,z=sin(a)*r;
   blob(x,-3,z,range(18,38),H,range(14,24),0x4a6243,i%3?0:1);
   blob(x,H*.67,z,range(10,19),range(6,12),11,pick([0x264c2c,0x34502c,0x55703e]));
  }
  for(let j of [-1,1])for(let q of [0,1]){
   const x=q?37.6*j:0,z=q?0:37.6*j;
   box(x,.55,z,q?.74:75,1.1,q?75:.74,ivory,old);
   perimeter(x,z,q,j,.37,6,.53);
   box(x,1.1,z,q?.8:75,.18,q?75:.8,moss,old);
   for(let i=-36;i<=36;i+=6){
    const X=q?x:i,Z=q?i:z;
    box(X,.82,Z,1.18,1.64,1.18,rock,old);
    if((!q&&Math.abs(i)<6)||(q&&j<0&&Math.abs(i)<6))continue;
    blob(X*1.16,1,Z*1.16,range(3,7),range(2.3,8),4,pick([0x21452c,0x365022,0x355c27]));
    if(rand()<.44)palm(X*1.085,Z*1.085,range(7,13),false)
   }
  }
  gate(0,15,11.4,6.43);gate(24,-4,11.4,6);gate(-20,5,9.73,5.88);
  for(let a of [[-12,26,7,6,3.62],[12,24,8,7,5.18],[-25,18,6,6,2.38],[27,19,5.3,6.2,4.62],[-9,9,4.28,5,1.19],[10,10,4.2,6,2.18],[-11,0,6.5,7.7,5.04],[8,-3,4,7.8,3.75],[-29,-10,5.42,7,4.84],[-23,-23,8,5,3.91],[-9,-13,6,6,4.4],[10,-13,7.37,6.2,2.34],[25,-13,5.62,5,3.57],[12,-26,8,9,4.26],[-12,-23,5,5,3.15],[-29,-31,5.4,6,1.24],[26,-28,5.83,8,4.92],[-2,-4,4.76,5.1,2.65]])ruin(...a);
  for(let a of [[4,26,1.46,4,1.11],[-3,19,2.62,1.24,1.22],[-4,10,2.21,1.32,1.04],[19,26,1.78,6,1.17],[-18,13,3,1.5,1.1],[-22,-9,4,1.61,1.09],[24,7,4,.9,1.2],[4,-18,2.4,1.1,2.62],[-5,-25,1,6,1.1],[7,31,4,1.02,1.11],[28,-20,3,1,1.06],[-16,-19,1.24,4,1.1],[15,1,1.22,4,1.2],[-32,9,1.1,4,2.55],[17,-29,1,4,1.19],[3,-8,1.22,4,1.13]])ruin(...a);
  for(let [x,z] of [[6,20],[-6,22],[-24,-6],[-30,4],[-18,22],[31,14],[24,11],[16,-9],[-6,-7],[20,-12],[20,23],[-31,22],[-23,29],[7,-22],[-5,-19]]){
   palm(x,z,range(5.3,8));fern(x,z,0,1.04)
  }
  for(let b of blocks){
   const X=b.x+b.w*.39,Z=b.z+b.d*.5+.06;
   if(b.w>2)fern(X,Z,.06,.74);
   for(let j=0;j<3;j++)blob(X+range(-.67,0),.067,Z,.27,range(.11,.29),.29,pick([sage,moss,rock]))
  }
  // The river drops from the western cliff. Layered sheets share one scrolling shader.
  for(let j=-3;j<=3;j++){
   let h=24-Math.abs(j)*3;
   box(-51,h*.5-1,4.66*j,11,h+2,6,0x536052,old);
   for(let i=0;i<3;i++)blob(-47,h-2+rand()*2,4.72*j,4,3.8,4,0x24512d);
   if(j)blob(-44,3,6.81*j,4,range(5,14),4,0x4e6040);
  }
  const falls=keep(new T.ShaderMaterial({uniforms:{time:weather,field:{value:sky}},side:T.DoubleSide,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;uniform float time;uniform sampler2D field;void main(){
    float flow=texture2D(field,vec2(st.x*4.8,st.y*.77+.43*time)).r;
    float foam=texture2D(field,vec2(st.x*2.1,st.y*.56+.67*time)).r;
    gl_FragColor=vec4(mix(vec3(.15,.37,.42),vec3(.84,.93,.98),smoothstep(.49,1.37,foam+flow)),1.);
    #include <colorspace_fragment>
   }`}));
  for(let j=-2;j<=2;j++){
   const h=20-Math.abs(j)*2.2,x=-42.7+rand(),z=j*2.19;
   if(renderer.cpu)box(x,h*.5,z,.31,h,2.28,0x8bced4,paint);
   else add(primitive('falls',()=>new T.PlaneGeometry()),x,h*.5,z,2.24,h,1,white,falls,0,pi/2);
   for(let i=0;i<4;i++)blob(x+1,.62,z+range(-1,1),1.6,1.79,1.84,0xbed5cb)
  }
  const shafts=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{field:{value:sky},dusk,time:weather},
   vertexShader:`varying vec2 st;varying float dist;void main(){st=uv;vec4 v=modelViewMatrix*vec4(position,1.);dist=-v.z;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`varying vec2 st;varying float dist;uniform sampler2D field;uniform float time,dusk;
   void main(){float f=texture2D(field,vec2(st.x*.83+time*.006,st.y*.061)).r;
   float r=(1.-smoothstep(.05,.5,abs(st.x-.5)))*sin(3.14159*st.y)*smoothstep(.5,4.,dist)*f;
   gl_FragColor=vec4(mix(vec3(1.,.93,.56),vec3(1.,.62,.28),dusk),r*.18);}`
  }));
  for(let [x,z] of [[-4,6],[-19,15],[18,5],[4,-17],[-14,-10]]){
   add(primitive('shafts',()=>new T.PlaneGeometry()),x,8,z,6,21,1,white,shafts,-.45,0,-.37)
  }
 }

 // Fine ground detail and tyre ruts are baked into the shared ground map.
 function yardFloor(c){
  c.fillStyle=mill?'#483e27ba':'#fff2d07a';c.fillRect(-40,-40,80,80);
  for(let i=0;i<930;i++){
   c.fillStyle=mill?pick(['#243a2622','#74562e28','#89963720']):pick(['#fffef244','#fffef21a','#91613b14']);
   c.beginPath();c.ellipse(range(-39,39),range(-39,39),range(.6,3),range(.17,1.16),range(-pi,pi),0,tau);c.fill()
  }
  for(const [x,z,ry,bend] of mill?[[0,0,0,3.3],[0,4,pi/2,-4.8],[-21,0,0,-2],[20,0,0,3]]:
   [[0,0,0,0],[-23,0,0,.2],[24,0,0,.2],[0,2,pi/2,-1]]){
   c.save();c.translate(x,z);c.rotate(ry);
   for(const [y,width,tint] of [[0,6.8,'#b5956744'],[0,5.9,mill?'#b89b727b':'#877e6d62'],[-.98,.42,'#21160438'],[.98,.42,'#21160438']]){
    c.strokeStyle=tint;c.lineWidth=width;c.beginPath();
    for(let j=-43;j<=43;j++)c.lineTo(y+bend*sin(j*.17+.93),j);
    c.stroke()
   }
   for(let j=-42;j<42;j+=.25){
    let X=bend*sin(j*.17+.93);
    for(const s of [-1,1]){
     c.fillStyle=mill?'#35261d33':'#40332b25';c.fillRect(X+s*.97-.18,j,.36,.135);
     if(solar&&j%2<1.22){c.fillStyle='#fff2cbb8';c.fillRect(X+2.74*s,j,.136,.24)}
    }
   }
   c.restore()
  }
  if(mill){
   for(const b of blocks){
    c.fillStyle='#302f1f35';c.beginPath();
    c.ellipse(b.x-.64,b.z-.34,b.w*.71+.9,b.d*.71+.58,0,0,tau);c.fill()
   }
   for(let i=0;i<6000;i++){
    const x=range(-37,37),z=range(-37,37);
    c.strokeStyle=pick(['#472b19a0','#e2b65aa0','#b49260a0']);c.lineWidth=.028;
    c.beginPath();c.moveTo(x,z);c.lineTo(x+range(-.25,.25),z+range(-.19,.19));c.stroke()
   }
  }else for(const b of blocks)if(b.d<2&&b.w>=6){
   c.fillStyle='#41352b34';c.fillRect(b.x-b.w*.5-.33,b.z-.93,b.w+.18,1.96);
   for(let i=-b.w*.5;i<b.w*.5;i+=.63){
    c.fillStyle='#9d59189f';c.fillRect(b.x+i,b.z+1.08,.33,.16)
   }
  }
 }
 function industrial(){
  // Two silhouette layers. A closed skirt keeps the distant peaks continuous.
  box(0,-.71,0,388,.97,388,mill?0x506151:0xd1b492,paint);
  for(let layer=0;layer<2;layer++){
   const n=104,A=[],colors=[],idx=[];
   for(let i=0;i<n;i++){
    const a=i*tau/n,r=(layer?69:105)+range(-6,7),h=mill?
     (layer?22:44)+8*sin(5*a)+7*sin(9*a+1.6)+range(-5,9):
     (layer?5:11)+2.5*sin(7*a)+range(-2,4);
    for(let j=0;j<3;j++){
     const radius=r+j*(layer?8:14)+range(-3,4);
     A.push(radius*cos(a),j?h*(j===1?.71:1):-3,radius*sin(a));
     const tint=new T.Color(mill?(j===0?0x243f35:j===1?0x495d57:0x798684):(j===0?0xa68263:j===1?0xb48d6b:0xe6b880));
     tint.multiplyScalar(range(.8,1.1));colors.push(tint.r,tint.g,tint.b)
    }
    for(let j=0;j<2;j++){
     const a=i*3+j,b=(i+1)%n*3+j;
     idx.push(a,b,a+1,b,b+1,a+1)
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
   mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  }
  for(const s of [-1,1])for(const q of [0,1]){
   const x=q?s*37.55:0,z=q?0:s*37.55;
   box(x,.52,z,q?.66:75,1.04,q?75:.66,mill?0xa29174:0xdac9ac,paint);
   perimeter(x,z,q,s,.33,5,.59);
   box(x,1.08,z,q?.79:75,.09,q?75:.79,mill?0x5b422c:ochre);
   for(let i=-35;i<=35;i+=5){
    const X=q?x:i,Z=q?i:z;
    box(X,.96,Z,.17,1.92,.17,mill?brown:iron);
    box(X,1.87,Z,.22,.12,.22,mill?ochre:white)
   }
   for(let y of [1.39,1.79])box(x,y,z,q?.04:75,.05,q?75:.04,mill?brown:iron)
  }
  if(mill)sawmill();else solarField()
 }
 function sawmill(){
  // Generate a dense silhouette once, then cross two or three alpha-cut
  // surfaces at each stem. CPU rasterization uses solid tiers instead.
  const brush=canvas(256,512);
  for(let i=0;i<115;i++){
   const t=(i+1)/118,w=(.09+Math.pow(t,.68)*.91)*range(66,113)*(.87+.13*cos(i*.64)),s=i%2?1:-1,y=8+406*t;
   const ink=pick(['#284337','#385442','#425e4b','#2a4034','#3d654f','#19392e']);
   brush.strokeStyle='#273e31';brush.lineWidth=range(2,5);brush.beginPath();brush.moveTo(128,y);
   brush.lineTo(128+w*s,y+36*t-9);brush.stroke();
   for(let j=0;j<48;j++){
    const u=j/48,x=128+u*w*s,z=y+u*(36*t-9),L=range(4,16)*(1.19-u*.58);
    brush.strokeStyle=rand()<.85?ink:'#577353';brush.lineWidth=range(1,4);
    brush.beginPath();brush.moveTo(x,z);brush.lineTo(x+s*L,z+L*range(-1.24,1.49));brush.stroke()
   }
  }
  const foliage=keep(new T.MeshLambertMaterial({map:texture(brush),vertexColors:true,alphaTest:.28,side:T.DoubleSide}));
  const card=primitive('needles',()=>new T.PlaneGeometry());
  function pine(x,z,h,inside=false){
   const half=h*.016+.055;
   if(inside)block(x,z,half*2,half*2,h);
   tube(x,h*.44,z,half,h*.88,0x64452f,inside?8:5,wood,.46);
   if(renderer.cpu){
    for(let i=0;i<5;i++)tube(x,(.4+.117*i)*h,z,(.16-i*.021)*h,h*.32,0x335241,6,null,.04)
   }else{
    const n=inside?3:2,yaw=rand()*pi,col=pick([0xe2ebd1,0xffffff,0xb9d9c7,0xdae4df]);
    for(let j=0;j<n;j++)add(card,x,h*.596,z,h*range(.38,.54),h*.855,1,col,foliage,0,yaw+j*pi/n)
   }
   if(inside){
    for(let j=0;j<8;j++){
     const a=j*2.4,y=h*range(.27,.48);
     beam(V(x,y,z),V(x+.91*cos(a),y+range(.13,.39),z+.91*sin(a)),.057,brown)
    }
    tufts(7,x,.35,z,1.41,1.26)
   }
  }
  for(let j=0;j<155;j++){
   let a=j*tau/155,r=range(40.1,54)/Math.max(Math.abs(cos(a)),Math.abs(sin(a)));
   pine(cos(a)*r,sin(a)*r,range(6,18))
  }
  for(const [x,z] of [[-20,28],[21,22],[-5,19],[5,24],[-17,9],[17,15],[-29,5],[30,8],[-32,-11],[32,-16],[20,-7],[-17,-15],[-4,-21],[15,-31],[33,30],[-29,31],[-3,8],[7,1],[-8,-7],[-24,-31]]){
   pine(x,z,range(8.1,13.5),true)
  }
  function millHouse(x,z,w,d,h,c,id){
   building(x,z,w,d,h,c,false,true,!!id);
   const n=Math.round(d/2.8),step=d/n;
   for(let i=0;i<n;i++){
    const Z=z-d/2+(i+.5)*step;
    box(x,h+.52,Z,w+.56,.15,step*1.1,0x4d5b59,paint,-Math.atan(1/step));
    box(x,h+.5,Z+step/2-.06,w,.91,.1,0x445c63,wGlass);
    for(let k=-w/2;k<=w/2;k+=w/5)box(x+k,h+.47,Z+step/2,.09,1.07,.11,iron);
    for(let s of [-1,1])beam(V(x+s*w*.5,h,Z-step/2),V(x+s*w*.5,h+1,Z+step/2),.18,white)
   }
   for(let s of [-1,1])box(x+s*w*.48,h/2,z,.16,h,d+.16,0xb5a18a,wood);
   box(x,3.34,z+d*.5+.29,w*.65,.129,.76,iron);
   box(x,3.23,z+d*.5+.58,w*.23,.08,.085,white,lamp);
   if(id)sign(x,h-.77,z+d*.5+.044,w*.58,.78,id,'#364f43','#f9ebc0')
  }
  for(const a of [[-11,19,9,7,5.6,0x974131,'ÇAM SIRTI'],[12,19,8,6,4.61,0x6a7463,'KERESTE'],[-24,-11,11,8,5.36,0xb5633d,'BIÇKIHANE'],[-30,21,6,7,4.5,0x59625b],[26,27,6,6,4.61,0x975535],[12,-11,8,6,5.3,0xa14836,'DEPO  04'],[-10,-24,10,7,4.68,0x6b7363],[24,-25,8,6,4.88,0x9c6133],[-10,2,7,8,4.8,0x74553e]])millHouse(...a);
  function lookout(x,z,h){
   solid(x,z,3.39,3.39,2.62,0x88603f,wood);
   for(let q of [0,1])for(let s of [-1,1])wall(x,z,q,s,1.695,0,1.52,.72,inkLight,facesLane(x,z,q,s));
   for(let i of [-1,1])for(let j of [-1,1]){
    const X=x+i*1.51,Z=z+j*1.51;
    box(X,h/2,Z,.26,h,.26,0x855232,wood);
    beam(V(X,2.55,Z),V(x-i*1.51,h,Z),.143,0x876046);
    beam(V(X,2.55,Z),V(X,h,z-j*1.51),.143,0x876046)
   }
   box(x,h,z,5,.18,5,iron);box(x,h+.55,z,4.34,1,4.34,0xac4e32,wood);
   box(x,h+1.66,z,4.1,1.22,4.1,0x344751,wGlass);
   for(let i=-2;i<=2;i++)for(let j of [-1,1]){
    box(x+i,h+1.61,z+j*2.07,.084,1.34,.094,white);box(x+j*2.07,h+1.61,z+i,.094,1.34,.084,white)
   }
   roof(x,z,4.76,4.76,h+2.3,iron);
   tube(x+1,h+3.5,z,.046,4,iron,6);tube(x+1,h+5.5,z,.112,.31,red,6,lamp)
  }
  lookout(30,0,9);lookout(-5,-33,13);
  // Textured sawn ends and split bark, stacked on strapped skids.
  const rings=canvas(128);rings.fillStyle='#e3ae74';rings.fillRect(0,0,128,128);
  for(let i=4;i<=72;i+=range(3,7)){
   rings.beginPath();rings.lineWidth=range(1,3);rings.strokeStyle='#9653229a';rings.arc(61,65,i,0,tau);rings.stroke()
  }
  grain(rings,42);const ends=texture(rings);ends.userData.panel=true;
  const end=primitive('end',()=>new T.CircleGeometry(1,10));
  function logs(x,z,q,l,rows){
   const r=.234,h=rows*.433+.09;
   block(x,z,q?1.93:l,q?l:1.93,h);
   for(let j=0;j<rows;j++)for(let k=0;k<4-j;k++){
    const a=(k-1.5+j*.5)*.48,X=q?x+a:x,Y=.292+j*.433,Z=q?z:z+a,L=l-range(0,.22);
    add(primitive('bark',()=>new T.CylinderGeometry(1,1,1,10)),X,Y,Z,r,L,r,pick([0x724929,0x6c4a32,0x835538]),wood,q?pi/2:0,0,q?0:pi/2);
    for(let s of [-1,1]){
     let o=(L*.5+.004)*s;
     add(end,X+(q?0:o),Y,Z+(q?o:0),r*.88,r*.88,1,white,ends,0,q?s<0?pi:0:s*pi/2)
    }
   }
   for(let s of [-1,1])for(let t of [-1,1]){
    const u=l*.39*s,v=.95*t;
    box(x+(q?v:u),h/2,z+(q?u:v),.12,h,.12,0x585b55);
    box(x+(q?v:u),h-.14,z+(q?u:v),.129,.124,.129,ochre)
   }
  }
  for(const a of [[-12,30,0,7,3],[12,30,0,5,2],[-22,20,1,5,3],[24,16,0,7,3],[-31,10,0,6,3],[8,7,0,6,3],[-8,10,0,5,2],[5,-6,1,6,3],[-14,-10,1,6,3],[4,-17,0,6,2],[-26,-23,1,6,3],[22,-9,0,6,3],[32,-25,1,6,3],[11,-26,0,6,3],[-19,-23,0,6,2],[-24,6,0,5,3]])logs(...a);
  for(const a of [[4,13,3,.7],[-5,-2,.83,5],[17,0,.82,5],[-19,1,.76,4],[21,9,5,.82],[3,-23,6,.73],[-20,-32,6,.73],[30,15,.78,5],[-29,-4,.73,4],[5,28,.8,4]])barrier(...a);
  for(const a of [[-3,23,2],[-4.37,23],[3.7,18],[13,3],[14.36,3,2],[-17,17,2],[27,-12],[-24,-17,2],[7,-29],[-5,-12,2],[-6.37,-12],[0,-4],[19,31,2]])crate(...a);
  drums(33,-5);drums(-18,31);drums(12,25);drums(-32,-29)
 }
 function solarField(){
  // Photovoltaic modules with silver busbars, blue cell facets and edge gaskets.
  const c=canvas(768,256);
  c.fillStyle='#9fb8c7';c.fillRect(0,0,768,256);
  for(let i=0;i<24;i++)for(let j=0;j<8;j++){
   const x=32*i,y=32*j;
   c.fillStyle=pick(['#235887','#245080','#1c4168','#24527c','#30628b']);
   c.fillRect(x+.61,y+.66,30.9,30.8);
   c.fillStyle='#84c6e129';
   for(let k=2;k<32;k+=3)c.fillRect(x+1,y+k,31,.72);
   c.fillStyle='#a2d3e898';c.fillRect(x+15.57,y+.4,.87,31);
   if(i%6===0){c.fillStyle='#102238';c.fillRect(x,y,4,32)}
  }
  const sheen=c.createLinearGradient(10,256,260,0);
  sheen.addColorStop(0,'#07245352');sheen.addColorStop(.52,'#458fcb20');sheen.addColorStop(1,'#bcecff69');
  c.fillStyle=sheen;c.fillRect(0,0,768,256);grain(c,9);
  const cells=keep(new T.MeshPhongMaterial({map:texture(c),vertexColors:true,specular:0x557f99,shininess:36}));
  const panel=primitive('array',()=>new T.PlaneGeometry());
  const cap=primitive('arrayEnd',()=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([0,1.04,-.73, 0,2.23,-.73, 0,1.04,.46,0,1.04,-.73,0,1.04,.46,0,2.23,-.73],3));
   g.setIndex([0,1,2,3,4,5]);g.computeVertexNormals();return g
  });
  function bank(x,z,w,playable=true){
   if(playable)block(x,z,w,1.62,2.28);
   box(x,.54,z,w-.19,1.08,1.55,0x798888,paint);
   box(x,1.587,z,w,1.93,.16,0xd2dfe1,null,-.77);
   add(panel,x,1.648,z+.063,w-.14,1.8,1,0xffffff,cells,-.77);
   box(x,1.41,z-.68,w-.33,1.15,.16,iron);
   for(let s of [-1,1]){
    if(playable){
     add(cap,x+s*(w*.5-.09),0,z,1,1,1,0x8496a3);
     const X=x+w*.29*s;
     box(X,1.49,z-.772,1.47,.71,.097,0x999f9c);
     for(let i=0;i<4;i++)box(X,1.29+i*.134,z-.825,1.21,.064,.058,iron);
     box(X,.63,z+.787,1.62,.23,.029,0xbac2c3);
     box(X-.53,.63,z+.805,.35,.105,.012,ochre)
    }
    let X=x+s*w*.44;
    box(X,1.58,z-.62,.116,1.32,.12,0xb2c8cf);
    box(X,.56,z+.78,.22,.92,.17,ochre);
    beam(V(X,.9,z-.62),V(X,1.51,z+.14),.117,0x99acb8)
   }
  }
  for(let i=-5;i<=5;i++){
   for(let s of [-1,1]){
    bank(i*9,46*s,8.9,false);
    bank(s*47,i*8,9,false)
   }
  }
  for(const a of [[-11,25,8],[10,22,9],[22,25,9],[-28,26,7],[-23,13,9],[9,13,8],[-8,11,7],[-10,3,8],[11,1,8],[24,1,8],[-25,0,9],[-25,-12,10],[-12,-13,9],[11,-9,9],[27,-21,8],[11,-23,7],[-24,-26,9],[-9,-29,8],[26,-32,11]])bank(...a);
  function facility(x,z,w,d,h,id){
   building(x,z,w,d,h,0xe7ddc5,true,true,!!id);
   box(x,h,z,w+.57,.25,d+.6,0x255073,paint);
   box(x,h-.43,z,w+.11,.34,d+.1,ochre);
   box(x,3.27,z+d/2+.31,w*.62,.106,.84,0x29495e);
   for(let j of [-1,1]){
    const X=x+j*w*.225;
    box(X,h+.44,z,1.81,.83,1.76,0xb7bdb5,paint);
    for(let k=0;k<5;k++)box(X,h+.2+k*.114,z+.9,1.56,.054,.045,iron)
   }
   if(id)sign(x,h-1.27,z+d/2+.06,w*.66,.89,id,'#153f5c','#fff3b9')
  }
  for(const a of [[-12,17,10,6,5.56,'GÜNEŞ SANTRALİ'],[27,31,9,5,4.86,'BAKIM'],[18.25,13,7,4,5.16,'TRAFO'],[-31,7,7,6,5.25,'HÜCRE  3'],[26,-11,8,6,5.53,'KONTROL'],[-13,-22,8,6,4.86,'BLOK  A'],[13,-29,8,5,5.48,'BLOK  B']])facility(...a);
  // Receiver and coolant risers rise from a square plinth behind the first point.
  const Z=-4.7;
  solid(0,Z,5.33,4.26,3.6,0xe4dac4,paint);
  for(const q of [0,1])for(let s of [-1,1])wall(0,Z,q,s,q?2.665:2.13,0,1.55,.9,inkDark,facesLane(0,Z,q,s));
  sign(0,2.74,Z+2.19,3.06,.7,'ALICI   07','#174864');
  tube(0,13.52,Z,2.09,20,0xe7dfcb,20,paint,.58);
  for(let j of [-1,1]){
   tube(j*2.22,11.12,Z,.166,20,ochre,10);
   for(let i=0;i<7;i++)box(j*1.61,4.6+2.6*i,Z,1.72,.19,.5,iron)
  }
  for(let y of [3.8,8.2,20.8,23.4,26.6])tube(0,y,Z,2.5,.41,0x264858,20);
  tube(0,25,Z,1.96,3.14,0xffeea4,20,lamp);
  for(let i=0;i<14;i++)tube(2*cos(i*tau/14),25,Z+2*sin(i*tau/14),.051,3.1,iron,5);
  // Rotor hubs are carried in UVs, so the five turbines move together in
  // one static vertex buffer. No per-frame matrix updates or shadow redraw.
  const blades=keep(new T.MeshLambertMaterial({vertexColors:true}));
  blades.name='Turbines';
  blades.onBeforeCompile=shader=>{
   shader.uniforms.rotationTime=weather;
   shader.vertexShader='uniform float rotationTime;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>', `
    #include <beginnormal_vertex>
    float phase=rotationTime*(.56+.001*uv.x);
    mat2 spin=mat2(cos(phase),sin(phase),-sin(phase),cos(phase));
    objectNormal.xy=spin*objectNormal.xy;`).replace('#include <begin_vertex>',`
    #include <begin_vertex>
    transformed.xy=uv.xy+spin*(transformed.xy-uv.xy);`)
  };
  for(let j=-2;j<=2;j++){
   const x=33*j+9,z=-64-14*(j%2),h=range(16,23);
   tube(x,h*.5,z,.89,h,white,9,null,.43);
   box(x,h,z,1.74,1.44,3.2,white);
   for(let i=0;i<3;i++){
    const a=i*tau/3+j*.84;
    const at=groups.get(blades)?.uv.length||0;
    box(x-5.26*sin(a),h+5.26*cos(a),z+1.85,.58,10.6,.25,white,blades,0,0,a);
    box(x-10.87*sin(a),h+10.87*cos(a),z+1.85,.47,.93,.24,red,blades,0,0,a);
    const uv=groups.get(blades).uv;for(let k=at;k<uv.length;k+=2){uv[k]=x;uv[k+1]=h}
   }
   tube(x,h,z+1.81,.71,1.05,0xbfc7c5)
  }
  container(-20,27,1,iron);container(17,-3,1,ochre);container(-14,-5,1,ochre);container(31,18,0,cyan);container(20,-17,1,iron);
  for(const a of [[-4,23,.8,4],[5,26,.8,4],[-19,20,.85,5],[16,19,.85,5],[-3,8,4,.71],[5,6,.76,4],[-9,-6,.75,5],[29,5,.8,5],[-30,-5,.78,5],[24,-17,.75,4],[-19,-17,.75,4],[4,-17,5,.81],[-3,-24,.76,5],[19,-26,.77,5]])barrier(...a);
  for(const a of [[-25,18,2],[3,17,2],[4.37,17],[16,26],[-6,.4,2],[6,-11.65,2],[7.38,-11.65],[-31,-17,2],[-31,-29],[30,26,2],[23,-25,2],[6,32]])crate(...a);
  drums(-29,32);drums(34,-21);drums(-19,4);
 }

 if(mill||solar)industrial();else if(city)downtown();else if(jungle)temple();else if(ice)harbor();else if(town)village();else if(rocky)canyon();else coast();
 if(city)rainfall();else airborne();
 paintLowWalls();weatherGround();
 if(jungle){
  // The plate stays on the lintel beside the carved mask.
  box(-3.26,5.78,16.87,2.84,.617,.077,brown,wood);
  sign(-3.26,5.78,16.92,2.78,.57,'KAYIP TAPINAK','#314944','#e0cc98')
 }
 setDusk(false);flush();
 world.userData.arenaBlocks=blocks;world.userData.climate=index;
 return {blocks,spawns,goals,exit,start,weather,lightDir,control,setDusk,shadowQuality,dispose}
}
