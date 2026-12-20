import React, { createContext, useContext, useState } from 'react';
import { AuthUser, clearAuthSession, readAuthSession, saveAuthSession } from '../services/api';
import { getLocalUser, loginLocalUser, registerLocalUser } from '../services/localStore';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (userData: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) => Promise<boolean>;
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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(readLocalSessionUser);

  const login = async (email: string, password: string, remember = true) => {
    const authUser = await loginLocalUser(email, password);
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
    const result = await registerLocalUser(userData);
    return result.isFirstAccount;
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
