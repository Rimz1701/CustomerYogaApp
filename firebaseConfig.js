import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyDELUF-_KaSN7klKwOP8CyOY1KGEiyYOJc",
    authDomain: "yogaapp-4345c.firebaseapp.com",
    projectId: "yogaapp-4345c",
    storageBucket: "yogaapp-4345c.firebasestorage.app",
    messagingSenderId: "316663933799",
    appId: "1:316663933799:web:24a2d06baa57c5dbc81dc2",
    measurementId: "G-8RMR6SX1X0"
};

let app;
let auth;

if (!getApps().length) {
    try {
        app = initializeApp(firebaseConfig);
        auth = initializeAuth(app, {
            persistence: getReactNativePersistence(ReactNativeAsyncStorage)
        });
    } catch (error) {
        console.log("Error initializing app: " + error);
    }
} else {
    app = getApp();
    auth = getAuth(app);
}

export { auth };
export const firestore = getFirestore(app);