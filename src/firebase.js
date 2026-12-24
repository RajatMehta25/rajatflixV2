// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getMessaging, isSupported as isMessagingSupported } from "firebase/messaging";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase (guard against duplicate initialization during HMR)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const recaptchaSiteKey = process.env.REACT_APP_RECAPTCHA_V3_SITE_KEY;
if (recaptchaSiteKey) {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(recaptchaSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  } catch (error) {
    console.warn("App Check initialization failed:", error);
  }
}

let auth;
try {
  auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
  });
} catch (error) {
  // initializeAuth throws auth/already-initialized on hot reloads
  auth = getAuth(app);
}

const db = getFirestore(app);

let analytics = null;
const analyticsReady = isAnalyticsSupported()
  .then((supported) => {
    if (supported) analytics = getAnalytics(app);
    return analytics;
  })
  .catch((error) => {
    console.warn("Firebase Analytics unavailable:", error);
    return null;
  });

let messaging = null;
const messagingReady = isMessagingSupported()
  .then((supported) => {
    if (supported) messaging = getMessaging(app);
    return messaging;
  })
  .catch((error) => {
    console.warn("Firebase Messaging unavailable:", error);
    return null;
  });

export const getAnalyticsInstance = () => analytics;
export const getAnalyticsInstanceAsync = () => (analytics ? Promise.resolve(analytics) : analyticsReady);
export const getMessagingInstance = () => (messaging ? Promise.resolve(messaging) : messagingReady);

export { app as default, auth, db, messaging, analytics };
