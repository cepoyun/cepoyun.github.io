const canvas=$('hud'),h=canvas.getContext('2d'),field=$('view');
let renderer,world,camera,viewScene,viewCam,arms,map,evac,actors,friends,ghost,fx,zones,flag,storm,ready=false,region=-1;
let m,p,bots,echo,smoke,frameId=0,lastFrame=0,dyn=1,dp=1;
function resize(reset=false){
 layout();dp=Math.min(2,devicePixelRatio||1,Math.sqrt(2500000/(W*H)));
 if(canvas.width!==Math.round(W*dp)||canvas.height!==Math.round(H*dp)){
 canvas.width=Math.round(W*dp);canvas.height=Math.round(H*dp);h.setTransform(dp,0,0,dp,0,0)
 }
 if(!renderer)return;
 if(reset){
  if(m?.royale){m.detailTier=prefs.quality;m.recoverDetail=0}
  dyn=1;map?.shadowQuality?.(prefs.quality);const type=prefs.quality===0?T.BasicShadowMap:T.PCFSoftShadowMap;
  if(renderer.shadowMap.type!==type){
   renderer.shadowMap.type=type;renderer.shadowMap.needsUpdate=true;
   world?.traverse(o=>{if(o.receiveShadow&&o.material)o.material.needsUpdate=true})
  }
 }
 const ratio=Math.min(devicePixelRatio||1,Math.sqrt([740000,1510000,2440000][prefs.quality]/(W*H)))*dyn;
 const scale=renderer.cpu?Math.min(1,Math.sqrt([94000,185000,310000][prefs.quality]/(W*H)))*dyn:ratio;
 renderer.setSize(Math.max(2,Math.round(W*scale)),Math.max(2,Math.round(H*scale)),false);
 camera.aspect=viewCam.aspect=W/H;viewCam.fov=W/H<1.16?79:63;viewCam.updateProjectionMatrix();camera.updateProjectionMatrix()
}
addEventListener('resize',()=>resize());
function graphics(){
 if(arms)return;
 const opts={antialias:true,alpha:false,powerPreference:'high-performance',stencil:false};
 const gl=field.getContext('webgl2',opts);
 renderer=gl?new T.WebGLRenderer({canvas:field,context:gl,...opts}):softwareView(field);
 renderer.autoClear=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=prefs.quality===0?T.BasicShadowMap:T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.info.autoReset=false;
 world=new T.Scene();camera=new T.PerspectiveCamera(62,W/H,.044,560);
 viewScene=new T.Scene();viewCam=new T.PerspectiveCamera(63,W/H,.009,12);resize(true);
 arms=makeWeapons(viewScene,viewCam);
}
// Don't bake every offline costume and its detail textures when the first
// match is online. Build this pool once, on the first offline game.
function offlineCast(){
 if(ghost)return;
 actors=Array.from({length:11},(_,i)=>makeSoldier(world,i%3,i%9));
 friends=[4,3,5,7].map(id=>makeSoldier(world,4,id));ghost=makeSoldier(world,3)
}
function init(){
 graphics();actors=[];friends=[];
 if(!match)offlineCast();
 fx=makeEffects(world);ready=true
}
function loadRegion(){
 const area=m.royale?maps.length:prefs.region;
 if(region!==area){
 if(map?.royaleKit)map.royaleKit.dispose();
 map?.dispose();map=null;region=-1;
 map=m.royale?makeVeyra(world,renderer):makeArena(world,renderer,prefs.region);
 buildNav();prepareMap();
 if(!evac){evac=makeEvac(world,map.exit);setupModes()}else evac.setExit(map.exit);
 region=area
 }
 camera.far=m.royale?880:560;
 map.setDusk(prefs.dusk);map.shadowQuality(prefs.quality);
 if(!m.online||m.royale){
  offlineCast();
  royaleCast(!!m.royale);
  for(const a of (m.royale?[...actors,ghost]:[...actors,...friends,ghost])){
   if(!a.root.parent)world.add(a.root);
   a.setRegion(m.royale?5:region,prefs.dusk)
  }
 }else if(ghost){
  for(const a of [...actors,...friends,ghost])a.root.removeFromParent()
 }
 dress();renderer.shadowMap.needsUpdate=true
}
function playerAt(pt){
 return {...pt,hp:100,y:0,vy:0,vx:0,vz:0,ground:true,yaw:.012,pitch:-.014,speed:0,gun:prefs.gun,
 ammo:guns.map(g=>g.cap),reserve:guns.map(g=>g.cap*4),aim:0,run:0,kick:0,sx:0,sy:0,lift:0,recoilSide:0,bob:0,gait:.23,stepAt:-2,impact:0,weight:0,sprint:0,blocked:0,slide:0,duck:0,slideReady:0,
 lastHurt:-99,lastShot:-99,shootIn:0,reload:0,swap:0,cool:0,fog:0,hurt:0,hit:0,kill:0,head:0,eye:1.62,air:0,vault:null,vaultWeight:0,lean:0,shock:0,ally:true,shield:0}
}
function newGame(royale=false){
 pad.classList.remove('watching');
 m={team:prefs.game===0,ops:prefs.game===1,solo:prefs.game===2,time:0,left:[180,[360,300,240][prefs.diff],150][prefs.game],
 dealt:0,kills:0,shots:0,hits:0,heads:0,count:0,active:null,msg:'',msgTill:0,notice:'',noticeTill:0,trace:[],traceAt:0,damage:[],qualityAt:0,frames:0,avg:17,spawnQueue:[],
 red:0,blue:0,held:0,index:0,rotation:35,dead:0,pointOwner:0,largeMap:false,deathCount:0,assists:0,duels:0};
 if(royale&&!match||match?.royale)Object.assign(m,{royale:true,team:false,ops:false,solo:true,left:brStages.reduce((t,s)=>t+s[1]+s[2],5)});
 if(match?.royale)m.online=true;
 else if(match)Object.assign(m,{team:true,ops:false,solo:false,online:true,left:roundLength});
 loadRegion();p=playerAt(map.start);p.shield=4;arms.setWeapon(p.gun);
 echo=null;smoke=null;if(ghost)ghost.root.visible=false;bots=[];for(let a of [...actors,...friends])a.root.visible=false;
 if(m.online)onlineSetup();else resetModes();
 evac.update(0,false);fx.reset();resetInput();show('play',true);lastFrame=0;
 updateCamera(0);draw()
}
function begin(choice){
 const royale=choice==='royale'&&!match||!!match?.royale;
 if(state==='load'||state==='play')return;
 state='load';unlock();close();show('loading',true);show('result',false);$('loadtext').textContent=royale?'VEYRA   /   BATTLE ROYALE':maps[prefs.region]+'   /   '+(match?'ÇEVRİM İÇİ':types[prefs.game].name);
 if(touch&&!document.fullscreenElement&&document.fullscreenEnabled)full();
 if(!touch){show('play',true);lockPointer()}
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
 try{
 if(!ready)init();resize(true);newGame(royale);show('home',false);show('loading',false);state='play';gyroStart();if(m.online)onlineReady();if(state!=="play")return;S.ambient(true);frameId=requestAnimationFrame(frame)
 }catch(e){
 console.error(e.stack||e);gyroStop();onlineLeave();state='home';syncMusic();show('loading',false);show('play',false);show('home',true);document.exitPointerLock?.();
 dialog('error','3B SAHNE AÇILAMADI','<p>Bu sayfayı WebGL destekli güncel bir tarayıcıda aç. Telefonunda uygulama içi görünüm kullanıyorsan bağlantıyı Chrome ile açmayı dene.</p>')
 }
 }))
}
function pause(){if(state!=='play')return;state='pause';gyroStop();cancelAnimationFrame(frameId);resetInput();S.ambient(false);document.exitPointerLock?.();pauseMenu()}
function resume(){if(state!=='pause')return;close();resetInput();state='play';gyroStart();lastFrame=0;unlock();S.ambient(true);if(!touch)lockPointer();frameId=requestAnimationFrame(frame)}
function home(){state='home';gyroStop();onlineLeave();cancelAnimationFrame(frameId);S.ambient(false);resetInput();close();document.exitPointerLock?.();show('play',false);show('home',true);show('result',false);refresh();syncMusic()}
function finish(win,reason){
 if(state!=='play')return;
 state='result';gyroStop();resetInput();document.exitPointerLock?.();S.ambient(false);S.cue(win?'win':'lose');show('play',false);results(win,reason)
}
function message(s,duration=2){m.msg=s;m.msgTill=m.time+duration}
function notice(s,duration=1.2){m.notice=s;m.noticeTill=m.time+duration}
// Only a ground contact advances the sound. A landing replaces the
// adjacent heel strike, so vaults and short jumps never double-trigger.
function land(hardness){
 p.impact=clamp(hardness);
 if(m.third&&prefs.quality&&fx&&!renderer.cpu)fx.scuff(p.x,p.y,p.z,p.vx,p.vz,p.impact);
 p.air=-.059*p.impact;
 p.stepAt=m.time;
 p.gait=p.gait<.5?.5:0;
 S.step(p.speed,true,p.impact,p.gait===0?-1:1)
}
function groundCycle(dt,distance,lateral){
 const grounded=p.ground&&p.slide<=0&&p.duck<.38;
 p.weight=smooth(p.weight,grounded?clamp(p.speed/2.35):0,17,dt);
 if(grounded&&distance>.00001&&p.speed>.08){
  const sideRatio=Math.abs(lateral)/p.speed;
  const next=p.gait+distance/strideMeters(p.speed,sideRatio);
  if(Math.floor(2*next)!==Math.floor(2*p.gait)&&p.speed>.35&&m.time-p.stepAt>.145){
   p.stepAt=m.time;S.step(p.speed,false,0,next>=1?-1:1)
  }
  p.gait=next%1
 }
 p.bob=p.gait*tau
}
function movement(dt){
 if(p.vault){vaultTick(dt);return}
 let ix=stick.x+(held.KeyD?1:0)-(held.KeyA?1:0),iy=-stick.y+(held.KeyW?1:0)-(held.KeyS?1:0);
 const busy=ads||firing||tapFire||m.time-p.lastShot<.25||p.reload>0||p.swap>0||p.slide>0;
 if(sprintLock&&(busy||iy<-.17||held.KeyX||m.largeMap))setSprintLock(false);
 if(sprintLock)iy=1;
 const len=Math.hypot(ix,iy);if(len>1){ix/=len;iy/=len}
 const forward=iy>.61&&!busy&&!held.KeyX;
 const boost=forward&&(stickBoost||sprintLock);
 // Keep steering analog. The edge of the stick smoothly opens the run.
 const edge=clamp((-stick.y-.69)/.29);
 const run=forward?(held.ShiftLeft||held.ShiftRight||boost?1:edge*edge*(3-2*edge)):0;
 const cruise=held.KeyX?1.72:mix(4.2,2.42,p.aim);
 const speed=boost?8.15:mix(cruise,6.25,run);
 const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw);
 let vx=(cy*ix+sy*iy)*speed,vz=(sy*ix-cy*iy)*speed;
 p.slide=Math.max(0,p.slide-dt);p.duck=smooth(p.duck,p.slide>0?1:0,16,dt);
 if(p.slide>0){let v=4+p.slide*8.7;vx=Math.sin(p.slideYaw)*v;vz=-Math.cos(p.slideYaw)*v}
 // Retain momentum through turns but brake quickly before a shot or reversal.
 const braking=p.vx*vx+p.vz*vz<=0||Math.hypot(vx,vz)<p.speed-.06;
 const response=!p.ground?4.25:braking?19.5:p.slide?17:boost?8.25:12.8;
 p.vx=smooth(p.vx,vx,response,dt);p.vz=smooth(p.vz,vz,response,dt);
 if(!len&&!sprintLock&&!p.slide&&p.ground&&Math.abs(p.vx)+Math.abs(p.vz)<.05)p.vx=p.vz=0;
 p.vy-=16.1*dt;let floor=0;
 for(const b of m.royale?royaleNav.local(p.x,p.z):map.blocks)if(b.h<=p.y+.08&&Math.abs(b.x-p.x)<b.w*.5+.31&&Math.abs(b.z-p.z)<b.d*.5+.31)floor=Math.max(floor,b.h);
 p.y+=p.vy*dt;
 if(p.y<=floor){if(!p.ground&&p.vy< -3)land(-p.vy/7);p.y=floor;p.vy=0;p.ground=true}else p.ground=false;
 const x=p.x,z=p.z;move(p,p.vx*dt,p.vz*dt,.31,p.y+.045);
 // Feed actual motion back into the pose, especially when grazing a wall.
 p.vx=(p.x-x)/dt;p.vz=(p.z-z)/dt;
 p.speed=Math.hypot(p.vx,p.vz);
 const lateral=cy*p.vx+sy*p.vz,advance=sy*p.vx-cy*p.vz;
 p.blocked=sprintLock&&p.ground&&advance<.5?p.blocked+dt:0;
 if(p.blocked>.22)setSprintLock(false);
 p.lean=smooth(p.lean,clamp(lateral/5,-1,1),9,dt);
 p.run=smooth(p.run,run*clamp((p.speed-3.8)/2.1),10,dt);
 p.sprint=smooth(p.sprint,boost?clamp((p.speed-5.8)/2.15):0,busy?16:10,dt);
 groundCycle(dt,p.speed*dt,lateral);
 if(m.third&&p.slide>0&&p.ground&&p.speed>2&&prefs.quality&&fx&&!renderer.cpu&&m.time>=(p.scuffAt||0)){
  p.scuffAt=m.time+.105;fx.scuff(x,p.y,z,p.vx,p.vz,.62)
 }
 p.air=smooth(p.air,0,14,dt);
 const bob=p.weight*(.010+.004*p.run+.002*p.sprint)*(.84*Math.sin(p.bob*2-.86)+.16*Math.sin(p.bob*4+.25));
 p.eye=p.y+1.62-.67*p.duck+(prefs.stabilize?.18:1)*(p.air+bob*(1-.91*p.aim)+.0031*Math.sin(m.time*2.9)*(1-p.aim));
 if(m.royale&&!m.online&&!m.outside&&p.hp>0&&p.hp<60&&m.time-p.lastHurt>9)p.hp=Math.min(60,p.hp+dt*3.5);
 if(!m.royale&&!m.online&&m.time-p.lastHurt>5)p.hp=Math.min(100,p.hp+dt*11.5);
 p.sx*=Math.exp(-dt*12);p.sy*=Math.exp(-dt*12);
 if(!m.online&&m.time>=m.traceAt){m.trace.push({t:m.time,x:p.x,z:p.z,y:p.y,yaw:p.yaw,v:advance,strafe:lateral,gait:p.gait,sprint:p.sprint,air:!p.ground,duck:p.duck,pitch:p.pitch,fire:m.time-p.lastShot<.08});
 if(m.trace.length>84)m.trace.shift();m.traceAt=m.time+.05}
}
function useEcho(){
 if(m.online)return;
 if(p.hp<=0||p.cool>0||!m.trace.length)return;
 p.cool=16;echo={time:0,path:m.trace.slice(),x:p.x,z:p.z,y:p.y,yaw:p.yaw};
 S.cue('echo');message('YANKI AKTİF  •  4 SN',1.4);fx.scan(new V(p.x,p.y+.3,p.z))
}
function updateEcho(dt){
 p.cool=Math.max(0,p.cool-dt);if(!echo)return;
 const e=echo;e.time+=dt;
 if(e.time>=4){echo=null;ghost.root.visible=false;return}
 const path=e.path,t=path[path.length-1].t-4+e.time;
 while(path.length>1&&path[1].t<t)path.shift();
 const a=path[0],b=path[1]||a,f=clamp((t-a.t)/Math.max(.001,b.t-a.t));
 e.x=mix(a.x,b.x,f);e.z=mix(a.z,b.z,f);e.y=mix(a.y,b.y,f);e.yaw=a.yaw+wrap(b.yaw-a.yaw)*f;
 ghost.root.visible=dist(p,e)>.84;ghost.root.position.set(e.x,e.y,e.z);ghost.root.rotation.y=pi-e.yaw;
 const stride=(b.gait-a.gait+1.5)%1-.5;
 ghost.update(dt,{pin:true,time:m.time,walk:mix(a.v,b.v,f),strafe:mix(a.strafe,b.strafe,f),
  gait:(a.gait+stride*f+1)%1,sprint:mix(a.sprint,b.sprint,f),airborne:a.air,pitch:a.pitch,slide:a.duck,fire:a.fire?1:0})
}
function useSmoke(){
 if(m.online)return;
 if(p.hp<=0||p.fog>0||smoke)return;
 p.fog=20;const yaw=p.yaw,angle=clamp(p.pitch+.34,-.36,.87);
 smoke={x:p.x,y:p.eye-.1,z:p.z,vx:Math.sin(yaw)*Math.cos(angle)*12,vy:Math.sin(angle)*12,vz:-Math.cos(yaw)*Math.cos(angle)*12,t:0,start:0,r:0};S.cue('swap')
}
function updateSmoke(dt){
 p.fog=Math.max(0,p.fog-dt);if(!smoke)return;const q=smoke;q.t+=dt;
 if(!q.start){
 q.vy-=15*dt;const hit=wall(q.x,q.y,q.z,q.vx*dt,q.vy*dt,q.vz*dt,1);
 q.x+=q.vx*dt*hit;q.y+=q.vy*dt*hit;q.z+=q.vz*dt*hit;
 if(hit<1||q.y<=.075){
  const ground=q.y<.08;
  if(ground){q.y=.08;q.vy=Math.abs(q.vy)*.34;q.vx*=.68;q.vz*=.68}
  else{
   const b=map.blocks.find(b=>q.x>=b.x0-.02&&q.x<=b.x1+.02&&q.z>=b.z0-.02&&q.z<=b.z1+.02&&q.y<=b.h+.02);
   if(b){
    if(q.y>b.h-.018){q.vy=Math.abs(q.vy)*.31;q.y=b.h+.028}
    else if(Math.min(Math.abs(q.x-b.x0),Math.abs(q.x-b.x1))<.014){q.vx*=-.46;q.x+=Math.sign(q.vx)*.035}
    else{q.vz*=-.46;q.z+=Math.sign(q.vz)*.035}
   }
  }
  if(!q.bounces||q.bounces<2)S.cue('tin');
  q.bounces=(q.bounces||0)+1;
 }
 const edge=map.limit?map.limit-.5:36.5;
 if(Math.abs(q.x)>edge){q.vx*=-.55;q.x=clamp(q.x,-edge,edge)}
 if(Math.abs(q.z)>edge){q.vz*=-.55;q.z=clamp(q.z,-edge,edge)}
 if(q.t>1.7||q.bounces>=3){q.start=q.t;S.cue('smoke');q.y=Math.max(q.y,.08)}
 }else{
 const t=q.t-q.start;q.r=4.2*clamp(t*2.1)*clamp((6.6-t)*2);if(t>6.6)smoke=null
 }
 fx.fog(smoke)
}
function blockedSmoke(a,b){
 if(!smoke||smoke.r<.45)return false;
 const x=b.x-a.x,z=b.z-a.z,t=clamp(((smoke.x-a.x)*x+(smoke.z-a.z)*z)/(x*x+z*z+.0001));
 return Math.hypot(a.x+x*t-smoke.x,a.z+z*t-smoke.z)<smoke.r
}
function updateCamera(dt){
 if(m.royale){map.royaleKit.sync();map.stream?.(p.x,p.z,m.detailTier??prefs.quality,!!m.drop);if(m.drop)return dropCamera(dt);if(m.dead&&m.online)return watchParty()}
 camera.position.set(p.x,p.eye,p.z);
 const fall=m.dead?clamp((m.time-m.dead+4)*1.8):0;
 camera.position.y=mix(p.eye,.57,fall);
 const feel=prefs.stabilize?.18:1;
 p.shock*=Math.exp(-dt*11);
 const roll=feel*(p.duck*.055+p.lean*.012*(1-p.aim*.8)+Math.sin(p.bob-.23)*.003*p.weight*(1-p.aim)+p.vaultWeight*.102+p.shock);
 camera.rotation.set(p.pitch+p.lift+fall*.16-feel*(p.vaultWeight*.078-p.air*.118),-p.yaw-p.recoilSide,roll+fall*.23,'YXZ');
 camera.fov=mix((W/H<1.16?78:62)+(p.run*2.35+p.sprint*2.1)*(prefs.stabilize?.36:1)+p.duck*3,guns[p.gun].zoom*(W/H<1.16?1.27:1),p.aim);
 updateShoulder(dt,roll);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 // The first-person rig is hidden behind the shoulder view. Integrate its
 // idle springs at a lower cadence, always flushing for transitions and fire.
 const armsDt=(p.armsDelay||0)+dt;
 if(m.third&&dt&&armsDt<.043&&!p.reload&&!p.swap&&p.kick<.01&&p.aim<.01){
  p.armsDelay=armsDt;return
 }
 p.armsDelay=0;
 arms.update(armsDt,{sun:map?.lightDir,view:camera.quaternion,time:m.time,speed:clamp(p.speed/5.7),run:p.run,sprint:p.sprint,slide:p.duck,aim:p.aim,kick:p.kick,reload:p.reload?1-p.reload/guns[p.gun].reload:0,swap:Math.max(p.vaultWeight,p.swap?Math.sin(p.swap/.44*pi):0),swayX:p.sx,swayY:p.sy,dusk:prefs.dusk,
 vertical:p.vy,landing:p.air,strafe:(Math.cos(p.yaw)*p.vx+Math.sin(p.yaw)*p.vz)/5.7,ground:p.ground,region:m.royale?5:prefs.region,empty:p.ammo[p.gun]===0,rounds:p.ammo[p.gun],operator:prefs.operator,bob:p.bob,stabilize:prefs.stabilize,obstruction:p.obstruction})
}
function tick(dt){
 if(state!=='play'||dt<=0)return;
 if(m.online&&m.royale)return partyStep(dt);
 if(m.drop)return tickDrop(dt);
 m.time+=dt;
 if(m.online)return onlineTick(dt);
 m.left-=dt;
 if(m.left<=0){if(m.team)return teamEnd();return finish(false,'SÜRE DOLDU')}
 if(m.dead&&m.time>=m.dead)respawnPlayer();
 if(!m.dead){gyroTick(dt);movement(dt);weaponTick(dt)}
 updateEcho(dt);updateSmoke(dt);botTick(dt);
 if(p.hp<=0&&!m.dead){
 if(!m.team)return finish(false,m.royale?'VEYRA’DA ELENDİN':'GÖREV BAŞARISIZ');
 m.dead=m.time+4;m.deathCount++;p.aim=0;m.largeMap=false;resetInput()
 }
 modeTick(dt);fx.update(dt)
}
function draw(){
 map.weather.value=m.time;renderer.info.reset();shoulderShade();renderer.clear();renderer.render(world,camera);
 if(!m.third&&!m.dead&&!(p.gun===2&&p.aim>.93)){renderer.clearDepth();renderer.render(viewScene,viewCam)}
 drawHUD()
}
// Adjust scenery separately from render resolution. Nearby collision,
// enemy visibility and simulation run identically at every detail tier.
function tuneScenery(){
 const tier=m.detailTier??prefs.quality;
 if(tier>prefs.quality){m.detailTier=prefs.quality;return}
 if(m.avg>31&&tier>0&&dyn<.92){m.detailTier=tier-1;m.recoverDetail=m.time+6}
 else if(m.avg<18&&dyn>.94&&tier<prefs.quality&&m.time>(m.recoverDetail||0)){
  m.detailTier=tier+1;m.recoverDetail=m.time+5
 }
}
function frame(now){
 if(state!=='play')return;
 let elapsed=lastFrame?Math.max(.1,now-lastFrame):16.7;lastFrame=now;
 const dt=Math.min(.1,elapsed*.001),steps=Math.ceil(dt*60-.00001);
 for(let i=0;i<steps;i++){tick(dt/steps);if(state!=='play')return}
 updateCamera(dt);draw();
 if(++m.frames>10){
 m.avg=smooth(m.avg,Math.min(72,elapsed),2.45,dt);
 const congested=m.avg>34;
 if(m.time>m.qualityAt+(congested?.85:1.8)){
 // Use the frame-time trend, never a single slow frame from a weapon change.
 const next=renderer.cpu?clamp(dyn+(m.avg>42?-.11:m.avg<26?.035:0),.66,1):clamp(dyn+(m.avg>31?-.12:m.avg>21.6?-.07:m.avg<17.25?.035:0),prefs.quality===2?.8:.66,1);
 if(next!==dyn){dyn=next;resize()}
 if(m.royale&&!m.drop)tuneScenery();m.qualityAt=m.time
 }}
 frameId=requestAnimationFrame(frame)
}
field.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()});
field.addEventListener('webglcontextrestored',()=>{if(renderer)renderer.shadowMap.needsUpdate=true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
