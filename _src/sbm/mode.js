let supply;
function setupModes(){
 supply=supplyCases();
 function zone(pt,id,r,color){
 const root=new T.Group();world.add(root);root.position.set(pt.x,0,pt.z);
 const glow=new T.MeshBasicMaterial({color,transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide});
 const metal=new T.MeshStandardMaterial({color:0x29373c,roughness:.64,metalness:.27});
 const trim=new T.MeshStandardMaterial({color:0xf86514,roughness:.68});
 const light=new T.MeshBasicMaterial({color:0x7dfefa});
 function add(geo,x,y,z,mat=metal){let a=new T.Mesh(geo,mat);root.add(a);a.position.set(x,y,z);return a}
 function box(x,y,z,w,h,d,mat){return add(new T.BoxGeometry(w,h,d),x,y,z,mat)}
 add(new T.RingGeometry(r-.127,r,64),0,.055,0,glow).rotation.x=-pi/2;
 const wave=add(new T.CylinderGeometry(r,r,.13,64,1,true),0,.13,0,glow);
 if(id===2){
 box(0,.06,0,.27,.015,3.5,glow);box(0,.06,0,3.5,.015,.27,glow);
 for(let s of [-1,1])for(let t of [-1,1]){box(2.23*s,.18,2.23*t,.28,.36,.28);box(2.23*s,.41,2.23*t,.23,.14,.23,light)}
 }else if(id===3){
 add(new T.CylinderGeometry(.74,.85,.096,20),0,.05,0);
 add(new T.RingGeometry(.48,.57,32),0,.116,0,glow).rotation.x=-pi/2;
 for(let i=0;i<4;i++){let a=tau*i/4,x=Math.sin(a)*r,z=Math.cos(a)*r;box(x,.16,z,.26,.32,.26);box(x,.36,z,.22,.081,.22,glow)}
 }else{
 box(0,.36,0,.87,.72,.59);box(0,.72,0,.89,.12,.63,trim);box(0,.46,.31,.68,.22,.04,light);box(0,.97,0,.69,.42,.43);box(0,.99,.224,.52,.26,.013,light);
 for(let s of [-1,1]){box(.3*s,1.54,-.13,.046,.95,.046);box(.3*s,2,-.13,.078,.1,.078,glow)}
 }
 return {...pt,id,r,glow,wave,root}
 }
 zones=[...map.goals,map.exit].map((v,i)=>zone(v,i,i===2?3.15:2.55,i===2?0x35ffe9:0xff921a));
 flag=zone(map.control[0],3,3.6,0xffe27c);
 const uniforms={clock:{value:0}};
 const root=new T.Mesh(new T.CylinderGeometry(1,1,1,112,1,true),new T.ShaderMaterial({
 uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:'varying vec2 t; void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 t; uniform float clock;void main(){float wave=.5+.5*sin(t.x*100.53+clock+t.y*4.);float scan=pow(.5+.5*cos(75.*t.y-clock*2.+wave*2.),12.);float ray=pow(.5+.5*cos(351.858*t.x+sin(t.y*8.+clock)),18.);float mist=pow(1.-t.y,1.7)*(.21+.11*wave+.43*ray+.22*scan);gl_FragColor=vec4(.13+ray*.3,.62+wave*.21,1.,mist+.6*exp(-t.y*140.));}'
 }));
 world.add(root);storm={root,uniforms}
}
function placeFlag(){
 const pt=map.control[m.index];flag.x=pt.x;flag.z=pt.z;flag.root.position.set(pt.x,0,pt.z);
 flag.glow.color.setHex(0xffe27c);m.pointOwner=0
}
function spawnTeam(ally,slot,initial=false){
 const home=ally?[[-6,28],[7,29],[-13,24],[2,32]]:[[2,-7],[-11,-18],[13,-16],[1,-23]];
 const base=home[slot];
 if(!initial){
 const alt=ally?[[1,34],[-22,24],[24,24],[-12,30]]:[[2,-33],[-17,-29],[25,-27],[12,-32]];
 let best=-1;
 for(let val of alt){
 let candidate=snap({x:val[0],z:val[1]});
 let nearest=Math.min(...bots.filter(b=>b.hp>0&&b.ally!==ally).map(b=>dist(b,candidate)),!ally&&p.hp>0?dist(p,candidate):60);
 if(nearest>best){best=nearest;base[0]=val[0];base[1]=val[1]}
 }}
 const spot=snap({x:base[0]+(initial?0:rand(-1.9,1.9)),z:base[1]+(initial?0:rand(-1.8,1.8))});
 const b=spawn(slot,ally,true,slot);Object.assign(b,spot);b.home=spot;b.yaw=bearing(b,flag);b.actor.root.position.set(b.x,0,b.z);b.actor.root.rotation.y=pi-b.yaw;b.shield=initial?0:m.time+1.6
}
function respawnPlayer(){
 m.dead=0;const id=p.gun,ability=p.cool,fog=p.fog;let pt=map.start,near=-1;
 for(let s of [map.start,map.spawns[12],map.spawns[13]]){
 const score=Math.min(24,...bots.filter(o=>!o.ally&&o.hp>0).map(o=>dist(s,o)))-dist(s,flag)*.12;
 if(score>near){near=score;pt=s}
 }
 p=playerAt(pt);p.yaw=bearing(p,flag);p.gun=id;p.cool=ability;p.fog=fog;p.shield=m.time+2.25;
 arms.setWeapon(id);m.trace=[];m.traceAt=m.time;m.damage=[];resetInput();message('KORUMA  •  2 SN',1.45)
}
function resetModes(){
 m.supplies=0;if(m.royale)for(const s of supply)s.root.visible=false;else placeSupply();
 for(const z of zones){let pt=z.id===2?map.exit:map.goals[z.id];Object.assign(z,pt);z.root.position.set(pt.x,0,pt.z);z.done=false;z.progress=0;z.root.visible=m.ops&&z.id!==2}
 flag.root.visible=m.team;storm.root.visible=m.solo;
 if(m.royale)return setupRoyale();
 if(m.team){
 m.lineup=teamLineup(prefs.operator);
 placeFlag();for(let i=0;i<3;i++)spawnTeam(true,i,true);for(let i=0;i<4;i++)spawnTeam(false,i,true);
 message('TURKUAZ TAKIM  •  60 PUANA ULAŞ',2.4)
 }else if(m.ops){
 const order=[[0,1,4,5,7,9],[0,1,2,5,6,7,8,10],[0,1,2,3,4,5,6,7,9,10]][prefs.diff];order.forEach(i=>spawn(i));message('A VE B VERİCİLERİNİ ELE GEÇİR')
 }else{
 for(let i=0;i<11;i++)spawn(i);
 m.center=snap({x:rand(-10,11),z:rand(-10,11)});m.radius=63;m.outside=false;m.remaining=12;
 storm.root.position.set(m.center.x,9,m.center.z);storm.root.scale.set(m.radius,18,m.radius);
 message('SON SİNYAL  •  HAYATTA KAL',2.3)
 }
}
function teamEnd(){const a=Math.floor(m.blue),b=Math.floor(m.red);finish(a>b,a>b?'TAKIM ZAFERİ':a===b?'BERABERE':'TAKIM YENİLGİSİ')}
function pulse(z){z.glow.opacity=.78+.16*Math.sin(m.time*4);z.wave.position.y=.092+.11*(1+Math.sin(m.time*3))}
function teamTick(dt){
 if(m.time>=m.rotation){m.rotation+=35;m.index=(m.index+1)%3;placeFlag();S.cue('collect');message('YENİ HEDEF  •  '+points[prefs.region][m.index],2.4)}
 const inside=actor=>actor.hp>0&&dist(actor,flag)<=flag.r;
 let blue=inside(p)?1:0,red=0;
 for(let b of bots)if(inside(b))b.ally?blue++:red++;
 const owner=blue&&red?2:blue?1:red?-1:0;
 if(m.pointOwner!==owner){m.pointOwner=owner;flag.glow.color.setHex(owner===1?0x43fbe0:owner===-1?0xff4826:owner===2?0xffb33c:0xffe27c)}
 if(owner===1){m.blue+=dt;if(inside(p))m.held+=dt}
 if(owner===-1)m.red+=dt;
 if(m.blue>=60||m.red>=60)teamEnd();
 pulse(flag)
}
function stormTick(dt){
 pickup();m.radius=m.time<10?63:m.time<40?mix(63,34,(m.time-10)/30):m.time<65?mix(34,25,(m.time-40)/25):m.time<117?mix(25,6,(m.time-65)/52):mix(6,.2,clamp((m.time-117)/31));
 storm.root.scale.set(m.radius,18,m.radius);storm.uniforms.clock.value=m.time;
 const damage=(m.time<80?7:m.time<115?11:21)*dt;
 m.outside=dist(m.center,p)>m.radius;
 if(m.outside){
 p.hp-=damage;p.lastHurt=m.time;p.hurt=.31;
 if(m.time>(m.zap||0)){m.zap=m.time+1;S.cue('hurt')}
 }
 for(let b of bots)if(b.hp>0&&dist(b,m.center)>m.radius)b.hp-=damage;
 m.remaining=1+bots.reduce((n,b)=>n+(b.hp>0),0);
 if(p.hp<=0)finish(false,'ALAN DIŞINDA KALDIN');else if(m.remaining===1)finish(true,'SON KALAN SENSİN')
}
function reinforce(){
 if(bots.length>=actors.length)return;
 let idx=-1,best=1e3,target=m.spawnQueue[0].goal;
 map.spawns.forEach((s,i)=>{const d=dist(s,p);if(d<14||bots.some(b=>dist(s,b)<3))return;
 const cost=dist(s,target)+(sight(p,p.eye,s,1.25)?17:0);if(cost<best){idx=i;best=cost}});
 if(idx===-1)return;
 const b=spawn(idx,false,true);if(b){b.home={x:target.x,z:target.z};m.spawnQueue.shift()}
}
function modeTick(dt){
 if(m.royale)return tickRoyale(dt);
 if(m.team)return teamTick(dt);if(m.solo)return stormTick(dt);
 m.active=null;
 for(const z of zones){
 if(z.done||!z.root.visible)continue;
 const near=dist(z,p)<=z.r&&p.y<1.4;pulse(z);
 if(near){z.progress=clamp(z.progress+dt/(z.id===2?3:1.95));m.active=z}
 else if(z.progress>0)z.progress=clamp(z.progress-dt*.27);
 if(z.progress>=1){
 z.done=true;z.root.visible=false;m.active=null;
 if(z.id===2){finish(true,'TAHLİYE BAŞARILI');return}
 m.count++;if(m.count===2)m.extractionAt=m.time;S.cue('collect');p.hp=Math.min(100,p.hp+25);p.reserve=guns.map(g=>g.cap*4);
 zones[2].root.visible=m.count===2;
 message(m.count===2?'VERİLER TAMAM  •  TAHLİYEYE GİT':(z.id?'B':'A')+' ALINDI  •  CEPHANE YENİLENDİ',2.6);
 for(let i=0;i<[1,2,3][prefs.diff];i++)m.spawnQueue.push({at:m.time+1+i*1.7,goal:m.count===2?map.exit:zones[1-z.id]})
 }}
 if(m.spawnQueue.length&&m.spawnQueue[0].at<m.time)reinforce();
 const intensity=evac.update(dt,m.count===2);
 if(m.count===2&&m.time>(m.rotor||0)){m.rotor=m.time+.15;S.helicopter(.55*intensity/(1+dist(p,map.exit)/26))}
}
function supplyCases(){
 const g=new T.Group(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.22});let parts=[];
 function slab(x,y,z,w,h,d,c){
 const b=new T.BoxGeometry(w,h,d);b.translate(x,y,z);
 const col=new T.Color(c),a=[];for(let n=0;n<b.attributes.position.count;n++)a.push(col.r,col.g,col.b);
 b.setAttribute('color',new T.Float32BufferAttribute(a,3));parts.push(b)
 }
 slab(0,.23,0,.93,.42,.58,0x234c44);slab(0,.46,0,.98,.11,.61,0x3f7367);
 for(let side of [-1,1]){
 slab(.34*side,.265,0,.067,.52,.627,0x111d23);
 slab(0,.29,.301*side,.31,.085,.008,0xe1efcf);slab(0,.29,.301*side,.083,.28,.008,0xe1efcf);
 slab(0,.55,.15*side,.36,.064,.046,0x192837)
 }
 let mesh=new T.Mesh(T.BufferGeometryUtils.mergeGeometries(parts),mat);parts.forEach(b=>b.dispose());g.add(mesh);
 const glow=new T.MeshBasicMaterial({color:0x75ffb6}),icon3=new T.Group();
 for(let i=0;i<2;i++)icon3.add(new T.Mesh(new T.BoxGeometry(i?.10:.34,i?.34:.10,.062),glow));
 icon3.position.y=.93;g.add(icon3);
 const ring=new T.Mesh(new T.RingGeometry(.74,.77,32),glow);ring.rotation.x=-pi*.5;ring.position.y=.046;g.add(ring);
 return Array.from({length:4},()=>{const root=g.clone();world.add(root);return {root,signal:root.children[1]}})
}
function placeSupply(){
 const locs=[
 [[-9,19],[28,7],[9,-14],[-20,-18]],
 [[10,23],[-17,9],[16,-13],[-10,-21]],
 [[13,21],[-16,15],[-13,-16],[17,-11]],
 [[-10,20],[14,9],[-14,-8],[22,-19]],
 [[12,24],[-16,5],[17,-11],[-11,-18]],
 [[-16,19],[18,17],[11,-13],[-19,-17]],
 [[12,22],[-17,7],[20,-9],[-10,-22]],
 [[-14,20],[17,14],[-13,-12],[14,-19]]
 ][region];
 supply.forEach((s,i)=>{const [x,z]=locs[i],at=snap({x,z});Object.assign(s,at);s.root.position.set(s.x,0,s.z);s.root.visible=m.solo;s.taken=false})
}
function pickup(){
 for(let s of supply)if(!s.taken){
 s.signal.position.y=.99+Math.sin(3*m.time)*.09;s.signal.rotation.y=m.time*1.8;
 if(dist(p,s)>1.65||p.hp<=0)continue;
 if(p.hp>=100&&p.cool<=0&&p.fog<=0&&p.reserve.every((q,i)=>q===guns[i].cap*4))continue;
 s.taken=true;s.root.visible=false;m.supplies++;
 p.hp=Math.min(100,p.hp+38);p.fog=Math.max(0,p.fog-8);p.cool=Math.max(0,p.cool-8);
 p.reserve=p.reserve.map((n,i)=>Math.max(n,Math.min(guns[i].cap*4,n+guns[i].cap*2)));
 S.cue('collect');notice('İKMAL ALINDI',1.4)
 }
}
