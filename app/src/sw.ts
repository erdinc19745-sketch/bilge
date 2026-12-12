/// <reference lib="webworker" />
import { APP_NAME } from "./lib/brand";
import { cleanupOutdatedCaches, precacheAndRoute } from "workbox-precaching";
import { clientsClaim } from "workbox-core";

declare let self: ServiceWorkerGlobalScope;

// Çevrimdışı: derleme çıktısı önbelleğe alınır. Yeni sürüm BEKLER: ya kullanıcı "yenile" der (SKIP_WAITING)
// ya da uygulama tamamen kapanıp açılınca devreye girer — gece açık uygulama kendi kendine yenilenmez.
self.addEventListener("message", (e) => { if ((e.data as { type?: string } | undefined)?.type === "SKIP_WAITING") self.skipWaiting(); });
clientsClaim();
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Sunucudan gelen push → bildirim
self.addEventListener("push", (e) => {
  const d = (e.data?.json() ?? {}) as { title?: string; body?: string; tag?: string; url?: string };
  e.waitUntil((async () => {
    // Uygulama önde açıksa alarm motoru zaten çalıyor; bildirimi sessiz göster ki aynı an iki ses olmasın.
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const foreground = wins.some((c) => (c as WindowClient).visibilityState === "visible");
    await self.registration.showNotification(d.title ?? APP_NAME, {
      body: d.body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: d.tag,
      silent: foreground,
      data: d,
    });
  })());
});

// Bildirime dokununca uygulamayı öne getir
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
      const c = cs[0];
      return c ? c.focus() : self.clients.openWindow("/");
    }),
  );
});
