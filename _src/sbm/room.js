// Private matches use a star topology. Only the host chooses player IDs and teams.
var net=null;
function leaveRoom(){if(net)net.close()}

function openRoom(){
 leaveRoom();
 const op=prefs.operator;
 dialog('room','ÖZEL ODA  ·  15 ELEME  ·  3 DAKİKA',`
  <div class="roomIdentity">${mugshot(op)}
   <label><span>OYUNCU ADI</span><input id="roomNickname" maxlength="16" autocomplete="off" spellcheck="false"></label>
   <div><span>OPERATÖR</span><strong>${personnel[op][0]}</strong></div>
  </div>
  <div class="roomModes">
   <div><div class="roomMap location" data-map="${prefs.region}"><span>TAKIM MAÇI · 2–8 OYUNCU</span><strong>${maps[prefs.region]}</strong></div>
    <button class="main" id="roomHost">ODA KUR</button></div>
   <div><label for="roomCode"><span>DAVET KODU</span><input id="roomCode" inputmode="numeric" placeholder="8 haneli kod" maxlength="9" autocomplete="off"></label>
    <button class="glass btn" id="roomJoin">ODAYA KATIL</button></div>
  </div>
  <div id="roomStatus" role="status"></div>
  <div class="roomNote">PeerJS ile bağlantı kurulur. WebRTC üzerinden IP adresin diğer oyunculara görünebilir. Kodu yalnızca güvendiğin kişilerle paylaş.</div>`,()=>{leaveRoom();close()});
 const name=$('roomNickname'),code=$('roomCode');
 name.value=roomName(prefs.nickname)||personnel[op][0];
 name.onfocus=()=>name.select();
 code.onkeydown=e=>{if(e.key==='Enter')$('roomJoin').click()};
 function enter(host){
  if(net)return;
  const alias=roomName(name.value),pin=code.value.replace(/\s/g,'');
  if(!alias)return roomNotice('Oyuncu adında harf, rakam, boşluk, kısa çizgi veya alt çizgi kullan.');
  if(!host&&!/^\d{8}$/.test(pin))return roomNotice('8 haneli davet kodunu gir.');
  prefs.nickname=alias;save();
  connectRoom(host,pin,{name:alias,operator:op})
 }
 $('roomHost').onclick=()=>enter(true);
 $('roomJoin').onclick=()=>enter(false)
}
function roomName(s){
 if(typeof s!=='string')return '';
 s=s.normalize().trim().replace(/ +/g,' ');
 return /^(?=.*[\p{L}\p{N}])[\p{L}\p{N} _-]{1,16}$/u.test(s)?s:''
}
function roomNotice(text){
 if(panel==='room')$('roomStatus').textContent=text
}
function roomAlias(players,row){
 return players.some(p=>p.id!==row.id&&p.name===row.name)?row.name+' · '+(row.id+1):row.name
}
function showRoom(room,code){
 if(!$('roomInvite')){
  dialog('room','TAKIM MAÇI  ·  15 ELEME  ·  3 DAKİKA',`
   <div class="roomStrip">
    <div class="roomMap location" data-map="${room.region}"><span id="roomCount"></span><strong>${maps[room.region]}</strong></div>
    <label><span>DAVET KODU</span><input id="roomInvite" readonly value="${code}"></label>
    <button id="roomCopy" class="glass btn">KOPYALA</button>
   </div>
   <div class="roomTeams"></div>
   <div id="roomStatus" role="status"></div>
   <div class="actions"><button class="glass btn" id="roomExit">ODADAN AYRIL</button>${room.host?'<button class="main" id="roomLaunch">MAÇI BAŞLAT</button>':''}</div>`,
   ()=>{leaveRoom();close()});
  $('roomExit').onclick=()=>openRoom();
  const invite=$('roomInvite'),copy=$('roomCopy');
  invite.onclick=()=>invite.select();
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(code);copy.textContent='KOPYALANDI'}
   catch{if(invite.isConnected){invite.focus();invite.select();roomNotice('Seçili kodu kopyalamak için üzerine basılı tut.')}}
  }
 }
 const team=(t,title)=>`<div><span>${title}</span>${room.players.filter(x=>x.team===t).map(x=>`
  <div class="roomPlayer">${mugshot(x.operator)}
   <div><b>${roomAlias(room.players,x)}</b><small>${personnel[x.operator][0]}${!x.id?' · KURUCU':''}${x.id===room.id?' · SEN':''}</small></div>
  </div>`).join('')||'<div class="roomEmpty">Oyuncu bekleniyor…</div>'}</div>`;
 $('content').querySelector('.roomTeams').innerHTML=team(0,'TURKUAZ')+team(1,'TURUNCU');
 $('roomCount').textContent=room.players.length+' / 8 OYUNCU';
 if(room.host)$('roomLaunch').disabled=room.players.length<2;
 roomNotice(room.host?(room.players.length<2?'Kodu paylaş. Başlamak için bir oyuncu daha gerekli.':'Takımlar hazır. Maçı başlatabilir veya oyuncu bekleyebilirsin.'):'Kurucunun maçı başlatması bekleniyor.')
}

