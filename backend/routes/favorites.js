const express = require('express');
const router = express.Router();
const Favorite = require('../models/Favorite');
const { protect } = require('../middleware/auth');

// @route   POST /api/favorites
// @desc    Add product to favorites
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Check if already in favorites
    const existingFavorite = await Favorite.findOne({
      user: req.user.id,
      product: productId
    });

    if (existingFavorite) {
      return res.status(400).json({
        success: false,
        message: 'Product already in favorites'
      });
    }

    const favorite = new Favorite({
      user: req.user.id,
      product: productId
    });

    await favorite.save();

    res.status(201).json({
      success: true,
      message: 'Product added to favorites',
      favorite
    });

  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding to favorites'
    });
  }
});

// @route   DELETE /api/favorites/:productId
// @desc    Remove product from favorites
// @access  Private
router.delete('/:productId', protect, async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      user: req.user.id,
      product: req.params.productId
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    res.json({
      success: true,
      message: 'Product removed from favorites'
    });

  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing from favorites'
    });
  }
});

// @route   GET /api/favorites
// @desc    Get user's favorite products
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user.id })
      .populate('product')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: favorites.length,
      favorites
    });

  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching favorites'
    });
  }
});

// @route   GET /api/favorites/check/:productId
// @desc    Check if product is in user's favorites
// @access  Private
router.get('/check/:productId', protect, async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      user: req.user.id,
      product: req.params.productId
    });

    res.json({
      success: true,
      isFavorite: !!favorite
    });

  } catch (error) {
    console.error('Error checking favorite status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking favorite status'
    });
  }
});

module.exports = router;
