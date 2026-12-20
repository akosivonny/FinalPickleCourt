import { ArrowBack as BackIcon, ArrowForward as ForwardIcon, GridView as CourtIcon } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Paper,
  Typography,
} from '@mui/material';
import {
  addDays,
  addMonths,
  format,
  getDaysInMonth,
  getDay,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBookings } from '../../contexts/BookingContext';
import { useCourts } from '../../contexts/CourtContext';
import { api, apiErrorMessage, usesLocalStorage } from '../../services/api';
import './BookCourt.css';

interface TimeSlot {
  startHour: number;
  endHour: number;
}

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const timeLabel = (hour: number) => format(new Date(2020, 0, 1, hour), 'h:mm a');
const minutesFromTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};
const courtSlotHours = (openingTime?: string, closingTime?: string) => {
  const firstHour = Math.ceil(minutesFromTime(openingTime || '09:00') / 60);
  const lastHour = Math.floor(minutesFromTime(closingTime || '22:00') / 60);
  return Array.from({ length: Math.max(0, lastHour - firstHour) }, (_, index) => firstHour + index);
};
const courtTimeLabel = (time: string | undefined, fallback: string) => {
  const value = time || fallback;
  const minutes = minutesFromTime(value);
  if (!Number.isFinite(minutes)) return value;
  return timeLabel(Math.floor(minutes / 60)).replace(':00', `:${String(minutes % 60).padStart(2, '0')}`);
};

