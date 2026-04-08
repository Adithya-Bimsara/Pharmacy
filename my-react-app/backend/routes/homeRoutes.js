const express = require('express');
const router = express.Router();
const db = require('../models');

router.get('/featured', async (req, res) => {
    try {
        const medicines = await db.Medicine.findAll({
            limit: 3,
            include: [{
                model: db.Stock,
                as: 'inventory', 
                attributes: ['quantity']
            }],
            order: [['created_at', 'DESC']]
        });
        res.json(medicines);
    } catch (err) {
        console.error("Featured Meds Error:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

module.exports = router;