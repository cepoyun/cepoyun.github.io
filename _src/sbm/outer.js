// Hand-built landmarks on the outer ring. Metre-scale cover stays fixed at
// every quality level. Each compound has several passable ground-level exits.
function buildVeyraOuter(kit){
 const {solid,parapet,crate,frame,pitchRoof,villa,hangar,freight,stall,paving,serviceYard,lantern,bunting,relayTower,
  box,tube,beam,sphere,sign,triangle,block,olive,pad,cypress,rock,ground}=kit;
 const side=[-1,1],pi=Math.PI,steel=0x485860,iron=0x333a3c,paint=0x306565,wood=0x805339,cut=0xcb9e66,
       cream=0xf9e6bf,white=0xf3f0df,red=0xb33628,ochre=0xe4a039,light=0xffcb6e;
 function quad(a,b,c,d,color,mat='metal'){
  for(const [a1,b1,c1] of [[a,b,c],[c,d,a]]){triangle(a1,b1,c1,color,mat);triangle(c1,b1,a1,color,mat)}
 }
 function screen(x,z,w,d){
  solid(x,z,w,d,.99,0x9a9992);
  box(x,.93,z,w+.08,.2,d+.08,0xc5bcaa,'stone');
  for(const s of side)box(x+s*w*.32,.68,z,.31,.44,d+.04,0xf2c555,'metal')
 }
 // Çam Geçidi. An open timber lodge, stacked trunks, glazed gable, repeater
 // and service cabins set between two stands of cypress.
 function forest(){
  const x=-166,z=-178;
  pad(x,z,22,18,'#92836a');paving(x,z+10,4.2,17);
  const {b,wall}=frame(x,z);
  for(const s of side){
   wall(8*s,0,.4,12,6.07,wood,'wood');
   for(const t of side){
    wall(s*4.85,t*6,6.67,.42,5.94,wood,'wood');
    b(s*4.85,.56,t*6,6.72,1.12,.54,0x877f70,'rock');
    for(let i=0;i<13;i++)b(s*4.85,1.27+.36*i,t*6,6.69,.105,.482,0x674229,'wood');
    for(const v of [3.4,6.33]){
     b(s*v,2.33,t*6.27,2.11,1.74,.12,iron,'wood');
     b(s*v,2.33,t*6.29,1.85,1.53,.14,0x719499,'glass');
     for(const k of side)b(s*v+.39*k,2.33,t*6.39,.076,1.62,.06,wood,'wood');
     b(s*v,2.19,t*6.39,1.94,.076,.05,wood,'wood');
     b(s*v,1.43,t*6.35,2.36,.16,.34,cut,'wood')
    }
    for(let j=0;j<4;j++)b(s*(1.1+2.05*j),6.57,t*6,1.96,3.15,.22,0x547778,'glass');
    b(s*4.1,6.94,t*6.16,7.9,.14,.16,wood,'wood');
    b(s*4.12,8.1,t*6,8.25,.24,.39,cut,'wood');
    wall(s*7.65,t*8.6,.39,.39,4,wood,'wood');
    wall(s*2.05,t*8.6,.32,.32,4,wood,'wood');
    if(s<0)continue;
    b(0,3.88,t*7.6,17.65,.24,3.93,0x4c5956,'metal',t*.14);
    b(0,3.50,t*8.74,16.25,.31,.24,wood,'wood')
   }
   for(let i=-2;i<=2;i++)b(8*s,3.77,i*2.76,.62,7.68,.39,0x694837,'wood');
   b(8*s,6.88,0,.22,2.17,12.2,0x75513b,'wood');
   b(0,4.52,s*6,3.14,1.54,.4,wood,'wood')
  }
  b(0,3.66,0,16.3,.26,12.2,wood,'wood');
  for(let i=-3;i<=3;i++)b(i*2.18,3.45,0,.23,.31,12.28,0x604436,'wood');
  pitchRoof(x,z,13.7,17.5,8.02,4.75,0x43514e,'metal',1,wood);
  for(const t of side){
   for(let i=-3;i<=3;i++){
    const len=4.61-Math.abs(i)*1.14;
    b(i*2.14,8.06+len/2,t*6.89,.15,len,.2,cut,'wood')
   }
   b(0,8,t*6.9,17.8,.27,.22,0x50382a,'wood');
   for(const s of side)beam([x,12.86,z+t*6.96],[x+s*9,7.95,z+t*6.96],.16,cut,'wood')
  }
  box(x-5.6,9.63,z-2,1.36,4.83,1.27,0x9b8e79,'stone');box(x-5.6,12.07,z-2,1.59,.23,1.49,iron,'metal');
  sign(x,4.92,z+6.26,4.32,.86,'ÇAM  GEÇİDİ',0,'#243934');
  sign(x,4.92,z-6.26,2.22,.88,'OA',pi,'#243934');
  lantern(frame(x,z),-1.45,2.59,6.22);crate(x+6,z+3);crate(x+4.6,z+3);
  relayTower(-150,-181);villa(-186,-165,10,9,1,1,7);villa(-148,-154,9,8,1,3,6);
  for(const [X,Z] of [[-158,-158],[-171,-158],[-185,-182],[-164,-195],[-144,-171]]){
   block(X,Z,4.97,1.69,1.36);
   for(let row=0;row<3;row++)for(let i=0;i<3-row;i++){
    const y=.275+.448*row,v=Z+(i-1+row*.5)*.535,l=2.5+.15*Math.sin(row+i);
    beam([X-l,y,v],[X+l,y,v],.269,wood,'wood');
    for(const s of side)beam([X+l*s,y,v],[X+(l+.04)*s,y,v],.223,cut,'wood')
   }
  }
  for(let i=0;i<12;i++)for(const s of side){
   cypress(x+s*(24+Math.cos(i*1.74)*2),z-17+i*3.38,9.7+Math.sin(i*2.39)*3.3,true)
  }
  rock(-180,-151,4,2.5,3);rock(-148,-194,5,2.2,4);rock(-163,-150,3,1.5,2)
 }
 // Dalgakıran. Two fishing houses, red banded lighthouse with a
 // walk-around gallery, stacked buoy cages and a long sea wall.
 function point(){
  const x=203,z=-141;
  pad(x,z,20,23,'#c2b498');paving(190,z,32,4.4);paving(203,z,6.1,46);
  block(x,z,5.6,5.6,18);
  for(let n=0;n<6;n++){
   const r=3.25-n*.195;
   tube(x,n*2.82+1.41,z,r,2.82,n%2?red:white,20,'stucco',r-.195);
   const a=n*pi*.5;
   box(x+Math.sin(a)*(r-.09),2.82*n+1.6,z+Math.cos(a)*(r-.09),.48,1.21,.16,steel,'glass',a)
  }
  tube(x,.43,z,3.69,.86,0xb6aea0,20,'stone',3.41);
  tube(x,17.1,z,2.09,.91,white,20,'stucco',3.32);
  tube(x,17.62,z,3.4,.22,iron,20,'metal');
  tube(x,19.15,z,1.72,3,0xffca6e,12,'plain');
  for(let i=0;i<16;i++){
   const a=i*pi/8,s=Math.sin(a),c=Math.cos(a);
   box(x+s*3.13,18.24,z+c*3.13,.062,1.19,.062,iron,'metal');
   for(const y of [18.2,18.85])beam([x+s*3.13,y,z+c*3.13],[x+Math.sin(a+pi/8)*3.13,y,z+Math.cos(a+pi/8)*3.13],.056,iron,'metal');
   box(x+s*1.73,19.33,z+c*1.73,.102,2.76,.102,steel,'metal')
  }
  tube(x,18.02,z,1.98,.85,red,16,'metal');tube(x,21.19,z,2.09,1.25,red,16,'metal',.34);
  tube(x,22.9,z,.058,2.52,iron,6,'metal');sphere(x,22.02,z,.27,.27,.27,ochre);
  box(x-3.16,1.35,z,.28,2.7,1.65,paint,'wood');sign(x-3.1,3.64,z,1.51,.52,'OA',-pi/2);
  villa(194,z-14,11,9,2,3,0,'FENER');villa(186,z+12,11,9,1,2,5,'BALIKÇI');
  hangar(208,z+20,10,13,3,0x9caaad,'OA    /    07');
  for(let i=0;i<5;i++){
   parapet(220,z+(i-2)*10,.75,7.8,1.19);
   for(const s of side)rock(223+1.71*s,z+(i-2)*10+s*2.16,3.32,1.66,3.47)
  }
  for(const [u,v] of [[-5,6],[-17,-6],[-7,-7],[9,3],[8,-12],[-23,4]]){
   const X=x+u,Z=z+v;
   crate(X,Z,1.73,1.53,1.21);
   for(const s of side){
    const a=X+s*.39;
    sphere(a,1.57,Z,.34,.45,.34,s===1?red:ochre,'plain',1);tube(a,1.94,Z,.086,.25,white,6,'plain');
    tube(a,1.6,Z,.342,.14,white,9,'plain')
   }
  }
  olive(177,z-11,6);olive(199,z+21,5.5);cypress(187,z-19,9,true);
  screen(179,z+2.93,4,.73);screen(184,z-3.5,4,.73);screen(211,z-6.1,4,.63)
 }
 // Kervansaray. Each cloister has an open gate and five bays. The curves
 // are extruded in short voussoirs with unobstructed headroom underneath.
 function court(){
  const x=-183,z=150,sand=0xd8b27f,lintel=0xb38a5c;
  pad(x,z,39,39,0xc6a979);paving(x,z,28,28);
  for(let q=0;q<4;q++){
   const f=frame(x,z,q),{b,p,wall,label}=f;
   function arch(u,v,r,h,depth){
    for(let j=0;j<10;j++){
     const a=(j+.5)*pi/10,k=r+.20;
     const start=p(u+k*Math.cos(a),h+k*Math.sin(a),v);
     box(...start,.43,.33*k,depth,j%2?cream:0xeacb9a,'stone',q*pi*.5,0,a);
    }
   }
   for(const s of side){
    wall(s*9.2,15.52,13.6,.96,6.26,sand,'stone');
    b(s*9.21,.64,15.57,13.62,1.28,1.13,lintel,'stone');
    b(s*9.2,6.18,15.5,13.79,.28,1.42,cream,'stone');
    b(s*9.12,5.87,13.34,13.1,.28,4.65,0xb78c65,'stone');
    for(let i=0;i<4;i++){
     const u=s*(3.56+i*3.04);
     b(u,3.2,16.04,1.23,2.45,.15,lintel,'stone');
     b(u,3.28,16.15,.61,1.88,.08,0x5f5646,'wood');
     b(u,2.35,16.18,.97,.22,.32,cream,'stone');
     b(u,6.45,14.64,.45,.8,.45,cream,'stone')
    }
    wall(s*2.78,15,.82,2.71,7.85,0xe7c698,'stone');
    b(s*2.78,.57,15,.99,1.14,2.9,lintel,'stone');
    b(s*2.78,7.88,15,1,.23,2.99,cream,'stone');
    for(let j=0;j<3;j++){
     if(j===2&&q%2)continue; // Shared corner pier.
     const u=s*(2.32+j*4.64);
     wall(u,11.6,.72,.76,5.88,sand,'stone');
     b(u,2.84,11.6,1.04,.26,1,cream,'stone');b(u,.36,11.6,1.02,.72,1.13,lintel,'stone')
    }
   }
   b(0,6.69,15,5,2.24,2.52,sand,'stone');
   arch(0,15,2.28,3.24,2.55);b(0,7.91,15,6.65,.29,3.08,cream,'stone');
   b(0,5.51,11.6,23.8,.89,.73,sand,'stone');
   for(let i=-2;i<=2;i++)arch(i*4.64,11.6,1.92,2.98,.74);
   label(0,6.73,16.28,3.05,.64,q%2?'OA':'KERVANSARAY','#553622','#f4dfba');
   const [X,,Z]=p(14.8,0,14.8);
   tube(X,3.56,Z,2.32,7.12,sand,12,'stone');
   tube(X,7.07,Z,2.52,.41,cream,12,'stone');
   sphere(X,7.22,Z,2.08,1.84,2.08,0x98816a,'stone',2);
   tube(X,9.36,Z,.072,.97,ochre,6,'metal');
   lantern(f,-2.79,3.49,16.26);lantern(f,2.79,3.49,16.26)
  }
  // Fountain, market tents, recessed shade and a second belt of cover.
  block(x,z,4.3,4.3,1.08);tube(x,.53,z,2.32,1.06,0xb29266,12,'stone');
  tube(x,1.08,z,2.43,.16,cream,12,'stone');tube(x,1.17,z,2.08,.02,0x4c978d,12,'glass');
  tube(x,1.78,z,.28,1.42,cream,10,'stone');tube(x,2.31,z,.34,.59,cream,12,'stone',1.11);
  sphere(x,2.75,z,.28,.34,.28,0xb68842,'metal',1);
  for(const s of side){
   stall(x+6*s,z-7*s,s===1?red:paint);stall(x+6*s,z+7*s,s===1?paint:red);
   for(const t of side){
    cypress(x+7*s,z+20*t,7.9,true);olive(x+21*s,z+13*t,6.1);
    parapet(x+s*21,z+t*6,.94,7.04,1.32);parapet(x+s*13,z+t*21,6,.8,1.2);
    crate(x+s*9,z+t*1.51);crate(x+s*4,z+t*12.99)
   }
  }
  bunting([x-11,5.34,z-7],[x+11,5.34,z-7]);
  bunting([x-11,5.34,z+7],[x+11,5.34,z+7])
 }
 function shipyard(){
  const x=158,z=171;
  pad(x,z,57,59,'#908a7c');serviceYard(x,z,55,55);
  hangar(x-19,z-7,12,24,2,0x487a7c,'OA    /    BAKIM');
  hangar(x+19,z+11,13,21,2,0xa68a6b,'TERSANE    04');
  for(const s of side){
   ground.fillStyle='#373a38';ground.fillRect(x+s*10-.24,z-29,.47,58);
   ground.fillStyle='#d1c8b0';ground.fillRect(x+s*10-.06,z-29,.12,58);
   for(let i=0;i<27;i++){
    ground.fillStyle=i%2?'#343c40':'#f1ba44';
    ground.fillRect(x+s*8.97,z-28+i*2,.65,2)
   }
   for(const t of side){
    const X=x+s*10,Z=z-9+3*t;
    solid(X,Z,1.33,1.62,13.21,ochre,'metal');
    box(X,1.34,Z,1.52,1.06,1.72,iron,'metal');
    box(X,.48,Z,2.01,.94,3.63,steel,'metal');
    beam([X,4,Z],[X-4*s,13,Z],.29,ochre,'metal');
    beam([X,1.8,Z],[X,12.33,Z-6*t],.146,steel,'metal');
    box(x,13.52,Z,25.5,1.58,1.44,ochre,'metal')
   }
  }
  box(x,14.63,z-9,5.7,.7,9.4,steel,'metal');
  box(x+7,11.82,z-12,2.17,2.71,2.28,ochre,'metal');
  box(x+7,12.02,z-12.09,2.26,1.67,2.32,0x395566,'glass');
  sign(x-5,13.55,z-12.74,3.3,.81,'OA    /    04',pi);
  for(const s of side){
   box(x+s*1.94,10.94,z-9,.063,6.89,.068,iron,'metal')
  }
  box(x,7.69,z-9,5.08,.59,.84,ochre,'metal');
  // Dry dock with stepped keel, ribs, top rails and a wheelhouse.
  const stations=[[-15,.45],[-11,3.2],[-6,4.5],[2,4.7],[13,4.7],[17,4.18]];
  for(let i=1;i<stations.length;i++){
   const [a,w0]=stations[i-1],[b,w1]=stations[i];
   block(x,z+(a+b)/2,w0+w1,b-a,4.62);
   for(const s of side){
    const v=(u,w,y)=>[x+s*w,y,z+u];
    quad(v(a,.23,.41),v(b,.23,.41),v(b,w1*.77,2.35),v(a,w0*.77,2.35),0x953d27);
    quad(v(a,w0*.77,2.35),v(b,w1*.77,2.35),v(b,w1,4.76),v(a,w0,4.76),0x364f5f);
    beam(v(a,w0,4.74),v(b,w1,4.74),.13,white,'metal');
    beam(v(a,w0*.77,2.34),v(b,w1*.77,2.34),.075,cream,'metal');
    for(let k=0;k<3;k++){
     const t=k/3,u=a+t*(b-a),w=w0+(w1-w0)*t;
     beam(v(u,.23,.41),v(u,w*.79,2.37),.09,0x894532,'metal');
     beam(v(u,w*.79,2.37),v(u,w,4.73),.093,0x636567,'metal')
    }
   }
   quad([x-w0,4.54,z+a],[x+w0,4.54,z+a],[x+w1,4.54,z+b],[x-w1,4.54,z+b],0x694a39,'wood')
  }
  quad([x-.45,4.76,z-15],[x+.45,4.76,z-15],[x+.346,2.35,z-15],[x-.346,2.35,z-15],0x364f5f);
  quad([x-.346,2.35,z-15],[x+.346,2.35,z-15],[x+.23,.41,z-15],[x-.23,.41,z-15],0x953d27);
  box(x,3.53,z+16.96,7.96,2.21,.25,paint,'metal');
  box(x,5.89,z+9,5.59,2.74,6.87,white,'metal');box(x,7.87,z+7,6.04,1.32,4.31,0x3e5863,'glass');
  box(x,8.62,z+7,6.37,.18,4.7,white,'metal');tube(x,10.26,z+7,.11,3.22,iron,7,'metal');
  box(x,11.68,z+7,3.1,.23,.21,white,'metal');
  for(let i=0;i<8;i++){
   const u=z-10.8+i*3.6;
   box(x,.22,u,6.62,.44,.57,wood,'wood');
   for(const s of side)beam([x+5.46*s,0,u],[x+s*3,2.55,u],.14,iron,'metal')
  }
  for(const [u,v,q,c] of [[-20,11,1,paint],[-17,16,1,red],[18,-18,0,red],[22,-13,0,paint],[14,-12,0,ochre]])freight(x+u,z+v,q,c,0,u+23);
  for(const [u,v] of [[-7,-19],[8,-22],[10,10],[-22,-24],[15,-6],[-6,16],[6,-3]])crate(x+u,z+v,1.8,1.48,1.27);
  screen(x-4,z-23,4,.68);screen(x+7,z+22,5,.68)
 }
 forest();point();court();shipyard()
}
