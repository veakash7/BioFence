import { useState } from 'react';
import * as Location from 'expo-location';
import { collegeGeofence } from '../config/geofence';

export const useLocationCheck = () => {
  const [isChecking, setIsChecking] = useState(false);

  const checkLocation = async () => {
    setIsChecking(true);
    try {
      // 1. Request permission
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied.');
        setIsChecking(false);
        return { success: false, reason: 'permission_denied' };
      }

      // 2. Get location
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // 3. Check if within geofence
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
      console.error(error);
      setIsChecking(false);
      return { success: false, reason: 'error' };
    }
  };

  return { isChecking, checkLocation };
};