import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/firebase';
import { getUser } from '@/firebase/firestore';
import { getUserRole } from '@/firebase/auth';
import type { User, UserRole } from '@/types';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  user: User | null;
  role: UserRole;
  loading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  firebaseUser: null,
  user: null,
  role: 'citizen',
  loading: true,
  isAuthenticated: false,
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>('citizen');
  const [loading, setLoading] = useState(true);

  const loadUserData = useCallback(async (fbUser: FirebaseUser) => {
    try {
      const [userData, userRole] = await Promise.all([
        getUser(fbUser.uid),
        getUserRole(fbUser.uid),
      ]);
      setUser(userData);
      setRole(userRole);
    } catch (err) {
      console.error('Failed to load user data:', err);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (firebaseUser) {
      await loadUserData(firebaseUser);
    }
  }, [firebaseUser, loadUserData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        await loadUserData(fbUser);
      } else {
        setUser(null);
        setRole('citizen');
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [loadUserData]);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        user,
        role,
        loading,
        isAuthenticated: !!firebaseUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
