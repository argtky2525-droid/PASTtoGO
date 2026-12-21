const APP_BUILD='20261221-mock-tab-name';
const CACHE_NAME='cbtpass-offline-v1';
const APP_SHELL=[
  './',
  './index.html',
  `./mock-assets/azabu-2026/blocks.js?v=${APP_BUILD}`,
  `./mock-assets/azabu-2026/subjects.js?v=${APP_BUILD}`,
  `./mock-assets/azabu-2026/photo-pages.js?v=${APP_BUILD}`,
  `./features/dictionary-practice/dictionary-practice.css?v=${APP_BUILD}`,
  `./features/dictionary-practice/dictionary-practice.js?v=${APP_BUILD}`,
  `./features/private-mock/private-mock.js?v=${APP_BUILD}`,
  `./features/whats-new/whats-new.js?v=${APP_BUILD}`,
  './dictionary-assets/exercises/manifest.json',
  './dictionary-assets/mock-exams/manifest.json',
  './dictionary-assets/dental-materials/manifest.json'
];
// Clear legacy source-image data once per cache. Later installs preserve downloaded books.
const UPDATED_DATA_PURGE_MARKER='./__purged-updated-data-v1';
const UPDATED_DATA_FILES=[
  './data/sample-book1.json','./data/sample-book2.json'
];
// 学内試験のスライド画像も最初にまとめて保存し、オフラインで見られるようにする
APP_SHELL.push('./assets/school/shogai-4nen/x100.jpg','./assets/school/shogai-4nen/x104.jpg','./assets/school/shogai-4nen/x105.jpg','./assets/school/shogai-4nen/x106.jpg','./assets/school/shogai-4nen/x110.jpg','./assets/school/shogai-4nen/x111.jpg','./assets/school/shogai-4nen/x112.jpg','./assets/school/shogai-4nen/x113.jpg','./assets/school/shogai-4nen/x117.jpg','./assets/school/shogai-4nen/x118.jpg','./assets/school/shogai-4nen/x119.jpg','./assets/school/shogai-4nen/x123.jpg','./assets/school/shogai-4nen/x128.jpg','./assets/school/shogai-4nen/x129.jpg','./assets/school/shogai-4nen/x130.jpg','./assets/school/shogai-4nen/x134.jpg','./assets/school/shogai-4nen/x135.jpg','./assets/school/shogai-4nen/x139.jpg','./assets/school/shogai-4nen/x140.jpg','./assets/school/shogai-4nen/x141.jpg','./assets/school/shogai-4nen/x145.jpg','./assets/school/shogai-4nen/x152.jpg','./assets/school/shogai-4nen/x153.jpg','./assets/school/shogai-4nen/x157.jpg','./assets/school/shogai-4nen/x158.jpg','./assets/school/shogai-4nen/x159.jpg','./assets/school/shogai-4nen/x163.jpg','./assets/school/shogai-4nen/x168.jpg','./assets/school/shogai-4nen/x169.jpg','./assets/school/shogai-4nen/x35.jpg','./assets/school/shogai-4nen/x36.jpg','./assets/school/shogai-4nen/x37.jpg','./assets/school/shogai-4nen/x43.jpg','./assets/school/shogai-4nen/x44.jpg','./assets/school/shogai-4nen/x48.jpg','./assets/school/shogai-4nen/x49.jpg','./assets/school/shogai-4nen/x53.jpg','./assets/school/shogai-4nen/x54.jpg','./assets/school/shogai-4nen/x58.jpg','./assets/school/shogai-4nen/x59.jpg','./assets/school/shogai-4nen/x60.jpg','./assets/school/shogai-4nen/x64.jpg','./assets/school/shogai-4nen/x65.jpg','./assets/school/shogai-4nen/x66.jpg','./assets/school/shogai-4nen/x70.jpg','./assets/school/shogai-4nen/x71.jpg','./assets/school/shogai-4nen/x72.jpg','./assets/school/shogai-4nen/x73.jpg','./assets/school/shogai-4nen/x77.jpg','./assets/school/shogai-4nen/x78.jpg','./assets/school/shogai-4nen/x79.jpg','./assets/school/shogai-4nen/x84.jpg','./assets/school/shogai-4nen/x88.jpg','./assets/school/shogai-4nen/x89.jpg','./assets/school/shogai-4nen/x93.jpg','./assets/school/shogai-4nen/x94.jpg','./assets/school/shogai-4nen/x95.jpg','./assets/school/shogai-4nen/x99.jpg');
// 学内試験の問題データ
UPDATED_DATA_FILES.push('./data/school-shogai-4nen.json');
APP_SHELL.push('./data/school-shogai-4nen.json','./logo.png','./logo-head.png','./ng-hand.png');
const FIREBASE_SDKS=[
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js'
];

async function putIfCacheable(cache,request,response){
  if(response&&(response.ok||response.type==='opaque'))await cache.put(request,response.clone());
  return response;
}

