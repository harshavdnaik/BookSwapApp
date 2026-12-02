import { updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

export async function getMyProfile() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in to view your profile.");
  }

  const profileRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(profileRef);
  const data = snapshot.exists() ? snapshot.data() : {};

  return {
    name: data.name || user.displayName || "",
    email: user.email || "",
    college: data.college || "",
  };
}

export async function saveMyProfile({ name, college }) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in to update your profile.");
  }

  const cleanName = name.trim();
  const cleanCollege = college.trim();

  if (!cleanName) {
    throw new Error("Name cannot be empty.");
  }

  if (cleanName.length > 80 || cleanCollege.length > 150) {
    throw new Error("Please shorten your profile details.");
  }

  await updateProfile(user, {
    displayName: cleanName,
  });

  await setDoc(
    doc(db, "users", user.uid),
    {
      name: cleanName,
      email: user.email || "",
      college: cleanCollege,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );

  return {
    name: cleanName,
    email: user.email || "",
    college: cleanCollege,
  };
}
