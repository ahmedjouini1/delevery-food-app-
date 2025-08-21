import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchUsers } from '../services/api'; // Use fetchUsers to check authentication

const Protected = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('token');
      console.log('Token:', token); // Log the token

      if (!token) {
        console.log('No token found, navigating to login'); // Log the navigation action
        navigate('/login');
        return;
      }

      try {
        await fetchUsers(); // Using fetchUsers to verify token (or another authentication function)
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error verifying user:', error.message); // Log the error message
        localStorage.removeItem('token');
        navigate('/login');
      } finally {
        setIsLoading(false);
      }
    };

    verifyUser();
  }, [navigate]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return isAuthenticated ? children : null;
};

export default Protected;
