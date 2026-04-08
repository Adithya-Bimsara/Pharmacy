const express = require('express');
const router = express.Router();
const db = require('../models/index');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');



// GET all feedbacks
router.get('/feedback', verifyToken, async (req, res) => {
    try {
        const feedbacks = await db.Feedback.findAll({
            order: [['created_at', 'DESC']] 
        });
        res.json(feedbacks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
//REPLY FEEDBACK
router.put('/feedback/reply/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { reply } = req.body;

        if (!reply) {
            return res.status(400).json({ error: "Reply content is required" });
        }

        // Find the feedback and update the reply column
        const updated = await db.Feedback.update(
            { reply: reply },
            { where: { id: id } }
        );

        if (updated[0] === 0) {
            return res.status(404).json({ error: "Feedback not found" });
        }

        res.json({ message: "Reply published successfully" });
    } catch (error) {
        console.error("Reply Error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});
// DELETE: Restricted to Admin 
router.delete('/feedback/:id', verifyToken, isAdmin, async (req, res) => {
    try {
        await db.Feedback.destroy({ where: { id: req.params.id } });
        res.json({ message: "Feedback deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// CREATE NEW FEEDBACK
router.post('/feedback1', verifyToken, async (req, res) => {
    try {
        const { message, rating } = req.body;
        
        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        const newFeedback = await db.Feedback.create({
            message,
            rating,
            user_id: req.user.id 
        });

        res.status(201).json({ message: "Feedback submitted successfully!", data: newFeedback });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
//PUBLIC FEEDBACK
router.get('/public-feedback', async (req, res) => {
    try {
        const feedbacks = await db.Feedback.findAll({
            order: [['created_at', 'DESC']] 
        });
        res.json(feedbacks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
module.exports = router;
