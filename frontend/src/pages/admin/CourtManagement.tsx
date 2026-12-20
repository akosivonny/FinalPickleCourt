import React, { useState } from 'react';
import { Add as AddIcon } from '@mui/icons-material';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import { Court, useCourts } from '../../contexts/CourtContext';
import { apiErrorMessage } from '../../services/api';

interface CourtForm {
  name: string;
  surface: string;
  hourlyRate: number;
  active: boolean;
}

const emptyForm: CourtForm = { name: '', surface: '', hourlyRate: 150, active: true };

const CourtManagement = () => {
  const { user } = useAuth();
  const { courts, loading, error, createCourt, updateCourt, deleteCourt: removeCourt } = useCourts();
  const isAdmin = user?.role === 'admin';
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCourtId, setEditingCourtId] = useState<string | null>(null);
  const [form, setForm] = useState<CourtForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');

  const activeCount = courts.filter((court) => court.active).length;
  const inactiveCount = courts.length - activeCount;
  const shownCourts = isAdmin ? courts : courts.filter((court) => court.active);
  const stats = isAdmin
    ? [
        { label: 'All courts', value: courts.length, color: '#101828' },
        { label: 'Active', value: activeCount, color: '#00875f' },
        { label: 'Inactive', value: inactiveCount, color: '#536987' },
      ]
    : [{ label: 'Available courts', value: shownCourts.length, color: '#00875f' }];

  const openAddDialog = () => {
    setEditingCourtId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (court: Court) => {
    setEditingCourtId(court.id);
    setForm({
      name: court.name,
      surface: court.surface,
      hourlyRate: court.hourlyRate,
      active: court.active,
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingCourtId(null);
    setForm(emptyForm);
    setFormError('');
  };

  const saveCourt = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const courtName = form.name.trim();
    const surface = form.surface.trim();
    if (!courtName || !surface || !Number.isFinite(form.hourlyRate) || form.hourlyRate < 0) {
      setFormError('Enter a court name, surface, and a valid non-negative hourly rate.');
      return;
    }

    try {
      const court = { ...form, name: courtName, surface };
      if (editingCourtId) {
        await updateCourt(editingCourtId, court);
      } else {
        await createCourt(court);
      }
      closeDialog();
    } catch (saveError) {
      setFormError(apiErrorMessage(saveError));
    }
  };

  const deleteCourt = async (court: (typeof courts)[number]) => {
    if (window.confirm(`Delete ${court.name}? This cannot be undone.`)) {
      try {
        await removeCourt(court.id);
      } catch (deleteError) {
        setActionError(apiErrorMessage(deleteError));
      }
    }
  };

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 2, md: 4 } }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {actionError && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setActionError('')}>{actionError}</Alert>}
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
          <Typography
            sx={{
              color: '#00875f',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.18em',
              mb: 0.6,
            }}
          >
            {isAdmin ? 'FACILITY MANAGEMENT' : 'PLAY AT OUR COURTS'}
          </Typography>
          <Typography
            component="h1"
            sx={{ color: '#101828', fontSize: 26, fontWeight: 750, lineHeight: 1.2 }}
          >
            {isAdmin ? 'Court management' : 'Available courts'}
          </Typography>
          <Typography sx={{ color: '#7185a3', fontSize: 14, mt: 0.65 }}>
            {isAdmin
              ? 'Manage your pickleball courts, rates, and availability.'
              : 'Browse active courts and their hourly rates.'}
          </Typography>
        </Box>
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openAddDialog}
            sx={{
              bgcolor: '#00875f',
              borderRadius: 2,
              px: 2,
              py: 1.15,
              fontSize: 13,
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': { bgcolor: '#006f4e', boxShadow: 'none' },
            }}
          >
            Add court
          </Button>
        )}
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: isAdmin ? 'repeat(3, minmax(0, 1fr))' : 'minmax(0, 1fr)',
          },
          gap: 1.75,
          mb: 2.5,
        }}
      >
        {stats.map((stat) => (
          <Paper
            key={stat.label}
            elevation={0}
            sx={{
              minHeight: 94,
              px: 2.25,
              py: 1.8,
              border: '1px solid #e6ebf0',
              borderRadius: 2.5,
              boxShadow: '0 2px 4px rgba(16, 24, 40, 0.08)',
            }}
          >
            <Typography sx={{ color: '#536987', fontSize: 13 }}>{stat.label}</Typography>
            <Typography sx={{ color: stat.color, fontSize: 27, fontWeight: 750, mt: 0.25 }}>
              {stat.value}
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
              {isAdmin ? 'Your courts' : 'Available courts'}
            </Typography>
            <Typography sx={{ color: '#7185a3', fontSize: 13, mt: 0.4 }}>
              {isAdmin ? 'View facility details and manage each court.' : 'Pick a court for your next game.'}
            </Typography>
          </Box>
          <Chip
            size="small"
            label={`${shownCourts.length} ${shownCourts.length === 1 ? 'court' : 'courts'}`}
            sx={{ bgcolor: '#f1f5f9', color: '#536987', fontSize: 11 }}
          />
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 730 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f6f8fa' }}>
                {[
                  'ID',
                  'COURT',
                  'SURFACE',
                  'HOURLY RATE',
                  'STATUS',
                  ...(isAdmin ? ['ACTIONS'] : []),
                ].map((heading) => (
                  <TableCell
                    key={heading}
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
              {shownCourts.map((court) => (
                <TableRow key={court.id} hover>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>{court.id}</TableCell>
                  <TableCell sx={{ color: '#16243b', fontSize: 12.5, fontWeight: 600 }}>
                    {court.name}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>{court.surface}</TableCell>
                  <TableCell sx={{ color: '#16243b', fontSize: 12.5, fontWeight: 600 }}>
                    ₱{court.hourlyRate.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={court.active ? 'Active' : 'Inactive'}
                      sx={{
                        height: 22,
                        color: court.active ? '#00875f' : '#536987',
                        bgcolor: court.active ? '#eafaf3' : '#f1f5f9',
                        border: `1px solid ${court.active ? '#b5eed7' : '#d8e0e8'}`,
                        fontSize: 10,
                      }}
                    />
                  </TableCell>
                  {isAdmin && (
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Button
                        size="small"
                        onClick={() => openEditDialog(court)}
                        sx={{
                          minWidth: 0,
                          mr: 1.5,
                          color: '#00875f',
                          fontSize: 11,
                          textTransform: 'none',
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        onClick={() => deleteCourt(court)}
                        sx={{
                          minWidth: 0,
                          color: '#d21d46',
                          fontSize: 11,
                          textTransform: 'none',
                        }}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
              {!loading && shownCourts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 6 : 5} align="center" sx={{ py: 5, color: '#7185a3', fontSize: 13 }}>
                    {isAdmin ? 'No courts yet. Add a court to get started.' : 'No courts are currently available.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Paper>

      {isAdmin && <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={saveCourt}>
          <DialogTitle>{editingCourtId ? 'Edit court' : 'Add court'}</DialogTitle>
          <DialogContent sx={{ display: 'grid', gap: 2, pt: '12px !important' }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              autoFocus
              required
              label="Court name"
              value={form.name}
              onChange={(event) => {
                setForm((current) => ({ ...current, name: event.target.value }));
                setFormError('');
              }}
            />
            <TextField
              required
              label="Surface"
              value={form.surface}
              onChange={(event) => {
                setForm((current) => ({ ...current, surface: event.target.value }));
                setFormError('');
              }}
            />
            <TextField
              required
              type="number"
              label="Hourly rate (₱)"
              value={form.hourlyRate}
              inputProps={{ min: 0, step: 0.01 }}
              onChange={(event) => {
                setForm((current) => ({
                  ...current,
                  hourlyRate: event.target.value === '' ? 0 : Number(event.target.value),
                }));
                setFormError('');
              }}
            />
            <TextField
              select
              label="Status"
              value={form.active ? 'active' : 'inactive'}
              onChange={(event) =>
                setForm((current) => ({ ...current, active: event.target.value === 'active' }))
              }
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={closeDialog} sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ bgcolor: '#00875f', textTransform: 'none' }}>
              {editingCourtId ? 'Save changes' : 'Add court'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>}
    </Box>
  );
};

export default CourtManagement;
