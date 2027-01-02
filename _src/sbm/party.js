// Private Veyra. Seats 0..n-1 belong to humans. Every browser keeps the
// same IDs for bots even though it renders its own seat with the local rig.
// Only the host runs AI, awards loot, resolves shots and advances the zone.
function setupParty(){
 const game=match,n=game.seats.length;
 const first=Number(net.code)%dropSites.length;
 for(const r of game.seats){
  r.site=(first+3*r.id)%dropSites.length;
  const point=snap(dropSites[r.site]),angle=bearing(point,dropSites[r.site].target);
  r.pose=[0,point.x,0,point.z,angle,-.014,0,r.gun,0,.23,0,0,0,0];
  r.mask=1<<r.gun;r.stock=guns.map((g,i)=>i===r.gun?g.cap*3:0);
  Object.assign(r,{supplies:0,grants:0,scan:0,reveal:0,place:0,at:0,bank:2})
 }
 p.gun=game.me.gun;arms.setWeapon(p.gun);
 resetModes();
 game.fighters=game.seats.slice();
 game.lootSent=0;game.lootTaken=new Set();
 let i=0;
 for(const r of game.seats){
  if(r===game.me){r.unit=p;p.site=r.site}
  else{
   const b=bots[i++];b.human=true;b.ally=false;b.name=r.name;
   if(b.actor.person!==r.operator){
    let a=onlineModels.find(a=>a.person===r.operator&&!a.root.parent);
    if(!a){a=makeSoldier(world,r.operator%3,r.operator,0);onlineModels.push(a)}
    world.add(a.root);a.setRegion(5,prefs.dusk);b.actor=a
   }
   r.avatar=r.unit=b;onlineSpawn(r);
   Object.assign(b,{armor:0,shield:5,lastHurt:-99});b.actor.root.visible=false
  }
  r.unit.slot=r.id
 }
 for(;i<bots.length;i++){
  const b=bots[i],id=i+1;
  b.slot=id;b.y=0;b.gun=b.site%2;
  const r={id,unit:b,avatar:b,bot:true,place:0};
  game.fighters.push(r);r.pose=partyPose(r);
  if(!net.host)Object.assign(b,{phase:b.cycle,span:0,period:.065,lastPose:0,weapon:b.gun,slide:0,boost:0,dx:0,dz:0,swap:0,mag:0,slope:0})
 }
}
function partyPose(r){
 const b=r.unit;
 if(!r.bot)return r===match.me&&!m.drop&&b.hp>0?localPose():r.pose;
 return [0,b.x,0,b.z,wrap(b.yaw),b.pitch,clamp(b.crouch/1.52),b.gun,+!!b.focus,b.cycle,clamp((Math.hypot(b.vx,b.vz)-3)/2),0,b.reload?clamp(1-b.reload/1.77):0,0]
}
function partyStats(){
 const r=match.me;
 Object.assign(m,{kills:r.kills,hits:r.hits,shots:r.shots,heads:r.heads,dealt:r.damage,supplies:r.supplies,scan:r.scan,revealUntil:r.reveal,radarUsed:r.scanned});
 if(r.place>1&&!m.dead){
  resetInput();m.largeMap=false;m.dead=1;p.aim=p.hurt=0;m.damage=[];hero.root.visible=false;pad.classList.add('watching')
 }
}
function partyRank(b){
 const r=match.fighters[b.slot];
 if(!r||r.place)return;
 r.place=Math.max(1,m.remaining--);b.hp=0;
 if(!r.bot&&b!==p&&p.hp>0)message(r.name+'  •  '+r.place+'. SIRADA ELENDİ',1.65);
 if(!r.bot){r.hp=0;r.deaths=1}
 if(b===p)partyStats()
}
function partyDamage(b,damage,attacker){
 if(b.hp<=0||b.shield>m.time)return 0;
 const absorb=Math.min(b.armor||0,damage*.55);
 if(absorb)b.armor-=absorb;
 const dealt=Math.min(b.hp,damage-absorb);
 b.hp-=dealt;b.lastHurt=m.time;
 if(b!==p){
  b.hit=1;b.hitSide=Math.sin(attacker.yaw-b.yaw);b.hitByPlayer=m.time;
  b.search={x:attacker.x,z:attacker.z};b.alert=true;b.alertTill=m.time+4
 }
 if(b.hp<=0)royaleDefeat(b);
 return dealt
}
function partyBotFire(b,target,hit){
 if(hit)partyDamage(target,rand(.8,1.16)*(target.human||target===p?[6.5,9.8,14][prefs.diff]:13),b);
 // Replicate bot rounds in the next snapshot. A sequence bit lets a client
 // render a muzzle flash once even if a frame is repeated.
 b.shotBit=!b.shotBit;
 if(hit&&target.human&&target.hp>0)net.broadcast({k:'wound',from:b.slot,to:target.slot});
 if(dist(p,b)<80){
  if(target===p&&hit){p.hurt=1;p.lastHurt=m.time;m.damage.push({yaw:bearing(p,b),t:m.time});S.cue('hurt')}
  partyTracer(b,target,hit)
 }
}
function partyTracer(b,target,hit){
 const d=dist(p,b);
 if(d>80)return;
 b.fire=1;b.lastShot=m.time;
 S.shot(b.gun,(b.seen?.48:.22)/(1+d*.074),Math.sin(bearing(p,b)-p.yaw));
 if(d>23&&!b.actor.root.visible)return;
 const from=new V(b.x,1.38-b.crouch*.39,b.z);
 if(b.actor.root.visible)b.actor.muzzle.getWorldPosition(from);
 if(b.seen&&d<12&&prefs.quality&&!renderer.cpu)fx.discharge(b.actor.muzzle,b.yaw,b.gun);
 const dx=Math.sin(b.yaw),dz=-Math.cos(b.yaw),dy=Math.tan(b.pitch||0);
 const t=wall(from.x,from.y,from.z,dx,dy,dz,68);
 const end=hit&&target?new V(target.x,targetHeight(target),target.z):new V(from.x+t*dx,from.y+t*dy,from.z+t*dz);
 fx.shot(from,end,!!hit,false)
}
// Apply a grant only once, even when the resume frame repeats a reward.
function acceptKit(r,mask,grants){
 for(let i=0;i<guns.length;i++){
  if(!(mask&1<<i))continue;
  const cap=guns[i].cap;
  if(!(r.mask&1<<i)){p.unlocked[i]=true;p.ammo[i]=cap;p.reserve[i]=cap*2}
  if(grants>r.grants)p.reserve[i]=Math.min(cap*4,p.reserve[i]+cap*2*(grants-r.grants))
 }
}
function partyCollect(r,it){
 const b=r.unit,k=it.kind;
 let mask=r.mask,grants=r.grants,msg='';
 if(k==='med'){
  if(b.hp>=100)return false;
  b.hp=Math.min(100,b.hp+50);msg='SAĞLIK'
 }else if(k==='armor'){
  if(b.armor>=100)return false;
  b.armor=Math.min(100,b.armor+55);msg='ZIRH'
 }else if(k==='weapon'&&mask!==15){
  const id=[1,2,3].map(j=>(r.pose[7]+j)%4).find(i=>!(mask&1<<i));
  mask|=1<<id;r.stock[id]=guns[id].cap*3;msg=guns[id].name+'  •  SİLAH DEĞİŞTİR'
 }else{
  if(r.stock.every((v,i)=>!(mask&1<<i)||v>=guns[i].cap*5))return false;
  for(let i=0;i<4;i++)if(mask&1<<i)r.stock[i]=Math.min(guns[i].cap*5,r.stock[i]+guns[i].cap*2);
  grants++;msg='CEPHANE'
 }
 if(r===match.me){acceptKit(r,mask,grants);notice(msg);S.cue('collect')}
 r.mask=mask;r.grants=grants;r.supplies++;it.active=false;map.royaleKit.update();return true
}
function partyItems(dt){
 for(const r of match.seats){
  const b=r.unit;
  if(b.hp<=0)continue;
  if(b.hp<60&&dist(b,m.center)<=m.radius&&m.time-(b.lastHurt||0)>9)b.hp=Math.min(60,b.hp+3.5*dt);
  if(m.time>=m.checkLoot&&b.y<1.5){
   for(const it of nearbyLoot(b))if(it.active&&dist(b,it)<1.95&&sight(b,b===p?p.eye:b.y+1.62-b.slide*.67,it,.55)&&partyCollect(r,it))break
  }
  if(!r.scanned){
   r.scan=clamp(r.scan+(dist(b,radarStation)<3.25&&b.y<1.5?.5:-1)*dt);
   if(r.scan>=1){
    r.scanned=true;r.reveal=m.time+8;
    if(r===match.me){S.cue('echo');message('RADAR  •  KONUMUN AÇIK',2)}
    for(const bot of bots)if(!bot.human&&dist(bot,b)<45){bot.search={x:b.x,z:b.z};bot.alert=true;bot.alertTill=r.reveal}
   }
  }
 }
 if(m.time>=m.checkLoot)m.checkLoot=m.time+.11
}
function partyStep(dt){
 if(!match?.started||match.ending||net.reconnecting)return;
 if(m.drop){
  if(net.host)tickDrop(dt);
  else tickDrop(Math.min(dt,Math.max(0,m.drop.end-m.drop.t-.001)));
  return
 }
 m.time+=dt;m.left=Math.max(0,m.left-dt);
 if(!m.dead&&state==='play'){gyroTick(dt);movement(dt);weaponTick(dt)}
 if(!match)return;
 if(net.host){
  match.me.pose=partyPose(match.me);
  animatePeers(dt,match.seats);
  partyItems(dt);botTick(dt);tickRoyale(dt);partyStats();
  if(m.remaining<=1||m.left<=0||!match.seats.some(r=>r.unit.hp>0))return onlineConclude(false)
 }else{
  animatePeers(dt,match.fighters);
  if(m.pin&&dist(p,m.pin)<3)m.pin=null
 }
 fx.update(dt)
}
function cyclePartyView(){
 if(m.time<(m.nextView||0))return;
 m.nextView=m.time+.28;
 const living=match.seats.filter(s=>s.unit.hp>0&&!s.left);
 if(living.length)m.watch=living[(living.indexOf(m.watch)+1)%living.length]
}
function watchParty(){
 const r=m.watch?.unit.hp>0&&!m.watch.left?m.watch:match.seats.find(s=>s.unit.hp>0&&!s.left);
 if(!r)return;
 const b=r.unit,sy=Math.sin(b.yaw),cy=Math.cos(b.yaw);
 // Follow a surviving player without moving a live actor or reviving the spectator.
 m.watch=r;m.third=hero.root.visible=false;
 p.x=b.x;p.z=b.z;p.eye=b.y+1.56;p.yaw=b.yaw;
 const l=Math.max(.12,wall(b.x,p.eye,b.z,-sy,.24,cy,3.25)-.17);
 camera.position.set(b.x-sy*l,p.eye+.24*l,b.z+cy*l);camera.fov=68;
 camera.lookAt(b.x+sy*4,p.eye+.1,b.z-cy*4);
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}

