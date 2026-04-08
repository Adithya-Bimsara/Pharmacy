import React, { useState, useEffect } from 'react';
import './Profile.css';

export default function Profile() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ name: '', tel: '' });
    const [passData, setPassData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/auth/profile", {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
                const data = await res.json();
                setUser(data);
                setFormData({ name: data.name, tel: data.tel || '' });
            } catch (err) { console.error(err); } 
            finally { setLoading(false); }
        };
        fetchProfile();
    }, []);

    const handleUpdate = async () => {
        const res = await fetch("http://localhost:5000/api/auth/profile", {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}` 
            },
            body: JSON.stringify(formData)
        });
        if (res.ok) {
            setUser({ ...user, ...formData });
            setIsEditing(false);
        }
    };

    const handlePasswordChange = async () => {
        if (passData.newPassword !== passData.confirmPassword) {
            alert("New passwords do not match!");
            return;
        }
        const res = await fetch("http://localhost:5000/api/auth/change-password", {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}` 
            },
            body: JSON.stringify({ currentPassword: passData.currentPassword, newPassword: passData.newPassword })
        });
        if (res.ok) {
            alert("Password updated!");
            setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } else {
            alert("Failed to update password.");
        }
    };

    if (loading) return <div className="profile-container">Loading...</div>;

    return (
        <div className="profile-container">
            <div className="profile-card">
                <h2>{isEditing ? "Edit Profile" : "My Profile"}</h2>
                {isEditing ? (
                    <div className="profile-info">
                        <input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="Name" />
                        <input value={formData.tel} onChange={(e) => setFormData({...formData, tel: e.target.value})} placeholder="Telephone" />
                        <button onClick={handleUpdate} className="btn btn-success">Save</button>
                        <button onClick={() => setIsEditing(false)} className="btn btn-secondary">Cancel</button>
                    </div>
                ) : (
                    <div className="profile-info">
                        <p><strong>Name:</strong> {user.name}</p>
                        <p><strong>Email:</strong> {user.email}</p>
                        <p><strong>Telephone:</strong> {user.tel || "Not provided"}</p>
                        <button onClick={() => { setIsEditing(true); setFormData({name: user.name, tel: user.tel}); }} className="btn btn-outline-primary">Edit Profile</button>
                    </div>
                )}
            </div>

            <div className="profile-card" style={{ marginTop: '20px' }}>
                <h3>Change Password</h3>
                <div className="profile-info">
                    <input type="password" placeholder="Current Password" onChange={(e) => setPassData({...passData, currentPassword: e.target.value})} />
                    <input type="password" placeholder="New Password" onChange={(e) => setPassData({...passData, newPassword: e.target.value})} />
                    <input type="password" placeholder="Confirm New Password" onChange={(e) => setPassData({...passData, confirmPassword: e.target.value})} />
                    <button onClick={handlePasswordChange} className="btn btn-warning">Update Password</button>
                </div>
            </div>
        </div>
    );
}