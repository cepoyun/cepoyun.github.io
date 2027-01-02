// Lobby playlist. Share the effects context but keep an independent volume bus.
// Use the audio clock for the hand-off, not the rendering loop or wall time.
const menuTitles=['İlk Işık','Gece Nöbeti'];
function makeMenuMusic(ctx,master){
 const bus=ctx.createGain(),voices=new Set();
 bus.gain.value=0;bus.connect(master);
 let enabled=false,choice=0,epoch=0,offset=0,request,timer,failed=false;
 const now=()=>ctx.currentTime;
 const current=()=>[...voices].reverse().find(v=>v.start<=now()&&v.end>now());
 function status(){
  const label=$('musicTitle');
  if(!label)return;
  const track=current();
  label.textContent=failed?'Müzik yüklenemedi':menuTitles[track?.id??choice]
 }
 function stopVoice(v,seconds){
  const t=now(),gain=v.fade.gain;
  if(v.start>t||!seconds){v.node.stop();return}
  if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);
  else{const value=gain.value;gain.cancelScheduledValues(t);gain.setValueAtTime(value,t)}
  gain.linearRampToValueAtTime(0,t+seconds);
  v.node.stop(t+seconds+.01)
 }
 function reset(fade){
  ++epoch;clearTimeout(timer);request?.abort();request=null;
  for(const v of voices)stopVoice(v,fade);
  voices.clear()
 }
 function schedule(id,buffer,from,previous,automatic){
  const t=now(),fade=ctx.createGain(),node=ctx.createBufferSource();
  let start=t+.02,length=previous?.end-t>0?.48:.75;
  if(automatic&&previous){
   start=Math.max(start,previous.end-2.4);
   length=clamp(previous.end-start,.08,2.4)
  }
  if(previous&&previous.end>start){
   // Both decoded snippets overlap only during a gentle transition.
   const old=previous.fade.gain;
   if(start>previous.start+previous.fadeIn){
    old.setValueAtTime(1,start);
    old.linearRampToValueAtTime(0,start+length);
    previous.node.stop(start+length+.01)
   }else stopVoice(previous,length)
  }
  const v={node,id,fade,start,end:start+buffer.duration-from,from,fadeIn:length};
  node.buffer=buffer;node.connect(fade);fade.connect(bus);
  fade.gain.setValueAtTime(0,start);fade.gain.linearRampToValueAtTime(1,start+length);
  voices.add(v);
  node.onended=()=>{
   voices.delete(v);node.disconnect();fade.disconnect();
   if(enabled)status()
  };
  node.start(start,from);
  const token=epoch;
  timer=setTimeout(()=>{
   if(token!==epoch)return;
   choice=id;status();
   timer=setTimeout(()=>{if(token===epoch)load(1-id,0,true)},Math.max(0,(v.end-now()-7)*1000))
  },Math.max(1,(start-t)*1000+40))
 }
 async function load(id,from,automatic,retry=true){
  const token=++epoch,abort=new AbortController();
  request=abort;
  const timeout=setTimeout(()=>abort.abort(),15000);
  try{
   // The offline edition contains the same two MP3 files as data URLs.
   const url=$('home').dataset['watch'+(id+1)];
   const res=await fetch(url,{signal:abort.signal});
   if(!res.ok)throw Error('Music asset unavailable');
   const data=await res.arrayBuffer();
   if(token!==epoch)return;
   const buffer=await ctx.decodeAudioData(data);
   if(token!==epoch)return;
   const prev=current();
   failed=false;
   schedule(id,buffer,from<buffer.duration-3?from:0,prev,automatic);
   if(!prev)choice=id;
   status()
  }catch{
   if(token!==epoch||!enabled)return;
   // A single missing asset should not silence the other track or the effects.
   if(retry)load(1-id,0,automatic,false);
   else{failed=true;status()}
  }finally{
   clearTimeout(timeout);if(request===abort)request=null
  }
 }
 function update(volume,next=false,hidden=false){
  const gain=bus.gain;
  gain.cancelScheduledValues(now());gain.setTargetAtTime(volume,now(),.035);
  if(volume<=0){
   if(enabled){
    const playing=current();
    if(playing){choice=playing.id;offset=playing.from+now()-playing.start}
    enabled=false;reset(hidden?0:.16)
   }
   if(next){choice=1-choice;offset=0;failed=false}
  }else if(!enabled||next){
   const playing=current();
   if(next){
    choice=1-(playing?.id??choice);offset=0;
    clearTimeout(timer);request?.abort();
    // Cancel a pre-scheduled crossfade when manually skipping.
    for(const v of voices)if(v!==playing){stopVoice(v,.12);voices.delete(v)}
   }
   enabled=true;failed=false;load(choice,offset,false);offset=0
  }
  status()
 }
 return update
}
