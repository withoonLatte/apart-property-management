import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAliZspiB0_YyqijIykuGucY4c7_zfHGIw";
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || "apartment-70e55";

const isConfigured = !!(apiKey && projectId);

let dbInstance: any = null;
let firebaseAppInstance: any = null;

if (isConfigured) {
  try {
    const firebaseConfig = {
      apiKey: apiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "apartment-70e55.firebaseapp.com",
      projectId: projectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "apartment-70e55.firebasestorage.app",
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "177528159893",
      appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:177528159893:web:e2b3da563cc076c076a59c",
    };
    
    firebaseAppInstance = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    dbInstance = getFirestore(firebaseAppInstance);
    console.log("Firebase connected successfully to project: ", projectId);
  } catch (error) {
    console.error("Firebase initialization error: ", error);
  }
} else {
  console.warn(
    "Firebase config keys are missing.\n" +
    "Running in Local Storage fallback mode."
  );
}

export const isFirebaseConfigured = isConfigured && dbInstance !== null;
export const db = dbInstance;
export const firebaseApp = firebaseAppInstance;
