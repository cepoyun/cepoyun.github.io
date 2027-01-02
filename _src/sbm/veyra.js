// VEYRA • paved coastal circuit and the ridge road. Shared with tactical map.
const veyraRoads=[
 [[-77,-75],[-48,-63],[-24,-64],[3,-72],[35,-77],[68,-81],[98,-66],[104,-45],[95,-23],[84,1],[86,32],[80,63],[67,75],[43,96],[9,97],[-20,86],[-48,79],[-68,56],[-84,27],[-92,3],[-88,-20],[-77,-47],[-77,-75]],
 [[-92,3],[-64,3],[-40,-7],[0,-12],[33,-7],[55,8],[68,27],[86,32]],
 [[3,-72],[11,-54],[7,-38],[0,-12],[-8,19],[-21,36],[-49,46],[-68,56]],
 [[-8,19],[8,46],[28,59],[42,75],[43,96]]
];
function makeVeyra(world,renderer){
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
 Object.assign(shadow.camera,{left:-173,right:173,top:173,bottom:-173,near:3,far:470});
 shadow.camera.updateProjectionMatrix();shadow.bias=-.00023;shadow.normalBias=.085;
 function shadowQuality(tier){
  const size=tier===0?1024:2048;
  if(size!==shadow.mapSize.x){
   shadow.map?.dispose();shadow.map=null;shadow.mapSize.set(size,size);renderer.shadowMap.needsUpdate=true
  }
 }
 function setDusk(on){
  dusk.value=+!!on;hemi.color.setHex(on?0xb2c3ee:0xd4e9ff);hemi.intensity=on?1.31:1.72;
  sun.color.setHex(on?0xff9947:0xffe2b6);sun.intensity=on?3.07:3.52;
  lightDir.set(-.61,on?.31:.98,.82).normalize();sun.position.copy(lightDir).multiplyScalar(234);
  sky.setHex(on?0xf5b38e:0xd6e9eb);fog.color.copy(sky);fog.density=on?.0081:.0068;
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
  const geometry=water?new T.PlaneGeometry(910,910):new T.SphereGeometry(480,32,18);
  const body=mesh(geometry,new T.ShaderMaterial({
   side:water?T.FrontSide:T.BackSide,depthWrite:water,
   uniforms:{time:weather,dusk,haze:{value:sky},sun:{value:lightDir},field:{value:field}},
   vertexShader:'varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`
    varying vec3 wp;uniform sampler2D field;uniform float time,dusk;uniform vec3 haze,sun;
    void main(){
     vec3 n=normalize(wp-cameraPosition);
     float light=max(dot(sun,n),0.);
    `+(water?`
     vec2 uv=wp.xz*vec2(.017,.086);
     float ripple=texture2D(field,uv+time*.009).r+texture2D(field,uv.yx*2.33-time*.024).r;
     float shore=max(wp.x,wp.z)-136.+sin(wp.z*.1)*1.4+sin(wp.x*.09)*1.7;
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
  if(water){body.rotation.x=-pi/2;body.position.y=-2.35}else body.renderOrder=-20
 }
 if(!cpu){backdrop(false);backdrop(true)}
 else{
  const water=mesh(new T.PlaneGeometry(870,870),new T.MeshBasicMaterial({color:0x188499}));
  water.rotation.x=-pi/2;water.position.y=-2.35
 }
 const atlas=canvas(1024),tiles={},types=['plain','stucco','stone','metal','glass','wood','roof','leaf','rock','grit'];
 for(const [i,name] of types.entries()){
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
  atlas.drawImage(c.canvas,i%4*256,(3-(i>>2))*256);
  tiles[name]={i,c,size:[1,4,3.4,3,3,2,3.3,2.5,4,3][i]}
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
  const a=Math.min(1,Math.max(0,.42+1.15*soil[j])),f=grain[j]*48;
  img.data.set([191-a*64+f,166-a*34+f,123-a*47+f,255],j*4)
 }
 base.putImageData(img,0,0);ground.drawImage(base.canvas,0,0,2048,2048);
 ground.translate(1024,1024);ground.scale(8,8);
 const pads=[];
 function pad(x,z,w,d,color='#bdb096'){
  pads.push({x,z,w,d});
  ground.fillStyle=typeof color==='number'?'#'+new T.Color(color).getHexString():color;
  ground.fillRect(x-w/2,z-d/2,w,d)
 }
 function block(x,z,w,d,h){blocks.push({x,z,w,d,h})}
 const road=[];
 function pave(){
  ground.lineJoin=ground.lineCap='round';
  const p=new Path2D();
  for(const route of veyraRoads){
   const spline=new T.CatmullRomCurve3(route.map(([x,z])=>V(x,0,z)));
   for(const [i,v] of spline.getPoints(route.length*11).entries()){
    if(i)p.lineTo(v.x,v.z);else p.moveTo(v.x,v.z);
    road.push(v)
   }
  }
  for(const [w,color] of [[10,'#cfb69359'],[8.4,'#c3ad86a1'],[7,'#716f65'],[6.83,'#c6bea6'],[6.44,'#747676'],[5.92,'#928f87'],[5.74,'#797976'],[4.7,'#71716e'],[3.6,'#797974'],[2.1,'#777773']]){
   ground.lineWidth=w;ground.strokeStyle=color;ground.stroke(p)
  }
  ground.lineCap='butt';ground.setLineDash([3.6,4.5]);ground.strokeStyle='#f4df9b';ground.lineWidth=.14;ground.stroke(p);ground.setLineDash([]);
  for(const {x,z} of road)for(let j=0;j<16;j++){
   ground.fillStyle=pick(['#46392622','#f3e4be30','#b5a08043']);
   ground.fillRect(x+range(-5.2,5.2),z+range(-5.2,5.2),range(.1,.37),range(.1,.33))
  }
  for(let i=0;i<4800;i++){
   const x=range(-128,128),z=range(-128,128);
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
     vec3 fine=texture2D(grit,vMapUv*94.).rgb;
     vec3 coarse=texture2D(grit,vMapUv.yx*23.).rgb;
     diffuseColor.rgb*=(.113+.84*fine+.413*coarse);
    `)
   }
  }
  const o=mesh(new T.PlaneGeometry(256,256),mat);o.rotation.x=-pi/2;o.receiveShadow=true
 }
 // Batches separate silhouettes from optional small details. Rendering
 // distance never changes cover collisions or the seeded world layout.
 const chunks=new Map(),lods=[],prims=new Map(),obj=new T.Object3D(),norm=new T.Matrix3(),p=V(),v=V(),col=new T.Color();
 const cell=cpu?11:42,up=V(0,1,0);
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
    g.setAttribute(name,new T.Float32BufferAttribute(data,n))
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
  fog.density=drop?.0043:dusk.value?.0081:.0068;
  const detail=cpu?13:high===2?85:high?64:45,far=cpu?(drop?122:86):drop?360:high?244:212;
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
  const g=primitive('rock'+Math.floor(rand()*5),()=>{
   const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;
   const k=rand()*7;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=1+.086*sin(x*11+y*8+k)*cos(z*15+k);
    p.setXYZ(i,x*s,Math.min(.83,y+.08*sin(2*x+k))*s,z*s)
   }
   g.computeVertexNormals();return g
  });
  add(g,x,h*.16,z,w*.55,h,d*.55,c,'rock');
  if(solid){
   block(x,z,w*.82,d*.82,h);shade.push([x,z,w*.88,d*.87,.51])
  }
 }
 const poi=[[-77,-75],[68,-81],[0,-12],[86,32],[-68,56],[43,96]];
 function clear(x,z,r){
  if(Math.abs(x)>124-r||Math.abs(z)>124-r)return false;
  for(const p of road)if((p.x-x)**2+(p.z-z)**2<(4.5+r)**2)return false;
  for(const [a,b] of poi)if(Math.abs(x-a)<29+r&&Math.abs(z-b)<29+r)return false;
  for(const a of pads)if(Math.abs(x-a.x)<a.w*.5+r&&Math.abs(z-a.z)<a.d*.5+r)return false;
  if(r>0)for(const a of blocks)if(Math.abs(x-a.x)<a.w*.5+r+1&&Math.abs(z-a.z)<a.d*.5+r+1)return false;
  return true
 }
 function wilds(){
  // Space useful cover evenly before filling gaps with scrub. Never alter
  // the seeded placement depending on quality or rendering backend.
  for(let z=-120;z<125;z+=14)for(let x=-120;x<125;x+=14){
   for(let attempt=0;attempt<5;attempt++){
    const X=x+range(-5,5),Z=z+range(-5,5);if(!clear(X,Z,2.7))continue;
    const t=rand();
    if(t<.46){
     rock(X,Z,range(2.4,4.9),range(1.1,2.75),range(2,4.9));
     for(let i=0;i<4;i++)rock(X+range(-2,2),Z+range(-2,2),range(.52,1.35),range(.17,.43),range(.55,1.37),false)
    }else if(t<.75)olive(X,Z,range(4.35,6.8));
    else if(t<.92)cypress(X,Z,range(6.4,11.2),true);
    else{
     const w=rand()>.5?.69:range(3,5.2),d=w<1?range(3,5):.69,h=range(1,1.52);
     box(X,h*.5,Z,w,h,d,0xf1dabe,'stone');box(X,h,Z,w+.14,.17,d+.14,0xd6c2a6,'rock');
     block(X,Z,w,d,h+.085)
    }
    break
   }
  }
  for(let i=0;i<1150;i++){
   const x=range(-124,124),z=range(-124,124);
   if(!clear(x,z,0))continue;
   const shrub=rand()<.265,w=range(1.2,2.64),h=range(.54,1.13);
   if(shrub){
    plant(x,h*.34,z,w*.8,h,0,rand()*pi,1,0xc2c991,3);
    shade.push([x,z,w*.71,w*.67,.48])
   }
   for(let j=0;j<8;j++){
    const H=range(.14,.46),X=x+range(-2,2),Z=z+range(-2,2);
    if(j%2===0)darken(X,Z,.61,.57,.29);
    plant(X,H*.46,Z,range(.55,1.02),H,rand()<.2?3:2,rand()*pi,2,pick([0xe9eaab,0xc6bf81,0xb1b66f,0xd0ca99]))
   }
  }
  for(const a of shade)darken(...a)
 }
 // Outside the playable shelf, the northern & western escarpments rise
 // inland. The south and east shelves slope down to the surf.
 function coast(){
  for(let side=0;side<4;side++){
   const cliff=side<2,axis=side%2;
   const pos=[],color=[],uv=[],idx=[],n=104,m=cliff?12:4;
   const pt=(x,y,z)=>axis?[z,y,x]:[x,y,z];
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const t=i/n*2-1;
    const X=t*(128+(cliff?j*6:j*4)),Z=cliff?-128-j*6:128+j*4;
    const height=(.66+.24*sin(t*11)+.32*cos(t*6+side)+.17*sin(t*23+side*2));
    const Y=cliff?j===0?0:Math.min(1,j/4)*height*(23+sin(j*1.53)*4+range(-6,6))*(1-j*.031):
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
     const [x,y,z]=pt(range(-126,125),0,range(-139,-130));
     rock(x,z,range(2.3,8),range(1.5,7.2),range(2.4,7.6),false);
     if(j%3===0)cypress(x,z,range(7,13),false)
    }
   }else{
    for(let j=0;j<22;j++){
     const [x,y,z]=pt(range(-124,119),0,range(136,155));
     add(primitive('seaRock',()=>new T.IcosahedronGeometry(1,1)),x,-2.2,z,range(2,5),range(.31,2.21),range(2,4.7),0x92897e,'rock')
    }
   }
  }
  // Layered, asymmetric offshore summits and a sea light.
  for(let i=0;i<17;i++){
   const a=range(-.85,2.64),r=range(241,315),h=range(7,33);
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
  for(const [x,z] of [[175,102],[-50,176],[193,-71]]){
   box(x,-2.29,z,12,1.3,3.4,0xe4ded0,'metal');
   box(x,-1.62,z,8,.33,2.98,0x41596f,'metal');tube(x,3.45,z,.11,11,0x393b41);
   for(const [a,b,c] of [[[x+.21,8.51,z],[x+5.68,-.24,z],[x+.21,-.98,z]],[[x-.3,6.77,z],[x-.32,-.96,z],[x-4.72,-.6,z]]]){
    triangle(a,b,c,0xfff4e9,'plain');triangle(c,b,a,0xfff4e9,'plain')
   }
  }
  for(let i=0;i<16;i++)rock(185+range(-5,5),-13+range(-6,6),range(5,13),range(.8,5),range(5,12),false);
  tube(185,9,-13,2.94,14,0xf8f5e8,18,'stucco',1.93);
  tube(185,10,-13,2.56,2.9,0xc53929,18,'stucco',2.31);
  for(const [y,r,h,c] of [[16,2.82,.6,0x393839],[17.4,1.68,2.5,0xffcc6a],[18.86,2.06,.59,0xa43d1e],[20,.14,1.98,0x272f32]]){
   tube(185,y,-13,r,h,c,16,'plain')
  }
 }
 pave();
 // Artwork and gameplay use separate seeds. Material changes should not
 // relocate a trunk through a landing or loot point.
 seed=1856909938;
 buildVeyraDistricts({box,block,tube,beam,sphere,sign,triangle,olive,pad,ground,V,rand,range,pick});
 seed=2622499345;wilds();coast();terrain();flush();setDusk(false);shadowQuality(1);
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
 return {blocks,spawns,goals,exit,start,weather,lightDir,control,setDusk,shadowQuality,dispose,stream,limit:125}
}
