// Firebase configuration
// Copy .env.example to .env and fill in your Firebase project values

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'dummy-api-key',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'dummy-auth-domain',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'dummy-project-id',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'dummy-storage-bucket',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'dummy-sender-id',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'dummy-app-id',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'dummy-measurement-id',
};

export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'dummy-gemini-key';
export const NVIDIA_API_KEY = import.meta.env.VITE_NVIDIA_API_KEY || 'dummy-nvidia-key';

export const APP_CONFIG = {
  name: "People's Priorities AI",
  tagline: "Turning Citizens' Voices into Actionable Development Priorities",
  version: '1.0.0',
  supportedLanguages: ['en', 'hi', 'mr', 'gu', 'ta', 'kn', 'bn', 'pa'],
  defaultLanguage: 'en',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
};
