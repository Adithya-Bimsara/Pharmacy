import React, { useEffect, useState } from "react";
import "./Product.css";
import { FaShoppingCart, FaSearch } from "react-icons/fa";

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState(["All"]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [sortBy, setSortBy] = useState("default");

    const token = localStorage.getItem("token");
    const getUserIdFromToken = () => {
        if (!token) return null;
        try {
            const payload = JSON.parse(window.atob(token.split('.')[1]));
            return payload.id;
        } catch (e) {
            return null;
        }
    };
    const userId = getUserIdFromToken();

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/product/shop-products");
            const data = await res.json();
            if (data && Array.isArray(data.products)) {
                setProducts(data.products);
                if (data.categories) setCategories(["All", ...data.categories]);
            }
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (medicineId) => {
        if (!token || !userId) {
            alert("Please log in to add items to your cart.");
            return;
        }

        try {
            const res = await fetch("http://localhost:5000/api/cart/add", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    medicineId: medicineId,
                    userId: userId,
                }),
            });

            if (res.ok) {
                alert("Item added to cart successfully!");
            } else {
                const errorData = await res.json();
                alert(`Error: ${errorData.error}`);
            }
        } catch (err) {
            console.error("Cart error:", err);
            alert("Failed to add item to cart.");
        }
    };

    const getProcessedProducts = () => {
        let list = (Array.isArray(products) ? [...products] : []);
        list = list.filter((product) => {
            const matchesSearch = product.name?.toLowerCase().includes(search.toLowerCase());
            const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });

        if (sortBy === "lowToHigh") {
            list.sort((a, b) => Number(a.price) - Number(b.price));
        } else if (sortBy === "highToLow") {
            list.sort((a, b) => Number(b.price) - Number(a.price));
        }

        return list;
    };

    const finalProducts = getProcessedProducts();

    if (loading) return <div className="loading">Loading Pharmacy Products...</div>;

    return (
        <div className="shop-container">
            <div className="sidebar">
                <h4>Filters</h4>
                <ul>
                    {categories.map((cat) => (
                        <li 
                            key={cat} 
                            className={selectedCategory === cat ? "active" : ""}
                            onClick={() => setSelectedCategory(cat)}
                        >
                            {cat}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="products-section">
                <div className="top-bar">
                    <div className="search-box">
                        <FaSearch />
                        <input
                            type="text"
                            className="input"
                            placeholder="Search products..."
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <select 
                        className="sort-select" 
                        onChange={(e) => setSortBy(e.target.value)}
                        value={sortBy}
                    >
                        <option value="default">Sort by: Relevance</option>
                        <option value="lowToHigh">Price: Low to High</option>
                        <option value="highToLow">Price: High to Low</option>
                    </select>
                </div>

                <div className="products-grid">
                    {finalProducts.length === 0 ? (
                        <p>No products found.</p>
                    ) : (
                        finalProducts.map((product) => (
                            <div className="product-card" key={product.id}>
                                <div className="image-wrapper">
                                    <img src={product.image} alt={product.name} />
                                    {product.quantity > 0 && product.quantity < 10 && (
                                        <span className="low-stock">ONLY {product.quantity} LEFT</span>
                                    )}
                                </div>
                                <div className="product-info">
                                    <span className="brand">{product.brand}</span>
                                    <h4>{product.name}</h4>
                                    
                                    {product.requiresPrescription && (
                                        <span className="rx-badge" style={{color: 'red', fontSize: '12px', display: 'block', marginBottom: '5px'}}>
                                            Requires Prescription
                                        </span>
                                    )}

                                    <div className="price-row">
                                        <span className="price">LKR {Number(product.price).toFixed(2)}</span>
                                    </div>
                                    
                                    <button 
                                        className={`cart-btn ${(!product.stock || product.requiresPrescription) ? "disabled" : ""}`} 
                                        disabled={!product.stock || product.requiresPrescription}
                                        onClick={() => addToCart(product.id)}
                                    >
                                        <FaShoppingCart /> {product.requiresPrescription ? "Prescription Required" : (!product.stock ? "Out of Stock" : "Add to Cart")}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Products;