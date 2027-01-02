// Run node build.cjs && node test.cjs. No browser, network, WebGL or scratch files.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const zlib=require('node:zlib');
const assert=require('node:assert/strict');
const THREE=require('three');
const read=(name,encoding='utf8')=>fs.readFileSync(path.join(__dirname,name),encoding);
const source=names=>names.map(n=>read(n+'.js')).join('\n');
const binary=name=>read(name,null);
const noop=()=>{};

// This is the one-entry archive written by build.cjs. Inspect both headers,
// inflate in memory and verify the bytes against the web release.
function offlinePage(){
 const data=binary('dist/Strikebound.zip');
 const u32=offset=>data.readUInt32LE(offset),u16=offset=>data.readUInt16LE(offset);
 const end=data.length-22;
 assert.equal(u32(end),0x06054b50,'Missing ZIP end marker');
 assert.equal(u16(end+8),1);
 assert.equal(u16(end+10),1);
 const center=u32(end+16);
 assert.equal(center+u32(end+12),end);
 assert.equal(u32(center),0x02014b50);
 assert.equal(u32(center+42),0);
 assert.equal(u32(0),0x04034b50);
 assert.equal(u16(6)&1,0);
 assert.equal(data.toString('utf8',30,30+u16(26)),'Strikebound.html');
 assert.equal(data.toString('utf8',center+46,center+46+u16(center+28)),'Strikebound.html');
 const body=30+u16(26)+u16(28),method=u16(8);
 assert.equal(method,u16(center+10));
 assert.equal(body+u32(18),center);
 assert.equal(u32(18),u32(center+20));
 assert.ok(method===8||method===0);
 const payload=data.subarray(body,center);
 const html=method===8?zlib.inflateRawSync(payload,{maxOutputLength:64*1024*1024}):payload;
 assert.equal(html.length,u32(22));
 assert.equal(html.length,u32(center+24));
 assert.equal(u32(14),u32(center+16));
 if(zlib.crc32)assert.equal(zlib.crc32(html),u32(14),'ZIP CRC mismatch');
 return html.toString('utf8')
}
function checkBuild(){
 const web=read('dist/index.html'),script=read('dist/play.js'),cover=binary('dist/cover.jpg');
 for(const file of ['maps.jpg','expansion.jpg','dossier.jpg','weave.jpg','veyra.jpg','frontier.jpg'])assert.ok(binary('dist/'+file).equals(binary(file)),'Release art mismatch');
 assert.doesNotMatch(web,/<title>[^<]*VEYRA|v=040/);assert.match(web,/id="royale"[^>]*Veyra/);
 assert.ok(cover.equals(binary('cover.jpg')),'Cover differs from release source');
 assert.equal(cover.subarray(0,3).toString('hex'),'ffd8ff');
 assert.ok(script.length>100000,'Missing game bundle');
 new Function(script); // Parse only.
 assert.match(web,/<title>STRIKEBOUND/);
 for(const i of [2,3,6,7])assert.ok(web.includes('#region[data-map="'+i+'"]:before'),'New selection must use expansion art');
 assert.match(web,/id="view"/);
 assert.match(web,/id="start"/);
 assert.match(web,/data:font\/woff2;base64,/);
 assert.doesNotMatch(web,/\/\*FONTS\*\/|__COVER__|\/\*APP\*\//);
 assert.deepEqual(web.match(/<script\b[^>]*>/gi),['<script src="play.js?v=0150">']);
 assert.doesNotMatch(web,/(?:\b(?:src|href)\s*=\s*["']|url\(\s*["']?)(?:https?:)?\/\//i);
 const embedded=offlinePage();
 for(const track of ['watch-1.mp3','watch-2.mp3']){
  const mp3=binary(track);
  assert.ok(mp3.length>100000&&binary('dist/'+track).equals(mp3));
  assert.ok(web.includes(track+'?v=092'));
  assert.ok(embedded.includes('data:audio/mpeg;base64,'+mp3.toString('base64')));
 }
 assert.doesNotMatch(embedded,/watch-[12]\.mp3/);
 const expected=web.replace(/watch-[12]\.mp3\?v=092/g,file=>'data:audio/mpeg;base64,'+binary(file.split('?')[0]).toString('base64')).replace('url("veyra.jpg?v=0140")',()=> 'url("data:image/jpeg;base64,'+fs.readFileSync('veyra.jpg').toString('base64')+'")').replace('url("frontier.jpg?v=080")',()=> 'url("data:image/jpeg;base64,'+binary('frontier.jpg').toString('base64')+'")').replace(/src="(weave|dossier)\.jpg\?v=060"/g,(_,file)=>'src="data:image/jpeg;base64,'+fs.readFileSync(file+'.jpg').toString('base64')+'"').replace('src="cover.jpg?v=050"',()=> 'src="data:image/jpeg;base64,'+cover.toString('base64')+'"')
  .replace('url("expansion.jpg?v=050")',()=> 'url("data:image/jpeg;base64,'+fs.readFileSync('expansion.jpg').toString('base64')+'")').replace('url("maps.jpg?v=050")',()=> 'url("data:image/jpeg;base64,'+fs.readFileSync('maps.jpg').toString('base64')+'")').replace('<script src="play.js?v=0150"></script>',()=>'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>');
 assert.ok(embedded===expected,'Offline copy must contain this build of the game and cover');
 assert.doesNotMatch(embedded,/<script\b[^>]*\bsrc\s*=/i);
 assert.doesNotMatch(embedded,/url\("[a-z]+\.jpg\?v=/);
 assert.match(embedded,/src="data:image\/jpeg;base64,/);
 console.log('PASS web bundle and self-contained offline ZIP',Buffer.byteLength(embedded),'bytes')
}

// A tiny canvas adapter is sufficient to construct the procedural world.
// This exercises real Three.js geometry and transforms but does not draw pixels.
function node(){
 const canvas={style:{setProperty:noop},classList:{toggle:noop,remove:noop,add:noop},dataset:{},addEventListener:noop,setAttribute:noop,appendChild:noop,querySelectorAll:()=>[]};
 const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
 const ctx=new Proxy({canvas,createImageData:pixels,getImageData:(x,y,w,h)=>pixels(w,h),
  createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),
  measureText:t=>({width:String(t).length*10})},{get:(o,k)=>o[k]??noop});
 canvas.getContext=()=>ctx;
 return canvas
}
const elements=new Map();
const document={createElement:node,addEventListener:noop,querySelectorAll:()=>[],
 getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id)}};
const rendererStub={capabilities:{getMaxAnisotropy:()=>4},shadowMap:{}};
const {makeArena,makeEffects}=new Function('THREE','document',source(['arena','effects'])+'\nreturn {makeArena,makeEffects}')(THREE,document);

// Independent half-metre flood fill. Require extra clearance for corners,
// all NPC spawn points, both terminals, all rotating flags and extraction.
function connectivity(map){
 const {blocks,spawns,start,goals,exit,control}=map;
 assert.deepEqual(start,{x:0,z:31});
 assert.deepEqual(spawns[0],{x:.6,z:13});
 assert.equal(spawns.length,15);assert.equal(goals.length,2);assert.equal(control.length,3);
 const points=[...spawns,start,...goals,exit,...control];
 for(const b of blocks){
  assert.ok([b.x,b.z,b.w,b.d,b.h].every(Number.isFinite));
  assert.ok(b.w>0&&b.d>0&&b.h>0)
 }
 for(const point of points){
  const radius=control.includes(point)?3.6:goals.includes(point)?2.55:point===exit?3.15:.86;
  for(const b of blocks){
   const distance=Math.hypot(Math.max(0,Math.abs(point.x-b.x)-b.w*.5),Math.max(0,Math.abs(point.z-b.z)-b.d*.5));
   if(distance<radius)assert.fail('Insufficient clearance at '+JSON.stringify({point,b,radius}))
  }
 }
 const blocked=(x,z,r)=>blocks.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
 for(let i=0;i<=72;i++)assert.ok(!blocked(i*.6/72,31-i/4,.31),'Starting lane obstructed');
 const N=149,at=(x,z)=>Math.round(x*2)+74+(Math.round(z*2)+74)*N;
 const steps=new Int32Array(N*N).fill(-1),queue=[at(start.x,start.z)];steps[queue[0]]=0;
 for(let i=0;i<queue.length;i++){
  const current=queue[i];
  for(const j of [current-N,current+N,current-1,current+1]){
   if(steps[j]!==-1)continue;
   const x=(j%N-74)/2,z=(Math.floor(j/N)-74)/2;
   if(Math.abs(x)>36||Math.abs(z)>36||blocked(x,z,.88))continue;
   steps[j]=steps[current]+1;queue.push(j)
  }
 }
 for(const {x,z} of points)assert.ok(steps[at(x,z)]!==-1,'Unreachable '+JSON.stringify({x,z}));
 return queue.length
}
function checkMaps(){
 const world=new THREE.Scene();
 for(const region of [0,1,2,3,4,5,6,7]){
  const map=makeArena(world,rendererStub,region);
  assert.equal(world.userData.arenaBlocks,map.blocks);
  const count=connectivity(map);
  const paint=world.getObjectByName('OA');
  assert.ok(paint?.isMesh&&paint.material.alphaTest>0&&!paint.castShadow);
  const {total,marked,signs,crates}=paint.userData.walls;
  assert.equal(total,[84,64,94,120,56,120,68,64][region]);
  assert.equal(marked*2,total);
  assert.ok(signs>0&&crates===[5,5,3,0,4,5,4,3][region]);
  // A letter can span multiple stone courses. Count its bottom edge only.
  const {position,uv,normal}=paint.geometry.attributes;
  let stamps=0;
  for(let j=0;j<position.count;j+=4){
   const point=i=>new THREE.Vector3().fromBufferAttribute(position,j+i);
   const across=point(1).sub(point(0)),up=point(0).sub(point(2));
   assert.ok(across.length()<=1.101&&across.length()>=.36);
   assert.ok(up.y>0&&uv.getY(j)>uv.getY(j+2));
   assert.equal(uv.getX(j),0);assert.equal(uv.getX(j+1),1);
   assert.ok(across.cross(up).dot(new THREE.Vector3().fromBufferAttribute(normal,j))>0);
   if(uv.getY(j+2)<.0001)stamps++
  }
  assert.equal(stamps,marked+crates);
  console.log('PASS OA',world.children[0].name,marked+'/'+total,'walls,',signs,'signs,',crates,'crates');
  let triangles=0;
  world.traverse(o=>{
   if(!o.geometry)return;
   const {attributes,index}=o.geometry;
   for(const attr of Object.values(attributes))assert.ok(attr.array.every(Number.isFinite),'Non-finite vertex data');
   if(index)assert.ok(index.array.every(n=>n<attributes.position.count),'Invalid triangle');
   if(o.isMesh)triangles+=(index?.count||attributes.position.count)/3
  });
  assert.ok(triangles>0);
  for(const dusk of [true,false]){
   rendererStub.shadowMap.needsUpdate=false;map.setDusk(dusk);
   assert.ok(rendererStub.shadowMap.needsUpdate);
   map.weather.value+=.2;world.updateMatrixWorld(true)
  }
  console.log('PASS',world.children[0].name,map.blocks.length,'colliders,',count,'reachable cells,',triangles,'triangles');
  map.dispose();map.dispose();
  assert.equal(world.children.length,0);assert.equal(world.userData.arenaBlocks,undefined);
  assert.equal(world.fog,null);assert.equal(world.background,null)
 }
 const mount=new THREE.Group(),barrel=new THREE.Object3D();mount.add(barrel);
 const fx=makeEffects(world),from=new THREE.Vector3(0,1,0),to=new THREE.Vector3(1,0,1);
 for(let i=0;i<2400;i++){
  fx.shot(from,to,i%2===1,i%3===1);
  if(i%30===0)fx.scan(from);
  if(i%5===0){mount.rotation.y=i/40;fx.discharge(barrel,i/40,i%4)}
  if(i%10===0)fx.scuff(1,0,1,3.3,1,.7);
  fx.fog(i%600===0?null:{x:0,y:.1,z:10,r:4.2,start:1,t:1+(i%600)/60});
  fx.update(1/60)
 }
 world.traverse(o=>{
  if(!o.instanceMatrix)return;
  assert.ok(o.count>0&&o.count<=o.instanceMatrix.count);
  assert.ok(o.instanceMatrix.array.every(Number.isFinite))
 });
 fx.reset();fx.dispose();assert.equal(world.children.length,0);
 console.log('PASS hit, tracer, casing, scan, dust and smoke pools after 2400 shots')
}

if(!process.argv.includes('--source'))checkBuild();
checkMaps();

// Load local sources into one lexical scope, just like the production bundle.
// Stub only device-facing calls. Caller controls time, random seed and input.
function scenario(files,body){
 if(files.includes('ui'))files.splice(files.includes('init')?files.indexOf('init'):files.length,0,'districts','outer','veyra','royale','music','gyro','packets','transport','room','report','party','online');
 let seed=188034;
 const math=Object.create(Math);
 math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 class NullRenderer {
  constructor(){Object.assign(this,rendererStub,{info:{reset:noop}})}
  setSize(){}clear(){}clearDepth(){}
  render(scene){scene.updateMatrixWorld(true)}
 }
 const T={...THREE,WebGLRenderer:NullRenderer,BufferGeometryUtils:require('three/examples/jsm/utils/BufferGeometryUtils.js')};
 const deps={T,THREE:T,assert,document,Path2D:class {moveTo(){}lineTo(){}closePath(){}},Math:math,innerWidth:844,innerHeight:390,devicePixelRatio:2,
  matchMedia:()=>({matches:true}),getComputedStyle:()=>({}),window:{addEventListener:noop},
  addEventListener:noop,cancelAnimationFrame:noop,requestAnimationFrame:noop};
 const run=new Function(...Object.keys(deps),"'use strict';\n"+source(files)+'\nreturn ('+body+')()');
 return run(...Object.values(deps))
}
scenario(['soldiers','weapon','evac','footsteps','sound','ui','control','engine','hud','lobby','traversal','shoulder','init','effects'],function(){
 init();
 assert.equal($('start').onclick,begin);
 assert.ok($('maptitle').textContent.length>0);
 for(const [w,h] of [[844,390],[390,844],[640,320]]){
  innerWidth=w;innerHeight=h;layout();
  for(const [key,b] of Object.entries(pos)){
   assert.ok(b.x-b.r>=0&&b.y-b.r>=0&&b.x+b.r<=w&&b.y+b.r<=h,key+' clipped at '+w+'x'+h)
  }
 }
 assert.deepEqual(parseCareer(careerCode()),{rounds:0,wins:0,frags:0,xp:0,best:0});
 assert.equal(parseCareer('Y2-1-A-0-0-0'),null);
 for(const r of [0,1,2,3]){
  const old={xp:354,region:r,layouts:{portrait:{fire:{x:.66}}}};
  assert.deepEqual(profile(key=>key==='yanki_3'?JSON.stringify(old):null),{...old,region:r<2?r:r+2});
  assert.deepEqual(profile(key=>key==='sbm_5'?JSON.stringify(old):null),old)
 }
 assert.equal(maps.join(','),'SARP ADA,KIZIL VADİ,NEON MERKEZ,KAYIP TAPINAK,BUZ LİMANI,SAFRAN,ÇAM SIRTI,GÜNEŞ SANTRALİ');
 assert.ok(points.every(q=>q.length===3));
 const air=makeEvac(world,{x:0,z:-34});
 for(let gun=0;gun<guns.length;gun++){
  arms.setWeapon(gun);arms.flash();
  for(let f=0;f<30;f++){
   const dt=1/30;
   arms.update(dt,{time:f*dt,speed:.8,reload:f/30,dusk:gun%2===1});
   for(const soldier of [...actors,...friends,ghost])soldier.update(dt,{time:f*dt,walk:.6,echo:f<10,fire:f===1?1:0});
   air.update(dt,true);
  }
  for(const scene of [world,viewScene]){
   scene.updateMatrixWorld(true);
   scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),'Non-finite transform'))
  }
 }
 console.log('PASS touch layout bounds, career code, 4 loadouts, characters and extraction craft')
});

scenario(['soldiers','weapon','evac','effects','footsteps','sound','ui','control','engine','combat','mode','hud','lobby','traversal','shoulder','init'],function(){
 init();bots=[];m={time:1.1,dead:0};map={blocks:[]};p=playerAt({x:0,z:0});p.pitch=p.yaw=0;
 assert.equal(personnel.length,9);
 assert.equal(new Set(personnel.map(a=>a[0])).size,9);
 for(let i=0;i<personnel.length;i++){
  prefs.operator=i;dress();updateCamera(0);assert.equal(hero.person,i);
  const {blue,red}=teamLineup(i);
  assert.equal(blue.length,3);assert.equal(red.length,4);
  assert.equal(new Set([i,...blue.map(a=>a.person),...red.map(a=>a.person)]).size,8);
  const parts=new Set();
  hero.root.traverse(o=>{if(o.isSkinnedMesh)parts.add(o.geometry)});
  assert.ok(parts.size>=2);
  let portrait=false;
  for(const g of parts){
   for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
   assert.ok(g.index.array.every(v=>v<g.attributes.position.count));
   assert.equal(g.attributes.uv.count,g.attributes.position.count);
   if(g.attributes.uv.array.some(v=>v>.01))portrait=true
  }
  assert.ok(portrait,'Missing facial UVs for '+personnel[i][0]);
  assert.ok(m.third&&hero.root.visible&&camera.position.z>1.8);
  assert.ok(new V(0,p.eye,-54).project(camera).setZ(0).length()<.00001);
  assert.equal(locker.filter(o=>o.root.visible).length,1);
  for(const gun of [0,1,2,3]){
   p.gun=gun;arms.setWeapon(gun);
   for(let j=0;j<40;j++){
    p.yaw=j*.1;p.pitch=Math.sin(j*.3)*.86;p.duck=j/40;p.aim=Math.sin(j*.1)**2;
    updateCamera(1/60);world.updateMatrixWorld(true);
    assert.ok(camera.matrixWorld.elements.every(Number.isFinite));
    assert.equal(m.third,hero.root.visible);
    if(p.aim>.62)assert.ok(!m.third);
    hero.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
   }
   p.aim=p.pitch=p.yaw=0;p.duck=0
  }
 }
 for(const side of [false,true]){
  prefs.shoulderLeft=side;
  let previous=0;
  for(const choice of [0,1,2]){
   prefs.framing=choice;updateCamera(0);
   assert.ok(m.third&&camera.position.z>previous&&Math.sign(camera.position.x)===(side?-1:1));
   assert.ok(new V(0,p.eye,-54).project(camera).setZ(0).length()<.00001);
   previous=camera.position.z;
   p.pitch=1.19;updateCamera(0);assert.ok(camera.position.y>=.12);p.pitch=0
  }
 }
 prefs.framing=1;prefs.shoulderLeft=false;updateCamera(0);
 console.log('PASS both camera shoulders and three distances, floor clearance and reticle alignment');
 // The lens crosses into ADS without reversing or walking off the shot ray.
 p.yaw=p.pitch=p.aim=0;
 let z=Infinity;
 for(let i=0;i<=40;i++){
  p.aim=i/40;updateCamera(1/60);
  assert.ok(camera.position.z<=z+.0001&&camera.position.z>=0);
  assert.ok(new V(0,p.eye,-54).project(camera).setZ(0).length()<.00001);
  z=camera.position.z
 }
 p.aim=0;
 // A wall parallel to the shot must move the camera inboard and
 // never change the ray. Removing cover should ease the arm out again.
 map.blocks.push({x:.68,z:0,w:.23,d:9,h:3});buildNav();updateCamera(0);
 assert.ok(m.third&&camera.position.x<.48);
 const compressed=camera.position.x;
 assert.ok(new V(0,p.eye,-54).project(camera).setZ(0).length()<.00001);
 map.blocks=[];buildNav();updateCamera(1/60);
 assert.ok(camera.position.x>compressed&&camera.position.x<.62);
 map.blocks.push({x:0,z:1.65,w:6,d:.4,h:3});buildNav();updateCamera(0);
 assert.ok(m.third&&camera.position.z<1.42);
 map.blocks[0].z=.7;buildNav();updateCamera(0);assert.ok(!m.third&&camera.position.z===0);
 map.blocks[0].z=-.7;buildNav();updateCamera(0);assert.ok(!m.third&&p.obstruction>.8);
 map.blocks=[];toggleView();updateCamera(0);assert.ok(!m.third);
 toggleView();updateCamera(0);assert.ok(m.third);
 console.log('PASS legacy profile, nine operators, face UVs, LOD, 36 weapon/ADS combinations and shoulder camera collision')
});

// Isolated locomotion checks use the actual skeleton and an advancing world
// transform. They do not draw random numbers from the match simulation.
scenario(['soldiers'],function(){
 const scene=new THREE.Scene(),dt=1/60;
 for(let id=0;id<9;id++){
  const actor=makeSoldier(scene,id%3,id,0);
  const lod=actor.root.children.find(child=>child.isLOD),bones=lod.children[0].skeleton.bones;
  actor.update(0,{player:true});
  let raised=0;
  for(let j=0;j<60;j++){
   actor.root.rotation.y=Math.min(j/30,1)*1.3;
   actor.update(dt,{time:j*dt,pin:true,player:true});
   const y1=bones[9].position.y,y2=bones[12].position.y;
   assert.ok(Math.min(y1,y2)<=.107,'Both feet lifted during pivot');
   raised=Math.max(raised,y1,y2)
  }
  assert.ok(raised>.14,'Pivot did not lift a foot');
  for(let gun=0;gun<4;gun++){
   actor.root.position.set(0,0,0);actor.root.rotation.y=0;actor.update(0,{player:true,gun});
   let phase=0;
   for(let j=0;j<180;j++){
    const speed=j<45?1.72:j<82?6.25:j<117?8.15:j<142?2.6:0;
    const side=j>=117&&j<142?-1.3:0,net=Math.hypot(speed,side);
    phase=(phase+dt*net/strideMeters(net,side/Math.max(.01,net)))%1;
    actor.root.position.z+=speed*dt;actor.root.position.x+=side*dt;
    actor.update(dt,{time:j*dt,pin:true,player:true,gun,gait:phase,walk:speed,strafe:-side,
     sprint:speed>7?1:0,focus:j>=117&&j<142,fire:j===122?1:0,hit:j===133?1:0,
     hitSide:-.7,reload:j>=142?(j-142)/38:0});
    scene.updateMatrixWorld(true);
    for(const bone of bones)assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
    assert.ok(bones[9].position.x<0&&bones[12].position.x>0,'Crossed boots');
   }
  }
  actor.root.removeFromParent()
 }
 console.log('PASS pivot and 36 combinations of stride, sprint, fire, impact and reload')
});

// Locomotion, audible contacts and camera motion share actual world displacement.
scenario(['soldiers','weapon','evac','effects','footsteps','sound','ui','control','engine','combat','mode','hud','lobby','traversal','shoulder','init'],function(){
 state='play';layout();resetInput();
 m={time:1,traceAt:0,trace:[],largeMap:false};map={blocks:[]};
 p=playerAt({x:0,z:20});p.yaw=0;
 const hits=[];S.step=(speed,land,force,side)=>hits.push({t:m.time,speed,land,side});
 function advance(n){for(let i=0;i<n;i++){m.time+=1/60;movement(1/60)}}
 function near(speed){assert.ok(Math.abs(p.speed-speed)<.02,'Unexpected speed '+p.speed)}
 stick.y=-.4;advance(60);near(1.68);
 assert.equal(hits.length,2);
 stick.y=-1;advance(60);near(6.25);
 assert.ok(p.run>.98);
 stickBoost=true;advance(60);near(8.15);
 assert.ok(p.sprint>.98);
 assert.ok(hits.length>=8);
 for(let i=1;i<hits.length;i++){
  assert.ok(hits[i].t-hits[i-1].t>.145);
  assert.equal(hits[i].side,-hits[i-1].side);
 }
 resetInput();advance(30);near(0);
 const stopped=hits.length;
 advance(60);assert.equal(hits.length,stopped);
 held.KeyX=held.KeyW=true;advance(45);near(1.72);
 held.KeyX=false;held.ShiftLeft=true;advance(45);near(6.25);
 resetInput();press('sprint');advance(45);near(8.15);
 press('aim');advance(30);near(0);assert.ok(!sprintLock);
 resetInput();press('sprint');press('fire');assert.ok(!sprintLock);
 resetInput();press('sprint');press('slide');assert.ok(!sprintLock);
 const sliding=hits.length;
 advance(25);assert.equal(hits.length,sliding);
 advance(35);
 p=playerAt({x:0,z:2});p.yaw=0;
 map.blocks=[{x:0,z:0,w:12,d:1,h:3,x0:-6,x1:6,z0:-.5,z1:.5}];
 press('sprint');advance(60);near(0);assert.ok(!sprintLock);
 const wallHits=hits.length,phase=p.gait;
 held.KeyW=true;advance(60);near(0);
 assert.equal(p.gait,phase);assert.equal(hits.length,wallHits);
 map.blocks=[];press('jump');advance(42);
 assert.ok(!p.ground);assert.equal(hits.length,wallHits);
 advance(8);assert.ok(p.ground);
 assert.equal(hits.length,wallHits+1);assert.ok(hits.at(-1).land);
 console.log('PASS walk, run, sprint, contact timing, braking, wall, slide and landing')
});

// Exercise the actual decoder, gain and non-repeating surface banks without speakers.
{
 const prefs={region:0,footVolume:60},played=[];
 class AudioContext {
  constructor(){this.state='running'}
  createBuffer(count,length,rate){
   const samples=new Float32Array(length);return {samples,rate,getChannelData:()=>samples}
  }
  createGain(){return {disconnect:noop,gain:{},connect:noop}}
  createDynamicsCompressor(){return {threshold:{},knee:{},ratio:{},attack:{},release:{},connect:noop}}
  createBufferSource(){
   return {disconnect:noop,playbackRate:{},connect(node){this.node=node},start(){
    if(this.loop)return;
    played.push({buf:this.buffer,gain:this.node.gain.value});
    this.onended()
   }}
  }
 }
 const audio=new Function('window','prefs',source(['footsteps','sound'])+';return makeAudio()')({AudioContext},prefs);
 audio.unlock();
 for(let i=0;i<8;i++){
  prefs.region=i;
  const buffers=new Set();
  for(let j=0;j<36;j++){
   audio.step(j%2?2.4:6.25);
   const {buf,gain}=played.at(-1);
   assert.notEqual(buf,played.at(-2)?.buf);
   assert.equal(buf.rate,16000);
   const rms=gain*Math.sqrt(buf.samples.reduce((a,x)=>a+x*x,0)/(.25*buf.rate));
   assert.ok(rms>.005&&rms<.032);
   buffers.add(buf)
  }
  assert.equal(buffers.size,6)
 }
 prefs.footVolume=0;
 const n=played.length;
 audio.step(8.15);audio.step(1,true,1);audio.cue('slide');audio.cue('vault');
 assert.equal(played.length,n);
 audio.shot(0);assert.equal(played.length,n+1);
 console.log('PASS eight surface mixes, step variation, volume and independent mute')
}

// Drive actual gameplay input through complete 60 Hz matches, including AI,
// objective changes and post-match accounting. No teleporting or HP overrides.
scenario(['arena','soldiers','weapon','evac','effects','footsteps','sound','ui','control','engine','combat','mode','hud','lobby','traversal','shoulder','init'],function(){
 init();
 assert.equal(maps.length,8);
 assert.ok(maps.every((name,i)=>name&&points[i]?.length===3));
 assert.ok(arms.previewModel().isGroup);
 map={blocks:[{x:0,z:0,w:3,d:.6,h:1.05}]};buildNav();p=playerAt({x:0,z:1.3});
 m={time:2};p.speed=4;p.vz=-4;assert.equal(tryVault(),true);
 for(let j=0;j<60&&p.vault;j++){vaultTick(1/60);if(Math.abs(p.z)<.61)assert.ok(p.y>=1.05)}
 assert.ok(!p.vault&&p.z<-.61&&p.ground);p.z=1.3;p.speed=4;p.vz=-4;
 m.time=4;map.blocks[0].h=2;assert.equal(tryVault(),false);map=null;
 console.log('PASS low cover traversal, solid wall rejection and armory');
 prefs.gun=0;prefs.assist=false;prefs.diff=0;
 function run(regionId,game){
  prefs.region=regionId;prefs.game=game;prefs.dusk=!!regionId;
  const before=prefs.rounds;
  state='play';newGame();
  assert.equal(world.children.find(o=>o.name===maps[region])?.name,maps[region]);
  assert.ok(supply.every(pt=>Number.isFinite(pt.x+pt.z)&&!grid[nodeAt(pt)]));
  assert.equal(new Set(supply.map(nodeAt)).size,4);
  const {team,solo,ops}=m;
  const startingBots=bots.length,initialRadius=m.radius;
  let fireTime=false,wasHit=false,sawEcho=false,sawFog=false,respawned=false;
  const flags=new Set(),originals=new Set(bots);
  for(let frame=0;frame<=60*361&&state==='play';frame++){
   if(team){
    flags.add(m.index);
    assert.equal(new Set([hero.person,...bots.map(b=>b.actor.person)]).size,8);
    for(const b of bots)assert.equal(b.actor,(b.ally?m.lineup.blue:m.lineup.red)[b.slot])
   }
   if(frame===220&&!m.dead)press('echo');
   if(frame===410&&team&&!m.dead)press('smoke');
   sawEcho||=!!echo;sawFog||=!!smoke&&smoke.r>3;
   const a=regionId===1||regionId===3||regionId===5?1:0;
   const goal=team?flag:solo?m.center:!zones[a].done?zones[a]:!zones[1-a].done?zones[1-a]:zones[2];
   const heading=steer(p,goal);
   let target=null,nearest=48;
   for(const b of bots){
    if(!originals.has(b))respawned=true;
    fireTime||=b.lastShot>0;
    if(b.ally||b.hp<=0||b.shield>m.time||!sight(p,p.eye,b,targetHeight(b)))continue;
    const d=dist(p,b);if(d<nearest){target=b;nearest=d}
   }
   // Let opposing squads contest the first flag before returning fire.
   // Leave the solo bots time to fight each other and expose the shrinking zone.
   if((team&&m.time<28)||(solo&&m.time<9))target=null;
   firing=ads=!!target&&!m.dead;
   p.yaw=target?bearing(p,target)-p.recoilSide:heading;
   p.pitch=target?Math.atan2(targetHeight(target)-p.eye,nearest)-p.lift:0;
   const move=dist(p,goal)>(team?1.6:solo?3:.72)&&!m.dead;
   stick.x=move?Math.sin(heading-p.yaw):0;stick.y=move?-Math.cos(heading-p.yaw):0;
   if(!target&&p.ammo[p.gun]<12&&!m.dead)press('reload');
   tick(1/60);
   wasHit||=p.hp<100;
   if(frame%60===0){
    for(const actor of [p,...bots]){
     assert.ok([actor.x,actor.z,actor.hp].every(Number.isFinite));
     assert.ok(Math.max(Math.abs(actor.x),Math.abs(actor.z))<37)
    }
    if(state==='play'){updateCamera(1/60);draw()}
   }
  }
  const summary=$('summary').innerHTML.match(/<h1>([^<]+)<\/h1>/)?.[1];
  assert.equal(state,'result');assert.equal(prefs.rounds,before+1);
  assert.ok(summary&&sawEcho&&m.kills>0&&m.hits>=m.kills);
  assert.ok(m.dealt>0&&m.hits<=m.shots);
  assert.ok($('summary').innerHTML.includes('KİŞİSEL SKOR'));
  assert.ok($('summary').innerHTML.includes('<dt>HASAR</dt><dd>'+Math.round(m.dealt)+'</dd>'));
  assert.ok(!$('summary').innerHTML.includes('<table'));
  if(ops){
   assert.equal(m.count,2);
   assert.ok(zones.every(z=>z.done));
   assert.equal(summary,'TAHLİYE BAŞARILI');
   assert.ok(respawned,'No reinforcements')
  }else if(team){
   assert.equal(startingBots,7);
   assert.ok(flags.size>1&&respawned&&m.duels>0,'Flag rotation or AI respawn failed');
   assert.ok(fireTime&&sawFog,'No exchange of fire or smoke');
   assert.ok(wasHit,'Player never hit on '+maps[region]);
   assert.ok(m.blue>=60||m.red>=60||m.left<=0,'Premature team result')
  }else{
   assert.equal(startingBots,11);
   assert.ok(m.radius<initialRadius&&m.duels>0,'Storm or AI not active');
   assert.equal(m.remaining,1);
   assert.equal(summary,'SON KALAN SENSİN')
  }
  console.log('PASS',maps[region],types[game].name,summary,m.time.toFixed(1)+'s',m.kills,'kills',m.duels,'AI eliminations');
 }
 for(let area of [0,1,2,3,4,5,6,7])for(let type of [1,0,2])run(area,type);
 // The original match and the online report must use the same score formula.
 assert.equal(personalScore({kills:2,assists:1,heads:1,damage:119,held:3.8,count:1}),442);
 assert.equal(roomName('<b>Ali</b>'),'');assert.equal(roomName('  Yağız  3 '),'Yağız 3');
 assert.equal($('joinRoom').onclick,openRoom);
 const defaults={iceServers:[{urls:'stun:one'},{urls:['turn:two:3478','turn:three:3478?transport=tcp']}]};
 const ice=roomTransport(defaults).config.iceServers;
 assert.equal(ice[0].urls,'stun:one');assert.equal(ice[1].urls.length,3);
 assert.equal(ice[1].urls[2],'turn:two:3478?transport=tcp');assert.equal(defaults.iceServers[1].urls.length,2);
 const events=[];
 function roomTest(host,size){
  state='home';prefs.region=5;prefs.game=2;
  net={host,id:host?0:1,region:0,dusk:false,players:Array.from({length:size},(_,id)=>({id,operator:2,team:id%2,name:'Oyuncu'+id})),
   close(){net=null},send(obj){events.push(obj)},broadcast(obj){events.push(obj)}};
  onlineBegin();resize(true);newGame();state='play';match.loaded=match.started=true;
  match.startTime=performance.now()-4000;match.elapsed=4;match.lastTick=4;
  for(const r of match.seats)r.ready=true;
  assert.ok(!m.solo&&m.online&&m.team&&!m.ops);
  assert.equal(bots.length,size-1);assert.equal(new Set(bots.map(b=>b.actor)).size,bots.length);
  assert.ok(bots.every(b=>b.actor.person===2));assert.ok(!flag.root.visible);
  assert.equal(btn.echo.hidden,true);assert.equal(btn.smoke.hidden,true);
  assert.equal(new Set(match.seats.map(r=>r.pose[1]+' '+r.pose[3])).size,size);
 }
 // Motion packets are independent. Vary population, life, angle, signs,
 // equipment and optional fields, then corrupt packet lengths and role.
 for(let count=2;count<=8;count++){
  const list=[];
  for(let i=0;i<count;i++){
   const a=[i,36.487-i*10,i*.317,-36.453+i*10,3.14-i*.79,-1.32+i*.12,
      .71,i%4,.302,.997,.45,i%2,.09,.737];
   const bytes=packMotion({k:'move',a});
   assert.equal(bytes.byteLength,18);assert.equal(unpackMotion(bytes,false,count),undefined);
   const dec=unpackMotion(bytes,true,count);
   assert.ok(legalPose(dec.a)&&dec.a.every((v,j)=>Math.abs(a[j]-v)<.002));
   list.push([a,i?46.51:100,i&1?130.63:0,i&2?131.29:0,i%2,i,i,i,i,i*400,i*21,i*333.33])
  }
  const msg={k:'sync',t:86045,list};
  const data=packMotion(msg);
  const result=unpackMotion(data,false,count);
  assert.equal(result.t,msg.t);
  assert.ok(data.byteLength<JSON.stringify({type:'game',obj:msg}).length*.55);
  result.list.forEach((q,i)=>{
   assert.ok(legalPose(q[0]));
   assert.ok(q.slice(1).every((v,j)=>Math.abs(v-list[i][j+1])<.00001))
  });
  for(let i=0;i<data.byteLength;i++)assert.equal(unpackMotion(data.slice(0,i),false,count),undefined);
  assert.equal(unpackMotion(data,true,count),undefined);
  assert.equal(unpackMotion(data,false,count-1),undefined);
  assert.equal(unpackMotion(new Uint8Array(data.byteLength),false,count),undefined);
  new Uint8Array(data)[23]=255;
  assert.equal(unpackMotion(data,false,count),undefined)
 }
 console.log('PASS 2–8 seat binary pose and snapshot round trips, truncated frames, flags, direction and byte budget');
 roomTest(true,8);
 const [a,b,c]=match.seats;
 onlineReceive(1,{k:'end',kills:15});onlineReceive(1,{k:'fire',a:[0,NaN],spread:0});
 assert.equal(state,'play');assert.equal(m.red,0);assert.equal(b.shots,0);
 // Free starting lane. The first shot wounds. The second eliminates.
 for(const r of [a,b,c]){
  Object.assign(r.pose,{1:0,3:r===b?29:23,4:Math.PI,5:0,7:0,8:1});
 }
 resolveShot(a,.001);
 assert.ok(b.hp>30&&b.hp<45);
 onlineReceive(2,{k:'fire',a:c.pose,spread:.001});
 assert.equal(m.blue,1);assert.equal(a.assists,1);assert.equal(c.kills,1);
 assert.equal(b.deaths,1);assert.equal(a.damage+c.damage,100);assert.equal(c.heads,1);
 const expired=b.pose.slice();
 match.startTime-=6000;onlinePulse();
 assert.equal(b.hp,100);assert.equal(b.life,1);assert.equal(acceptPose(b,expired),false);
 onlineDrop(7);assert.equal(match.seats[7].left,true);assert.equal(bots[6].actor.root.visible,false);
 // Check the exact victory frame and the same ranking from both teams.
 c.kills=14;b.shield=0;Object.assign(b.pose,{1:0,3:29});b.hp=20;
 resolveShot(c,.001);
 assert.equal(state,'result');assert.equal(prefs.region,5);assert.equal(net,null);
 const final=events.at(-1);
 assert.equal(final.k,'end');assert.equal(final.aborted,false);assert.equal(m.blue,15);
 const summary=$('summary').innerHTML;
 assert.ok(summary.includes('TAKIM ZAFERİ')&&summary.includes('AYRILDI')&&summary.includes('2. SIRA'));
 assert.equal((summary.match(/<tr class=/g)||[]).length,8);
 assert.ok(summary.indexOf('Oyuncu2')<summary.lastIndexOf('Oyuncu0'));
 roomTest(false,8);state='pause';
 const late=onlineSnapshot('sync');late.t=250;late.list[0][1]=8;
 onlineReceive(0,late);assert.equal(match.elapsed,4);assert.equal(match.seats[0].hp,100);
 const remote=match.seats[0];
 const at=remote.avatar.x;
 remote.pose=remote.pose.slice();remote.pose[1]+=.32;
 remote.pose[9]=.026;remote.avatar.phase=.977;
 onlineTick(1/60);
 assert.ok(remote.avatar.phase>.97||remote.avatar.phase<.03,'Stride should wrap through zero');
 assert.ok(Number.isFinite(remote.avatar.dx)&&Number.isFinite(remote.avatar.slope));
 assert.ok(remote.avatar.x>at&&remote.avatar.x<at+.32);
 for(let i=0;i<7;i++)onlineTick(1/60);
 assert.ok(Math.abs(remote.avatar.x-(at+.32))<1e-6);
 console.log('PASS timed network pose blending, packet order, foot phase wrap and stop at target');
 onlineReceive(0,final);assert.equal(state,'result');assert.equal(net,null);
 assert.ok($('summary').innerHTML.includes('TAKIM YENİLGİSİ'));
 assert.ok($("summary").innerHTML.includes("8. SIRA")); // players with zero deaths win score ties
 const rounds=prefs.rounds;
 roomTest(false,2);onlineDrop(0);
 assert.equal(state,'result');assert.equal(prefs.rounds,rounds);
 assert.ok($('summary').innerHTML.includes('MAÇ YARIDA KALDI'));
 roomTest(true,2);match.startTime-=roundLength*1000;onlinePulse();
 assert.ok($('summary').innerHTML.includes('BERABERE'));assert.equal(prefs.rounds,rounds+1);
 state='play';newGame();resize();assert.ok(!m.online&&!btn.smoke.hidden);
 assert.ok(onlineModels.every(a=>!a.root.visible));
 console.log('PASS personal scores, 8 seats, validation, assist, respawn, rankings, tie, interruption and return to offline play');

});

require('./test-gyro.cjs');
// Dedicated battle royale stays independent of the 8-map arena selector.
scenario(['arena','soldiers','weapon','evac','effects','footsteps','sound','ui','control','engine','combat','mode','hud','lobby','traversal','shoulder','init'],function(){
 init();prefs.region=2;prefs.game=1;state='play';prefs.gun=0;
 const clear=q=>!map.blocks.some(b=>Math.abs(q.x-b.x)<b.w/2+.31&&Math.abs(q.z-b.z)<b.d/2+.31);
 assert.equal(dropSites.length,10);
 for(let i=0;i<dropSites.length;i++){
  landingIndex=i;newGame(true);
  const d=m.drop;
  assert.ok(d&&m.royale&&m.solo&&!m.team&&!m.ops&&!m.online);
  assert.equal(map.limit,250);assert.equal(m.remaining,32);assert.equal(bots.length,31);
  assert.equal(new Set(bots.map(b=>b.actor)).size,31);
  assert.equal(new Set(map.spawns.map(q=>q.x+','+q.z)).size,31);
  assert.ok(map.spawns.every(q=>clear(q)&&dist(q,d.at)>20));
  assert.ok(m.brLoot.length>160&&m.brLoot.every(clear));
  assert.ok(m.brLoot.some(q=>q.kind==='armor'&&dist(q,d.at)<7));
  assert.ok(supply.every(s=>!s.root.visible));
  assert.ok(clear(d.at)&&dist(d.at,dropSites[i])<1);
  for(let k=0;k<25;k++)tick(1/60);
  assert.ok(p.y>0&&p.y<44&&m.time===0);updateCamera(.017);draw();
  if(i!==0)press('jump');else for(let k=0;k<230&&m.drop;k++)tick(1/60);
  assert.ok(!m.drop&&p.ground&&p.y===0&&p.shield===5);
  assert.equal(p.unlocked.filter(Boolean).length,1);
  press('swap');assert.equal(p.swap,0);switchGun(1);assert.equal(p.swap,0);
  updateCamera(0);draw();press('map');draw();royalePing(W/U/2,H/U/2);press('map');assert.ok(m.pin);
  press('smoke');for(let k=0;k<32;k++)tick(1/60);
  assert.ok(dist(smoke,p)<9);updateCamera(1/60);draw();
  assert.ok(bots.every(b=>Number.isFinite(b.x+b.z+b.hp)));
  for(const kind of ['armor','med','weapon','ammo']){
   const it=m.brLoot.find(o=>o.active&&o.kind===kind);
   if(kind==='med')p.hp=38;
   Object.assign(p,{x:it.x,z:it.z});
   m.checkLoot=0;tickRoyale(.01);
   assert.ok(!it.active);assert.ok(!takeRoyaleLoot(it,p))
  }
  assert.equal(p.armor,55);assert.equal(p.hp,88);assert.equal(m.supplies,4);
  assert.equal(p.unlocked.filter(Boolean).length,2);
  assert.equal(p.reserve[0],guns[0].cap*4);
  press('swap');for(let k=0;k<30;k++){m.time+=1/60;weaponTick(1/60)}
  assert.equal(p.gun,1);
  Object.assign(p,snap({x:0,z:-7.3}));
  for(let j=0;j<130;j++){m.time+=1/60;tickRoyale(1/60)}
  assert.ok(m.radarUsed&&m.revealUntil>m.time+7);draw();
  for(let j=0;j<brStages.length;j++){
   assert.equal(m.phase,j);
   assert.ok(clear(m.nextCircle)&&dist(m.center,m.nextCircle)+m.nextRadius<=m.radius+.001);
   const r=m.radius;
   m.time=m.closesAt+.1;tickRoyale(1/60);assert.ok(m.shrinking&&m.radius<r);
   m.time=m.phaseEnd+.01;tickRoyale(1/60);assert.equal(m.radius,brStages[j][0])
  }
  assert.equal(state,'play')
 }
 const b=bots[0],cases=m.brLoot.length;
 b.hp=0;royaleDefeat(b);royaleDefeat(b);assert.equal(m.brLoot.length,cases+1);
 for(const q of bots)q.hp=0;
 tickRoyale(.01);assert.equal(state,'result');assert.ok($('summary').innerHTML.includes('1 / 32'));
 state='play';newGame(true);tickDrop(10);
 p.hp=0;tick(.01);assert.equal(state,'result');assert.ok($('summary').innerHTML.includes('32 / 32'));
 assert.equal(prefs.game,1);assert.equal(prefs.region,2);
 state='play';newGame();assert.ok(m.ops&&!m.royale&&!royaleNav&&actors.length===11&&!world.getObjectByName('VEYRA'));
 prefs.game=2;newGame();assert.ok(bots.length===11&&supply.every(s=>s.root.visible));
 console.log('PASS Veyra: 10 drops, 32 unique slots, safe spawns, full map, smoke, 4 loot types, radar, 8 nested phases, both results, arena restoration')
});

// Scripted player follows the next circle, engaging visible threats along the way.
if(process.argv.includes('--royale-matches'))scenario(['arena','soldiers','weapon','evac','effects','footsteps','sound','ui','control','engine','combat','mode','hud','lobby','traversal','shoulder','init'],function(){
 init();prefs.region=2;prefs.game=1;state='play';prefs.gun=0;
 prefs.diff=1;prefs.assist=false;
 for(let round=0;round<10;round++){
  state='play';landingIndex=round;newGame(true);assert.equal(bots.length,31);
  let history=[],next=0,target,heading,nearest;
  for(let frame=0;frame<22000&&state==='play';frame++){
   if(m.drop){tick(1/60);continue}
   if(m.time>=next){history.push(m.remaining);next+=30}
   if(frame%5===0||!Number.isFinite(heading)){
    const goal=m.time<2?dropSites[landingIndex].target:m.nextCircle;
    heading=steer(p,goal);
    nearest=40;target=null;
    for(const b of bots)if(b.hp>0&&dist(b,p)<nearest&&sight(p,p.eye,b,targetHeight(b))){
     nearest=dist(p,b);target=b
    }
    const moving=dist(p,goal)>1.5;
    if(!target&&p.ammo[p.gun]<12)press('reload');
    if(p.ammo[p.gun]===0&&p.reserve[p.gun]===0)press('swap');
    p.yaw=target?bearing(p,target)-p.recoilSide:heading;
    p.pitch=target?Math.atan2(targetHeight(target)-p.eye,nearest)-p.lift:0;
    stick.x=moving?Math.sin(heading-p.yaw):0;stick.y=moving?-Math.cos(heading-p.yaw):0;
   }
   firing=ads=!!target&&target.hp>0;
   if(frame%510===260)press('echo');
   tick(1/60);
   if(frame%60===0&&state==='play'){
    for(const b of [p,...bots])assert.ok(Number.isFinite(b.hp+b.x+b.z)&&Math.max(Math.abs(b.x),Math.abs(b.z))<=250);
    updateCamera(1/60);draw()
   }
  }
  assert.equal(state,'result');
  assert.equal(history[0],32);
  assert.ok(history.every((n,i)=>n>0&&(!i||n<=history[i-1])));
  console.log('PASS Veyra',landingIndex,Math.floor(m.time),'s',m.kills,'kills',JSON.stringify(history))
 }
});
// Use independent serialized snapshots for host and guests. Lock results
// before leaving a room, then re-use the scene for a local match.
scenario(['arena','soldiers','weapon','evac','effects','footsteps','sound','ui','control','engine','combat','mode','hud','lobby','traversal','shoulder','init'],function(){
 init();
 function start(id,n){
  state='home';prefs.operator=2;prefs.gun=id;
  net={host:!id,royale:true,id,region:3,code:'27291922',dusk:false,players:Array.from({length:n},(_,i)=>({id:i,operator:2,team:i%2,gun:i,name:'Katılımcı'+i})),
   close(){net=null},send(){},broadcast(obj){if(obj.k==='end')result=JSON.parse(JSON.stringify(obj))}};
  onlineBegin();resize(true);newGame();state='play';match.loaded=true;
  for(const r of match.seats)r.ready=true;
  assert.ok(m.royale&&m.online&&m.solo&&!m.team&&!m.ops);
  assert.equal(match.fighters.length,32);
  assert.equal(new Set(bots.map(b=>b.actor)).size,31);
  assert.equal(new Set(match.fighters.map(r=>r.pose[1]+' '+r.pose[3])).size,32);
  assert.equal(p.gun,id)
 }
 let result;
 for(const n of [2,3,4]){
  start(0,n);
  partyPulse(performance.now());
  for(let j=0;j<264;j++)tick(1/60);
  assert.ok(!m.drop&&m.remaining===32);
  const h=match.seats[0],g=match.seats[1];
  const invalid=g.pose.slice();invalid[1]+=85;
  partyReceive(g,{k:'move',a:invalid});
  assert.notEqual(g.pose[1],invalid[1]);
  for(const kind of ['armor','weapon','ammo']){
   const item=m.brLoot.find(q=>q.active&&q.kind===kind);
   assert.ok(partyCollect(g,item));
   assert.ok(!item.active)
  }
  assert.equal(g.mask,6);
  assert.equal(g.unit.armor,55);
  assert.equal(g.supplies,3);
  const raw=packMotion(islandState('sync'),true);
  assert.equal(raw.byteLength,717+n*15);
  const snapshot=unpackMotion(raw,false,n,true);
  assert.equal(snapshot.list.length,32);
  assert.equal(unpackMotion(raw.slice(0,-1),false,n,true),undefined);
  assert.equal(unpackMotion(raw,true,n,true),undefined);
  const shot=g.pose.slice();shot[1]=247.65;shot[3]=-246.28;
  assert.deepEqual(unpackMotion(packMotion({k:'move',a:shot},true),true,n,true).a.slice(1,4),shot.slice(1,4));
  const resume=JSON.parse(JSON.stringify(onlineSnapshot('sync')));
  const supplyCount=m.brLoot.filter(q=>q.active).length;
  // Position two humans on the same open stretch and exercise host damage.
  const lane=dropSites.find(s=>s.x===0),other=g.unit;
  Object.assign(p,snap(lane),{y:0,eye:1.62,shield:0});
  Object.assign(other,{x:p.x,z:p.z-2,y:0,shield:0});
  g.pose=[0,other.x,0,other.z,0,0,0,1,0,0,0,0,0,0];
  p.yaw=0;p.pitch=-.15;
  h.pose=localPose();
  resolveShot(h,0);
  assert.ok(other.hp<100&&other.armor<55&&other.hp>0);
  for(let i=0;i<14&&other.hp>0;i++){m.time+=.4;resolveShot(h,0)}
  assert.equal(h.kills,1);assert.equal(m.remaining,31);assert.equal(g.place,32);
  for(const r of match.fighters.slice(2))royaleDefeat(r.unit);
  tick(1/60);
  assert.equal(state,'result');assert.ok($('summary').innerHTML.includes('VEYRA ZAFERİ'));
  assert.equal(result.list[0][3]&63,1);assert.ok(JSON.stringify(result).length<30000);
  start(1,n);
  readIsland(resume);readIsland(resume);
  assert.equal(p.armor,55);assert.equal(m.supplies,3);
  assert.equal(p.unlocked[2],true);assert.equal(m.brLoot.filter(q=>q.active).length,supplyCount);
  assert.ok(!m.drop);tick(1/60);updateCamera(.016);draw();
  const bad=structuredClone(snapshot);bad.zone[2]=NaN;bad.t+=500;
  readIsland(bad);assert.ok(Number.isFinite(m.center.z)&&m.time<bad.t/1000);
  readIsland(result);assert.equal(state,'result');
  assert.ok($('summary').innerHTML.includes('32 / 32'));
  assert.equal(($('summary').innerHTML.match(/<tr class=/g)||[]).length,n);
  state='play';newGame(true);assert.ok(!m.online&&m.royale&&bots.length===31)
 }
 console.log('PASS Veyra rooms 2-4, 32 slots, packet bounds, armor, unlock, host hits, ranks, resume, return to solo')
});
