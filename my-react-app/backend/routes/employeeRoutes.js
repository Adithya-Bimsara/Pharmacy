const express = require('express');
const router = express.Router();
const db = require('../models');
const { Op } = require('sequelize');


// STAFF DASHBOARD STATS
router.get('/staff-stats', async (req, res) => {
    try {
        const inventoryCount = await db.Medicine.count();

        const pendingPickups = await db.Reservation.count({
            where: {
                Status: 'Quoted'
            }
        });

        const queue = await db.Reservation.findAll({
            where: {
                Status: 'Quoted'
            },
            limit: 5,
            include: [
                {
                    model: db.User,
                    attributes: ['id', 'name']
                },
                {
                    model: db.ReservationItem,
                    as: 'items',
                    include: [
                        {
                            model: db.Medicine,
                            as:'Medicine',
                            attributes: ['id', 'name', 'price']
                        }
                    ]
                }
            ]
        });

        // INVENTORY LIST
        const inventory = await db.Medicine.findAll({
            include: [
                {
                    model: db.Stock,
                    as: 'inventory',
                    attributes: ['quantity']
                }
            ]
        });

        // FORMAT INVENTORY
        const formattedInventory = inventory.map(m => ({
            id: m.id,
            name: m.name,
            price: m.price,
            stock: m.inventory?.quantity || 0
        }));

        res.json({
            inventoryCount,
            pendingPickups,
            queue,
            inventory: formattedInventory
        });

    } catch (err) {

        console.error("Employee dashboard error:", err);
        res.status(500).json({ error: err.message });

    }
});

module.exports = router;