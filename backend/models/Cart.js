const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    default: 1
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  specialInstructions: {
    type: String,
    maxlength: [200, 'Special instructions cannot exceed 200 characters']
  }
}, {
  timestamps: true
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  totalAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  totalItems: {
    type: Number,
    default: 0,
    min: 0
  },
  deliveryFee: {
    type: Number,
    default: 3.00,
    min: 0
  },
  taxAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  couponCode: {
    type: String,
    uppercase: true
  },
  finalAmount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Index for better performance
cartSchema.index({ user: 1 });

// Calculate cart totals
cartSchema.methods.calculateTotals = function() {
  // Calculate subtotal and total items
  this.totalAmount = this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  this.totalItems = this.items.reduce((total, item) => total + item.quantity, 0);
  
  // Calculate tax (18% VAT in Tunisia)
  this.taxAmount = Math.round((this.totalAmount * 0.18) * 100) / 100;
  
  // Calculate final amount
  this.finalAmount = this.totalAmount + this.deliveryFee + this.taxAmount - this.discountAmount;
  this.finalAmount = Math.round(this.finalAmount * 100) / 100;
  
  return this.save();
};

// Add item to cart
cartSchema.methods.addItem = function(productId, quantity, price, specialInstructions = '') {
  const existingItemIndex = this.items.findIndex(item => 
    item.product.toString() === productId.toString()
  );
  
  if (existingItemIndex > -1) {
    // Update existing item
    this.items[existingItemIndex].quantity += quantity;
    if (specialInstructions) {
      this.items[existingItemIndex].specialInstructions = specialInstructions;
    }
  } else {
    // Add new item
    this.items.push({
      product: productId,
      quantity,
      price,
      specialInstructions
    });
  }
  
  return this.calculateTotals();
};

// Remove item from cart
cartSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(item => 
    item.product.toString() !== productId.toString()
  );
  
  return this.calculateTotals();
};

// Update item quantity
cartSchema.methods.updateItemQuantity = function(productId, quantity) {
  const itemIndex = this.items.findIndex(item => 
    item.product.toString() === productId.toString()
  );
  
  if (itemIndex > -1) {
    if (quantity <= 0) {
      this.items.splice(itemIndex, 1);
    } else {
      this.items[itemIndex].quantity = quantity;
    }
  }
  
  return this.calculateTotals();
};

// Clear cart
cartSchema.methods.clearCart = function() {
  this.items = [];
  this.totalAmount = 0;
  this.totalItems = 0;
  this.taxAmount = 0;
  this.discountAmount = 0;
  this.couponCode = undefined;
  this.finalAmount = this.deliveryFee;
  
  return this.save();
};

// Apply coupon
cartSchema.methods.applyCoupon = function(couponCode, discountPercentage) {
  this.couponCode = couponCode;
  this.discountAmount = Math.round((this.totalAmount * discountPercentage / 100) * 100) / 100;
  
  return this.calculateTotals();
};

// Remove coupon
cartSchema.methods.removeCoupon = function() {
  this.couponCode = undefined;
  this.discountAmount = 0;
  
  return this.calculateTotals();
};

module.exports = mongoose.model('Cart', cartSchema);
