const express = require('express');
const { body, validationResult } = require('express-validator');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Create payment intent
// @route   POST /api/payment/create-intent
// @access  Private
router.post('/create-intent', protect, async (req, res) => {
  try {
    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    // Verify all products are still available and prices are correct
    for (const item of cart.items) {
      if (!item.product.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `Product ${item.product.name} is no longer available`
        });
      }
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(cart.finalAmount * 100), // Convert to cents
      currency: 'usd', // Change to 'tnd' for Tunisian Dinar if supported
      metadata: {
        userId: req.user.id,
        cartId: cart._id.toString(),
        orderType: 'food_delivery'
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      amount: cart.finalAmount,
      paymentIntentId: paymentIntent.id
    });

  } catch (error) {
    console.error('Payment intent creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent'
    });
  }
});

// @desc    Confirm payment and create order
// @route   POST /api/payment/confirm
// @access  Private
router.post('/confirm', protect, [
  body('paymentIntentId').notEmpty().withMessage('Payment intent ID is required'),
  body('deliveryAddress.street').notEmpty().withMessage('Street address is required'),
  body('deliveryAddress.city').notEmpty().withMessage('City is required'),
  body('deliveryAddress.postalCode').notEmpty().withMessage('Postal code is required'),
  body('contactInfo.phone').matches(/^[0-9]{8,15}$/).withMessage('Valid phone number is required'),
  body('contactInfo.email').isEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { paymentIntentId, deliveryAddress, contactInfo, notes } = req.body;

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Payment not completed'
      });
    }

    // Verify payment belongs to this user
    if (paymentIntent.metadata.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    // Create order items
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.price,
      specialInstructions: item.specialInstructions
    }));

    // Create order
    const order = new Order({
      user: req.user.id,
      items: orderItems,
      paymentMethod: 'card',
      paymentStatus: 'paid',
      paymentIntentId: paymentIntentId,
      deliveryAddress,
      contactInfo,
      pricing: {
        subtotal: cart.totalAmount,
        deliveryFee: cart.deliveryFee,
        taxAmount: cart.taxAmount,
        discountAmount: cart.discountAmount,
        total: cart.finalAmount
      },
      couponCode: cart.couponCode,
      notes
    });

    // Calculate estimated delivery time
    order.calculateEstimatedDelivery();

    // Add initial status to history
    order.statusHistory.push({
      status: 'confirmed',
      note: 'Payment confirmed, order placed successfully'
    });

    order.status = 'confirmed';
    await order.save();

    // Clear cart after successful order
    await cart.clearCart();

    res.status(201).json({
      success: true,
      message: 'Payment confirmed and order created successfully',
      order
    });

  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment'
    });
  }
});

// @desc    Handle Stripe webhook
// @route   POST /api/payment/webhook
// @access  Public (Stripe webhook)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('Payment succeeded:', paymentIntent.id);
      
      // Update order payment status if exists
      try {
        await Order.findOneAndUpdate(
          { paymentIntentId: paymentIntent.id },
          { paymentStatus: 'paid' }
        );
      } catch (error) {
        console.error('Error updating order payment status:', error);
      }
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('Payment failed:', failedPayment.id);
      
      // Update order payment status if exists
      try {
        await Order.findOneAndUpdate(
          { paymentIntentId: failedPayment.id },
          { paymentStatus: 'failed' }
        );
      } catch (error) {
        console.error('Error updating failed payment status:', error);
      }
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

// @desc    Refund payment
// @route   POST /api/payment/refund
// @access  Private (Admin)
router.post('/refund', protect, [
  body('orderId').isMongoId().withMessage('Valid order ID is required'),
  body('amount').optional().isNumeric().withMessage('Amount must be a number'),
  body('reason').optional().isLength({ max: 200 }).withMessage('Reason cannot exceed 200 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { orderId, amount, reason } = req.body;

    // Find order
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if user owns order or is admin
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to refund this order'
      });
    }

    if (!order.paymentIntentId) {
      return res.status(400).json({
        success: false,
        message: 'No payment found for this order'
      });
    }

    // Create refund
    const refund = await stripe.refunds.create({
      payment_intent: order.paymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined, // Full refund if no amount specified
      reason: 'requested_by_customer',
      metadata: {
        orderId: orderId,
        reason: reason || 'Customer requested refund'
      }
    });

    // Update order status
    order.paymentStatus = 'refunded';
    if (order.status !== 'cancelled') {
      await order.updateStatus('cancelled', `Refunded: ${reason || 'Customer requested refund'}`);
    }

    res.status(200).json({
      success: true,
      message: 'Refund processed successfully',
      refund: {
        id: refund.id,
        amount: refund.amount / 100,
        status: refund.status
      }
    });

  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process refund'
    });
  }
});

// @desc    Get payment methods for user
// @route   GET /api/payment/methods
// @access  Private
router.get('/methods', protect, async (req, res) => {
  try {
    // In a real app, you might store customer payment methods
    // For now, return available payment methods
    const paymentMethods = [
      {
        id: 'card',
        name: 'Credit/Debit Card',
        description: 'Pay securely with your card',
        icon: 'credit-card',
        enabled: true
      },
      {
        id: 'cash',
        name: 'Cash on Delivery',
        description: 'Pay when your order arrives',
        icon: 'money-bill',
        enabled: true
      },
      {
        id: 'mobile-payment',
        name: 'Mobile Payment',
        description: 'Pay with mobile wallet',
        icon: 'mobile-alt',
        enabled: false // Disabled for now
      }
    ];

    res.status(200).json({
      success: true,
      paymentMethods
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
