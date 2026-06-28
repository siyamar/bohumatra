const { Supplier } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const suppliers = await Supplier.findAll({ order: [['name', 'ASC']] });
    return success(res, suppliers);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { name, contact_name, phone, email, address } = req.body;
    if (!name) return badRequest(res, 'name is required');
    const supplier = await Supplier.create({ name, contact_name, phone, email, address });
    return created(res, supplier);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) return notFound(res, 'Supplier not found');
    await supplier.update(req.body);
    return success(res, supplier, 'Supplier updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) return notFound(res, 'Supplier not found');
    await supplier.destroy();
    return success(res, {}, 'Supplier deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, create, update, remove };
