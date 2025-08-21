import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { getLatestFeedbacks } from "../../services/api";
import classes from "./HeroSixSection.module.css";

const HeroSixSection = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Default testimonials as fallback
  const defaultTestimonials = [
    {
      name: "Ahmed Jouini",
      location: "Manouba",
      message: "TunisTaste delivers high-quality, fresh food every time. The delivery is fast, and the dishes are absolutely delicious. Highly recommended!",
      rating: 5
    },
    {
      name: "Mariem Boukarie", 
      location: "Ariana",
      message: "Amazing service! The delivery is always on time, and the food is fresh and delicious. TunisTaste brings the authentic taste of Tunisia right to my doorstep. I'll definitely keep ordering!",
      rating: 5
    },
    {
      name: "Mohamed Amine",
      location: "Nabeul", 
      message: "TunisTaste is my go-to for fresh, high-quality meals. The delivery is incredibly fast, and the food is always delicious. A perfect blend of convenience and quality!",
      rating: 5
    }
  ];

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await getLatestFeedbacks(3);
        if (response.feedbacks && response.feedbacks.length > 0) {
          setFeedbacks(response.feedbacks);
        } else {
          setFeedbacks(defaultTestimonials);
        }
      } catch (error) {
        console.log('Using default testimonials');
        setFeedbacks(defaultTestimonials);
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbacks();
  }, []);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span key={index} style={{ color: index < rating ? '#ff6b35' : '#ddd' }}>
        ★
      </span>
    ));
  };

  //Rendering the Testimonial Section
  return (
    <section id="testimonials">
      <Container>
        <Row
          className={`${classes.row} mx-auto`}
          data-aos="fade-up"
          data-aos-easing="ease-out"
          data-aos-duration="700"
        >
          <Col xs={12}>
            <div className={classes.header_div}>
              <h2>Testimonials</h2>
              <p>This is what our clients are saying</p>
            </div>
          </Col>
        </Row>

        {loading ? (
          <Row className={classes.row_content}>
            <Col xs={12} className="text-center">
              <p>Loading testimonials...</p>
            </Col>
          </Row>
        ) : (
          <Row className={classes.row_content}>
            {feedbacks.map((feedback, index) => (
              <Col
                key={index}
                lg={4}
                data-aos="fade-up"
                data-aos-easing="ease-out"
                data-aos-duration="700"
                data-aos-delay={150 + (index * 150)}
              >
                <div className={`${classes.text_div} px-2`}>
                  <h4 className={classes.header_text}>{feedback.name}</h4>
                  <p className={classes.text_location}>
                    {feedback.location || 'Customer'}
                  </p>
                  <div className={classes.rating_stars} style={{ marginBottom: '10px' }}>
                    {renderStars(feedback.rating)}
                  </div>
                  <p className={classes.text_content}>
                    {feedback.message || feedback.feedback || 'Great experience with TunisTaste!'}
                  </p>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </section>
  );
  //End
};

export default HeroSixSection;
