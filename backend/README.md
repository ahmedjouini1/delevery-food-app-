# TunisTaste Backend API

A robust Node.js backend for the TunisTaste food delivery platform with authentication, cart management, payment processing, and admin dashboard.

## 🚀 Features

- **User Authentication**: JWT-based authentication with register/login
- **Role Management**: User and admin roles with proper authorization
- **Product Management**: CRUD operations for food items with categories, ratings, and reviews
- **Cart System**: Add/remove items, quantity updates, coupon support
- **Order Management**: Complete order lifecycle from placement to delivery
- **Payment Integration**: Stripe payment processing with webhooks
- **Admin Dashboard**: Analytics, user management, and order tracking
- **Security**: Rate limiting, input validation, password hashing

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Payment**: Stripe API
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting
- **File Upload**: Multer
- **Email**: Nodemailer

## 📁 Project Structure

```
backend/
├── models/           # Database models
│   ├── User.js      # User model with authentication
│   ├── Product.js   # Product model with reviews
│   ├── Cart.js      # Shopping cart model
│   └── Order.js     # Order model with status tracking
├── routes/          # API routes
│   ├── auth.js      # Authentication routes
│   ├── users.js     # User profile routes
│   ├── products.js  # Product CRUD routes
│   ├── cart.js      # Cart management routes
│   ├── orders.js    # Order management routes
│   ├── payment.js   # Payment processing routes
│   └── admin.js     # Admin dashboard routes
├── middleware/      # Custom middleware
│   ├── auth.js      # JWT authentication middleware
│   └── errorHandler.js # Global error handling
├── seeders/         # Database seeders
│   └── sampleData.js # Sample data for testing
├── .env             # Environment variables
├── package.json     # Dependencies and scripts
└── server.js        # Main server file
```

## 🔧 Setup & Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Update the `.env` file with your configuration:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/tunistaste
   
   # JWT
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRE=7d
   
   # Stripe
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
   
   # Server
   PORT=5000
   NODE_ENV=development
   ```

3. **Seed Database** (Optional)
   ```bash
   node seeders/sampleData.js
   ```

4. **Start Server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/password` - Change password
- `POST /api/auth/logout` - Logout user

### Products
- `GET /api/products` - Get all products (with filtering)
- `GET /api/products/featured` - Get featured products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)
- `POST /api/products/:id/reviews` - Add product review

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update item quantity
- `DELETE /api/cart/remove/:productId` - Remove item
- `DELETE /api/cart/clear` - Clear cart
- `POST /api/cart/coupon` - Apply coupon
- `DELETE /api/cart/coupon` - Remove coupon

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id/cancel` - Cancel order
- `POST /api/orders/:id/rate` - Rate order
- `GET /api/orders/admin/all` - Get all orders (Admin)
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Payment
- `POST /api/payment/create-intent` - Create payment intent
- `POST /api/payment/confirm` - Confirm payment
- `POST /api/payment/webhook` - Stripe webhook
- `POST /api/payment/refund` - Process refund
- `GET /api/payment/methods` - Get payment methods

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/status` - Update user status
- `GET /api/admin/analytics/sales` - Sales analytics
- `GET /api/admin/analytics/products` - Product analytics
- `GET /api/admin/export/:type` - Export data

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/orders` - Get user's order history
- `GET /api/users/favorites` - Get user's favorite products
- `GET /api/users/stats` - Get user statistics
- `DELETE /api/users/account` - Delete user account

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## 👥 User Roles

- **User**: Can browse products, manage cart, place orders, write reviews
- **Admin**: Full access including product management, user management, analytics

## 🧪 Sample Data

After running the seeder, you can use these credentials:

- **Admin**: admin@tunistaste.com / admin123
- **User**: john@example.com / password123

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS protection
- Helmet security headers
- MongoDB injection protection

## 🚀 Deployment

1. Set `NODE_ENV=production` in environment
2. Configure production MongoDB URI
3. Set up Stripe webhook endpoints
4. Configure email service (SMTP)
5. Deploy to your preferred platform (Heroku, AWS, etc.)

## 📊 Monitoring

The API includes:
- Request logging with Morgan
- Error handling and logging
- Health check endpoint: `GET /api/health`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.
