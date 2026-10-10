import { create } from 'zustand';
import { updateSocketAuth } from '../lib/socket';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'PRESIDENT' | 'TREASURER' | 'EVENT_HEAD' | 'MEMBER' | 'VOLUNTEER' | 'VISITOR';
  roles?: string[];
  isStudentVerified: boolean;
  studentIdNumber?: string;
  collegeName?: string;
  department?: string;
  graduationYear?: number;
  isVolunteerVerified: boolean;
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  activeRole: string;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  updateUser: (user: Partial<User>) => void;
  switchActiveRole: (role: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const savedToken = localStorage.getItem('skyline_token');
  const savedUserStr = localStorage.getItem('skyline_user');
  let savedUser: User | null = null;
  if (savedUserStr) {
    try {
      savedUser = JSON.parse(savedUserStr);
    } catch {
      // ignore JSON error
    }
  }

  return {
    user: savedUser,
    token: savedToken,
    activeRole: savedUser?.role || 'VISITOR',
    isAuthenticated: !!savedToken && !!savedUser,

    setAuth: (user: User, token: string) => {
      localStorage.setItem('skyline_token', token);
      localStorage.setItem('skyline_user', JSON.stringify(user));
      updateSocketAuth(token);
      set({
        user,
        token,
        activeRole: user.role,
        isAuthenticated: true,
      });
    },

    updateUser: (updatedFields: Partial<User>) => {
      const current = get().user;
      if (!current) return;
      const newUser = { ...current, ...updatedFields };
      localStorage.setItem('skyline_user', JSON.stringify(newUser));
      set({ user: newUser });
    },

    switchActiveRole: (role: string) => {
      set({ activeRole: role });
    },

    logout: () => {
      localStorage.removeItem('skyline_token');
      localStorage.removeItem('skyline_user');
      updateSocketAuth(null);
      set({
        user: null,
        token: null,
        activeRole: 'VISITOR',
        isAuthenticated: false,
      });
    },
  };
});
