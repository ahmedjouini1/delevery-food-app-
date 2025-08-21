// src/components/Login.js

import React, { useState } from 'react';
import { registerUser, loginUser, googleAuth } from '../../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
import classes from './Login.module.css';

const Login = () => {
  const [isActive, setIsActive] = useState(false); // Toggle between Login and Register
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;
  const [googleReady, setGoogleReady] = useState(false);

  const handleToggle = () => {
    setIsActive((prev) => !prev);
    setMessage('');
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e, isRegister = false) => {
    e.preventDefault();

    if (isRegister && formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    try {
      const response = isRegister
        ? await registerUser({
            name: formData.username,
            email: formData.email,
            password: formData.password,
          })
        : await loginUser({
            email: formData.email,
            password: formData.password,
          });

      setMessage(response.message);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      if (response.user && response.user.role === 'admin') {
        navigate('/dash');
      } else {
        navigate('/');
      }

      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
    } catch (error) {
      setMessage(error.message || 'An error occurred. Please try again.');
    }
  };

  // Add Boxicons link to head if not already present
  React.useEffect(() => {
    if (!document.querySelector('link[href*="boxicons"]')) {
      const link = document.createElement('link');
      link.href = 'https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
  }, []);

  // Load Google Identity Services and initialize
  React.useEffect(() => {
    const handleGoogleCredential = async (response) => {
      try {
        const { credential } = response || {};
        if (!credential) return;
        const data = await googleAuth(credential);
        setMessage(data.message || 'Login successful');
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        if (data.user && data.user.role === 'admin') {
          navigate('/dash');
        } else {
          navigate('/');
        }
      } catch (err) {
        setMessage(err.message || 'Google login failed');
      }
    };

    const ensureGsi = () => new Promise((resolve) => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        resolve();
        return;
      }
      const existing = document.getElementById('google-gsi-script');
      if (existing) {
        existing.addEventListener('load', () => resolve());
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.id = 'google-gsi-script';
      script.onload = () => resolve();
      document.body.appendChild(script);
    });

    ensureGsi().then(() => {
      if (!GOOGLE_CLIENT_ID) {
        setMessage('Google Sign-In not configured. Missing REACT_APP_GOOGLE_CLIENT_ID.');
        return;
      }
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredential,
          auto_select: false,
          use_fedcm_for_prompt: false,
        });
        setGoogleReady(true);
      } catch (e) {
        console.error('GSI init error', e);
      }
    });
  }, [GOOGLE_CLIENT_ID, navigate]);

  const onGoogleClick = () => {
    if (window.google && window.google.accounts && window.google.accounts.id && googleReady) {
      // Show One Tap or prompt account chooser
      try {
        window.google.accounts.id.prompt();
      } catch (e) {
        console.error('GSI prompt error', e);
      }
    } else {
      setMessage('Google auth is not ready yet. Please try again.');
    }
  };

  // Prevent rendering if the current path is not /login
  if (location.pathname !== '/login') {
    return null;
  }

  return (
    <div className={classes.page}>
      {/* Back Button */}
      <div style={{ position: 'absolute', top: 16, left: 16 }}>
        <button type="button" className={classes.btn} onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>
      <div className={`${classes.container} ${isActive ? classes.active : ''}`}>
      {/* Login Form */}
      <div className={classes.form_box + ' ' + classes.login}>
        <form onSubmit={(e) => handleSubmit(e, false)}>
          <h1>Login</h1>
          <div className={classes.input_box}>
            <input
              type="email"
              id="login-email"
              name="email"
              placeholder="Email"
              required
              value={formData.email}
              onChange={handleChange}
            />
            <i className="bx bxs-envelope"></i>
          </div>
          <div className={classes.input_box}>
            <input
              type="password"
              id="login-password"
              name="password"
              placeholder="Password"
              required
              value={formData.password}
              onChange={handleChange}
            />
            <i className="bx bxs-lock-alt"></i>
          </div>
          <div className={classes.forgot_link}>
            <button type="button" onClick={() => console.log('Forgot password clicked')}>Forgot Password?</button>
          </div>
          <button type="submit" className={classes.btn}>Login</button>
          <p>or login with social platforms</p>
          <div className={classes.social_icons}>
            <button type="button" onClick={onGoogleClick}><i className="bx bxl-google"></i></button>
            <button type="button" onClick={() => console.log('Facebook login')}><i className="bx bxl-facebook"></i></button>
            <button type="button" onClick={() => console.log('GitHub login')}><i className="bx bxl-github"></i></button>
            <button type="button" onClick={() => console.log('LinkedIn login')}><i className="bx bxl-linkedin"></i></button>
          </div>
        </form>
      </div>

      {/* Register Form */}
      <div className={classes.form_box + ' ' + classes.register}>
        <form onSubmit={(e) => handleSubmit(e, true)}>
          <h1>Registration</h1>
          <div className={classes.input_box}>
            <input
              type="text"
              id="register-username"
              name="username"
              placeholder="Username"
              required
              value={formData.username}
              onChange={handleChange}
            />
            <i className="bx bxs-user"></i>
          </div>
          <div className={classes.input_box}>
            <input
              type="email"
              id="register-email"
              name="email"
              placeholder="Email"
              required
              value={formData.email}
              onChange={handleChange}
            />
            <i className="bx bxs-envelope"></i>
          </div>
          <div className={classes.input_box}>
            <input
              type="password"
              id="register-password"
              name="password"
              placeholder="Password"
              required
              value={formData.password}
              onChange={handleChange}
            />
            <i className="bx bxs-lock-alt"></i>
          </div>
          <div className={classes.input_box}>
            <input
              type="password"
              id="register-confirmPassword"
              name="confirmPassword"
              placeholder="Confirm Password"
              required
              value={formData.confirmPassword}
              onChange={handleChange}
            />
            <i className="bx bxs-lock-alt"></i>
          </div>
          <button type="submit" className={classes.btn}>Register</button>
          <p>or register with social platforms</p>
          <div className={classes.social_icons}>
            <button type="button" onClick={onGoogleClick}><i className="bx bxl-google"></i></button>
            <button type="button" onClick={() => console.log('Facebook register')}><i className="bx bxl-facebook"></i></button>
            <button type="button" onClick={() => console.log('GitHub register')}><i className="bx bxl-github"></i></button>
            <button type="button" onClick={() => console.log('LinkedIn register')}><i className="bx bxl-linkedin"></i></button>
          </div>
        </form>
      </div>

      {/* Toggle Box */}
      <div className={classes.toggle_box}>
        <div className={classes.toggle_panel + ' ' + classes.toggle_left}>
          <h1>Hello, Welcome!</h1>
          <p>Don't have an account?</p>
          <button className={classes.btn + ' ' + classes.register_btn} onClick={handleToggle}>Register</button>
        </div>
        <div className={classes.toggle_panel + ' ' + classes.toggle_right}>
          <h1>Welcome Back!</h1>
          <p>Already have an account?</p>
          <button className={classes.btn + ' ' + classes.login_btn} onClick={handleToggle}>Login</button>
        </div>
      </div>

      {message && (
        <div className={`${classes.message} ${message.includes('error') || message.includes('not match') ? classes.error : classes.success}`}>
          {message}
        </div>
      )}
      </div>
    </div>
  );
};

export default Login;
