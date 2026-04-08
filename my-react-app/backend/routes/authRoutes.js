const express = require('express');
const router = express.Router();
const { User } = require('../models'); 
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); 
const db = require('../models');
const { verifyToken } = require('../middleware/authMiddleware');


// REGISTER
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, tel } = req.body;
        
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword, 
            tel, 
            role: 'patient'
        });

        const { password: _, ...userWithoutPassword } = newUser.toJSON();
        res.status(201).json({ message: 'User registered!', user: userWithoutPassword });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        const { password: _, ...userWithoutPassword } = user.toJSON();

      
        res.status(200).json({
            message: 'Login successful',
            token, 
            user: userWithoutPassword
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
//PROFILE
router.put('/profile', verifyToken, async (req, res) => {
    try {
        const { name, tel } = req.body;
        const user = await db.User.findByPk(req.user.id);
        
        if (!user) return res.status(404).json({ error: "User not found" });
        user.name = name || user.name;
        user.tel = tel || user.tel;
        await user.save();

        res.json({ message: "Profile updated successfully", user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// GET PROFILE DATA
router.get('/profile', verifyToken, async (req, res) => {
    try {
        const user = await db.User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] } // Don't send the password hash!
        });
        if (!user) return res.status(404).json({ error: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
//PASSWORD CHANGE
router.put('/change-password', verifyToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await db.User.findByPk(req.user.id);
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ error: "Incorrect current password" });
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.json({ message: "Password updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;