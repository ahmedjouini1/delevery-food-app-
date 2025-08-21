import React, { useState, useEffect } from "react";
import NavCartButton from "./NavCartButton";
import UserProfile from "./UserProfile";
import { Navbar, Nav, Button } from "react-bootstrap";
import { Link } from "react-router-dom"; // Import Link from react-router-dom
import "bootstrap/dist/css/bootstrap.min.css";
import { Link as ScrollLink } from "react-scroll"; // Import ScrollLink for scrolling behavior
import classes from "./TheNavbar.module.css";
import Logo from "../../assets/Logo/Logo.png";

const TheNav = (props) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Sync auth state from localStorage on mount and when storage changes (e.g., after login/logout in another tab)
    const syncAuth = () => {
      try {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        if (token && storedUser) {
          const parsed = JSON.parse(storedUser);
          setUser(parsed);
          setIsLoggedIn(true);
        } else {
          setUser(null);
          setIsLoggedIn(false);
        }
      } catch (e) {
        setUser(null);
        setIsLoggedIn(false);
      }
    };

    syncAuth();
    window.addEventListener('storage', syncAuth);
    return () => window.removeEventListener('storage', syncAuth);
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch {}
    setUser(null);
    setIsLoggedIn(false);
  };

  return (
    <>
      <Navbar
        expand="xl"
        className={`${classes.navbar} fixed-top`}
        data-aos="fade-down"
        data-aos-easing="ease-out"
        data-aos-duration="2000"
      >
        <Navbar.Brand className={classes.navbar_brand}>
          <ScrollLink
            to="hero"
            spy={true}
            smooth={true}
            offset={-50}
            duration={500}
          >
            <img src={Logo} alt="My logo" />
          </ScrollLink>
        </Navbar.Brand>
        <Navbar.Toggle
          aria-controls="basic-navbar-nav"
          className={classes.toggle}
        />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className={`${classes.nav__linkgroup} ms-auto`}>
            {/* Home button */}
            <div className={`${classes.nav__link} me-4`}>
              <ScrollLink
                activeClass={classes.active}
                to="hero"
                spy={true}
                smooth={true}
                offset={-50}
                duration={500}
              >
                Home
              </ScrollLink>
            </div>
            {/* Why choose us button */}
            <div className={`${classes.nav__link} me-4`}>
              <ScrollLink
                activeClass={classes.active}
                to="why"
                spy={true}
                smooth={true}
                offset={-50}
                duration={500}
              >
                Why Choose Us
              </ScrollLink>
            </div>
            {/* Our dishes button */}
            <div className={`${classes.nav__link} me-4`}>
              <ScrollLink
                activeClass={classes.active}
                to="dishes"
                spy={true}
                smooth={true}
                offset={-50}
                duration={500}
              >
                Food
              </ScrollLink>
            </div>
            {/* About us button */}
            <div className={`${classes.nav__link} me-4`}>
              <ScrollLink
                activeClass={classes.active}
                to="about"
                spy={true}
                smooth={true}
                offset={-50}
                duration={500}
              >
                About Us
              </ScrollLink>
            </div>
            {/* Testimonials button */}
            <div className={`${classes.nav__link} me-4`}>
              <ScrollLink
                activeClass={classes.active}
                to="testimonials"
                spy={true}
                smooth={true}
                offset={-50}
                duration={500}
              >
                Testimonials
              </ScrollLink>
            </div>
            {/* Contact Us button */}
            <div className={`${classes.nav__link} ${classes.contact__link} me-4`}>
              <Link to="/contact" className={classes.nav__route_link}>
                Contact Us
              </Link>
            </div>
            {/* Feedback button */}
            <div className={`${classes.nav__link} ${classes.feedback__link} me-4`}>
              <Link to="/rate" className={classes.nav__route_link}>
                Feedback
              </Link>
            </div>
            {/* Cart button */}
            <div className={`${classes.nav__link} me-4`}>
              <NavCartButton onClick={props.onShowCart} />
            </div>
            {/* Login/Profile button */}
            <div className={`${classes.nav__link} me-4`}>
              {isLoggedIn ? (
                <UserProfile user={user} onLogout={handleLogout} />
              ) : (
                <div className={classes.login__button}>
                  <Link to="/login" className={classes.login__link}>
                    <span className={classes.login__text}>Login</span>
                  </Link>
                </div>
              )}
            </div>
          </Nav>
        </Navbar.Collapse>
      </Navbar>
    </>
  );
};

export default TheNav;