// Keep PeerJS's existing ICE services. Include TCP relay candidates on
// networks where UDP is restricted, without changing global library settings.
function roomTransport(defaults){
 if(!defaults?.iceServers)return {};
 const iceServers=defaults.iceServers.map(s=>{
  const urls=[].concat(s.urls);
  const extra=urls.filter(u=>/^turn:[^?]+$/.test(u)).map(u=>u+'?transport=tcp');
  return extra.length?{...s,urls:[...urls,...extra]}:s
 });
 return {config:{...defaults,iceServers}}
}
function connectRoom(host,code,me){
 const PeerClass=typeof Peer==='function'?Peer:globalThis.Peer;
 if(!PeerClass||!globalThis.RTCPeerConnection)return roomNotice('Bu tarayıcıda WebRTC kullanılamıyor.');
 if(host)code=String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000);
 const address='sbm-090-'+code,links=new Map();
 let peer,started=false,ready=false,checking=false;
 const room=net={
  host,id:host?0:-1,region:prefs.region,dusk:!!prefs.dusk,players:[],
  close(grace=0){
   if(net!==room)return;
   net=null;clearTimeout(deadline);
   for(const link of links.values())clearTimeout(link.timeout);
   links.clear();
   if(!peer)return;
   // A final reliable score packet can still be queued in WebRTC.
   if(grace>0)setTimeout(()=>peer.destroy(),grace);
   else peer.destroy()
  },
  disconnect(id){for(const [c,l] of links)if(l.id===id)drop(c)},
  send(obj){if(!host&&started)frame(obj)},
  broadcast(obj){if(host&&started)frame(obj)}
 };
 const deadline=setTimeout(()=>fail(checking?
  'Oda bulundu ancak oyuncular arasında bağlantı kurulamadı. Wi-Fi veya mobil veriyle tekrar dene.':
  ready?'Odaya ulaşılamadı. Kodu kontrol et ve kurucunun lobide olduğundan emin ol.':
  'Oda hizmetine ulaşılamadı. İnternet bağlantını kontrol et.'),26000);
 function fail(text){
  if(net!==room||started)return;
  room.close();openRoom();if(!host)$('roomCode').value=code;roomNotice(text)
 }
 function drop(c){
  const link=links.get(c);
  if(!link||net!==room)return;
  links.delete(c);clearTimeout(link.timeout);c.close();
  if(started){if(link.id>=0)onlineDrop(link.id)}
  else if(!host)fail('Oda kapandı veya bağlantı kesildi.');
  else if(link.id>=0)sync(false)
 }
 function write(c,data){
  if(!c.open||c.dataChannel?.bufferedAmount>512*1024)return drop(c);
  try{c.send(data)}catch{drop(c)}
 }
 function frame(obj){
  const raw=JSON.stringify({type:'game',obj});
  for(const [c,l] of links)if(l.id>=0)write(c,raw)
 }
 function sync(start){
  // Compact seats in the lobby only. Never reassign a disconnected player's slot in play.
  const players=[{...me,id:0,team:0}];
  for(const l of links.values())if(l.profile){
   l.id=players.length;
   players.push({...l.profile,id:l.id,team:l.id%2})
  }
  room.players=players;
  if(start&&players.length<2)return sync(false);
  started=start;
  for(const [c,l] of links)if(l.profile){
   write(c,JSON.stringify({type:'roster',players,id:l.id,region:room.region,dusk:room.dusk,start}));
   if(room.players!==players)return
  }
  if(start){onlineBegin();return}
  showRoom(room,code);
  $('roomLaunch').onclick=()=>{
   if(!started&&net===room)sync(true)
  }
 }
 function validProfile(x){
  return x&&typeof x.name==='string'&&x.name.length>0&&x.name.length<=16&&roomName(x.name)===x.name&&
   Number.isInteger(x.operator)&&x.operator>=0&&x.operator<personnel.length
 }
 function receive(c,raw){
  const link=links.get(c);
  if(!link||net!==room||!c.open)return;
  if(typeof raw!=='string'||raw.length>(started?32768:2048))return drop(c);
  let msg;try{msg=JSON.parse(raw)}catch{return drop(c)}
  if(!msg||typeof msg!=='object'||Array.isArray(msg))return drop(c);
  if(started){
   if(link.id<0||msg.type!=='game'||!msg.obj||typeof msg.obj!=='object'||Array.isArray(msg.obj))return drop(c);
   onlineReceive(link.id,msg.obj);return
  }
  if(host){
   if(link.profile||msg.type!=='join'||!validProfile(msg))return drop(c);
   clearTimeout(link.timeout);
   link.profile={name:msg.name,operator:msg.operator};
   sync(false);return
  }
  const {players,id,region,dusk,start}=msg;
  if(msg.type!=='roster'||!Array.isArray(players)||players.length<2||players.length>8||
     !Number.isInteger(id)||id<1||id>=players.length||typeof start!=='boolean'||typeof dusk!=='boolean'||
     !Number.isInteger(region)||region<0||region>=maps.length||
     !players.every((p,i)=>validProfile(p)&&p.id===i&&p.team===i%2)||
     players[id].name!==me.name||players[id].operator!==me.operator)return drop(c);
  clearTimeout(deadline);
  Object.assign(room,{players:players.map(({name,operator,id,team})=>({name,operator,id,team})),id,region,dusk});
  if(start){started=true;onlineBegin()}else showRoom(room,code)
 }
 function attach(c){
  if(!c)return fail('Odaya bağlanılamadı. Kodu kontrol et.');
  if(net!==room||started||links.size>=7||c.label!=='sbm-090'||c.serialization!=='raw'||!c.reliable||
    [...links.keys()].some(x=>x.peer===c.peer)||(!host&&c.peer!==address)){c.close();return}
  const link={id:host?-1:0};
  links.set(c,link);
  if(host)link.timeout=setTimeout(()=>drop(c),29000);
  c.on('iceStateChanged',phase=>{
   if(!host&&net===room&&!started&&!checking&&phase==='checking'){
    checking=true;roomNotice('Oda bulundu. Oyuncular arasında bağlantı kuruluyor…')
   }
  });
  c.on('open',()=>{
   if(!host&&links.has(c)){
    roomNotice('Bağlantı kuruldu. Takım bilgileri bekleniyor…');
    write(c,JSON.stringify({type:'join',...me}))
   }
  });
  c.on('data',raw=>receive(c,raw));
  c.on('close',()=>drop(c));c.on('error',()=>drop(c))
 }
 roomNotice(host?'Oda kuruluyor…':'Odaya bağlanılıyor…');
 for(const id of ['roomHost','roomJoin','roomNickname','roomCode'])$(id).disabled=true;
 try{
  // Avoid a separate HTTP round-trip to allocate guest IDs.
  const guestId=host?null:'sbm-g-'+Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('-');
  const defaults=typeof peerOptions!=='undefined'?peerOptions.defaultConfig:globalThis.peerjs?.util?.defaultConfig;
  peer=new PeerClass(host?address:guestId,roomTransport(defaults));
  peer.on('open',()=>{
   if(net!==room||ready)return;
   ready=true;
   if(host){clearTimeout(deadline);sync(false)}
   else {roomNotice('Davet kodu kontrol ediliyor…');attach(peer.connect(address,{label:'sbm-090',reliable:true,serialization:'raw'}))}
  });
  peer.on('connection',c=>host?attach(c):c.close());
  peer.on('call',call=>call.close());
  peer.on('disconnected',()=>fail('Oda hizmetine bağlantı kesildi. Yeniden dene.'));
  peer.on('error',err=>{
   if(host&&ready&&['peer-unavailable','webrtc'].includes(err.type))return;
   fail(err.type==='peer-unavailable'?'Oda bulunamadı. Kodu kontrol et.':'Bağlantı kurulamadı. Ağı kontrol edip yeniden dene.')
  })
 }catch{fail('Bağlantı başlatılamadı. Güncel bir tarayıcıyla yeniden dene.')}
}
