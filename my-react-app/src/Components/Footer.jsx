import React from "react";
import "./Footer.css";
import { FaFacebookF, FaWhatsapp } from "react-icons/fa";
import { Link } from 'react-router-dom'; // Import Link
import logo from '../images/logo.png'; 

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="logo">
            <img src={logo} alt="Logo" className="me-2" style={{ width: "40px" }} />
            <h2>Venus Pharmacy</h2>
          </div>
          <p>
            Reliable pharmaceutical services at your fingertips. Providing
            quality medicines and trusted health advice for our community.
          </p>
        </div>

        <div className="footer-links">
          <h4>Quick Links</h4>
          <ul>
            {/* Updated list items to use Links */}
            <li><Link to="/Home" style={{ textDecoration: 'none', color: 'inherit' }}>Home</Link></li>
            <li><Link to="/About" style={{ textDecoration: 'none', color: 'inherit' }}>About Us</Link></li>
            <li><Link to="/Contact" style={{ textDecoration: 'none', color: 'inherit' }}>Contact</Link></li>
            <li><Link to="/Product" style={{ textDecoration: 'none', color: 'inherit' }}>Medicine Search</Link></li>
          </ul>
        </div>

        <div className="footer-links">
          <h4>Support</h4>
          <ul>
            <li>FAQs</li>
            <li>Shipping Policy</li>
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
          </ul>
        </div>

        <div className="footer-links">
          <h4>Contact Us</h4>
          <ul>
            <li>4 Biyagama Rd, Peliyagoda 11700</li>
            <li>+94 72 091 7352</li>
            <li>support@VenusPharma.com</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2024 Venus Pharmacy Inc. All rights reserved.</p>
        <div className="social-icons">
          <FaFacebookF />
          <FaWhatsapp />
        </div>
      </div>
    </footer>
  );
};

export default Footer;