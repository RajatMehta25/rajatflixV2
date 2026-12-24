// Scripts for firebase and firebase messaging
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

// Initialize the Firebase app in the service worker by passing the generated config
const firebaseConfig = {
  apiKey: "AIzaSyD14lQYW1oUvozl-kUTVacAmndXeS9lNQU",
  authDomain: "rajatflix-3be48.firebaseapp.com",
  projectId: "rajatflix-3be48",
  storageBucket: "rajatflix-3be48.appspot.com",
  messagingSenderId: "696542563427",
  appId: "1:696542563427:web:ccc6e274f1873ed5f13c56",
  measurementId: "G-45S1MW3W72",
};

firebase.initializeApp(firebaseConfig);

// Retrieve firebase messaging
const messaging = firebase.messaging();
const DEFAULT_LINK = "https://rajatflix.vercel.app/Home";

messaging.onBackgroundMessage(function (payload) {
  console.log("Received background message ", payload);
  const notificationTitle = payload?.notification?.title || "RajatFlix";
  const notificationOptions = {
    body: payload?.notification?.body || "",
    icon: payload?.notification?.image,
    data: { url: payload?.data?.link || DEFAULT_LINK },
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const url = event.notification.data?.url || DEFAULT_LINK;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clientList) {
      for (const client of clientList) {
        if (client.url === url && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(url);
      }
    }),
  );
});
