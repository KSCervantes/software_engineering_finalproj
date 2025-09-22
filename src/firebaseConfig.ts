// src/firebaseConfig.ts
import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyAVMqDC3aPYFF6eZN4qQJIMgrVKD_bJsu4",
  authDomain: "hm-operation-bcb87.firebaseapp.com",
  projectId: "hm-operation-bcb87",
  storageBucket: "hm-operation-bcb87.firebasestorage.app",
  messagingSenderId: "186429408248",
  appId: "1:186429408248:web:de15f091ae952e48ef8c0d",
  measurementId: "G-KWTD2NQYX2"
};

const app = initializeApp(firebaseConfig);

export default app;