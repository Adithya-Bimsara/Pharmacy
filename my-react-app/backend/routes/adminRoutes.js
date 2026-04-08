const express = require('express');
const router = express.Router();
const { User, Reservation, Stock,Medicine, Feedback,ReservationItem } = require('../models');
const { Sequelize } = require('sequelize');
const sequelize = require('../models').sequelize;
const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); 
const db = require('../models/index');

//Dashboard Stats
router.get('/stats', async (req, res) => {
    try {
        const totalPatients = await db.User.count({ where: { role: 'patient' } });
        const pendingOrders = await db.Reservation.count({
            where: { Status: 'Pending' }
        });
        const LOW_STOCK_LIMIT = 10;
        const lowStock = await db.Stock.count({
            where: { quantity: { [Op.lt]: LOW_STOCK_LIMIT } }
        });

        res.json({
            totalPatients,
            pendingOrders,
            lowStock
        });

    } catch (err) {
        console.error("Dashboard error:", err);
        res.status(500).json({ error: err.message });
    }
});
//USER TABLE
router.get('/Users',async(req,res)=>{
    try{
        const Users = await User.findAll({
            attributes: ['id', 'name', 'tel', 'email', 'role']
        });
        res.json(Users);
    } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
//DELETE USER
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await User.destroy({
      where: { id }
    });

    if (deleted) {
      res.json({ message: 'User deleted successfully' });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
//Add Employee
router.post("/employee", async (req, res) => {
  try {
    const { name, email, tel, password, role } = req.body;

    if (!name || !email || !tel || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      tel,
      password: hashedPassword,
      role: role || "employee",
    });

    res.status(201).json(newUser);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
//UPDATE EMPLOYEE
router.put('/employee/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, tel } = req.body;

        await db.User.update(
            { name, email, tel },
            { where: { id } }
        );

        res.json({ message: "User updated successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
//  Feedback
router.get('/feedbacks', async (req, res) => {
  try {
    const feedbacks = await Feedback.findAll({
      include: [{ model: User, attributes: ['id', 'name'] }],
      order: [['created_at', 'DESC']], 
      limit: 5, 
    });
    res.json(feedbacks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
// GET RECENT RESERVATIONS
router.get('/recent-reservations', async (req, res) => {
    try {
        const reservations = await db.Reservation.findAll({
            limit: 5,
            order: [['time', 'DESC']],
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
        res.json(reservations);
    } catch (err) {
        console.error("Recent reservations fetch error:", err);
        res.status(500).json({ error: err.message });
    }
});
// PENDING RESERVATION COUNT
router.get('/pending-reservations-count', async (req, res) => {
    try {
        const pendingCount = await Reservation.count({
            where: { Status: 'Pending' }
        });

        res.json({ pendingCount });
    } catch (err) {
        console.error("Pending reservations count error:", err);
        res.status(500).json({ error: err.message });
    }
});
//LOW STOCK WARNING
router.get('/low-stock-count', async (req, res) => {
    try {

        const LOW_STOCK_LIMIT = 10; 

        const lowStockItems = await Stock.count({
            where: {
                quantity: {
                    [Op.lte]: LOW_STOCK_LIMIT
                }
            }
        });

        res.json({ lowStockCount: lowStockItems });

    } catch (err) {
        console.error("Low stock error:", err);
        res.status(500).json({ error: err.message });
    }
});
//LOW STOCK MEDICINES
router.get('/low-stock', async (req, res) => {
  try {
    const LOW_STOCK_LIMIT = 10; 

    const lowStockItems = await Stock.findAll({
      where: {
        quantity: { [Op.lte]: LOW_STOCK_LIMIT }
      },
      include: [
        {
          model: Medicine,
          as:'Medicine',
          attributes: ['name', 'category', 'price'] 
        }
      ],
      order: [['quantity', 'ASC']]
    });

    res.status(200).json(lowStockItems);
  } catch (err) {
    console.error("Low stock fetch error:", err);
    res.status(500).json({ error: 'Failed to fetch low stock items' });
  }
});

//WEEKLY PERFORMANCE
router.get('/weekly-performance', async (req, res) => {
  try {
    const { fn, col, literal, Op } = require('sequelize');

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const data = await db.Reservation.findAll({
      attributes: [
        [fn('DATE', col('reservation.date')), 'day'], 
        [fn('COUNT', col('reservation.id')), 'reservations'], 
        [
          literal(`COALESCE(SUM("items"."quantity" * "items->Medicine"."price"), 0)`),
          'revenue'
        ]
      ],
      where: {
        date: { [Op.gte]: sevenDaysAgo },
        Status: 'Completed'
      },
      include: [
        {
          model: db.ReservationItem,
          as: 'items',
          attributes: [],
          include: [
            {
              model: db.Medicine,
              as: 'Medicine',
              attributes: []
            }
          ]
        }
      ],
      group: [fn('DATE', col('reservation.date'))],
      order: [[fn('DATE', col('reservation.date')), 'ASC']],
      raw: true
    });

    const result = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dayStr = date.toISOString().split('T')[0];

      const match = data.find(r => r.day === dayStr);
      result.push({
        day: dayStr,
        reservations: match ? Number(match.reservations) : 0,
        revenue: match ? Number(match.revenue) : 0
      });
    }

    res.json(result);

  } catch (err) {
    console.error("Weekly performance error:", err);
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
