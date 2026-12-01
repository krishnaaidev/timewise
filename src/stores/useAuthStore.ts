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

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  user: null,
  isLoading: false,
  isInitialized: false,
  isAuthenticated: false,

  initializeAuth: async () => {
    if (isFirebaseConfigured && auth) {
      try {
        await getRedirectResult(auth);
      } catch {
        // Ignore redirect errors on initial load
      }
      onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          const remoteProfile = await fetchUserProfileFromFirestore(fbUser.uid);
          const profile: UserProfile = remoteProfile || {
            id: fbUser.uid,
            email: fbUser.email || '',
            fullName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Student',
            avatarUrl: fbUser.photoURL || undefined,
            createdAt: new Date().toISOString(),
          };
          if (!remoteProfile) {
            await saveUserProfileToFirestore(profile);
          }
          set({ user: profile, isAuthenticated: true, isInitialized: true });
        } else {
          set({ user: null, isAuthenticated: false, isInitialized: true });
        }
      });
      return;
    }

    // Local per-user session fallback when Firebase env keys are not yet supplied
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
        const fbUser = cred.user;
        const remote = await fetchUserProfileFromFirestore(fbUser.uid);
        const profile: UserProfile = remote || {
          id: fbUser.uid,
          email: fbUser.email || cleanEmail,
          fullName: fbUser.displayName || cleanEmail.split('@')[0],
          createdAt: new Date().toISOString(),
        };
        set({ user: profile, isAuthenticated: true, isLoading: false });
        return { success: true };
      }

      // Local account verification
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
        await fbUpdateProfile(cred.user, { displayName: cleanName });
        const profile: UserProfile = {
          id: cred.user.uid,
          email: cleanEmail,
          fullName: cleanName,
          createdAt: new Date().toISOString(),
        };
        await saveUserProfileToFirestore(profile);
        set({ user: profile, isAuthenticated: true, isLoading: false });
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
          const fbUser = cred.user;
          const remote = await fetchUserProfileFromFirestore(fbUser.uid);
          const profile: UserProfile = remote || {
            id: fbUser.uid,
            email: fbUser.email || '',
            fullName: fbUser.displayName || 'Student',
            avatarUrl: fbUser.photoURL || undefined,
            createdAt: new Date().toISOString(),
          };
          if (!remote) {
            await saveUserProfileToFirestore(profile);
          }
          set({ user: profile, isAuthenticated: true, isLoading: false });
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
    await storage.setItem(`timewise_${current.id}_profile`, JSON.stringify(updated));
    await saveUserProfileToFirestore(updated);
  },

  logout: async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    await storage.removeItem(ACTIVE_LOCAL_UID_KEY);
    set({ user: null, isAuthenticated: false });
  },
}));
