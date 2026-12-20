import { ArrowForward as ArrowForwardIcon } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { format } from 'date-fns';
import { useBookings, Booking } from '../../contexts/BookingContext';
import { apiErrorMessage } from '../../services/api';
import { useState } from 'react';

const formatDate = (date: string, pattern: string) => {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? '—' : format(parsedDate, pattern);
};

const formatTime = (time?: string) => {
  if (!time) return '';
  const parsedTime = new Date(`1970-01-01T${time}`);
  return Number.isNaN(parsedTime.getTime()) ? time : format(parsedTime, 'h:mm a');
};

const PickleballBookingManagement = () => {
  const { getAllBookings, updateBookingStatus, loading, error } = useBookings();
  const [actionError, setActionError] = useState('');
  const bookings = [...getAllBookings()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const updateStatus = async (booking: Booking, status: 'approved' | 'rejected') => {
    setActionError('');
    try {
      await updateBookingStatus(booking.id, status);
    } catch (requestError) {
      setActionError(apiErrorMessage(requestError));
    }
  };

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 2, md: 4 } }}>
      {(error || actionError) && (
        <Alert severity="error" sx={{ mb: 2 }}>{actionError || error}</Alert>
      )}
      {loading && <Typography sx={{ mb: 2, color: '#7185a3', fontSize: 13 }}>Loading bookings...</Typography>}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'flex-end' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 3.5,
        }}
      >
        <Box>
          <Typography
            sx={{
              color: '#00875f',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.18em',
              mb: 0.6,
            }}
          >
            RESERVATIONS
          </Typography>
          <Typography
            component="h1"
            sx={{ color: '#101828', fontSize: 26, fontWeight: 750, lineHeight: 1.2 }}
          >
            Booking management
          </Typography>
          <Typography sx={{ color: '#7185a3', fontSize: 14, mt: 0.65 }}>
            Review reservation details and respond to pending requests.
          </Typography>
        </Box>
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.75,
            py: 1.1,
            border: '1px solid #e6ebf0',
            borderRadius: 2,
            boxShadow: '0 2px 4px rgba(16, 24, 40, 0.08)',
          }}
        >
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#10b981' }} />
          <Typography sx={{ color: '#34445c', fontSize: 12, fontWeight: 650 }}>
            {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
          </Typography>
        </Paper>
      </Box>

      <Paper
        elevation={0}
        sx={{
          overflow: 'hidden',
          border: '1px solid #e4e9ef',
          borderRadius: 2.5,
          boxShadow: '0 2px 4px rgba(16, 24, 40, 0.08)',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2.5 }}>
          <Box>
            <Typography sx={{ color: '#101828', fontSize: 17, fontWeight: 750 }}>
              All bookings
            </Typography>
            <Typography sx={{ color: '#7185a3', fontSize: 13, mt: 0.4 }}>
              Most recent reservations appear first.
            </Typography>
          </Box>
          <Chip
            size="small"
            label={`${bookings.length} total`}
            sx={{ bgcolor: '#f1f5f9', color: '#536987', fontSize: 11 }}
          />
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 960 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f6f8fa' }}>
                {['CUSTOMER', 'COURT', 'DATE', 'TIME', 'AMOUNT', 'PAYMENT', 'STATUS', 'ACTIONS'].map(
                  (heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        py: 1.35,
                        color: '#60758f',
                        fontSize: 10,
                        fontWeight: 800,
                        borderBottom: '1px solid #edf0f4',
                      }}
                    >
                      {heading}
                    </TableCell>
                  ),
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id} hover>
                  <TableCell sx={{ color: '#16243b', fontSize: 12.5, fontWeight: 600 }}>
                    {booking.customerName}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {booking.courtName || '—'}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {formatDate(booking.visitDate, 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                    {formatDate(booking.visitDate, 'h:mm a')}
                    {booking.endTime ? ` – ${formatTime(booking.endTime)}` : ''}
                  </TableCell>
                  <TableCell sx={{ color: '#16243b', fontSize: 12.5, fontWeight: 600 }}>
                    {typeof booking.amount === 'number' ? `₱${booking.amount.toFixed(2)}` : '—'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={booking.paymentStatus === 'paid' ? 'Paid' : booking.paymentStatus === 'unpaid' ? 'Unpaid' : '—'}
                      sx={{
                        height: 22,
                        color: booking.paymentStatus ? '#b45309' : '#7185a3',
                        bgcolor: booking.paymentStatus ? '#fff8e6' : '#f1f5f9',
                        fontSize: 10,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      sx={{
                        height: 22,
                        color:
                          booking.status === 'approved'
                            ? '#00875f'
                            : booking.status === 'rejected'
                              ? '#d21d46'
                              : '#9a6700',
                        bgcolor:
                          booking.status === 'approved'
                            ? '#eafaf3'
                            : booking.status === 'rejected'
                              ? '#fff0f2'
                              : '#fff8e6',
                        border: '1px solid currentColor',
                        fontSize: 10,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {booking.status === 'pending' ? (
                      <>
                        <Button
                          size="small"
                          onClick={() => updateStatus(booking, 'approved')}
                          sx={{ minWidth: 0, mr: 0.5, color: '#00875f', fontSize: 11, textTransform: 'none' }}
                        >
                          Approve
                        </Button>
                        <Button
                          size="small"
                          onClick={() => updateStatus(booking, 'rejected')}
                          sx={{ minWidth: 0, color: '#d21d46', fontSize: 11, textTransform: 'none' }}
                        >
                          Reject
                        </Button>
                      </>
                    ) : (
                      <Typography sx={{ color: '#8799b2', fontSize: 11 }}>No actions</Typography>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {!loading && bookings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, color: '#7185a3', fontSize: 13 }}>
                    No bookings yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Paper>
    </Box>
  );
};

export default PickleballBookingManagement;
