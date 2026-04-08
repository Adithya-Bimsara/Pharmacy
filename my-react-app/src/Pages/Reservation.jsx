import React, { useEffect, useState } from "react";
import "./Reservation.css";

const Reservations = () => {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showImageModal, setShowImageModal] = useState(false);
    const [modalImage, setModalImage] = useState(null);
    const [showMedicineModal, setShowMedicineModal] = useState(false);
    const [inventoryList, setInventoryList] = useState([]);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const [activeItemIdx, setActiveItemIdx] = useState(0);
    const [selectedMappings, setSelectedMappings] = useState({});
    const [manualQuotedItems, setManualQuotedItems] = useState([]); 
    const [searchTerm, setSearchTerm] = useState("");
    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/reservation/all-reservations");
            const data = await res.json();
            setReservations(data);
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus, phoneNumber) => {
        try {
            const res = await fetch(`http://localhost:5000/api/reservation/reservation/status/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus })
            });

            const data = await res.json();
            if (!res.ok) {
                alert(data.error);
                return;
            }
            fetchReservations();
        } catch (err) {
            alert("Update failed: " + err.message);
        }
    };
    const completeReservation = async (id, phoneNumber) => {
    try {
        const res = await fetch(
            `http://localhost:5000/api/reservation/reservation/complete/${id}`,
            {
                method: "PUT"
            }
        );

        const data = await res.json();

        if (!res.ok) {
            alert(data.error);
            return;
        }
        fetchReservations();
    } catch (err) {
        alert("Completion failed: " + err.message);
    }
};

    const openMedicineModal = async (reservation) => {
        setSelectedReservation(reservation);
        setSelectedMappings({});
        setManualQuotedItems([]); 
        setActiveItemIdx(0);
        setSearchTerm("");

        try {
            const res = await fetch("http://localhost:5000/api/inventory/inventory");
            const data = await res.json();
            setInventoryList(data);
            setShowMedicineModal(true);
        } catch (err) {
            console.error("Inventory fetch error:", err);
        }
    };

    const handleSelectMedicine = (medicine) => {
        const hasItems = selectedReservation.items && selectedReservation.items.length > 0;
        
        if (hasItems) {
            setSelectedMappings({
                ...selectedMappings,
                [activeItemIdx]: medicine
            });
        } else {
            setManualQuotedItems(prev => {
                if (prev.find(m => m.id === medicine.id)) return prev;
                return [...prev, { ...medicine, quantity: 1 }];
            });
        }
    };

    const handleManualQuantityChange = (id, newQty) => {
        setManualQuotedItems(prev => 
            prev.map(item => item.id === id ? { ...item, quantity: parseInt(newQty) || 1 } : item)
        );
    };

    const approveWithMedicine = async () => {
        const hasItems = selectedReservation.items && selectedReservation.items.length > 0;
        let quotedItems = [];

        if (hasItems) {
            if (Object.keys(selectedMappings).length < selectedReservation.items.length) {
                alert("Please select a medicine for every requested item.");
                return;
            }

            quotedItems = selectedReservation.items.map((item, idx) => ({
                reservation_item_id: item.id, 
                medicine_id: selectedMappings[idx].id,
                quoted_price: selectedMappings[idx].price || 0,
                quantity: item.quantity
            }));

        } else {
            if (manualQuotedItems.length === 0) {
                alert("Please select at least one medicine from inventory to match the prescription.");
                return;
            }

            quotedItems = manualQuotedItems.map(m => ({
                medicine_id: m.id,
                quoted_price: m.price || 0,
                quantity: m.quantity
            }));
        }

        try {
            const res = await fetch(
                `http://localhost:5000/api/reservation/reservation/quote/${selectedReservation.id}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ quotedItems })
                }
            );

            const data = await res.json();
            if (!res.ok) {
                alert(data.error);
                return;
            }

            setShowMedicineModal(false);
            fetchReservations();
        } catch (err) {
            alert("Quote failed: " + err.message);
        }
    };

    const filteredInventory = inventoryList.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const defaultImg = "http://localhost:5000/uploads/no-prescription.png";

    if (loading) return <div className="loading">Loading Reservations...</div>;

    return (
        <div className="res-container">
            <header className="res-header">
                <h2>Reservation Management</h2>
                <p>Pending: {reservations.filter(r => r.Status === 'Pending').length}</p>
            </header>

            <div className="res-table-wrapper">
                <table className="res-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Patient</th>
                            <th>Medicines</th>
                            <th>Total Units</th>
                            <th>Date/Time</th>
                            <th>Prescription</th>
                            <th>Select Medicine</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reservations.filter(r => r.Status !== 'Completed').map((r) => (
                            <tr key={r.id}>
                                <td>#{r.id}</td>
                                <td>
                                    <div className="font-medium">{r.User?.name || "N/A"}</div>
                                    <div className="user-count">{r.User?.email}</div>
                                </td>
                                <td className="font-medium">
                                    {r.items && r.items.length > 0
                                        ? r.items.map(item => item.Medicine?.name || "Unknown Medicine").join(", ")
                                        : "Prescription Upload"}
                                </td>
                                <td>
                                    {r.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} Units
                                </td>
                                <td>
                                    <div className="text-secondary">{r.date}</div>
                                    <div className="user-count">{r.time}</div>
                                </td>
                                <td>
                                    {r.PrescriptionImage ? (
                                        
                                        <img
                                            src={r.PrescriptionImage ? `http://localhost:5000/${r.PrescriptionImage}` : defaultImg}
                                            alt="Prescription"
                                            className="prescription-thumb"
                                            onClick={() => {
                                                setModalImage(r.PrescriptionImage ? `http://localhost:5000/${r.PrescriptionImage}` : defaultImg);
                                                setShowImageModal(true);
                                            }}
                                        />  
                                    ) : (
                                        <span className="text-secondary">No File</span>
                                    )}
                                </td>
                                <td>
                                    {r.Status === "Pending" && (
                                        <button className="confirm-btn" onClick={() => openMedicineModal(r)}>
                                            Select
                                        </button>
                                    )}
                                </td>
                                <td>
                                    <span className={`status-pill ${r.Status.toLowerCase()}`}>
                                        {r.Status}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-btns">
                                    {r.Status === "Confirmed" && (
                                        <button
                                            className="confirm-btn"
                                            onClick={() => completeReservation(r.id, r.User?.tel)}
                                        >
                                            Complete Pickup
                                        </button>
                                    )}
                                    {r.Status !== 'Rejected' && r.Status !== 'Completed' && (
                                        <button
                                            className="deny-btn"
                                            onClick={() => updateStatus(r.id, 'Rejected', r.User?.tel)}
                                        >
                                            Deny & SMS
                                        </button>
                                    )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {showImageModal && (
                    <div className="modal-overlay">
                        <div className="edit-modal">
                            <div className="modal-header">
                                <h3>Prescription Preview</h3>
                                <button className="close-x" onClick={() => setShowImageModal(false)}>×</button>
                            </div>
                            <img src={modalImage} alt="Prescription" style={{ width: "100%" }} />
                        </div>
                    </div>
                )}

{showMedicineModal && (
    <div className="modal-overlay">
        <div className="edit-modal" style={{ maxWidth: "1200px", width: "95%", height: "90vh", display: "flex", flexDirection: "column" }}>
            
            <div className="modal-header">
                <h3>Create Quote for #{selectedReservation.id}</h3>
                <button className="close-x" onClick={() => setShowMedicineModal(false)}>×</button>
            </div>

            <div style={{ display: "flex", flex: 1, overflow: "hidden", gap: "20px", padding: "15px" }}>
                
                <div style={{ flex: "1", borderRight: "1px solid #ddd", paddingRight: "15px", overflowY: "auto", backgroundColor: "#f0f0f0", borderRadius: "8px", display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
                    {selectedReservation.PrescriptionImage ? (
                        <img 
                            src={`http://localhost:5000/${selectedReservation.PrescriptionImage}`} 
                            alt="Prescription Scan" 
                            style={{ width: "100%", height: "auto", borderRadius: "4px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }} 
                        />
                    ) : (
                        <div style={{ padding: "40px", color: "#888" }}>No prescription image available.</div>
                    )}
                </div>

                    <div style={{ flex: "1", overflowY: "auto", display: "flex", flexDirection: "column", gap: "15px" }}>
                    
                    <div style={{ padding: "10px", backgroundColor: "#fff", border: "1px solid #eee", borderRadius: "5px" }}>
                        <strong style={{ display: "block", marginBottom: "8px" }}>Selected Items / Quote Builder</strong>
                        
                        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                            {selectedReservation.items && selectedReservation.items.length > 0 ? (
                                selectedReservation.items.map((item, idx) => {
                                    const selected = selectedMappings[idx];
                                    const isMatch = selected && item.Medicine?.name?.toLowerCase() === selected.name?.toLowerCase();
                                    return (
                                        <div
                                            key={idx}
                                            onClick={() => setActiveItemIdx(idx)}
                                            className={`match-item ${activeItemIdx === idx ? "active" : ""} ${selected ? (isMatch ? "match" : "mismatch") : ""}`}
                                            style={{ cursor: "pointer", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
                                        >
                                            {item.Medicine?.name || "Item"}: {item.quantity}u
                                            {selected && <span className={isMatch ? "match-check" : "match-warning"}>{isMatch ? " ✓" : " ⚠"}</span>}
                                        </div>
                                    );
                                })
                            ) : (
                                <div style={{ width: "100%" }}>
                                    <p style={{ fontSize: "0.85rem", color: "#666" }}>Manual Entry Mode: Select from inventory below.</p>
                                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                                        {manualQuotedItems.map((m, i) => (
                                            <div key={i} className="match-item match" style={{ display: "flex", alignItems: "center", gap: "8px", padding: "5px 10px", background: "#e7f3ef", borderRadius: "4px" }}>
                                                <span style={{ fontWeight: "500" }}>{m.name}</span>
                                                <input 
                                                    type="number" 
                                                    min="1"
                                                    value={m.quantity}
                                                    onChange={(e) => handleManualQuantityChange(m.id, e.target.value)}
                                                    style={{ width: "50px", border: "1px solid #ccc", borderRadius: "3px", padding: "2px" }}
                                                />
                                                <span 
                                                    style={{ cursor: "pointer", fontWeight: "bold", color: "#d9534f" }}
                                                    onClick={() => setManualQuotedItems(manualQuotedItems.filter((_, idx) => idx !== i))}
                                                >×</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ position: "sticky", top: 0, backgroundColor: "#fff", zIndex: 1 }}>
                        <input
                            type="text"
                            placeholder="Search inventory for patient requirements..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: "100%", padding: "10px", border: "1px solid #007bff", borderRadius: "4px", outline: "none" }}
                        />
                    </div>

                    <div style={{ border: "1px solid #eee", borderRadius: "4px" }}>
                        <table className="res-table" style={{ fontSize: "0.85rem", margin: 0 }}>
                            <thead style={{ position: "sticky", top: 0, backgroundColor: "#fff" }}>
                                <tr>
                                    <th>Medicine</th>
                                    <th>Stock</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredInventory.map(m => {
                                    const isSelectedInMapping = selectedMappings[activeItemIdx]?.id === m.id;
                                    const isSelectedInManual = manualQuotedItems.some(item => item.id === m.id);
                                    const isSelected = isSelectedInMapping || isSelectedInManual;
                                    return (
                                        <tr key={m.id} className={isSelected ? "inventory-selected-row" : ""}>
                                            <td><strong>{m.name}</strong><br/><small style={{color: '#666'}}>LKR {m.price}</small></td>
                                            <td>{m.inventory?.quantity || 0}</td>
                                            <td>
                                                <button
                                                    className="confirm-btn"
                                                    style={{ padding: "6px 12px" }}
                                                    onClick={() => handleSelectMedicine(m)}
                                                >
                                                    {isSelected ? "Selected" : "Add"}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div className="modal-footer" style={{ borderTop: "1px solid #ddd", padding: "15px" }}>
                <button className="cancel-btn" onClick={() => setShowMedicineModal(false)}>Cancel</button>
                <button className="save-btn" onClick={() => approveWithMedicine()}>Send Quote to Patient</button>
            </div>
        </div>
    </div>
)}
            </div>  
        </div>
    );
};

export default Reservations;