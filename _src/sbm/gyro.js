// Use angular velocity, not absolute heading. No magnetic north, yaw jumps or camera recentering.
const {gyroSettings,attachGyroSettings,gyroStart,gyroStop,gyroTick}=(()=>{
 const modes=['KAPALI','NİŞANDA','SÜREKLİ'];
 prefs.gyro=[1,2].includes(prefs.gyro)?prefs.gyro:0;
 prefs.gyroSensitivity=Number.isFinite(prefs.gyroSensitivity)?clamp(prefs.gyroSensitivity,25,250):100;
 let granted=false,version=0,listening=false,testing=false,watchdog=0,calibration=0;
 let last=0,ready=false,biasX=0,biasY=0,sample=null;
 let orientation=null,yaw=0,pitch=0;

 function unsupported(){
  if(window.isSecureContext===false)return 'Jiroskop için oyunu HTTPS üzerinden aç.';
  if(!window.DeviceMotionEvent)return 'Bu tarayıcı hareket sensörünü desteklemiyor.';
  return '';
 }
 function needsTap(){return !granted&&typeof window.DeviceMotionEvent?.requestPermission==='function'}
 function gyroSettings(){
  return '<div class="row"><h3>Jiroskop</h3><div class="opts" role="group" aria-label="Jiroskop">'+
   modes.map((name,i)=>'<button id="gyro'+i+'" class="opt">'+name+'</button>').join('')+'</div></div>'+
   '<div class="row" id="gyroRow"><h3>Jiroskop hassasiyeti <span class="hot" id="ngyroSensitivity">%'+prefs.gyroSensitivity+'</span></h3>'+
   '<input type="range" aria-label="Jiroskop hassasiyeti" id="gyroSensitivity" data-k="gyroSensitivity" min="25" max="250" step="5" value="'+prefs.gyroSensitivity+'"></div>'+
   '<div class="row"><p id="gyroStatus" role="status" class="cold" style="flex:1 1 14rem"></p>'+
   '<button class="opt" style="white-space:nowrap" id="gyroCal">KALİBRE ET</button></div>'
 }
 function status(text){
  if(panel!=='settings'||!$('gyroStatus'))return;
  modes.forEach((_,i)=>{
   const b=$('gyro'+i),active=i===prefs.gyro;
   b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))
  });
  $('gyroRow').hidden=!prefs.gyro;
  $('gyroCal').hidden=!ready;
  $('gyroCal').disabled=!!sample;
  $('gyroStatus').textContent=text
 }
 function attachGyroSettings(){
  gyroStop();
  modes.forEach((_,i)=>$('gyro'+i).onclick=()=>select(i));
  $('gyroCal').onclick=calibrate;
  $('gyroSensitivity').oninput=e=>{
   prefs.gyroSensitivity=+e.target.value;
   $('ngyroSensitivity').textContent='%'+prefs.gyroSensitivity;save()
  };
  const issue=unsupported();
  if(issue||!prefs.gyro)status(issue||'Telefonu hareket ettirerek nişan almak için bir mod seç.');
  else if(needsTap())status('Hareket izni için seçili moda tekrar dokun.');
  else listen(true)
 }
 function clearMotion(){orientation=null;yaw=pitch=0}
 function gyroStop(){
  version++;
  if(listening)window.removeEventListener('devicemotion',motion);
  clearInterval(watchdog);clearTimeout(calibration);
  listening=testing=ready=false;sample=null;last=0;clearMotion()
 }
 function fail(text){
  const inGame=state==='play'&&!testing;
  gyroStop();prefs.gyro=0;save();
  if(inGame&&m)notice(text,3.5);else status(text)
 }
 async function select(mode){
  gyroStop();
  if(!mode){prefs.gyro=0;save();status('Jiroskop kapalı.');return}
  const issue=unsupported();
  if(issue){fail(issue);return}
  if(needsTap()){
   const id=version;
   status('Hareket izni bekleniyor…');
   let permission;
   // iOS requires this call in the original tap, before any await.
   try{permission=await window.DeviceMotionEvent.requestPermission()}catch{}
   if(id!==version||panel!=='settings')return;
   if(permission!=='granted'){fail('Hareket izni verilmedi. Tarayıcının site izinlerini kontrol et.');return}
   granted=true
  }
  prefs.gyro=mode;save();listen(true)
 }
 function gyroStart(){
  gyroStop();
  if(!prefs.gyro||state!=='play')return;
  const issue=unsupported();
  if(issue){fail(issue);return}
  if(needsTap()){notice('Jiroskop izni için Ayarlar’da seçili moda dokun.',3.5);return}
  listen(false)
 }
 function listen(probe){
  testing=probe;last=performance.now();
  if(probe)status('Jiroskop verisi bekleniyor…');
  window.addEventListener('devicemotion',motion,{passive:true});listening=true;
  watchdog=setInterval(()=>{
   if(testing&&panel!=='settings'||!testing&&state!=='play'||document.hidden){gyroStop();return}
   if(performance.now()-last>=2500)fail('Jiroskop verisi alınamadı. Dokunmatik kontroller etkin.')
  },500)
 }
 function calibrate(){
  if(!testing||!ready||sample)return;
  sample={n:0,x:0,y:0,moved:false};
  status('Telefonu 1 saniye sabit tut.');
  calibration=setTimeout(()=>{
   const s=sample;sample=null;
   if(!s||panel!=='settings')return;
   if(s.n<6||s.moved){status('Kalibrasyon başarısız. Telefonu sabit tutup tekrar dene.');return}
   biasX=s.x/s.n;biasY=s.y/s.n;
   status('Kalibrasyon tamamlandı.')
  },1000)
 }
 function aiming(){
  return state==='play'&&p&&p.hp>0&&!editing&&!m.dead&&!m.largeMap&&
   (prefs.gyro===2||ads&&!p.vault&&!p.slide&&!p.reload&&!p.swap)
 }
 function angle(){
  const a=window.screen?.orientation?.angle??window.orientation??0;
  return ((a%360)+360)%360
 }
 function motion(e){
  const r=e.rotationRate;
  if(!r||!Number.isFinite(r.beta)||!Number.isFinite(r.gamma))return;
  const now=performance.now(),gap=now-last;
  last=now;
  if(testing){
   if(panel!=='settings'){gyroStop();return}
   if(!ready){
    ready=true;
    status(prefs.gyro===1?'Jiroskop hazır. Yalnızca nişan alırken çalışır.':'Jiroskop hazır. Bakışını telefonla yönlendirebilirsin.')
   }
   if(sample){
    sample.n++;sample.x+=r.beta;sample.y+=r.gamma;
    if(Math.hypot(r.beta,r.gamma)>3)sample.moved=true
   }
   return
  }
  if(!aiming()){clearMotion();return}
  const a=angle();
  if(a!==orientation||gap>120){clearMotion();orientation=a;return}
  // Integrate each fresh reading once. A delayed sensor or dropped frame must never replay a turn.
  const dt=clamp(gap,0,50)*.001;
  let x=clamp(r.beta-biasX,-720,720),y=clamp(r.gamma-biasY,-720,720);
  const speed=Math.hypot(x,y);
  if(speed<.35)return;
  const k=(1-.35/speed)*dt*Math.PI/180;
  // Rotate the two device axes into screen coordinates. Positive pitch looks up, yaw looks right.
  switch(a){
   case 90: pitch-=y*k;yaw-=x*k;break;
   case 180:pitch-=x*k;yaw+=y*k;break;
   case 270:pitch+=y*k;yaw+=x*k;break;
   default: pitch+=x*k;yaw-=y*k
  }
 }
 function gyroTick(dt){
  if(!listening||testing||orientation===null)return;
  if(!aiming()||performance.now()-last>120||orientation!==angle()){clearMotion();return}
  if(Math.abs(yaw)+Math.abs(pitch)<1e-7){yaw=pitch=0;return}
  // A short exponential filter spreads sensor updates across frames, preserving their total angle.
  const f=1-Math.exp(-95*dt),gain=f*prefs.gyroSensitivity*.01*mix(1,p.gun===2?.265:.54,p.aim);
  const dx=yaw*gain,dy=pitch*gain;
  yaw*=1-f;pitch*=1-f;
  p.yaw+=dx;p.pitch=clamp(p.pitch+dy,-1.31,1.31);
  p.sx=clamp(p.sx+dx*3,-1,1);p.sy=clamp(p.sy-dy*3,-1,1)
 }
 return {gyroSettings,attachGyroSettings,gyroStart,gyroStop,gyroTick}
})();
