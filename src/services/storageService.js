import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';

// For user profile pictures during registration
export const uploadImageAndGetDownloadURL = async (imageUri, userId) => {
  try {
    const response = await fetch(imageUri);
    const blob = await response.blob();
    const imageRef = ref(storage, `profile-photos/${userId}.jpg`);
    await uploadBytes(imageRef, blob);
    return await getDownloadURL(imageRef);
  } catch (error) {
    console.error("Error uploading image: ", error);
    throw error;
  }
};

// --- NEW FUNCTION ADDED ---
// For attendance liveness photos
export const uploadAttendancePhoto = async (uri, userId) => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    // Create a unique filename for each attendance photo
    const timestamp = new Date().toISOString();
    const storageRef = ref(storage, `attendanceImages/${userId}/${timestamp}.jpg`);

    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading attendance photo: ", error);
    throw error;
  }
};