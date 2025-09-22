import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { uploadImageAndGetDownloadURL } from '../../services/storageService';
import { createUserProfile } from '../../services/firestoreService';

// Import Custom Components
import StyledInput from '../../components/StyledInput';
import StyledButton from '../../components/StyledButton';
import Card from '../../components/Card';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function RegisterScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const { register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChoosePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow camera access to sign up.");
      return;
    }

    const pickerResult = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!pickerResult.canceled) {
      setImageUri(pickerResult.assets[0].uri);
    }
  };

  const handleRegister = async () => {
    if (!email || !password || !name || !imageUri) {
      Alert.alert("Incomplete Form", "Please fill in all fields and add a profile photo.");
      return;
    }
    setIsLoading(true);
    try {
      const userCredential = await register(email, password);
      const userId = userCredential.user.uid;
      const photoURL = await uploadImageAndGetDownloadURL(imageUri, userId);
      await createUserProfile(userId, {
        name: name,
        email: email,
        photoURL: photoURL,
      });
      // Navigation will happen automatically via the AuthProvider
    } catch (error) {
      Alert.alert("Registration Failed", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Let's get you started</Text>

        <TouchableOpacity onPress={handleChoosePhoto}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <MaterialCommunityIcons name="camera-plus" size={40} color={theme.secondaryText} />
              <Text style={styles.imagePlaceholderText}>Add Photo</Text>
            </View>
          )}
        </TouchableOpacity>

        <Card>
          <StyledInput
            iconName="account-outline"
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
          />
          <StyledInput
            iconName="email-outline"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <StyledInput
            iconName="lock-outline"
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <StyledButton 
            title={isLoading ? "Creating Account..." : "Register"}
            onPress={handleRegister} 
            disabled={isLoading}
          />
        </Card>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={isLoading}>
          <Text style={styles.linkText}>
            Already have an account? <Text style={styles.linkTextBold}>Login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: theme.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 16,
    color: theme.secondaryText,
    marginBottom: 20,
    textAlign: 'center',
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    marginBottom: 20,
    borderWidth: 3,
    borderColor: theme.primary,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
  },
  imagePlaceholderText: {
    color: theme.secondaryText,
    marginTop: 5,
  },
  linkText: {
    fontFamily: 'Poppins_400Regular',
    color: theme.secondaryText,
    textAlign: 'center',
    marginTop: 20,
  },
  linkTextBold: {
    fontFamily: 'Poppins_700Bold',
    color: theme.primary,
  }
});