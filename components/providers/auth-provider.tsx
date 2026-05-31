"use client";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User
} from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { firebaseMissingKeys, getFirebaseSetupMessage, isFirebaseConfigured } from "@/lib/firebase/client";
import { getFirebaseAuth } from "@/lib/firebase/auth";
import { mapFirebaseError, missingFirebaseConfigError } from "@/lib/firebase/errors";
import { ensureUserProfile } from "@/lib/users";
import type { LoginValues, SignupValues } from "@/lib/validation";
import type { UserProfile } from "@/types/user";

type AuthContextValue = {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  missingKeys: string[];
  configMessage: string | null;
  signUp: (values: SignupValues) => Promise<void>;
  signIn: (values: LoginValues) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function requireAuth() {
  const firebaseAuth = getFirebaseAuth();
  if (!firebaseAuth) {
    throw missingFirebaseConfigError();
  }

  return firebaseAuth;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(() => getFirebaseSetupMessage());

  useEffect(() => {
    const firebaseAuth = getFirebaseAuth();

    if (!firebaseAuth) {
      return;
    }

    return onAuthStateChanged(firebaseAuth, async (nextUser) => {
      setLoading(true);
      setUser(nextUser);

      if (!nextUser) {
        setProfile(null);
        setError(null);
        setLoading(false);
        return;
      }

      try {
        const nextProfile = await ensureUserProfile(nextUser);
        setProfile(nextProfile);
        setError(null);
      } catch (profileError) {
        setProfile(null);
        setError(mapFirebaseError(profileError));
      } finally {
        setLoading(false);
      }
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      error,
      isConfigured: isFirebaseConfigured,
      missingKeys: firebaseMissingKeys,
      configMessage: getFirebaseSetupMessage(),
      signUp: async (values) => {
        const firebaseAuth = requireAuth();
        const credential = await createUserWithEmailAndPassword(
          firebaseAuth,
          values.email,
          values.password
        );
        await updateProfile(credential.user, { displayName: values.name });
        const nextProfile = await ensureUserProfile(credential.user, {
          name: values.name,
          provider: "password"
        });
        setUser(credential.user);
        setProfile(nextProfile);
      },
      signIn: async (values) => {
        const firebaseAuth = requireAuth();
        const credential = await signInWithEmailAndPassword(
          firebaseAuth,
          values.email,
          values.password
        );
        const nextProfile = await ensureUserProfile(credential.user, {
          provider: "password"
        });
        setUser(credential.user);
        setProfile(nextProfile);
      },
      signInWithGoogle: async () => {
        const firebaseAuth = requireAuth();
        const provider = new GoogleAuthProvider();
        const credential = await signInWithPopup(firebaseAuth, provider);
        const nextProfile = await ensureUserProfile(credential.user, {
          provider: "google.com"
        });
        setUser(credential.user);
        setProfile(nextProfile);
      },
      resetPassword: async (email) => {
        const firebaseAuth = requireAuth();
        await sendPasswordResetEmail(firebaseAuth, email);
      },
      logout: async () => {
        const firebaseAuth = requireAuth();
        await signOut(firebaseAuth);
        setUser(null);
        setProfile(null);
      },
      refreshProfile: async () => {
        if (!user) return;
        const nextProfile = await ensureUserProfile(user);
        setProfile(nextProfile);
      }
    }),
    [error, loading, profile, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
