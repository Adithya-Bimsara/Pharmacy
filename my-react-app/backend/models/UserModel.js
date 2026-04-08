const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('Users', {
    name: {
        type: DataTypes.STRING,
        allowNull: false 
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true 
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    tel: {
        type: DataTypes.STRING,
        allowNull: true
    },
    role:{
        type: DataTypes.ENUM('patient', 'admin', 'employee'),
        allowNull: false,
        defaultValue: 'patient'
    }
}, {

    timestamps: true 
});

module.exports = User;