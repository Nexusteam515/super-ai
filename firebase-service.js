// firebase-service.js
// Handles Google Sign-In and Cloud Firestore persistence

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAjpWdsxMxCICsMhISleFOR6BIyaNw1sgY",
  authDomain: "superai-tutor.firebaseapp.com",
  projectId: "superai-tutor",
  storageBucket: "superai-tutor.firebasestorage.app",
  messagingSenderId: "364864173216",
  appId: "1:364864173216:web:ce2ae82e51b6c8e9e705c5"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// --- Authentication ---
export async function loginWithGoogle() {
  try {
    // No alert() before this line so mobile browsers don't block the popup
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    // Save/update user profile in Firestore (non-blocking if rules are strict)
    setDoc(
      doc(db, "users", user.uid),
      {
        name: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        lastLogin: serverTimestamp()
      },
      { merge: true }
    ).catch((err) => console.warn("Firestore profile save skipped:", err));

    return user;
  } catch (error) {
    console.error("Google Sign-In error:", error.code, error.message);
    if (error.code === "auth/popup-blocked") {
      alert("Popup blocked! Please allow popups for this site and tap Sign in again.");
    }
    throw error;
  }
}

export function logoutUser() {
  return signOut(auth);
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

// Re-export Firestore helpers in case app.js imports them from here
export { doc, setDoc, getDoc, collection, getDocs, serverTimestamp };
// --- Save & Load Student Formulas ---
export async function saveFormulas(uid, formulas) {
  if (!uid) return;
  await setDoc(
    doc(db, "users", uid, "data", "formulas"),
    { items: formulas, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function loadFormulas(uid) {
  if (!uid) return [];
  const snap = await getDoc(doc(db, "users", uid, "data", "formulas"));
  return snap.exists() ? snap.data().items || [] : [];
}

// --- Save & Load Auto-Generated Practice Questions ---
export async function savePracticeQuestion(uid, q) {
  if (!uid || !q?.question) return;
  const id = btoa(unescape(encodeURIComponent(q.question.slice(0, 60)))).replace(/[^a-zA-Z0-9]/g, "");
  await setDoc(
    doc(db, "users", uid, "practice_questions", id),
    { ...q, createdAt: serverTimestamp() },
    { merge: true }
  );
}

export async function loadPracticeQuestions(uid) {
  if (!uid) return [];
  const snap = await getDocs(collection(db, "users", uid, "practice_questions"));
  return snap.docs.map((d) => d.data());
}

// --- Save & Load Module Progress ---
export async function saveModuleProgress(uid, courseCode, moduleId, stage) {
  if (!uid || !courseCode || !moduleId) return;
  await setDoc(
    doc(db, "users", uid, "progress", `${courseCode}_${moduleId}`),
    { courseCode, moduleId, stage, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function loadAllProgress(uid) {
  if (!uid) return [];
  const snap = await getDocs(collection(db, "users", uid, "progress"));
  return snap.docs.map((d) => d.data());
}
