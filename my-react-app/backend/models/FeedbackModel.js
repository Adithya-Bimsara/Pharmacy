const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Feedback =sequelize.define('feedback',{

    message:{
        type:DataTypes.TEXT,
        allowNull:false,
    },
    reply:{
        type:DataTypes.TEXT,
        allowNull:true,
    },
    rating: {
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: { min: 1, max: 5 }
    }
},{
    timestamps: true,
    underscored: true
});
module.exports = Feedback;