import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  subscriptionTier: 'free' | 'monthly' | 'yearly';
  subscriptionExpiresAt?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isSubscribed: boolean;
  
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateSubscription: (tier: User['subscriptionTier'], expiresAt?: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isSubscribed: false,
      
      setUser: (user) => set({ 
        user, 
        isAuthenticated: !!user,
        isSubscribed: user && user.subscriptionTier !== 'free' && 
          (!user.subscriptionExpiresAt || new Date(user.subscriptionExpiresAt) > new Date()),
      }),
      
      setToken: (token) => set({ token }),
      
      login: (user, token) => set({ 
        user, 
        token, 
        isAuthenticated: true,
        isSubscribed: user.subscriptionTier !== 'free' && 
          (!user.subscriptionExpiresAt || new Date(user.subscriptionExpiresAt) > new Date()),
      }),
      
      logout: () => set({ 
        user: null, 
        token: null, 
        isAuthenticated: false,
        isSubscribed: false,
      }),
      
      updateSubscription: (tier, expiresAt) => {
        const { user } = get();
        if (user) {
          set({
            user: {
              ...user,
              subscriptionTier: tier,
              subscriptionExpiresAt: expiresAt,
            },
            isSubscribed: tier !== 'free' && 
              (!expiresAt || new Date(expiresAt) > new Date()),
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);