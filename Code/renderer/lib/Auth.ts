// lib/firebaseAuth.ts
import { signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { auth } from './firebase';

// Sign in a user with email and password
export const loginUser = async (email: string, password: string): Promise<User> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    throw new Error((error as Error).message);
  }
};

// Sign out the current user
export const logoutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    throw new Error((error as Error).message);
  }
};