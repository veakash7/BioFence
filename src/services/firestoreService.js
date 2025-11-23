import { doc, getDoc, collection, addDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

// Function to create a new user profile document in Firestore
export const createUserProfile = async (userId, userData) => {
  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, userData);
  } catch (error) {
    console.error("Error creating user profile: ", error);
    throw error;
  }
};

export const getUserProfile = (userId) => {
  const userDocRef = doc(db, 'users', userId);
  return getDoc(userDocRef);
};

// --- NEW FUNCTION ADDED ---
export const markAttendance = (userId, userName, photoURL) => {
  try {
    const attendanceCollectionRef = collection(db, 'attendance');
    return addDoc(attendanceCollectionRef, {
      userId: userId,
      userName: userName,
      photoURL: photoURL,
      timestamp: serverTimestamp(), // Use the server's timestamp
      status: 'Present'
    });
  } catch (error) {
    console.error("Error marking attendance: ", error);
    throw error;
  }
};
