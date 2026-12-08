self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();

  event.waitUntil((async () => {
    // If the notification page is already open, focus it and ask it
    // to navigate to the participant's saved personal Apps Script URL.
    const clientsList = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    const appClient = clientsList.find(client =>
      client.url.startsWith(self.registration.scope)
    );

    if (appClient) {
      await appClient.focus();
      appClient.postMessage({ type: 'OPEN_PERSONAL_CABINET' });
      return;
    }

    // Otherwise open our own same-origin page. Its script reads the
    // saved personal URL from localStorage and redirects to the cabinet.
    await self.clients.openWindow(self.registration.scope + '?openCabinet=1');
  })());
});
