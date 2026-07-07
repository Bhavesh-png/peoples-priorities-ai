import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  signOut,
  updateProfile,
  type ConfirmationResult,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './index';
import type { User, UserRole } from '@/types';

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');

// ── Google Sign-In ─────────────────────────────────────────
export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return ensureUserDocument(result.user, 'citizen');
}

// ── Email/Password ──────────────────────────────────────────
export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return ensureUserDocument(result.user, 'citizen');
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName });
  return ensureUserDocument(result.user, 'citizen');
}

// ── Phone Sign-In ───────────────────────────────────────────
export function setupRecaptcha(containerId: string): RecaptchaVerifier {
  return new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
}

export async function sendPhoneOTP(
  phone: string,
  recaptcha: RecaptchaVerifier
): Promise<ConfirmationResult> {
  return signInWithPhoneNumber(auth, phone, recaptcha);
}

// ── Sign-Out ────────────────────────────────────────────────
export async function logout(): Promise<void> {
  await signOut(auth);
}

// ── Ensure Firestore user document exists ───────────────────
export async function ensureUserDocument(
  firebaseUser: { uid: string; email: string | null; displayName: string | null; photoURL: string | null; phoneNumber: string | null },
  defaultRole: UserRole = 'citizen'
): Promise<User> {
  const ref = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    const newUser: Omit<User, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: firebaseUser.displayName,
      photoURL: firebaseUser.photoURL,
      phoneNumber: firebaseUser.phoneNumber,
      role: defaultRole,
      isVerified: false,
      createdAt: serverTimestamp() as ReturnType<typeof serverTimestamp>,
    };
    await setDoc(ref, newUser);
    return { ...newUser, createdAt: new Date().toISOString() };
  }

  return snap.data() as User;
}

// ── Get user role from Firestore ────────────────────────────
export async function getUserRole(uid: string): Promise<UserRole> {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return (snap.data() as User).role;
  }
  return 'citizen';
}
