require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');
const rateLimit = require('express-rate-limit');

const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');

// ── Routes ────────────────────────────────────────────────────────────────────
const authRoutes         = require('./routes/auth');
const userRoutes         = require('./routes/users');
const productRoutes      = require('./routes/products');
const categoryRoutes     = require('./routes/categories');
const supplierRoutes     = require('./routes/suppliers');
const customerRoutes     = require('./routes/customers');
const deliveryRoutes     = require('./routes/deliveries');
const transactionRoutes  = require('./routes/transactions');
const invoiceRoutes      = require('./routes/invoices');
const maintenanceRoutes  = require('./routes/maintenance');
const outletRoutes       = require('./routes/outlets');
const stockRoutes        = require('./routes/stocks');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Global middleware ─────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// Static files (uploaded images and frontend dashboard)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500, standardHeaders: true, legacyHeaders: false });
app.use('/api', limiter);

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/users',        userRoutes);
app.use('/api/products',     productRoutes);
app.use('/api/categories',   categoryRoutes);
app.use('/api/suppliers',    supplierRoutes);
app.use('/api/customers',    customerRoutes);
app.use('/api/deliveries',   deliveryRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/invoices',     invoiceRoutes);
app.use('/api/maintenance',  maintenanceRoutes);
app.use('/api/outlets',      outletRoutes);
app.use('/api/stocks',       stockRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ success: true, message: 'Bohumatra API is running 🚀', env: process.env.NODE_ENV }));

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` }));

// Global error handler
app.use(errorHandler);

// ── Database sync & server start ─────────────────────────────────────────────
const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅  Database connected successfully');

    // Sync all models (creates tables if not exist, alter=true updates columns)
    await sequelize.sync({ alter: true });
    console.log('✅  Database synced');

    app.listen(PORT, () => {
      console.log(`\n🚀  Bohumatra server running on http://localhost:${PORT}`);
      console.log(`📋  Health check → http://localhost:${PORT}/api/health`);
      console.log(`🔑  Auth         → POST http://localhost:${PORT}/api/auth/login\n`);
    });
  } catch (err) {
    console.error('❌  Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
