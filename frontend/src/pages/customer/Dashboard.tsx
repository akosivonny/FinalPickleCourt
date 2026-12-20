import {
  ArrowForward as ArrowForwardIcon,
  CalendarMonth as BookingsIcon,
  GridView as CourtsIcon,
  PersonOutline as AccountIcon,
} from '@mui/icons-material';
import { Box, Button, Paper, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const shortcuts = [
    {
      eyebrow: 'FIND A COURT',
      title: 'Available courts',
      description: 'Explore courts and choose where you want to play.',
      action: 'Browse courts',
      path: '/customer/courts',
      color: '#00966c',
      background: '#e9fbf4',
      icon: <CourtsIcon />,
    },
    {
      eyebrow: 'YOUR RESERVATIONS',
      title: 'My bookings',
      description: 'Review your reservations and check the details of upcoming games.',
      action: 'View bookings',
      path: '/my-bookings',
      color: '#1686d9',
      background: '#edf7ff',
      icon: <BookingsIcon />,
    },
  ];

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Box sx={{ mb: 3.5 }}>
        <Typography
          sx={{
            color: '#00875f',
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: '0.18em',
            mb: 0.6,
          }}
        >
          YOUR PICKLEBALL HUB
        </Typography>
        <Typography
          component="h1"
          sx={{ color: '#101828', fontSize: 27, fontWeight: 750, lineHeight: 1.2 }}
        >
          Welcome back, {user?.name || 'Player'}
        </Typography>
        <Typography sx={{ color: '#7185a3', fontSize: 14, mt: 0.65 }}>
          Find your next court and keep track of your reservations.
        </Typography>
      </Box>

      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: 218,
          display: 'flex',
          alignItems: 'center',
          p: { xs: 2.5, md: 4.5 },
          mb: 4,
          color: '#fff',
          borderRadius: 3,
          background: 'linear-gradient(112deg, #003c2d 0%, #006b50 65%, #00877e 100%)',
          boxShadow: '0 8px 18px rgba(0, 62, 47, 0.14)',
          '&::before, &::after': {
            content: '""',
            position: 'absolute',
            right: -24,
            top: -114,
            width: 310,
            height: 310,
            border: '1px solid rgba(151, 255, 222, 0.14)',
            borderRadius: '50%',
            pointerEvents: 'none',
          },
          '&::after': {
            right: 33,
            top: -57,
            width: 196,
            height: 196,
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 700 }}>
          <Typography
            sx={{ color: '#9cf3d4', fontSize: 10, fontWeight: 800, letterSpacing: '0.18em', mb: 1 }}
          >
            MAKE TIME FOR A GAME
          </Typography>
          <Typography sx={{ fontSize: { xs: 23, md: 27 }, fontWeight: 750, lineHeight: 1.25 }}>
            Your next match starts here.
          </Typography>
          <Typography sx={{ color: '#c7eee2', fontSize: 13.5, mt: 1 }}>
            Browse available courts, choose a time that works for you, and get ready to play.
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, mt: 2.5 }}>
            <Button
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate('/customer/courts')}
              sx={{
                px: 1.75,
                py: 0.9,
                color: '#005b43',
                bgcolor: '#fff',
                borderRadius: 2,
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'none',
                '&:hover': { bgcolor: '#e8fff6' },
              }}
            >
              Explore courts
            </Button>
            <Button
              onClick={() => navigate('/my-bookings')}
              sx={{
                px: 1.75,
                py: 0.9,
                color: '#fff',
                border: '1px solid rgba(216,255,242,0.28)',
                borderRadius: 2,
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'none',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
              }}
            >
              View my bookings
            </Button>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ mb: 1.75 }}>
        <Typography sx={{ color: '#101828', fontSize: 16, fontWeight: 750 }}>
          Your shortcuts
        </Typography>
        <Typography sx={{ color: '#7185a3', fontSize: 12.5, mt: 0.35 }}>
          The things you need, all in one place.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          gap: 1.75,
        }}
      >
        {shortcuts.map((shortcut) => (
          <Paper
            key={shortcut.title}
            elevation={0}
            sx={{
              minHeight: 214,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              p: 2.5,
              border: '1px solid #e6ebf0',
              borderRadius: 2.5,
              boxShadow: '0 2px 4px rgba(16, 24, 40, 0.08)',
            }}
          >
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 38,
                height: 38,
                mb: 2,
                color: shortcut.color,
                bgcolor: shortcut.background,
                borderRadius: 2,
                '& svg': { fontSize: 18 },
              }}
            >
              {shortcut.icon}
            </Box>
            <Typography sx={{ color: shortcut.color, fontSize: 9.5, fontWeight: 800, mb: 0.45 }}>
              {shortcut.eyebrow}
            </Typography>
            <Typography sx={{ color: '#101828', fontSize: 15, fontWeight: 750 }}>
              {shortcut.title}
            </Typography>
            <Typography sx={{ color: '#7185a3', fontSize: 12, mt: 0.75, lineHeight: 1.6 }}>
              {shortcut.description}
            </Typography>
            <Button
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate(shortcut.path)}
              sx={{
                mt: 'auto',
                pt: 2,
                px: 0.75,
                color: '#00875f',
                fontSize: 11.5,
                fontWeight: 700,
                textTransform: 'none',
              }}
            >
              {shortcut.action}
            </Button>
          </Paper>
        ))}

        <Paper
          elevation={0}
          sx={{
            minHeight: 214,
            p: 2.5,
            border: '1px solid #e6ebf0',
            borderRadius: 2.5,
            boxShadow: '0 2px 4px rgba(16, 24, 40, 0.08)',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 38,
              height: 38,
              mb: 2,
              color: '#8424e8',
              bgcolor: '#f5efff',
              borderRadius: 2,
              '& svg': { fontSize: 18 },
            }}
          >
            <AccountIcon />
          </Box>
          <Typography sx={{ color: '#8424e8', fontSize: 9.5, fontWeight: 800, mb: 0.45 }}>
            ACCOUNT INFORMATION
          </Typography>
          <Typography sx={{ color: '#101828', fontSize: 15, fontWeight: 750 }}>My account</Typography>
          <Typography sx={{ color: '#7185a3', fontSize: 12, mt: 1.25 }}>You are signed in as</Typography>
          <Typography sx={{ color: '#16243b', fontSize: 13, fontWeight: 600, mt: 0.65 }}>
            {user?.name || 'Player'}
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
};

export default Dashboard;
