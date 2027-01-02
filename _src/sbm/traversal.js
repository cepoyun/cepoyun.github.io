// Test a swept, radius-expanded lane. Only commit once the landing is unobstructed.
function tryVault(){
 if(m.time<p.slideReady-.97||p.reload||p.swap||p.speed<.7||p.aim>.45)return false;
 const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw);
 if(dx*p.vx+dz*p.vz<.62)return false;
 let near=Infinity,far=0,height=0,wallAt=Infinity;
 for(const b of map.blocks){
  if(b.h<=p.y+.06)continue;
  const tx=(b.x0-.34-p.x)/(dx||1e-9),tx1=(b.x1+.34-p.x)/(dx||1e-9),
        tz=(b.z0-.34-p.z)/(dz||1e-9),tz1=(b.z1+.34-p.z)/(dz||1e-9),
        l=Math.max(Math.min(tx,tx1),Math.min(tz,tz1)),r=Math.min(Math.max(tx,tx1),Math.max(tz,tz1));
  if(l>=r||r<0||l>3.25)continue;
  if(b.h-p.y>1.38){wallAt=Math.min(wallAt,l);continue}
  if(l<near){near=l;far=r;height=b.h}
 }
 if(near>.98||far>3.02||far+.14>=wallAt||p.y>.08)return false;
 const length=far+.14,x=p.x+length*dx,z=p.z+length*dz;
 if(Math.max(Math.abs(x),Math.abs(z))>(map.limit?map.limit-.6:36.4)||map.blocks.some(b=>Math.abs(b.x-x)<b.w/2+.32&&Math.abs(b.z-z)<b.d/2+.32))return false;
 // Never clip a second, taller obstacle overlapping the path.
 for(const b of map.blocks)if(b.h>height)for(let i=1;i<=18;i++){
  if(Math.abs(b.x-(p.x+length*dx*i/18))<b.w/2+.34&&Math.abs(b.z-(p.z+length*dz*i/18))<b.d/2+.34)return false
 }
 p.vault={x:p.x,z:p.z,dx,dz,height,length,duration:.45+.077*length,t:0};
 p.ground=false;p.run=p.sprint=p.weight=0;p.slideReady=m.time+.8;S.cue('vault');return true
}
function vaultTick(dt){
 const a=p.vault;a.t+=dt;
 const f=clamp(a.t/a.duration),ease=u=>{u=clamp(u);return u*u*(3-2*u)};
 const q=ease((f-.24)/.55),v=clamp((f-.24)/.55),y=p.y;
 p.vaultWeight=Math.sin(pi*f);
 p.x=a.x+q*a.dx*a.length;p.z=a.z+q*a.dz*a.length;
 p.speed=6*v*(1-v)*a.length/(.55*a.duration);
 p.y=(a.height+.045)*(ease(f/.24)-ease((f-.79)/.21))+.11*p.vaultWeight;
 p.eye=p.y+1.62-.47*p.vaultWeight;p.vy=(p.y-y)/dt;
 if(f>=1){
  p.vault=null;p.ground=true;p.vy=p.y=p.vaultWeight=0;p.vx=2.45*a.dx;p.vz=2.45*a.dz;
  land(.72);p.bob=p.gait*tau
 }
}
