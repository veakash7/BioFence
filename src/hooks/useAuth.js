import React, { createContext, useState, useEffect, useContext } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import * as AuthService from '../services/authService';

// 1. Create the context
const AuthContext = createContext();

// 2. Create the provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This listener is the key to persistent authentication
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setIsLoading(false);
    });

    // Cleanup subscription on unmount
    return unsubscribe;
  }, []);

  const value = {
    user,
    isLoading,
    login: AuthService.signIn,
    register: AuthService.signUp,
    logout: AuthService.logOut,
  };

  // Don't render the app until we've checked the auth status
  return (
    <AuthContext.Provider value={value}>
    {isLoading ? null : children}
    </AuthContext.Provider>
);
};

// 3. Create the custom hook for easy consumption
export const useAuth = () => {
  return useContext(AuthContext);
};