/* Sarp Ada extraction flight. +Z points through the cockpit. */
function makeEvac(world,exit){
 const T=THREE,V=T.Vector3,Q=T.Quaternion,PI=Math.PI,TAU=PI*2,
   airframe=new T.Group(),root=new T.Group(),main=new T.Group(),tail=new T.Group(),
   hull=0x36494b,panel=0x465759,rim=0x66726c,armor=0x213034,black=0x13191c,glass=0x1a3442,
   tyre=0x171a1a,amber=0xf67d28,ice=0x69e4da,pale=0xe6ecdb;
 let position=[],indices=[],color=[],clock=0,started=false,target={x:exit.x,z:exit.z};
 const vertex=new V(),tint=new T.Color(),quat=new Q(),origin=new V(),axis=new V(0,1,0);
 function place(x,y,z,a,b,c){
  origin.set(x,y,z);
  if(a?.isQuaternion)quat.copy(a);
  else quat.setFromEuler(new T.Euler(a||0,b||0,c||0,'YXZ'));
 }
 function point(x,y,z,brightness=1){
  vertex.set(x,y,z).applyQuaternion(quat).add(origin);
  position.push(vertex.x,vertex.y,vertex.z);color.push(tint.r*brightness,tint.g*brightness,tint.b*brightness)
 }
 function box(col,x,y,z,w,h,d,a,b,c){
  place(x,y,z,a,b,c);tint.setHex(col);
  let k=position.length/3;
  for(let i=0;i<6;i++){
   const sign=i<3?1:-1,j=i%3;
   for(let n=0;n<4;n++){
    const u=n===1||n===2?sign:-sign,v=n<2?-1:1;
    point((j===0?sign:j===1?v:u)*w*.5,(j===0?u:j===1?sign:v)*h*.5,(j===0?v:j===1?u:sign)*d*.5,i===4?.68:i===1?1.17:1)
   }
   indices.push(k,k+1,k+2,k,k+2,k+3);k+=4;
  }
 }
 function tube(col,x,y,z,r0,r1,h,a,b,c,n=12){
  place(x,y,z,a,b,c);tint.setHex(col);const start=position.length/3;
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const theta=TAU*i/n,r=j?r1:r0;
   point(Math.sin(theta)*r,h*(j-.5),Math.cos(theta)*r,j?1:.83);
   if(j){let k=start+i,l=start+(i+1)%n;indices.push(k,l,k+n,k+n,l,l+n)}
  }
  for(let i=1;i<n-1;i++)indices.push(start,start+i+1,start+i,start+n,start+n+i,start+n+i+1);
 }
 function bar(col,p,q,width,flat=0){
   const delta=new V(q[0]-p[0],q[1]-p[1],q[2]-p[2]),length=delta.length(),
     rot=new Q().setFromUnitVectors(axis,delta.normalize()),x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,z=(p[2]+q[2])/2;
   if(flat)box(col,x,y,z,width,length,flat,rot);
   else tube(col,x,y,z,width,width,length,rot,0,0,7)
 }
 function body(col,rings,exp=.62,n=16){
   place(0,0,0);tint.setHex(col);
   const start=position.length/3;
   for(let i=0;i<rings.length;i++){
    const [z,w,h,y,shade=1]=rings[i];
    for(let j=0;j<n;j++){
     const a=TAU*j/n,x=Math.cos(a),v=Math.sin(a);
     point(w*Math.sign(x)*Math.pow(Math.abs(x),exp),y+h*Math.sign(v)*Math.pow(Math.abs(v),exp),z,shade*(1+v*.18));
     if(i){const k=start+i*n+j,l=start+i*n+(j+1)%n;indices.push(k-n,l-n,k,k,l-n,l)}
    }
   }
   const end=position.length/3-n;
   for(let i=1;i<n-1;i++)indices.push(start,start+i+1,start+i,end,end+i,end+i+1)
 }
 function pane(col,points,strut=.035){
   place(0,0,0);tint.setHex(col);const first=position.length/3;
   for(const p of points)point(...p,p[1]>.2?1.43:.72);
   for(let i=2;i<points.length;i++)indices.push(first,first+i-1,first+i);
   if(strut)for(let i=0;i<points.length;i++)bar(armor,points[i],points[(i+1)%points.length],strut)
 }
 function finish(parent,spec=0x34383a){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const obj=new T.Mesh(geometry,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:spec,shininess:29}));
  parent.add(obj);position=[];indices=[];color=[];return obj;
 }
 root.add(airframe);airframe.add(main,tail);world.add(root);root.visible=false;
 // Open cabin, cockpit and aft fuselage
 body(hull,[[-3.57,.39,.43,.32],[-3.09,.72,.65,.14],[-2.63,.97,.9,.043],[-1.93,1.12,1,0],[-1.38,1.12,1,0]]);
 body(hull,[[.63,1.12,1,0],[1.28,1.10,.99,0],[2.02,1.04,.91,-.04],[2.70,.85,.526,-.334],[3.21,.56,.316,-.469],[3.44,.22,.113,-.674]]);
 body(armor,[[-2.74,.67,.083,-.82],[-2.1,.95,.16,-.91],[1.77,.89,.18,-.90],[2.78,.68,.08,-.77]]);
 box(hull,0,-.867,-.34,2.17,.23,2.30);box(black,0,-.747,-.36,2.06,.043,2.12);
 box(hull,0,.851,-.33,2.14,.29,2.65);box(armor,0,.716,-.31,2.13,.08,2.32);
 box(armor,0,.18,-1.365,1.91,1.56,.051);
 box(armor,0,.18,.615,1.91,1.56,.055);
 for(let j=0;j<9;j++)box(rim,0,-.718,-1.29+j*.217,1.83,.009,.027);
 box(panel,0,-.278,-1.015,1.72,.132,.475);
 for(let i=-1;i<=1;i++){
   box(black,i*.55,.085,-1.275,.51,.76,.108);
   box(rim,i*.55,.393,-1.214,.28,.07,.025);
   for(let a of [-1,1])bar(armor,[i*.55+.14*a,.38,-1.206],[i*.55-.065*a,-.25,-1.156],.05,.03);
 }
 bar(armor,[0,.902,2.028],[0,-.013,3.238],.053);
 bar(hull,[0,-.02,3.23],[0,-.67,3.452],.108);
 for(const s of [-1,1]){
   box(panel,s*1.075,-.868,-.33,.13,.24,2.18);
   box(ice,s*1.144,-.807,-.33,.018,.063,2.07);
   for(let i=0;i<7;i++)box(amber,s*1.148,-.938,-1.19+.282*i,.02,.084,.116,-.52);
   bar(black,[s*1.26,-1.051,-1.155],[s*1.26,-1.051,.43],.044);
   for(let z of [-1.11,.37])bar(0x586568,[s*1.09,-.92,z],[s*1.26,-1.051,z],.021);
   box(panel,s*1.089,.06,-1.97,.102,1.49,1.17);
   box(black,s*1.15,.257,-1.96,.023,.65,.87);
   box(glass,s*1.173,.263,-1.96,.025,.57,.79);
   box(ice,s*1.158,-.445,-1.97,.041,.124,1.17);
   box(ice,s*1.158,-.446,-2.256,.038,.401,.121);
   box(pale,s*1.183,-.167,-1.65,.025,.04,.141);
   bar(0x586568,[s*1.15,.825,-2.52],[s*1.15,.825,.58],.021);
   box(armor,s*1.071,-.017,-1.325,.093,1.66,.091);
   box(armor,s*1.073,.002,.604,.096,1.71,.099);
   box(amber,s*1.13,.63,.607,.034,.117,.116);
   // Sloped windscreen and side glass
   pane(glass,[[.025*s,.914,2.04],[.896*s,.834,1.99],[1.017*s,.055,2.812],[.061*s,-.021,3.245]],.046);
   pane(0x1d3c47,[[1.126*s,.018,.86],[1.117*s,.67,.92],[1.068*s,.724,1.933],[1.111*s,.05,2.056]],.041);
   pane(glass,[[1.109*s,.051,2.098],[1.048*s,.74,1.973],[.894*s,.823,2.03],[1.015*s,.061,2.818]],.035);
   pane(0x192f37,[[.091*s,-.131,3.29],[.848*s,-.103,2.992],[.735*s,-.537,3.036],[.17*s,-.571,3.443]],.033);
   bar(rim,[.129*s,.742,2.272],[.665*s,.722,2.196],.012);
   bar(black,[.164*s,-.029,3.231],[.601*s,.181,2.86],.015);
   bar(black,[.423*s,.133,2.984],[.765*s,.206,2.712],.016);
   for(let j=0;j<3;j++)box(ice,s*1.096,-.265,1.754+j*.082,.031,.221,.046,-.33);
   box(armor,s*1.078,-.335,1.23,.117,.41,.81);
   box(pale,s*1.147,-.193,1.123,.03,.036,.186);
   box(ice,s*1.136,-.504,1.282,.022,.054,.763);
   // Engine nacelles and louver banks
   tube(armor,s*.712,1.098,-.385,.355,.407,2.75,PI/2);
   tube(rim,s*.712,1.098,.996,.398,.387,.186,PI/2);
   tube(black,s*.712,1.098,1.095,.318,.318,.021,PI/2);
   tube(hull,s*.712,1.098,1.116,.159,.063,.148,PI/2);
   tube(armor,s*.712,1.12,-1.925,.274,.335,.666,PI/2);
   tube(black,s*.712,1.12,-2.264,.242,.239,.046,PI/2);
   for(let j=0;j<8;j++){
     const z=-1.403+j*.15;
     box(black,1.083*s,1.126,z,.045,.24,.084,-.19);
     box(rim,1.111*s,1.115,z-.03,.027,.226,.021,-.19);
   }
   // Landing gear, brakes and hubs
   bar(0x586568,[s*.88,-.432,.771],[s*1.502,-1.338,.79],.066);
   bar(armor,[s*1.06,-.871,1.352],[s*1.502,-1.338,.79],.044);
   bar(rim,[s*1.07,-.87,.26],[s*1.502,-1.338,.79],.034);
   tube(tyre,s*1.5,-1.326,.79,.302,.302,.218,0,0,PI/2,18);
   tube(0x586568,s*1.5,-1.326,.79,.171,.171,.246,0,0,PI/2);
   tube(armor,s*1.5,-1.326,.79,.09,.09,.264,0,0,PI/2);
   for(let j=0;j<8;j++)box(0x586568,1.16*s,-.799,-1.28+.26*j,.021,.021,.021);
 }
 
 box(hull,0,1.013,-.102,1.19,.51,2.376);
 tube(black,0,-1.06,2.145,.227,.249,.243);box(ice,0,-1.196,2.15,.24,.055,.23);
 bar(armor,[0,-.768,2.54],[0,-1.339,2.93],.026);
 bar(armor,[.24,-1.06,-1.746],[.24,-1.53,-1.913],.017);
 // Rotor gear box and tail boom
 body(hull,[[-8.81,.147,.195,1.51],[-7.20,.235,.263,1.2],[-5.41,.31,.314,.815],[-3.18,.543,.55,.31]],.81,12);
 for(let s of [-1,1]){
   bar(ice,[.49*s,.37,-3.47],[.227*s,1.265,-7.211],.067,.056);
   bar(armor,[0,-.032,-3.51],[s*.136,-.78,-3.976],.041);
   box(hull,s*1.004,1.28,-7.062,1.92,.092,.554,.04,.142*s,.061*s);
   box(amber,s*1.931,1.336,-7.194,.187,.097,.544,.04,.142*s);
   pane(hull,[[s*.115,1.45,-7.969],[s*.1,3.072,-8.565],[s*.108,3.082,-9.09],[s*.117,1.16,-8.705]],0);
   box(amber,s*.12,2.882,-8.77,.05,.153,.645,-.096);
 }
 tube(tyre,0,-.79,-3.976,.218,.218,.143,0,0,PI/2);
 tube(0x586568,0,-.79,-3.976,.098,.098,.19,0,0,PI/2);
 box(hull,0,3.063,-8.81,.239,.103,.56);
 tube(0x586568,0,2.404,-8.513,.138,.119,.79,0,0,PI/2);
 bar(armor,[0,1.47,-8.73],[0,3.038,-9.06],.081);
 bar(rim,[0,1.53,-8.07],[0,3.045,-8.595],.072);
 tube(armor,0,1.375,0,.625,.343,.432);
 tube(0x586568,0,1.735,0,.12,.12,.578);
 for(let i=0;i<4;i++){
   const x=Math.cos(i*PI/2),z=Math.sin(i*PI/2);
   bar(rim,[x*.361,1.51,z*.361],[x*.248,1.915,z*.248],.044);
 }
 finish(airframe);
 main.position.y=2.013;
 tube(armor,0,0,0,.375,.325,.198);
 tube(0x586568,0,.107,0,.26,.157,.136);
 for(let i=0;i<4;i++){
   const a=i*PI/2,x=Math.sin(a),z=Math.cos(a);
   box(0x586568,x*.547,.015,z*.547,.144,.105,.728,0,a);
   box(black,x*3.897,.068,z*3.897,.288,.044,6.076,-.015,a,.066);
   box(amber,x*6.889,.12,z*6.889,.298,.044,.181,0,a,.066);
 }
 finish(main);
 tail.position.set(-.42,2.404,-8.513);
 tube(rim,0,0,0,.138,.138,.222,0,0,PI/2);
 for(let j=0;j<4;j++){
   const a=j*PI/2;
   box(black,0,.612*Math.cos(a),.612*Math.sin(a),.049,1.1,.14,a);
   box(pale,0,1.143*Math.cos(a),1.143*Math.sin(a),.05,.143,.148,a);
 }
 finish(tail);
 // Motion blur, navigation beacon, hoist and downwash
 function radial(disk){
   const cv=document.createElement('canvas');cv.width=cv.height=128;
   const c=cv.getContext('2d'),g=c.createRadialGradient(64,64,1,64,64,64);
   if(disk){g.addColorStop(0,'#ffffff00');g.addColorStop(.4,'#ffffff42');g.addColorStop(.97,'#ffffff8b');g.addColorStop(1,'#ffffff00')}
   else{g.addColorStop(0,'white');g.addColorStop(.29,'#ffffff95');g.addColorStop(.76,'#ffffff1a');g.addColorStop(1,'#ffffff00')}
   c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(cv)
 }
 const halo=radial(false),sweep=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({map:radial(true),color:0x080d0d,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.34}));
 sweep.position.y=2.105;sweep.rotation.x=-PI/2;airframe.add(sweep);
 const glow=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xff3a16,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 glow.position.set(0,3.19,-8.8);airframe.add(glow);
 const light=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xe8fffe,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 light.position.set(0,-1.27,2.17);light.scale.set(1.24,1.24,1);airframe.add(light);
 const ground=new T.Mesh(new T.PlaneGeometry(10.7,10.7),new T.MeshBasicMaterial({map:halo,color:0xb9fff2,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 ground.rotation.x=-PI/2;ground.position.y=.045;root.add(ground);
 const beam=new T.Mesh(new T.CylinderGeometry(.07,3.3,1,26,1,true),new T.MeshBasicMaterial({color:0xe0fcf7,opacity:.055,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 root.add(beam);
 const cable=new T.Mesh(new T.CylinderGeometry(.027,.027,1,6),new T.MeshLambertMaterial({color:0x131d21}));
 const grab=new T.Mesh(new T.TorusGeometry(.132,.038,6,12),new T.MeshLambertMaterial({color:amber}));
 root.add(cable,grab);
 const dustPos=new T.BufferAttribute(new Float32Array(72*3),3),dustGeo=new T.BufferGeometry();
 dustGeo.setAttribute('position',dustPos);
 const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xe7e5c8,transparent:true,map:halo,size:.73,depthWrite:false,opacity:.26}));
 dust.frustumCulled=false;root.add(dust);
 function setExit(pt){target.x=pt.x;target.z=pt.z;clock=0;started=false;root.visible=false}
 function update(dt,active){
   if(!active){clock=0;started=false;root.visible=false;return 0}
   if(!started){root.visible=true;started=true}
   clock+=dt;
   const t=clock,q=Math.min(1,t/6.4),travel=(1-q)*(1-q),theta=Math.atan2(-target.x,-target.z)+.62,
     y=8.55+travel*24+.19*Math.sin(t*1.87),x=target.x-Math.sin(theta)*travel*86+.25*Math.cos(t*1.05),z=target.z-Math.cos(theta)*travel*86+.23*Math.sin(t*.75),
     reach=Math.max(0,Math.min(1,(q-.54)/.39)),ropeLen=Math.max(.001,Math.min(1,(t-5.28)/2.1))*(y-1.68);
   root.position.set(x,0,z);root.rotation.y=theta+.18*travel+.04*Math.sin(t*.77);
   airframe.position.y=y;
   airframe.rotation.set(.118*travel+.018*Math.sin(t*1.18)-.068*Math.sin(PI*q),0,.042*Math.cos(t*1.6)-.073*Math.sin(PI*q));
   main.rotation.y=t*30.3;tail.rotation.x=-t*52.77;
   glow.scale.setScalar(.24+.74*Math.pow(Math.max(0,Math.cos(t*5)),24));
   ground.material.opacity=.22*reach;
   const beamY=y-1.23;
   beam.position.set(0,beamY*.5,1.08);beam.rotation.x=Math.atan2(2.17,beamY);beam.scale.y=Math.hypot(beamY,2.17);beam.material.opacity=.049*reach;
   cable.visible=grab.visible=t>5.28;
   cable.position.set(0,y-1.01-ropeLen*.5,-.48);cable.scale.y=ropeLen;cable.rotation.z=.037*Math.sin(t*2.83);
   grab.position.set(Math.sin(cable.rotation.z)*ropeLen*.5,y-1.06-ropeLen,-.48);
   grab.rotation.y=t*.76;dust.visible=reach>.03;
   if(dust.visible){
    dust.material.opacity=.28*reach;
    for(let i=0;i<dustPos.count;i++){
      const f=(i*.673+t*(.69+.17*Math.sin(25*i)))%1,angle=i*3.88+t*.71,radius=1.23+4.58*f;
      dustPos.setXYZ(i,Math.cos(angle)*radius,.09+.54*f*(1+Math.cos(18*i)),Math.sin(angle)*radius)
    }
    dustPos.needsUpdate=true;
   }
   return .2+.8*(1-travel)
 }
 return {root,update,setExit}
}
