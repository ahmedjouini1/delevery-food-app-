// src/components/dash/DeliveryPersonsTable.js
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Grid,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Switch,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material';
import { Search, Refresh } from '@mui/icons-material';
import { fetchAdminUsers, updateUserStatus, createAdminUser } from '../../services/api';

const DeliveryPersonsTable = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | inactive
  const [addOpen, setAddOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  const loadData = async ({ pageIndex = page, pageSize = rowsPerPage, term = search, status = statusFilter } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: pageIndex + 1,
        limit: pageSize,
        role: 'delivery',
        ...(term ? { search: term } : {}),
        ...(status !== 'all' ? { isActive: status === 'active' } : {}),
      };
      const res = await fetchAdminUsers(params);
      setRows(res?.users || res?.data || []);
      setTotal(res?.total || res?.pagination?.total || (res?.users ? res.users.length : 0));
    } catch (e) {
      setError(e?.message || 'Failed to load delivery users');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData({ pageIndex: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const kpis = useMemo(() => {
    const active = rows.filter(u => u.isActive).length;
    const inactive = rows.length - active;
    return { total: rows.length, active, inactive };
  }, [rows]);

  const handleChangePage = (_e, newPage) => {
    setPage(newPage);
    loadData({ pageIndex: newPage });
  };

  const handleChangeRowsPerPage = (e) => {
    const value = parseInt(e.target.value, 10);
    setRowsPerPage(value);
    setPage(0);
    loadData({ pageIndex: 0, pageSize: value });
  };

  const handleSearchKey = (e) => {
    if (e.key === 'Enter') {
      setPage(0);
      loadData({ pageIndex: 0, term: search });
    }
  };

  const handleStatusChange = async (userId, isActive) => {
    try {
      await updateUserStatus(userId, isActive);
      setRows(prev => prev.map(u => (u._id === userId ? { ...u, isActive } : u)));
    } catch (e) {
      // noop or show toast
    }
  };

  const resetAddForm = () => {
    setForm({ name: '', email: '', phone: '', password: '' });
    setAddError('');
  };

  const handleCreate = async () => {
    setAddError('');
    if (!form.name || !form.email || !form.password) {
      setAddError('Name, email and password are required.');
      return;
    }
    setAddLoading(true);
    try {
      await createAdminUser({ ...form, role: 'delivery' });
      setAddOpen(false);
      resetAddForm();
      // refresh list
      setPage(0);
      await loadData({ pageIndex: 0 });
    } catch (e) {
      setAddError(e?.message || 'Failed to create delivery person');
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Delivery Personnel</Typography>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">Total</Typography>
            <Typography variant="h5">{kpis.total}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">Active</Typography>
            <Typography variant="h5" color="success.main">{kpis.active}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">Inactive</Typography>
            <Typography variant="h5" color="error.main">{kpis.inactive}</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} alignItems="center" sx={{ mb: 1 }}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearchKey}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <FormControl fullWidth>
              <InputLabel id="status-label">Status</InputLabel>
              <Select
                labelId="status-label"
                label="Status"
                value={statusFilter}
                onChange={(e) => {
                  const v = e.target.value;
                  setStatusFilter(v);
                  setPage(0);
                  loadData({ pageIndex: 0, status: v });
                }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={3} sx={{ display: 'flex', gap: 1, justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
            <IconButton onClick={() => loadData()} aria-label="refresh">
              <Refresh />
            </IconButton>
            <Button variant="contained" onClick={() => { resetAddForm(); setAddOpen(true); }}>
              Add Delivery Person
            </Button>
          </Grid>
        </Grid>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!loading && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">No delivery personnel found</TableCell>
                </TableRow>
              )}
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6}>Loading...</TableCell>
                </TableRow>
              ) : (
                rows.map((u) => (
                  <TableRow key={u._id} hover>
                    <TableCell>{u.name || u.username}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.phone || '-'}</TableCell>
                    <TableCell>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}</TableCell>
                    <TableCell>
                      <Chip size="small" label={u.isActive ? 'Active' : 'Inactive'} color={u.isActive ? 'success' : 'default'} />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title={u.isActive ? 'Deactivate' : 'Activate'}>
                        <Switch
                          checked={!!u.isActive}
                          onChange={(e) => handleStatusChange(u._id, e.target.checked)}
                          inputProps={{ 'aria-label': 'toggle active' }}
                        />
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Delivery Person</DialogTitle>
        <DialogContent dividers>
          {addError && (
            <Alert severity="error" sx={{ mb: 2 }}>{addError}</Alert>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Name"
                fullWidth
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Phone"
                fullWidth
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Password"
                type="password"
                fullWidth
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOpen(false)} disabled={addLoading}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={addLoading}>
            {addLoading ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DeliveryPersonsTable;
