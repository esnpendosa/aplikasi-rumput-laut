import { db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export const getUserProfile = async (uid) => {
  try {
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
};

export const createUserProfile = async (uid, userData) => {
  try {
    await setDoc(doc(db, "users", uid), {
      ...userData,
      createdAt: new Date()
    });
  } catch (error) {
    console.error("Error creating user profile:", error);
  }
};

export const updateUserProfile = async (uid, updatedData) => {
  try {
    const docRef = doc(db, "users", uid);
    await setDoc(docRef, updatedData, { merge: true });
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};
