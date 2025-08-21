import React, { useEffect, useMemo, useState } from 'react';
import { getAdminOrders, updateOrderStatus } from '../../services/api';
import {
  Box,
  Paper,
  Grid,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
} from '@mui/material';
import { Search, Refresh } from '@mui/icons-material';

const statuses = ['pending','confirmed','preparing','ready','out-for-delivery','delivered','cancelled'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async ({ pageIndex = page, pageSize = rowsPerPage, s = search, st = status, fd = fromDate, td = toDate } = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminOrders({ status: st || undefined, page: pageIndex + 1, limit: pageSize, fromDate: fd || undefined, toDate: td || undefined });
      if (res?.success) {
        const data = res.orders || [];
        const filtered = s
          ? data.filter(o =>
              (o.user?.name || '').toLowerCase().includes(s.toLowerCase()) ||
              (o.user?.email || '').toLowerCase().includes(s.toLowerCase()) ||
              (o._id || '').toLowerCase().includes(s.toLowerCase())
            )
          : data;
        setOrders(filtered);
        setTotal(res?.pagination?.total || data.length);
      } else {
        setError(res?.message || 'Failed to load orders');
      }
    } catch (e) {
      setError(e?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load({ pageIndex: 0 }); /* eslint-disable-next-line */ }, [status]);

  const onUpdate = async (orderId, newStatus) => {
    try {
      const res = await updateOrderStatus(orderId, { status: newStatus });
      if (res?.success) {
        setOrders((prev) => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      } else {
        alert(res?.message || 'Update failed');
      }
    } catch (e) {
      alert(e?.message || 'Update failed');
    }
  };

  const rows = useMemo(() => orders, [orders]);

  const handleChangePage = (_e, newPage) => {
    setPage(newPage);
    load({ pageIndex: newPage });
  };

  const handleChangeRowsPerPage = (e) => {
    const value = parseInt(e.target.value, 10);
    setRowsPerPage(value);
    setPage(0);
    load({ pageIndex: 0, pageSize: value });
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Orders</Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search by user name, email or order id"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { setPage(0); load({ pageIndex: 0, s: search }); }}}
              InputProps={{ startAdornment: (<InputAdornment position="start"><Search /></InputAdornment>) }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <Select fullWidth value={status} onChange={(e) => { setStatus(e.target.value); }} displayEmpty>
              <MenuItem value=""><em>All statuses</em></MenuItem>
              {statuses.map(s => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
            </Select>
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              type="date"
              label="From"
              InputLabelProps={{ shrink: true }}
              fullWidth
              value={fromDate}
              onChange={(e) => { setFromDate(e.target.value); setPage(0); load({ pageIndex: 0, fd: e.target.value, td: toDate }); }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField
              type="date"
              label="To"
              InputLabelProps={{ shrink: true }}
              fullWidth
              value={toDate}
              onChange={(e) => { setToDate(e.target.value); setPage(0); load({ pageIndex: 0, fd: fromDate, td: e.target.value }); }}
            />
          </Grid>
          <Grid item xs={6} md={3}>
            <IconButton onClick={() => load()} aria-label="refresh"><Refresh /></IconButton>
          </Grid>
        </Grid>
      </Paper>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>User</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Items</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Delivery</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={9}>Loading...</TableCell></TableRow>
              ) : rows.length === 0 ? (
                <TableRow><TableCell colSpan={9} align="center">No orders</TableCell></TableRow>
              ) : (
                rows.map((o) => (
                  <TableRow key={o._id} hover>
                    <TableCell>
                      <div><strong>#{o._id?.slice(-6)}</strong></div>
                      <div style={{ fontSize: 12, color: '#666' }}>{new Date(o.createdAt).toLocaleString()}</div>
                    </TableCell>
                    <TableCell>
                      <div>{o.user?.name || '—'}</div>
                      <div style={{ fontSize: 12, color: '#666' }}>{o.user?.email || '—'}</div>
                    </TableCell>
                    <TableCell>
                      <div>📞 {o.contactInfo?.phone || '—'}</div>
                      <div style={{ fontSize: 12, color: '#666' }}>✉️ {o.contactInfo?.email || '—'}</div>
                    </TableCell>
                    <TableCell>
                      <div>{o.deliveryAddress?.street || '—'}</div>
                      <div style={{ fontSize: 12, color: '#666' }}>{o.deliveryAddress?.city || '—'}</div>
                    </TableCell>
                    <TableCell>
                      {(o.items || []).slice(0,2).map(it => (
                        <div key={it._id || it.product}>{it.quantity} x {it.name}</div>
                      ))}
                      {(o.items || []).length > 2 && (
                        <div style={{ fontSize: 12, color: '#666' }}>+{(o.items || []).length - 2} more</div>
                      )}
                    </TableCell>
                    <TableCell>{o.pricing?.total} DT</TableCell>
                    <TableCell>{o.deliveryPerson?.name || '—'}</TableCell>
                    <TableCell>
                      <Chip size="small" label={o.status} color={o.status === 'delivered' ? 'success' : o.status === 'cancelled' ? 'error' : 'default'} />
                    </TableCell>
                    <TableCell align="right">
                      <Select size="small" value={o.status} onChange={(e) => onUpdate(o._id, e.target.value)}>
                        {statuses.map(s => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
                      </Select>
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
          onPageChange={(_e, newPage) => handleChangePage(_e, newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </Box>
  );
};

export default AdminOrders;
