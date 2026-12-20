import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { format } from 'date-fns';
import emailjs from '@emailjs/browser';
import { useNotifications } from './NotificationContext';
import { useAuth } from './AuthContext';
import { api, apiErrorMessage } from '../services/api';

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
  const { user, isAuthenticated } = useAuth();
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
      const response = await api.get<Booking[]>('/bookings');
      setBookings(response.data);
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
    const start = new Date(newBooking.visitDate);
    const result = await api.post<Booking>('/bookings', {
      courtId: newBooking.courtId,
      bookingDate: format(start, 'yyyy-MM-dd'),
      startTime: format(start, 'HH:mm'),
      endTime: newBooking.endTime,
      groupSize: newBooking.groupSize,
      purpose: newBooking.purpose,
      specialRequirements: newBooking.specialRequirements,
    });

    const booking = result.data;
    setBookings((current) => [booking, ...current]);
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
    const response = await api.patch<Booking>(`/bookings/${id}/status`, {
      status,
      adminFeedback: feedback,
    });
    const updatedBooking = response.data;
    setBookings((current) => current.map((booking) => (
      booking.id === id ? updatedBooking : booking
    )));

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

  const getCustomerBookings = (email: string) => user?.role === 'admin'
    ? bookings.filter((booking) => booking.email === email)
    : bookings;
  const getAllBookings = () => bookings;

  const deleteBooking = async (id: string) => {
    await api.delete(`/bookings/${id}`);
    setBookings((current) => current.filter((booking) => booking.id !== id));
    addNotification({
      userId: 'admin',
      title: 'Booking Deleted',
      message: 'A booking has been deleted from the system.',
      type: 'info',
    });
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
