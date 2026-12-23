// 公開停止用：保存したデータを消して、オフラインの仕組みを止める
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const k of await caches.keys())await caches.delete(k);
    await self.registration.unregister();
    // 開いている画面を読み込み直して、停止のお知らせ（学習記録も消すページ）を出す
    for(const c of await self.clients.matchAll({type:'window'})){try{c.navigate(new URL('./index.html',self.registration.scope).href);}catch(e){}}
  })());
});
