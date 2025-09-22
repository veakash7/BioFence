import { initializeApp } from 'firebase/app';
// V V V --- ADD THESE THREE LINES --- V V V
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
// A A A --- ADD THESE THREE LINES --- A A A
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDHL1hcbowWbLtXKSmyJmg3jiQ4Ydv6GYI",
  authDomain: "biometricapp-bcdd6.firebaseapp.com",
  projectId: "biometricapp-bcdd6",
  storageBucket: "biometricapp-bcdd6.firebasestorage.app",
  messagingSenderId: "384376385304",
  appId: "1:384376385304:web:646b9e61bce45e4c2af86d",
  measurementId: "G-THKWHFBEV6"
};

const app = initializeApp(firebaseConfig);

// V V V --- REPLACE THE OLD 'getAuth' LINE WITH THIS --- V V V
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
// A A A --- REPLACE THE OLD 'getAuth' LINE WITH THIS --- A A A

export const db = getFirestore(app);
export const storage = getStorage(app);