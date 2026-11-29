// Packing Pal — offline-first: app files and every Grok voice clip are cached on the phone.
const V='pp-v1-202611292151';
self.window=self; importScripts('voice/index.js?v=202611292151');
const SHELL=['./','./index.html','./styles.css','./app.js','./voice.js','./sync.js','./config.js','./phrases.js','./library.js','./voice/index.js','./manifest.webmanifest','./fonts/fredoka.woff2','./icon-192.png','./icon-512.png'];
const CLIPS=(self.PP_CLIPS||[]).map(c=>'./voice/'+c+'.mp3');
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(async c=>{await c.addAll(SHELL);
  const vc=await caches.open('pp-voice');for(const u of CLIPS){if(!(await vc.match(u)))await vc.add(u).catch(()=>{})}}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pp-v1-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){e.respondWith(caches.open('pp-sdk').then(c=>c.match(r).then(m=>m||fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n}))));return}
  if(u.origin!==location.origin)return;
  if(u.pathname.includes('/voice/')&&u.pathname.endsWith('.mp3')){ // voice clips never change name-for-name: cache first
    e.respondWith(caches.open('pp-voice').then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n}))));return}
  e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(m=>{
    const net=fetch(r).then(n=>{if(n.ok)c.put(r,n.clone());return n}).catch(()=>m);return m||net})));
});
