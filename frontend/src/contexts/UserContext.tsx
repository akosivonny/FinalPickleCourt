import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, UserRole } from '../types';
import { api, apiErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';

interface UserContextType {
  users: User[];
  loading: boolean;
  error: string | null;
  updateUser: (id: string, updates: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  getUser: (id: string) => User | undefined;
  getUsersByRole: (role: UserRole) => User[];
  getRecentUsers: (days: number) => User[];
  getTotalUsers: () => number;
  refreshUsers: () => Promise<void>;
}

interface ApiUser {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'inactive';
  joinDate: string | null;
  lastLogin: string | null;
  phone?: string | null;
  address?: string | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const mapUser = (user: ApiUser): User => ({
  ...user,
  id: String(user.id),
  status: user.status || 'active',
  joinDate: user.joinDate || '',
  lastLogin: user.lastLogin || '',
  phone: user.phone || undefined,
  address: user.address || undefined,
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshUsers = useCallback(async () => {
    if (!isAuthenticated || user?.role !== 'admin') {
      setUsers([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ApiUser[]>('/users');
      setUsers(response.data.map(mapUser));
    } catch (requestError) {
      const message = apiErrorMessage(requestError);
      setError(message);
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    void refreshUsers().catch(() => undefined);
  }, [refreshUsers]);

  const updateUser = async (id: string, updates: Partial<User>) => {
    const response = await api.patch<ApiUser>(`/users/${id}`, {
      name: updates.name,
      email: updates.email,
      role: updates.role,
      status: updates.status,
      phone: updates.phone,
      address: updates.address,
    });
    const updatedUser = mapUser(response.data);
    setUsers((current) => current.map((item) => item.id === id ? updatedUser : item));
  };

  const deleteUser = async (id: string) => {
    await api.delete(`/users/${id}`);
    setUsers((current) => current.filter((user) => user.id !== id));
  };

  const getUser = (id: string) => users.find((item) => item.id === id);
  const getUsersByRole = (role: UserRole) => users.filter((item) => item.role === role);
  const getRecentUsers = (days: number) => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return users.filter((item) => new Date(item.joinDate) >= cutoff);
  };
  const getTotalUsers = () => users.length;

  return (
    <UserContext.Provider
      value={{
        users,
        loading,
        error,
        updateUser,
        deleteUser,
        getUser,
        getUsersByRole,
        getRecentUsers,
        getTotalUsers,
        refreshUsers,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
};
