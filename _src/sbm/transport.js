// Same-origin tabs need no ICE candidates or media permissions. Filter each
// envelope by destination. Never treat a same-origin tab as a trusted host.
function socketTag(){
 return Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('')
}
const roomWire='sbm-100';
function localRoom(address,host,attach,onFound){
 if(typeof BroadcastChannel!=='function')return;
 let bus;
 try{bus=new BroadcastChannel(address)}catch{return}
 const id=host?address:'tab-'+socketTag(),peers=new Map();
 const send=(to,k,raw)=>bus.postMessage({from:id,to,k,raw});
 function accept(from){
  const handlers={};
  const c={peer:from,local:true,label:roomWire,serialization:'raw',reliable:true,open:true,
   on(k,fn){handlers[k]=fn},
   send(raw){if(c.open)send(from,1,raw)},
   close(quiet=false){
    if(!c.open)return;
    c.open=false;peers.delete(from);
    if(!quiet)send(from,2);
    handlers.close?.()
   }};
  peers.set(from,{c,handlers});
  if(host)send(from,0);
  attach(c)
 }
 bus.onmessage=({data:d})=>{
  if(!d||d.to!==id||typeof d.from!=='string'||(host?!/^tab-[0-9a-f]{32}$/.test(d.from):d.from!==address))return;
  const r=peers.get(d.from);
  if(!r&&d.k===0){
   if(!host&&!onFound())return;
   accept(d.from)
  }else if(r&&d.k===1)r.handlers.data?.(d.raw);
  else if(r&&d.k===2)r.c.close(true)
 };
 if(!host)send(address,0);
 return {close(){for(const {c} of peers.values())c.close();bus.close()}}
}

// Maintain the signalling socket separately from established data channels.
// Wi-Fi changes can interrupt discovery while a running match remains healthy.
function matchTransport(host,code,hooks){
 const PeerClass=typeof Peer==='function'?Peer:globalThis.Peer;
 const defaults=typeof peerOptions!=='undefined'?peerOptions.defaultConfig:globalThis.peerjs?.util?.defaultConfig;
 const address=roomWire+'-'+code;
 let peer,bus,closed=false,delay,timeout,retry,tries=0,reopens=0,linked=false,discovered=false,restoring=false;
 function cancel(){
  clearTimeout(delay);clearTimeout(timeout);clearTimeout(retry);retry=0
 }
 function stop(){
  const old=peer;peer=null;old?.destroy();
  bus?.close();bus=null
 }
 function failed(why){
  if(closed||linked&&!host)return;
  if(host&&discovered){hooks.offline();return}
  hooks.fail(why)
 }
 function dial(){
  if(closed||linked&&!host)return;
  if(!PeerClass||!globalThis.RTCPeerConnection)return failed('Bu tarayıcıda WebRTC kullanılamıyor. Güncel bir tarayıcıyla dene.');
  if(!host){
   bus?.close();bus=null;
   hooks.status(tries?'Bağlantı yenileniyor…':'Oda hizmetine bağlanılıyor…')
  }
  tries++;
  let p;
  try{
   p=peer=new PeerClass(host?address:'sbm-g-'+socketTag(),roomTransport(defaults));
  }catch{return failed('Bağlantı başlatılamadı. Güncel bir tarayıcıyla dene.')}
  function live(){return !closed&&p===peer}
  function reconnect(){
   if(!live()||!host||retry||p.destroyed)return;
   hooks.offline();
   retry=setTimeout(()=>{
    retry=0;if(!live()||p.open)return;
    try{p.reconnect()}catch{reconnect()}
   },Math.min(8500,800*2**Math.min(reopens++,4)))
  }
  p.on('open',()=>{
   if(!live())return;
   discovered=true;reopens=0;clearTimeout(retry);retry=0;
   if(host){
    clearTimeout(timeout);
    if(!bus)bus=localRoom(address,true,hooks.attach);
    hooks.ready()
   }else if(!linked){
    hooks.status(tries>1?'Odaya yeniden bağlanılıyor…':'Davet kodu kontrol ediliyor…');
    try{hooks.attach(p.connect(address,{label:roomWire,reliable:true,serialization:'raw'}))}
    catch{again()}
   }
  });
  p.on('connection',c=>live()&&host?hooks.attach(c):c.close());
  p.on('call',call=>call.close());
  p.on('disconnected',()=>{if(live()){if(host)reconnect();else if(!linked)again()}});
  p.on('error',e=>{
   if(!live())return;
   if(host&&discovered){
    if(['network','socket-error','socket-closed','unavailable-id'].includes(e.type))reconnect();
    return
   }
   if(e.type==='browser-incompatible')return failed('Bu tarayıcıda WebRTC kullanılamıyor.');
   if(e.type==='unavailable-id'&&host)return hooks.collision();
   if(e.type==='webrtc')return; // one bad ICE candidate need not break a healthy pair
   if(!linked)again(e.type==='peer-unavailable'?'Oda bulunamadı. Kodu ve iki cihazdaki oyun sürümünü kontrol et.':undefined)
  })
 }
 function again(why){
  if(closed||retry||linked)return;
  if(tries>=(restoring?8:3))return failed(why||'Odaya ulaşılamadı. Kodu, bağlantını ve oyun sürümünü kontrol et.');
  // Ignore events from the previous socket before its close propagates.
  clearTimeout(delay);retry=setTimeout(()=>{retry=0;dial()},Math.min(2200,tries*550));
  if(!host)hooks.reset();
  stop()
 }
 function connect(){
  tries=0;linked=false;discovered=false;
  timeout=setTimeout(()=>failed(restoring?'Bağlantı yenilenemedi. Odayı ve ağını kontrol et.':
   discovered?'Odaya bağlantı kurulamadı. Kodu kontrol et veya farklı bir ağla dene.':'Oda hizmeti yanıt vermedi. İnternet bağlantını kontrol et.'),restoring?13900:25000);
  if(!host)bus=localRoom(address,false,hooks.attach,()=>{
   if(closed||peer||linked)return false;
   clearTimeout(delay);return true
  });
  if(bus&&!host)delay=setTimeout(dial,180);else dial()
 }
 function reconnectNow(){
  if(host||closed||!linked)return;
  restoring=true;cancel();stop();connect()
 }
 return {address,connect,again,reconnectNow,
  connected(){linked=true;cancel()},
  close(grace){closed=true;cancel();if(grace>0)setTimeout(stop,grace);else stop()}
 }
}
