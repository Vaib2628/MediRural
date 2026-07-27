import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';

export const testFirebaseConfig = () => {
  try {
    // Check if Firebase is initialized
    if (!auth) {
      throw new Error('Firebase auth not initialized');
    }

    // Check if Google provider is configured
    if (!googleProvider) {
      throw new Error('Google provider not configured');
    }

    // Check environment variables using Vite import.meta.env
    const envVars = {
      VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
      VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID
    };

    const missingVars = Object.entries(envVars)
      .filter(([_, value]) => !value)
      .map(([key]) => key);
    
    if (missingVars.length > 0) {
      throw new Error(`Missing environment variables: ${missingVars.join(', ')}`);
    }

    if (!isFirebaseConfigured()) {
      throw new Error('Firebase configuration validation failed.');
    }

    console.log('✅ Firebase configuration is valid');
    return true;
  } catch (error) {
    console.error('❌ Firebase configuration error:', error.message);
    return false;
  }
};