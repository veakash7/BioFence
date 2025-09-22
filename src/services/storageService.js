// Add this function to your storageService.js file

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