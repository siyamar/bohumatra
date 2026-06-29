const { Invoice, Customer, Transaction } = require('../models');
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
    const { customer_id, total_amount, paid_amount, due_amount, status, items, notes, note } = req.body;
    if (!customer_id || !total_amount) return badRequest(res, 'customer_id and total_amount are required');

    const invoice_no = `INV-${Date.now()}`;
    
    let invoiceStatus = 'unpaid';
    if (status) {
      const s = status.toLowerCase();
      if (s === 'pending' || s === 'unpaid') invoiceStatus = 'unpaid';
      else if (s === 'partial') invoiceStatus = 'partial';
      else if (s === 'paid' || s === 'completed') invoiceStatus = 'paid';
    }

    const invoice = await Invoice.create({ 
      invoice_no,
      customer_id, 
      total_amount, 
      paid_amount: paid_amount || 0, 
      due_amount: due_amount !== undefined ? due_amount : total_amount, 
      status: invoiceStatus, 
      items: typeof items === 'object' ? JSON.stringify(items) : items, 
      note: note || notes 
    });

    if (parseFloat(paid_amount) > 0) {
      await Transaction.create({
        type: 'income',
        amount: paid_amount,
        category: 'Sales',
        description: `Payment received for Invoice ${invoice_no}`,
        reference: invoice_no,
        created_by: req.user ? req.user.id : null
      });
    }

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
