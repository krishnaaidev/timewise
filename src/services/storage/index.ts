import { Platform } from 'react-native';

class UniversalStorage {
  private memoryCache: Map<string, string> = new Map();

  async getItem(key: string): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          return window.localStorage.getItem(key);
        }
        return this.memoryCache.get(key) || null;
      } else {
        // Native fallback or SecureStore
        const SecureStore = await import('expo-secure-store');
        return await SecureStore.getItemAsync(key);
      }
    } catch {
      return this.memoryCache.get(key) || null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      this.memoryCache.set(key, value);
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(key, value);
        }
      } else {
        const SecureStore = await import('expo-secure-store');
        await SecureStore.setItemAsync(key, value);
      }
    } catch (e) {
      console.warn('Storage setItem failed:', e);
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      this.memoryCache.delete(key);
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(key);
        }
      } else {
        const SecureStore = await import('expo-secure-store');
        await SecureStore.deleteItemAsync(key);
      }
    } catch (e) {
      console.warn('Storage removeItem failed:', e);
    }
  }
}

export const storage = new UniversalStorage();
