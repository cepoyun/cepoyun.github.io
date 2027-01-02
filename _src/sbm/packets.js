// Negotiated v1 format for high frequency messages only. Every snapshot is
// self contained, so a slow connection can omit *any* intermediate frame.
// Multibyte fields use network byte order. The final report and trigger
// events always keep their original reliable JSON representation.
function packMotion(msg){
 const move=msg.k==='move',list=msg.list;
 let size=move?18:4;
 if(!move)for(const q of list){
  size+=20+(q[2]?3:0)+(q[3]?3:0)+(q[5]||q[6]||q[7]||q[9]||q[11]?11:0)
 }
 const data=new DataView(new ArrayBuffer(size));let i=0;
 function u8(n){data.setUint8(i++,n)}
 function u16(n){data.setUint16(i,n);i+=2}
 function u24(n){u8(n>>>16);u16(n)}
 function pose(a){
  // Life, gun and airborne together. Position resolution 2 mm or better.
  u8(a[0]|a[7]<<4|a[11]<<6);
  u16(Math.round(a[1]*500));u16(Math.round(a[2]*1000));u16(Math.round(a[3]*500));
  u16(Math.round(a[4]*1000));u16(Math.round(a[5]*1000));
  u8(Math.round(a[6]*255));u8(Math.round(a[8]*255));u8(Math.round(a[9]*255));
  u8(Math.round(a[10]*255));u8(Math.round(a[12]*255));u8(Math.round(a[13]*255))
 }
 if(move){u8(0xd1);pose(msg.a)}
 else{
  u8(0xd2);u24(msg.t);
  for(const q of list){
   pose(q[0]);u16(Math.round(q[1]*100));
   const stats=q[5]||q[6]||q[7]||q[9]||q[11];
   u8((q[4]?1:0)|(q[2]?2:0)|(q[3]?4:0)|(stats?8:0));
   if(q[2])u24(Math.round(q[2]*1000));
   if(q[3])u24(Math.round(q[3]*1000));
   if(stats){
    u8(q[5]);u8(q[6]);u8(q[7]);u8(q[8]);u16(q[9]);u16(q[10]);u24(Math.round(q[11]*100))
   }
  }
 }
 return data.buffer
}
function unpackMotion(raw,host,count){
 if(!raw||!Number.isInteger(count)||count<2||count>8)return;
 const n=raw.byteLength;
 if(host?n!==18:n<4+20*count||n>4+37*count)return;
 let i=0,data;
 try{
  data=ArrayBuffer.isView(raw)?new DataView(raw.buffer,raw.byteOffset,n):new DataView(raw)
 }catch{return}
 function u8(){return data.getUint8(i++)}
 function u16(){const v=data.getUint16(i);i+=2;return v}
 function s16(){const v=data.getInt16(i);i+=2;return v}
 function u24(){return u8()*65536+u16()}
 function pose(){
  const bits=u8();
  return [bits&15,s16()/500,u16()/1000,s16()/500,s16()/1000,s16()/1000,
   u8()/255,bits>>4&3,u8()/255,u8()/255,u8()/255,bits>>6,u8()/255,u8()/255]
 }
 if(host)return u8()===0xd1?{k:'move',a:pose()}:undefined;
 if(u8()!==0xd2)return;
 const t=u24(),list=[];
 for(let j=0;j<count;j++){
  if(i+20>n)return;
  const a=pose(),hp=u16()/100,flags=u8();
  if(flags>15||i+(flags&2?3:0)+(flags&4?3:0)+(flags&8?11:0)>n)return;
  const q=[a,hp,flags&2?u24()/1000:0,flags&4?u24()/1000:0,flags&1,0,0,0,0,0,0,0];
  if(flags&8){
   q[5]=u8();q[6]=u8();q[7]=u8();q[8]=u8();q[9]=u16();q[10]=u16();q[11]=u24()/100
  }
  list.push(q)
 }
 // onlineReceive still validates positions, age, score, health and player.
 if(i===n)return {k:'sync',t,list}
}
