// Veyra • map-art pin (%), landing (m), district centre (m).
const dropSites=[
 ['MERMER OCAĞI',21,21,-77,-51,-77,-75,'Kaya blokları arasında kısa görüş hatları. Ocak yolundan merkeze çık.'],
 ['ZEYTİNLİK',75,16,68,-55,68,-81,'Yel değirmeninin yanında in. Ağaçlar arasında ilerleyip doğu yoluna bağlan.'],
 ['RADAR',50,32,0,12,0,-12,'Vericinin yanında iki saniye kal. Sekiz saniyeliğine tüm rakipleri görürsün. Sinyal seni de ele verir.'],
 ['LİMAN',80,45,62,32,86,32,'Vinçlere doğru ilerle. Konteyner sıraları arasında siper alıp kıyı yolunu tut.'],
 ['ESKİ KASABA',24,71,-68,80,-68,56,'Saat kulesine giden sokaklarda yakın çatışma. Açık kapılardan içeri gir.'],
 ['KALE',82,84,43,63,43,96,'Surları siper olarak kullan. Çember daralmadan kuzeye giden yolu kontrol et.']
].map(([name,u,v,x,z,tx,tz,tip])=>({name,u,v,x,z,target:{x:tx,z:tz},tip}));
const royaleGuide='23 bilgisayar rakibine karşı tek canın var. Yaklaşınca sandıkları otomatik alırsın. Sarı yeni silah, mavi zırh, yeşil sağlık, turuncu cephanedir. Silah değiştirerek bulduklarını kullan. Kesik beyaz çizgi bir sonraki güvenli alan. Radar vericisi konumunu da açığa çıkarır.';
let landingIndex=3;
function royaleMenu(){
 dialog('royale','BATTLE ROYALE  /  VEYRA',
  '<div class="brBrief"><div class="brArt" aria-label="İniş bölgesi seç">'+dropSites.map((s,i)=>
  '<button class="brPin" style="left:'+s.u+'%;top:'+s.v+'%" data-site="'+i+'"><i></i><span>'+s.name+'</span></button>').join('')+
  '</div><div class="brData"><div class="brTag">SOLO &nbsp; / &nbsp; 1 OYUNCU + 23 BOT</div>'+
  '<div><small>HARİTADAN İNİŞ NOKTANI SEÇ</small><h2 id="brName"></h2><p id="brTip"></p></div>'+
  '<div class="brRules"><p>Tek can. Çemberin içinde kal ve son hayatta kalan sen ol.</p><div>'+['weapon','armor','med','ammo'].map(k=>'<span style="color:'+brKinds[k][0]+'">◆ '+brKinds[k][1]+'</span>').join('')+'</div><small>Sandıkların yanına giderek topla.</small></div>'+
  '<button class="main" id="deploy">İNİŞ YAP '+icon('jump')+'</button></div></div>');
 const pins=$('content').querySelectorAll('.brPin');
 function choose(i){
  landingIndex=i;const here=dropSites[i];
  pins.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
  $('brName').textContent=here.name;$('brTip').textContent=here.tip
 }
 pins.forEach((b,i)=>b.onclick=()=>choose(i));choose(landingIndex);
 $('deploy').onclick=()=>begin('royale')
}
// Keep the original eleven-person pool and reuse the four teammates here.
// The extra eight rigs never traverse a non-royale scene.
let regularCast,expandedCast;
function royaleCast(on){
 if(!regularCast)regularCast=actors;
 if(on&&!expandedCast)expandedCast=[...regularCast,...friends,...Array.from({length:8},(_,i)=>makeSoldier(world,(i+1)%3,(i+1)%9))];
 if(!on&&expandedCast)for(let i=15;i<expandedCast.length;i++)expandedCast[i].root.removeFromParent();
 actors=on?expandedCast:regularCast
}
const brKinds={armor:['#69caff','Zırh'],med:['#8bf7ab','Sağlık'],ammo:['#ff935e','Cephane'],weapon:['#ffda58','Silah']};
const radarStation={x:0,z:-9};
function setupRoyale(){
 const site=dropSites[landingIndex],at=snap(site),yaw=bearing(at,site.target);
 Object.assign(p,at,{yaw,armor:0,unlocked:guns.map((_,i)=>i===p.gun),shield:5});
 p.ammo=guns.map((g,i)=>i===p.gun?g.cap:0);p.reserve=p.ammo.map(n=>n*2);
 Object.assign(m,{center:{x:0,z:0},radius:180,remaining:24,phase:0,brLoot:[],revealUntil:0,radarUsed:false,scan:0,checkLoot:0,
  drop:{t:0,end:4.2,site,at,yaw},outside:false});
 if(!map.royaleKit)map.royaleKit=makeRoyaleProps();
 map.royaleKit.chute.visible=true;
 // Spread squads of individual rivals across districts without placing a
 // rival directly in the landing lane. Never place two on the same nav cell.
 map.spawns=[];
 for(let i=0;i<23;i++){
  const centre=dropSites[(i+landingIndex)%6].target;
  let best,score=-Infinity;
  for(let j=0;j<48;j++){
   const q=j<28?snap({x:centre.x+rand(-27,27),z:centre.z+rand(-27,27)}):snap({x:rand(-113,113),z:rand(-113,113)});
   const clearance=Math.min(dist(q,p)-13,...map.spawns.map(b=>dist(q,b)));
   if(clearance>score){best=q;score=clearance}
   if(score>15)break
  }
  map.spawns.push(best);spawn(i)
 }
 const types=['armor','weapon','ammo','med'];
 for(const s of dropSites){
  const start=snap(s),a=bearing(start,s.target);
  lootAt({x:start.x+Math.sin(a)*4.5,z:start.z-Math.cos(a)*4.5},'armor');
  for(let j=0;j<11;j++){
   const radius=j===0?10:rand(6,29),dir=j===0?a:a+j*2.4+rand(-.32,.32);
   const o=j===0?start:s.target;
   lootAt({x:o.x+Math.sin(dir)*radius,z:o.z-Math.cos(dir)*radius},j===0?'weapon':types[j%4])
  }
 }
 for(const road of veyraRoads)for(const [x,z] of road){
  if(dist(p,{x,z})>7)lootAt({x:x+rand(-5,5),z:z+rand(-5,5)},types[Math.floor(rand(0,4))])
 }
 startPhase();drawBoundary();map.royaleKit.update();tickDrop(0)
}
function lootAt(pos,kind,fallen=false){
 const q=snap(pos);
 if(!fallen&&(dist(q,p)<2||m.brLoot.some(item=>dist(item,q)<3)))return;
 m.brLoot.push({...q,kind,active:true,index:m.brLoot.length})
}
function royaleDefeat(b){
 if(b.dropped)return;
 b.dropped=true;lootAt(b,['ammo','med','armor','weapon'][b.site%4],true);map.royaleKit.update()
}
function takeRoyaleLoot(item,b){
 if(!item.active||!b||b.hp<=0||Math.abs(b.x-item.x)>2||Math.abs(b.z-item.z)>2)return false;
 const k=item.kind;
 if(b===p){
  let msg;
  if(k==='armor'){
   if(p.armor>=100)return false;
   p.armor=Math.min(p.armor+55,100);msg='ZIRH  •  '+Math.ceil(p.armor)
  }else if(k==='med'){
   if(p.hp>=100)return false;
   p.hp=Math.min(p.hp+50,100);msg='SAĞLIK  •  '+Math.ceil(p.hp)
  }else if(k==='weapon'&&p.unlocked.includes(false)){
   const id=[1,2,3].map(i=>(p.gun+i)%4).find(i=>!p.unlocked[i]);
   p.unlocked[id]=true;p.ammo[id]=guns[id].cap;p.reserve[id]=guns[id].cap*2;
   msg=guns[id].name+'  •  SİLAH DEĞİŞTİR'
  }else{
   if(p.unlocked.every((v,i)=>!v||p.reserve[i]>=guns[i].cap*4))return false;
   for(let i=0;i<guns.length;i++)if(p.unlocked[i])p.reserve[i]=Math.min(p.reserve[i]+guns[i].cap*2,guns[i].cap*4);
   msg='CEPHANE ALINDI'
  }
  m.supplies++;notice(msg,1.6);S.cue('collect')
 }else if(k==='armor'||k==='med'){
  const cap=k==='armor'?145:100;
  if(b.hp>=cap)return false;
  b.hp=Math.min(cap,b.hp+40)
 }else{
  if(b.ammo>=24)return false;
  b.ammo=26
 }
 item.active=false;map.royaleKit.update();return true
}
// Every next circle lies inside its predecessor. Only walkable centres can
// be selected. A shorter wait for the last survivors prevents empty rounds.
const brStages=[[105,19,35,4],[66,16,32,6],[38,14,26,8],[20,10,22,11],[9,7,20,15],[3,6,14,22],[0,3,10,35]];
function startPhase(){
 const [r,wait,span]=brStages[m.phase],limit=m.radius-r;
 m.fromCircle={...m.center};m.fromRadius=m.radius;
 m.nextCircle={...m.center};m.nextRadius=r;
 for(let i=0;i<20;i++){
  const angle=rand(0,tau),s=Math.min(limit*.87,44)*rand(.43,1);
  const pt=snap({x:m.center.x+s*Math.sin(angle),z:m.center.z+s*Math.cos(angle)});
  if(dist(m.center,pt)<=limit&&Math.max(Math.abs(pt.x),Math.abs(pt.z))<103){m.nextCircle=pt;break}
 }
 m.closesAt=m.time+wait;m.phaseEnd=m.closesAt+span;m.shrinking=false
}
function drawBoundary(){
 storm.root.position.set(m.center.x,20,m.center.z);storm.root.scale.set(m.radius,40,m.radius);storm.uniforms.clock.value=m.time
}
function tickRoyale(dt){
 if(m.time>=m.checkLoot){
  m.checkLoot=m.time+.11;
  if(p.y<1.5)for(const item of m.brLoot)if(item.active&&dist(item,p)<1.95&&sight(p,p.eye,item,.55)&&takeRoyaleLoot(item,p))break
 }
 if(!m.radarUsed){
  m.scan=clamp(m.scan+(dist(p,radarStation)<3.25&&p.y<1.5?.5:-1)*dt);
  if(m.scan>=1){m.radarUsed=true;m.revealUntil=m.time+8;S.cue('echo');fx.scan(new V(0,1,-9));message('RADAR  •  KONUMUN AÇIK',2.3)}
 }
 if(!m.shrinking&&m.remaining<=5&&m.closesAt-m.time>4){
  m.left-=m.closesAt-m.time-4;m.phaseEnd-=m.closesAt-m.time-4;m.closesAt=m.time+4
 }
 if(m.time>=m.closesAt){
  if(!m.shrinking){m.shrinking=true;S.cue('tin');message('ÇEMBER DARALIYOR',1.5)}
  const t=clamp((m.time-m.closesAt)/(m.phaseEnd-m.closesAt));
  m.center.x=mix(m.fromCircle.x,m.nextCircle.x,t);m.center.z=mix(m.fromCircle.z,m.nextCircle.z,t);
  m.radius=mix(m.fromRadius,m.nextRadius,t);
  if(t>=1&&m.phase+1<brStages.length){m.phase++;startPhase();message('YENİ GÜVENLİ ALAN',1.5)}
 }
 drawBoundary();
 const loss=brStages[m.phase][3]*dt;
 const outside=b=>m.radius<=0||dist(b,m.center)>m.radius;
 m.outside=outside(p);
 if(m.outside){
  p.hp-=loss;p.lastHurt=m.time;p.hurt=.29;
  if(m.time>(m.zap||0)){m.zap=m.time+1;S.cue('hurt')}
 }
 for(const b of bots)if(b.hp>0&&outside(b)){
  b.hp-=loss;if(b.hp<=0)royaleDefeat(b)
 }
 if(m.pin&&dist(p,m.pin)<3)m.pin=null;
 m.remaining=1+bots.reduce((n,b)=>n+(b.hp>0),0);
 if(p.hp<=0)finish(false,'ÇEMBERİN DIŞINDA KALDIN');
 else if(m.remaining===1)finish(true,'VEYRA ZAFERİ')
}
function tickDrop(dt){
 const d=m.drop;
 d.t=Math.min(d.end,d.t+dt);
 const t=d.t/d.end,u=1-t;
 p.y=44*u*(.6+.4*u);p.eye=p.y+1.6;
 p.x=d.at.x-Math.sin(d.yaw)*25*u*u;p.z=d.at.z+Math.cos(d.yaw)*25*u*u;
 p.ground=false;
 if(t>=1){
  m.drop=null;hero.root.rotation.set(0,pi-p.yaw,0,'XYZ');p.ground=true;p.y=0;p.eye=1.62;map.royaleKit.chute.visible=false;
  resetInput();land(.78);message(d.site.name+'  •  SON KALAN SEN OL',2.3)
 }
}
function dropCamera(dt){
 const d=m.drop,u=1-d.t/d.end,sy=Math.sin(d.yaw),cy=Math.cos(d.yaw);
 const sway=Math.sin(d.t*1.81)*u*.14,offset=2.3*Math.sin(u*2.7);
 m.third=hero.root.visible=true;
 hero.root.position.set(p.x,p.y,p.z);hero.root.rotation.set(0,pi-d.yaw,sway,'YXZ');
 hero.update(dt,{player:true,time:d.t,gun:p.gun,airborne:true,pitch:-.3,swap:.85,walk:1.2});
 const canopy=map.royaleKit.chute;
 canopy.position.copy(hero.root.position);canopy.quaternion.copy(hero.root.quaternion);
 const back=3.3+u*6;
 camera.position.set(p.x-sy*back+cy*offset,p.y+2.25+u*7,p.z+cy*back+sy*offset);
 camera.fov=portrait?77:64;camera.lookAt(p.x+sy*1.8,p.y+1.87-u*1.3,p.z-cy*1.8);
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function royalePing(x,y){
 const size=Math.min(W/U-40,H/U-97),u=(x-W/U*.5)/size,v=(y-H/U*.5-1)/size;
 if(Math.max(Math.abs(u),Math.abs(v))>.5)return;
 const pt=snap({x:u*map.limit*2,z:v*map.limit*2});
 m.pin=m.pin&&dist(pt,m.pin)<6?null:pt;
 if(m.pin)notice('HEDEF  •  '+Math.round(dist(p,m.pin))+' m')
}
// One instanced draw for every case and one for their luminous identifiers.
// Software rendering uses the same meshes, culled by distance.
function makeRoyaleProps(){
 const root=new T.Group(),chute=new T.Group(),parts=[],marked=[];
 world.add(root);root.add(chute);
 function slab(dest,x,y,z,w,h,d,tint){
  const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);
  const c=new T.Color(tint),a=[];
  for(let i=0;i<g.attributes.position.count;i++)a.push(c.r,c.g,c.b);
  g.setAttribute('color',new T.Float32BufferAttribute(a,3));dest.push(g)
 }
 slab(parts,0,.225,0,.85,.39,.55,0x293738);slab(parts,0,.46,0,.89,.10,.58,0x4d5146);
 for(const s of [-1,1]){
  slab(parts,s*.31,.26,0,.077,.51,.608,0x12191c);
  slab(parts,s*.31,.34,.305,.081,.083,.02,0xbdad8b);
  slab(marked,0,.29,s*.278,.35,.071,.012,0xffffff);
  slab(marked,s*.44,.29,0,.018,.071,.32,0xffffff)
 }
 slab(marked,0,.519,0,.325,.018,.13,0xffffff);
 // Low angular illuminated chevron, unobtrusive at distance.
 for(let j=0;j<2;j++)for(let s of [-1,1]){
  const g=new T.BoxGeometry(.195,.044,.045);
  g.rotateZ(.50*s);g.translate(.073*s,.87,0);g.rotateY(j*pi/2);
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(72).fill(1),3));marked.push(g)
 }
 const merge=arr=>{const g=T.BufferGeometryUtils.mergeGeometries(arr);arr.forEach(v=>v.dispose());return g};
 const body=merge(parts),strip=merge(marked),base=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.34});
 const glow=new T.MeshBasicMaterial({vertexColors:true});
 const mat=new T.Matrix4(),tint=new T.Color(),cases=[],bands=[];
 let trunks,signals;
 if(!renderer.cpu){
  trunks=new T.InstancedMesh(body,base,160);signals=new T.InstancedMesh(strip,glow,160);
  trunks.frustumCulled=signals.frustumCulled=false;root.add(trunks,signals)
 }
 let dirty=true,prevX=1e3,prevZ=1e3;
 function sync(){
  if(!dirty&&Math.abs(p.x-prevX)+Math.abs(p.z-prevZ)<3)return;
  dirty=false;prevX=p.x;prevZ=p.z;
  let n=0;
  for(const it of m.brLoot){
   if(!it.active||(p.x-it.x)**2+(p.z-it.z)**2>(renderer.cpu?900:5800))continue;
   const rot=it.index*.57;
   if(renderer.cpu){
    if(!cases[n]){cases[n]=new T.Mesh(body,base);bands[n]=new T.Mesh(strip,glow.clone());root.add(cases[n],bands[n])}
    for(const o of [cases[n],bands[n]]){o.visible=true;o.position.set(it.x,.045,it.z);o.rotation.y=rot}
    bands[n].material.color.set(brKinds[it.kind][0])
   }else{
    mat.makeRotationY(rot);mat.setPosition(it.x,.045,it.z);
    signals.setColorAt(n,tint.set(brKinds[it.kind][0]));signals.setMatrixAt(n,mat);trunks.setMatrixAt(n,mat)
   }
   n++
  }
  if(renderer.cpu){for(;n<cases.length;n++)cases[n].visible=bands[n].visible=false}
  else{
   trunks.count=signals.count=n;trunks.instanceMatrix.needsUpdate=signals.instanceMatrix.needsUpdate=true;
   if(n)signals.instanceColor.needsUpdate=true
  }
 }
 // Curved, ribbed airfoil with alternating cells, risers and suspension lines.
 const wing=[],colors=[],cables=[];
 function profile(i,j,lower=0){
  const q=i/32,z=j/6;
  return [(q-.5)*6.8,5.35-4.8*(q-.5)**2+.28*Math.sin(pi*z)+.11*Math.sin((i%4)*pi/4)-lower,.99-2.36*z]
 }
 for(let i=0;i<32;i++)for(let j=0;j<6;j++){
  const c=new T.Color(i<4||i>=28||j===0?0xff9d35:(i>>2)%2?0x2c4243:0x53625a);
  for(const [s,t] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
   wing.push(...profile(i+s,j+t));colors.push(c.r,c.g,c.b)
  }
 }
 for(let i=0;i<=32;i+=4)for(let j=0;j<=6;j+=6)cables.push(...profile(i,j),i<16?-.19:.19,1.32,-.08);
 const sail=new T.BufferGeometry();sail.setAttribute('position',new T.Float32BufferAttribute(wing,3));sail.setAttribute('color',new T.Float32BufferAttribute(colors,3));sail.computeVertexNormals();
 const rigging=new T.BufferGeometry();rigging.setAttribute('position',new T.Float32BufferAttribute(cables,3));
 chute.add(new T.Mesh(sail,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})),new T.LineSegments(rigging,new T.LineBasicMaterial({color:0x142021})));
 return {chute,sync,update(){dirty=true},dispose(){
  root.removeFromParent();trunks?.dispose();signals?.dispose();
  for(const v of [body,strip,base,glow,sail,rigging,...chute.children.map(o=>o.material),...bands.map(o=>o.material)])v.dispose()
 }}
}
