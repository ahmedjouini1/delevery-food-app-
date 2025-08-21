import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Tooltip,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Pagination,
  Stack,
  CircularProgress,
  Avatar
} from '@mui/material';
import { Search, Refresh } from '@mui/icons-material';
import { fetchAdminUsers, updateUserStatus } from '../../services/api';

const roleColor = (role) => {
  switch (role) {
    case 'admin':
      return 'error';
    case 'user':
    default:
      return 'success';
  }
};

const AdminUsers = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [isActive, setIsActive] = useState('');

  const debouncedSearch = useMemo(() => {
    let timer;
    return (value, cb) => {
      clearTimeout(timer);
      timer = setTimeout(() => cb(value), 400);
    };
  }, []);

  const loadUsers = async (opts = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: opts.page || page,
        limit,
        search,
        role,
        isActive: isActive === '' ? undefined : isActive,
      };
      const res = await fetchAdminUsers(params);
      setUsers(res.users || []);
      setPages(res.pagination?.pages || 1);
      setTotal(res.pagination?.total || res.total || (res.users ? res.users.length : 0));
    } catch (e) {
      setError(e?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // search & filter effects
  useEffect(() => {
    debouncedSearch(search, () => {
      setPage(1);
      loadUsers({ page: 1 });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    setPage(1);
    loadUsers({ page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, isActive]);

  const handleToggleActive = async (id, current) => {
    try {
      await updateUserStatus(id, !current);
      // optimistic update
      setUsers((prev) => prev.map(u => (u._id === id ? { ...u, isActive: !current } : u)));
    } catch (e) {
      setError(e?.message || 'Failed to update status');
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
        Users{typeof total === 'number' ? ` (Total: ${total})` : ''}
      </Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
          <TextField
            fullWidth
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
          />

          <FormControl sx={{ minWidth: 140 }}>
            <InputLabel id="role-label">Role</InputLabel>
            <Select
              labelId="role-label"
              value={role}
              label="Role"
              onChange={(e) => setRole(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="user">User</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: 160 }}>
            <InputLabel id="status-label">Status</InputLabel>
            <Select
              labelId="status-label"
              value={isActive}
              label="Status"
              onChange={(e) => setIsActive(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value={'true'}>Active</MenuItem>
              <MenuItem value={'false'}>Inactive</MenuItem>
            </Select>
          </FormControl>

          <Tooltip title="Refresh">
            <span>
              <IconButton onClick={() => loadUsers()} disabled={loading}>
                <Refresh />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Paper>

      <Paper sx={{ p: 0 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>User</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell align="center">Active</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              ) : users.length ? (
                users.map((u, idx) => (
                  <TableRow key={u._id} hover>
                    <TableCell>{(page - 1) * limit + idx + 1}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar sx={{ bgcolor: '#edf2f7', color: '#2d3748' }}>
                          {(u.name || u.username || 'U').charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {u.name || u.username}
                          </Typography>
                          {u.address?.city && (
                            <Typography variant="caption" color="text.secondary">
                              {u.address.city}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.phone || u.phone_number || '-'}</TableCell>
                    <TableCell>
                      <Chip size="small" color={roleColor(u.role)} label={u.role} />
                    </TableCell>
                    <TableCell>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}</TableCell>
                    <TableCell align="center">
                      <Tooltip title={u.isActive ? 'Deactivate' : 'Activate'}>
                        <Switch
                          checked={!!u.isActive}
                          onChange={() => handleToggleActive(u._id, !!u.isActive)}
                          color="success"
                        />
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="text.secondary">No users found</Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
          <Pagination
            color="primary"
            page={page}
            count={pages}
            onChange={(_, p) => setPage(p)}
          />
        </Box>

        {error && (
          <Box sx={{ px: 2, pb: 2 }}>
            <Typography variant="body2" color="error">{error}</Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default AdminUsers;
