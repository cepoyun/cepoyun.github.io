"""Playwright phone profiles with real WebRTC channels, local signalling and STUN.
Run against dist/ after npm run build. WebGL is disabled for these networking checks. FULL_ROOM=1 runs a complete round."""
import functools, http.server, threading, socketserver, socket, struct, subprocess, time, os
from pathlib import Path
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parent
os.chdir(base.parent)

def log(*a):
    print(round(time.monotonic() - start, 2), *a, flush=True)
start = time.monotonic()

class Web(http.server.SimpleHTTPRequestHandler):

    def log_message(self, *a):
        pass

class Binding(socketserver.BaseRequestHandler):

    def handle(self):
        data, sock = self.request
        if len(data) < 20 or data[:2] != b'\x00\x01' or data[4:8] != b'!\x12\xa4B':
            return
        ip, port = self.client_address
        xor = bytes((a ^ b for a, b in zip(socket.inet_aton(ip), data[4:8])))
        sock.sendto(b'\x01\x01\x00\x0c' + data[4:20] + b'\x00 \x00\x08\x00\x01' + struct.pack('!H', port ^ 8466) + xor, self.client_address)
svc = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Web, directory='dist'))
stun = socketserver.UDPServer(('127.0.0.1', 0), Binding)
for s in [svc, stun]:
    threading.Thread(target=s.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/' % svc.server_port
with socket.socket() as s:
    s.bind(('127.0.0.1', 0))
    signal = s.getsockname()[1]
broker = subprocess.Popen(['node', '-e', f"const s=require('peer').PeerServer({{host:'127.0.0.1',port:{signal},path:'/'}})"], cwd=os.environ.get('SBM_PEER_PATH', base))

observe=r"""(()=>{
const net=window.C={channels:[],sockets:[],traffic:{},local:0,opens:0,shots:0,move:null,load:false,stats:[],rx:0,lag:0,noSignal:false};
class BC extends BroadcastChannel{constructor(...opts){super(...opts);this.addEventListener('message',()=>net.local++)}};window.BroadcastChannel=BC;
class Socket extends WebSocket{constructor(url,...params){
 super(url.replace(/^wss:\/\/0\.peerjs\.com(:443)?\//,'ws://127.0.0.1:SIGNAL/'),...params);net.sockets.push(this)
 if(net.noSignal)this.addEventListener('open',()=>this.close())
}};window.WebSocket=Socket;
function channel(c){
 net.channels.push(c);c.addEventListener('open',()=>net.opens++);
 c.addEventListener('message',({data})=>{
  const packed=typeof data!=='string';
  const m=packed?{obj:unpackMotion(data,data.byteLength===18,PLAYERS)}:JSON.parse(data);
  if(packed&&!m.obj)throw Error('Invalid motion packet');
  const k=m.obj?.k||m.type;
  if(packed){
   net.binary=(net.binary||0)+1;
   net.bytes=(net.bytes||0)+data.byteLength
  }
  if(k==='end')net.done=m.obj.t;
  net.traffic[k]=(net.traffic[k]||0)+1;
  if(k==='move')net.move=m.obj.a;if(k==='sync'){net.stats=m.obj.list;net.rx=performance.now()}
  if(k==='fx')net.shots++
 })
}
class PC extends RTCPeerConnection{
 constructor(opts){super({...opts,iceServers:[{urls:'stun:127.0.0.1:STUNPORT'}]});
 this.addEventListener('datachannel',({channel:c})=>channel(c))}
 createDataChannel(...args){const c=super.createDataChannel(...args);channel(c);return c}
}
window.RTCPeerConnection=PC
})()""".replace('STUNPORT',str(stun.server_address[1])).replace('SIGNAL',str(signal))

profiles = ['Galaxy S24 landscape', 'Pixel 8', 'iPhone 15 landscape']
if os.environ.get('REVERSE'):
    profiles = ['iPhone 15', 'Galaxy S24 landscape', 'Pixel 8 landscape']
if os.environ.get('PIXEL_HOST'):
    profiles = ['Pixel 8 landscape', 'iPhone 15', 'Galaxy S24']
full = os.environ.get('FULL_ROOM')=='1'
br = os.environ.get('ROYALE_ROOM')=='1'
if br:
    profiles = profiles + ['iPhone 13 landscape']
    observe=observe.replace('===18,PLAYERS)', '===18,PLAYERS,true)').replace('net.stats=m.obj.list;', 'net.zone=m.obj.zone;net.stats=m.obj.list;')
elif full:
    profiles = ['Galaxy S24 landscape', 'Pixel 8', 'iPhone 15 landscape', 'iPhone 13',
                'Galaxy S9+ landscape', 'Pixel 7', 'iPhone 14 landscape', 'Pixel 5']
observe=observe.replace('PLAYERS',str(len(profiles))).replace('const net=', Path('packets.js').read_text()+'\nconst net=')
allp = []
errs = []

def check(label, expr, timeout=18000):
    for idx, p in enumerate(allp):
        try:
            p.wait_for_function(expr, timeout=timeout)
        except Exception:
            log('FAIL', idx, label)
            raise
    log('PASS', label)

def pad(p, key):
    box = p.locator('#c-' + key).bounding_box()
    p.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)

