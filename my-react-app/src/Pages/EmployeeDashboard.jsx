import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import { FaCube, FaExclamationTriangle, FaCalendarAlt } from "react-icons/fa";
import "./EmployeeDashboard.css";

function EmployeeDashboard() {
  const [lowStockCount, setLowStockCount] = useState(0);
  const [reservations, setReservations] = useState([]);
  const [data,setData] = useState({
    inventoryCount:0,
    lowStockAlerts:0,
    pendingPickups:0,
    queue:[],
    inventory:[]
  });

  useEffect(()=>{
    fetchData();
    fetchLowStock();
    fetchReservations();
  },[]);

  const fetchData = async () =>{
    try{

      const res = await fetch("http://localhost:5000/api/employee/staff-stats");
      const result = await res.json();

      setData(result);

    }catch(err){
      console.error(err);
    }
  };
  const fetchLowStock = async () => {
      try {
          const res = await fetch("http://localhost:5000/api/admin/low-stock-count");
          const data = await res.json();
          setLowStockCount(data.lowStockCount);
      } catch (err) {
          console.error("Low stock fetch error:", err);
      }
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
  const confirmPickup = async(id)=>{
    try{
      await fetch(`http://localhost:5000/api/reservation/confirm/${id}`,{
        method:"PUT"
      });

      fetchData();

    }catch(err){
      console.error(err);
    }
  };

  return (
    <div className="employee-container">

      {/* HEADER */}

      <div className="employee-header">
        <div>
          <h1>Employee Dashboard</h1>
          <p>Manage reservations and inventory</p>
        </div>
      </div>


      {/* STATS */}

      <div className="employee-stats">

        <div className="employee-stat-card">
          <FaCube className="employee-icon icon-green"/>
          <div>
            <p>Total Inventory</p>
            <h3>{data.inventoryCount}</h3>
          </div>
        </div>

        <div className="employee-stat-card">
          <FaExclamationTriangle className="employee-icon icon-orange"/>
          <div>
            <p>Low Stock Alerts</p>
            <h3>{lowStockCount}</h3>
          </div>
        </div>

        <div className="employee-stat-card">
          <FaCalendarAlt className="employee-icon icon-blue"/>
          <div>
            <p>Pending Pickups</p>
            <h3>{data.pendingPickups}</h3>
          </div>
        </div>

      </div>

 <div className="recent-card">
        <div className="recent-header">
          <h2>Recent Reservations</h2>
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
        <br/>


      <div className="employee-card">
        <div className="recent-header">
          <h2>Inventory</h2>
          <Link to='/Inventory'><button className="link-btn">View All</button></Link>
        </div>

        {data.inventory.map(med=>(
          <div className="employee-item" key={med.id}>

            <p>{med.name}</p>

            <span className={med.stock < 10 ? "employee-danger" : ""}>
              Rs.{med.price} • {med.stock} in stock
            </span>

          </div>
        ))}

      </div>


      {/* CRITICAL STOCK */}

      <div className="employee-card">

        <h4>Critical Stock</h4>

        {data.inventory
          .filter(m=>m.stock < 10)
          .map(m=>(
            <div className="employee-alert" key={m.id}>
              <p>{m.name}</p>
              <span>Only {m.stock} units remaining</span>
            </div>
        ))}

      </div>


      {/* SHIFT PROGRESS */}

      <div className="employee-card">

        <h4>Shift Progress</h4>

        <div className="employee-progress-container">
          <div
            className="employee-progress-fill"
            style={{
              width: data.pendingPickups === 0
              ? "100%"
              : `${100 - data.pendingPickups * 10}%`
            }}
          ></div>
        </div>

        <span className="employee-progress-label">
          {data.pendingPickups === 0
            ? "All Completed"
            : `${data.pendingPickups} pending`}
        </span>

      </div>

    </div>
  );
}

export default EmployeeDashboard;