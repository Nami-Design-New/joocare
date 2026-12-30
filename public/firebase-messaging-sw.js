// Registered before Firebase's scripts so it runs first: Firebase's own click
// handler would otherwise open its default link instead of the related page.
self.addEventListener("notificationclick", (event) => {
  event.stopImmediatePropagation();
  event.notification.close();

  // The app routes by `action`/`job_id` from the push's `data`, or finds the
  // notification by its title and text in the list API when they are missing.
  // Firebase keeps the push of the notifications it shows in `data.FCM_MSG`.
  const stored = event.notification.data || {};
  const pushData = (stored.FCM_MSG && stored.FCM_MSG.data) || stored;
  const tap = {
    title: event.notification.title || "",
    body: event.notification.body || "",
    action: pushData.action || "",
    job_id: pushData.job_id || "",
  };

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const appWindow =
        windows.find((client) => client.focused) || windows[0];

      if (appWindow) {
        appWindow.postMessage({ type: "notification-tap", ...tap });
        await appWindow.focus();
        return;
      }

      const params = new URLSearchParams(tap);
      await self.clients.openWindow(`/notifications/open?${params}`);
    })(),
  );
});

importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBktChqFA1fZx6J1EigG7bSvKOcq1V_PWo",
  authDomain: "joocare-9ebb8.firebaseapp.com",
  projectId: "joocare-9ebb8",
  storageBucket: "joocare-9ebb8.firebasestorage.app",
  messagingSenderId: "416543321656",
  appId: "1:416543321656:web:77cc78e7feede703aa40cd",
  measurementId: "G-VFW8MCD4FM",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  // A message with a `notification` block is already shown by Firebase;
  // showing it here as well would make a duplicate.
  if (payload.notification) return;

  const data = payload.data || {};
  const title = data.title || "Joocare";

  self.registration.showNotification(title, {
    body: data.message || data.body || "",
    icon: "/favicon.ico",
    data: { action: data.action || "", job_id: data.job_id || "" },
  });
});
