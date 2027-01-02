// Veyra • built fabric, measured in metres. All six districts use the same
// ground origin as the terrain. Only walls, posts and solid cover block movement.
function buildVeyraDistricts(kit){
 const {box,tube,beam,sphere,triangle,block,sign,pad,olive,ground}=kit;
 const pi=Math.PI,half=pi/2,steel=0x536263,dark=0x343c3d,cream=0xf6ebd1,
       stone=0xd4c4a8,teal=0x386f71,oak=0x96633d,rust=0xc85434,ochre=0xe1a033;
 const flanks=[-1,1];
 // A private seed keeps wear, pavers and skid marks independent of spawn placement.
 let finishSeed=3282;
 function next(){finishSeed=Math.imul(finishSeed,1664525)+1013904223>>>0;return finishSeed/4294967296}
 function paving(x,z,w,d){
  if(!ground)return;
  const g=ground;
  g.save();g.translate(x-w/2,z-d/2);
  g.fillStyle='#837868';g.fillRect(0,0,w,d);
  const colours=['#b6ab94','#b6ab94','#bfb399','#a69a85','#c0b6a1','#a89c87','#c3b59e'];
  for(let j=0;j<d/.51;j++){
   for(let u=-(j%2)*.49;u<w;){
    const n=.92+Math.floor(next()*3)*.28;
    g.fillStyle=colours[Math.floor(next()*colours.length)];
    g.fillRect(u,j*.51,n-.063,.453);
    u+=n;
   }
  }
  g.restore()
 }
 function serviceYard(x,z,w,d){
  if(!ground)return;
  const g=ground;
  g.save();g.translate(x-w/2,z-d/2);
  g.lineWidth=.094;g.strokeStyle='#36363680';
  for(let i=0;i<w/5;i++)for(let j=0;j<d/5;j++){
   g.fillStyle=next()>.52?'#fff3dc0f':'#47444111';
   g.fillRect(i*5,j*5,5,5);g.strokeRect(i*5,j*5,5,5);
  }
  for(let i=0;i<44;i++){
   g.save();g.translate(next()*(w-9)+4,next()*(d-9)+4);g.rotate(next()*6);
   g.strokeStyle='#28282520';g.lineWidth=.24+next()*.15;
   for(let k=0;k<2;k++){
    g.beginPath();g.arc(0,0,3+2.10*k,0,1.15+next()*1.9);g.stroke()
   }
   g.restore()
  }
  g.restore();
 }
 function dockPaint(){
  if(!ground)return;
  const g=ground;
  g.save();g.fillStyle='#ecdfa5bc';
  for(const z of [24.5,39.2])g.fillRect(60,z,41,.15);
  for(const x of [65,79,83,100,113])g.fillRect(x,5,.18,54);
  g.fillStyle='#f5eeccbd';
  for(let k=0;k<9;k++)g.fillRect(60+k*4.5,32,2.39,.16);
  for(let k=0;k<10;k++)g.fillRect(79.5,26+k*1.23,3,.58);
  for(let i=0;i<35;i++){
   g.fillStyle=i%2?'#383737':'#e0ae55';g.fillRect(113.66,5+i*1.54,1.01,1.54);
  }
  g.restore()
 }
 function solid(x,z,w,d,h,c,m='stone'){
  block(x,z,w,d,h);box(x,h/2,z,w,h,d,c,m);
 }
 function parapet(x,z,w,d,h=1.16,c=stone){
  solid(x,z,w,d,h,c);
  box(x,h-.06,z,w+.10,.14,d+.10,cream,'stone');
 }
 function crate(x,z,w=1.4,d=1.25,h=1.3){
  solid(x,z,w,d,h,0xb48a57,'wood');
  for(const s of flanks){
   box(x+s*w*.36,h/2,z,.09,h+.045,d+.05,steel,'metal');
   box(x,h/2,z+s*(d/2+.032),w+.04,.10,.07,0x8e623c,'wood');
   for(const t of flanks)box(x+s*(w/2-.05),h/2,z+t*d*.5,.1,h,.12,0xca9e67,'wood');
  }
 }
 // A frame facing out of the building; positive local Z is outside the wall.
 function frame(x,z,q=0){
  const a=q*half,cs=Math.round(Math.cos(a)),sn=Math.round(Math.sin(a));
  const X=(u,v)=>x+u*cs+v*sn,Z=(u,v)=>z-u*sn+v*cs;
  function b(u,y,v,w,h,d,c,m='stucco',pitch=0){
   box(X(u,v),y,Z(u,v),w,h,d,c,m,a,pitch);
  }
  function wall(u,v,w,d,h,c,m='stucco'){
   b(u,h*.5,v,w,h,d,c,m);block(X(u,v),Z(u,v),cs?w:d,cs?d:w,h);
  }
  function label(u,y,v,w,h,name,bg,fg){sign(X(u,v),y,Z(u,v),w,h,name,a,bg,fg)}
  function p(u,y,v){return [X(u,v),y,Z(u,v)]}
  return {b,wall,label,p};
 }
 // The pitched halves meet at a capped ridge. Triangular gables seal both ends.
 function pitchRoof(x,z,w,d,y,rise,c,m='roof',q=0,gable=cream){
  const {b,p}=frame(x,z,q),angle=Math.atan2(rise,d/2),over=.36;
  for(const s of flanks){
   b(0,y+rise*.5,s*d/4,w+over*2,.16,Math.hypot(d/2,rise)+over*2,c,m,s*angle);
   b(0,y-over*Math.sin(angle)-.085,s*(d/2+over*Math.cos(angle)),w+over*2,.19,.13,m==='roof'?0x764731:steel,m==='roof'?'wood':'metal');
   const u=s*w/2;
   triangle(p(u,y-.08,s*d/2),p(u,y-.08,-s*d/2),p(u,y+rise,0),gable);
  }
  b(0,y+rise+.14,0,w+.88,.18,.28,c,m);
 }
 function shutter(f,u,y,v,c){
  const {b}=f;
  b(u,y,v,1.42,1.65,.09,cream,'stone');
  b(u,y,v+.057,1.14,1.39,.05,0x586d73,'glass');
  b(u,y,v+.089,.045,1.4,.055,0xbcb698,'wood');
  b(u,y+.15,v+.09,1.14,.045,.056,0xbcb698,'wood');
  b(u,y-.81,v+.08,1.58,.10,.34,0xe1d7bf,'stone');
  for(const s of flanks){
   b(u+s*.91,y,v+.04,.5,1.43,.09,c,'wood');
   for(const t of flanks)b(u+s*.91,y+t*.48,v+.096,.51,.08,.032,c,'wood');
  }
 }
 const plaster=[0xf4e7ce,0xe0a66f,0xe5daca,0xd3dfd8,0xe8c196,0xf6eedb,0xd5af96];
 const paint=[0x22616b,0x487892,0x537067,0x594f45,0x335566];
 const tiles=[0xb45d3b,0xb85c3d,0xc4744d,0xa14f36,0xda8055];
 function lantern(f,u,y,v){
  const {b,p}=f;
  b(u,y+.32,v+.35,.063,.064,.78,dark,'metal');
  b(u,y+.26,v+.71,.047,.23,.047,dark,'metal');
  const [x,,z]=p(u,y,v+.71);
  tube(x,y,z,.146,.38,0xeed7a3,6,'plain',.202);
  tube(x,y+.24,z,.27,.17,dark,6,'metal',.052);
  tube(x,y-.24,z,.045,.132,dark,6,'metal',.19);
  for(const s of flanks)b(u+s*.143,y,v+.71,.032,.43,.033,dark,'metal');
 }
 function blooms(f,u,y,v){
  const {b,p}=f;
  b(u,y,v,1.32,.24,.24,0x925440,'stone');
  for(let i=-2;i<=2;i++){
   const [x,,z]=p(u+i*.258,y,v+.08);
   sphere(x,y+.16+.048*Math.sin(i*4),z,.27,.22,.25,i%2?0x466135:0x71804b,'leaf');
   for(const s of flanks){
    const [X,,Z]=p(u+i*.258+s*.068,y,v+.28);
    sphere(X,y+.18+.082*Math.sin(i*3+s*3),Z,.079,.10,.076,i%2?0xb83650:0xdb6166,'plain');
   }
  }
 }
 function villa(x,z,w,d,levels,q,id,shop=''){
  const h=3.32+(levels-1)*3,face=plaster[id%7],trim=paint[id%5];
  const {b,p}=frame(x,z,q),gable=tiles[(id*3)%5];
  const W=q%2?d:w,D=q%2?w:d;
  pad(x,z,W+.98,D+.98,0xc7b99f);
  // A clear passage and a real back door. The ceiling sits above the chase camera.
  b(0,.026,0,w,.06,d,0xc3b19a,'stone');
  b(0,3.235,0,w,.15,d,0xae9479,'wood');
  for(let n=-1;n<=1;n++)b(n*w*.30,3.08,0,.16,.21,d,0x7a5741,'wood');
  for(let side=0;side<4;side++){
   const front=side===0,door=!(side%2),span=door?w:d,v=(door?d:w)/2;
   const f=frame(x,z,(q+side)%4),{b,wall,label}=f;
   if(door){
    const gap=2.32,len=(span-gap)/2;
    for(const s of flanks){
     const u=s*(len+gap)/2;
     wall(u,v-.15,len,.3,h,face);
     b(u,.28,v-.14,len,.56,.37,stone,'stone');
     b(s*(gap/2+.095),1.26,v-.12,.19,2.52,.45,cream,'stone');
     b(s*(gap/2+.012),1.2,v-.085,.07,2.4,.22,trim,'wood');
     shutter(f,u,1.51,v+.035,trim);
    }
    b(0,(2.48+h)/2,v-.15,gap,h-2.48,.30,face);
    b(0,2.47,v-.09,gap+.52,.21,.43,cream,'stone');
    if(front&&shop){
     // Canvas stripes and scalloped valance.
     for(let k=-4;k<=4;k++){
      const c=k%2?cream:trim;
      b(k*.55,2.97,v+.78,.553,.076,1.82,c,'plain',.275);
      b(k*.55,2.61,v+1.64,.553,.21,.055,c,'plain');
     }
     label(0,2.635,v+1.682,2.8,.43,shop,'#243e43');
    }
    if(front&&(shop||id%2===0)){
     lantern(f,-span*.42,2.83,v);
     blooms(f,(span+gap)/4,.792,v+.19);
    }
    if(front&&id%2===0)label(1.62,1.94,v+.052,.53,.34,'OA');
    if(!front)b(-1.39,2.14,v+.07,.25,.32,.20,steel,'metal');
   }else{
    wall(0,v-.15,span-.6,.3,h,face);
    b(0,.28,v-.14,span-.6,.56,.37,stone,'stone');
    shutter(f,0,1.53,v+.035,trim);
   }
   b(0,h-.1,v-.12,span+.13,.20,.39,cream);
   b(span/2-.16,h/2,v+.023,.26,h,.09,0xead8b9,'stone');
   if(levels>1){
    b(0,3.24,v+.015,span+.10,.14,.2,0xe0c9ab,'stone');
    for(const s of flanks)shutter(f,s*span*.237,4.82,v+.04,trim);
    if(front&&id%3!==1){
     b(0,3.46,v+.5,span*.73,.14,1.15,0xe3dbc6,'stone');
     for(const t of [3.71,4.37])b(0,t,v+1.028,span*.72,.053,.06,dark,'metal');
     for(let i=-7;i<=7;i++)b(i*span*.05,3.936,v+1.025,.034,.89,.034,dark,'metal');
     for(const s of flanks)b(s*span*.35,4.37,v+.51,.055,.055,1.03,dark,'metal');
    }
   }
  }
  // Interior window recesses, ceiling fixture, ventilated utility unit and runoff pipe.
  for(const s of flanks){
   b(s*(w/2-.32),1.53,0,.076,1.57,1.24,trim,'wood');
   b(s*(w/2-.37),1.53,0,.054,1.39,1.08,0x768480,'glass');
   b(s*(w/2-.42),1.53,0,.055,1.4,.047,cream,'wood');
   b(s*(w/2-.38),.79,0,.27,.089,1.39,oak,'wood');
  }
  b(0,2.94,0,.09,.32,.09,dark,'metal');
  b(0,2.78,0,.88,.1,.45,steel,'metal');
  b(0,2.71,0,.76,.078,.33,0xffeba8,'plain');
  const pipeX=w/2-.19;
  b(pipeX,h*.5,d/2+.167,.11,h,.12,0x826851,'metal');
  for(let k=0;k<3;k++)b(pipeX,.45+k*h*.40,d/2+.13,.16,.1,.21,steel,'metal');
  if(id%3!==1){
   b(-pipeX+.84,h-.88,-d/2-.23,1.23,.72,.46,0xece2c6,'metal');
   for(let k=0;k<6;k++)b(-pipeX+.69,h-.67-k*.079,-d/2-.472,.74,.046,.026,0x45565b,'metal');
  }
  if(id%3===0){
   for(const s of flanks){
    b(s*1.52,.83,-d/2+.36,.21,.34,.131,steel,'metal');
    b(s*1.52,.83,-d/2+.44,.032,.23,.033,cream,'plain');
   }
  }
  const at=p(w*.26,0,0);
  crate(at[0],at[2],1.18,1.03,1.13);
  pitchRoof(x,z,w,d,h,1.52,gable,'roof',q,face);
  if(id%3){
   b(-w*.33,h+1.30,-.84,.66,2.55,.61,face,'stone');
   b(-w*.33,h+2.58,-.84,.81,.16,.76,cream,'stone');
   b(-w*.33,h+2.71,-.84,.50,.14,.53,0x754233,'roof');
  }
 }
 function clockTower(x,z){
  solid(x,z,5.6,5.6,11,0xd1b991);
  for(const y of [.44,7.5,10.97,14.16])box(x,y,z,5.94,.32,5.94,cream,'stone');
  for(const s of flanks)for(const t of flanks){
   box(x+s*2.37,12.5,z+t*2.37,.75,3.35,.75,cream,'stone');
   box(x+s*2.61,5.7,z+t*2.61,.46,10.73,.46,0xf1dfc9,'stone');
  }
  for(let q=0;q<4;q++){
   const {b,p}=frame(x,z,q);
   b(0,9.19,2.82,2.61,2.61,.09,0xc9b58f,'stone');
   for(let i=0;i<12;i++){
    const a=i*pi/6,ca=Math.cos(a),sa=Math.sin(a);
    triangle(p(0,9.19,2.88),p(ca*1.19,9.19+sa*1.19,2.88),
      p(Math.cos(a+pi/6)*1.19,9.19+Math.sin(a+pi/6)*1.19,2.88),cream,'plain');
    b(ca*.99,9.19+sa*.99,2.90,.081,.11,.045,dark,'metal');
   }
   for(const [a,h] of [[.6,.84],[2.72,.64]])beam(p(0,9.19,2.92),p(Math.cos(a)*h,9.19+Math.sin(a)*h,2.92),.056,dark,'metal');
   b(0,4.98,2.81,.62,2.23,.10,dark,'glass');
   triangle(p(-3,14.29,3),p(3,14.29,3),p(0,17.23,0),0xc96549,'roof');
  }
  // Bronze double doors beneath the market clock.
  const f=frame(x,z);
  f.b(0,1.44,2.95,2.24,2.88,.32,0x654730,'wood');
  f.b(0,2.94,2.97,2.74,.21,.49,cream,'stone');
  for(const s of flanks){
   f.b(s*1.23,1.44,2.97,.24,2.88,.4,stone,'stone');
   f.b(s*.53,1.36,3.134,.88,2.48,.11,oak,'wood');
   f.b(s*.174,1.25,3.214,.053,.57,.07,ochre,'metal');
   for(const y of [.4,2.25])f.b(s*.68,y,3.21,.63,.102,.052,dark,'metal');
   lantern(f,s*1.82,2.77,2.79);
  }
  tube(x,13.18,z,.86,1.97,0x8c6940,12,'metal',.28);
  tube(x,17.40,z,.097,1.1,0xcb9f54,8,'metal');
 }
 function bunting(a,b){
  const point=(t,h=0)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-3.4*t*(1-t)-h,a[2]+(b[2]-a[2])*t];
  for(let i=0;i<16;i++){
   const t=i/16;
   beam(point(t),point(t+1/16),.019,dark,'metal');
   if(i===0||i===15)continue;
   const A=point(t+.004),B=point(t+.05),C=point(t+.027,.43),c=[cream,teal,rust,ochre][i%4];
   triangle(A,B,C,c,'plain');triangle(B,A,C,c,'plain');
  }
 }
 function stall(x,z,c){
  for(const s of flanks)for(const t of flanks){
   box(x+s*1.59,1.31,z+t*.75,.10,2.62,.10,oak,'wood');
  }
  solid(x,z,3.3,1.63,1.04,oak,'wood');
  for(let i=-4;i<=4;i++)for(const s of flanks)
   box(x+i*.43,2.71,z+s*.54,.433,.08,1.25,i%2?cream:c,'plain',0,s*.32);
  for(let i=-1;i<=1;i++){
   box(x+i*1.03,1.14,z,.93,.22,1.2,0xd9ad79,'wood');
   for(let k=0;k<6;k++)sphere(x+i*1.03+(k%2-.5)*.36,1.31,z+(Math.floor(k/2)-1)*.36,.17,.17,.17,[rust,ochre,0x798035][i+1],'plain');
  }
 }
 function oldTown(){
  pad(-68,56,55,52,0xb4a68d);
  // Two narrow commercial lanes open at the little square below the campanile.
  const homes=[
   [-89,76,9,7,1,2],[-89,63,10,8,2,1],[-89,48,10,8,1,1],[-89,35,9,8,2,0],
   [-77,73,10,8,2,1,'BAKKAL'],[-77,58,9,7,2,1,'LİMON'],[-79,40,10,7,1,0],
   [-60,74,10,7,2,3,'KAHVE'],[-59,61,9,8,2,3],[-58,48,9,8,1,0,'KİTAP'],
   [-67,34,10,6,1,0],[-48,72,10,7,1,1],[-47,58,9,7,2,3],[-47,42,10,7.5,2,3],[-53,34,8,6,2,0]
  ];
  homes.forEach(([x,z,w,d,l,q,name],i)=>villa(x,z,w,d,l,q,i,name));
  paving(-68,67,8,31);paving(-68,49,14,9);paving(-83,53,17,3.5);
  // Narrow rain channels along the central street.
  for(const s of flanks){
   const x=-68+s*3.58;
   box(x,.021,66.85,.35,.057,29.93,0x9d927e,'stone');
   for(let j=0;j<5;j++){
    box(x,.051,55+j*5.7,.29,.045,.71,dark,'metal');
    for(let k=-3;k<=3;k++)box(x,.081,55+j*5.7+k*.092,.31,.021,.033,steel,'metal');
   }
  }
  clockTower(-70,42.2);
  bunting([-73.1,5.67,71],[-63.44,5.49,75.4]);
  bunting([-73.54,5.27,58.5],[-62.95,5.58,60.6]);
  bunting([-72.5,5.53,45],[-73.72,5.55,54]);
  stall(-72.6,49.1,teal);stall(-61.8,54,rust);
  const x=-65.5,z=47.75;
  block(x,z,3.34,3.34,1.15);
  tube(x,.37,z,1.83,.74,0xe2d2b1,12,'stone');
  tube(x,.77,z,1.95,.17,cream,12,'stone');
  tube(x,.862,z,1.70,.024,0x5d989a,12,'glass');
  tube(x,1.32,z,.41,1.07,stone,10,'stone',.22);
  tube(x,1.86,z,.24,.38,cream,12,'stone',.95);
  sphere(x,2.22,z,.21,.35,.21,stone,'stone',1);
  for(const p of [[-83.4,53.5,.62,6.1],[-91.1,55,5.2,.61],[-76.5,65.2,6,.55],[-55.2,39.6,.58,4.9],[-42,53.8,3,.6],[-60,81.6,7,.58],[-83,80,.6,6],[-81,30.7,6,.54],[-51.5,78,5,.5]])parapet(...p);
  for(const p of [[-83.4,44.8],[-80,49.9],[-80.3,35.7],[-52,52.6],[-49.3,79.77],[-43,32.5],[-73.8,33.4],[-64.7,68]])olive(...p,4.42);
  crate(-71.8,68.7);crate(-54,67,2,1,1.2);crate(-83.5,57.9);
 }
 // A steel-framed shed with open vehicle doors at both ends and clerestory glazing.
 function hangar(x,z,w,d,q,c,name){
  const {b,wall,label}=frame(x,z,q),h=5.67,opening=4.8,len=(w-opening)/2;
  for(const s of flanks){
   wall(s*(w/2-.17),0,.34,d-.56,h,c,'metal');
   b(s*w/2,.51,0,.30,1.02,d,0xafa79a,'stone');
   b(s*w/2,4.44,0,.22,1.52,d-.57,0x344f58,'glass');
   for(let i=-4;i<=4;i++)b(s*(w/2+.08),h/2,i*d*.122,.22,h,.17,steel,'metal');
   for(const t of flanks){
    wall(t*(len+opening)/2,s*(d/2-.14),len,.28,h,c,'metal');
    b(t*(opening/2+.13),1.96,s*(d/2-.09),.26,3.92,.53,ochre,'metal');
    for(let n=0;n<4;n++)b(t*(opening/2+.13),.3+n*.61,s*(d/2-.09),.28,.2,.56,dark,'metal');
    b(t*(len+opening)/2,2.12,s*d/2,len*.68,1.42,.16,steel,'glass');
   }
   b(0,(h+4)/2,s*(d/2-.14),opening,h-4,.28,c,'metal');
   b(0,4.04,s*(d/2-.14),opening+.59,.17,.58,steel,'metal');
  }
  for(let j=-2;j<=2;j++)b(0,h-.14,j*d*.22,w,.32,.23,dark,'metal');
  for(const s of flanks){
   b(s*(w/2-.36),1.27,0,.098,.21,d-.7,ochre,'metal');
   b(s*(w/2-.36),3.52,0,.10,.14,d-.7,steel,'metal');
   for(let i=-1;i<=1;i++){
    const v=i*d*.273;
    b(s*w*.27,5.10,v,2.29,.15,.51,steel,'metal');
    b(s*w*.27,5.0,v,2.09,.071,.31,0xffedba,'plain');
    b(s*w*.27,5.39,v,.059,.57,.059,dark,'metal');
   }
  }
  label(0,4.96,d/2+.05,5.21,.89,name);
  pitchRoof(x,z,w,d,h,1.75,0x78817d,'metal',q,c);
 }
 // ISO dry boxes. The ribs, corner posts, locking bars and shipping labels
 // can be read even when the corrugated wall texture is mipmapped away.
 function freight(x,z,q,c,stack=0,id=0){
  const {b,label}=frame(x,z,q);
  block(x,z,q%2?6.1:2.44,q%2?2.44:6.1,stack?5.20:2.6);
  for(let n=0;n<=(stack?1:0);n++){
   const color=n?stack:c,y=1.30+n*2.60;
   b(0,y,0,2.40,2.58,6.04,color,'metal');
   for(const s of flanks){
    for(let k=-7;k<=7;k++)b(s*1.21,y,k*.41,.056,2.39,.12,color,'metal');
    for(const t of flanks){
     b(s*1.19,y+t*1.20,0,.11,.14,6.10,color,'metal');
     b(t*.56,y,s*3.02,1.06,2.31,.07,color,'metal');
     b(t*.41,y,s*3.07,.044,2.37,.06,0xd1c8ac,'metal');
     b(t*.55,y-.45,s*3.09,.36,.053,.065,dark,'metal');
    }
   }
   const code='VYR '+(32400+id*219+n*19);
   for(const s of flanks){
    const side=frame(x,z,q+s);
    side.label(2.1,y+.68,1.249,1.15,.31,code,'#364548');
    if((id+n)%2===0)side.label(-1.8,y+.23,1.249,1.38,.76,'OA','#e2dbbd','#243e43');
   }
   if(!n&&id%2===0)label(.81,y+.59,3.075,.53,.36,'OA','#efe7d4','#313f44');
  }
 }
 // A-frame ship-to-shore gantry with ladder gantries, cab and cable spreader.
 function crane(x,z,mirror){
  const c=0x27707b,highlight=0x77a59f;
  for(const s of flanks){
   const f=z+s*4.25;
   solid(x,f,7.2,1.14,1.22,steel,'metal');
   for(const t of flanks){
    const a=x+t*4.45;
    solid(a,f,1.7,1.67,2.25,ochre,'metal');
    beam([a,1.8,f],[x+t*2.53,13.82,f],.67,c,'metal');
    beam([x+t*3.89,5.7,f],[x-t*2.62,13.63,f],.17,c,'metal');
    if(s>0)box(x+t*3.55,7.05,z,.55,.66,8.84,c,'metal');
   }
   box(x+4.5,13.75,f,33.6,1.02,.81,c,'metal');
   box(x+4.5,15.69,f,33.6,.38,.49,highlight,'metal');
   for(let k=0;k<21;k++)beam([x-12.24+k*1.59,k%2?15.63:14.14,f],[x-12.24+(k+1)*1.59,k%2?14.14:15.63,f],.13,c,'metal');
   beam([x-2.7,14,f],[x+1,23.15,f],.47,c,'metal');
   beam([x+2.7,14,f],[x+1,23.15,f],.42,c,'metal');
   for(const d of [-11.8,11,20.91])beam([x+1,23.15,f],[x+d,15.62,f],.08,steel,'metal');
   box(x-8.97,13.12,f,4.12,2.63,1.14,steel,'metal');
   box(x+1,23.24,f,.64,.68,.64,rust,'metal');
  }
  for(const u of [-11.93,-3,2.82,18.62,21])box(x+u,13.8,z,.62,.97,8.61,c,'metal');
  box(x+1,22.9,z,.73,.9,8.62,c,'metal');
  box(x+1,18.5,z,1.04,.82,8.65,c,'metal');
  for(const t of flanks)beam([x+1,18.6,z+t*4.16],[x+1,22.82,z-t*4.16],.14,c,'metal');
  box(x-6.7,15.5,z,5.55,2.57,7.23,cream,'metal');
  box(x-9.51,15.73,z,.21,1.26,6.98,steel,'glass');
  sign(x-9.53,14.80,z,3.41,.59,mirror?'OA    /    04':'OA    /    03',-half);
  const a=x+(mirror?10:5.7);
  box(a,13.13,z,3.4,1,9.09,ochre,'metal');
  box(a-2,12.41,z+3,2,2.37,1.93,ochre,'metal');
  box(a-2,12.74,z+3,2.07,1.15,2.04,dark,'glass');
  for(const s of flanks)for(const t of flanks)box(a+s*.79,10.08,z+t*2.37,.064,5.18,.064,dark,'metal');
  box(a,7.63,z,2,.43,5.7,ochre,'metal');
 }
 function port(){
  pad(87,32,55.5,55,0x737a79);
  serviceYard(87,32,55,55);dockPaint();
  crane(107,21,false);crane(107,46,true);
  hangar(72,15,13,17,0,0x839694,'01    /    VEYRA');
  hangar(76,49,13,18,2,0xb29d81,'OA    /    02');
  for(const p of [[68.4,21],[69.8,21],[68.4,19.6],[75.7,11],[80,45],[72,53],[76,29],[89,36],[98.5,27],[67,42],[66,36]])crate(...p);
  const blue=0x3a687e,red=0xa34b37,green=0x45736c,pale=0xd4c8aa;
  [[85,11,1,red,blue],[85,13.9,1,blue],[92,9,0,pale],[96,14,0,green,red],
   [84,21,0,green],[87,21,0,red,ochre],[86,27,1,pale],[90,30,1,blue],
   [95,23,0,ochre],[81,35.9,1,green],[72,36,1,red],[97,39,0,red,blue],
   [97,48,0,blue],[92,42,1,green],[88,49,0,pale,red],[91,49,0,blue],
   [88,56,1,ochre],[95,56,1,green],[103,57,1,red,green],[107,34,0,blue]
  ].forEach(([x,z,q,c,d],i)=>freight(x,z,q,c,d,i));
  for(let i=0;i<8;i++){
   const z=8+i*7;
   solid(114,z,.72,.72,.89,steel,'metal');
   tube(114,.84,z,.51,.20,ochre,8,'metal');
  }
 }
 function relayTower(x,z){
  solid(x,z,3.75,3.75,1.3,stone);
  const foot=(s,t,i)=>[x+s*(1.4-i*.102),1.26+i*2.42,z+t*(1.4-i*.102)];
  for(let i=0;i<10;i++)for(const s of flanks)for(const t of flanks){
   const c=(i>>1)%2?0xf5e9d6:rust,m=foot(s,t,i),n=foot(s,t,i+1);
   beam(m,n,.12,c,'metal');
   beam(m,foot(t,-s,i),.082,c,'metal');
   beam(m,foot(t,-s,i+1),.062,c,'metal');
  }
  tube(x,27.1,z,.15,3.42,steel,8,'metal');
  tube(x,28.92,z,.26,.34,rust,8,'metal');
  for(const y of [14,20,24]){
   box(x,y,z,3.72,.19,3.72,steel,'metal');
   for(const s of flanks){
    box(x+s*1.6,y+1.22,z,.32,2.48,.93,cream,'metal');
    box(x+s*1.43,y+1.19,z+.08,.23,2.36,.15,dark,'metal');
   }
  }
  for(const [y,s] of [[10,1],[18,-1]]){
   beam([x,y,z+s*1.1],[x,y+.47,z+s*2.7],1.26,cream,'metal');
   beam([x,y+.14,z+s*2.4],[x,y+.79,z+s*4.47],.091,steel,'metal');
  }
 }
 function radar(){
  pad(0,-12,54,51,0x97938b);
  serviceYard(0,-12.1,50,50);
  const z=-19;
  solid(0,z,10,10,8.4,0xc5bca7,'stone');
  for(let q=0;q<4;q++){
   const {b,label}=frame(0,z,q);
   b(0,6.06,5.011,9.4,1.96,.22,0x344755,'glass');
   b(0,4.84,5.116,10.5,.32,.42,teal,'metal');
   b(0,.58,5.044,10.28,1.14,.19,0x8d8981,'stone');
   for(let k=-3;k<=3;k++)b(k*1.53,6.06,5.156,.1,2.16,.13,steel,'metal');
   for(const s of flanks)b(s*4.68,4.30,5.04,.48,8.6,.59,cream,'stone');
   b(0,1.49,5.09,2.12,3,.12,steel,'metal');
   for(const s of flanks)b(s*.52,1.84,5.17,.71,.67,.05,dark,'glass');
   b(0,3.11,5.35,3.34,.16,1.35,teal,'metal');
   label(0,4,5.045,3.64,.62,q%2?'OA   /   17':'R A D A R');
  }
  tube(0,7.97,z,7.62,.45,cream,24,'stone');
  tube(0,8.52,z,5.79,.92,steel,24,'metal');
  // Faceted radome on a segmented maintenance ring.
  sphere(0,11.68,z,6.17,6.17,6.17,0xf7f7ed,'plain',5);
  for(let i=0;i<24;i++){
   const a=i*pi/12,u=Math.sin(a)*7.37,v=z+Math.cos(a)*7.37;
   box(u,8.67,v,.065,1.12,.065,steel,'metal');
   for(const y of [8.68,9.2])beam([u,y,v],[Math.sin(a+pi/12)*7.37,y,z+Math.cos(a+pi/12)*7.37],.048,steel,'metal');
  }
  // The uplink is interactable from all directions without entering its collider.
  solid(0,-9,1.59,1.07,1.2,steel,'metal');
  box(0,1.14,-9,1.68,.16,1.18,ochre,'metal');
  box(0,1.247,-9,1.36,.064,.89,dark,'metal');
  box(0,1.29,-9,1.17,.045,.71,0x71e4d6,'plain');
  for(const s of flanks){
   box(.60*s,1.63,-9.38,.051,1.16,.051,steel,'metal');
   box(.60*s,2.21,-9.38,.071,.20,.071,ochre,'metal');
  }
  sign(0,.72,-8.446,1.23,.37,'UPLINK');
  relayTower(-14,-20);hangar(16,-22,10,14,0,0x7a949a,'OA   /   17');
  for(const p of [[-11,-10,5,.78],[-21,-17,.7,7],[-17,-3.5,8,.72],[12,-10,6,.8],[8,2,.82,9],[18,6,8,.76],[-9,5,.7,7],[5,-30,7,.78],[-6,-30,7,.78]])parapet(...p,1.31,0xa8a698);
  freight(-17,-30,1,teal);freight(17,-1,1,steel);
  for(const p of [[19,-25],[12.6,-17],[-7.7,-21],[-12.8,-11.2],[10,-4],[13,-8],[13,-6.6],[-20,3],[-6,-3],[5,5]])crate(...p);
  for(const s of flanks){
   for(let k=-2;k<=2;k++)box(s*3.05,.018,-9+k*1.21,.19,.035,.75,ochre,'plain');
   box(0,.018,-9+s*3.05,6.28,.035,.19,ochre,'plain');
  }
 }
 function windmill(x,z){
  block(x,z,6.28,6.28,9.3);
  tube(x,4.61,z,3.56,9.24,0xefe3c5,20,'stucco',2.63);
  tube(x,.64,z,3.65,1.29,0xbbab8f,20,'stone',3.56);
  tube(x,9.29,z,2.91,.32,0x916344,20,'wood');
  tube(x,10.67,z,3.11,2.64,0xad5132,20,'roof',.29);
  tube(x,12.10,z,.19,.52,steel,8,'metal');
  box(x,1.33,z+3.36,1.57,2.66,.4,teal,'wood');
  box(x,2.74,z+3.33,1.96,.17,.6,stone,'stone');
  beam([x,8.41,z+2.3],[x,8.41,z+4.69],.34,oak,'wood');
  for(let i=0;i<8;i++){
   const a=i*pi/4+.47;
   const p=(r,u,v=4.42)=>[x+Math.cos(a)*r-Math.sin(a)*u,8.41+Math.sin(a)*r+Math.cos(a)*u,z+v];
   beam(p(0,0),p(6.28,0),.094,0x75533d,'wood');
   beam(p(6.24,0),p(5.96,1.86),.055,oak,'wood');
   const A=p(1.34,0),B=p(6.15,0),C=p(5.96,1.83);
   triangle(A,B,C,cream,'plain');triangle(A,C,B,cream,'plain');
   beam(p(5.96,1.83),p(6.18*Math.cos(pi/4),6.18*Math.sin(pi/4)),.025,oak,'wood');
  }
  for(const s of flanks)box(x+s*3.02,5.11,z,.26,1.28,.81,dark,'glass');
 }
 function farm(){
  pad(68,-94,48,18,0xcdbc94);
  windmill(67,-96);villa(50,-97,10,8,2,0,4,'ZEYTİN');villa(83,-97,10,7,1,0,1);
  hangar(48,-80,10,12,1,0xb69060,'OA    /    YAĞ');
  for(const p of [[51,-77],[47,-83],[48,-91],[60,-93],[79,-92],[81,-92],[75,-81],[77,-81]])crate(...p);
  for(const p of [[56,-90,8,.59],[77,-89,9,.58],[77,-84.4,7,.59],[58,-75,.61,10],[87,-68,.58,7],[47,-69.85,7,.57],[62,-62,6,.61],[72,-63,7,.59]])parapet(...p,1.01);
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
   const x=45+i*7.42,z=-61-j*7.15;
   if(x>64&&x<72||i<2&&j>1||i===5&&j===3)continue;
   olive(x+Math.cos(i*4+j*3)*.59,z+(i===6&&j===3?4:0)+Math.sin(j*4+i*3)*.6,4.2+(j+i)%3*.62);
  }
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const x=84+i*6,z=-88+j*6;
   block(x,z,4.92,3.25,1.78);
   for(const s of flanks)box(x+s*1.85,.75,z,.14,1.48,.18,steel,'metal');
   box(x,1.22,z,5.12,.16,3.62,steel,'metal',0,.39);
   for(let k=-2;k<=2;k++)box(x+k,1.31,z+.04,.956,.072,3.51,0x2f526b,'glass',0,.39);
  }
 }
 function excavator(x,z){
  // Tracked undercarriage, slew ring, glazed cab, ram and articulated boom.
  block(x,z,3.9,5.24,2.74);
  for(const s of flanks){
   box(x+s*1.4,.61,z,1.03,1.22,5.24,dark,'metal');
   for(let k=-2;k<=2;k++){
    beam([x+s*1.88,.61,z+k*1.03],[x+s*2.00,.61,z+k*1.03],.44,steel,'metal');
    beam([x+s*2,.61,z+k*1.03],[x+s*2.08,.61,z+k*1.03],.17,dark,'metal');
   }
   for(let j=-7;j<=7;j++)box(x+s*1.41,1.25,z+j*.35,1.06,.09,.19,steel,'metal');
  }
  tube(x,1.49,z,1.67,.43,steel,16,'metal');
  box(x,2.20,z-.32,3.98,1.16,4.71,ochre,'metal');
  box(x,2.85,z-1.67,3.89,.92,2.04,ochre,'metal');
  box(x-1,3.66,z+.66,1.75,2.18,2.15,dark,'metal');
  box(x-1,3.84,z+.66,1.78,1.61,2.2,0x536b75,'glass');
  for(const s of flanks)for(const t of flanks)box(x-1+s*.86,3.78,z+.66+t*1.06,.11,2.04,.11,steel,'metal');
  box(x-1,4.82,z+.66,1.97,.17,2.36,ochre,'metal');
  tube(x+.97,3.61,z-1.74,.16,1.45,dark,8,'metal');
  sign(x,2.04,z+2.053,1.16,.40,'OA');
  const p=(y,v,t=0)=>[x+.77+t,y,z+v];
  for(const s of flanks){
   beam(p(2.62,.93,s*.32),p(6.54,3.02,s*.32),.33,ochre,'metal');
   beam(p(6.54,3.02,s*.32),p(7.3,5.34,s*.32),.31,ochre,'metal');
   beam(p(2.17,1.7,s*.63),p(4.86,2.76,s*.63),.15,steel,'metal');
   beam(p(4.86,2.76,s*.63),p(6.3,3.08,s*.63),.08,cream,'metal');
  }
  beam(p(7.88,5.17),p(1.57,7.13),.37,ochre,'metal');
  beam(p(6.86,3.23),p(7.84,5.17),.14,steel,'metal');
  beam(p(6.04,6.14),p(2.05,7.49),.14,steel,'metal');
  solid(x+.77,z+6.72,1.91,1.71,1.62,steel,'metal');
  for(let i=-2;i<=2;i++)box(x+.77+.37*i,.2,z+5.69,.23,.19,.73,dark,'metal');
 }
 function quarry(){
  pad(-77,-75,55,54,0xbab0a0);
  serviceYard(-78,-76,50,50);
  const marble=[0xefe9df,0xe1ddd7,0xd9d3c9,0xf1eae1,0xcfc7ba];
  // Long cut faces split into benches and slowly retreat towards the ridge.
  for(let t=0;t<3;t++){
   const z=-99.4+5.11*t;
   for(let k=0;k<7-t;k++){
    const h=12.4-3.94*t+Math.cos(k*6+t*4)*.49;
    const x=-100.9+t*5.09+k*6.62;
    solid(x,z,6.615,5.10,h,marble[(k+t)%5],'rock');
    for(let i=-2;i<=2;i++)box(x+i*1.26,h*.53,z+2.553,.039,h*.90,.033,0xc7bfb4,'rock');
    box(x,h-.4,z+2.54,6.6,.078,.08,0xd2c7b5,'rock');
   }
   for(let k=0;k<4-t;k++){
    const x=-101.65+5.1*t,z=-91.32+t*5.12+k*5.94;
    solid(x,z,5,5.92,10.7-t*3.42+k*.23,marble[k+t],'rock');
   }
  }
  for(const [x,z,w,d,h] of [[-84,-79,7,4,3.2],[-82,-69,4,3,1.42],[-90,-64,6,3,2.59],[-95,-55,3,6,2.23],
   [-73,-84,4,2,1.25],[-55.7,-91,7,4,2.85],[-56,-84,4,3,1.48],[-62,-65,4,3,1.34],[-69,-58,5,2,2.68],[-88,-55,4,3,1.16]]){
   solid(x,z,w,d,h,0xeee8df,'rock');
   for(const s of flanks)box(x+w*s*.32,h*.5,z,.074,h+.046,d+.058,0x707574,'metal');
  }
  // Bridge saw over the north loading bay.
  for(const x of [-87.54,-69])for(const z of [-84,-75]){
   solid(x,z,1.18,1.18,7.67,ochre,'metal');
   box(x,1.22,z,1.21,.44,1.21,dark,'metal');
   box(x,7.72,z,3.12,1.23,1.53,steel,'metal');
  }
  for(const z of [-84,-75]){
   box(-79,8.31,z,23.73,1.27,1.21,ochre,'metal');
   for(let k=0;k<10;k++)beam([-90.4+k*2.25,7.76,z+.68],[-89.14+k*2.25,8.82,z+.68],.115,steel,'metal');
  }
  box(-81,9.24,-79.5,2.84,.72,11.92,steel,'metal');
  box(-81,8.42,-79.5,2.16,1.29,3.74,ochre,'metal');
  sign(-85,8.35,-74.13,3.4,.79,'OA  /  MERMER');
  excavator(-72,-74);
  hangar(-57,-56,11,11,3,0xa2947d,'03    /    DEPO');
  crate(-54,-53);crate(-60,-58);crate(-88,-69);
 }
 function fort(){
  pad(43,96,49,43,0xb8a182);
  paving(43,96.37,4.9,39);paving(43,96.37,38,3.3);
  const wall=0xbba583;
  function curtain(x,z,length,q,h=5.27){
   const {wall:mass,b}=frame(x,z,q);
   mass(0,0,length,1.57,h,wall,'stone');
   b(0,h-.26,0,length,.41,1.94,stone,'stone');
   b(0,.65,0,length,1.3,1.88,0xa99171,'stone');
   const n=Math.round(length/2.12);
   for(let i=0;i<n;i++)b((i+.5)*length/n-length/2,h+.58,0,1.17,1.3,1.52,stone,'stone');
  }
  function tower(x,z,h){
   solid(x,z,5.66,5.66,h,0xd3bc95);
   box(x,1,z,6.11,2,6.11,0xb79c77,'stone');
   box(x,h-.86,z,5.91,.44,5.91,stone,'stone');
   box(x,h-.31,z,6.3,.62,6.3,0xd7c4a1,'stone');
   for(let i=0;i<4;i++){
    const {b}=frame(x,z,i);
    for(let k=-1;k<=1;k++){
     b(k*1.55,h+.65,2.63,.97,1.38,1.02,0xd9bd91,'stone');
     b(k*1.55,h-2.9,2.84,.23,1.38,.061,0x473c32,'plain');
    }
    b(2.64,h+.66,2.64,.95,1.4,.95,stone,'stone');
    b(0,3.12,2.835,.19,1.07,.05,dark,'plain');
   }
  }
  // Main gate. Voussoirs radiate from the spring line at 3.2 m.
  function arch(x,z,span,spring,depth,c){
   const r=span*.5;
   for(let k=0;k<13;k++){
    const a=(k+.5)*pi/13;
    box(x+(r+.32)*Math.cos(a),spring+(r+.32)*Math.sin(a),z,.74,(r+.56)*.25,depth,k%3?c:stone,'stone',0,0,a);
   }
  }
  for(const s of flanks){
   tower(43+s*19,79,8.13);tower(43+s*19,113,7.83);
   tower(43+s*5.31,79,9.64);
   curtain(43+s*12.21,79,9.67,0);
   curtain(43+s*19,87,11.7,1);curtain(43+s*19,105,11.7,1,4.4);
   curtain(43+s*11.22,113,12.2,0,4.71);
   box(43+s*5.31,5.76,76.10,1.74,4.26,.11,teal,'plain');
   box(43+s*5.31,7.91,76.02,2.06,.11,.21,oak,'wood');
   sign(43+s*5.31,5.25,76.02,1.43,.78,'OA',pi,'#265354','#f7d79a');
  }
  arch(43,79,4.89,3.13,3.17,cream);
  const keepX=32,keepZ=103;
  tower(keepX,keepZ,13.6);
  tube(keepX,16.1,keepZ,.081,5.75,steel,8,'metal');
  box(keepX+1.69,17.73,keepZ,3.42,1.94,.083,teal,'plain');
  sign(keepX+1.72,17.72,keepZ-.062,2.1,1.08,'OA',pi,'#386f71');
  villa(53,104,10,7,1,3,3);
  for(let i=0;i<4;i++){
   solid(51+i*2.72,90,.7,1.21,3.45,stone);
   if(i<3)arch(52.36+i*2.72,90,1.99,3.2,1.22,stone);
  }
  for(const p of [[34,90,8,1],[40,103,.81,7],[47,98,6,1.1],[34,109,8,.91],[54,96,4,.85]])parapet(...p,1.21);
  for(const p of [[29,94],[45,87],[51,94],[49,110],[60,97],[36,107]])olive(...p,4.84);
  crate(39,86);crate(40.58,86.1);crate(43,100);crate(44.54,100);crate(29,87);crate(30,107);
 }
 oldTown();port();farm();quarry();radar();fort();
 Object.assign(kit,{solid,parapet,crate,frame,pitchRoof,villa,hangar,freight,stall,paving,serviceYard,lantern,bunting,relayTower});
}
