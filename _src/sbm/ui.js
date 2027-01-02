const $=id=>document.getElementById(id),show=(id,v)=>$(id).hidden=!v,clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),mix=(a,b,f)=>a+(b-a)*f,smooth=(a,b,k,dt)=>mix(a,b,1-Math.exp(-dt*k)),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x)),rand=(l,h)=>l+Math.random()*(h-l),dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z),bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z),pi=Math.PI,tau=pi*2,V=T.Vector3;
const clock=t=>[Math.floor(Math.max(0,t)/60),Math.floor(Math.max(0,t)%60)].map(v=>String(v).padStart(2,'0')).join(':');
const paths={
pilot:'M4 12V9a8 8 0 0 1 16 0v3M2 12l10-2 10 2M5 12v5l5 5h4l5-5v-5M5 13l2 3h3l2-1 2 1h3l2-3M9 5v3m6-3v3',
help:'M9 9a3 3 0 1 1 5 2.3c-1 1-2 1-2 3M12 17v.1',settings:'M10 2h4l.6 2.5 2.3 1.3 2.4-.7 2 3.5-1.8 1.8v3l1.8 1.8-2 3.5-2.3-.7-2.3 1.3L14 22h-4l-.6-2.7L7.1 18l-2.4.7-2-3.5 1.8-1.8v-3L2.7 8.6l2-3.5 2.4.7 2.3-1.3Z',
full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',sound:'M3 9v6h4l5 4V5L7 9Zm13 0q3 3 0 6m3-9q6 6 0 12',mute:'M3 9v6h4l5 4V5L7 9Zm13 0 5 5m0-5-5 5',sun:'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',dusk:'M1 16h22M4 20h16M6 16a6 6 0 1 1 12 0M12 3v3M2 8l3 2M19 10l3-2',
close:'m5 5 14 14M19 5 5 19',target:'M12 2 21 7v10l-9 5-9-5V7ZM7 10q5-5 10 0M9 13q3-3 6 0M12 15v2',team:'M12 3 21 7V14L12 22 3 14V7ZM7 9l5 3 5-3M7 13l5 3 5-3',map:'m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15m8-12v15',
rifle:'M1 8h5v1h2V7h2V5h4v2h5v2h4v2h-6v2h-2l1 5-3 1-1.6-6H10l-1 5H6l1-6H5l-4 3Z',
aim:'M12 1v6m0 10v6M1 12h6m10 0h6m-11 0h.1',echo:'M2 12h3l2-5 3 10 3-14 3 17 2-8h4',
fire:'M8 15 18 5l4-1-1 4-10 10ZM5 18l3 3m1-8 4 4M2 15l4-4m6 11 4-4',jump:'M12 19V4M5 11l7-7 7 7M5 21h14',slide:'m3 11 5-2 5 7 4-4 5 5M8 9l7 1m-12 7h6M1 21h17',smoke:'M7 21h10V10H7Zm3-11V7h4v3M8 14h8m-8 4h8M12 5c-1-5 6 0 6-4M17 7c1-2 4 0 5-3',
reload:'M20 10a8 8 0 1 0-1 7M20 4v6h-6M10 9l5 3-5 3Z',swap:'M3 8h17l-4-4M21 16H4l4 4',pause:'M9 5v14m6-14v14',move:'M2 12h20M12 2v20M2 12l3-3m-3 3 3 3M12 2l-3 3m3-3 3 3'
};
function icon(k){const r={help:9,settings:3.4,aim:8,sun:4.5}[k];return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(k==='pause'?4:k==='rifle'?0:1.8)+'" fill="'+(k==='rifle'?'currentColor':'none')+'" stroke-linecap="round" stroke-linejoin="round">'+(r?'<circle cx="12" cy="12" r="'+r+'"/>':k==='slide'?'<circle cx="8" cy="5" r="2"/>':'')+'<path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
for(let i=0;i<28;i++){let e=document.createElement('i');e.style.cssText='left:'+rand(1,114)+'%;animation-delay:-'+rand(0,9)+'s;animation-duration:'+rand(4.5,9)+'s;height:'+rand(1,4)+'px';$('embers').appendChild(e)}
const guns=[
{name:'KORA-7',desc:'Piyade tüfeği',cap:30,damage:34,delay:.103,reload:1.7,fall:24,kick:.018,spread:.009,zoom:44},
{name:'PALA-9',desc:'Hafif makineli',cap:38,damage:26,delay:.069,reload:1.38,fall:14,kick:.014,spread:.014,zoom:49},
{name:'AYAZ',desc:'Keskin nişancı',cap:10,damage:84,delay:.55,reload:2.2,fall:60,kick:.048,spread:.02,zoom:22},
{name:'KIRAN',desc:'Pompalı tüfek',cap:7,damage:19,delay:.78,reload:2.35,fall:9,kick:.073,spread:.064,zoom:51}];
const types=[
{name:'FREKANS HATTI',sub:'4’e 4  •  Takımla vericiyi savun.',ic:'team',tip:'Turkuaz takımınla halkayı tut. Rakip yokken saniyede bir puan kazanırsın. Verici 35 saniyede bir taşınır. 60 puana ulaş veya 3 dakika sonunda önde ol.'},
{name:'VERİ TAHLİYESİ',sub:'İki vericiyi al ve helikoptere ulaş.',ic:'target',tip:'A ve B vericilerini istediğin sırayla ele geçir. Halkada iki saniye kal. İkisini alınca kuzeydeki T noktasında üç saniye dayan.'},
{name:'SON SİNYAL',sub:'Daralan alanda son kalan sen ol.',ic:'aim',tip:'11 rakip birbiriyle de savaşır. Turkuaz çemberin dışında can kaybedersin. Yeşil artı işaretli çantalar can ve cephane verir, yetenek süreni kısaltır.'}];
const maps=['SARP ADA','KIZIL VADİ','NEON MERKEZ','KAYIP TAPINAK','BUZ LİMANI','SAFRAN','ÇAM SIRTI','GÜNEŞ SANTRALİ'],points=[['RADAR','BATI RIHTIMI','DOĞU GEÇİDİ'],['KÖPRÜ','MADEN','SU KULESİ'],['KAVŞAK','METRO','PASAJ'],['SUNAK','ŞELALE','TAÇ KAPI'],['VİNÇ','TERSANE','SİLO'],['MEYDAN','ÇARŞI','KEMER'],['KERESTE','BIÇKIHANE','GÖZLEM'],['ALICI KULE','PANELLER','TRAFO']],diffs=['ACEMİ','NORMAL','USTA'];
const prefs={game:0,region:2,operator:2,third:true,framing:1,shoulderLeft:false,gun:0,diff:1,dusk:false,sound:true,musicVolume:30,footVolume:60,quality:1,assist:true,auto:false,stabilize:false,sensitivity:100,controls:100,left:false,xp:0,wins:0,rounds:0,frags:0,best:0,layouts:{}};
const personnel=[
 ['ATLAS','Devriye'],['ROOK','Keşif'],['ONYX','Taarruz'],
 ['VEGA','İz sürücü'],['BARON','Tim lideri'],['KAYA','Çöl keşfi'],
 ['FLINT','Deniz piyadesi'],['ASH','Sızma'],['FROST','Dağcı']
];
function mugshot(i){return '<span class="idPhoto" aria-hidden="true" style="--px:'+(i%3*50)+'%;--py:'+Math.floor(i/3)*50+'%"></span>'}
function profile(get){
 const saved=get('sbm_5');
 if(saved)return JSON.parse(saved);
 const old=JSON.parse(get('yanki_3')||'{}');
 if(old.region===2||old.region===3)old.region+=2;
 return old
}
try{Object.assign(prefs,profile(key=>localStorage.getItem(key)))}catch{}
if(!Number.isInteger(prefs.region)||!maps[prefs.region])prefs.region=2;
if(!Number.isInteger(prefs.operator)||!personnel[prefs.operator])prefs.operator=2;
if(![0,1,2].includes(prefs.framing))prefs.framing=1;
prefs.footVolume=Number.isFinite(prefs.footVolume)?clamp(prefs.footVolume,0,100):60;
prefs.musicVolume=Number.isFinite(prefs.musicVolume)?clamp(prefs.musicVolume,0,100):30;
function save(){try{localStorage.setItem('sbm_5',JSON.stringify(typeof match!=='undefined'&&match?{...prefs,...match.prev}:prefs))}catch{}}
const S=makeAudio();
let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0,state='home',panel='',editing=false;
function syncMusic(next=false){S.menu(state==='home'&&!document.hidden,next,!!document.hidden)}
function unlock(){S.unlock();S.enable(prefs.sound);syncMusic()}
// A tap that goes straight into a match shouldn't fetch the playlist.
function activateAudio(e){
 if(state!=='home')return;
 if(e.target?.closest?.('#start,#sound'))return;
 unlock()
}
document.addEventListener('pointerdown',activateAudio,{once:true,capture:true});
document.addEventListener('click',activateAudio,{once:true,capture:true});
document.addEventListener('keydown',activateAudio,{once:true,capture:true});
document.addEventListener('visibilitychange',()=>syncMusic());
window.addEventListener('pagehide',()=>S.menu(false,false,true));
window.addEventListener('pageshow',()=>syncMusic());
document.addEventListener('click',e=>{if(e.target.closest('button')&&prefs.sound)S.cue('click')},true);
function refresh(){
 const mode=types[prefs.game],place=maps[prefs.region];
 $('lvl').textContent='SEVİYE '+String(1+Math.floor(prefs.xp/1000)).padStart(2,'0');
 $('points').textContent=prefs.xp%1000+' / 1000 TP';$('xp').style.width=prefs.xp%1000/10+'%';
 $('choose').innerHTML=icon(mode.ic)+'<span><strong>'+mode.name+'</strong><small>'+mode.sub+'</small></span>';
 $('diff').textContent=diffs[prefs.diff];$('sound').innerHTML=icon(prefs.sound?'sound':'mute');
 $('light').innerHTML=icon(prefs.dusk?'dusk':'sun')+'<span>'+(prefs.region===2?(prefs.dusk?'GECE':'ALACAKARANLIK'):prefs.dusk?'GÜN BATIMI':'GÜNDÜZ')+'</span>';
 $('maptitle').textContent=place;$('region').dataset.map=prefs.region;
 $('region').setAttribute('aria-label','Harita seç · '+place);
 $('gear').innerHTML=icon('rifle')+'<span><small>TEÇHİZAT</small><b>'+guns[prefs.gun].name+'</b></span>';
 $('operator').innerHTML=mugshot(prefs.operator)+'<span><small>OPERATÖR</small><b>'+personnel[prefs.operator][0]+'</b></span>';
 $('viewmode').textContent=prefs.third?'TPS':'FPS';
 $('viewmode').setAttribute('aria-label',prefs.third?'Kamera · Omuz üstü (TPS)':'Kamera · Birinci şahıs (FPS)');
 $('viewmode').title=prefs.third?'Omuz üstü • Birinci şahsa geç':'Birinci şahıs • Omuz üstüne geç';
 $('full').hidden=!document.fullscreenEnabled
}
function close(){if(panel==='settings')gyroStop();if(panel==='gun'||panel==='operator')endInspection();panel='';show('drawer',false)}
function dialog(key,title,html,back=close){
 if(panel==='settings')gyroStop();
 panel=key;$('drawer').dataset.kind=key;$('title').textContent=title;$('content').innerHTML=html;show('drawer',true);$('drawer').firstElementChild.scrollTop=0;$('close').onclick=back
}
function picker(key,title,items){
 dialog(key,title,'<div class="flow">'+items.map(([ic,name,sub],i)=>'<button class="pick '+(prefs[key]===i?'on':'')+'">'+ic+'<div><h3>'+name+'</h3><p>'+sub+'</p></div><small>'+(prefs[key]===i?'SEÇİLİ':'SEÇ')+'</small></button>').join('')+'</div>');
 $('content').querySelectorAll('.pick').forEach((b,i)=>b.onclick=()=>{prefs[key]=i;save();refresh();close()})
}
function settings(back=close){
 const row=(k,title,items)=>'<div class="row"><h3>'+title+'</h3><div class="opts">'+items.map((s,i)=>'<button class="opt '+(+prefs[k]===i?'on':'')+'" data-key="'+k+'" data-val="'+i+'">'+s+'</button>').join('')+'</div></div>';
 const slider=(k,title,l,r)=>'<div class="row"><h3>'+title+' <span class="hot" id="n'+k+'">%'+prefs[k]+'</span></h3><input type="range" aria-label="'+title+'" data-k="'+k+'" min="'+l+'" max="'+r+'" step="5" value="'+prefs[k]+'"></div>';
 dialog('settings','AYARLAR','<div class="flow"><button class="pick on" id="edit">'+icon('move')+'<div><h3>DÜĞMELERİ DÜZENLE</h3><p>Taşı, boyutu ve saydamlığı değiştir.</p></div><small>AÇ</small></button>'+row('third','Kamera',['BİRİNCİ ŞAHIS','OMUZ ÜSTÜ'])+row('framing','TPS mesafesi',['YAKIN','ORTA','GENİŞ'])+row('shoulderLeft','TPS omzu',['SAĞ','SOL'])+row('left','Ateş düğmesi',['SAĞ','SOL'])+slider('sensitivity','Bakış hassasiyeti',40,185)+gyroSettings()+slider('controls','Düğme boyutu',80,115)+slider('footVolume','Kendi adım sesin',0,100)+slider('musicVolume','Menü müziği',0,100)+(state==='home'?'<div class="row menuTrack"><div><small>MENÜ PARÇASI</small><h3 id="musicTitle" aria-live="polite">İlk Işık</h3></div><button id="musicNext" class="opt">SONRAKİ <svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M3 3 L14 10 3 17Z M15 3H17V17H15Z"/></svg></button></div>':'')+row('quality','Görüntü',['AKICI','DENGELİ','YÜKSEK'])+row('stabilize','Kamera hareketi',['NORMAL','AZALT'])+row('assist','Nişan yardımı',['KAPALI','AÇIK'])+row('auto','Hedefte otomatik ateş',['KAPALI','AÇIK'])+row('sound','Tüm sesler',['KAPALI','AÇIK'])+'</div>',back);
 $('edit').hidden=!!match;$('edit').onclick=()=>editStart(()=>settings(back));
 $('content').querySelectorAll('input[data-k]').forEach(r=>r.oninput=()=>{const k=r.dataset.k;prefs[k]=+r.value;$('n'+k).textContent='%'+r.value;save();if(k==='musicVolume')syncMusic();else layout()});
 $('content').querySelectorAll('input[data-k="footVolume"]').forEach(r=>r.onchange=()=>{
  if(prefs.sound&&prefs.footVolume){unlock();S.step(2.4)}
 });
 $('content').querySelectorAll('.opt[data-key]').forEach(b=>b.onclick=()=>{
 let k=b.dataset.key;prefs[k]=(k==='quality'||k==='framing')?+b.dataset.val:!!+b.dataset.val;
 for(let x of b.parentNode.children)x.classList.toggle('on',x===b);save();unlock();refresh();layout();if(k==='quality')resize(true);
 if(p&&(k==='shoulderLeft'||k==='framing'))p.boom=p.shoulderSide=undefined
 });
 if(state==='home'){
  $('musicNext').onclick=()=>{S.unlock();syncMusic(true)};
  syncMusic()
 }
 attachGyroSettings()
}
function guide(back=close){
 let g=state==='pause'&&m.royale?{name:'VEYRA · BATTLE ROYALE',tip:m.online?'Tek can. Katılımcılar farklı bölgelere iner. Çemberi takip et, ikmal sandıklarına yaklaşarak topla. Elenirsen diğer oyuncuları seyredebilirsin.':royaleGuide}:match?{name:'ÇEVRİM İÇİ',tip:'Takımınla 15 elemeye ulaş veya üç dakika sonunda önde ol.'}:types[prefs.game];dialog('guide','SAHA KILAVUZU','<div class="flow"><h3 class="hot">'+g.name+'</h3><p>'+g.tip+'</p><h3>Özel oda</h3><p>Çevrim İçi menüsünden oda kur. Kodu veya BAĞLANTI düğmesinden kopyaladığın daveti arkadaşlarınla paylaş. İki cihazdaki oyun sürümü aynı olmalı. Kısa kesintide sekmeyi açık tut, oyun yeniden bağlanmayı dener. Maçtaki ms değeri kurucuya gidiş dönüş süreni gösterir. Kurucu en yüksek gecikmeyi görür. Veyra odasında 2–4 kişi birbirinize ve botlara karşı oynarsınız. Aynı odada 32 katılımcı vardır. Elenen oyuncu maçı izler. Tüm insan oyuncular elenirse maç biter. 2–8 oyuncuyla takım maçı yapabilirsiniz. Kurucunun seçtiği haritada ilk 15 elemeye ulaşan veya üç dakika sonunda önde olan takım kazanır. Kurucu ayrılırsa oda kapanır. Yankı ve sis tek oyunculu modlarda kullanılabilir.</p><h3>Maç skoru</h3><p>Her eleme 100 puan, asist 50 puan, kafadan eleme ek 25 puan kazandırır. Verdiğin her 10 hasar için 1, her kontrol saniyesi için 2, her veri için 150 puan alırsın. Eşitlikte sırasıyla eleme, hasar, az ölüm ve odaya katılma sırası belirleyicidir.</p><h3>Jiroskop</h3><p>Ayarlar’da Nişanda veya Sürekli modunu seçip istenirse hareket izni ver. Kamerada kayma varsa telefonu sabit tutarak kalibre et. Parmakla bakış açık kalır.</p><h3>Yürüyüş ve depar</h3><p>Çubuğu hafifçe iterek yürü. Tam ileri iterek koş, üst sınırını geçerek depar at. Koşucu düğmesi otomatik deparı açar. Durdurmak için tekrar dokun veya çubuğu geri çek. Nişan ve ateş de deparı durdurur.</p><p>Ayarlar menüsünde kendi adım sesini ayrı kısabilirsin.</p><h3>Yankı · Q</h3><p>Kopyan son dört saniyedeki hareketlerini tekrarlar. Yakındaki rakipler ona yönelir. Tarama, rakipleri sis ve duvarların ardından gösterir.</p><h3>Sis · G</h3><p>Baktığın yöne sis bombası gönder. Bulut altı saniye boyunca görüşü keser. Yankı ile birlikte kullan.</p><h3>Siper aşma</h3><p>Alçak bir sipere doğru ilerlerken zıpla. Uygun bir geçiş varsa karakter siperin üstünden atlar.</p><h3>Kamera · V</h3><p>TPS ile operatörünü omuz üstünden gör. Nişan alınca görüntü silahın hizasına geçer. FPS ile daima birinci şahısta oyna. Kamerayı menüden veya maç sırasında Ayarlar’dan değiştirebilirsin.</p><h3>Kontroller</h3><p>'+(touch?'Boş alanda sürükleyerek bak. Mermi simgesini basılı tutarak ateş et, sürükleyerek nişan al. Haritayı büyütmek için ona dokun. Ayarlar menüsünde düğmeleri taşıyabilirsin.':'WASD ile hareket et. X tuşunu basılı tutarak yavaş yürü, Shift ile koş. W tuşuna iki kez basarak otomatik deparı aç, S ile dur. C ile kay, boşluk ile zıpla. Sol tık ateş, sağ tık nişan, R şarjör, F veya 1–4 silah, M harita, P duraklatma.')+'</p>'+(location.protocol.startsWith('http')?'<a class="glass btn cold" href="Strikebound.zip" download="Strikebound.zip">ÇEVRİMDIŞI KOPYAYI İNDİR</a><p>ZIP dosyasını çıkar ve içindeki Strikebound.html dosyasını tarayıcıyla aç. Kariyerini taşımak için seviye simgesinden yedek kodu al.</p>':'')+'<p class="build">STRIKEBOUND MOBILE · 0.15.0 &nbsp; / &nbsp; TEK OYUNCU + ÖZEL ODA</p></div>',back)
}
const stat=(t,v)=>'<div><b>'+v+'</b>'+t+'</div>';
function career(){
 dialog('career','KARİYER','<div class="stats">'+stat('MAÇ',prefs.rounds)+stat('ZAFER',prefs.wins)+stat('ELEME',prefs.frags)+stat('TOPLAM TP',prefs.xp)+'</div><p>En hızlı veri tahliyesi  '+(prefs.best?clock(prefs.best):'—')+'</p><div class="actions"><button class="btn glass" id="backup">YEDEK KODU AL</button><button class="btn glass" id="restore">KODLA YÜKLE</button></div>');
 $('backup').onclick=()=>transfer(true);$('restore').onclick=()=>transfer(false)
}
function careerCode(){return 'Y2-'+[prefs.rounds,prefs.wins,prefs.frags,prefs.xp,Math.round(prefs.best*1000)].map(n=>n.toString(36).toUpperCase()).join('-')}
function parseCareer(input){
 const q=input.trim().toUpperCase();if(!/^Y2(-[A-Z0-9]{1,7}){5}$/.test(q))return null;
 const [rounds,wins,frags,xp,best]=q.split('-').slice(1).map(k=>parseInt(k,36));
 if(rounds>1e7||wins>rounds||frags>rounds*500||xp>rounds*40000||best>360000||(!wins&&best))return null;
 return {rounds,wins,frags,xp,best:best/1000}
}
function transfer(out){
 dialog('code',out?'YEDEK KODUN':'KARİYERİ YÜKLE','<div class="flow"><p id="info">'+(out?'Kodu sakla. Tamamladığın her maçtan sonra güncellenir.':'Y2 ile başlayan kariyer kodunu gir.')+'</p><input type="text" id="code" maxlength="46" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Kariyer kodu" placeholder="Y2-…" '+(out?'readonly':'')+'><button class="main" id="useCode">'+(out?'KODU KOPYALA':'ÖN İZLE')+'</button></div>',career);
 const input=$('code');if(out)input.value=careerCode();
 $('useCode').onclick=async()=>{
 if(out){
 input.focus();input.select();input.setSelectionRange(0,input.value.length);let ok=false;
 try{ok=document.execCommand('copy')}catch{}
 if(!ok)try{await navigator.clipboard.writeText(input.value);ok=true}catch{}
 if($('info'))$('info').textContent=ok?'Kariyer kodun kopyalandı.':'Kodu seçip kopyala veya ekran görüntüsü al.';return
 }
 const q=parseCareer(input.value);
 if(!q){$('info').textContent='Kod geçersiz. Tüm bölümleri kontrol et.';return}
 dialog('confirm','KARİYERİ DEĞİŞTİR','<div class="stats">'+stat('MAÇ',q.rounds)+stat('ZAFER',q.wins)+stat('ELEME',q.frags)+stat('TOPLAM TP',q.xp)+'</div><p>Bu kayıt mevcut '+prefs.xp+' TP ve maç istatistiklerinin yerine geçecek. Kontrol ayarların korunacak.</p><div class="actions"><button class="btn glass" id="no">VAZGEÇ</button><button class="main" id="yes">YÜKLE</button></div>',career);
 $('no').onclick=career;$('yes').onclick=()=>{Object.assign(prefs,q);save();refresh();career()}
 }
}
function pauseMenu(){
 dialog('pause',m.online?'MAÇ DEVAM EDİYOR':'DURAKLATILDI','<p>'+(m.royale?'VEYRA  /  BATTLE ROYALE':maps[prefs.region]+'  /  '+(m.online?'ÇEVRİM İÇİ':types[prefs.game].name))+'  /  '+clock(m.left)+'</p><div class="actions"><button class="main" id="resume">DEVAM ET</button><button class="btn glass" id="guide">KILAVUZ</button></div><div class="actions"><button class="btn glass" id="cfg">AYARLAR</button><button class="btn glass" id="quit">GÖREVDEN ÇIK</button></div>',resume);
 $('resume').onclick=resume;$('guide').onclick=()=>guide(pauseMenu);$('cfg').onclick=()=>settings(pauseMenu);$('quit').onclick=()=>{
 dialog('quit','GÖREVDEN ÇIKILSIN MI?','<p>'+(match&&net.host?'Oda kapanacak ve maç herkes için sona erecek.':'Bu eldeki ilerlemen kaybolacak.')+'</p><div class="actions"><button class="glass btn" id="no">VAZGEÇ</button><button class="main" id="yes">ÇIK</button></div>',pauseMenu);
 $('yes').onclick=home;$('no').onclick=pauseMenu}
}
function personalScore(r){
 return 100*r.kills+50*r.assists+25*r.heads+Math.floor(r.damage/10)+2*Math.floor(r.held)+150*r.count
}
function results(win,reason,final=null){
 const rows=final?.rows||[],online=!!final;
 const me=online?rows.find(r=>r.id===final.id):{
  id:0,operator:prefs.operator,name:personnel[prefs.operator][0],team:0,
  kills:m.kills,assists:m.assists,deaths:m.deathCount+Number(!m.team&&p.hp<=0),
  damage:m.dealt,shots:m.shots,hits:m.hits,heads:m.heads,held:m.held,count:m.count
 };
 me.score=personalScore(me);
 const xp=final?.aborted?0:Math.round((me.kills*40+me.assists*20+me.count*120+me.heads*10+(win?330:0)+Math.floor(me.held)*6)*(online?1:1+.2*prefs.diff));
 if(!final?.aborted){
  prefs.rounds++;prefs.xp+=xp;prefs.frags+=me.kills;
  if(win){prefs.wins++;if(m.ops&&(!prefs.best||m.time<prefs.best))prefs.best=m.time}
  save()
 }
 refresh();
 const placement=online?1+rows.indexOf(me):m.solo?(win?1:1+bots.filter(b=>b.hp>0).length):0;
 renderReport({win,reason,online,xp,me,rows,placement,team:m.team,ops:m.ops,solo:m.solo,
  time:final?.duration??m.time,blue:m.blue,red:m.red,map:m.royale?'VEYRA':maps[final?.region??prefs.region],
  royale:m.royale,supplies:m.supplies,mode:m.royale?(online?'BATTLE ROYALE · ÖZEL ODA':'BATTLE ROYALE · SOLO'):online?'ÇEVRİM İÇİ · TAKIM MAÇI':types[prefs.game].name,
  onHome:home,retryLabel:online?'YENİ ODA':undefined,onRetry:online?()=>{home();openRoom(undefined,!!m.royale)}:()=>begin(m.royale?'royale':undefined)});
 show('result',true)
}
