import * as firebaseApp from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDPBI3BgOOn27mdMt3K61RbRyQZPLVOyK8",
  authDomain: "omkar-pvc.firebaseapp.com",
  projectId: "omkar-pvc",
  storageBucket: "omkar-pvc.firebasestorage.app",
  messagingSenderId: "197862764858",
  appId: "1:197862764858:web:2807f7dda2d5ba44ab6003",
  measurementId: "G-8K03Y2KKQM"
};

// Initialize Firebase
// Using namespace import to resolve potential type definition conflicts
const app = firebaseApp.initializeApp(firebaseConfig);

// Exports
export const db = getFirestore(app);
export const auth = getAuth(app);