// Run with node test-gyro.cjs or require from test.cjs. No real device or browser required.
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const gyro=new vm.Script(readFileSync(join(__dirname,'gyro.js'),'utf8')+
 '\n;({gyroSettings,attachGyroSettings,gyroTick,gyroStart,gyroStop})',{filename:'gyro.js'});

function harness({prefs={},sensor={},secure=true,angle=0}={}){
 let now=0,serial=0;
 const timers=new Map(),nodes={},notices=[],listeners=new Set();
 function schedule(fn,delay,repeat=false){
  timers.set(++serial,{fn,at:now+delay,repeat:repeat?delay:0});
  return serial
 }
 function advance(ms){
  const end=now+ms;
  for(;;){
   const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];
   if(!next)break;
   const [id,t]=next;now=t.at;
   if(t.repeat)t.at+=t.repeat;else timers.delete(id);
   t.fn()
  }
  now=end
 }
 const c=vm.createContext({
  prefs,state:'home',panel:'settings',editing:false,ads:false,m:{},
  p:{yaw:0,pitch:0,hp:100,aim:0,sx:0,sy:0,gun:0},
  document:{hidden:false},save(){},clamp:(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),mix:(a,b,f)=>a+(b-a)*f,
  notice:text=>notices.push(text),$:(id)=>nodes[id]??={classList:{toggle(){}},setAttribute(){}},
  window:{
   DeviceMotionEvent:sensor,isSecureContext:secure,screen:{orientation:{angle}},
   addEventListener(event,fn){assert.equal(event,'devicemotion');listeners.add(fn)},
   removeEventListener(event,fn){assert.equal(event,'devicemotion');listeners.delete(fn)}
  },
  performance:{now:()=>now},setTimeout:schedule,setInterval:(fn,ms)=>schedule(fn,ms,true),
  clearTimeout:id=>timers.delete(id),clearInterval:id=>timers.delete(id)
 });
 Object.assign(c,gyro.runInContext(c));
 const html=c.gyroSettings();
 for(const name of ['KAPALI','NİŞANDA','SÜREKLİ'])assert.ok(html.includes(name));
 c.attachGyroSettings();
 return Object.assign(c,{
  nodes,notices,advance,
  click:i=>nodes['gyro'+i].onclick(),
  start(){c.panel='';c.state='play';c.gyroStart()},
  motion(beta,gamma){for(const fn of listeners)fn({rotationRate:{beta,gamma},timeStamp:now})},
  status:()=>nodes.gyroStatus.textContent,
  idle(){assert.equal(timers.size,0,'Timer left active');assert.equal(listeners.size,0,'Sensor left active')}
 })
}

async function permissions(){
 const off=harness();off.start();off.idle();
 assert.equal(off.prefs.gyro,0);assert.equal(off.prefs.gyroSensitivity,100);
 for(const [params,msg] of [[{secure:false},/HTTPS/],[{sensor:null},/desteklemiyor/]]){
  const g=harness(params);await g.click(1);assert.equal(g.prefs.gyro,0);assert.match(g.status(),msg);g.idle()
 }
 const silent=harness();
 await silent.click(2);silent.motion(null,null);silent.motion(NaN,0);silent.advance(3000);
 assert.match(silent.status(),/alınamadı/);assert.equal(silent.prefs.gyro,0);silent.idle();

 // Even a saved setting must not request iOS permission without a new gesture.
 let count=0,permission='denied';
 const g=harness({sensor:{requestPermission:async()=>{count++;return permission}},prefs:{gyro:1}});
 g.start();assert.equal(count,0);assert.match(g.notices[0],/izni/);g.idle();
 g.state='pause';g.panel='settings';g.attachGyroSettings();
 await g.click(1);assert.equal(count,1);assert.equal(g.prefs.gyro,0);assert.match(g.status(),/izin/);g.idle();
 permission='granted';await g.click(2);assert.equal(count,2);
 g.motion(0,0);assert.match(g.status(),/hazır/);g.start();assert.equal(count,2);
 g.advance(3000);assert.match(g.notices.at(-1),/alınamadı/);g.idle();

 // A late permission response cannot override the user's subsequent choice.
 let resolve;
 const delayed=harness({sensor:{requestPermission:()=>new Promise(res=>resolve=res)}});
 const pending=delayed.click(1);await delayed.click(0);resolve('granted');await pending;
 assert.equal(delayed.prefs.gyro,0);delayed.idle()
}

