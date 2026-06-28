const { MaintenanceRequest, Customer, Product } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const requests = await MaintenanceRequest.findAll({
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'phone'] },
        { model: Product, as: 'product', attributes: ['id', 'name', 'sku'] },
      ],
      order: [['created_at', 'DESC']],
    });
    return success(res, requests);
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const request = await MaintenanceRequest.findByPk(req.params.id, {
      include: [
        { model: Customer, as: 'customer' },
        { model: Product, as: 'product' },
      ],
    });
    if (!request) return notFound(res, 'Maintenance request not found');
    return success(res, request);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { customer_id, product_id, issue_description, priority, status, assigned_to, estimated_cost } = req.body;
    if (!customer_id || !issue_description) return badRequest(res, 'customer_id and issue_description are required');
    const request = await MaintenanceRequest.create({ customer_id, product_id, issue_description, priority, status, assigned_to, estimated_cost });
    return created(res, request);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const request = await MaintenanceRequest.findByPk(req.params.id);
    if (!request) return notFound(res, 'Maintenance request not found');
    await request.update(req.body);
    return success(res, request, 'Maintenance request updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const request = await MaintenanceRequest.findByPk(req.params.id);
    if (!request) return notFound(res, 'Maintenance request not found');
    await request.destroy();
    return success(res, {}, 'Maintenance request deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };
