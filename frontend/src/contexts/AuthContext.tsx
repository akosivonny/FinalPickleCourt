import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import {
  api,
  apiErrorMessage,
  AuthUser,
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
} from '../services/api';
import { UserRole } from '../types';

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  authError: string | null;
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

interface BackendRegistrationResponse {
  data: {
    user: BackendUser;
  };
}

const toAuthUser = (user: BackendUser): AuthUser => ({
  id: String(user.id),
  name: user.name,
  email: user.email,
  role: user.role === 'admin' ? 'admin' : 'customer',
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!readAuthSession()) {
      setIsLoading(false);
      return;
    }

    void api.get<BackendUser>('/user')
      .then(({ data }) => setUser(toAuthUser(data)))
      .catch((requestError: unknown) => {
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          clearAuthSession();
          setUser(null);
          return;
        }
        console.error('Could not verify the saved API session.', requestError);
        setAuthError(apiErrorMessage(requestError));
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = async (email: string, password: string, remember = true) => {
    const normalizedEmail = email.trim().toLowerCase();
    const { data } = await api.post<BackendAuthResponse>('/login', {
      email: normalizedEmail,
      password,
    });
    const session = {
      user: toAuthUser(data.data.user),
      token: data.data.token,
    };
    saveAuthSession({ token: session.token }, remember);
    setUser(session.user);
    setAuthError(null);
  };

  const register = async (userData: {
    name: string;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) => {
    const { data } = await api.post<BackendRegistrationResponse>('/register', {
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      password_confirmation: userData.passwordConfirmation,
    });
    return data.data.user.role === 'admin' ? 'admin' : 'customer';
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } finally {
      clearAuthSession();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      authError,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }}>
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
