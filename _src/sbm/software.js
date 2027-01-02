// Depth-buffered CPU fallback for WebViews without a GPU context.
// Uses the actual map, skinned actors, first-person models and cameras.
function softwareView(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 const cv=new T.Matrix4(),mv=new T.Matrix4(),v=new T.Vector3(),tmp=new T.Vector3(),textures=new WeakMap(),cache=new WeakMap();
 let w=0,h=0,im,pix,depth,eye,zoom,near,hand=false;
 const r={cpu:true,shadowMap:{},capabilities:{getMaxAnisotropy(){return 1}},info:{reset(){}},setSize,clear(){},clearDepth(){depth.fill(0)},render};
 function setSize(a,b){
 const k=Math.min(1,Math.sqrt([94000,185000,310000][prefs.quality]/(a*b)));
 const width=Math.max(1,Math.round(a*k)),height=Math.max(1,Math.round(b*k));
 if(width===w&&height===h)return;
 w=canvas.width=width;h=canvas.height=height;
 im=ctx.createImageData(w,h);pix=new Uint32Array(im.data.buffer);depth=new Float32Array(w*h)
 }
 const rgb=(r,g,b)=>0xff000000|Math.min(255,r)|Math.min(255,g)<<8|Math.min(255,b)<<16;
 function bg(){
 depth.fill(0);
 const dusk=prefs.dusk,ice=prefs.region===4,city=prefs.region===2,jungle=prefs.region===3,mid=h*.5+zoom*Math.tan(camera.rotation.x);
 for(let y=0;y<h;y++){
 const t=clamp((mid-y)/(h*.64));
 const c=city?(dusk?rgb(35-t*25,45-t*25,80-t*42):rgb(92-t*60,116-t*68,149-t*82)):jungle&&!dusk?rgb(200-117*t,231-66*t,225-38*t):y>mid?rgb(44,119,143):ice?(dusk?rgb(146-125*t,173-132*t,204-126*t):rgb(212-97*t,225-83*t,242-71*t)):dusk?rgb(255-187*t,172-92*t,104+21*t):rgb(214-151*t,232-107*t,242-49*t);
 pix.fill(c,y*w,y*w+w)
 }}
 function texture(m){
 const t=m.map;if(!t?.image?.getContext)return null;
 if(!textures.has(t)){
 let {width:a,height:b}=t.image;
 textures.set(t,{data:t.image.getContext('2d').getImageData(0,0,a,b).data,a,b})
 }
 return textures.get(t)
 }
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 let tex,red,green,blue,scan,alpha;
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
 function cross(a,b){const f=(near-a.z)/(b.z-a.z);return proj(mix(a.x,b.x,f),mix(a.y,b.y,f),near,mix(a.u,b.u,f),mix(a.v,b.v,f))}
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
 const solid=rgb(red,green,blue);
 for(let y=ly;y<=ry;y++){
 let u=dx0*(lx-x2)+dy0*(y-y2),v=dx1*(lx-x2)+dy1*(y-y2),i=y*w+lx;
 for(let x=lx;x<=rx;x++,i++,u+=dx0,v+=dx1){
 if(u<-.00001||v<-.00001||u+v>1.00001)continue;
 const ea=az*u,eb=bz*v,ec=cz*(1-u-v),z=ea+eb+ec;
 if(z<=depth[i]&&!scan)continue;
 let col=solid;
 if(tex){
 const s=(a.u*ea+b.u*eb+c.u*ec)/z,t=(a.v*ea+b.v*eb+c.v*ec)/z;
 const j=4*((tex.b-1-Math.floor((t-Math.floor(t))*tex.b))*tex.a+Math.floor((s-Math.floor(s))*tex.a)),d=tex.data;
 if(d[j+3]<84)continue;
 col=rgb(red*d[j]/255,green*d[j+1]/255,blue*d[j+2]/255)
 }
 if(alpha<.95){
 const k=pix[i];col=rgb(mix(k&255,col&255,alpha),mix((k>>8)&255,(col>>8)&255,alpha),mix((k>>16)&255,(col>>16)&255,alpha))
 }
 if(!scan)depth[i]=z;pix[i]=col
 }}
 }
 function mesh(o){
 if(!o.isMesh||o.isInstancedMesh||o.material?.isShaderMaterial)return;
 const mat=o.material,g=o.geometry;if(!mat||mat.visible===false||mat.opacity<.12)return;
 if(!hand&&g.boundingSphere&&g.boundingSphere.radius<12&&!frustum.intersectsObject(o))return;
 const attr=g.attributes,count=attr.position.count,index=g.index?.array,uv=attr.uv,col=mat.vertexColors?attr.color:null;
 mv.multiplyMatrices(cv,o.matrixWorld);
 if(!g.boundingSphere)g.computeBoundingSphere();
 let a=cache.get(g);if(!a){a=Array.from({length:count},(_,i)=>proj(0,0,0,uv?.getX(i)||0,uv?.getY(i)||0));cache.set(g,a)}
 const fx=.5*w/zoom,fy=.5*h/zoom;
 const useSkin=o.isSkinnedMesh&&o.bindMode==='attached';
 if(useSkin)skinPalette(o);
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
 const light=mat.isMeshBasicMaterial?1:clamp(.75+.35*(-.48*nx+.76*ny+.45*nz)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1),.48,1.15);
 const k=255*light;
 const neon=prefs.region===2&&!hand&&!o.isSkinnedMesh&&!mat.isMeshBasicMaterial;
 red=k*Math.sqrt(m.r*(col?col.getX(j):1));green=k*Math.sqrt(m.g*(col?col.getY(j):1))*(prefs.dusk?.88:1);blue=k*Math.sqrt(m.b*(col?col.getZ(j):1))*(prefs.dusk?.78:1);
 if(neon){red*=prefs.dusk?.58:.77;green*=.92;blue*=prefs.dusk?1.27:1.09}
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
 hand=scene===viewScene;zoom=h*.5/Math.tan(cam.fov*Math.PI/360);near=cam.near;
 cam.updateMatrixWorld(true);cv.copy(cam.matrixWorldInverse);scene.updateMatrixWorld(true);frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cv));
 const bench=scene.userData.showcase;
 if(bench){depth.fill(0);pix.fill(rgb(36,52,66))}else if(!hand)bg();
 scene.traverseVisible(o=>{if(o.isLOD)o.update(cam);if(o.isMesh)mesh(o)});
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
  if(prefs.region===2){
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
