import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD2bZzW97sVwpJfZDWhYiH1_SvuzTJzmQU",
  authDomain: "confessanonymously.firebaseapp.com",
  projectId: "confessanonymously",
  storageBucket: "confessanonymously.firebasestorage.app",
  messagingSenderId: "793376778204",
  appId: "1:793376778204:web:70046430aae59259dc5119",
  measurementId: "G-02NRC2NNLE"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
