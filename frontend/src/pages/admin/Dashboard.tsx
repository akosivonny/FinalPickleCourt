import {
  ArrowForward as ArrowForwardIcon,
  AttachMoney as RevenueIcon,
  CalendarMonth as BookingIcon,
  CheckCircleOutline as ActiveCourtIcon,
  GridView as CourtIcon,
  Groups as CustomersIcon,
} from '@mui/icons-material';
import {
  Box,
  Button,
  Chip,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { format, isToday } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useBookings } from '../../contexts/BookingContext';
import { useUsers } from '../../contexts/UserContext';
import { useCourts } from '../../contexts/CourtContext';

const green = '#00875f';

const Dashboard = () => {
  const navigate = useNavigate();
  const { getAllBookings, loading: bookingsLoading, error: bookingsError } = useBookings();
  const { getUsersByRole, loading: usersLoading, error: usersError } = useUsers();
  const { courts, loading: courtsLoading, error: courtsError } = useCourts();

  const bookings = getAllBookings();
  const todayBookings = bookings.filter((booking) => isToday(new Date(booking.visitDate)));
  const revenue = bookings
    .filter((booking) => booking.paymentStatus === 'paid')
    .reduce((total, booking) => total + (booking.amount || 0), 0);
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const stats = [
    {
      label: 'Total courts',
      value: String(courts.length),
      caption: 'Across all locations',
      icon: <CourtIcon />,
      color: '#00966c',
      background: '#e9fbf4',
    },
    {
      label: 'Active courts',
      value: String(courts.filter((court) => court.active).length),
      caption: 'Ready for reservations',
      icon: <ActiveCourtIcon />,
      color: '#009688',
      background: '#e9faf7',
    },
    {
      label: "Today's bookings",
      value: String(todayBookings.length),
      caption: 'Scheduled for today',
      icon: <BookingIcon />,
      color: '#1686d9',
      background: '#edf7ff',
    },
    {
      label: 'Total customers',
      value: String(getUsersByRole('customer').length),
      caption: 'Registered accounts',
      icon: <CustomersIcon />,
      color: '#8424e8',
      background: '#f5efff',
    },
    {
      label: 'Total revenue',
      value: `₱${revenue.toFixed(2)}`,
      caption: 'From paid bookings',
      icon: <RevenueIcon />,
      color: '#e58a00',
      background: '#fff8e8',
    },
  ];

  const dateLabel = (date: string) => {
    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime()) ? '—' : format(parsedDate, 'MMM d, yyyy');
  };

  const timeLabel = (date: string) => {
    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime()) ? '—' : format(parsedDate, 'hh:mm a');
  };

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 2, md: 4 } }}>
      {(bookingsError || usersError || courtsError) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {[bookingsError, usersError, courtsError].filter(Boolean).join(' ')}
        </Alert>
      )}
      {(bookingsLoading || usersLoading || courtsLoading) && (
        <Typography sx={{ mb: 2, color: '#7185a3', fontSize: 13 }}>Loading dashboard data...</Typography>
      )}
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
              color: green,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.18em',
              mb: 0.6,
            }}
          >
            ADMIN OVERVIEW
          </Typography>
          <Typography
            component="h1"
            sx={{ color: '#101828', fontSize: 30, fontWeight: 750, lineHeight: 1.2 }}
          >
            Dashboard
          </Typography>
          <Typography sx={{ color: '#7185a3', fontSize: 14, mt: 0.65 }}>
            A quick look at your courts, bookings, customers, and revenue.
          </Typography>
        </Box>
        <Button
          variant="contained"
          endIcon={<ArrowForwardIcon />}
          onClick={() => navigate('/bookings')}
          sx={{
            bgcolor: green,
            borderRadius: 2,
            px: 2.2,
            py: 1.15,
            fontSize: 13,
            fontWeight: 700,
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': { bgcolor: '#006f4e', boxShadow: 'none' },
          }}
        >
          Review bookings
        </Button>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(5, minmax(0, 1fr))',
          },
          gap: 1.75,
          mb: 3.5,
        }}
      >
        {stats.map((stat) => (
          <Paper
            key={stat.label}
            elevation={0}
            sx={{
              minHeight: 126,
              p: 2.25,
              border: '1px solid #e6ebf0',
              borderRadius: 2.5,
              boxShadow: '0 2px 4px rgba(16, 24, 40, 0.08)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
              <Typography sx={{ color: '#536987', fontSize: 13 }}>{stat.label}</Typography>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  color: stat.color,
                  bgcolor: stat.background,
                  borderRadius: 2,
                  '& svg': { fontSize: 19 },
                }}
              >
                {stat.icon}
              </Box>
            </Box>
            <Typography sx={{ color: '#101828', fontSize: 27, fontWeight: 750, mt: -0.5 }}>
              {stat.value}
            </Typography>
            <Typography sx={{ color: '#8799b2', fontSize: 11.5, mt: 0.6 }}>
              {stat.caption}
            </Typography>
          </Paper>
        ))}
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
              Recent bookings
            </Typography>
            <Typography sx={{ color: '#7185a3', fontSize: 13, mt: 0.4 }}>
              The latest reservations made at your courts.
            </Typography>
          </Box>
          <Button
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate('/bookings')}
            sx={{
              color: green,
              fontSize: 12,
              fontWeight: 700,
              textTransform: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            View all
          </Button>
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f6f8fa' }}>
                {['CUSTOMER', 'COURT', 'DATE', 'TIME', 'STATUS', 'AMOUNT'].map((heading) => (
                  <TableCell
                    key={heading}
                    align={heading === 'AMOUNT' ? 'right' : 'left'}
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
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {recentBookings.map((booking) => (
                <TableRow key={booking.id} hover>
                  <TableCell sx={{ color: '#16243b', fontSize: 12.5, fontWeight: 600 }}>
                    {booking.customerName}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {booking.courtName || 'Not assigned'}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {dateLabel(booking.visitDate)}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {timeLabel(booking.visitDate)}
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
                  <TableCell align="right" sx={{ color: '#16243b', fontSize: 12.5, fontWeight: 600 }}>
                    {typeof booking.amount === 'number' ? `₱${booking.amount.toFixed(2)}` : '—'}
                  </TableCell>
                </TableRow>
              ))}
              {recentBookings.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 5, color: '#7185a3', fontSize: 13 }}>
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

export default Dashboard;
