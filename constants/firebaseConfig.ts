// firebaseConfig.ts
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// ⚠️ GANTI INI DENGAN CONFIG KAMU DARI STEP 2 DI ATAS!
const firebaseConfig = {
  apiKey: "AIzaSyD7jADB9Yd-X6xYRMQT86YtC8VSD89UyR4",
  authDomain: "uasp2-khs.firebaseapp.com",
  projectId: "uasp2-khs",
  storageBucket: "uasp2-khs.firebasestorage.app",
  messagingSenderId: "104146862248",
  appId: "1:104146862248:web:f9526ca630fc449d22029d",
  measurementId: "G-QM6H07NG8D"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
export const database = getDatabase(app);

export default app;