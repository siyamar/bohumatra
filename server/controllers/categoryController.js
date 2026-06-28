const { Category } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    return success(res, categories);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return badRequest(res, 'name is required');
    const category = await Category.create({ name, description });
    return created(res, category);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return notFound(res, 'Category not found');
    await category.update(req.body);
    return success(res, category, 'Category updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return notFound(res, 'Category not found');
    await category.destroy();
    return success(res, {}, 'Category deleted');
  } catch (err) { next(err); }
};

module.exports = { getAll, create, update, remove };
