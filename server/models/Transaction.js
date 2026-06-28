const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * Generic ledger entry — either income (sale) or expense (purchase, salary, utility...).
 * `reference` optionally links the entry to an invoice/delivery id.
 */
const Transaction = sequelize.define(
  'transactions',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    type: { type: DataTypes.ENUM('income', 'expense'), allowNull: false },
    amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    category: { type: DataTypes.STRING(80), allowNull: false, defaultValue: 'general' },
    description: { type: DataTypes.STRING(255), allowNull: true },
    reference: { type: DataTypes.STRING(60), allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    txn_date: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'transactions',
    timestamps: true,
    underscored: true,
  }
);

module.exports = Transaction;
