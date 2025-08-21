import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import classes from './UserProfile.module.css';

const UserProfile = ({ user, onLogout }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch {}
    setIsDropdownOpen(false);
    onLogout();
    navigate('/');
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const dropdownVariants = {
    hidden: {
      opacity: 0,
      y: -10,
      scale: 0.95,
      transition: {
        duration: 0.2
      }
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <div className={classes.profile__container} ref={dropdownRef}>
      <motion.button
        className={classes.profile__button}
        onClick={toggleDropdown}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <div className={classes.profile__avatar}>
          <i className="fas fa-user"></i>
        </div>
        <span className={classes.profile__name}>
          {user?.name || 'User'}
        </span>
        <motion.i
          className={`fas fa-chevron-down ${classes.profile__arrow}`}
          animate={{ rotate: isDropdownOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        />
      </motion.button>

      <AnimatePresence>
        {isDropdownOpen && (
          <motion.div
            className={classes.dropdown__menu}
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <div className={classes.dropdown__header}>
              <div className={classes.user__info}>
                <div className={classes.user__avatar}>
                  <i className="fas fa-user"></i>
                </div>
                <div className={classes.user__details}>
                  <h4>{user?.name || 'User'}</h4>
                  <p>{user?.email || 'user@example.com'}</p>
                </div>
              </div>
            </div>

            <div className={classes.dropdown__divider}></div>

            <div className={classes.dropdown__items}>
              {user?.role === 'admin' && (
                <motion.div variants={itemVariants}>
                  <Link 
                    to="/dash" 
                    className={classes.dropdown__item}
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    <i className="fas fa-tachometer-alt"></i>
                    <span>Dashboard</span>
                  </Link>
                </motion.div>
              )}

              <motion.div variants={itemVariants}>
                <Link 
                  to="/favorites" 
                  className={classes.dropdown__item}
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <i className="fas fa-heart"></i>
                  <span>My Favorites</span>
                </Link>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Link 
                  to="/my-orders" 
                  className={classes.dropdown__item}
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <i className="fas fa-shopping-bag"></i>
                  <span>My Orders</span>
                </Link>
              </motion.div>

              <motion.div variants={itemVariants}>
                <Link 
                  to="/settings" 
                  className={classes.dropdown__item}
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <i className="fas fa-cog"></i>
                  <span>Settings</span>
                </Link>
              </motion.div>

              {/* Edit Profile removed for both admin and user as requested */}

              <div className={classes.dropdown__divider}></div>

              <motion.div variants={itemVariants}>
                <button 
                  className={`${classes.dropdown__item} ${classes.logout__item}`}
                  onClick={handleLogout}
                >
                  <i className="fas fa-sign-out-alt"></i>
                  <span>Logout</span>
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfile;
