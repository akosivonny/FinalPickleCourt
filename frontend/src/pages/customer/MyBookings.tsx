import { Add as AddIcon } from '@mui/icons-material';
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
import { useNavigate } from 'react-router-dom';
import { useBookings } from '../../contexts/BookingContext';
import { useAuth } from '../../contexts/AuthContext';

const formatDate = (date: string) => {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? '—' : format(parsedDate, 'MMM d, yyyy');
};

const formatDateTime = (date: string, pattern: string) => {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? '—' : format(parsedDate, pattern);
};

const formatTime = (time?: string) => {
  if (!time) return '—';
  const parsedTime = new Date(`1970-01-01T${time}`);
  return Number.isNaN(parsedTime.getTime()) ? time : format(parsedTime, 'h:mm a');
};

const MyBookings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getCustomerBookings, loading, error } = useBookings();
  const bookings = user
    ? [...getCustomerBookings(user.email)].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    : [];

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 2, md: 4 } }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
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
          <Typography sx={{ color: '#00875f', fontSize: 11, fontWeight: 800, letterSpacing: '0.18em', mb: 0.6 }}>
            YOUR RESERVATIONS
          </Typography>
          <Typography component="h1" sx={{ color: '#101828', fontSize: 26, fontWeight: 750, lineHeight: 1.2 }}>
            My bookings
          </Typography>
          <Typography sx={{ color: '#7185a3', fontSize: 14, mt: 0.65 }}>
            Keep track of your court reservations, booking status, and payments.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/customer/courts')}
          sx={{
            bgcolor: '#00875f',
            borderRadius: 2,
            px: 2,
            py: 1.15,
            fontSize: 13,
            fontWeight: 700,
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': { bgcolor: '#006f4e', boxShadow: 'none' },
          }}
        >
          Book a court
        </Button>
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
              Booking history
            </Typography>
            <Typography sx={{ color: '#7185a3', fontSize: 13, mt: 0.4 }}>
              Your latest reservations are shown first.
            </Typography>
          </Box>
          <Chip
            size="small"
            label={`${bookings.length} ${bookings.length === 1 ? 'booking' : 'bookings'}`}
            sx={{ bgcolor: '#f1f5f9', color: '#536987', fontSize: 11 }}
          />
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f6f8fa' }}>
                {['COURT', 'DATE', 'START TIME', 'END TIME', 'TOTAL AMOUNT', 'STATUS', 'PAYMENT'].map(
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
                    {booking.courtName || '—'}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {formatDate(booking.visitDate)}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {formatDateTime(booking.visitDate, 'h:mm a')}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {formatTime(booking.endTime)}
                  </TableCell>
                  <TableCell sx={{ color: '#16243b', fontSize: 12.5, fontWeight: 600 }}>
                    {typeof booking.amount === 'number' ? `₱${booking.amount.toFixed(2)}` : '—'}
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
                </TableRow>
              ))}
              {!loading && bookings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} sx={{ py: 5, textAlign: 'center' }}>
                    <Typography sx={{ color: '#16243b', fontSize: 13, fontWeight: 600 }}>
                      No bookings yet
                    </Typography>
                    <Typography sx={{ color: '#7185a3', fontSize: 12, mt: 0.5 }}>
                      Your court reservations will appear here.
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => navigate('/customer/courts')}
                      sx={{
                        mt: 1.5,
                        bgcolor: '#00875f',
                        fontSize: 11.5,
                        fontWeight: 700,
                        textTransform: 'none',
                        boxShadow: 'none',
                        '&:hover': { bgcolor: '#006f4e', boxShadow: 'none' },
                      }}
                    >
                      Browse available courts
                    </Button>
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

export default MyBookings;
