import React from "react";
import "../Pages/About.css";
import photo from "../assets/a.jpg";
import { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";

export default function About() {
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(5);
  const token = localStorage.getItem("token");
  const [feedbackList, setFeedbackList] = useState([]);
  const values = [
  {
    title: "Absolute Integrity",
    text: "We source all our medications from certified suppliers and maintain strict quality controls.",
    icon: "🛡️",
  },
  {
    title: "Patient First", 
    text: "Your health journey is unique. We provide personalized advice and support for every patient.",
    icon: "💚",
  },
  {
    title: "Professional Excellence",
    text: "Our team consists of licensed pharmacists with decades of collective clinical experience.",
    icon: "🎖️",
  },

  
  ];

  const pharmacists = [
    {
      name: "Dr. Sarah Wilson",
      role: "Head of Pharmacy",
      image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    },
    {
      name: "Dr. Robert Chen",
      role: "Senior Clinical Pharmacist",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    },
    {
      name: "Dr. Maria Garcia",
      role: "Patient Relations Lead",
      image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
    },
  ];
  const handleFeedbackSubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await fetch("http://localhost:5000/api/feedback/feedback1", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: feedback, rating }),
        });

        if (res.ok) {
          setFeedback("");
          alert("Thank you for your feedback!");
        } else {
          alert("Failed to submit feedback.");
        }
      } catch (err) {
        console.error("Feedback error:", err);
      }
  };
  useEffect(() => {
      fetch("http://localhost:5000/api/feedback/public-feedback") 
        .then((res) => res.json())
        .then((data) => setFeedbackList(data))
        .catch((err) => console.error("Error fetching feedback:", err));
    }, []);
  return (
    <>
      <section className="about-hero">
        <h1>Our Story & Mission</h1>
        <p>
          Serving Wellness City for over 25 years with dedication, compassion,
          and the highest pharmaceutical standards.
        </p>
      </section>

     
      <section className="about-main">
        <div className="about-content">
          <h2>A Trusted Local Partner</h2>

          <p>
            Founded in 1998, Venus Pharmacy began as a small family pharmacy with a
            simple goal: to provide more than just medicines. We wanted to
            provide peace of mind.
          </p>

          <p>
            Today, while we embrace the latest digital tools to make healthcare
            more accessible, our core values remain the same. Every prescription
            we fill is handled with absolute precision and care.
          </p>

          <div className="about-stats">
            <div>
              <h3>25+</h3>
              <span>Years Experience</span>
            </div>
            <div>
              <h3>50k+</h3>
              <span>Happy Patients</span>
            </div>
          </div>
        </div>

        <div className="about-image">
          <img src= {photo} alt="About"/>
        </div>
      </section>

      <section className="core-values">
            <h2>Our Core Values</h2>
            <p className="subtitle">
              The principles that guide every decision we make.
            </p>

            <div className="cards">
              {values.map((item) => (
                <div className="card" >
                  <div className="icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
      </section>
      <section className="feedback-section">
              <div className="feedback-container">
                <h2>We Value Your Feedback</h2>
                <p className="subtitle">Help us improve our service to you.</p>

                {!token ? (
                  <div className="login-prompt">
                    <p>Please log in to share your experience with us.</p>
                    <button onClick={() => window.location.href = "/login"}>Login Now</button>
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit} className="feedback-form">
                    <div className="rating-selector">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FaStar
                          key={star}
                          className={star <= rating ? "star-active" : "star-inactive"}
                          onClick={() => setRating(star)}
                        />
                      ))}
                    </div>
                    <textarea
                      placeholder="Share your thoughts about Venus Pharmacy..."
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      className="textarea"
                      required
                    />
                    <button type="submit" className="submit-feedback-btn">
                      Submit Feedback
                    </button>
                  </form>
                )}
              </div>
              <div className="feedback-list">
                <h3>Recent Experiences</h3>
                {Array.isArray(feedbackList) && feedbackList.map((item) => (
                  <div key={item.id} className="feedback-item">
                    <div className="stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FaStar
                          key={star}
                          className={star <= (item.rating || 0) ? "star-active" : "star-inactive"}
                        />
                      ))}
                    </div>
                    <p>"{item.message}"</p>
                    {item.reply && (
                      <div className="admin-reply">
                        <strong>Pharmacy Response:</strong> {item.reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
      </section>



    </>
  );
}