    const express = require('express');
    const cors = require('cors');
    require('dotenv').config();

    const { connectDB } = require('./config/db');   
    const db = require('./models');
    const authRoutes = require('./routes/authRoutes');
    const patientRoutes = require('./routes/patientRoutes');
    const adminRoutes=require('./routes/adminRoutes');
    const inventoryRoutes=require('./routes/inventoryRoutes');
    const feedbackRoutes=require('./routes/feedbackRoutes');
    const reservationRoutes=require('./routes/reservationRoutes');
    const productRoutes=require('./routes/productRoutes');  
    const cartRoutes=require('./routes/cartRoutes'); 
    const homeRoutes=require('./routes/homeRoutes');  
    const employeeRoute = require('./routes/employeeRoutes'); 
    const app = express();

    // Middleware
    app.use(cors());
    app.use(express.json());
    app.use('/uploads', express.static('uploads'));
    connectDB();

    db.sequelize.sync({ alter: true })
        .then(() => console.log('All pharmacy database tables synced and read'))
        .catch(err => console.log('Sync error: ' + err));

    app.use('/api/patient', patientRoutes);
    app.use('/api/admin', adminRoutes);
    app.use('/api/auth', authRoutes);
    app.use('/api/inventory', inventoryRoutes);
    app.use('/api/feedback', feedbackRoutes);
    app.use('/api/reservation', reservationRoutes);
    app.use('/api/product', productRoutes);
    app.use('/api/cart', cartRoutes);
    app.use('/api/home', homeRoutes);
    app.use('/api/employee',employeeRoute)

    app.get('/', (req, res) => {
        res.send('Pharmacy Backend is Running!');
    });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server started on port ${PORT}`);
    });