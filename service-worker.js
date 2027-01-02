const C='zzamtiger-v203',KEEP=['zz-media-1'],A=['./','index.html','manifest.json','logo.png','icon-192.png','tiger_cheer.png','splash.jpg','card_hana.png','card_shinhan.png','card_ibk.png','card_kb.png','tiger_recruit.svg','tiger_ib.png','tiger_ilb.png','tiger_sb.png','tiger_bj.png','gf_cat.png','gamja_bj.png','gamja_sb.png','gamja_ilb.png','gamja_ib.png','gf_bear.png','passbook.jpg','questions.js','px.js','route.js','stars.js','starq.js','zt-plus.js','mnd.js','story.js','memory.js','daily.js','mnd-data.js','shop_badges.png','shop_themes.png','shop_patch2.png','shop_patch3.webp','shop_pins_gold.webp','shop_pins_unit.webp','shop_pins_wp2.webp','gt_fuzzy.webp','gt_plaid.webp','gt_wavy.webp','gt_bluefl.webp','gt_sparkle.webp','gt_rosefl.webp','rl_car.png','rl_wheelL.png','rl_wheelR.png','px_cream.jpg','px_serum.jpg','px_toner.jpg','px_mask.jpg','px_sun.jpg','px_cleansing.jpg','px_trouble.jpg','px_makeup.jpg','px_men.jpg','px_hair.jpg','px_body.jpg','px_lip.jpg'];
/* zz-media-1 : 한 번 본 추억 · 일상 사진과 움짤 (memory.js 가 파일 이름으로 저장) → 앱이 업데이트돼도 지우지 않아서 다시 내려받지 않아요 */
/* 파일이 하나 빠져 있어도 업데이트가 멈추지 않게 하나씩 담아요 */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&!KEEP.includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
/* 브라우저 · 깃허브 캐시를 거치지 않고 항상 최신 파일을 먼저 확인 (예전 파일이 남아 '안 바뀌는' 문제 방지) */
e.respondWith((r.mode==='navigate'?fetch(r):fetch(r.url,{cache:'no-cache',credentials:'same-origin'})).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
/* 백그라운드 동기화: 오프라인에서 저장한 답변을 연결되면 앱이 전송 */
self.addEventListener('sync',e=>{if(e.tag==='zt-sync')e.waitUntil(self.clients.matchAll({includeUncontrolled:true}).then(l=>l.forEach(c=>c.postMessage({type:'zt-sync'}))))});
/* 주기적 동기화: 앱 파일 최신 상태 유지 */
self.addEventListener('periodicsync',e=>{if(e.tag==='zt-refresh')e.waitUntil(caches.open(C).then(c=>Promise.all(['index.html','questions.js','px.js'].map(u=>fetch(u,{cache:'no-store'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))))});
/* 푸시 알림 */
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
e.waitUntil(self.registration.showNotification(d.title||'짬타이거',{body:d.body||'오늘의 질문이 도착했어요',icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./?tab=qna'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./';
e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c){c.navigate(u);return c.focus()}}return self.clients.openWindow(u)}))});
