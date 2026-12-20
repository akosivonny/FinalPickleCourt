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
import AuthWelcome from './AuthWelcome';
import './Register.css';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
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

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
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

  return (
    <Box component="main" className="login-page">
      <Paper elevation={0} className="login-shell">
        <AuthWelcome
          title="Join the game!"
          description="Create your account to find courts, book games, and keep your pickleball reservations together."
          features={['Find a court', 'Book a game', 'Play more']}
        />

        <Box component="section" className="login-form-panel" aria-labelledby="register-title">
          <Box className="login-form-content">
            <Typography component="h1" id="register-title" className="login-form-title">
              Create your account
            </Typography>
            <Typography className="login-form-subtitle">
              Join our pickleball community.
            </Typography>

            {error && <Alert severity="error" className="login-error">{error}</Alert>}

            <Box component="form" onSubmit={handleSubmit} className="login-form register-form">
              <Typography component="label" htmlFor="name" className="login-field-label">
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
                className="login-input register-input"
              />

              <Typography component="label" htmlFor="email" className="login-field-label">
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
                value={formData.email}
                onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
                className="login-input register-input"
              />

              <Typography component="label" htmlFor="password" className="login-field-label">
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
                className="login-input register-input"
              />

              <Typography component="label" htmlFor="confirmPassword" className="login-field-label">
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
                className="login-input register-input"
              />

              <Button type="submit" fullWidth variant="contained" className="login-submit">
                Create account
              </Button>

              <Typography className="login-register-prompt">
                Already registered?{' '}
                <Link
                  component={RouterLink}
                  to="/login"
                  underline="hover"
                  className="login-register-link"
                >
                  Sign in
                </Link>
              </Typography>
            </Box>
          </Box>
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
