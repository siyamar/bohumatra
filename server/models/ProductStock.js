const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProductStock = sequelize.define(
  'product_stocks',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    outlet_id: { type: DataTypes.INTEGER, allowNull: false },
    stock_qty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  {
    tableName: 'product_stocks',
    timestamps: true,
    underscored: true,
  }
);

module.exports = ProductStock;
