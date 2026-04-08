import React, { useEffect, useState } from "react";
import "./Cart.css";
import { FaTrash, FaMinus, FaPlus, FaArrowLeft, FaShoppingBasket } from "react-icons/fa";

const CartPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const token = localStorage.getItem("token");

  const getUserIdFromToken = () => {
    if (!token) return null;
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(window.atob(base64));
      return payload.id;
    } catch (e) {
      return null;
    }
  };

  const userId = getUserIdFromToken();

  useEffect(() => {
    if (userId && loading) { 
      fetchCart();
    }
  }, [userId]);

  const fetchCart = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/cart/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch cart");
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  };
  


  const updateQuantity = async (medicineId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty < 1) return;

    try {

      const res = await fetch(`http://localhost:5000/api/cart/add`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ medicineId, userId, quantity: delta }) 
      });

      if (res.ok) {
        setItems(items.map(item => 
          item.medicine_id === medicineId 
            ? { ...item, quantity: item.quantity + delta } 
            : item
        ));
      }
    } catch (err) {
      console.error("Update quantity failed:", err);
    }
  };

  const removeItem = async (cartId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/cart/remove/${cartId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setItems(items.filter((item) => item.id !== cartId));
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

const handleCheckout = async () => {
    if (items.length === 0) return;
    const confirmReservation = window.confirm(
      "Are you sure you want to reserve these items? They will be held for 24 hours."
    );
    if (!confirmReservation) return;

    setIsProcessing(true);
    try {
      const res = await fetch("http://localhost:5000/api/reservation/checkout", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ userId }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Success! Your medicines have been reserved. Please collect them within 24 hours.");
        setItems([]); 
        window.location.href = "/Patient"; 
      } else {
        alert(`Reservation Failed: ${data.error || "Please try again."}`);
      }
    } catch (err) {
      console.error("Checkout error:", err);
      alert("A connection error occurred. Check if the server is running.");
    } finally {
      setIsProcessing(false);
    }
  };

  const subtotal = items.reduce(
    (acc, item) => acc + Number(item.medicine.price) * item.quantity,
    0
  );
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  if (!token) return <div className="cart-msg">Please log in to view your cart.</div>;
  if (loading) return <div className="loading-state">Loading your basket...</div>;

  return (
    <div className="cart-page-container">
      <div className="cart-main-content">
        <div className="cart-header">
          <h2><FaShoppingBasket /> My Cart</h2>
          <p>You have {items.length} items in your cart</p>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart-view">
            <p>Your cart is currently empty.</p>
            <button onClick={() => (window.location.href = "/product")}>Go to Shop</button>
          </div>
        ) : (
          <div className="cart-items-list">
            {items.map((item) => (
              <div className="cart-card" key={item.id}>
                <div className="cart-img-wrapper">
                  <img
                    src={item.medicine.image || `http://localhost:5000/uploads/panadol.jpg`}
                    alt={item.medicine.name}
                  />
                </div>
                <div className="cart-item-info">
                  <span className="cart-brand">{item.medicine.brand}</span>
                  <h4>{item.medicine.name}</h4>
                  <p className="unit-price">LKR {Number(item.medicine.price).toFixed(2)}</p>
                </div>
                <div className="cart-qty-section">
                  <div className="qty-stepper">
                    <button 
                      className="qty-btn" 
                      onClick={() => updateQuantity(item.medicine_id, item.quantity, -1)}
                      disabled={item.quantity <= 1}
                    >
                      <FaMinus />
                    </button>
                    
                    <span className="qty-val">{item.quantity}</span>
                    <button 
                      className="qty-btn" 
                      onClick={() => updateQuantity(item.medicine_id, item.quantity, 1)}
                    >
                      <FaPlus />
                    </button>
                  </div>
                </div>
                <div className="cart-item-total">
                  LKR {(Number(item.medicine.price) * item.quantity).toFixed(2)}
                </div>
                <button className="cart-remove-btn" onClick={() => removeItem(item.id)}>
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>
        )}
        <button className="continue-link" onClick={() => (window.location.href = "/product")}>
          <FaArrowLeft /> Continue Shopping
        </button>
      </div>

      <div className="cart-summary-card">
        <h3>Order Summary</h3>
        <div className="summary-details">
          <div className="summary-row"><span>Subtotal</span><span>LKR {subtotal.toFixed(2)}</span></div>
          <div className="summary-row"><span>Tax (10%)</span><span>LKR {tax.toFixed(2)}</span></div>
          <hr />
          <div className="summary-row final-total"><span>Total</span><span>LKR {total.toFixed(2)}</span></div>
        </div>
        <button className="checkout-action-btn" onClick={handleCheckout} disabled={items.length === 0 || isProcessing}>
          {isProcessing ? "Processing..." : "Confirm Reservation"}
        </button>
      </div>
    </div>
  );
};

export default CartPage;