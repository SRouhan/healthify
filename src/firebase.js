import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"

const firebaseConfig = {
  apiKey: "AIzaSyDU2g2lMLCOpeJp97W9v04QT7MmQdj_b5I",
  authDomain: "healthify-af21f.firebaseapp.com",
  projectId: "healthify-af21f",
  storageBucket: "healthify-af21f.firebasestorage.app",
  messagingSenderId: "400721900697",
  appId: "1:400721900697:web:5ef6947fe3976efd9ef408",
  measurementId: "G-72FP13R1FG"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)