import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as fbSignOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Check if Firebase configuration is provided
const isFirebaseConfigured = 
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;

let firebaseApp: any;
let firestoreDb: any;
let firebaseAuth: any;
let firebaseStorage: any;

if (isFirebaseConfigured) {
  const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  
  firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  firestoreDb = getFirestore(firebaseApp);
  firebaseAuth = getAuth(firebaseApp);
  firebaseStorage = getStorage(firebaseApp);
}

export const isMockMode = !isFirebaseConfigured;

// Define a unified User type
export interface GSAUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'ambassador' | 'admin';
}

// Global state for listeners in mock mode
const mockAuthListeners: ((user: GSAUser | null) => void)[] = [];
let currentMockUser: GSAUser | null = null;

// Initialize mock user from localStorage if it exists
if (typeof window !== 'undefined') {
  const savedUser = localStorage.getItem('gsa_buddy_mock_user');
  if (savedUser) {
    try {
      currentMockUser = JSON.parse(savedUser);
    } catch (e) {
      console.error("Failed to parse saved mock user", e);
    }
  }
}

// ----------------------------------------------------
// Authentication Service Wrapper
// ----------------------------------------------------

export const signInWithGoogle = async (): Promise<GSAUser> => {
  if (!isFirebaseConfigured) {
    // Mock login flow
    const mockUser: GSAUser = {
      uid: 'mock-gsa-user-123',
      email: 'ambassador@university.edu',
      displayName: 'Alex Rivers',
      photoURL: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=120',
      role: 'ambassador'
    };
    currentMockUser = mockUser;
    localStorage.setItem('gsa_buddy_mock_user', JSON.stringify(mockUser));
    
    // Notify all listeners
    mockAuthListeners.forEach(listener => listener(mockUser));
    return mockUser;
  }
  
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(firebaseAuth, provider);
  const user = result.user;
  
  const gsaUser: GSAUser = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    role: 'ambassador' // Default
  };
  return gsaUser;
};

export const signOutUser = async (): Promise<void> => {
  if (!isFirebaseConfigured) {
    currentMockUser = null;
    localStorage.removeItem('gsa_buddy_mock_user');
    mockAuthListeners.forEach(listener => listener(null));
    return;
  }
  await fbSignOut(firebaseAuth);
};

export const onAuthStateSubscription = (callback: (user: GSAUser | null) => void): (() => void) => {
  if (!isFirebaseConfigured) {
    // Register mock listener
    mockAuthListeners.push(callback);
    // Immediately call back with current mock user
    callback(currentMockUser);
    
    // Return unsubscribe function
    return () => {
      const index = mockAuthListeners.indexOf(callback);
      if (index > -1) {
        mockAuthListeners.splice(index, 1);
      }
    };
  }
  
  return onAuthStateChanged(firebaseAuth, (user) => {
    if (user) {
      const gsaUser: GSAUser = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: 'ambassador'
      };
      callback(gsaUser);
    } else {
      callback(null);
    }
  });
};

// ----------------------------------------------------
// Mock LocalStorage Database and Storage Fallback
// ----------------------------------------------------

export const localDb = {
  get: (key: string): any => {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(`gsa_buddy_db_${key}`);
    return data ? JSON.parse(data) : null;
  },
  
  set: (key: string, value: any): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`gsa_buddy_db_${key}`, JSON.stringify(value));
  },

  update: (key: string, value: any): void => {
    if (typeof window === 'undefined') return;
    const current = localDb.get(key) || {};
    const updated = { ...current, ...value };
    localDb.set(key, updated);
  }
};

export { firestoreDb, firebaseAuth, firebaseStorage };