const BookCourt = () => {
  const { courtId } = useParams<{ courtId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bookings, addBooking } = useBookings();
  const { courts, loading: courtsLoading, error: courtsError } = useCourts();
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [error, setError] = useState('');
  const [bookedSlots, setBookedSlots] = useState<{ startTime: string; endTime: string }[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const court = courts.find((item) => item.id === courtId && item.active);
  const slotHours = courtSlotHours(court?.openingTime, court?.closingTime);

  useEffect(() => {
    if (!courtId || !selectedDate) {
      setBookedSlots([]);
      setAvailabilityLoading(false);
      setAvailabilityError('');
      return;
    }

    const bookingDate = format(selectedDate, 'yyyy-MM-dd');
    if (usesLocalStorage) {
      setBookedSlots(bookings
        .filter((booking) => (
          booking.courtId === courtId
          && booking.visitDate.slice(0, 10) === bookingDate
          && booking.status !== 'rejected'
        ))
        .map((booking) => ({
          startTime: format(new Date(booking.visitDate), 'HH:mm'),
          endTime: booking.endTime || '',
        })));
      setAvailabilityLoading(false);
      setAvailabilityError('');
      return;
    }

    let cancelled = false;
    setBookedSlots([]);
    setAvailabilityLoading(true);
    setAvailabilityError('');
    void api.get<{ startTime: string; endTime: string }[]>(
      `/courts/${courtId}/availability`,
      { params: { date: bookingDate } },
    ).then(({ data }) => {
      if (!cancelled) setBookedSlots(data);
    }).catch((requestError: unknown) => {
      if (!cancelled) setAvailabilityError(apiErrorMessage(requestError));
    }).finally(() => {
      if (!cancelled) setAvailabilityLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [courtId, selectedDate, bookings]);

  const isSlotAvailable = (date: Date, hour: number) => {
    if (!usesLocalStorage && (availabilityLoading || availabilityError)) return false;

    const start = new Date(date);
    start.setHours(hour, 0, 0, 0);
    const end = new Date(date);
    end.setHours(hour + 1, 0, 0, 0);
    if (start.getTime() <= Date.now()) return false;
    return !bookedSlots.some((slot) =>
      start.getHours() * 60 < minutesFromTime(slot.endTime)
      && end.getHours() * 60 > minutesFromTime(slot.startTime),
    );
  };

  const calendarDays = [
    ...Array.from({ length: getDay(startOfMonth(visibleMonth)) }, () => null),
    ...Array.from({ length: getDaysInMonth(visibleMonth) }, (_, index) =>
      addDays(startOfMonth(visibleMonth), index),
    ),
  ];

  const selectedSlotLabel = selectedSlot
    ? `${timeLabel(selectedSlot.startHour)} – ${timeLabel(selectedSlot.endHour)}`
    : 'Select a time slot';
  const totalAmount = court && selectedSlot
    ? court.hourlyRate * (selectedSlot.endHour - selectedSlot.startHour)
    : 0;

  const submitBooking = async () => {
    if (!court || !selectedDate || !selectedSlot || !user) {
      setError('Select a booking date and available time slot first.');
      return;
    }

    if (!isSlotAvailable(selectedDate, selectedSlot.startHour)) {
      setError('This time slot is no longer available. Please choose another time.');
      setSelectedSlot(null);
      return;
    }

    const start = new Date(selectedDate);
    start.setHours(selectedSlot.startHour, 0, 0, 0);
    const endTime = `${String(selectedSlot.endHour).padStart(2, '0')}:00`;
    setSubmitting(true);
    try {
      await addBooking({
        customerName: user.name,
        email: user.email,
        visitDate: format(start, "yyyy-MM-dd'T'HH:mm:ss"),
        groupSize: 1,
        purpose: 'Pickleball court reservation',
        specialRequirements: '',
        courtId: court.id,
        endTime,
      });
      navigate('/my-bookings');
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  if (courtsLoading) {
    return <Box sx={{ p: 4, color: '#7185a3' }}>Loading court...</Box>;
  }

  if (!court) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: '#f3f4f6', p: 2 }}>
        <Paper sx={{ maxWidth: 480, p: 4, textAlign: 'center', borderRadius: 3 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 700 }}>Court unavailable</Typography>
          <Typography sx={{ color: '#7185a3', fontSize: 13, mt: 1 }}>
            {courtsError || 'This court may have been deactivated or removed.'}
          </Typography>
          <Button onClick={() => navigate('/customer/courts')} sx={{ mt: 2, color: '#00875f', textTransform: 'none' }}>
            Back to available courts
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box className="court-booking-page">
      <Box sx={{ maxWidth: 1050, mx: 'auto' }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/customer/courts')}
          sx={{ mb: 2, px: 0, color: '#08784c', fontSize: 12, fontWeight: 700, textTransform: 'none' }}
        >
          Back to Available Courts
        </Button>

        <Paper
          className="court-booking-shell"
          elevation={0}
          sx={{
            overflow: 'hidden',
            border: '1px solid rgba(17, 45, 33, 0.08)',
            borderRadius: 4,
            boxShadow: '0 18px 50px rgba(28, 54, 43, 0.1)',
          }}
        >
          <Box className="court-booking-hero">
            <Box className="court-booking-hero-copy">
              <Box className="court-booking-hero-icon" aria-hidden="true">
                <CourtIcon />
              </Box>
              <Box>
                <Typography className="court-booking-eyebrow">PICKLEBALL CLUB · RESERVATIONS</Typography>
                <Typography component="h1" className="court-booking-title">
                  Book your next game
                </Typography>
                <Typography className="court-booking-subtitle">
                  Choose a court, date, and time to reserve your place on the court.
                </Typography>
              </Box>
            </Box>
            <Box className="court-booking-step">
              <span>01</span>
              <span>Choose date &amp; time</span>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '1.55fr 1fr' },
              gap: 3,
              p: { xs: 2, md: 3 },
            }}
          >
            <Box>
              <Paper
                className="court-booking-selected-court"
                elevation={0}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 2,
                  p: 2.25,
                  mb: 2,
                  color: '#fff',
                  background: 'linear-gradient(115deg, #08784c, #16a36a)',
                  borderRadius: 2.5,
                  boxShadow: '0 10px 24px rgba(8, 120, 76, 0.15)',
                }}
              >
                <Box>
                  <Typography sx={{ color: 'rgba(255,255,255,0.76)', fontSize: 10, fontWeight: 800, letterSpacing: '0.12em' }}>
                    Selected Court
                  </Typography>
                  <Typography sx={{ color: '#fff', fontSize: 20, fontWeight: 750, mt: 0.3 }}>
                    {court.name}
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.86)', fontSize: 12, mt: 0.35 }}>
                    Surface: {court.surface}
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.78)', fontSize: 11, mt: 1.5 }}>
                    Operating hours: <strong>{courtTimeLabel(court.openingTime, '09:00')} – {courtTimeLabel(court.closingTime, '22:00')}</strong>
                  </Typography>
                </Box>
                <Box
                  sx={{
                    alignSelf: 'flex-start',
                    px: 1.5,
                    py: 1,
                    textAlign: 'center',
                    bgcolor: '#fff',
                    border: '1px solid rgba(255,255,255,0.6)',
                    borderRadius: 2,
                  }}
                >
                  <Typography sx={{ color: '#08784c', fontSize: 16, fontWeight: 800 }}>
                    ₱{court.hourlyRate.toFixed(2)}
                  </Typography>
                  <Typography sx={{ color: '#7185a3', fontSize: 10 }}>per hour</Typography>
                </Box>
              </Paper>

              <Paper elevation={0} sx={{ p: 2, border: '1px solid #e4e9ef', borderRadius: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography sx={{ color: '#16243b', fontSize: 16, fontWeight: 700 }}>
                    Choose a Date
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.75 }}>
                    <Button
                      aria-label="Previous month"
                      disabled={isSameMonth(visibleMonth, new Date())}
                      onClick={() => {
                        setVisibleMonth((month) => subMonths(month, 1));
                        setSelectedDate(null);
                        setSelectedSlot(null);
                      }}
                      sx={{
                        minWidth: 30,
                        width: 30,
                        height: 34,
                        p: 0,
                        color: '#fff',
                        bgcolor: '#00875f',
                        borderRadius: 1.5,
                        '&:hover': { bgcolor: '#006f4e' },
                        '&.Mui-disabled': { color: '#fff', bgcolor: '#b5ddc8' },
                      }}
                    >
                      <BackIcon sx={{ fontSize: 16 }} />
                    </Button>
                    <Button
                      aria-label="Next month"
                      onClick={() => {
                        setVisibleMonth((month) => addMonths(month, 1));
                        setSelectedDate(null);
                        setSelectedSlot(null);
                      }}
                      sx={{
                        minWidth: 30,
                        width: 30,
                        height: 34,
                        p: 0,
                        color: '#fff',
                        bgcolor: '#00875f',
                        borderRadius: 1.5,
                        '&:hover': { bgcolor: '#006f4e' },
                      }}
                    >
                      <ForwardIcon sx={{ fontSize: 16 }} />
                    </Button>
                  </Box>
                </Box>
                <Typography sx={{ color: '#34445c', fontSize: 14, fontWeight: 600, mt: 2.25, mb: 1.25 }}>
                  {format(visibleMonth, 'MMMM yyyy')}
                </Typography>

                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 0.65 }}>
                  {weekdays.map((day) => (
                    <Typography
                      key={day}
                      sx={{ py: 0.6, textAlign: 'center', color: '#7185a3', fontSize: 10, fontWeight: 650 }}
                    >
                      {day}
                    </Typography>
                  ))}
                  {calendarDays.map((day, index) => {
                    if (!day) return <Box key={`empty-${index}`} />;
                    const past = isBefore(day, startOfDay(new Date()));
                    const selected = Boolean(selectedDate && isSameDay(day, selectedDate));
                    return (
                      <Button
                        key={day.toISOString()}
                        disabled={past}
                        onClick={() => {
                          setSelectedDate(day);
                          setSelectedSlot(null);
                          setError('');
                        }}
                        sx={{
                          minWidth: 0,
                          minHeight: { xs: 42, sm: 54 },
                          p: 0,
                          position: 'relative',
                          color: selected ? '#006b43' : past ? '#c1cbd6' : '#16243b',
                          bgcolor: selected ? '#effcf5' : 'transparent',
                          border: `1px solid ${selected ? '#21c87a' : '#e5e9ef'}`,
                          borderRadius: 1.5,
                          fontSize: 12,
                          fontWeight: selected ? 750 : 500,
                          '&:hover': { bgcolor: selected ? '#effcf5' : '#f7fbf9' },
                          '&.Mui-disabled': {
                            color: '#c1cbd6',
                            bgcolor: '#f7f8fa',
                          },
                        }}
                      >
                        {format(day, 'd')}
                      </Button>
                    );
                  })}
                </Box>

                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 2, color: '#7185a3' }}>
                  {[
                    { label: 'Available', color: '#fff', border: '#d8e0e8' },
                    { label: 'Has bookings', color: '#fff8d8', border: '#facc15' },
                    { label: 'Fully booked', color: '#fff0f2', border: '#fecdd3' },
                    { label: 'Selected', color: '#00875f', border: '#00875f' },
                  ].map((item) => (
                    <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                      <Box
                        sx={{
                          width: 10,
                          height: 10,
                          bgcolor: item.color,
                          border: `1px solid ${item.border}`,
                          borderRadius: 0.7,
                        }}
                      />
                      <Typography sx={{ fontSize: 10 }}>{item.label}</Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>

              <Paper elevation={0} sx={{ mt: 2, p: 2, border: '1px solid #e4e9ef', borderRadius: 2.5 }}>
                <Typography sx={{ color: '#16243b', fontSize: 16, fontWeight: 700 }}>
                  Available Time Slots
                </Typography>
                <Typography sx={{ color: '#7185a3', fontSize: 11.5, mt: 0.4, mb: selectedDate ? 1.5 : 0 }}>
                  {selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : 'Select a date on the calendar first.'}
                </Typography>
                {selectedDate && (
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 0.75 }}>
                    {slotHours.map((hour) => {
                      const available = isSlotAvailable(selectedDate, hour);
                      const selected = selectedSlot?.startHour === hour;
                      return (
                        <Button
                          key={hour}
                          disabled={!available}
                          onClick={() => {
                            setSelectedSlot({ startHour: hour, endHour: hour + 1 });
                            setError('');
                          }}
                          sx={{
                            minWidth: 0,
                            px: 0.5,
                            py: 0.8,
                            color: selected ? '#fff' : available ? '#34445c' : '#9ba9b8',
                            bgcolor: selected ? '#00875f' : available ? '#fff' : '#f3f5f7',
                            border: `1px solid ${selected ? '#00875f' : '#e5e9ef'}`,
                            borderRadius: 1.5,
                            fontSize: 10,
                            textTransform: 'none',
                            '&:hover': { bgcolor: selected ? '#006f4e' : '#effcf5' },
                            '&.Mui-disabled': { color: '#b8c2ce', bgcolor: '#f5f6f7' },
                          }}
                        >
                          {timeLabel(hour)} – {timeLabel(hour + 1)}
                        </Button>
                      );
                    })}
                  </Box>
                )}
              </Paper>
            </Box>

            <Paper
              className="court-booking-summary"
              elevation={0}
              sx={{
                alignSelf: 'start',
                p: 2.25,
                border: '1px solid #e0e9e3',
                borderRadius: 2.5,
              }}
            >
              <Typography sx={{ color: '#16243b', fontSize: 16, fontWeight: 700, mb: 2 }}>
                Booking Summary
              </Typography>
              {(error || availabilityError) && (
                <Alert severity="error" sx={{ mb: 1.5 }}>
                  {error || availabilityError}
                </Alert>
              )}
              <Typography sx={{ color: '#7185a3', fontSize: 11 }}>Court</Typography>
              <Typography sx={{ color: '#16243b', fontSize: 13, fontWeight: 600, mt: 0.35 }}>
                {court.name}
              </Typography>

              <Typography sx={{ color: '#7185a3', fontSize: 11, mt: 1.75 }}>Booking Date</Typography>
              <Typography sx={{ color: '#16243b', fontSize: 13, fontWeight: 600, mt: 0.35 }}>
                {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Not selected'}
              </Typography>

              <Typography sx={{ color: '#7185a3', fontSize: 11, mt: 1.75 }}>Playing Time</Typography>
              <Typography sx={{ color: '#16243b', fontSize: 13, fontWeight: 600, mt: 0.35 }}>
                {selectedSlotLabel}
              </Typography>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, pt: 1.75, borderTop: '1px solid #edf0f4' }}>
                <Typography sx={{ color: '#7185a3', fontSize: 12 }}>Duration</Typography>
                <Typography sx={{ color: '#536987', fontSize: 12 }}>
                  {selectedSlot ? selectedSlot.endHour - selectedSlot.startHour : 0} hour(s)
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
                <Typography sx={{ color: '#16243b', fontSize: 12, fontWeight: 700 }}>
                  Estimated Total
                </Typography>
                <Typography sx={{ color: '#00875f', fontSize: 18, fontWeight: 800 }}>
                  ₱{totalAmount.toFixed(2)}
                </Typography>
              </Box>
              <Button
                fullWidth
                disabled={!selectedDate || !selectedSlot || submitting}
                onClick={submitBooking}
                sx={{
                  mt: 2.25,
                  py: 1,
                  color: '#fff',
                  bgcolor: '#00875f',
                  borderRadius: 1.5,
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'none',
                  '&:hover': { bgcolor: '#006f4e' },
                  '&.Mui-disabled': { color: '#fff', bgcolor: '#8ac6a6' },
                }}
              >
                {submitting ? 'Submitting...' : 'Confirm Booking Request'}
              </Button>
              <Typography sx={{ color: '#8799b2', fontSize: 10, textAlign: 'center', mt: 1.25 }}>
                Your reservation will be submitted for approval.
              </Typography>
            </Paper>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default BookCourt;
