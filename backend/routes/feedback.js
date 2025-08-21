const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

// @route   POST /api/feedback
// @desc    Submit feedback
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
        const { rating, satisfaction, message } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!rating || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: rating and message'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Create new feedback
    const feedback = new Feedback({
      name: user.name,
      email: user.email,
      phone: user.phone, // Assuming user model has phone
      rating,
      satisfaction,
      message,
      createdAt: new Date()
    });

    await feedback.save();

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback: {
        id: feedback._id,
        name: feedback.name,
        rating: feedback.rating,
        message: feedback.message,
        createdAt: feedback.createdAt
      }
    });

  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting feedback'
    });
  }
});

// @route   GET /api/feedback/latest
// @desc    Get latest approved feedbacks for testimonials
// @access  Public
router.get('/latest', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 3;

    const feedbacks = await Feedback.find({ 
      isApproved: true,
      rating: { $gte: 4 } 
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('name email rating message createdAt');

    res.json({
      success: true,
      count: feedbacks.length,
      feedbacks: feedbacks.map(feedback => ({
        name: feedback.name,
        email: feedback.email,
        rating: feedback.rating,
        message: feedback.message,
        createdAt: feedback.createdAt
      }))
    });

  } catch (error) {
    console.error('Error fetching feedbacks:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching feedbacks'
    });
  }
});

// @route   PUT /api/feedback/:id/approve
// @desc    Toggle feedback approval status
// @access  Private/Admin
router.put('/:id/approve', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    feedback.isApproved = !feedback.isApproved;
    await feedback.save();

    res.json({
      success: true,
      message: `Feedback ${feedback.isApproved ? 'approved' : 'unapproved'} successfully`,
      feedback
    });

  } catch (error) {
    console.error('Error updating feedback approval:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating feedback approval'
    });
  }
});

// @route   GET /api/feedback
// @desc    Get all feedbacks (admin only)
// @access  Private/Admin
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const feedbacks = await Feedback.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Feedback.countDocuments();

    res.json({
      success: true,
      count: feedbacks.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      feedbacks
    });

  } catch (error) {
    console.error('Error fetching all feedbacks:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching feedbacks'
    });
  }
});

// @route   DELETE /api/feedback/:id
// @desc    Delete feedback (admin only)
// @access  Private/Admin
router.delete('/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    await Feedback.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Feedback deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting feedback'
    });
  }
});

module.exports = router;
