import { initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import type { FirebaseOptions } from "firebase/app";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const missingFirebaseConfig = Object.entries(firebaseConfig)
  .filter(([, value]) => typeof value !== "string" || value.trim().length === 0)
  .map(([key]) => key);

export const isFirebaseConfigured = missingFirebaseConfig.length === 0;
const app = isFirebaseConfigured
  ? initializeApp(firebaseConfig as FirebaseOptions)
  : null;

export const auth: Auth | null = app ? getAuth(app) : null;
