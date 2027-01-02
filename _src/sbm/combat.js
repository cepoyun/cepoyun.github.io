// Shared navigation fields, cleared on each map switch.
const N=101,cell=.74,grid=new Uint8Array(N*N),queue=new Int16Array(N*N),routes=new Map();
const cellX=i=>(i%N-50)*cell,cellZ=i=>(Math.floor(i/N)-50)*cell;
let royaleNav;
function buildNav(){
 routes.clear();
 for(const b of map.blocks){b.x0=b.x-b.w/2;b.x1=b.x+b.w/2;b.z0=b.z-b.d/2;b.z1=b.z+b.d/2}
 royaleNav=map.limit&&m?.royale?buildRoyaleNav(map.limit):null;
 if(royaleNav)return;
 for(let i=0;i<grid.length;i++){
 let x=cellX(i),z=cellZ(i);
 grid[i]=+(Math.abs(x)>36.45||Math.abs(z)>36.45||map.blocks.some(b=>x>b.x0-.41&&x<b.x1+.41&&z>b.z0-.41&&z<b.z1+.41))
 }
}
function nodeAt(a){
 let root=clamp(Math.round(a.x/cell)+50,0,N-1)+N*clamp(Math.round(a.z/cell)+50,0,N-1);
 if(!grid[root])return root;let best=1e5,id=root;
 for(let r=1;r<=12;r++){
 for(let k=-r;k<=r;k++)for(let j=-r;j<=r;j++){
 let i=root+k*N+j;if(grid[i]!==0)continue;
 let d=(cellX(i)-a.x)**2+(cellZ(i)-a.z)**2;if(d<best){best=d;id=i}
 }
 if(best<1e5)return id
 }return id
}
function snap(pt){
 if(royaleNav)return royaleNav.snap(pt);
 const i=nodeAt(pt);return {x:cellX(i),z:cellZ(i)}
}
function route(goal){
 const end=nodeAt(goal);if(routes.has(end))return routes.get(end);
 let values;
 if(routes.size>14){const first=routes.keys().next().value;values=routes.get(first);routes.delete(first)}
 else values=new Int16Array(grid.length);
 values.fill(30000);values[end]=0;queue[0]=end;
 let head=0,tail=1;
 while(head<tail){
 const u=queue[head++],next=values[u]+1;
 for(let k=0;k<4;k++){
 const i=u+(k===0?1:k===1?-1:k===2?N:-N);
 if(grid[i]===0&&values[i]>next){values[i]=next;queue[tail++]=i}
 }}
 routes.set(end,values);return values
}
function steer(a,goal){
 if(royaleNav)return royaleNav.steer(a,goal);
 const f=route(goal),i=nodeAt(a);let next=i,score=1e5;
 if(f[i]===0)return bearing(a,goal);
 for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
 let j=i+z*N+x;if(grid[j]||grid[i+x]||grid[i+z*N])continue;
 const val=f[j]+.00007*((cellX(j)-goal.x)**2+(cellZ(j)-goal.z)**2);
 if(val<score){next=j;score=val}
 }
 return Math.atan2(cellX(next)-a.x,a.z-cellZ(next))
}
function move(a,dx,dz,r,floor=0){
 const edge=(royaleNav?map.limit:36.8)-r;
 let x=clamp(a.x+dx,-edge,edge),z=a.z;
 for(const b of royaleNav?royaleNav.local(x,z):map.blocks)if(b.h>floor&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)x=a.x<=b.x?b.x0-r:b.x1+r;
 z=clamp(z+dz,-edge,edge);
 for(const b of royaleNav?royaleNav.local(x,z):map.blocks)if(b.h>floor&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)z=a.z<=b.z?b.z0-r:b.z1+r;
 a.x=x;a.z=z
}
function wall(x,y,z,dx,dy,dz,limit){
 if(royaleNav)return royaleNav.ray(x,y,z,dx,dy,dz,limit);
 let max=dy<0?Math.min(limit,-y/dy):limit;
 const ix=1/(dx||1e-10),iz=1/(dz||1e-10);
 for(const b of map.blocks){
 const x0=(b.x0-x)*ix,x1=(b.x1-x)*ix,z0=(b.z0-z)*iz,z1=(b.z1-z)*iz;
 const near=Math.max(0,Math.min(x0,x1),Math.min(z0,z1)),far=Math.min(max,Math.max(x0,x1),Math.max(z0,z1));
 if(near>far)continue;
 if(y+dy*near<=b.h)max=near;
 else if(dy<0&&y+dy*far<=b.h)max=(b.h-y)/dy
 }
 return max
}
function sight(a,ay,b,by){return wall(a.x,ay,a.z,b.x-a.x,by-ay,b.z-a.z,1)>=.99999&&!blockedSmoke(a,b)}
function switchGun(id){
 if(m.royale&&!p.unlocked[id]){notice('ÖNCE SARI SANDIK BUL');return}
 if(p.vault||p.gun===id||p.swap>0)return;
 p.reload=0;p.swap=.44;p.pending=id;S.cue('swap')
}
function reload(){
 const id=p.gun;
 if(p.vault||p.reload||p.swap||p.ammo[id]>=guns[id].cap||!p.reserve[id])return;
 p.reload=guns[id].reload;S.cue('reload',id)
}
function assist(dt){
 let b0=null,score=2,auto=false;
 if((!prefs.assist&&!prefs.auto)||m.largeMap)return false;
 for(let b of bots){
 if(b.ally||b.hp<=0||b.shield>m.time)continue;
 const d=dist(p,b),a=wrap(bearing(p,b)-p.yaw),q=Math.atan2((b.y||0)+1.31-b.crouch*.42-p.eye,d)-p.pitch;
 if(Math.abs(a)>.108+.26/d||Math.abs(q)>.135+.5/d||!sight(p,p.eye,b,(b.y||0)+1.31-b.crouch*.42))continue;
 const s=Math.hypot(a,q*.72);if(s<score){b0={a,q,d};score=s}
 if(Math.abs(a-p.recoilSide)*d<.245&&Math.abs(q-p.lift)*d<.38&&d<([48,32,68,14][p.gun]))auto=true
 }
 if(b0&&prefs.assist&&(ads||firing||tapFire||prefs.auto&&touch)){
 const f=1-Math.exp(-dt*(ads?10:6));p.yaw+=b0.a*f;
 if(Math.abs(b0.q)*b0.d>.23)p.pitch+=b0.q*f*.79
 }
 return prefs.auto&&auto
}
function shoot(){
 const id=p.gun,g=guns[id],pump=id===3;
 if(!p.ammo[id]){reload();if(!p.reload){S.cue('empty');p.shootIn=.36;notice('MERMİ BİTTİ  •  SİLAH DEĞİŞTİR')}return}
 p.ammo[id]--;m.shots++;p.lastShot=m.time;p.shootIn=g.delay+Math.min(0,p.shootIn);p.shield=0;
 arms.flash();S.shot(id);
 if(m.third&&prefs.quality&&!renderer.cpu){
  fx.discharge(hero.muzzle,p.yaw,id)
 }
 const count=pump?9:1,spread=g.spread*(pump?mix(1,.73,p.aim):mix(1,.095,p.aim)*(1+p.speed*.09+p.kick*.8));
 let scored=false;
 if(m.online)onlineShoot(spread);
 else for(let i=0;i<count;i++){
 const d=spread*Math.sqrt(Math.random()),a=rand(0,tau),yaw=p.yaw+p.recoilSide+d*Math.sin(a),pitch=p.pitch+p.lift+d*Math.cos(a);
 const dx=Math.sin(yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=-Math.cos(yaw)*Math.cos(pitch);
 let distance=wall(p.x,p.eye,p.z,dx,dy,dz,105),target=null,head=false;
 for(const b of bots){
 if(b.hp<=0||b.ally||b.shield>m.time)continue;
 const x=b.x-p.x,z=b.z-p.z,t=(x*dx+z*dz)/Math.max(.001,1-dy*dy);
 if(t<.02||t-.18>distance)continue;
 const height=p.eye+t*dy,top=1.86-b.crouch*.44,high=height>top-.35,r=high?.225:height<.72?.265:.34;
 if(height<0||height>top||(x-dx*t)**2+(z-dz*t)**2>r*r)continue;
 distance=t;target=b;head=high
 }
 if(!pump||i%3===0)fx.shot(m.third?hero.muzzle.getWorldPosition(new V()):new V(p.x+.14*Math.cos(yaw),p.eye-.13,p.z+.14*Math.sin(yaw)),new V(p.x+dx*distance,p.eye+dy*distance,p.z+dz*distance),!!target,!m.third);
 if(!target){
  if(i===0&&distance<30)S.impact(m.royale?5:prefs.region,distance);
  continue
 }
 const b=target;b.hit=1;b.hitSide=Math.sin(yaw-b.yaw);b.hitByPlayer=m.time;b.alert=true;b.search={x:p.x,z:p.z};b.alertTill=m.time+4;
 const before=b.hp;
 b.hp-=g.damage*(head?1.82:1)*clamp(1-Math.max(0,distance-g.fall)*(pump?.052:.011),pump?.21:.62,1);
 m.dealt+=before-Math.max(0,b.hp);
 if(!scored){m.hits++;scored=true;p.hit=1;S.cue(head?'head':'hit')}
 if(head)p.head=1;
 if(b.hp<=0){
 m.kills++;p.kill=1;if(head)m.heads++;S.cue('kill');
 notice((head?'TAM İSABET':'ELEME')+'   +'+(head?50:40)+' TP',1);
 if(m.royale)royaleDefeat(b);
 else if(m.solo){p.hp=Math.min(100,p.hp+12);p.reserve[id]=Math.min(g.cap*4,p.reserve[id]+g.cap)}
 }
 }
 // A planted shoulder contains the climb. A jump or the last running
 // stride leaves a larger recovery arc. Keep shot timing and damage intact.
 const support=p.ground?1+.115*p.run+.095*p.sprint-.06*p.duck:1.22;
 const impulse=g.kick*mix(1,.71,p.aim)*support;
 p.kick=1;p.lift+=impulse;p.recoilSide+=rand(-.38,.38)*impulse;
 if(!p.ammo[id])p.needReload=m.time+Math.min(.45,g.delay+.1)
}
function weaponTick(dt){
 p.kick*=Math.exp(-dt*12);const settle=p.gun===1?10.9:p.gun===2?6.4:p.gun===3?6.9:8.35;
 p.lift*=Math.exp(-dt*settle);p.recoilSide*=Math.exp(-dt*(2+settle));
 for(const k of ['hit','head','hurt','kill'])p[k]=Math.max(0,p[k]-dt*(k==='kill'?2.6:k==='hurt'?2.15:4.1));
 if(m.damage.length&&m.time-m.damage[0].t>1.1)m.damage.shift();
 const sightRate=p.gun===1?18.1:p.gun===2?10.9:p.gun===3?13.4:15;
 p.aim=smooth(p.aim,ads&&!p.vault&&!p.slide&&!p.reload&&!p.swap?1:0,ads?sightRate:17.5,dt);
 p.shootIn=p.shootIn>0?p.shootIn-dt:0;
 if(p.swap){
 p.swap=Math.max(0,p.swap-dt);if(p.swap<.22&&p.gun!==p.pending){p.gun=p.pending;arms.setWeapon(p.gun);p.needReload=0}
 }else if(p.reload){
 p.reload=Math.max(0,p.reload-dt);
 if(!p.reload){const i=p.gun,n=Math.min(guns[i].cap-p.ammo[i],p.reserve[i]);p.ammo[i]+=n;p.reserve[i]-=n}
 }else if(p.needReload&&m.time>=p.needReload){p.needReload=0;reload()}
 if(p.vault){tapFire=false;return}
 const auto=assist(dt);
 if(!p.swap&&!p.reload&&p.shootIn<=0&&(firing||tapFire||auto))shoot();
 tapFire=false
}
// Choose the seven other operators once. A respawn reuses the same slot.
function teamLineup(playerId){
 const used=new Set([playerId]);
 function pick(pool,n){
  const chosen=[];
  for(const a of pool){
   if(used.has(a.person))continue;
   used.add(a.person);chosen.push(a);
   if(chosen.length===n)break
  }
  return chosen
 }
 return {blue:pick(friends,3),red:pick(actors,4)}
}
function spawn(i,ally=false,alert=false,slot=-1){
 let actor;
 if(m.online&&m.royale)actor=actors[i];
 else if(m.team)actor=(ally?m.lineup.blue:m.lineup.red)[slot];
 else{
  const free=actors.filter(x=>!bots.some(b=>b.actor===x));
  actor=free.find(x=>x.person!==prefs.operator&&!bots.some(b=>b.actor.person===x.person))||free.find(x=>x.person!==prefs.operator)||free[0]
 }
 if(!actor)return null;
 const home=snap(map.spawns[i]),b={...home,actor,site:i,slot,ally,home,yaw:bearing(home,p),pitch:0,hp:100,hit:0,fire:0,crouch:0,seen:false,alert,alertTill:0,hitByPlayer:-9,shield:0,detect:0,next:rand(.5,1.75),lastShot:-9,ammo:rand(13,22)|0,reload:0,walk:0,strafe:0,turn:rand(0,tau),burst:4,anim:0,down:0,cycle:(i*.38)%1,vx:0,vz:0};
 if(m.royale){
  b.yaw=bearing(home,m.center||{x:0,z:0})+rand(-1.32,1.32);
  b.detect=rand(.25,.6);b.scavenge=rand(.1,.8);b.lag=i%5*.013;
  b.next=rand(1.15,2.4);b.caution=rand(.4,1)
 }
 bots.push(b);actor.root.visible=!m.royale;actor.root.position.set(b.x,0,b.z);actor.root.rotation.y=pi-b.yaw;
 if(!m.royale)actor.update(0,{time:m.time});return b
}
function targetHeight(t){return t===p?p.eye-.22:t===echo?t.y+1.25:(t.y||0)+1.32-t.crouch*.43}
function chooseTarget(b){
 let pick=null,cost=1e5;
 const signal=m.royale&&m.revealUntil>m.time&&dist(b,p)<45;
 if(signal&&!b.focus&&dist(b,m.center)<m.radius-4){
  b.search={x:p.x,z:p.z};b.alert=true;b.alertTill=m.revealUntil
 }
 // A quiet landing should reward concealment. Long-range attention only
 // follows loud gunfire or a hit, and still requires an open sight line.
 const range=m.royale?mix(18,27,clamp(1-m.radius/65)):42;
 for(const t of [p,...bots]){
 if(t===b||t.hp<=0||(!m.solo&&t.ally===b.ally))continue;
 if(m.royale&&(t.shield>m.time||Math.abs(t.x-b.x)>47||Math.abs(t.z-b.z)>47))continue;
 const d=dist(b,t),loud=m.time-t.lastShot<.56&&d<29;
 if(m.ops&&t===p&&(loud||d<12)){b.search={x:p.x,z:p.z};b.alertTill=m.time+3;b.alert=true}
 const reach=m.royale?((t===p||t.human)&&(signal||m.time-b.hitByPlayer<3)?47:loud||t===b.focus?35:range):(m.ops&&!b.alert?20:42);
 if(d>reach||(!loud&&d>9&&Math.abs(wrap(bearing(b,t)-b.yaw))>1.62&&!b.alert))continue;
 const q=d*(b.focus===t?.73:1)*((t===p||t.human)&&m.solo?1.07:1);
 if(q>=cost||!sight(b,1.49-.4*b.crouch,t,targetHeight(t)))continue;
 cost=q;pick=t
 }
 if(!b.ally&&echo&&dist(b,echo)<34&&sight(b,1.45,echo,echo.y+1.25))pick=echo;
 if(pick!==b.focus&&pick)b.next=Math.max(b.next,m.time+rand(.19,.36)+(pick===p||pick.human?[.52,.32,.12][prefs.diff]:.08));
 b.focus=pick;if(pick){b.search={x:pick.x,z:pick.z};b.alertTill=m.time+3;b.alert=true}
 b.detect=m.time+(m.royale&&!pick?rand(.32,.52):rand(.12,.22))
}
function botShoot(b,t){
 const d=dist(b,t),q=dist(b,p),friendly=b.ally,isMe=t===p,fake=t===echo;
 const accuracy=(isMe||t.human)?[.26,.41,.57][prefs.diff]:friendly?.44:m.royale?.22:.43;
 const miss=Math.random()>accuracy*clamp(1.17-d/58,.28,1)*((isMe?p:t.human?t:null)?.slide?.54:1);
 const hit=!fake&&!miss&&!(t.shield>m.time);
 b.fire=1;b.lastShot=m.time;b.next=m.time+rand(.14,.21);b.ammo--;
 if(--b.burst<=0){b.burst=rand(3,6)|0;b.next+=m.royale?rand(.6,1.1):rand(.36,.72)}
 if(b.ammo<=0){b.reload=1.77;b.ammo=18}
 if(m.online)return partyBotFire(b,t,hit);
 const pan=Math.sin(bearing(p,b)-p.yaw);
 if(!m.royale||q<63)S.shot(b.site%2,(b.seen?.5:.22)/(1+q*.073),pan);
 if(!m.royale||isMe||q<24||q<75&&b.actor.root.visible){
 const from=new V(b.x+.43*Math.sin(b.yaw),1.38-b.crouch*.39,b.z-.43*Math.cos(b.yaw));
 if(b.actor.root.visible||!m.royale)b.actor.muzzle.getWorldPosition(from);
 if(b.seen&&q<11&&prefs.quality&&!renderer.cpu&&(!m.royale||b.actor.root.visible))
  fx.discharge(b.actor.muzzle,b.yaw,b.site%2);
 const end=new V(t.x,targetHeight(t),t.z);
 if(miss){end.x+=rand(-1.4,1.4);end.y+=rand(-.86,1.05);end.z+=rand(-1,1)}
 if(miss){
  const v=end.clone().sub(from),l=v.length();v.normalize();
  const reach=wall(from.x,from.y,from.z,v.x,v.y,v.z,Math.min(94,l+52));
  end.copy(from).addScaledVector(v,reach);
  if(isMe&&reach>l-.8&&m.time>(m.passAt||0)){S.pass(pan);m.passAt=m.time+.22;p.shock+=pan*.006}
 }
 fx.shot(from,end,hit,false);
 }
 if(!hit)return;
 if(isMe){
  let damage=rand(.8,1.16)*[6.5,9.8,14][prefs.diff];
  if(m.royale&&p.armor>0){const absorbed=Math.min(p.armor,damage*.55);p.armor-=absorbed;damage-=absorbed}
  p.hitSide=-pan;p.hp-=damage;p.lastHurt=m.time;p.hurt=1;p.shock=clamp(p.shock+pan*.025,-.045,.045);m.damage.push({yaw:bearing(p,b),t:m.time});S.cue('hurt')
 }else{
  t.hit=1;t.hitSide=Math.sin(b.yaw-t.yaw);t.hp-=m.royale?rand(10,16):rand(15,23);t.alert=true;
  if(m.royale){t.alertTill=m.time+3;t.search={x:b.x,z:b.z}}
  if(t.hp<=0){
   m.duels++;if(m.royale)royaleDefeat(t);
   if(m.team&&!t.ally&&t.hitByPlayer>m.time-4){notice('ASİST   +20 TP');m.assists++}
  }
 }
}
function chooseCover(b,t){
 let best=99,at=null;
 for(let q of map.blocks){
 if(q.h<1.22||Math.abs(b.x-q.x)>7+q.w/2||Math.abs(b.z-q.z)>7+q.d/2)continue;
 const dx=q.x-t.x,dz=q.z-t.z;
 for(let axis of [0,1]){
 const x=axis?clamp(b.x,q.x0,q.x1):q.x+Math.sign(dx)*(q.w/2+.72);
 const z=axis?q.z+Math.sign(dz)*(q.d/2+.72):clamp(b.z,q.z0,q.z1);
 const v=snap({x,z}),d=dist(b,v);
 if(d>6||d<.65||d>=best||m.solo&&dist(v,m.center)>m.radius-3)continue;
 if(wall(t.x,targetHeight(t),t.z,v.x-t.x,1.32-targetHeight(t),v.z-t.z,1)<.98){best=d;at=v}
 }}
 return at
}
function botTick(frame){
 if(m.royale)royaleNav.plan();
 for(let i=bots.length-1;i>=0;i--){
 const b=bots[i],a=b.actor;
 if(b.human)continue;
 let dt=frame;
 if(b.hp<=0){
 b.down+=dt;
 if(b.down<=1.25&&(!m.royale||a.root.visible))a.update(dt,{time:m.time,hitSide:b.hitSide,death:clamp(b.down/.89),crouch:b.crouch});
 if(b.down>1.24)a.root.position.y=-clamp((b.down-1.24)*1.5)*.81;
 if(b.down>2.05)a.root.visible=false;
 if(m.team&&b.down>4){bots.splice(i,1);spawnTeam(b.ally,b.slot)}
 else if(!m.team&&b.down>2.05)bots.splice(i,1);
 continue
 }
 const dp=dist(p,b),time=m.time;
 if(m.royale){
  // Stagger distant simulation. Re-enter at full cadence before nearby
  // combat and never postpone damage, storm ticks, or death processing.
  const cadence=m.online&&match.seats.some(r=>r.unit.hp>0&&dist(r.unit,b)<32)?0:dp>70?.08:dp>41?.048:dp>24&&!a.root.visible?.032:0;
  b.lag+=dt;
  if(b.lag<cadence)continue;
  dt=Math.min(.096,b.lag);b.lag=0;
  if(b.alertTill<=time)b.alert=false;
  if(b.scavenge<=time)royaleScavenge(b)
 }
 b.hit=Math.max(0,b.hit-dt*4);b.fire=Math.max(0,b.fire-dt*9);b.reload=Math.max(0,b.reload-dt);
 if(b.detect<=time||b.focus?.hp<=0||b.focus&&b.focus!==p&&!b.focus.actor&&b.focus!==echo)chooseTarget(b);
 let t=b.focus;
 if(t&&t.hp<=0)t=null;
 let goal=m.team?flag:m.solo?m.center:b.alertTill>time&&b.search?b.search:b.home;
 const cutOff=m.royale&&m.nextRadius>30&&dist(b,m.nextCircle)-m.nextRadius>3.6*(m.phaseEnd-time)-6;
 const inStorm=cutOff||m.solo&&dist(b,m.center)>m.radius-(m.royale?Math.min(m.radius*.27,6.5):3);
 if(m.royale)goal=royaleGoal(b,inStorm);
 else if(m.solo&&!inStorm&&m.radius>10&&!t){
 if(!b.sector||b.changeAt<time||dist(b.sector,m.center)>m.radius-3){
 const turn=b.site*2.4+time*.064,range=Math.min(24,m.radius*.62)*(.67+(b.site%4)*.11);
 b.sector=snap({x:m.center.x+Math.cos(turn)*range,z:m.center.z+Math.sin(turn)*range});b.changeAt=time+7+b.site%6
 }
 goal=b.sector
 }
 if(t&&time>=(b.coverAt||0)&&!inStorm&&(b.reload>1.25||b.hit>.65&&b.hp<(m.royale?96:55))){
 b.cover=chooseCover(b,t);b.coverUntil=time+(m.royale?3.4:1.65);b.coverAt=time+6.5
 }
 const retreat=!inStorm&&b.cover&&time<b.coverUntil;
 let speed=0,angle=b.yaw;
 if(retreat){angle=steer(b,b.cover);speed=dist(b,b.cover)>.54?4.35:0}
 else if(m.team&&dist(b,goal)>2.25||inStorm||!t&&dist(b,goal)>(m.royale?.85:m.solo?4:1.45)){
 angle=steer(b,goal);speed=(m.team?3.66:inStorm?4.64:2.78)*(t&&!inStorm?.76:1);
 if(m.royale){
  const d=dist(b,goal);
  speed=Math.min(inStorm?5.6:goal===b.loot?3.6:3.4-b.caution,Math.max(0,d-.12)*4.6)
 }
 }else if(t){
 angle=bearing(b,t)+Math.sign(Math.sin(time*1.7+b.turn))*1.57;speed=m.team?.64:1.35
 }else if(!m.team){angle=b.yaw+.28*dt}
 // Short evasive slide on a clear line to cover. Retain the collision sweep.
 if((retreat||inStorm)&&speed>4&&time>(b.skidReady||0)&&dist(b,retreat?b.cover:goal)>2.3&&
    wall(b.x,.64,b.z,Math.sin(angle),0,-Math.cos(angle),3)>2.28){
  b.slideAt=time;b.skidReady=time+6.5;b.slideDir=angle
 }
 const skid=b.slideAt?clamp((time-b.slideAt)/.48):1;
 b.slide=Math.sin(skid*pi);
 if(skid<1){angle+=wrap(b.slideDir-angle)*(1-skid);speed=6.5-3.85*skid}
 let vx=Math.sin(angle)*speed,vz=-Math.cos(angle)*speed;
 for(let o of bots)if(o!==b&&o.hp>0){
 if(m.royale&&(Math.abs(b.x-o.x)>1.08||Math.abs(b.z-o.z)>1.08))continue;
 const d=dist(b,o);if(d<1.08){const k=(1.08-d)*4/Math.max(.01,d);vx+=(b.x-o.x)*k;vz+=(b.z-o.z)*k}
 }
 if(dp<.94&&p.hp>0){vx+=(b.x-p.x)*3;vz+=(b.z-p.z)*3}
 // Preserve a little momentum through changes in target and cover.
 const brake=vx*b.vx+vz*b.vz<=0||vx*vx+vz*vz<b.vx*b.vx+b.vz*b.vz;
 const response=1-Math.exp(-dt*(skid<1?27:brake?24:14));
 vx=b.vx+(vx-b.vx)*response;vz=b.vz+(vz-b.vz)*response;
 if(vx*vx+vz*vz<.0016)vx=vz=0;
 let x=b.x,z=b.z;move(b,vx*dt,vz*dt,.32);b.vx=vx=(b.x-x)/dt;b.vz=vz=(b.z-z)/dt;
 const dir=t?bearing(b,t):angle;
 b.yaw+=wrap(dir-b.yaw)*clamp(dt*(t?12:8));
 b.pitch=smooth(b.pitch,t?Math.atan2(targetHeight(t)-1.43,dist(b,t)):0,9,dt);
 b.low=smooth(b.low||0,b.reload||speed<1.5&&Math.sin(time*1.6+b.turn)>.63?1:0,9,dt);
 b.crouch=mix(b.low,1.44,b.slide);
 const across=Math.cos(b.yaw)*vx+Math.sin(b.yaw)*vz,along=Math.sin(b.yaw)*vx-Math.cos(b.yaw)*vz;
 const travelled=Math.hypot(vx,vz);
 if(travelled>.03&&b.slide<.2)b.cycle=(b.cycle+dt*travelled/strideMeters(travelled,across/travelled,b.low))%1;
 b.lean=smooth(b.lean||0,clamp(across*.32,-1,1),11,dt);
 if(t&&!b.reload&&time>b.next&&Math.abs(wrap(dir-b.yaw))<.17&&sight(b,1.42-.41*b.crouch,t,targetHeight(t)))botShoot(b,t);
 if(m.royale){
  const visible=royaleVisible(b,dp);
  if(!visible){a.root.visible=false;continue}
  if(!a.root.visible){a.root.visible=true;b.anim=.09}
 }else if(time>=(b.checkSight||0)){b.seen=sight(p,p.eye,b,1.46-b.crouch*.41);b.checkSight=time+(dp<12?.05:.098)}
 a.root.position.set(b.x,0,b.z);a.root.rotation.y=pi-b.yaw;b.anim+=dt;
 const ahead=(b.x-p.x)*Math.sin(p.yaw)-(b.z-p.z)*Math.cos(p.yaw);
 const skip=ahead< -1||!b.seen&&!echo&&!b.scanned;
 if(b.anim>=(m.royale&&dp>43?.068:skip?.082:dp>26?.038:dp>15?.026:.0155)||b.fire>.6||!!echo!==!!b.scanned){
 a.update(b.anim,{time,gun:m.online?b.gun:undefined,focus:!!t,walk:along,strafe:across,pin:dp<17,gait:b.cycle,hitSide:b.hitSide,pitch:b.pitch,fire:b.fire,hit:b.hit,death:0,crouch:b.low,lean:b.lean,slide:b.slide,echo:!!echo&&!b.ally,reload:b.reload?1-b.reload/1.77:0});b.anim=0;b.scanned=!!echo
 }
 }
}

// The island is static. A coarse grid supports exact ray casts and collision,
// while the navigation grid only covers ground reachable on foot.
function buildRoyaleNav(limit){
 const width=8,n=Math.ceil(2*limit/width),bins=Array.from({length:n*n},()=>[]);
 const bin=v=>clamp(Math.floor((v+limit)/width),0,n-1);
 const local=(x,z)=>bins[bin(x)+n*bin(z)];
 const step=.625,mid=Math.ceil(limit/step),size=2*mid+1,count=size*size;
 const gx=i=>(i%size-mid)*step,gz=i=>(Math.floor(i/size)-mid)*step;
 const open=new Uint8Array(count),work=new Int32Array(count);
 for(let i=0;i<count;i++)open[i]=+(Math.max(Math.abs(gx(i)),Math.abs(gz(i)))<limit-.4);
 for(const b of map.blocks){
  // Pad bin membership by more than an operator radius. A movement axis
  // needs one bucket even if the centre is right against a bucket edge.
  for(let z=bin(b.z0-.55);z<=bin(b.z1+.55);z++)
   for(let x=bin(b.x0-.55);x<=bin(b.x1+.55);x++)bins[x+n*z].push(b);
  const left=Math.max(0,mid+Math.ceil((b.x0-.425)/step)),right=Math.min(size-1,mid+Math.floor((b.x1+.425)/step));
  const top=Math.max(0,mid+Math.ceil((b.z0-.425)/step)),bottom=Math.min(size-1,mid+Math.floor((b.z1+.425)/step));
  if(left<=right)for(let z=top;z<=bottom;z++)open.fill(0,z*size+left,z*size+right+1)
 }
 // Keep just the largest component, excluding sealed courtyards and tiny
 // gaps. Reuse this flood queue as the route planner's heap below.
 const edges=[1,-1,size,-size,size+1,size-1,-size+1,-size-1];
 let head=0,tail=0,base=0,total=0;
 for(let i=0;i<count;i++)if(open[i]){
  const first=tail;
  work[tail++]=i;open[i]=0;
  while(head<tail){
   const u=work[head++];
   for(let j=0;j<4;j++){const v=u+edges[j];if(open[v]){open[v]=0;work[tail++]=v}}
  }
  if(tail-first>total){total=tail-first;base=first}
 }
 if(!total)throw Error('No traversable ground');
 for(let j=base;j<base+total;j++)open[work[j]]=1;
 function nearest(a){
  const x=clamp(a.x,-limit,limit),z=clamp(a.z,-limit,limit);
  const i=Math.round(x/step)+mid,k=Math.round(z/step)+mid,root=i+k*size;
  if(open[root])return root;
  let best=Infinity,index=-1;
  for(let r=1;r<size&&best>((r-.5)*step)**2;r++){
   for(let row=Math.max(0,k-r);row<=Math.min(size-1,k+r);row++){
    const border=Math.abs(row-k)===r;
    for(let col=i-r;col<=i+r;col+=border?1:r*2){
     const id=row*size+col;
     if(col<0||col>=size||!open[id])continue;
     const score=(gx(id)-x)**2+(gz(id)-z)**2;
     if(score<best){best=score;index=id}
    }
   }
  }
  return index
 }
 const anchor=i=>({x:gx(i),z:gz(i)});
 // Traverse only buckets on the ray. The first and last bins extend out
 // past the edge for scenery beyond the playable boundary.
 function ray(x,y,z,dx,dy,dz,reach,pad=0){
  let max=dy<0?Math.min(reach,-y/dy):reach;
  const ix=1/(dx||1e-10),iz=1/(dz||1e-10);
  let col=bin(x),row=bin(z);
  const cx=dx>0?1:-1,cz=dz>0?1:-1;
  let tx=dx?((col+(dx>0))*width-limit-x)*ix:Infinity;
  let tz=dz?((row+(dz>0))*width-limit-z)*iz:Infinity;
  for(;;){
   const list=bins[row*n+col];
   for(let j=0;j<list.length;j++){
    const b=list[j],x0=(b.x0-pad-x)*ix,x1=(b.x1+pad-x)*ix,z0=(b.z0-pad-z)*iz,z1=(b.z1+pad-z)*iz;
    const near=Math.max(0,Math.min(x0,x1),Math.min(z0,z1)),far=Math.min(max,Math.max(x0,x1),Math.max(z0,z1));
    if(near>far)continue;
    if(y+dy*near<=b.h)max=near;
    else if(dy<0&&y+dy*far<=b.h)max=(b.h-y)/dy
   }
   if(Math.min(tx,tz)>=max)return max;
   if(tx<tz){
    if(col+cx<0||col+cx>=n)tx=Infinity;
    else{col+=cx;tx+=width*Math.abs(ix)}
   }else{
    if(row+cz<0||row+cz>=n)tz=Infinity;
    else{row+=cz;tz+=width*Math.abs(iz)}
   }
  }
 }
 // Shared, time-sliced A*. Epoch stamps avoid clearing the grid for each
 // route. Only one search owns the heap, even on a wave of circle changes.
 const prevStep=new Uint8Array(count),epoch=new Int16Array(count),slot=new Int32Array(count),
   cost=new Int32Array(count),rank=new Int32Array(count),pending=[];
 let ticket=0,length=0,job=null;
 function push(id,score){
  let child=epoch[id]===ticket?slot[id]:++length;
  epoch[id]=ticket;rank[id]=score;
  while(child>1){
   const parent=child>>1,up=work[parent];if(rank[up]<=score)break;
   work[child]=up;slot[up]=child;child=parent
  }
  work[child]=id;slot[id]=child
 }
 function pop(){
  const id=work[1],last=work[length--];epoch[id]=-ticket;
  let parent=1;
  while(parent*2<=length){
   let child=parent*2;
   if(child<length&&rank[work[child+1]]<rank[work[child]])child++;
   const down=work[child];if(rank[down]>=rank[last])break;
   work[parent]=down;slot[down]=parent;parent=child
  }
  work[parent]=last;slot[last]=parent;return id
 }
 function plan(){
  for(let budget=1100;budget>0;budget--){
   if(!job){
    const a=pending.shift();if(!a)break;
    a.waiting=false;
    if(a.hp<=0||!a.dest)continue;
    const end=a.dest,start=nearest(a);
    job={a,end,start,x:end%size,z:Math.floor(end/size)};
    if(++ticket>32766){epoch.fill(0);ticket=1}
    length=0;cost[start]=0;push(start,0)
   }
   const {a,start,end,x,z}=job;
   if(a.hp<=0||a.dest!==end){job=null;continue}
   const u=pop();
   if(u===end){
    const path=[];
    for(let v=end;v!==start;v-=edges[prevStep[v]])path.push(v);
    path.push(start);a.path=path;a.steerAt=0;job=null;continue
   }
   for(let j=0;j<8;j++){
    const v=u+edges[j];
    if(!open[v]||epoch[v]===-ticket)continue;
    if(j>3&&(!open[u+edges[j%2]]||!open[u+edges[j<6?2:3]]))continue;
    const g=cost[u]+(j<4?100:141);
    if(epoch[v]===ticket&&cost[v]<=g)continue;
    const dx=Math.abs(v%size-x),dz=Math.abs(Math.floor(v/size)-z);
    cost[v]=g;prevStep[v]=j;
    push(v,g+112*Math.max(dx,dz)+46*Math.min(dx,dz))
   }
   if(!length){a.dest=0;job=null}
  }
 }
 const clear=(a,x,z)=>ray(a.x,.01,a.z,x-a.x,0,z-a.z,1,.3199)>=1;
 function follow(a,goal){
  if(a.goal===goal&&m.time<a.steerAt)return a.course;
  a.goal=goal;a.steerAt=m.time+.088;
  const end=nearest(goal);
  if(a.dest!==end){a.path=null;a.dest=end}
  // A straight line avoids both a search and grid-shaped movement.
  if(clear(a,gx(end),gz(end))){
   a.path=null;a.dest=0;return a.course=bearing(a,goal)
  }
  if(a.path){
   const path=a.path,last=path.length-1;
   for(let j=Math.max(0,last-20);j<=last;j++){
    const v=path[j],x=gx(v),z=gz(v);
    if(!clear(a,x,z))continue;
    path.length=j+1;
    if(j===last&&(x-a.x)**2+(z-a.z)**2<.05)break;
    return a.course=Math.atan2(x-a.x,a.z-z)
   }
   a.path=null
  }
  if(!a.waiting&&job?.a!==a){pending.push(a);a.waiting=true}
  return a.course=bearing(a,goal)
 }
 return {snap:pt=>anchor(nearest(pt)),ray,local,plan,steer:follow}
}

// Look for supplies locally, with visual confirmation before taking a case.
// Loot and final-circle goals always go through the same navigation as cover.
function royaleScavenge(b){
 b.scavenge=m.time+rand(.39,.68);
 b.loot=null;
 let score=24;
 for(const item of nearbyLoot(b)){
  if(!item.active||Math.abs(item.x-b.x)>25||Math.abs(item.z-b.z)>25)continue;
  const d=dist(item,b);
  const maxHp=item.kind==='armor'?145:item.kind==='med'?100:0;
  if(maxHp?b.hp>=maxHp:b.ammo>=24)continue;
  if(d<1.8&&wall(b.x,.48,b.z,item.x-b.x,0,item.z-b.z,1)>=1&&takeRoyaleLoot(item,b)){
   b.restUntil=m.time+rand(5,11)*b.caution;return
  }
  if(b.restUntil>m.time||d>24||dist(item,m.center)>m.radius-4)continue;
  if(item.kind==='med'&&b.hp>=95)continue;
  const q=d*(item.kind==='ammo'?1.35:item.kind==='med'&&b.hp<68?.56:1);
  if(q>=score||wall(b.x,1.42,b.z,item.x-b.x,-.85,item.z-b.z,1)<1)continue;
  b.loot=item;score=q
 }
}
function royaleGoal(b,urgent){
 const center=m.nextCircle||m.center,r=m.nextRadius??m.radius;
 const safe=Math.min(m.radius*.7,4.5),now=m.time;
 if(urgent||m.radius<6){
  // Spread the entries around the rim rather than filing into the centre.
  if(!b.escape||b.escapeAt<now||dist(b.escape,m.center)>m.radius-safe){
   const theta=bearing(center,b)+Math.cos(b.turn)*.32;
   const spread=r*mix(.37,.79,b.caution);
   b.escape=snap({x:center.x+Math.sin(theta)*spread,z:center.z-Math.cos(theta)*spread});
   if(dist(b.escape,m.center)>m.radius-safe)b.escape=snap(center);
   b.escapeAt=now+3
  }
  return b.escape
 }
 if(b.search&&now<b.alertTill&&dist(b.search,m.center)<m.radius-safe)return b.search;
 if(b.loot?.active&&dist(b.loot,m.center)<m.radius-safe)return b.loot;
 if(!b.sector||b.changeAt<=now||dist(b.sector,m.center)>m.radius-safe){
  // Early on, patrol a local district. As the ring closes, turn towards
  // the next circle before the storm overtakes the route.
  const incoming=dist(b,center)>r-3;
  const theta=incoming?bearing(b,center)+rand(-.68,.68):rand(0,tau);
  const range=incoming?Math.min(dist(b,center),rand(27,48)):rand(11,29);
  let sector=snap({x:b.x+Math.sin(theta)*range,z:b.z-Math.cos(theta)*range});
  if(dist(sector,m.center)>m.radius-safe){
   const arc=bearing(center,b)+rand(-.5,.5);
   sector=snap({x:center.x+Math.sin(arc)*r*.61,z:center.z-Math.cos(arc)*r*.61});
   if(dist(sector,m.center)>m.radius-safe)sector=snap(m.center)
  }
  b.sector=sector;
  b.changeAt=now+(incoming?rand(7,12):rand(11,19)*b.caution+3)
 }
 return b.sector
}
function royaleVisible(b,d){
 // Allow room for a shoulder camera and a rapid turn on a wide phone.
 const ahead=(b.x-p.x)*Math.sin(p.yaw)-(b.z-p.z)*Math.cos(p.yaw);
 if(d>121||ahead<d*.23-4){b.seen=false;b.checkSight=0;return false}
 if(m.time>=(b.checkSight||0)){
  b.checkSight=m.time+(d<14?.043:d<40?.083:.135);
  b.seen=sight(p,p.eye,b,(b.y||0)+1.46-b.crouch*.41);
  // A low barricade can conceal the torso but leave a head exposed.
  b.exposed=b.seen||wall(p.x,p.eye,p.z,b.x-p.x,(b.y||0)+1.87-b.crouch*.41-p.eye,b.z-p.z,1)>=1
 }
 return d<14||b.exposed||!!echo
}
