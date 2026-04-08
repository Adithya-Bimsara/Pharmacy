import React, { useEffect, useState } from "react";


import "./Reservation.css";

const UserReservations = () => {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReservation, setSelectedReservation] = useState(null);
    
    useEffect(() => {
        fetchUserReservations();
    }, []);
    const fetchUserReservations = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch("http://localhost:5000/api/patient/my-reservations", {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setReservations(data);
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };  
    const handleReject = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/reservation/reservation/reject/${id}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (res.ok) {
                setSelectedReservation(null);
                fetchUserReservations();
            }
        } catch (err) { 
            console.error(err); 
        }
    };

    const handleConfirm = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/reservation/reservation/confirm/${id}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
            });

            if (res.ok) {
                setSelectedReservation(null); 
                fetchUserReservations();
            }
        } catch (err) { 
            console.error(err); 
        }
    };
    const openModal = (reservation) => {
    setSelectedReservation(reservation);
    };
    if (loading) return <div className="admin-container">Loading History...</div>;

    return (
        <div className="res-container">
            <header className="res-header">
                <h2>My Reservation History</h2>
                <p>Track the status of all your health requests.</p>
            </header>

            <div className="res-table-wrapper">
                <table className="res-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Medicines</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reservations.map((r) => (
                            <tr key={r.id}>
                                <td>#{r.id}</td>
                                <td>{r.items?.map(i => i.Medicine?.name).join(", ") || "N/A"}</td>
                                <td>{new Date(r.date).toLocaleDateString()}</td>
                                <td>
                                    {r.Status === "Quoted" ? (
                                        <div className="quote-container">
                                            <button className="btn-primary" onClick={() => openModal(r)}>
                                                View Quote Details
                                            </button>
                                        </div>
                                    ) : (
                                        <span className={`status-pill ${r.Status.toLowerCase()}`}>
                                            {r.Status}
                                        </span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {selectedReservation && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h3>Quote for #{selectedReservation.id}</h3>
                            
                            <ul>
                                {selectedReservation.items.map(item => {
                                    const price = parseFloat(item.quoted_price) || 0;
                                    const totalItemPrice = price * item.quantity;
                                    return (
                                        <li key={item.id} className={!item.is_available ? "text-danger" : ""}>
                                            <strong>{item.Medicine?.name}</strong><br/>
                                            {item.is_available 
                                                ? `LKR ${price.toFixed(2)} × ${item.quantity} = LKR ${totalItemPrice.toFixed(2)}` 
                                                : "Out of Stock"}
                                        </li>
                                    );
                                })}
                            </ul>
                            <div className="modal-total" style={{ borderTop: '2px solid #e2e8f0', paddingTop: '10px', marginTop: '10px' }}>
                                <strong>Total Amount: LKR {
                                    selectedReservation.total 
                                        ? parseFloat(selectedReservation.total).toFixed(2) 
                                        : "0.00"
                                }</strong>
                            </div>
                            <div className="modal-actions" style={{ marginTop: '20px' }}>
                                <button className="close-btn" onClick={() => setSelectedReservation(null)}>Close</button>
                                <button className="confirm-btn" onClick={() => handleConfirm(selectedReservation.id)}>Accept</button>
                                <button className="deny-btn" onClick={() => handleReject(selectedReservation.id)}>Reject</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserReservations;