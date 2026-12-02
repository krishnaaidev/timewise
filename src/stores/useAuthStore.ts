import { create } from 'zustand';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';
import { UserProfile } from '../types/auth';
import { storage } from '../services/storage';
import { auth, isFirebaseConfigured } from '../services/firebaseClient';
import {
  fetchUserProfileFromFirestore,
  saveUserProfileToFirestore,
} from '../services/firestoreSync';

interface LocalAccountRecord {
  uid: string;
  email: string;
  password: string;
  fullName: string;
  createdAt: string;
}

interface AuthStoreState {
  user: UserProfile | null;
  isLoading: boolean;
  isInitialized: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

const LOCAL_ACCOUNTS_KEY = 'timewise_local_accounts_v1';
const ACTIVE_LOCAL_UID_KEY = 'timewise_active_uid_v1';

function buildProfileFromFirebaseUser(fbUser: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}): UserProfile {
  return {
    id: fbUser.uid,
    email: fbUser.email || '',
    fullName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Student',
    avatarUrl: fbUser.photoURL || undefined,
    createdAt: new Date().toISOString(),
  };
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  user: null,
  isLoading: false,
  isInitialized: false,
  isAuthenticated: false,

  initializeAuth: async () => {
    if (isFirebaseConfigured && auth) {
      getRedirectResult(auth).catch(() => {});

      onAuthStateChanged(auth, (fbUser) => {
        if (fbUser) {
          const baseProfile = buildProfileFromFirebaseUser(fbUser);
          // Hydrate cached local profile first, then sync Firestore in background
          storage.getItem(`timewise_${fbUser.uid}_profile`).then((cached) => {
            if (cached) {
              set({ user: JSON.parse(cached), isAuthenticated: true, isInitialized: true });
            } else {
              set({ user: baseProfile, isAuthenticated: true, isInitialized: true });
              storage.setItem(`timewise_${fbUser.uid}_profile`, JSON.stringify(baseProfile));
            }
          });

          fetchUserProfileFromFirestore(fbUser.uid).then((remote) => {
            if (remote) {
              set({ user: remote });
              storage.setItem(`timewise_${fbUser.uid}_profile`, JSON.stringify(remote));
            } else {
              saveUserProfileToFirestore(baseProfile);
            }
          });
        } else {
          set({ user: null, isAuthenticated: false, isInitialized: true });
        }
      });
      return;
    }

    try {
      const activeUid = await storage.getItem(ACTIVE_LOCAL_UID_KEY);
      if (activeUid) {
        const savedProfile = await storage.getItem(`timewise_${activeUid}_profile`);
        if (savedProfile) {
          set({
            user: JSON.parse(savedProfile),
            isAuthenticated: true,
            isInitialized: true,
          });
          return;
        }
      }
    } catch {
      // Ignore
    }
    set({ user: null, isAuthenticated: false, isInitialized: true });
  },

  login: async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { success: false, error: 'Please enter both email and password.' };
    }
    set({ isLoading: true });
    try {
      if (isFirebaseConfigured && auth) {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const profile = buildProfileFromFirebaseUser(cred.user);
        set({ user: profile, isAuthenticated: true, isLoading: false });

        // Background profile fetch (never blocks login)
        fetchUserProfileFromFirestore(cred.user.uid).then((remote) => {
          if (remote) set({ user: remote });
        });
        return { success: true };
      }

      const rawAccounts = await storage.getItem(LOCAL_ACCOUNTS_KEY);
      const accounts: LocalAccountRecord[] = rawAccounts ? JSON.parse(rawAccounts) : [];
      const found = accounts.find(
        (a) => a.email === cleanEmail && a.password === password
      );
      if (!found) {
        set({ isLoading: false });
        return { success: false, error: 'Invalid email or password. Please sign up if you are new.' };
      }

      const savedProfileRaw = await storage.getItem(`timewise_${found.uid}_profile`);
      const profile: UserProfile = savedProfileRaw
        ? JSON.parse(savedProfileRaw)
        : {
            id: found.uid,
            email: found.email,
            fullName: found.fullName,
            createdAt: found.createdAt,
          };

      await storage.setItem(ACTIVE_LOCAL_UID_KEY, found.uid);
      set({ user: profile, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err?.message || 'Sign in failed.' };
    }
  },

  signUp: async (email: string, password: string, fullName: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    if (!cleanName || !cleanEmail || password.length < 6) {
      return {
        success: false,
        error: 'Provide your name, a valid email, and a password of at least 6 characters.',
      };
    }

    set({ isLoading: true });
    try {
      if (isFirebaseConfigured && auth) {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        const profile: UserProfile = {
          id: cred.user.uid,
          email: cleanEmail,
          fullName: cleanName,
          createdAt: new Date().toISOString(),
        };

        // Immediately enter workspace; update displayName & Firestore in background
        set({ user: profile, isAuthenticated: true, isLoading: false });
        fbUpdateProfile(cred.user, { displayName: cleanName }).catch(() => {});
        saveUserProfileToFirestore(profile);
        return { success: true };
      }

      const rawAccounts = await storage.getItem(LOCAL_ACCOUNTS_KEY);
      const accounts: LocalAccountRecord[] = rawAccounts ? JSON.parse(rawAccounts) : [];
      if (accounts.some((a) => a.email === cleanEmail)) {
        set({ isLoading: false });
        return { success: false, error: 'An account with this email already exists.' };
      }

      const uid = `usr-${Date.now()}`;
      const createdAt = new Date().toISOString();
      const newAcc: LocalAccountRecord = {
        uid,
        email: cleanEmail,
        password,
        fullName: cleanName,
        createdAt,
      };
      accounts.push(newAcc);
      await storage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));

      const profile: UserProfile = {
        id: uid,
        email: cleanEmail,
        fullName: cleanName,
        createdAt,
      };
      await storage.setItem(`timewise_${uid}_profile`, JSON.stringify(profile));
      await storage.setItem(ACTIVE_LOCAL_UID_KEY, uid);
      set({ user: profile, isAuthenticated: true, isLoading: false });
      return { success: true };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err?.message || 'Sign up failed.' };
    }
  },

  loginWithGoogle: async () => {
    set({ isLoading: true });
    try {
      if (isFirebaseConfigured && auth) {
        const provider = new GoogleAuthProvider();
        try {
          const cred = await signInWithPopup(auth, provider);
          const profile = buildProfileFromFirebaseUser(cred.user);
          set({ user: profile, isAuthenticated: true, isLoading: false });

          // Background Firestore sync (never blocks login)
          fetchUserProfileFromFirestore(cred.user.uid).then((remote) => {
            if (remote) {
              set({ user: remote });
            } else {
              saveUserProfileToFirestore(profile);
            }
          });
          return { success: true };
        } catch (popupErr: any) {
          if (popupErr?.code === 'auth/popup-blocked') {
            await signInWithRedirect(auth, provider);
            return { success: true };
          }
          throw popupErr;
        }
      }
      set({ isLoading: false });
      return {
        success: false,
        error: 'Add Firebase Web App credentials in .env to enable Google Sign-In, or sign up with Email & Password.',
      };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err?.message || 'Google Sign-In failed.' };
    }
  },

  updateProfile: async (partial: Partial<UserProfile>) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...partial };
    set({ user: updated });
    storage.setItem(`timewise_${current.id}_profile`, JSON.stringify(updated));
    saveUserProfileToFirestore(updated);
  },

  logout: async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    await storage.removeItem(ACTIVE_LOCAL_UID_KEY);
    set({ user: null, isAuthenticated: false });
  },
}));
