import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";

// Real Firebase config from user's google-services.json
export const firebaseConfig = {
  apiKey: "AIzaSyDJyfVBB9U0wy9HW67PrJVAersgPXnveyo",
  authDomain: "rumput-laut-287c1.firebaseapp.com",
  projectId: "rumput-laut-287c1",
  storageBucket: "rumput-laut-287c1.firebasestorage.app",
  messagingSenderId: "844147175065",
  appId: "1:844147175065:android:b5c4eb8e3b9db91c049208"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Explicitly set browser local persistence for robust session management
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn("Firebase Auth persistence error:", err);
});

export default app;
