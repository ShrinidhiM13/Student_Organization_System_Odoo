import { create } from 'zustand';
import { updateSocketAuth } from '../lib/socket';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'PRESIDENT' | 'TREASURER' | 'EVENT_HEAD' | 'MEMBER' | 'VOLUNTEER' | 'VISITOR';
  primaryRole?: string;
  roles?: string[];
  isStudentVerified: boolean;
  studentIdNumber?: string;
  collegeName?: string;
  department?: string;
  institution?: string;
  academicProgram?: string;
  graduationYear?: number;
  isVolunteerVerified: boolean;
  avatarUrl?: string;
  phone?: string;
  hasActiveMembership?: boolean;
  membershipStatus?: 'ACTIVE' | 'APPROVED' | 'PENDING' | 'REJECTED' | 'NONE';
  volunteerStatus?: 'APPROVED' | 'PENDING' | 'REJECTED' | 'NONE';
  studentApplication?: any;
  volunteerApplication?: any;
}

interface AuthState {
  user: User | null;
  token: string | null;
  activeRole: string;
  isAuthenticated: boolean;
  setAuth: (user: any, token: string) => void;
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
      const parsed = JSON.parse(savedUserStr);
      const role = parsed.role || parsed.primaryRole || (parsed.roles && parsed.roles[0]) || 'VISITOR';
      savedUser = {
        ...parsed,
        role,
        primaryRole: parsed.primaryRole || role,
        roles: parsed.roles && parsed.roles.length > 0 ? parsed.roles : [role],
      };
    } catch {
      // ignore JSON error
    }
  }

  const initialRole = savedUser?.role || savedUser?.primaryRole || 'VISITOR';

  return {
    user: savedUser,
    token: savedToken,
    activeRole: initialRole,
    isAuthenticated: !!savedToken && !!savedUser,

    setAuth: (rawUser: any, token: string) => {
      const role = (rawUser.role || rawUser.primaryRole || (rawUser.roles && rawUser.roles[0]) || 'VISITOR') as User['role'];
      const user: User = {
        ...rawUser,
        role,
        primaryRole: rawUser.primaryRole || role,
        roles: rawUser.roles && rawUser.roles.length > 0 ? rawUser.roles : [role],
      };
      localStorage.setItem('skyline_token', token);
      localStorage.setItem('skyline_user', JSON.stringify(user));
      updateSocketAuth(token);
      set({
        user,
        token,
        activeRole: role,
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
