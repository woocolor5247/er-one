// 설치용 서비스 워커: 껍데기 파일만 저장하고, ER ONE 내용은 저장하지 않습니다.
const C='er-one-shell-4', F=['./','index.html','manifest.webmanifest','icon-192.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin) return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
// 휴대폰 알림: ER ONE이 보낸 알림을 화면에 띄웁니다. (Firebase가 전달한 data 메시지)
self.addEventListener('push',e=>{
  let j={};try{j=e.data?e.data.json():{}}catch(x){}
  const d=j.data||j||{};
  e.waitUntil(self.registration.showNotification(d.title||'ER ONE',{body:d.body||'새 알림이 있습니다',icon:'icon-192.png',badge:'icon-192.png',tag:d.q||'er-one',renotify:true,data:{q:d.q||''}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const q=(e.notification.data||{}).q||'';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{
    const c=L.find(x=>x.url.startsWith(self.registration.scope));
    if(c){if(q)c.postMessage({er:'open',q});return c.focus()}
    return clients.openWindow('./'+(q?'?q='+encodeURIComponent(q):''));
  }));
});
