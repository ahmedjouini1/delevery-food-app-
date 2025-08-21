
# delevery-food-app-
=======
# Food Delivery MERN Stack Application

A full-stack food delivery application built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## Features

### Frontend (React.js)
- 🍽️ **Landing Page**: Beautiful food delivery website with multiple sections
- 🛒 **Shopping Cart**: Context-based cart management with add/remove functionality
- 🔐 **User Authentication**: Login/Register system with JWT tokens
- 📊 **Admin Dashboard**: Complete admin panel with analytics, user management, and more
- 📱 **Responsive Design**: Bootstrap-based responsive UI
- ✨ **Animations**: AOS (Animate On Scroll) for smooth animations

### Backend (Node.js/Express)
- 🔒 **RESTful API**: User authentication and management endpoints
- 🗄️ **MongoDB Database**: NoSQL database with Mongoose ODM
- 🔐 **Security**: JWT authentication, bcrypt password hashing
- 🌐 **CORS**: Configured for frontend communication

### Key Features
1. **Landing Page Sections**:
   - Hero section with call-to-action
   - "Why choose us" features
   - Daily dishes menu with cart functionality
   - Contact, rating, and other sections

2. **Shopping Cart**:
   - Add/remove items
   - Quantity management
   - Total price calculation
   - Checkout process

3. **Admin Dashboard**:
   - User management (CRUD operations)
   - Analytics with charts
   - Product management
   - Delivery persons management
   - Contact viewer
   - Settings

4. **Authentication**:
   - User registration with profile data
   - Login system
   - JWT token management
   - Protected routes

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd "projet food delivery - Copie"
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Environment Setup

#### Backend (.env file)
Create a `.env` file in the `backend` directory:
```env
MONGODB_URI=mongodb://localhost:27017/food_delivery_db
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

**Note**: 
- For local MongoDB: Use `mongodb://localhost:27017/food_delivery_db`
- For MongoDB Atlas: Use your connection string from Atlas dashboard

### 5. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
```

### 6. Run the Application

#### Start Backend Server
```bash
cd backend
npm run dev
```
The backend will run on `http://localhost:5000`

#### Start Frontend Development Server
```bash
cd frontend
npm start
```
The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Users (Protected Routes)
- `GET /api/users` - Get all users
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product (Protected)

### Orders (Protected Routes)
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create order

### Contact
- `GET /api/contact` - Get contact messages (Protected)
- `POST /api/contact` - Send contact message

## Database Schema

### User Schema
```javascript
{
  username: String,
  email: String (unique),
  password: String (hashed),
  postal_code: String,
  location: String,
  phone_number: String,
  role: String (enum: ['user', 'admin']),
  timestamps: true
}
```

### Product Schema
```javascript
{
  name: String,
  description: String,
  price: Number,
  image: String,
  category: String,
  available: Boolean,
  timestamps: true
}
```

### Order Schema
```javascript
{
  user: ObjectId (ref: 'User'),
  items: [{
    product: ObjectId (ref: 'Product'),
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: String (enum: ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']),
  deliveryAddress: {
    location: String,
    postal_code: String
  },
  paymentStatus: String (enum: ['pending', 'paid', 'failed']),
  timestamps: true
}
```

### Contact Schema
```javascript
{
  name: String,
  email: String,
  message: String,
  status: String (enum: ['unread', 'read', 'replied']),
  timestamps: true
}
```

## Project Structure

```
projet food delivery - Copie/
├── backend/
│   ├── server.js          # Main server file
│   ├── package.json       # Backend dependencies
│   └── .env              # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   ├── assets/        # Images and icons
│   │   └── App.js         # Main App component
│   └── package.json       # Frontend dependencies
└── README.md
```

## Available Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

### Frontend
- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests

## Technologies Used

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **Bootstrap** - CSS framework
- **Chart.js** - Data visualization
- **SweetAlert2** - Beautiful alerts
- **AOS** - Scroll animations
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **CORS** - Cross-origin resource sharing

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

If you encounter any issues or have questions, please open an issue in the repository. 

