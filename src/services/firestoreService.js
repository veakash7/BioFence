// Add this function to your firestoreService.js file

import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export const markAttendance = (userId, userName, photoURL) => {
  try {
    const attendanceCollectionRef = collection(db, 'attendance');
    return addDoc(attendanceCollectionRef, {
      userId: userId,
      userName: userName,
      photoURL: photoURL,
      timestamp: serverTimestamp(), // Use the server's timestamp
      status: 'Present' // For now, status is always 'Present'
    });
  } catch (error) {
    console.error("Error marking attendance: ", error);
    throw error;
  }
};