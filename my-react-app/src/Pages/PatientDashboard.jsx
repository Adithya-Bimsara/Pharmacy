import React, { useRef,useState, useEffect } from "react";
import "./PatientDashboard.css";
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaHeart, FaCalendarAlt, FaBell, FaInfoCircle, FaPlus } from "react-icons/fa";

const PatientDashboard = () => {
  const [stats, setStats] = useState({
    activeReservations: 0,
    cartCount: 0,
    recentReservations: []
  });
  const [loading, setLoading] = useState(true);
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const fileInputRef = useRef(null);
  const storedUser = JSON.parse(localStorage.getItem('user'));
  const userName = storedUser ? storedUser.name : 'Patient';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
        try {
          const token = localStorage.getItem('token');
          const response = await fetch('http://localhost:5000/api/patient/dashboard-stats', {
            headers: { 
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          if (!response.ok) throw new Error("Failed to fetch");
          const data = await response.json();
          setStats(data);
        } catch (err) {
          console.error("Dashboard error:", err);
        } finally {
          setLoading(false);
        }
  };
  const uploadPrescription = async () => {
      if (!prescriptionFile) return alert("Please select a file");
      const formData = new FormData();
      formData.append('prescription', prescriptionFile);
      formData.append('user_id', JSON.parse(localStorage.getItem('user')).id);
      try {
          const res = await fetch("http://localhost:5000/api/reservation/reservation/upload", {
              method: "POST",
              body: formData
          });

          const data = await res.json();

          if (!res.ok) return alert(data.error);

          alert("Reservation created successfully!");
          } catch (err) {
          console.error(err);
          alert("Upload failed: " + err.message);
      }
  };

  if (loading) return <div className="admin-container">Loading Profile...</div>;

  return (
    <div className="admin-container">
      <header className="admin-header">
        <div>
          <h2>Welcome back, {userName}!</h2>
          <p>Here's what's happening with your health profile today.</p>
        </div>
        <div className="header-actions">
          <input
            type="file"
            style={{ display: "none" }}
            ref={fileInputRef}
            onChange={e => setPrescriptionFile(e.target.files[0])}
          />

          <button
            className="btn-primary"
            onClick={() => fileInputRef.current.click()}
          >
            {prescriptionFile ? prescriptionFile.name : "Upload Prescription"}
          </button>

          {prescriptionFile && (
            <button
              className="btn-primary"
              style={{ marginLeft: "10px" }}
              onClick={() => uploadPrescription(prescriptionFile)}
            >
              Submit
            </button>
          )}
          <button className="btn-primary" onClick={() => window.location.href='/product'}>
            <FaPlus /> New Reservation
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <FaCalendarAlt className="stat-icon blue" />
          <div>
            <p>Active Reservations</p>
            <h3>{stats.activeReservations}</h3>
            <span className="active-badge">Live Updates</span>
          </div>
        </div>

        <div className="stat-card">
          <FaShoppingCart className="stat-icon green" />
          <div>
            <p>Items in Cart</p>
            <h3>{stats.cartCount}</h3>
            {stats.cartCount > 0 && <span className="warning-badge">Action Required</span>}
          </div>
        </div>

      </div>

      {/* Main Content Grid */}
      <div className="admin-main">
        <div className="recent-card">
          <div className="recent-header">
            <h4>Recent Reservations</h4>
            <Link to='/UserReservation'><button className="link-btn">View All History</button></Link>
          </div>

          <div className="reservation-list">
            {stats.recentReservations.length > 0 ? (
              stats.recentReservations.map((res) => (
                <div className="recent-item" key={res.id}>
                  <div>
                    <p>{res.Medicine?.name || "Prescription Item"}</p>
                    <span>Ordered on {new Date(res.createdAt).toLocaleDateString()}</span>
                  </div>
                  <span className={`status ${res.Status.toLowerCase()}`}>
                    {res.Status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-muted">No recent reservations found.</p>
            )}
          </div>
        </div>

        <div className="right-section-container">
          <div className="alert-card">
            <div className="alert-header">
              <h4><FaBell /> Notifications</h4>
            </div>
            {stats.notifications && stats.notifications.length > 0 ? (
              stats.notifications.map((note) => (
                <div 
                  className={`alert-item ${note.is_read ? 'read' : ''}`} 
                  key={note.id}
                  style={{ opacity: note.is_read ? 0.7 : 1 }}
                >
                  <p>{note.Message}</p>
                  <span>{note.type || 'System'}</span>
                </div>
              ))
            ) : (
              <div className="alert-item">
                <p>No new notifications.</p>
              </div>
            )}
            {stats.cartCount > 0 && (
              <div className="alert-item" style={{ background: '#edf4ff', marginTop: '10px' }}>
                <p>You have {stats.cartCount} items in your basket.</p>
                <span style={{ color: '#4f8ef7' }}>Reminder</span>
              </div>
            )}
          </div>



          <div className="feedback-card" style={{ marginTop: '24px' }}>
            <h4><FaInfoCircle /> Health Tip</h4>
            <div className="feedback">
              <p>Complete your full course of antibiotics, even if you feel better.</p>
              <span>Consult your pharmacist for more info.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;