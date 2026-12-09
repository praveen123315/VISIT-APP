/* Sales Visit Manager service worker: shows notifications (check-out reminders, location requests) and opens the app when one is tapped.
 * It does not cache anything, so the app itself is always the latest version. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

/* Web Push (used once push is switched on on the server): payload is JSON {title, body, tag, url}. */
self.addEventListener('push', function (e) {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Sales Visit Manager', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Sales Visit Manager', {
    body: d.body || '', tag: d.tag || 'svm', renotify: true, vibrate: [200, 100, 200, 100, 300], data: { url: d.url || './#/dashboard' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './#/dashboard';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (const c of list) { if ('focus' in c) { return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
