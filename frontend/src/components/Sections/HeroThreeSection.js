import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Row, Col, Container } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import classes from "./HeroThreeSection.module.css";
import { getProducts } from "../../services/api";
import HeroThreeContent from "../SectionComponents/HeroThreeContent";

// No hardcoded fallback: we only render real products from the backend

const HeroThreeSection = () => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDishes = async () => {
      try {
        const response = await getProducts();
        if (response.products && response.products.length > 0) {
          // Transform API products to match component structure; do not limit count
          const transformedDishes = response.products.map((product, index) => ({
            id: product._id,
            name: product.name,
            price: product.price,
            src: product.image.startsWith('http') ? product.image : `http://localhost:5000${product.image}`,
            category: product.category,
            description: product.description
          }));
          setDishes(transformedDishes);
        } else {
          setDishes([]);
        }
      } catch (error) {
        console.log('Failed to load products');
        setDishes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDishes();
  }, []);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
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

  const dishList = dishes.map((dish, index) => (
    <Col lg={4} md={6} sm={12} key={dish.id} className={classes.dish_col}>
      <motion.div
        variants={itemVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ delay: index * 0.1 }}
      >
        <HeroThreeContent
          id={dish.id}
          name={dish.name}
          src={dish.src}
          price={dish.price}
        />
      </motion.div>
    </Col>
  ));

  return (
    <section id="dishes" className={classes.dishes_section}>
      <div className={classes.section_background}>
        <div className={classes.bg_pattern}></div>
      </div>
      
      <Container className={classes.dishes_container}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
        >
          <Row className={`${classes.row} mx-auto`}>
            <Col xs={12}>
              <motion.div 
                className={classes.header_div}
                variants={itemVariants}
              >
                <motion.h2 
                  className={classes.section_title}
                  variants={itemVariants}
                >
                  Our <span className="text-gradient">Daily Dishes</span>
                </motion.h2>
                <motion.p 
                  className={classes.section_subtitle}
                  variants={itemVariants}
                >
                  Check out recommended dishes of your choice
                </motion.p>
                <motion.div 
                  className={classes.title_decoration}
                  variants={itemVariants}
                ></motion.div>
              </motion.div>
            </Col>
          </Row>

          <motion.div variants={containerVariants}>
            {loading ? (
              <Row className={classes.dishes_grid}>
                <Col xs={12} className="text-center">
                  <motion.div variants={itemVariants}>
                    <p>Loading delicious dishes...</p>
                  </motion.div>
                </Col>
              </Row>
            ) : dishes.length === 0 ? (
              <Row className={classes.dishes_grid}>
                <Col xs={12} className="text-center">
                  <motion.div variants={itemVariants}>
                    <p>No dishes available yet. Please add products from the admin dashboard.</p>
                  </motion.div>
                </Col>
              </Row>
            ) : (
              <Row className={classes.dishes_grid}>
                {dishList}
              </Row>
            )}
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
};

export default HeroThreeSection;
