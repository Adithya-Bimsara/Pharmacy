const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'postgres',
        port: parseInt(process.env.DB_PORT),
        logging: false, // Keeps the terminal clean
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('PostgreSQL connected successfully to pharmacy_db!');
    } catch (err) {
        console.error('Database connection failed:', err.message);
    }
};

module.exports = { sequelize, connectDB };