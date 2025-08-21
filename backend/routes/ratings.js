const express = require('express');
const router = express.Router();
const Rating = require('../models/Rating');
const Product = require('../models/Product');
const mongoose = require('mongoose');
const { protect, optionalAuth } = require('../middleware/auth');

// @route   POST /api/ratings
// @desc    Add or update product rating
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { productId, rating, review } = req.body;

    if (!productId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and rating are required'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    // Validate productId format
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    // Ensure product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user already rated this product
    let existingRating = await Rating.findOne({
      user: req.user.id,
      product: productId
    });

    let savedRating;
    let statusCode = 200;
    let message = 'Rating updated successfully';

    if (existingRating) {
      // Update existing rating
      existingRating.rating = rating;
      existingRating.review = review || '';
      savedRating = await existingRating.save();
    } else {
      // Create new rating
      const newRating = new Rating({
        user: req.user.id,
        product: productId,
        rating,
        review: review || ''
      });
      savedRating = await newRating.save();
      statusCode = 201;
      message = 'Rating added successfully';
    }

    // Update product's average rating BEFORE responding
    await updateProductRating(productId);

    return res.status(statusCode).json({
      success: true,
      message,
      rating: savedRating
    });

  } catch (error) {
    console.error('Error adding/updating rating:', error);
    if (res.headersSent) {
      // Avoid attempting to send headers twice
      return;
    }
    res.status(500).json({
      success: false,
      message: 'Server error while processing rating'
    });
  }
});

// @route   GET /api/ratings/product/:productId
// @desc    Get all ratings for a product
// @access  Public
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    // Optional: ensure product exists; if not, return empty ratings
    const product = await Product.findById(productId);
    if (!product) {
      return res.json({ success: true, count: 0, averageRating: 0, ratings: [] });
    }

    const ratings = await Rating.find({ product: productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    // Calculate average rating
    const totalRatings = ratings.length;
    const averageRating = totalRatings > 0 
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings 
      : 0;

    res.json({
      success: true,
      count: totalRatings,
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      ratings
    });

  } catch (error) {
    console.error('Error fetching product ratings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching ratings'
    });
  }
});

// @route   GET /api/ratings/user/:productId
// @desc    Get user's rating for a specific product (optional auth)
// @access  Optional
router.get('/user/:productId', optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      return res.json({ success: true, rating: null });
    }

    const rating = await Rating.findOne({
      user: req.user.id,
      product: req.params.productId
    });

    res.json({
      success: true,
      rating: rating || null
    });

  } catch (error) {
    console.error('Error fetching user rating:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user rating'
    });
  }
});

// @route   DELETE /api/ratings/:productId
// @desc    Delete user's rating for a product
// @access  Private
router.delete('/:productId', protect, async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    const rating = await Rating.findOneAndDelete({
      user: req.user.id,
      product: productId
    });

    if (!rating) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found'
      });
    }

    // Update product's average rating
    await updateProductRating(productId);

    res.json({
      success: true,
      message: 'Rating deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting rating:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting rating'
    });
  }
});

// Helper function to update product's average rating
async function updateProductRating(productId) {
  try {
    const ratings = await Rating.find({ product: productId });
    const totalRatings = ratings.length;
    const averageRating = totalRatings > 0 
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings 
      : 0;

    await Product.findByIdAndUpdate(productId, {
      averageRating: Math.round(averageRating * 10) / 10,
      totalRatings
    });
  } catch (error) {
    console.error('Error updating product rating:', error);
  }
}

module.exports = router;
