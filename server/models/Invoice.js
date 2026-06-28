const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Invoice = sequelize.define(
  'invoices',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    invoice_no: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    total_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    paid_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    due_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    status: {
      type: DataTypes.ENUM('unpaid', 'partial', 'paid'),
      allowNull: false,
      defaultValue: 'unpaid',
    },
    items: { type: DataTypes.TEXT, allowNull: true }, // JSON string of line items
    note: { type: DataTypes.STRING(255), allowNull: true },
  },
  { tableName: 'invoices', timestamps: true, underscored: true }
);

module.exports = Invoice;
