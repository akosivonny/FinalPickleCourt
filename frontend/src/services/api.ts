import axios, { AxiosError } from 'axios';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
}

export interface AuthSession {
  token: string;
}

const authTokenKey = 'pickleballAuthToken';
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

if (import.meta.env.PROD) {
  if (!import.meta.env.VITE_API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL must point to the deployed Laravel API in production.');
  }
  const productionApiUrl = new URL(apiBaseUrl);
  if (productionApiUrl.protocol !== 'https:') {
    throw new Error('The production Laravel API URL must use HTTPS.');
  }
  if (!productionApiUrl.pathname.replace(/\/+$/, '').endsWith('/api')) {
    throw new Error('VITE_API_BASE_URL must include the Laravel /api path.');
  }
}

export const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

export const saveAuthSession = (
  session: AuthSession,
  remember: boolean,
) => {
  clearAuthSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(authTokenKey, session.token);
};

export const readAuthSession = (): AuthSession | null => {
  const storage = localStorage.getItem(authTokenKey) ? localStorage : sessionStorage;
  const token = storage.getItem(authTokenKey);

  return token ? { token } : null;
};

export const clearAuthSession = () => {
  localStorage.removeItem(authTokenKey);
  sessionStorage.removeItem(authTokenKey);
};

export const apiErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      message?: string;
      errors?: Record<string, string[]>;
    }>;
    const validationMessage = Object.values(axiosError.response?.data?.errors ?? {})
      .flat()
      .find((message) => Boolean(message));
    return validationMessage || axiosError.response?.data?.message || axiosError.message;
  }
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(authTokenKey) || sessionStorage.getItem(authTokenKey);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
