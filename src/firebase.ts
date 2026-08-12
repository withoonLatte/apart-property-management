import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;

const isConfigured = !!(apiKey && projectId);

let dbInstance: any = null;
let firebaseAppInstance: any = null;

if (isConfigured) {
  try {
    const firebaseConfig = {
      apiKey: apiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: projectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    };
    
    firebaseAppInstance = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    dbInstance = getFirestore(firebaseAppInstance);
    console.log("Firebase connected successfully to project: ", projectId);
  } catch (error) {
    console.error("Firebase initialization error: ", error);
  }
} else {
  console.warn(
    "Firebase config keys (VITE_FIREBASE_API_KEY / VITE_FIREBASE_PROJECT_ID) are missing.\n" +
    "Running in Local Storage fallback mode."
  );
}

export const isFirebaseConfigured = isConfigured && dbInstance !== null;
export const db = dbInstance;
export const firebaseApp = firebaseAppInstance;
