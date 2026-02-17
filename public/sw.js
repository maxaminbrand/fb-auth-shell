/* PWA + FCM Service Worker (manual) */

const VERSION = "v1";
const PRECACHE = `precache-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;

const PRECACHE_URLS = [
  "/",
  "/offline",
  "/manifest.webmanifest",
  "/icons/icon-192.svg",
  "/icons/icon-512.svg",
  "/icons/maskable-512.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !k.includes(VERSION)).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function isApi(url) {
  return url.pathname.startsWith("/api/");
}

function isAuthedPath(url) {
  return (
    url.pathname === "/dashboard" ||
    url.pathname.startsWith("/dashboard/") ||
    url.pathname === "/admin" ||
    url.pathname.startsWith("/admin/")
  );
}

function isPublicPath(url) {
  return (
    url.pathname === "/" ||
    url.pathname === "/offline" ||
    url.pathname === "/login" ||
    url.pathname.startsWith("/login/") ||
    url.pathname === "/signup" ||
    url.pathname.startsWith("/signup/")
  );
}

async function cacheFirst(request) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(request);
  if (cached) return cached;

  const res = await fetch(request);
  if (res && res.ok) cache.put(request, res.clone());
  return res;
}

async function networkFirstNavigation(request) {
  const url = new URL(request.url);
  try {
    const res = await fetch(request);
    // Never cache authenticated HTML (personalized)
    if (res && res.ok && isPublicPath(url)) {
      const cache = await caches.open(RUNTIME);
      cache.put(request, res.clone());
    }
    return res;
  } catch {
    // Public routes: fall back to cached route, then cached "/"
    if (isPublicPath(url)) {
      const cached = await caches.match(request);
      if (cached) return cached;
      const home = await caches.match("/");
      if (home) return home;
    }
    // Everything else: offline page
    const offline = await caches.match("/offline");
    return (
      offline ||
      new Response("Offline", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    );
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isApi(url)) return;
  if (url.pathname === "/sw.js") return;

  // Never cache authenticated HTML
  if (
    isAuthedPath(url) &&
    (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html"))
  ) {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  // Static build assets + images/fonts/icons: cache-first
  if (
    url.pathname.startsWith("/_next/static/") ||
    request.destination === "style" ||
    request.destination === "script" ||
    request.destination === "font" ||
    request.destination === "image"
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Navigations: network-first with fallbacks
  if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(networkFirstNavigation(request));
  }
});

// -------- FCM (background notifications) --------

let _fcmInit = null;

function initFcm() {
  if (_fcmInit) return _fcmInit;

  _fcmInit = (async () => {
    try {
      const res = await fetch("/api/notifications/public-config", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      const firebaseConfig = json?.firebaseConfig;
      if (!firebaseConfig?.messagingSenderId) return;

      importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
      importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");

      // eslint-disable-next-line no-undef
      firebase.initializeApp(firebaseConfig);

      // eslint-disable-next-line no-undef
      const messaging = firebase.messaging();

      messaging.onBackgroundMessage((payload) => {
        const n = payload?.notification || {};
        const d = payload?.data || {};
        const title = n.title || "Notification";
        const options = {
          body: n.body || "",
          icon: "/icons/icon-192.svg",
          badge: "/icons/icon-192.svg",
          data: {
            clickUrl: d.clickUrl || d.link || "/",
          },
        };
        self.registration.showNotification(title, options);
      });
    } catch {
      // ignore
    }
  })();

  return _fcmInit;
}

initFcm();

self.addEventListener("notificationclick", (event) => {
  const clickUrl = event?.notification?.data?.clickUrl || "/";
  event.notification.close();

  event.waitUntil(
    (async () => {
      const allClients = await clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of allClients) {
        if ("focus" in client) {
          await client.focus();
          client.navigate(clickUrl);
          return;
        }
      }
      if (clients.openWindow) await clients.openWindow(clickUrl);
    })()
  );
});