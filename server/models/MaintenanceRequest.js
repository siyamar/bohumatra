const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MaintenanceRequest = sequelize.define(
  'maintenance_requests',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    issue: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM('open', 'in_progress', 'resolved'),
      allowNull: false,
      defaultValue: 'open',
    },
    assigned_to: { type: DataTypes.STRING(120), allowNull: true }, // technician name
    resolved_at: { type: DataTypes.DATE, allowNull: true },
    note: { type: DataTypes.STRING(255), allowNull: true },
  },
  { tableName: 'maintenance_requests', timestamps: true, underscored: true }
);

module.exports = MaintenanceRequest;
