// Offline shell for Son Çember. Bump this release when replacing any pinned asset.
'use strict';
const prefix='cepoyun:son-cember:';
const release=prefix+'12.0';
const page='/son-cember.html';
const entry=page+'?v=12';
const tracks=new Set(['/port/menu11-kuzey.mp3','/port/menu11-gece.mp3']);
const scripts=new Map([
  ['/port/motor.js','/port/motor.js'],
  ['/port/oper9.webp','/port/oper9.webp'],
  ['/port/gear6.js','/port/gear6.js'],
  ['/port/art5.js','/port/art5.js'],
  ...['liman','vadi-2','kar3','gece3','ada5','us5','cam6','acik6'].map(name=>{
    const path='/port/'+name+'.js';
    return [path,path+'?v=3.1'];
  })
]);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(release);
    // addAll commits as one batch, so a missing map cannot signal offline readiness.
    const files=[entry,...scripts.values()].map(path=>new Request(new URL(path,self.location.origin),{
      cache:'reload',mode:'same-origin',redirect:'error'
    }));
    await cache.addAll(files);
    await Promise.allSettled([...tracks].map(async path=>{
      const signal=AbortSignal.timeout?.(9000);
      await cache.add(new Request(new URL(path,self.location.origin),{signal,cache:'reload'}));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==release).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

async function networkPage(event){
  const request=event.request;
  let response,failed;
  try{
    response=await fetch(request,{cache:'no-cache'});
    if(response.ok){
      // Keep one copy even when the link includes an invitation or tracking query.
      if(response.status===200&&!response.redirected&&response.headers.get('content-type')?.includes('text/html')){
        const copy=response.clone();
        event.waitUntil(caches.open(release).then(cache=>cache.put(entry,copy)).catch(()=>{}));
      }
      return response;
    }
  }catch(error){failed=error}
  const cached=await caches.match(entry,{cacheName:release,ignoreVary:true});
  if(cached||response)return cached||response;
  throw failed;
}

async function localScript(request,key){
  const hit=await caches.match(key,{cacheName:release,ignoreVary:true});
  if(hit)return hit;
  return fetch(request);
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||request.headers.has('range'))return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(url.pathname===page){
    event.respondWith(networkPage(event));
    return;
  }
  const key=tracks.has(url.pathname)?url.pathname:scripts.get(url.pathname);
  if(key)event.respondWith(localScript(request,key));
});
