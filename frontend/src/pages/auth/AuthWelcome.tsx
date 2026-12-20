import { Box, Typography } from '@mui/material';
import SportsTennisIcon from '@mui/icons-material/SportsTennis';
import './Login.css';

interface AuthWelcomeProps {
  title: string;
  description: string;
  features: string[];
}

const AuthWelcome = ({ title, description, features }: AuthWelcomeProps) => (
  <Box component="section" className="login-welcome" aria-label="Pickleball Club">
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
        {title}
      </Typography>
      <Typography className="login-welcome-description">
        {description}
      </Typography>
      <Box className="login-feature-pills" aria-label="Club features">
        {features.map((feature) => <span key={feature}>{feature}</span>)}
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
);

export default AuthWelcome;
