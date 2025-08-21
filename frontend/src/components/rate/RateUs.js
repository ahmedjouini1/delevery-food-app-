import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import axios from 'axios';
import './RateUs.css';

const RateUs = () => {
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [message, setMessage] = useState('');

  
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (rating === 0) {
        Swal.fire('Warning', 'Please provide a rating.', 'warning');
        return;
    }
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            Swal.fire('Error', 'You must be logged in to submit feedback.', 'error');
            return;
        }
        await axios.post('/api/feedback', { rating, message }, {
            headers: { 'x-auth-token': token }
        });
        Swal.fire({
            title: '🎉 Thank You!',
            text: 'Your feedback has been submitted successfully!',
            icon: 'success',
            confirmButtonText: 'Continue',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            confirmButtonColor: '#ff6b35',
        });
        setRating(5);
        setMessage('');
    } catch (error) {
        console.error('Error submitting feedback:', error);
        Swal.fire('Error', 'Could not submit feedback. Please try again.', 'error');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="feedback-container">
      {/* Background Elements */}
      <div className="feedback-background">
        <div className="gradient-orb-1"></div>
        <div className="gradient-orb-2"></div>
        <div className="gradient-orb-3"></div>
      </div>

      {/* Back Button */}
      <motion.button
        className="back-button"
        onClick={() => window.history.back()}
        whileHover={{ scale: 1.05, x: -5 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <i className="fas fa-arrow-left"></i>
        Back
      </motion.button>

      <motion.div
        className="feedback-content"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="feedback-header" variants={itemVariants}>
          <div className="feedback-icon">
            <i className="fas fa-comments"></i>
          </div>
          <h1 className="feedback-title">Share Your Experience</h1>
          <p className="feedback-subtitle">
            Your feedback helps us serve you better. It only takes 2 minutes!
          </p>
        </motion.div>

        {/* Form */}
        <motion.div className="form-container" variants={itemVariants}>
          <form onSubmit={handleSubmit} className="feedback-form">
            
            {/* Star Rating */}
            <motion.div className="rating-section" variants={itemVariants}>
              <label className="rating-label">
                <i className="fas fa-star"></i>
                Rate Your Experience
              </label>
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <motion.button
                    key={star}
                    type="button"
                    className={`star ${star <= (hoveredRating || rating) ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <i className="fas fa-star"></i>
                  </motion.button>
                ))}
              </div>
              <span className="rating-text">
                {rating === 5 ? 'Excellent!' : rating === 4 ? 'Very Good!' : rating === 3 ? 'Good!' : rating === 2 ? 'Fair' : 'Needs Improvement'}
              </span>
            </motion.div>

            <motion.div className="input-group textarea-group" variants={itemVariants}>
              <label htmlFor="feedback" className="input-label">
                <i className="fas fa-comment-dots"></i>
                Your Feedback
              </label>
              <textarea
                id="feedback"
                name="feedback"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your experience with TunisTaste..."
                className="form-textarea"
                rows="4"
                required
              ></textarea>
            </motion.div>

            <motion.button
              type="submit"
              className="submit-button"
              variants={itemVariants}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="button-text">
                <i className="fas fa-paper-plane"></i>
                Submit Feedback
              </span>
            </motion.button>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default RateUs;
