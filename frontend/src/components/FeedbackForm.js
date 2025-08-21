import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { TextField, Button, Rating, Typography, Box } from '@mui/material';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const FeedbackForm = () => {
    const navigate = useNavigate();
    const [rating, setRating] = useState(0);
    const [message, setMessage] = useState('');

    useEffect(() => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (user?.role === 'admin') {
                Swal.fire('Info', 'Admins cannot submit feedback. This feature is for customers only.', 'info')
                    .then(() => navigate('/'));
            }
        } catch {}
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            Swal.fire('Warning', 'Please provide a rating.', 'warning');
            return;
        }
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/feedback', { rating, message }, {
                headers: { 'x-auth-token': token }
            });
            Swal.fire('Success', 'Thank you for your feedback!', 'success');
            setRating(0);
            setMessage('');
        } catch (error) {
            console.error('Error submitting feedback:', error);
            Swal.fire('Error', 'Could not submit feedback.', 'error');
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <Typography component="legend">Your Rating</Typography>
            <Rating
                name="simple-controlled"
                value={rating}
                onChange={(event, newValue) => {
                    setRating(newValue);
                }}
            />
            <TextField
                label="Your Feedback"
                multiline
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                fullWidth
                margin="normal"
            />
            <Button type="submit" variant="contained" color="primary">Submit Feedback</Button>
        </Box>
    );
};

export default FeedbackForm;