// Case changes travel reliably, separately from disposable movement packets.
// Rejoining sends a full, indexed replacement for the local case list.
const supplyKinds=['armor','weapon','med','ammo'];
function islandLoot(full){
 const start=full?0:match.lootSent,items=[],removed=[];
 for(let i=0;i<m.brLoot.length;i++){
  const q=m.brLoot[i];
  if(i>=start)items.push([q.x,q.z,supplyKinds.indexOf(q.kind)]);
  if(!q.active&&(full||!match.lootTaken.has(i))){
   removed.push(i);if(!full)match.lootTaken.add(i)
  }
 }
 if(!full)match.lootSent=m.brLoot.length;
 return {k:'supply',start,items,removed}
}
function receiveLoot(cache,full=false){
 const {start,items,removed}=cache||{};
 if(start!==(full?0:m.brLoot.length)||!Array.isArray(items)||!Array.isArray(removed)||start+items.length>512||
    removed.length>512||!removed.every(i=>Number.isInteger(i)&&i>=0&&i<start+items.length)||
    !items.every(q=>Array.isArray(q)&&q.length===3&&q.every(Number.isFinite)&&
       Math.abs(q[0])<=250&&Math.abs(q[1])<=250&&Number.isInteger(q[2])&&q[2]>=0&&q[2]<4))return;
 if(full){m.lootCells.clear();m.brLoot.length=0}
 for(const [x,z,k] of items)lootAt({x,z},supplyKinds[k],true);
 for(const i of removed)m.brLoot[i].active=false;
 map.royaleKit.update()
}
function islandState(k,aborted=false,full=false){
 const list=match.fighters.map(r=>{
  const b=r.unit,flags=r.place|(+!!r.left<<6)|(+!!b.shotBit<<7);
  const q=[partyPose(r),Math.max(0,b.hp),Math.ceil(10*Math.max(0,b.shield-m.time)),flags];
  if(!r.bot)q.push(Math.ceil(b.armor),Math.max(0,r.reveal-m.time),r.kills,r.heads,r.shots,r.hits,
    Math.round(r.damage),r.supplies,r.mask,r.grants,r.scanned?255:Math.floor(254*r.scan));
  return q
 });
 return {k,aborted,t:Math.round(1000*m.time),list,humans:match.seats.length,
  zone:[m.left,m.center.x,m.center.z,m.radius,m.nextCircle.x,m.nextCircle.z,m.phase,m.closesAt,m.phaseEnd,m.drop?m.drop.t:-1],
  cache:full?islandLoot(true):undefined}
}
function partyPulse(now){
 if(!net.host){
  if(now-match.lastPacket>(match.started?18000:32000))return onlineDrop(0);
  if(match.started&&!m.drop)net.send({k:'move',a:localPose()});
  return
 }
 if(!match.started){
  if(match.seats.some(r=>!r.left&&!r.ready)){
   if(now-match.loadedAt>26000)onlineConclude(true);
   return
  }
  match.started=true;match.pulsed=now;
  for(const r of match.seats)r.lastPacket=now
 }
 // The host's controls can be paused. The match clock and AI cannot.
 if(state==='pause'){
  const elapsed=clamp((now-match.pulsed)/1000,0,.2),parts=Math.ceil(elapsed*60);
  for(let i=0;i<parts&&match;i++)partyStep(elapsed/parts)
 }
 if(!match)return;
 match.pulsed=now;
 for(const r of match.seats){
  if(!r.left&&r!==match.me&&now-r.lastPacket>15000){net.disconnect(r.id);if(!match)return}
 }
 const cache=islandLoot(false);
 if(cache.items.length||cache.removed.length)net.broadcast(cache);
 net.broadcast(islandState('sync'))
}
function islandPose(a){
 return Array.isArray(a)&&a.length===14&&a.every(Number.isFinite)&&a[0]===0&&Math.abs(a[1])<=250&&
  a[2]>=0&&a[2]<12&&Math.abs(a[3])<=250&&Math.abs(a[4])<3.15&&Math.abs(a[5])<=1.7&&
  Number.isInteger(a[7])&&a[7]>=0&&a[7]<4&&a.every((x,i)=>i<6||i===7||x>=0&&x<=1)
}
function partyReceive(r,msg){
 if(!net.host){
  if(r.id!==0)return;
  if(msg.k==='wound'&&msg.to===match.me.id&&Number.isInteger(msg.from)&&match.fighters[msg.from]?.bot&&p.hp>0){
   const source=match.fighters[msg.from].unit;
   p.lastHurt=m.time;p.hurt=1;p.hitSide=-Math.sin(bearing(p,source)-p.yaw);
   m.damage.push({yaw:bearing(p,source),t:m.time});S.cue('hurt');return
  }
  if(msg.k==='sync'||msg.k==='end')readIsland(msg);
  else if(msg.k==='supply')receiveLoot(msg);
  else if(msg.k==='fx'&&match.started&&Number.isInteger(msg.id)&&msg.id>=0&&msg.id<match.seats.length)showNetworkShot(msg);
  return
 }
 if(msg.k==='ready'){r.ready=true;r.lastPacket=performance.now();return}
 if(!match.started||!r.ready||msg.k!=='move'&&msg.k!=='fire')return;
 const a=msg.a;
 if(!islandPose(a))return;
 r.lastPacket=performance.now();
 if(m.drop||r.unit.hp<=0||!(r.mask&1<<a[7]))return;
 const d=Math.hypot(a[1]-r.pose[1],a[3]-r.pose[3]);
 // A bounded travel allowance absorbs radio jitter without accumulating
 // distance while a player waits at the edge of a building.
 r.bank=Math.min(15,r.bank+Math.max(0,m.time-r.at)*11.6);r.at=m.time;
 if(d>r.bank||Math.abs(a[2]-r.pose[2])>3.6)return;
 r.bank-=d;r.pose=a;
 if(msg.k==='fire')resolveShot(r,msg.spread)
}
function readIsland(msg){
 const {list,t,zone:z}=msg;
 if(!Array.isArray(list)||list.length!==32||msg.humans!==match.seats.length||!Number.isInteger(t)||t<0||t>350000||t<(match.receivedAt||0)||
    !Array.isArray(z)||z.length!==10||!z.every(x=>Number.isFinite(x)&&Math.abs(x)<500)||!Number.isInteger(z[6])||!brStages[z[6]]||
    z[3]<0||z[3]>355||z[0]<0||z[9]>4.2||
    !list.every((q,i)=>Array.isArray(q)&&q.length===(i<msg.humans?15:4)&&islandPose(q[0])&&
       q.slice(1).every(v=>Number.isFinite(v)&&v>=0&&v<=65535)&&q[1]<=146&&q[2]<=51&&q[3]<=255&&(q[3]&63)<=32&&
       (i>=msg.humans||q[1]<=100&&q[4]<=100&&q[5]<=8.01&&q[6]<=31&&q[7]<=q[6]&&q[9]<=q[8]&&q[12]>0&&q[12]<=15)))return;
 match.lastPacket=performance.now();match.receivedAt=t;match.started=true;
 if(msg.cache)receiveLoot(msg.cache,true);
 if(m.drop){
  if(z[9]<0)tickDrop(m.drop.end-m.drop.t+.0001);
  else if(z[9]>m.drop.t){m.drop.t=z[9];tickDrop(0)}
 }
 const phase=m.phase,started=m.shrinking;
 m.time=match.elapsed=t/1000;
 [m.left,m.center.x,m.center.z,m.radius,m.nextCircle.x,m.nextCircle.z,m.phase,m.closesAt,m.phaseEnd]=z;
 m.shrinking=m.time>=m.closesAt;m.nextRadius=brStages[m.phase][0];
 if(phase!==m.phase)message('YENİ GÜVENLİ ALAN',1.5);
 else if(!started&&m.shrinking){message('ÇEMBER DARALIYOR',1.5);S.cue('tin')}
 drawBoundary();m.outside=m.radius<=0||dist(p,m.center)>m.radius;
 m.remaining=0;
 for(const r of match.fighters){
  const q=list[r.id],b=r.unit,flags=q[3],teleport=!r.initialized||!!msg.cache;
  if(!r.bot&&!r.place&&(flags&63)>1&&b!==p&&p.hp>0&&!teleport)message(r.name+'  •  '+(flags&63)+'. SIRADA ELENDİ',1.65);
  r.place=flags&63;r.left=!!(flags&64);r.pose=q[0];r.hp=q[1];
  if(r.hp>0)m.remaining++;
  if(r.hp<b.hp-.05){
   if(b===p){
    if(m.time-p.lastHurt>.17){p.hurt=m.outside?.29:1;S.cue('hurt')}
    p.lastHurt=m.time
   }else b.hit=1
  }
  b.hp=r.hp;b.shield=q[2]?m.time+q[2]/10:0;
  if(b!==p&&teleport){
   b.x=q[0][1];b.y=q[0][2];b.z=q[0][3];b.yaw=q[0][4];b.phase=q[0][9];b.checkSight=0;
   b.actor.root.position.set(b.x,b.y,b.z)
  }
  if(r.bot){
   if(!teleport&&!!(flags&128)!==r.shotBit){b.pitch=q[0][5];partyTracer(b)}
   r.shotBit=!!(flags&128)
  }else{
   if(b===p){
    if(q[11]>r.supplies){
     const gun=guns.find((g,i)=>(q[12]&1<<i)&&!(r.mask&1<<i));
     notice(gun?gun.name+'  •  SİLAH DEĞİŞTİR':q[13]>r.grants?'CEPHANE':q[4]>b.armor?'ZIRH':'SAĞLIK');
     S.cue('collect')
    }
    acceptKit(r,q[12],q[13]);
    if(q[5]>0&&!r.scanned){message('RADAR  •  KONUMUN AÇIK',2);S.cue('echo')}
   }
   b.armor=q[4];r.reveal=m.time+q[5];r.kills=q[6];r.heads=q[7];r.shots=q[8];r.hits=q[9];r.damage=q[10];
   r.supplies=q[11];r.mask=q[12];r.grants=q[13];r.scan=clamp(q[14]/254);r.scanned=q[14]===255;r.deaths=+(r.hp<=0)
  }
  r.initialized=true
 }
 partyStats();
 if(msg.k==='end')onlineConclude(!!msg.aborted)
}
function partyDrop(r){
 if(!net.host||r.id===0)return onlineConclude(true);
 if(r.unit.hp>0)royaleDefeat(r.unit);
 r.avatar.actor.root.visible=false;
 if(!match.seats.some(q=>q.id!==0&&!q.left))return onlineConclude(true);
 message(r.name+' AYRILDI')
}
function partyEnd(aborted){
 const {seats,me,region}=match;
 if(net.host){
  if(!aborted&&m.remaining===1){
   const winner=seats.find(r=>r.unit.hp>0);
   if(winner)winner.place=1
  }
  if(match.fighters)net.broadcast(islandState('end',aborted,true))
 }
 const won=!aborted&&me.place===1&&me.unit.hp>0;
 const rows=seats.map(r=>{
  const {id,name,operator,left,kills,hits,shots,heads,place}=r;
  const row={id,name,operator,left,kills,hits,shots,heads,place,team:0,deaths:+(r.unit.hp<=0),assists:0,count:0,held:0,damage:Math.round(r.damage)};
  row.score=personalScore(row);return row
 }).sort((a,b)=>(a.place||0)-(b.place||0)||a.id-b.id);
 state='result';cancelAnimationFrame(frameId);close();gyroStop();resetInput();document.exitPointerLock?.();
 S.ambient(false);if(!aborted)S.cue(won?'win':'lose');show('play',false);
 onlineLeave(net.host?1100:0);
 results(won,aborted?'MAÇ YARIDA KALDI':won?'VEYRA ZAFERİ':'VEYRA’DA ELENDİN',{rows,id:me.id,region,duration:m.time,aborted})
}
