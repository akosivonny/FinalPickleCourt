import React, { createContext, useContext, useState } from 'react';
import { api, AuthUser, clearAuthSession, readAuthSession, saveAuthSession } from '../services/api';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (userData: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

interface AuthResponse {
  data: {
    user: {
      id: string | number;
      name: string;
      email: string;
      role: string;
    };
    token: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizeAuthUser = (user: AuthResponse['data']['user']): AuthUser => ({
  id: String(user.id),
  name: user.name,
  email: user.email,
  role: user.role === 'admin' ? 'admin' : 'customer',
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => readAuthSession()?.user ?? null);

  const login = async (email: string, password: string, remember = true) => {
    const response = await api.post<AuthResponse>('/login', {
      email: email.trim().toLowerCase(),
      password,
    });
    const session = {
      user: normalizeAuthUser(response.data.data.user),
      token: response.data.data.token,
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
    await api.post('/register', {
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      password_confirmation: userData.passwordConfirmation,
    });
  };

  const logout = async () => {
    try {
      if (readAuthSession()) await api.post('/logout');
    } finally {
      clearAuthSession();
      setUser(null);
    }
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
