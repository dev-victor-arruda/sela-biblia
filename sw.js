// A raiz agora distribui a prévia Android. Não apague dados do leitor, inclusive os offline.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.registration.unregister()));
