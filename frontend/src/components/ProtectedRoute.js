import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  
  // Check if user is authenticated
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Check if admin access is required
  if (requireAdmin) {
    try {
      const user = JSON.parse(userStr);
      if (!user || user.role !== 'admin') {
        return <Navigate to="/" replace />;
      }
    } catch (error) {
      // If user data is corrupted, redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
