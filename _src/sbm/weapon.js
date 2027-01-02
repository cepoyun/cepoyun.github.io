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
  drab.color.setHex([0xd0d2c6,0xffdcaf,0x859fb9,0x9ab78a,0xf0f9ff,0xd7bc9c,0x85a28d,0xe7ca9d][area]||0xffffff);
  const jacket=[0xbbc794,0xffdcaf,0x666e80,0x9ebe84,0xd3b591,0xffddad,0x72829e,0x899a84,0xe1efff][profile]||0xbec398;
  drab.color.lerp(dye.setHex(jacket),.79);
  if(profile===8)drab.color.multiplyScalar(2.65);
  // The glove dye follows the operator, independently of the ambient tint.
  fabric.color.multiply(dye.setHex([0xf3ecd2,0xfed5ae,0x99acbb,0xc7d3ac,0xf3c398,0xffe7c8,0xa8c2e1,0xc5cea4,0xe5f6ff][profile]||0xf3ecd2));
  rim.position.set(4,3,-6);
  fabric.color.multiplyScalar(1.17);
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
  }else if(area===6){
   key.position.set(-4,7,1);key.color.setHex(dusk?0xffc883:0xe1f3ff);
   ambient.color.setHex(dusk?0x9faed4:0xd1e3ec);ambient.groundColor.setHex(0x83967a);
   rim.color.setHex(dusk?0xffbf89:0xadc9ec);bounce.color.setHex(0xb3cca2)
  }else if(area===7){
   key.position.set(-6,dusk?2:4,-1);key.color.setHex(dusk?0xff944f:0xffebbf);
   ambient.groundColor.setHex(dusk?0xe69b75:0xe1c696);rim.color.setHex(0xa7ccff);
   bounce.color.setHex(dusk?0xffab81:0xffdaad);bounce.intensity=dusk?.56:.97
  }
  skyTint.copy(ambient.color);groundTint.copy(ambient.groundColor);
  benchKey.copy(key.position)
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
  for(let i=0;i<a.length;i+=4){let q=212+rng()*42; a[i]=a[i+1]=a[i+2]=q; a[i+3]=255}
  u.putImageData(data,0,0);
  // Directional machining marks, worn anodising, edge gouges.
  // Hairline satin milling follows the length of a panel. Profile variation
  // in this one mipmapped sample also drives the polish mask on exposed edges.
  for(let i=0;i<420;i++){
   let y=rng()*n;
   u.fillStyle=i%4?'#0c151e18':'#f5ffff54';u.fillRect(n*rng()*.6,y,n*rng(),rng()*.97)
  }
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
  // Blue is a packed abrasion mask. A dark incised line and its raised
  // lip run together and appear only where the coating has rubbed away.
  for(let i=0;i<165;i++){
   u.save();u.translate(rng()*n,rng()*n);u.rotate((rng()-.5)*(i%3?.27:2.8));
   const length=4+rng()**2*84;
   for(let j=0;j<3;j++){
    const x=length*rng()*.3,y=j*3*rng(),w=length*rng();
    u.fillStyle='#10121c99';u.fillRect(x,y,w,.8);
    u.fillStyle='#5d71ffdc';u.fillRect(x,y+.8,w,1.05)
   }
   u.restore()
  }
  // The surface is opaque. Store broad oil streaks in the otherwise
  // unused alpha channel so they follow machining grain through the mips.
  u.globalCompositeOperation='destination-out';
  for(let i=0;i<96;i++){
   u.save();u.translate(rng()*n,rng()*n);u.scale(1,.16+rng()*.55);
   const r=10+65*rng(),g=u.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,'#0008');g.addColorStop(1,'#0000');
   u.fillStyle=g;u.fillRect(-r,-r,r*2,r*2);u.restore()
  }
 });
 const cloth=tex(512,(u,n)=>{
  // Alternating over/under yarns, raised reinforcement thread, and lint.
  // Fill the tile in one upload rather than thousands of canvas draw calls.
  const tile=u.createImageData(n,n),px=tile.data;
  const arc=[-31,13,23,1],grid=[-28,23,12,-21];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=4*(y*n+x),across=((x^y)&4)!==0,
    yarn=arc[(across?x:y)&3],warp=(x&31)<4?grid[x&3]:0,weft=(y&31)<4?grid[y&3]:0,
    light=198+yarn+warp+weft+((across?y:x)&3)*4+rng()*29;
   px[k]=light;px[k+1]=light-3;px[k+2]=light-6;px[k+3]=255
  }
  u.putImageData(tile,0,0);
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
 // Face-space edge distance survives batching. One grain lookup drives
 // local edge wear, roughness, and the sheen of a broad sky/ground reflection.
 // No cube map, additional material groups, or extra texture passes.
 const skyTint=new T.Color(0xdae9ff),groundTint=new T.Color(0xc8a082),dye=new T.Color;
 const skyAxis=new V(0,1,0),sunView=new V(),benchKey=new V(),east=new V(1,0,0);
 // Two differently polished surfaces share the same lighting. A low-frequency
 // lobe follows the sky, while thin bevels pick up the sun and horizon.
 const glint=new V();
 // Transform the arena's light to the separate camera-space view model.
 // Turning under the sun moves reflections without a dynamic cube map.
 function aimLight(s){
  if(s.sun&&s.view){
   inv.copy(s.view).invert();
   sunView.copy(s.sun).applyQuaternion(inv);
   skyAxis.set(0,1,0).applyQuaternion(inv);east.set(1,0,0).applyQuaternion(inv);
   if(climate!==2)key.position.copy(sunView);
  }else{
   skyAxis.set(0,1,0);east.set(1,0,0);key.position.copy(benchKey);sunView.copy(benchKey).normalize()
  }
  ambient.position.copy(skyAxis);glint.copy(sunView).normalize()
 }
 hard.onBeforeCompile=program=>{
  program.uniforms.skyTint={value:skyTint};program.uniforms.groundTint={value:groundTint};
  program.uniforms.skyAxis={value:skyAxis};
  program.uniforms.lobe={value:glint};
  program.vertexShader='attribute vec4 faceSpan; varying vec4 vEdges;\n'+program.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n vEdges=faceSpan*(1./64.);');
  program.fragmentShader='varying vec4 vEdges; uniform vec3 skyTint, groundTint, skyAxis, lobe;\n'+program.fragmentShader
   .replace('#include <lights_phong_fragment>',`
    #include <lights_phong_fragment>
    // Negative half-widths tag rubber and matte controls without a
    // material switch, additional attributes or normal map reads.
    vec2 mm=abs(vEdges.zw)-abs(vEdges.xy);
    float polymer=1.-step(0.,vEdges.z);
    float dist=min(mm.x,mm.y);
    float grain=smoothstep(.43,.95,sampledDiffuseColor.r);
    float oil=1.-sampledDiffuseColor.a;
    diffuseColor.a=opacity;
    float nick=smoothstep(.035,.7,sampledDiffuseColor.b-sampledDiffuseColor.r);
    float worn=(1.-smoothstep(.015,.95,dist))*(.085+.915*grain*grain);
    float alloy=smoothstep(.009,.12,dot(vColor.rgb,vec3(.29,.56,.15)));
    float brass=smoothstep(.18,.58,vColor.r-vColor.b)*smoothstep(.048,.24,vColor.g);
    float metal=1.-.86*polymer;
    float lacquer=1.-step(0.,vEdges.w);
    worn+=nick*(.33+.66*worn);
    worn*=metal*(1.-lacquer);
    float polish=metal*(.18+.44*alloy+.24*grain+.88*worn+.63*oil+.30*brass);
    polish=mix(polish,.13+.12*grain, lacquer);
    material.specularShininess=shininess*(.48+polish*1.68);
    material.specularStrength*=polish;
    material.specularColor*=mix(vec3(.95,1.,1.06),vec3(1.78,1.29,.67),brass);
    material.diffuseColor.b*=1.-.85*nick;
    material.diffuseColor*=1.-.44*oil;
    material.diffuseColor+=worn*mix(vec3(.10,.104,.108),vec3(.13,.081,.04),brass);
   `)
   .replace('#include <opaque_fragment>',`
    vec3 eyeDir=normalize(vViewPosition);
    float rim=1.-max(0.,dot(eyeDir,normal));
    vec3 refl=reflect(-eyeDir,normal);
    float horizon=dot(refl,skyAxis);
    float toSun=dot(refl,lobe);
    float glancing=rim*rim;
    float overhead=smoothstep(-.08,.12,horizon);
    vec3 env=mix(groundTint*.43,skyTint,overhead);
    // A thin, cool reflection along the sky line and a wider warm band
    // facing the key. The eye and the key move in different spaces.
    float strip=1.-smoothstep(.013,.155,abs(horizon-.20+.12*toSun));
    float bank=1.-smoothstep(.02,.119,abs(toSun-.54));
    float keyBloom=smoothstep(.75,1.,toSun);
    vec3 coating=mix(vec3(.94,1.,1.06),vec3(1.45,.99,.49),brass);
    outgoingLight*=.87+.16*grain+.16*overhead-.13*oil;
    outgoingLight+=env*coating*polish*((.006+.138*glancing)+.064*strip+.042*bank);
    outgoingLight+=coating*vec3(1.,.82,.60)*polish*keyBloom*(.048+.16*glancing);
    #include <opaque_fragment>
   `)
 };
 const fabric=new T.MeshPhongMaterial({map:cloth,vertexColors:true,shininess:12,specular:0x0d0d0d});
 const pattern=tex(512,(u,n)=>{
  u.drawImage(cloth.image,0,0,n,n);
  // Overlapping camo lobes wrap over tile seams on the curved sleeve.
  for(let i=0;i<235;i++){
   const x=rng()*n,y=rng()*n,scale=i<65?44:i<160?20:9;
   u.fillStyle=['#211c1586','#46463497','#d4c6a078','#1b241977'][i%4];
   for(let j=0;j<6;j++){
    const a=j*1.047,s=.3+rng()*.68,r=scale*(.24+rng()*.55);
    const cx=x+cos(a)*scale*s,cy=y+sin(a)*scale*s*.62;
    for(let ix=-1;ix<=1;ix++)for(let iy=-1;iy<=1;iy++){
     const tx=cx+n*ix,ty=cy+n*iy;
     if(tx<-r||ty<-r||tx>n+r||ty>n+r)continue;
     u.beginPath();u.ellipse(tx,ty,r,r*.62,a*.3,0,2*PI);u.fill()
    }
   }
  }
  u.globalAlpha=.23;u.globalCompositeOperation='multiply';u.drawImage(cloth.image,0,0)
 });
 const drab=fabric.clone();drab.map=pattern;
 // Directional fibre sheen near grazing angles. Reuse the weave lookup.
 fabric.onBeforeCompile=drab.onBeforeCompile=program=>{
  program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>',`
   float fuzz=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   outgoingLight+=diffuseColor.rgb*fuzz*fuzz*(.12+.39*sampledDiffuseColor.r);
   #include <opaque_fragment>
  `)
 };
 let walnut;
 function wood(){
  if(walnut)return walnut;
  const grain=tex(512,(u,n)=>{
   const im=u.createImageData(n,n),p=im.data;
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const k=(i*n+j)*4,x=j/n*2*PI,y=i/n*2*PI,
    curl=.13*sin(2*x+3*y)+.19*cos(y*4-x),
    w=y*11+curl*10+.24*sin(y*19+x),
    pore=Math.pow(Math.abs(cos(y*104+23*curl+x*2)),10),
    a=.49+.23*sin(w)+.11*sin(w*3+cos(x*5-y*2))+.12*cos(y*3+2*x)-.17*pore+rng()*.15;
    p[k]=113+108*a;p[k+1]=56+96*a;p[k+2]=28+51*a;p[k+3]=255
   }
   u.putImageData(im,0,0);
  });
  walnut=new T.MeshPhongMaterial({map:grain,vertexColors:true,specular:0x392316,shininess:31});
  walnut.onBeforeCompile=program=>{
   program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>', `
    float edge=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
    outgoingLight*=vec3(.72,.67,.68);
    outgoingLight+=vec3(.14,.095,.067)*edge*edge*(.48+sampledDiffuseColor.r);
    #include <opaque_fragment>
   `)
  };
  return walnut
 }
 const stamp=tex(1024,(u,w)=>{
  // Sixteen rows share the same 1k atlas and one blended draw.
  u.save();u.scale(1,.5);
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
  const etch=(i,name,ink='#dfdcd2')=>{
   const y=128*i;
   u.font='bold 98px monospace';u.textAlign='center';
   u.fillStyle='#090b0c';u.fillText(name,514,y+103,967);
   u.fillStyle=ink;u.fillText(name,512,y+99,967)
  };
  etch(8,'R  ◂  0  ▸  L');
  etch(9,'OA  /  RFX–1','#e8c382');
  etch(10,'1×  •  24  RD','#9fe2c6');
  etch(11,'4×32  •  A4','#e7d49d');
  etch(12,'12   ✦   GA','#f6d494');
  etch(13,'1   3   5   7');
  for(let j=0;j<39;j++){
   const x=j*26+16;
   u.fillStyle=j===19?'#ffa150':'#dae3d9';
   u.fillRect(x,1797,j===19?12:7,j===19?108:j%5?44:79)
  }
  // Local contact shadows below brackets are part of the print pass.
  const ao=u.createLinearGradient(0,1920,0,2048);
  ao.addColorStop(0,'#040708df');ao.addColorStop(.26,'#05060675');ao.addColorStop(1,'#07070800');
  u.fillStyle=ao;u.fillRect(0,1921,w,125);
  u.restore();u.globalCompositeOperation='destination-out';
  for(let i=0;i<2000;i++){
   u.fillStyle='#0008';u.fillRect(rng()*w,rng()*w,rng()*6,1+rng()*3)
  }
 });
 const labels=new T.MeshBasicMaterial({map:stamp,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 let cache=new Map(), parts=[],spans=[];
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
 const sphere=primitive('sphere',()=>new T.SphereGeometry(1,9,5));
 const a=new V,b=new V,rot=new T.Matrix4,col=new T.Color,angles=new T.Euler;
 // Bake fixed parts into a single indexed mesh per moving assembly.
 function shape(g,x,y,z,w,h,d,c,rx,ry,rz,r=0,row=-1){
  rot.makeRotationFromEuler(angles.set(rx||0,ry||0,rz||0));
  let A=g.attributes,count=A.position.count,tint=.98+rng()*.04;
  col.set(c).multiplyScalar(tint);
  if(!parts.length)parts.push([],[],[],[],[]);
  const [pos,nor,clr,uv,ix]=parts,offset=pos.length/3;
  const su=rng(),sv=rng();
  const surface=c===black||c===rubber||c===0x302d27||c===0x962217?-1:1;
  for(let j=0;j<count;j++){
   a.fromBufferAttribute(A.position,j); b.fromBufferAttribute(A.normal,j);
   let edge=0;
   if(r){
    r=Math.min(r,w*.46,h*.46,d*.46);
    b.set(Math.abs(a.x)>.45?Math.sign(a.x):0,Math.abs(a.y)>.45?Math.sign(a.y):0,Math.abs(a.z)>.45?Math.sign(a.z):0);
    // Baked edge polish, interrupted by darker chips.
    const burnish=r<.9?.0008:.0016;
    edge=burnish+rng()**8*.009;
    b.x+=Math.sign(a.x)*.052;b.y+=Math.sign(a.y)*.052;b.z+=Math.sign(a.z)*.052;
    b.normalize();
    a.set(Math.sign(a.x)*(w/2-r),Math.sign(a.y)*(h/2-r),Math.sign(a.z)*(d/2-r)).addScaledVector(b,r);
   }else{
    a.set(a.x*w,a.y*h,a.z*d);b.set(b.x/w,b.y/h,b.z/d).normalize();
   }
   if((r||g===cube)&&Math.min(w+h,w+d,h+d)>7){
    const ax=Math.abs(b.x)>.95,ay=Math.abs(b.y)>.95;
    spans.push(ax?a.z:a.x,ay?a.z:a.y,((ax?d:w)*.5-r)*surface,(ay?d:h)*.5-r);
   }else spans.push(0,0,8*surface,8);
   if(row===-2)uv.push((a.z+.25*a.x)*.003+su,(a.y+.45*a.x)*.004+sv);
   else if(row<0){
    if(g===cube||r){
     const xFace=Math.abs(b.x)>.95,top=Math.abs(b.y)>.95;
     uv.push((xFace||top?a.z:a.x)*.0047+su,(top?a.x:a.y)*.0047+sv)
    }else uv.push((a.x+a.z*.81)*.004+su,(a.y+a.z*.55)*.004+sv)
   }
   else uv.push(.003+A.uv.getX(j)*.994,1-(row+.985-.97*A.uv.getY(j))*.0625);
   a.applyMatrix4(rot);b.applyMatrix4(rot);
   // Fade cavities under the upper rail and the heel of the optic mount.
   const shadow=(y+a.y<31&&y+a.y>12&&Math.abs(a.x+x)<26&&a.z+z<117)?(.87+.005*Math.abs(a.x+x)):1;
   const seat=a.y+y<61&&Math.abs(x+a.x)<34&&z+a.z>-56&&z+a.z<77;
   let shade=(.83+.17*b.y)*shadow*(seat&&a.y+y>17?.77:1);
   pos.push(a.x+x,a.y+y,a.z+z);nor.push(b.x,b.y,b.z);
   clr.push(col.r*shade+edge,col.g*shade+edge,col.b*shade+edge);
  }
  for(let j=0;j<g.index.count;j++)ix.push(offset+g.index.getX(j));
 }
 // Contact shading is baked once per rigid assembly, never per frame.
 // Eight-mm cells cover the weapon and leave a margin for the lookups.
 const field=new Uint8Array(32*64*128);
 function cell(x,y,z){
  if(x< -128||x>=128||y< -256||y>=256||z< -640||z>=384)return -1;
  return ((x+128)>>3)+(((y+256)>>3)<<5)+(((z+640)>>3)<<11)
 }
 function cavity(p,n,c){
  field.fill(0);
  for(let j=0;j<p.length;j+=3)field[cell(p[j],p[j+1],p[j+2])]=1;
  for(let j=0;j<p.length;j+=3){
   const x=p[j],y=p[j+1],z=p[j+2],nx=n[j],ny=n[j+1],nz=n[j+2];
   const q=cell(x+nx*12,y+ny*12,z+nz*12);
   if(q<0)continue;
   const near=field[q]*2+((q&31)<31?field[q+1]:0)+((q&31)?field[q-1]:0)
     +((q&2016)<2016?field[q+32]:0)+((q&2016)?field[q-32]:0)
     +(field[q+2048]||0)+(field[q-2048]||0);
   const far=field[cell(x+nx*26,y+ny*26,z+nz*26)]||0;
   const occlusion=1-.044*near-.076*far;
   c[j]*=occlusion;c[j+1]*=occlusion;c[j+2]*=occlusion
  }
 }
 function finish(parent,m=hard){
  const g=new T.BufferGeometry,[p,n,c,uv]=parts;
  if(p.length>2400&&m!==drab)cavity(p,n,c);
  // Keep positions and UVs full precision. Normalized shorts preserve
  // dark paint gradients and 1/64-mm fixed-point spans suffice for wear.
  const normal=new Int16Array(n.length),color=new Uint16Array(c.length);
  for(let i=0;i<n.length;i++){
   normal[i]=Math.max(-32767,Math.min(32767,n[i]*32767));
   color[i]=Math.min(65535,c[i]*65535)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
  g.setAttribute('color',new T.BufferAttribute(color,3,true));
  if(m===hard){
   const edge=new Int16Array(spans.length);
   for(let i=0;i<edge.length;i++)edge[i]=spans[i]*64;
   g.setAttribute('faceSpan',new T.BufferAttribute(edge,4))
  }
  g.setIndex(parts[4]);parts=[];spans=[];
  let mesh=new T.Mesh(g,m);mesh.renderOrder=m===labels?2:0;parent.add(mesh);return mesh;
 }
 function box(x,y,z,w,h,d,c,r=0,rx=0,ry=0,rz=0){
  if(r<=1 && Math.min(w,h,d)<6)r=0;
  shape(r?bevel:cube,x,y,z,w,h,d,c,rx,ry,rz,r)
 }
 function timber(x,y,z,w,h,d,c,r,rx=0){shape(bevel,x,y,z,w,h,d,c,rx,0,0,r,-2)}
 // Formed metal / polymer sections. Duplicate the end loops so the cap
 // stays flat while the radiused shoulders take a continuous highlight.
 const sections=[
  [[-.36,-.5],[.36,-.5],[.5,-.32],[.5,.22],[.32,.5],[-.32,.5],[-.5,.22],[-.5,-.32]],
  [[-.36,-.5],[.36,-.5],[.48,-.36],[.5,.04],[.46,.25],[.34,.4],[.17,.48],[0,.5],[-.17,.48],[-.34,.4],[-.46,.25],[-.5,.04],[-.48,-.36]],
  [[-.21,-.5],[.21,-.5],[.46,-.21],[.5,.33],[.42,.5],[-.42,.5],[-.5,.33],[-.46,-.21]]
 ];
 function formed(x,y,z,w,h,d,c,kind=0,rx=0,ry=0,rz=0){
  const g=primitive('formed'+kind,()=>{
   const out=new T.BufferGeometry(),p=[],ix=[],row=sections[kind],n=row.length;
   for(const [z,r] of [[-.5,.94],[-.46,1],[.46,1],[.5,.94],[-.5,.94],[.5,.94]])
    for(const [x,y] of row)p.push(x*r,y*r,z);
   for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    const a=n*j+i,b=n*j+(i+1)%n;
    ix.push(a,b,b+n,a,b+n,a+n)
   }
   for(let i=1;i<n-1;i++)ix.push(4*n,4*n+i+1,4*n+i,5*n,5*n+i,5*n+i+1);
   out.setAttribute('position',new T.Float32BufferAttribute(p,3));out.setIndex(ix);
   out.computeVertexNormals();return out
  });
  shape(g,x,y,z,w,h,d,c,rx,ry,rz)
 }
 function oval(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){shape(sphere,x,y,z,w,h,d,c,rx,ry,rz)}
 // These parts use projected UVs. Share the side seam and triangulate
 // each flat end from the rim, avoiding duplicate hubs on every pin.
 function turned(n,f){
  return primitive('t'+n+'_'+f,()=>{
   const g=new T.BufferGeometry(),p=[],v=[],ix=[];
   for(let j=0;j<4;j++){
    const r=j%2?f:1,y=j%2?-.5:.5;
    for(let i=0;i<n;i++){
     const x=sin(i*2*PI/n),z=cos(i*2*PI/n);
     p.push(x*r,y,z*r);
     if(j<2)v.push(x,f-1,z);else v.push(0,2*y,0)
    }
   }
   for(let i=0;i<n;i++){
    const k=(i+1)%n;
    ix.push(i,i+n,k,k,i+n,k+n);
    if(i&&k)ix.push(n*2,n*2+i,n*2+k,n*3,n*3+k,n*3+i)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(v,3));g.setIndex(ix);
   return g
  })
 }
 function cyl(x,y,z,r,h,c,axis='z',n=16,r2=r,tilt=0){
  const g=turned(n,r2/r);
  shape(g,x,y,z,r,h,r,c,axis==='z'?PI/2:tilt,0,axis==='x'?-PI/2:0);
 }
 function bar(X,Y,Z,x,y,z,r,R,c){
  let v=new V(x-X,y-Y,z-Z),h=v.length(),q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()),u=new T.Euler().setFromQuaternion(q),f=r/R;
  const facets=Math.max(r,R)<4?6:Math.max(r,R)<14?8:10;
  shape(turned(facets,f),(X+x)/2,(Y+y)/2,(Z+z)/2,R,h,R,c,u.x,u.y,u.z)
 }
 function decal(x,y,z,w,h,row,ry=0,rx=0,rz=0){shape(primitive('p',()=>new T.PlaneGeometry(1,1)),x,y,z,w,h,1,0xffffff,rx,ry,rz,0,row)}
 const black=0x15191b,dark=0x252a2e,rubber=0x232526,steel=0x51565a,bright=0x818684,orange=0xff6818,gold=0xe5af5f;
 function screw(x,y,z,r=3,axis='x'){
  cyl(x,y,z,r+1,1.7,black,axis,8);cyl(x,y,z,r,2.35,steel,axis,8);
  cyl(x,y,z,r*.53,2.65,0x0b0d0e,axis,6);
 }
 function ring(y,z,r,s,d,c,n=28){
  const key='ring'+[r,s,d,n].join('/'),g=primitive(key,()=>{
   const p=r+s,v=d<=3?[[r,-d/2],[p,-d/2],[p,d/2],[r,d/2],[r,-d/2]]:
    [[r,-d/2],[p-1,-d/2],[p,-d/2+1],[p,d/2-1],[p-1,d/2],[r,d/2],[r,-d/2]];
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
  let base=[0x3e515e,0xab9068,0x556350][id],lower=[0x192931,0x75583a,0x2b3930][id],trim=[orange,0x3f4743,0xc2b57d][id];
  let L=[330,215,408][id],M=L+[93,69,153][id],H=105,B=smg?40:70;
  // Receiver, feed well, trigger guard and shoulder stock.
  formed(0,3,16,56,54,232,base,smg?1:dmr?2:0);
  formed(0,-24,10,54,21,211,dark,2);
  const wellW=smg?42:54,wellD=smg?58:83;
  formed(0,-41,-51,wellW,42,wellD,lower,smg?1:2,.045);
  box(0,-62,-52,wellW+4,10,wellD+4,base,2);
  box(0,-66,-52,wellW-5,4,wellD-7,black);
  box(0,-70,67,38,107,53,rubber,7,-.27);
  for(let k=0;k<6;k++)box(0,-52-k*10,62+k*3,40,4,54,dark,1,-.27);
  box(0,-58,18,12,6,63,steel,2);

  formed(0,3,125,59,56,22,lower,1);
  if(smg){
   for(const s of [-1,1]){
    cyl(s*21,12,166,6,94,dark,'z',10);
    cyl(s*21,12,143,7,13,steel,'z',10);
    box(s*22,11,185,15,21,36,black,3);
   }
   formed(0,3,237,53,64,90,lower,2);
   formed(0,17,228,57,35,100,base,1)
  }else{
   cyl(0,4,182,20,110,dark);
   for(const z of [139,144,155,161])cyl(0,4,z,21,2.1,steel,'z',12);
   formed(0,5,223,53,65,115,lower,dmr?0:2);
   formed(0,14,222,57,38,109,base,1)
  }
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
  if(dmr){
   formed(0,31,224,56,18,108,0x302d27,1);
   for(const s of [-1,1])for(const z of [189,247]){
    box(s*29,16,z,6,39,14,lower,2,.23);
    screw(s*32,6,z,4)
   }
  }else formed(0,32,224,46,8,smg?79:99,dark,1);
  box(0,-26,177,23,9,56,dark,2,.13);
  for(let k=0;k<6;k++)box(-27,-11,185+14*k,3,17,6,black,1,.31);
  screw(-28,-13,267,4);
  for(let s of [-1,1]){
   box(s*28,0,39,3,12,129,lower,1);
   box(s*28,11,49,4,8,146,steel,1);
   box(s*28,16,52,3,3,141,black);
   box(s*28,-19,38,3,2,118,black);
   box(s*(wellW/2),-37,-51,3,25,wellD-16,dark,2);
   for(let k=0;k<(smg?3:5);k++)box(s*(wellW/2+1),-39,-27-(smg?12:0)-12*k,5,23,6,base,1,.11);
   for(let k of [-89,-31,48,101,124])screw(s*29,-9,k,k===48?6:3.2);
   cyl(s*28,-23,82,8,6,steel,'x');
   box(s*32,-22,65,5,9,38,black,2,.2);
   box(s*35,-20,52,4,9,15,steel,1,.2);
   box(s*28,20,115,13,11,15,lower,2);
  }
  // The slider exposes a dark, recessed raceway when the action opens.
  box(-30,7,-36,3,24,116,black,1);
  box(-31,17,-37,2,2,103,steel);box(-31,-3,-37,2,2,103,lower);
  box(29,7,-49,3,19,88,black,2);box(31,16,-50,2,2,84,steel);
  box(31,-4,-49,3,3,87,lower);box(31,5,-4,6,21,7,dark,2);
  box(0,26,-3,40,9,264,dark,2);
  let D=L-99;
  formed(0,0,-99-D/2,54,56,D,lower,dmr?0:smg?1:2);
  box(0,17,-99-D/2,52,11,D,base,3);
  formed(0,-20,-99-D/2,51,13,D,base,2);
  for(let s of [-1,1]){
   for(let k=0;k<Math.floor(D/31);k++){
    let z=-L+17+k*31;
    const angle=smg?.31:dmr?-.14:0;
    box(26*s,1,z,2,15,27,steel,1,angle);box(26.7*s,1,z,2,12,24,black,1,angle);
    box(26.8*s,3,z,2,4,21,0x080b0c,0,angle);
    box(25.7*s,16,z,1.5,4,22,dark);box(23.5*s,-19,z,1.5,5,22,dark);
   }
   for(let z of [-L+5,-105])screw(27*s,-9,z,2.8);
  }
  for(let i=0;i<3;i++)box(0,0,-120-9*i,57,61,8,i===1?trim:dark,2);
  box(0,27,(128-L)/2,30,8,128+L,dark,2);
  for(let i=0;i<Math.floor((128+L)/10);i++){
   let z=121-i*10;
   if(z>B-87&&z<B+21)continue; // hidden below sight saddle
   if(z<-74&&z>-L+34&&(smg||dmr))continue;
   box(0,32,z,36,7,6.5,steel);
   box(0,35,z,34,1.3,5.5,lower)
  }
  if(smg||dmr){
   formed(0,31,-L*.5-22,34,9,L-101,dmr?lower:rubber,1);
   for(let z=-83;z>-L+33;z-=19)box(0,35,z,16,1.4,8,black)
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
    formed(0,61,k,57,35,25,lower,2);ring(H,k,29,7,28,steel,20);
    box(-37,H,k,8,19,26,dark,2);screw(-41,H,k,4)
   }
   ring(H,B-34,25,6,201,dark,22);
   // Flared objective, rubber eye cup and a swept throw lever.
   cyl(0,H,B-175,36,33,lower,'z',24,45);
   ring(H,B-202,33,13,24,dark,22);
   ring(H,B-214,34,9,4,steel,22);
   ring(H,B+82,26,13,8,0x161818,24);
   bar(-20,H+28,B+38,-36,H+47,B+46,8,5,lower);
   cyl(-36,H+47,B+46,9,17,rubber,'z',12);
   screw(-36,H+47,B+54,4,'z');
   for(const s of [-1,1]){
    box(s*19,63,B+10,11,15,29,steel,2);
    box(s*19,62,B+25,7,9,2,black);
   }
   for(let k of [B+49,B-145]){
    ring(H,k,24,13,52,lower,22);ring(H,k+25,24,14,8,black,22);
    for(let i=0;i<24;i++){
     let t=i*PI/12;box(37*sin(t),H+37*cos(t),k,5,3,37,i%3?dark:steel,0,0,0,-t)
    }
   }
   ring(H,B+79,24,13,10,rubber,22);ring(H,B+84,24,2,2,steel,22);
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
   formed(0,54,B-32,59,24,67,lower,2);
   formed(0,63,B-32,48,24,48,base,0);
   ring(H,B-29,30,10,68,dark,24);
   ring(H,B-31,37,6,33,base,24);
   for(let j of [B-57,B-48,B-14,B-5])ring(H,j,39,2,4,steel,20);
   ring(H,B+5,29,10,5,rubber,24);ring(H,B+7,29,1.5,2,bright,24);
   // Protective lugs, status strip and battery cap on the compact optic.
   for(const s of [-1,1]){
    formed(s*40,H+4,B-27,8,42,60,lower,0,0,0,-s*.1);
    box(s*39,H+4,B+5,8,31,5,dark,2);
    screw(s*39,H+11,B+7,2.4,'z');
    box(s*39,H-3,B+8,4,2,1,0x7ad7b0)
   }
   box(0,57,B+19,31,10,6,black,2);
   box(0,H+41,B-13,27,13,16,lower,2);
   for(let j=0;j<12;j++){
    const t=j*PI/6;
    box(14*sin(t),H+50,B-30+14*cos(t),3,7,2,steel,0,0,t)
   }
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
   formed(0,60,B-33,78,28,75,lower,2);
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
   formed(0,H+33,B-31,68,14,53,base,0);
   box(0,H+31,B-6,58,7,4,black,1);
   box(0,H+40,B-31,46,2,41,lower);
   box(0,H+41,B-42,31,1,6,trim);
   box(0,74,B-31,72,5,61,black,1);
   cyl(-48,H+2,B-33,13,11,dark,'x',16);
   cyl(-53,H+2,B-33,10,5,steel,'x');
   screw(-56,H+2,B-33,6.4);
   box(0,60,B+11,29,19,6,lower,2);
   box(0,66,B+14,10,2,2,0xa7e59b);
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
   const rad=dmr?32:35,z=dmr?B+86:B+8;
   for(let i=0;i<32;i++){
    const phi=i*PI/16,a=i%4===0?5:2.5;
    box(sin(phi)*rad,H+cos(phi)*rad,z,1.15,a,1.2,i===0?trim:i%4===0?bright:steel,0,0,0,-phi)
   }
   for(let s of [-1,1])screw(s*20,48,B+17,3.3,'z')
  }
  // Elevation drums, foldable iron backups and serrated rear latch.
  box(0,28,147,42,7,21,lower,2);
  for(const s of [-1,1]){
   box(21*s,28,149,9,10,25,black,2);
   box(21*s,33,149,7,1.8,21,steel);
   box(24*s,12,126,8,17,18,dark,2);
   for(let i=0;i<4;i++)box(21*s,34,142+i*4,6,.9,2,dark);
   box(12*s,34,102,3,3,47,lower);
   cyl(s*21,35,157,2.1,1.4,bright,'y',8);
   for(let i=0;i<3;i++)box(16*s,31,119-i*10,3,6,3,bright)
  }
  if(!dmr&&!smg){
   // Reinforced reflex hood, folded lower lip and recessed controls.
   for(const s of [-1,1]){
    box(43*s,H-1,42,9,50,44,lower,2);
    box(45*s,H+18,45,7,20,42,dark,2,0,0,s*.27);
    for(let j=0;j<4;j++)box(48*s,H-9+5*j,49,2,2.6,24,0x0a1216,0,.17);
    box(26*s,62,85,17,18,3,dark,1.3);
    cyl(26*s,61,87,7.4,3,black,'z',12);
    box(26*s,61,89,8,1.4,1,bright);
    if(s>0)box(26*s,61,89,1.4,8,1,bright)
   }
   formed(0,49,81,68,12,16,lower);
   box(0,49,89,45,7,2,black,1);
   box(0,72,81,34,6,6,0x121618,1);
   box(0,55,85,24,3,1.9,black);
   box(-6,54,86,7,1.9,.8,0x91cd8e);
   for(let i=0;i<3;i++)box(i*6-6,70,79,3.4,1.4,3.9,i==1?trim:steel);
   for(const s of [-1,1]){
    box(42*s,H-2,67,3,44,4,black);
    box(39*s,H+12,67,4,2.1,3,trim);
    box(38*s,H-28,70,3,4,2,bright);
    box(20*s,H+37,65,6,2,2,steel);
    for(let i=0;i<4;i++)box(13*s,35.6,91+i*10,1.5,1,2,black);
   }
  }else{
   const radius=dmr?25:29.7,front=dmr?B+83:B+8;
   ring(H,front-1,radius-.3,2.1,2.7,dmr?0x544f3d:0x486260,24);
   box(0,57,B+7,25,4,4,dark);
   for(const s of [-1,1]){
    box(20*s,52,B+6,9,9,10,lower,1.9);
    box(20*s,54,B+12,6,2,3,bright);
   }
   for(let i=0;i<4;i++)box(-9+i*6,53,B+10,4,2,3,i==2?trim:steel);
  }
  finish(g);
  if(smg){
   decal(0,57,B+22.3,27,5,10);
   decal(0,H+40,B-4,21,4,14)
  }
  else if(!dmr){
   decal(-49,H+19,B-31,36,6,0,-PI/2);
   decal(0,H+34,B-3.85,41,7,9);
   decal(0,60,B+15.7,26,6,4);
   decal(0,49,90.3,40,5.2,8);
   decal(0,72,84.2,30,4.4,14)
  }else{
   decal(-31.2,H,B-88,49,11,0,-PI/2);
   decal(0,60,B+20,31,6,11);
   decal(0,H+42,B-20,34,6,14)
  }
  decal(0,36.1,B+36,34,30,15,0,-PI/2);
  for(let side of [-1,1]){
   decal(33.1*side,1,85,53,10,id+1,side*PI/2);
   decal(33.1*side,-7,85,53,3.2,5,side*PI/2);
  }
  decal(-30.4,-9,8,45,8,0,-PI/2);
  decal(-28,16,-L+43,60,9,7,-PI/2);decal(-29,12,225,63,13,0,-PI/2);
  decal(0,36,109,28,5,13,0,-PI/2);
  decal(0,36.1,151,23,5,5,0,-PI/2);
  finish(g,labels);
  for(let s of [-1,1]){
   box(s*31,7,-52,3,16,77,steel,1.3);
   box(s*33,12,-54,1.5,1.5,66,bright);box(s*33,4,-56,2,4,61,dark);
   for(let j=0;j<3;j++)box(s*33,6,-80+5*j,1.8,11,2,black,0,.24)
  }
  box(-34,10,-30,8,15,39,lower,2);
  cyl(-43,10,-23,6,18,steel,'x',10);
  cyl(-53,10,-23,9,11,dark,'x',10);
  for(let i=0;i<3;i++)cyl(-50-i*3,10,-23,9.5,1,steel,'x',10);
  finish(bolt);
  const mw=smg?30:45,md=smg?37:65,length=dmr?79:smg?118:105;
  // A short alloy box, straight polymer stick and bowed rifle magazine.
  // Two courses share a continuous curve at their common seam.
  for(let j=0;j<2;j++){
   const y=19-(length+19)*(.25+.5*j);
   box(0,y,0,mw,(length+19)*.5+1,md,dmr?steel:dark,3,.06);
   for(let k=0;k<4;k++)box(0,y,md*(k/4-.37),mw+3,length*.47,md*.15,lower,1,.06);
  }
  box(0,7,0,mw+1,18,md+1,black,1.4);
  box(0,3,0,mw+2,2,md+1,steel);
  box(0,7-length,-4,mw+4,10,md+4,trim,2,.06);
  for(const side of [-1,1]){
   box((mw/2+2)*side,-length*.52,-4,2,length*.60,10,black,0,.06);
   for(let j=0;j<6;j++)box((mw/2+3.2)*side,-length*(.74-.08*j),-4.8+.42*j,1.5,2.5,j%3?4:7,j===3?trim:bright);
   box(side*(mw*.5-2),19,0,4,9,md-5,steel,1.5)
  }
  box(0,-length,-5,mw+7,10,md+9,black,2,.06);
  box(0,-length-5,-5,mw-10,2,md,lower,1);
  box(0,18,1,mw-7,6,md-6,black,1);
  const emptyCount=parts[4].length;
  for(const s of [-1,1]){
   cyl(s*6,21,3,5,md-14,0xdab064,'z',9);
   cyl(s*6,21,md*.5-3,5.4,1.6,0x8b672e,'z',9);
   cyl(s*6,21,7-md*.5,4.2,10,0xc77f4f,'z',9,1.5)
  }
  if(id===0)for(let i=1;i<parts[0].length;i+=3){
   const y=Math.min(parts[0][i],0);
   parts[0][i+1]-=.00128*y*y;
   parts[1][i]+=.00256*y*parts[1][i+1]
  }
  // A separate draw range hides cartridges in the spent magazine only.
  // All actual GPU buffers are shared with the full magazine.
  const magGeo=finish(mag).geometry;
  const spare=mag.clone();spare.visible=false;g.add(spare);
  const filled=new T.BufferGeometry();
  for(const name in magGeo.attributes)filled.setAttribute(name,magGeo.attributes[name]);
  filled.setIndex(magGeo.index);spare.children[0].geometry=filled;
  const lens=new T.Mesh(dmr||smg?new T.CircleGeometry(dmr?24:30,32):new T.PlaneGeometry(63,57),new T.MeshBasicMaterial({map:glass,color:dmr?0x30485c:smg?0x6fb3b5:0xaaccde,transparent:true,opacity:dmr?.79:.16,depthWrite:false}));
  lens.material.onBeforeCompile=program=>{
   program.uniforms.lightOffset={value:lightOffset};
   program.uniforms.lensFrame={value:lensFrame};program.uniforms.lensTone={value:lensTone};
   program.uniforms.lensSky={value:skyTint};
   program.fragmentShader='uniform vec3 lightOffset,lensTone,lensSky; uniform vec4 lensFrame;\n'+program.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 uvLens=vMapUv-.5;
    float rho=dot(uvLens,uvLens);
    float rim=smoothstep(.090,.258,rho);
    vec2 film=uvLens-lightOffset.xy;
    float r2=dot(film,film);
    float fringe=1.-smoothstep(.001,.014,abs(r2-.194));
    float flare=1.-smoothstep(.002,.054,r2);
    float shine=lightOffset.z*fringe*rim;
    // The visible horizon bends at the periphery of the lens. Its tilt
    // follows world up even while the wrist rolls the receiver.
    float y=dot(uvLens,lensFrame.xy)*(1.-.58*rho)+lensFrame.z;
    float side=dot(uvLens,vec2(lensFrame.y,-lensFrame.x))+lensFrame.w;
    float ridge=.027*abs(fract(side*3.2)-.5)+.018*abs(fract(side*17.1)-.5)+.046*abs(fract(side*1.7)-.5);
    float sky=smoothstep(.008,.058,y+ridge);
    float reflection=1.-smoothstep(.0,.16,abs(y+ridge));
    vec3 gradient=mix(vec3(.017,.031,.032),lensSky*vec3(.32,.47,.63),sky);
    vec3 filmTint=mix(vec3(.26,.86,.93),vec3(1.,.33,.13),smoothstep(.014,.23,r2));
    outgoingLight=mix(outgoingLight,gradient,lensTone.x);
    outgoingLight+=lensTone.x*vec3(.125,.157,.166)*reflection*sky;
    float ghost=1.-smoothstep(.002,.017,abs(dot(uvLens+lightOffset.xy*.4,uvLens+lightOffset.xy*.4)-.148));
    outgoingLight+=filmTint*(.66*shine+rim*.087+.051*lensTone.y);
    outgoingLight+=vec3(.19,.62,.81)*lensTone.x*ghost*(.2+rim)*(.27+lightOffset.y);
    outgoingLight+=lensTone.z*flare*flare*vec3(1.,.86,.63);
    outgoingLight*=1.-.50*smoothstep(.18,.27,rho);
    diffuseColor.a=min(1.,diffuseColor.a+.29*rim+.14*shine+.07*lensTone.y);
    #include <opaque_fragment>
   `)
  };
  lens.position.set(0,H,dmr?B+77:smg?B+3:B-17);g.add(lens);
  let dot=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:smg?mintDot:dotMap,transparent:true,depthWrite:false}));
  dot.renderOrder=4;dot.position.set(0,H,dmr?B+78:smg?B+4:B-15);dot.scale.setScalar(16);g.add(dot);
  dot.name='aimPoint';
  return {g,mag,magGeo,emptyCount,spare,bolt,dot,lens,M,H,grip:[-245,-166,-265][id]}
 }
 // KIRAN. The bolt, slide rods and walnut fore-end move together. The shell
 // rack stays on the receiver and a separate round travels to the feed port.
 function case12(x,y,z,angle=0){
  function band(shift,r,len,c){
   cyl(x,y-shift*sin(angle),z+shift*cos(angle),r,len,c,'y',13,r,PI/2+angle);
  }
  band(0,9.7,51,0x962217);band(25,10,16,0xb5824b);band(34,11,3,0xe0b86d);
  band(35.65,6,.6,0xb17c3a);band(36,2.7,.5,bright);band(-25,9.8,3,0x471d11);
 }
 function buildPump(){
  const g=group(rig),bolt=group(g),mag=group(g);
  const H=60,M=545;
  formed(0,-4,-1,56,65,239,0x252c33,1);
  formed(0,9,12,56,37,206,0x373d42,0);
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

  bar(0,-34,-16,0,-58,-11,4,3,steel);
  bar(0,-58,46,0,-47,55,4,4,steel);
  formed(0,-7,117,58,72,16,dark,1);
  formed(0,-7,125,56,68,3,0xbc944c,1);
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
  formed(0,41,47,54,10,35,black,0);
  box(0,33,-487,27,12,27,black,3);
  for(let s of [-1,1]){
   formed(s*21,55,47,11,26,24,0x41474b,1,0,0,-.1*s);
   box(s*21,55,59.3,8,17,1,black);
   box(s*21,61,60,4,3,1.5,0xffde92);
   bar(13*s,43,53,21*s,57,53,3.2,2.3,steel);
   box(23*s,52,41,5,13,23,0x222427,2);
   screw(s*21,51,60,2.4,'z');
   box(s*15,49,-492,5,36,12,black,1,0,0,-.15*s)
  }
  box(0,46,-488,6,21,11,steel,1);
  cyl(0,57,-488,4,15,gold,'z',12);
  cyl(0,59,-479,3.7,4,0xffc65e,'z',12);
  // Lateral shell carrier.
  box(-30,-1,55,7,37,93,black,3);
  for(let j=0;j<4;j++){
   const z=21+23*j,x=-40;
   case12(x,1,z,-PI/2);
   box(x-8,-5,z,6,31,20,rubber,3);
   box(x-11,-11,z,1,3,16,steel);
   // Crimp seam, high brass lip and the sprung side saddle.
   cyl(x,18.5,z,10.2,1.6,0x6a4526,'y',12);
   cyl(x,32.7,z,10.7,1.3,0x674228,'y',12);
   for(let k=0;k<3;k++)box(x-11.4,-5+k*4,z,1.4,2,16,0x444644);
   box(x-8,9,z,5,3,17,0x515758,1);
  }
  for(const s of [-1,1]){
   box(18*s,30,20,2,7,168,0x25292d);
   box(13*s,40,43,7,4,44,0x2d3132);
   box(17*s,61,61,2,4,1.4,0xffefb0);
   cyl(18*s,33,108,4,5,steel,'y',10)
  }
  box(0,23,131,41,6,7,0x5d4833);
  formed(0,27,109,43,14,20,0x263137);
  // Pump action. Upswept steel ears and a windage strip framed in brass.
  box(0,42,64,45,6,8,steel,1.4);box(0,42,68,42,4,2,dark);
  for(let j=-5;j<=5;j++)box(j*3,42,69,1,j%2?1.38:3,1,j===0?gold:bright);
  for(let s of [-1,1]){
   box(22*s,48,59,8,5,7,dark,1.2);box(22*s,55,61,1,10,2,steel);
   box(13*s,35,87,4,5,37,black);
   box(14*s,37,105,6,1,9,0xb79d70);
   for(let j=0;j<4;j++)box(13*s,37,77+j*5,5,1.7,2,bright)
  }
  for(let i=0;i<4;i++){
   const z=21+23*i;
   cyl(-40,35.85,z,5.5,1.15,0x75492a,'y',10);
   cyl(-40,36.55,z,3.6,.9,0xcdd1c5,'y',10);
   cyl(-40,37,z,1.5,.5,0x75492a,'y',8)
  }
  // Rolled cheek rest with a welt, saddle stitching, and end binding.
  // Kept in the receiver's single surface batch.
  const padStart=spans.length;
  formed(0,10,193,51,37,117,0x2a201d,1,.08);
  formed(0,22,190,45,16,115,0x583c30,1,.08);
  for(let s of [-1,1]){
   bar(17*s,31,137,17*s,22.3,243,1.5,1.5,0x241b16);
   for(let j=0;j<16;j++)box(14*s,33-.522*j,140+6.5*j,1.25,1.1,3.3,0xb19978,0,.08,-s*.2);
   box(20*s,23,135,6,8,12,0x53382a,2,.08);
  }
  for(let i=padStart+3;i<spans.length;i+=4)spans[i]=-1;
  for(let s of [-1,1])cyl(22*s,25,134,2,5,0xc49458,'y',8);
  finish(g);
  timber(0,-70,67,41,111,54,0xdab498,8,-.27);
  timber(0,-15,191,52,67,137,0xc9a78c,12,.078);
  timber(0,-18,226,54,83,101,0xcfac89,10,.122);
  finish(g,wood());
  for(let j=0;j<4;j++){
   decal(-40,36.65,14+23*j,10,3.5,12,0,-PI/2);
   decal(-40,36.65,28+23*j,9,3.5,12,0,-PI/2,PI)
  }
  for(const s of [-1,1])decal(21*s,62,61.4,5.7,4.2,14);
  decal(0,37.2,110,34,10,12,0,-PI/2);
  decal(0,38.4,80,35,23,15,0,-PI/2);
  decal(-30,-24,-57,76,11,6,-PI/2);
  decal(0,40.5,65,32,5,6,0,-PI/2);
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
  timber(0,-17,-256,59,45,183,0xc49c7e,8);
  for(let k=0;k<12;k++)timber(0,-17,-334+k*14,65,51,10,0xc49777,4);
  finish(bolt,wood());
  case12(0,0,0);
  finish(mag);
  return {g,mag,bolt,grip:-253,H,M}
 }
 const glow=(stops)=>tex(128,u=>{let g=u.createRadialGradient(64,64,0,64,64,64); for(let [t,c] of stops)g.addColorStop(t,c);u.fillStyle=g;u.fillRect(0,0,128,128)});
 const lightOffset=new V(),lensFrame=new T.Vector4(),lensTone=new V(),lensUp=new V();
 const glass=tex(256,(u,n)=>{
  let g=u.createLinearGradient(125,0,153,n);
  for(let [t,c] of [[0,'#9dcdfada'],[.38,'#5284bb79'],[.5,'#6a7a85be'],[.53,'#3e59698c'],[.78,'#374145ad'],[1,'#7d5a49a9']])g.addColorStop(t,c);
  u.fillStyle=g;u.fillRect(0,0,n,n);
  const rim=u.createRadialGradient(128,128,55,128,128,152);rim.addColorStop(0,'#16243100');rim.addColorStop(1,'#132838c7');u.fillStyle=rim;u.fillRect(0,0,n,n);
  for(let i=0;i<8;i++){
   u.beginPath();u.arc(128,128,118-i*1.6,.12+i*.03,2.34);u.strokeStyle=i<3?'#72ecf575':'#b4f9ce28';u.lineWidth=1;u.stroke()
  }
  const film=u.createLinearGradient(24,16,160,214);
  for(const [k,c] of [[0,'#ff9a5170'],[.29,'#fc987644'],[.56,'#133d6d11'],[.92,'#39d9d655'],[1,'#bbedeb44']])film.addColorStop(k,c);
  u.fillStyle=film;u.fillRect(0,0,n,n);
  u.rotate(.58);
  const reflection=u.createLinearGradient(168,0,273,0);
  for(const [t,c] of [[0,'#aaccff00'],[.55,'#ccffee19'],[.81,'#ffc58b48'],[.84,'#fffbd777'],[.87,'#aeeaff23'],[1,'#99cfff00']])reflection.addColorStop(t,c);
  u.fillStyle=reflection;u.fillRect(168,-155,105,400);
  // The cleaning arc and flecks live in the existing mipmapped coating.
  // Independent seed keeps ejection and firing variation reproducible.
  let salt=43;
  const f=()=>((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296);
  u.rotate(-.58);
  for(let i=0;i<91;i++){
   u.beginPath();u.arc(195,287,92+f()*181,3.56+f(),4.88+f()*.25);
   u.strokeStyle=i%3?'#beded80b':'#14253211';u.lineWidth=.49+f()*.45;u.stroke()
  }
  for(let i=0;i<246;i++){
   const a=f()*PI*2,d=119*(1-f()**2);
   u.fillStyle=i%4?'#f1e3aa44':'#26393b66';u.fillRect(128+cos(a)*d,128+sin(a)*d,.5+f()*1.68,.5+f()*1.22)
  }
 });
 glass.wrapS=glass.wrapT=T.ClampToEdgeWrapping;
 const mintDot=glow([[0,'#faffee'],[.06,'#b8ffef'],[.12,'#06ff9c'],[.15,'#06ef90ba'],[.2,'#00cfa456'],[1,'#00ffae00']]);
 const dotMap=glow([[0,'#fffdd5'],[.062,'#ffdab2'],[.094,'#ff2113'],[.13,'#ff2010ec'],[.2,'#ff170669'],[1,'#ff000000']]);
 // A thin interrupted ring and central glint. The projected point follows
 // the sight ray under recoil even while the housing moves independently.
 for(const [map,ink] of [[dotMap,'#ff5229'],[mintDot,'#36fbbc']]){
  const u=map.image.getContext('2d');u.strokeStyle=ink;u.lineWidth=4.8;
  u.shadowColor='#130c07';u.shadowBlur=4;
  if(map===mintDot){
   u.lineWidth=6;u.beginPath();
   u.moveTo(7,64);u.lineTo(29,64);u.moveTo(99,64);u.lineTo(121,64);
   u.moveTo(40,108);u.lineTo(64,85);u.lineTo(88,108);u.stroke();
   continue
  }
  for(let i=0;i<4;i++){
   const angle=i*PI*.5;
   u.beginPath();u.arc(64,64,39,angle+.22,angle+1.35);u.stroke();
   u.beginPath();u.moveTo(64+cos(angle)*39,64+sin(angle)*39);
   u.lineTo(64+cos(angle)*56,64+sin(angle)*56);u.stroke()
  }
 }
 // Independent support hand. The sleeve always joins the wrist to the elbow.
 const glove=group(rig),sleeve=group(rig);
 const leather=0x403b35,khaki=0xa58c6b,panels=0x746756,nylon=0x30352f;
 // One continuous tapered glove finger. The surface follows the bent
 // joints and closes around the tip with a padded, darker contact patch.
 function finger(path,r,c){
  const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>new V(x,y,z)));
  const mesh=new T.TubeGeometry(curve,10,r,8,false);
  const p=mesh.attributes.position,n=mesh.attributes.normal;
  const taper=[1.12,1.11,1.07,.98,1.02,1.01,.91,.96,.93,.78,.03];
  for(let j=0;j<p.count;j++){
   a.fromBufferAttribute(p,j);b.fromBufferAttribute(n,j);
   a.addScaledVector(b,r*(taper[(j/9)|0]-1));
   p.setXYZ(j,a.x,a.y,a.z)
  }
  mesh.computeVertexNormals();
  shape(mesh,0,0,0,1,1,1,c);
  const rgb=parts[2],first=rgb.length-p.count*3;
  for(let i=first;i<rgb.length;i++){
   const joint=Math.floor((i-first)/27);
   rgb[i]*=joint>7?.46:joint===3||joint===6?.61:1
  }
 }
 // Joined metacarpal pads with a wraparound suede thumb web.
 oval(-47,-39,17,27,36,54,leather,-.12,-.15,-.25);
 oval(-58,-50,32,28,29,38,khaki,-.15,-.25,-.2);
 oval(-64,-35,13,16,32,46,khaki,0,-.2,-.2);
 oval(-61,-38,-2,15,31,39,panels,.08,-.13,-.08);
 oval(-69,-36,12,12,24,33,panels,0,-.2,-.2);
 box(-74,-34,1,11,33,74,leather,5,.09,-.13,.08);
 bar(-62,-18,29,-51,5,-12,11,14,panels);
 for(let i=0;i<8;i++){
  const x=-64+i*2,y=-7+i*2.96,z=13-i*5.2;
  box(x,y,z,4.8,2.1,3.4,khaki,0,.15,-.4,-.26)
 }
 const thumbStart=parts[0].length;
 bar(-62,-31,32,-49,2,4,17,16,panels);oval(-49,1,4,17,16,17,leather);
 bar(-49,0,5,-43,9,-26,15,13,khaki);oval(-43,9,-26,13,13,15,khaki);
 bar(-43,9,-25,-37,11,-42,12,11,leather);oval(-37,11,-42,11,11,13,leather);
 // Articulated knuckle overlays with stitched seams and a reinforced thumb.
 for(let i=0;i<3;i++){
  const y=-1+4*i,z=-9-11*i;
  oval(-59+3.9*i,y,z,5.3,8.7,5,nylon,.28,-.27);
  bar(-61+i*4,y+5,z,-50+i*4,y+10,z-1,1.35,1.4,0xb7a58b)
 }
 const fingersStart=parts[0].length;
 for(let i=0;i<4;i++){
  let z=-29+i*19,y=-41-i*1.7,x=-45-(i%2)*2;
  finger([[x,y+7,z],[-12,y,z-3],[14-i,y,z-6],[29-i*2,y+9,z-7],[31-i*2,y+29-i,z-8]],10.8-i*.38,khaki);
  box(-66-i*2.8,y+1,z,27,24,18,panels,4.7,.053,-.16,.25);
  box(-77-i*2.6,y+2,z+1,12,20,17,rubber,5.1,.06,-.16,.21);
  box(-81-i*2.6,y+4,z+1,7,13,14,0x4d5049,3.1,.06,-.16,.21);
  for(let j=0;j<3;j++)box(-84-i*2.6,y+2+j*2.3,z,1.3,1.1,9,nylon,0,.09,-.13,.21);
  box(-61-i*3,y+11,z,8,2.4,13,0x988975,0,-.25,-.31);
 }
 const fingersEnd=parts[0].length;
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
 box(-77,-36,48,33,42,21,leather,6,-.27,-.51,.3);
 box(-92,-43,46,10,26,15,0x927958,3,-.27,-.51,.3);
 for(let j=0;j<5;j++)box(-96-.28*j,-52+4*j,44,2,2,9,nylon,0,0,-.4,.18);
 box(-81,-33,56,20,4,22,0xc38442,1,-.26,-.6,.45);
 for(let k=0;k<3;k++)box(-87+5*k,-33+k*2.4,52+k*3,2,4,15,0x3c3227,0,-.26,-.6,.45);
 // One blend shape shared across guns opens the thumb web and uncurls
 // the fingers between grips. The watch and cuff remain on the palm.
 const hand=finish(glove,fabric),handGeo=hand.geometry;
 const relaxed=handGeo.attributes.position.clone(),closed=relaxed.clone();
 for(let i=thumbStart/3;i<fingersEnd/3;i++){
  a.fromBufferAttribute(relaxed,i);
  b.copy(a);
  if(i<fingersStart/3){
   const s=Math.min(1,Math.max(0,(31-a.z)/46));
   a.x-=20*s;a.y+=7*s;a.z+=8*s;
   b.x+=9*s;b.y-=5*s;b.z+=5*s
  }else{
   const s=Math.min(1,Math.max(0,(a.x+42)/68));
   a.x+=14*s*s;a.y-=s*(10+21*s);a.z+=a.z*.18*s;
   b.x-=11*s*s;b.y+=7*s;b.z*=1-.09*s
  }
  relaxed.setXYZ(i,a.x,a.y,a.z);closed.setXYZ(i,b.x,b.y,b.z)
 }
 handGeo.morphAttributes.position=[relaxed,closed];hand.updateMorphTargets();
 // Recessed field dial. The bezel, hands and hour indices share the hard
 // surface batch and the attachment is rigid with the glove during a reload.
 cyl(0,0,0,25.5,15,dark,'y',16);
 cyl(0,7,0,24,6,steel,'y',16);
 cyl(0,10,0,22.5,3,black,'y',16);
 cyl(0,11,0,18.8,2,0x153137,'y',16);
 cyl(0,12,0,15.7,1.4,0x112126,'y',16);
 cyl(0,14,0,2,2,gold,'y',8);
 for(let i=0;i<12;i++){
  const t=i*PI/6;
  box(15*sin(t),13,15*cos(t),i%3?1.5:2.7,1.2,i%3?2.9:4.3,i%3?0xbdcdc1:0xffb060,0,0,t);
  box(24*sin(t),8,24*cos(t),4.2,4,2.4,dark,0,0,t)
 }
 box(-5.3,13.7,-3.5,2.2,1.24,13,0xedf7ea,0,0,.98);
 box(3,13.8,-3.4,2.5,1.3,10,0xff9239,0,0,-.72);
 for(let s of [-1,1]){
  box(0,-2,s*22,29,15,8,black,2.7);
  box(s*25,3,0,6,6,8,steel,1.6);
  box(0,-7,s*31,28,7,18,0x2d2b26,2,-s*.52);
  for(let j=0;j<4;j++)box(0,-2-j*1.8,s*(26+3*j),23,1.5,1.4,black,0,s*.52)
 }
 for(let i=0;i<12;i++){
  const t=(i+.5)*PI/6;
  box(19*sin(t),12,19*cos(t),1.1,1.2,2,0x8b9a97,0,0,t)
 }
 const secondOffset=parts[0].length;
 box(0,14.8,-6,1,1,21,0xff5a22);
 const secondLocal=parts[0].slice(secondOffset);
 rot.makeRotationFromEuler(new T.Euler(.62,-.34,.3));
 const watchRot=rot.clone();
 for(let i=0;i<parts[0].length;i+=3){
  a.fromArray(parts[0],i).applyMatrix4(rot);a.x-=94;a.y-=38;a.z+=89;a.toArray(parts[0],i);
  b.fromArray(parts[1],i).applyMatrix4(rot).toArray(parts[1],i)
 }
 const dial=finish(glove).geometry.attributes.position;
 let lastSecond=-1;
 function tickDial(time){
  const sec=Math.floor(time)%60;
  if(sec===lastSecond)return;
  lastSecond=sec;
  const c=cos(sec*PI/30),s=sin(sec*PI/30);
  for(let i=0;i<secondLocal.length;i+=3){
   const x=secondLocal[i],z=secondLocal[i+2];
   a.set(x*c-z*s,secondLocal[i+1],x*s+z*c).applyMatrix4(watchRot);
   dial.setXYZ((secondOffset+i)/3,a.x-94,a.y-38,a.z+89)
  }
  dial.clearUpdateRanges();dial.addUpdateRange(secondOffset,secondLocal.length);
  dial.needsUpdate=true
 }
 // Articulation points are named so simulated reloads can check contact.
 glove.name='supportPalm';sleeve.name='supportSleeve';
 const profile=[[32,0],[40,3],[43,6],[43,27],[39,29],[45,32],[47,35],[45,41]];
 for(let i=0;i<6;i++){
  const y=i*43+42,r=43+i*4;
  profile.push([r,y],[r+5,y+10],[r+3,y+14],[r+7,y+23],[r+6,y+27],[r+2,y+31]);
 }
 const sleeveMesh=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),14);
 const verts=sleeveMesh.attributes.position;
 for(let i=0;i<verts.count;i++){
   const y=verts.getY(i),t=Math.atan2(verts.getX(i),verts.getZ(i)),wiggle=sin(t*4+.01*y)*3+sin(t*6-.04*y)*1.25;
   verts.setXYZ(i,verts.getX(i)*(1+wiggle*.013),y+sin(t+y*.025)*9+cos(t*3+y*.07)*4,verts.getZ(i)*(1+wiggle*.013))
 }
 sleeveMesh.computeVertexNormals();
 shape(sleeveMesh,0,0,0,1,1,1,0x969783);
 // Bake contact shading below each folded section into the cloth colours.
 for(let i=0;i<verts.count;i++){
  const f=(i%profile.length)-8,shade=f<0?.76:[.71,.97,1.13,1.17,.86,.6][f%6];
  parts[3][2*i]=2*sleeveMesh.attributes.uv.getX(i);
  parts[3][2*i+1]=verts.getY(i)/173;
  for(let k=0;k<3;k++)parts[2][i*3+k]*=shade
 }
 for(let i=0;i<6;i++){
  const a=37+i*38,sz=48+i*3.3;
  bar(-sz*.3,a,sz*.72,-sz*.3,a+36,sz*.72,5,5,0x383d32)
 }
 cyl(0,10,0,44,12,rubber,'y',24);
 cyl(0,23,0,44,11,panels,'y',24);
 for(let j=0;j<20;j++){
  const a=j*PI*.10,x=sin(a),z=cos(a);
  box(x*44,14,z*44,7,9,2.5,0x444740,0,0,a);
  box(x*45,23,z*45,6,1.7,2.3,0xb19d78,0,0,a)
 }
 finish(sleeve,drab);
 // Strong hand, trigger finger, thumb and cuff.
 oval(26,-82,88,39,46,48,leather,-.32);oval(0,-67,95,32,36,26,panels,-.29);oval(-14,-52,88,22,22,19,leather);bar(32,-82,87,80,-127,211,37,53,nylon);
 bar(63,-111,156,92,-132,284,51,58,nylon);
 bar(47,-94,119,55,-104,147,48,50,rubber);
 bar(51,-100,132,54,-102,140,51,53,panels);
 bar(60,-109,150,67,-114,169,55,56,leather);
 for(let i=0;i<3;i++){
  let y=-68-17*i,z=39+4*i;
  finger([[25,y,z+2],[-8,y,z-1],[-22,y,z+8],[-25,y,z+25],[-15,y+3,z+47]],10.25-.45*i,khaki)
 }

 bar(-21,-44,92,-28,-36,58,14,11,leather);oval(-21,-44,92,15,15,16,leather);oval(-28,-36,58,11,11,12,panels);
 bar(-24,-44,78,-30,-34,51,12,11,panels);
 oval(-29,-34,52,11.5,10.5,13,leather);
 for(let i=0;i<4;i++)box(-40,-35,48+5*i,2,10,2.5,0x806c54,0,.24);
 for(let i=0;i<3;i++){
  const y=-67-i*17;
  box(-24,y,50+i*4,19,16,20,leather,6,-.18,-.22);
  box(-32,y,52+i*4,6,12,18,nylon,2.6,-.18,-.22);
  for(let j=0;j<3;j++)box(-35,y-4+j*4,51+i*4,1.6,2,12,panels,0,-.2,-.22)
 }
 finish(rig,fabric);
 const trigger=group(rig);trigger.position.set(42,-55,59);
 bar(0,0,0,-12,11,-40,13,10,panels);oval(-12,11,-40,10,10,10,nylon);
 bar(-12,11,-40,-39,11,-47,10,9,khaki);oval(-39,11,-47,9,9,9,leather);
 // Keep the trigger shoe in contact with the pad during the pull.
 box(-41,12,-35,8,19,5,steel,1.5,.15);
 box(-41,5,-38,8,5,8,black,1.6,.21);
 box(-37,15,-52,12,6,8,nylon,2);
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
  else if(!i){
   cyl(0,0,1.3,5,31,0xd8a84d,'z',10);
   cyl(0,0,17.2,4.4,2.3,0x805625,'z',10);
   cyl(0,0,19,5.6,2,0xe9bd62,'z',10);
   cyl(0,0,-15.6,5,3.5,0xb77b36,'z',10,3.84);
   cyl(0,0,-19.4,3.84,4.4,0x956838,'z',10);
   cyl(0,0,-21.7,3.24,.5,black,'z',10);cyl(0,0,20.3,2.45,.5,0x705626,'z',10);
   cyl(0,0,20.7,1.8,.5,0xc1b396,'z',10);
  }
  const m=i===0||i===4?finish(scene):shells[0].m.clone();
  if(!m.parent)scene.add(m);
  m.scale.setScalar(.001);m.visible=false;shells.push({m,t:1,v:new V()})
 }
 const blast=tex(256,(ctx,n)=>{
  ctx.translate(128,128);ctx.globalCompositeOperation='lighter';
  for(let i=0;i<18;i++){
   ctx.save();ctx.rotate(2*PI*rng());ctx.scale(.04+rng()*.16,.34+rng()*.65);
   let g=ctx.createRadialGradient(0,0,1,0,0,128);g.addColorStop(0,'#fffbd8');g.addColorStop(.4,'#ffb242a5');g.addColorStop(.8,'#ff560436');g.addColorStop(1,'#ff4b0000');ctx.fillStyle=g;ctx.fillRect(-128,-128,256,128);ctx.restore()
  }
  const core=ctx.createRadialGradient(0,0,0,0,0,43);
  core.addColorStop(0,'#fffef8');core.addColorStop(.52,'#ffdd6fce');core.addColorStop(1,'#f6411100');
  ctx.fillStyle=core;ctx.fillRect(-43,-43,86,86)
 });
 const sparks=tex(256,(u,n)=>{
  u.translate(128,128);
  for(let i=0;i<26;i++){
   u.rotate(rng()*PI);const y=24+rng()*86;
   let gr=u.createLinearGradient(0,y,0,y+16);gr.addColorStop(0,'#ff831200');gr.addColorStop(1,'#ffe49b');u.fillStyle=gr;u.fillRect(-1,y,1.2+rng()*1.6,6+rng()*12)
  }
 });
 // Precompute multi-scale rolling gas into one texture. Blended edges
 // soften at distance while the rising curls remain visible near the muzzle.
 const mist=tex(128,(u,n)=>{
  for(let i=0;i<175;i++){
   const t=rng()*PI*2,r=rng()**.65*40,x=64+cos(t)*r,y=64+sin(t)*r;
   const size=i<16?24:i<56?12:5;
   const gr=u.createRadialGradient(x,y,0,x,y,size);
   gr.addColorStop(0,i%3?'#e1e8eb82':'#73767755');
   gr.addColorStop(.41,i%3?'#dce3e949':'#7982861e');
   gr.addColorStop(1,'#c8cfde00');
   u.fillStyle=gr;u.fillRect(x-size,y-size,size*2,size*2)
  }
 });
 function sprite(map,additive=false){
  let p=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending}));rig.add(p);p.visible=false;return p
 }
 const flare=sprite(blast,true),cloud=sprite(mist),halo=sprite(glow([[0,'#ff9832a2'],[1,'#ff430000']]),true),particles=sprite(sparks,true);
 // A short-lived gas plume survives a subsequent shot, without transient allocations.
 const trails=Array.from({length:3},()=>{
  const p=sprite(mist);scene.add(p);return {p,age:1,v:new V()}
 });let plume=0;
 const prevView=new T.Quaternion(),viewDelta=new T.Quaternion();
 let turning=false;
 // Brass, spent magazines and propellant are free of the weapon once
 // released. Keep their old heading when the player pans past them.
 function shiftView(view){
  if(turning&&view&&(flashT<.75||dropStart>=0)){
   viewDelta.copy(view).invert().multiply(prevView);
   if(Math.abs(viewDelta.w)<.99999999){
    for(const e of trails)if(e.p.visible&&e.age>0){
     e.p.position.applyQuaternion(viewDelta);e.v.applyQuaternion(viewDelta)
    }
    for(const shell of shells)if(shell.m.visible){
     shell.m.position.applyQuaternion(viewDelta);shell.v.applyQuaternion(viewDelta);
     shell.m.quaternion.premultiply(viewDelta)
    }
    if(dropStart>=0){
     dropPos.applyQuaternion(viewDelta);dropSpeed.applyQuaternion(viewDelta);dropRot.premultiply(viewDelta)
    }
   }
  }
  if(view)prevView.copy(view);
  turning=!!view
 }
 let recoil=0,velocity=0,heat=0,drift=0,rise=0,land=0,cover=0,gripT=0;
 let fastCarry=0,sprintTuck=0,heelWeight=0,relax=0,stockTravel=0,turnLag=0,aimLag=0;
 let twist=0,twistSpeed=0,dropStart=-1;
 let id=0,models=[],model,flashT=10,shell=0,step=0,phase=0,swX=0,swY=0,firePower=1,rollKick=0;
 function setWeapon(i){
  if(model)model.g.visible=false;
  id=i; model=models[i]||(models[i]=build(i));model.g.visible=true;rig.visible=true;
  for(const e of trails)e.p.visible=false;
  recoil=velocity=heat=drift=rise=land=cover=gripT=0;
  twist=twistSpeed=0;dropStart=-1;turning=false;
  fastCarry=sprintTuck=heelWeight=relax=stockTravel=step=swX=swY=turnLag=aimLag=0;
  flashT=10;flare.visible=halo.visible=cloud.visible=particles.visible=false;
  for(const s of shells)s.m.visible=false
 }
 setWeapon(0);
 function eject(delay){
  const pump=id===3,s=shells[pump?4:shell=(shell+1)%4];s.t=-delay;
  // Local ejection velocity rotates with the receiver. Gravity remains vertical.
  const f=(pump?-1:1)*(.87+rng()*.68);
  s.v.set(f,.74+rng()*.74,.05+rng()*.35).applyQuaternion(rig.quaternion);
  s.turn=18+rng()*21;s.pitch=12+5*s.v.x;s.roll=s.turn*s.v.x;
  s.m.position.set(pump?-34:33,8,-56);rig.localToWorld(s.m.position);
  s.m.quaternion.copy(rig.quaternion);s.m.rotateY((pump?-1:1)*.54);s.m.visible=true;
  s.m.scale.z=id===1?.00057:.001;
 }
 function flash(){
  flashT=0;flare.material.rotation=rng()*PI*2;particles.material.rotation=rng()*PI*2;
  firePower=(id===3?1.58:id===2?1.4:id===1?.77:1)*(.83+rng()*.45);rollKick=rng()-.5;
  velocity+=id===1?55:id===2?53:id===3?49:64;
  twistSpeed+=(.22+rollKick)*firePower*23;
  heat=Math.min(1,heat+.13*firePower);
  const e=trails[plume=(plume+1)%trails.length];
  e.age=0;e.p.visible=true;e.side=(rng()-.5)*184;e.size=firePower;e.twist=PI*rng();
  // The brass leaves only after the slide has travelled past the port.
 }
 const Y=new V(0,1,0),wrist=new V,elbow=new V,inv=new T.Quaternion,eye=new V,ray=new V;
 const clamp=t=>Math.min(Math.max(t,0),1),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const mix=(a,b,t)=>a+(b-a)*t;
 // Start straight along the well. Rotate the wrist only after the top
 // clears the receiver and lower the retained mag out of the frame.
 const carrier=new T.Object3D();
 const dropPos=new V,dropSpeed=new V,dropRot=new T.Quaternion;
 function guide(obj,travel,fresh,seat){
  const turn=smooth((travel-.23)/.77),pocket=smooth((travel-.55)/.45);
  const sweep=sin(turn*PI)*(fresh?1:-1);
  obj.position.set(-58*turn+13*sweep-33*pocket,-56-148*travel+4*seat-172*pocket,
    -53-20*turn-29*sweep+41*pocket);
  obj.rotation.set(.05+.12*turn-.18*pocket,-.19*sweep,-.35*turn+.15*pocket)
 }
 function update(dt,s){
  const {time:t=0,speed:v=0,aim:q=0,kick:k=0,reload:r=0,swap:sw=0,slide:sl=0,run:sprint=0}=s;
  lighting(s.dusk??(typeof prefs!=='undefined'&&!!prefs.dusk),s.region||0,s.operator??0);
  aimLight(s);shiftView(s.view);
  tickDial(t);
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
  const release=pump?.25:id===1?.014:id===2?.034:.023;
  const previous=flashT;
  flashT+=dt;
  const cycle=pump?smooth((flashT-.13)/.138)-smooth((flashT-.312)/.155):0;
  const prime=pump&&s.empty?smooth((r-.867)/.058)-smooth((r-.93)/.064):0;
  const aim=clamp(q)*(1-sw)*(1-smooth(r*8)),hip=1-aim;
  // The arm has more inertia with a long barrel. Blend back to shouldered
  // fire immediately while the lower body finishes slowing down.
  const inertia=id===1?.78:id===2?1.19:pump?1.13:1;
  // Independent torsion about the shoulder, solved analytically so the
  // return crosses neutral at the same instant at low and high frame rates.
  const w=26/inertia,attenuation=17/inertia,falloff=Math.exp(-dt*attenuation);
  const sn=sin(w*dt)/w,cs=cos(w*dt);
  const angle=falloff*((cs+attenuation*sn)*twist+sn*twistSpeed);
  twistSpeed=falloff*((cs-attenuation*sn)*twistSpeed-twist*(w*w+attenuation*attenuation)*sn);
  twist=angle;
  const torque=twist*(.18+.82*hip)*move;
  // A delayed second stage catches up to a direction change. Heavier
  // weapons settle more slowly after a quick turn or a shoulder transition.
  const follow=1-Math.exp(-dt*14/inertia);
  turnLag+=(swX-turnLag)*follow;aimLag+=(aim-aimLag)*follow;
  const bank=Math.max(-1,Math.min(1,swX-turnLag))*move;
  const lift=(aim-aimLag)*4*hip*move;
  const mount=aim*hip*4*(1-smooth(r*8))*(1-sw)*move;
  const prompt=smooth((flashT-.06)/.19),free=prompt*(1-sw)*(1-sl)*(1-smooth(r*9)+smooth((r-.84)*6.25));
  const trail=1-Math.exp(-(sprint>fastCarry?15:25)*dt/inertia);
  fastCarry+=(sprint*free-fastCarry)*trail;
  sprintTuck+=(((s.sprint||0)*free)-sprintTuck)*trail;
  const run=fastCarry*hip*(1-proximity*.78);
  phase=Number.isFinite(s.bob)?s.bob:phase+dt*(7+v*3.7+run*3.9);
  step+=((s.ground===false?0:v)*(1-sl)-step)*(1-Math.exp(-dt*14));swX+=((s.swayX||0)-swX)*(1-Math.exp(-dt*12));swY+=((s.swayY||0)-swY)*(1-Math.exp(-dt*12));
  const dash=sprintTuck*hip*(1-proximity);
  // The leading shoulder precedes the other wrist by a fraction of a stride.
  // Retain the lower-frequency movement and absorb the short heel impulse.
  const cadence=phase-(.12+.15*v)*inertia;
  const impulse=Math.max(0,cos(phase*2-.32));
  heelWeight+=(impulse*impulse*step-heelWeight)*(1-Math.exp(-dt*18/inertia));
  relax+=(step-relax)*(1-Math.exp(-dt*5.7/inertia));
  const brake=(relax-step)*move,contact=(heelWeight-.25*step)*move;
  const breath=(sin(t*2.28)+.24*sin(t*4.56+.55))*(1-.83*step)*move;
  const breathingLateral=cos(t*2.28-.71)*(1-.85*step)*move;
  // The forearm trails the heel contact and damps the secondary bounce.
  const side=.87*sin(cadence)+.13*sin(cadence*3-.33);
  const up=.85*cos(cadence*2-1.04)+.15*cos(cadence*4-.36);
  const bob=step*(.7+run*.43+dash*.24)*move;
  // Different support paths for a compact magazine, a heavy magazine
  // and individual cartridges. On the final shell the palm goes directly
  // back to the slide rather than reaching down for a nonexistent round.
  const present=id===1?.18:pump?.15:.21;
  const reach=smooth(r/present)-smooth((r-(pump?.77:.80))/(pump?.123:.19));
  const cycles=pump?Math.max(1,Math.min(7,7-(s.rounds??4))):1;
  const feed=clamp((r-.15)/.65)*cycles;
  const feedT=feed>=cycles?1:feed%1;
  const remove=pump?reach*(1-smooth(feedT/.46)+(feed<cycles-1?smooth((feedT-.72)/.28):0)):
    smooth((r-.23)/.14)-smooth((r-.50)/.19);
  const seat=pump?Math.max(0,1-Math.abs(feedT-.565)*9):Math.max(0,1-Math.abs(.69-r)*30);
  const handArc=sin(PI*reach),pull=smooth((r-.775)/.049)-smooth((r-.824)/.033),roll=sin((r-.24)*PI*2)*remove;
  const rack=pump?0:(s.empty||id===2?1:0)*(smooth((r-.693)/.067)-smooth((r-.826)/.065));
  // Short rearward travel, stop against the buffer, slower spring return.
  const stroke=clamp(flashT/(id===1?.062:id===2?.126:.091));
  const boltCycle=smooth(stroke/.36)-smooth((stroke-.45)/.55);
  const holdOpen=s.empty?smooth(stroke/.36)*(1-smooth((r-.78)/.066)):0;
  const buffer=sin(stroke*PI*3.5)*sin(PI*stroke)*move;
  gripT+=((reach+proximity*.65)-gripT)*(1-Math.exp(-dt*27));
  const squeeze=(1-smooth((flashT-.036)/(id===1?.038:.089)))*(1-gripT);
  trigger.rotation.y=.104*squeeze-.056*gripT;
  trigger.rotation.x=.054*gripT-.012*squeeze;
  trigger.position.x=42+3.4*squeeze-2*gripT;
  let kick=(.5*clamp(k)+.92*recoil)*(pump?1.65:id===2?1.46:id===1?.77:1),press=kick*(.33+.67*hip);
  const portrait=clamp((1.38-camera.aspect)*1.06),zoom=clamp((camera.fov-63)/20);
  // Translate about a point near the shoulder pocket. The barrel leads on
  // a stop, then settles as the support hand catches the forward momentum.
  const arm=run*(.63+.37*inertia),tuck=dash*(1-.26*portrait);
  const seatShock=seat*(pump?.49:id===1?.76:1),cock=Math.max(cycle,prime);
  const shoulderCatch=(smooth((r-.68)/.062)-smooth((r-.742)/.081))*(pump?0:inertia);
  const magazineTilt=id===1?-.086:id===2?.056:0;
  const latch=pump?smooth((flashT-.436)/.034)-smooth((flashT-.47)/.065):0;
  const sightFloat=aim*(pump?0:1)*move*(1-.85*clamp(k));
  // The shoulder absorbs the initial impulse, then pushes back after
  // the bolt reaches the rear stop. This is visual only, never aim drift.
  const load=Math.max(0,recoil)*inertia*firePower;
  stockTravel+=(load-stockTravel)*(1-Math.exp(-dt*(load>stockTravel?33:16)/inertia));
  const recovery=(stockTravel-load*.4)*move;
  const shoulderRet=(.3*clamp(k)+.72*recoil)*firePower*inertia+recovery*.67;
  const px=156-85*portrait-15*drift*move-42*proximity+3*land+12*rack-14*bank+
    2.6*breathingLateral+(8+3*arm)*side*bob-10*swX-14*arm-18*tuck-21*sl+
    (id===1?27:35)*reach+13*roll-8*cock-2*buffer+3*seatShock+6*shoulderCatch;
  const py=(pump?-155:-172)-24*zoom-(15*rise+34*land)*move+11*proximity-8*rack+
    2.4*breath+5*up*bob-4.3*contact-10*brake+10*swY-23*arm-12*tuck-6*sl+
    (id===2?96:pump?101:109)*reach-4*remove+7*pull-7*cock-9*lift-7*shoulderCatch;
  const pz=-373-61*portrait+14*rise+14*land+43*proximity+12*rack+
    (id===2?-49:id===1?26:0)+7*side*bob+2*up*bob-84*reach-16*brake-23*tuck;
  rig.position.set(hip*px+3.5*press+sightFloat*(.85*breathingLateral+1.34*side*bob-1.61*bank)-11*mount+5*torque,
    mix(py,-model.H,aim)+5*press-274*sw+5.4*seatShock-3.1*recovery*hip+
    sightFloat*(.85*breath+.72*up*bob-.78*contact)+1.65*latch+10*mount,
    mix(pz,id===2?-336:pump?-317:-268,aim)+19*press+8*shoulderRet-18*sw+16*cock-7*latch-19*lift).multiplyScalar(.001);
  const pitch=.019-.375*proximity-(.055*rise+.085*land)*move+
    up*bob*.014+.006*breath-.013*contact-.073*brake+swY*.047-.168*arm-.045*tuck+
    .008*reach-.035*remove-.029*seatShock-.032*lift+.026*shoulderCatch;
  const azimuth=.154+.23*proximity-.073*portrait+.017*drift+
    .016*side*bob-.045*swX+.204*arm+.125*tuck+(.49+magazineTilt)*reach+.016*handArc+.042*bank;
  const cant=-.137+.39*proximity+(-.073*drift+.052*rise)*move-.116*rack+
    .01*breathingLateral+.032*side*bob+.061*swX+.28*sl+.194*arm+.166*tuck+
    .015*arm*cos(phase)*move-(.46+magazineTilt)*reach+.053*roll-.023*seatShock-.087*lift+.064*bank;
  rig.rotation.set(pitch*hip+.061*press+(.006*buffer-.019*recovery)*hip-.32*sw-.045*cock+.011*latch,
    azimuth*hip+(.006+.019*rollKick)*press+.017*torque,
    cant*hip+(.017+.056*rollKick)*press-.49*sw+.083*cock-.028*recovery*hip-.046*mount+.078*torque,'YXZ');
  if(previous<release&&flashT>=release)eject(release-previous);
  rig.visible=model.g.visible=!(id===2&&aim>=.93);
  inv.copy(rig.quaternion).invert();
  if(!pump){
   model.bolt.position.z=Math.max(holdOpen,boltCycle,pull*rack)*(id===1?39:id===2?56:49);
   // The removed magazine moves through a side arc into a retained pouch.
   // The support palm switches to the fresh magazine at the bottom of the arc.
   const old=smooth((r-.23)/.18),fresh=1-smooth((r-.44)/.25);
   const graspNew=r>.425;
   model.mag.visible=!graspNew;model.spare.visible=graspNew;
   const carried=graspNew?model.spare:model.mag;
   const travel=graspNew?fresh:old;
   guide(carrier,travel,graspNew,seat);
   carrier.updateMatrix();
   carried.position.copy(carrier.position);carried.quaternion.copy(carrier.quaternion);
   model.magGeo.setDrawRange(0,s.empty?model.emptyCount:Infinity);

   // An empty magazine falls away after release. The hand rotates in and
   // receives the fresh one from below. Retain partially loaded magazines.
   if(s.empty&&r>.345&&r<.625){
    // Release in camera space and transform back into the moving receiver.
    // The spent mag no longer changes direction with the hand's return arc.
    const spent=model.mag;
    if(dropStart<0){
     dropStart=t;
     guide(spent,smooth(.115/.18),false,0);
     dropPos.copy(spent.position).applyQuaternion(rig.quaternion).addScaledVector(rig.position,1000);
     dropSpeed.set(428,-952,-115).applyQuaternion(rig.quaternion);
     dropRot.multiplyQuaternions(rig.quaternion,spent.quaternion)
    }
    const age=Math.max(0,t-dropStart);
    spent.visible=age<.36;
    spent.position.copy(dropPos).addScaledVector(dropSpeed,age).addScaledVector(skyAxis,-4905*age*age)
     .addScaledVector(rig.position,-1000).applyQuaternion(inv);
    spent.quaternion.multiplyQuaternions(inv,dropRot);
    spent.rotateX(-5.2*age);spent.rotateZ(3.9*age)
   }else dropStart=-1;
   // The aperture is real. Track the actual camera ray through the reflex lens.
   eye.copy(rig.position).multiplyScalar(-1000).applyQuaternion(inv);
   ray.set(0,0,-1).applyQuaternion(inv);
   const plane=model.dot.position.z;
   eye.addScaledVector(ray,(plane-eye.z)/ray.z);
   const edge=id===0?Math.max(Math.abs(eye.x)/30,Math.abs(eye.y-model.H)/26):Math.hypot(eye.x,eye.y-model.H)/(id===2?23:29);
   model.dot.visible=aim>.66&&edge<1;
   model.dot.material.opacity=1-smooth((edge-.72)/.28);
   model.dot.position.set(model.dot.visible?eye.x:0,model.dot.visible?eye.y:model.H,plane);
   const offAxis=clamp(edge*.39);
   lensUp.copy(skyAxis).applyQuaternion(inv);
   lensFrame.set(lensUp.x,lensUp.y,.09+(.49*lensUp.z-.06*offAxis),.36*east.z+.06*offAxis);
   lightOffset.copy(sunView).applyQuaternion(inv);
   lensTone.set((id===2?.51:.39)*hip,.64*offAxis+.34*heat,
    (.074+clamp(lightOffset.z)*.45)*hip+.32*clamp(1-flashT*19));
   lightOffset.set(lightOffset.x*.32,lightOffset.y*.27,(.21+.38*offAxis)*(.87+.54*lightOffset.z));
   model.lens.material.opacity=id===2?.975:.102+.28*hip+.22*offAxis;
   model.lens.material.color.setHex(id===2?(climate===2?0x466aa3:0x374957):climate===2?0xaee7ff:climate===3?0xc5fdae:id===1?0x86d4c7:0xc4daef);
   model.lens.material.color.multiplyScalar(.91+.13*offAxis+.24*clamp(1-flashT*17));
   glass.offset.x=.052*Math.tanh(eye.x/43)+.015*swX+.022*drift;
   glass.offset.y=.038*Math.tanh((eye.y-model.H)/42)-.012*swY+.018*rise;
   model.dot.scale.setScalar(14+2*press);
   // Anchor the fingers to the magazine rather than keyframing through it.
   // Let go of an empty magazine before it falls. Keep following its
   // last hand-held pose until the fresh one comes up through the palm.
   glove.position.set(id===1?8:4,id===2?-30:-39,id===1?14:0).applyMatrix4(carrier.matrix);
   glove.position.x=glove.position.x*reach-45*handArc;
   glove.position.y=glove.position.y*reach-25*handArc;
   glove.position.z=mix(model.grip,glove.position.z,reach);
   const fetch=s.empty?smooth((r-.345)/.069)-smooth((r-.425)/.065):0;
   glove.position.x-=23*fetch;
   glove.rotation.set((1.39+carrier.rotation.x)*reach*(1-rack),
    -.16*handArc+carrier.rotation.y*reach,(.05+carrier.rotation.z)*reach+.1*rack);
   // The hand leaves the seated magazine, draws the charging lever and releases it.
   glove.position.x=mix(glove.position.x,-17,rack)-18*sin(rack*PI);
   glove.position.y=mix(glove.position.y,1,rack);
   glove.position.z=mix(glove.position.z,15+model.bolt.position.z,rack);
  }else{
   model.bolt.position.z=cock*72;
   const insert=smooth((feedT-.46)/.16)-smooth((feedT-.68)/.3);
   model.mag.visible=feed>0&&feed<cycles&&feedT<.64;
   model.mag.position.set(-64*remove,-55-111*remove+20*insert,-54-66*insert+30*remove);
   model.mag.rotation.set(-.26*remove+.09*insert,0,-.35*remove);
   glove.rotation.set(.06*reach+.11*insert,-.12*reach-.09*insert,.33*reach-.12*remove);
   glove.position.set(4*reach-64*remove-30*handArc,-11-26*reach-111*remove+9*seat-33*handArc,mix(model.grip+cock*72,-53,reach)+30*remove-32*insert*reach)
  }
  const planted=(1-reach)*(1-rack);
  const change=s.empty?smooth((r-.314)/.046)-smooth((r-.463)/.065):0;
  hand.morphTargetInfluences[0]=clamp(.72*handArc+.96*change+
    (pump?.49*reach*(1-remove):.65*sin(PI*rack))+.11*arm);
  hand.morphTargetInfluences[1]=(1-hand.morphTargetInfluences[0])*
   clamp((pump?.42:id===1?.78:id===2?.29:.18)*reach+.23*aim+.28*press+.55*rack);
  glove.rotation.x+=planted*(.027*contact+.018*brake-.016*press);
  glove.rotation.y+=planted*(.023*side*bob-.04*tuck);
  glove.rotation.z+=planted*(.048*arm+.056*tuck+.013*buffer);
  glove.position.y+=planted*(1.4*contact-.85*press+1.35*recovery);
  glove.position.z+=planted*(2.4*recovery-1.68*press);
  glove.updateMatrix();
  wrist.set(-89,-69,83).applyMatrix4(glove.matrix);
  // The cuffs stay attached at both ends under extreme cant. Elbow targets
  // are camera-relative so they never float into view when the gun rotates.
  elbow.set(-202+14*drift+34*reach+22*tuck,-344+32*arm-37*reach,130+32*reach-12*press).applyQuaternion(inv);
  sleeve.position.copy(wrist);sleeve.scale.y=elbow.length()/285;sleeve.quaternion.setFromUnitVectors(Y,elbow.normalize());
  upper.position.set(80,-126,217);
  elbow.set(202-23*arm,-225+23*reach,255-18*press).applyQuaternion(inv);
  upper.scale.y=elbow.length()/300;upper.quaternion.setFromUnitVectors(Y,elbow.normalize());
  // Diffused hot gas with a separate fade, thermal buildup under sustained bursts.
  for(const e of trails)if(e.p.visible){
    const sp=e.p;
    if(!e.age){
     sp.position.set(0,pump?.007:0,-.001*model.M-.047).applyQuaternion(rig.quaternion).add(rig.position);
     e.v.set(.001*e.side,.035,-.57).applyQuaternion(rig.quaternion)
    }
    const a=e.age+=dt,life=.29+heat*.18,progress=a/life;
    if(progress>=1){sp.visible=false;continue}
    const drag=Math.exp(-dt*6.7);
    sp.position.addScaledVector(e.v,(1-drag)/6.7).addScaledVector(skyAxis,dt*(.19+.17*heat+.11*progress));
    e.v.multiplyScalar(drag);
    sp.material.rotation=e.twist+(e.side<0?-1:1)*a*2.5;
    sp.material.opacity=(.31+heat*.14)*(1-progress)**2*(1-aim*.78);
    sp.scale.set((.097+progress*.28)*e.size,(.092+progress*.235)*e.size,1)
  }
  // Preserve a flash on a low-frame-rate phone without delaying or
  // repeating the mechanical release on the next update.
  const flareAge=previous===0?Math.min(.018,dt):flashT;
  const life=id===1?.039:pump?.062:.049;
  flare.visible=halo.visible=flareAge<life;cloud.visible=flashT<.38;particles.visible=flashT<.096;
  if(flare.visible){
   flare.position.set(0,pump?7:0,-model.M-65);halo.position.copy(flare.position);
   const age=flareAge/life,sz=firePower*(1-.53*aim)*(.82+.36*age);
   const width=id===1?.88:pump?.98:id===2?.73:1;
   flare.scale.set(284*sz*width,sz*(pump?271:id===2?349:310),1);halo.scale.setScalar(443*sz*width);
   flare.material.opacity=1-smooth((age-.28)/.72);
   halo.material.opacity=flare.material.opacity*(lastLight?.81:.51)
  }
  if(particles.visible){
   particles.position.set(0,0,-model.M-80-1700*flashT);
   particles.scale.setScalar((248+4380*flashT)*firePower);
   particles.material.opacity=.64*(1-clamp(flashT*10))*(1-.62*aim)
  }
  const strobe=clamp(1-flareAge*15)*Math.min(1.22,firePower);
  rim.intensity=(climate===2?3.2-oscillation:lastLight?1.45:1.74)+strobe*(lastLight?3.8:2.3);
  hard.emissive.setRGB(.017*strobe,.004*strobe,.001*strobe);
  fabric.emissive.setRGB(.024*strobe,.007*strobe,.002*strobe);
  drab.emissive.setRGB(.009*strobe,.003*strobe,.001*strobe);
  if(cloud.visible){cloud.position.set(-flashT*100,flashT*230,-model.M-72-495*flashT);cloud.scale.setScalar(133+677*flashT);cloud.material.opacity=.195*(1-flashT/.38)*(1-.66*aim);cloud.material.rotation=flashT*2.5}
  for(let h of shells)if(h.m.visible){
   const step=dt+Math.min(0,h.t);
   h.t+=dt;h.m.visible=h.t<.45;
   h.m.position.addScaledVector(h.v,step).addScaledVector(skyAxis,-4.905*step*step);
   h.v.addScaledVector(skyAxis,-9.81*step);
   h.m.rotateX(step*h.pitch);h.m.rotateZ(step*h.roll);h.m.rotateY(step*h.turn*.47);
  }
 }
 update(0,{});
 return {update,setWeapon,flash,previewModel(){return model.g}}
}
