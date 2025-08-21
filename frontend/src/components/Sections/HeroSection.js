import React from "react";
import { motion } from "framer-motion";
import TheButton from "../Ui/TheButton";
import classes from "./HeroSection.module.css";
import { Row, Col, Container } from "react-bootstrap";
import { Link } from "react-scroll";
import "bootstrap/dist/css/bootstrap.min.css";
import FoodImage from "../../assets/image/FoodImage.webp";

const HeroSection = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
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

  const imageVariants = {
    hidden: { scale: 0.8, opacity: 0, rotate: -5 },
    visible: {
      scale: 1,
      opacity: 1,
      rotate: 0,
      transition: {
        type: "spring",
        stiffness: 80,
        damping: 15,
        delay: 0.5
      }
    }
  };

  const statsVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.8
      }
    }
  };

  return (
    <section id="hero" className={classes.hero__section}>
      <div className={classes.hero__background}>
        <div className={classes.gradient__orb1}></div>
        <div className={classes.gradient__orb2}></div>
        <div className={classes.gradient__orb3}></div>
      </div>
      
      <Container className={classes.hero__container}>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <Row className={`${classes.row} mx-auto`}>
            <Col lg={6} className="p-0">
              <motion.div 
                className={classes.text__div}
                variants={itemVariants}
              >
                <motion.h1
                  className={classes.hero__title}
                  variants={itemVariants}
                >
                  Enjoy <span className={classes.orange__text}>home made meals</span> far away from home
                </motion.h1>
                
                <motion.p
                  className={classes.hero__subtitle}
                  variants={itemVariants}
                >
                  Helping you enjoy comfortable and healthy food anywhere and
                  anytime on the go
                </motion.p>

                <motion.div variants={itemVariants}>
                  <Link
                    className={classes.order_button}
                    to="dishes"
                    spy={true}
                    smooth={true}
                    offset={-50}
                    duration={500}
                  >
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={classes.button__wrapper}
                    >
                      <TheButton>
                        <span>Order Now</span>
                        <motion.i 
                          className="fas fa-arrow-right"
                          initial={{ x: 0 }}
                          whileHover={{ x: 5 }}
                          transition={{ type: "spring", stiffness: 400 }}
                        ></motion.i>
                      </TheButton>
                    </motion.div>
                  </Link>
                </motion.div>
              </motion.div>
            </Col>
            
            <Col lg={6} className="p-0">
              <motion.div 
                className={`ms-auto ${classes.image__container}`}
                variants={imageVariants}
              >
                <motion.img
                  className={classes.food__image}
                  src={FoodImage}
                  alt="Delicious Food"
                  whileHover={{ 
                    scale: 1.05,
                    rotate: 2,
                    transition: { type: "spring", stiffness: 300 }
                  }}
                />
                <div className={classes.image__glow}></div>
              </motion.div>
            </Col>
          </Row>
          
          <motion.div
            variants={statsVariants}
            initial="hidden"
            animate="visible"
          >
            <Row>
              <div className={classes.number__properties}>
                {[
                  { number: "500+", text: "Food partners" },
                  { number: "1k+", text: "orders delivered" },
                  { number: "12k+", text: "Clients" }
                ].map((stat, index) => (
                  <motion.div
                    key={index}
                    className={classes.stat__item}
                    variants={itemVariants}
                    whileHover={{ 
                      scale: 1.1,
                      transition: { type: "spring", stiffness: 400 }
                    }}
                  >
                    <motion.p 
                      className={classes.number__properties__digit}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 200, 
                        delay: 1 + index * 0.2 
                      }}
                    >
                      {stat.number}
                    </motion.p>
                    <p className={classes.number__properties__text}>
                      {stat.text}
                    </p>
                  </motion.div>
                ))}
              </div>
            </Row>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
};

export default HeroSection;
