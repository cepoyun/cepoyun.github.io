// All previews reuse match geometry, materials and the renderer. Only draw on changes.
function chooseRegion(){
 const sub=['Radar üssü ve kıyı rıhtımları','Demiryolu köprüsü ve maden','Yağmurlu kavşak ve metro','Şelale ve orman kalıntıları','Karlı tersane ve yük vinçleri','Saat kulesi ve dar çarşı sokakları','Kereste sahası ve gözetleme kulesi','Panel sıraları ve alıcı kule'];
 dialog('region','HARİTA SEÇ','<div class="locationList">'+maps.map((name,i)=>{
  const active=i===prefs.region;
  return '<button class="location '+(active?'on':'')+'" data-map="'+i+'" aria-pressed="'+active+'">'+
   '<span class="tag">0'+(i+1)+(active?' &nbsp; SEÇİLİ':i===6||i===7?' &nbsp; YENİ':'')+'</span><strong>'+name+'</strong><span class="sub">'+sub[i]+'</span></button>'
 }).join('')+'</div>');
 $('content').querySelectorAll('.location').forEach((b,i)=>b.onclick=()=>{prefs.region=i;save();refresh();close()})
}
let endInspection=()=>{};
function inspectWeapons(){
 const cards=guns.map(g=>'<button class="glass"><strong>'+g.name+'</strong><small>'+g.desc+'</small></button>').join('');
 dialog('gun','TEÇHİZAT','<div class="inspector"><div class="rack">'+cards+'</div><div class="armory"><canvas id="spin" aria-label="3B silah modeli"></canvas><div id="tip">'+icon('move')+' DÖNDÜRMEK İÇİN SÜRÜKLE</div><div class="stats" id="spec"></div><button class="main" id="equip"></button></div></div>');
 const spin=$('spin'),context=spin.getContext('2d'),buttons=$('content').querySelectorAll('.rack button');
 const bench=new T.Scene(),lens=new T.PerspectiveCamera(25,2,.01,6),turn=new T.Group();
 const warm=new T.DirectionalLight(0xffecda,3.7),rim=new T.DirectionalLight(0xabdeff,4.75);
 warm.position.set(2,5,4);rim.position.set(-2,3,-4);
 bench.add(turn,warm,rim,new T.HemisphereLight(0xe8f7ff,0xc1b4a1,2.27));
 bench.background=new T.Color(0x243442);bench.userData.showcase=true;
 let drag=null,angle=0,elev=0,gun=prefs.gun,scheduled=0,piece,width=.95,height=.4;
 function schedule(){if(!scheduled)scheduled=requestAnimationFrame(display)}
 function display(){
  scheduled=0;if(panel!=='gun'||!piece||!spin.clientWidth)return;
  const ratio=Math.min(2,devicePixelRatio||1,1200/spin.clientWidth),w=Math.round(spin.clientWidth*ratio),h=Math.round(spin.clientHeight*ratio);
  if(spin.width!==w||spin.height!==h){spin.width=w;spin.height=h}
  if(field.width!==w||field.height!==h){renderer.setSize(w,h,false)}
  lens.aspect=w/h;lens.updateProjectionMatrix();
  // Keep the entire stock and muzzle inside the preview during vertical drag.
  const depth=Math.abs(Math.sin(angle)),tilt=Math.abs(Math.sin(elev));
  const heightFit=height*Math.cos(elev)+tilt*(depth*width+.098);
  lens.position.set(0,.014,Math.max(heightFit*2.63,width*2.67/lens.aspect)+depth*width*.41+.04);
  turn.rotation.set(elev,angle-pi/2,-.035,'XYZ');turn.position.y=-.007;
  renderer.clear();renderer.render(bench,lens);context.drawImage(field,0,0,w,h);
  const edge=context.createRadialGradient(w*.46,h*.47,h*.17,w*.46,h*.47,w*.68);
  edge.addColorStop(0,'#89c7ee05');edge.addColorStop(1,'#010913a8');
  context.fillStyle=edge;context.fillRect(0,0,w,h);
 }
 function select(i){
  const g=guns[i];gun=i;
  buttons.forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});
  $('equip').textContent=g.name+' İLE DONAN';
  $('spec').innerHTML=stat('HASAR',i===3?'9 × '+g.damage:g.damage)+stat('KAPASİTE',g.cap)+stat('ATIŞ/DK',Math.round(60/g.delay))+stat('YENİLEME',g.reload.toLocaleString('tr-TR')+' sn');
  try{
   graphics();arms.setWeapon(i);arms.update(.016,{time:0,dusk:false,region:prefs.region,ground:true});
   turn.clear();piece=arms.previewModel().clone();piece.visible=true;
   piece.traverse(o=>{if(o.isSprite||o.name==='aimPoint')o.visible=false});
   piece.scale.setScalar(.001);
   const box=new T.Box3();piece.updateMatrixWorld(true);
   piece.traverseVisible(o=>{if(o.isMesh)box.union(new T.Box3().setFromObject(o))});
   const c=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());height=size.y;width=size.z;
   piece.position.sub(c);turn.add(piece);angle=-.19;elev=.105;schedule()
  }catch(e){console.error(e);$('tip').textContent='ÖN İZLEME YÜKLENEMEDİ'}
 }
 spin.onpointerdown=e=>{spin.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId}};
 spin.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  angle+=(e.clientX-drag.x)*.012;elev=clamp(elev+(e.clientY-drag.y)*.012,-1,1);drag.x=e.clientX;drag.y=e.clientY;schedule()
 };
 spin.onlostpointercapture=()=>drag=null;
 buttons.forEach((b,i)=>b.onclick=()=>select(i));$('equip').onclick=()=>{prefs.gun=gun;save();refresh();close()};
 window.addEventListener('resize',schedule);
 endInspection=()=>{window.removeEventListener('resize',schedule);cancelAnimationFrame(scheduled);turn.clear();endInspection=()=>{}};
 select(gun)
}
