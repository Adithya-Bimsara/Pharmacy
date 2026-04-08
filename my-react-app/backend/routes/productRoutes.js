const express = require('express');
const router = express.Router();
const db = require('../models');

router.get('/shop-products', async (req, res) => {
    try {
        const products = await db.Medicine.findAll({
            include: [{ 
                model: db.Stock, 
                as: 'inventory', 
                attributes: ['quantity'] 
            }]
        });
        

        const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

const formattedProducts = products.map(p => {
    const stockRecord = p.inventory || p.dataValues?.inventory;
    const qty = stockRecord ? Number(stockRecord.quantity) : 0;

    return {
        id: p.id,
        brand: p.brand || "Generic",
        name: p.name,
        price: p.price,
        desc: p.description || p.desc,
        category: p.category || "Uncategorized",
        image: p.image_url || `http://localhost:5000/uploads/default.jpg`,
        stock: qty > 0,
        quantity: qty,
        // ADD THIS LINE
        requiresPrescription: p.requires_prescription 
    };
});

        res.json({ products: formattedProducts, categories });
    } catch (err) {
        console.error("SERVER ERROR:", err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;