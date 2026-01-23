
// Fix: Use modular SDK imports for Firebase v9+ to resolve "no exported member" errors
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDvTkp8Oo_pmoZUkBUbp7SPgBW16jFg98o",
  authDomain: "bell-system-8dccf.firebaseapp.com",
  databaseURL: "https://bell-system-8dccf-default-rtdb.firebaseio.com",
  projectId: "bell-system-8dccf",
  storageBucket: "bell-system-8dccf.firebasestorage.app",
  messagingSenderId: "66779285776",
  appId: "1:66779285776:web:0f430a3236e5b0e4e6bd95",
  measurementId: "G-H1DK5GH3DG"
};

// Initialize Firebase app instance
const app = initializeApp(firebaseConfig);
// Provide database and auth services
const db = getDatabase(app);
const auth = getAuth(app);

export { db, auth };
