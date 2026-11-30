'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  area: string;
  bio?: string;
  avatarUrl?: string;
  avgRating: number;
  totalReviews?: number;
  tasksCompleted: number;
  wallet?: {
    id: string;
    balance: number;
    escrowHeld: number;
  };
}

interface AuthContextType {
  user: User | null;
  mode: 'REQUESTER' | 'HELPER';
  toggleMode: () => void;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: any) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  switchAccountFast: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<'REQUESTER' | 'HELPER'>('REQUESTER');
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data?.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const toggleMode = () => {
    setMode(prev => (prev === 'REQUESTER' ? 'HELPER' : 'REQUESTER'));
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        return { success: true };
      }
      return { success: false, error: data.error || 'Login gagal.' };
    } catch (e: any) {
      return { success: false, error: 'Koneksi ke server gagal.' };
    }
  };

  const register = async (formData: any) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        return { success: true };
      }
      return { success: false, error: data.error || 'Pendaftaran gagal.' };
    } catch {
      return { success: false, error: 'Koneksi ke server gagal.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/me', { method: 'POST' });
      setUser(null);
      window.location.href = '/';
    } catch (e) {
      console.error(e);
    }
  };

  // Helper untuk switch cepat akun demo (Budi, Siti, Agus, Admin)
  const switchAccountFast = async (email: string) => {
    setIsLoading(true);
    await login(email, 'password123');
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        mode,
        toggleMode,
        isLoading,
        login,
        register,
        logout,
        refreshUser: fetchCurrentUser,
        switchAccountFast
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
