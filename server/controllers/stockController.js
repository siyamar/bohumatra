const { ProductStock, Product, Category, Outlet, StockTransaction } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

// GET /api/stocks
const getStocks = async (req, res, next) => {
  try {
    const { outlet_id } = req.query;
    const where = {};
    if (outlet_id) {
      where.outlet_id = outlet_id;
    }

    const stocks = await ProductStock.findAll({
      where,
      include: [
        {
          model: Product,
          as: 'product',
          include: [
            { model: Category, as: 'category', attributes: ['id', 'name'] }
          ]
        },
        {
          model: Outlet,
          as: 'outlet',
          attributes: ['id', 'name']
        }
      ]
    });

    // Sort in memory by product name (case-insensitive) for stable layout display
    stocks.sort((a, b) => {
      const nameA = (a.product ? a.product.name : '').toLowerCase();
      const nameB = (b.product ? b.product.name : '').toLowerCase();
      return nameA.localeCompare(nameB);
    });

    return success(res, stocks);
  } catch (err) { next(err); }
};

// POST /api/stocks/adjust
const adjustStock = async (req, res, next) => {
  try {
    const { product_id, outlet_id, type, qty, reason, note } = req.body;

    if (!product_id || !outlet_id || !type || !qty) {
      return badRequest(res, 'product_id, outlet_id, type (in/out) and qty are required');
    }

    const parsedQty = parseInt(qty);
    if (isNaN(parsedQty) || parsedQty <= 0) {
      return badRequest(res, 'Quantity must be a positive integer');
    }

    if (type !== 'in' && type !== 'out') {
      return badRequest(res, 'Type must be either "in" or "out"');
    }

    // Find or create the stock entry for safety
    let [stockRecord] = await ProductStock.findOrCreate({
      where: { product_id, outlet_id },
      defaults: { stock_qty: 0 }
    });

    if (type === 'in') {
      stockRecord.stock_qty += parsedQty;
    } else {
      if (stockRecord.stock_qty < parsedQty) {
        return badRequest(res, `Insufficient stock. Current stock is ${stockRecord.stock_qty}`);
      }
      stockRecord.stock_qty -= parsedQty;
    }

    await stockRecord.save();

    // Log the stock movement in stock_transactions
    const txn = await StockTransaction.create({
      product_id,
      outlet_id,
      type,
      qty: parsedQty,
      reason: reason || 'adjustment',
      note: note || '',
      created_by: req.user ? req.user.id : null
    });

    return success(res, { stockRecord, transaction: txn }, 'Stock adjusted successfully');
  } catch (err) { next(err); }
};

module.exports = { getStocks, adjustStock };
