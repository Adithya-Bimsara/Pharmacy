import React, { useState, useEffect } from "react";
import './AdminDashUser.css';

function UserTable() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch users from your API when component mounts
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/Users"); // make sure your backend route is correct
      const data = await res.json();
      const patients = data.filter(user => user.role === 'patient');
      setUsers(patients);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching users:", err);
      setLoading(false);
    }
  };

  // Delete user function (optional: you can also call backend to delete)
const deleteUser = async (id) => {
  if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
        const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
        method: 'DELETE',
        });

        const data = await res.json();

        if (res.ok) {
        // Remove user from local state so the table updates
        setUsers(users.filter(user => user.id !== id));
        alert(data.message);
        } else {
        alert(data.error||'Failed to delete user');
        }
    } catch (err) {
        console.error(err);
        alert('Something went wrong!');
    }
    };

  if (loading) return <p>Loading users...</p>;

  return (
    <div className="table-wrapper wide-view">
      <div className="table-header">
        <div className="title-group">
          <h2>User Directory</h2>
          <p className="user-count">Managing {users.length} active accounts</p>
        </div>
      </div>
      
      <table className="minimal-table">
        <thead>
          <tr>
            <th className="text-center">Full Name</th>
            <th className="text-center">Email Address</th>
            <th className="text-center">Telephone</th>
            <th className="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center">No users found.</td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id}>
                <td className="font-medium text-center">{user.name}</td>
                <td className="text-secondary text-center">{user.email}</td>
                <td className="text-phone text-center">{user.tel}</td>
                <td className="text-center">
                  <button 
                    className="delete-btn" 
                    onClick={() => deleteUser(user.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;
