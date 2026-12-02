import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";

import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import { auth, db } from "../firebase";

export async function registerUser(name, email, password) {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  const credential = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    password,
  );

  await updateProfile(credential.user, {
    displayName: cleanName,
  });

  await setDoc(doc(db, "users", credential.user.uid), {
    name: cleanName,
    email: cleanEmail,
    college: "",
    createdAt: serverTimestamp(),
  });

  return credential.user;
}

export async function loginUser(email, password) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password,
  );

  return credential.user;
}

export async function logoutUser() {
  await signOut(auth);
}

// Send password reset email.
export async function resetUserPassword(email) {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail) {
    throw new Error("Please enter your email address.");
  }

  await sendPasswordResetEmail(auth, cleanEmail);

  return true;
}
