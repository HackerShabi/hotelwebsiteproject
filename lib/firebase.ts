// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBx19xB8ETNTZhtFILY4khQZFP-Gx1ahY4",
  authDomain: "hotelwebsite-bca40.firebaseapp.com",
  projectId: "hotelwebsite-bca40",
  storageBucket: "hotelwebsite-bca40.firebasestorage.app",
  messagingSenderId: "800577983751",
  appId: "1:800577983751:web:dafdedaf19301bc8dca1a2",
  measurementId: "G-LJF2VK5T3F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Configure Firestore to help with CORS issues
// Note: We're not using custom settings as they're not needed for this application
// The default Firebase configuration should handle CORS properly

// Initialize Analytics (only in browser)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;