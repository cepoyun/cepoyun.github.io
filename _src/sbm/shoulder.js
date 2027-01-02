// Operator models are shared by the inspection bay and the shoulder camera.
// No background loop survives leaving the bay.
const locker=[];
let hero;
function toggleView(){
 prefs.third=!prefs.third;save();refresh();
 if(state==='play')notice(prefs.third?'OMUZ ÜSTÜ  •  TPS':'BİRİNCİ ŞAHIS  •  FPS')
}
function operatorIn(scene,i){
 const actor=locker[i]||(locker[i]=makeSoldier(scene,i%3,i,prefs.gun));
 if(actor.root.parent!==scene)scene.add(actor.root);
 actor.root.visible=true;
 actor.setRegion(prefs.region,prefs.dusk);
 return actor
}
function dress(){
 if(hero){hero.root.visible=false;hero.root.removeFromParent()}
 hero=operatorIn(world,prefs.operator);hero.root.visible=false;
 hero.root.position.set(0,0,0);hero.root.rotation.set(0,0,0);
 hero.update(0,{player:true,gun:prefs.gun})
}
function inspectOperators(){
 const cards=personnel.map(([name,role],i)=>'<button class="portraitTile" aria-label="'+name+' · '+role+'">'+mugshot(i)+'<b>'+name+'</b></button>').join('');
 dialog('operator','OPERATÖR SEÇ','<div class="teamSheet"><div class="dossier"><div id="fileArt"></div><canvas hidden id="spin" aria-label="Döndürülebilir operatör modeli"></canvas><div id="fileLabel"><div id="fileRole"></div><strong id="fileName"></strong></div><div id="fileTools"><button class="glass" id="switchArt">3B MODEL</button><button class="glass" id="backView" aria-pressed="false" hidden>SIRT</button><button class="glass" id="focusMode" hidden>TAM BOY</button></div><div id="fileTip" hidden>'+icon('move')+' SÜRÜKLE</div><div id="motions" role="group" aria-label="Hareket ön izlemesi" hidden><button aria-pressed="true">DURUŞ</button><button>YÜRÜ</button><button>KOŞ</button><button>DEPAR</button></div></div><div class="roster">'+cards+'</div><button class="main" id="equip"></button></div>');
 const spin=$('spin'),ctx=spin.getContext('2d'),buttons=$('content').querySelectorAll('.portraitTile');
 const bench=new T.Scene(),lens=new T.PerspectiveCamera(26,1,.04,9);
 const key=new T.DirectionalLight(0xffebce,2.58),rim=new T.DirectionalLight(0xb6daff,4.1);
 key.position.set(-3,4,5);rim.position.set(2,3,-4);
 bench.background=new T.Color(0x273844);bench.userData.showcase=true;
 bench.add(key,rim,new T.HemisphereLight(0xe5f3ff,0xc8b19e,1.78));
 let index=prefs.operator,actor,yaw=.29,rear=false,drag=null,scheduled=0,at=0,model=false,zoom=true,motion=0;
 const speeds=[0,1.72,6.25,8.15],modes=$('motions').querySelectorAll('button');
 function selectMotion(i){
  motion=i;
  modes.forEach((button,n)=>button.setAttribute('aria-pressed',i===n));
  schedule()
 }
 modes.forEach((button,i)=>button.onclick=()=>selectMotion(i));
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function schedule(){if(model&&!scheduled)scheduled=requestAnimationFrame(display)}
 function display(now){
  scheduled=0;
  if(panel!=='operator'||!model||!spin.clientWidth||!actor)return;
  const moving=motion!==0&&!zoom,animate=moving||(!renderer.cpu&&!quiet);
  if(!drag&&animate&&now-at<(renderer.cpu?65:40)&&at>0){schedule();return}
  const dt=at?Math.min(.075,(now-at)/1000):0;at=now;
  const r=Math.min(2,devicePixelRatio||1,1080/spin.clientWidth,1040/spin.clientHeight),w=Math.round(spin.clientWidth*r),h=Math.round(spin.clientHeight*r);
  if(spin.width!==w||spin.height!==h){spin.width=w;spin.height=h}
  if(field.width!==w||field.height!==h)renderer.setSize(w,h,false);
  lens.aspect=w/h;lens.updateProjectionMatrix();
  // Center the full body above the controls even on a short landscape screen.
  const footRoom=zoom?1:clamp(1-($('motions').offsetHeight+9)/spin.clientHeight,.7,.9);
  lens.position.set(0,zoom?(rear?1.47:1.515):.93-1.09*(1-footRoom)/footRoom,
    zoom?Math.max(rear?1.89:1.81,1.46/lens.aspect):4.64/footRoom);
  actor.root.rotation.y=yaw;actor.update(dt,{player:true,inspect:!moving,time:quiet&&!moving?0:now*.001,
   walk:moving?speeds[motion]:0,gun:prefs.gun});
  renderer.clear();renderer.render(bench,lens);ctx.drawImage(field,0,0,w,h);
  const g=ctx.createRadialGradient(w*.48,h*.4,h*.15,w*.48,h*.45,Math.max(w*.62,h*.75));
  g.addColorStop(0,'#04121c00');g.addColorStop(.6,'#04121c16');g.addColorStop(1,'#04121cab');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  if(animate)schedule()
 }
 function select(i){
  index=i;yaw=rear?pi-.245:.29;at=0;
  buttons.forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});
  const [name,role]=personnel[i];
  $('equip').textContent=name+' İLE OYNA';
  $('fileName').textContent=name;
  $('fileRole').textContent='0'+(i+1)+'   /   '+role.toLocaleUpperCase('tr-TR');
  $('fileArt').innerHTML=mugshot(i);
  $('switchArt').textContent=model?'PORTRE':'3B MODEL';
  show('fileArt',!model);show('spin',model);show('backView',model);show('focusMode',model);show('fileTip',model&&zoom);show('motions',model&&!zoom);show('fileLabel',!model);
  if(actor){actor.root.removeFromParent();actor=null}
  if(!model)return;
  try{
   graphics();actor=operatorIn(bench,i);actor.root.position.set(0,0,0);actor.root.rotation.set(0,yaw,0);schedule()
  }catch(e){console.error(e);$('fileTip').textContent='ÖN İZLEME YÜKLENEMEDİ'}
 }
 spin.onpointerdown=e=>{spin.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX}};
 spin.onpointermove=e=>{if(drag?.id!==e.pointerId)return;yaw+=(e.clientX-drag.x)*.016;drag.x=e.clientX;schedule()};
 spin.onlostpointercapture=()=>drag=null;
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 $('switchArt').onclick=()=>{model=!model;selectMotion(0);select(index)};
 $('backView').onclick=()=>{
  rear=!rear;yaw=rear?pi-.245:.29;
  $('backView').setAttribute('aria-pressed',rear);
  $('backView').textContent=rear?'ÖN':'SIRT';at=0;schedule()
 };
 $('focusMode').onclick=()=>{zoom=!zoom;at=0;selectMotion(0);show('motions',!zoom);show('fileTip',zoom);$('focusMode').textContent=zoom?'TAM BOY':'YAKIN PLAN';schedule()};
 $('equip').onclick=()=>{prefs.operator=index;save();refresh();close()};
 const changed=()=>{if(panel==='operator'&&!$('faces').naturalWidth&&!model){model=true;select(index)}else schedule()};
 window.addEventListener('resize',schedule);window.addEventListener('sbm-material',changed);
 endInspection=()=>{window.removeEventListener('resize',schedule);window.removeEventListener('sbm-material',changed);cancelAnimationFrame(scheduled);actor?.root.removeFromParent();endInspection=()=>{}};
 if($('faces').complete&&!$('faces').naturalWidth)model=true;
 select(index)
}

