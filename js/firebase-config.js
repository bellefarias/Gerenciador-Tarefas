import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
  increment,
  query
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";
const firebaseConfig = {
  apiKey: "AIzaSyAT0uJGXFU6OGBonLcfA23lP5sGaZTX9OA",
  authDomain: "gerenciador-de-tarefas-1f33a.firebaseapp.com",
  projectId: "gerenciador-de-tarefas-1f33a",
  storageBucket: "gerenciador-de-tarefas-1f33a.firebasestorage.app",
  messagingSenderId: "801902759399",
  appId: "1:801902759399:web:31a7600d9430003f358142"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { 
  auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  db, collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, getDoc, increment, query
};