import React, { createContext, useContext, useState } from 'react';
import { AuthUser, clearAuthSession, readAuthSession, saveAuthSession } from '../services/api';
import {
  defaultAdminEmail,
  ensureDefaultAdmin,
  getLocalUser,
  loginLocalUser,
  registerLocalUser,
} from '../services/localStore';
import { UserRole } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (userData: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) => Promise<UserRole>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const readLocalSessionUser = (): AuthUser | null => {
  const savedUser = readAuthSession()?.user;
  if (!savedUser) return null;

  const account = getLocalUser(savedUser.id);
  if (!account || account.status !== 'active') {
    clearAuthSession();
    return null;
  }

  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
  };
};

const initializeLocalAuth = () => {
  ensureDefaultAdmin();
  return readLocalSessionUser();
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(initializeLocalAuth);

  const login = async (email: string, password: string, remember = true) => {
    const normalizedEmail = email.trim().toLowerCase();
    let authUser: AuthUser;
    if (import.meta.env.PROD && normalizedEmail === defaultAdminEmail) {
      const response = await fetch('/api/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      if (!response.ok) {
        const result = await response.json() as { message?: string };
        throw new Error(result.message || 'Admin sign-in failed.');
      }

      authUser = {
        id: 'local-default-admin',
        name: 'Administrator',
        email: defaultAdminEmail,
        role: 'admin',
      };
    } else {
      authUser = await loginLocalUser(email, password);
    }

    const session = {
      user: authUser,
      token: crypto.randomUUID(),
    };

    saveAuthSession(session, remember);
    setUser(session.user);
  };

  const register = async (userData: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) => {
    if (import.meta.env.PROD && userData.email.trim().toLowerCase() === defaultAdminEmail) {
      throw new Error('The default admin account is configured for sign-in, not registration.');
    }
    return registerLocalUser(userData);
  };

  const logout = async () => {
    clearAuthSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
