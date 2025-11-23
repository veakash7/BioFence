import { useState } from 'react';
import * as Location from 'expo-location';
import { collegeGeofence } from '../config/geofence';
import { Alert } from 'react-native';

export const useLocationCheck = () => {
  const [isChecking, setIsChecking] = useState(false);

  const checkLocation = async () => {
    setIsChecking(true);
    try {
      // 1. Request permission
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need your location permissions to mark attendance.');
        setIsChecking(false);
        return { success: false, reason: 'permission_denied' };
      }

      // 2. Get location
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = location.coords;

      // 3. Check if geofence data is available
      if (!collegeGeofence || !collegeGeofence.minLat || !collegeGeofence.maxLat || !collegeGeofence.minLon || !collegeGeofence.maxLon) {
        Alert.alert('Configuration Error', 'Geofence data is not configured correctly. Please contact support.');
        setIsChecking(false);
        return { success: false, reason: 'geofence_error' };
      }

      // 4. Check if within geofence
      const isInGeofence =
        latitude >= collegeGeofence.minLat &&
        latitude <= collegeGeofence.maxLat &&
        longitude >= collegeGeofence.minLon &&
        longitude <= collegeGeofence.maxLon;
      
      setIsChecking(false);
      
      if (isInGeofence) {
        return { success: true };
      } else {
        return { success: false, reason: 'outside_geofence' };
      }
    } catch (error) {
      console.error("Location check error: ", error);
      setIsChecking(false);
      Alert.alert('Error', 'Failed to get location. Please try again.');
      return { success: false, reason: 'error' };
    }
  };

  return { isChecking, checkLocation };
};
