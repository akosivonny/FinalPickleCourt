import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import {
  api,
  AuthUser,
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
  usesLocalStorage,
} from '../services/api';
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

interface BackendUser {
  id: number | string;
  name: string;
  email: string;
  role: string;
}

interface BackendAuthResponse {
  data: {
    user: BackendUser;
    token: string;
  };
}

const toAuthUser = (user: BackendUser): AuthUser => ({
  id: String(user.id),
  name: user.name,
  email: user.email,
  role: user.role === 'admin' ? 'admin' : 'customer',
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() =>
    usesLocalStorage ? initializeLocalAuth() : readAuthSession()?.user ?? null,
  );

  useEffect(() => {
    if (usesLocalStorage || !readAuthSession()) return;

    void api.get<BackendUser>('/user')
      .then(({ data }) => setUser(toAuthUser(data)))
      .catch((requestError: unknown) => {
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          clearAuthSession();
          setUser(null);
          return;
        }
        console.error('Could not verify the saved local API session.', requestError);
      });
  }, []);

  const login = async (email: string, password: string, remember = true) => {
    const normalizedEmail = email.trim().toLowerCase();
    let authUser: AuthUser;
    if (!usesLocalStorage) {
      const { data } = await api.post<BackendAuthResponse>('/login', {
        email: normalizedEmail,
        password,
      });
      const session = {
        user: toAuthUser(data.data.user),
        token: data.data.token,
      };
      saveAuthSession(session, remember);
      setUser(session.user);
      return;
    }

    if (normalizedEmail === defaultAdminEmail) {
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
    if (usesLocalStorage && userData.email.trim().toLowerCase() === defaultAdminEmail) {
      throw new Error('The default admin account is configured for sign-in, not registration.');
    }

    if (usesLocalStorage) return registerLocalUser(userData);

    const { data } = await api.post<BackendAuthResponse>('/register', {
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      password_confirmation: userData.passwordConfirmation,
    });
    return data.data.user.role === 'admin' ? 'admin' : 'customer';
  };

  const logout = async () => {
    if (usesLocalStorage) {
      clearAuthSession();
      setUser(null);
      return;
    }

    try {
      await api.post('/logout');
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
