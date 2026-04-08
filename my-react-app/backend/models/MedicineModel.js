const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Medicine = sequelize.define('medicine', {
    name: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    category: { 
        type: DataTypes.STRING, 
        allowNull: false 
    },
    price: { 
        type: DataTypes.DECIMAL(10,2), 
        allowNull: false 
    },
    requires_prescription: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    image_url: { 
        type: DataTypes.STRING, 
        allowNull: true,
        defaultValue: 'http://localhost:5000/uploads/default.jpg' 
    }
}, {
    timestamps: true,
    underscored: true
});
module.exports = Medicine;