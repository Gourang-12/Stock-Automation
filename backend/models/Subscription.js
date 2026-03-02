const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Subscription = sequelize.define('Subscription', {
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        set(value) {
            this.setDataValue('email', value.trim().toLowerCase());
        }
    },
    stockSymbol: {
        type: DataTypes.STRING,
        allowNull: false,
        set(value) {
            this.setDataValue('stockSymbol', value.trim().toUpperCase());
        }
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    }
}, {
    timestamps: true,
});

module.exports = Subscription;
