import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, SafeAreaView, TouchableOpacity } from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import StyledInput from '../../components/StyledInput';
import StyledButton from '../../components/StyledButton';
import Card from '../../components/Card';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // 1. We'll use this for the icon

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
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        {/* 2. Replace the <Image> component with a styled icon */}
        <MaterialCommunityIcons 
          name="fingerprint" 
          size={80} 
          color={theme.primary} 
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
  icon: {
    alignSelf: 'center',
    marginBottom: 20,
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