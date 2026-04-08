const express = require('express');
const router = express.Router();
const { Cart, Medicine } = require('../models');

// Add to Cart
router.post('/add', async (req, res) => {
    try {
        const { medicineId, userId, quantity } = req.body;
        const amountChange = quantity ? parseInt(quantity) : 1;

        let cartItem = await Cart.findOne({ where: { medicine_id: medicineId, user_id: userId } });

        if (cartItem) {
            cartItem.quantity += amountChange;
            if (cartItem.quantity < 1) cartItem.quantity = 1;
            
            await cartItem.save();
        } else {
            cartItem = await Cart.create({ 
                medicine_id: medicineId, 
                user_id: userId, 
                quantity: amountChange > 0 ? amountChange : 1 
            });
        }
        res.status(200).json(cartItem);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get User Cart
router.get('/:userId', async (req, res) => {

    console.log("Request received for User ID:", req.params.userId); 
    
    try {
        const cartItems = await Cart.findAll({
            where: { user_id: req.params.userId },
            include: [{ model: Medicine }]
        });

       
        res.status(200).json(cartItems);
    } catch (err) {
        console.error("Cart Route Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// Update Quantity or Delete
router.delete('/remove/:id', async (req, res) => {
    await Cart.destroy({ where: { id: req.params.id } });
    res.sendStatus(200);
});

module.exports = router;