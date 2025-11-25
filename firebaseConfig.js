// Importăm funcțiile necesare
import { initializeApp } from "firebase/app";
// Importăm Auth cu persistență pentru React Native
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth"; 
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';


// 🔴 AICI TREBUIE SĂ PUI DATELE TALE DIN CONSOLA FIREBASE (Pasul 1)
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD92hK_zVUrSzsgFi7N4W4jbrHiIuk7sXs",
  authDomain: "romaniatour-a3c61.firebaseapp.com",
  projectId: "romaniatour-a3c61",
  storageBucket: "romaniatour-a3c61.firebasestorage.app",
  messagingSenderId: "847769562644",
  appId: "1:847769562644:web:81adeb2c8ea029253b8101"
};

// Inițializăm Firebase
const app = initializeApp(firebaseConfig);

// FIX: Inițializăm Auth cu AsyncStorage pentru a ține minte login-ul
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export { auth };