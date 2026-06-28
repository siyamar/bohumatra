const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { success, created, notFound, badRequest } = require('../utils/response');

const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;

// GET /api/users
const getAll = async (req, res, next) => {
  try {
    const users = await User.findAll({ order: [['created_at', 'DESC']] });
    return success(res, users);
  } catch (err) { next(err); }
};

// GET /api/users/:id
const getOne = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return notFound(res, 'User not found');
    return success(res, user);
  } catch (err) { next(err); }
};

// POST /api/users
const create = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return badRequest(res, 'name, email and password are required');
    const password_hash = await bcrypt.hash(password, saltRounds);
    const user = await User.create({ name, email, password_hash, role });
    return created(res, { id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) { next(err); }
};

// PUT /api/users/:id
const update = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return notFound(res, 'User not found');
    const { name, email, role, active, password } = req.body;
    const updates = { name, email, role, active };
    if (password) updates.password_hash = await bcrypt.hash(password, saltRounds);
    await user.update(updates);
    return success(res, user, 'User updated');
  } catch (err) { next(err); }
};

// DELETE /api/users/:id
const remove = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return notFound(res, 'User not found');
    await user.update({ active: false });
    return success(res, {}, 'User deactivated');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove };
