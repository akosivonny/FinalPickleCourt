import { ArrowForward as ArrowForwardIcon, GridView as CourtIcon } from '@mui/icons-material';
import { Alert, Box, Button, Chip, Paper, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useCourts } from '../../contexts/CourtContext';

const AvailableCourts = () => {
  const navigate = useNavigate();
  const { courts, loading, error } = useCourts();
  const availableCourts = courts.filter((court) => court.active);

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 2, md: 4 } }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && <Typography sx={{ mb: 2, color: '#7185a3', fontSize: 13 }}>Loading courts...</Typography>}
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
            FIND YOUR COURT
          </Typography>
          <Typography component="h1" sx={{ color: '#101828', fontSize: 26, fontWeight: 750, lineHeight: 1.2 }}>
            Available courts
          </Typography>
          <Typography sx={{ color: '#7185a3', fontSize: 14, mt: 0.65 }}>
            Pick a court, choose a time, and get ready for your next game.
          </Typography>
        </Box>
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.75,
            py: 1.1,
            border: '1px solid #e6ebf0',
            borderRadius: 2,
            boxShadow: '0 2px 4px rgba(16, 24, 40, 0.08)',
          }}
        >
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#10b981' }} />
          <Typography sx={{ color: '#34445c', fontSize: 12, fontWeight: 650 }}>
            {availableCourts.length} {availableCourts.length === 1 ? 'court' : 'courts'} available
          </Typography>
        </Paper>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          gap: 1.75,
        }}
      >
        {availableCourts.map((court) => (
          <Paper
            key={court.id}
            elevation={0}
            sx={{
              overflow: 'hidden',
              border: '1px solid #e4e9ef',
              borderRadius: 2.5,
              boxShadow: '0 2px 4px rgba(16, 24, 40, 0.08)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2.25 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    display: 'grid',
                    placeItems: 'center',
                    width: 38,
                    height: 38,
                    color: '#00966c',
                    bgcolor: '#e9fbf4',
                    borderRadius: 2,
                    '& svg': { fontSize: 18 },
                  }}
                >
                  <CourtIcon />
                </Box>
                <Box>
                  <Typography sx={{ color: '#101828', fontSize: 15, fontWeight: 750 }}>
                    {court.name}
                  </Typography>
                  <Typography sx={{ color: '#7185a3', fontSize: 11.5, mt: 0.2 }}>
                    {court.surface} surface
                  </Typography>
                </Box>
              </Box>
              <Chip
                size="small"
                label="Available"
                icon={<Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#10b981' }} />}
                sx={{
                  height: 22,
                  color: '#00875f',
                  bgcolor: '#eafaf3',
                  fontSize: 10,
                  '& .MuiChip-icon': { ml: 1 },
                }}
              />
            </Box>
            <Box sx={{ px: 2.25, pt: 1.75, pb: 2 }}>
              <Typography sx={{ color: '#8799b2', fontSize: 10, fontWeight: 700, letterSpacing: '0.04em' }}>
                HOURLY RATE
              </Typography>
              <Typography sx={{ color: '#101828', fontSize: 19, fontWeight: 750, mt: 0.25 }}>
                ₱{court.hourlyRate.toFixed(2)}
                <Box component="span" sx={{ color: '#8799b2', fontSize: 11, fontWeight: 400, ml: 0.5 }}>
                  / hour
                </Box>
              </Typography>
              <Typography sx={{ color: '#7185a3', fontSize: 11.5, mt: 1.25 }}>
                Reserve this court for your next pickleball game.
              </Typography>
              <Button
                fullWidth
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate(`/courts/${court.id}/book`)}
                sx={{
                  mt: 2,
                  py: 0.9,
                  color: '#fff',
                  bgcolor: '#00875f',
                  borderRadius: 2,
                  fontSize: 11.5,
                  fontWeight: 700,
                  textTransform: 'none',
                  '&:hover': { bgcolor: '#006f4e' },
                }}
              >
                Book this court
              </Button>
            </Box>
          </Paper>
        ))}
        {!loading && availableCourts.length === 0 && (
          <Paper
            elevation={0}
            sx={{
              gridColumn: '1 / -1',
              py: 6,
              px: 2,
              textAlign: 'center',
              border: '1px solid #e4e9ef',
              borderRadius: 2.5,
              color: '#7185a3',
            }}
          >
            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>No courts are available right now.</Typography>
            <Typography sx={{ fontSize: 12, mt: 0.5 }}>Please check again later.</Typography>
          </Paper>
        )}
      </Box>
    </Box>
  );
};

export default AvailableCourts;
