import React from 'react';
import {
  Box,
  Button,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  EventAvailable as BookingIcon,
  GridView as CourtIcon,
  Groups as CustomersIcon,
  Menu as MenuIcon,
  SportsTennis as PickleballIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.role === 'admin';
  const portalName = isAdmin ? 'Admin portal' : 'Customer portal';
  const portalTitle = isAdmin ? 'WORKSPACE' : 'YOUR ACCOUNT';
  const items = isAdmin
    ? [
        { text: 'Dashboard', path: '/admin/dashboard', icon: <DashboardIcon /> },
        { text: 'Court management', path: '/courts', icon: <CourtIcon /> },
        { text: 'Booking management', path: '/bookings', icon: <BookingIcon /> },
        { text: 'Customer management', path: '/customers', icon: <CustomersIcon /> },
      ]
    : [
        { text: 'Dashboard', path: '/customerdashboard', icon: <DashboardIcon /> },
        { text: 'Available courts', path: '/customer/courts', icon: <CourtIcon /> },
        { text: 'My bookings', path: '/my-bookings', icon: <BookingIcon /> },
      ];

  const handleLogout = () => {
    void logout()
      .then(() => navigate('/login'))
      .catch((error: unknown) => {
        console.error('Could not revoke the server session.', error);
        navigate('/login');
      });
  };

  const sidebar = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: '100vh',
        bgcolor: '#002f25',
        color: '#e8fff7',
        px: 2.25,
        py: 3,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3.5, px: 0.25 }}>
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 40,
            height: 40,
            borderRadius: 2,
            bgcolor: '#007b5b',
            color: '#d8fff2',
            '& svg': { fontSize: 22 },
          }}
        >
          <PickleballIcon />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 13, fontWeight: 800, lineHeight: 1.5 }}>
            PICKLEBALL
          </Typography>
          <Typography sx={{ color: '#a5d6c6', fontSize: 11 }}>{portalName}</Typography>
        </Box>
      </Box>

      <Typography
        sx={{
          px: 1.25,
          mb: 1.2,
          color: '#32d8a4',
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: '0.14em',
        }}
      >
        {portalTitle}
      </Typography>
      <List disablePadding>
        {items.map((item) => {
          const active = location.pathname === item.path
            || (!isAdmin && item.path === '/customer/courts' && location.pathname.startsWith('/courts/'));
          return (
            <ListItemButton
              key={item.text}
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
              sx={{
                mb: 0.5,
                px: 1.5,
                borderRadius: 2,
                color: '#e8fff7',
                bgcolor: active ? '#006d50' : 'transparent',
                '&:hover': { bgcolor: active ? '#006d50' : 'rgba(255,255,255,0.07)' },
              }}
            >
              <Box sx={{ display: 'flex', mr: 1.25, color: '#a5d6c6', '& svg': { fontSize: 18 } }}>
                {item.icon}
              </Box>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{ sx: { fontSize: 12, fontWeight: 650 } }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ flexGrow: 1 }} />
      <Button
        onClick={handleLogout}
        sx={{
          justifyContent: 'flex-start',
          px: 1.5,
          color: '#9de9d0',
          fontSize: 12,
          fontWeight: 700,
          textTransform: 'none',
        }}
      >
        Log out
      </Button>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f7f9fb' }}>
      <CssBaseline />
      <Box
        component="aside"
        sx={{
          display: { xs: 'none', sm: 'block' },
          width: 228,
          flexShrink: 0,
          borderRight: '1px solid #dfe5e9',
        }}
      >
        {sidebar}
      </Box>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 260 },
        }}
      >
        {sidebar}
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
        <Box
          sx={{
            display: { xs: 'flex', sm: 'none' },
            alignItems: 'center',
            minHeight: 58,
            px: 1.5,
            borderBottom: '1px solid #e4e9ef',
            bgcolor: '#fff',
          }}
        >
          <IconButton
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
            sx={{ mr: 1, color: '#005b43' }}
          >
            <MenuIcon />
          </IconButton>
          <Typography sx={{ color: '#003b2d', fontSize: 13, fontWeight: 800 }}>
            PICKLEBALL · {isAdmin ? 'ADMIN' : 'CUSTOMER'}
          </Typography>
        </Box>
        {children}
      </Box>
    </Box>
  );
};

export default MainLayout;
