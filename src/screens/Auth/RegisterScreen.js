import React, { useState, useEffect } from 'react';
import { 
    View, Text, StyleSheet, Alert, TouchableOpacity,
    Image, KeyboardAvoidingView, ScrollView, Platform,
    TouchableWithoutFeedback, Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { uploadImageAndGetDownloadURL } from '../../services/storageService';
import { createUserProfile } from '../../services/firestoreService';
import StyledInput from '../../components/StyledInput';
import StyledButton from '../../components/StyledButton';
import Card from '../../components/Card';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function RegisterScreen({ navigation, route }) {
    const { theme } = useTheme();
    const styles = getStyles(theme);
    const { register } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [imageUri, setImageUri] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // Navigates to the custom CameraScreen
    const handleChoosePhoto = () => {
        navigation.navigate('ProfileCamera');
    };

    // Listens for the photo to be passed back from the CameraScreen
    useEffect(() => {
        if (route.params?.photoUri) {
            setImageUri(route.params.photoUri);
            navigation.setParams({ photoUri: null });
        }
    }, [route.params?.photoUri]);

    const handleRegister = async () => {
        if (!email || !password || !name || !imageUri) {
            Alert.alert("Incomplete Form", "Please fill in all fields and add a profile photo.");
            return;
        }
        setIsLoading(true);
        try {
            const userCredential = await register(email, password);
            const user = userCredential.user;
            const storagePath = `profile-photos/${user.uid}.jpg`;
            const photoURL = await uploadImageAndGetDownloadURL(imageUri, storagePath);
            await createUserProfile(user.uid, {
                name,
                email,
                photoURL,
                uid: user.uid,
            });
            Alert.alert("Success", "Account created successfully! You can now login.");
            navigation.navigate('Login');
        } catch (error) {
            console.error("Registration error:", error);
            let errorMessage = "Registration failed. Please try again.";
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = "This email is already in use.";
            } else if (error.code === 'auth/weak-password') {
                errorMessage = "Password should be at least 6 characters.";
            } else if (error.message.includes('permission')) {
                errorMessage = "Failed to upload photo. Check Firebase Storage permissions.";
            }
            Alert.alert("Registration Failed", errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
            <SafeAreaView style={styles.container}>
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <View style={styles.content}>
                            <Text style={styles.title}>Create Account</Text>
                            <Text style={styles.subtitle}>Let's get you started</Text>
                            <TouchableOpacity onPress={handleChoosePhoto} disabled={isLoading}>
                            {imageUri ? (
                                <Image source={{ uri: imageUri }} style={styles.image} />
                            ) : (
                                <View style={styles.imagePlaceholder}>
                                    <MaterialCommunityIcons name="camera-plus" size={40} color={theme.colors.secondaryText} />
                                    <Text style={styles.imagePlaceholderText}>Add Photo</Text>
                                </View>
                            )}
                            </TouchableOpacity>
                            <Card>
                                <StyledInput iconName="account-outline" placeholder="Full Name" value={name} onChangeText={setName} />
                                <StyledInput iconName="email-outline" placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
                                <StyledInput iconName="lock-outline" placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
                                <StyledButton title={isLoading ? "Creating Account..." : "Register"} onPress={handleRegister} disabled={isLoading} />
                            </Card>
                            <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={isLoading}>
                                <Text style={styles.linkText}> Already have an account? <Text style={styles.linkTextBold}>Login</Text> </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </ScrollView>
            </SafeAreaView>
        </KeyboardAvoidingView>
    );
}

const getStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: { flex: 1, justifyContent: 'center', padding: 20 },
    title: {
        fontFamily: 'Poppins_700Bold', fontSize: 28,
        color: theme.colors.text, textAlign: 'center',
    },
    subtitle: {
        fontFamily: 'Poppins_400Regular', fontSize: 16,
        color: theme.colors.secondaryText, marginBottom: 20, textAlign: 'center',
    },
    image: {
        width: 120, height: 120, borderRadius: 60, alignSelf: 'center',
        marginBottom: 20, borderWidth: 3, borderColor: theme.colors.primary,
    },
    imagePlaceholder: {
        width: 120, height: 120, borderRadius: 60, alignSelf: 'center',
        justifyContent: 'center', alignItems: 'center', marginBottom: 20,
        backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border,
    },
    imagePlaceholderText: {
        color: theme.colors.secondaryText, marginTop: 5, fontFamily: 'Poppins_400Regular',
    },
    linkText: {
        fontFamily: 'Poppins_400Regular',
        color: theme.colors.secondaryText, textAlign: 'center', marginTop: 20,
    },
    linkTextBold: {
        fontFamily: 'Poppins_700Bold',
        color: theme.colors.primary,
    }
});