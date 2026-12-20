import React, { useState } from 'react';
import SportsTennisIcon from '@mui/icons-material/SportsTennis';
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
import './Login.css';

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
    <Box component="main" className="login-page">
      <Paper elevation={0} className="login-shell">
        <Box component="section" className="login-welcome" aria-label="Pickleball Club welcome">
          <Box className="login-brand">
            <Box className="login-brand-mark" aria-hidden="true">
              <SportsTennisIcon />
            </Box>
            <Typography component="span" className="login-brand-name">
              Pickleball Club
            </Typography>
          </Box>

          <Box className="login-welcome-copy">
            <Typography component="h2" className="login-welcome-title">
              Welcome back!
            </Typography>
            <Typography className="login-welcome-description">
              Your next great game is just around the corner. Sign in to manage your bookings and
              get back on the court.
            </Typography>
            <Box className="login-feature-pills" aria-label="Club features">
              <span>Find a court</span>
              <span>Book a game</span>
              <span>Play more</span>
            </Box>
          </Box>

          <Box className="login-court-art" aria-hidden="true">
            <span className="login-court-net" />
            <span className="login-pickleball">
              <i />
              <i />
              <i />
              <i />
            </span>
          </Box>

          <Typography className="login-welcome-footer">Made for the love of the game.</Typography>
        </Box>

        <Box component="section" className="login-form-panel" aria-labelledby="login-title">
          <Box className="login-form-content">
            <Typography component="h1" id="login-title" className="login-form-title">
              Log in
            </Typography>
            <Typography className="login-form-subtitle">
              Sign in to continue to your club.
            </Typography>

            {error && (
              <Alert severity="error" className="login-error">
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} className="login-form">
              <Typography
                component="label"
                htmlFor="email"
                className="login-field-label"
              >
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
                placeholder="Enter your email"
                value={formData.email}
                onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
                className="login-input"
              />

              <Typography
                component="label"
                htmlFor="password"
                className="login-field-label login-password-label"
              >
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
                placeholder="Enter your password"
                value={formData.password}
                onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
                className="login-input"
              />

              <Box className="login-options">
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                    />
                  }
                  label="Remember me"
                  className="login-remember"
                />
              </Box>

              <Button type="submit" fullWidth variant="contained" className="login-submit">
                Log in
              </Button>

              <Typography className="login-register-prompt">
                Don&apos;t have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/register"
                  underline="hover"
                  className="login-register-link"
                >
                  Sign up
                </Link>
              </Typography>
            </Box>
          </Box>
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
