import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { auth } from '../firebase';
import { dataService } from './dataService';
import { User } from '../types';

const provider = new GoogleAuthProvider();

export const authService = {
  async login(): Promise<FirebaseUser | null> {
    try {
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      
      // Check if user exists in Firestore, if not create
      const existingUser = await dataService.get<User>('users', firebaseUser.uid);
      if (!existingUser) {
        const newUser: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'Unknown User',
          email: firebaseUser.email || '',
          role: firebaseUser.email === 'duongnguyencam05@gmail.com' ? 'admin' : 'trainer'
        };
        await dataService.create('users', newUser);
      }
      
      return firebaseUser;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  onAuthChange(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  }
};
