const express = require('express');
const router = express.Router();
const { User, Reservation, Stock,Medicine, Feedback } = require('../models');
const { Sequelize } = require('sequelize');
const sequelize = require('../models').sequelize;
const { Op } = require('sequelize');
const db = require('../models/index');

//INVENTORY MANAGEMENT 
router.get('/inventory', async (req, res) => {
    try {
        const inventoryData = await db.Medicine.findAll({
            include: [{
                model: db.Stock,
                as: 'inventory' 
            }]
        });

        res.json(inventoryData);
    } catch (error) {
        console.error("DETAILED ERROR:", error);
        res.status(500).json({ error: error.message });
    }
});
//INVENTORY ADD
router.post('/inventory', async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        const { name, category, price, quantity,requires_prescription } = req.body;

        //  Create Medicine
        const medicine = await db.Medicine.create({
            name,
            category,
            price,
            requires_prescription
        }, { transaction });


        await db.Stock.create({
            medicine_id: medicine.id,
            quantity: quantity || 0
        }, { transaction });

        await transaction.commit();
        res.status(201).json(medicine);
    } catch (error) {
        await transaction.rollback();
        res.status(500).json({ error: error.message });
    }
});
//INVENTORY DELETE
router.delete('/inventory/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await db.Stock.destroy({ where: { medicine_id: id } });
        await db.Medicine.destroy({ where: { id } });
        res.json({ message: "Deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// INVENTORY UPDATE 
router.put('/inventory/:id', async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        const { id } = req.params;
        const { name, category, price, quantity } = req.body;

       
        await db.Medicine.update(
            { name, category, price },
            { where: { id }, transaction }
        );
        await db.Stock.update(
            { quantity },
            { where: { medicine_id: id }, transaction }
        );

        await transaction.commit();
        res.json({ message: "Inventory updated successfully" });
    } catch (error) {
        await transaction.rollback();
        console.error("UPDATE ERROR:", error);
        res.status(500).json({ error: error.message });
    }
});
module.exports = router;