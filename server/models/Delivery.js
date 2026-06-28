const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Delivery = sequelize.define(
  'deliveries',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    qty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    status: {
      type: DataTypes.ENUM('pending', 'in_transit', 'delivered', 'returned', 'failed'),
      allowNull: false,
      defaultValue: 'pending',
    },
    assigned_to: { type: DataTypes.INTEGER, allowNull: true },
    delivery_date: { type: DataTypes.DATEONLY, allowNull: true },
    address: { type: DataTypes.STRING(255), allowNull: true },
    note: { type: DataTypes.STRING(255), allowNull: true },
  },
  { tableName: 'deliveries', timestamps: true, underscored: true }
);

module.exports = Delivery;
