// Service worker แบบเรียบง่าย: เก็บเปลือกหน้าเว็บไว้เปิดเร็ว/ติดตั้งเป็นแอปได้
// ไม่เก็บข้อมูลงานและไม่แตะคำขอไป API ใด ๆ (ข้อมูลต้องสดและมาจากเซิร์ฟเวอร์เสมอ)
const CACHE = "lily-shell-v23";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./logo.png", "./config.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // API / Google ผ่านเครือข่ายตามปกติ
  // network-first: ได้หน้าเวอร์ชันล่าสุดเสมอ ออฟไลน์ค่อยใช้ของที่เก็บไว้
  // หน้าเว็บ/สคริปต์: ข้ามแคช HTTP ของเบราว์เซอร์ (GitHub Pages ตั้งไว้ 10 นาที) ไม่งั้นแก้เว็บแล้วยังเห็นของเก่า · รูปใช้แคชปกติ
  const fresh = req.mode === "navigate" || /\.(html|js|webmanifest)$|\/$/.test(url.pathname);
  e.respondWith(
    fetch(req, fresh ? { cache: "no-cache" } : undefined)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
  );
});

// ---------- แจ้งเตือน (Web Push) 18/12/2026 ----------
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "LILY", {
    body: d.body || "", tag: d.tag || undefined, renotify: !!d.tag, icon: "./icon-192.png", badge: "./icon-192.png", data: { url: d.url || "./" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const target = new URL(e.notification.data?.url || "./", self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) { if (w.url.startsWith(self.registration.scope)) { await w.focus(); return w.navigate ? w.navigate(target) : null; } }
    return self.clients.openWindow(target);
  })());
});
