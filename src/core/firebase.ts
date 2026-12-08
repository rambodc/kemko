import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider, type AppCheck } from "firebase/app-check";
import { browserLocalPersistence, getAuth, setPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAPHZFJpz3BhcDBmUQJPlwiGBm66NG70OM",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "kemko-ca.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "kemko-ca",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "kemko-ca.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "472155709837",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:472155709837:web:b86ceda44ee455a7a09dc4",
});

export const auth = getAuth(app);
export const authReady = setPersistence(auth, browserLocalPersistence)
  .catch((error) => console.warn("Firebase auth persistence unavailable", error))
  .then(() => auth.authStateReady());
export let appCheck: AppCheck | undefined;
const appCheckKey = import.meta.env.VITE_APPCHECK_SITE_KEY;
if (appCheckKey && typeof window !== "undefined") {
  try {
    appCheck = initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(appCheckKey), isTokenAutoRefreshEnabled: true });
  } catch (error) {
    console.warn("Firebase App Check initialization skipped", error);
  }
}

export const functions = getFunctions(app, "us-central1");
export const db = getFirestore(app);
export const storage = getStorage(app);
