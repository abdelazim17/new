/* يخزن الصور على جهاز الزائر عشان الزيارات التانية تبقى أسرع وتستهلك إنترنت أقل */
const CACHE = 'tm-img-v6', MAX = 1000; let puts = 0;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || r.headers.has('range') || u.origin !== location.origin || !/\/images\//.test(u.pathname)) return;   // فيديو (Range) بيعدّي للمتصفح على طول
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r);
    const net = fetch(r).then(res => {
      if (res.status === 200 && !/text\/html/i.test(res.headers.get('content-type') || '')) {   // 200 بس (الردود الجزئية 206 مينفعش تتخزن)، وصفحة HTML ماتتخزنش على إنها صورة (الاستضافة ساعات بترجّع صفحة الموقع بدل الصورة الناقصة)
        c.put(r, res.clone()).then(async () => { if (++puts % 25 === 0) { const ks = await c.keys(); for (let i = 0; i < ks.length - MAX; i++) await c.delete(ks[i]); } }).catch(() => { });
      }
      return res;
    }).catch(() => hit || Response.error());
    return hit || net;   // الصورة من الكاش فوراً، وبتتحدث في الخلفية
  }));
});
/* ترولي ماركت فيرجن 65 */
