// ① 캐시(보관함) 이름. 앱을 수정할 때마다 숫자를 올려야 함!
const CACHE_NAME = 'glossary-v11';

// ② 폰에 보관해 둘 파일 목록
const FILES = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './icon.png',
  './icon-192.png',
  './icon-512.png'
];

// ③ 설치 단계: 위 파일들을 보관함에 저장
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

// ④ 활성화 단계: 이름이 다른 옛날 보관함은 삭제
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ⑤ 요청 처리: 앱 파일은 보관함에 있으면 그걸 주고, 없으면 인터넷에서 가져옴
//    온라인 저장소(Supabase)로 가는 요청은 건드리지 않고 그대로 인터넷으로 보냄
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
