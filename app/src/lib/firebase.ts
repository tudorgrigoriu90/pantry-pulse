import { getApp, getApps, initializeApp } from 'firebase/app';
import { initializeAuth, type Auth, type Persistence } from 'firebase/auth';
import * as firebaseAuth from 'firebase/auth';
import {
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// getReactNativePersistence is exported from firebase/auth's React Native build
// (resolved by Metro) but is missing from the published TypeScript types, so we
// reach it through a namespace cast.
const getReactNativePersistence = (
  firebaseAuth as unknown as {
    getReactNativePersistence: (storage: unknown) => Persistence;
  }
).getReactNativePersistence;

/**
 * Firebase client config. These keys are public client identifiers (not
 * secrets), so they live in EXPO_PUBLIC_* env vars (see .env.example).
 *
 * Tudor: create the Firebase project, enable Auth (Email/Apple/Google) and
 * Firestore, then copy the web app config into a local `.env` file.
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

if (!isFirebaseConfigured) {
  // Surfaced loudly in dev so the missing .env is obvious, but doesn't crash
  // the bundle (lets the UI render a friendly "backend not configured" state).
  console.warn(
    '[PulseTag] Firebase is not configured. Copy .env.example to .env and fill in the EXPO_PUBLIC_FIREBASE_* values.',
  );
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth: Auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

// experimentalForceLongPolling avoids the WebChannel transport issues the JS
// SDK can hit on React Native.
export const db: Firestore = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

export { app };
