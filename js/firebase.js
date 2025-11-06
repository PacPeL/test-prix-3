// Firebase configuração
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getDatabase, ref, set, get, push, onValue, update } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAvDVmtdN4R5QyNMfpECQfj_5KfVIUjvOs",
  authDomain: "grandprix-409f4.firebaseapp.com",
  projectId: "grandprix-409f4",
  storageBucket: "grandprix-409f4.firebasestorage.app",
  messagingSenderId: "185042357411",
  appId: "1:185042357411:web:a88a92a8d92c945793c316"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db, ref, set, get, push, onValue, update };