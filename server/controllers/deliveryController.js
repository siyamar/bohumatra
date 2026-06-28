const { Delivery, Customer, Product, User } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const deliveries = await Delivery.findAll({
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'phone'] },
        { model: Product, as: 'product', attributes: ['id', 'name', 'sku'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return success(res, deliveries);
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id, {
      include: [
        { model: Customer, as: 'customer' },
        { model: Product, as: 'product' },
      ],
    });
    if (!delivery) return notFound(res, 'Delivery not found');
    return success(res, delivery);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { customer_id, product_id, quantity, delivery_date, address, status, assigned_to, notes } = req.body;
    if (!customer_id || !product_id) return badRequest(res, 'customer_id and product_id are required');
    const delivery = await Delivery.create({ customer_id, product_id, quantity, delivery_date, address, status, assigned_to, notes });
    return created(res, delivery);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id);
    if (!delivery) return notFound(res, 'Delivery not found');
    await delivery.update(req.body);
    return success(res, delivery, 'Delivery updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const delivery = await Delivery.findByPk(req.params.id);
    if (!delivery) return notFound(res, 'Delivery not found');
    await delivery.destroy();
    return success(res, {}, 'Delivery deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };
