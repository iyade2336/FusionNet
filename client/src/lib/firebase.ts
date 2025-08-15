import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "GOOGLE_API_KEY",
  authDomain: "sensorsync-75ec3.firebaseapp.com",
  databaseURL: "https://sensorsync-75ec3-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "sensorsync-75ec3",
  storageBucket: "sensorsync-75ec3.firebasestorage.app",
  messagingSenderId: "338174962067",
  appId: "1:338174962067:web:657036bf67d70be7656066"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export default app;