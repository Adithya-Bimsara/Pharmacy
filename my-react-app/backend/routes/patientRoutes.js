const express = require('express');
const router = express.Router();
const db = require('../models');
const { Op } = require('sequelize');
const { verifyToken } = require('../middleware/authMiddleware');


router.get('/dashboard-stats', verifyToken, async (req, res) => {
    try {
        const userId = req.user.id; 

        const [activeReservations, cartCount, recentReservations,notifications] = await Promise.all([
            db.Reservation.count({
                where: { 
                    user_id: userId,
                    Status: { [Op.in]: ['Pending', 'Confirmed','Quoted','Rejected','Completed'] }
                }
            }),
            db.Cart.count({
                where: { user_id: userId }
            }),
            db.Reservation.findAll({
                where: { user_id: userId },
                limit: 5,
                order: [['id', 'DESC']],
                include: [{
                    model: db.ReservationItem,
                    as: 'items',
                    include: [{
                        model: db.Medicine,
                        as: 'Medicine',
                        attributes: ['name']
                    }]
                }]
            }),
            db.Notification.findAll({
                where: { user_id: userId },
                limit: 5,
                order: [['created_at', 'DESC']]
            })
        ]);

        res.json({
            activeReservations,
            cartCount,
            wishlistCount: 0, 
            recentReservations,
            notifications
        });
    } catch (err) {
        console.error("Dashboard Stats Error:", err);
        res.status(500).json({ error: "Server error" });
    }
});


router.get('/my-reservations', verifyToken, async (req, res) => {
    try {
        const reservations = await db.Reservation.findAll({
            where: { user_id: req.user.id },
            include: [{
                model: db.ReservationItem,
                as: 'items',
                // MUST INCLUDE quoted_price HERE
                attributes: ['id', 'quantity', 'quoted_price', 'is_available', 'medicine_id'],
                include: [{ 
                    model: db.Medicine, 
                    as: 'Medicine', 
                    attributes: ['name'] 
                }]
            }]
        });

        const reservationsWithTotal = reservations.map(r => {
            const rJson = r.toJSON();
            const total = rJson.items.reduce((sum, item) => {
                // Log this to your terminal to debug if price is actually coming through
                const price = parseFloat(item.quoted_price || 0);
                return sum + (price * item.quantity);
            }, 0);
            return { ...rJson, total };
        });

        res.json(reservationsWithTotal);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});

module.exports = router;