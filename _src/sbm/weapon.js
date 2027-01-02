// STRIKEBOUND MOBILE • First-person equipment. Dimensions are local millimetres.
// Render with the camera at the origin in an independent scene after clearDepth().
function makeWeapons(scene,camera){
 const T=THREE, PI=Math.PI, V=T.Vector3, cos=Math.cos,sin=Math.sin;
 const group=(p)=>{let g=new T.Group;p.add(g);return g}, rig=group(scene); rig.scale.setScalar(.001);
 const key=new T.DirectionalLight(0xffeed6,2.48);key.position.set(-3,6,-3);
 const rim=new T.DirectionalLight(0xc2e1ff,1.74);rim.position.set(4,3,-6);
 const bounce=new T.DirectionalLight(0xffefde,.63);bounce.position.set(-3,1,2);
 const ambient=new T.HemisphereLight(0xe1edff,0xbf9e81,1.68);
 scene.add(ambient,key,rim,bounce);
 let lastLight=false,climate=-1,lastOperator=-1;
 function lighting(dusk,area,profile){
  if(dusk===lastLight&&area===climate&&profile===lastOperator)return;
  lastOperator=profile;climate=area;
  lastLight=dusk;
  key.color.setHex(dusk?0xffa060:0xffeed6);key.intensity=dusk?3.07:2.48;
  if(dusk)key.position.set(-5,2.8,-4);else key.position.set(-3,6,-3);
  ambient.color.setHex(dusk?0xb6ceff:0xe1edff);
  ambient.groundColor.setHex(dusk?0xffb083:0xbf9e81);
  ambient.intensity=dusk?1.13:1.68;
  rim.color.setHex(dusk?0xffbc83:0xc2e1ff);
  bounce.color.setHex(dusk?0xffba8d:0xffefde);
  bounce.intensity=dusk?.44:.63;
  hard.normalMap=area===2?rain:normal;
  hard.shininess=area===2?59:39;
  hard.specular.setHex(area===2?0x8899ae:0x595d62);
  hard.color.setHex(area===2?0xb9e7ff:area===3?0xe6efc4:0xffffff);
  fabric.color.setHex(area===2?0xa5c6d6:area===3?0xc8d5aa:0xffffff);
  drab.color.setHex([0xd0d2c6,0xffdcaf,0x859fb9,0x9ab78a,0xf0f9ff,0xd7bc9c][area]||0xffffff);
  const jacket=[0xbbc794,0xffdcaf,0x666e80,0x9ebe84,0xd3b591,0xffddad,0x72829e,0x899a84,0xe1efff][profile]||0xbec398;
  drab.color.lerp(new T.Color(jacket),.79);
  if(profile===8)drab.color.multiplyScalar(2.65);
  rim.position.set(4,3,-6);
  if(area===2){
   key.position.set(-5,3,-1);key.color.setHex(0x46edff);key.intensity=dusk?3.4:2.9;
   rim.position.set(5,1,-3);rim.color.setHex(0xff3f56);
   ambient.color.setHex(0x8faff3);ambient.groundColor.setHex(0x82609e);
   bounce.color.setHex(0xff9385);bounce.intensity=dusk?.52:.74
  }else if(area===3){
   key.color.setHex(dusk?0xff9234:0xffeca1);rim.color.setHex(0x98d2a5);
   ambient.color.setHex(0xb9dbc8);ambient.groundColor.setHex(0x7a9968);
   bounce.color.setHex(dusk?0xe9b880:0x9ed880)
  }else if(area===4){
   ambient.color.setHex(dusk?0x89a5e8:0xc5e6ff);ambient.groundColor.setHex(dusk?0x768aaa:0xc1e2ee);
   bounce.color.setHex(dusk?0x97bce2:0xbfdfff);rim.color.setHex(dusk?0xffa24d:0xeaf8ff)
  }else if(area===5){
   key.color.setHex(dusk?0xff9c55:0xffe6c4);ambient.groundColor.setHex(0xf9b483);
   bounce.color.setHex(0xfcbb87);rim.color.setHex(dusk?0xffac61:0xffead6)
  }
 }
 let seed=1357;
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function tex(n,draw,ratio=1){
  const c=document.createElement('canvas');c.width=n;c.height=n*ratio;
  draw(c.getContext('2d'),n,c.height);
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
  return t;
 }
 const skin=tex(512,(u,n)=>{
  let data=u.createImageData(n,n),a=data.data;
  for(let i=0;i<a.length;i+=4){let q=206+rng()*46; a[i]=a[i+1]=a[i+2]=q; a[i+3]=255}
  u.putImageData(data,0,0);
  // Directional machining marks, worn anodising, edge gouges.
  for(let i=0;i<1250;i++){
   let x=n*rng(),y=n*rng(),len=3+rng()**3*174;
   u.strokeStyle=i%3?'#17141326':'#f0fbff51';u.lineWidth=.35+rng()*.65;
   u.beginPath();u.moveTo(x,y);u.lineTo(x+len,y+.679*len);u.stroke()
  }
  for(let i=0;i<2600;i++){
   let x=rng()*n,y=rng()*n,f=i<62?12+rng()*58:1+rng()*7;
   u.strokeStyle=rng()>.4?'#08070651':'#ffffff95';u.lineWidth=.3+rng()*.9;
   u.beginPath();u.moveTo(x,y);u.lineTo(x+(rng()-.5)*f,y+f*rng());u.stroke()
  }
  for(let i=0;i<260;i++){
   let x=rng()*n,y=rng()*n,s=5+rng()*50,g=u.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'#170e0514');g.addColorStop(1,'#170e0500');u.fillStyle=g;u.fillRect(x-s,y-s,s*2,s*2);
  }
 });
 const cloth=tex(512,(u,n)=>{
  u.fillStyle='#969188';u.fillRect(0,0,n,n);
  for(let i=0;i<n;i+=4)for(let j=0;j<n;j+=4){
   let k=205+rng()*40|0;
   u.fillStyle='rgb('+k+' '+(k-2)+' '+(k-6)+')';u.fillRect(i,j,3,3);
   u.fillStyle='#ffffff95';u.fillRect(i,j,2,1);
  }
  for(let i=0;i<680;i++){
   const x=rng()*n,y=rng()*n;u.fillStyle=rng()<.5?'#200d0020':'#ddd4c212';
   u.fillRect(x,y,4+Math.floor(rng()*20),4+Math.floor(rng()*10));
  }
 });
 // A prefiltered tangent-space grain map. No derivative bump sampling at runtime.
 const relief=new Uint8Array(256*256*4);
 for(let i=0;i<relief.length;i+=4){
  const scratch=rng()<.034?49:11;
  relief[i]=128+(rng()-.5)*scratch;
  relief[i+1]=128+(rng()-.5)*scratch+sin((i>>10)*5.1)*4;
  relief[i+2]=251;relief[i+3]=255
 }
 const normal=new T.DataTexture(relief,256,256);
 normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.generateMipmaps=true;
 normal.magFilter=T.LinearFilter;normal.minFilter=T.LinearMipmapLinearFilter;normal.needsUpdate=true;
 // Condensation in the same UV space as the bare metal. Reuse the same
 // shader variant and switch maps only when the environment changes.
 const wet=relief.slice();
 for(let i=0;i<1100;i++){
  const x=rng()*256|0,y=rng()*256|0,r=.95+2*rng()**3,tall=1+rng()**3;
  for(let v=-6;v<=6;v++)for(let u=-3;u<=3;u++){
   const xx=u/r,yy=v/(r*tall),d=xx*xx+yy*yy;
   if(d>=1)continue;
   const offset=(((x+u)&255)+(((y+v)&255)<<8))*4;
   wet[offset]=128+Math.round(89*xx);wet[offset+1]=128+Math.round(89*yy);
   wet[offset+2]=Math.round(128+127*Math.sqrt(1-.46*d))
  }
 }
 const rain=new T.DataTexture(wet,256,256);
 rain.wrapS=rain.wrapT=T.RepeatWrapping;rain.generateMipmaps=true;
 rain.magFilter=T.LinearFilter;rain.minFilter=T.LinearMipmapLinearFilter;rain.needsUpdate=true;
 const hard=new T.MeshPhongMaterial({map:skin,normalMap:normal,vertexColors:true,shininess:37,specular:0x5a5d60});
 const fabric=new T.MeshPhongMaterial({map:cloth,vertexColors:true,shininess:12,specular:0x0d0d0d});
 const pattern=tex(512,(u,n)=>{
  u.drawImage(cloth.image,0,0,n,n);
  for(let i=0;i<130;i++){
   let x=rng()*n,y=rng()*n;u.fillStyle=['#211c1577','#3a3f3177','#c8b78f73','#1d281b6b'][i%4];
   u.beginPath();u.moveTo(x,y);
   for(let j=0;j<10;j++){
    let a=((j/10)*2)*PI,s=11+36*rng();u.lineTo(x+s*cos(a),y+s*.65*sin(a))
   }
   u.closePath();u.fill()
  }
  for(let j=0;j<n;j+=4){u.fillStyle='#241f1711';u.fillRect(0,j,n,1)}
 });
 const drab=fabric.clone();drab.map=pattern;
 let walnut;
 function wood(){
  if(walnut)return walnut;
  const grain=tex(512,(u,n)=>{
   const im=u.createImageData(n,n),p=im.data;
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const k=(i*n+j)*4,x=j/n*2*PI,y=i/n*2*PI,
    w=y*13+1.4*sin(x*2+y*3)+.7*cos(4*y-x)+.15*sin(y*17+x),
    a=.5+.28*sin(w)+.18*sin(w*3+cos(x*5-y*2))+.08*cos(y*152+x)+rng()*.085;
    p[k]=128+112*a;p[k+1]=68+101*a;p[k+2]=32+55*a;p[k+3]=255
   }
   u.putImageData(im,0,0);
  });
  walnut=new T.MeshPhongMaterial({map:grain,vertexColors:true,specular:0x654931,shininess:19});return walnut
 }
 const stamp=tex(1024,(u,w)=>{
  u.strokeStyle='#f96720';u.lineWidth=17;
  for(let j=0;j<3;j++){u.beginPath();u.moveTo(4+j*60,25);u.lineTo(44+j*60,60);u.lineTo(4+j*60,95);u.stroke()}
  u.fillStyle='#dcdedb';u.font='900 italic 91px Arial';u.fillText('STRIKEBOUND',206,99,656);
  u.fillStyle='#f9822e';u.fillText('S4',889,102);
  for(let j=0;j<3;j++){
   let y=128*(j+1);
   u.fillStyle='#eeece4';u.font='900 114px Arial';u.fillText(['KORA-7','PALA-9','AYAZ'][j],0,y+107);
   u.fillStyle='#ff812c';u.fillRect(495,y+26,12,83);
   u.font='bold 43px monospace';u.fillText(['762 / K-33','9 MM / PD','762 / S-34'][j],530,y+57);
   u.fillStyle='#d7dada';u.fillText('№ 23-041-705',530,y+105);
  }
  u.font='bold 90px monospace';u.fillText('◀ OFF    +   −',0,610);
  for(let i=0;i<180;i++){if(rng()<.5)u.fillRect(i*5,656,3+rng()*2,85)}
  u.font='bold 96px monospace';u.fillStyle='#f4c177';u.fillText('KIRAN    •  12',12,880);
  u.fillStyle='#ee6920';u.beginPath();u.moveTo(0,1005);u.lineTo(55,898);u.lineTo(110,1005); u.fill();
  u.fillStyle='#eaeae8';u.fillText('HOT   •   08',154,990);
  u.globalCompositeOperation='destination-out';
  for(let i=0;i<2000;i++){
   u.fillStyle='#0008';u.fillRect(rng()*w,rng()*w,rng()*6,1+rng()*3)
  }
 });
 const labels=new T.MeshBasicMaterial({map:stamp,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 let cache=new Map(), parts=[];
 function primitive(id,fn){if(!cache.has(id))cache.set(id,fn());return cache.get(id)}
 const cube=primitive('box',()=>new T.BoxGeometry(1,1,1));
 // One flat face, four edge bevels and a cap at each corner. 44 triangles
 // per chamfer against 108 for a subdivided box, with shared vertices.
 const bevel=primitive('bevel',()=>{
  const geometry=new T.BufferGeometry(),p=[],ix=[];
  for(let k=0;k<3;k++)for(let i=0;i<8;i++){
   for(let axis=0;axis<3;axis++)p.push((i>>axis&1?1:-1)*(axis===k?.5:.17))
  }
  const pos=new T.Float32BufferAttribute(p,3);
  const at=i=>new V().fromBufferAttribute(pos,i);
  function tri(a,b,c){
   const n=at(b).sub(at(a)).cross(at(c).sub(at(a)));
   if(n.dot(at(a))>0)ix.push(a,b,c);else ix.push(a,c,b)
  }
  function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
  for(let i=0;i<8;i++)tri(i,i+8,i+16);
  for(let k=0;k<3;k++){
   const u=(k+1)%3,v=(k+2)%3,step=1<<k;
   for(let i=0;i<8;i++)if(!(i&step))quad(u*8+i,v*8+i,v*8+i+step,u*8+i+step);
   for(let sign of [0,step]){
    const start=8*k+sign;quad(start,start+(1<<u),start+(1<<u)+(1<<v),start+(1<<v))
   }
  }
  geometry.setAttribute('position',pos);geometry.setAttribute('normal',pos.clone());geometry.setIndex(ix);return geometry
 });
 const sphere=primitive('sphere',()=>new T.SphereGeometry(1,10,6));
 const a=new V,b=new V,rot=new T.Matrix4,col=new T.Color;
 // Bake fixed parts into a single indexed mesh per moving assembly.
 function shape(g,x,y,z,w,h,d,c,rx,ry,rz,r=0,row=-1){
  rot.makeRotationFromEuler(new T.Euler(rx||0,ry||0,rz||0));
  let A=g.attributes,count=A.position.count,tint=.98+rng()*.04;
  col.set(c).multiplyScalar(tint);
  if(!parts.length)parts.push([],[],[],[],[]);
  const [pos,nor,clr,uv,ix]=parts,offset=pos.length/3;
  const su=rng(),sv=rng();
  for(let j=0;j<count;j++){
   a.fromBufferAttribute(A.position,j); b.fromBufferAttribute(A.normal,j);
   let edge=0;
   if(r){
    r=Math.min(r,w*.46,h*.46,d*.46);
    b.set(Math.abs(a.x)>.45?Math.sign(a.x):0,Math.abs(a.y)>.45?Math.sign(a.y):0,Math.abs(a.z)>.45?Math.sign(a.z):0);
    // Baked edge polish, interrupted by darker chips.
    const burnish=r<.9?.002:.005;
    edge=burnish+rng()**8*.029;
    b.x+=Math.sign(a.x)*.052;b.y+=Math.sign(a.y)*.052;b.z+=Math.sign(a.z)*.052;
    b.normalize();
    a.set(Math.sign(a.x)*(w/2-r),Math.sign(a.y)*(h/2-r),Math.sign(a.z)*(d/2-r)).addScaledVector(b,r);
   }else{
    a.set(a.x*w,a.y*h,a.z*d);b.set(b.x/w,b.y/h,b.z/d).normalize();
   }
   if(row===-2)uv.push((a.z+.25*a.x)*.003+su,(a.y+.45*a.x)*.004+sv);
   else if(row<0)uv.push((a.x+a.z*.81)*.004+su,(a.y+a.z*.55)*.004+sv);
   else uv.push(A.uv.getX(j),1-(row+1-A.uv.getY(j))*.125);
   a.applyMatrix4(rot);b.applyMatrix4(rot);
   // Fade cavities under the upper rail and the heel of the optic mount.
   const shadow=(y+a.y<31&&y+a.y>12&&Math.abs(a.x+x)<26&&a.z+z<117)?(.87+.005*Math.abs(a.x+x)):1;
   let shade=(.84+.16*b.y)*shadow;
   pos.push(a.x+x,a.y+y,a.z+z);nor.push(b.x,b.y,b.z);
   clr.push(col.r*shade+edge,col.g*shade+edge,col.b*shade+edge);
  }
  for(let j=0;j<g.index.count;j++)ix.push(offset+g.index.getX(j));
 }
 function finish(parent,m=hard){
  let g=new T.BufferGeometry;
  for(let i=0;i<4;i++)g.setAttribute(['position','normal','color','uv'][i],new T.Float32BufferAttribute(parts[i],i===3?2:3));
  g.setIndex(parts[4]);parts=[];
  let mesh=new T.Mesh(g,m);mesh.renderOrder=m===labels?2:0;parent.add(mesh);return mesh;
 }
 function box(x,y,z,w,h,d,c,r=0,rx=0,ry=0,rz=0){
  if(r<=1 && Math.min(w,h,d)<6)r=0;
  shape(r?bevel:cube,x,y,z,w,h,d,c,rx,ry,rz,r)
 }
 function timber(x,y,z,w,h,d,c,r,rx=0){shape(bevel,x,y,z,w,h,d,c,rx,0,0,r,-2)}
 function oval(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){shape(sphere,x,y,z,w,h,d,c,rx,ry,rz)}
 function cyl(x,y,z,r,h,c,axis='z',n=16,r2=r,tilt=0){
  let f=r2/r;
  const g=primitive('t'+n+'_'+f,()=>new T.CylinderGeometry(1,f,1,n));
  shape(g,x,y,z,r,h,r,c,axis==='z'?PI/2:tilt,0,axis==='x'?-PI/2:0);
 }
 function bar(X,Y,Z,x,y,z,r,R,c){
  let v=new V(x-X,y-Y,z-Z),h=v.length(),q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()),u=new T.Euler().setFromQuaternion(q),f=r/R;
  shape(primitive('h'+f,()=>new T.CylinderGeometry(1,f,1,12)),(X+x)/2,(Y+y)/2,(Z+z)/2,R,h,R,c,u.x,u.y,u.z)
 }
 function decal(x,y,z,w,h,row,ry=0,rx=0,rz=0){shape(primitive('p',()=>new T.PlaneGeometry(1,1)),x,y,z,w,h,1,0xffffff,rx,ry,rz,0,row)}
 const black=0x15191b,dark=0x252a2e,rubber=0x232526,steel=0x51565a,bright=0x818684,orange=0xff6818,gold=0xe5af5f;
 function screw(x,y,z,r=3,axis='x'){
  cyl(x,y,z,r+1,1.7,black,axis,8);cyl(x,y,z,r,2.35,steel,axis,8);
  cyl(x,y,z,r*.53,2.65,0x0b0d0e,axis,6);
 }
 function ring(y,z,r,s,d,c,n=32){
  const key='ring'+[r,s,d,n].join('/'),g=primitive(key,()=>{
   const p=r+s,v=[[r,-d/2],[p-1,-d/2],[p,-d/2+1],[p,d/2-1],[p-1,d/2],[r,d/2],[r,-d/2]];
   return new T.LatheGeometry(v.map(e=>new T.Vector2(e[0],e[1])),n).rotateX(PI/2)
  });
  shape(g,0,y,z,1,1,1,c)
 }
 function knurl(x,y,z,n,r,d,col=steel){
  for(let i=0;i<n;i++){
   const t=i*PI*2/n;
   box(x,y+sin(t)*r,z+cos(t)*r,d,r*2.7/n,1.65,col,0,-t)
  }
 }
 function build(id){
  if(id===3)return buildPump();
  let g=group(rig),mag=group(g),bolt=group(g),smg=id===1,dmr=id===2;
  let base=[0x434d55,0xb69e79,0x585f4d][id],lower=[0x252a2f,0x83694a,0x323b34][id],trim=[orange,0x3f4743,0xc2b57d][id];
  let L=[330,215,408][id],M=L+[93,69,153][id],H=105,B=smg?40:70;
  // Receiver, feed well, trigger guard and shoulder stock.
  box(0,3,16,56,52,232,base,6);
  box(0,-24,10,54,21,211,dark,3);
  box(0,-41,-51,54,42,83,lower,4,.045);
  box(0,-62,-52,58,10,87,base,2);
  box(0,-66,-52,49,4,76,black);
  box(0,-70,67,38,107,53,rubber,7,-.27);
  for(let k=0;k<6;k++)box(0,-52-k*10,62+k*3,40,4,54,dark,1,-.27);
  box(0,-58,18,12,6,63,steel,2);
  box(0,-45,23,8,24,6,dark,1,.34);
  box(0,3,125,59,56,22,lower,5);cyl(0,4,182,20,110,dark);
  box(0,5,223,53,65,115,lower,7);
  box(0,14,222,57,38,109,base,6);
  box(0,-8,284,56,88,17,rubber,4);
  for(let j=0;j<9;j++)box(0,27-9*j,293,52,4,3,dark,1);
  // Sling swivel, telescoping stock lock, distinct cheek risers.
  for(let s of [-1,1]){
   cyl(s*28,10,258,8,6,rubber,'x',10);
   cyl(s*30,10,258,5.5,4,steel,'x',10);
   cyl(s*32,10,258,3.7,2,black,'x',8);
   box(s*29,12,206,3.8,23,61,black,1.6);
   for(let k=0;k<5;k++)box(s*31,9,182+10*k,2,14,3,dark,0,-.34);
   box(s*16,-27,205,6,11,78,black,2,-.14);
   if(smg)box(s*28,23,203,5,4,52,trim);
  }
  if(dmr)box(0,31,224,52,12,106,0x302d27,5);
  else box(0,32,224,46,6,99,dark,2);
  box(0,-26,177,23,9,56,dark,2,.13);
  for(let k=0;k<6;k++)box(-27,-11,185+14*k,3,17,6,black,1,.31);
  screw(-28,-13,267,4);
  for(let s of [-1,1]){
   box(s*28,0,39,3,12,129,lower,1);
   box(s*28,11,49,4,8,146,steel,1);
   box(s*28,16,52,3,3,141,black);
   box(s*28,-19,38,3,2,118,black);
   box(s*28,-37,-51,3,25,67,dark,2);
   for(let k=0;k<5;k++)box(s*29,-39,-25-12*k,5,23,6,base,1,.11);
   for(let k of [-89,-31,48,101,124])screw(s*29,-9,k,k===48?6:3.2);
   cyl(s*28,-23,82,8,6,steel,'x');
   box(s*32,-22,65,5,9,38,black,2,.2);
   box(s*35,-20,52,4,9,15,steel,1,.2);
   box(s*28,20,115,13,11,15,lower,2);
  }
  box(-30,5,-57,3,24,82,black,1);box(-31,5,-57,3,17,74,steel,2);
  box(-32,11,-54,2,3,70,black);box(-32,1,-54,2,3,70,lower);
  box(0,26,-3,40,9,264,dark,2);
  let D=L-99;
  box(0,0,-99-D/2,52,56,D,lower,7);
  box(0,17,-99-D/2,54,12,D,base,3);
  box(0,-20,-99-D/2,54,12,D,base,3);
  for(let s of [-1,1]){
   for(let k=0;k<Math.floor(D/31);k++){
    let z=-L+17+k*31;
    box(26*s,1,z,2,15,27,steel,1);box(26.7*s,1,z,2,12,24,black,1);
    box(26.8*s,16,z,1.5,4,22,dark);box(26.8*s,-19,z,1.5,5,22,dark);
   }
   for(let z of [-L+5,-105])screw(27*s,-9,z,2.8);
  }
  for(let i=0;i<3;i++)box(0,0,-120-9*i,57,61,8,i===1?trim:dark,2);
  box(0,27,(128-L)/2,30,8,128+L,dark,2);
  for(let i=0;i<Math.floor((128+L)/10);i++){
   let z=121-i*10;
   box(0,32,z,36,7,6.5,steel,z>0?1:0);
   box(0,35,z,34,1.3,5.5,lower);
  }
  cyl(0,0,-L-8,20,23,dark);
  cyl(0,0,-L-21,16,18,steel);
  cyl(0,0,-(M+L)/2,11,M-L,black);
  cyl(0,0,-M+24,dmr?24:17,dmr?93:46,dark,'z',20);
  for(let k=0;k<6;k++)cyl(0,0,-M+3+6*k,dmr?24.5:18,2.5,k===5?trim:steel);
  // Recessed crown and radial fluting on the muzzle device, visible in the armory.
  const nose=dmr?-M-23:-M;
  ring(0,nose-4,6,dmr?17:10,10,dark,18);
  ring(0,nose-9,7,dmr?15:9,2,steel,18);
  cyl(0,0,nose-1,6.4,3,0x07080a,'z',12);
  for(let i=0;i<8;i++){
   const a=PI*i/4,r=dmr?23:16;
   box(r*sin(a),r*cos(a),nose-4,4,1.8,6,black,0,0,0,-a);
  }
  box(0,42,-L+12,25,19,27,lower,2);
  for(let s of [-1,1])box(10*s,57,-L+8,5,26,9,black,1,0,0,-s*.13);
  box(0,57,-L+8,3,19,5,steel);
  // Optic mount and real open apertures.
  box(0,41,B-32,60,14,107,black,3);
  box(0,49,B-32,57,9,102,base,2);
  for(let s of [-1,1])for(let i=0;i<2;i++){
   cyl(s*30,42,B-70+i*68,9,15,dark,'x',8);
   screw(s*37,42,B-70+i*68,5.8);
  }
  if(dmr){
   for(let k of [B-91,B+7]){
    box(0,61,k,57,35,25,lower,3);ring(H,k,29,7,28,steel);
    box(-37,H,k,8,19,26,dark,2);screw(-41,H,k,4)
   }
   ring(H,B-34,25,6,201,dark);
   for(let k of [B+49,B-145]){
    ring(H,k,24,13,52,lower);ring(H,k+25,24,14,8,black);
    for(let i=0;i<36;i++){
     let t=i*PI/18;box(37*sin(t),H+37*cos(t),k,4,3,40,steel,0,0,0,-t)
    }
   }
   ring(H,B+79,24,13,10,rubber);ring(H,B+84,24,2,2,steel);
   cyl(0,H+37,B-45,23,29,black,'y',20);
   for(let k=0;k<4;k++)cyl(0,H+34+k*5,B-45,24,2.5,k===0?trim:steel,'y',24);
   for(let k=0;k<24;k++){
    let t=k*PI/12;box(24*sin(t),H+43,B-45+24*cos(t),1.5,k%4?3:7,1.5,bright)
   }
   cyl(-37,H,B-45,20,28,dark,'x',20);
   screw(-51,H,B-45,11);
   for(let s of [-1,1]){
    cyl(26*s,-24,-354,12,12,dark,'x',16);
    screw(32*s,-24,-354,5);
    bar(26*s,-29,-353,24*s,-37,-232,6,5,black);
   }
  }else if(smg){
   box(0,54,B-32,59,24,67,lower,4);
   box(0,63,B-32,48,24,48,base,3);
   ring(H,B-29,30,10,68,dark);
   ring(H,B-31,37,6,33,base);
   for(let j of [B-57,B-52,B-47,B-14,B-9,B-4])ring(H,j,39,2,4,steel);
   ring(H,B+5,29,10,5,rubber);ring(H,B+7,29,1.5,2,bright);
   cyl(0,H+42,B-30,13,17,base,'y',24);
   cyl(0,H+50,B-30,14,8,dark,'y',24);
   cyl(-41,H,B-28,17,24,lower,'x',24);
   cyl(-52,H,B-28,18,9,dark,'x',24);
   screw(-56,H,B-28,10);
   for(let j=0;j<24;j++){
    let t=j*PI/12;box(-52,H+18*sin(t),B-28+18*cos(t),8,2,2,steel,0,-t);
   }
   for(let j of [-1,1])screw(j*17,54,B+1,3,'z');
  }else{
   box(0,60,B-33,78,28,75,lower,5);
   box(0,57,B-31,81,10,78,dark,2);
   box(0,62,B+5,74,26,11,black,2);
   for(let s of [-1,1]){
    box(s*38,H-7,B-31,13,66,53,base,3);
    box(s*45,H-6,B-31,3,60,49,lower,1);
    box(s*34.3,H+26,B-31,13,25,53,base,2,0,0,s*.59);
    box(s*36,H-5,B-5,8,49,4,steel,1);
    box(s*34,H-5,B-7,5,57,4,black,1);
    box(s*35,H+23,B-6,6,27,4,black,1,0,0,s*.59);
    screw(s*46,H-19,B-42,4);
    screw(s*46,H-19,B-18,4);
    screw(s*36,H-19,B-2,2.5,'z');
    cyl(s*26,60,B+11,7,6,steel,'z',12);cyl(s*26,60,B+14,5.8,3,dark,'z',12);
    box(s*26,60,B+16,7,1.3,1,bright);
    if(s===1)box(s*26,60,B+16,1.3,7,1,bright)
   }
   box(0,H+33,B-31,63,13,53,base,3);
   box(0,H+31,B-6,58,7,4,black,1);
   box(0,H+40,B-31,46,2,41,lower);
   box(0,H+41,B-42,31,1,6,trim);
   box(0,74,B-31,72,5,61,black,1);
   cyl(-48,H+2,B-33,13,11,dark,'x',16);
   cyl(-53,H+2,B-33,10,5,steel,'x');
   screw(-56,H+2,B-33,6.4);
   box(0,60,B+11,29,19,6,lower,2);
   box(0,66,B+14,10,2,2,0x81ad73);
   box(-42,9,-150,33,28,65,dark,3);
   cyl(-44,8,-177,13,37,steel,'z',12);
   cyl(-44,8,-188,14,22,black,'z',12);
   box(-54,19,-150,5,4,39,trim,1);
   for(let i=0;i<4;i++)box(-58,9,-171+i*12,5,18,4,black);
   screw(-44,10,-116,6,'z');
  }
  // High-contrast flip-up alignment marks, protected cable entry and
  // distinctive fore-end furniture are baked with the rest of the receiver.
  if(id===0){
   bar(-48,18,-125,-34,31,-103,2.6,2.6,rubber);
   bar(-34,31,-103,-19,35,-89,2.6,2.6,rubber);
   box(-19,34,-63,11,7,56,black,2);
   for(let i=0;i<7;i++)box(-19,38,-85+i*7,8,2,3,steel);
   box(-51,12,-139,10,5,15,trim,1);
  }else if(smg){
   box(0,-39,-188,24,25,41,dark,5,.1);
   box(0,-52,-201,26,26,20,black,3);
   for(let i=0;i<4;i++)box(0,-43-i*6,-202,29,2,21,lower)
  }else{
   for(let j=0;j<6;j++)cyl(0,0,-M+40+j*4.3,25.5,3.5,j===0?trim:steel,'z',18)
  }
  for(const s of [-1,1]){
   const x=s*30;
   box(x,-1,82,3.4,29,89,base,2);
   box(x+s*2,-1,84,1.2,20,76,black);
   box(x+s*3,-1,55,1.2,18,3,trim);
   box(x+s*3,-1,118,1.2,18,1.1,bright);
   box(x+s*2.9,-22,31,1.1,9,8,trim);
   box(x+s*2.9,-22,45,1.1,9,8,bright);
   for(let j=0;j<3;j++)box(s*29.1,7,-L+14+j*10,2.8,9,6,trim,0,-.28)
  }
  // Deep cut rail channels, locking tab, sight windage ticks and anti-glare cap.
  for(const s of [-1,1]){
   box(s*20.2,25,-2,1.7,2,241,steel);
   box(s*22,18,100,10,7,52,dark,2);
   box(s*22,21,99,6,1,33,black);
   cyl(s*22,22,112,3.4,2.4,bright,'y',8);
   box(13*s,23,184,1,2,66,steel);
   for(let i=0;i<6;i++)box(20*s,24,70+i*6,7,2.5,1.3,i===0?trim:steel);
  }
  box(0,29,149,33,10,27,dark,2);box(0,34,150,30,3,18,black);
  for(let i=0;i<4;i++)box(0,35,144+4*i,26,1.8,2,steel);
  if(!smg&&!dmr){
   knurl(-53,H+2,B-33,19,11,6);
   box(0,H+37,B-2,47,2.9,4,dark,1);
   for(const s of [-1,1]){
    for(let j=0;j<6;j++)box(s*39,H-9+j*5,B-3.9,5,1.6,2,j===2?bright:dark);
    box(s*32,H-8,B-5.6,1.4,43,2,0x878783);
    box(s*35,H-23,B-2,8,6,1,black);
    screw(s*26,H+30,B-3,2.7,'z');
   }
   box(0,H-30,B-8,61,1.4,14,steel);
   box(0,60,B+13,31,14,4,black,2);
   box(-3,67,B+14,9,2,3,0xff7241);
   box(-39,H+10,B-20,14,7,23,steel);
   for(let i=0;i<6;i++)box(-46.5,H+10,B-29+i*3.5,1.7,5,1.4,black);
  }else{
   if(dmr)knurl(-49,H,B-45,23,20,7);
   const rad=dmr?31:35,z=dmr?B+84.6:B+8;
   for(let i=0;i<32;i++){
    const phi=i*PI/16,a=i%4===0?5:2.5;
    box(sin(phi)*rad,H+cos(phi)*rad,z,1.15,a,1.2,i===0?trim:i%4===0?bright:steel,0,0,0,-phi)
   }
   for(let s of [-1,1])screw(s*20,48,B+17,3.3,'z')
  }
  finish(g);
  if(smg)decal(0,55,B+2,25,5,0);
  else if(!dmr){
   decal(-46.7,H+21,B-31,44,7,0,-PI/2);
   decal(0,H+34,B-3.85,46,7,0);
   decal(0,60,B+15.7,26,6,4)
  }else decal(-31.2,H,B-88,49,11,0,-PI/2);
  for(let side of [-1,1]){
   decal(33.1*side,1,85,53,10,id+1,side*PI/2);
   decal(33.1*side,-7,85,53,3.2,5,side*PI/2);
  }
  decal(-30.4,-9,8,45,8,0,-PI/2);
  decal(-28,16,-L+43,60,9,7,-PI/2);decal(-29,12,225,63,13,0,-PI/2);
  decal(0,36,109,28,5,7,0,-PI/2);
  decal(0,35.5,151,23,5,5,0,-PI/2);
  finish(g,labels);
  box(-33,10,-30,9,15,49,lower,2);
  cyl(-43,10,-23,6,18,steel,'x',10);
  cyl(-53,10,-23,9,11,dark,'x',10);
  for(let i=0;i<3;i++)cyl(-50-i*3,10,-23,9.5,1,steel,'x',10);
  finish(bolt);
  let mw=smg?30:45,md=smg?37:65;
  box(0,-43,0,mw,123,md,dark,4,.06);
  for(let k=0;k<4;k++)box(0,-50,md*(k/4-.37),mw+3,93,md*.15,lower,1,.06);
  box(0,-94,-6,mw+4,13,md+4,trim,2,.06);
  for(const side of [-1,1]){
   box((mw/2+2)*side,-55,-4,2,62,10,black,0,.06);
   for(let j=0;j<7;j++)box((mw/2+3.2)*side,-78+7*j,-4.8+.42*j,1.5,2.5,j%3?4:7,j===3?trim:bright)
  }
  box(0,-106,-7,mw+7,12,md+9,black,2,.06);
  box(0,18,1,mw-7,6,md-6,black,1);
  for(let s of [-1,1])cyl(s*6,20,2,5,md-12,0xdab064,'z',10);
  finish(mag);
  // The replacement sits low under the receiver until the palm brings it
  // up. Shared geometry keeps the second magazine nearly free.
  const spare=mag.clone();spare.visible=false;g.add(spare);
  const lens=new T.Mesh(dmr||smg?new T.CircleGeometry(dmr?24:30,32):new T.PlaneGeometry(63,57),new T.MeshBasicMaterial({map:glass,color:dmr?0x30485c:smg?0x6fb3b5:0xaaccde,transparent:true,opacity:dmr?.79:.16,depthWrite:false}));
  lens.position.set(0,H,dmr?B+77:B-47);g.add(lens);
  let dot=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:smg?mintDot:dotMap,transparent:true,depthWrite:false}));
  dot.renderOrder=4;dot.position.set(0,H,dmr?B+78:B-42);dot.scale.setScalar(16);g.add(dot);
  dot.name='aimPoint';
  return {g,mag,spare,bolt,dot,lens,M,H,grip:[-245,-166,-265][id]}
 }
 // KIRAN. The bolt, slide rods and walnut fore-end move together. The shell
 // rack stays on the receiver and a separate round travels to the feed port.
 function case12(x,y,z,angle=0){
  function band(shift,r,len,c){
   cyl(x,y-shift*sin(angle),z+shift*cos(angle),r,len,c,'y',16,r,PI/2+angle);
  }
  band(0,9.7,51,0xab2b17);band(25,10,16,gold);band(34,11,3,0xf3c676);
  band(35.65,6,.6,0xb17c3a);band(36,2.7,.5,bright);band(-25,9.8,3,0x471d11);
 }
 function buildPump(){
  const g=group(rig),bolt=group(g),mag=group(g);
  const H=60,M=545;
  box(0,-4,-1,55,65,239,0x2d3337,9);
  box(0,9,12,56,37,206,0x383f43,6);
  box(0,-20,54,56,27,115,0x1b2023,4);
  box(0,-28,-64,57,26,98,dark,3);
  box(0,-42,-65,33,3,82,0x090c0e);
  box(0,-44,-61,19,2,59,0x766138);
  for(let s of [-1,1]){
   box(28*s,13,-55,4,27,97,0xc48a42,2);
   box(30*s,13,-55,3,22,92,0x070b0d);
   box(27*s,21,56,4,3,91,gold);
   for(let z of [-109,1,59,103])screw(28*s,-16,z,3.4);
   for(let z of [-112,-4,97])screw(28*s,11,z,3.5)
  }
  box(0,-58,17,12,6,65,0x383838,2);
  box(0,-46,21,8,23,5,dark,1,.28);
  bar(0,-34,-16,0,-58,-11,4,3,steel);
  bar(0,-58,46,0,-47,55,4,4,steel);
  box(0,-7,117,58,72,16,dark,5);
  box(0,-7,125,56,68,3,0xbc944c);
  box(0,-25,275,60,100,24,rubber,7,.085);
  for(let j=0;j<9;j++)box(0,14-9*j,288,52,3,3,black,0,.085);
  // Matte barrel, heat shield, rib and extended tubular magazine.
  cyl(0,7,-328,15,431,black,'z',24);
  ring(7,-548,9,6,11,steel,20);cyl(0,7,-545,10,3,0x08090b,'z',20);
  cyl(0,-23,-283,12,339,steel,'z',16);
  cyl(0,-23,-456,15,18,dark);
  cyl(0,-23,-468,12,8,gold);
  for(let z of [-406,-128]){
   box(0,-8,z,35,56,15,dark,5);screw(-17.6,-8,z,3.6)
  }
  for(let z of [-514,-523,-536])cyl(0,7,z,17,5,z===-514?gold:steel);
  box(0,27,-297,12,5,439,dark,1);
  for(let z=-499;z<-130;z+=36)box(0,22,z,10,8,13,steel,1);
  box(0,23,-274,43,6,252,0x333c41,2);
  for(let s of [-1,1]){
   box(20*s,15,-274,5,17,250,0x353f45,1);
   for(let j=0;j<11;j++)box(22.6*s,15,-385+22*j,2,8,14,0x0b1013);
  }
  box(0,30,14,40,6,189,dark,2);
  for(let j=0;j<17;j++){
   box(0,35,-72+j*11,40,5,7,0x455059);
   box(0,37.75,-72+j*11,38,.8,6,dark)
  }
  // Low open sight with a brass front post and two luminous rear ticks.
  box(0,41,47,54,10,35,black,3);
  box(0,33,-487,27,12,27,black,3);
  for(let s of [-1,1]){
   box(s*21,55,47,10,26,24,0x41474b,2,0,0,-.1*s);
   box(s*21,55,59.3,8,17,1,black);
   box(s*21,61,60,4,3,1.5,0xffde92);
   screw(s*21,51,60,2.4,'z');
   box(s*15,49,-492,5,36,12,black,1,0,0,-.15*s)
  }
  box(0,46,-488,6,21,11,steel,1);
  cyl(0,57,-488,4,15,gold,'z',12);
  cyl(0,57,-479,3.7,4,0xffc65e,'z',12);
  // Lateral shell carrier.
  box(-30,-1,55,7,37,93,black,3);
  for(let j=0;j<4;j++){
   const z=21+23*j,x=-40;
   case12(x,1,z,-PI/2);
   box(x-8,-5,z,6,31,20,dark,3);
   box(x-11,-11,z,1,3,16,steel);
  }
  for(const s of [-1,1]){
   box(18*s,30,20,2,7,168,0x25292d);
   box(13*s,40,43,7,4,44,0x2d3132);
   box(17*s,61,61,2,4,1.4,0xffefb0);
   cyl(18*s,33,108,4,5,steel,'y',10)
  }
  box(0,23,131,41,6,7,0x5d4833);
  finish(g);
  timber(0,-70,67,41,111,54,0xffedcd,8,-.27);
  timber(0,-15,191,52,67,137,0xffedda,12,.078);
  timber(0,-18,226,54,83,101,0xffeed4,10,.122);
  finish(g,wood());
  box(0,8,193,47,36,113,0x412b21,9,.08);
  box(0,24,191,38,9,105,0x594439,4,.08);
  for(let s of [-1,1])for(let i=0;i<18;i++)box(18*s,27.5-(i*5-49)*.08,145+i*5,1,1,3,0xbaa27a);
  finish(g,fabric);
  decal(-30,-24,-57,76,11,6,-PI/2);
  decal(0,46.2,66,36,6,6);
  decal(-29.6,1,207,66,12,0,-PI/2,.052);
  finish(g,labels);
  for(let s of [-1,1]){
   box(s*22,-13,-144,5,14,168,0x5c6363,1);
   box(s*31,12,-55,4,18,84,0x967440,2);
   box(s*33,14,-55,2,11,81,0xe4b665);
   box(s*34,11,-46,1.5,2,44,0x2c2418);
   for(let k=0;k<3;k++)box(s*34,13,-83+5*k,2,9,2,0x493422,0,-.24)
  }
  box(0,-20,-256,55,42,193,0x36281e,8);
  for(let z of [-350,-163])box(0,-18,z,61,45,8,dark,3);
  finish(bolt);
  timber(0,-17,-256,59,45,183,0xffeed7,8);
  for(let k=0;k<12;k++)timber(0,-17,-334+k*14,65,51,10,0xffecd0,4);
  finish(bolt,wood());
  case12(0,0,0);
  finish(mag);
  return {g,mag,bolt,grip:-253,H,M}
 }
 const glow=(stops)=>tex(128,u=>{let g=u.createRadialGradient(64,64,0,64,64,64); for(let [t,c] of stops)g.addColorStop(t,c);u.fillStyle=g;u.fillRect(0,0,128,128)});
 const glass=tex(256,(u,n)=>{
  let g=u.createLinearGradient(125,0,153,n);
  for(let [t,c] of [[0,'#9dcdfada'],[.38,'#5284bb79'],[.5,'#6a7a85be'],[.53,'#3e59698c'],[.78,'#374145ad'],[1,'#7d5a49a9']])g.addColorStop(t,c);
  u.fillStyle=g;u.fillRect(0,0,n,n);
  const rim=u.createRadialGradient(128,128,55,128,128,152);rim.addColorStop(0,'#16243100');rim.addColorStop(1,'#132838c7');u.fillStyle=rim;u.fillRect(0,0,n,n);
  for(let i=0;i<8;i++){
   u.beginPath();u.arc(128,128,118-i*1.6,.12+i*.03,2.34);u.strokeStyle=i<3?'#72ecf575':'#b4f9ce28';u.lineWidth=1;u.stroke()
  }
  u.rotate(.58);u.fillStyle='#fff4';u.fillRect(210,-155,41,400);u.fillRect(261,-155,7,400)
 });
 const mintDot=glow([[0,'#faffee'],[.06,'#b8ffef'],[.12,'#06ff9c'],[.15,'#06ef90ba'],[.2,'#00cfa456'],[1,'#00ffae00']]);
 const dotMap=glow([[0,'#fffdd5'],[.062,'#ffdab2'],[.094,'#ff2113'],[.13,'#ff2010ec'],[.2,'#ff170669'],[1,'#ff000000']]);
 // A thin interrupted ring and central glint. The projected point follows
 // the sight ray under recoil even while the housing moves independently.
 for(const [map,ink] of [[dotMap,'#ff5229'],[mintDot,'#36fbbc']]){
  const u=map.image.getContext('2d');u.strokeStyle=ink;u.lineWidth=4.5;
  for(let i=0;i<4;i++){
   const angle=i*PI*.5;
   u.beginPath();u.arc(64,64,39,angle+.22,angle+1.35);u.stroke();
   u.beginPath();u.moveTo(64+cos(angle)*39,64+sin(angle)*39);
   u.lineTo(64+cos(angle)*56,64+sin(angle)*56);u.stroke()
  }
 }
 // Independent support hand. The sleeve always joins the wrist to the elbow.
 const glove=group(rig),sleeve=group(rig);
 const leather=0x363430,khaki=0xa68d6d,panels=0x64594c,nylon=0x2d322e;
 oval(-47,-39,17,27,36,54,leather,-.12,-.15,-.25);
 oval(-58,-50,32,28,29,38,khaki,-.15,-.25,-.2);
 oval(-64,-35,13,14,32,41,khaki,0,-.2,-.2);
 oval(-69,-36,12,12,24,33,panels,0,-.2,-.2);
 bar(-62,-31,32,-49,2,4,17,16,panels);oval(-49,1,4,17,16,17,leather);
 bar(-49,0,5,-43,9,-26,15,13,khaki);oval(-43,9,-26,13,13,15,khaki);
 bar(-43,9,-25,-37,11,-42,12,11,leather);oval(-37,11,-42,11,11,13,leather);
 // Articulated knuckle overlays with stitched seams and a reinforced thumb.
 for(let i=0;i<3;i++){
  const y=-1+4*i,z=-9-11*i;
  oval(-59+3.9*i,y,z,5.3,8.7,5,nylon,.28,-.27);
  bar(-61+i*4,y+5,z,-50+i*4,y+10,z-1,1.35,1.4,0xb7a58b)
 }
 for(let i=0;i<4;i++){
  let z=-29+i*19,y=-41-i*1.7,x=-45-(i%2)*2;
  bar(x,y+7,z,-6,y,z-4,11,10.5,khaki);oval(x,y+5,z,15,14,11,panels);
  bar(-6,y,z-4,23-i*2,y+3,z-7,10,9,leather);
  bar(22-i*2,y+3,z-7,33-i*2,y+23,z-8,10,9,panels);oval(33-i*2,y+23,z-8,9,11,9,leather);
  oval(-62-i*3,y+1,z,13,13,10,leather);
  oval(-68-i*3,y+3,z+1,10,11,9,rubber);
  oval(-74-i*3,y+4,z+1,6,8,7,0x484943);
  for(let j=0;j<3;j++)box(-80-i*3,y+2+j*2.3,z,1.3,1.1,9,nylon,0,.28);
  box(-60-i*3,y+14,z,8,2.4,13,0x988975,0,-.25,-.31);
 }
 bar(-57,-51,39,-88,-68,77,32,39,panels);
 bar(-75,-60,63,-94,-74,88,38,41,nylon);
 bar(-79,-63,66,-86,-68,79,41,42,rubber);
 for(let i=0;i<11;i++){
  box(-77-i*1.3,-30-i*1.6,7+i*4,1.3,1.5,2.5,0xb29b79,0,.38,-.2,-.17);
  box(-76-i*3.8,-29-i*1.85,70+i*2.9,2,3,1.2,0x967e5f,0,-.22,-.65,.43)
 }
 // Raised rubber webbing and a high-vis hook-and-loop retention tab.
 for(let j=0;j<5;j++){
  const z=19+j*5;
  bar(-77-j,-32-j*1.8,z,-62-j,-21-j*1.8,z+3,2.5,2.2,nylon)
 }
 box(-79,-38,56,27,10,33,black,3,-.26,-.6,.45);
 box(-81,-33,56,20,4,22,0xc38442,1,-.26,-.6,.45);
 for(let k=0;k<3;k++)box(-87+5*k,-33+k*2.4,52+k*3,2,4,15,0x3c3227,0,-.26,-.6,.45);
 finish(glove,fabric);
 box(-103,-40,87,46,16,36,dark,4,-.25,-.64,.4);
 box(-106,-32,85,40,4,29,black,2,-.25,-.64,.4);
 box(-107,-30,85,31,3,22,0x25373b,1,-.25,-.64,.4);
 for(let i=0;i<3;i++)box(-113+i*5,-30+i*2.4,78+i*3,3,3,13,orange,0,-.25,-.64,.4);
 for(let i of [-1,1])box(-102+17*i,-38+8*i,90+11*i,6,8,6,steel,1,-.25,-.64,.4);
 for(let j=0;j<4;j++){
  box(-117+j*6,-34.5+j*2.58,91+j*3,2,3,4,0xa6f5dc,0,-.25,-.64,.4)
 }
 finish(glove);
 // Articulation points are named so simulated reloads can check contact.
 glove.name='supportPalm';sleeve.name='supportSleeve';
 const profile=[[32,0],[40,3],[43,6],[43,27],[39,29],[45,32],[47,35],[45,41]];
 for(let i=0;i<6;i++){
  const y=i*43+42,r=43+i*4;
  profile.push([r,y],[r+5,y+10],[r+3,y+14],[r+7,y+23],[r+6,y+27],[r+2,y+31]);
 }
 const sleeveMesh=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),16);
 const verts=sleeveMesh.attributes.position;
 for(let i=0;i<verts.count;i++){
   const y=verts.getY(i),t=Math.atan2(verts.getX(i),verts.getZ(i)),wiggle=sin(t*4+.01*y)*3+sin(t*6-.04*y)*1.25;
   verts.setXYZ(i,verts.getX(i)*(1+wiggle*.013),y+sin(t+y*.025)*9+cos(t*3+y*.07)*4,verts.getZ(i)*(1+wiggle*.013))
 }
 sleeveMesh.computeVertexNormals();
 shape(sleeveMesh,0,0,0,1,1,1,0x848875);
 for(let i=0;i<6;i++){
  const a=37+i*38,sz=48+i*3.3;
  bar(-sz*.3,a,sz*.72,-sz*.3,a+36,sz*.72,5,5,0x383d32)
 }
 cyl(0,10,0,44,12,rubber,'y',24);
 cyl(0,23,0,44,11,panels,'y',24);
 finish(sleeve,drab);
 // Strong hand, trigger finger, thumb and cuff.
 oval(26,-82,88,39,46,48,leather,-.32);oval(0,-67,95,32,36,26,panels,-.29);oval(-14,-52,88,22,22,19,leather);bar(32,-82,87,80,-127,211,37,53,nylon);
 bar(63,-111,156,92,-132,284,51,58,nylon);
 bar(47,-94,119,55,-104,147,48,50,rubber);
 bar(51,-100,132,54,-102,140,51,53,panels);
 bar(60,-109,150,67,-114,169,55,56,leather);
 for(let i=0;i<3;i++){
  let y=-68-17*i,z=39+4*i;
  bar(23,y,z,-15,y,z,11,11,panels);oval(-15,y,z,11,11,11,leather);
  bar(-15,y,z,-25,y,z+23,11,10,khaki);oval(-25,y,z+23,10,10,10,leather);bar(-25,y,z+23,-18,y+3,z+44,10,8,panels);oval(-18,y+3,z+44,8,8,9,rubber)
 }

 bar(-21,-44,92,-28,-36,58,14,11,leather);oval(-21,-44,92,15,15,16,leather);oval(-28,-36,58,11,11,12,panels);
 finish(rig,fabric);
 const trigger=group(rig);trigger.position.set(42,-55,59);
 bar(0,0,0,-12,11,-40,13,10,panels);oval(-12,11,-40,10,10,10,nylon);
 bar(-12,11,-40,-39,11,-47,10,9,khaki);oval(-39,11,-47,9,9,9,leather);
 finish(trigger,fabric);
 // The right sleeve follows the operator's shoulder instead of ending in
 // a cut cuff when the gun cants to the side during reload.
 const upper=group(rig);
 bar(0,0,0,0,302,0,58,72,0x797b64);
 for(let i=0;i<4;i++)cyl(0,22+i*47,0,65+2*i,19,0x72765c,'y',14,61+2*i,.075*sin(i*3));
 finish(upper,drab);
 const shells=[];
 for(let i=0;i<5;i++){
  if(i===4)case12(0,0,0);
  else {
   cyl(0,0,0,5,37,0xe0b865,'z',10);cyl(0,0,19,5.6,2,0xd19c4e,'z',10);cyl(0,0,-18,4.4,7,0xcd9e49,'z',10);
   cyl(0,0,-21.7,3.75,.5,black,'z',10);cyl(0,0,20.3,2,.5,0xe6ae67,'z',10);
  }
  let m=finish(scene);m.scale.setScalar(.001);m.visible=false;shells.push({m,t:1})
 }
 const blast=tex(256,(ctx,n)=>{
  ctx.translate(128,128);ctx.globalCompositeOperation='lighter';
  for(let i=0;i<18;i++){
   ctx.save();ctx.rotate(2*PI*rng());ctx.scale(.04+rng()*.25,.43+rng()*.57);
   let g=ctx.createRadialGradient(0,0,1,0,0,128);g.addColorStop(0,'#fffbd8');g.addColorStop(.4,'#ffb242a5');g.addColorStop(.8,'#ff560436');g.addColorStop(1,'#ff4b0000');ctx.fillStyle=g;ctx.fillRect(-128,-128,256,128);ctx.restore()
  }
 });
 const sparks=tex(256,(u,n)=>{
  u.translate(128,128);
  for(let i=0;i<26;i++){
   u.rotate(rng()*PI);const y=24+rng()*86;
   let gr=u.createLinearGradient(0,y,0,y+16);gr.addColorStop(0,'#ff831200');gr.addColorStop(1,'#ffe49b');u.fillStyle=gr;u.fillRect(-1,y,1.2+rng()*1.6,6+rng()*12)
  }
 });
 const mist=tex(128,(u,n)=>{
  for(let i=0;i<32;i++){
   const t=rng()*2*PI,r=32*rng(),x=64+cos(t)*r,y=64+sin(t)*r,s=16+16*rng();
   const gr=u.createRadialGradient(x,y,0,x,y,s);gr.addColorStop(0,'#d5dfef5e');gr.addColorStop(1,'#c8cfde00');u.fillStyle=gr;u.fillRect(x-s,y-s,2*s,2*s)
  }
 });
 function sprite(map,additive=false){
  let p=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending}));rig.add(p);p.visible=false;return p
 }
 const flare=sprite(blast,true),cloud=sprite(mist),halo=sprite(glow([[0,'#ff9832a2'],[1,'#ff430000']]),true),particles=sprite(sparks,true);
 // A short-lived gas plume survives a subsequent shot, without transient allocations.
 const trails=Array.from({length:3},()=>({p:sprite(mist),age:1}));let plume=0;
 let recoil=0,velocity=0,heat=0,drift=0,rise=0,land=0,cover=0,gripT=0;
 let id=0,models=[],model,flashT=10,shell=0,step=0,phase=0,swX=0,swY=0,firePower=1,rollKick=0;
 function setWeapon(i){
  if(model)model.g.visible=false;
  id=i; model=models[i]||(models[i]=build(i));model.g.visible=true;rig.visible=true;
  for(const e of trails)e.p.visible=false;
  recoil=velocity=heat=drift=rise=land=cover=gripT=0;
  flashT=10;flare.visible=halo.visible=cloud.visible=particles.visible=false;
  for(const s of shells)s.m.visible=false
 }
 setWeapon(0);
 function eject(){
  const pump=id===3,s=shells[pump?4:shell=(shell+1)%4];s.t=0;s.vx=(pump?-1:1)*(.87+rng()*.68);s.vy=.47+rng()*.8;s.vz=.09+rng()*.41;
  s.m.position.set(pump?-34:33,8,-56);rig.localToWorld(s.m.position);s.m.rotation.set(rng(),rng(),rng());s.m.visible=true;
  s.m.scale.z=id===1?.00057:.001;
 }
 function flash(){
  flashT=0;flare.material.rotation=rng()*PI*2;particles.material.rotation=rng()*PI*2;
  firePower=(id===3?1.58:id===2?1.4:id===1?.77:1)*(.83+rng()*.45);rollKick=rng()-.5;
  velocity+=id===1?55:id===2?53:id===3?49:64;
  heat=Math.min(1,heat+.13*firePower);
  const e=trails[plume=(plume+1)%trails.length];
  e.age=0;e.p.visible=true;e.side=(rng()-.5)*184;e.size=firePower;e.twist=PI*rng();
  if(id!==3)eject()
 }
 const Y=new V(0,1,0),wrist=new V,elbow=new V,inv=new T.Quaternion,eye=new V,ray=new V;
 const clamp=t=>Math.min(Math.max(t,0),1),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const mix=(a,b,t)=>a+(b-a)*t;
 function update(dt,s){
  const {time:t=0,speed:v=0,aim:q=0,kick:k=0,reload:r=0,swap:sw=0,slide:sl=0,run:sprint=0}=s;
  lighting(s.dusk??(typeof prefs!=='undefined'&&!!prefs.dusk),s.region||0,s.operator??0);
  // Closed-form damped oscillator gives consistent recoil at 30, 60 and 90 Hz.
  const freq=id===1?52:id===3?28:id===2?34:44,decay=freq*.69;
  const u=sin(freq*dt)/freq,c=cos(freq*dt),fade=Math.exp(-decay*dt);
  const next=fade*((c+decay*u)*recoil+u*velocity);
  velocity=fade*(velocity*(c-decay*u)-recoil*(freq*freq+decay*decay)*u);
  recoil=next;heat*=Math.exp(-dt*1.15);
  drift+=((s.strafe||0)-drift)*(1-Math.exp(-dt*9));
  rise+=(Math.max(-1,Math.min(1,(s.vertical||0)*.19))-rise)*(1-Math.exp(-dt*12));
  land+=(Math.max(0,-(s.landing||0)*14)-land)*(1-Math.exp(-dt*32));
  const pump=id===3;
  // Pull the stock toward the shoulder when the muzzle meets cover. Sight
  // alignment always wins over the low-ready animation.
  const move=s.stabilize?.33:1;
  const wall=clamp(s.obstruction||0)*smooth((flashT-.13)/.12);
  cover+=(wall-cover)*(1-Math.exp(-(wall>cover?17:flashT<.15?36:10)*dt));
  const proximity=smooth(cover)*(1-smooth(q*1.6))*(1-sw)*(1-smooth(r*6)+smooth((r-.84)*6.25));
  const oscillation=sin(t*.87+drift)*.24+cos(t*.56+swY)*.13;
  if(climate===2){
   key.position.x=-5+oscillation;key.intensity=(lastLight?3.5:3.1)+oscillation;
   bounce.intensity=.66-.28*oscillation;
  }
  if(pump&&flashT<.25&&flashT+dt>=.25)eject();
  const cycle=pump?smooth((flashT-.13)/.138)-smooth((flashT-.312)/.155):0;
  const aim=clamp(q)*(1-sw)*(1-smooth(r*8)),hip=1-aim,run=sprint*hip*(1-proximity*.78);
  phase=Number.isFinite(s.bob)?s.bob:phase+dt*(7+v*3.7+run*3.9);
  step+=((s.ground===false?0:v)*(1-sl)-step)*(1-Math.exp(-dt*14));swX+=((s.swayX||0)-swX)*(1-Math.exp(-dt*12));swY+=((s.swayY||0)-swY)*(1-Math.exp(-dt*12));
  const dash=(s.sprint||0)*hip*(1-proximity);
  // The forearm trails the heel contact and damps the secondary bounce.
  const side=.87*sin(phase-.26)+.13*sin(phase*3-.47);
  const up=.87*cos(phase*2-1.04)+.13*cos(phase*4-.36),bob=step*(.72+run*.43+dash*.19)*move;
  const reach=smooth(r/.21)-smooth((r-.80)/.19);
  const cycles=pump?Math.max(1,Math.min(7,7-(s.rounds??4))):1;
  const feed=clamp((r-.17)/.63)*cycles,feedT=feed%1;
  const remove=pump?reach*(1-smooth(feedT/.46)+smooth((feedT-.72)/.28)):smooth((r-.23)/.14)-smooth((r-.50)/.19);
  const seat=pump?Math.max(0,1-Math.abs(feedT-.565)*9):Math.max(0,1-Math.abs(.69-r)*30);
  const handArc=sin(PI*reach),pull=smooth((r-.775)/.049)-smooth((r-.824)/.033),roll=sin((r-.24)*PI*2)*remove;
  const rack=pump?0:(s.empty||id===2?1:0)*(smooth((r-.693)/.067)-smooth((r-.826)/.065));
  const stroke=clamp(flashT/(id===1?.06:.093)),boltCycle=sin(stroke*PI)**2;
  gripT+=((reach+proximity*.65)-gripT)*(1-Math.exp(-dt*27));
  trigger.rotation.y=.18*(1-smooth(flashT/.103))-.33*gripT;
  trigger.rotation.x=gripT*.28;
  let kick=(.5*clamp(k)+.92*recoil)*(pump?1.65:id===2?1.46:id===1?.77:1),press=kick*(.33+.67*hip);
  const portrait=clamp((1.38-camera.aspect)*1.06),zoom=clamp((camera.fov-63)/20);
  const px=161-87*portrait-16*drift*move-42*proximity+3*land+12*rack+6*sin(t*1.34)+9*side*bob-10*swX-16*run-23*dash-21*sl+35*reach+13*roll-8*cycle;
  const py=(pump?-160:-177)-24*zoom-(15*rise+34*land)*move+11*proximity-8*rack+3.3*sin(t*2.42)+5*up*bob+10*swY-24*run-15*dash-6*sl+105*reach-4*remove+7*pull-7*cycle;
  const pz=-377-58*portrait+14*rise+14*land+43*proximity+10*rack+(id===2?-49:id===1?26:0)+9*side*bob-83*reach;
  rig.position.set(hip*px+4*press,mix(py,-model.H,aim)+6*press-274*sw+6*seat,mix(pz,id===2?-336:pump?-317:-268,aim)+29*press-18*sw+14*cycle).multiplyScalar(.001);
  rig.rotation.set((.02-.375*proximity-(.055*rise+.085*land)*move+up*bob*.016+swY*.05-.19*run+.005*reach-.035*remove)*hip+.069*press-.32*sw-.036*cycle,(.154+.23*proximity-.073*portrait+.014*drift+.018*side*bob-.045*swX+.22*run+.11*dash+.505*reach)*hip+(.006+.016*rollKick)*press,(-.138+.39*proximity+(-.072*drift+.05*rise)*move-.12*rack+.013*sin(t*1.7)+.042*side*bob+.061*swX+.28*sl+.19*run+.116*dash-.455*reach+.046*roll)*hip+(.028+.056*rollKick)*press-.49*sw+.083*cycle,'YXZ');
  rig.visible=model.g.visible=!(id===2&&aim>=.93);
  inv.copy(rig.quaternion).invert();
  if(!pump){
   model.bolt.position.z=boltCycle*49+pull*rack*49;
   // The removed magazine moves through a side arc into a retained pouch.
   // The support palm switches to the fresh magazine at the bottom of the arc.
   const old=smooth((r-.23)/.18),fresh=1-smooth((r-.44)/.25);
   const graspNew=r>.425;
   model.mag.visible=!graspNew;model.spare.visible=graspNew;
   const carried=graspNew?model.spare:model.mag;
   const travel=graspNew?fresh:old;
   const sweep=sin(travel*PI)*(graspNew?1:-1);
   carried.position.set(-58*travel+12*sweep,-56-146*travel+4*seat,-53-18*travel-32*sweep);
   carried.rotation.set(.05+.12*travel,-.12*sweep,-.35*travel);
   carried.updateMatrix();
   // An empty magazine falls away after release. The hand rotates in and
   // receives the fresh one from below. Retain partially loaded magazines.
   if(s.empty&&r>.345&&r<.625){
    const age=(r-.345)/.28,enter=smooth((r-.425)/.088);
    const drop=age*age;
    model.mag.visible=age<.83;
    if(graspNew){
     model.spare.visible=enter>.02;
     model.spare.position.y-=117*(1-enter);
     model.spare.position.z-=51*(1-enter);
    }
    const spent=model.mag;
    spent.position.set(-51+143*age,-159-176*age-397*drop,-40-14*age);
    spent.rotation.set(.14-1.92*age,.1+1.87*age,-.25-.86*age)
   }
   // The aperture is real. Track the actual camera ray through the reflex lens.
   eye.copy(rig.position).multiplyScalar(-1000).applyQuaternion(inv);
   ray.set(0,0,-1).applyQuaternion(inv);
   const plane=model.dot.position.z;
   eye.addScaledVector(ray,(plane-eye.z)/ray.z);
   const edge=id===0?Math.max(Math.abs(eye.x)/30,Math.abs(eye.y-model.H)/26):Math.hypot(eye.x,eye.y-model.H)/(id===2?23:29);
   model.dot.visible=aim>.66&&edge<1;
   model.dot.material.opacity=1-smooth((edge-.72)/.28);
   model.dot.position.set(model.dot.visible?eye.x:0,model.dot.visible?eye.y:model.H,plane);
   model.lens.material.opacity=id===2?.97:.66-.47*aim;
   model.lens.material.color.setHex(id===2?(climate===2?0x466aa3:0x374957):climate===2?0xaee7ff:climate===3?0xc5fdae:id===1?0x86d4c7:0xc4daef);
   model.lens.material.color.multiplyScalar(.94+Math.sin(t*.83)*.06+swX*.1);
   glass.offset.x=.015*swX+.022*drift+.015*sin(t*1.12)*hip;
   glass.offset.y=-.012*swY+.018*rise;
   model.dot.scale.setScalar(14+2*press);
   // Anchor the fingers to the magazine rather than keyframing through it.
   glove.position.set(id===1?8:4,-39,id===1?14:0).applyMatrix4(carried.matrix);
   glove.position.x=glove.position.x*reach-45*handArc;
   glove.position.y=glove.position.y*reach-25*handArc;
   glove.position.z=mix(model.grip,glove.position.z,reach);
   const fetch=s.empty?smooth((r-.345)/.08)-smooth((r-.425)/.088):0;
   glove.position.y-=43*fetch;
   glove.position.z-=21*fetch;
   glove.rotation.set((1.44+.12*travel)*reach*(1-rack),-.16*handArc-.12*sweep*reach,(.05-.35*travel)*reach+.1*rack);
   // The hand leaves the seated magazine, draws the charging lever and releases it.
   glove.position.x=mix(glove.position.x,-17,rack)-18*sin(rack*PI);
   glove.position.y=mix(glove.position.y,1,rack);
   glove.position.z=mix(glove.position.z,15+model.bolt.position.z,rack);
  }else{
   model.bolt.position.z=cycle*72;
   const insert=smooth((feedT-.46)/.16)-smooth((feedT-.68)/.3);
   model.mag.visible=feed>0&&feed<cycles&&feedT<.64;
   model.mag.position.set(-64*remove,-55-111*remove+20*insert,-54-66*insert+30*remove);
   model.mag.rotation.set(-.26*remove,0,-.35*remove);
   glove.rotation.set(.06*reach,-.12*reach,.33*reach-.12*remove);
   glove.position.set(4*reach-64*remove-30*handArc,-11-26*reach-111*remove+9*seat-33*handArc,mix(model.grip+cycle*72,-53,reach)+30*remove-32*insert*reach)
  }
  glove.updateMatrix();
  wrist.set(-89,-69,83).applyMatrix4(glove.matrix);
  // The cuffs stay attached at both ends under extreme cant. Elbow targets
  // are camera-relative so they never float into view when the gun rotates.
  elbow.set(-202+14*drift,-344,130).applyQuaternion(inv);
  sleeve.position.copy(wrist);sleeve.scale.y=elbow.length()/285;sleeve.quaternion.setFromUnitVectors(Y,elbow.normalize());
  upper.position.set(80,-126,217);
  elbow.set(202,-225,255).applyQuaternion(inv);
  upper.scale.y=elbow.length()/300;upper.quaternion.setFromUnitVectors(Y,elbow.normalize());
  // Diffused hot gas with a separate fade, thermal buildup under sustained bursts.
  for(const e of trails)if(e.p.visible){
    const a=e.age+=dt,life=.22+heat*.16,progress=a/life,sp=e.p;
    if(progress>=1){sp.visible=false;continue}
    sp.position.set(e.side*a,22+a*(140+heat*130),-model.M-56-a*555);
    sp.material.rotation=e.twist+a*1.7;
    sp.material.opacity=(.118+heat*.074)*(1-progress)**2*(1-aim*.72);
    sp.scale.set((1+progress*2.5)*97*e.size,(1+progress*2)*83*e.size,1)
  }
  flashT+=flashT===0?Math.min(.021,dt):dt;
  flare.visible=halo.visible=flashT<.085;cloud.visible=flashT<.38;particles.visible=flashT<.104;
  if(flare.visible){
   flare.position.set(0,pump?7:0,-model.M-65);halo.position.copy(flare.position);
   let sz=firePower*(1-.41*aim);flare.scale.setScalar(327*sz);halo.scale.setScalar(502*sz);
   flare.material.opacity=halo.material.opacity=clamp(1.4-flashT*16)
  }
  if(particles.visible){
   particles.position.set(0,0,-model.M-80-1700*flashT);
   particles.scale.setScalar((248+4380*flashT)*firePower);
   particles.material.opacity=.83*(1-clamp(flashT*10))
  }
  const strobe=clamp(1-flashT*18);
  rim.intensity=(climate===2?3.2-oscillation:lastLight?1.45:1.74)+strobe*(lastLight?3.8:2.3);
  hard.emissive.setRGB(.061*strobe,.014*strobe,.002*strobe);
  if(cloud.visible){cloud.position.set(-flashT*100,flashT*230,-model.M-72-495*flashT);cloud.scale.setScalar(133+677*flashT);cloud.material.opacity=.24*(1-flashT/.38);cloud.material.rotation=flashT*2.5}
  for(let h of shells)if(h.m.visible){
   h.t+=dt;h.m.visible=h.t<.45;
   h.m.position.x+=h.vx*dt;h.m.position.y+=h.vy*dt-4.905*dt*dt;h.m.position.z+=h.vz*dt;
   h.vy-=9.81*dt;
   h.m.rotation.x+=dt*(14+4*h.vx);h.m.rotation.z+=dt*27*h.vx;h.m.rotation.y+=dt*13;
  }
 }
 update(0,{});
 return {update,setWeapon,flash,previewModel(){return model.g}}
}