def sample(p):
    return p.evaluate("()=>({traffic:C.traffic,opens:C.opens,active:C.channels.map(x=>x.readyState),local:C.local,play:!document.getElementById('play').hidden,status:document.getElementById('roomStatus')?.textContent})")
try:
    with sync_playwright() as w:
        try:
            for key in profiles:
                em = w.devices[key].copy()
                em.pop('default_browser_type')
                opts = ['--no-sandbox', '--allow-loopback-in-peer-connection', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-dev-shm-usage', '--disable-webgl']
                b = w.chromium.launch(executable_path=os.environ.get('SBM_CHROME'), args=opts)
                ctx = b.new_context(**em)
                ctx.add_init_script(observe)
                p = ctx.new_page()
                allp.append(p)
                p.on('pageerror', lambda e: (log('err', e, e.stack[:400]), errs.append(str(e))))
                p.set_default_timeout(35000 if full else 16000)
                p.goto(url)
                log(key, p.evaluate('[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints]'))
            h, g = allp[:2]
            if br:
                h.locator('#royale').tap()
                h.locator('#brFriends').tap()
                assert h.locator('#roomRoyale').get_attribute('aria-pressed')=='true'
            else:
                h.locator('#joinRoom').tap()
            h.locator('#roomNickname').fill('Fox')
            h.locator('#roomHost').tap()
            code = h.locator('#roomInvite').input_value()
            for i, t in enumerate(allp[1:]):
                t.goto(url + '#oda=' + code)
                t.locator('#roomJoin').wait_for()
                assert t.locator('#roomCode').input_value() == code
                t.locator('#roomNickname').fill(['Echo', 'Stone', 'Alpine', 'Wave', 'Frost', 'Rain', 'Drift'][i])
                t.locator('#roomJoin').tap()
                t.locator('#roomInvite').wait_for()
                assert 'WebRTC' in t.locator('#roomStatus').inner_text()
                log('PASS', profiles[i + 1], 'real WebRTC channel to', profiles[0])
            check('isolated lobby roster', 'document.getElementById("roomCount").innerText.startsWith("' + str(len(allp)) + ' / ")&&C.local===0')
            check('round trip latency', "Array.from(document.querySelectorAll('.roomPlayer em')).some(el=>el.textContent.includes('ms'))")
            h.locator('#roomLaunch').tap()
            check('spawn and sync', '!document.getElementById("play").hidden && (C.traffic.move>4||C.traffic.sync>4)', 30000)
            check('negotiated binary snapshots and poses', 'C.binary>=5')
            if br:
                for x in allp[1:]:
                    x.wait_for_function('C.stats.length===32 && C.zone[9]<0 && C.traffic.supply>0')
                    assert x.evaluate('new Set(C.stats.map(q=>q[0][1]+" "+q[0][3])).size===32')
                log('PASS 4 unique human drops + 28 bots, shared loot and circle')
            for x in allp:
                pad(x, 'fire')
                x.wait_for_timeout(210)
            check('fire through host', f'C.shots>={len(allp)}||C.traffic.fire>={len(allp) - 1}')
            old = g.evaluate('C.stats[1][0]')
            pad(g, 'sprint')
            g.wait_for_timeout(1050)
            pad(g, 'sprint')
            g.wait_for_function('old=>C.stats[1][0][3]!==old[3]||C.stats[1][0][1]!==old[1]', arg=old)
            pad(g, 'reload')
            g.wait_for_function('C.stats[1][0][12]>0')
            log('PASS authoritative movement + reload')
            assert h.evaluate('C.opens')==len(allp)-1, 'spurious reconnect during level load'
            assert all(t.evaluate('C.opens===1') for t in allp[1:])
            log('PASS single connection through cold start')
            before = g.evaluate('C.stats[1].slice(6,10)' if br else 'C.stats[1].slice(5)')
            g.evaluate('C.channels.at(-1).close()')
            g.wait_for_function('C.opens===2&&C.traffic.resume===1&&performance.now()-C.rx<1200', timeout=14800)
            assert before == g.evaluate('C.stats[1].slice(6,10)' if br else 'C.stats[1].slice(5)')
            log('PASS recovery + identical stats')
            pad(g, 'fire')
            g.wait_for_timeout(800)
            assert not errs
            for j, t in enumerate(allp):
                a = sample(t)
                log(profiles[j], a)
                assert a['local'] == 0 and a['play']
            if br:
                log('PASS bytes per island frame',g.evaluate('C.bytes/C.binary'))
                if os.environ.get('QUICK'):
                    for x in allp[1:]:
                        x.close()
                    h.locator('#result').wait_for(timeout=22000)
                    log('PASS last guest exits Veyra')
                else:
                    check('Veyra room match end', '!document.getElementById("result").hidden', 650000)
                    scores = []
                    for x in allp:
                        assert x.evaluate('C.binary>100 && C.local===0')
                        rows=x.locator('#summary tbody tr').evaluate_all('''rows=>rows.map(row=>
                            [row.querySelector("bdi").textContent,...Array.from(row.querySelectorAll('td'),c=>c.textContent)])''')
                        assert len(rows)==4 and 'YARIDA' not in x.locator('#summary').inner_text()
                        scores.append(rows)
                    assert all(board==scores[0] for board in scores) and not errs
                    log('PASS identical room placement and scores',scores[0])
            elif full:
                # Leave the match clock untouched. Rotate the active handset
                # and compare the actual reports on all eight clients.
                start_sample = time.monotonic()
                for i in range(8):
                    if time.monotonic()-start_sample>78:
                        break
                    x=allp[i]
                    pad(x,'sprint')
                    x.wait_for_timeout(1300)
                    pad(x,'fire')
                    log('active', i, sample(x)['traffic'])
                    x.wait_for_timeout(2900)
                check('entire match', '!document.getElementById("result").hidden', 200000)
                scores = []
                for i,x in enumerate(allp):
                    assert x.evaluate('C.local===0 && C.binary>100')
                    if i:
                        assert x.evaluate('C.done===180000')
                        log('sync bytes',i,x.evaluate('C.bytes/C.binary'))
                    rows=x.locator('#summary tbody tr').evaluate_all('''rows=>rows.map(row=>
                       [row.querySelector("bdi").textContent,...Array.from(row.querySelectorAll('td'),c=>c.textContent)])''')
                    assert len(rows)==8 and 'AYRILDI' not in x.locator('#summary tbody').inner_text()
                    scores.append(rows)
                assert all(board==scores[0] for board in scores)
                assert not errs
                log('PASS complete 8-seat round, identical rankings, no local fallback')
            else:
                allp[2].close()
                g.close()
                h.locator('#result').wait_for(timeout=20000)
                log('PASS last guest exits and host report')
        except Exception:
            for x in allp:
                if not x.is_closed():
                    log(sample(x))
            raise
finally:
    broker.terminate()
    broker.wait(timeout=5)
    stun.shutdown()
    svc.shutdown()
