import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, Image, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { useAuth } from '../../hooks/useAuth';
import { getUserProfile, markAttendance } from '../../services/firestoreService';
import { uploadAttendancePhoto } from '../../services/storageService';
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
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Effect to fetch the user's profile from Firestore
    useEffect(() => {
        const fetchUserProfile = async () => {
            if (user) {
                try {
                    const docSnap = await getUserProfile(user.uid);
                    if (docSnap.exists()) {
                        setUserProfile(docSnap.data());
                    } else {
                        Alert.alert("Profile not found", "Your user profile could not be loaded. Please contact support.");
                    }
                } catch (error) {
                    console.error("Error fetching user profile:", error);
                    Alert.alert("Error", "Could not fetch user profile. Please check your network connection.");
                } finally {
                    setIsLoading(false);
                }
            } else {
                setIsLoading(false);
            }
        };
        fetchUserProfile();
    }, [user]);

    // Effect to handle the photo returned from the CameraScreen
    useEffect(() => {
        const submitAttendance = async () => {
            if (!route.params?.photoUri || !userProfile || isSubmitting) {
                return;
            }
            
            setIsSubmitting(true);
            const photoUri = route.params.photoUri;
            setLivenessPhotoUri(photoUri);
            setStatusMessage('✅ Photo captured! Submitting attendance...');

            try {
                const downloadURL = await uploadAttendancePhoto(photoUri, user.uid);
                await markAttendance(user.uid, userProfile.name, downloadURL);
                setStatusMessage('🎉 Attendance Marked Successfully!');
                Alert.alert("Success", "Your attendance has been recorded for today.");
            } catch (error) {
                console.error("Attendance submission error:", error);
                setStatusMessage('❌ Submission failed. Please try again.');
                Alert.alert("Error", "Could not submit your attendance. Please check your connection and try again.");
            } finally {
                setIsSubmitting(false);
                navigation.setParams({ photoUri: null }); 
            }
        };
        submitAttendance();
    }, [route.params?.photoUri, userProfile, isSubmitting]);

    // Function to handle the multi-step attendance marking process
    const handleMarkAttendance = async () => {
        if (isChecking || isSubmitting) return;

        setStatusMessage('Checking your location...');
        const locationResult = await checkLocation();
        
        if (!locationResult.success) {
            const reason = locationResult.reason;
            let errorMessage = 'An error occurred while checking location.';
            if (reason === 'permission_denied') {
                errorMessage = 'Location permission denied.';
            } else if (reason === 'outside_geofence') {
                errorMessage = 'You are not on campus. You must be within the college geofence to mark attendance.';
            }
            setStatusMessage(`❌ ${errorMessage}`);
            Alert.alert("Failed", errorMessage);
            return;
        }

        setStatusMessage('✅ Location verified. Please verify your identity.');
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        if (!hasHardware) {
            setStatusMessage('❌ Biometric scanner not available on this device.');
            Alert.alert("Error", "Biometric authentication is not supported on this device.");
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
            // --- FIX: Use the unique screen name from the navigator ---
            navigation.navigate('LivenessCamera');
        } else {
            setStatusMessage('❌ Biometric authentication failed.');
            Alert.alert("Failed", "Biometric authentication failed. Please try again.");
        }
    };

    // Render loading state for the initial profile fetch
    if (isLoading) {
        return <ActivityIndicator size="large" style={styles.loadingContainer} color={theme.colors.primary} />;
    }

    // Render an error/empty state if the profile couldn't be loaded
    if (!user || !userProfile) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.content}>
                    <Text style={styles.userName}>Could not load user profile.</Text>
                    <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                        <MaterialCommunityIcons name="logout" size={24} color={theme.colors.error} />
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Render the main screen UI
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcome}>Welcome,</Text>
                    <Text style={styles.userName}>{userProfile.name}!</Text>
                </View>
                <View style={styles.themeToggle}>
                    <MaterialCommunityIcons name="theme-light-dark" size={24} color={theme.colors.secondaryText} />
                    <Switch
                        value={isDarkMode}
                        onValueChange={toggleTheme}
                        trackColor={{ false: theme.colors.border, true: theme.colors.success }}
                        thumbColor={theme.colors.card}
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
                <TouchableOpacity style={styles.actionButton} onPress={handleMarkAttendance} disabled={isChecking || isSubmitting}>
                    {isChecking || isSubmitting ? 
                        <ActivityIndicator color="#FFF" /> : 
                        <MaterialCommunityIcons name="fingerprint" size={40} color="#FFF" />
                    }
                </TouchableOpacity>
                <Text style={styles.actionText}>{isSubmitting ? 'Submitting...' : 'Mark Present'}</Text>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                <MaterialCommunityIcons name="logout" size={24} color={theme.colors.error} />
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
        backgroundColor: theme.colors.background,
    },
    container: { flex: 1, backgroundColor: theme.colors.background },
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
        color: theme.colors.secondaryText,
    },
    userName: {
        fontFamily: 'Poppins_700Bold',
        fontSize: 28,
        color: theme.colors.text,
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
        width: '100%',
    },
    livenessImage: {
        width: 150,
        height: 150,
        borderRadius: 10,
        marginBottom: 20,
        borderWidth: 2,
        borderColor: theme.colors.success,
    },
    statusText: {
        fontFamily: 'Poppins_400Regular',
        fontSize: 16,
        color: theme.colors.text,
        textAlign: 'center',
    },
    actionButton: {
        backgroundColor: theme.colors.primary,
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 40,
        elevation: 8,
        shadowColor: theme.colors.primary,
        shadowRadius: 10,
        shadowOpacity: 0.4,
    },
    actionText: {
        fontFamily: 'Poppins_700Bold',
        marginTop: 10,
        color: theme.colors.primary,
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
        color: theme.colors.error,
        fontSize: 16,
    },
});