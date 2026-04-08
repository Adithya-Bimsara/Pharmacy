import React, { useState } from "react";
import "./Login.css";
import { Link, useNavigate } from 'react-router-dom'; 

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate(); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        alert("Logged in successfully!");
        if (data.user.role === 'admin') {
          navigate('/Admin');
        }else if(data.user.role=='employee'){
          navigate('/employee')
        }
        else {
          navigate('/Patient');
        }
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Something went wrong! Is the server running?");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Welcome back</h2>
        <p className="subtitle">
          Sign in to manage your prescriptions and health profile.
        </p>

        <form onSubmit={handleSubmit}>
          <label className="form-label mb-3">Email Address</label>
          <input
            type="email"
            className="form-control rounded-3 mb-3"
            placeholder="name@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="password-header">
            <label className="form-label mb-3">Password</label>
            <Link className="small text-success text-decoration-none" to="/forgot-password">Forgot?</Link>
          </div>

          <input
            className="form-control rounded-3"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="signin-btn">
            Sign In →
          </button>
          
          <center>
            <Link to='/Register' style={{ textDecoration: 'none' }}>
              <p className="mt-3 text-muted">New user? <span className="text-success">Register here</span></p>
            </Link>
          </center>
        </form>
      </div>
    </div>
  );
};

export default Login;