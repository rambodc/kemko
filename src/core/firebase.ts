import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider, type AppCheck } from "firebase/app-check";
import { browserLocalPersistence, connectAuthEmulator, getAuth, setPersistence } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectFunctionsEmulator, getFunctions } from "firebase/functions";
import { connectStorageEmulator, getStorage } from "firebase/storage";

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAPHZFJpz3BhcDBmUQJPlwiGBm66NG70OM",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "kemko-ca.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "kemko-ca",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "kemko-ca.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "472155709837",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:472155709837:web:b86ceda44ee455a7a09dc4",
});

export const auth = getAuth(app);
// Local testing only: `VITE_USE_EMULATORS=true npm run dev` talks to the Firebase emulators (firebase.json ports), never to kemko-ca.
const useEmulators = import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS === "true";
if (useEmulators) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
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
if (useEmulators) {
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
}
