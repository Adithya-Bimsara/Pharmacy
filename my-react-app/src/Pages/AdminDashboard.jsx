import React from "react";
import "./AdminDashboard.css";
import { Link } from 'react-router-dom';
import { useEffect, useState } from "react";
import {
  FaDollarSign,
  FaUsers,
  FaExclamationTriangle,
  FaClipboardList,
  FaArrowUp,
  FaBell,
} from "react-icons/fa";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";


const AdminDashboard = () => {
    const [stats, setStats] = useState({});
    const [reservations, setReservations] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [lowStockCount, setLowStockCount] = useState(0);
    const [pendingCount, setPendingCount] = useState(0);
    const [lowStockItems, setLowStockItems] = useState([]);

  
    useEffect(() => {
      fetchPendingReservations();
      fetchStats();
      fetchReservations();
      fetchChartData();
    }, []);

    const fetchChartData = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/admin/weekly-performance");
        const data = await res.json();

        if (Array.isArray(data)) {
          const formatted = data.map(item => ({
            day: item.day.split('-')[2], 
            reservations: Number(item.reservations),

          }));
          setChartData(formatted);
        } else {
          console.error("Expected array, got:", data);
          setChartData([]);
        }
      } catch (err) {
        console.error("Chart fetch error:", err);
        setChartData([]);
      }
    };
    useEffect(() => {
        fetchLowStock();
    }, []);

    useEffect(() => {
      const fetchLowStock = async () => {
        try {
          const res = await fetch('http://localhost:5000/api/admin/low-stock');
          const data = await res.json();
          setLowStockItems(data);   
        } catch (err) {
          console.error("Error fetching low stock:", err);
        }
      };

      fetchLowStock();
    }, []);

    const fetchLowStock = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/admin/low-stock-count");
            const data = await res.json();
            setLowStockCount(data.lowStockCount);
        } catch (err) {
            console.error("Low stock fetch error:", err);
        }
    };


    const fetchPendingReservations = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/admin/pending-reservations-count");
            const data = await res.json();
            setPendingCount(data.pendingCount);
        } catch (err) {
            console.error("Pending fetch error:", err);
        }
    };


    const fetchStats = async () => {
        const res = await fetch("http://localhost:5000/api/admin/stats");
        const data = await res.json();
        setStats(data);
    };

    const fetchReservations = async () => {
        try {
        const res = await fetch("http://localhost:5000/api/admin/recent-reservations");
        const data = await res.json();
        setReservations(data);
        } catch (err) {
            console.error("Fetch error:", err);
        }
    };

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/admin/feedbacks");
        const data = await res.json();
        setFeedbacks(data); 
      } catch (err) {
        console.error("Error fetching feedbacks:", err);
      }
    };

    fetchFeedbacks();
  }, []);
    

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div>
          <h2>Admin Command Center</h2>
          <p>System overview, inventory alerts, and health metrics.</p>
        </div>
        <div className="header-actions">
          <Link to='/AdminEmployee'><button className="btn-primary">Manage Employees</button></Link>
          <Link to='/report'><button className="btn-outline" >Report</button></Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <FaUsers className="stat-icon blue" />
          <div>
            <p>Registered Patients</p>
            <h3>{stats.totalPatients || 0}</h3>
          </div>
        </div>

        <div className="stat-card">
          <FaExclamationTriangle className="stat-icon orange" />
          <div>
            <p>Low Stock Alerts</p>
            <h3>{lowStockCount}</h3>
            <span className="warning-badge">
              {lowStockCount} {lowStockCount === 1 ? "item" : "items"}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <FaClipboardList className="stat-icon purple" />
          <div>
            <p> Pending Reservations</p>
            <h3>{pendingCount}</h3>
            <span className="active-badge">
              {pendingCount > 0 ? "ACTIVE" : "NONE"}
            </span>
          </div>  
        </div>
      </div>

      <div className="admin-main">
        <div className="chart-card">
          <h4>Weekly Performance</h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#00a884"
                strokeWidth={3}
              />
              <Line
                type="monotone"
                dataKey="reservations"
                stroke="#4f8ef7"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="right-panel">
          <div className="alert-card">
            <div className="alert-header">
              <h4>Inventory Alerts</h4>
              <FaBell className="alert-icon" />
            </div>

            {lowStockItems.length > 0 ? (
              lowStockItems.map((item) => (
                <div key={item.id} className="alert-item">
                  <p><strong>{item.Medicine?.name || "Unknown Medicine"}</strong></p>
                  <span>{item.quantity} units remaining</span>
                </div>
              ))
            ) : (
              <div className="alert-item">
                <p>All stocks are sufficient!</p>
              </div>
            )}


            <Link to='/Inventory'><button className="link-btn">Inventory Report</button></Link>
          </div>

          <div className="feedback-card">
            <h4>User Feedback</h4>
            {feedbacks.length === 0 ? (
              <p>No feedback available.</p>
            ) : (
              feedbacks.map((f) => (
                <div key={f.id} className="feedback">
                  <p><strong>{f.User?.name || "Anonymous"}</strong></p>
                  <span>"{f.message}"</span>
                  {f.reply && <p className="reply">Reply: {f.reply}</p>}
                  {f.rating && <p className="rating">Rating: {f.rating} ⭐</p>}
                </div>
              ))
            )}

            <Link to='/Feedback'><button className="link-btn">Manage Feedback</button></Link>
          </div>

        </div>
      </div>

      <div className="recent-card">
        <div className="recent-header">
          <h4>Recent Reservations</h4>
          <Link to='/Reservation'><button className="link-btn">View All</button></Link>
        </div>
        {reservations.map((r) => {
          const userName = r.User?.name || r.user?.name || "Unknown User";
          const currentStatus = r.Status || r.status || "UNKNOWN";
          return (
              <div className="recent-item" key={r.id}>
                  <div>
                      {r.items?.map((item) => (
                          <p key={item.id}>
                              <strong>{item.Medicine?.name || item.medicine?.name || "Unknown Medicine"}</strong> x {item.quantity}
                          </p>
                      ))}
                      <span>Reserved by {userName}</span>
                  </div>
                  <span className={`status-pill ${currentStatus.toLowerCase()}`}>
                      {currentStatus}
                  </span>
              </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDashboard;