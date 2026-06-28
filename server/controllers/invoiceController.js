const { Invoice, Customer } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const invoices = await Invoice.findAll({
      include: [{ model: Customer, as: 'customer', attributes: ['id', 'name', 'phone'] }],
      order: [['created_at', 'DESC']],
    });
    return success(res, invoices);
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id, {
      include: [{ model: Customer, as: 'customer' }],
    });
    if (!invoice) return notFound(res, 'Invoice not found');
    return success(res, invoice);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { customer_id, total_amount, paid_amount, due_amount, status, items, notes } = req.body;
    if (!customer_id || !total_amount) return badRequest(res, 'customer_id and total_amount are required');
    const invoice = await Invoice.create({ customer_id, total_amount, paid_amount, due_amount, status, items, notes });
    return created(res, invoice);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) return notFound(res, 'Invoice not found');
    await invoice.update(req.body);
    return success(res, invoice, 'Invoice updated');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update };
