import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';

import HomeScreen from '../screens/Main/HomeScreen';
import CameraScreen from '../screens/Main/CameraScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user } = useAuth();
  const { theme } = useTheme();

  const screenOptions = {
    headerStyle: { backgroundColor: theme.colors.card },
    headerTintColor: theme.colors.text,
    headerTitleStyle: { fontFamily: 'Poppins_700Bold' },
  };

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {user ? (
        // Screens for logged-in users
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'BioFence Dashboard' }} />
          {/* --- FIX: Rename to LivenessCamera --- */}
          <Stack.Screen name="LivenessCamera" component={CameraScreen} options={{ title: 'Liveness Check' }} />
        </>
      ) : (
        // Screens for logged-out users
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create Account' }} />
          {/* --- FIX: Rename to ProfileCamera --- */}
          <Stack.Screen name="ProfileCamera" component={CameraScreen} options={{ title: 'Take Profile Photo' }} />
        </>
      )}
    </Stack.Navigator>
  );
}