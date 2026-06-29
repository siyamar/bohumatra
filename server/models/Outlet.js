const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Outlet = sequelize.define(
  'outlets',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    location: { type: DataTypes.STRING(255), allowNull: true },
    phone: { type: DataTypes.STRING(40), allowNull: true },
  },
  {
    tableName: 'outlets',
    timestamps: true,
    underscored: true,
  }
);

module.exports = Outlet;
