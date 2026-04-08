import React, { useEffect, useState } from "react";
import "./AdminDashEmployee.css";

function EmployeeTable() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDrawer, setShowDrawer] = useState(false); 
  const [showModal, setShowModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState({ id: "", name: "", email: "", tel: "" });
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    email: "",
    tel: "",
    password: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const openEditModal = (user) => {
      setEditEmployee({
        id: user.id,
        name: user.name,
        email: user.email,
        tel: user.tel,
      });
      setShowModal(true);
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/Users");
      const data = await res.json();
      const employees = data.filter(item => item.role === "employee");
      setUsers(employees);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching users:", err);
      setLoading(false);
    }
  };
  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };
  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/admin/employee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newEmployee, role: "employee" }),
      });
      const data = await res.json();
      if (res.ok) {
        setUsers([...users, data]);
        setShowDrawer(false); // Close drawer
        setNewEmployee({ name: "", email: "", tel: "", password: "" });
      }
    } catch (err) {
      console.error(err);
    }
  };
  const handleUpdateEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/admin/employee/${editEmployee.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editEmployee),
      });

      if (res.ok) {
        fetchUsers(); // Refresh the table
        setShowModal(false);
      } else {
        alert("Failed to update employee");
      }
    } catch (err) {
      console.error("Update error:", err);
    }
  };
  if (loading) return <p className="loading-text">Loading Employees...</p>;

  return (
    <div className="table-wrapper wide-view">
      <div className="table-header">
        <div className="title-group">
          <h2>Employee Management</h2>
          <p className="user-count">Currently overseeing {users.length} staff members</p>
        </div>
        <button 
          className={`add-btn ${showDrawer ? 'active' : ''}`} 
          onClick={() => setShowDrawer(!showDrawer)}
        >
          {showDrawer ? "✕ Close" : "+ Add Employee"}
        </button>
      </div>

      {/* NEW: In-line Drawer Form */}
      <div className={`registration-drawer ${showDrawer ? "open" : ""}`}>
        <form onSubmit={handleAddEmployee} className="drawer-form">
          <div className="input-grid">
            <input
              type="text"
              placeholder="Full Name"
              value={newEmployee.name}
              onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email Address"
              value={newEmployee.email}
              onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
              required
            />
            <input
              type="tel"
              placeholder="Telephone"
              value={newEmployee.tel}
              onChange={(e) => setNewEmployee({ ...newEmployee, tel: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={newEmployee.password}
              onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
              required
            />
          </div>
          <div className="drawer-actions">
            <button type="submit" className="submit-inline-btn">Register Employee</button>
          </div>
        </form>
      </div>

      <table className="minimal-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Telephone</th>
            <th className="text-center">Manage</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="text-secondary">#00{u.id}</td>
              <td className="font-medium">{u.name}</td>
              <td className="font-medium">{u.tel}</td>
              <td className="text-center">
                <div className="action-group">
                  <button className="update-btn" onClick={() => openEditModal(u)}>Update</button>
                  <button className="delete-btn" onClick={() => deleteUser(u.id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showModal && (
        <div className="modal-overlay">
          <div className="edit-modal">
            <div className="modal-header">
              <h3>Edit Staff: {editEmployee.name}</h3>
              <button className="close-x" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleUpdateEmployee}>
              <div className="modal-grid">
                <label>Full Name</label>
                <input 
                  type="text" 
                  value={editEmployee.name || ""} 
                  onChange={(e) => setEditEmployee({...editEmployee, name: e.target.value})} 
                  required 
                />
                
                <label>Email Address</label>
                <input 
                  type="email" 
                  value={editEmployee.email || ""} 
                  onChange={(e) => setEditEmployee({...editEmployee, email: e.target.value})} 
                  required 
                />
                
                <label>Telephone</label>
                <input 
                  type="tel" 
                  value={editEmployee.tel || ""} 
                  onChange={(e) => setEditEmployee({...editEmployee, tel: e.target.value})} 
                  required 
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="save-btn">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeTable;