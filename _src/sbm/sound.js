function matchClimate(){return typeof m!=='undefined'&&m?.royale&&state!=='home'?5:prefs.region}
// STRIKEBOUND MOBILE • Original boot Foley and locally synthesised effects. No streaming.
// Render the transients, shock waves and exterior reflections once, then reuse
// AudioBuffers. A burst only costs one lifetime-limited voice per shot.
function makeAudio(){
 let ctx,master,limiter,coast,rotor,rainBed,flightGain=0,running=false,on=true,unsupported=false;
 const cache=new Map(),voices=new Set(),tau=Math.PI*2,sin=Math.sin,exp=Math.exp;
 const sr=24000,clip=(a,lo=0,hi=1)=>Math.max(lo,Math.min(hi,a));
 let seed=533143,side=1;
 const white=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1);
 function samples(n){return new Float32Array(Math.ceil(sr*n))}
 function store(key,a,max=0){
  const b=ctx.createBuffer(1,a.length,sr),ch=b.getChannelData(0);
  if(max>0){
   let peak=.001;for(let i=0;i<a.length;i++)peak=Math.max(peak,Math.abs(a[i]));
   const scale=max/peak;for(let i=0;i<a.length;i++)ch[i]=a[i]*scale;
  }else ch.set(a);
  cache.set(key,b);return b
 }
 function add(a,start,duration,fn){
  const i0=(start*sr)|0,i1=Math.min(a.length,i0+Math.ceil(duration*sr));
  for(let i=i0;i<i1;i++)a[i]+=fn((i-i0)/sr)
 }
 function noise(a,at,length,amp,cut=2900,hp=250,attack=.0006){
  let low=0,bass=0;
  const c=1-exp(-tau*cut/sr),h=1-exp(-tau*hp/sr);
  add(a,at,length,t=>{
   low+=(white()-low)*c;bass+=(low-bass)*h;
   return amp*(low-bass)*exp(-5*t/length)*Math.min(1,t/attack)
  })
 }
 function knock(a,at,f,drop,amp,len,decay){
  add(a,at,len,t=>amp*sin(tau*(t*f+drop*decay*(1-exp(-t/decay))))*exp(-5.6*t/len))
 }
 function clack(a,at,amp=1,ratio=1){
  noise(a,at,.043,amp*.8,6100*ratio,950*ratio);
  knock(a,at,365*ratio,467,amp*.34,.03,.003);
  knock(a,at+.001,1676*ratio,65,amp*.13,.071,.006);
  knock(a,at+.002,3550*ratio,10,amp*.057,.056,.001)
 }
 function pump(a,at,w){
  noise(a,at,.101,.39*w,4750,600,.016);
  for(let j=0;j<6;j++)noise(a,at+j*.012,.018,.14*w,2600+j*370,510);
  clack(a,at+.082,.56*w,.74);clack(a,at+.099,.18*w,1.3)
 }
 function gun(id){
  // Bass centre, pressure drop, decay, crack colour, reflections and tail.
  const [base,drop,dur,bite,tail,room]=[
   [115,242,.146,6950,.58,.34],[169,286,.087,8390,.4,.21],
   [78,327,.243,8670,1.06,.52],[88,174,.264,4570,.83,.46]
  ][id];
  const a=samples(tail),low=id===3?1.37:1;
  clack(a,0,.4,1+id*.12);
  noise(a,.0011,.023,1.95,bite,1050);
  noise(a,.0017,dur*.83,1.17,2300+id*180,335);
  noise(a,.002,dur*1.16,1.6*low,710,84);
  knock(a,.0017,base,drop,.8*low,dur,.0095);
  knock(a,.0037,base*.61,drop*.73,.48,dur*1.22,.019);
  knock(a,.002,base*1.88,drop*2,.38,dur*.57,.005);
  if(id===3)for(let i=0;i<7;i++)noise(a,.002+i*.0031,.073,.5,1900+2900*Math.abs(white()),280);
  if(id===2)noise(a,.004,.025,1.4,9950,2450);
  // Irregular reflections from stone walls followed by a diffuse outdoor decay.
  const model=a.slice(0,Math.floor(sr*.095));
  for(const [delay,level,rate] of [[.037,.51,.72],[.065,.42,.56],[.103,.33,.33],[.157,.24,.23],[.221,.16,.2]]){
   let y=0,off=Math.floor((delay+white()*.004)*sr);
   for(let i=0;i<model.length;i++){y+=(model[i]-y)*rate;a[off+i]+=room*level*y}
  }
  noise(a,.028,tail-.03,.91*room,1600,90,.034);
  noise(a,.078,tail-.08,.94*room,532,67,.05);
  if(id===3){pump(a,.158,.7);pump(a,.347,.83)}
  else {
   clack(a,id===2?.25:.035,.21,.77);
   if(id===2)pump(a,.361,.48)
  }
  // Saturation shapes the muzzle transient. A separate low-passed variant
  // retains the distant report without piling up bright high frequencies.
  const far=new Float32Array(a.length);let y=0,z=0,last=0,dc=0;
  for(let i=0;i<a.length;i++){
   const s=Math.tanh(a[i]*1.59),hp=s-last+.991*dc;last=s;dc=hp;a[i]=hp;
   y+=(hp-y)*.41;z+=(y-z)*.34;far[i]=.78*z+.22*y;
  }
  store('g'+id,a,.94);store('f'+id,far,.79)
 }
 function cueBuffer(key){
  if(cache.has(key))return cache.get(key);
  let a;
  switch(key){
   case 'vault':a=samples(.57);noise(a,0,.49,.32,1700,191,.062);knock(a,.08,104,158,.52,.21,.012);noise(a,.15,.3,.19,3905,118,.026);break;
   case 'tin':a=samples(.26);clack(a,0,.35,.92);knock(a,0,1230,81,.115,.18,.003);break;
   case 'pass':a=samples(.24);noise(a,0,.23,.88,6900,1155,.026);knock(a,.003,615,1812,.12,.09,.021);break;
   case 'rock':a=samples(.29);noise(a,0,.095,.82,5970,260);for(let k=1;k<10;k++)noise(a,.016*k,.074,.26/k,6800,750);break;
   case 'click':a=samples(.076);clack(a,0,.26,1.7);break;
   case 'empty':a=samples(.12);clack(a,0,.44,.94);clack(a,.025,.28,1.15);break;
   case 'swap':a=samples(.4);noise(a,0,.34,.33,2000,132,.058);clack(a,.123,.57,.64);clack(a,.251,.34,1.1);break;
   case 'reload':a=samples(1.58);
    noise(a,0,.365,.32,1706,95,.032);
    clack(a,.23,.49,1.12);pump(a,.31,.71);noise(a,.55,.52,.23,2666,371,.08);
    clack(a,1.088,.58,.7);knock(a,1.098,127,273,.44,.149,.007);pump(a,1.206,.93);break;
   case 'reload12':a=samples(2.24);
    noise(a,0,.34,.28,1839,230,.042);
    for(let j=0;j<3;j++){const at=.429+j*.551;noise(a,at,.22,.39,2313,268,.028);clack(a,at+.121,.54,.65);clack(a,at+.164,.31,1.16)}
    pump(a,2,.76);break;
   case 'hit':a=samples(.13);noise(a,0,.082,.55,8332,1427);knock(a,0,254,304,.51,.1,.012);clack(a,.016,.45,1.28);break;
   case 'head':a=samples(.35);clack(a,0,.8,1.76);knock(a,0,1758,362,.32,.223,.012);knock(a,.012,711,245,.22,.17,.018);break;
   case 'kill':a=samples(.36);noise(a,0,.136,.73,7300,633);knock(a,0,96,446,.55,.267,.015);clack(a,.03,.56,1.4);knock(a,.024,1312,474,.3,.242,.014);break;
   case 'hurt':a=samples(.37);noise(a,0,.145,.86,1890,111);knock(a,0,59,195,.64,.25,.022);noise(a,.04,.29,.42,510,45);break;
   case 'collect':a=samples(.46);clack(a,0,.48,.96);knock(a,.008,1238,-768,.24,.277,.048);noise(a,.079,.37,.23,4490,1860);break;
   case 'slide':a=samples(.744);noise(a,0,.72,.41,2342,122,.05);noise(a,.048,.64,.62,489,69,.09);
    for(let j=0;j<23;j++)noise(a,Math.abs(white())*.412,.039,.11,4205,1087);break;
   case 'smoke':a=samples(1.54);clack(a,0,.45,.67);knock(a,.001,82,149,.49,.189,.02);noise(a,.013,1.5,.59,4965,411,.03);break;
   case 'echo':a=samples(1.12);noise(a,0,1,.31,1055,120,.019);
    for(let j=0;j<4;j++){knock(a,j*.184,1533,-1182,.27*Math.pow(.59,j),.37,.038);knock(a,j*.184,71,290,.48*Math.pow(.52,j),.34,.022)}break;
   case 'win':case 'lose':{
    const rising=key==='win';a=samples(1.33);
    noise(a,0,.62,.57,2052,115,.115);clack(a,.197,.54,.67);
    knock(a,.194,66,181,.57,1.05,.073);
    knock(a,.085,rising?1142:98,rising?-930:883,.23,.81,.148);
    noise(a,.175,1.1,.27,6721,1550);break
   }
   default:return null
  }
  return store(key,a)
 }
 function continuous(flapping){
  const a=samples(flapping?3:8);
  let low=0,hi=0,band=0,phase=0;
  for(let i=0;i<a.length;i++){
   let t=i/sr,n=white();
   low+=(n-low)*.018;hi+=(n-hi)*.28;band+=(n-band)*.065;
   if(flapping){
    phase=tau*19*t+.152*sin(tau*t/3);
    const pulse=(.49+.51*sin(phase))**2;
    a[i]=(.18+.82*pulse)*(.47*band+.14*hi+.29*low)+.09*sin(phase*4)+.04*sin(phase*8)+.021*sin(phase*29)+.19*pulse*sin(phase*3)
   }else{
    let wave=.52+.27*sin(t*tau*.25+sin(t*tau*.375))+.14*sin(t*tau*.625);
    a[i]=(.37*low+.056*band+.028*hi)*wave
   }
   a[i]*=Math.min(1,i/260,(a.length-i)/260)
  }
  const g=ctx.createGain(),s=ctx.createBufferSource();g.gain.value=0;s.buffer=store(flapping?'rotor':'wind',a);
  s.loop=true;s.connect(g);g.connect(master);s.start();return g
 }
 function target(param,v,delay=.04){
  const t=ctx.currentTime;param.cancelScheduledValues(t);param.setTargetAtTime(v,t,delay)
 }
 function beds(){
  if(!ctx)return;
  if(!coast&&running){coast=continuous(false);rotor=continuous(true)}
  if(!rainBed&&running&&matchClimate()===2){
   const a=samples(5),gain=ctx.createGain(),src=ctx.createBufferSource();
   let s=0;
   for(let i=0;i<a.length;i++){
    const w=white();s+=(w-s)*.105;a[i]=(.19*s+.016*w)*Math.min(1,i/320,(a.length-i)/320)
   }
   for(let k=0;k<262;k++)noise(a,Math.abs(white())*4.85,.08,.035,5240,932);
   src.buffer=store('rain',a);src.loop=true;gain.gain.value=0;src.connect(gain);gain.connect(master);src.start();rainBed=gain
  }
  if(rainBed)target(rainBed.gain,running&&matchClimate()===2?.47:0,.17);
  if(coast)target(coast.gain,running?.82:0,.21);
  if(rotor)target(rotor.gain,running?flightGain*.62:0,.19)
 }
 function unlock(){
  if(unsupported)return;
  try{
   if(!ctx){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){unsupported=true;return}
    ctx=new Audio({latencyHint:'interactive'});
    master=ctx.createGain();master.gain.value=on?.78:0;
    limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-11;limiter.knee.value=7;limiter.ratio.value=5;limiter.attack.value=.003;limiter.release.value=.152;
    master.connect(limiter);limiter.connect(ctx.destination);beds()
   }
   if(ctx.state!=='running')ctx.resume()?.catch(()=>{});
  }catch(_){unsupported=true;ctx=null}
 }
 function play(b,vol,pan=0,rate=1,combat=false){
  if(!ctx||!on||!b||vol<.005)return;
  if(voices.size>25&&vol<.3)return;
  if(voices.size>=38){const oldest=voices.values().next().value;oldest.stop();voices.delete(oldest)}
  const source=ctx.createBufferSource(),g=ctx.createGain();source.buffer=b;source.playbackRate.value=rate;source.connect(g);
  g.gain.value=vol;
  let pos=null;
  if(pan&&ctx.createStereoPanner){pos=ctx.createStereoPanner();pos.pan.value=clip(pan,-1,1);g.connect(pos);pos.connect(master)}
  else g.connect(master);
  voices.add(source);
  source.sceneVoice=combat;
  source.onended=()=>{voices.delete(source);source.disconnect();g.disconnect();if(pos)pos.disconnect()};
  source.start()
 }
 function enable(value){
  on=!!value;
  if(!ctx)return;
  target(master.gain,on?.78:0,.018);
  if(!on)for(const s of voices)s.stop()
 }
 function ambient(value){
  running=!!value;if(!running){
   flightGain=0;
   for(const s of voices)if(s.sceneVoice)s.stop()
  }
  beds()
 }
 let menuPlayer;
 function menu(active,next=false,hidden=false){
  if(!ctx||!ctx.decodeAudioData)return;
  if(!menuPlayer)menuPlayer=makeMenuMusic(ctx,master);
  menuPlayer(active&&on?clip(prefs.musicVolume/100):0,next,hidden)
 }
 let current=0;
 function shot(id=0,volume=1,pan=0){
  if(!ctx||!on)return;
  id=clip(id|0,0,3);volume=clip(volume);
  if(volume<=.012)return;
  if(volume>.93)current=id;
  if(!cache.has('g'+id))gun(id);
  const far=volume<.61;
  play(cache.get((far?'f':'g')+id),volume*(id===1?.78:.94),pan,1+white()*.041-(far?.055:0),true)
 }
 // Companded original boot recordings. Decode once at the first use
 // of a take on a surface. A step then needs only a single Web Audio voice.
 const lastBoot=[-1,-1],curve=new Float32Array(256);
 for(let i=0;i<256;i++)curve[i]=Math.sign(i-128)*(Math.pow(256,Math.abs(i-128)/127)-1)/255;
 function footBuffer(region,idx){
  const id='boot'+region+'-'+idx;
  if(cache.has(id))return cache.get(id);
  const pcm=atob(bootTakes[idx]),rate=16000;
  const buf=ctx.createBuffer(1,pcm.length,rate),out=buf.getChannelData(0);
  // Less high-end on soft ground. The short scuff sits under the heel,
  // never an additional impact, loop, or pitched tone.
  const brightness=[.75,.58,.69,.44,.36,.83,.49,.79][region]??.68;
  const grit=[.036,.12,.072,.145,.18,.034,.14,.061][region]??.06;
  let mid=0,bass=0,air=0;
  for(let i=0;i<out.length;i++){
   const y=curve[pcm.charCodeAt(i)];
   mid+=brightness*(y-mid);bass+=.095*(mid-bass);
   air+=.43*((y-mid)-air);
   out[i]=.8*mid+.2*bass+grit*air;
   if(i>550&&i<2500)out[i]+=grit*(out[i-480]-bass*.22)*Math.sin(Math.PI*(i-550)/1950)
  }
  cache.set(id,buf);return buf
 }
 function step(speed=2,landing=false,force=0,foot=0){
  if(!ctx||!on||!prefs.footVolume)return;
  const region=matchClimate(),soft=region===1||region===3||region===4||region===6;
  side=foot||-side;
  const bank=soft?1:0;
  // Draw from six variations without repeating the prior heel strike.
  const j=(lastBoot[bank]+1+Math.floor((white()+1)*2.5))%6;
  lastBoot[bank]=j;
  const pace=clip((speed-1.25)/6.9);
  const gain=(landing?.47+.08*clip(force):.33+.16*pace)*(1+white()*.044)*clip(prefs.footVolume/100);
  const rate=landing?.88:1+white()*.045+.085*pace-(soft?.043:0);
  play(footBuffer(region,bank*6+j),gain,.046*side,rate,true)
 }
 function cue(key,id){
  if(!ctx||!on)return;
  if(key==='reload'&&id===undefined&&typeof p!=='undefined'&&p)id=p.gun;
  const index=id??current;
  const k=key==='reload'&&index===3?'reload12':key;
  const b=cueBuffer(k);
  if(b)play(b,k==='click'?.52:k==='hit'?.64:(k==='slide'||k==='vault')?.34*clip(prefs.footVolume/60,0,1.4):.86,0,k==='reload'?[.94,1.155,.73][index]||1:1,k!=='click'&&k!=='win'&&k!=='lose')
 }
 function helicopter(volume){
  let v=clip(Number(volume)||0);
  if(Math.abs(v-flightGain)<.012&&v!==0||v===flightGain)return;
  flightGain=v;if(running&&rotor)target(rotor.gain,.62*v,.12)
 }
 function pass(pan){if(ctx&&on)play(cueBuffer('pass'),.38,pan||white(),1+white()*.08,true)}
 function impact(region,d){if(ctx&&on)play(cueBuffer(region===4||region===2||region===7?'tin':'rock'),.35/(1+d*.09),white()*.15,1+white()*.14,true)}
 return {unlock,enable,menu,ambient,shot,step,cue,helicopter,pass,impact}
}
