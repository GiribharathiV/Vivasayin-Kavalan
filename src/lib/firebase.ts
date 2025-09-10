import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: 'studio-8260578847-5b718',
  appId: '1:1068137569699:web:9cce46b7ebc81d673b0e16',
  storageBucket: 'studio-8260578847-5b718.firebasestorage.app',
  apiKey: 'AIzaSyDRcQ5FjeV7WGP9JvVriMhy0A33ke8Fc9s',
  authDomain: 'studio-8260578847-5b718.firebaseapp.com',
  messagingSenderId: '1068137569699',
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
