const { Product, Category, Supplier, Transaction } = require('../models');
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
    const { name, sku, category_id, supplier_id, price, cost_price, stock_qty, low_stock_threshold, unit, description, featured } = req.body;
    if (!name || !sku) return badRequest(res, 'name and sku are required');
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const product = await Product.create({ name, sku, category_id, supplier_id, price, cost_price, stock_qty, low_stock_threshold, unit, description, featured, image_url });
    
    const initialQty = parseInt(stock_qty) || 0;
    const cost = parseFloat(cost_price) || 0;
    if (initialQty > 0 && cost > 0) {
      const totalCost = initialQty * cost;
      await Transaction.create({
        type: 'expense',
        amount: totalCost,
        category: 'Purchase',
        description: `Purchased initial stock for ${name} (${initialQty} ${unit || 'pieces'} at ৳${cost})`,
        reference: sku,
        created_by: req.user ? req.user.id : null
      });
    }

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
