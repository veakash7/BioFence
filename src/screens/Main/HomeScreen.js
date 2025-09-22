import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, Image, Switch, SafeAreaView, TouchableOpacity } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication'; // --- ADD THIS IMPORT ---
import { useAuth } from '../../hooks/useAuth';
// --- UPDATE THIS IMPORT to include markAttendance ---
import { getUserProfile, markAttendance } from '../../services/firestoreService';
import { uploadAttendancePhoto } from '../../services/storageService'; // --- ADD THIS IMPORT ---
import { useLocationCheck } from '../../hooks/useLocation';
import { useTheme } from '../../context/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Card from '../../components/Card';

export default function HomeScreen({ navigation, route }) {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const styles = getStyles(theme);
  const { user, logout } = useAuth();
  const { isChecking, checkLocation } = useLocationCheck();
  const [userProfile, setUserProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('Ready to mark attendance.');
  const [livenessPhotoUri, setLivenessPhotoUri] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false); // --- ADD THIS STATE ---

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (user) {
        try {
          const docSnap = await getUserProfile(user.uid);
          if (docSnap.exists()) {
            setUserProfile(docSnap.data());
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };
    fetchUserProfile();
  }, [user]);

  // --- REPLACE THE OLD useEffect with this new one ---
  useEffect(() => {
    if (route.params?.photoUri) {
      const photoUri = route.params.photoUri;
      setLivenessPhotoUri(photoUri);
      
      const submitAttendance = async () => {
        if (!userProfile) {
            Alert.alert("Error", "User profile not loaded. Cannot submit attendance.");
            return;
        }
        setIsSubmitting(true);
        setStatusMessage('✅ Photo captured! Submitting attendance...');
        try {
          // 1. Upload photo to storage
          const downloadURL = await uploadAttendancePhoto(photoUri, user.uid);
          
          // 2. Record attendance in Firestore
          await markAttendance(user.uid, userProfile.name, downloadURL);
          
          setStatusMessage('🎉 Attendance Marked Successfully!');
          Alert.alert("Success", "Your attendance has been recorded for today.");
          
        } catch (error) {
          console.error(error);
          setStatusMessage('❌ Submission failed. Please try again.');
          Alert.alert("Error", "Could not submit your attendance. Please check your connection and try again.");
        } finally {
          setIsSubmitting(false);
          // Clear the photo from params to prevent re-triggering
          navigation.setParams({ photoUri: null }); 
        }
      };

      submitAttendance();
    }
  }, [route.params?.photoUri, userProfile]);
  // --- END OF REPLACEMENT ---

  const handleMarkAttendance = async () => {
    // Reset status for a new attempt
    setLivenessPhotoUri(null); 
    setStatusMessage('Checking your location...');
    
    const locationResult = await checkLocation();
    
    if (locationResult.success) {
      setStatusMessage('✅ Location verified. Please verify your identity.');
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        setStatusMessage('❌ Biometric scanner not available on this device.');
        return;
      }
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        setStatusMessage('❌ No biometrics enrolled on this device.');
        Alert.alert("Setup Required", "Please enroll a fingerprint or Face ID on your device to continue.");
        return;
      }
      const biometricResult = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Verify your identity to continue',
      });
      if (biometricResult.success) {
        setStatusMessage('✅ Identity verified! Please take a selfie.');
        navigation.navigate('Camera');
      } else {
        setStatusMessage('❌ Biometric authentication failed.');
      }
    } else {
      const reason = locationResult.reason;
      if (reason === 'permission_denied') {
        setStatusMessage('❌ Location permission denied.');
      } else if (reason === 'outside_geofence') {
        setStatusMessage('❌ You are not on campus.');
        Alert.alert("Failed", "You must be within the college geofence to mark attendance.");
      } else {
        setStatusMessage('❌ An error occurred while checking location.');
      }
    }
  };

  if (isLoading) {
    return <ActivityIndicator size="large" style={styles.loadingContainer} />;
  }

  if (!userProfile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.userName}>Could not load user profile.</Text>
            <TouchableOpacity style={styles.logoutButton} onPress={logout}>
              <MaterialCommunityIcons name="logout" size={24} color={theme.error} />
              <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome,</Text>
          <Text style={styles.userName}>{userProfile.name}!</Text>
        </View>
        <View style={styles.themeToggle}>
          <MaterialCommunityIcons name="theme-light-dark" size={24} color={theme.secondaryText} />
          <Switch
            value={isDarkMode}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.border, true: theme.success }}
            thumbColor={theme.card}
          />
        </View>
      </View>
      
      <View style={styles.content}>
        <Card style={styles.statusCard}>
          {livenessPhotoUri && (
            <Image source={{ uri: livenessPhotoUri }} style={styles.livenessImage} />
          )}
          <Text style={styles.statusText}>{statusMessage}</Text>
        </Card>

        {/* --- UPDATE THIS BUTTON'S DISABLED PROP --- */}
        <TouchableOpacity style={styles.actionButton} onPress={handleMarkAttendance} disabled={isChecking || isSubmitting}>
          {isChecking || isSubmitting ? 
            <ActivityIndicator color="#FFF" /> : 
            <MaterialCommunityIcons name="fingerprint" size={40} color="#FFF" />
          }
        </TouchableOpacity>
        <Text style={styles.actionText}>{isSubmitting ? 'Submitting...' : 'Mark Present'}</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <MaterialCommunityIcons name="logout" size={24} color={theme.error} />
          <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const getStyles = (theme) => StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.background,
    },
    container: { flex: 1, backgroundColor: theme.background },
    header: {
      paddingHorizontal: 20,
      paddingTop: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    welcome: {
      fontFamily: 'Poppins_400Regular',
      fontSize: 18,
      color: theme.secondaryText,
    },
    userName: {
      fontFamily: 'Poppins_700Bold',
      fontSize: 28,
      color: theme.text,
    },
    themeToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    statusCard: {
      alignItems: 'center',
      padding: 30,
    },
    livenessImage: {
      width: 150,
      height: 150,
      borderRadius: 10,
      marginBottom: 20,
      borderWidth: 2,
      borderColor: theme.success,
    },
    statusText: {
      fontFamily: 'Poppins_400Regular',
      fontSize: 16,
      color: theme.text,
      textAlign: 'center',
    },
    actionButton: {
      backgroundColor: theme.primary,
      width: 80,
      height: 80,
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 40,
      elevation: 8,
      shadowColor: theme.primary,
      shadowRadius: 10,
      shadowOpacity: 0.4,
    },
    actionText: {
      fontFamily: 'Poppins_700Bold',
      marginTop: 10,
      color: theme.primary,
      fontSize: 16,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      padding: 20,
      gap: 10,
    },
    logoutText: {
      fontFamily: 'Poppins_400Regular',
      color: theme.error,
      fontSize: 16,
    },
});