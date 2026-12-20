import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { format } from 'date-fns';
import emailjs from '@emailjs/browser';
import { useNotifications } from './NotificationContext';
import { useAuth } from './AuthContext';
import { api, apiErrorMessage, usesLocalStorage } from '../services/api';
import { localCollectionKeys, readLocalCollection, writeLocalCollection } from '../services/localStore';

const EMAILJS_SERVICE_ID = 'service_c9nmkwm';
const EMAILJS_TEMPLATE_ID = 'template_yaylpcx';
const EMAILJS_PUBLIC_KEY = '6jAZsNiNZ3fO9zTjS';

export interface Booking {
  id: string;
  customerName: string;
  email: string;
  visitDate: string;
  groupSize: number;
  purpose: string;
  specialRequirements: string;
  status: 'pending' | 'approved' | 'rejected';
  adminFeedback?: string;
  courtId?: string;
  courtName?: string;
  endTime?: string;
  amount?: number;
  paymentStatus?: 'paid' | 'unpaid';
  createdAt: string;
}

interface NewBooking {
  customerName: string;
  email: string;
  visitDate: string;
  groupSize: number;
  purpose: string;
  specialRequirements: string;
  courtId: string;
  endTime: string;
}

interface BookingContextType {
  bookings: Booking[];
  loading: boolean;
  error: string | null;
  addBooking: (booking: NewBooking) => Promise<Booking>;
  updateBookingStatus: (
    id: string,
    status: Booking['status'],
    feedback?: string,
  ) => Promise<void>;
  getCustomerBookings: (email: string) => Booking[];
  getAllBookings: () => Booking[];
  deleteBooking: (id: string) => Promise<void>;
  refreshBookings: () => Promise<void>;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const useBookings = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return context;
};

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { addNotification } = useNotifications();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshBookings = useCallback(async () => {
    if (!isAuthenticated) {
      setBookings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (usesLocalStorage) {
        setBookings(readLocalCollection<Booking>(localCollectionKeys.bookings, 'bookings'));
      } else {
        const { data } = await api.get<Booking[]>('/bookings');
        setBookings(data);
      }
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
      throw requestError;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshBookings().catch(() => undefined);
  }, [refreshBookings]);

  const addBooking = async (newBooking: NewBooking) => {
    if (!usesLocalStorage) {
      const start = new Date(newBooking.visitDate);
      if (Number.isNaN(start.getTime())) throw new Error('Choose a valid booking date and time.');

      const { data } = await api.post<Booking>('/bookings', {
        courtId: Number(newBooking.courtId),
        bookingDate: format(start, 'yyyy-MM-dd'),
        startTime: format(start, 'HH:mm'),
        endTime: newBooking.endTime,
        groupSize: newBooking.groupSize,
        purpose: newBooking.purpose,
        specialRequirements: newBooking.specialRequirements,
      });
      setBookings((current) => [data, ...current]);
      addNotification({
        userId: 'admin',
        title: 'New Court Booking',
        message: `New court booking from ${data.customerName} for ${format(start, 'PPP p')}`,
        type: 'info',
      });
      return data;
    }

    const start = new Date(newBooking.visitDate);
    const courts = readLocalCollection<{
      id: string;
      name: string;
      hourlyRate: number;
      active: boolean;
    }>(localCollectionKeys.courts, 'courts');
    const court = courts.find((item) => item.id === newBooking.courtId && item.active);
    if (!court) throw new Error('This court is no longer available.');
    if (Number.isNaN(start.getTime()) || start.getTime() <= Date.now()) {
      throw new Error('Choose a future booking time.');
    }

    const bookingDate = format(start, 'yyyy-MM-dd');
    const startTime = format(start, 'HH:mm');
    const bookings = readLocalCollection<Booking>(localCollectionKeys.bookings, 'bookings');
    const overlaps = bookings.some((booking) => {
      if (booking.courtId !== court.id || booking.visitDate.slice(0, 10) !== bookingDate) return false;
      if (booking.status === 'rejected') return false;
      const existingStart = format(new Date(booking.visitDate), 'HH:mm');
      return startTime < (booking.endTime ?? '')
        && newBooking.endTime > existingStart;
    });
    if (overlaps) throw new Error('That time slot has already been booked.');

    const hours = (minutesFromTime(newBooking.endTime) - minutesFromTime(startTime)) / 60;
    if (hours <= 0) throw new Error('Choose a valid booking duration.');
    const booking: Booking = {
      id: crypto.randomUUID(),
      customerName: newBooking.customerName,
      email: newBooking.email,
      visitDate: newBooking.visitDate,
      groupSize: newBooking.groupSize,
      purpose: newBooking.purpose,
      specialRequirements: newBooking.specialRequirements,
      status: 'pending',
      courtId: court.id,
      courtName: court.name,
      endTime: newBooking.endTime,
      amount: Math.round(court.hourlyRate * hours * 100) / 100,
      paymentStatus: 'unpaid',
      createdAt: new Date().toISOString(),
    };
    const updatedBookings = [booking, ...bookings];
    writeLocalCollection(localCollectionKeys.bookings, updatedBookings);
    setBookings(updatedBookings);
    addNotification({
      userId: 'admin',
      title: 'New Court Booking',
      message: `New court booking from ${booking.customerName} for ${format(new Date(booking.visitDate), 'PPP p')}`,
      type: 'info',
    });
    return booking;
  };

  const updateBookingStatus = async (
    id: string,
    status: Booking['status'],
    feedback?: string,
  ) => {
    let updatedBooking: Booking;
    if (usesLocalStorage) {
      const currentBookings = readLocalCollection<Booking>(localCollectionKeys.bookings, 'bookings');
      const booking = currentBookings.find((item) => item.id === id);
      if (!booking) throw new Error('The selected booking no longer exists in this browser.');
      updatedBooking = { ...booking, status, adminFeedback: feedback };
      const updatedBookings = currentBookings.map((item) => item.id === id ? updatedBooking : item);
      writeLocalCollection(localCollectionKeys.bookings, updatedBookings);
      setBookings(updatedBookings);
    } else {
      const { data } = await api.patch<Booking>(`/bookings/${id}/status`, {
        status,
        adminFeedback: feedback,
      });
      updatedBooking = data;
      setBookings((current) => current.map((item) => item.id === id ? data : item));
    }

    addNotification({
      userId: updatedBooking.email,
      title: 'Booking Status Updated',
      message: `Your booking for ${format(new Date(updatedBooking.visitDate), 'PPP p')} has been ${status}${feedback ? `: ${feedback}` : ''}`,
      type: status === 'approved' ? 'success' : 'error',
    });

    void emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        to_email: updatedBooking.email,
        to_name: updatedBooking.customerName.split(' ')[0],
        customer_full_name: updatedBooking.customerName,
        visit_date: format(new Date(updatedBooking.visitDate), 'PPP p'),
        booking_status: status,
        feedback: feedback || 'No additional feedback provided',
        purpose: updatedBooking.purpose,
        group_size: updatedBooking.groupSize,
        reply_to: updatedBooking.email,
        from_name: 'Pickleball Club',
      },
      EMAILJS_PUBLIC_KEY,
    ).then(
      () => addNotification({
        userId: 'admin',
        title: 'Email Sent',
        message: `Notification email sent to ${updatedBooking.customerName} (${updatedBooking.email})`,
        type: 'success',
      }),
      (sendError: Error) => addNotification({
        userId: 'admin',
        title: 'Email Error',
        message: `Failed to send email to ${updatedBooking.customerName} (${updatedBooking.email}): ${sendError.message}`,
        type: 'error',
      }),
    );
  };

  const getCustomerBookings = (email: string) =>
    bookings.filter((booking) => booking.email.toLowerCase() === email.toLowerCase());
  const getAllBookings = () => bookings;

  const deleteBooking = async (id: string) => {
    if (usesLocalStorage) {
      const updatedBookings = readLocalCollection<Booking>(localCollectionKeys.bookings, 'bookings')
        .filter((booking) => booking.id !== id);
      writeLocalCollection(localCollectionKeys.bookings, updatedBookings);
      setBookings(updatedBookings);
    } else {
      await api.delete(`/bookings/${id}`);
      setBookings((current) => current.filter((booking) => booking.id !== id));
    }
    addNotification({
      userId: 'admin',
      title: 'Booking Deleted',
      message: 'A booking has been deleted from the system.',
      type: 'info',
    });
  };

  const minutesFromTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        loading,
        error,
        addBooking,
        updateBookingStatus,
        getCustomerBookings,
        getAllBookings,
        deleteBooking,
        refreshBookings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};
