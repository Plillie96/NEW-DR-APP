import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role?: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  login: (email: string, password: string, tenantId: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      login: async (email: string, password: string, tenantId?: string) => {
        try {
          const response = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, ...(tenantId && { tenantId }) }),
          });
          
          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Login failed');
          }
          
          const data = await response.json();
          set({ user: data.user, token: data.accessToken });
          localStorage.setItem('token', data.accessToken);
        } catch (error) {
          console.error('Login failed:', error);
          throw error;
        }
      },
      logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem('token');
      },
      checkAuth: async () => {
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const response = await fetch('http://localhost:3000/users/me', {
              headers: { 'Authorization': `Bearer ${token}` },
            });
            
            if (response.ok) {
              const user = await response.json();
              set({ user, token });
            } else {
              localStorage.removeItem('token');
              set({ user: null, token: null });
            }
          } catch (error) {
            console.error('Auth check failed:', error);
            localStorage.removeItem('token');
            set({ user: null, token: null });
          }
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    },
  ),
);
