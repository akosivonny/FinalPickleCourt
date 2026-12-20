import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, apiErrorMessage } from '../services/api';
import { useAuth } from './AuthContext';

export interface Court {
  id: string;
  name: string;
  surface: string;
  hourlyRate: number;
  active: boolean;
  openingTime?: string;
  closingTime?: string;
}

export type CourtInput = Omit<Court, 'id'>;

interface CourtContextType {
  courts: Court[];
  loading: boolean;
  error: string | null;
  refreshCourts: () => Promise<void>;
  createCourt: (court: CourtInput) => Promise<void>;
  updateCourt: (id: string, court: CourtInput) => Promise<void>;
  deleteCourt: (id: string) => Promise<void>;
}

const CourtContext = createContext<CourtContextType | undefined>(undefined);

export const CourtProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshCourts = useCallback(async () => {
    if (!isAuthenticated) {
      setCourts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Court[]>('/courts');
      setCourts(response.data);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshCourts().catch(() => undefined);
  }, [refreshCourts]);

  const createCourt = async (court: CourtInput) => {
    const response = await api.post<Court>('/courts', court);
    setCourts((current) => [...current, response.data].sort((a, b) => a.name.localeCompare(b.name)));
  };

  const updateCourt = async (id: string, court: CourtInput) => {
    const response = await api.patch<Court>(`/courts/${id}`, court);
    setCourts((current) => current
      .map((item) => item.id === id ? response.data : item)
      .sort((a, b) => a.name.localeCompare(b.name)));
  };

  const deleteCourt = async (id: string) => {
    await api.delete(`/courts/${id}`);
    setCourts((current) => current.filter((court) => court.id !== id));
  };

  return (
    <CourtContext.Provider
      value={{ courts, loading, error, refreshCourts, createCourt, updateCourt, deleteCourt }}
    >
      {children}
    </CourtContext.Provider>
  );
};

export const useCourts = () => {
  const context = useContext(CourtContext);
  if (context === undefined) {
    throw new Error('useCourts must be used within a CourtProvider');
  }
  return context;
};
