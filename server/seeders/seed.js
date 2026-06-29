const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');
const { User, Category, Supplier, Product, Customer, Outlet, ProductStock } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected for seeding...');

    // Sync database (drops/recreates if we want a fresh start, but alter is safer. Let's force sync for a clean seed or just let it sync)
    await sequelize.sync({ force: true });
    console.log('Database synced (all tables recreated).');

    // Create Admin and Staff
    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('admin123', salt);
    const staffPasswordHash = await bcrypt.hash('staff123', salt);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@bohumatra.com',
      password_hash: adminPasswordHash,
      role: 'admin',
      active: true
    });

    const staff = await User.create({
      name: 'Staff User',
      email: 'staff@bohumatra.com',
      password_hash: staffPasswordHash,
      role: 'staff',
      active: true
    });

    console.log('✅ Users seeded:');
    console.log('   - Admin: admin@bohumatra.com (password: admin123)');
    console.log('   - Staff: staff@bohumatra.com (password: staff123)');

    // Create Categories
    const catElectronics = await Category.create({ name: 'Electronics', description: 'Gears and devices' });
    const catFurniture = await Category.create({ name: 'Furniture', description: 'Office and home furniture' });

    console.log('✅ Categories seeded.');

    // Create Outlets
    const outletDhaka = await Outlet.create({ name: 'Dhaka Main Outlet', location: 'Banani, Dhaka', phone: '01700000001' });
    const outletChittagong = await Outlet.create({ name: 'Chittagong Branch', location: 'GEC Circle, Chittagong', phone: '01700000002' });
    console.log('✅ Outlets seeded.');

    // Create Suppliers
    const supplierA = await Supplier.create({
      name: 'Bohumatra Tech Suppliers',
      contact_name: 'Mr. Rahim',
      phone: '01711223344',
      email: 'rahim@bohumatrasuppliers.com',
      address: 'Dhaka, Bangladesh'
    });

    console.log('✅ Suppliers seeded.');

    // Create Products
    const prod1 = await Product.create({
      name: 'Office Chair Ergonomic',
      sku: 'CHAIR-ERG-001',
      category_id: catFurniture.id,
      supplier_id: supplierA.id,
      price: 12000.00,
      cost_price: 9500.00,
      low_stock_threshold: 3,
      unit: 'pcs',
      description: 'Ergonomic high-back office chair with lumbar support.',
      featured: true,
      active: true
    });

    const prod2 = await Product.create({
      name: 'USB-C Hub 8-in-1',
      sku: 'HUB-USBC-8IN1',
      category_id: catElectronics.id,
      supplier_id: supplierA.id,
      price: 3500.00,
      cost_price: 2200.00,
      low_stock_threshold: 10,
      unit: 'pcs',
      description: 'Multi-port USB-C adapter with HDMI, ethernet, and USB-A.',
      featured: false,
      active: true
    });

    // Seed stock mappings
    await ProductStock.create({ product_id: prod1.id, outlet_id: outletDhaka.id, stock_qty: 10 });
    await ProductStock.create({ product_id: prod1.id, outlet_id: outletChittagong.id, stock_qty: 5 });
    await ProductStock.create({ product_id: prod2.id, outlet_id: outletDhaka.id, stock_qty: 30 });
    await ProductStock.create({ product_id: prod2.id, outlet_id: outletChittagong.id, stock_qty: 20 });

    console.log('✅ Products & Stock mappings seeded.');

    // Create Customers
    await Customer.create({
      name: 'Acme Corporation',
      phone: '01899887766',
      email: 'info@acme.com',
      address: 'Gulshan, Dhaka',
      due_amount: 5000.00
    });

    await Customer.create({
      name: 'John Doe',
      phone: '01911223344',
      email: 'john@gmail.com',
      address: 'Banani, Dhaka',
      due_amount: 0.00
    });

    console.log('✅ Customers seeded.');

    console.log('\n🎉 Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seed();
