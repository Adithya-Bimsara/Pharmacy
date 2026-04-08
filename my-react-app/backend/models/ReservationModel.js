const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Reservation =sequelize.define('reservation',{

 PrescriptionImage: {
        type: DataTypes.STRING,
        allowNull: true
    },

    Status: {
        type: DataTypes.ENUM(
            'Pending',
            'Quoted',
            'Confirmed',
            'Rejected',
            'Completed'
        ),
        defaultValue: 'Pending'
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    time: {
        type: DataTypes.TIME,
        allowNull: false
    }
}, {
    timestamps: false,
    underscored: true
});
module.exports = Reservation;