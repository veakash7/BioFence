import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../config/firebase';

// Function to handle user registration
export const signUp = (email, password) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

// Function to handle user login
export const signIn = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// Function to handle user logout
export const logOut = () => {
  return signOut(auth);
};