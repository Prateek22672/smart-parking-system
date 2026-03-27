import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import {
  getReactNativePersistence,
  initializeAuth
} from "firebase/auth";

// 🔥 1. Add this import for the Realtime Database
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyA2puMkWPsbEkjvN7UDzP3GjXlmi-wxNQc",
  authDomain: "study-with-ai-999.firebaseapp.com",
  
  // 🔥 2. Add your database URL (Usually matches your project ID like this)
  databaseURL: "https://study-with-ai-999-default-rtdb.asia-southeast1.firebasedatabase.app",
  
  projectId: "study-with-ai-999",
  storageBucket: "study-with-ai-999.appspot.com",
  messagingSenderId: "244816089129",
  appId: "1:244816089129:web:2103c229bdfc0110aacc38",
};

const app = initializeApp(firebaseConfig);

// ✅ Correct Auth for React Native
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// 🔥 3. Initialize and export the database
export const database = getDatabase(app);