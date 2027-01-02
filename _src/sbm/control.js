let W=innerWidth,H=innerHeight,U=1,portrait=false;
const ui=$('play'),held={},pos={},stick={x:0,y:0},pad=$('pad'),pointers=new Map(),btn={};
const labels={joy:'Hareket',sprint:'Otomatik depar',fire:'Ateş',aim:'Nişan',jump:'Zıpla',slide:'Kay',reload:'Şarjör',swap:'Silah',smoke:'Sis',echo:'Yankı',pause:'Duraklat'};
paths.sprint='M18 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 10l3.5-3.3 5 1 3.4 4 4.2-1.2M13.5 7.7l-4 5.7 5 2.8-.8 5.4M9.5 13.4 6.3 18 2 16';
let sprintLock=false,stickBoost=false,lastForward=-Infinity;
function setSprintLock(on){
 sprintLock=!!on;btn.sprint.classList.toggle('active',sprintLock)
}
let firing=false,tapFire=false,ads=false,joyPointer=null,mouseFire=false,mouseAim=false,touchAim=false,draft=null,finishEdit,selected,drag;
pad.style.padding='env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
for(const [k,label] of Object.entries(labels)){
 const el=document.createElement('div');el.className='ctrl';el.id='c-'+k;el.setAttribute('aria-label',label);el.dataset.k=k;
 el.innerHTML=k==='joy'?'<div id="knob"></div>':icon(k)+((k==='echo'||k==='smoke')?'<span id="cd-'+k+'"></span>':'');
 pad.appendChild(el);btn[k]=el
}
const layoutID=()=>portrait?'vertical':'horizontal';
function layout(){
 W=innerWidth;H=innerHeight;portrait=H>W;
 U=portrait?clamp(Math.min(W/410,H/480),.65,1.7):clamp(Math.min(W/760,H/390),.6,1.9);
 const box=getComputedStyle(pad),sx=Math.max(parseFloat(box.paddingLeft)||0,parseFloat(box.paddingRight)||0),top=parseFloat(box.paddingTop)||0,bottom=parseFloat(box.paddingBottom)||0;
 const edge=Math.max(0,sx-12*U),floor=H-Math.max(0,bottom-10*U),changes=(editing?draft:prefs.layouts)[layoutID()]||{};
 function button(k,x,y,r){
  const q=changes[k]||{};
  r*=U*(k==='pause'?1:prefs.controls/100*(q.scale||1));
  if(q.x!==undefined){x=q.x*W;y=q.y*H}
  if(k!=='pause'&&prefs.left)x=W-x;
  x=clamp(x,sx+r+3,W-sx-r-3);y=clamp(y,top+r+3,H-bottom-r-3);
  pos[k]={x,y,r};
  const el=btn[k];el.hidden=!editing&&(!touch&&k!=='pause'||typeof net!=='undefined'&&!!net&&(k==='echo'||k==='smoke'));el.style.left=x+'px';el.style.top=y+'px';el.style.opacity=q.opacity||1;el.style.setProperty('--size',r*2+'px');
  el.classList.toggle('mark',editing&&selected===k)
 }
 function l(k,x,y,r){button(k,edge+x*U,floor-y*U,r)}
 function r(k,x,y,b){button(k,W-edge-x*U,floor-y*U,b)}
 if(portrait){
  l('joy',84,153,57);l('smoke',32,295,24);l('echo',141,295,26);r('fire',76,194,37);r('aim',39,277,26);r('jump',36,116,23);r('slide',100,89,23);r('reload',158,128,23);r('swap',161,207,22)
 }else{
  l('joy',109,123,60);l('echo',214,155,27);l('smoke',217,85,24);r('fire',103,147,38);r('aim',45,208,25);r('jump',40,97,23);r('slide',103,68,23);r('reload',169,83,23);r('swap',187,153,22)
 }
 button('pause',W-edge-34*U,top+33*U,19);
 // Follow the saved stick location unless the runner has its own placement.
 // Older layouts can have a utility button in the space above the stick.
 const j=pos.joy,R=23*U*prefs.controls/100,gap=j.r+R+21*U;
 let sxRun=j.x,syRun=j.y-gap;
 if(changes.sprint?.x===undefined){
  // Leave the pack visible on tall screens. Explicit layouts take priority.
  const angles=[0,.72,-.72,1.29,-1.29,1.85,-1.85,2.52,-2.52,Math.PI];
  if(portrait&&!changes.joy)angles.unshift(-.53);
  for(const a of angles){
   const x=j.x+Math.sin(a)*gap*(prefs.left?-1:1),y=j.y-Math.cos(a)*gap;
   if(x<R+sx+3||x>W-R-sx-3||y<top+R+3||y>H-bottom-R-3||(x<144*U+R&&y<126*U+R))continue;
   if(Object.keys(pos).some(k=>k!=='sprint'&&Math.hypot(x-pos[k].x,y-pos[k].y)<R+pos[k].r+3*U))continue;
   sxRun=x;syRun=y;break
  }
 }
 button('sprint',prefs.left?W-sxRun:sxRun,syRun,23);
 if(editing){const q=changes[selected]||{};$('bartext').textContent=labels[selected]+'  •  %'+Math.round(100*(q.scale||1))+'  •  Düğmeyi sürükle'}
}
function editStart(back){
 close();resetInput();editing=true;selected='fire';draft=JSON.parse(JSON.stringify(prefs.layouts));finishEdit=back;show('editor',true);$('editor').appendChild(pad);
 pad.hidden=false;for(const k in btn)btn[k].classList.remove('busy');layout()
}
function endEdit(apply){
 if(!editing)return;
 if(apply){
  for(let k in pos){
   const a=pos[k];
   if(k!=='pause'&&a.x<138*U+a.r&&a.y<120*U+a.r){$('bartext').textContent=labels[k]+' haritayla çakışıyor';return}
   for(let j in pos){let b=pos[j];if(k!==j&&Math.hypot(a.x-b.x,a.y-b.y)<.84*(a.r+b.r)){$('bartext').textContent=labels[k]+' ve '+labels[j]+' çok yakın';return}}
  }
  prefs.layouts=draft;save()
 }
 editing=false;drag=null;ui.appendChild(pad);show('editor',false);layout();finishEdit()
}
function item(){const group=draft[layoutID()]||={};return group[selected]||={}}
const editor=$('editor'),toolbar=$('toolbar');
// Only allow a genuine new pointer tap or keyboard activation after a drag.
// A synthetic click from pointerup must not hit a different control underneath.
let dragEnded=false;
document.addEventListener('pointerdown',()=>{dragEnded=false},true);
document.addEventListener('click',e=>{
 if(dragEnded&&e.detail){e.preventDefault();e.stopImmediatePropagation();dragEnded=false}
},true);
editor.addEventListener('pointerdown',e=>{
 e.stopPropagation();
 const el=e.target.closest('.ctrl');if(!el||drag||el.dataset.k==='pause')return;
 e.preventDefault();selected=el.dataset.k;const a=pos[selected];drag={id:e.pointerId,x:e.clientX-a.x,y:e.clientY-a.y};el.setPointerCapture(e.pointerId);layout()
});
editor.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return;
 e.preventDefault();e.stopPropagation();
 let q=item();q.x=clamp((e.clientX-drag.x)/W);if(prefs.left)q.x=1-q.x;q.y=clamp((e.clientY-drag.y)/H);layout()
});
for(let k of ['pointerup','pointercancel','lostpointercapture'])editor.addEventListener(k,e=>{
 e.stopPropagation();
 if(drag?.id===e.pointerId){if(e.cancelable)e.preventDefault();dragEnded=true;drag=null}
});
editor.addEventListener('click',e=>{e.stopPropagation();if(!toolbar.contains(e.target))e.preventDefault()});
toolbar.addEventListener('click',e=>e.stopPropagation());
for(const [id,v] of [['smaller',-.1],['bigger',.1]])$(id).onclick=()=>{let q=item();q.scale=clamp((q.scale||1)+v,.65,1.65);layout()};
$('dim').onclick=()=>{let q=item();q.opacity=q.opacity===.7?.4:q.opacity===.4?1:.7;layout()};
$('shiftbar').onclick=()=>{editor.style.justifyContent=editor.style.justifyContent==='flex-end'?'flex-start':'flex-end'};
$('reset').onclick=()=>{draft[layoutID()]={};layout()};
$('cancel').onclick=()=>endEdit(false);$('apply').onclick=()=>endEdit(true);
function updateInput(){
 firing=mouseFire||[...pointers.values()].some(x=>x.key==='fire');ads=mouseAim||touchAim;
 btn.fire.classList.toggle('active',firing);btn.aim.classList.toggle('active',ads)
}
function joy(x,y){
 const a=pos.joy,d=Math.hypot(x,y),travel=d/a.r,forward=-y/Math.max(d,.001);
 const amount=clamp((travel-.075)/.885),v=amount*(.69+.31*amount)/Math.max(d,.001);
 // Hysteresis keeps a thumb moving around the outer edge from switching gaits.
 stickBoost=forward>(stickBoost?.66:.74)&&-y/a.r>(stickBoost?1.04:1.22);
 if(sprintLock&&joyPointer!==null&&(travel<.19||forward<-.22))setSprintLock(false);
 stick.x=x*v;stick.y=y*v;$('knob').style.transform='translate('+stick.x*a.r*.58+'px,'+stick.y*a.r*.58+'px)'
}
function resetInput(){
 for(const k in held)delete held[k];pointers.clear();joyPointer=null;mouseFire=mouseAim=touchAim=firing=tapFire=ads=false;
 sprintLock=stickBoost=false;lastForward=-Infinity;
 for(const el of Object.values(btn))el.classList.remove('active');
 if(pos.joy){joy(0,0);btn.joy.style.left=pos.joy.x+'px';btn.joy.style.top=pos.joy.y+'px'}
}
function press(name){
 if(editing)return;
 if(name==='pause'){if(state==='pause'&&panel==='pause')resume();else if(state==='play')pause();return}
 if(state!=='play')return;
 if(m.drop){if(name==='fire'||name==='jump')tickDrop(10);return}
 if(name==='map'){resetInput();m.largeMap=!m.largeMap;return}
 if(m.royale&&m.online&&m.dead&&name==='jump')return cyclePartyView();
 if(m.largeMap||!p||p.hp<=0)return;
 if(sprintLock&&['aim','fire','reload','slide','swap'].includes(name))setSprintLock(false);
 switch(name){
 case 'sprint':setSprintLock(!sprintLock);break;
 case 'fire':tapFire=true;break;
 case 'aim':touchAim=!touchAim;updateInput();break;
 case 'jump':if(p.ground&&p.slide<=0&&!tryVault()){p.vy=6.55;p.ground=false}break;
 case 'slide':if(p.ground&&m.time>=p.slideReady){p.slide=.58;p.slideReady=m.time+1.6;p.slideYaw=p.speed>.45?Math.atan2(p.vx,-p.vz):p.yaw;touchAim=mouseAim=false;updateInput();S.cue('slide')}break;
 case 'reload':reload();break;
 case 'swap':cycleWeapon(1);break;
 case 'echo':useEcho();break;
 case 'smoke':useSmoke();break
 }
}
function cycleWeapon(dir){
 if(m.drop)return;
 let g=p.gun;
 do{g=(g+guns.length+dir)%guns.length}while(m.royale&&!p.unlocked[g]&&g!==p.gun);
 if(m.royale&&g===p.gun)return notice('SARI SANDIK  •  YENİ SİLAH');
 switchGun(g)
}
function lockPointer(){if(touch||!ui.requestPointerLock||document.pointerLockElement===ui)return;try{ui.requestPointerLock()?.catch(()=>{})}catch{}}
function look(dx,dy,isTouch){
 if(state!=='play'||!p||p.hp<=0||m.drop||m.largeMap||(!dx&&!dy))return;
 const rate=(isTouch?(portrait?3.43:2.69)/Math.max(245,Math.min(W,H)):.00258)*mix(1,p.gun===2?.265:.54,p.aim)*prefs.sensitivity/100;
 const yaw=clamp(dx*rate,-1.15,1.15),pitch=clamp(-dy*rate,-.97,.97);
 p.yaw+=yaw;p.pitch=clamp(p.pitch+pitch,-1.31,1.31);p.sx=clamp(p.sx+yaw*3,-1,1);p.sy=clamp(p.sy-pitch*3,-1,1)
}
function inputHit(x,y){
 if(m.largeMap||x<144*U&&y<126*U)return 'map';
 let key='',best=1e3;
 for(const k in pos){if(btn[k].hidden)continue;const a=pos[k],d=Math.hypot(x-a.x,y-a.y);if(d<Math.max(a.r+5*U,20)&&d/a.r<best){key=k;best=d/a.r}}
 return key
}
ui.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'||state!=='play'||editing)return;
 e.preventDefault();if(!touch){touch=true;layout()}
 const x=e.clientX,y=e.clientY,id=e.pointerId;if(m.drop){tickDrop(10);return}
 if(m.largeMap&&m.royale)royalePing(x/U,y/U);
 let key=inputHit(x,y);
 if(key==='pause'||key==='map'){press(key);return}
 if(m.royale&&m.online&&m.dead)return cyclePartyView();
 if(!p||p.hp<=0)return;try{ui.setPointerCapture(id)}catch{}
 if(!key)key=(prefs.left?x>W*.56:x<W*.44)&&y>H*.34&&joyPointer===null?'joy':'look';
 if(key==='joy'&&joyPointer!==null)key='look';
 const point={key,x,y};pointers.set(id,point);
 if(key==='joy'){
  joyPointer=id;const q=pos.joy;
  if(Math.hypot(x-q.x,y-q.y)<q.r*1.24){point.x=q.x;point.y=q.y}
  else{point.x=clamp(x,q.r,W-q.r);point.y=clamp(y,q.r,H-q.r);btn.joy.style.left=point.x+'px';btn.joy.style.top=point.y+'px'}
  joy(x-point.x,y-point.y)
 }else if(key!=='look'){btn[key].classList.add('active');press(key);updateInput()}
},{passive:false});
ui.addEventListener('pointermove',e=>{
 const a=pointers.get(e.pointerId);if(!a||state!=='play'||m.largeMap)return;
 e.preventDefault();if(a.key==='joy')joy(e.clientX-a.x,e.clientY-a.y);
 else if(['look','fire','aim'].includes(a.key)){look(e.clientX-a.x,e.clientY-a.y,true);a.x=e.clientX;a.y=e.clientY}
},{passive:false});
function release(e){
 const a=pointers.get(e.pointerId);if(!a)return;pointers.delete(e.pointerId);
 if(a.key==='joy'){joyPointer=null;joy(0,0);btn.joy.style.left=pos.joy.x+'px';btn.joy.style.top=pos.joy.y+'px'}
 if(a.key!=='sprint')btn[a.key]?.classList.remove('active');
 else if(e.type==='pointercancel')setSprintLock(false);
 updateInput()
}
for(const k of ['pointerup','pointercancel','lostpointercapture'])ui.addEventListener(k,release);
ui.oncontextmenu=e=>e.preventDefault();
ui.onmousedown=e=>{
 if(state!=='play'||editing||e.sourceCapabilities?.firesTouchEvents)return;e.preventDefault();
 const key=document.pointerLockElement===ui?'':inputHit(e.clientX,e.clientY);
 if(m.drop){tickDrop(10);return}
 if(m.largeMap&&m.royale&&document.pointerLockElement!==ui)royalePing(e.clientX/U,e.clientY/U);
 if(m.largeMap||key==='map'){press('map');return}
 if(key==='pause'){pause();return}
 if(m.royale&&m.online&&m.dead)return cyclePartyView();
 if(!p||p.hp<=0)return;lockPointer();
 if(!e.button){mouseFire=true;press('fire')}if(e.button===2)mouseAim=true;updateInput()
};
window.addEventListener('mousemove',e=>{if(document.pointerLockElement===ui||mouseFire||mouseAim)look(e.movementX,e.movementY,false)});
window.addEventListener('mouseup',e=>{if(!e.button)mouseFire=false;if(e.button===2)mouseAim=false;updateInput()});
ui.onwheel=e=>{if(state==='play'&&!m.largeMap&&!m.dead)cycleWeapon(e.deltaY>0?1:-1)};
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state==='play'&&!touch)pause()});
const keys={KeyC:'slide',ControlLeft:'slide',Space:'jump',KeyR:'reload',KeyF:'swap',KeyG:'smoke',KeyQ:'echo'};
window.addEventListener('keydown',e=>{
 const k=e.code;if(e.ctrlKey&&k!=='ControlLeft'||e.altKey||e.metaKey||e.repeat)return;
 if(k==='Escape'){if(!document.pointerLockElement)backAction();return}
 if(k==='KeyP'&&(state==='play'||state==='pause')){press('pause');return}
 if(state!=='play'||editing)return;
 if(k==='KeyV'){toggleView();return}
 if(k==='KeyM'){press('map');return}
 if(m.drop){if(k==='Space')tickDrop(10);return}
 if(m.largeMap||!keys[k]&&!/^(Digit[1234]|Key[WASDX]|ShiftLeft|ShiftRight)$/.test(k))return;
 e.preventDefault();
 if(k==='KeyW'&&!held.KeyW&&p.hp>0){
  if(e.timeStamp-lastForward<300){press('sprint');lastForward=-Infinity}
  else lastForward=e.timeStamp
 }
 if(k==='KeyS'){setSprintLock(false);lastForward=-Infinity}
 held[k]=true;if(keys[k])press(keys[k]);else if(k.startsWith('Digit')&&p.hp>0)switchGun(+k.slice(-1)-1)
});
window.addEventListener('keyup',e=>{delete held[e.code]});window.addEventListener('blur',resetInput);layout();