// Keep shooting and hit detection on the eye ray. Converge the third person
// lens on that ray at the first visible target. Pull in at cover immediately,
// then ease the boom back out so the camera cannot look through a wall.
function updateShoulder(dt,roll){
 const yaw=p.yaw+p.recoilSide,angle=p.pitch+p.lift;
 const sy=Math.sin(yaw),cy=Math.cos(yaw),cp=Math.cos(angle);
 const dx=sy*cp,dy=Math.sin(angle),dz=-cy*cp;
 let focus=wall(p.x,p.eye,p.z,dx,dy,dz,54);
 p.obstruction=clamp((1.1-focus)*1.6);
 m.third=hero.root.visible=false;
 if(!prefs.third||m.dead||p.aim>.62){p.boom=p.shoulderSide=undefined;return}
 const narrow=W/H<1.15,stable=prefs.stabilize?.2:1;
 const target=(narrow?clamp(W/H,.46,.60):.713)+stable*(.041*p.lean-.045*p.sprint);
 p.shoulderSide=!dt||p.shoulderSide===undefined?target:smooth(p.shoulderSide,target,11,dt);
 // Close stance in combat, broader framing as the runner accelerates. Keep
 // the reticle on the gameplay ray even while the spring arm contracts.
 const back=(narrow?2.32:2.035)+(narrow?.31:.47)*p.run+(narrow?.40:.69)*p.sprint+.045*p.kick*stable;
 const side=p.shoulderSide,up=(narrow?.365:.303)+.12*p.duck+.075*p.vaultWeight-(narrow?.068:.16)*p.sprint;
 const x=-back*dx+cy*side,y=up-back*dy,z=-back*dz+sy*side;
 let safe=1;
 for(let r=-1;r<=1;r++){
  safe=Math.min(safe,wall(p.x+cy*.135*r,p.eye+(r?-.1:.09),p.z+sy*.135*r,x,y,z,1))
 }
 if(x)safe=Math.min(safe,(Math.sign(x)*36.77-p.x)/x);
 if(z)safe=Math.min(safe,(Math.sign(z)*36.77-p.z)/z);
 safe=clamp(safe-.073);
 p.boom=!dt||p.boom===undefined?safe:Math.min(safe,smooth(p.boom,safe,13,dt));
 const pull=clamp(p.aim/.62),clearance=clamp((focus-.58)/.68);
 const ratio=p.boom*(1-pull*pull*(3-2*pull))*clearance;
 if(ratio<.015||p.boom<.30||focus<.78)return;
 for(const b of bots){
  if(b.hp<=0||b.ally)continue;
  const u=b.x-p.x,v=b.z-p.z,t=(u*sy-v*cy)/Math.max(.01,cp),eye=p.eye+dy*t-(b.y||0);
  if(t>.2&&t<focus&&Math.abs(u*cy+v*sy)<.42&&eye>=0&&eye<1.92-.44*b.crouch)focus=t
 }
 camera.position.set(p.x+x*ratio,p.eye+y*ratio,p.z+z*ratio);
 camera.lookAt(p.x+dx*focus,p.eye+dy*focus,p.z+dz*focus);
 camera.rotateZ(roll*(1-.44*ratio));
 camera.fov+=ratio*((narrow?2.25:.9)+1.55*p.run);
 // Switch hands before the lens can clip the helmet. Continue the lens
 // travel to the sight even after hiding the third-person mesh.
 if(ratio<.39)return;
 m.third=hero.root.visible=true;hero.root.position.set(p.x,p.y,p.z);hero.root.rotation.y=pi-yaw;
 const pace=clamp(p.speed/Math.max(.01,Math.hypot(p.vx,p.vz)));
 hero.update(dt,{time:m.time,player:true,pin:true,hitSide:p.hitSide,gun:p.gun,gait:p.gait,sprint:p.sprint,walk:(sy*p.vx-cy*p.vz)*pace,strafe:(cy*p.vx+sy*p.vz)*pace,
  pitch:angle,slide:p.duck,lean:clamp(p.lean,-1,1),focus:!!(p.aim>.05||firing||m.time-p.lastShot<.65),fire:clamp(1-(m.time-p.lastShot)*12),
  hit:p.hurt,reload:p.reload?1-p.reload/guns[p.gun].reload:0,swap:Math.max(p.obstruction*.52,p.swap?Math.sin(p.swap/.44*pi):0),
  airborne:!p.ground,vault:p.vaultWeight})
}
