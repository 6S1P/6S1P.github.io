// Retire the original Island navigation cache. Leave player data, Legacy
// and more specific service workers alone. Open tabs can finish normally.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.registration.unregister()));
