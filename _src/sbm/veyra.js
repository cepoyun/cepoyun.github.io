// VEYRA • paved coastal circuit and the ridge road. Shared with tactical map.
const veyraRoads=[
 [[-77,-75],[-48,-63],[-24,-64],[3,-72],[35,-77],[68,-81],[98,-66],[104,-45],[95,-23],[84,1],[86,32],[80,63],[67,75],[43,96],[9,97],[-20,86],[-48,79],[-68,56],[-84,27],[-92,3],[-88,-20],[-77,-47],[-77,-75]],
 [[-92,3],[-64,3],[-40,-7],[0,-12],[33,-7],[55,8],[68,27],[86,32]],
 [[3,-72],[11,-54],[7,-38],[0,-12],[-8,19],[-21,36],[-49,46],[-68,56]],
 [[-8,19],[8,46],[28,59],[42,75],[43,96]],
 // The four outlying settlements share a ring road. Eight independent
 // spurs let a squad cut inland instead of following the edge of the map.
 [[-166,-141],[-131,-146],[-114,-180],[-84,-195],[-29,-172],[24,-177],[60,-197],[103,-205],[155,-183],[169,-141],[183,-105],[197,-72],[188,-39],[215,1],[221,38],[199,71],[188,125],[158,171],[111,195],[72,213],[30,202],[-16,191],[-57,202],[-107,206],[-161,195],[-183,172],[-183,150],[-183,125],[-204,115],[-194,79],[-217,35],[-210,-16],[-185,-50],[-191,-95],[-189,-138],[-166,-141]],
 [[-166,-141],[-141,-137],[-125,-107],[-98,-102],[-77,-75]],
 [[169,-141],[146,-131],[113,-111],[68,-81]],
 [[-183,150],[-157,150],[-148,125],[-142,100],[-119,71],[-90,57],[-68,56]],
 [[158,171],[158,140],[135,128],[93,127],[72,109],[43,96]],
 [[-92,3],[-124,12],[-156,7],[-179,-12],[-210,-16]],
 [[86,32],[132,32],[171,26],[191,31],[221,38]],
 [[-29,-172],[-37,-142],[-25,-112],[3,-72]],
 [[-20,86],[-39,122],[-19,155],[-16,191]]
];
function makeVeyra(world,renderer){
 const limit=250,shelf=256;
 const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),pi=Math.PI,sin=Math.sin,cos=Math.cos,cpu=!!renderer.cpu;
 const root=new T.Group(),owned=new Set(),keep=v=>(owned.add(v),v),blocks=[],weather={value:0},dusk={value:0};
 root.name='VEYRA';world.add(root);
 function mesh(g,m){
  const o=new T.Mesh(keep(g),keep(m));root.add(o);return o
 }
 let seed=10515;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),range=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
 const prevFog=world.fog,prevBG=world.background,fog=world.fog=new T.FogExp2(0xbad4dc,.007),sky=world.background=new T.Color();
 const sun=new T.DirectionalLight(),lightDir=V(),hemi=new T.HemisphereLight(0xc6e4ff,0xffdcaa,1.65);
 sun.castShadow=true;root.add(hemi,sun,sun.target);
 const shadow=sun.shadow;
 Object.assign(shadow.camera,{left:-146,right:146,top:146,bottom:-146,near:3,far:540});
 shadow.camera.updateProjectionMatrix();shadow.bias=-.00016;shadow.normalBias=.078;
 function shadowQuality(tier){
  const size=tier===0?1024:2048;
  if(size!==shadow.mapSize.x){
   shadow.map?.dispose();shadow.map=null;shadow.mapSize.set(size,size);renderer.shadowMap.needsUpdate=true
  }
 }
 let focusX=0,focusZ=0;
 // Casters are static. Snap the light to broad cells with hysteresis so
 // changing look direction, movement and camera shake cost no shadow pass.
 function lightAt(x,z){
  focusX=Math.round(x/64)*64;focusZ=Math.round(z/64)*64;
  sun.target.position.set(focusX,0,focusZ);
  sun.position.copy(lightDir).multiplyScalar(255).add(sun.target.position);
  renderer.shadowMap.needsUpdate=true
 }
 function setDusk(on){
  dusk.value=+!!on;hemi.color.setHex(on?0xb2c3ee:0xd4e9ff);hemi.intensity=on?1.25:1.63;
  sun.color.setHex(on?0xffa25e:0xffe4c1);sun.intensity=on?3.19:3.63;
  lightDir.set(-.61,on?.31:.94,.82).normalize();lightAt(focusX,focusZ);
  sky.setHex(on?0xf7bd9d:0xcde4ee);fog.color.copy(sky);fog.density=on?.008:.0069;
  renderer.shadowMap.needsUpdate=true
 }
 function canvas(w,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d',{willReadFrequently:true})
 }
 function tex(c){
  const t=keep(new T.CanvasTexture(c.canvas));t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t
 }
 function noise(n){
  const a=new Float32Array(n*n);
  for(let s=4;s<=n;s*=2){
   const f=new Float32Array(s*s),amp=Math.pow(4/s,.41);
   for(let j=0;j<f.length;j++)f[j]=rand();
   for(let i=0;i<n*n;i++){
    const x=i%n*s/n,y=(i/n|0)*s/n,u=x|0,v=y|0,r=(u+1)%s,k=(v+1)%s*s;
    const X=x-u,Y=y-v;
    a[i]+=((f[v*s+u]*(1-X)+f[v*s+r]*X)*(1-Y)+(f[k+u]*(1-X)+f[k+r]*X)*Y-.5)*amp
   }
  }
  return a
 }
 const grain=noise(256),soil=noise(256);
 function weathered(c,strength,speckle,field=grain){
  const img=c.getImageData(0,0,256,256),d=img.data;
  for(let i=0;i<65536;i++){
   const q=field[i]*strength+(rand()-.5)*speckle;
   d[4*i]+=q;d[4*i+1]+=q;d[4*i+2]+=q
  }
  c.putImageData(img,0,0)
 }
 const cloud=canvas(256);cloud.fillStyle='#888';cloud.fillRect(0,0,256,256);weathered(cloud,126,4);
 const field=tex(cloud);field.colorSpace=T.NoColorSpace;
 function backdrop(water){
  const geometry=water?new T.PlaneGeometry(1510,1510):new T.SphereGeometry(430,32,18);
  const body=mesh(geometry,new T.ShaderMaterial({
   side:water?T.FrontSide:T.BackSide,depthWrite:water,
   uniforms:{time:weather,dusk,haze:{value:sky},sun:{value:lightDir},field:{value:field}},
   vertexShader:'varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);'+(water?'':'p.xyz+=cameraPosition;')+'wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;'+(water?'':'gl_Position.z=gl_Position.w;')+'}',
   fragmentShader:`
    varying vec3 wp;uniform sampler2D field;uniform float time,dusk;uniform vec3 haze,sun;
    void main(){
     vec3 n=normalize(wp-cameraPosition);
     float light=max(dot(sun,n),0.);
    `+(water?`
     vec2 uv=wp.xz*vec2(.017,.086);
     float ripple=texture2D(field,uv+time*.009).r+texture2D(field,uv.yx*2.33-time*.024).r;
     float shore=max(wp.x,wp.z)-264.+sin(wp.z*.1)*1.4+sin(wp.x*.09)*1.7;
     vec3 col=mix(vec3(.025,.48,.49),vec3(.008,.125,.23),smoothstep(1.,42.,shore))*ripple;
     col+=smoothstep(1.47,1.68,ripple)*.48;
     col+=smoothstep(.56,1.,cos(shore*1.63+ripple*8.+time*1.71))*.4*(1.-smoothstep(0.,6.,abs(shore)));
     col*=1.-dusk*.44;col+=pow(max(0.,dot(normalize(vec3(n.x,-n.y,n.z)),sun)),26.)*ripple*.8;
     col=mix(col,haze,smoothstep(65.,264.,distance(wp,cameraPosition)));
    `:`
     float h=max(0.,n.y);
     vec3 zen=mix(vec3(.02,.205,.432),vec3(.074,.103,.295),dusk);
     vec3 col=mix(haze,zen,1.-exp(-4.52*h));
     vec2 uv=n.xz/(h+.11)*.138+vec2(time*.0008,0.);
     float f=texture2D(field,uv).r+.31*texture2D(field,uv*2.94).r+.15*texture2D(field,uv*8.12).r;
     vec3 mist=mix(vec3(.69,.772,.813),vec3(1.,.955,.86),smoothstep(.92,1.2,f));
     mist*=mix(vec3(1.),vec3(1.1,.643,.512),dusk);
     col=mix(col,mist,smoothstep(.806,.99,f)*smoothstep(.025,.18,h)*.92);
     col+=mix(vec3(1.,.87,.65),vec3(1.,.42,.145),dusk)*(.3*pow(light,9.)+.6*pow(light,72.)+smoothstep(.99965,.9999,light)*3.);
    `)+`
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`
  }));
  if(water){body.rotation.x=-pi/2;body.position.y=-2.35}else{body.renderOrder=-20;body.frustumCulled=false}
 }
 if(!cpu){backdrop(false);backdrop(true)}
 else{
  const water=mesh(new T.PlaneGeometry(1450,1450),new T.MeshBasicMaterial({color:0x188499}));
  water.rotation.x=-pi/2;water.position.y=-2.35
 }
 const atlas=canvas(1024),tiles={},types=['plain','stucco','stone','metal','glass','wood','roof','leaf','rock','grit','straw'];
 for(const [i,name] of types.entries()){
  const textureSeed=seed;
  const c=canvas(256);
  c.fillStyle=name==='plain'?'#fff':name==='stone'?'#736d62':name==='wood'?'#766454':'#ededed';
  c.fillRect(0,0,256,256);
  if(name==='stone'||name==='wood'){
   const stone=name==='stone',w=stone?64:32,h=stone?32:256;
   for(let j=0;j<256/h;j++)for(let k=-1;k<256/w;k++){
    const f=range(203,250);c.fillStyle='rgb('+f+','+(f-3)+','+(f-8)+')';
    const X=w*(k+(j%2)*.5),Y=h*j;
    c.fillRect(X,Y,w-1.4,h-1.4);c.fillStyle='#ffffff80';c.fillRect(X,Y,w-2,1)
   }
  }
  if(name==='roof'){
   for(let j=0;j<8;j++)for(let k=0;k<16;k++){
    const x=k*16,y=j*32,g=c.createLinearGradient(x,y,x+16,y);
    g.addColorStop(0,'#99877e');g.addColorStop(.52,'#fff6ec');g.addColorStop(1,'#cab69e');
    c.fillStyle=g;c.fillRect(x,y,16,32);c.fillStyle='#45362b78';c.fillRect(x,y,16,3)
   }
  }
  if(name==='glass'){
   const g=c.createLinearGradient(0,0,0,256);
   for(const [t,col] of [[0,'#e5faff'],[.51,'#99bece'],[.52,'#497591'],[1,'#90a0a6']])g.addColorStop(t,col);
   c.fillStyle=g;c.fillRect(0,0,256,256)
  }
  if(name!=='plain'){
   for(let j=0;j<580;j++){
    c.fillStyle=pick(['#45240017','#ffffff38','#23100311']);
    c.fillRect(rand()*256,rand()*256,name==='rock'?range(11,56):name==='wood'?1:range(1,5),
       name==='wood'||name==='metal'?range(2,72):range(1,4))
   }
   const rough=['rock','leaf','grit'].includes(name);
   weathered(c,rough?87:35,rough?89:23);
   if(name==='grit')for(let j=0;j<800;j++){
    c.fillStyle=pick(['#fffbd670','#62492849','#34281640']);c.fillRect(rand()*256,rand()*256,range(1,3),range(1,2))
   }
  }
  if(name==='straw'){
   // Short streaks follow the direction of compressed stalks.
   for(let j=0;j<5500;j++){
    c.fillStyle=pick(['#58260a50','#fffcb99a','#69331155','#e4ae4744']);
    c.fillRect(range(-16,256),rand()*256,range(2,25),range(.4,1.7))
   }
   weathered(c,70,98)
  }
  if(name==='straw')seed=textureSeed;
  atlas.drawImage(c.canvas,i%4*256,(3-(i>>2))*256);
  tiles[name]={i,c,size:[1,4,3.4,3,3,2,3.3,2.5,4,3,1.68][i]}
 }
 // Atlas is sampled with gradients of continuous world UVs. Tile borders
 // stay stable through mip transitions on narrow angled surfaces.
 const stonework=keep(new T.MeshLambertMaterial({map:tex(atlas),vertexColors:true}));
 stonework.onBeforeCompile=s=>{
  s.vertexShader='attribute float tile; varying vec2 cell;\n'+s.vertexShader.replace('#include <uv_vertex>',
   '#include <uv_vertex>\n cell=vec2(mod(tile,4.),floor(tile*.25))*.25;');
  s.fragmentShader='varying vec2 cell;\n'+s.fragmentShader.replace('#include <map_fragment>',
   'diffuseColor*=textureGrad(map,cell+vec2(.004)+fract(vMapUv)*.242,dFdx(vMapUv)*.242,dFdy(vMapUv)*.242);')
 };
 function material(name){
  const tile=tiles[name]||tiles.stucco;
  if(!cpu)return stonework;
  return tile.mat||(tile.mat=keep(new T.MeshLambertMaterial({map:tex(tile.c),vertexColors:true})))
 }
 // Paint terrain in map metres. District pads, road shoulders and contact
 // occlusion share the same base layer and one draw call across the island.
 const ground=canvas(2048),base=canvas(256),img=base.createImageData(256,256);
 for(let j=0;j<65536;j++){
  const x=(j%256-128)*2,z=((j>>8)-128)*2;
  const woodland=Math.max(0,Math.min(1,(-Math.min(x+32,z)-91)/83));
  const coast=Math.max(0,Math.min(1,(Math.max(x,z)-222)/29));
  const a=Math.min(1,Math.max(0,.39+1.32*soil[j]+woodland*.74-coast*.71)),f=grain[j]*50;
  img.data.set([191-a*71+f-woodland*23+coast*18,166-a*36+f-woodland*16+coast*19,125-a*48+f-woodland*8+coast*15,255],j*4)
 }
 base.putImageData(img,0,0);ground.drawImage(base.canvas,0,0,2048,2048);
 ground.translate(1024,1024);ground.scale(4,4);
 const pads=[];
 function pad(x,z,w,d,color='#bdb096'){
  pads.push({x,z,w,d});
  ground.fillStyle=typeof color==='number'?'#'+new T.Color(color).getHexString():color;
  ground.fillRect(x-w/2,z-d/2,w,d)
 }
 function block(x,z,w,d,h){blocks.push({x,z,w,d,h})}
 const road=[],verges=[];
 // Sun-bleached pasture and the picked fields on the seaward slope.
 function fields(){
  for(const [x,z,w,d,yaw] of [[39,157,72,38,.24],[-101,165,54,38,-.33],[127,-174,49,31,.38],[136,86,58,44,-.18],[-9,233,89,24,.07],[-158,53,46,31,.58]]){
   ground.save();ground.translate(x,z);ground.rotate(yaw);
   ground.fillStyle='#75522348';ground.fillRect(-w/2,-d/2,w,d);
   for(let j=-d/2;j<d/2;j+=1.4){
    ground.fillStyle=pick(['#53381237','#67581a66','#e2bd6362','#72572246']);ground.fillRect(-w/2,j,w,.9);
    ground.fillStyle='#f8db825b';ground.fillRect(-w/2,j+.18,w,.16)
   }
   ground.restore()
  }
  for(let i=0;i<2800;i++){
   const x=range(-256,256),z=range(-256,256);
   ground.save();ground.translate(x,z);ground.rotate(rand()*pi);ground.scale(range(.65,4),.65);
   ground.fillStyle=pick(['#71634027','#7766382a','#fff5b729','#80653421','#6a641917']);
   ground.beginPath();ground.arc(0,0,range(.5,3),0,2*pi);ground.fill();ground.restore()
  }
 }
 function pave(){
  fields();
  ground.lineJoin=ground.lineCap='round';
  const p=new Path2D();
  for(const [j,route] of veyraRoads.entries()){
   const spline=new T.CatmullRomCurve3(route.map(([x,z])=>V(x,0,z)));
   const samples=spline.getSpacedPoints(Math.ceil(spline.getLength()/1.75));
   if(j>=4)verges.push(samples);
   for(const [i,v] of samples.entries()){
    if(i)p.lineTo(v.x,v.z);else p.moveTo(v.x,v.z);
    road.push(v)
   }
  }
  for(const [w,color] of [[10,'#cfb69359'],[8.4,'#c3ad86a1'],[7,'#716f65'],[6.83,'#c6bea6'],[6.44,'#747676'],[5.92,'#928f87'],[5.74,'#797976'],[4.7,'#71716e'],[3.6,'#797974'],[2.1,'#777773']]){
   ground.lineWidth=w;ground.strokeStyle=color;ground.stroke(p)
  }
  ground.lineCap='butt';ground.setLineDash([3.6,4.5]);ground.strokeStyle='#d4ba72';ground.lineWidth=.18;ground.stroke(p);ground.setLineDash([]);
  ground.setLineDash([4,11,2,1,3,5,7,9,6,3]);ground.strokeStyle='#635e5457';ground.lineWidth=2.72;ground.stroke(p);ground.setLineDash([]);
  for(const {x,z} of road)for(let j=0;j<16;j++){
   ground.fillStyle=pick(['#46392622','#f3e4be30','#b5a08043']);
   ground.fillRect(x+range(-5.2,5.2),z+range(-5.2,5.2),range(.1,.37),range(.1,.33))
  }
  for(let i=0;i<7600;i++){
   const x=range(-shelf,shelf),z=range(-shelf,shelf);
   ground.fillStyle=pick(['#42331f16','#fff2dc1b','#5a441a0e']);
   ground.fillRect(x,z,range(.05,.45),range(.08,.36))
  }
 }
 const shadeFill=ground.createRadialGradient(0,0,0,0,0,1);
 shadeFill.addColorStop(0,'#160f09');shadeFill.addColorStop(1,'rgba(22,15,9,0)');
 function darken(x,z,w,d,a){
  ground.save();ground.translate(x,z);ground.scale(w,d);
  ground.globalAlpha=a;ground.fillStyle=shadeFill;ground.fillRect(-1,-1,2,2);ground.restore()
 }
 function terrain(){
  for(const {x,z,w,d} of blocks){
   for(let i=5;i>0;i--){
    const e=i*.21;
    ground.fillStyle='#2c231b15';ground.fillRect(x-w/2-e,z-d/2-e,w+2*e,d+2*e)
   }
  }
  const mat=new T.MeshLambertMaterial({map:tex(ground)});
  if(!cpu){
   const grit=tex(tiles.grit.c);
   mat.onBeforeCompile=s=>{
    s.uniforms.grit={value:grit};
    s.fragmentShader='uniform sampler2D grit;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 fine=texture2D(grit,vMapUv*207.).rgb;
     vec3 coarse=texture2D(grit,vMapUv.yx*46.).rgb;
     float field=smoothstep(.038,.23,diffuseColor.r-diffuseColor.b);
     vec3 roughness=.8*fine+.42*coarse+.135;
     diffuseColor.rgb*=mix(vec3(.25)+roughness*.75,roughness,field);
     // Directional surface relief survives paper-thin road paint at grade.
     float relief=clamp((fine.g-coarse.g)*.28,-.15,.17);
     diffuseColor.rgb*=1.+field*relief;
    `)
   }
  }
  const o=mesh(new T.PlaneGeometry(shelf*2,shelf*2),mat);o.rotation.x=-pi/2;o.receiveShadow=true
 }
 // Batches separate silhouettes from optional small details. Rendering
 // distance never changes cover collisions or the seeded world layout.
 const chunks=new Map(),lods=[],prims=new Map(),obj=new T.Object3D(),norm=new T.Matrix3(),p=V(),v=V(),col=new T.Color();
 const cell=cpu?13:52,up=V(0,1,0);
 function primitive(id,fn){
  if(!prims.has(id))prims.set(id,fn());return prims.get(id)
 }
 function batch(x,z,mat,lod){
  const id=(Math.floor(x/cell)+64)+128*(Math.floor(z/cell)+64+128*(lod+4*mat.id));
  let group=chunks.get(id);
  if(!group){
   group={mat,lod,pos:[],uv:[],color:[],normal:[],idx:[],tile:[]};chunks.set(id,group)
  }
  return group
 }
 function flush(){
  for(const a of chunks.values()){
   const g=new T.BufferGeometry();
   for(const [name,data,n] of [['position',a.pos,3],['color',a.color,3],['normal',a.normal,3],['uv',a.uv,2]]){
    // Avoid carrying full precision normals and colours for distant
    // static scenery. Keep floating point positions for weapon alignment.
    if(!cpu&&(name==='color'||name==='normal')){
     const signed=name==='normal',out=signed?new Int8Array(data.length):new Uint8Array(data.length);
     const mul=signed?127:255;
     for(let i=0;i<out.length;i++)out[i]=Math.round(data[i]*mul);
     g.setAttribute(name,new T.BufferAttribute(out,n,true))
    }else g.setAttribute(name,new T.Float32BufferAttribute(data,n))
   }
   if(a.mat===stonework)g.setAttribute('tile',new T.Uint8BufferAttribute(a.tile,1));
   g.setIndex(a.idx);g.computeBoundingSphere();
   const o=mesh(g,a.mat);
   o.userData.veyraChunk=true;o.castShadow=a.lod===0;o.receiveShadow=true;
   const s=g.boundingSphere;
   lods.push({o,x:s.center.x,z:s.center.z,r:s.radius,lod:a.lod});
   a.pos=a.color=a.normal=a.tile=a.uv=a.idx=null
  }
  chunks.clear();for(const g of prims.values())g.dispose();prims.clear()
 }
 let prevX=1e6,prevZ=1e6,previousRange=0;
 function stream(x,z,high,drop){
  const detail=cpu?13:high===2?85:high?61:43,far=cpu?(drop?135:86):drop?(high?344:274):high===2?267:high?225:178;
  fog.density=cpu?.011:drop?(high?.00475:.0059):dusk.value?.008:high===2?.00635:high?.00725:.0089;
  if(!cpu&&(Math.abs(x-focusX)>52||Math.abs(z-focusZ)>52))lightAt(x,z);
  const key=far*100+detail;
  if(previousRange===key&&Math.abs(x-prevX)+Math.abs(z-prevZ)<2)return;
  prevX=x;prevZ=z;previousRange=key;
  for(const a of lods){
   const r=a.r+(a.lod===2?(drop?0:detail*.62):a.lod===1?detail:far);
   a.o.visible=(a.x-x)**2+(a.z-z)**2<r*r
  }
 }
 const list=new T.Vector3(),span=new T.Vector3();
 function add(g,x,y,z,w,h,d,color,name='stucco',ry=0,rx=0,rz=0,custom=null,lod=null,uv=null){
  const tile=tiles[name]||tiles.stucco;
  const longest=Math.max(w,h,d),volume=w*h*d;
  const detail=lod??(longest<.93||longest<4.4&&volume<.042||Math.min(w,h,d)<.052&&longest<6?1:0);
  const a=batch(x,z,custom||material(name),detail),base=a.pos.length/3,attr=g.attributes;
  obj.position.set(x,y,z);obj.scale.set(w,h,d);
  if(ry?.isQuaternion)obj.quaternion.copy(ry);else obj.rotation.set(rx,ry,rz,'YXZ');
  obj.updateMatrix();norm.getNormalMatrix(obj.matrix);col.set(color);
  for(let i=0;i<attr.position.count;i++){
   list.fromBufferAttribute(attr.position,i);
   p.copy(list).applyMatrix4(obj.matrix);v.fromBufferAttribute(attr.normal,i).applyMatrix3(norm).normalize();
   a.pos.push(p.x,p.y,p.z);a.normal.push(v.x,v.y,v.z);
   const ao=.64+.36*Math.min(1,Math.max(p.y,0)/1.5);
   a.color.push(col.r*ao,col.g*ao,col.b*ao);
   if(custom){
    const u=attr.uv.getX(i),t=attr.uv.getY(i);a.uv.push(uv?uv[0]+u*uv[2]:u,uv?uv[1]+t*uv[3]:t)
   }else{
    a.tile.push(tile.i);
    if(name==='glass')a.uv.push(.02+.96*attr.uv.getX(i),.02+.96*attr.uv.getY(i));
    else if(g.type==='BoxGeometry'){
     const X=Math.abs(attr.normal.getX(i)),Y=Math.abs(attr.normal.getY(i));
     a.uv.push((X?list.z*d:list.x*w)/tile.size,(Y?list.z*d:list.y*h)/tile.size)
    }else a.uv.push((p.x+.57*p.z)/tile.size,(p.y+.44*p.z)/tile.size)
   }
  }
  const indices=g.index?.array;
  for(let i=0;i<(indices?.length??attr.position.count);i++)a.idx.push(base+(indices?indices[i]:i))
 }
 function box(x,y,z,w,h,d,c,m,ry=0,rx=0,rz=0){
  add(primitive('box',()=>new T.BoxGeometry()),x,y,z,w,h,d,c,m,ry,rx,rz)
 }
 function tube(x,y,z,r,h,c,n=8,m,top=r){
  const k=Math.round(top/r*100)/100;
  add(primitive('t'+n+':'+k,()=>new T.CylinderGeometry(k,1,1,n)),x,y,z,r,h,r,c,m)
 }
 function sphere(x,y,z,rx,ry,rz,c,m='plain',n=0){
  add(primitive('s'+n,()=>new T.IcosahedronGeometry(1,n)),x,y,z,rx,ry,rz,c,m)
 }
 function vec(x){return x.isVector3?x:V(...x)}
 function beam(a,b,r,c,m){
  a=vec(a);b=vec(b);span.subVectors(b,a);const h=span.length();
  if(h<.001)return;
  add(primitive('beam',()=>new T.CylinderGeometry(1,1,1,6)),(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,h,r,c,m,
   new T.Quaternion().setFromUnitVectors(up,span.normalize()),0,0,null,h>2&&r>=.073?0:null)
 }
 function triangle(a,b,c,color,m='stucco'){
  const pts=[vec(a),vec(b),vec(c)],center=V().add(pts[0]).add(pts[1]).add(pts[2]).divideScalar(3);
  const g=new T.BufferGeometry().setFromPoints(pts.map(v=>v.clone().sub(center)));g.computeVertexNormals();
  add(g,center.x,center.y,center.z,1,1,1,color,m,0,0,0,null,0);g.dispose()
 }
 const labels=canvas(1024,2048),lettering=new T.MeshLambertMaterial({map:tex(labels),vertexColors:true});
 const textAtlas=new Map();
 function sign(x,y,z,w,h,text,ry=0,bg='#1f3942',fg='#f7eddd'){
  const key=[text,bg,fg].join('|');
  if(!textAtlas.has(key)){
   const i=textAtlas.size;if(i>=128)return;
   const X=i%4*256,Y=(i>>2)*64;
   labels.fillStyle=bg;labels.fillRect(X,Y,256,64);labels.strokeStyle=fg;labels.lineWidth=1.8;labels.strokeRect(X+4,Y+4,248,56);
   labels.fillStyle=fg;labels.font='bold 42px sans-serif';labels.textAlign='center';labels.textBaseline='middle';
   labels.fillText(text,X+128,Y+34,233);
   textAtlas.set(key,[(X+1)/1024,1-(Y+63)/2048,254/1024,62/2048])
  }
  add(primitive('panel',()=>new T.PlaneGeometry()),x,y,z,w,h,1,0xffffff,'plain',ry,0,0,lettering,1,textAtlas.get(key))
 }
 // Each spray is grown once into a shared cutout atlas. Crossed sprays
 // hide card edges while preserving the fine gaps between leaves.
 const leaves=canvas(1024);
 function spray(tile,conifer){
  const c=leaves;c.save();c.translate(512*(tile%2),512*(tile>>1));
  c.beginPath();c.rect(1,1,510,510);c.clip();
  const colors=conifer?['#132624','#25392e','#344633','#4d613d','#708752','#96a961']:['#313521','#3d492e','#556039','#69804e','#859761','#abb87c','#ccd18b'];
  const tints=colors.map(x=>[x,x,x,x+'ba']);
  const crown=[];
  for(let j=0;j<115;j++){
   const a=rand()*pi*2,r=Math.sqrt(rand()),cy=conifer?range(43,460):255+sin(a)*r*186;
   const cx=conifer?256+range(-1,1)*(20+.43*cy):256+cos(a)*r*200;
   const size=conifer?(.29+cy/553):range(.55,1.25);
   const color=conifer?'#2a3323':'#453c2d';
   c.strokeStyle=color;c.lineWidth=range(2,4)*size;c.beginPath();c.moveTo(256,conifer?cy+28:388);
   c.quadraticCurveTo(256+(cx-256)*.6,cy+75,cx,cy);c.stroke();
   crown.push({cx,cy,size})
  }
  crown.sort((a,b)=>b.cy-a.cy);
  for(const {cx,cy,size} of crown){
   const base=range(.1,1.9)+(504-cy)/336;
   for(let i=0;i<38;i++){
    const a=rand()*pi*2,r=Math.sqrt(rand());
    const x=cx+cos(a)*r*48*size,y=cy+sin(a)*r*41*size;
    const bright=Math.max(0,Math.min(colors.length-1,base+(cy-y)/19+range(-1.3,1.8)|0));
    const dx=cos(a)*size*range(6,18),dy=sin(a)*size*range(4,10);
    c.fillStyle=pick(tints[bright]);c.beginPath();c.moveTo(x-dx,y-dy);
    c.lineTo(x-dy*.64,y+dx*.66);c.lineTo(x+dx,y+dy);c.lineTo(x+dy*.6,y-dx*.63);c.fill()
   }
  }
  c.restore()
 }
 function tuft(tile,flowers){
  const c=leaves;c.save();c.translate(512*(tile%2),512*(tile>>1));c.beginPath();c.rect(1,1,510,510);c.clip();
  const colors=flowers?['#7c774b','#636334','#939049','#9e9d5c','#b2a053']:['#c9b877','#e5ce80','#b7a059','#f0d893','#817440','#8e914b'];
  for(let j=0;j<175;j++){
   const x=range(90,420),w=range(1.9,6.4),y=range(46,414)+Math.abs(x-256)*.39,u=x+range(-107,101);
   const X=(x+u)*.5+range(-40,40),Y=y+range(-66,164);
   c.fillStyle=pick(colors);c.beginPath();c.moveTo(x-w,510);c.quadraticCurveTo(X-w,Y,u,y);
   c.quadraticCurveTo(X+w,Y,x+w,510);c.fill();
   if(flowers&&rand()<.22){
    c.fillStyle=pick(['#bd5319','#e7bc57','#fff1a4','#fff3ce']);c.beginPath();c.arc(u,y,range(5,11),0,2*pi);c.fill()
   }
  }
  c.restore()
 }
 spray(0,false);spray(1,true);tuft(2,false);tuft(3,true);
 const verdure=new T.MeshLambertMaterial({map:tex(leaves),vertexColors:true,side:T.DoubleSide,alphaTest:.22});
 verdure.onBeforeCompile=s=>{
  s.uniforms.time=weather;
  s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float phase=time*1.77+position.x*.35+position.z*.19;
   transformed.x+=sin(phase)*(.028+.026*sin(phase*1.87))*fract(uv.y*2.);
  `)
 };
 function plant(x,y,z,w,h,tile,ry,lod,tint=0xffffff,count=2){
  if(cpu)count=Math.min(count,2);
  for(let i=0;i<count;i++){
   add(primitive('panel',()=>new T.PlaneGeometry()),x,y,z,w,h,1,tint,'plain',ry+i*pi/count,0,0,verdure,lod,[(tile%2)*.5+.003,.503-(tile>>1)*.5,.494,.494])
  }
 }
 const shade=[];
 function olive(x,z,h=5.3){
  const r=h*.047;
  block(x,z,r*1.75,r*1.75,h*.54);
  const a=rand()*2*pi;
  tube(x,h*.185,z,r,h*.37,0x77614b,7,'wood',r*.65);
  for(let i=0;i<4;i++){
   const b=a+i*pi*.5;
   beam([x,h*.24,z],[x+r*1.32*cos(b),.012,z+r*1.32*sin(b)],r*.36,0x674d3b,'wood')
  }
  for(let i=0;i<4;i++){
   const b=a+i*pi*.5,tx=x+cos(b)*h*.264,tz=z+sin(b)*h*.264,ty=h*range(.54,.8);
   beam([x,h*.28,z],[tx,ty,tz],r*.39,0x70563d,'wood');
   plant(tx,ty,tz,h*.65,h*.45,0,b,0,pick([0xf6ffce,0xdceacb,0xfdfde2]))
  }
  plant(x,h*.8,z,h*.64,h*.45,0,a,0,0xedfdd2,3);
  shade.push([x,z,h*.62,h*.6,.47])
 }
 function cypress(x,z,h,solid){
  const r=h*.022;
  if(solid)block(x,z,2*r,2*r,h*.86);
  tube(x,h*.24,z,r,h*.48,0x655143,6,'wood',r*.44);
  plant(x,h*.584,z,h*range(.204,.281),h*.91,1,rand()*pi,0,0xf2ffd9,3);
  if(solid)shade.push([x,z,h*.21,h*.21,.44])
 }
 function rock(x,z,w,h,d,solid=true){
  const c=pick([0xb8ac95,0xbca78e,0xbab09e,0xc7b699,0xb4ae9b]);
  const big=solid||w>1.42;
  const g=primitive('rock'+(big?'big':'small')+Math.floor(rand()*5),()=>{
   const g=new T.IcosahedronGeometry(1,+big),p=g.attributes.position;
   const k=rand()*7;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=1+.086*sin(x*11+y*8+k)*cos(z*15+k);
    p.setXYZ(i,x*s,Math.min(.83,y+.08*sin(2*x+k))*s,z*s)
   }
   g.computeVertexNormals();return g
  });
  add(g,x,h*.16,z,w*.55,h,d*.55,c,'rock',0,0,0,null,big?0:1);
  if(solid){
   block(x,z,w*.82,d*.82,h);shade.push([x,z,w*.88,d*.87,.51])
  }
 }
 const poi=[[-77,-75],[68,-81],[0,-12],[86,32],[-68,56],[43,96],[196,-141],[-166,-174],[-183,150],[158,171]];
 // Coarse road bins keep several thousand scrub tests linear in the
 // number of plants, even with the much longer outer road network.
 const lanes=new Map();
 const lane=(x,z)=>(x>>4)+64*(z>>4);
 function indexRoad(){
  for(const {x,z} of road)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const k=lane(x,z)+i+j*64;
   if(!lanes.has(k))lanes.set(k,[]);
   lanes.get(k).push({x,z})
  }
 }
 function clear(x,z,r){
  if(Math.abs(x)>limit-1-r||Math.abs(z)>limit-1-r)return false;
  const local=lanes.get(lane(x,z));
  if(local)for(const p of local)if((p.x-x)**2+(p.z-z)**2<(4.5+r)**2)return false;
  for(let i=0;i<poi.length;i++){
   const s=i<6?29:35;
   if(Math.abs(x-poi[i][0])<s+r&&Math.abs(z-poi[i][1])<s+r)return false
  }
  for(const a of pads)if(Math.abs(x-a.x)<a.w*.5+r&&Math.abs(z-a.z)<a.d*.5+r)return false;
  if(r>0)for(const a of blocks)if(Math.abs(x-a.x)<a.w*.5+r+1&&Math.abs(z-a.z)<a.d*.5+r+1)return false;
  return true
 }
 // Utility poles, wire spans and reflective edge markers give scale
 // and a continuous line of sight along otherwise empty road bends.
 function roadside(){
  for(const [roadID,samples] of verges.entries()){
   let last=null;
   for(let i=2;i<samples.length-1;i+=8){
    const q=samples[i],n=samples[i+1];
    const side=roadID%2?-1:1,h=Math.hypot(n.x-q.x,n.z-q.z);
    const nx=(n.z-q.z)*side/h,nz=(q.x-n.x)*side/h;
    const x=q.x+nx*6.45,z=q.z+nz*6.45;
    if(!clear(x,z,.6)){last=null;continue}
    const yaw=Math.atan2(-nz,nx);
    if(i%16===2){
     tube(x,3.45,z,.158,6.9,0x80664e,6,'wood',.092);
     box(x,6.53,z,2.27,.14,.14,0x473c36,'metal',yaw);
     block(x,z,.27,.27,6.9);
     for(const dir of [-1,1]){
      const u=x+dir*nx*.94,v=z+dir*nz*.94;
      box(u,6.74,v,.126,.28,.126,0xf7f1cf,'metal',yaw);
      if(last){
       const a=last.x+last.nx*dir*.94,b=last.z+last.nz*dir*.94;
       const mid=[(u+a)/2,6.25,(v+b)/2];
       beam([u,6.86,v],mid,.026,0x241e1d,'plain');
       beam(mid,[a,6.86,b],.026,0x241e1d,'plain')
      }
     }
     last={x,z,nx,nz};darken(x,z,.88,.81,.36)
    }else{
     for(const dir of [-1,1]){
      const X=q.x+nx*4.88*dir,Z=q.z+nz*4.88*dir;
      if(!clear(X,Z,.12))continue;
      box(X,.405,Z,.15,.81,.12,0xeee9d7,'metal',yaw);
      box(X,.623,Z,.154,.19,.125,0x1c2122,'metal',yaw);
      box(X,.634,Z,.10,.108,.13,0xe7792f,'metal',yaw)
     }
    }
   }
  }
 }
 function pine(x,z,h){
  const a=rand()*pi,r=.023*h;
  block(x,z,r*1.8,r*1.8,h*.65);
  tube(x,h*.369,z,r,h*.738,0x6e503a,6,'wood',r*.37);
  const width=range(.48,.69);
  // Layered, offset fans break up the silhouettes at eye level.
  plant(x,h*.633,z,h*width,h*.825,1,a,0,pick([0xdeeca7,0xc9dfb7,0xfff4c1]),3);
  plant(x+h*.062,h*.535,z-h*.048,h*width*.81,h*.53,1,a+.48,1,0xd1dfb6,3);
  shade.push([x,z,h*.39,h*.38,.6])
 }
 function dryWall(x,z){
  const w=rand()>.5?.69:range(3,5.2),d=w<1?range(3,5):.69,h=range(1,1.52);
  box(x,h*.5,z,w,h,d,0xe2cdae,'stone');
  box(x,h,z,w+.14,.17,d+.14,0xd6c2a6,'rock');
  block(x,z,w,d,h+.085)
 }
 function outcrop(x,z,prominent){
  const w=prominent?range(5.2,7.8):range(2.4,4.6),d=range(.71,1.03)*w;
  const h=prominent?range(3.1,5.7):range(1.08,2.75);
  rock(x,z,w,h,d);
  for(let i=0;i<3;i++){
   const a=i*2.08+rand();
   rock(x+w*.46*sin(a),z+d*.46*cos(a),range(.52,1.35),range(.17,.43),range(.55,1.37),false)
  }
 }
 // Roadside stops and farm equipment. Measured lay-bys outside the driving
 // lanes keep every original spawn and avoid the overhead power lines.
 function waystations(){
  const {frame}=kit,steel=0x576264,iron=0x33393b,tyre=0x242729,cream=0xf4ead2,brass=0xffac42;
  const sides=[-1,1],cabins=[0x447a81,0xbc603f,0x8a8d61,0x558baa,0xddad49,0x407570,0xc7c2a3];
  // Axis-aligned quarters make the same cover rectangles available to
  // movement, bullet tests and the map. Insets keep grass out of the floor.
  function station(x,z,q,w,d){
   const {b,p,wall,label}=frame(x,z,q),a=pi*q*.5;
   function bound(u,v,w,d,h){
    const [X,,Z]=p(u,0,v);
    if(h)block(X,Z,q%2?d:w,q%2?w:d,h);
    else pads.push({x:X,z:Z,w:q%2?d:w,d:q%2?w:d})
   }
   bound(0,0,w,d,0);
   function piece(u,y,v,W,H,D,c,m='metal',roll=0,lod=null){
    add(primitive('box',()=>new T.BoxGeometry()),...p(u,y,v),W,H,D,c,m,a,0,roll,null,lod)
   }
   // Painted details share geometry batches, each using one visible face.
   function stripe(u,y,v,w,h,col,s=1,roll=0){
    add(primitive('panel',()=>new T.PlaneGeometry()),...p(u,y,v),w,h,1,col,'plain',s<0?a+pi:a,0,s*roll,null,1)
   }
   return {b,p,wall,label,piece,bound,a,stripe}
  }
  // Cab-over flatbeds, alternating canvas loads and timber cargo.
  function truck(x,z,q,i){
   const {p,label,piece:b,bound,a}=station(x,z,q,8,3);
   const tint=cabins[i],bed=0x71634f,canopy=i%3===0;
   bound(1.92,0,2.15,2.22,2.57);
   bound(-1.07,0,3.83,2.24,canopy?2.47:1.53);
   darken(x,z,q%2?1.94:4.42,q%2?4.42:1.94,.92);
   ground.save();ground.translate(x,z);ground.rotate(-a);
   for(const s of sides){
    ground.fillStyle='#34271834';ground.fillRect(-4.6,s*.91-.23,7.6,.43);
    ground.fillStyle='#241c1c39';ground.fillRect(-4.36,s*.91-.13,7,.12)
   }
   ground.restore();
   b(0,.65,0,5.99,.5,1.86,iron);
   b(1.92,1.20,0,2.13,.90,2.24,tint);
   b(1.82,1.98,0,1.95,.92,2.19,tint);
   b(1.81,2.48,0,2.08,.19,2.30,tint);
   b(2.854,2.025,0,.20,.79,2.04,0x648397,'glass',.20,0);
   b(2.961,2.025,0,.058,.79,.051,iron,'metal',.20);
   b(1.84,2.596,0,.22,.103,1.71,tint);
   b(1.04,.553,0,.56,.11,2.37,steel);
   b(2.92,1.67,0,.23,.06,2.05,iron);
   b(3.012,1.185,0,.08,.53,1.28,tyre);
   b(3.06,.74,0,.27,.23,2.36,steel);
   b(-3.07,.74,0,.19,.25,2.24,steel);
   b(-1.08,.98,0,3.83,.23,2.29,bed,'wood');
   b(-3,1.31,0,.11,.53,2.29,tint);
   if(canopy){
    b(-1.05,1.79,0,3.81,1.34,2.17,0x848568,'grit');
    b(-1.05,2.47,0,3.88,.12,2.20,0x656b56,'grit');
   }else{
    const length=i%2?2.28:1.53,u=i%2?-1.6:-.23,h=i%2?1.02:.82;
    bound(u,0,length,1.94,1.10+h);
    b(u,1.10+h/2,0,length,h,1.94,0xa87b50,'wood');
    for(const s of sides)b(u+length*.34*s,1.10+h/2,0,.085,h+.03,1.97,iron)
   }
   for(const s of sides){
    b(1.93,2.021,s*1.104,1.47,.701,.044,0x71939d,'glass');
    b(1.216,1.498,s*1.151,.032,1.733,.041,iron);
    b(2.425,2.036,s*1.133,.064,.77,.04,iron);
    b(1.96,1.394,s*1.122,1.56,.483,.04,tint);
    b(1.4,1.496,s*1.164,.29,.069,.05,tyre);
    b(2.55,1.794,s*1.23,.068,.067,.334,steel);
    b(2.62,1.946,s*1.366,.14,.35,.13,iron);
    b(1.84,2.632,s*.789,.24,.098,.141,brass);
    b(3.039,1.114,s*.858,.116,.226,.317,cream);
    b(3.039,1.313,s*.93,.118,.092,.172,brass);
    b(-3.131,.81,s*.824,.12,.108,.349,0xcf372b);
    b(-1.962,.662,s*.923,1.755,.51,.32,iron);
    b(-1.066,1.306,s*1.10,3.88,.51,.113,tint);
    b(-1.066,1.55,s*1.13,3.92,.056,.11,steel);
    b(-1.066,1.292,s*1.16,3.8,.044,.04,cream);
    for(const u of [-2.87,-1.75,-.59,.61]){
     b(u,1.298,s*1.179,.084,.545,.095,iron);
     if(canopy)b(u,2.023,s*1.092,.05,.932,.035,0x5f5548)
    }
    for(const u of [-2.12,2.03]){
     const [X,,Z]=p(u,0,.95*s);
     darken(X,Z,.73,.63,.78);
     // Wheels remain visible even at the lowest scenery setting.
     const wheel=(radius,depth,v,c,n,lod)=>add(primitive('hub'+n,()=>new T.CylinderGeometry(1,1,1,n)),
      ...p(u,.496,v*s),radius,depth,radius,c,'metal',a,pi/2,0,null,lod);
     wheel(.506,.43,.967,tyre,12,0);wheel(.31,.065,1.185,steel,10,1);
     wheel(.202,.072,1.213,iron,8,1);wheel(.106,.077,1.246,0x9d9484,6,1);
     b(u,1.012,s*1.078,1.07,.107,.33,iron);
     b(u-.59,.825,s*1.078,.092,.417,.33,iron,'metal',-.46);
     b(u+.59,.825,s*1.078,.092,.417,.33,iron,'metal',.46);
     b(u-.68,.442,s*1.012,.083,.54,.389,tyre)
    }
   }
   for(let k=-2;k<3;k++)b(3.063,1.19+k*.101,0,.04,.029,1.24,steel);
   sign(...p(-3.066,1.28,0),.73,.22,'35 OA 0'+(i+1),a-pi/2,'#e4dfcc','#1e2f30');
   label(1.938,1.411,1.149,.52,.181,'OA  /  0'+(i+1),'#333e3b');
  }
  for(const [i,loc] of [[19,-167,2],[115,-194,2],[-137,114,3],[118,136,2],[-177,-20,0],[179,19,0],[-25,182,1]].entries())truck(...loc,i);
  // Low Jersey barriers have a broad foot, tapered shoulder and marker
  // bands on both faces. Space beside each end for walking around them.
  function barrier(x,z,q){
   const {b,stripe,bound}=station(x,z,q,4.1,1.1);
   bound(0,0,3.47,.63,1.13);
   b(0,.183,0,3.51,.366,.749,0xb2a995,'rock');
   b(0,.731,0,3.47,.805,.29,0xe0d6bc,'rock');
   for(const s of sides){
    b(0,.462,s*.24,3.45,.409,.208,0xbab5a5,'rock',-s*.555);
    stripe(0,.918,s*.151,3.37,.353,0x353b37,s);
    for(let j=-3;j<4;j++)stripe(.432*j,.918,s*.162,.213,.284,brass,s,-.46)
   }
   darken(x,z,q%2?.84:2.32,q%2?2.32:.84,.47)
  }
  for(const loc of [[-118,-151,3],[-41,-167,2],[56,-204,0],[153,-170,1],[179,-39,1],[224,2,3],
   [189,74,1],[120,182,0],[52,201,0],[-42,189,0],[-185,80,3],[-223,43,1],[-125,-123,3],[-104,53,0],
   [-99,14,2],[119,41,2],[147,21,0],[-27,-135,3],[-44,109,1],[-12,152,3]])barrier(...loc);
  // The shelter has one open face. The glazed sides and back stop fire.
  for(const [x,z,q,name] of [[-11,-180,0,'ÇAM GEÇİDİ'],[87,-213,0,'DALGAKIRAN'],[230,34,3,'LİMAN'],[-95,198,0,'KERVANSARAY'],[-131,21,2,'ESKİ KASABA']]){
   const {b,p,wall,label,a,bound,stripe}=station(x,z,q,10,4.7),paint=0x296265;
   ground.save();ground.translate(x,z);ground.rotate(-a);
   ground.fillStyle='#baa98d';ground.fillRect(-5,-2.29,10,4.58);ground.fillStyle='#a9a397';ground.fillRect(-4.27,-1.78,8.54,3.58);
   ground.strokeStyle='#d3c8af';ground.lineWidth=.08;ground.strokeRect(-4,-1.6,8,3.2);
   ground.restore();
   wall(0,-1.21,5.44,.28,2.72,0xe8dcbf);
   wall(0,-.81,3.87,.66,.52,0x996744,'wood');
   b(0,2.72,.14,6.44,.142,3.53,paint,'metal',.055);
   b(0,2.542,1.886,6.47,.35,.126,paint,'metal');
   b(0,2.353,1.886,6.47,.052,.131,cream,'metal');
   for(const s of sides){
    bound(2.67*s,-.34,.28,1.92,2.6);
    b(2.67*s,.57,-.34,.28,1.14,1.92,0xe7decb,'stone');
    b(2.65*s,1.29,.547,.188,2.58,.191,paint,'metal');
    b(2.651*s,1.85,-.283,.104,1.48,1.48,0x66959e,'glass');
    b(2.65*s,1.172,-.366,.33,.093,1.99,paint,'metal');
    b(1.32*s,1.612,-1.041,1.35,1.81,.056,paint,'metal');
    b(1.32*s,1.602,-.999,1.18,1.64,.061,s<0?0xc79b63:0xb7bfad,'metal');
    stripe(1.32*s,2.219,-.954,.92,.114,cream);
    for(let n=0;n<4;n++)stripe(1.32*s,1.36-.125*n,-.954,n===3?.595:.92,.048,paint)
   }
   label(0,2.561,1.964,2.21,.311,name,'#234f4c');
   label(-1.32,1.71,-.95,1.01,.35,'OA','#8e362a');
   label(1.32,1.71,-.95,1.01,.35,'VEYRA');
   sign(...p(0,1.76,-1.372),2.36,.614,name,a+pi,'#2c605d');
   darken(x,z,q%2?2.68:4.1,q%2?4.1:2.68,.71)
  }
  // Split each harvest stack into independent low and high cover. Faces
  // vary slightly in colour, with fine straw packed into a shared tile.
  for(const [x,z,q] of [[22,150,0],[56,162,2],[-118,158,0],[-84,170,2],[127,-181,0],[144,-169,2],
   [119,79,0],[153,91,2],[-26,238,0],[8,226,2],[-175,46,0],[-141,46,2]]){
   const {b,bound}=station(x,z,q,4,1.84);
   const lean=x%2?.26:-.28;
   bound(0,0,3.44,1.34,1.02);bound(lean,0,1.69,1.25,2.02);
   for(const [u,y,tint] of [[-.864,.51,0xe2b972],[.864,.51,0xd3a554],[lean,1.516,0xe5bc6c]]){
    b(u,y,0,1.71,1.006,1.31,tint,'straw');
    for(const k of sides)b(u+k*.473,y,0,.037,1.037,1.342,0x766547,'wood')
   }
   darken(x,z,2.66,1.44,.63)
  }
  // Elevated irrigation tanks break up the skyline on the long, exposed
  // field crossings. Only the pylons and pipe obstruct ground movement.
  for(const [x,z] of [[39,150],[-101,158],[136,91],[-158,58]]){
   const {wall}=station(x,z,0,4.8,4);
   for(const s of sides)for(const k of sides){
    const X=x+s*1.27,Z=z+k*1.27;
    wall(s*1.27,k*1.27,.299,.299,6.68,steel,'metal');
    box(X,.39,Z,.488,.78,.488,0xb3a98f,'rock');
    beam([X,2.22,Z],[x-s*1.27,6.41,Z],.066,iron,'metal');
    beam([X,2.22,Z],[X,6.41,z-k*1.27],.066,iron,'metal')
   }
   box(x,6.63,z,3.89,.23,3.89,steel,'metal');
   tube(x,8.505,z,1.865,3.57,0xacc1be,16,'metal');
   const hoop=primitive('hoop',()=>new T.CylinderGeometry(1,1,1,16,1,true));
   for(const y of [6.81,8.1,9.32,10.29])add(hoop,x,y,z,1.91,.109,1.91,steel,'metal',0,0,0,null,1);
   tube(x,10.65,z,1.92,.689,0x596968,16,'metal',.49);
   tube(x,11.096,z,.496,.221,iron,8,'metal');
   tube(x,3.42,z,.168,6.84,0x985939,8,'metal');
   block(x,z,.33,.33,6.84);
   for(const s of sides){
    box(x,8.71,z+s*1.86,1.95,.78,.083,iron,'metal');
    sign(x,8.71,z+s*1.91,1.83,.706,'OA',s<0?pi:0,'#324a4b')
   }
   darken(x,z,3.29,3.29,.555)
  }
 }
 function wilds(){
  indexRoad();roadside();
  // Scatter solid cover before non-solid undergrowth. Keep all collision
  // placements independent of the rendering backend and graphics tier.
  for(let z=-240;z<249;z+=16)for(let x=-240;x<249;x+=16){
   const outer=Math.max(Math.abs(x),Math.abs(z))>120;
   const woodland=Math.min(x+32,z)<-128;
   for(let attempt=0;attempt<4;attempt++){
    const X=x+range(-6,6),Z=z+range(-6,6);
    if(!clear(X,Z,2.89))continue;
    const t=rand();
    if(woodland&&t<.68){
     pine(X,Z,range(7.35,14));
     for(let j=0;j<2;j++){
      const u=X+range(-8,8),v=Z+range(-8,8);
      if(clear(u,v,2.35))pine(u,v,range(5.77,11.92))
     }
    }else if(t<.42||woodland&&t<.92){
     outcrop(X,Z,outer&&rand()<.27&&clear(X,Z,4.85))
    }else if(t<.64)olive(X,Z,range(4.45,7.26));
    else if(t<.83)cypress(X,Z,range(6.4,11.2),true);
    else dryWall(X,Z);
    break
   }
  }
  waystations();
  for(let i=0;i<3640;i++){
   const x=range(-249,249),z=range(-249,249);
   if(!clear(x,z,0))continue;
   const shrub=rand()<.356,w=range(1.2,2.74),h=range(.54,1.18);
   if(shrub){
    plant(x,h*.347,z,w*.8,h,0,rand()*pi,1,0xc2c991,3);
    shade.push([x,z,w*.71,w*.67,.48])
   }
   if(cpu)continue;
   for(let j=0;j<5;j++){
    const H=range(.18,.52),X=x+range(-2,2),Z=z+range(-2,2);
    if(j%2===0)darken(X,Z,.61,.57,.29);
    plant(X,H*.46,Z,range(.57,1.1),H,rand()<.2?3:2,rand()*pi,2,pick([0xe9eaab,0xc6bf81,0xb1b66f,0xd0ca99]))
   }
  }
  for(const a of shade)darken(...a)
 }
 // Outside the playable shelf, the northern & western escarpments rise
 // inland. The south and east shelves slope down to the surf.
 function coast(){
  for(let side=0;side<4;side++){
   const cliff=side<2,axis=side%2;
   const pos=[],color=[],uv=[],idx=[],n=168,m=cliff?12:4;
   const pt=(x,y,z)=>axis?[z,y,x]:[x,y,z];
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const t=i/n*2-1;
    const X=t*(shelf+(cliff?j*7:j*4)),Z=cliff?-shelf-j*7:shelf+j*4;
    const height=(.66+.24*sin(t*11)+.32*cos(t*6+side)+.17*sin(t*23+side*2));
    const Y=cliff?j===0?0:Math.min(1,j/4)*height*(33+sin(j*1.53)*6+range(-6,6))*(1-j*.031):
     -j*.92+(j?range(-.19,.19)+sin(X*.125)*.46:0);
    const k=pos.length/3;
    pos.push(...pt(X,Y,Z));uv.push(X/(cliff?16:4),Z/(cliff?11:4)+Y*.031);
    const tint=new T.Color(cliff?pick([0xb9a48b,0xb6aa94,0x9b9780,0xb4a089,0xb6a685]):j<2?0xf6dbab:0xcfba96);
    if(cliff&&j>4&&j<9)tint.lerp(new T.Color(0x5c6d48),range(.13,.81));
    color.push(tint.r,tint.g,tint.b);
    if(i&&j){
     const a=k-m-2,b=k-1,c=k-m-1;
     if(axis===+cliff)idx.push(a,c,b,b,c,k);else idx.push(a,b,c,b,k,c)
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   const o=mesh(g,new T.MeshLambertMaterial({vertexColors:true,map:tex(tiles[cliff?'rock':'grit'].c),side:T.DoubleSide}));
   o.receiveShadow=true;
   if(cliff){
    for(let j=0;j<72;j++){
     const [x,y,z]=pt(range(-254,254),0,range(-268,-258));
     rock(x,z,range(2.3,8),range(1.5,7.2),range(2.4,7.6),false);
     if(j%3===0)cypress(x,z,range(7,13),false)
    }
   }else{
    for(let j=0;j<22;j++){
     const [x,y,z]=pt(range(-252,251),0,range(264,283));
     add(primitive('seaRock',()=>new T.IcosahedronGeometry(1,1)),x,-2.2,z,range(2,5),range(.31,2.21),range(2,4.7),0x92897e,'rock')
    }
   }
  }
  // Layered, asymmetric offshore summits and a sea light.
  for(let i=0;i<24;i++){
   const a=range(-.78,2.35),r=range(332,406)/Math.max(cos(a),sin(a)),h=range(8,39);
   const geo=primitive('isle'+i%3,()=>{
    const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position;
    for(let k=0;k<p.count;k++){
     const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
     p.setY(k,y*(.76+.107*sin(x*12)+.11*sin(z*9+i)+.064*cos(z*14+x*23)))
    }
    g.computeVertexNormals();return g
   });
   add(geo,r*cos(a),-4,r*sin(a),range(24,60),h,range(33,64),0x56737b,'rock',a)
  }
  for(const [x,z] of [[298,176],[-50,295],[317,-105],[-175,334],[80,314],[289,-210]]){
   box(x,-2.29,z,12,1.3,3.4,0xe4ded0,'metal');
   box(x,-1.62,z,8,.33,2.98,0x41596f,'metal');tube(x,3.45,z,.11,11,0x393b41);
   for(const [a,b,c] of [[[x+.21,8.51,z],[x+5.68,-.24,z],[x+.21,-.98,z]],[[x-.3,6.77,z],[x-.32,-.96,z],[x-4.72,-.6,z]]]){
    triangle(a,b,c,0xfff4e9,'plain');triangle(c,b,a,0xfff4e9,'plain')
   }
  }
  for(let i=0;i<16;i++)rock(299+range(-5,5),-13+range(-6,6),range(5,13),range(.8,5),range(5,12),false);
  tube(299,9,-13,2.94,14,0xf8f5e8,18,'stucco',1.93);
  tube(299,10,-13,2.56,2.9,0xc53929,18,'stucco',2.31);
  for(const [y,r,h,c] of [[16,2.82,.6,0x393839],[17.4,1.68,2.5,0xffcc6a],[18.86,2.06,.59,0xa43d1e],[20,.14,1.98,0x272f32]]){
   tube(299,y,-13,r,h,c,16,'plain')
  }
 }
 pave();
 // Artwork and gameplay use separate seeds. Material changes should not
 // relocate a trunk through a landing or loot point.
 seed=1856909938;
 const kit={box,block,tube,beam,sphere,sign,triangle,olive,pad,ground,V,rand,range,pick,cypress,rock};
 buildVeyraDistricts(kit);
 seed=3888172258;buildVeyraOuter(kit);
 flush();
 seed=2622499345;wilds();flush();seed=16556329;coast();terrain();flush();setDusk(false);shadowQuality(1);
 const open=(x,z)=>!blocks.some(a=>Math.abs(x-a.x)<a.w/2+1&&Math.abs(z-a.z)<a.d/2+1);
 const spawns=road.filter((p,i)=>i%7===0&&open(p.x,p.z)).map(({x,z})=>({x,z}));
 const start=spawns[0],goals=spawns.slice(1,3),exit=spawns[3],control=spawns.slice(4,7);
 world.userData.arenaBlocks=blocks;world.userData.climate=5;
 let gone=false;
 function dispose(){
  if(gone)return;gone=true;root.removeFromParent();root.clear();shadow.dispose();
  if(world.userData.arenaBlocks===blocks){delete world.userData.arenaBlocks;delete world.userData.climate}
  if(world.fog===fog)world.fog=prevFog;if(world.background===sky)world.background=prevBG;
  for(const a of owned)a.dispose();owned.clear();lods.length=0
 }
 return {blocks,spawns,goals,exit,start,weather,lightDir,control,setDusk,shadowQuality,dispose,stream,limit}
}
