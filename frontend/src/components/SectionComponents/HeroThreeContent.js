import React, { useContext, useState, useEffect } from "react";
import { motion } from "framer-motion";
import classes from "./HeroThreeContent.module.css";
import HeroThreeForm from "./HeroThreeForm";
import CartContext from "../store/cartcontext";
import { addToFavorites, removeFromFavorites, checkFavoriteStatus, getProductRatings, addRating, getUserRating } from "../../services/api";
import Swal from 'sweetalert2';

const HeroThreeContent = (props) => {
  // Using useContext hooks
  const cartCtx = useContext(CartContext);
  
  // State for favorites and ratings
  const [isFavorite, setIsFavorite] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);
  const [userRating, setUserRating] = useState(0);
  const [showRatingModal, setShowRatingModal] = useState(false);

  // Converting prices to two decimal places and adding DT symbol
  const price = `${props.price.toFixed(2)} DT`;

  // Check if user is logged in
  const isLoggedIn = localStorage.getItem('token');

  const isValidObjectId = (id) => /^([a-f\d]{24})$/i.test(id || '');

  useEffect(() => {
    if (isLoggedIn && props.id) {
      if (props.isFallback || !isValidObjectId(props.id)) {
        // Skip protected favorite checks for fallback/invalid IDs
        return;
      }
      checkFavoriteStatus(props.id).then(response => {
        setIsFavorite(response.isFavorite);
      }).catch(() => {});
    }

    // Fetch product ratings
    if (props.id) {
      if (props.isFallback || !isValidObjectId(props.id)) {
        // Skip ratings for fallback/invalid IDs
        setAverageRating(0);
        setTotalRatings(0);
        return;
      }
      getProductRatings(props.id).then(response => {
        setAverageRating(response.averageRating || 0);
        setTotalRatings(response.count || 0);
      }).catch(() => {});

      // Get user's rating if logged in
      if (isLoggedIn) {
        if (props.isFallback || !isValidObjectId(props.id)) {
          return;
        }
        getUserRating(props.id).then(response => {
          setUserRating(response.rating?.rating || 0);
        }).catch(() => {});
      }
    }
  }, [props.id, isLoggedIn]);

  // Adding data values to be managed to the useContext
  const onAddToCartHandler = (amount) => {
    cartCtx.addItem({
      id: props.id,
      name: props.name,
      amount: amount,
      price: props.price,
      src: props.src,
    });
  };

  // Handle favorite toggle
  const handleFavoriteToggle = async () => {
    if (!isLoggedIn) {
      Swal.fire({
        title: 'Login Required',
        text: 'Please log in to add items to favorites',
        icon: 'warning',
        confirmButtonColor: '#ff6b35'
      });
      return;
    }

    if (props.isFallback || !isValidObjectId(props.id)) {
      Swal.fire({
        title: 'Unavailable',
        text: 'Favorites are disabled for demo items',
        icon: 'info',
        timer: 1500,
        showConfirmButton: false
      });
      return;
    }

    try {
      if (isFavorite) {
        await removeFromFavorites(props.id);
        setIsFavorite(false);
        Swal.fire({
          title: 'Removed from Favorites',
          text: 'Item removed from your favorites',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        await addToFavorites(props.id);
        setIsFavorite(true);
        Swal.fire({
          title: 'Added to Favorites',
          text: 'Item added to your favorites',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
      }
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: error.message || 'Something went wrong',
        icon: 'error',
        confirmButtonColor: '#ff6b35'
      });
    }
  };

  // Handle rating submission
  const handleRatingSubmit = async (rating) => {
    if (!isLoggedIn) {
      Swal.fire({
        title: 'Login Required',
        text: 'Please log in to rate this dish',
        icon: 'warning',
        confirmButtonColor: '#ff6b35'
      });
      return;
    }

    if (props.isFallback || !isValidObjectId(props.id)) {
      Swal.fire({
        title: 'Unavailable',
        text: 'Ratings are disabled for demo items',
        icon: 'info',
        timer: 1500,
        showConfirmButton: false
      });
      return;
    }

    try {
      await addRating(props.id, rating);
      setUserRating(rating);
      
      // Refresh ratings
      const response = await getProductRatings(props.id);
      setAverageRating(response.averageRating || 0);
      setTotalRatings(response.count || 0);

      Swal.fire({
        title: 'Rating Submitted',
        text: 'Thank you for rating this dish!',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: error.message || 'Failed to submit rating',
        icon: 'error',
        confirmButtonColor: '#ff6b35'
      });
    }
  };

  // Render stars for display
  const renderStars = (rating, interactive = false, onStarClick = null) => {
    return Array.from({ length: 5 }, (_, index) => (
      <motion.i
        key={index}
        className={`fas fa-star ${index < rating ? 'active' : ''}`}
        style={{ 
          color: index < rating ? '#ff6b35' : '#ddd',
          cursor: interactive ? 'pointer' : 'default',
          fontSize: interactive ? '1.2rem' : '0.9rem',
          margin: '0 2px'
        }}
        onClick={interactive && onStarClick ? () => onStarClick(index + 1) : undefined}
        whileHover={interactive ? { scale: 1.2 } : {}}
        whileTap={interactive ? { scale: 0.9 } : {}}
      />
    ));
  };

  // Layout and structure of the Hero Three (Third section) content
  return (
    <motion.div 
      className={classes.dish_content}
      whileHover={{ y: -10 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className={classes.dish_card}>
        <motion.div 
          className={classes.dish_image_div}
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <img src={props.src} alt={props.name} />
          <div className={classes.image_overlay}>
            <motion.div 
              className={`${classes.favorite_btn} ${isFavorite ? classes.favorite_active : ''}`}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleFavoriteToggle}
            >
              <i className={`fas fa-heart ${isFavorite ? 'text-danger' : ''}`}></i>
            </motion.div>
          </div>
        </motion.div>
        
        <div className={classes.dish_info}>
          <div className={classes.dish_text_div}>
            <h3>{props.name}</h3>
            <div className={classes.rating}>
              {renderStars(Math.round(averageRating))}
              <span className={classes.rating_text}>
                ({averageRating.toFixed(1)}) {totalRatings} reviews
              </span>
            </div>
            
            {/* User Rating Section */}
            <div className={classes.user_rating}>
              <span className={classes.rating_label}>Rate this dish:</span>
              <div className={classes.interactive_rating}>
                {renderStars(userRating, true, handleRatingSubmit)}
              </div>
              {userRating > 0 && (
                <span className={classes.user_rating_text}>
                  Your rating: {userRating}/5
                </span>
              )}
            </div>
          </div>
          
          <div className={classes.dish_price_div}>
            <div className={classes.price_section}>
              <span className={classes.price}>{price}</span>
              <span className={classes.price_label}>per serving</span>
            </div>
            <HeroThreeForm onAddToCart={onAddToCartHandler} />
          </div>
        </div>
        
        <div className={classes.card_glow}></div>
      </div>
    </motion.div>
  );
};

export default HeroThreeContent;
