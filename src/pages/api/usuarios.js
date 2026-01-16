import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyDtzOUHJtxahDFWJ39E5J8445U9Nb6cwEs",
  authDomain: "x-prive.firebaseapp.com",
  projectId: "x-prive",
  storageBucket: "x-prive.firebasestorage.app",
  messagingSenderId: "380354355435",
  appId: "1:380354355435:web:6bb6f840caf0e1963e5eae",
  measurementId: "G-4ZTTELYNX0"
};


const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);


import { NextResponse } from 'next/server';
export async function GET() {
    return NextResponse.json({ status: "Database Conectado" });
}