import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { sendContactMessage } from '../../services/api';
import styles from './ContactUs.module.css';

const ContactUs = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prevent admins from using contact form
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user?.role === 'admin') {
        Swal.fire({
          icon: 'info',
          title: 'Admins cannot use Contact',
          text: 'You are logged in as admin. Contact form is for customers only.',
          confirmButtonText: 'OK',
        }).then(() => navigate('/'));
      }
    } catch {}
  }, [navigate]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'Please fill in all fields.',
        confirmButtonText: 'OK',
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      await sendContactMessage(formData);
      Swal.fire({
        icon: 'success',
        title: 'Message Sent!',
        text: 'Your message has been sent successfully.',
        confirmButtonText: 'OK',
      });
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: error.message || 'Failed to send message. Please try again.',
        confirmButtonText: 'OK',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className={styles.contactBody}>
      {/* Background Elements */}
      <div className={styles.background}>
        <div className={styles.gradient__orb1}></div>
        <div className={styles.gradient__orb2}></div>
        <div className={styles.gradient__orb3}></div>
      </div>

      {/* Back Button */}
      <motion.button
        className={styles.back__button}
        onClick={handleBack}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        ← Back to Home
      </motion.button>

      <motion.div 
        className={styles.container1}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className={styles.header} variants={itemVariants}>
          <h1 className={styles.title}>Get in Touch</h1>
          <p className={styles.subtitle}>We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
        </motion.div>

        <div className={styles.content1}>
          <motion.div className={styles.leftSide1} variants={itemVariants}>
            <div className={`${styles.details1} ${styles.address1}`}>
              <div className={styles.icon}>
                <i className="fas fa-map-marker-alt"></i>
              </div>
              <div className={styles.info}>
                <div className={styles.topic1}>Address</div>
                <div className={styles.textOne1}>City Rimel, Tebourba, Tunisia</div>
              </div>
            </div>
            <div className={`${styles.details1} ${styles.phone1}`}>
              <div className={styles.icon}>
                <i className="fas fa-phone-alt"></i>
              </div>
              <div className={styles.info}>
                <div className={styles.topic1}>Phone</div>
                <div className={styles.textOne1}>+216 55 916 475</div>
              </div>
            </div>
            <div className={`${styles.details1} ${styles.email1}`}>
              <div className={styles.icon}>
                <i className="fas fa-envelope"></i>
              </div>
              <div className={styles.info}>
                <div className={styles.topic1}>Email</div>
                <div className={styles.textOne1}>contact@tunistaste.com</div>
              </div>
            </div>
          </motion.div>
          <motion.div className={styles.rightSide1} variants={itemVariants}>
            <div className={styles.topicText1}>Send us a message</div>
            <p className={styles.description}>Whether you have questions about our delicious Tunisian cuisine, need support with your order, or want to share feedback, we're here to help!</p>
            <motion.form onSubmit={handleSend} variants={itemVariants}>
              <motion.div className={styles.inputBox1} variants={itemVariants}>
                <label htmlFor="name" className={styles.label}>Full Name</label>
                <input 
                  type="text" 
                  id="name"
                  name="name"
                  placeholder="Enter your full name" 
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className={styles.input}
                />
              </motion.div>
              <motion.div className={styles.inputBox1} variants={itemVariants}>
                <label htmlFor="email" className={styles.label}>Email Address</label>
                <input 
                  type="email" 
                  id="email"
                  name="email"
                  placeholder="Enter your email address" 
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className={styles.input}
                />
              </motion.div>
              <motion.div className={styles.inputBox1} variants={itemVariants}>
                <label htmlFor="subject" className={styles.label}>Subject</label>
                <input 
                  type="text" 
                  id="subject"
                  name="subject"
                  placeholder="Enter the subject of your message"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  className={styles.input}
                />
              </motion.div>
              <motion.div className={`${styles.inputBox1} ${styles.messageBox1}`} variants={itemVariants}>
                <label htmlFor="message" className={styles.label}>Message</label>
                <textarea 
                  id="message"
                  name="message"
                  placeholder="Tell us how we can help you..."
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  className={styles.textarea}
                ></textarea>
              </motion.div>
              <motion.div className={styles.buttonGroup} variants={itemVariants}>
                <motion.button 
                  type="submit" 
                  className={`${styles.submitButton} ${isSubmitting ? styles.submitting : ''}`}
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </motion.button>
              </motion.div>
            </motion.form>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default ContactUs;
