import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Button, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useTheme } from '../../context/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function CameraScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>We need your permission to show the camera</Text>
        <Button onPress={requestPermission} title="Grant Permission" color={theme.colors.primary} />
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const options = { quality: 0.5 };
        const data = await cameraRef.current.takePictureAsync(options);

        if (data && data.uri) {
          // --- FIX: Navigate back to the PREVIOUS screen ---
          // This makes the component reusable for both flows.
          const routes = navigation.getState()?.routes;
          const prevRouteName = routes[routes.length - 2]?.name;
          
          if (prevRouteName) {
            navigation.navigate({
              name: prevRouteName,
              params: { photoUri: data.uri },
              merge: true,
            });
          } else {
             // Fallback in case we can't find the previous screen
             navigation.goBack();
          }

        } else {
          Alert.alert("Error", "Failed to capture photo. Please try again.");
        }
      } catch (error) {
        console.error("Error taking photo:", error);
        Alert.alert("Error", "Failed to take a photo. Please try again.");
      }
    }
  };

  return (
    <View style={styles.container}>
      <CameraView 
        style={styles.camera} 
        facing="front"
        ref={cameraRef}
      />
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.shutterButton} onPress={takePicture}>
          <MaterialCommunityIcons name="camera-iris" size={60} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const getStyles = (theme) => StyleSheet.create({
  container: { 
    flex: 1,
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: theme.colors.background,
  },
  permissionText: {
    textAlign: 'center',
    fontSize: 18,
    color: theme.colors.text,
    marginBottom: 20,
  },
  camera: { 
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    padding: 30,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  shutterButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
});
