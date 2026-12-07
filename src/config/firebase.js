import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth, getRedirectResult } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyD3XilfoO1zmlnC_CQZ3BpRNteMU5x7jDA",
  authDomain: 'gitm.pages.dev', // same-origin auth handler (proxied in public/_worker.js); do not use VITE_FIREBASE_AUTH_DOMAIN override
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "gitm-1b637",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "gitm-1b637.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "486384483277",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:486384483277:web:0f240da3fa1101e3ba6284",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-Z9JEFBG3GZ"
};

function probeStorage(getStore) {
  let store = null;
  let probeKey = null;
  let removeAttempted = false;
  try {
    store = getStore();
    if (
      !store ||
      typeof store.getItem !== "function" ||
      typeof store.setItem !== "function" ||
      typeof store.removeItem !== "function"
    ) {
      return false;
    }
    probeKey = `__gitm_storage_probe_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    store.setItem(probeKey, "1");
    const value = store.getItem(probeKey);
    removeAttempted = true;
    store.removeItem(probeKey);
    return value === "1";
  } catch {
    return false;
  } finally {
    if (store && probeKey && !removeAttempted) {
      try {
        store.removeItem(probeKey);
      } catch {
        // Ignore cleanup errors on restricted storage
      }
    }
  }
}

// NOTE: this probe must NEVER gate signInWithRedirect on a phone. Redirect is attempted even when this probe is false; a popup is never an acceptable fallback on mobile.
export function isBrowserStorageAvailable() {
  if (typeof window === "undefined") {
    return false;
  }
  return (
    probeStorage(() => window.localStorage) ||
    probeStorage(() => window.sessionStorage) // either store is enough; Firebase keeps redirect state in IndexedDB too
  );
}

export const app = initializeApp(firebaseConfig);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
export const db = getFirestore(app);
// Always use the SDK default persistence (browserLocalPersistence).
// The previous code silently switched to inMemoryPersistence whenever
// the storage probe failed - and a redirect sign-in cannot survive
// the full-page trip to Google and back on in-memory persistence, so
// mobile users came back to /login with no user and no error. The SDK
// itself falls back to in-memory persistence when storage is truly
// unavailable.
export const auth = getAuth(app);

// Shared, single-shot redirect result: getRedirectResult() may only be
// consumed once per page load, so every consumer shares this one promise.
// Called at app start (see main.jsx) before React renders, so the result
// is not lost behind the lazy AuthForms / AuthContext loading gate.
// Retries once if the first attempt rejects.
let redirectResultPromise = null;
export function getRedirectResultOnce() {
  if (!redirectResultPromise) {
    redirectResultPromise = getRedirectResult(auth).catch((err) => {
      redirectResultPromise = null;
      return getRedirectResult(auth);
    });
  }
  return redirectResultPromise;
}


// Marker set just before a redirect sign-in starts and cleared once its
// result has been processed. If the app comes back from the provider and
// the marker is still set but no user was signed in, the redirect result
// was lost (the return opened in a fresh tab, or storage was cleared) -
// that must be reported instead of silently showing /login again.
const REDIRECT_MARKER_KEY = 'gitm:redirect-pending';

export function markRedirectReturn() {
  try {
    window.localStorage.setItem(REDIRECT_MARKER_KEY, String(Date.now()));
  } catch {
    // Storage unavailable: the sign-in flow falls back to a pop-up.
  }
}

export function hasPendingRedirectReturn() {
  try {
    const v = window.localStorage?.getItem(REDIRECT_MARKER_KEY);
    if (v) { const t = Number(v); if (!Number.isNaN(t) && Date.now() - t > 30 * 60 * 1000) { clearRedirectReturnMarker(); return false; } return true; }
    return window.sessionStorage?.getItem(REDIRECT_MARKER_KEY) === '1';
  } catch { return false; }
}

export function clearRedirectReturnMarker() {
  try { window.localStorage?.removeItem(REDIRECT_MARKER_KEY); } catch {}
  try { window.sessionStorage?.removeItem(REDIRECT_MARKER_KEY); } catch {}
}
export const storage = getStorage(app);
