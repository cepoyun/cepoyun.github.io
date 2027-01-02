// One end-of-match view, shared by local games and the room's final standings.
// Room names and messages are untrusted. Never use them in an attribute or ID.
function renderReport(data){
 const {me,team,solo,ops,online}=data;
 const rows=online&&Array.isArray(data.rows)?data.rows:[];
 const own=rows.findIndex(row=>row.id===me.id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const num=n=>Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
 const operator=row=>Number.isInteger(row.operator)&&personnel[row.operator]?row.operator:0;
 const side=row=>row.team===1?'TURUNCU':'TURKUAZ';
 const rank=online&&data.royale?me.place:(own>=0?own+1:num(data.placement));
 const unit=personnel[operator(me)];
 const name=online&&me.name?me.name:unit[0];
 const selfLabel=online?unit[0]+(team?' · '+side(me):''):team?side(me)+' TAKIM':unit[1].toLocaleUpperCase('tr-TR');
 const accuracy=me.shots>0?Math.min(100,Math.round(100*num(me.hits)/me.shots)):0;
 const field=(label,value)=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
 const ratio=num(me.deaths)?(num(me.kills)/num(me.deaths)).toFixed(2).replace('.',','):num(me.kills);
 const objective=online&&team?field('K/D',ratio):team?field('KONTROL',num(me.held)+' sn'):ops?field('VERİ',num(me.count)+' / 2'):
  field('SIRALAMA',rank?rank+(data.royale?' / '+royaleSize:'.'):'—');
 const detail=field('ELEME',num(me.kills))+field('ÖLÜM',num(me.deaths))+(data.royale?field('İKMAL',num(data.supplies)):field('ASİST',num(me.assists)))+
  field('HASAR',num(Math.round(me.damage)))+field('KAFADAN',num(me.heads))+objective+
  field('ATIŞ',num(me.shots))+field('İSABET',num(me.hits))+field('İSABET ORANI','%'+accuracy);
 const teams=team?'<div class="repSides"><span>TURKUAZ <b>'+num(data.blue)+'</b></span><i>–</i><span><b>'+num(data.red)+'</b> TURUNCU</span></div>':'';
 const rankNote=online&&rank&&!solo?'<span class="repRank">'+rank+'. SIRA</span>':'';
 const standing=(row,i)=>{
  const mine=i===own;
  const status=(mine?'<small>SEN</small>':'')+(row.bot?'<small>BOT</small>':'')+(row.left?'<small>AYRILDI</small>':'');
  const color=team?(row.team===1?'repOrange':'repTeal'):'';
  return '<tr class="'+color+(mine?' repMe':'')+'"'+(mine?' aria-current="true"':'')+'>'+
   '<td>'+(data.royale?(row.place?row.place+'.':'—'):(i+1)+'.')+'</td><th scope="row"><div>'+mugshot(operator(row))+
   '<bdi dir="auto">'+esc(row.name||personnel[operator(row)][0])+'</bdi>'+status+'</div></th>'+
   '<td>'+num(row.kills)+'</td><td>'+num(row.deaths)+'</td><td class="repA">'+num(row.assists)+'</td><td>'+num(row.score)+'</td></tr>'
 };
 const board=rows.length?'<div class="repBoard" tabindex="0" role="region" aria-label="Maç sıralaması"><table aria-label="Oyuncuların skor sıralaması">'+
  '<thead><tr><th scope="col">SIRA</th><th scope="col">OYUNCU</th><th scope="col">ELEME</th><th scope="col">ÖLÜM</th><th scope="col" class="repA">ASİST</th><th scope="col">SKOR</th></tr></thead>'+
  '<tbody>'+rows.map(standing).join('')+'</tbody></table></div>':'';
 const box=$('summary');
 box.dataset.ranked=rows.length?'yes':'no';
 box.innerHTML='<div class="repTop"><div class="repMeta"><span>'+esc(data.mode)+' &nbsp;/&nbsp; '+esc(data.map)+'</span><time>'+clock(num(data.time))+'</time></div>'+
  '<div class="repOutcome"><h1>'+esc(data.reason)+'</h1>'+teams+'</div></div>'+
  '<div class="repBody"><div class="repPersonal" role="group" aria-label="Kişisel skor tablon">'+
  '<div class="repProfile">'+mugshot(operator(me))+'<div class="repName"><bdi dir="auto">'+esc(name)+'</bdi><small>'+esc(selfLabel)+'</small></div>'+
  '<div class="repScore"><small>KİŞİSEL SKOR</small><b>'+num(me.score)+'</b></div></div>'+
  '<dl class="repMetrics">'+detail+'</dl><div class="repReward">'+rankNote+'<span>+'+num(data.xp)+' TP</span></div></div>'+
  board+'</div><div class="actions"><button id="goHome" class="glass btn">ANA MENÜ</button>'+
  '<button class="main" id="retry">'+esc(data.retryLabel||'TEKRAR OYNA')+'</button></div>';
 box.scrollTop=0;
 $('goHome').onclick=data.onHome;
 $('retry').onclick=data.onRetry
}
