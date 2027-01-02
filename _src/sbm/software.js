// Depth-buffered CPU fallback for WebViews without a GPU context.
// Uses the actual map, skinned actors, first-person models and cameras.
function softwareView(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 const cv=new T.Matrix4(),mv=new T.Matrix4(),v=new T.Vector3(),tmp=new T.Vector3(),textures=new WeakMap(),cache=new WeakMap();
 let climate=0,w=0,h=0,im,pix,depth,zoom,near,hand=false,bench=false,requestedW=0,requestedH=0;
 const r={cpu:true,shadowMap:{},capabilities:{getMaxAnisotropy(){return 1}},info:{reset(){}},setSize,clear(){},clearDepth(){depth.fill(0)},render};
 function setSize(a,b){
 // Inspection renders only on changes. Reserve the extra face detail for this static view.
 requestedW=a;requestedH=b;
 const pixels=(bench?[340000,610000,930000]:[94000,185000,310000])[prefs.quality];
 const k=Math.min(1,Math.sqrt(pixels/(a*b)));
 const width=Math.max(1,Math.round(a*k)),height=Math.max(1,Math.round(b*k));
 if(width===w&&height===h)return;
 w=canvas.width=width;h=canvas.height=height;
 im=ctx.createImageData(w,h);pix=new Uint32Array(im.data.buffer);depth=new Float32Array(w*h)
 }
 const rgb=(r,g,b)=>0xff000000|Math.min(255,r)|Math.min(255,g)<<8|Math.min(255,b)<<16;
 function bg(){
 depth.fill(0);
 const dusk=prefs.dusk,ice=climate===4,city=climate===2,jungle=climate===3,pine=climate===6,solar=climate===7,mid=h*.5+zoom*Math.tan(camera.rotation.x);
 for(let y=0;y<h;y++){
 const t=clamp((mid-y)/(h*.64));
 const c=pine?(dusk?rgb(246-192*t,183-99*t,138-41*t):rgb(218-116*t,228-90*t,226-75*t)):
 solar?(dusk?rgb(255-188*t,163-83*t,85+30*t):rgb(247-185*t,237-94*t,218-13*t)):city?(dusk?rgb(35-t*25,45-t*25,80-t*42):rgb(92-t*60,116-t*68,149-t*82)):jungle&&!dusk?rgb(200-117*t,231-66*t,225-38*t):y>mid?rgb(44,119,143):ice?(dusk?rgb(146-125*t,173-132*t,204-126*t):rgb(212-97*t,225-83*t,242-71*t)):dusk?rgb(255-187*t,172-92*t,104+21*t):rgb(214-151*t,232-107*t,242-49*t);
 pix.fill(c,y*w,y*w+w)
 }}
 function texture(m){
 const t=m.map;if(!t?.image?.getContext)return null;
 if(!textures.has(t)||textures.get(t).version!==t.version){
 let {width:a,height:b}=t.image;
 textures.set(t,{version:t.version,data:t.image.getContext('2d').getImageData(0,0,a,b).data,a,b})
 }
 return textures.get(t)
 }
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 let tex,red,green,blue,scan,alpha,portrait=false;
 // A small textile swatch, generated once in bind space. No simulation RNG.
 const swatch=new Float32Array(128*128);
 for(let j=0,seed=347;j<swatch.length;j++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const x=j&127,y=j>>7;
  swatch[j]=(seed/4294967296-.5)*.122+.038*Math.sin((x+y)*1.571)+.023*Math.cos((x+y*2)*.638)
 }
 // View-space warm key, cool rim and rough specular lobes. Work is restricted
 // to nearby rigged meshes, independent of the cost of drawing the terrain.
 function shade(q,i,mat,norm,colors,pos,kit){
  const j=3*i,k=4*i,a=norm[j],b=norm[j+1],c=norm[j+2];
  let nx=mat[0]*a+mat[4]*b+mat[8]*c,ny=mat[1]*a+mat[5]*b+mat[9]*c,nz=mat[2]*a+mat[6]*b+mat[10]*c;
  const normInv=1/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-10);
  nx*=normInv;ny*=normInv;nz*=normInv;
  const cloth=kit[k]/255,gloss=kit[k+1]/255,patch=kit[k+2]/255,skin=kit[k+3]>220;
  const key=Math.max(0,.45*nx+.59*ny+.668*nz),sky=.5+.5*ny;
  const facing=clamp((-nx*q.x-ny*q.y+nz*q.z)/Math.sqrt(q.x*q.x+q.y*q.y+q.z*q.z+1e-8));
  const wrap=1-facing;
  const rim=wrap*wrap*Math.max(0,.28-.64*nx+.2*ny);
  const spec=Math.max(0,.241*nx+.353*ny+.904*nz);
  const s2=spec*spec,s8=s2*s2*s2*s2,s32=s8*s8*s8*s8;
  const skinTex=skin||q.u>.001||q.v>.001;
  const bounce=skinTex?.765+.311*key+.073*sky:.455+.51*key+.235*sky;
  const light=patch?.82+.15*key:bounce;
  const shine=skinTex?s8*3.2:s8*5+s32*(13+86*gloss)+gloss*gloss*(11+69*Math.max(0,ny));
  const edge=rim*(skinTex?36:42+39*gloss)*(bench?1.24:1);
  const city=!bench&&climate===2,dusk=!bench&&!city&&prefs.dusk;
  const r=255*Math.sqrt(colors[j]),g=255*Math.sqrt(colors[j+1]),bl=255*Math.sqrt(colors[j+2]);
  const fill=sky*.045;
  q.r=r*(light+(city?-.069:dusk?.085:.064*key-.019))+edge*.46+shine;
  q.g=g*(light+(dusk?-.021:0))+edge*.81+shine*.98;
  q.b=bl*(light+(city?.105:dusk?-.084:fill-.082*key))+edge+shine*.96;
  q.tx=543*(pos[j]+pos[j+2]*.71);q.ty=543*(pos[j+1]+pos[j+2]*.41);
  q.noise=skinTex?0:(.37+.63*cloth)*(bench?1:.58);
 }
 function texel(data,off,row,fx,fy){
  return mix(mix(data[off],data[off+4],fx),mix(data[off+row],data[off+row+4],fx),fy)
 }
 // Use one bilinear sample on the projected face only. Uniform UVs elsewhere
 // refer to the atlas's white patch; skipping that lookup protects frame time.
 function rigTri(a,b,c,lx,rx,ly,ry,x2,y2,dx0,dy0,dx1,dy1,az,bz,cz){
  const uv=tex&&(a.u>.001||a.v>.001||b.u>.001||b.v>.001||c.u>.001||c.v>.001);
  const grain=a.noise;
  for(let y=ly;y<=ry;y++){
   let u=dx0*(lx-x2)+dy0*(y-y2),v=dx1*(lx-x2)+dy1*(y-y2),i=y*w+lx;
   for(let x=lx;x<=rx;x++,i++,u+=dx0,v+=dx1){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const ea=az*u,eb=bz*v,ec=cz*(1-u-v),z=ea+eb+ec;
    if(z<=depth[i])continue;
    const inv=1/z;
    let r=(a.r*ea+b.r*eb+c.r*ec)*inv,g=(a.g*ea+b.g*eb+c.g*ec)*inv,bv=(a.b*ea+b.b*eb+c.b*ec)*inv;
    if(uv){
     const s=clamp((a.u*ea+b.u*eb+c.u*ec)*inv*tex.a-.5,0,tex.a-1.001);
     const t=clamp((1-(a.v*ea+b.v*eb+c.v*ec)*inv)*tex.b-.5,0,tex.b-1.001);
     const sx=s|0,ty=t|0,p=(sx+ty*tex.a)*4,d=tex.data,row=4*tex.a;
     if(d[p+3]<84)continue;
     r*=texel(d,p,row,s-sx,t-ty)/255;g*=texel(d,p+1,row,s-sx,t-ty)/255;bv*=texel(d,p+2,row,s-sx,t-ty)/255
    }else if(grain){
     const s=Math.floor((a.tx*ea+b.tx*eb+c.tx*ec)*inv)&127,t=Math.floor((a.ty*ea+b.ty*eb+c.ty*ec)*inv)&127;
     const f=1+grain*swatch[s+(t<<7)];
     r*=f;g*=f;bv*=f
    }
    depth[i]=z;pix[i]=rgb(r,g,bv)
   }
  }
 }
 // Soft contact shadows around equipment, straps and the helmet brim. A
 // depth-difference cutoff avoids dark outlines against empty background.
 function occlude(){
  const d=Math.max(3,h*.014|0),view=new Int32Array([d,-d,w*d,-w*d,(w+1)*d,(w-1)*d,(1-w)*d,-(w+1)*d]);
  for(let y=d;y<h-d;y++)for(let i=y*w+d,end=(y+1)*w-d;i<end;i++){
   const z=depth[i];if(!z)continue;
   const scale=1/(z*z);
   let ao=0;
   for(let t=0;t<8;t++){
    const diff=(depth[i+view[t]]-z)*scale;
    if(diff>.012&&diff<.225)ao+=Math.min(1,(diff-.012)*48)*(1-diff*4.44)
   }
   if(ao>0){const v=pix[i],k=1-ao*.069;pix[i]=rgb((v&255)*k,((v>>8)&255)*k,((v>>16)&255)*k)}
  }
 }
 // The actor rig is bound to identity. Compute the bone palette once for each pose.
 const palette=[],composite=new T.Matrix4();
 function skinPalette(o){
  const s=o.skeleton;
  for(let i=0;i<s.bones.length;i++){
   const mat=palette[i]||(palette[i]=new T.Matrix4());
   composite.multiplyMatrices(s.bones[i].matrixWorld,s.boneInverses[i]);
   mat.multiplyMatrices(cv,composite).multiply(o.bindMatrix);
  }
 }
 const proj=(x,y,z,u,v)=>({x,y,z,u,v});
 function cross(a,b){
  const f=(near-a.z)/(b.z-a.z),q=proj(mix(a.x,b.x,f),mix(a.y,b.y,f),near,mix(a.u,b.u,f),mix(a.v,b.v,f));
  if(portrait){
   q.r=mix(a.r,b.r,f);q.g=mix(a.g,b.g,f);q.b=mix(a.b,b.b,f);
   q.tx=mix(a.tx,b.tx,f);q.ty=mix(a.ty,b.ty,f);q.noise=a.noise
  }
  return q
 }
 function drawTri(a,b,c){
 const az=1/a.z,bz=1/b.z,cz=1/c.z;
 const x0=w*.5+a.x*zoom*az,x1=w*.5+b.x*zoom*bz,x2=w*.5+c.x*zoom*cz;
 const y0=h*.5-a.y*zoom*az,y1=h*.5-b.y*zoom*bz,y2=h*.5-c.y*zoom*cz;
 const lx=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),rx=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)));
 const ly=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),ry=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)));
 if(lx>rx||ly>ry)return;
 const area=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);
 if(Math.abs(area)<.05)return;
 const dx0=(y1-y2)/area,dy0=(x2-x1)/area,dx1=(y2-y0)/area,dy1=(x0-x2)/area;
 if(portrait)return rigTri(a,b,c,lx,rx,ly,ry,x2,y2,dx0,dy0,dx1,dy1,az,bz,cz);
 const solid=rgb(red,green,blue);
 for(let y=ly;y<=ry;y++){
 let u=dx0*(lx-x2)+dy0*(y-y2),v=dx1*(lx-x2)+dy1*(y-y2),i=y*w+lx;
 for(let x=lx;x<=rx;x++,i++,u+=dx0,v+=dx1){
 if(u<-.00001||v<-.00001||u+v>1.00001)continue;
 const ea=az*u,eb=bz*v,ec=cz*(1-u-v),z=ea+eb+ec;
 if(z<=depth[i]&&!scan)continue;
 let col=solid,opacity=alpha;
 if(tex){
 const s=(a.u*ea+b.u*eb+c.u*ec)/z,t=(a.v*ea+b.v*eb+c.v*ec)/z;
 const j=4*((tex.b-1-Math.floor((t-Math.floor(t))*tex.b))*tex.a+Math.floor((s-Math.floor(s))*tex.a)),d=tex.data;
 if(alpha<.95){opacity*=d[j+3]/255;if(opacity<.02)continue}
 else if(d[j+3]<84)continue;
 col=rgb(red*d[j]/255,green*d[j+1]/255,blue*d[j+2]/255)
 }
 if(opacity<.95){
 const k=pix[i];col=rgb(mix(k&255,col&255,opacity),mix((k>>8)&255,(col>>8)&255,opacity),mix((k>>16)&255,(col>>16)&255,opacity))
 }
 if(!scan)depth[i]=z;pix[i]=col
 }}
 }
 function mesh(o){
 if(!o.isMesh||o.isInstancedMesh||o.material?.isShaderMaterial)return;
 const mat=o.material,g=o.geometry;if(!mat||mat.visible===false||mat.opacity<.12)return;
 if(!hand&&g.boundingSphere&&(g.boundingSphere.radius<12||o.userData.veyraChunk)&&!frustum.intersectsObject(o))return;
 const attr=g.attributes,count=attr.position.count,index=g.index?.array,uv=attr.uv,col=mat.vertexColors?attr.color:null;
 mv.multiplyMatrices(cv,o.matrixWorld);
 if(!g.boundingSphere)g.computeBoundingSphere();
 let a=cache.get(g);if(!a){a=Array.from({length:count},(_,i)=>proj(0,0,0,uv?.getX(i)||0,uv?.getY(i)||0));cache.set(g,a)}
 const fx=.5*w/zoom,fy=.5*h/zoom;
 const useSkin=o.isSkinnedMesh&&o.bindMode==='attached';
 if(useSkin)skinPalette(o);
 portrait=!!(useSkin&&attr.kit&&attr.normal&&col&&mat.opacity>=.95&&(bench||mv.elements[14]>-7.5));
 const joints=attr.skinIndex?.array,weights=attr.skinWeight?.array,pos=attr.position.array;
 for(let i=0;i<count;i++){
 if(useSkin){
  const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];let X=0,Y=0,Z=0;
  for(let k=i*4;k<i*4+4;k++){
   const s=weights[k];if(!s)continue;
   const t=palette[joints[k]].elements;
   X+=s*(x*t[0]+y*t[4]+z*t[8]+t[12]);Y+=s*(x*t[1]+y*t[5]+z*t[9]+t[13]);Z+=s*(x*t[2]+y*t[6]+z*t[10]+t[14]);
  }
  v.set(X,Y,Z)
 }else{
  if(o.isSkinnedMesh)o.getVertexPosition(i,v);else v.fromBufferAttribute(attr.position,i);
  v.applyMatrix4(mv)
 }
 const q=a[i];q.x=v.x;q.y=v.y;q.z=-v.z;
 if(portrait)shade(q,i,palette[joints[i*4]].elements,attr.normal.array,col.array,pos,attr.kit.array);
 q.flags=(q.z<near?1:0)|(q.x>q.z*fx?2:0)|(q.x< -q.z*fx?4:0)|(q.y>q.z*fy?8:0)|(q.y< -q.z*fy?16:0)
 }
 scan=mat.depthFunc===T.GreaterDepth;alpha=mat.opacity??1;
 tex=uv?texture(mat):null;
 const n=index?.length||count,m=mat.color||{r:1,g:1,b:1};
 for(let i=0;i<n;i+=3){
 const j=index?index[i]:i,A=a[j],B=a[index?index[i+1]:i+1],C=a[index?index[i+2]:i+2];
 if(A.flags&B.flags&C.flags)continue;
 const x=B.x-A.x,y=B.y-A.y,z=A.z-B.z,X=C.x-A.x,Y=C.y-A.y,Z=A.z-C.z;
 const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
 if(mat.side===T.FrontSide&&nx*A.x+ny*A.y-nz*A.z>=0)continue;
 if(!portrait){
 const light=mat.isMeshBasicMaterial?1:clamp(.75+.35*(-.48*nx+.76*ny+.45*nz)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1),.48,1.15);
 const k=255*light;
 const neon=climate===2&&!hand&&!o.isSkinnedMesh&&!mat.isMeshBasicMaterial;
 red=k*Math.sqrt(m.r*(col?col.getX(j):1));green=k*Math.sqrt(m.g*(col?col.getY(j):1))*(prefs.dusk?.88:1);blue=k*Math.sqrt(m.b*(col?col.getZ(j):1))*(prefs.dusk?.78:1);
 if(neon){red*=prefs.dusk?.58:.77;green*=.92;blue*=prefs.dusk?1.27:1.09}
 }
 if(Math.min(A.z,B.z,C.z)>=near)drawTri(A,B,C);
 else{
 const clipped=[];let last=C;
 for(const v of [A,B,C]){
 if((last.z>=near)!==(v.z>=near))clipped.push(cross(last,v));
 if(v.z>=near)clipped.push(v);last=v
 }
 if(clipped.length>2)drawTri(clipped[0],clipped[1],clipped[2]);
 if(clipped.length===4)drawTri(clipped[0],clipped[2],clipped[3])
 }
 }
 }
 function render(scene,cam){
 if(bench!==!!scene.userData.showcase){bench=!!scene.userData.showcase;setSize(requestedW,requestedH)}
 climate=!bench&&scene.userData?.climate!=null?scene.userData.climate:prefs.region;hand=scene===viewScene;zoom=h*.5/Math.tan(cam.fov*Math.PI/360);near=cam.near;
 cam.updateMatrixWorld(true);cv.copy(cam.matrixWorldInverse);scene.updateMatrixWorld(true);frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cv));
 
 if(bench){depth.fill(0);pix.fill(rgb(36,52,66))}else if(!hand)bg();
 scene.traverseVisible(o=>{if(o.isLOD)o.update(cam);if(o.isMesh)mesh(o)});
 if(bench)occlude();
 if(!bench&&!hand){
  // Match the GPU fog colour and keep the actor and close cover crisp.
  const fog=scene.fog;
  if(fog){
   const c=fog.color,col=rgb(255*Math.sqrt(c.r),255*Math.sqrt(c.g),255*Math.sqrt(c.b));
   const r=col&255,g=(col>>8)&255,b=(col>>16)&255,d=fog.density*fog.density*1.32;
   for(let i=0;i<depth.length;i++){
    const z=depth[i];if(!z||z>.2)continue;
    const f=Math.min(.91,d/(z*z+d)),px=pix[i];
    pix[i]=rgb(mix(px&255,r,f),mix((px>>8)&255,g,f),mix((px>>16)&255,b,f))
   }
  }
  if(climate===2){
   for(let j=0;j<115;j++){
    const x=((j*379.13-m.time*23)%w+w)%w|0,y=(j*171.7+m.time*(255+j%8*37))%h|0;
    for(let q=0;q<5&&y+q<h;q++){
     const i=(y+q)*w+x,k=pix[i],a=.17-.028*q;
     pix[i]=rgb(mix(k&255,173,a),mix((k>>8)&255,207,a),mix((k>>16)&255,253,a))
    }
   }
  }
 }
 if(!bench&&!hand&&smoke?.r>.1){
 tmp.set(smoke.x,1.5,smoke.z).applyMatrix4(cv);
 if(tmp.z<-.2){const r=zoom*smoke.r/-tmp.z,cx=w/2-zoom*tmp.x/tmp.z,cy=h/2+zoom*tmp.y/tmp.z;
 for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(h,cy+r);y++)for(let x=Math.max(0,Math.floor(cx-r));x<Math.min(w,cx+r);x++){
 const t=((x-cx)**2+(y-cy)**2)/(r*r);if(t>1||depth[w*y+x]>1/Math.max(.1,-tmp.z-smoke.r))continue;
 let b=195-t*50+9*Math.sin(.1*x+.06*y+m.time);pix[w*y+x]=rgb(b,b+6,b+9)
 }}
 }
 if(bench||hand||m.third||m.dead||p.gun===2&&p.aim>.93)ctx.putImageData(im,0,0)
 }
 return r
}
