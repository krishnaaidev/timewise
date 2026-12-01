import { create } from 'zustand';
import { UserProfile } from '../types/auth';
import { storage } from '../services/storage';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

interface AuthStoreState {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginAsGuest: () => void;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

const DEMO_USER: UserProfile = {
  id: 'usr-student-01',
  email: 'suman.krishna@college.edu',
  fullName: 'Suman Krishna',
  institution: 'Department of Computer Science',
  semester: 'Semester 5 (B.Tech CS)',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  createdAt: new Date().toISOString(),
};

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  user: DEMO_USER,
  isLoading: false,
  isAuthenticated: true,

  initializeAuth: async () => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          const user = data.session.user;
          set({
            user: {
              id: user.id,
              email: user.email || '',
              fullName: user.user_metadata?.full_name || 'Student',
              avatarUrl: user.user_metadata?.avatar_url,
              createdAt: user.created_at,
            },
            isAuthenticated: true,
          });
          return;
        }
      }

      const savedUserStr = await storage.getItem('timewise_user_profile');
      if (savedUserStr) {
        set({ user: JSON.parse(savedUserStr), isAuthenticated: true });
      } else {
        // Fall back to default demo user for instant accessibility
        set({ user: DEMO_USER, isAuthenticated: true });
      }
    } catch (e) {
      console.warn('Auth init error:', e);
      set({ user: DEMO_USER, isAuthenticated: true });
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { success: false, error: error.message };

        const usr = data.user;
        const profile: UserProfile = {
          id: usr.id,
          email: usr.email || '',
          fullName: usr.user_metadata?.full_name || email.split('@')[0],
          createdAt: usr.created_at,
        };
        set({ user: profile, isAuthenticated: true, isLoading: false });
        await storage.setItem('timewise_user_profile', JSON.stringify(profile));
        return { success: true };
      }

      // Offline mock fallback
      const profile: UserProfile = {
        ...DEMO_USER,
        email,
        fullName: email.split('@')[0],
      };
      set({ user: profile, isAuthenticated: true, isLoading: false });
      await storage.setItem('timewise_user_profile', JSON.stringify(profile));
      return { success: true };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err.message || 'Login failed' };
    }
  },

  signUp: async (email: string, password: string, fullName: string) => {
    set({ isLoading: true });
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) return { success: false, error: error.message };

        const usr = data.user!;
        const profile: UserProfile = {
          id: usr.id,
          email: usr.email || '',
          fullName,
          createdAt: usr.created_at,
        };
        set({ user: profile, isAuthenticated: true, isLoading: false });
        await storage.setItem('timewise_user_profile', JSON.stringify(profile));
        return { success: true };
      }

      const profile: UserProfile = {
        ...DEMO_USER,
        email,
        fullName,
      };
      set({ user: profile, isAuthenticated: true, isLoading: false });
      await storage.setItem('timewise_user_profile', JSON.stringify(profile));
      return { success: true };
    } catch (err: any) {
      set({ isLoading: false });
      return { success: false, error: err.message || 'Sign up failed' };
    }
  },

  loginWithGoogle: async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signInWithOAuth({ provider: 'google' });
      return { success: true };
    }
    // Demo login
    set({ user: DEMO_USER, isAuthenticated: true });
    return { success: true };
  },

  loginAsGuest: () => {
    set({ user: DEMO_USER, isAuthenticated: true });
  },

  updateProfile: async (partial: Partial<UserProfile>) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...partial };
    set({ user: updated });
    await storage.setItem('timewise_user_profile', JSON.stringify(updated));
  },

  logout: async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    await storage.removeItem('timewise_user_profile');
    set({ user: null, isAuthenticated: false });
  },
}));
