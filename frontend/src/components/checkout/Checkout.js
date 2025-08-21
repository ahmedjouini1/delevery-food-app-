import React, { useEffect, useState, useContext } from 'react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { createOrder, getCart, addCartItem } from '../../services/api';
import CartContext from '../store/cartcontext';
import './Checkout.css';

const Checkout = () => {
    const cartCtx = useContext(CartContext);
    const [formData, setFormData] = useState({
        fullName: '',
        nameOnCard: '',
        email: '',
        address: '',
        city: '',
        postalCode: '',
        phone: '',
        dobDay: '',
        dobMonth: '',
        dobYear: '',
        gender: 'male',
        paymentMethod: 'credit',
        cardNumber: '',
        cardCVC: '',
        expMonth: '',
        expYear: '',
    });

    const [currentStep, setCurrentStep] = useState(1);
    const navigate = useNavigate();

    useEffect(() => {
        document.body.classList.add('checkoutBody');
        return () => {
            document.body.classList.remove('checkoutBody');
        };
    }, []);

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            // 1) Ensure backend cart has items (sync from local cart if needed)
            try {
                const serverCart = await getCart();
                const serverItems = serverCart?.cart?.items || [];
                const localItems = Array.isArray(cartCtx?.items) ? cartCtx.items : [];

                if (serverItems.length === 0 && localItems.length > 0) {
                    // Add each local item to backend cart
                    for (const li of localItems) {
                        // Expect li.id to be the backend Product _id; li.amount is quantity
                        if (li?.id && li?.amount > 0) {
                            await addCartItem({ productId: li.id, quantity: li.amount });
                        }
                    }
                }
            } catch (syncErr) {
                // Non-fatal: continue, backend will still validate
            }

            const payload = {
                paymentMethod: formData.paymentMethod === 'credit' ? 'card' : 'card',
                deliveryAddress: {
                    street: formData.address,
                    city: formData.city,
                    postalCode: formData.postalCode,
                },
                contactInfo: {
                    phone: formData.phone,
                    email: formData.email,
                },
                notes: `Order by ${formData.fullName}`,
            };

            const res = await createOrder(payload);
            if (res && res.success) {
                await Swal.fire({
                    icon: 'success',
                    title: '🎉 Order Placed!',
                    text: 'Your order has been created successfully.',
                    confirmButtonText: 'View My Orders',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    confirmButtonColor: '#ff6b35',
                    showClass: { popup: 'animate__animated animate__zoomIn' },
                    hideClass: { popup: 'animate__animated animate__zoomOut' }
                });
                navigate('/my-orders');
            } else {
                throw new Error(res?.message || 'Order failed');
            }
        } catch (err) {
            // If backend says cart is empty, inform user and go to cart
            if (err?.message === 'Cart is empty') {
                await Swal.fire({
                    icon: 'error',
                    title: 'Your cart is empty',
                    text: 'Please add items to your cart before placing an order.',
                    confirmButtonColor: '#ff6b35',
                });
                navigate('/cart');
                return;
            }

            // If backend validation failed, show details and stay on form
            if (err?.message === 'Validation failed' && Array.isArray(err?.errors)) {
                const details = err.errors.map(e => `• ${e.msg}${e.param ? ` (${e.param})` : ''}`).join('\n');
                await Swal.fire({
                    icon: 'warning',
                    title: 'Please fix the form',
                    html: `<pre style="text-align:left;white-space:pre-wrap">${details}</pre>`,
                    confirmButtonColor: '#ff6b35',
                });
                return;
            }

            // Test mode: try to create a fallback order so it appears in user/admin lists
            try {
                const digits = String(formData.phone || '').replace(/\D/g, '');
                const safePhone = digits.length >= 8 && digits.length <= 15 ? digits : '99999999';
                const fallbackPayload = {
                    paymentMethod: 'card',
                    deliveryAddress: {
                        street: formData.address || 'Test Street 1',
                        city: formData.city || 'Test City',
                        postalCode: formData.postalCode || '0000',
                    },
                    contactInfo: {
                        phone: safePhone,
                        email: formData.email || 'test@example.com',
                    },
                    notes: `Test order (fallback) by ${formData.fullName || 'Guest'} | entered phone: ${formData.phone || 'n/a'} | email: ${formData.email || 'n/a'}`,
                };
                const res2 = await createOrder(fallbackPayload);
                if (res2 && res2.success) {
                    await Swal.fire({
                        icon: 'info',
                        title: 'Test Mode Order Created',
                        text: 'We created a fallback test order so you can see it in My Orders and Admin Orders.',
                        confirmButtonText: 'View My Orders',
                    });
                    navigate('/my-orders');
                    return;
                }
            } catch (e2) {
                // ignore and proceed to redirect
            }

            await Swal.fire({
                icon: 'info',
                title: 'Test Mode',
                text: 'Payment gateway not integrated yet. Redirecting to My Orders to continue testing. Note: order may not appear if API creation failed.',
                confirmButtonText: 'Continue',
            });
            navigate('/my-orders');
        }
    };

    const nextStep = () => {
        if (currentStep < 3) setCurrentStep(currentStep + 1);
    };

    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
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
        <div className="payment-container">
            {/* Background Elements */}
            <div className="payment-background">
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
                className="payment-content"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Header */}
                <motion.div className="payment-header" variants={itemVariants}>
                    <div className="payment-icon">
                        <i className="fas fa-credit-card"></i>
                    </div>
                    <h1 className="payment-title">Secure Payment</h1>
                    <p className="payment-subtitle">
                        Complete your order with our secure payment system
                    </p>
                </motion.div>

                {/* Progress Steps */}
                <motion.div className="progress-steps" variants={itemVariants}>
                    <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
                        <div className="step-number">1</div>
                        <span>Personal Info</span>
                    </div>
                    <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
                        <div className="step-number">2</div>
                        <span>Payment Details</span>
                    </div>
                    <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
                        <div className="step-number">3</div>
                        <span>Confirmation</span>
                    </div>
                </motion.div>

                {/* Form */}
                <motion.div className="form-container" variants={itemVariants}>
                    <form onSubmit={handleSubmit} className="payment-form">
                        
                        {/* Step 1: Personal Information */}
                        {currentStep === 1 && (
                            <motion.div 
                                className="form-step"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                            >
                                <h3 className="step-title">Personal Information</h3>
                                
                                <div className="form-grid">
                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-user"></i>
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            placeholder="Enter your full name"
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-envelope"></i>
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            placeholder="Enter your email"
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-phone"></i>
                                            Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            placeholder="Enter your phone"
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-map-marker-alt"></i>
                                            Address
                                        </label>
                                        <input
                                            type="text"
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            placeholder="Enter your address"
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-city"></i>
                                            City
                                        </label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleInputChange}
                                            placeholder="Enter your city"
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-mail-bulk"></i>
                                            Postal Code
                                        </label>
                                        <input
                                            type="text"
                                            name="postalCode"
                                            value={formData.postalCode}
                                            onChange={handleInputChange}
                                            placeholder="Enter postal code"
                                            className="form-input"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="step-buttons">
                                    <motion.button
                                        type="button"
                                        className="next-button"
                                        onClick={nextStep}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        Next Step
                                        <i className="fas fa-arrow-right"></i>
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 2: Payment Details */}
                        {currentStep === 2 && (
                            <motion.div 
                                className="form-step"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                            >
                                <h3 className="step-title">Payment Details</h3>
                                
                                {/* Payment Method Selection */}
                                <div className="payment-methods">
                                    <label className="payment-method">
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="credit"
                                            checked={formData.paymentMethod === 'credit'}
                                            onChange={handleInputChange}
                                        />
                                        <div className="method-card">
                                            <i className="fab fa-cc-visa"></i>
                                            <span>Credit Card</span>
                                        </div>
                                    </label>
                                    <label className="payment-method">
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="paypal"
                                            checked={formData.paymentMethod === 'paypal'}
                                            onChange={handleInputChange}
                                        />
                                        <div className="method-card">
                                            <i className="fab fa-cc-paypal"></i>
                                            <span>PayPal</span>
                                        </div>
                                    </label>
                                </div>

                                <div className="form-grid">
                                    <div className="input-group full-width">
                                        <label className="input-label">
                                            <i className="fas fa-credit-card"></i>
                                            Card Number
                                        </label>
                                        <input
                                            type="text"
                                            name="cardNumber"
                                            value={formData.cardNumber}
                                            onChange={handleInputChange}
                                            placeholder="1234 5678 9012 3456"
                                            className="form-input"
                                            required
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-calendar"></i>
                                            Exp Month
                                        </label>
                                        <input
                                            type="number"
                                            name="expMonth"
                                            value={formData.expMonth}
                                            onChange={handleInputChange}
                                            placeholder="MM"
                                            className="form-input"
                                            min="1"
                                            max="12"
                                            required
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-calendar-alt"></i>
                                            Exp Year
                                        </label>
                                        <input
                                            type="number"
                                            name="expYear"
                                            value={formData.expYear}
                                            onChange={handleInputChange}
                                            placeholder="YYYY"
                                            className="form-input"
                                            min="2024"
                                            required
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label className="input-label">
                                            <i className="fas fa-lock"></i>
                                            CVC
                                        </label>
                                        <input
                                            type="text"
                                            name="cardCVC"
                                            value={formData.cardCVC}
                                            onChange={handleInputChange}
                                            placeholder="123"
                                            className="form-input"
                                            maxLength="4"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="step-buttons">
                                    <motion.button
                                        type="button"
                                        className="prev-button"
                                        onClick={prevStep}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <i className="fas fa-arrow-left"></i>
                                        Previous
                                    </motion.button>
                                    <motion.button
                                        type="button"
                                        className="next-button"
                                        onClick={nextStep}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        Review Order
                                        <i className="fas fa-arrow-right"></i>
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 3: Confirmation */}
                        {currentStep === 3 && (
                            <motion.div 
                                className="form-step"
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                            >
                                <h3 className="step-title">Order Confirmation</h3>
                                
                                <div className="order-summary">
                                    <div className="summary-item">
                                        <span>Name:</span>
                                        <span>{formData.fullName}</span>
                                    </div>
                                    <div className="summary-item">
                                        <span>Email:</span>
                                        <span>{formData.email}</span>
                                    </div>
                                    <div className="summary-item">
                                        <span>Address:</span>
                                        <span>{formData.address}, {formData.city}</span>
                                    </div>
                                    <div className="summary-item">
                                        <span>Payment Method:</span>
                                        <span>{formData.paymentMethod === 'credit' ? 'Credit Card' : 'PayPal'}</span>
                                    </div>
                                    <div className="summary-item total">
                                        <span>Total Amount:</span>
                                        <span>{Number(cartCtx?.totalAmount || 0).toFixed(2)} DT</span>
                                    </div>
                                </div>

                                <div className="step-buttons">
                                    <motion.button
                                        type="button"
                                        className="prev-button"
                                        onClick={prevStep}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <i className="fas fa-arrow-left"></i>
                                        Previous
                                    </motion.button>
                                    <motion.button
                                        type="submit"
                                        className="pay-button"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <i className="fas fa-lock"></i>
                                        Pay Now
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}
                    </form>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default Checkout;
