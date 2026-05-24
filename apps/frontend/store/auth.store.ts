'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, TenantWithRole } from '../types';

interface AuthState {
  user: User | null;
  currentTenant: TenantWithRole | null;
  tenants: TenantWithRole[];
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setAuth: (user: User, tenant: TenantWithRole, tenants: TenantWithRole[], accessToken: string, refreshToken: string) => void;
  setCurrentTenant: (tenant: TenantWithRole) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      currentTenant: null,
      tenants: [],
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      setAuth: (user, tenant, tenants, accessToken, refreshToken) => {
        // Also save to localStorage for api.ts interceptor
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', refreshToken);
          localStorage.setItem('currentTenantId', tenant.id);
        }
        set({ user, currentTenant: tenant, tenants, accessToken, refreshToken, isAuthenticated: true });
      },

      setCurrentTenant: (tenant) => {
        if (typeof window !== 'undefined') {
          localStorage.setItem('currentTenantId', tenant.id);
        }
        set({ currentTenant: tenant });
      },

      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null,
      })),

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('currentTenantId');
        }
        set({ user: null, currentTenant: null, tenants: [], accessToken: null, refreshToken: null, isAuthenticated: false });
      },

      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'aimos-auth',
      partialize: (state) => ({
        user: state.user,
        currentTenant: state.currentTenant,
        tenants: state.tenants,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
