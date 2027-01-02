// Private matches use a star topology. Only the host chooses player IDs and teams.
var net=null;
function leaveRoom(){if(net)net.close()}
function roomCapacity(royale){return royale?4:8}

function openRoom(inviteCode,royale=false){
 leaveRoom();
 const op=prefs.operator;
 dialog('room','ÖZEL ODA',`
  <div class="roomIdentity">${mugshot(op)}
   <label><span>OYUNCU ADI</span><input id="roomNickname" maxlength="16" autocomplete="off" spellcheck="false"></label>
   <div><span>OPERATÖR</span><strong>${personnel[op][0]}</strong></div>
  </div>
  <div class="roomModes" role="group" aria-label="Kuracağın odanın oyun modu">
   <button class="roomMap location" data-map="${prefs.region}" id="roomTeam">
    <span>2–8 OYUNCU · 15 ELEME</span><strong>TAKIM MAÇI</strong><small>${maps[prefs.region]}</small>
   </button>
   <button class="roomMap location" data-map="veyra" id="roomRoyale">
    <span>2–4 OYUNCU + BOTLAR</span><strong>BATTLE ROYALE</strong><small>VEYRA · 32 KATILIMCI</small>
   </button>
  </div>
  <div class="roomControls">
   <button class="main" id="roomHost"></button>
   <input id="roomCode" aria-label="8 haneli davet kodu" inputmode="numeric" placeholder="Davet kodu" maxlength="128" autocomplete="off">
   <button class="glass btn" id="roomJoin">ODAYA KATIL</button>
  </div>
  <div id="roomStatus" role="status"></div>
  <div class="roomNote">Tüm cihazlarda v0.15.0 kullan. WebRTC üzerinden IP adresin diğer oyunculara görünebilir. Kodu yalnızca güvendiğin kişilerle paylaş.</div>`,()=>{leaveRoom();close()});
 const name=$('roomNickname'),code=$('roomCode');
 function chooseMode(br){
  royale=br;
  $('roomTeam').setAttribute('aria-pressed',String(!br));
  $('roomRoyale').setAttribute('aria-pressed',String(br));
  $('roomHost').textContent=br?'ROYALE ODASI KUR':'TAKIM ODASI KUR'
 }
 $('roomTeam').onclick=()=>chooseMode(false);
 $('roomRoyale').onclick=()=>chooseMode(true);
 chooseMode(royale);
 name.value=roomName(prefs.nickname)||personnel[op][0];
 if(typeof inviteCode==='string'&&/^\d{8}$/.test(inviteCode))code.value=inviteCode;
 name.onfocus=()=>name.select();
 function updateInvite(){
  const digits=code.value.trim().match(/(?:^|#oda=)(\d{8})$/);
  if(digits)code.value=digits[1];
  const joining=/^\d{8}$/.test(code.value.replace(/\s/g,''));
  $('roomHost').className=joining?'glass btn':'main';
  $('roomJoin').className=joining?'main':'glass btn'
 }
 code.addEventListener('input',updateInvite);
 updateInvite();
 code.onkeydown=e=>{if(e.key==='Enter')$('roomJoin').click()};
 function enter(host){
  if(net)return;
  const alias=roomName(name.value),pin=code.value.replace(/\s/g,'');
  if(!alias)return roomNotice('Oyuncu adında harf, rakam, boşluk, kısa çizgi veya alt çizgi kullan.');
  if(!host&&!/^\d{8}$/.test(pin))return roomNotice('8 haneli davet kodunu gir.');
  prefs.nickname=alias;save();
  const gun=Number.isInteger(prefs.gun)&&guns[prefs.gun]?prefs.gun:0;
  connectRoom(host,pin,{name:alias,operator:op,gun},0,royale)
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
 const br=room.royale,n=room.players.length,limit=roomCapacity(br);
 if(!$('roomInvite')){
  dialog('room',br?'BATTLE ROYALE  ·  TEK CAN':'TAKIM MAÇI  ·  15 ELEME  ·  3 DAKİKA',`
   <div class="roomStrip">
    <div class="roomMap location" data-map="${br?'veyra':room.region}"><span id="roomCount"></span><strong>${br?'VEYRA':maps[room.region]}</strong></div>
    <label><span>DAVET KODU</span><input id="roomInvite" readonly value="${code}"></label>
    <button id="roomCopy" class="glass btn">KOPYALA</button>
    <button id="roomLink" class="glass btn" aria-label="Davet bağlantısını kopyala">BAĞLANTI</button>
   </div>
   <div class="roomTeams"></div>
   <div id="roomStatus" role="status"></div>
   <div class="actions"><button class="glass btn" id="roomExit">ODADAN AYRIL</button>${room.host?'<button class="main" id="roomLaunch">MAÇI BAŞLAT</button>':''}</div>`,
   ()=>{leaveRoom();close()});
  $('roomExit').onclick=()=>openRoom(undefined,br);
  const invite=$('roomInvite'),copy=$('roomCopy');
  const share=$('roomLink');
  share.hidden=window.location?.protocol!=='https:';
  share.onclick=async()=>{
   const url=location.origin+location.pathname+'#oda='+code;
   try{await navigator.clipboard.writeText(url);share.textContent='KOPYALANDI'}
   catch{if(invite.isConnected){invite.focus();invite.select();roomNotice('Bağlantı kopyalanamadı. Seçili kodu paylaşabilirsin.')}}
  };
  invite.onclick=()=>invite.select();
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(code);copy.textContent='KOPYALANDI'}
   catch{if(invite.isConnected){invite.focus();invite.select();roomNotice('Seçili kodu kopyalamak için üzerine basılı tut.')}}
  }
 }
 const player=x=>`<div class="roomPlayer">${mugshot(x.operator)}
   <div><b>${roomAlias(room.players,x)}</b><small>${personnel[x.operator][0]}${br?' · '+guns[x.gun].name:''}${!x.id?' · KURUCU':''}${x.id===room.id?' · SEN':''}</small></div><em id="latency${x.id}"></em>
  </div>`;
 const team=(t,title)=>`<div><span>${title}</span>${room.players.filter(x=>x.team===t).map(player).join('')||'<div class="roomEmpty">Oyuncu bekleniyor…</div>'}</div>`;
 const players=$('content').querySelector('.roomTeams');
 players.innerHTML=br?`<div class="roomSolo">
    <span>${n} OYUNCU + ${royaleSize-n} BOT</span>
    <div>${room.players.map(player).join('')}${'<div class="roomEmpty">Boş yer</div>'.repeat(limit-n)}</div>
   </div>`:team(0,'TURKUAZ')+team(1,'TURUNCU');
 $('roomCount').textContent=n+' / '+limit+' OYUNCU';
 if(room.host)$('roomLaunch').disabled=n<2;
 room.measure?.();
 roomNotice(!room.host?room.route+' · Kurucunun maçı başlatması bekleniyor.':
   n<2?'Kodu paylaş. Başlamak için bir oyuncu daha gerekli.':
   br?'Herkes tek başına. Son hayatta kalan kazanır.':
   n===limit?'Oda doldu. Maçı başlatabilirsin.':'Takımlar hazır. Maçı başlatabilir veya oyuncu bekleyebilirsin.')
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
function connectRoom(host,code,me,collisions=0,royale=false){
 if(host)code=String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000);
 const links=new Map(),tickets=new Map(),ticket=socketTag();
 let started=false,welcomed=false,recovering=false,closed=false;
 const room=net={
  host,code,royale:host&&royale,id:host?0:-1,region:prefs.region,dusk:!!prefs.dusk,players:[],available:false,
  close(grace=0){
   if(net!==room)return;
   closed=true;net=null;clearInterval(pulse);
   window.removeEventListener('pagehide',exiting);
   if(!grace)for(const [c,l] of links)if(c.open&&l.id>=0)try{c.send('{"type":"leave"}')}catch{}
   for(const link of links.values())clearTimeout(link.timeout);
   links.clear();tickets.clear();wire.close(grace)
  },
  disconnect(id){
   for(const [token,seat] of tickets)if(seat===id)tickets.delete(token);
   for(const [c,l] of links)if(l.id===id)discard(c);
   if(started)onlineDrop(id)
  },
  send(obj){if(!host&&started&&!recovering)frame(obj)},
  broadcast(obj){if(host&&started)frame(obj)},
  measure,ping:null,
  get reconnecting(){return recovering}
 };
 // Measure round-trip time using our own clock. The host shows the
 // slowest active remote connection. Same-browser tabs have no network RTT.
 function measure(){
  let max=null;
  for(const [c,l] of links){
   if(!l.active)continue;
   if(l.rtt!==undefined&&!c.local)max=Math.max(max||0,l.rtt);
   if(!started&&panel==='room'){
    const el=$('latency'+l.id);
    if(el){
     el.textContent=c.local?'Yerel':l.rtt===undefined?'':l.rtt+' ms';
     el.className=l.rtt>180?'poor':l.rtt>95?'fair':''
    }
   }
  }
  room.ping=max
 }
 function probe(c,l,now){
  if(!l.metrics||c.local)return;
  l.n=((l.n||0)+1)%65536;l.sent=now;
  write(c,JSON.stringify({type:'probe',n:l.n}))
 }
 function status(text){if(!started)roomNotice(text)}
 function fail(text){
  if(closed)return;
  if(started)return onlineDrop(0);
  room.close();openRoom(host?undefined:code,room.royale||royale);roomNotice(text)
 }
 function exiting(e){if(!e.persisted)room.close()}
 window.addEventListener('pagehide',exiting);
 function discard(c){
  const link=links.get(c);
  if(!link)return;
  links.delete(c);clearTimeout(link.timeout);c.close();measure()
 }
 function repair(){
  if(recovering||closed)return;
  recovering=true;room.ping=null;
  if(started&&match?.loaded)message('YENİDEN BAĞLANILIYOR…',15);
  else status('Bağlantı kesildi. Oda yeniden aranıyor…');
  for(const c of links.keys())discard(c);
  wire.reconnectNow()
 }
 function drop(c,left=false){
  const link=links.get(c);
  if(!link||closed)return;
  discard(c);
  if(host){
   if(link.id<0)return;
   if(started){
    // Keep the seat reserved until the host's inactivity deadline.
    if(left)room.disconnect(link.id)
   }else sync(false)
  }else if(left)fail('Kurucu odadan ayrıldı.');
  else if(welcomed&&!recovering)repair();
  else wire.again()
 }
 function write(c,data,transient=false){
  if(!c.open)return drop(c);
  const pending=c.dataChannel?.bufferedAmount||0;
  if(pending>512*1024)return drop(c);
  // Don't queue stale motion behind a slow radio. Reliable events (fire,
  // respawn state on the next sync, and final scores) are never coalesced.
  // Keep a few updates in flight but never build up a seconds-long
  // backlog. A freshly delivered snapshot contains every seat.
  if(transient&&pending>Math.max(2048,4*(data.byteLength||data.length)))return;
  try{c.send(data)}catch{drop(c)}
 }
 function frame(obj){
  const motion=obj.k==='move'||obj.k==='sync';
  let packet,raw;
  for(const [c,l] of links)if(l.id>=0&&l.active){
   // Encode at most once per format regardless of how many players joined.
   const data=motion&&l.packed?(packet??=packMotion(obj,room.royale)):(raw??=JSON.stringify({type:'game',obj}));
   write(c,data,motion)
  }
 }
 function sync(start){
  if(closed||started)return;
  const players=[{...me,id:0,team:0}];
  for(const l of links.values())if(l.profile){
   l.id=players.length;
   players.push({...l.profile,id:l.id,team:l.id%2})
  }
  room.players=players;
  if(start&&players.length<2)return sync(false);
  started=start;
  for(const [c,l] of links)if(l.profile){
   if(start)tickets.set(l.ticket,l.id);
   write(c,JSON.stringify({type:'roster',players,id:l.id,metrics:1,packed:+l.packed,region:room.region,dusk:room.dusk,royale:room.royale,start}));
   if(room.players!==players)return
  }
  if(start){onlineBegin();return}
  showRoom(room,code);
  $('roomLaunch').onclick=()=>{if(!started&&net===room)sync(true)}
 }
 function validProfile(x,br){
  return x&&typeof x.name==='string'&&x.name.length>0&&x.name.length<=16&&roomName(x.name)===x.name&&
   (!br||Number.isInteger(x.gun)&&x.gun>=0&&x.gun<guns.length)&&
   Number.isInteger(x.operator)&&x.operator>=0&&x.operator<personnel.length
 }
 function join(c,link,msg){
  // A team-only client would otherwise load an arena on receiving the new roster.
  if(room.royale&&(msg.br!==1||msg.packed!==1))return reject(c,'version');
  if(link.profile||msg.type!=='join'||!validProfile(msg,room.royale)||typeof msg.ticket!=='string'||!/^[0-9a-f]{32}$/.test(msg.ticket))return drop(c);
  const seat=tickets.get(msg.ticket);
  if(started){
   if(!seat||!match||match.ending||match.seats[seat].left||
     room.royale&&room.players[seat].gun!==msg.gun||
     room.players[seat].name!==msg.name||room.players[seat].operator!==msg.operator)return drop(c)
  }
  for(const [prev,l] of links)if(l.ticket===msg.ticket)discard(prev);
  if(!started&&Array.from(links.values()).filter(l=>l.profile).length>=roomCapacity(room.royale)-1)return reject(c,'full');
  clearTimeout(link.timeout);link.ticket=msg.ticket;link.active=true;link.metrics=msg.metrics===1;link.packed=msg.packed===1;
  link.profile={name:msg.name,operator:msg.operator};
  if(room.royale)link.profile.gun=msg.gun;
  if(!started){sync(false);probe(c,link,performance.now());return}
  link.id=seat;
  match.seats[seat].lastPacket=performance.now();
  write(c,JSON.stringify({type:'resume',id:seat,metrics:1,packed:+link.packed,royale:room.royale,data:match.started?onlineSnapshot('sync'):null}))
 }
 function reject(c,why){
  write(c,JSON.stringify({type:'denied',why}));setTimeout(()=>discard(c),350)
 }
 function receive(c,raw){
  const link=links.get(c);
  if(!link||closed||!c.open)return;
  if(typeof raw!=='string'){
   if(!started||!link.active||!link.packed)return drop(c);
   const obj=unpackMotion(raw,host,room.players.length,room.royale);
   if(!obj)return drop(c);
   link.received=performance.now();
   return onlineReceive(link.id,obj)
  }
  if(raw.length>(started?32768:2048))return drop(c);
  let msg;try{msg=JSON.parse(raw)}catch{return drop(c)}
  if(!msg||typeof msg!=='object'||Array.isArray(msg))return drop(c);
  link.received=performance.now();
  if(msg.type==='leave')return drop(c,true);
  if(msg.type==='pulse')return;
  if(msg.type==='probe'&&link.active){
   const n=Number.isInteger(msg.n)&&msg.n>=0&&msg.n<65536?msg.n:undefined;
   return write(c,JSON.stringify({type:'pong',n}))
  }
  if(msg.type==='pong'&&link.active){
   if(msg.n===link.n&&link.sent!=null){
    const elapsed=link.received-link.sent;
    link.sent=null;
    link.rtt=Math.round(clamp(link.rtt==null?elapsed:mix(link.rtt,elapsed,.38),1,9999));
    measure()
   }
   link.pong=link.received;return
  }
  if(host&&!link.profile){
   if(started&&msg.type==='join'&&!tickets.has(msg.ticket))return reject(c,'playing');
   return join(c,link,msg)
  }
  if(!host&&msg.type==='denied')return fail(msg.why==='full'?'Oda dolu.':
   msg.why==='version'?'Bu oda için oyunu yenileyerek v0.15.0 sürümünü aç.':'Maç başladı. Bir sonraki maçı bekle.');
  if(started){
   if(!host&&recovering&&msg.type==='resume'&&msg.id===room.id&&match){
    if((msg.royale??false)!==room.royale||room.royale&&msg.packed!==1)return drop(c);
    link.active=true;link.metrics=msg.metrics===1;link.packed=msg.packed===1;recovering=false;wire.connected();clearTimeout(link.timeout);
    if(msg.data&&match.loaded){
     readSnapshot(msg.data);
     // Snap to the host's confirmed position, not a speculative movement.
     if(match?.me.hp>0&&match.me.pose){const a=match.me.pose;p.x=a[1];p.y=a[2];p.z=a[3];p.vx=p.vz=0}
    }
    if(match?.loaded){net.send({k:'ready'});message('BAĞLANTI YENİLENDİ',1.7)}
    return
   }
   if(!link.active||msg.type!=='game'||!msg.obj||typeof msg.obj!=='object'||Array.isArray(msg.obj))return drop(c);
   onlineReceive(link.id,msg.obj);return
  }
  if(host)return drop(c);
  // Invitees learn the mode from the host, even if a different card was selected.
  const {players,id,region,dusk,start,royale:br=false}=msg;
  if(msg.type!=='roster'||typeof br!=='boolean'||br&&msg.packed!==1||welcomed&&br!==room.royale||
     !Array.isArray(players)||players.length<2||players.length>roomCapacity(br)||
     !Number.isInteger(id)||id<1||id>=players.length||typeof start!=='boolean'||typeof dusk!=='boolean'||
     !Number.isInteger(region)||region<0||region>=maps.length||
     !players.every((p,i)=>validProfile(p,br)&&p.id===i&&p.team===i%2)||br&&players[id].gun!==me.gun||
     players[id].name!==me.name||players[id].operator!==me.operator)return drop(c);
  wire.connected();clearTimeout(link.timeout);welcomed=link.active=true;link.metrics=msg.metrics===1;link.packed=msg.packed===1;recovering=false;
  Object.assign(room,{players:players.map(({name,operator,id,team,gun})=>({name,operator,id,team,gun:br?gun:undefined})),id,region,dusk,royale:br,route:c.local?'Aynı tarayıcı':'WebRTC'});
  if(start){started=true;onlineBegin()}else {showRoom(room,code);if(link.sent==null)probe(c,link,performance.now())}
 }
 function attach(c){
  if(!c)return wire.again();
  if(closed||links.size>=10||c.label!==roomWire||c.serialization!=='raw'||!c.reliable||
    [...links.keys()].some(x=>x.peer===c.peer)||(!host&&c.peer!==wire.address)){c.close();return}
  const link={id:host?-1:0,received:performance.now()};
  links.set(c,link);
  const expire=ms=>{clearTimeout(link.timeout);link.timeout=setTimeout(()=>drop(c),ms)};
  expire(host?15000:started?5200:8400);
  if(!host&&c.peerConnection?.addEventListener){
   const pc=c.peerConnection;
   pc.addEventListener('signalingstatechange',()=>{
    if(links.has(c)&&!link.open&&pc.remoteDescription)status('Oda bulundu. Ağ bağlantısı sınanıyor…')
   });
   pc.addEventListener('icegatheringstatechange',()=>{
    if(links.has(c)&&!link.open&&pc.iceGatheringState==='complete'&&
     pc.localDescription?.sdp&&!pc.localDescription.sdp.includes('a=candidate:')){
     status('Ağ bağlantı adresi alınamadı. Wi-Fi veya mobil veriyi kontrol et.')
    }
   })
  }
  c.on('iceStateChanged',phase=>{
   if(!host&&links.has(c)&&phase==='checking')status('Oda bulundu. Oyuncular arasında bağlantı kuruluyor…')
  });
  function opened(){
   if(!links.has(c)||link.open)return;
   link.open=true;expire(5500);
   if(!host){
    status('Bağlantı kuruldu. Oda bilgileri bekleniyor…');
    write(c,JSON.stringify({type:'join',...me,ticket,metrics:1,packed:1,br:1}))
   }
  }
  c.on('data',raw=>receive(c,raw));
  c.on('close',()=>drop(c));c.on('error',()=>drop(c));
  c.on('open',opened);
  if(c.open)opened()
 }
 const pulse=setInterval(()=>{
  const now=performance.now();
  for(const [c,l] of links){
   if(!l.active)continue;
   if(!started){
    if(now-l.received>21000)drop(c);
    else if(l.metrics&&!c.local)probe(c,l,now);
    else write(c,'{"type":"pulse"}')
   }else if(host&&match?.started)probe(c,l,now);
   else if(!host&&match?.started&&!recovering){
    // Building the level can block the main thread for several seconds.
    // A lobby pong predates both the scene and the first in-game probe.
    // Only time the return path once this client has actually played.
    if(!l.inGame){l.inGame=true;l.pong=now;l.sent=null}
    // A one-way outage can leave an apparently open channel still receiving
    // snapshots. Probe the return path before the host releases our seat.
    if(now-l.received>4400||l.pong&&now-l.pong>6900)repair();
    else {
     if(l.metrics&&!c.local)probe(c,l,now);
     else write(c,'{"type":"probe"}')
    }
   }
  }
 },2300);
 status(host?'Oda kuruluyor…':'Odaya bağlanılıyor…');
 for(const id of ['roomHost','roomJoin','roomNickname','roomCode','roomTeam','roomRoyale'])$(id).disabled=true;
 const wire=matchTransport(host,code,{
  attach,status,fail,
  reset(){for(const c of links.keys())discard(c)},
  ready(){room.available=true;sync(false)},
  offline(){room.available=false;status('Oda hizmetine yeniden bağlanılıyor. Mevcut oyuncularla devam edebilirsin.')},
  collision(){
   if(collisions>=2)return fail('Oda kodu alınamadı. Yeniden dene.');
   room.close();connectRoom(true,'',me,collisions+1,room.royale)
  }
 });
 wire.connect()
}
