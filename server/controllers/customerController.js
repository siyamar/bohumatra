const { Customer } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const customers = await Customer.findAll({ order: [['name', 'ASC']] });
    return success(res, customers);
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const customer = await Customer.findByPk(req.params.id);
    if (!customer) return notFound(res, 'Customer not found');
    return success(res, customer);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { name, phone, email, address } = req.body;
    if (!name) return badRequest(res, 'name is required');
    const customer = await Customer.create({ name, phone, email, address });
    return created(res, customer);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const customer = await Customer.findByPk(req.params.id);
    if (!customer) return notFound(res, 'Customer not found');
    await customer.update(req.body);
    return success(res, customer, 'Customer updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const customer = await Customer.findByPk(req.params.id);
    if (!customer) return notFound(res, 'Customer not found');
    await customer.destroy();
    return success(res, {}, 'Customer deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };
