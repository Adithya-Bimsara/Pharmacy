import React, { useState, useEffect } from "react";
import "./Home.css";
import { Link } from 'react-router-dom';


const Home = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/home/featured");
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setMedicines(data);
      } catch (err) {
        console.error("Failed to fetch medicines:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div className="home-container">
      <section className="hero">
        <h1>Quality Healthcare <br /> <span>Delivered To You</span></h1>
        <p>Find and reserve your medicines online. Fast, secure, and reliable service from your local trusted pharmacy.</p>
        <div className="hero-buttons">
          <Link to='/register '><button className="btn-outline me-4" >Create Account</button></Link>
          <Link to='/about'><button className="btn-outline me-4">Learn More</button></Link>
        </div>
      </section>
      <section className="featured-section">
        <div className="section-header">
          <div>
            <h2>Featured Products</h2>
            <p>Popular medicines in stock right now.</p>
          </div>
          <Link to='/Product'><a className="view-all">View All →</a></Link>
        </div>

        <div className="product-grid">
          {loading ? (
            <p>Loading medicines...</p>
          ) : (
            medicines.map((med) => (
              <div key={med.id} className="product-card">
                <div className="image-container">
                  <img 
                    src={med.image_url || 'https://via.placeholder.com/300x150?text=No+Image'} 
                    alt={med.name} 
                  />
                  <span className="price-tag">LKR{med.price}</span>
                </div>
                <div className="product-info">
                  <span className="brand">{med.category?.toUpperCase()}</span>
                  <h3>{med.name}</h3>
                  <p>Quality tested pharmaceutical product.</p>
                  <div className="card-footer">
                    <span className={`stock-label ${med.inventory?.quantity > 0 ? 'in-stock' : 'out-stock'}`}>
                      {med.inventory?.quantity > 0 
                        ? `In Stock` 
                        : 'Out of Stock'}
                    </span>
                    <Link to='/Product'><button className="view-details">View Details</button></Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

    </div>
  );
};

export default Home;