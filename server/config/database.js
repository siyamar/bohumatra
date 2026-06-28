const { Sequelize } = require('sequelize');
require('dotenv').config();

/**
 * Sequelize instance pointing at the local MySQL database.
 * Credentials come from .env so nothing sensitive is hard-coded.
 */
const sequelize = new Sequelize(
  process.env.DB_NAME || 'bohumatra',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    logging: false,
    define: {
      timestamps: true,          // createdAt / updatedAt on every model
      underscored: true,         // snake_case columns
      freezeTableName: true,     // plural table names -> model name as-is
    },
    pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
  }
);

module.exports = sequelize;
