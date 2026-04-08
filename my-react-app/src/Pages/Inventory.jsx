import React, { useEffect, useState } from "react";
import "./Inventory.css";

function Inventory() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editMed, setEditMed] = useState({ 
    id: "", 
    name: "", 
    category: "", 
    price: "", 
    quantity: "" 
  });
  const [newMed, setNewMed] = useState({
    name: "",
    category: "",
    price: "",
    quantity: "" 
  });
  

  useEffect(() => {
    fetchInventory();
  }, []);

  const openEditModal = (med) => {
  setEditMed({
    id: med.id,
    name: med.name,
    category: med.category,
    price: med.price,
    quantity: med.inventory ? med.inventory.quantity : 0
  });
  setShowModal(true);
  }; 
  const fetchInventory = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/inventory/inventory");
      const data = await res.json();
      
      if (Array.isArray(data)) {
        setMedicines(data);
      } else {
        console.error("Received non-array data:", data);
        setMedicines([]); //
      }
      setLoading(false);
    } catch (err) {
      console.error("Error fetching inventory:", err);
      setMedicines([]); // Fallback to empty array
      setLoading(false);
    }
  };
  const deleteMedicine = async (id) => {
      if (!window.confirm("Delete this medicine and its stock?")) return;
      try {
        const res = await fetch(`http://localhost:5000/api/inventory/inventory/${id}`, {
          method: "DELETE",
        });
        if (res.ok) fetchInventory();
      } catch (err) {
        console.error(err);
      }
  };
  const handleAddMedicine = async (e) => {
      e.preventDefault();
      try {
        const res = await fetch("http://localhost:5000/api/inventory/inventory", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newMed),
        });
        if (res.ok) {
          fetchInventory(); // Refresh list
          setShowDrawer(false);
          setNewMed({ name: "", category: "", price: "", quantity: "" });
        }
      } catch (err) {
        alert("Error adding medicine");
      }
  };
  const handleUpdate = async (e) => {
  e.preventDefault();
  try {
    const res = await fetch(`http://localhost:5000/api/inventory/inventory/${editMed.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editMed),
    });

    if (res.ok) {
      fetchInventory(); 
      setShowModal(false); 
    }
  } catch (err) {
    console.error("Update failed:", err);
  }
  };

  if (loading) return <div className="loading-text">Loading Stock Data...</div>;

  return (
    <div className="table-wrapper wide-view">
      <div className="table-header">
        <div className="title-group">
          <h2>Inventory Management</h2>
          <p className="user-count">Tracking {medicines.length} total medicines</p>
        </div>
        <button 
          className={`add-btn ${showDrawer ? 'active' : ''}`} 
          onClick={() => setShowDrawer(!showDrawer)}
        >
          {showDrawer ? "✕ Close" : "+ Add Medicine"}
        </button>
      </div>
      {/* Slide-down Drawer */}
      <div className={`registration-drawer ${showDrawer ? "open" : ""}`}>
        <form onSubmit={handleAddMedicine} className="drawer-form">
          <div className="input-grid">
            <input type="text" placeholder="Medicine Name" value={newMed.name} required
              onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} />
            <input type="text" placeholder="Category" value={newMed.category} required
              onChange={(e) => setNewMed({ ...newMed, category: e.target.value })} />
            <input type="number" placeholder="Price (LKR)" value={newMed.price} required
              onChange={(e) => setNewMed({ ...newMed, price: e.target.value })} />
            <input type="number" placeholder="Initial Stock" value={newMed.quantity} required
              onChange={(e) => setNewMed({ ...newMed, quantity: e.target.value })} />
            <div className="checkbox-wrapper">
              <label>Prescription Required?</label>
              <label className="switch">
                <input 
                  type="checkbox" 
                  checked={newMed.requires_prescription}
                  required
                  onChange={(e) => setNewMed({ ...newMed, requires_prescription: e.target.checked })}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>
          <div className="drawer-actions">
            <button type="submit" className="submit-inline-btn">Save Medicine</button>
          </div>
        </form>
      </div>
      <table className="minimal-table">
        <thead>
          <tr>
            <th>Medicine Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Available Stock</th>
            <th>Status</th>
            <th className="text-center">Manage</th>
          </tr>
        </thead>

        <tbody>
          {medicines.map((med) => {
           const stockQty = med.inventory ? Number(med.inventory.quantity) : 0;

            return (
              <tr key={med.id}>
                <td className="font-medium">{med.name}</td>
                <td className="text-secondary">{med.category}</td>
                <td className="font-medium">LKR {med.price}</td>
                <td className="text-secondary">{stockQty} Units</td>
                <td>
                  {stockQty === 0 ? (
                    <span className="status-badge out-of-stock">Out of Stock</span>
                  ) :(stockQty > 0 && stockQty <= 10) ?( 
                    <span className="status-badge lower-stock">Low Stock</span>
                  ) : (
                    <span className="status-badge in-stock">In Stock</span>
                  )}
                </td>
                <td className="text-center">
                  <div className="action-group">
                    <button className="update-btn" onClick={() => openEditModal(med)}>
                      Edit
                    </button>
                    <button className="delete-btn" onClick={() => deleteMedicine(med.id)}>
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {showModal && (
        <div className="modal-overlay">
          <div className="edit-modal">
            <div className="modal-header">
              <h3>Edit Medicine: {editMed.name}</h3>
              <button className="close-x" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="modal-grid">
                <label>Medicine Name</label>
                <input type="text" value={editMed.name || ""}
                  onChange={(e) => setEditMed({...editMed, name: e.target.value})} />
                
                <label>Category</label>
                <input type="text" value={editMed.category} 
                  onChange={(e) => setEditMed({...editMed, category: e.target.value})} />
                
                <label>Price (LKR)</label>
                <input type="number" value={editMed.price} 
                  onChange={(e) => setEditMed({...editMed, price: e.target.value})} />
                
                <label>Current Stock</label>
                <input type="number" value={editMed.quantity} 
                  onChange={(e) => setEditMed({...editMed, quantity: e.target.value})} />
              </div>
              <div className="modal-footer">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="save-btn">Update Details</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;