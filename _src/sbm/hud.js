/* STRIKEBOUND MOBILE / field display. Geometry of the tactical map is cached at level load.
   Screen overlays are drawn in scale-independent logical units. */
const fieldDisplay=(()=>{
 const pale='#fbfaf1',aqua='#62f4e1',amber='#ff883e',red='#ff5739',muted='#bccdd1',
       dark='#06121bdd',ink='#04111a',projection=new T.Vector3(),atlas=document.createElement('canvas'),
       ag=atlas.getContext('2d'),headings=['K','KD','D','GD','G','GB','B','KB'],zoneNames=['A','B','T'];
 let w=0,height=0,cx=0,cy=0,mini=0,lastMarkX=0,lastMarkY=0;
 const label=(str,x,y,size,color=pale,align='center',weight=700,max=1000)=>{
  h.fillStyle=color;h.font=weight+' '+size+'px BC,Arial,sans-serif';h.textAlign=align;h.textBaseline='middle';
  h.fillText(str,x,y,max)
 };
 function outline(str,x,y,size,color=pale,max=1000){
  h.font='800 '+size+'px BC,Arial,sans-serif';h.textAlign='center';h.textBaseline='middle';
  h.lineWidth=2.7;h.strokeStyle='#04111abe';h.strokeText(str,x,y,max);h.fillStyle=color;h.fillText(str,x,y,max)
 }
 function path(pts,bg,line,sw=1){
  h.beginPath();h.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)h.lineTo(pts[i],pts[i+1]);
  if(bg){h.closePath();h.fillStyle=bg;h.fill()}
  if(line){h.strokeStyle=line;h.lineWidth=sw;h.stroke()}
 }
 function panel(x,y,a,b,color=dark,bevel=6){
  path([x,y,x+a,y,x+a,y+b-bevel,x+a-bevel,y+b,x,y+b],color)
 }
 function rect(x,y,a,b,color){h.fillStyle=color;h.fillRect(x,y,a,b)}
 function line(x,y,a,b,color,width=1){
  h.beginPath();h.moveTo(x,y);h.lineTo(a,b);h.strokeStyle=color;h.lineWidth=width;h.stroke()
 }
 function disk(x,y,r,fill,stroke,sw=1){
  if(r<=0)return;h.beginPath();h.arc(x,y,r,0,tau);
  if(fill){h.fillStyle=fill;h.fill()}
  if(stroke){h.strokeStyle=stroke;h.lineWidth=sw;h.stroke()}
 }
 function arc(x,y,r,from,to,color,width){
  h.beginPath();h.arc(x,y,r,from,to);h.strokeStyle=color;h.lineWidth=width;h.stroke()
 }
 function diamond(x,y,r,color,fill=ink,thick=1.6){
  path([x,y-r,x+r,y,x,y+r,x-r,y,x,y-r],fill,color,thick)
 }
 function pulseColor(){return m.pointOwner===1?aqua:m.pointOwner===2?'#ffdb81':m.pointOwner===-1?red:amber}
 function prepare(){
  if(map.limit)return prepareVeyra();
  const side=740;
  atlas.width=atlas.height=side;
  ag.save();ag.translate(side/2,side/2);ag.scale(10,10);
  const colorway=[['#162b35','#65818d','#37525e'],['#342c29','#8b7261','#5c4b42'],['#121b34','#62b1cf','#495572'],['#132b28','#bba87b','#4e6856'],['#183245','#99b9cd','#58748a'],['#302729','#be905f','#745645'],['#152829','#8faf9a','#426258'],['#2f332f','#d0ab79','#467b93']][prefs.region];
  ag.fillStyle=colorway[0];ag.fillRect(-37,-37,74,74);
  for(let i=0;i<2;i++){
   for(const b of map.blocks){
    const x=b.x-b.w/2,z=b.z-b.d/2,big=b.h>=1.7;
    if(!i){
     ag.fillStyle='#020b1388';ag.fillRect(x+.45,z+.65,b.w,b.d);continue
    }
    ag.fillStyle=colorway[big?1:2];
    ag.fillRect(x,z,b.w,b.d);
    ag.fillStyle=big?'#ffeec442':'#e7faff23';ag.fillRect(x,z,b.w,Math.min(.24,b.d));
    ag.strokeStyle='#091a2299';ag.lineWidth=.10;ag.strokeRect(x,z,b.w,b.d);
   }
  }
  for(let i=-35;i<=35;i+=5){
   ag.fillStyle=i%10?'#f8fffa09':'#f8fffa16';ag.fillRect(i,-37,.1,74);ag.fillRect(-37,i,74,.1)
  }
  ag.restore()
 }
 function prepareVeyra(){
  const side=1152,lim=map.limit,diameter=lim*2;
  atlas.width=atlas.height=side;ag.save();ag.translate(side/2,side/2);ag.scale(side/diameter,side/diameter);
  ag.fillStyle='#304943';ag.fillRect(-lim,-lim,diameter,diameter);
  // District terrain under the actual street network and collision plan.
  for(const s of dropSites){
   const {x,z}=s.target,g=ag.createRadialGradient(x,z,4,x,z,52);
   g.addColorStop(0,s===dropSites[1]?'#486641':'#786849');g.addColorStop(1,'#5e664600');
   ag.fillStyle=g;ag.fillRect(x-52,z-52,104,104)
  }
  ag.lineCap=ag.lineJoin='round';
  for(const road of veyraRoads){
   const path=new T.CatmullRomCurve3(road.map(([x,z])=>new V(x,0,z)));
   ag.beginPath();for(const q of path.getPoints(road.length*11))ag.lineTo(q.x,q.z);
   ag.lineWidth=5.7;ag.strokeStyle='#afa076';ag.stroke();ag.lineWidth=4.4;ag.strokeStyle='#646552';ag.stroke()
  }
  for(const b of map.blocks){
   ag.fillStyle='#142620b5';ag.fillRect(b.x-b.w/2+.75,b.z-b.d/2+.85,b.w,b.d);
   ag.fillStyle=b.h<1.8?'#9a916d':b.w*b.d>2?'#d4c8a1':'#22382f';
   ag.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)
  }
  for(let i=-lim+50;i<lim;i+=50){
   ag.fillStyle='#f7fff424';ag.fillRect(i,-lim,.52,diameter);ag.fillRect(-lim,i,diameter,.52)
  }
  ag.restore()
 }
 function drawMap(big){
  const size=big?Math.min(w-40,height-97):mini;
  const left=big?cx-size/2:15,top=big?cy-size/2+1:13,x0=left+size/2,y0=top+size/2,
    local=m.royale&&!big&&m.revealUntil<=m.time,halfView=local?72:m.royale?map.limit:37,
    k=size/(2*halfView),scale=big?1.48:1;
  const pad=local?map.limit-halfView:0;
  const dx=local?clamp(p.x,-pad,pad)*k:0,dz=local?clamp(p.z,-pad,pad)*k:0;
  if(big){
   rect(0,0,w,height,'#020a10df');
   label(m.royale?'VEYRA':maps[prefs.region],left,top-24,19,pale,'left',800);
   label('TAKTİK HARİTA',left+size,top-24,13,aqua,'right');
  }
  h.save();h.translate(x0,y0);
  rect(-size/2-2,-size/2-2,size+4,size+4,ink);
  h.save();h.beginPath();h.rect(-size/2,-size/2,size,size);h.clip();
  h.translate(-dx,-dz);
  const extent=m.royale?map.limit*k:size/2;
  h.drawImage(atlas,-extent,-extent,extent*2,extent*2);
  if(m.solo&&m.center&&m.radius>0){
    const x=m.center.x*k,y=m.center.z*k;
    h.beginPath();h.rect(dx-size/2,dz-size/2,size,size);h.moveTo(x+m.radius*k,y);h.arc(x,y,m.radius*k,0,tau);
    h.fillStyle='#ff542740';h.fill('evenodd');
    disk(x,y,m.radius*k,null,aqua,1.45*scale);
    if(m.outside){h.setLineDash([3,3]);line(p.x*k,p.z*k,x,y,aqua,1.5);h.setLineDash([])}
  }
  if(m.royale){
   h.setLineDash([5,3]);disk(m.nextCircle.x*k,m.nextCircle.z*k,m.nextRadius*k,null,'#fffff4ec',1.35*scale);h.setLineDash([]);
   for(const it of big?m.brLoot:nearbyLoot(p))if(it.active&&(big||dist(p,it)<32)){
    disk(it.x*k,it.z*k,big?1.91:1.8,brKinds[it.kind][0],ink,.66)
   }
   if(big)for(const site of dropSites){
    const max=size*.227;
    outline(site.name,clamp(site.target.x*k,(max-size)/2+1,(size-max)/2-1),site.target.z*k-9,11.5,pale,max)
   }
   if(!m.radarUsed)diamond(0,radarStation.z*k,big?6:3.7,aqua,ink,1.8);
   if(m.pin){
    const x=m.pin.x*k,z=m.pin.z*k;
    line(p.x*k,p.z*k,x,z,'#ffdf72a9',1.2);diamond(x,z,big?6.7:4.7,ink,'#ffcf46',1.45)
   }
  }
  if(m.solo&&!m.royale)for(const s of supply)if(!s.taken){
    const x=s.x*k,y=s.z*k,r=3.4*scale;
    disk(x,y,r+1,'#042821cc');
    line(x-r,y,x+r,y,'#87ffb1',1.7*scale);line(x,y-r,x,y+r,'#87ffb1',1.7*scale)
  }
  if(smoke)disk(smoke.x*k,smoke.z*k,(smoke.r||0)*k,'#d5dbdf78','#f9f6ed9f');
  if(echo)disk(echo.x*k,echo.z*k,4.3*scale,'#43dfe353',aqua,1);
  h.save();h.translate(p.x*k,p.z*k);h.rotate(p.yaw);
  const frustum=big?size*.28:31;
  h.beginPath();h.moveTo(0,0);h.arc(0,0,frustum,-2.16,-.98);h.closePath();h.fillStyle='#fafff92d';h.fill();
  h.restore();
  for(const b of bots){
   if(b.hp<=0)continue;
   const x=b.x*k,y=b.z*k;
   if(b.ally)disk(x,y,2.95*scale,aqua,ink,1.2);
   else if(m.royale?m.revealUntil>m.time||dist(b,p)<48&&(b.seen||echo||b.fire>.04||m.time-b.lastShot<.8):b.seen||echo||b.fire>.04||m.time-b.lastShot<.8){
     if(m.time-b.lastShot<.8)disk(x,y,(4+Math.max(0,m.time-b.lastShot)*6)*scale,null,'#ff734699',1.2);
     diamond(x,y,3.75*scale,ink,red,1);
   }
  }
  h.restore();
  const half=size/2;
  for(let a of [-1,1])for(let b of [-1,1]){
    const x=a*half,y=b*half;
    path([x-a*9,y,x,y,x,y-b*9],null,'#e8f7f7de',1.45)
  }
  function marker(z,id,color){
    const x=z.x*k,y=z.z*k;
    if(big)disk(x,y,z.r*k,color+'35',color,1.4);
    diamond(x,y,8*scale,color,'#071621f3',1.6);
    if(id)label(id,x,y+.2,10*scale,pale,'center',800);
    else disk(x,y,2.4*scale,color)
  }
  if(m.team&&!m.online&&flag)marker(flag,'',pulseColor());
  if(m.ops)for(const z of zones)if(z.root.visible)marker(z,zoneNames[z.id],z.id===2?aqua:amber);
  h.save();h.translate(p.x*k-dx,p.z*k-dz);h.rotate(p.yaw);h.scale(scale,scale);
  path([0,-7.2,5.25,5,-.1,2.1,-5.25,5,0,-7.2],pale,ink,1.2);h.restore();h.restore();
  if(!big){
    rect(left+size-18,top-1,19,18,'#04141dcd');path([left+size-12,top+4,left+size-4,top+4,left+size-4,top+12],null,pale,1.4);
    line(left+size-4,top+4,left+size-13,top+13,pale,1.4);
  }else{
    const lineY=top+size+17;
    if(m.royale){
     label('● SEN',left,lineY,12,pale,'left');label('◆ RAKİP',left+42,lineY,12,'#ff856b','left');
     label('─ ÇEMBER',left+99,lineY,12,aqua,'left');
     label('- - SONRAKİ ALAN',left+size,lineY,12,pale,'right');
     label(touch?'HEDEFE DOKUN  /  KAPATMAK İÇİN HARİTA DIŞINA DOKUN':'M   /   KAPAT',cx,lineY+18,11.5,muted,'center',700,size);
     return
    }
    disk(left+3,lineY,3.5,pale);label('SEN',left+12,lineY,12,pale,'left');
    diamond(left+57,lineY,4.3,red,red);label('RAKİP',left+67,lineY,12,pale,'left');
    if(m.solo)label('+ İKMAL',left+117,lineY,12,'#87ffb1','left');
    if(m.team){disk(left+121,lineY,3.5,aqua);label('TAKIM',left+131,lineY,12,pale,'left')}
    label(touch?'KAPATMAK İÇİN DOKUN':'M  /  KAPAT',left+size,lineY,11,muted,'right',700,Math.max(85,size-183));
    path([left+size-16,top+24,left+size-11,top+14,left+size-6,top+24],pale);
    outline('K',left+size-11,top+34,11)
  }
 }
 function scoreboard(){
  const small=portrait||w<625,sw=small?174:216,sy=11,half=sw*.5,timer=clock(Math.ceil(m.left)),
    l=cx-half,r=cx+half,
    t1=m.team?Math.floor(m.blue):m.ops?m.count+'/2':(m.remaining??bots.reduce((n,b)=>n+(b.hp>0?1:0),1)),
    t2=m.team?Math.floor(m.red):m.kills;
  path([l-9,sy,r+9,sy,r-3,sy+33,l+3,sy+33],dark);
  path([l-9,sy,cx-31,sy,cx-36,sy+33,l+3,sy+33],'#1279787a');
  path([r+9,sy,cx+31,sy,cx+36,sy+33,r-3,sy+33],'#af411e87');
  label(timer,cx,sy+16.5,20,m.left<25?'#ff9e71':pale,'center',800);
  if(m.team){
    label(t1,(l+cx-31)/2,sy+16,23,aqua,'center',800);
    label(t2,(r+cx+31)/2,sy+16,23,'#ffab7b','center',800);
    rect(cx-36-(half-39)*clamp(t1/(m.online?roundGoal:60)),sy+31,(half-39)*clamp(t1/(m.online?roundGoal:60)),2.3,aqua);
    rect(cx+36,sy+31,(half-39)*clamp(t2/(m.online?roundGoal:60)),2.3,amber);
    if(m.online){
     const ping=net?.ping,team=m.myTeam?'TURUNCU':'TURKUAZ';
     panel(cx-82,45,164,19,'#06141bcc',4);
     if(Number.isFinite(ping)){
      label(team+' · '+roundGoal,cx-74,54.5,12,m.myTeam?amber:aqua,'left',800,80);
      const shade=ping>180?'#ff8f71':ping>95?'#ffd479':aqua;
      for(let j=0;j<3;j++)rect(cx+12+j*4,58-j*3,2,3+3*j,(ping>180?j===0:ping>95?j<2:true)?shade:'#d6e3ef55');
      label(ping+' ms',cx+74,54.5,12,shade,'right',700,47)
     }else label(team+' · HEDEF '+roundGoal,cx,54.5,12,m.myTeam?amber:aqua,'center',800)
    }else{
    const title=points[prefs.region][m.index]||'VERİCİ',col=pulseColor(),left=Math.max(0,Math.ceil(m.rotation-m.time)),
      word=m.pointOwner===2?'ÇEKİŞMELİ':title;
    panel(cx-74,45,148,19,'#06141bcc',4);diamond(cx-61,54,4.4,col,col,1);
    label(word,cx-50,54.5,12,pale,'left',800,84);
    label(left+' sn',cx+62,54.5,12,col,'right');
    }
  }else{
    const xL=(l+cx-31)*.5,xR=(r+cx+31)*.5;
    label(m.ops?'VERİ':'KALAN',xL,sy+7.4,9.5,muted);label(t1,xL,sy+22,17.3,aqua,'center',800);
    label('ELEME',xR,sy+7.4,9.5,muted);label(t2,xR,sy+22,17.3,'#ffbd8e','center',800)
  }
  if(m.online&&m.royale){
    const ping=net?.ping,alive=match.seats.reduce((n,r)=>n+Number(!r.left&&r.unit.hp>0),0);
    const x=w-63;
    panel(x-54,57,108,20,dark,4);
    label(alive+' OYUNCU',x-47,67,11,pale,'left',700,54);
    label(Number.isFinite(ping)?ping+' ms':'YEREL',x+46,67,11,ping>180?amber:aqua,'right',800,39)
  }
  if(m.team){
    const q=pos.pause,px=q.x/U,py=q.y/U;
    if(small)panel(px-24,py+26,48,21,'#03121bce',4);
    else panel(px-103,py-14,72,28,'#03121bce',5);
    label('ELEME',small?px-19:px-95,small?py+37:py,small?9.5:11,muted,'left');
    label(m.kills,small?px+19:px-42,small?py+37:py+.5,small?14:18,pale,'right',800)
  }
  const angle=((p.yaw*180/pi)%360+360)%360,cy0=m.team?77:58,unit=small?1.36:2.28,reach=small?78:125;
  for(let mark=Math.round(angle/5)*5-55;mark<angle+56;mark+=5){
    const dx=(mark-angle)*unit,x=cx+dx;
    if(Math.abs(dx)>reach)continue;
    const canonical=(mark+360)%360;
    h.globalAlpha=clamp((reach-Math.abs(dx))/17);
    line(x,cy0,x,cy0+(mark%15?3:6),'#07151fba',2.7);
    line(x,cy0,x,cy0+(mark%15?3:6),pale,1);
    if(mark%45===0)outline(headings[canonical/45],x,cy0-7,11.7,canonical===0?'#ffbc73':pale);
    else if(!small&&mark%15===0)outline(String(canonical),x,cy0-7,9.2,pale);
  }
  h.globalAlpha=1;
  path([cx-4,cy0+7,cx,cy0+1,cx+4,cy0+7],amber,'#2d1604aa');
 }
 function aimOverlay(){
  const scope=p.gun===2&&p.aim>.93,r=Math.min(cx,cy)*.91;
  if(scope){
   h.beginPath();h.rect(0,0,w,height);h.moveTo(cx+r,cy);h.arc(cx,cy,r,0,tau);
   h.fillStyle='#03080bf9';h.fill('evenodd');
   const lens=h.createRadialGradient(cx,cy,r*.68,cx,cy,r);
   lens.addColorStop(0,'#091b2500');lens.addColorStop(.9,'#091b2545');lens.addColorStop(1,'#00080bda');
   disk(cx,cy,r,lens,'#090f0e',5);disk(cx,cy,r+3,null,'#344047',1.1);
   h.save();h.translate(cx,cy);
   for(let k=0;k<4;k++){
     line(5,0,r,0,'#081014f4',1.08);line(r*.54,0,r,0,'#081014',3.8);
     for(let i=1;i<7;i++){
      const o=r*.078*i,mark=i%2?2:3.8;
      line(o,-mark,o,mark,'#081014',1.15)
     }
     for(let j=-3;j<=3;j++){
       const a=j*pi/16;
       line((r-6)*Math.cos(a),(r-6)*Math.sin(a),(r-3)*Math.cos(a),(r-3)*Math.sin(a),'#95a9a7a1',.7);
     }
     h.rotate(pi/2)
   }
   h.restore();disk(cx,cy,2,'#ff4018','#301107',.6);
  }else{
   const f=clamp(1-p.aim*1.6),a=4.7+8*(p.kick||0)+7*p.run+(p.gun===3?6:0);
   if(!renderer.isWebGLRenderer&&p.aim>.72)disk(cx,cy,1.6,'#ff5c38','#301107',.5);
   if(f>.01){
    h.save();h.globalAlpha=f;h.translate(cx,cy);
    for(let i=0;i<4;i++){
     line(a,0,a+6.3,0,'#07131dce',3.7);line(a,0,a+6.3,0,pale,1.8);h.rotate(pi/2)
    }
    if(p.gun===3)disk(0,0,a+1.6,null,'#fffbea98',1.4);
    disk(0,0,1.5,pale,'#031621bb',.88);h.restore()
   }
  }
  if(p.hit>0||p.kill>0){
   const col=p.kill>0?(p.head>0?'#ffd36c':'#ff5737'):pale;
   h.save();h.globalAlpha=clamp(2.8*Math.max(p.hit,p.kill));h.translate(cx,cy);h.rotate(pi*.25);
   for(let i=0;i<4;i++){line(6,0,15,0,ink,3.5);line(6,0,15,0,col,2.0);h.rotate(pi/2)}
   h.restore();
  }
 }
 function marker(q,id,col,inside){
  const d=Math.round(dist(p,q)),yaw=wrap(bearing(p,q)-p.yaw),scoped=p.gun===2&&p.aim>.93;
  if(scoped&&!inside)return;
  const v=projection.set(q.x,2.8,q.z).project(camera);
  const inFront=v.z<1&&v.z>-1&&Math.abs(v.x)<.94;
  const minY=Math.min(cy-46,(m.team?107:93)+(m.time<m.msgTill?19:0)),maxY=height-118;
  let x,y;
  if(inside){
    x=cx;y=cy+55;
    if(m.ops){
      const prog=clamp(q.progress||0);
      disk(x,y,16,dark,'#c6dbe380',2.7);
      arc(x,y,16,-pi*.5,-pi*.5+tau*prog,aqua,3.1);label(id,x,y+.3,15,pale,'center',800);
      outline(id==='T'?'TAHLİYE':'VERİ ALINIYOR',x,y+29,11.6,aqua)
    }
    return
  }
  if(inFront){
    x=clamp(cx*(1+v.x),23,w-23);y=clamp(cy*(1-v.y)-13,minY,maxY);
    if(Math.abs(x-cx)<62&&Math.abs(y-cy)<47)y=cy-49;
    if(x<mini+33&&y<mini+35)y=mini+40;
  }else{
    x=cx+(yaw>0?1:-1)*(portrait?cx-28:Math.min(cx-33,cy*.86));y=cy-48;
  }
  if(Math.abs(x-lastMarkX)<37&&Math.abs(y-lastMarkY)<40){
    x=lastMarkX+(lastMarkX>cx?-42:42);
  }
  lastMarkX=x;lastMarkY=y;
  if(!inFront){
    const a=yaw>0?1:-1;
    path([x+14*a,y-4,x+20*a,y,x+14*a,y+4],col,ink,.65);
  }
  h.save();h.globalAlpha=p.aim>.5?.68:1;
  diamond(x,y,11.5,col,'#04131dde',1.75);
  if(id)label(id,x,y+.2,12.2,pale,'center',800);else disk(x,y,3,col);
  outline(d+' m',x,y+20,11.8);
  h.restore()
 }
 function worldMarkers(){
  lastMarkX=-100;lastMarkY=-100;
  if(m.team&&!m.online&&flag)marker(flag,'',pulseColor(),dist(p,flag)<flag.r);
  if(m.ops)for(const zone of zones){
    if(zone.root.visible)marker(zone,zoneNames[zone.id],zone.id===2?aqua:amber,m.active===zone||dist(p,zone)<zone.r)
  }
  if(m.royale&&!m.drop){
   if(dist(p,m.center)<m.radius-3.8&&m.pin)marker(m.pin,'','#ffda64',false);
   if(!m.radarUsed&&dist(p,radarStation)<25){
    if(m.scan>0){
     panel(cx-68,cy+32,136,23,dark);label('RADAR TARANIYOR',cx,cy+43,12,aqua);
     rect(cx-67,cy+52,134*m.scan,2.8,aqua)
    }else if(!m.pin)marker(radarStation,'R',aqua,false)
   }
   if(p.aim<.33&&m.time-p.lastShot>.4){
    let near=13,found;
    for(const q of nearbyLoot(p)){
     if(!q.active||q.kind==='med'&&p.hp>=100||q.kind==='armor'&&p.armor>=100)continue;
     const d=dist(p,q);if(d>near||d<1.3)continue;
     const v=projection.set(q.x,.98,q.z).project(camera);
     if(v.z<0||v.z>1||Math.abs(v.x)>.82||Math.abs(v.y)>.67||!sight(p,p.eye,q,.54))continue;
     near=d;found=q
    }
    if(found){
     const [col,title]=brKinds[found.kind],v=projection.set(found.x,1.1,found.z).project(camera);
     const x=cx*(1+v.x),y=cy*(1-v.y);
     if(y<height-77&&y>92&&!(x<mini+33&&y<mini+48)){
      const dy=Math.abs(x-cx)<37&&Math.abs(y-cy)<32?cy-30:y;
      outline(title+' · '+Math.ceil(near)+' m',x,dy,12,col)
     }
    }
   }
  }
  if(m.solo&&m.center){
   const near=dist(m.center,p)>m.radius-3.8;
   if(near)marker(m.center,'',aqua,false)
   else if(m.royale&&m.shrinking&&!m.pin&&dist(p,m.nextCircle)>m.nextRadius)marker(m.nextCircle,'',pale,false)
  }
  if(m.team)for(const b of bots){
   if(!b.ally||b.hp<=0)continue;
   const v=projection.set(b.x,(b.y||0)+2.07-.38*(b.crouch||0),b.z).project(camera);
   if(v.z<0||v.z>=1||Math.abs(v.x)>.97||Math.abs(v.y)>.88)continue;
   const x=cx*(1+v.x),y=cy*(1-v.y);
   if(y<90||Math.abs(x-cx)<20&&Math.abs(y-cy)<28)continue;
   path([x-5.4,y-3.5,x,y-.9,x+5.4,y-3.5,x+5.4,y,x,y+3.4,x-5.4,y,x-5.4,y-3.5],aqua,ink,.9)
  }
 }
 function effects(){
  const hurt=clamp(p.hurt||0),danger=m.outside||p.hp<30;
  if(smoke&&smoke.r>.1){
    const k=clamp((smoke.r-dist(smoke,p))/1.13);
    if(k>.001){
     h.globalAlpha=.88*k;rect(0,0,w,height,'#818785');h.globalAlpha=1
    }
  }
  if(hurt||danger){
   h.save();h.globalAlpha=clamp(.88*hurt+(danger?.24+.11*Math.sin(5*m.time):0));
   const g=h.createRadialGradient(cx,cy,.12*Math.min(cx,cy),cx,cy,.89*Math.max(cx,cy));
   g.addColorStop(0,'#cc0c0400');g.addColorStop(.56,'#ab170e55');g.addColorStop(1,'#af150cee');
   rect(0,0,w,height,g);h.restore()
  }
  if(m.damage)for(const q of m.damage){
    const f=clamp(1-(m.time-q.t)/.85);if(!f)continue;
    const a=wrap(q.yaw-p.yaw)-pi/2,r=Math.min(72,.35*Math.min(w,height));
    h.globalAlpha=f;arc(cx,cy,r,a-.39,a+.39,'#611b0d',6);
    arc(cx,cy,r,a-.36,a+.36,'#ff5535',4);arc(cx,cy,r+1.3,a-.17,a+.17,'#ffd7b7',1);h.globalAlpha=1
  }
 }
 function footer(){
  const hp=Math.max(0,Math.ceil(p.hp)),color=hp<=30?red:hp<=55?'#ffb153':aqua,
    weapon=guns[p.gun],ammo=p.ammo[p.gun],count=p.reserve[p.gun],
    low=ammo<=Math.max(2,weapon.cap*.2),ammoColor=low?'#ffad69':pale,
    y=height-43,left=cx-142;
  path([left-7,y,left+131,y,left+139,y+34,left+1,y+34],dark);
  path([left+135,y,left+290,y,left+282,y+34,left+143,y+34],dark);
  rect(left+8,y+12,12,4,color);rect(left+12,y+8,4,12,color);
  label(hp,left+28,y+14,19,pale,'left',800);
  if(m.royale&&p.armor>0){
   label('ZIRH '+Math.ceil(p.armor),left+123,y+14,12,'#90d7ff','right');
   rect(left+9,y+30,118*clamp(p.armor/100),2.45,'#69caff')
  }else if(p.shield>m.time)label('KORUMA',left+123,y+14,10.7,aqua,'right');
  else if(hp<=30)label('SIĞIN',left+123,y+14,11.5,'#ff916d','right');
  for(let j=0;j<10;j++){
    rect(left+9+j*11.9,y+24,10.8,4.2,'#94abb555');
    rect(left+9+j*11.9,y+24,10.8*clamp(hp*.1-j),4.2,color)
  }
  label(weapon.name,left+151,y+12,14.5,pale,'left',800,56);
  const mode=prefs.auto?'OTOMATİK':p.gun<2?'SERİ':'TEK';
  label(mode,left+151,y+24,9.2,muted,'left',700,53);
  label(ammo,left+236,y+17,26,ammoColor,'right',800);
  line(left+241,y+24,left+246,y+10,'#b7d4dc81',1.3);
  label(count,left+250,y+19,15.4,muted,'left',700);
  if(p.reload>0){
    const progress=clamp(1-p.reload/weapon.reload);
    panel(cx-55,y-27,110,21,dark,4);
    label('ŞARJÖR  '+p.reload.toFixed(1)+' sn',cx,y-17,11.9,pale);
    rect(cx-55,y-8,106*progress,2.4,amber);
  }else if(ammo===0){
    outline(count?'ŞARJÖR DEĞİŞTİR':'SİLAH DEĞİŞTİR',cx,y-15,13,'#ffbc72')
  }
 }
 function paceIndicator(){
  const fast=p.sprint>.32,running=p.run>.35,lit=fast||sprintLock,tint=lit?'#ffbd71':aqua;
  if(!touch){
   if(lit){
    const top=mini+(m.royale?19:0);
    panel(15,top+20,100,21,dark,4);
    path([24,top+31,28,top+27,32,top+31,32,top+34,28,top+30,24,top+34],tint);
    label(sprintLock?'OTO DEPAR':'DEPAR',73,top+31,12,tint,'center',800);
   }
   return
  }
  const b=pos.sprint,x=b.x/U,y=b.y/U,r=b.r/U;
  if(lit||running){
   const f=lit?1:clamp(p.run)*.58;
   arc(x,y,r+2,-pi*.5,tau*f-pi*.5,tint,2)
  }
  const size=Math.min(11,r*.49),tagY=y+r+size*.8;
  let clear=tagY<height-45;
  for(const key in pos){
   const q=pos[key];
   if(key!=='sprint'&&Math.hypot(Math.max(0,Math.abs(q.x/U-x)-18),q.y/U-tagY)<q.r/U+size*.5){clear=false;break}
  }
  if(clear)outline(sprintLock?'OTO DEPAR':'DEPAR',x,tagY,size,lit?tint:pale,r*2.2);
  if(joyPointer===null||stick.y>-.38||p.aim>.22)return;
  const a=pointers.get(joyPointer);
  if(!a)return;
  const jx=a.x/U,jy=a.y/U,R=pos.joy.r/U,col=stickBoost?tint:running?aqua:pale;
  for(let k=0;k<2;k++){
   const top=jy-R*(.82+.13*k);
   path([jx-8,top+4,jx,top,jx+8,top+4],null,ink,3.2);
   path([jx-8,top+4,jx,top,jx+8,top+4],null,col,1.8)
  }
 }
 function action(k,t,txt,hotkey){
  const el=btn[k],badge=$('cd-'+k),active=t>0,remaining=active?String(Math.ceil(t)):'';
  el.classList.toggle('busy',active);
  if(badge.textContent!==remaining)badge.textContent=remaining;
  if(touch){
    const q=pos[k];if(!q)return;
    const x=q.x/U,yr=q.y/U,r=q.r/U;
    if(yr+r+14<height-42||Math.abs(x-cx)>161)outline(txt,x,yr+r+8.3,10.75,k==='echo'?aqua:pale,74)
  }else{
    const x=k==='echo'?19:112,y=height-33;
    panel(x,y,86,23,'#03131cbb',4);rect(x+3,y+3,18,17,active?'#3b5257':k==='echo'?aqua:pale);
    label(hotkey,x+12,y+12,12.5,active?pale:ink);
    label(active?txt+' '+remaining:txt,x+27,y+12,11.3,pale,'left',800,54)
  }
 }
 function banner(str,y,color,maxWidth){
   h.font='800 13px BC,Arial,sans-serif';
   const rw=Math.min(maxWidth,h.measureText(str).width+32);
   panel(cx-rw/2,y-11,rw,22,'#050f18c9',5);rect(cx-rw/2,y-11,2,22,color);
   label(str,cx,y+.3,13,color,'center',800,rw-19)
 }
 function render(){
  w=W/U;height=H/U;cx=w*.5;cy=height*.5;
  mini=portrait?88:103;
  h.save();h.clearRect(0,0,W,H);h.scale(U,U);
  h.lineJoin='round';h.lineCap='butt';
  const hidden=!!(m.largeMap||m.drop);if(pad.hidden!==hidden)pad.hidden=hidden;
  if(m.drop){
   const d=m.drop;
   panel(cx-110,17,220,44,dark,6);
   label('VEYRA   /   '+d.site.name,cx,30,15,pale,'center',800);
   label('İNİŞ     '+Math.ceil(p.y)+' m     •     32 KİŞİ',cx,47,12,aqua);
   panel(cx-92,height-51,184,30,dark);
   rect(cx-92,height-51,184*d.t/d.end,2.6,amber);
   label(m.online?(match.started?'EŞ ZAMANLI İNİŞ':'OYUNCULAR BEKLENİYOR'):touch?'HEMEN İNMEK İÇİN DOKUN':'BOŞLUK    /    HEMEN İN',cx,height-35,12,pale);
   h.restore();return
  }
  if(m.largeMap){drawMap(true);h.restore();return}
  effects();
  if(!m.dead){
    worldMarkers();aimOverlay();
    footer();paceIndicator();
    if(!m.online){action('echo',p.cool,'YANKI','Q');action('smoke',p.fog,'SİS','G')}
    if(m.time<m.noticeTill&&m.notice)banner(m.notice,cy+((m.active&&m.ops)?105:53),pale,portrait?185:242);
    if(m.time<m.msgTill&&m.msg&&(!m.team||m.online||dist(p,flag)>flag.r))banner(m.msg,m.team?101:84,aqua,portrait?184:270);
    else if(m.outside)banner('ÇEMBERİN DIŞINDASIN',83,'#ff996c',191);
  }else if(m.royale&&m.online){
    banner('ELENDİN  •  '+match.me.place+'. SIRA',height-56,amber,238);
    if(m.watch)banner('İZLENİYOR  /  '+m.watch.name,height-30,aqua,238);
    if(match.seats.filter(r=>r.unit.hp>0).length>1)banner(touch?'OYUNCU DEĞİŞTİRMEK İÇİN DOKUN':'BOŞLUK  /  OYUNCU DEĞİŞTİR',height-82,pale,235);
  }else{
    rect(0,0,w,height,'#020a1399');panel(cx-111,cy-29,222,58,dark);
    label('YENİDEN DOĞUŞ',cx,cy-12,15,pale);
    label(Math.max(1,Math.ceil(m.dead-m.time)),cx,cy+11,26,aqua,'center',800)
  }
  drawMap(false);scoreboard();
  if(m.online&&m.royale&&net?.reconnecting)banner('YENİDEN BAĞLANIYOR…',cy-72,amber,215);
  if(m.royale){
   const t=Math.max(0,Math.ceil((m.shrinking?m.phaseEnd:m.closesAt)-m.time));
   const scan=m.revealUntil>m.time;
   panel(15,mini+15,mini,19,dark,3);
   label(scan?'RADAR  '+Math.ceil(m.revealUntil-m.time)+' sn':(m.shrinking?'DARALIYOR':'ÇEMBER '+(m.phase+1))+'   '+t+' sn',15+mini/2,mini+24,11.7,scan?amber:m.shrinking?'#ffce80':aqua,'center',700,mini-5)
  }
  h.restore()
 }
 return {render,prepare}
})();
function prepareMap(){fieldDisplay.prepare()}
function drawHUD(){fieldDisplay.render()}