async function warmCache(urls){
  const cache=await caches.open(CACHE_NAME);
  await Promise.all(urls.map(async url=>{
    const request=new Request(url);
    if(!APP_SHELL.includes(url)&&await cache.match(request))return;
    try{await putIfCacheable(cache,request,await fetch(request,{cache:'reload'}));}catch(_){}
  }));
}

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await warmCache([...APP_SHELL,...FIREBASE_SDKS]);
    const cache=await caches.open(CACHE_NAME);
    const marker=new Request(new URL(UPDATED_DATA_PURGE_MARKER,self.location.href));
    if(!await cache.match(marker)){
      await Promise.all(UPDATED_DATA_FILES.map(url=>cache.delete(new Request(new URL(url,self.location.href)))));
      await cache.put(marker,new Response('1'));
    }
    await self.skipWaiting();
  })());
});

async function deleteCachedUpdateChecks(){
  const cache=await caches.open(CACHE_NAME);
  const requests=await cache.keys();
  await Promise.all(requests.filter(request=>{
    const url=new URL(request.url);
    return /\/sw\.js$/.test(url.pathname)&&url.searchParams.has('check');
  }).map(request=>cache.delete(request)));
}

self.addEventListener('activate',event=>event.waitUntil(Promise.all([deleteCachedUpdateChecks(),self.clients.claim()])));

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  const sameOrigin=url.origin===self.location.origin;
  // Update probes must bypass runtime caching; their timestamp query would otherwise grow the cache forever.
  if(sameOrigin&&/\/sw\.js$/.test(url.pathname))return;
  // Private files and Firestore payloads never enter Cache Storage.
  if(url.hostname==='firestore.googleapis.com'||(sameOrigin&&/\/data\/local\//.test(url.pathname)))return;
  // Runtime question data, including data/answer1-*.json ... data/answer4-*.json,
  // uses the same stale-while-revalidate cache as the original question books.
  const questionData=sameOrigin&&/\/data\/(?:answer[1-4]-[^/]+|[^/]+)\.json$/.test(url.pathname);
  const firebaseSdk=url.origin==='https://www.gstatic.com'&&url.pathname.startsWith('/firebasejs/');
  if(!sameOrigin&&!firebaseSdk)return;

  // Versioned assets are immutable once cached under their exact URL.
  const navigation=request.mode==='navigate';
  const appAsset=sameOrigin&&(request.destination==='script'||request.destination==='style'||/\.(?:js|css)$/.test(url.pathname));
  if(navigation||appAsset){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME);
      const versioned=!navigation&&appAsset&&url.searchParams.has('v');
      if(versioned){
        const cached=await cache.match(request);
        if(cached)return cached;
      }
      let response,fetchError;
      try{response=await fetch(request,{cache:navigation?'no-store':'no-cache'});}catch(error){fetchError=error;}
      if(!response?.ok){
        const cached=versioned?undefined:await cache.match(request);
        if(cached)return cached;
        if(navigation)return (await cache.match('./index.html'))||response;
        const fallback=await cache.match(request,{ignoreSearch:true});
        if(fallback)return fallback;
        if(versioned&&!response)throw fetchError;
        return response;
      }
      try{await putIfCacheable(cache,request,response);}catch(_){}
      return response;
    })());
    return;
  }

  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const cached=await cache.match(request);
    const refreshOptions=questionData?{cache:'no-cache'}:undefined;
    if(cached){
      event.waitUntil(fetch(request,refreshOptions).then(response=>putIfCacheable(cache,request,response)).catch(()=>{}));
      return cached;
    }
    return putIfCacheable(cache,request,await fetch(request,refreshOptions));
  })());
});

// 毎日の通知（GitHub ActionsからFirebase Cloud Messaging経由で届く）。
// iPhoneは届いた通知を必ず表示しないと通知権限を失うため、内容が読めなくても既定の文面で表示する。
function reminderFromPush(event){
  let payload={};
  try{payload=event.data?event.data.json():{};}catch(_){payload={};}
  const data=payload.data||{},notification=payload.notification||{};
  return {
    title:String(data.title||notification.title||'過去問マスター'),
    body:String(data.body||notification.body||'今日の学習を始めよう'),
    url:String(data.url||'./'),
    tag:String(data.tag||'togo-reminder')
  };
}
self.addEventListener('push',event=>{
  const reminder=reminderFromPush(event);
  event.waitUntil(self.registration.showNotification(reminder.title,{
    body:reminder.body,tag:reminder.tag,icon:'./icon-192.png',badge:'./icon-192.png',data:{url:reminder.url}
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const target=new URL(event.notification.data?.url||'./',self.registration.scope);
  if(target.origin!==self.location.origin)return;
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){
      if(new URL(client.url).origin===target.origin&&'focus' in client)return client.focus();
    }
    return self.clients.openWindow(target.href);
  })());
});
