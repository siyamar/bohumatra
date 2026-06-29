const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Records every stock movement (in/out) so we get a full audit trail
 * per product: who changed what, when, and why.
 */
const StockTransaction = sequelize.define(
  'stock_transactions',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    outlet_id: { type: DataTypes.INTEGER, allowNull: true },
    type: { type: DataTypes.ENUM('in', 'out'), allowNull: false },
    qty: { type: DataTypes.INTEGER, allowNull: false },
    reason: {
      type: DataTypes.ENUM('purchase', 'sale', 'damage', 'return', 'adjustment', 'initial'),
      allowNull: false,
      defaultValue: 'adjustment',
    },
    note: { type: DataTypes.STRING(255), allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    tableName: 'stock_transactions',
    timestamps: true,
    underscored: true,
    updatedAt: false, // movements are immutable once recorded
  }
);

module.exports = StockTransaction;
