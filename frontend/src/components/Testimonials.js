import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, CircularProgress, Alert, Avatar, Rating } from '@mui/material';
import { getLatestFeedbacks } from '../services/api';

const Testimonials = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const run = async () => {
      try {
        const res = await getLatestFeedbacks(6);
        setItems(res.feedbacks || []);
      } catch (e) {
        setError(e?.message || 'Failed to load testimonials');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  return (
    <Box component="section" sx={{ py: 6, px: { xs: 2, md: 4 } }}>
      <Typography variant="h4" align="center" sx={{ fontWeight: 700, mb: 1 }}>
        Testimonials
      </Typography>
      <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
        This is what our clients are saying
      </Typography>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && (
        <Alert severity="error" sx={{ maxWidth: 800, mx: 'auto' }}>{error}</Alert>
      )}

      {!loading && !error && items.length === 0 && (
        <Typography align="center" color="text.secondary">No testimonials yet.</Typography>
      )}

      <Grid container spacing={3}>
        {items.map((fb, idx) => (
          <Grid item xs={12} sm={6} md={4} key={fb._id || idx}>
            <Paper elevation={2} sx={{ p: 2, height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Avatar>{(fb.name || 'U').charAt(0).toUpperCase()}</Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{fb.name || 'User'}</Typography>
                </Box>
              </Box>
              <Rating name="read-only" value={Number(fb.rating) || 0} precision={0.5} readOnly size="small" sx={{ mb: 1 }} />
              <Typography variant="body2" color="text.secondary">{fb.message}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Testimonials;
