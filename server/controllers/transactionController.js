const { Transaction } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const transactions = await Transaction.findAll({ order: [['created_at', 'DESC']] });
    return success(res, transactions);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { type, amount, description, reference } = req.body;
    if (!type || !amount) return badRequest(res, 'type and amount are required');
    const transaction = await Transaction.create({ type, amount, description, reference, created_by: req.user.id });
    return created(res, transaction);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByPk(req.params.id);
    if (!transaction) return notFound(res, 'Transaction not found');
    await transaction.destroy();
    return success(res, {}, 'Transaction deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, create, remove };
