import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
// 1. Import 'CameraView' and the new 'useCameraPermissions' hook
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function CameraScreen({ navigation }) {
  // 2. Use the new permissions hook
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  // The hook handles asking for permission automatically, but we can call this if needed.
  // We'll rely on the initial check for now.
  if (!permission) {
    // Camera permissions are still loading
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center' }}>We need your permission to show the camera</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
          <Text>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      const options = { quality: 0.5 }; // base64 is not needed for this flow
      const data = await cameraRef.current.takePictureAsync(options);
      navigation.navigate('Home', { photoUri: data.uri });
    }
  };

  return (
    <View style={styles.container}>
      {/* 3. Use the new 'CameraView' component with the 'facing' prop */}
      <CameraView 
        style={styles.camera} 
        facing="front"
        ref={cameraRef}
      />
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={takePicture}>
          <Text style={styles.text}> Take Picture </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    justifyContent: 'center',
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
  button: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionButton: {
    marginTop: 20,
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#ddd',
  },
  text: { 
    fontSize: 18, 
    color: 'black',
  },
});