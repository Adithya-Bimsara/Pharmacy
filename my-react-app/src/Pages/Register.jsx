import React, { useState } from "react";
import "./Register.css";
import { Link } from 'react-router-dom';

const SignupForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "", // New state field
  });

  const [strength, setStrength] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === "password") {
      checkPasswordStrength(value);
    }
  };

  const checkPasswordStrength = (password) => {
    if (password.length === 0) setStrength("");
    else if (password.length < 6) setStrength("Weak");
    else if (/[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) {
      setStrength("Strong");
    } else {
      setStrength("Medium");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Password Match Validation
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    // 2. Minimum Strength Validation
    if (strength === "Weak") {
      alert("Please choose a stronger password.");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          password: formData.password,
          tel: formData.phone
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Account created successfully!");
        setFormData({ fullName: "", email: "", phone: "", password: "", confirmPassword: "" });
        setStrength("");
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Something went wrong!");
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2>Create Account</h2>
        <p className="subtitle">Join our pharmacy to manage your health and prescriptions.</p>

        <form onSubmit={handleSubmit}>
          {/* Full Name, Email, Phone inputs remain the same... */}
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input type="text" name="fullName" className="form-control rounded-3" value={formData.fullName} onChange={handleChange} required />
          </div>

          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" className="form-control rounded-3" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="mb-3">
            <label className="form-label">Phone Number</label>
            <input type="tel" name="phone" className="form-control rounded-3" value={formData.phone} onChange={handleChange} required />
          </div>

          {/* Password */}
          <div className="mb-2">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control rounded-3"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
            {strength && (
              <div className={`strength-meter ${strength.toLowerCase()}`}>
                Password Strength: <strong>{strength}</strong>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="mb-3">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control rounded-3"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="signup-btn">Create Account →</button>

          <center className="mt-3">
            <Link to='/Login' className="small text-decoration-none">
              Already have an account? <span className="text-success">Sign In</span>
            </Link>
          </center>
        </form>
      </div>
    </div>
  );
};

export default SignupForm;