const closeTo=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.00005,actual+' != '+expected);
async function turn({angle=0,beta=0,gamma=-45,fps=60,hz=60,mode=2,ads=false,gun=0,gain=100}={}){
 const g=harness({angle});await g.click(mode);
 g.nodes.gyroSensitivity.oninput({target:{value:gain}});
 g.start();g.ads=ads;g.p.aim=+ads;g.p.gun=gun;
 // One second of constant rotation plus 100 ms for the smoothing filter to settle.
 // Sample and render clocks are independent multiples of a shared 1/1200 s step.
 for(let n=0;n<=1320;n++){
  if(n)g.advance(1000/1200);
  if(n%(1200/hz)===0)g.motion(n>1200?0:beta,n>1200?0:gamma);
  if(n%(1200/fps)===0)g.gyroTick(1/fps)
 }
 g.gyroStop();g.idle();return g.p
}
async function aiming(){
 const expected=(45-.35)*Math.PI/180; // subtract the noise threshold in degrees per second
 for(const [angle,beta,gamma] of [[0,0,-45],[90,-45,0],[180,0,45],[270,45,0],[-90,45,0]]){
  for(const fps of [30,60,120]){
   const right=await turn({angle,beta,gamma,fps});
   closeTo(right.yaw,expected);closeTo(right.pitch,0);
   const up=await turn({angle,beta:-gamma,gamma:beta,fps});
   closeTo(up.yaw,0);closeTo(up.pitch,expected)
  }
 }
 for(const hz of [30,60,100,120])closeTo((await turn({hz})).yaw,expected);
 closeTo((await turn({mode:1})).yaw,0);
 closeTo((await turn({mode:1,ads:true})).yaw,expected*.54);
 closeTo((await turn({mode:1,ads:true,gun:2})).yaw,expected*.265);
 closeTo((await turn({gain:200})).yaw,expected*2);
 closeTo((await turn({beta:.1,gamma:-.2})).yaw,0);
 closeTo((await turn({beta:500,gamma:0})).pitch,1.31)
}

async function calibration(){
 const g=harness();await g.click(2);g.motion(1,1);
 for(const moving of [true,false]){
  g.nodes.gyroCal.onclick();
  for(let i=0;i<40;i++){g.motion(moving?12:1,1);g.advance(25)}
  assert.match(g.status(),moving?/başarısız/:/tamamlandı/)
 }
 const still=()=>{closeTo(g.p.yaw,0);closeTo(g.p.pitch,0)};
 g.start();
 for(let i=0;i<20;i++){g.advance(20);g.motion(1,1);g.gyroTick(.02)}
 still();
 // Pending movement must not leak through the map, a screen rotation or a sensor gap.
 function queueTurn(){for(let i=0;i<2;i++){g.advance(20);g.motion(45,45)}}
 queueTurn();g.m.largeMap=true;g.gyroTick(.02);g.m.largeMap=false;g.gyroTick(.02);still();
 queueTurn();g.window.screen.orientation.angle=90;g.gyroTick(.02);still();
 queueTurn();g.advance(400);g.gyroTick(.02);still();
 queueTurn();g.gyroStop();g.idle();g.start();g.gyroTick(.02);still();
 g.gyroStop();g.idle()
}

async function run(){
 await permissions();await aiming();await calibration();
 console.log('PASS gyroscope permissions, 4 orientations, 30–120 fps, 30–120 Hz, ADS, calibration and cleanup')
}
module.exports=run().catch(error=>{console.error(error);process.exitCode=1});
