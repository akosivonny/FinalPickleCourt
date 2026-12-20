import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Link,
  Paper,
  Snackbar,
  TextField,
  Typography,
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiErrorMessage } from '../../services/api';
import { defaultAdminEmail, isDefaultAdminSetupPending } from '../../services/localStore';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [adminSetupRequired] = useState(!import.meta.env.PROD && isDefaultAdminSetupPending());
  const [formData, setFormData] = useState(() => ({
    name: adminSetupRequired ? 'Administrator' : '',
    email: adminSetupRequired ? defaultAdminEmail : '',
    password: '',
    confirmPassword: '',
  }));
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const validateForm = () => {
    if (!formData.name.trim() || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please complete all fields.');
      return false;
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address.');
      return false;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!validateForm()) return;

    const customerData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      passwordConfirmation: formData.confirmPassword,
    };

    try {
      const role = await register(customerData);
      setSuccessMessage(role === 'admin'
        ? 'Admin password set. Redirecting to sign in...'
        : 'Account created. Redirecting to sign in...');
      setShowSuccess(true);
      window.setTimeout(() => navigate('/login'), 1500);
    } catch (registrationError) {
      setError(apiErrorMessage(registrationError));
    }
  };

  const fieldSx = {
    mb: 2,
    '& .MuiOutlinedInput-root': { borderRadius: 1.5, bgcolor: '#fff' },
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
          {adminSetupRequired ? 'Set up the admin account' : 'Create your account'}
        </Typography>
        <Typography sx={{ color: '#7185a3', fontSize: 13, mt: 0.5, mb: 3.25 }}>
          {adminSetupRequired
            ? `Choose a password for ${defaultAdminEmail}. This account is stored in this browser.`
            : 'Join our pickleball community. Your data stays in this browser.'}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <Typography component="label" htmlFor="name" sx={{ display: 'block', mb: 0.65, fontSize: 12, fontWeight: 600 }}>
            Full name
          </Typography>
          <TextField
            required
            fullWidth
            hiddenLabel
            size="small"
            id="name"
            name="name"
            autoComplete="name"
            autoFocus
            value={formData.name}
            onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
            sx={fieldSx}
          />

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
            disabled={adminSetupRequired}
            value={formData.email}
            onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
            sx={fieldSx}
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
            autoComplete="new-password"
            value={formData.password}
            onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
            sx={fieldSx}
          />

          <Typography component="label" htmlFor="confirmPassword" sx={{ display: 'block', mb: 0.65, fontSize: 12, fontWeight: 600 }}>
            Confirm password
          </Typography>
          <TextField
            required
            fullWidth
            hiddenLabel
            size="small"
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={formData.confirmPassword}
            onChange={(event) => setFormData((current) => ({ ...current, confirmPassword: event.target.value }))}
            sx={fieldSx}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              mt: 0.25,
              mb: 0.25,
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
            {adminSetupRequired ? 'Set up admin account' : 'Create account'}
          </Button>

          <Typography sx={{ mt: 2.25, textAlign: 'center', color: '#7185a3', fontSize: 11.5 }}>
            Already registered?{' '}
            <Link component={RouterLink} to="/login" underline="hover" sx={{ color: '#00843d', fontWeight: 700 }}>
              Sign in
            </Link>
          </Typography>
        </Box>
      </Paper>

      <Snackbar
        open={showSuccess}
        autoHideDuration={1500}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Register;
