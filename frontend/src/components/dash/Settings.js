import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Divider,
  Grid,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material';
import { getCurrentUser, updateProfile, changePassword, uploadAvatar } from '../../services/api';

const Settings = () => {
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Profile form state aligned to backend fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarSaving, setAvatarSaving] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const loadMe = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getCurrentUser();
      const u = res.user || {};
      setName(u.name || '');
      setEmail(u.email || '');
      setPhone(u.phone || '');
      setStreet(u.address?.street || '');
      setCity(u.address?.city || '');
      setPostalCode(u.address?.postalCode || '');
      setAvatar(u.avatar || '');
    } catch (e) {
      setError(e?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMe();
  }, []);

  const onSelectAvatar = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    const url = URL.createObjectURL(file);
    setAvatarPreview(url);
  };

  const handleUploadAvatar = async () => {
    if (!avatarFile) return;
    setAvatarSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await uploadAvatar(avatarFile);
      setSuccess(res.message || 'Avatar updated successfully');
      setAvatar(res.user?.avatar || '');
      setAvatarFile(null);
      setAvatarPreview('');
    } catch (e) {
      setError(e?.message || 'Failed to update avatar');
    } finally {
      setAvatarSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        name,
        phone,
        address: {
          street,
          city,
          postalCode,
        },
      };
      const res = await updateProfile(payload);
      setSuccess(res.message || 'Profile updated successfully');
    } catch (e) {
      setError(e?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdSaving(true);
    setError('');
    setSuccess('');
    try {
      if (newPassword.length < 6) {
        throw { message: 'New password must be at least 6 characters' };
      }
      if (newPassword !== confirmPassword) {
        throw { message: 'Passwords do not match' };
      }
      const res = await changePassword({ currentPassword, newPassword });
      setSuccess(res.message || 'Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e) {
      setError(e?.message || 'Failed to change password');
    } finally {
      setPwdSaving(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Settings</Typography>

      <Paper>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Profile" />
          <Tab label="Security" />
        </Tabs>

        <Divider />

        <Box sx={{ p: 3 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>
          )}

          {tab === 0 && (
            <form onSubmit={handleSaveProfile}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField label="Name" fullWidth value={name} onChange={(e) => setName(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField label="Email" fullWidth value={email} disabled />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField label="Phone" fullWidth value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField label="City" fullWidth value={city} onChange={(e) => setCity(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={8}>
                      <TextField label="Street" fullWidth value={street} onChange={(e) => setStreet(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField label="Postal Code" fullWidth value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                    </Grid>
                  </Grid>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <Avatar
                      src={avatarPreview || (avatar ? avatar : '')}
                      sx={{ width: 96, height: 96, bgcolor: '#edf2f7', color: '#2d3748' }}
                    >
                      {!avatarPreview && !avatar ? (name ? name.charAt(0).toUpperCase() : 'A') : null}
                    </Avatar>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button component="label" variant="outlined" size="small">
                        Choose Avatar
                        <input type="file" accept="image/*" hidden onChange={onSelectAvatar} />
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        onClick={handleUploadAvatar}
                        disabled={!avatarFile || avatarSaving}
                      >
                        {avatarSaving ? <CircularProgress size={18} color="inherit" /> : 'Upload'}
                      </Button>
                    </Box>
                    {avatarFile && (
                      <Typography variant="caption" color="text.secondary">{avatarFile.name}</Typography>
                    )}
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button type="submit" variant="contained" disabled={saving}>
                      {saving ? <CircularProgress size={20} color="inherit" /> : 'Save Changes'}
                    </Button>
                    <Button type="button" variant="outlined" onClick={loadMe} disabled={loading}>
                      {loading ? <CircularProgress size={20} /> : 'Reset'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          )}

          {tab === 1 && (
            <form onSubmit={handleChangePassword}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField label="Current Password" type="password" fullWidth value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="New Password" type="password" fullWidth value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField label="Confirm New Password" type="password" fullWidth value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </Grid>
                <Grid item xs={12}>
                  <Button type="submit" variant="contained" disabled={pwdSaving}>
                    {pwdSaving ? <CircularProgress size={20} color="inherit" /> : 'Update Password'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default Settings;
