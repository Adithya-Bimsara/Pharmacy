const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const ReservationItem = sequelize.define('reservation_item', {

    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    quoted_price: {
        type: DataTypes.DECIMAL(10,2),
        allowNull: true
    },
    is_available: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }

}, {
    timestamps: false,
    underscored: true
});

module.exports = ReservationItem;