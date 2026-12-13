// Loaded by the service worker. Static hosts such as GitHub Pages send the iPhone profile as
// a generic download; iOS only offers to install it when it arrives with Apple's own type.
self.addEventListener("fetch", (event) => {
  if (!new URL(event.request.url).pathname.endsWith(".mobileconfig")) return;
  event.respondWith(
    fetch(event.request.url, { cache: "no-store" }).then(
      async (res) =>
        new Response(await res.blob(), {
          status: res.status,
          headers: { "Content-Type": "application/x-apple-aspen-config" },
        }),
    ),
  );
});

// Tapping a reminder brings Skifer forward (or opens it), on today's tasks.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((open) => {
      const app = open[0];
      if (app) return app.focus().then((c) => c && c.navigate && c.navigate(self.registration.scope + "#/tasks/today")).catch(() => undefined);
      return self.clients.openWindow(self.registration.scope + "#/tasks/today");
    }),
  );
});
