const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Supplier = require('./Supplier');
const Product = require('./Product');
const StockTransaction = require('./StockTransaction');
const Customer = require('./Customer');
const Delivery = require('./Delivery');
const MaintenanceRequest = require('./MaintenanceRequest');
const Transaction = require('./Transaction');
const Invoice = require('./Invoice');

/* ---------------- Associations ---------------- */

// Products -> Category / Supplier
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Supplier, { foreignKey: 'supplier_id', as: 'supplier' });
Supplier.hasMany(Product, { foreignKey: 'supplier_id', as: 'products' });

// Stock transactions -> Product / User
StockTransaction.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Product.hasMany(StockTransaction, { foreignKey: 'product_id', as: 'stockTransactions' });
StockTransaction.belongsTo(User, { foreignKey: 'created_by', as: 'user' });

// Customers -> Deliveries / Invoices
Customer.hasMany(Delivery, { foreignKey: 'customer_id', as: 'deliveries' });
Delivery.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
Customer.hasMany(Invoice, { foreignKey: 'customer_id', as: 'invoices' });
Invoice.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });

// Deliveries -> Product / Staff (User)
Delivery.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Delivery.belongsTo(User, { foreignKey: 'assigned_to', as: 'rider', foreignKeyConstraint: false });

// Maintenance -> Customer / Product / Technician (User)
MaintenanceRequest.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
MaintenanceRequest.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Transactions -> User (who recorded it)
Transaction.belongsTo(User, { foreignKey: 'created_by', as: 'user' });

module.exports = {
  sequelize,
  User,
  Category,
  Supplier,
  Product,
  StockTransaction,
  Customer,
  Delivery,
  MaintenanceRequest,
  Transaction,
  Invoice,
};
