const { Product, Category, Supplier, Transaction, Outlet, ProductStock } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');
const path = require('path');

// GET /api/products
const getAll = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      where: { active: true },
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        { model: Supplier, as: 'supplier', attributes: ['id', 'name'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return success(res, products);
  } catch (err) { next(err); }
};

// GET /api/products/:id
const getOne = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        { model: Category, as: 'category' },
        { model: Supplier, as: 'supplier' },
      ],
    });
    if (!product) return notFound(res, 'Product not found');
    return success(res, product);
  } catch (err) { next(err); }
};

// POST /api/products
const create = async (req, res, next) => {
  try {
    const { name, sku, category_id, supplier_id, price, cost_price, low_stock_threshold, unit, description, featured } = req.body;
    if (!name || !sku) return badRequest(res, 'name and sku are required');
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const product = await Product.create({ name, sku, category_id, supplier_id, price, cost_price, low_stock_threshold, unit, description, featured, image_url });
    
    // Automatically initialize stock = 0 for this new product across all outlets
    const outlets = await Outlet.findAll();
    const stockPromises = outlets.map(o => 
      ProductStock.create({
        product_id: product.id,
        outlet_id: o.id,
        stock_qty: 0
      })
    );
    await Promise.all(stockPromises);

    return created(res, product);
  } catch (err) { next(err); }
};

// PUT /api/products/:id
const update = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return notFound(res, 'Product not found');
    const updates = { ...req.body };
    if (req.file) updates.image_url = `/uploads/${req.file.filename}`;
    await product.update(updates);
    return success(res, product, 'Product updated');
  } catch (err) { next(err); }
};

// DELETE /api/products/:id
const remove = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return notFound(res, 'Product not found');
    await product.destroy();
    return success(res, {}, 'Product deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };
