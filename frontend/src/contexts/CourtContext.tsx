import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, apiErrorMessage, usesLocalStorage } from '../services/api';
import { localCollectionKeys, readLocalCollection, writeLocalCollection } from '../services/localStore';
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
      if (usesLocalStorage) {
        setCourts(readLocalCollection<Court>(localCollectionKeys.courts, 'courts'));
      } else {
        const { data } = await api.get<Court[]>('/courts');
        setCourts(data);
      }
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
    if (!usesLocalStorage) {
      const { data } = await api.post<Court>('/courts', court);
      setCourts((current) => [...current, data].sort((a, b) => a.name.localeCompare(b.name)));
      return;
    }

    const newCourt = { ...court, id: crypto.randomUUID() };
    const courts = readLocalCollection<Court>(localCollectionKeys.courts, 'courts');
    const updatedCourts = [...courts, newCourt].sort((a, b) => a.name.localeCompare(b.name));
    writeLocalCollection(localCollectionKeys.courts, updatedCourts);
    setCourts(updatedCourts);
  };

  const updateCourt = async (id: string, court: CourtInput) => {
    if (!usesLocalStorage) {
      const { data } = await api.patch<Court>(`/courts/${id}`, court);
      setCourts((current) => current
        .map((item) => item.id === id ? data : item)
        .sort((a, b) => a.name.localeCompare(b.name)));
      return;
    }

    const courts = readLocalCollection<Court>(localCollectionKeys.courts, 'courts');
    if (!courts.some((item) => item.id === id)) {
      throw new Error('The selected court no longer exists in this browser.');
    }
    const updatedCourts = courts
      .map((item) => item.id === id ? { ...court, id } : item)
      .sort((a, b) => a.name.localeCompare(b.name));
    writeLocalCollection(localCollectionKeys.courts, updatedCourts);
    setCourts(updatedCourts);
  };

  const deleteCourt = async (id: string) => {
    if (!usesLocalStorage) {
      await api.delete(`/courts/${id}`);
      setCourts((current) => current.filter((court) => court.id !== id));
      return;
    }

    const bookings = readLocalCollection<{ courtId?: string }>(
      localCollectionKeys.bookings,
      'bookings',
    );
    if (bookings.some((booking) => booking.courtId === id)) {
      throw new Error('This court has bookings and cannot be deleted. Deactivate it instead.');
    }
    const updatedCourts = readLocalCollection<Court>(localCollectionKeys.courts, 'courts')
      .filter((court) => court.id !== id);
    writeLocalCollection(localCollectionKeys.courts, updatedCourts);
    setCourts(updatedCourts);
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
