/* 마켓라이브 옛 주소 서비스워커 — v4.5.3 주소 이전(https://chartlive.github.io/)
 * 이 출처에 남아 있는 캐시(ml-*)를 모두 지우고, 서비스워커를 해제한 뒤
 * 열려 있는 화면을 새 주소로 넘긴다. 앱 코드는 더 이상 캐시하지 않는다.
 */
const NEW_URL = 'https://chartlive.github.io/';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    /* 1) 이 출처에 남은 앱 캐시 전부 삭제 */
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => (k.indexOf('ml-') === 0 || k.indexOf('market') === 0
        ? caches.delete(k) : Promise.resolve(false))));
    } catch (_) {}
    /* 2) 열려 있는 화면을 새 주소로(검색어·해시 유지) */
    try {
      const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      await Promise.all(list.map((c) => {
        const url = c.url || '';
        let q = '', h = '';
        try { const u = new URL(url); q = u.search || ''; h = u.hash || ''; } catch (_) {}
        return c.navigate(NEW_URL + q + h).catch(() => {});
      }));
    } catch (_) {}
    /* 3) 이 서비스워커는 역할이 끝났다 — 등록 해제 */
    try { await self.registration.unregister(); } catch (_) {}
  })());
});

/* 남은 요청은 캐시 없이 그대로 네트워크로 (이 출처는 곧 리다이렉트 페이지만 남는다) */
self.addEventListener('fetch', () => {});
