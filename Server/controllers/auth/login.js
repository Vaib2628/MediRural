const User = require('../../models/UserModel');
const jwt = require('jsonwebtoken');
const createError = require('http-errors');
const MESSAGES = require('../../utility/constants');

module.exports = async (body) => {
  const { email, password } = body;

  const user = await User.findOne({ email });
  if (!user) {
    throw createError(400, MESSAGES.INVALID_CREDENTIALS);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw createError(400, MESSAGES.INVALID_CREDENTIALS);
  }

  const token = jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return { token, user: { id: user._id, email: user.email, name: user.name, role: user.role } };
};
