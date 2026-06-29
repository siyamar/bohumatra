const { Outlet, Product, ProductStock } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

// GET /api/outlets
const getAll = async (req, res, next) => {
  try {
    const outlets = await Outlet.findAll({
      order: [['created_at', 'DESC']],
    });
    return success(res, outlets);
  } catch (err) { next(err); }
};

// GET /api/outlets/:id
const getOne = async (req, res, next) => {
  try {
    const outlet = await Outlet.findByPk(req.params.id);
    if (!outlet) return notFound(res, 'Outlet not found');
    return success(res, outlet);
  } catch (err) { next(err); }
};

// POST /api/outlets
const create = async (req, res, next) => {
  try {
    const { name, location, phone } = req.body;
    if (!name) return badRequest(res, 'Name is required');

    const outlet = await Outlet.create({ name, location, phone });

    // Automatically initialize stock = 0 for all existing products in this new outlet
    const products = await Product.findAll();
    const stockPromises = products.map(p => 
      ProductStock.create({
        product_id: p.id,
        outlet_id: outlet.id,
        stock_qty: 0
      })
    );
    await Promise.all(stockPromises);

    return created(res, outlet);
  } catch (err) { next(err); }
};

// PUT /api/outlets/:id
const update = async (req, res, next) => {
  try {
    const outlet = await Outlet.findByPk(req.params.id);
    if (!outlet) return notFound(res, 'Outlet not found');

    await outlet.update(req.body);
    return success(res, outlet, 'Outlet updated successfully');
  } catch (err) { next(err); }
};

// DELETE /api/outlets/:id
const remove = async (req, res, next) => {
  try {
    const outlet = await Outlet.findByPk(req.params.id);
    if (!outlet) return notFound(res, 'Outlet not found');

    // Delete associated stock mappings first
    await ProductStock.destroy({ where: { outlet_id: outlet.id } });
    await outlet.destroy();

    return success(res, {}, 'Outlet deleted successfully');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };
