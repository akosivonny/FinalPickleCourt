import { Groups as CustomersIcon } from '@mui/icons-material';
import {
  Alert,
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { format } from 'date-fns';
import { useUsers } from '../../contexts/UserContext';

const formatDate = (date: string) => {
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? '—' : format(parsedDate, 'MMM d, yyyy');
};

const CustomerManagement = () => {
  const { users, loading, error } = useUsers();
  const customers = users
    .filter((user) => user.role !== 'admin')
    .sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime());

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 2, md: 4 } }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && <Typography sx={{ mb: 2, color: '#7185a3', fontSize: 13 }}>Loading customers...</Typography>}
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
            COMMUNITY
          </Typography>
          <Typography
            component="h1"
            sx={{ color: '#101828', fontSize: 26, fontWeight: 750, lineHeight: 1.2 }}
          >
            Customer management
          </Typography>
          <Typography sx={{ color: '#7185a3', fontSize: 14, mt: 0.65 }}>
            View the registered players in your pickleball community.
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
          <CustomersIcon sx={{ color: '#8424e8', fontSize: 18 }} />
          <Typography sx={{ color: '#34445c', fontSize: 12, fontWeight: 650 }}>
            {customers.length} {customers.length === 1 ? 'customer' : 'customers'}
          </Typography>
        </Paper>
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
              Registered customers
            </Typography>
            <Typography sx={{ color: '#7185a3', fontSize: 13, mt: 0.4 }}>
              Customer account details and registration dates.
            </Typography>
          </Box>
          <Chip
            size="small"
            label="Directory"
            sx={{ bgcolor: '#f1f5f9', color: '#536987', fontSize: 11 }}
          />
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 720 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f6f8fa' }}>
                {['ID', 'CUSTOMER', 'EMAIL ADDRESS', 'REGISTRATION DATE'].map((heading) => (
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
              {customers.map((customer) => (
                <TableRow key={customer.id} hover>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>{customer.id}</TableCell>
                  <TableCell sx={{ color: '#16243b', fontSize: 12.5, fontWeight: 600 }}>
                    {customer.name}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {customer.email}
                  </TableCell>
                  <TableCell sx={{ color: '#536987', fontSize: 12.5 }}>
                    {formatDate(customer.joinDate)}
                  </TableCell>
                </TableRow>
              ))}
              {!loading && customers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 5, color: '#7185a3', fontSize: 13 }}>
                    No registered customers yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Paper>
    </Box>
  );
};

export default CustomerManagement;
