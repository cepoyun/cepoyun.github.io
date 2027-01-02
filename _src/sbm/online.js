// Private team deathmatch. Only the host resolves hits, deaths, respawns,
// assists, time and the result. A guest submits poses and trigger pulls only.
const roundLength=180,roundGoal=15,onlineModels=[];
let match=null;
function onlineBegin(){
 if(match||!net||state!=='home')return;
 const prev={region:prefs.region,dusk:prefs.dusk};
 const seats=net.players.map(r=>({...r,name:roomAlias(net.players,r),ready:false,left:false,hp:100,life:0,spawnAt:0,shield:2,
  kills:0,deaths:0,assists:0,heads:0,hits:0,shots:0,damage:0,held:0,count:0,
  credit:new Map(),lastDamage:-9,lastFire:-9,lastPacket:performance.now()}));
 match={prev,royale:!!net.royale,seats,me:seats[net.id],region:net.region,loaded:false,started:false,elapsed:0,
  pending:[],ending:false,lastPacket:performance.now()};
 prefs.region=net.region;prefs.dusk=net.dusk;begin()
}
function onlineLeave(grace=0){
 if(match){
  clearInterval(match.timer);
  Object.assign(prefs,match.prev);
  for(const r of match.seats)if(r.avatar){r.avatar.actor.root.visible=false;r.avatar.actor.root.removeFromParent()}
  match=null
 }
 net?.close(grace)
}
function homePose(r){
 const n=(r.id>>1),slot=(n+r.life)%4;
 const pt=snap({x:[0,-13,13,23][slot],z:(r.team?-1:1)*[29,25,25,30][slot]});
 return [r.life,pt.x,0,pt.z,bearing(pt,{x:0,z:0}),-.014,0,0,0,0,0,0,0,0]
}
function onlineSpawn(r){
 const a=r.pose;
 if(r===match.me){
  const gun=p.gun;
  p=playerAt({x:a[1],z:a[3]});p.yaw=a[4];p.gun=gun;
  arms.setWeapon(gun);m.dead=0;m.largeMap=false;m.damage=[];resetInput();
  if(r.life)message('YENİDEN DOĞDUN  •  2 SN KORUMA',1.45)
 }else{
  const b=r.avatar;
  Object.assign(b,{x:a[1],y:a[2],z:a[3],yaw:a[4],hp:100,down:0,fire:0,hit:0,anim:0,dx:0,dz:0,phase:a[9],slope:a[5],slide:a[6],boost:0,mag:0,weapon:a[7],swap:0,view:a,span:0,period:.065,lastPose:m.time,lastShot:-9,crouch:0});
  b.actor.root.position.set(b.x,b.y,b.z);b.actor.root.rotation.y=pi-b.yaw;
  b.actor.update(0,{time:m.time,gun:a[7]});b.actor.root.visible=!r.left
 }
}
function onlineSetup(){
 if(match.royale)return setupParty();
 m.myTeam=match.me.team;m.supplies=0;placeSupply();
 for(const obj of [...zones,flag,storm])obj.root.visible=false;
 for(const r of match.seats){
  r.pose=homePose(r);
  if(r!==match.me){
   // Reuse prebuilt meshes and skeletons. Only duplicate selections require another rig.
   let actor=[...actors,...friends,...onlineModels].find(a=>a.person===r.operator&&!bots.some(b=>b.actor===a));
   if(!actor){actor=makeSoldier(world,r.operator%3,r.operator,0);onlineModels.push(actor)}
   if(!actor.root.parent)world.add(actor.root);
   actor.setRegion(region,prefs.dusk);
   r.avatar={id:r.id,actor,name:r.name,ally:r.team===m.myTeam,seen:false};bots.push(r.avatar)
  }
  onlineSpawn(r)
 }
 message('OYUNCULAR BEKLENİYOR',30)
}
function onlineReady(){
 const game=match;
 if(game.dropout)return onlineConclude(true);
 game.loaded=game.me.ready=true;game.lastPacket=game.loadedAt=performance.now();
 if(!net.host)net.send({k:'ready'});
 game.timer=setInterval(()=>{if(match===game)onlinePulse()},65);
 for(const [id,data] of game.pending)onlineReceive(id,data);
 game.pending.length=0
}
// [life, x, y, z, yaw, pitch, slide, weapon, ADS, stride, sprint, air, reload, vault]
function localPose(){
 return [match.me.life,p.x,p.y,p.z,wrap(p.yaw+p.recoilSide),p.pitch+p.lift,p.duck,p.gun,p.aim,p.gait,p.sprint,
  +!p.ground,p.reload?1-p.reload/guns[p.gun].reload:0,p.vaultWeight].map(n=>Math.round(n*1000)/1000)
}
function legalPose(a){
 return Array.isArray(a)&&a.length===14&&a.every(Number.isFinite)&&
  Number.isInteger(a[0])&&a[0]>=0&&a[0]<=roundGoal&&Math.abs(a[1])<37&&a[2]>=0&&a[2]<12&&Math.abs(a[3])<37&&
  Math.abs(a[4])<3.15&&Math.abs(a[5])<=1.7&&Number.isInteger(a[7])&&a[7]>=0&&a[7]<guns.length&&
  a.every((v,i)=>i<6||i===7||v>=0&&v<=1)
}
function acceptPose(r,a){
 if(!legalPose(a)||r.life!==a[0]||r.hp<=0||r.left)return false;
 const t=match.elapsed;
 // Allow packet jitter and vaults without accepting a jump across the arena.
 const moved=Math.hypot(a[1]-r.pose[1],a[3]-r.pose[3]);
 if(moved>1.6+14*Math.min(2,Math.max(0,t-(r.at||0))))return false;
 r.at=t;r.pose=a;return true
}
function onlinePulse(){
 if(!match||match.ending)return;
 const now=performance.now();
 if(match.royale)return partyPulse(now);
 if(!net.host){
  if(now-match.lastPacket>(match.started?18000:30000))return onlineDrop(0);
  if(match.started)net.send({k:'move',a:localPose()});
  return
 }
 if(!match.started){
  if(match.seats.some(r=>!r.left&&!r.ready)){
   if(now-match.loadedAt>24000)return onlineConclude(true);
   return
  }
  match.startTime=now;match.started=true;
  for(const r of match.seats)r.lastPacket=now;
  message('TURKUAZ TAKIM  •  15 ELEME',2)
 }
 match.elapsed=Math.min(roundLength,(now-match.startTime)/1000);
 const t=match.elapsed;
 for(const r of match.seats){
  if(r.left)continue;
  if(r!==match.me&&now-r.lastPacket>15000){net.disconnect(r.id);if(!match)return;continue}
  if(r.hp<=0&&t>=r.spawnAt){
   r.life++;r.pose=homePose(r);r.hp=100;r.shield=t+2;r.spawnAt=0;r.credit.clear();
   r.lastDamage=-9;r.at=t;onlineSpawn(r)
  }
  if(r.hp>0&&r.hp<100&&t-r.lastDamage>5)r.hp=Math.min(100,r.hp+11.5*Math.min(.2,t-match.lastTick))
 }
 match.lastTick=t;
 if(match.me.hp>0)match.me.pose=localPose();
 applySeats();
 if(t>=roundLength)return onlineConclude(false);
 net.broadcast(onlineSnapshot('sync'))
}
function onlineSnapshot(k,aborted=false){
 if(match.royale)return islandState(k,aborted,true);
 return {k,aborted,t:Math.round(match.elapsed*1000),list:match.seats.map(r=>[r.pose,Math.round(r.hp*100)/100,
  r.spawnAt,r.shield,+r.left,r.kills,r.deaths,r.assists,r.heads,r.shots,r.hits,Math.round(r.damage*100)/100])}
}
function applySeats(){
 m.left=Math.max(0,roundLength-match.elapsed);m.blue=m.red=0;
 for(const r of match.seats){
  if(r.team)m.red+=r.kills;else m.blue+=r.kills;
  const local=r===match.me,b=local?p:r.avatar;
  if(local){
   m.shots=r.shots;m.hits=r.hits;m.kills=r.kills;m.assists=r.assists;m.heads=r.heads;m.deathCount=r.deaths;m.dealt=r.damage;
   if(r.hp<=0&&!m.dead){p.aim=0;m.largeMap=false;resetInput()}
   if(r.hp<=0)m.dead=m.time+Math.max(.01,r.spawnAt-match.elapsed)
  }
  if(r.hp<b.hp&&r.hp>0&&!local)b.hit=1;
  b.hp=r.left?0:r.hp;b.shield=r.shield>match.elapsed?m.time+r.shield-match.elapsed:0;
  if(!local&&r.left)b.actor.root.visible=false
 }
}
function readSnapshot(msg){
 if(match.royale)return readIsland(msg);
 const {list,t}=msg;
 if(!Number.isInteger(t)||(match.started&&t<Math.round(match.elapsed*1000))||t<0||t>roundLength*1000||!Array.isArray(list)||list.length!==match.seats.length||
  !list.every(q=>Array.isArray(q)&&q.length===12&&legalPose(q[0])&&
  q.slice(1).every(v=>Number.isFinite(v)&&v>=0&&v<=30000)&&q[1]<=100&&q[2]<=roundLength+4&&
  q[3]<=roundLength+2&&q[4]<=1&&q[5]<=roundGoal&&q[6]<=roundGoal&&q[8]<=q[5]&&q[10]<=q[9]))return;
 match.lastPacket=performance.now();match.elapsed=t/1000;
 if(!match.started){
  match.started=true;message((m.myTeam?'TURUNCU':'TURKUAZ')+' TAKIM  •  15 ELEME',2)
 }
 match.seats.forEach((r,i)=>{
  const q=list[i],was=r.life;
  [r.pose,r.hp,r.spawnAt,r.shield,r.left,r.kills,r.deaths,r.assists,r.heads,r.shots,r.hits,r.damage]=q;
  r.life=r.pose[0];
  if(was!==r.life)onlineSpawn(r)
 });
 applySeats();
 if(msg.k==='end')onlineConclude(!!msg.aborted)
}
function onlineReceive(id,msg){
 if(!match||match.ending||!msg||!Number.isInteger(id))return;
 const r=match.seats[id];
 if(!r||r===match.me||r.left)return;
 if(!match.loaded){
  if(match.pending.length<12&&(msg.k==='ready'||msg.k==='end'))match.pending.push([id,msg]);
  return
 }
 if(match.royale)return partyReceive(r,msg);
 if(net.host){
  if(msg.k==='ready'){r.ready=true;return}
  if(!match.started||!r.ready||msg.k!=='move'&&msg.k!=='fire')return;
  r.lastPacket=performance.now();
  if(!acceptPose(r,msg.a))return;
  if(msg.k==='fire')resolveShot(r,msg.spread)
 }else if(id===0){
  if(msg.k==='sync'||msg.k==='end')readSnapshot(msg);
  else if(msg.k==='fx')showNetworkShot(msg)
 }
}
function onlineShoot(spread){
 const a=localPose();
 if(net.host){match.me.pose=a;resolveShot(match.me,spread)}
 else net.send({k:'fire',a,spread})
}
function resolveShot(r,spread){
 const q=r.pose,gun=q[7],g=guns[gun],pump=gun===3,t=match.royale?m.time:match.elapsed;
 if(!Number.isFinite(spread)||!match.started||r.hp<=0||t<r.lastFire+g.delay*.60)return;
 spread=clamp(spread,g.spread*(pump?.73:mix(1,.095,q[8])),g.spread*3.5);
 if(match.royale){
  if(m.drop||r.unit.hp<=0||!(r.mask&1<<gun)||!r.stock[gun])return;
  r.stock[gun]--;r.unit.shield=0;r.unit.lastShot=t;
  for(const other of match.fighters)if(other!==r)other.pose=partyPose(other)
 }
 r.shots++;r.lastFire=t;r.shield=0;
 const fxEvent={k:'fx',id:r.id,gun,targets:[],head:0,kill:0};
 const x=q[1],z=q[3],eye=q[2]+1.62-.67*q[6];
 for(let i=0;i<(pump?9:1);i++){
  const d=spread*Math.sqrt(Math.random()),a=rand(0,tau),yaw=q[4]+d*Math.sin(a),pitch=q[5]+d*Math.cos(a);
  const dx=Math.sin(yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=-Math.cos(yaw)*Math.cos(pitch);
  let distance=wall(x,eye,z,dx,dy,dz,105),target=null,head=false;
  for(const other of match.royale?match.fighters:match.seats){
   if(match.royale?other===r||other.unit.hp<=0||other.unit.shield>t:other.left||other.team===r.team||other.hp<=0||other.shield>t)continue;
   const u=other.pose,X=u[1]-x,Z=u[3]-z,l=(X*dx+Z*dz)/Math.max(.001,1-dy*dy);
   if(l<.02||l>distance)continue;
   const height=eye+dy*l-u[2],top=1.86-.67*u[6]-.46*u[13],high=height>top-.35,rad=high?.225:height<.72?.265:.34;
   if(height<0||height>top||(X-dx*l)**2+(Z-dz*l)**2>rad*rad)continue;
   distance=l;target=other;head=high
  }
  if(i===0||target)fxEvent.end=[x+dx*distance,eye+dy*distance,z+dz*distance].map(v=>Math.round(v*100)/100);
  if(!target)continue;
  if(!fxEvent.targets.includes(target.id))fxEvent.targets.push(target.id);
  if(head)fxEvent.head=1;
  let damage=Math.min(match.royale?target.unit.hp:target.hp,g.damage*(head?1.82:1)*clamp(1-Math.max(0,distance-g.fall)*(pump?.052:.011),pump?.21:.62,1));
  if(match.royale){
   const dealt=partyDamage(target.unit,damage,r.unit);
   r.damage+=dealt;
   if(target.unit.hp<=0){fxEvent.kill=1;r.kills++;if(head)r.heads++}
   continue
  }
  target.hp-=damage;target.lastDamage=t;target.credit.set(r.id,t);r.damage+=damage;
  if(target.hp<=0){
   target.spawnAt=t+4;target.deaths++;r.kills++;if(head)r.heads++;
   for(const [id,stamp] of target.credit)if(id!==r.id&&stamp>=t-5&&!match.seats[id].left)match.seats[id].assists++;
   fxEvent.kill=1;
   if(match.seats.reduce((n,b)=>n+(b.team===r.team?b.kills:0),0)>=roundGoal)break
  }
 }
 if(fxEvent.targets.length)r.hits++;
 if(match.royale){
  partyStats();showNetworkShot(fxEvent);net.broadcast(fxEvent);return
 }
 applySeats();showNetworkShot(fxEvent);net.broadcast(fxEvent);
 // Deliver the final event before the immutable standings.
 if(match&&Math.max(m.blue,m.red)>=roundGoal)onlineConclude(false)
}
function showNetworkShot(e){
 if(!Number.isInteger(e.id)||!Number.isInteger(e.gun)||!guns[e.gun]||!Array.isArray(e.targets)||e.targets.length>8||
  !Array.isArray(e.end)||e.end.length!==3||!e.end.every(v=>Number.isFinite(v)&&Math.abs(v)<(match.royale?370:150)))return;
 const r=(match.royale?match.fighters:match.seats)[e.id];if(!r)return;
 const own=r===match.me,b=own?p:r.avatar,hit=e.targets.length>0;
 if(!own){
  if(match.royale&&dist(p,b)>115&&!e.targets.includes(match.me.id))return;
  b.fire=1;b.lastShot=m.time;
  if(b.seen&&prefs.quality&&!renderer.cpu&&dist(p,b)<12)fx.discharge(b.actor.muzzle,b.yaw,e.gun);
  S.shot(e.gun,.48/(1+.072*dist(p,b)),Math.sin(bearing(p,b)-p.yaw));
  const side=Math.sin(bearing(p,b)-p.yaw);
  if(e.targets.includes(match.me.id)){
   p.shock=clamp(p.shock+side*.025,-.045,.045);
   p.hurt=1;p.lastHurt=m.time;p.hitSide=-side;m.damage.push({yaw:bearing(p,b),t:m.time});S.cue('hurt')
  }
 }else if(hit){
  p.hit=1;if(e.head)p.head=1;S.cue(e.head?'head':'hit');
  if(e.kill){p.kill=1;notice(e.head?'KAFADAN ELEME':'ELEME',1);S.cue('kill')}
 }
 const from=own?m.third?hero.muzzle.getWorldPosition(new V()):new V(p.x,p.eye-.13,p.z):b.actor.muzzle.getWorldPosition(new V());
 const end=new V(...e.end);
 // Only trigger a near-pass cue for an actual enemy tracer crossing the
 // local head volume, never a projected extension behind cover.
 if(!own&&!b.ally&&!m.dead&&!e.targets.includes(match.me.id)&&m.time>(m.passAt||0)){
  const dx=end.x-from.x,dy=end.y-from.y,dz=end.z-from.z;
  const x=p.x-from.x,y=p.eye-from.y,z=p.z-from.z;
  const t=(x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz+.0001);
  if(t>0&&t<1&&Math.hypot(x-dx*t,y-dy*t,z-dz*t)<.94){
   const pan=clamp(((dx*t-x)*Math.cos(p.yaw)+(dz*t-z)*Math.sin(p.yaw))*1.3,-1,1);
   S.pass(pan);m.passAt=m.time+.22;p.shock+=pan*.006
  }
 }
 fx.shot(from,end,hit,own&&!m.third)
}
function onlineTick(dt){
 if(!match)return;
 if(!match.started||net?.reconnecting){gyroTick(dt);return}
 if(!m.dead){gyroTick(dt);movement(dt);weaponTick(dt)}
 if(!match)return;
 animatePeers(dt,match.seats);
 fx.update(dt)
}
function animatePeers(dt,peers){
 for(const r of peers){
  if(r===match.me||r.left)continue;
  const a=r.pose,b=r.avatar,rig=b.actor;
  if(!b.hp){
   b.down+=dt;rig.root.visible=b.down<1.3&&(!match.royale||rig.root.visible);
   if(rig.root.visible)rig.update(dt,{time:m.time,death:clamp(b.down/.89)});
   continue
  }
  // Blend to the newest pose over one measured packet interval. Regular
  // steps retain constant ground speed, late packets never predict past walls.
  if(b.view!==a){
   const since=m.time-b.lastPose;
   if(since>.022&&since<.16)b.period=mix(b.period,clamp(since,.05,.093),.22);
   b.view=a;b.lastPose=m.time;b.span=since>.24?.04:b.period;
   if(b.weapon!==a[7]){b.weapon=a[7];b.swap=.22;b.mag=0}
  }
  const dx=a[1]-b.x,dz=a[3]-b.z,f=b.span>dt?dt/b.span:1;
  b.span=Math.max(0,b.span-dt);
  b.swap=Math.max(0,b.swap-dt);
  b.mag=a[12]>0?mix(b.mag,a[12],f):0;
  const speed=Math.min(1,9*dt/(.0001+f*Math.hypot(dx,dz))),vx=dx*f*speed/dt,vz=dz*f*speed/dt;
  b.x+=dx*f;b.y+=(a[2]-b.y)*f;b.z+=dz*f;b.yaw+=wrap(a[4]-b.yaw)*f;
  // Replicated poses arrive at ~15 Hz. Use the shorter arc at the stride
  // boundary and damp decoded speeds so the elbows do not pulse per packet.
  const blend=1-Math.exp(-15*dt);
  b.phase=(b.phase+((a[9]-b.phase+1.5)%1-.5)*f+1)%1;
  b.dx+=(vx-b.dx)*blend;b.dz+=(vz-b.dz)*blend;
  b.slope+=(a[5]-b.slope)*f;b.slide+=(a[6]-b.slide)*f;b.boost+=(a[10]-b.boost)*blend;
  b.crouch=b.slide*1.52;b.fire=Math.max(0,b.fire-dt*11);b.hit=Math.max(0,b.hit-dt*5);
  if(match.royale){
   rig.root.visible=royaleVisible(b,dist(p,b))||m.watch===r;
   if(!rig.root.visible)continue
  }else if(m.time>=(b.checkSight||0)){b.seen=sight(p,p.eye,b,b.y+1.45-b.crouch*.42);b.checkSight=m.time+.09}
  rig.root.position.set(b.x,b.y,b.z);rig.root.rotation.y=pi-b.yaw;
  b.anim+=dt;
  if(b.anim>=(b.seen&&dist(p,b)<25?.016:.05)||b.fire>.7){
   const sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
   rig.update(b.anim,{time:m.time,gun:a[7],walk:sy*b.dx-cy*b.dz,strafe:cy*b.dx+sy*b.dz,pitch:b.slope,slide:b.slide,
    focus:!!(a[8]>.2||m.time-b.lastShot<.65),fire:b.fire,hit:b.hit,gait:b.phase,sprint:b.boost,airborne:!!a[11],
    reload:b.mag,swap:Math.sin(b.swap/.44*pi),lean:clamp((cy*b.dx+sy*b.dz)/5,-1,1),
    vault:a[13],pin:true});b.anim=0
  }
 }
}
function onlineDrop(id){
 if(!match||match.ending)return;
 const r=match.seats[id];if(!r||r.left)return;
 r.left=true;
 if(!match.loaded){match.dropout=true;return}
 if(match.royale)return partyDrop(r);
 if(id===0||!match.seats.some(b=>b.team===r.team&&!b.left))return onlineConclude(true);
 r.avatar.actor.root.visible=false;r.avatar.hp=0;message(r.name+' AYRILDI')
}
function onlineConclude(aborted){
 if(!match||match.ending)return;
 match.ending=true;
 if(match.royale)return partyEnd(aborted);
 if(net.host)net.broadcast(onlineSnapshot('end',aborted));
 const {me,region,seats,elapsed}=match,blue=m.blue,red=m.red;
 const win=!aborted&&(me.team?red>blue:blue>red);
 const reason=aborted?'MAÇ YARIDA KALDI':blue===red?'BERABERE':win?'TAKIM ZAFERİ':'TAKIM YENİLGİSİ';
 const rows=seats.map(r=>{
  const {id,operator,name,team,left,kills,deaths,heads,assists,hits,shots}=r;
  const row={id,operator,name,team,left,kills,deaths,heads,assists,hits,shots,damage:Math.round(r.damage*100)/100,count:0,held:0};
  row.score=personalScore(row);return row
 }).sort((a,b)=>b.score-a.score||b.kills-a.kills||b.damage-a.damage||a.deaths-b.deaths||a.id-b.id);
 state='result';cancelAnimationFrame(frameId);close();gyroStop();resetInput();document.exitPointerLock?.();
 S.ambient(false);if(!aborted)S.cue(win?'win':'lose');show('play',false);
 onlineLeave(net.host?1100:0);
 results(win,reason,{rows,region,id:me.id,duration:Math.round(elapsed*1000)/1000,aborted})
}
