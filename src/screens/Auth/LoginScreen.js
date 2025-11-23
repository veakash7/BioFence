import React, { useState } from 'react';
// --- FIX: Added necessary components for keyboard handling ---
import { 
    View, Text, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, 
    ScrollView, Platform, TouchableWithoutFeedback, Keyboard 
} from 'react-native';
// --- FIX: Import SafeAreaView from the correct library ---
import { SafeAreaView } from 'react-native-safe-area-context'; 
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import StyledInput from '../../components/StyledInput';
import StyledButton from '../../components/StyledButton';
import Card from '../../components/Card';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function LoginScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();

  const handleLogin = async () => {
    try {
      if (!email || !password) {
        Alert.alert("Login Failed", "Please enter both email and password.");
        return;
      }
      await login(email, password);
    } catch (error) {
      Alert.alert("Login Failed", error.message);
    }
  };

  return (
    // --- FIX: Re-added KeyboardAvoidingView and ScrollView ---
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={styles.content}>
                
                <MaterialCommunityIcons 
                    name="fingerprint" 
                    size={80} 
                    // --- FIX: Access color from theme.colors ---
                    color={theme.colors.primary} 
                    style={styles.icon} 
                />

                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>Sign in to your account</Text>
                
                <Card>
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
                    <StyledButton title="Login" onPress={handleLogin} />
                </Card>

                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                    <Text style={styles.linkText}>
                    Don't have an account? <Text style={styles.linkTextBold}>Register</Text>
                    </Text>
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
    // --- FIX: Access color from theme.colors ---
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  icon: {
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    // --- FIX: Access color from theme.colors ---
    color: theme.colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 16,
    // --- FIX: Access color from theme.colors ---
    color: theme.colors.secondaryText,
    marginBottom: 20,
    textAlign: 'center',
  },
  linkText: {
    fontFamily: 'Poppins_400Regular',
    // --- FIX: Access color from theme.colors ---
    color: theme.colors.secondaryText,
    textAlign: 'center',
    marginTop: 20,
  },
  linkTextBold: {
    fontFamily: 'Poppins_700Bold',
    // --- FIX: Access color from theme.colors ---
    color: theme.colors.primary,
  }
});