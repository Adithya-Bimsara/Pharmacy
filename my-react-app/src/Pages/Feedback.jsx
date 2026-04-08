    import React, { useEffect, useState } from "react";
    import "./Feedback.css";

    function ManageFeedback() {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedFeed, setSelectedFeed] = useState({ id: "", message: "", reply: "", name: "" });

  
    const getRoleFromToken = () => {
        const token = localStorage.getItem("token"); 
        if (!token) return null;
        try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.role;
        } catch (e) { return null; }
    };

    const userRole = getRoleFromToken();

    useEffect(() => { 
        fetchFeedbacks(); 
    }, []);

    const fetchFeedbacks = async () => {
        try {
            const token = localStorage.getItem("token");

            const res = await fetch("http://localhost:5000/api/feedback/feedback", {
                headers: { "Authorization": `Bearer ${token}` }
            });

            const data = await res.json();
            setFeedbacks(data);
        } catch (error) {
            console.error("Fetch error:", error);
        } finally {
            setLoading(false);   // ✅ THIS WAS MISSING
        }
    };

    const handleReply = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token"); // Get token
            const res = await fetch(`http://localhost:5000/api/feedback/feedback/reply/${selectedFeed.id}`, {
                method: "PUT",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` // Add this!
                },
                body: JSON.stringify({ reply: selectedFeed.reply }),
            });
            if (res.ok) {
                setShowModal(false);
                fetchFeedbacks();
            } else {
                const errorData = await res.json();
                alert("Error: " + errorData.error);
            }
        } catch (err) {
            alert("Failed to send reply");
        }
    };

    const deleteFeedback = async (id) => {
        if (!window.confirm("Admin Action: Delete this feedback permanently?")) return;
        try {
            const token = localStorage.getItem("token"); 
            const res = await fetch(`http://localhost:5000/api/feedback/feedback/${id}`, { 
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` } 
            });
            if (res.ok) fetchFeedbacks();
        } catch (err) {
            console.error("Delete error:", err);
        }
    };

    const renderStars = (rating) => (
            <div className="stars">
            {[...Array(5)].map((_, i) => (
                <span key={i} className={i < rating ? "star filled" : "star"}>★</span>
            ))}
            </div>
    );
    

    if (loading) return <div className="loading-text">Loading feedback...</div>;

    return (
        <div className="feedback-container">
        <div className="table-header">
            <div className="title-group">
            <h2>Customer Feedback</h2>
            <p className="user-count">Reviewing {feedbacks.length} submissions</p>
            </div>
        </div>

        <div className="feedback-grid">
            {feedbacks.map((f) => (
            <div key={f.id} className="feedback-card">
                <div className="card-top">
                <div className="customer-info">
                    <span className="customer-name">Feedback #{f.id}</span>
                    {renderStars(f.rating)}
                </div>
                
                {/* Role Check logic */}
                {userRole === "admin" && (
                    <button className="del-btn-small" onClick={() => deleteFeedback(f.id)} title="Admin Delete">
                    ✕
                    </button>
                )}
                </div>

                <p className="customer-msg">"{f.message}"</p>
                
                <div className="card-footer">
                {f.reply ? (
                    <div className="reply-box">
                    <div className="reply-header">
                        <strong>Pharmacy Response</strong>
                        <button className="edit-link" onClick={() => { setSelectedFeed(f); setShowModal(true); }}>Edit</button>
                    </div>
                    <p>{f.reply}</p>
                    </div>
                ) : (
                    <button 
                    className="reply-btn" 
                    onClick={() => { 
                        setSelectedFeed({ ...f, reply: f.reply || "" }); 
                        setShowModal(true); 
                    }}
                    >
                    Reply to Customer
                    </button>
                )}
                </div>
            </div>
            ))}
        </div>

        {showModal && (
            <div className="modal-overlay">
            <div className="edit-modal">
                <div className="modal-header">
                <h3>Compose Response</h3>
                <button className="close-x" onClick={() => setShowModal(false)}>×</button>
                </div>
                
                <div className="orig-msg-container">
                <span className="label">Customer wrote:</span>
                <p className="orig-msg">"{selectedFeed.message}"</p>
                </div>

                <form onSubmit={handleReply}>
                <label className="label">Your Official Reply:</label>
                <textarea 
                    className="reply-textarea"
                    placeholder="Write your response here..."
                    value={selectedFeed.reply || ""}
                    onChange={(e) => setSelectedFeed({...selectedFeed, reply: e.target.value})}
                    required
                />
                <div className="modal-footer">
                    <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
                    <button type="submit" className="save-btn">Publish Reply</button>
                </div>
                </form>
            </div>
            </div>
        )}
        </div>
    );
    }

    export default ManageFeedback;