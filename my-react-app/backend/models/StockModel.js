const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Stock =sequelize.define('stock',{

    quantity:{
        type:DataTypes.INTEGER,
        allowNull:false,
    },
},{
    timestamps: true,
    underscored: true
});
module.exports = Stock;