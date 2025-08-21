import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Container, Row, Col } from 'react-bootstrap';
import { getFavorites, removeFromFavorites } from '../../services/api';
import HeroThreeContent from '../SectionComponents/HeroThreeContent';
import Swal from 'sweetalert2';
import './Favorites.css';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Redirect unauthenticated users to login instead of calling protected endpoint
      navigate('/login');
      return;
    }
    fetchFavorites();
  }, [navigate]);

  const fetchFavorites = async () => {
    try {
      const response = await getFavorites();
      setFavorites(response.favorites || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromFavorites = async (productId) => {
    try {
      await removeFromFavorites(productId);
      setFavorites(favorites.filter(fav => fav.product._id !== productId));
      
      Swal.fire({
        title: 'Removed from Favorites',
        text: 'Item removed from your favorites',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'Failed to remove from favorites',
        icon: 'error',
        confirmButtonColor: '#ff6b35'
      });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12
      }
    }
  };

  if (loading) {
    return (
      <div className="favorites-loading">
        <Container>
          <Row>
            <Col xs={12} className="text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2>Loading your favorites...</h2>
              </motion.div>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }

  return (
    <section className="favorites-section">
      <div className="favorites-background">
        <div className="bg-pattern"></div>
      </div>
      
      <Container className="favorites-container">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <Row>
            <Col xs={12}>
              <motion.div 
                className="favorites-header"
                variants={itemVariants}
              >
                <h1 className="favorites-title">
                  <i className="fas fa-heart text-danger"></i>
                  My Favorites
                </h1>
                <p className="favorites-subtitle">
                  Your favorite dishes are saved here
                </p>
                <div className="title-decoration"></div>
              </motion.div>
            </Col>
          </Row>

          {favorites.length === 0 ? (
            <motion.div 
              className="empty-favorites"
              variants={itemVariants}
            >
              <Row>
                <Col xs={12} className="text-center">
                  <div className="empty-icon">
                    <i className="fas fa-heart-broken"></i>
                  </div>
                  <h3>No favorites yet</h3>
                  <p>Start adding dishes to your favorites by clicking the heart icon!</p>
                  <motion.a 
                    href="/#dishes"
                    className="browse-dishes-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Browse Dishes
                  </motion.a>
                </Col>
              </Row>
            </motion.div>
          ) : (
            <motion.div variants={containerVariants}>
              <Row className="favorites-grid">
                <AnimatePresence>
                  {favorites.map((favorite, index) => (
                    <Col lg={4} md={6} sm={12} key={favorite.product._id}>
                      <motion.div
                        variants={itemVariants}
                        initial="hidden"
                        animate="visible"
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ delay: index * 0.1 }}
                        layout
                      >
                        <div className="favorite-item">
                          <HeroThreeContent
                            id={favorite.product._id}
                            name={favorite.product.name}
                            src={favorite.product.image.startsWith('http') ? favorite.product.image : `http://localhost:5000${favorite.product.image}`}
                            price={favorite.product.price}
                            category={favorite.product.category}
                            description={favorite.product.description}
                          />
                          <motion.button
                            className="remove-favorite-btn"
                            onClick={() => handleRemoveFromFavorites(favorite.product._id)}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <i className="fas fa-times"></i>
                          </motion.button>
                        </div>
                      </motion.div>
                    </Col>
                  ))}
                </AnimatePresence>
              </Row>
            </motion.div>
          )}
        </motion.div>
      </Container>
    </section>
  );
};

export default Favorites;
