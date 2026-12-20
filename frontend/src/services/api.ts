import axios, { AxiosError } from 'axios';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}

const authUserKey = 'pickleballAuthUser';
const authTokenKey = 'pickleballAuthToken';

export const usesLocalStorage = import.meta.env.PROD;

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json' },
});

export const saveAuthSession = (
  session: AuthSession,
  remember: boolean,
) => {
  clearAuthSession();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(authUserKey, JSON.stringify(session.user));
  storage.setItem(authTokenKey, session.token);
};

export const readAuthSession = (): AuthSession | null => {
  const storage = localStorage.getItem(authTokenKey) ? localStorage : sessionStorage;
  const token = storage.getItem(authTokenKey);
  const rawUser = storage.getItem(authUserKey);

  if (!token || !rawUser) return null;

  try {
    return { token, user: JSON.parse(rawUser) as AuthUser };
  } catch (error) {
    console.error('Could not read the saved sign-in session.', error);
    clearAuthSession();
    return null;
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(authUserKey);
  localStorage.removeItem(authTokenKey);
  sessionStorage.removeItem(authUserKey);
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
