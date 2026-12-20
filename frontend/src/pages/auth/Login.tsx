import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  Paper,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiErrorMessage } from '../../services/api';

const Login = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please enter your email address and password.');
      return;
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      await login(formData.email, formData.password, rememberMe);
      setShowSuccess(true);
    } catch (loginError) {
      setError(apiErrorMessage(loginError));
    }
  };

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        py: 4,
        bgcolor: '#f1f5f9',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 400,
          p: 3.5,
          border: '1px solid #edf0f4',
          borderRadius: 3,
          boxShadow: '0 8px 18px rgba(16, 24, 40, 0.12)',
        }}
      >
        <Typography component="h1" sx={{ color: '#00843d', fontSize: 26, fontWeight: 750 }}>
          Pickleball Club
        </Typography>
        <Typography sx={{ color: '#7185a3', fontSize: 13, mt: 0.5, mb: 3.25 }}>
          Sign in to manage bookings saved in this browser.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Typography component="label" htmlFor="email" sx={{ display: 'block', mb: 0.65, fontSize: 12, fontWeight: 600 }}>
            Email address
          </Typography>
          <TextField
            required
            fullWidth
            hiddenLabel
            size="small"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            autoFocus
            value={formData.email}
            onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
            sx={{ mb: 2.25, '& .MuiOutlinedInput-root': { borderRadius: 1.5, bgcolor: '#fff' } }}
          />

          <Typography component="label" htmlFor="password" sx={{ display: 'block', mb: 0.65, fontSize: 12, fontWeight: 600 }}>
            Password
          </Typography>
          <TextField
            required
            fullWidth
            hiddenLabel
            size="small"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 1.5, bgcolor: '#fff' } }}
          />

          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                sx={{ color: '#64748b', '&.Mui-checked': { color: '#00843d' } }}
              />
            }
            label={<Typography sx={{ fontSize: 11.5 }}>Remember me</Typography>}
            sx={{ mt: 1, mb: 0.75, ml: -0.75 }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              mt: 0.5,
              py: 1.2,
              bgcolor: '#00843d',
              borderRadius: 1.5,
              fontSize: 12,
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': { bgcolor: '#006f35', boxShadow: 'none' },
            }}
          >
            Sign in
          </Button>

          <Typography sx={{ mt: 2.25, textAlign: 'center', color: '#7185a3', fontSize: 11.5 }}>
            Don&apos;t have an account?{' '}
            <Link component={RouterLink} to="/register" underline="hover" sx={{ color: '#00843d', fontWeight: 700 }}>
              Register
            </Link>
          </Typography>
        </Box>
      </Paper>

      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          Sign in successful.
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Login;
